import dns from 'node:dns/promises';
import net from 'node:net';

const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const FXTWITTER_UA = 'QuickTrans/1.5 (+https://github.com/quicktrans-web)';
const MAX_REDIRECTS = 4;
const MAX_HTML_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_IMAGE_BYTES = 12 * 1024 * 1024; // 12 MB
const IMAGE_CACHE_MAX = 32;
const IMAGE_CACHE_TTL_MS = 10 * 60 * 1000;

/** @type {Map<string, { buffer: Buffer, contentType: string, expiresAt: number }>} */
const imageProxyCache = new Map();

const X_HOSTS = new Set([
  'x.com',
  'www.x.com',
  'mobile.x.com',
  'twitter.com',
  'www.twitter.com',
  'mobile.twitter.com',
  'fxtwitter.com',
  'www.fxtwitter.com',
  'vxtwitter.com',
  'www.vxtwitter.com',
  'fixupx.com',
  'www.fixupx.com',
  'fixvx.com',
  'www.fixvx.com',
]);

/**
 * Check whether an IPv4/IPv6 address belongs to a private, loopback, link-local,
 * multicast, or otherwise non-public range (SSRF defense).
 */
export function isPrivateOrReservedIp(ip) {
  const cleaned = String(ip || '').trim().toLowerCase();
  if (!cleaned) return true;

  // Handle IPv4-mapped IPv6 addresses like ::ffff:127.0.0.1
  if (cleaned.startsWith('::ffff:')) {
    const v4 = cleaned.slice(7);
    if (net.isIPv4(v4)) return isPrivateOrReservedIp(v4);
    // Hex form like ::ffff:7f00:1
    const hexParts = v4.split(':');
    if (hexParts.length === 2) {
      const hi = parseInt(hexParts[0], 16);
      const lo = parseInt(hexParts[1], 16);
      if (!Number.isNaN(hi) && !Number.isNaN(lo)) {
        return isPrivateOrReservedIp(
          `${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`
        );
      }
    }
    return true;
  }

  if (net.isIPv4(cleaned)) {
    const [a, b] = cleaned.split('.').map(Number);
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a >= 224) return true; // multicast / reserved
    return false;
  }

  if (net.isIPv6(cleaned)) {
    if (cleaned === '::' || cleaned === '::1') return true;
    if (cleaned.startsWith('fc') || cleaned.startsWith('fd')) return true; // ULA fc00::/7
    if (/^fe[89ab]/.test(cleaned)) return true; // link-local fe80::/10
    if (cleaned.startsWith('ff')) return true; // multicast ff00::/8
    return false;
  }

  return true;
}

/**
 * Validate that a URL is public HTTP(S) and does not resolve to private/loopback IPs.
 */
export async function assertSafePublicUrl(rawUrl, { skipDns = false } = {}) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || '').trim());
  } catch {
    throw new Error('Invalid URL format');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http:// and https:// URLs are supported');
  }
  if (parsed.username || parsed.password) {
    throw new Error('URLs with embedded credentials are not allowed');
  }

  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    throw new Error('Private or local hostnames are not allowed');
  }

  if (net.isIP(host)) {
    if (isPrivateOrReservedIp(host)) {
      throw new Error('Private or loopback IP addresses are not allowed');
    }
    return parsed;
  }

  if (!skipDns) {
    let records;
    try {
      records = await dns.lookup(host, { all: true });
    } catch {
      throw new Error(`Unable to resolve host: ${host}`);
    }
    if (!records.length) {
      throw new Error(`No DNS records found for host: ${host}`);
    }
    for (const rec of records) {
      if (isPrivateOrReservedIp(rec.address)) {
        throw new Error('Target host resolves to a private or reserved IP address');
      }
    }
  }

  return parsed;
}

/**
 * Read a Fetch Response body with a hard byte limit to avoid memory exhaustion.
 */
