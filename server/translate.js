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
const CACHE_MAX_ENTRIES = 1500;
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const COOLDOWN_MS = 30 * 1000; // 30s circuit-breaker cooldown after HTTP 429 / CAPTCHA
const OLLAMA_STATUS_TTL_MS = 15 * 1000;
const BATCH_MAX_ITEMS = 30;
const BATCH_MAX_CHARS = 3500;
const LLM_BATCH_MAX_ITEMS = 8;
const LLM_BATCH_MAX_CHARS = 2400;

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
 * Strip accidental <think>...</think> blocks or outer markdown quotes from LLM outputs.
 */
function cleanLlmTranslation(raw) {
  let out = String(raw || '').trim();
  out = out.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  return out;
}

/**
 * Normalize OpenAI-compatible chat completions endpoint URL.
 */
export function resolveOpenAiChatUrl(baseUrl) {
  const cleaned = String(baseUrl || '').trim().replace(/\/+$/, '');
  if (!cleaned) throw new Error('Missing LLM API Base URL');
  if (/\/chat\/completions$/i.test(cleaned)) return cleaned;
  if (/\/v\d+(?:beta)?$/i.test(cleaned)) return `${cleaned}/chat/completions`;
  return `${cleaned}/v1/chat/completions`;
}

/**
 * Normalize optional LLM config from request body (supports both new `llmConfig`
 * and legacy `ollamaUrl`/`ollamaModel` fields).
 */
export function normalizeLlmConfig({ llmConfig, freeProvider, ollamaUrl, ollamaModel } = {}) {
  if (llmConfig && typeof llmConfig === 'object' && llmConfig.enabled) {
    const type = llmConfig.type === 'openai' ? 'openai' : 'ollama';
    const baseUrl = String(
      llmConfig.baseUrl || (type === 'ollama' ? ollamaUrl || 'http://localhost:11434' : '')
    )
      .trim()
      .replace(/\/+$/, '');
    const model = String(llmConfig.model || (type === 'ollama' ? ollamaModel || '' : '')).trim();
    const apiKey = String(llmConfig.apiKey || '').trim();
    if (baseUrl && model) {
      return { enabled: true, type, baseUrl, apiKey, model };
    }
  }
  if (freeProvider === 'ollama') {
    return {
      enabled: true,
      type: 'ollama',
      baseUrl: String(ollamaUrl || 'http://localhost:11434').trim().replace(/\/+$/, ''),
      apiKey: '',
      model: String(ollamaModel || 'qwen2.5:14b').trim(),
    };
  }
  return null;
}

function getEffectiveProviderScope(freeProvider, normalizedLlm) {
  if (normalizedLlm?.enabled) {
    return `llm:${normalizedLlm.type}:${normalizedLlm.model}`;
  }
  return freeProvider || 'auto';
}

/**
 * Optional local translation via Ollama (http://localhost:11434).
 */
export async function translateViaOllama({
  text,
  sourceLang,
  targetLang,
  ollamaUrl,
  ollamaModel,
  context,
}) {
  const base = (ollamaUrl || 'http://localhost:11434').trim().replace(/\/+$/, '');
  const model = (ollamaModel || 'qwen2.5:14b').trim();
  const targetLabel = getLangLabel(targetLang);
  const sourceNote = sourceLang && sourceLang !== 'auto'
    ? `from ${getLangLabel(sourceLang)} `
    : '';
  const contextNote = context?.title
    ? `\nArticle title for context (do not translate this line unless it appears in user text): "${context.title}"`
    : '';

  const payload = {
    model,
    stream: false,
    options: { temperature: 0.1 },
    messages: [
      {
        role: 'system',
        content: `You are a professional, accurate translator. Translate the user's text ${sourceNote}into natural, idiomatic ${targetLabel}. Preserve meaning, tone, numbers, code identifiers, and formatting. Output ONLY the translated text with no quotes, notes, or explanations.${contextNote}`,
      },
      { role: 'user', content: text },
    ],
  };
  if (/^(qwen3|deepseek-r1)/i.test(model)) {
    payload.think = false;
  }

  const res = await fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(60000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Ollama HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }
  const data = await res.json();
  const translatedText = cleanLlmTranslation(data?.message?.content);
  if (!translatedText) {
    throw new Error('Ollama returned an empty response');
  }
  return { translatedText, detectedLang: sourceLang || 'auto', provider: `ollama:${model}` };
}

