import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseGoogleBatchResponse,
  chunkTextsForBatch,
  translateFreeOrLocal,
  translateBlocksFreeOrLocal,
  __resetTranslateStateForTests,
} from '../server/translate.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

test('parseGoogleBatchResponse handles sl=auto, explicit sl, single, and mismatch', () => {
  const autoRes = parseGoogleBatchResponse([['你好', 'en'], ['世界', 'en']], 2, 'auto');
  assert.deepEqual(autoRes, [
    { translatedText: '你好', detectedLang: 'en' },
    { translatedText: '世界', detectedLang: 'en' },
  ]);

  const explicitRes = parseGoogleBatchResponse(['你好', '世界'], 2, 'en');
  assert.deepEqual(explicitRes, [
    { translatedText: '你好', detectedLang: 'en' },
    { translatedText: '世界', detectedLang: 'en' },
  ]);

  const singleScalar = parseGoogleBatchResponse('你好', 1, 'en');
  assert.deepEqual(singleScalar, [{ translatedText: '你好', detectedLang: 'en' }]);

  const singleTuple = parseGoogleBatchResponse(['你好', 'en'], 1, 'auto');
  assert.deepEqual(singleTuple, [{ translatedText: '你好', detectedLang: 'en' }]);

  assert.throws(() => parseGoogleBatchResponse(['only-one'], 2, 'en'), /mismatch/);
});

test('chunkTextsForBatch bounds both item count and total characters', () => {
  const texts = Array.from({ length: 7 }, (_, i) => `block-${i}-` + 'a'.repeat(40));
  const chunks = chunkTextsForBatch(texts, 3, 100);
  assert.equal(chunks.length, 4);
  const flatIndices = chunks.flat().map((c) => c.index);
  assert.deepEqual(flatIndices, [0, 1, 2, 3, 4, 5, 6]);
});

test('translateBlocksFreeOrLocal sends 1 batch POST, deduplicates, caches, and preserves bullets', async () => {
  __resetTranslateStateForTests();
  const originalFetch = globalThis.fetch;
  let fetchCalls = 0;

  globalThis.fetch = async (url, init) => {
    fetchCalls += 1;
    assert.match(String(url), /clients5\.google\.com\/translate_a\/t/);
    const params = new URLSearchParams(init.body.toString());
    const qs = params.getAll('q');
    // Should deduplicate "Hello" and skip "@alice" / "98%"
    assert.deepEqual(qs, ['Hello', 'World']);
    return new Response(JSON.stringify([['你好', 'en'], ['世界', 'en']]), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  try {
    const blocks = [
      { text: '• Hello' },
      { text: 'Hello' },
      { text: '@alice' },
      { text: '98%' },
      { text: 'World' },
    ];
    const res1 = await translateBlocksFreeOrLocal({ blocks, sourceLang: 'auto', targetLang: 'zh-CN' });
    assert.equal(fetchCalls, 1);
    assert.deepEqual(res1.translations, ['• 你好', '你好', '@alice', '98%', '世界']);
    assert.equal(res1.provider, 'google-fast');

    // Second call must hit LRU cache with 0 network calls
    const res2 = await translateBlocksFreeOrLocal({ blocks, sourceLang: 'auto', targetLang: 'zh-CN' });
    assert.equal(fetchCalls, 1);
    assert.equal(res2.cacheHits, 3);
    assert.deepEqual(res2.translations, ['• 你好', '你好', '@alice', '98%', '世界']);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('429 circuit breaker cools down rate-limited provider and falls through cleanly', async () => {
  __resetTranslateStateForTests();
  const originalFetch = globalThis.fetch;
  const hitHosts = [];

  globalThis.fetch = async (url, init) => {
    const u = String(url);
    hitHosts.push(new URL(u).hostname);
    if (u.includes('clients5.google.com')) {
      return new Response('<html>We are sorry... automated queries</html>', { status: 429 });
    }
    const params = new URLSearchParams(init.body.toString());
    const qs = params.getAll('q');
    return new Response(JSON.stringify(qs.map((q) => [`ZH:${q}`, 'en'])), { status: 200 });
  };

  try {
    const r1 = await translateFreeOrLocal({ text: 'First text', sourceLang: 'auto', targetLang: 'zh-CN' });
    assert.equal(r1.translatedText, 'ZH:First text');
    assert.equal(r1.provider, 'google-free');
    assert.deepEqual(hitHosts, ['clients5.google.com', 'translate.googleapis.com']);

    // Next distinct request should skip clients5 immediately while cooling down
    const r2 = await translateFreeOrLocal({ text: 'Second text', sourceLang: 'auto', targetLang: 'zh-CN' });
    assert.equal(r2.translatedText, 'ZH:Second text');
    assert.deepEqual(hitHosts, [
      'clients5.google.com',
      'translate.googleapis.com',
      'translate.googleapis.com',
    ]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('HTTP server serves compressed static assets with ETag, 304, and immutable caching', async () => {
  const port = 18345 + Math.floor(Math.random() * 1000);
  const child = spawn(process.execPath, [path.join(ROOT, 'server/index.js')], {
    env: { ...process.env, HOST: '127.0.0.1', PORT: String(port), OCR_DISABLE_WARMUP: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Server start timeout')), 5000);
    child.stdout.on('data', (chunk) => {
      if (chunk.toString('utf8').includes('QuickTrans running')) {
        clearTimeout(timer);
        resolve();
      }
    });
    child.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Server exited early with code ${code}`));
    });
  });

  try {
    const base = `http://127.0.0.1:${port}`;
    const htmlRes = await fetch(`${base}/`, { headers: { 'Accept-Encoding': 'br' } });
    assert.equal(htmlRes.status, 200);
    assert.match(htmlRes.headers.get('cache-control') || '', /must-revalidate/);
    const etag = htmlRes.headers.get('etag');
    assert.ok(etag, 'ETag header should be present');
    assert.equal(htmlRes.headers.get('vary'), 'Accept-Encoding');

    const notMod = await fetch(`${base}/`, { headers: { 'If-None-Match': etag } });
    assert.equal(notMod.status, 304);

    const cssRes = await fetch(`${base}/styles.css?v=1.4.0`);
    assert.equal(cssRes.status, 200);
    assert.match(cssRes.headers.get('cache-control') || '', /immutable/);

    const swRes = await fetch(`${base}/sw.js`);
    assert.equal(swRes.status, 200);
    assert.match(swRes.headers.get('cache-control') || '', /no-store/);

    const health = await (await fetch(`${base}/api/health`)).json();
    assert.equal(health.ok, true);
    assert.ok('ocr' in health);
  } finally {
    child.kill('SIGTERM');
  }
});
