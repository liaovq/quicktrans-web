import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseGoogleBatchResponse,
  parseLlmBatchJson,
  resolveOpenAiChatUrl,
  chunkTextsForBatch,
  translateFreeOrLocal,
  translateBlocksFreeOrLocal,
  __resetTranslateStateForTests,
} from '../server/translate.js';
import {
  isPrivateOrReservedIp,
  assertSafePublicUrl,
  parseXStatusUrl,
  parseFxTwitterPayload,
  parseWebArticleHtml,
} from '../server/article.js';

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

    const cssRes = await fetch(`${base}/styles.css?v=1.5.0`);
    assert.equal(cssRes.status, 200);
    assert.match(cssRes.headers.get('cache-control') || '', /immutable/);

    const swRes = await fetch(`${base}/sw.js`);
    assert.equal(swRes.status, 200);
    assert.match(swRes.headers.get('cache-control') || '', /no-store/);

    const health = await (await fetch(`${base}/api/health`)).json();
    assert.equal(health.ok, true);
    assert.ok('ocr' in health);

    // SSRF guard check on /api/proxy-image
    const ssrfRes = await fetch(`${base}/api/proxy-image?url=${encodeURIComponent('http://127.0.0.1:11434/api/tags')}`);
    assert.equal(ssrfRes.status, 400);
  } finally {
    child.kill('SIGTERM');
  }
});