/**
 * Translation via OpenAI-compatible Chat Completions API (DeepSeek / Gemini / OpenAI / OpenRouter).
 */
export async function translateViaOpenAiCompatible({
  text,
  sourceLang,
  targetLang,
  baseUrl,
  apiKey,
  model,
  context,
}) {
  const endpoint = resolveOpenAiChatUrl(baseUrl);
  const targetLabel = getLangLabel(targetLang);
  const sourceNote = sourceLang && sourceLang !== 'auto'
    ? `from ${getLangLabel(sourceLang)} `
    : '';
  const contextNote = context?.title
    ? `\nArticle title for context (do not output this line): "${context.title}"`
    : '';

  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      temperature: 0.1,
      messages: [
        {
          role: 'system',
          content: `You are a professional, accurate translator. Translate the user's text ${sourceNote}into natural, idiomatic ${targetLabel}. Preserve meaning, tone, numbers, code identifiers, and formatting. Output ONLY the translated text with no quotes, notes, or explanations.${contextNote}`,
        },
        { role: 'user', content: text },
      ],
    }),
    signal: AbortSignal.timeout(45000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`LLM HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }
  const data = await res.json();
  const translatedText = cleanLlmTranslation(data?.choices?.[0]?.message?.content);
  if (!translatedText) {
    throw new Error('LLM returned an empty response');
  }
  return { translatedText, detectedLang: sourceLang || 'auto', provider: `llm:${model}` };
}

async function translateSingleViaLlm({ text, sourceLang, targetLang, llm, context }) {
  if (llm.type === 'openai') {
    return translateViaOpenAiCompatible({
      text,
      sourceLang,
      targetLang,
      baseUrl: llm.baseUrl,
      apiKey: llm.apiKey,
      model: llm.model,
      context,
    });
  }
  return translateViaOllama({
    text,
    sourceLang,
    targetLang,
    ollamaUrl: llm.baseUrl,
    ollamaModel: llm.model,
    context,
  });
}

/**
 * Parse a structured JSON batch response from an LLM: expects `{ "translations": [...] }`
 * or a plain JSON string array matching `expectedCount`. Exported for unit testing.
 */
export function parseLlmBatchJson(rawContent, expectedCount) {
  let cleaned = cleanLlmTranslation(rawContent);
  // Strip optional ```json ... ``` fences
  const fence = /```(?:json)?\s*([\s\S]*?)```/i.exec(cleaned);
  if (fence) cleaned = fence[1].trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    // Try extracting the outermost JSON object or array
    const objStart = cleaned.indexOf('{');
    const objEnd = cleaned.lastIndexOf('}');
    const arrStart = cleaned.indexOf('[');
    const arrEnd = cleaned.lastIndexOf(']');
    const candidate =
      objStart !== -1 && objEnd > objStart && (arrStart === -1 || objStart < arrStart)
        ? cleaned.slice(objStart, objEnd + 1)
        : arrStart !== -1 && arrEnd > arrStart
          ? cleaned.slice(arrStart, arrEnd + 1)
          : '';
    if (!candidate) throw new Error('LLM did not return valid JSON');
    parsed = JSON.parse(candidate);
  }

  let list = null;
  if (Array.isArray(parsed)) {
    list = parsed;
  } else if (parsed && Array.isArray(parsed.translations)) {
    list = parsed.translations;
  } else if (parsed && typeof parsed === 'object') {
    // Support indexed object fallback {"0": "...", "1": "..."}
    const indexed = [];
    let allPresent = true;
    for (let i = 0; i < expectedCount; i += 1) {
      if (typeof parsed[String(i)] === 'string') {
        indexed.push(parsed[String(i)]);
      } else {
        allPresent = false;
        break;
      }
    }
    if (allPresent) list = indexed;
  }

  if (!Array.isArray(list) || list.length !== expectedCount) {
    throw new Error(`LLM batch count mismatch: expected ${expectedCount}, got ${Array.isArray(list) ? list.length : 'invalid'}`);
  }

  return list.map((item) => {
    if (typeof item === 'string') return item.trim();
    if (item && typeof item === 'object' && typeof item.text === 'string') return item.text.trim();
    throw new Error('LLM batch element is not a string');
  });
}

/**
 * Translate a chunk of 1..N paragraphs in a single context-aware LLM call with strict JSON output.
 */
async function translateBatchChunkViaLlm({ texts, sourceLang, targetLang, llm, context }) {
  if (texts.length === 1) {
    const single = await translateSingleViaLlm({
      text: texts[0],
      sourceLang,
      targetLang,
      llm,
      context,
    });
    return [{ translatedText: single.translatedText, detectedLang: single.detectedLang, provider: single.provider }];
  }

  const targetLabel = getLangLabel(targetLang);
  const sourceNote = sourceLang && sourceLang !== 'auto'
    ? `from ${getLangLabel(sourceLang)} `
    : '';
  const contextLines = [];
  if (context?.title) contextLines.push(`Article title: ${context.title}`);
  if (context?.prevContext) contextLines.push(`Preceding context (for reference only, do NOT translate): ${context.prevContext}`);

  const systemPrompt = [
    `You are a professional translator specializing in natural, idiomatic ${targetLabel}.`,
    `Translate each item in the input JSON array ${sourceNote}into ${targetLabel}.`,
    `Maintain consistent terminology, tone, and context across all items.`,
    `Keep code identifiers, brand names, and numbers accurate.`,
    `Return ONLY a valid JSON object of the exact form {"translations": ["...", ...]} with EXACTLY ${texts.length} strings in the exact same order. Do not merge or split items.`,
    ...contextLines,
  ].join('\n');

  const userPayload = JSON.stringify({ items: texts });
  let rawContent = '';
  let providerLabel = '';

  if (llm.type === 'openai') {
    const endpoint = resolveOpenAiChatUrl(llm.baseUrl);
    const headers = { 'Content-Type': 'application/json' };
    if (llm.apiKey) headers.Authorization = `Bearer ${llm.apiKey}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: llm.model,
        temperature: 0.1,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPayload },
        ],
      }),
      signal: AbortSignal.timeout(60000),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`LLM HTTP ${res.status}: ${errText.slice(0, 200)}`);
    }
    const data = await res.json();
    rawContent = data?.choices?.[0]?.message?.content || '';
    providerLabel = `llm:${llm.model}`;
  } else {
    const payload = {
      model: llm.model,
      stream: false,
      format: 'json',
      options: { temperature: 0.1 },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPayload },
      ],
    };
    if (/^(qwen3|deepseek-r1)/i.test(llm.model)) {
      payload.think = false;
    }
    const res = await fetch(`${llm.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(90000),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Ollama HTTP ${res.status}: ${errText.slice(0, 200)}`);
    }
    const data = await res.json();
    rawContent = data?.message?.content || '';
    providerLabel = `ollama:${llm.model}`;
  }

  const parsedList = parseLlmBatchJson(rawContent, texts.length);
  return parsedList.map((translatedText) => ({
    translatedText,
    detectedLang: sourceLang || 'auto',
    provider: providerLabel,
  }));
}