async function readResponseBufferWithLimit(res, maxBytes) {
  const contentLength = Number(res.headers.get('content-length') || 0);
  if (contentLength > maxBytes) {
    throw new Error(`Response exceeds limit (${Math.round(maxBytes / 1024 / 1024)} MB)`);
  }
  if (!res.body) return Buffer.alloc(0);

  const chunks = [];
  let total = 0;
  for await (const chunk of res.body) {
    total += chunk.length;
    if (total > maxBytes) {
      throw new Error(`Response exceeds limit (${Math.round(maxBytes / 1024 / 1024)} MB)`);
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, total);
}

/**
 * Fetch a public URL safely, validating every redirect hop against SSRF rules.
 */
async function safeFetchPublic(rawUrl, { headers = {}, timeoutMs = 15000 } = {}) {
  let currentUrl = String(rawUrl);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    await assertSafePublicUrl(currentUrl);
    const res = await fetch(currentUrl, {
      method: 'GET',
      redirect: 'manual',
      headers,
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (!loc) return { res, finalUrl: currentUrl };
      currentUrl = new URL(loc, currentUrl).toString();
      continue;
    }

    return { res, finalUrl: currentUrl };
  }
  throw new Error('Too many redirects');
}

/**
 * Parse an X / Twitter status URL into { handle, tweetId } or return null.
 */
export function parseXStatusUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || '').trim());
  } catch {
    return null;
  }
  const host = parsed.hostname.toLowerCase();
  if (!X_HOSTS.has(host)) return null;

  // Match /<handle>/status/<id> or /i/web/status/<id>
  const webStatus = /^\/i\/web\/status\/(\d+)/i.exec(parsed.pathname);
  if (webStatus) {
    return { handle: 'i', tweetId: webStatus[1] };
  }

  const normalStatus = /^\/([A-Za-z0-9_]{1,30})\/status(?:es)?\/(\d+)/i.exec(parsed.pathname);
  if (normalStatus) {
    return { handle: normalStatus[1], tweetId: normalStatus[2] };
  }

  return null;
}

/**
 * Normalize Draft.js entityMap (which FxTwitter returns as either an Array of
 * `{ key, value }` entries or a key-indexed Object) into a String-keyed Map.
 */
function buildEntityMap(rawEntityMap) {
  const map = new Map();
  if (!rawEntityMap) return map;
  if (Array.isArray(rawEntityMap)) {
    for (const entry of rawEntityMap) {
      if (entry && entry.key !== undefined && entry.value) {
        map.set(String(entry.key), entry.value);
      }
    }
  } else if (typeof rawEntityMap === 'object') {
    for (const [k, v] of Object.entries(rawEntityMap)) {
      if (v) map.set(String(k), v);
    }
  }
  return map;
}

function buildMediaEntityMap(mediaEntities) {
  const map = new Map();
  if (!Array.isArray(mediaEntities)) return map;
  for (const item of mediaEntities) {
    const mediaId = item?.media_id || item?.id;
    const info = item?.media_info || {};
    const url = info.original_img_url || item?.url;
    if (mediaId && url) {
      map.set(String(mediaId), {
        url,
        width: info.original_img_width || item?.width || null,
        height: info.original_img_height || item?.height || null,
        type: info.__typename || 'ApiImage',
      });
    }
  }
  return map;
}

