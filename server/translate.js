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

function getLangLabel(code) {
  return LANG_NAMES[code] || code;
}

/**
 * Free fast translation via Google Translate public GTX endpoint.
 */
async function translateViaGoogleGtx(text, sourceLang, targetLang) {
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
    headers: { 'User-Agent': 'Mozilla/5.0' },
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) {
    throw new Error(`Google GTX HTTP ${res.status}`);
  }
  const data = await res.json();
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
 */
export async function getOllamaStatus(ollamaUrl = 'http://localhost:11434') {
  const base = ollamaUrl.trim().replace(/\/+$/, '');
  try {
    const res = await fetch(`${base}/api/tags`, { signal: AbortSignal.timeout(2000) });
    if (!res.ok) return { available: false, models: [] };
    const data = await res.json();
    const models = Array.isArray(data?.models) ? data.models.map((m) => m.name) : [];
    return { available: true, models };
  } catch {
    return { available: false, models: [] };
  }
}

/**
 * Translate text using the free/local engine cascade.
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
    return { translatedText: '', detectedLang: sourceLang, provider: 'none' };
  }

  if (freeProvider === 'ollama') {
    return translateViaOllama({ text, sourceLang, targetLang, ollamaUrl, ollamaModel });
  }

  try {
    return await translateViaGoogleGtx(text, sourceLang, targetLang);
  } catch (gtxErr) {
    try {
      return await translateViaMyMemory(text, sourceLang, targetLang);
    } catch (mmErr) {
      const ollama = await getOllamaStatus(ollamaUrl);
      if (ollama.available && ollama.models.length > 0) {
        return translateViaOllama({
          text,
          sourceLang,
          targetLang,
          ollamaUrl,
          ollamaModel: ollamaModel || ollama.models[0],
        });
      }
      throw new Error(`Free translation failed (${gtxErr.message}; ${mmErr.message})`);
    }
  }
}

/**
 * Split leading bullet characters so OCR markers like "• Conversation" translate cleanly.
 */
function splitLeadingBullet(rawText) {
  const match = /^([•·▪▫◦‣⁃\-*]\s+)(.+)$/.exec(rawText.trim());
  if (!match) return { prefix: '', body: rawText.trim() };
  return { prefix: match[1], body: match[2].trim() };
}

/**
 * Batch-translate OCR blocks quickly with context preservation and concurrent fallback.
 */
export async function translateBlocksFreeOrLocal({
  blocks,
  sourceLang = 'auto',
  targetLang = 'zh-CN',
  freeProvider = 'auto',
  ollamaUrl,
  ollamaModel,
}) {
  if (!blocks.length) return [];

  const splitItems = blocks.map((b) => splitLeadingBullet(b.text || ''));
  const cleanLines = splitItems.map((item) => item.body.replace(/\s*\n+\s*/g, ' '));

  // Fast 1-shot batch translation via Google GTX preserves cross-line context and cuts latency ~5-10x
  if (freeProvider !== 'ollama' && cleanLines.length <= 40) {
    const joined = cleanLines.join('\n');
    if (joined.length <= 4000) {
      try {
        const res = await translateViaGoogleGtx(joined, sourceLang, targetLang);
        const outLines = res.translatedText.split('\n');
        if (outLines.length === cleanLines.length) {
          return {
            provider: res.provider,
            translations: outLines.map((line, i) => `${splitItems[i].prefix}${line.trim() || cleanLines[i]}`),
          };
        }
      } catch {
        // Fall through to concurrent per-block translation
      }
    }
  }

  const results = new Array(blocks.length);
  const concurrency = freeProvider === 'ollama' ? 2 : 6;
  let cursor = 0;
  let detectedProvider = freeProvider === 'ollama' ? `ollama:${ollamaModel || 'local'}` : 'free-online';

  async function worker() {
    while (cursor < blocks.length) {
      const idx = cursor;
      cursor += 1;
      const { prefix, body } = splitItems[idx];
      if (!body) {
        results[idx] = '';
        continue;
      }
      try {
        const res = await translateFreeOrLocal({
          text: body,
          sourceLang,
          targetLang,
          freeProvider,
          ollamaUrl,
          ollamaModel,
        });
        detectedProvider = res.provider;
        results[idx] = `${prefix}${res.translatedText}`;
      } catch {
        results[idx] = blocks[idx].text;
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, blocks.length) }, () => worker()));
  return { provider: detectedProvider, translations: results };
}