/**
 * Real connectivity + live translation test for Settings modal ("Check & Test LLM").
 */
export async function testLlmConfig({ type = 'ollama', baseUrl, apiKey = '', model = '', targetLang = 'zh-CN' }) {
  const started = performance.now();
  const cleanedType = type === 'openai' ? 'openai' : 'ollama';
  const cleanedUrl = String(baseUrl || (cleanedType === 'ollama' ? 'http://localhost:11434' : ''))
    .trim()
    .replace(/\/+$/, '');
  let cleanedModel = String(model || '').trim();

  if (!cleanedUrl) {
    return { ok: false, stage: 'config', error: 'Missing endpoint URL' };
  }

  if (cleanedType === 'ollama') {
    const status = await getOllamaStatus(cleanedUrl, { forceRefresh: true });
    if (!status.available) {
      return {
        ok: false,
        stage: 'connect',
        models: [],
        error: `Cannot connect to Ollama at ${cleanedUrl}. Make sure Ollama is running (ollama serve).`,
      };
    }
    if (!status.models.length) {
      return {
        ok: false,
        stage: 'model',
        models: [],
        error: 'Ollama is online, but no models are installed yet (e.g. run: ollama pull qwen2.5:14b).',
      };
    }
    if (!cleanedModel) {
      cleanedModel = status.models[0];
    } else {
      const exactOrLatest = status.models.some(
        (m) => m === cleanedModel || m === `${cleanedModel}:latest`
      );
      if (!exactOrLatest) {
        return {
          ok: false,
          stage: 'model',
          models: status.models,
          error: `Model "${cleanedModel}" not found in Ollama. Installed: ${status.models.join(', ')}`,
        };
      }
    }

    try {
      const sampleOriginal = 'Hello, world!';
      const res = await translateViaOllama({
        text: sampleOriginal,
        sourceLang: 'en',
        targetLang,
        ollamaUrl: cleanedUrl,
        ollamaModel: cleanedModel,
      });
      return {
        ok: true,
        type: 'ollama',
        model: cleanedModel,
        models: status.models,
        provider: res.provider,
        sampleOriginal,
        sampleTranslated: res.translatedText,
        latencyMs: Math.round(performance.now() - started),
      };
    } catch (err) {
      return {
        ok: false,
        stage: 'translate',
        models: status.models,
        error: err.message,
      };
    }
  }

  // OpenAI-compatible API test
  if (!cleanedModel) {
    return { ok: false, stage: 'config', error: 'Missing model name (e.g. deepseek-chat, gpt-4o-mini, gemini-2.5-flash)' };
  }
  try {
    const sampleOriginal = 'Hello, world!';
    const res = await translateViaOpenAiCompatible({
      text: sampleOriginal,
      sourceLang: 'en',
      targetLang,
      baseUrl: cleanedUrl,
      apiKey,
      model: cleanedModel,
    });
    return {
      ok: true,
      type: 'openai',
      model: cleanedModel,
      provider: res.provider,
      sampleOriginal,
      sampleTranslated: res.translatedText,
      latencyMs: Math.round(performance.now() - started),
    };
  } catch (err) {
    return {
      ok: false,
      stage: 'translate',
      error: err.message,
    };
  }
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
 * Translate single text using configured priority LLM (with automatic free fallback)
 * or the fast free engine cascade with LRU cache.
 */
export async function translateFreeOrLocal({
  text,
  sourceLang = 'auto',
  targetLang = 'zh-CN',
  freeProvider = 'auto',
  ollamaUrl,
  ollamaModel,
  llmConfig,
  context,
}) {
  if (!text || !text.trim()) {
    return { translatedText: '', detectedLang: sourceLang, provider: 'none', cached: false };
  }

  if (sourceLang && sourceLang !== 'auto' && sourceLang === targetLang) {
    return { translatedText: text, detectedLang: sourceLang, provider: 'same-lang', cached: false };
  }

  const normalizedLlm = normalizeLlmConfig({ llmConfig, freeProvider, ollamaUrl, ollamaModel });
  const cacheScope = getEffectiveProviderScope(freeProvider, normalizedLlm);
  const cacheKey = getCacheKey(cacheScope, sourceLang, targetLang, text);
  const cached = getCachedTranslation(cacheKey);
  if (cached) return cached;

  let fallbackFrom = null;
  let fallbackReason = null;

  // Priority LLM path (when configured & enabled, or legacy freeProvider === 'ollama')
  if (normalizedLlm?.enabled) {
    try {
      const res = await translateSingleViaLlm({
        text,
        sourceLang,
        targetLang,
        llm: normalizedLlm,
        context,
      });
      setCachedTranslation(cacheKey, res);
      return { ...res, cached: false };
    } catch (err) {
      if (freeProvider === 'ollama' && !llmConfig?.enabled) {
        throw err;
      }
      console.warn(`[translate] Priority LLM (${normalizedLlm.type}:${normalizedLlm.model}) failed: ${err.message}; falling back to free engine`);
      fallbackFrom = `${normalizedLlm.type}:${normalizedLlm.model}`;
      fallbackReason = err.message;
    }
  }

  const freeCacheKey = getCacheKey('auto', sourceLang, targetLang, text);
  if (freeCacheKey !== cacheKey) {
    const freeCached = getCachedTranslation(freeCacheKey);
    if (freeCached) {
      return fallbackFrom ? { ...freeCached, fallbackFrom, fallbackReason } : freeCached;
    }
  }

  const errors = [];

  // 1. Fast Google multi-q POST endpoints (clients5 -> gtx/t)
  if (text.length <= BATCH_MAX_CHARS) {
    try {
      const [first] = await translateGoogleBatchChunk([text], sourceLang, targetLang);
      setCachedTranslation(freeCacheKey, first);
      return fallbackFrom
        ? { ...first, cached: false, fallbackFrom, fallbackReason }
        : { ...first, cached: false };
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
        setCachedTranslation(freeCacheKey, combined);
        return fallbackFrom
          ? { ...combined, cached: false, fallbackFrom, fallbackReason }
          : { ...combined, cached: false };
      } catch (err) {
        errors.push(err.message);
      }
    }
  }

  // 2. Fallback to legacy single Google GTX endpoint if not cooling down
  if (!isCoolingDown('google-gtx-single')) {
    try {
      const res = await translateViaGoogleGtxSingle(text, sourceLang, targetLang);
      setCachedTranslation(freeCacheKey, res);
      return fallbackFrom
        ? { ...res, cached: false, fallbackFrom, fallbackReason }
        : { ...res, cached: false };
    } catch (err) {
      errors.push(err.message);
    }
  }

  // 3. Fallback to MyMemory if not cooling down
  if (!isCoolingDown('mymemory')) {
    try {
      const res = await translateViaMyMemory(text, sourceLang, targetLang);
      setCachedTranslation(freeCacheKey, res);
      return fallbackFrom
        ? { ...res, cached: false, fallbackFrom, fallbackReason }
        : { ...res, cached: false };
    } catch (err) {
      errors.push(err.message);
    }
  }

  // 4. Last-resort fallback to local Ollama (cached probe) if we haven't already tried it
  if (!normalizedLlm) {
    const ollama = await getOllamaStatus(ollamaUrl);
    if (ollama.available && ollama.models.length > 0) {
      const res = await translateViaOllama({
        text,
        sourceLang,
        targetLang,
        ollamaUrl,
        ollamaModel: ollamaModel || ollama.models[0],
      });
      setCachedTranslation(freeCacheKey, res);
      return { ...res, cached: false };
    }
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
 * Translate merged paragraph blocks (images or articles) in minimal batched HTTP requests
 * with deduplication, LRU caching, priority LLM batching + auto-fallback, and circuit-breaker.
 */
export async function translateBlocksFreeOrLocal({
  blocks,
  sourceLang = 'auto',
  targetLang = 'zh-CN',
  freeProvider = 'auto',
  ollamaUrl,
  ollamaModel,
  llmConfig,
  context,
}) {
  if (!blocks.length) return { provider: 'none', translations: [], cacheHits: 0 };

  const normalizedLlm = normalizeLlmConfig({ llmConfig, freeProvider, ollamaUrl, ollamaModel });
  const cacheScope = getEffectiveProviderScope(freeProvider, normalizedLlm);
  const splitItems = blocks.map((b) => splitLeadingBullet(b.text || b.original || ''));
  const results = new Array(blocks.length);
  const providerCounts = new Map();
  let cacheHits = 0;
  let fallbackFrom = null;
  let fallbackReason = null;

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

    const cacheKey = getCacheKey(cacheScope, sourceLang, targetLang, body);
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

  const runFreeBatchForBodies = async (bodies) => {
    const chunks = chunkTextsForBatch(bodies);
    for (const chunk of chunks) {
      const chunkTexts = chunk.map((c) => c.text);
      try {
        const batchRes = await translateGoogleBatchChunk(chunkTexts, sourceLang, targetLang);
        for (let j = 0; j < chunk.length; j += 1) {
          const body = chunk[j].text;
          const res = batchRes[j];
          setCachedTranslation(getCacheKey('auto', sourceLang, targetLang, body), res);
          const indices = uniqueMisses.get(body);
          for (const idx of indices) {
            results[idx] = `${splitItems[idx].prefix}${res.translatedText}`;
            providerCounts.set(res.provider, (providerCounts.get(res.provider) || 0) + 1);
          }
        }
      } catch (batchErr) {
        console.warn(`[translate] Batch chunk failed (${batchErr.message}); falling back per-item`);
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
                freeProvider: 'auto',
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
  };

  if (missBodies.length > 0) {
    if (normalizedLlm?.enabled) {
      // Context-aware LLM batching (8 items / 2400 chars per call) with automatic free fallback
      const llmChunks = chunkTextsForBatch(missBodies, LLM_BATCH_MAX_ITEMS, LLM_BATCH_MAX_CHARS);
      const remainingForFree = [];
      let llmHardDown = false;
      let prevContext = context?.prevContext || '';

      for (const chunk of llmChunks) {
        const chunkTexts = chunk.map((c) => c.text);
        if (llmHardDown) {
          remainingForFree.push(...chunkTexts);
          continue;
        }
        try {
          const batchRes = await translateBatchChunkViaLlm({
            texts: chunkTexts,
            sourceLang,
            targetLang,
            llm: normalizedLlm,
            context: { ...(context || {}), prevContext },
          });
          for (let j = 0; j < chunk.length; j += 1) {
            const body = chunk[j].text;
            const res = batchRes[j];
            setCachedTranslation(getCacheKey(cacheScope, sourceLang, targetLang, body), res);
            const indices = uniqueMisses.get(body);
            for (const idx of indices) {
              results[idx] = `${splitItems[idx].prefix}${res.translatedText}`;
              providerCounts.set(res.provider, (providerCounts.get(res.provider) || 0) + 1);
            }
          }
          prevContext = chunkTexts.slice(-2).join(' ').slice(0, 260);
        } catch (llmBatchErr) {
          console.warn(`[translate] LLM batch failed (${llmBatchErr.message}); retrying per-item`);
          // If it looks like a connection/auth error, immediately fall back to free for the rest
          const isConnectivityErr = /ECONNREFUSED|fetch failed|HTTP 401|HTTP 403|HTTP 404|timeout|aborted/i.test(
            llmBatchErr.message
          );
          if (isConnectivityErr && !(freeProvider === 'ollama' && !llmConfig?.enabled)) {
            llmHardDown = true;
            fallbackFrom = `${normalizedLlm.type}:${normalizedLlm.model}`;
            fallbackReason = llmBatchErr.message;
            remainingForFree.push(...chunkTexts);
            continue;
          }

          // Otherwise retry items individually via LLM (handles malformed JSON on a specific chunk)
          for (const body of chunkTexts) {
            const indices = uniqueMisses.get(body);
            try {
              const singleRes = await translateSingleViaLlm({
                text: body,
                sourceLang,
                targetLang,
                llm: normalizedLlm,
                context,
              });
              setCachedTranslation(getCacheKey(cacheScope, sourceLang, targetLang, body), singleRes);
              for (const idx of indices) {
                results[idx] = `${splitItems[idx].prefix}${singleRes.translatedText}`;
                providerCounts.set(singleRes.provider, (providerCounts.get(singleRes.provider) || 0) + 1);
              }
            } catch (itemErr) {
              if (freeProvider === 'ollama' && !llmConfig?.enabled) {
                for (const idx of indices) {
                  results[idx] = blocks[idx].text ?? blocks[idx].original ?? '';
                }
              } else {
                fallbackFrom = `${normalizedLlm.type}:${normalizedLlm.model}`;
                fallbackReason = itemErr.message;
                remainingForFree.push(body);
              }
            }
          }
        }
      }

      if (remainingForFree.length > 0) {
        await runFreeBatchForBodies(remainingForFree);
      }
    } else {
      await runFreeBatchForBodies(missBodies);
    }
  }

  let dominantProvider = normalizedLlm?.enabled
    ? `${normalizedLlm.type === 'openai' ? 'llm' : 'ollama'}:${normalizedLlm.model}`
    : 'google-fast';
  let maxCount = 0;
  for (const [prov, count] of providerCounts.entries()) {
    if (count > maxCount) {
      maxCount = count;
      dominantProvider = prov;
    }
  }

  return {
    provider: dominantProvider,
    translations: results,
    cacheHits,
    ...(fallbackFrom ? { fallbackFrom, fallbackReason } : {}),
  };
}

/**
 * Reset internal caches/cooldowns (for unit tests).
 */
export function __resetTranslateStateForTests() {
  translationCache.clear();
  providerCooldowns.clear();
  ollamaStatusCache.clear();
}