function extractInlineLinks(block, entityMap) {
  const links = [];
  const text = block.text || '';
  const ranges = Array.isArray(block.entityRanges) ? block.entityRanges : [];
  for (const range of ranges) {
    const entity = entityMap.get(String(range.key));
    if (!entity || entity.type !== 'LINK') continue;
    const href = entity.data?.url || entity.data?.href;
    if (!href || !/^https?:\/\//i.test(href)) continue;
    const start = Math.max(0, Number(range.offset) || 0);
    const len = Math.max(0, Number(range.length) || 0);
    const label = text.slice(start, start + len).trim() || href;
    links.push({ start, length: len, text: label, url: href });
  }
  return links;
}

function extractInlineStyles(block) {
  const ranges = Array.isArray(block.inlineStyleRanges) ? block.inlineStyleRanges : [];
  return ranges
    .filter((r) => r && r.style && Number(r.length) > 0)
    .map((r) => ({
      offset: Math.max(0, Number(r.offset) || 0),
      length: Math.max(0, Number(r.length) || 0),
      style: String(r.style),
    }));
}

/**
 * Parse a FxTwitter API JSON payload into QuickTrans's canonical Article AST.
 * Exported for unit testing.
 */
export function parseFxTwitterPayload(payload, fallbackUrl = '') {
  const tweet = payload?.tweet;
  if (!tweet) {
    throw new Error(payload?.message || 'Tweet not found or unavailable');
  }

  const author = {
    name: tweet.author?.name || '',
    handle: tweet.author?.screen_name ? `@${tweet.author.screen_name}` : '',
    avatar: tweet.author?.avatar_url || '',
  };
  const canonicalUrl = tweet.url || fallbackUrl;

  // Case 1: Full X Article (Draft.js blocks + media_entities)
  if (tweet.article && tweet.article.content && Array.isArray(tweet.article.content.blocks)) {
    const article = tweet.article;
    const entityMap = buildEntityMap(article.content.entityMap);
    const mediaMap = buildMediaEntityMap(article.media_entities);
    const coverImage = article.cover_media?.media_info?.original_img_url || null;
    const blocks = [];
    let seq = 0;

    for (const rawBlock of article.content.blocks) {
      if (!rawBlock) continue;
      const bType = rawBlock.type || 'unstyled';

      if (bType === 'atomic') {
        const ranges = Array.isArray(rawBlock.entityRanges) ? rawBlock.entityRanges : [];
        let emitted = false;
        for (const range of ranges) {
          const entity = entityMap.get(String(range.key));
          if (!entity) continue;

          if (entity.type === 'MEDIA' && Array.isArray(entity.data?.mediaItems)) {
            for (const mi of entity.data.mediaItems) {
              const media = mediaMap.get(String(mi.mediaId));
              if (media?.url) {
                seq += 1;
                blocks.push({
                  id: `b${seq}`,
                  type: 'image',
                  url: media.url,
                  width: media.width,
                  height: media.height,
                  caption: entity.data?.caption || '',
                  translatable: false,
                });
                emitted = true;
              }
            }
          } else if (entity.type === 'MARKDOWN' && entity.data?.markdown) {
            const md = String(entity.data.markdown).trim();
            if (md) {
              seq += 1;
              const codeMatch = /^```([a-zA-Z0-9_-]*)\n([\s\S]*?)```$/.exec(md);
              blocks.push({
                id: `b${seq}`,
                type: 'code',
                lang: codeMatch?.[1] || '',
                text: codeMatch ? codeMatch[2].trimEnd() : md,
                translatable: false,
              });
              emitted = true;
            }
          } else if (entity.type === 'DIVIDER') {
            seq += 1;
            blocks.push({ id: `b${seq}`, type: 'divider', translatable: false });
            emitted = true;
          } else if (entity.type === 'TWEET' && entity.data?.tweetId) {
            seq += 1;
            blocks.push({
              id: `b${seq}`,
              type: 'embed',
              url: `https://x.com/i/status/${entity.data.tweetId}`,
              text: `Embedded X Post #${entity.data.tweetId}`,
              translatable: false,
            });
            emitted = true;
          }
        }
        if (!emitted && rawBlock.text?.trim()) {
          seq += 1;
          blocks.push({
            id: `b${seq}`,
            type: 'paragraph',
            text: rawBlock.text.trim(),
            links: [],
            styles: [],
            translatable: true,
          });
        }
        continue;
      }

      const text = String(rawBlock.text || '').trim();
      if (!text) continue;

      seq += 1;
      const links = extractInlineLinks(rawBlock, entityMap);
      const styles = extractInlineStyles(rawBlock);

      if (bType === 'header-one') {
        blocks.push({ id: `b${seq}`, type: 'heading', level: 1, text, links, styles, translatable: true });
      } else if (bType === 'header-two') {
        blocks.push({ id: `b${seq}`, type: 'heading', level: 2, text, links, styles, translatable: true });
      } else if (bType === 'header-three') {
        blocks.push({ id: `b${seq}`, type: 'heading', level: 3, text, links, styles, translatable: true });
      } else if (bType === 'blockquote') {
        blocks.push({ id: `b${seq}`, type: 'quote', text, links, styles, translatable: true });
      } else if (bType === 'code-block') {
        blocks.push({ id: `b${seq}`, type: 'code', lang: '', text: rawBlock.text, translatable: false });
      } else if (bType === 'unordered-list-item') {
        blocks.push({ id: `b${seq}`, type: 'list-item', ordered: false, text, links, styles, translatable: true });
      } else if (bType === 'ordered-list-item') {
        blocks.push({ id: `b${seq}`, type: 'list-item', ordered: true, text, links, styles, translatable: true });
      } else {
        blocks.push({ id: `b${seq}`, type: 'paragraph', text, links, styles, translatable: true });
      }
    }

    return {
      sourceType: 'x-article',
      url: canonicalUrl,
      title: article.title || `${author.name} on X`,
      author,
      createdAt: article.created_at || tweet.created_at || '',
      coverImage,
      blocks,
      stats: {
        views: tweet.views ?? null,
        likes: tweet.likes ?? null,
        bookmarks: tweet.bookmarks ?? null,
      },
    };
  }

  // Case 2: Standard Tweet or Long Note Tweet (with optional photos & quoted tweet)
  const blocks = [];
  let seq = 0;
  const paragraphs = String(tweet.text || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  for (const para of paragraphs) {
    seq += 1;
    blocks.push({
      id: `b${seq}`,
      type: 'paragraph',
      text: para,
      links: [],
      styles: [],
      translatable: true,
    });
  }

  const photos = tweet.media?.photos || [];
  for (const photo of photos) {
    if (!photo?.url) continue;
    seq += 1;
    blocks.push({
      id: `b${seq}`,
      type: 'image',
      url: photo.url,
      width: photo.width || null,
      height: photo.height || null,
      caption: photo.altText || '',
      translatable: false,
    });
  }

  if (tweet.quote?.text) {
    const qAuthor = tweet.quote.author?.screen_name ? `@${tweet.quote.author.screen_name}: ` : '';
    seq += 1;
    blocks.push({
      id: `b${seq}`,
      type: 'quote',
      text: `${qAuthor}${tweet.quote.text}`,
      links: [],
      styles: [],
      translatable: true,
    });
    for (const qPhoto of tweet.quote.media?.photos || []) {
      if (!qPhoto?.url) continue;
      seq += 1;
      blocks.push({
        id: `b${seq}`,
        type: 'image',
        url: qPhoto.url,
        width: qPhoto.width || null,
        height: qPhoto.height || null,
        caption: qPhoto.altText || '',
        translatable: false,
      });
    }
  }

  return {
    sourceType: 'x-post',
    url: canonicalUrl,
    title: `${author.name || author.handle || 'X Post'}`,
    author,
    createdAt: tweet.created_at || '',
    coverImage: null,
    blocks,
    stats: {
      views: tweet.views ?? null,
      likes: tweet.likes ?? null,
      bookmarks: tweet.bookmarks ?? null,
    },
  };
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, num) => {
      const code = Number(num);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    });
}

