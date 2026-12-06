const LANG_NAMES = {
  auto: 'Auto Detect',
  'zh-CN': 'Simplified Chinese (简体中文)',
  'zh-TW': 'Traditional Chinese (繁體中文)',
  en: 'English',
  ja: 'Japanese (日本語)',
  ko: 'Korean (한국어)',
  fr: 'French (Français)',
  de: 'German (Deutsch)',
  es: 'Spanish (Español)',
  ru: 'Russian (Русский)',
};

const MYMEMORY_CODES = {
  'zh-CN': 'zh-CN',
  'zh-TW': 'zh-TW',
  en: 'en',
  ja: 'ja',
  ko: 'ko',
  fr: 'fr',
  de: 'de',
  es: 'es',
  ru: 'ru',
};

const USER_AGENT = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const CACHE_MAX_ENTRIES = 1000;
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const COOLDOWN_MS = 30 * 1000; // 30s circuit-breaker cooldown after HTTP 429 / CAPTCHA
const OLLAMA_STATUS_TTL_MS = 15 * 1000;
const BATCH_MAX_ITEMS = 30;
const BATCH_MAX_CHARS = 3500;

/** @type {Map<string, { translatedText: string, detectedLang: string, provider: string, expiresAt: number }>} */
const translationCache = new Map();

/** @type {Map<string, number>} */
const providerCooldowns = new Map();

/** @type {Map<string, { status: { available: boolean, models: string[] }, expiresAt: number }>} */
const ollamaStatusCache = new Map();

function getLangLabel(code) {
  return LANG_NAMES[code] || code;
}

function getCacheKey(freeProvider, sourceLang, targetLang, text) {
  return `${freeProvider || 'auto'}|${sourceLang || 'auto'}|${targetLang || 'zh-CN'}|${text}`;
}

function getCachedTranslation(key) {
  const hit = translationCache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    translationCache.delete(key);
    return null;
  }
  // Refresh LRU order
  translationCache.delete(key);
  translationCache.set(key, hit);
  return {
    translatedText: hit.translatedText,
    detectedLang: hit.detectedLang,
    provider: hit.provider,
    cached: true,
  };
}