test('SSRF URL guards block private, loopback, link-local, and non-http protocols', async () => {
  assert.equal(isPrivateOrReservedIp('127.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('10.0.0.5'), true);
  assert.equal(isPrivateOrReservedIp('169.254.169.254'), true);
  assert.equal(isPrivateOrReservedIp('192.168.1.1'), true);
  assert.equal(isPrivateOrReservedIp('::1'), true);
  assert.equal(isPrivateOrReservedIp('::ffff:127.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('1.1.1.1'), false);

  await assert.rejects(() => assertSafePublicUrl('http://localhost:3456', { skipDns: true }));
  await assert.rejects(() => assertSafePublicUrl('http://169.254.169.254/latest/meta-data', { skipDns: true }));
  await assert.rejects(() => assertSafePublicUrl('file:///etc/passwd', { skipDns: true }));
  const ok = await assertSafePublicUrl('https://pbs.twimg.com/media/test.jpg', { skipDns: true });
  assert.equal(ok.hostname, 'pbs.twimg.com');
});

test('parseXStatusUrl and parseFxTwitterPayload extract X Articles with out-of-order entityMap & inline images', () => {
  assert.deepEqual(
    parseXStatusUrl('https://x.com/HussainIbarra/status/2127428280307646572?s=20'),
    { handle: 'HussainIbarra', tweetId: '2127428280307646572' }
  );
  assert.deepEqual(
    parseXStatusUrl('https://twitter.com/i/web/status/123456'),
    { handle: 'i', tweetId: '123456' }
  );
  assert.equal(parseXStatusUrl('https://example.com/blog/post'), null);

  const mockPayload = {
    code: 200,
    tweet: {
      url: 'https://x.com/alice/status/999',
      author: { name: 'Alice', screen_name: 'alice', avatar_url: 'https://pbs.twimg.com/a.jpg' },
      article: {
        title: 'Test Article',
        cover_media: { media_info: { original_img_url: 'https://pbs.twimg.com/cover.jpg' } },
        media_entities: [
          {
            media_id: 'm1',
            media_info: { __typename: 'ApiImage', original_img_url: 'https://pbs.twimg.com/img1.png', original_img_width: 800, original_img_height: 400 },
          },
        ],
        content: {
          blocks: [
            { type: 'header-one', text: 'Intro', entityRanges: [], inlineStyleRanges: [] },
            {
              type: 'unstyled',
              text: 'Visit Example now.',
              entityRanges: [{ key: 5, offset: 6, length: 7 }],
              inlineStyleRanges: [],
            },
            { type: 'atomic', text: ' ', entityRanges: [{ key: 0, offset: 0, length: 1 }], inlineStyleRanges: [] },
            { type: 'code-block', text: 'const x = 1;', entityRanges: [], inlineStyleRanges: [] },
          ],
          // Out-of-order array shape matching real FxTwitter payload
          entityMap: [
            { key: '5', value: { type: 'LINK', data: { url: 'https://example.com' } } },
            { key: '0', value: { type: 'MEDIA', data: { mediaItems: [{ mediaId: 'm1' }] } } },
          ],
        },
      },
    },
  };

  const parsed = parseFxTwitterPayload(mockPayload);
  assert.equal(parsed.sourceType, 'x-article');
  assert.equal(parsed.title, 'Test Article');
  assert.equal(parsed.coverImage, 'https://pbs.twimg.com/cover.jpg');
  assert.equal(parsed.blocks.length, 4);
  assert.equal(parsed.blocks[0].type, 'heading');
  assert.equal(parsed.blocks[1].links[0].url, 'https://example.com');
  assert.equal(parsed.blocks[2].type, 'image');
  assert.equal(parsed.blocks[2].url, 'https://pbs.twimg.com/img1.png');
  assert.equal(parsed.blocks[3].type, 'code');
  assert.equal(parsed.blocks[3].translatable, false);
});

test('parseWebArticleHtml extracts headings, paragraphs, code, and resolves relative image URLs', () => {
  const html = `
    <html><head><title>Demo Post</title></head>
    <body><nav>Ignore nav</nav><article>
      <h1>Main Heading</h1>
      <p>First paragraph.</p>
      <img src="/assets/chart.png" alt="Chart" />
      <pre>print("hi")</pre>
    </article></body></html>
  `;
  const parsed = parseWebArticleHtml(html, 'https://blog.example.com/posts/1');
  assert.equal(parsed.title, 'Demo Post');
  assert.equal(parsed.blocks.length, 4);
  assert.equal(parsed.blocks[2].type, 'image');
  assert.equal(parsed.blocks[2].url, 'https://blog.example.com/assets/chart.png');
  assert.equal(parsed.blocks[3].type, 'code');
});

test('parseLlmBatchJson and priority LLM routing with automatic free fallback', async () => {
  assert.deepEqual(parseLlmBatchJson('{"translations":["你好","世界"]}', 2), ['你好', '世界']);
  assert.deepEqual(parseLlmBatchJson('<think>reasoning</think>\n```json\n["甲","乙"]\n```', 2), ['甲', '乙']);
  assert.equal(resolveOpenAiChatUrl('https://api.deepseek.com'), 'https://api.deepseek.com/v1/chat/completions');
  assert.equal(resolveOpenAiChatUrl('https://api.deepseek.com/v1'), 'https://api.deepseek.com/v1/chat/completions');

  __resetTranslateStateForTests();
  const originalFetch = globalThis.fetch;
  let calledOllama = 0;
  let calledGoogle = 0;

  globalThis.fetch = async (url) => {
    const u = String(url);
    if (u.includes('11434/api/chat')) {
      calledOllama += 1;
      throw new Error('fetch failed: ECONNREFUSED');
    }
    if (u.includes('clients5.google.com')) {
      calledGoogle += 1;
      return new Response(JSON.stringify([['你好', 'en'], ['再见', 'en']]), { status: 200 });
    }
    throw new Error(`Unexpected URL: ${u}`);
  };

  try {
    const res = await translateBlocksFreeOrLocal({
      blocks: [{ text: 'Hello' }, { text: 'Goodbye' }],
      sourceLang: 'en',
      targetLang: 'zh-CN',
      llmConfig: { enabled: true, type: 'ollama', baseUrl: 'http://localhost:11434', model: 'qwen2.5:14b' },
    });
    assert.equal(calledOllama, 1);
    assert.equal(calledGoogle, 1);
    assert.deepEqual(res.translations, ['你好', '再见']);
    assert.equal(res.provider, 'google-fast');
    assert.equal(res.fallbackFrom, 'ollama:qwen2.5:14b');
  } finally {
    globalThis.fetch = originalFetch;
  }
});
