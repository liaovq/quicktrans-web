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

function isNonTranslatableToken(text) {
  const t = text.trim();
  if (!t) return true;
  if (/^@[a-zA-Z0-9_.-]+$/.test(t)) return true;
  if (/^https?:\/\/\S+$/i.test(t)) return true;
  if (/^[\d.,%+\-/:KMBkmb万亿\s]+$/.test(t)) return true;
  return false;
}

async function translateGoogleWithRetry(text, sourceLang, targetLang) {
  try {
    return await translateViaGoogleGtx(text, sourceLang, targetLang);
  } catch {
    await new Promise((r) => setTimeout(r, 180));
    return translateViaGoogleGtx(text, sourceLang, targetLang);
  }
}

/**
 * Translate merged paragraph blocks with Google GTX primary (plus retry) and gentle concurrency
 * to avoid rate-limit fallback to lower-quality engines.
 */
export async function translateBlocksFreeOrLocal({
  blocks,
  sourceLang = 'auto',
  targetLang = 'zh-CN',
  freeProvider = 'auto',
  ollamaUrl,
  ollamaModel,
}) {
  if (!blocks.length) return { provider: 'none', translations: [] };

  const splitItems = blocks.map((b) => splitLeadingBullet(b.text || ''));
  const results = new Array(blocks.length);
  const providerCounts = new Map();
  const concurrency = freeProvider === 'ollama' ? 2 : 3;
  let cursor = 0;

  async function worker() {
    while (cursor < blocks.length) {
      const idx = cursor;
      cursor += 1;
      const { prefix, body } = splitItems[idx];
      if (!body || isNonTranslatableToken(body)) {
        results[idx] = blocks[idx].text;
        continue;
      }

      try {
        let res;
        if (freeProvider === 'ollama') {
          res = await translateViaOllama({
            text: body,
            sourceLang,
            targetLang,
            ollamaUrl,
            ollamaModel,
          });
        } else {
          try {
            res = await translateGoogleWithRetry(body, sourceLang, targetLang);
          } catch {
            res = await translateFreeOrLocal({
              text: body,
              sourceLang,
              targetLang,
              freeProvider,
              ollamaUrl,
              ollamaModel,
            });
          }
        }
        providerCounts.set(res.provider, (providerCounts.get(res.provider) || 0) + 1);
        results[idx] = `${prefix}${res.translatedText}`;
      } catch {
        results[idx] = blocks[idx].text;
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, blocks.length) }, () => worker()));

  let dominantProvider = freeProvider === 'ollama' ? `ollama:${ollamaModel || 'local'}` : 'google-free';
  let maxCount = 0;
  for (const [prov, count] of providerCounts.entries()) {
    if (count > maxCount) {
      maxCount = count;
      dominantProvider = prov;
    }
  }

  return { provider: dominantProvider, translations: results };
}