function stripTags(html) {
  return decodeHtmlEntities(
    String(html || '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
  )
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function resolveMaybeUrl(raw, baseUrl) {
  if (!raw) return null;
  try {
    const resolved = new URL(decodeHtmlEntities(raw.trim()), baseUrl);
    if (resolved.protocol === 'http:' || resolved.protocol === 'https:') {
      return resolved.toString();
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Lightweight zero-dependency HTML article extractor for general web pages (Substack, Medium, blogs).
 * Exported for unit testing.
 */
export function parseWebArticleHtml(html, baseUrl) {
  const titleMatch =
    /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i.exec(html) ||
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i.exec(html) ||
    /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1]).trim() : new URL(baseUrl).hostname;

  const ogImgMatch =
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i.exec(html) ||
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i.exec(html);
  const coverImage = ogImgMatch ? resolveMaybeUrl(ogImgMatch[1], baseUrl) : null;

  const authorMatch =
    /<meta[^>]+name=["']author["'][^>]+content=["']([^"']+)["']/i.exec(html) ||
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']author["']/i.exec(html);
  const authorName = authorMatch ? decodeHtmlEntities(authorMatch[1]).trim() : new URL(baseUrl).hostname;

  // Prefer <article> or <main> body; strip boilerplate tags
  const articleTag = /<article\b[^>]*>([\s\S]*?)<\/article>/i.exec(html);
  const mainTag = /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(html);
  const bodyTag = /<body\b[^>]*>([\s\S]*?)<\/body>/i.exec(html);
  let scope = articleTag?.[1] || mainTag?.[1] || bodyTag?.[1] || html;

  scope = scope
    .replace(/<(script|style|noscript|svg|nav|footer|aside|form|iframe)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');

  const blocks = [];
  let seq = 0;
  const seenImages = new Set(coverImage ? [coverImage] : []);
  const tokenRegex =
    /<(h1|h2|h3|p|blockquote|li|pre)\b[^>]*>([\s\S]*?)<\/\1>|<img\b([^>]*?)\/?>/gi;

  let match;
  while ((match = tokenRegex.exec(scope)) !== null) {
    if (match[1]) {
      const tag = match[1].toLowerCase();
      const inner = match[2];

      // Also extract any embedded <img> inside <p> / <figure>-like wrappers
      const imgInside = /<img\b([^>]*?)\/?>/gi;
      let im;
      const inlineImgs = [];
      while ((im = imgInside.exec(inner)) !== null) {
        const srcM = /\b(?:src|data-src)=["']([^"']+)["']/i.exec(im[1]);
        const url = srcM ? resolveMaybeUrl(srcM[1], baseUrl) : null;
        if (url && !seenImages.has(url)) {
          seenImages.add(url);
          const altM = /\balt=["']([^"']*)["']/i.exec(im[1]);
          inlineImgs.push({ url, caption: altM ? decodeHtmlEntities(altM[1]).trim() : '' });
        }
      }

      const text = stripTags(inner);
      if (text) {
        seq += 1;
        if (tag === 'pre') {
          blocks.push({ id: `b${seq}`, type: 'code', lang: '', text, translatable: false });
        } else if (tag === 'h1' || tag === 'h2' || tag === 'h3') {
          blocks.push({
            id: `b${seq}`,
            type: 'heading',
            level: Number(tag[1]),
            text,
            links: [],
            styles: [],
            translatable: true,
          });
        } else if (tag === 'blockquote') {
          blocks.push({ id: `b${seq}`, type: 'quote', text, links: [], styles: [], translatable: true });
        } else if (tag === 'li') {
          blocks.push({
            id: `b${seq}`,
            type: 'list-item',
            ordered: false,
            text,
            links: [],
            styles: [],
            translatable: true,
          });
        } else {
          blocks.push({ id: `b${seq}`, type: 'paragraph', text, links: [], styles: [], translatable: true });
        }
      }

      for (const imgItem of inlineImgs) {
        seq += 1;
        blocks.push({
          id: `b${seq}`,
          type: 'image',
          url: imgItem.url,
          width: null,
          height: null,
          caption: imgItem.caption,
          translatable: false,
        });
      }
    } else if (match[3]) {
      const attrs = match[3];
      const srcM = /\b(?:src|data-src)=["']([^"']+)["']/i.exec(attrs);
      const url = srcM ? resolveMaybeUrl(srcM[1], baseUrl) : null;
      if (url && !seenImages.has(url)) {
        seenImages.add(url);
        const altM = /\balt=["']([^"']*)["']/i.exec(attrs);
        seq += 1;
        blocks.push({
          id: `b${seq}`,
          type: 'image',
          url,
          width: null,
          height: null,
          caption: altM ? decodeHtmlEntities(altM[1]).trim() : '',
          translatable: false,
        });
      }
    }
  }

  return {
    sourceType: 'web',
    url: baseUrl,
    title,
    author: { name: authorName, handle: new URL(baseUrl).hostname, avatar: '' },
    createdAt: '',
    coverImage,
    blocks,
    stats: null,
  };
}

/**
 * Fetch an X Article / X post or general web article by URL.
 */
export async function fetchArticleByUrl(rawUrl) {
  const inputUrl = String(rawUrl || '').trim();
  if (!inputUrl) {
    throw new Error('Missing URL');
  }

  const xInfo = parseXStatusUrl(inputUrl);
  if (xInfo) {
    const apiUrl = `https://api.fxtwitter.com/${encodeURIComponent(xInfo.handle)}/status/${xInfo.tweetId}`;
    const res = await fetch(apiUrl, {
      headers: {
        'User-Agent': FXTWITTER_UA,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      throw new Error(`X article fetch failed (HTTP ${res.status}). Tip: You can also copy the article in your browser and paste rich text directly.`);
    }
    const payload = await res.json();
    if (payload?.code && payload.code !== 200) {
      throw new Error(payload?.message || `X article unavailable (code ${payload.code})`);
    }
    const parsed = parseFxTwitterPayload(payload, inputUrl);
    if (!parsed.blocks.length) {
      throw new Error('No readable content found in this X post. Try copying & pasting the rich article text directly.');
    }
    return parsed;
  }

  // Generic web article path (SSRF-guarded)
  const { res, finalUrl } = await safeFetchPublic(inputUrl, {
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
    },
    timeoutMs: 15000,
  });

  if (!res.ok) {
    throw new Error(`Web page fetch failed (HTTP ${res.status})`);
  }
  const contentType = String(res.headers.get('content-type') || '').toLowerCase();
  if (contentType && !contentType.includes('html') && !contentType.includes('xml') && !contentType.includes('text')) {
    throw new Error(`Unsupported content type: ${contentType}`);
  }

  const buf = await readResponseBufferWithLimit(res, MAX_HTML_BYTES);
  const html = buf.toString('utf8');
  const parsed = parseWebArticleHtml(html, finalUrl);
  if (!parsed.blocks.length) {
    throw new Error('Could not extract readable blocks from this page. Try copying the page content and pasting rich text directly.');
  }
  return parsed;
}

/**
 * SSRF-safe image proxy so external images (e.g. pbs.twimg.com) load reliably
 * and allow same-origin Canvas pixel reading for in-place OCR translation.
 */
export async function fetchProxiedImage(rawUrl) {
  const normalized = (await assertSafePublicUrl(rawUrl)).toString();
  const cached = imageProxyCache.get(normalized);
  if (cached && Date.now() < cached.expiresAt) {
    // LRU touch
    imageProxyCache.delete(normalized);
    imageProxyCache.set(normalized, cached);
    return { buffer: cached.buffer, contentType: cached.contentType, cached: true };
  }

  const { res } = await safeFetchPublic(normalized, {
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
    },
    timeoutMs: 15000,
  });

  if (!res.ok) {
    throw new Error(`Upstream image HTTP ${res.status}`);
  }

  const contentType = (res.headers.get('content-type') || 'application/octet-stream').split(';')[0].trim().toLowerCase();
  if (!contentType.startsWith('image/') && contentType !== 'application/octet-stream') {
    throw new Error(`Blocked non-image response (${contentType})`);
  }

  const buffer = await readResponseBufferWithLimit(res, MAX_IMAGE_BYTES);
  const resolvedType = contentType.startsWith('image/') ? contentType : 'image/jpeg';

  if (imageProxyCache.size >= IMAGE_CACHE_MAX) {
    const oldest = imageProxyCache.keys().next().value;
    if (oldest !== undefined) imageProxyCache.delete(oldest);
  }
  imageProxyCache.set(normalized, {
    buffer,
    contentType: resolvedType,
    expiresAt: Date.now() + IMAGE_CACHE_TTL_MS,
  });

  return { buffer, contentType: resolvedType, cached: false };
}
