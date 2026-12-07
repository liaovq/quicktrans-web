import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import {
  detectImageText,
  warmupOcrEngine,
  getOcrWorkerStatus,
} from './ocr.js';
import {
  translateFreeOrLocal,
  translateBlocksFreeOrLocal,
  getOllamaStatus,
  testLlmConfig,
} from './translate.js';
import {
  fetchArticleByUrl,
  fetchProxiedImage,
} from './article.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '../public');
const PORT = Number(process.env.PORT || 3456);
const HOST = process.env.HOST || '127.0.0.1';
const BASE_PATH = normalizeBasePath(process.env.BASE_PATH || '');
const MAX_BODY_BYTES = 20 * 1024 * 1024; // 20 MB

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

const COMPRESSIBLE_EXTS = new Set(['.html', '.css', '.js', '.json', '.webmanifest', '.svg']);

/** @type {Map<string, { ext: string, mime: string, etag: string, raw: Buffer, gzip: Buffer|null, br: Buffer|null }>} */
const staticCache = new Map();

function normalizeBasePath(raw) {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed || trimmed === '/') return '';
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

function stripBasePath(pathname) {
  if (!BASE_PATH) return pathname;
  if (pathname === BASE_PATH) return '/';
  if (pathname.startsWith(`${BASE_PATH}/`)) {
    return pathname.slice(BASE_PATH.length) || '/';
  }
  return pathname;
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

async function readJsonBody(req) {
  let total = 0;
  const chunks = [];
  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) {
      throw new Error('Request payload too large');
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

async function loadStaticAsset(resolved) {
  const cached = staticCache.get(resolved);
  if (cached) return cached;

  const stat = await fs.stat(resolved);
  if (!stat.isFile()) return null;

  const ext = path.extname(resolved).toLowerCase();
  const raw = await fs.readFile(resolved);
  const hash = crypto.createHash('sha256').update(raw).digest('hex').slice(0, 16);
  const etag = `"${hash}"`;
  const compressible = COMPRESSIBLE_EXTS.has(ext) && raw.length >= 256;

  const entry = {
    ext,
    mime: MIME_TYPES[ext] || 'application/octet-stream',
    etag,
    raw,
    gzip: compressible ? zlib.gzipSync(raw, { level: 9 }) : null,
    br: compressible
      ? zlib.brotliCompressSync(raw, {
          params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6 },
        })
      : null,
  };
  staticCache.set(resolved, entry);
  return entry;
}

async function preloadStaticAssets() {
  try {
    const files = await fs.readdir(PUBLIC_DIR);
    await Promise.all(
      files.map((name) => loadStaticAsset(path.join(PUBLIC_DIR, name)).catch(() => null))
    );
  } catch (err) {
    console.warn('[static] Preload failed:', err.message);
  }
}

function getCacheControl(relative, hasVersionQuery) {
  if (relative === 'sw.js') {
    return 'no-cache, no-store, must-revalidate';
  }
  if (relative === 'index.html') {
    return 'public, max-age=0, must-revalidate';
  }
  if (hasVersionQuery) {
    return 'public, max-age=31536000, immutable';
  }
  return 'public, max-age=604800, stale-while-revalidate=86400';
}

async function serveStatic(req, reqPath, url, res) {
  const relative = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
  const resolved = path.resolve(PUBLIC_DIR, relative);
  if (resolved !== PUBLIC_DIR && !resolved.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  try {
    const asset = await loadStaticAsset(resolved);
    if (!asset) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    const cacheControl = getCacheControl(relative, url.searchParams.has('v'));
    const headers = {
      'Content-Type': asset.mime,
      'Cache-Control': cacheControl,
      ETag: asset.etag,
    };
    if (asset.br || asset.gzip) {
      headers.Vary = 'Accept-Encoding';
    }

    const inm = req.headers['if-none-match'];
    if (inm && inm.split(',').some((tag) => tag.trim() === asset.etag || tag.trim() === `W/${asset.etag}`)) {
      res.writeHead(304, headers);
      res.end();
      return;
    }

    const acceptEncoding = String(req.headers['accept-encoding'] || '');
    let payload = asset.raw;
    if (asset.br && acceptEncoding.includes('br')) {
      payload = asset.br;
      headers['Content-Encoding'] = 'br';
    } else if (asset.gzip && acceptEncoding.includes('gzip')) {
      payload = asset.gzip;
      headers['Content-Encoding'] = 'gzip';
    }

    headers['Content-Length'] = payload.length;
    res.writeHead(200, headers);
    if (req.method === 'HEAD') {
      res.end();
    } else {
      res.end(payload);
    }
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
}

async function handleApi(req, res, pathname, url) {
  if (req.method === 'GET' && pathname === '/api/health') {
    const ollama = await getOllamaStatus();
    sendJson(res, 200, {
      ok: true,
      platform: process.platform,
      basePath: BASE_PATH || '/',
      ocr: getOcrWorkerStatus(),
      ollama,
    });
    return;
  }

  if (req.method === 'GET' && pathname === '/api/ollama-status') {
    const targetUrl = url.searchParams.get('url') || 'http://localhost:11434';
    const status = await getOllamaStatus(targetUrl, { forceRefresh: true });
    sendJson(res, 200, status);
    return;
  }

  if (req.method === 'POST' && pathname === '/api/llm-test') {
    const body = await readJsonBody(req);
    const result = await testLlmConfig({
      type: body.type || 'ollama',
      baseUrl: body.baseUrl,
      apiKey: body.apiKey,
      model: body.model,
      targetLang: body.targetLang || 'zh-CN',
    });
    sendJson(res, 200, result);
    return;
  }

  if (req.method === 'POST' && pathname === '/api/fetch-article') {
    const t0 = performance.now();
    const body = await readJsonBody(req);
    if (!body.url) {
      sendJson(res, 400, { error: 'Missing url' });
      return;
    }
    const article = await fetchArticleByUrl(body.url);
    sendJson(res, 200, {
      ...article,
      timings: { fetchMs: Math.round(performance.now() - t0) },
    });
    return;
  }

  if (req.method === 'GET' && pathname === '/api/proxy-image') {
    const targetUrl = url.searchParams.get('url');
    if (!targetUrl) {
      sendJson(res, 400, { error: 'Missing url query parameter' });
      return;
    }
    try {
      const { buffer, contentType } = await fetchProxiedImage(targetUrl);
      res.writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': buffer.length,
        'Cache-Control': 'public, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
      });
      res.end(buffer);
    } catch (err) {
      sendJson(res, 400, { error: err?.message || 'Image proxy failed' });
    }
    return;
  }

  if (req.method === 'POST' && pathname === '/api/translate') {
    const t0 = performance.now();
    const body = await readJsonBody(req);
    const result = await translateFreeOrLocal({
      text: body.text || '',
      sourceLang: body.sourceLang || 'auto',
      targetLang: body.targetLang || 'zh-CN',
      freeProvider: body.freeProvider || 'auto',
      ollamaUrl: body.ollamaUrl,
      ollamaModel: body.ollamaModel,
      llmConfig: body.llmConfig,
      context: body.context,
    });
    sendJson(res, 200, {
      ...result,
      timings: { translateMs: Math.round(performance.now() - t0) },
    });
    return;
  }

  if (req.method === 'POST' && pathname === '/api/ocr') {
    const t0 = performance.now();
    const body = await readJsonBody(req);
    if (!body.imageDataUrl) {
      sendJson(res, 400, { error: 'Missing imageDataUrl' });
      return;
    }

    const ocrResult = await detectImageText(body.imageDataUrl);
    const ocrMs = Math.round(performance.now() - t0);
    const boxes = ocrResult.boxes.map((box) => ({
      x: box.x,
      y: box.y,
      width: box.width,
      height: box.height,
      lineHeight: box.lineHeight || box.height,
      lineCount: box.lineCount || 1,
      confidence: box.confidence,
      text: box.text,
    }));

    sendJson(res, 200, {
      ocrEngine: ocrResult.engine,
      width: ocrResult.width,
      height: ocrResult.height,
      boxes,
      timings: {
        ocrMs,
        ...(ocrResult.timings || {}),
      },
    });
    return;
  }

  if (req.method === 'POST' && pathname === '/api/translate-blocks') {
    const t0 = performance.now();
    const body = await readJsonBody(req);
    const rawBlocks = Array.isArray(body.blocks) ? body.blocks : [];
    const transRes = rawBlocks.length
      ? await translateBlocksFreeOrLocal({
          blocks: rawBlocks.map((b) => (typeof b === 'string' ? { text: b } : b)),
          sourceLang: body.sourceLang || 'auto',
          targetLang: body.targetLang || 'zh-CN',
          freeProvider: body.freeProvider || 'auto',
          ollamaUrl: body.ollamaUrl,
          ollamaModel: body.ollamaModel,
          llmConfig: body.llmConfig,
          context: body.context,
        })
      : { provider: 'none', translations: [], cacheHits: 0 };

    sendJson(res, 200, {
      translationProvider: transRes.provider,
      translations: transRes.translations,
      cacheHits: transRes.cacheHits,
      ...(transRes.fallbackFrom
        ? { fallbackFrom: transRes.fallbackFrom, fallbackReason: transRes.fallbackReason }
        : {}),
      timings: { translateMs: Math.round(performance.now() - t0) },
    });
    return;
  }

  if (req.method === 'POST' && pathname === '/api/translate-image') {
    const t0 = performance.now();
    const body = await readJsonBody(req);
    const {
      imageDataUrl,
      sourceLang = 'auto',
      targetLang = 'zh-CN',
      freeProvider = 'auto',
      ollamaUrl,
      ollamaModel,
      llmConfig,
    } = body;

    if (!imageDataUrl) {
      sendJson(res, 400, { error: 'Missing imageDataUrl' });
      return;
    }

    const ocrStart = performance.now();
    const ocrResult = await detectImageText(imageDataUrl);
    const ocrMs = Math.round(performance.now() - ocrStart);

    const transStart = performance.now();
    const { provider, translations } = ocrResult.boxes.length
      ? await translateBlocksFreeOrLocal({
          blocks: ocrResult.boxes,
          sourceLang,
          targetLang,
          freeProvider,
          ollamaUrl,
          ollamaModel,
          llmConfig,
        })
      : { provider: 'none', translations: [] };
    const translateMs = Math.round(performance.now() - transStart);

    const blocks = ocrResult.boxes.map((box, index) => ({
      x: box.x,
      y: box.y,
      width: box.width,
      height: box.height,
      lineHeight: box.lineHeight || box.height,
      lineCount: box.lineCount || 1,
      confidence: box.confidence,
      original: box.text,
      translated: translations[index] ?? box.text,
    }));

    sendJson(res, 200, {
      ocrEngine: ocrResult.engine,
      translationProvider: provider,
      width: ocrResult.width,
      height: ocrResult.height,
      blocks,
      timings: {
        ocrMs,
        translateMs,
        totalMs: Math.round(performance.now() - t0),
        ...(ocrResult.timings || {}),
      },
    });
    return;
  }

  sendJson(res, 404, { error: 'API route not found' });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    // Ensure subpath root redirects `/subpath` -> `/subpath/` so relative `./` assets resolve
    if (BASE_PATH && url.pathname === BASE_PATH) {
      res.writeHead(302, { Location: `${BASE_PATH}/` });
      res.end();
      return;
    }

    const pathname = stripBasePath(url.pathname);
    if (pathname.startsWith('/api/')) {
      await handleApi(req, res, pathname, url);
    } else {
      await serveStatic(req, pathname, url, res);
    }
  } catch (err) {
    console.error('[server error]', err);
    if (!res.headersSent) {
      sendJson(res, 500, { error: err?.message || 'Internal server error' });
    }
  }
});

server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;

await preloadStaticAssets();

server.listen(PORT, HOST, () => {
  console.log(`QuickTrans running at http://${HOST}:${PORT}${BASE_PATH || '/'}`);
  warmupOcrEngine();
});