function setCachedTranslation(key, value) {
  if (!value?.translatedText) return;
  if (translationCache.size >= CACHE_MAX_ENTRIES) {
    const oldestKey = translationCache.keys().next().value;
    if (oldestKey !== undefined) translationCache.delete(oldestKey);
  }
  translationCache.set(key, {
    translatedText: value.translatedText,
    detectedLang: value.detectedLang,
    provider: value.provider,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

function isCoolingDown(providerId) {
  const until = providerCooldowns.get(providerId);
  if (!until) return false;
  if (Date.now() >= until) {
    providerCooldowns.delete(providerId);
    return false;
  }
  return true;
}

function markRateLimited(providerId, reason) {
  providerCooldowns.set(providerId, Date.now() + COOLDOWN_MS);
  console.warn(`[translate] ${providerId} rate-limited (${reason}); cooling down for ${COOLDOWN_MS / 1000}s`);
}

function isRateLimitSignal(status, bodySnippet = '') {
  if (status === 429 || status === 403 || status === 503) return true;
  const trimmed = bodySnippet.trimStart().toLowerCase();
  return trimmed.startsWith('<!doctype') || trimmed.startsWith('<html') || trimmed.includes('automated queries');
}

/**
 * Parse response payload from Google's `/translate_a/t` endpoint for 1..N `q` parameters.
 * Exported for unit testing.
 */
export function parseGoogleBatchResponse(data, expectedCount, fallbackSourceLang = 'auto') {
  if (typeof data === 'string') {
    if (expectedCount !== 1) {
      throw new Error(`Expected ${expectedCount} translations, got scalar string`);
    }
    return [{ translatedText: data, detectedLang: fallbackSourceLang }];
  }

  if (!Array.isArray(data)) {
    throw new Error('Unexpected non-array response from Google batch endpoint');
  }

  // Handle single-item `[translated, detectedLang]` flat tuple edge case
  if (
    expectedCount === 1 &&
    data.length === 2 &&
    typeof data[0] === 'string' &&
    typeof data[1] === 'string' &&
    data[1].length <= 12
  ) {
    return [{ translatedText: data[0], detectedLang: data[1] || fallbackSourceLang }];
  }

  if (data.length !== expectedCount) {
    throw new Error(`Google batch count mismatch: expected ${expectedCount}, got ${data.length}`);
  }

  return data.map((item) => {
    if (typeof item === 'string') {
      return { translatedText: item, detectedLang: fallbackSourceLang };
    }
    if (Array.isArray(item) && typeof item[0] === 'string') {
      return {
        translatedText: item[0],
        detectedLang: typeof item[1] === 'string' ? item[1] : fallbackSourceLang,
      };
    }
    throw new Error('Unexpected element shape in Google batch response');
  });
}

/**
 * Fast batch-capable Google Translate `/translate_a/t` POST request.
 * Supports 1..N texts in a single HTTP request with exact 1-to-1 JSON array output.
 */
async function translateBatchViaGoogleT({
  texts,
  sourceLang,
  targetLang,
  endpointUrl,
  providerId,
  providerLabel,
}) {
  const sl = !sourceLang || sourceLang === 'auto' ? 'auto' : sourceLang;
  const tl = targetLang || 'zh-CN';
  const query = new URLSearchParams({ sl, tl });
  const body = new URLSearchParams();
  for (const t of texts) {
    body.append('q', t);
  }

  const sep = endpointUrl.includes('?') ? '&' : '?';
  const res = await fetch(`${endpointUrl}${sep}${query.toString()}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
      'User-Agent': USER_AGENT,
    },
    body,
    signal: AbortSignal.timeout(10000),
  });

  const rawText = await res.text();
  if (!res.ok || isRateLimitSignal(res.status, rawText)) {
    if (isRateLimitSignal(res.status, rawText)) {
      markRateLimited(providerId, `HTTP ${res.status}`);
    }
    throw new Error(`${providerId} HTTP ${res.status}`);
  }

  let data;
  try {
    data = JSON.parse(rawText);
  } catch {
    if (isRateLimitSignal(res.status, rawText)) {
      markRateLimited(providerId, 'HTML challenge');
    }
    throw new Error(`${providerId} returned non-JSON payload`);
  }

  const parsed = parseGoogleBatchResponse(data, texts.length, sl);
  return parsed.map((entry, idx) => {
    if (!entry.translatedText && texts[idx].trim()) {
      throw new Error(`${providerId} returned empty translation`);
    }
    return {
      translatedText: entry.translatedText,
      detectedLang: entry.detectedLang,
      provider: providerLabel,
    };
  });
}

/**
 * Legacy single-text Google Translate public GTX endpoint (fallback).
 */
async function translateViaGoogleGtxSingle(text, sourceLang, targetLang) {
  const sl = !sourceLang || sourceLang === 'auto' ? 'auto' : sourceLang;
  const tl = targetLang || 'zh-CN';
  const params = new URLSearchParams({
    client: 'gtx',
    sl,
    tl,
    dt: 't',
    q: text,
  });

  const res = await fetch(`https://translate.googleapis.com/translate_a/single?${params.toString()}`, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(10000),
  });

  const rawText = await res.text();
  if (!res.ok || isRateLimitSignal(res.status, rawText)) {
    if (isRateLimitSignal(res.status, rawText)) {
      markRateLimited('google-gtx-single', `HTTP ${res.status}`);
    }
    throw new Error(`Google GTX HTTP ${res.status}`);
  }

  let data;
  try {
    data = JSON.parse(rawText);
  } catch {
    throw new Error('Google GTX returned non-JSON payload');
  }

  const segments = Array.isArray(data?.[0]) ? data[0] : [];
  const translated = segments.map((seg) => seg?.[0] || '').join('');
  const detectedLang = typeof data?.[2] === 'string' ? data[2] : sl;
  if (!translated && text.trim()) {
    throw new Error('Empty translation returned by Google GTX');
  }
  return { translatedText: translated, detectedLang, provider: 'google-free' };
}

/**
 * Fallback free translation via MyMemory public API.
 */
async function translateViaMyMemory(text, sourceLang, targetLang) {
  const sl = !sourceLang || sourceLang === 'auto' ? 'en' : (MYMEMORY_CODES[sourceLang] || sourceLang);
  const tl = MYMEMORY_CODES[targetLang] || targetLang || 'zh-CN';
  if (sl === tl) {
    return { translatedText: text, detectedLang: sl, provider: 'mymemory-free' };
  }
  const params = new URLSearchParams({
    q: text.slice(0, 500),
    langpair: `${sl}|${tl}`,
  });
  const res = await fetch(`https://api.mymemory.translated.net/get?${params.toString()}`, {
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) {
    if (res.status === 429) {
      markRateLimited('mymemory', 'HTTP 429');
    }
    throw new Error(`MyMemory HTTP ${res.status}`);
  }
  const data = await res.json();
  const translated = data?.responseData?.translatedText;
  if (!translated) {
    throw new Error(data?.responseDetails || 'MyMemory returned empty translation');
  }
  return { translatedText: translated, detectedLang: sl, provider: 'mymemory-free' };
}

/**
 * Optional local translation via Ollama (http://localhost:11434).
 */
export async function translateViaOllama({ text, sourceLang, targetLang, ollamaUrl, ollamaModel }) {
  const base = (ollamaUrl || 'http://localhost:11434').trim().replace(/\/+$/, '');
  const model = (ollamaModel || 'qwen2.5:7b').trim();
  const targetLabel = getLangLabel(targetLang);
  const sourceNote = sourceLang && sourceLang !== 'auto'
    ? `from ${getLangLabel(sourceLang)} `
    : '';

  const res = await fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      stream: false,
      options: { temperature: 0.1 },
      messages: [
        {
          role: 'system',
          content: `You are a fast, accurate translator. Translate the user's text ${sourceNote}into ${targetLabel}. Output ONLY the translated text with no quotes, notes, or explanations.`,
        },
        { role: 'user', content: text },
      ],
    }),
    signal: AbortSignal.timeout(30000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Ollama HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }
  const data = await res.json();
  const translatedText = data?.message?.content?.trim();
  if (!translatedText) {
    throw new Error('Ollama returned an empty response');
  }
  return { translatedText, detectedLang: sourceLang || 'auto', provider: `ollama:${model}` };
}

/**
 * Check whether local Ollama is reachable and list available models.
 * Caches negative/positive results briefly unless `forceRefresh` is true.
 */
export async function getOllamaStatus(ollamaUrl = 'http://localhost:11434', { forceRefresh = false } = {}) {
  const base = (ollamaUrl || 'http://localhost:11434').trim().replace(/\/+$/, '');
  if (!forceRefresh) {
    const cached = ollamaStatusCache.get(base);
    if (cached && Date.now() < cached.expiresAt) {
      return cached.status;
    }
  }
  let status = { available: false, models: [] };
  try {
    const res = await fetch(`${base}/api/tags`, { signal: AbortSignal.timeout(1500) });
    if (res.ok) {
      const data = await res.json();
      const models = Array.isArray(data?.models) ? data.models.map((m) => m.name) : [];
      status = { available: true, models };
    }
  } catch {
    status = { available: false, models: [] };
  }
  ollamaStatusCache.set(base, { status, expiresAt: Date.now() + OLLAMA_STATUS_TTL_MS });
  return status;
}

const GOOGLE_BATCH_PROVIDERS = [
  {
    id: 'google-clients5-t',
    label: 'google-fast',
    url: 'https://clients5.google.com/translate_a/t?client=dict-chrome-ex',
  },
  {
    id: 'google-gtx-t',
    label: 'google-free',
    url: 'https://translate.googleapis.com/translate_a/t?client=gtx',
  },
];

/**
 * Translate a batch of 1..N texts using Google's native multi-`q` POST endpoints
 * with circuit-breaker awareness and automatic fallback.
 */
async function translateGoogleBatchChunk(texts, sourceLang, targetLang) {
  const errors = [];
  for (const prov of GOOGLE_BATCH_PROVIDERS) {
    if (isCoolingDown(prov.id)) {
      errors.push(`${prov.id} cooling down`);
      continue;
    }
    try {
      return await translateBatchViaGoogleT({
        texts,
        sourceLang,
        targetLang,
        endpointUrl: prov.url,
        providerId: prov.id,
        providerLabel: prov.label,
      });
    } catch (err) {
      errors.push(err.message);
    }
  }
  throw new Error(errors.join('; ') || 'All Google batch providers unavailable');
}

/**
 * Split a list of strings into safe batch chunks bounded by item count and char length.
 * Exported for unit testing.
 */
export function chunkTextsForBatch(texts, maxItems = BATCH_MAX_ITEMS, maxChars = BATCH_MAX_CHARS) {
  const chunks = [];
  let current = [];
  let currentChars = 0;

  for (let i = 0; i < texts.length; i += 1) {
    const t = texts[i];
    const len = t.length;
    if (current.length > 0 && (current.length >= maxItems || currentChars + len > maxChars)) {
      chunks.push(current);
      current = [];
      currentChars = 0;
    }
    current.push({ index: i, text: t });
    currentChars += len;
  }
  if (current.length > 0) chunks.push(current);
  return chunks;
}

/**
 * Translate single text using the fast free/local engine cascade with LRU cache.
 */
export async function translateFreeOrLocal({
  text,
  sourceLang = 'auto',
  targetLang = 'zh-CN',
  freeProvider = 'auto',
  ollamaUrl,
  ollamaModel,
}) {
  if (!text || !text.trim()) {
    return { translatedText: '', detectedLang: sourceLang, provider: 'none', cached: false };
  }

  if (sourceLang && sourceLang !== 'auto' && sourceLang === targetLang) {
    return { translatedText: text, detectedLang: sourceLang, provider: 'same-lang', cached: false };
  }

  const cacheKey = getCacheKey(freeProvider, sourceLang, targetLang, text);
  const cached = getCachedTranslation(cacheKey);
  if (cached) return cached;

  if (freeProvider === 'ollama') {
    const res = await translateViaOllama({ text, sourceLang, targetLang, ollamaUrl, ollamaModel });
    setCachedTranslation(cacheKey, res);
    return { ...res, cached: false };
  }

  const errors = [];

  // 1. Fast Google multi-q POST endpoints (clients5 -> gtx/t)
  if (text.length <= BATCH_MAX_CHARS) {
    try {
      const [first] = await translateGoogleBatchChunk([text], sourceLang, targetLang);
      setCachedTranslation(cacheKey, first);
      return { ...first, cached: false };
    } catch (err) {
      errors.push(err.message);
    }
  } else {
    // Split very long text by paragraphs and batch-translate
    const parts = text.split(/\n{2,}/);
    if (parts.length > 1) {
      try {
        const chunks = chunkTextsForBatch(parts);
        const translatedParts = new Array(parts.length);
        let dominantProvider = 'google-fast';
        let detectedLang = sourceLang;
        for (const chunk of chunks) {
          const out = await translateGoogleBatchChunk(chunk.map((c) => c.text), sourceLang, targetLang);
          out.forEach((item, j) => {
            translatedParts[chunk[j].index] = item.translatedText;
            dominantProvider = item.provider;
            if (detectedLang === 'auto' && item.detectedLang) detectedLang = item.detectedLang;
          });
        }
        const combined = {
          translatedText: translatedParts.join('\n\n'),
          detectedLang,
          provider: dominantProvider,
        };
        setCachedTranslation(cacheKey, combined);
        return { ...combined, cached: false };
      } catch (err) {
        errors.push(err.message);
      }
    }
  }

  // 2. Fallback to legacy single Google GTX endpoint if not cooling down
  if (!isCoolingDown('google-gtx-single')) {
    try {
      const res = await translateViaGoogleGtxSingle(text, sourceLang, targetLang);
      setCachedTranslation(cacheKey, res);
      return { ...res, cached: false };
    } catch (err) {
      errors.push(err.message);
    }
  }

  // 3. Fallback to MyMemory if not cooling down
  if (!isCoolingDown('mymemory')) {
    try {
      const res = await translateViaMyMemory(text, sourceLang, targetLang);
      setCachedTranslation(cacheKey, res);
      return { ...res, cached: false };
    } catch (err) {
      errors.push(err.message);
    }
  }

  // 4. Last-resort fallback to local Ollama (cached probe)
  const ollama = await getOllamaStatus(ollamaUrl);
  if (ollama.available && ollama.models.length > 0) {
    const res = await translateViaOllama({
      text,
      sourceLang,
      targetLang,
      ollamaUrl,
      ollamaModel: ollamaModel || ollama.models[0],
    });
    setCachedTranslation(cacheKey, res);
    return { ...res, cached: false };
  }

  throw new Error(`Free translation failed (${errors.join(' | ')})`);
}

/**
 * Split leading bullet characters so OCR markers like "• Conversation" translate cleanly.
 */
function splitLeadingBullet(rawText) {
  const match = /^([•·▪▫◦‣⁃\-*]\s+)(.+)$/.exec(rawText.trim());
  if (!match) return { prefix: '', body: rawText.trim() };
  return { prefix: match[1], body: match[2].trim() };
}

function isNonTranslatableToken(text) {
  const t = text.trim();
  if (!t) return true;
  if (/^@[a-zA-Z0-9_.-]+$/.test(t)) return true;
  if (/^https?:\/\/\S+$/i.test(t)) return true;
  if (/^[\d.,%+\-/:KMBkmb万亿\s]+$/.test(t)) return true;
  return false;
}

/**
 * Translate merged paragraph blocks in minimal batched HTTP requests (typically 1 POST for an
 * entire image) with deduplication, LRU caching, and circuit-breaker fallback.
 */
export async function translateBlocksFreeOrLocal({
  blocks,
  sourceLang = 'auto',
  targetLang = 'zh-CN',
  freeProvider = 'auto',
  ollamaUrl,
  ollamaModel,
}) {
  if (!blocks.length) return { provider: 'none', translations: [], cacheHits: 0 };

  const splitItems = blocks.map((b) => splitLeadingBullet(b.text || b.original || ''));
  const results = new Array(blocks.length);
  const providerCounts = new Map();
  let cacheHits = 0;

  // Step 1: Resolve non-translatable tokens, same-language, and LRU cache hits; deduplicate misses
  /** @type {Map<string, number[]>} */
  const uniqueMisses = new Map();

  for (let i = 0; i < blocks.length; i += 1) {
    const rawText = blocks[i].text ?? blocks[i].original ?? '';
    const { prefix, body } = splitItems[i];
    if (!body || isNonTranslatableToken(body)) {
      results[i] = rawText;
      continue;
    }
    if (sourceLang && sourceLang !== 'auto' && sourceLang === targetLang) {
      results[i] = rawText;
      providerCounts.set('same-lang', (providerCounts.get('same-lang') || 0) + 1);
      continue;
    }

    const cacheKey = getCacheKey(freeProvider, sourceLang, targetLang, body);
    const cached = getCachedTranslation(cacheKey);
    if (cached) {
      cacheHits += 1;
      providerCounts.set(cached.provider, (providerCounts.get(cached.provider) || 0) + 1);
      results[i] = `${prefix}${cached.translatedText}`;
      continue;
    }

    if (!uniqueMisses.has(body)) uniqueMisses.set(body, []);
    uniqueMisses.get(body).push(i);
  }

  const missBodies = [...uniqueMisses.keys()];

  if (missBodies.length > 0) {
    if (freeProvider === 'ollama') {
      // Ollama runs locally: limit concurrency to 2
      let cursor = 0;
      const worker = async () => {
        while (cursor < missBodies.length) {
          const body = missBodies[cursor];
          cursor += 1;
          const indices = uniqueMisses.get(body);
          try {
            const res = await translateViaOllama({
              text: body,
              sourceLang,
              targetLang,
              ollamaUrl,
              ollamaModel,
            });
            setCachedTranslation(getCacheKey(freeProvider, sourceLang, targetLang, body), res);
            for (const idx of indices) {
              results[idx] = `${splitItems[idx].prefix}${res.translatedText}`;
              providerCounts.set(res.provider, (providerCounts.get(res.provider) || 0) + 1);
            }
          } catch {
            for (const idx of indices) {
              results[idx] = blocks[idx].text ?? blocks[idx].original ?? '';
            }
          }
        }
      };
      await Promise.all(Array.from({ length: Math.min(2, missBodies.length) }, () => worker()));
    } else {
      // Fast native batch path: chunk unique bodies and send 1 request per chunk
      const chunks = chunkTextsForBatch(missBodies);
      for (const chunk of chunks) {
        const chunkTexts = chunk.map((c) => c.text);
        try {
          const batchRes = await translateGoogleBatchChunk(chunkTexts, sourceLang, targetLang);
          for (let j = 0; j < chunk.length; j += 1) {
            const body = chunk[j].text;
            const res = batchRes[j];
            setCachedTranslation(getCacheKey(freeProvider, sourceLang, targetLang, body), res);
            const indices = uniqueMisses.get(body);
            for (const idx of indices) {
              results[idx] = `${splitItems[idx].prefix}${res.translatedText}`;
              providerCounts.set(res.provider, (providerCounts.get(res.provider) || 0) + 1);
            }
          }
        } catch (batchErr) {
          console.warn(`[translate] Batch chunk failed (${batchErr.message}); falling back per-item`);
          // Fallback with gentle concurrency (max 2) through circuit-breaker-protected cascade
          let cur = 0;
          const fallbackWorker = async () => {
            while (cur < chunk.length) {
              const body = chunk[cur].text;
              cur += 1;
              const indices = uniqueMisses.get(body);
              try {
                const res = await translateFreeOrLocal({
                  text: body,
                  sourceLang,
                  targetLang,
                  freeProvider,
                  ollamaUrl,
                  ollamaModel,
                });
                for (const idx of indices) {
                  results[idx] = `${splitItems[idx].prefix}${res.translatedText}`;
                  providerCounts.set(res.provider, (providerCounts.get(res.provider) || 0) + 1);
                }
              } catch {
                for (const idx of indices) {
                  results[idx] = blocks[idx].text ?? blocks[idx].original ?? '';
                }
              }
            }
          };
          await Promise.all(Array.from({ length: Math.min(2, chunk.length) }, () => fallbackWorker()));
        }
      }
    }
  }

  let dominantProvider = freeProvider === 'ollama' ? `ollama:${ollamaModel || 'local'}` : 'google-fast';
  let maxCount = 0;
  for (const [prov, count] of providerCounts.entries()) {
    if (count > maxCount) {
      maxCount = count;
      dominantProvider = prov;
    }
  }

  return { provider: dominantProvider, translations: results, cacheHits };
}

/**
 * Reset internal caches/cooldowns (for unit tests).
 */
export function __resetTranslateStateForTests() {
  translationCache.clear();
  providerCooldowns.clear();
  ollamaStatusCache.clear();
}
