import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { detectImageText } from './ocr.js';
import {
  translateFreeOrLocal,
  translateBlocksFreeOrLocal,
  getOllamaStatus,
} from './translate.js';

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

async function serveStatic(reqPath, res) {
  const relative = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
  const resolved = path.resolve(PUBLIC_DIR, relative);
  if (resolved !== PUBLIC_DIR && !resolved.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  try {
    const stat = await fs.stat(resolved);
    if (!stat.isFile()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    const content = await fs.readFile(resolved);
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Content-Length': content.length,
    });
    res.end(content);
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
      ollama,
    });
    return;
  }

  if (req.method === 'GET' && pathname === '/api/ollama-status') {
    const targetUrl = url.searchParams.get('url') || 'http://localhost:11434';
    const status = await getOllamaStatus(targetUrl);
    sendJson(res, 200, status);
    return;
  }

  if (req.method === 'POST' && pathname === '/api/translate') {
    const body = await readJsonBody(req);
    const result = await translateFreeOrLocal({
      text: body.text || '',
      sourceLang: body.sourceLang || 'auto',
      targetLang: body.targetLang || 'zh-CN',
      freeProvider: body.freeProvider || 'auto',
      ollamaUrl: body.ollamaUrl,
      ollamaModel: body.ollamaModel,
    });
    sendJson(res, 200, result);
    return;
  }

  if (req.method === 'POST' && pathname === '/api/translate-image') {
    const body = await readJsonBody(req);
    const {
      imageDataUrl,
      sourceLang = 'auto',
      targetLang = 'zh-CN',
      freeProvider = 'auto',
      ollamaUrl,
      ollamaModel,
    } = body;

    if (!imageDataUrl) {
      sendJson(res, 400, { error: 'Missing imageDataUrl' });
      return;
    }

    const ocrResult = await detectImageText(imageDataUrl);
    const { provider, translations } = ocrResult.boxes.length
      ? await translateBlocksFreeOrLocal({
          blocks: ocrResult.boxes,
          sourceLang,
          targetLang,
          freeProvider,
          ollamaUrl,
          ollamaModel,
        })
      : { provider: 'none', translations: [] };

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
      await serveStatic(pathname, res);
    }
  } catch (err) {
    console.error('[server error]', err);
    if (!res.headersSent) {
      sendJson(res, 500, { error: err?.message || 'Internal server error' });
    }
  }
});

server.listen(PORT, HOST, () => {
  console.log(`QuickTrans running at http://${HOST}:${PORT}${BASE_PATH || '/'}`);
});
