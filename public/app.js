const SETTINGS_KEY = 'quicktrans_prefs_v2';
const HISTORY_KEY = 'quicktrans_history_v1';
const THEME_KEY = 'quicktrans_theme_v1';

const DEFAULT_PREFS = {
  uiLang: 'system', // 'system' | 'en' | 'zh-CN'
  freeProvider: 'auto', // 'auto' | 'browser' | 'ollama'
  ollamaUrl: 'http://localhost:11434',
  ollamaModel: 'qwen2.5:14b',
  llmType: 'none', // 'none' | 'ollama' | 'openai'
  llmEnabled: false,
  llmBaseUrl: '',
  llmApiKey: '',
  llmModel: '',
};

const I18N = {
  en: {
    'app.title': 'QuickTrans · Free Instant Text, Image & Article Translator',
    'brand.badge': 'Free & Fast',
    'brand.sub': 'Zero-config · Text · In-place image · X Article bilingual reader',
    'nav.ariaLabel': 'Mode switcher',
    'nav.textTab': 'Text',
    'nav.imageTab': 'Image',
    'nav.articleTab': 'Article',
    'header.history': 'History',
    'header.historyTitle': 'Recent translation history',
    'header.themeTitle': 'Toggle light/dark theme',
    'header.themeAria': 'Toggle theme',
    'header.settings': 'Settings',
    'header.settingsTitle': 'Settings & providers',
    'lang.sourceAria': 'Source language',
    'lang.auto': 'Auto-detect',
    'lang.swap': 'Swap languages',
    'lang.targetAria': 'Target language',
    'lang.presetsAria': 'Quick language presets',
    'lang.presetToZh': '→ ZH-CN',
    'lang.presetZhToEn': 'ZH → EN',
    'toolbar.instant': 'Instant',
    'status.ready': 'Ready',
    'status.translating': 'Translating…',
    'status.done': 'Done',
    'status.error': 'Error',
    'status.ocrTranslating': 'OCR & Translating…',
    'status.imageDone': 'Image done',
    'status.imageFailed': 'Image failed',
    'history.title': 'Recent History (Saved locally in browser)',
    'history.clear': 'Clear',
    'history.close': 'Close',
    'history.empty': 'No translation history yet',
    'history.fromHistory': 'From history',
    'text.source': 'Source',
    'text.charCount': '{n} chars',
    'text.paste': 'Paste',
    'text.pasteTitle': 'Paste from clipboard',
    'text.speak': 'Speak',
    'text.speakSourceTitle': 'Speak source text',
    'text.speakTargetTitle': 'Speak translation',
    'text.clear': 'Clear',
    'text.sourcePlaceholder':
      'Type or paste text for instant free translation…\nTip: Press ⌘V / Ctrl+V anywhere to paste a screenshot and switch to Image Translation.',
    'text.shortcut': 'Shortcut: ⌘ / Ctrl + Enter to translate',
    'text.translate': 'Translate',
    'text.target': 'Translation',
    'text.copy': 'Copy',
    'text.copied': 'Copied',
    'text.targetPlaceholder': 'Translation will appear here…',
    'text.translateFailed': 'Translation failed: {message}',
    'text.urlDetected': 'Article link detected — read with full layout & images?',
    'text.openInArticle': 'Open in Article Reader',
    'image.upload': 'Upload / Camera',
    'image.retranslate': 'Re-translate',
    'image.showBoxes': 'OCR boxes',
    'image.viewModeAria': 'View mode',
    'image.modeSplit': 'Side by side',
    'image.modeResult': 'Translated only',
    'image.modeSource': 'Original only',
    'image.download': 'Download PNG',
    'image.clear': 'Clear',
    'image.original': 'Original',
    'image.dropMeta': 'Drag & drop or ⌘V paste screenshot',
    'image.emptyTitle': 'Click to choose / take a photo, drag & drop, or ⌘V paste',
    'image.emptyDesc': 'Supports PNG / JPG / WebP · Auto OCR & in-place text replacement',
    'image.clickToZoom': 'Click to zoom',
    'image.previewAlt': 'Original image preview',
    'image.translated': 'Translated',
    'image.emptyResult': 'The translated image will render here automatically',
    'image.readError': 'Failed to read image file',
    'image.decodeError': 'Failed to decode image',
    'image.processing': 'Running OCR and rendering translation…',
    'image.stagePreparing': 'Optimizing image for fast upload…',
    'image.stageOcr': 'Running OCR ({kb} KB)…',
    'image.stageTranslating': 'Detected {count} blocks ({ocrMs} ms) · Translating…',
    'image.stageRetranslating': 'Reusing OCR · Translating {count} blocks…',
    'image.metaDone': 'OCR: {ocr} · {provider} · {count} blocks · {ms} ms',
    'image.metaDoneDetail': 'OCR: {ocr} ({ocrMs}ms) · {provider} ({transMs}ms) · {count} blocks · {ms} ms',
    'image.failed': 'Failed: {message}',
    'blocks.title': 'Bilingual Proofread & Edit',
    'blocks.hint': 'Edit any translation below to re-render the canvas in real time',
    'blocks.copyAll': 'Copy all',
    'blocks.copied': 'Copied',
    'settings.title': 'Settings',
    'settings.close': 'Close',
    'settings.uiLangLabel': 'Interface Language',
    'settings.uiLangSystem': 'Follow System',
    'settings.uiLangSystemWithDetected': 'Follow System ({lang})',
    'settings.uiLangName.en': 'English',
    'settings.uiLangName.zh-CN': '简体中文',
    'settings.providerLabel': 'Default / Fallback Free Channel',
    'settings.providerAuto': 'Smart Free (Chrome On-Device AI → Free Online)',
    'settings.providerBrowser': 'Browser Translator API Only (Chrome offline)',
    'settings.llmSectionTitle': 'Priority LLM Engine (Optional · Higher Accuracy)',
    'settings.llmSectionDesc': 'When configured and verified, text, images, and articles will prioritize your LLM and automatically fall back to free translation if unavailable.',
    'settings.llmTypeLabel': 'LLM Mode',
    'settings.llmTypeNone': 'Disabled (Use Free Translation Default)',
    'settings.llmTypeOllama': 'Local Ollama (Private · Apple Silicon / Local GPU)',
    'settings.llmTypeOpenai': 'OpenAI-Compatible API (DeepSeek / Gemini / OpenAI)',
    'settings.ollamaUrl': 'Ollama URL',
    'settings.ollamaModel': 'Ollama Model',
    'settings.llmBaseUrl': 'API Base URL',
    'settings.llmModel': 'Model Name',
    'settings.llmApiKey': 'API Key (Stored locally in browser)',
    'settings.testLlm': 'Check & Test Translation',
    'settings.confirmUseLlm': 'Confirm & Use LLM',
    'settings.llmTesting': 'Testing connection and running sample translation…',
    'settings.llmTestOk': '✓ Connected ({ms} ms) · {provider}\nSample: "{orig}" → "{trans}"',
    'settings.llmTestFail': '✕ Check failed: {error}',
    'settings.llmDirectCorsHint': 'Cannot reach local Ollama at {url} from browser. Make sure Ollama is running locally, allow this site in OLLAMA_ORIGINS (e.g. OLLAMA_ORIGINS="{origin}"), and click Allow if Chrome asks for Local Network access.',
    'settings.llmActivePill': 'Active: {label}',
    'settings.save': 'Save',
    'article.urlPlaceholder': 'Paste an X Article / X post URL (e.g. https://x.com/.../status/...) or any web article link…',
    'article.fetchBtn': 'Fetch & Translate',
    'article.fetching': 'Fetching article…',
    'article.richPasteHint': 'Tip: For login-walled posts, copy the article in your browser and press ⌘V / Ctrl+V here — images & layout are preserved automatically.',
    'article.richPasteBtn': 'Paste Rich Content',
    'article.viewModeAria': 'Reading mode',
    'article.modeBilingual': 'Bilingual',
    'article.modeTranslated': 'Translated',
    'article.modeOriginal': 'Original',
    'article.retranslate': 'Re-translate',
    'article.copyMd': 'Copy Markdown',
    'article.copiedMd': 'Markdown Copied',
    'article.print': 'Print / PDF',
    'article.clear': 'Clear',
    'article.emptyTitle': 'Read X Articles & Long-Form Posts Without Losing Layout or Images',
    'article.emptyDesc': 'Preserves headings, quotes, lists, code blocks, and embedded images. Click any embedded image to translate its text in-place.',
    'article.sourceLink': 'View original ↗',
    'article.translatingBlock': 'Translating…',
    'article.progress': '{done} / {total} blocks · {provider}',
    'article.progressDone': 'Done · {total} blocks · {provider}',
    'article.fallbackNotice': ' (LLM unavailable, auto-fallback)',
    'article.imgTranslate': 'Translate Image',
    'article.imgTranslating': 'OCR & Translating…',
    'article.imgShowTranslated': 'Translated',
    'article.imgShowOriginal': 'Original',
    'article.imgZoom': 'Zoom',
    'article.imgNoText': 'No text detected',
    'article.imgDone': '{count} text blocks translated',
    'article.pasteEmpty': 'Clipboard has no readable rich content. Copy the article text & images in your browser first, then press ⌘V / Ctrl+V here.',
    'article.codeCopy': 'Copy code',
    'article.codeCopied': 'Copied',
    'status.articleFetching': 'Fetching article…',
    'status.articleTranslating': 'Translating article…',
    'status.articleDone': 'Article ready',
    'status.articleFailed': 'Article failed',
    'lightbox.ariaLabel': 'Image zoom viewer',
    'lightbox.switchAria': 'Toggle original and translated',
    'lightbox.hint': 'Scroll to zoom · Drag to pan · Space to toggle · Esc to close',
    'lightbox.closeAria': 'Close viewer',
    'lightbox.zoomOut': 'Zoom out',
    'lightbox.zoomIn': 'Zoom in',
    'lightbox.fit': 'Fit',
  },
  'zh-CN': {
    'app.title': 'QuickTrans · 免费极速文本、图片 & 文章双语翻译',
    'brand.badge': '免费极速',
    'brand.sub': '免配置 · 文本秒译 · 图片原位翻译 · X 长文双语排版阅读',
    'nav.ariaLabel': '功能切换',
    'nav.textTab': '文本翻译',
    'nav.imageTab': '图片翻译',
    'nav.articleTab': '文章阅读',
    'header.history': '历史',
    'header.historyTitle': '最近翻译记录',
    'header.themeTitle': '切换浅色/深色主题',
    'header.themeAria': '切换主题',
    'header.settings': '设置',
    'header.settingsTitle': '设置与翻译通道',
    'lang.sourceAria': '源语言',
    'lang.auto': '自动检测',
    'lang.swap': '交换语言',
    'lang.targetAria': '目标语言',
    'lang.presetsAria': '快捷语言组合',
    'lang.presetToZh': '→ 简中',
    'lang.presetZhToEn': '中 → 英',
    'toolbar.instant': '即时翻译',
    'status.ready': '就绪',
    'status.translating': '翻译中…',
    'status.done': '完成',
    'status.error': '出错',
    'status.ocrTranslating': '识图与翻译中…',
    'status.imageDone': '图片翻译完成',
    'status.imageFailed': '图片翻译失败',
    'history.title': '最近翻译记录（保存在本机浏览器）',
    'history.clear': '清空记录',
    'history.close': '收起',
    'history.empty': '暂无翻译记录',
    'history.fromHistory': '来自历史记录',
    'text.source': '原文',
    'text.charCount': '{n} 字',
    'text.paste': '粘贴',
    'text.pasteTitle': '从剪贴板粘贴',
    'text.speak': '朗读',
    'text.speakSourceTitle': '朗读原文',
    'text.speakTargetTitle': '朗读译文',
    'text.clear': '清空',
    'text.sourcePlaceholder':
      '输入或粘贴文本，即时免费翻译…\n小贴士：在任何位置按 ⌘V / Ctrl+V 粘贴截图，会自动跳转到「图片翻译」。',
    'text.shortcut': '快捷键：⌘ / Ctrl + Enter 立即翻译',
    'text.translate': '立即翻译',
    'text.target': '译文',
    'text.copy': '复制译文',
    'text.copied': '已复制',
    'text.targetPlaceholder': '翻译结果将显示在这里…',
    'text.translateFailed': '翻译失败：{message}',
    'text.urlDetected': '检测到 X / 文章链接，要以完整图文双语排版打开吗？',
    'text.openInArticle': '在「文章阅读」中打开',
    'image.upload': '上传 / 拍照',
    'image.retranslate': '重新翻译',
    'image.showBoxes': '识别框',
    'image.viewModeAria': '视图模式',
    'image.modeSplit': '双图并排',
    'image.modeResult': '仅看译图',
    'image.modeSource': '仅看原图',
    'image.download': '下载译图',
    'image.clear': '清除',
    'image.original': '原图',
    'image.dropMeta': '支持拖放或 ⌘V 粘贴截图',
    'image.emptyTitle': '点击选图 / 拍照、拖放，或 ⌘V 粘贴截图',
    'image.emptyDesc': '支持 PNG / JPG / WebP · 自动识别并原位回填译文',
    'image.clickToZoom': '点击放大',
    'image.previewAlt': '原图预览',
    'image.translated': '译图',
    'image.emptyResult': '上传或粘贴图片后，译图将自动渲染在这里',
    'image.readError': '无法读取图片文件',
    'image.decodeError': '图片解码失败',
    'image.processing': '正在识别并原位回填…',
    'image.stagePreparing': '正在压缩优化图片…',
    'image.stageOcr': '正在高速识图（{kb} KB）…',
    'image.stageTranslating': '已识别 {count} 处文字（{ocrMs} ms），正在批量翻译…',
    'image.stageRetranslating': '复用识图结果，正在批量重译 {count} 处文字…',
    'image.metaDone': 'OCR: {ocr} · {provider} · {count} 处 · {ms} ms',
    'image.metaDoneDetail': 'OCR: {ocr} ({ocrMs}ms) · {provider} ({transMs}ms) · {count} 处 · 共 {ms} ms',
    'image.failed': '失败：{message}',
    'blocks.title': '双语校对与微调',
    'blocks.hint': '修改任意译文，上方译图 Canvas 会实时重绘',
    'blocks.copyAll': '复制全部双语',
    'blocks.copied': '已复制',
    'settings.title': '设置',
    'settings.close': '关闭',
    'settings.uiLangLabel': '界面语言',
    'settings.uiLangSystem': '跟随系统',
    'settings.uiLangSystemWithDetected': '跟随系统（{lang}）',
    'settings.uiLangName.en': 'English',
    'settings.uiLangName.zh-CN': '简体中文',
    'settings.providerLabel': '默认 / 兜底免费通道',
    'settings.providerAuto': '智能免费（Chrome 端侧 AI → 免费极速在线）',
    'settings.providerBrowser': '仅浏览器端侧 Translator API（Chrome 离线零流量）',
    'settings.llmSectionTitle': 'LLM 高准确度优先引擎（可选）',
    'settings.llmSectionDesc': '配置并检测通过后，文本、图片和文章将优先使用 LLM 翻译；未配置或 LLM 临时离线时自动无缝回退至默认免费通道。',
    'settings.llmTypeLabel': 'LLM 模式',
    'settings.llmTypeNone': '不启用（默认使用免费通道）',
    'settings.llmTypeOllama': '本地 Ollama（完全离线私有 · 适合本机运行）',
    'settings.llmTypeOpenai': 'OpenAI 兼容 API（DeepSeek / Gemini / OpenAI）',
    'settings.ollamaUrl': 'Ollama 地址',
    'settings.ollamaModel': 'Ollama 模型',
    'settings.llmBaseUrl': 'API Base URL',
    'settings.llmModel': '模型名称',
    'settings.llmApiKey': 'API Key（仅保存在本机浏览器）',
    'settings.testLlm': '检测并测试翻译',
    'settings.confirmUseLlm': '确认并优先使用 LLM',
    'settings.llmTesting': '正在检测连接并执行样例翻译…',
    'settings.llmTestOk': '✓ 检测通过（{ms} ms）· {provider}\n实测样例：「{orig}」→「{trans}」',
    'settings.llmTestFail': '✕ 检测未通过：{error}',
    'settings.llmDirectCorsHint': '浏览器无法直连本机 Ollama（{url}）。请确认本机已启动 Ollama，已配置 OLLAMA_ORIGINS="{origin}" 放行当前站点，且如 Chrome 弹出“允许访问本地网络”请点击允许。',
    'settings.llmActivePill': '已启用：{label}',
    'settings.save': '保存',
    'article.urlPlaceholder': '粘贴 X 长文 / 推文链接（如 https://x.com/.../status/...）或任意外文文章链接…',
    'article.fetchBtn': '提取并翻译',
    'article.fetching': '正在提取图文结构…',
    'article.richPasteHint': '小贴士：遇到需登录的帖子时，在浏览器全选复制后直接在本页按 ⌘V / Ctrl+V，自动保留原图与排版。',
    'article.richPasteBtn': '粘贴富文本',
    'article.viewModeAria': '阅读模式',
    'article.modeBilingual': '双语对照',
    'article.modeTranslated': '仅译文',
    'article.modeOriginal': '仅原文',
    'article.retranslate': '重新翻译',
    'article.copyMd': '复制 Markdown',
    'article.copiedMd': '已复制 Markdown',
    'article.print': '打印 / PDF',
    'article.clear': '清空',
    'article.emptyTitle': '不丢排版、不丢配图，沉浸式双语阅读 X 长文与外文文章',
    'article.emptyDesc': '完整保留标题层级、引用、列表、代码块和内嵌图片；点击文章内任意配图，还能直接原位翻译图片中的英文。',
    'article.sourceLink': '查看原文 ↗',
    'article.translatingBlock': '翻译中…',
    'article.progress': '进度 {done} / {total} 段 · {provider}',
    'article.progressDone': '已完成 · 共 {total} 段 · {provider}',
    'article.fallbackNotice': '（LLM 不可用，已自动回退免费通道）',
    'article.imgTranslate': '原位翻译此图',
    'article.imgTranslating': '识图并翻译中…',
    'article.imgShowTranslated': '看译图',
    'article.imgShowOriginal': '看原图',
    'article.imgZoom': '放大',
    'article.imgNoText': '未识别到文字',
    'article.imgDone': '已原位翻译 {count} 处文字',
    'article.pasteEmpty': '剪贴板中未检测到可解析的文章内容，请先在浏览器中复制文章正文后在此按 ⌘V / Ctrl+V。',
    'article.codeCopy': '复制代码',
    'article.codeCopied': '已复制',
    'status.articleFetching': '提取文章中…',
    'status.articleTranslating': '翻译长文中…',
    'status.articleDone': '文章已就绪',
    'status.articleFailed': '提取失败',
    'lightbox.ariaLabel': '图片放大查看',
    'lightbox.switchAria': '原图与译图切换',
    'lightbox.hint': '滚轮缩放局部 · 拖拽平移 · 空格切换原/译图 · Esc 退出',
    'lightbox.closeAria': '关闭放大查看',
    'lightbox.zoomOut': '缩小',
    'lightbox.zoomIn': '放大',
    'lightbox.fit': '适应屏幕',
  },
};

const TTS_LANG_MAP = {
  'zh-CN': 'zh-CN',
  'zh-TW': 'zh-TW',
  en: 'en-US',
  ja: 'ja-JP',
  ko: 'ko-KR',
  fr: 'fr-FR',
  de: 'de-DE',
  es: 'es-ES',
  ru: 'ru-RU',
};

const LANG_LABELS_CLIENT = {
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

function isLoopbackUrl(rawUrl) {
  try {
    const u = new URL(String(rawUrl || '').trim());
    const h = u.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    return h === 'localhost' || h === '127.0.0.1' || h === '::1';
  } catch {
    return false;
  }
}

/**
 * When QuickTrans is served from a remote domain (e.g. https://www.twenor.com/translate/),
 * a localhost/127.0.0.1 Ollama URL refers to the user's own computer — so the browser
 * must talk to local Ollama directly instead of asking the remote VPS backend.
 */
function shouldUseDirectBrowserOllama(ollamaUrl) {
  return isLoopbackUrl(ollamaUrl) && !isLoopbackUrl(window.location.origin);
}

function cleanLlmTextClient(raw) {
  return String(raw || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
}

function parseLlmBatchJsonClient(rawContent, expectedCount) {
  let cleaned = cleanLlmTextClient(rawContent);
  const fence = /```(?:json)?\s*([\s\S]*?)```/i.exec(cleaned);
  if (fence) cleaned = fence[1].trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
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
    if (!candidate) throw new Error('Invalid JSON from Ollama');
    parsed = JSON.parse(candidate);
  }

  let list = null;
  if (Array.isArray(parsed)) {
    list = parsed;
  } else if (parsed && Array.isArray(parsed.translations)) {
    list = parsed.translations;
  } else if (parsed && typeof parsed === 'object') {
    const indexed = [];
    let ok = true;
    for (let i = 0; i < expectedCount; i += 1) {
      if (typeof parsed[String(i)] === 'string') indexed.push(parsed[String(i)]);
      else {
        ok = false;
        break;
      }
    }
    if (ok) list = indexed;
  }

  if (!Array.isArray(list) || list.length !== expectedCount) {
    throw new Error(`Batch count mismatch: expected ${expectedCount}`);
  }
  return list.map((item) => {
    if (typeof item === 'string') return item.trim();
    if (item && typeof item === 'object' && typeof item.text === 'string') return item.text.trim();
    throw new Error('Batch item is not a string');
  });
}

async function ollamaDirectGetModels(baseUrl) {
  const base = String(baseUrl || 'http://localhost:11434').trim().replace(/\/+$/, '');
  const res = await fetch(`${base}/api/tags`, { signal: AbortSignal.timeout(3000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return Array.isArray(data?.models) ? data.models.map((m) => m.name).filter(Boolean) : [];
}

async function ollamaDirectTranslateSingle({
  baseUrl,
  model,
  text,
  sourceLang = 'auto',
  targetLang = 'zh-CN',
  context = null,
  signal = undefined,
}) {
  const base = String(baseUrl || 'http://localhost:11434').trim().replace(/\/+$/, '');
  const targetLabel = LANG_LABELS_CLIENT[targetLang] || targetLang;
  const sourceNote = sourceLang && sourceLang !== 'auto'
    ? `from ${LANG_LABELS_CLIENT[sourceLang] || sourceLang} `
    : '';
  const contextNote = context?.title
    ? `\nArticle title for context (do not output this line): "${context.title}"`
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
  if (/^(qwen3|deepseek-r1)/i.test(model)) payload.think = false;

  const res = await fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: signal || AbortSignal.timeout(60000),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Ollama HTTP ${res.status}: ${errText.slice(0, 160)}`);
  }
  const data = await res.json();
  const translatedText = cleanLlmTextClient(data?.message?.content);
  if (!translatedText) throw new Error('Ollama returned an empty response');
  return {
    translatedText,
    detectedLang: sourceLang || 'auto',
    provider: `ollama:${model} (local)`,
    cached: false,
  };
}

async function ollamaDirectTranslateBlocks({
  baseUrl,
  model,
  blocks,
  sourceLang = 'auto',
  targetLang = 'zh-CN',
  context = null,
  signal = undefined,
}) {
  const base = String(baseUrl || 'http://localhost:11434').trim().replace(/\/+$/, '');
  const splitItems = blocks.map((b) => splitLeadingBulletClient(b.text || b.original || ''));
  const results = new Array(blocks.length);
  const missIndices = [];
  const missTexts = [];

  for (let i = 0; i < blocks.length; i += 1) {
    const raw = blocks[i].text ?? blocks[i].original ?? '';
    const { body } = splitItems[i];
    if (!body || isNonTranslatableClient(body)) {
      results[i] = raw;
      continue;
    }
    if (sourceLang && sourceLang !== 'auto' && sourceLang === targetLang) {
      results[i] = raw;
      continue;
    }
    missIndices.push(i);
    missTexts.push(body);
  }

  if (!missTexts.length) {
    return { translationProvider: `ollama:${model} (local)`, translations: results };
  }

  if (missTexts.length === 1) {
    const single = await ollamaDirectTranslateSingle({
      baseUrl: base,
      model,
      text: missTexts[0],
      sourceLang,
      targetLang,
      context,
      signal,
    });
    const idx = missIndices[0];
    results[idx] = `${splitItems[idx].prefix}${single.translatedText}`;
    return { translationProvider: single.provider, translations: results };
  }

  const targetLabel = LANG_LABELS_CLIENT[targetLang] || targetLang;
  const sourceNote = sourceLang && sourceLang !== 'auto'
    ? `from ${LANG_LABELS_CLIENT[sourceLang] || sourceLang} `
    : '';
  const contextLines = [];
  if (context?.title) contextLines.push(`Article title: ${context.title}`);
  if (context?.prevContext) contextLines.push(`Preceding context (reference only, do NOT translate): ${context.prevContext}`);

  const systemPrompt = [
    `You are a professional translator specializing in natural, idiomatic ${targetLabel}.`,
    `Translate each item in the input JSON array ${sourceNote}into ${targetLabel}.`,
    `Maintain consistent terminology, tone, and context across all items.`,
    `Return ONLY a valid JSON object of the exact form {"translations": ["...", ...]} with EXACTLY ${missTexts.length} strings in the exact same order. Do not merge or split items.`,
    ...contextLines,
  ].join('\n');

  const payload = {
    model,
    stream: false,
    format: 'json',
    options: { temperature: 0.1 },
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: JSON.stringify({ items: missTexts }) },
    ],
  };
  if (/^(qwen3|deepseek-r1)/i.test(model)) payload.think = false;

  const res = await fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: signal || AbortSignal.timeout(90000),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Ollama HTTP ${res.status}: ${errText.slice(0, 160)}`);
  }
  const data = await res.json();
  try {
    const parsedList = parseLlmBatchJsonClient(data?.message?.content || '', missTexts.length);
    for (let j = 0; j < missIndices.length; j += 1) {
      const idx = missIndices[j];
      results[idx] = `${splitItems[idx].prefix}${parsedList[j]}`;
    }
  } catch {
    // Malformed JSON fallback: translate each item individually via direct Ollama
    for (let j = 0; j < missIndices.length; j += 1) {
      const idx = missIndices[j];
      const single = await ollamaDirectTranslateSingle({
        baseUrl: base,
        model,
        text: missTexts[j],
        sourceLang,
        targetLang,
        context,
        signal,
      });
      results[idx] = `${splitItems[idx].prefix}${single.translatedText}`;
    }
  }

  return { translationProvider: `ollama:${model} (local)`, translations: results };
}

async function ollamaDirectTest({ baseUrl, model, targetLang = 'zh-CN' }) {
  const started = performance.now();
  const base = String(baseUrl || 'http://localhost:11434').trim().replace(/\/+$/, '');
  let models = [];
  try {
    models = await ollamaDirectGetModels(base);
  } catch {
    return {
      ok: false,
      stage: 'connect',
      models: [],
      error: t('settings.llmDirectCorsHint', { url: base, origin: window.location.origin }),
    };
  }

  if (!models.length) {
    return {
      ok: false,
      stage: 'model',
      models: [],
      error: 'Ollama is online, but no models are installed yet (e.g. run: ollama pull qwen2.5:14b).',
    };
  }

  let resolvedModel = String(model || '').trim();
  const hasExact = resolvedModel && models.some((m) => m === resolvedModel || m === `${resolvedModel}:latest`);
  if (!resolvedModel || !hasExact) {
    // Auto-select first installed model if user had an old/missing default like qwen2.5:7b
    resolvedModel = models[0];
  }

  try {
    const sampleOriginal = 'Hello, world!';
    const res = await ollamaDirectTranslateSingle({
      baseUrl: base,
      model: resolvedModel,
      text: sampleOriginal,
      sourceLang: 'en',
      targetLang,
    });
    return {
      ok: true,
      type: 'ollama',
      model: resolvedModel,
      models,
      provider: res.provider,
      sampleOriginal,
      sampleTranslated: res.translatedText,
      latencyMs: Math.round(performance.now() - started),
    };
  } catch (err) {
    return {
      ok: false,
      stage: 'translate',
      models,
      error: err.message,
    };
  }
}

/**
 * Unified block translation helper for Image OCR, Article inline image OCR, and Article Reader.
 * Automatically routes localhost Ollama directly from the browser when hosted remotely,
 * and seamlessly falls back to the free backend channel if local Ollama is unreachable.
 */
async function translateBlocksSmart({ blocks, sourceLang, targetLang, context = null, signal = undefined }) {
  const llmConfig = getActiveLlmConfig();
  let fallbackFrom = null;
  let fallbackReason = null;

  if (llmConfig?.type === 'ollama' && shouldUseDirectBrowserOllama(llmConfig.baseUrl)) {
    try {
      return await ollamaDirectTranslateBlocks({
        baseUrl: llmConfig.baseUrl,
        model: llmConfig.model,
        blocks,
        sourceLang,
        targetLang,
        context,
        signal,
      });
    } catch (err) {
      if (err.name === 'AbortError') throw err;
      fallbackFrom = `ollama:${llmConfig.model}`;
      fallbackReason = err.message;
    }
  }

  const backendLlmConfig =
    llmConfig?.type === 'ollama' && shouldUseDirectBrowserOllama(llmConfig.baseUrl)
      ? null
      : llmConfig;

  const transRes = await fetch('./api/translate-blocks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      blocks: blocks.map((b) => ({ text: b.text ?? b.original ?? '' })),
      sourceLang,
      targetLang,
      freeProvider: state.prefs.freeProvider === 'ollama' ? 'auto' : state.prefs.freeProvider,
      ollamaUrl: state.prefs.ollamaUrl,
      ollamaModel: state.prefs.ollamaModel,
      llmConfig: backendLlmConfig,
      context,
    }),
  });
  const transJson = await transRes.json();
  if (!transRes.ok) throw new Error(transJson.error || `HTTP ${transRes.status}`);
  if (fallbackFrom && !transJson.fallbackFrom) {
    transJson.fallbackFrom = fallbackFrom;
    transJson.fallbackReason = fallbackReason;
  }
  return transJson;
}

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : { ...fallback };
  } catch {
    return { ...fallback };
  }
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const state = {
  prefs: loadJson(SETTINGS_KEY, DEFAULT_PREFS),
  history: loadHistory(),
  activeTab: 'text',
  imageViewMode: 'split',
  articleViewMode: 'bilingual', // 'bilingual' | 'translated' | 'original'
  statusKey: 'status.ready',
  statusTone: '',
  textMetaFromHistory: false,
  lastImageMeta: null,
  imageDataUrl: null,
  imageElement: null,
  imageId: 0,
  ocrCache: null,
  blockColorsCache: null,
  blocks: [],
  textDebounceTimer: null,
  textAbortController: null,
  imageAbortController: null,
  articleAbortController: null,
  article: null,
  articleSeq: 0,
  llmTestVerified: null,
  browserDetector: null,
  browserTranslators: new Map(),
  textCache: new Map(),
  lightbox: {
    open: false,
    mode: 'result', // 'source' | 'result'
    customSourceImg: null,
    customResultCanvas: null,
    scale: 1,
    tx: 0,
    ty: 0,
    pointers: new Map(),
    lastPinchDist: null,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    startTx: 0,
    startTy: 0,
  },
};

const el = {
  tabText: document.getElementById('tab-text'),
  tabImage: document.getElementById('tab-image'),
  tabArticle: document.getElementById('tab-article'),
  viewText: document.getElementById('view-text'),
  viewImage: document.getElementById('view-image'),
  viewArticle: document.getElementById('view-article'),
  btnHistory: document.getElementById('btn-history'),
  historyDrawer: document.getElementById('history-drawer'),
  historyList: document.getElementById('history-list'),
  btnClearHistory: document.getElementById('btn-clear-history'),
  btnCloseHistory: document.getElementById('btn-close-history'),
  btnTheme: document.getElementById('btn-theme'),
  iconSun: document.getElementById('icon-sun'),
  iconMoon: document.getElementById('icon-moon'),
  btnSettings: document.getElementById('btn-settings'),
  llmActiveDot: document.getElementById('llm-active-dot'),
  sourceLang: document.getElementById('source-lang'),
  targetLang: document.getElementById('target-lang'),
  btnSwapLang: document.getElementById('btn-swap-lang'),
  chkAutoTranslate: document.getElementById('chk-auto-translate'),
  autoTranslateWrap: document.getElementById('auto-translate-wrap'),
  statusBadge: document.getElementById('status-badge'),

  // Text view
  sourceText: document.getElementById('source-text'),
  targetText: document.getElementById('target-text'),
  charCount: document.getElementById('char-count'),
  textProviderMeta: document.getElementById('text-provider-meta'),
  btnPasteText: document.getElementById('btn-paste-text'),
  btnSpeakSource: document.getElementById('btn-speak-source'),
  btnSpeakTarget: document.getElementById('btn-speak-target'),
  btnClearText: document.getElementById('btn-clear-text'),
  btnTranslateText: document.getElementById('btn-translate-text'),
  btnCopyText: document.getElementById('btn-copy-text'),
  textUrlHint: document.getElementById('text-url-hint'),
  btnOpenDetectedUrl: document.getElementById('btn-open-detected-url'),

  // Image view
  imageGrid: document.getElementById('image-grid'),
  dropZone: document.getElementById('drop-zone'),
  imageFileInput: document.getElementById('image-file-input'),
  emptyImageHint: document.getElementById('empty-image-hint'),
  sourceCanvasWrap: document.getElementById('source-canvas-wrap'),
  sourcePreviewImg: document.getElementById('source-preview-img'),
  overlayBoxesCanvas: document.getElementById('overlay-boxes-canvas'),
  chkShowBoxes: document.getElementById('chk-show-boxes'),
  btnRetranslateImage: document.getElementById('btn-retranslate-image'),
  emptyResultHint: document.getElementById('empty-result-hint'),
  resultCanvasWrap: document.getElementById('result-canvas-wrap'),
  resultCanvas: document.getElementById('result-canvas'),
  imageProviderMeta: document.getElementById('image-provider-meta'),
  btnDownloadImage: document.getElementById('btn-download-image'),
  btnClearImage: document.getElementById('btn-clear-image'),
  blocksPanel: document.getElementById('blocks-panel'),
  blocksList: document.getElementById('blocks-list'),
  btnCopyAllBlocks: document.getElementById('btn-copy-all-blocks'),

  // Article view
  articleUrlInput: document.getElementById('article-url-input'),
  btnFetchArticle: document.getElementById('btn-fetch-article'),
  btnArticleRichPaste: document.getElementById('btn-article-rich-paste'),
  articleToolbar: document.getElementById('article-toolbar'),
  articleProgressMeta: document.getElementById('article-progress-meta'),
  articleProgressTrack: document.getElementById('article-progress-track'),
  articleProgressFill: document.getElementById('article-progress-fill'),
  btnArticleRetranslate: document.getElementById('btn-article-retranslate'),
  btnArticleCopyMd: document.getElementById('btn-article-copy-md'),
  btnArticlePrint: document.getElementById('btn-article-print'),
  btnArticleClear: document.getElementById('btn-article-clear'),
  articleEmpty: document.getElementById('article-empty'),
  articleReader: document.getElementById('article-reader'),

  // Settings modal
  settingsModal: document.getElementById('settings-modal'),
  btnCloseSettings: document.getElementById('btn-close-settings'),
  selectUiLang: document.getElementById('select-ui-lang'),
  selectFreeProvider: document.getElementById('select-free-provider'),
  selectLlmType: document.getElementById('select-llm-type'),
  llmBadgePill: document.getElementById('llm-badge-pill'),
  llmOllamaFields: document.getElementById('llm-ollama-fields'),
  llmOpenaiFields: document.getElementById('llm-openai-fields'),
  inputOllamaUrl: document.getElementById('input-ollama-url'),
  inputOllamaModel: document.getElementById('input-ollama-model'),
  ollamaModelsDatalist: document.getElementById('ollama-models-datalist'),
  ollamaDetectedModels: document.getElementById('ollama-detected-models'),
  inputLlmBaseUrl: document.getElementById('input-llm-base-url'),
  inputLlmModel: document.getElementById('input-llm-model'),
  inputLlmApiKey: document.getElementById('input-llm-api-key'),
  llmTestRow: document.getElementById('llm-test-row'),
  btnTestLlm: document.getElementById('btn-test-llm'),
  btnConfirmLlm: document.getElementById('btn-confirm-llm'),
  llmStatusBox: document.getElementById('llm-status-box'),
  btnSaveSettings: document.getElementById('btn-save-settings'),

  // Lightbox
  imageLightbox: document.getElementById('image-lightbox'),
  lightboxStage: document.getElementById('lightbox-stage'),
  lightboxCanvas: document.getElementById('lightbox-canvas'),
  lbModeSource: document.getElementById('lb-mode-source'),
  lbModeResult: document.getElementById('lb-mode-result'),
  btnCloseLightbox: document.getElementById('btn-close-lightbox'),
  lbZoomOut: document.getElementById('lb-zoom-out'),
  lbZoomIn: document.getElementById('lb-zoom-in'),
  lbZoomLabel: document.getElementById('lb-zoom-label'),
  lbZoomFit: document.getElementById('lb-zoom-fit'),
  lbZoomActual: document.getElementById('lb-zoom-actual'),
};

function detectSystemUiLang() {
  const langs = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language || 'en'];
  for (const lang of langs) {
    if (typeof lang !== 'string') continue;
    const lower = lang.toLowerCase();
    if (lower.startsWith('zh')) return 'zh-CN';
    if (lower.startsWith('en')) return 'en';
  }
  return 'en';
}

function getActiveUiLang() {
  const pref = state.prefs.uiLang;
  if (pref === 'zh-CN' || pref === 'en') return pref;
  return detectSystemUiLang();
}

function t(key, vars = {}) {
  const lang = getActiveUiLang();
  const dict = I18N[lang] || I18N.en;
  let str = dict[key] ?? I18N.en[key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

function renderStatus() {
  el.statusBadge.textContent = t(state.statusKey);
  el.statusBadge.className = `status-badge${state.statusTone ? ` ${state.statusTone}` : ''}`;
}

function setStatus(key, tone = '') {
  state.statusKey = key;
  state.statusTone = tone;
  renderStatus();
}

function updateCharCount() {
  el.charCount.textContent = t('text.charCount', { n: el.sourceText.value.length });
}

function renderImageProviderMeta() {
  const meta = state.lastImageMeta;
  if (!meta) {
    el.imageProviderMeta.textContent = '';
    return;
  }
  if (meta.type === 'loading') {
    if (meta.stage === 'preparing') {
      el.imageProviderMeta.textContent = t('image.stagePreparing');
    } else if (meta.stage === 'ocr') {
      el.imageProviderMeta.textContent = t('image.stageOcr', { kb: meta.kb ?? 0 });
    } else if (meta.stage === 'translating') {
      el.imageProviderMeta.textContent = t('image.stageTranslating', {
        count: meta.count ?? 0,
        ocrMs: meta.ocrMs ?? 0,
      });
    } else if (meta.stage === 'retranslating') {
      el.imageProviderMeta.textContent = t('image.stageRetranslating', { count: meta.count ?? 0 });
    } else {
      el.imageProviderMeta.textContent = t('image.processing');
    }
  } else if (meta.type === 'done') {
    if (typeof meta.ocrMs === 'number' && typeof meta.transMs === 'number') {
      el.imageProviderMeta.textContent = t('image.metaDoneDetail', {
        ocr: meta.ocrEngine,
        ocrMs: meta.ocrMs,
        provider: meta.translationProvider,
        transMs: meta.transMs,
        count: meta.count,
        ms: meta.elapsed,
      });
    } else {
      el.imageProviderMeta.textContent = t('image.metaDone', {
        ocr: meta.ocrEngine,
        provider: meta.translationProvider,
        count: meta.count,
        ms: meta.elapsed,
      });
    }
  } else if (meta.type === 'error') {
    el.imageProviderMeta.textContent = t('image.failed', { message: meta.message });
  }
}

function updateSystemLangOptionLabel() {
  const opt = el.selectUiLang?.querySelector('option[value="system"]');
  if (!opt) return;
  const detected = detectSystemUiLang();
  const detectedName = t(`settings.uiLangName.${detected}`);
  opt.textContent = t('settings.uiLangSystemWithDetected', { lang: detectedName });
}

function applyUiLanguage() {
  const activeLang = getActiveUiLang();
  document.documentElement.lang = activeLang;
  document.title = t('app.title');

  document.querySelectorAll('[data-i18n]').forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
    node.placeholder = t(node.dataset.i18nPlaceholder);
  });
  document.querySelectorAll('[data-i18n-title]').forEach((node) => {
    node.title = t(node.dataset.i18nTitle);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((node) => {
    node.setAttribute('aria-label', t(node.dataset.i18nAria));
  });
  document.querySelectorAll('[data-i18n-alt]').forEach((node) => {
    node.alt = t(node.dataset.i18nAlt);
  });

  updateSystemLangOptionLabel();
  updateCharCount();
  renderStatus();
  renderHistory();
  renderImageProviderMeta();
  if (state.textMetaFromHistory) {
    el.textProviderMeta.textContent = t('history.fromHistory');
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_KEY, theme);
  const isDark = theme === 'dark';
  el.iconSun.classList.toggle('hidden', !isDark);
  el.iconMoon.classList.toggle('hidden', isDark);
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'dark' || saved === 'light') {
    applyTheme(saved);
    return;
  }
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  applyTheme(prefersDark ? 'dark' : 'light');
}

function getActiveLlmConfig() {
  const p = state.prefs;
  // Backward compatibility if user previously saved freeProvider === 'ollama'
  if (p.freeProvider === 'ollama' && (!p.llmType || p.llmType === 'none')) {
    return {
      enabled: true,
      type: 'ollama',
      baseUrl: (p.ollamaUrl || 'http://localhost:11434').trim(),
      apiKey: '',
      model: (p.ollamaModel || 'qwen2.5:14b').trim(),
    };
  }
  if (!p.llmEnabled || !p.llmType || p.llmType === 'none') return null;
  if (p.llmType === 'ollama') {
    const baseUrl = (p.ollamaUrl || 'http://localhost:11434').trim();
    const model = (p.ollamaModel || '').trim();
    if (!baseUrl || !model) return null;
    return { enabled: true, type: 'ollama', baseUrl, apiKey: '', model };
  }
  if (p.llmType === 'openai') {
    const baseUrl = (p.llmBaseUrl || '').trim();
    const model = (p.llmModel || '').trim();
    if (!baseUrl || !model) return null;
    return { enabled: true, type: 'openai', baseUrl, apiKey: (p.llmApiKey || '').trim(), model };
  }
  return null;
}

function getEffectiveClientProviderKey() {
  const llm = getActiveLlmConfig();
  return llm ? `llm:${llm.type}:${llm.model}` : state.prefs.freeProvider;
}

function updateLlmActiveIndicator() {
  const llm = getActiveLlmConfig();
  if (llm) {
    el.llmActiveDot.classList.remove('hidden');
    el.llmActiveDot.title = t('settings.llmActivePill', { label: `${llm.type}:${llm.model}` });
    el.llmBadgePill.textContent = t('settings.llmActivePill', { label: llm.model });
    el.llmBadgePill.classList.remove('hidden');
  } else {
    el.llmActiveDot.classList.add('hidden');
    el.llmBadgePill.classList.add('hidden');
  }
}

function switchTab(tab) {
  state.activeTab = tab;
  const isText = tab === 'text';
  const isImage = tab === 'image';
  const isArticle = tab === 'article';
  el.tabText.classList.toggle('active', isText);
  el.tabImage.classList.toggle('active', isImage);
  el.tabArticle.classList.toggle('active', isArticle);
  el.tabText.setAttribute('aria-selected', String(isText));
  el.tabImage.setAttribute('aria-selected', String(isImage));
  el.tabArticle.setAttribute('aria-selected', String(isArticle));
  el.viewText.classList.toggle('hidden', !isText);
  el.viewImage.classList.toggle('hidden', !isImage);
  el.viewArticle.classList.toggle('hidden', !isArticle);
  el.autoTranslateWrap.classList.toggle('hidden', !isText);
}

function setArticleViewMode(mode) {
  state.articleViewMode = mode;
  el.articleReader.classList.remove('mode-bilingual', 'mode-translated', 'mode-original');
  el.articleReader.classList.add(`mode-${mode}`);
  document.querySelectorAll('.article-mode-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
}

function setImageViewMode(mode) {
  state.imageViewMode = mode;
  el.imageGrid.classList.remove('mode-split', 'mode-result', 'mode-source');
  el.imageGrid.classList.add(`mode-${mode}`);
  document.querySelectorAll('.view-mode-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
}

// ---------- History Management ----------
function pushHistory(source, translated, sourceLang, targetLang) {
  const s = source.trim();
  const t = translated.trim();
  if (!s || !t || s.length > 800) return;

  const filtered = state.history.filter(
    (item) => !(item.source === s && item.targetLang === targetLang)
  );
  filtered.unshift({
    source: s,
    translated: t,
    sourceLang,
    targetLang,
    ts: Date.now(),
  });
  state.history = filtered.slice(0, 15);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history));
  renderHistory();
}

function renderHistory() {
  el.historyList.innerHTML = '';
  if (!state.history.length) {
    const empty = document.createElement('div');
    empty.className = 'muted-meta';
    empty.style.padding = '14px 16px';
    empty.textContent = t('history.empty');
    el.historyList.appendChild(empty);
    return;
  }

  for (const item of state.history) {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'history-item';

    const pair = document.createElement('div');
    pair.className = 'history-pair';

    const src = document.createElement('span');
    src.className = 'history-src';
    src.textContent = item.source;

    const tgt = document.createElement('span');
    tgt.className = 'history-tgt';
    tgt.textContent = item.translated;

    const lang = document.createElement('span');
    lang.className = 'history-lang';
    lang.textContent = `${item.sourceLang} → ${item.targetLang}`;

    pair.append(src, tgt);
    row.append(pair, lang);
    row.addEventListener('click', () => {
      switchTab('text');
      el.sourceLang.value = item.sourceLang || 'auto';
      el.targetLang.value = item.targetLang || 'zh-CN';
      el.sourceText.value = item.source;
      updateCharCount();
      el.targetText.textContent = item.translated;
      state.textMetaFromHistory = true;
      el.textProviderMeta.textContent = t('history.fromHistory');
      el.historyDrawer.classList.add('hidden');
    });
    el.historyList.appendChild(row);
  }
}

// ---------- Client LRU Translation Cache ----------
const CLIENT_TEXT_CACHE_MAX = 200;

function getClientCacheKey(provider, sourceLang, targetLang, text) {
  return `${provider}|${sourceLang}|${targetLang}|${text}`;
}

function getClientCachedText(key) {
  const hit = state.textCache.get(key);
  if (!hit) return null;
  state.textCache.delete(key);
  state.textCache.set(key, hit);
  return hit;
}

function setClientCachedText(key, value) {
  if (!value?.translatedText) return;
  if (state.textCache.size >= CLIENT_TEXT_CACHE_MAX) {
    const oldest = state.textCache.keys().next().value;
    if (oldest !== undefined) state.textCache.delete(oldest);
  }
  state.textCache.set(key, value);
}

// ---------- Chrome Built-in On-Device Translator (Non-Blocking) ----------
async function getBrowserLanguageDetector({ allowDownload = false } = {}) {
  if (state.browserDetector) return state.browserDetector;
  if (typeof window.LanguageDetector === 'undefined') {
    throw new Error('Browser LanguageDetector unavailable');
  }
  if (typeof window.LanguageDetector.availability === 'function') {
    const avail = await window.LanguageDetector.availability();
    if (avail === 'unavailable' || (!allowDownload && avail !== 'available')) {
      throw new Error(`LanguageDetector status: ${avail}`);
    }
  }
  state.browserDetector = await window.LanguageDetector.create();
  return state.browserDetector;
}

async function getBrowserTranslatorInstance(sourceLang, targetLang, { allowDownload = false } = {}) {
  if (typeof window.Translator === 'undefined') {
    throw new Error('Browser Translator API unavailable');
  }
  const key = `${sourceLang}->${targetLang}`;
  let translator = state.browserTranslators.get(key);
  if (translator) return translator;

  const availability = await window.Translator.availability({
    sourceLanguage: sourceLang,
    targetLanguage: targetLang,
  });
  // Never block user waiting for a 50-100MB model download in `auto` mode
  if (availability === 'unavailable' || (!allowDownload && availability !== 'available')) {
    throw new Error(`Pair ${key} status: ${availability}`);
  }
  translator = await window.Translator.create({
    sourceLanguage: sourceLang,
    targetLanguage: targetLang,
  });
  state.browserTranslators.set(key, translator);
  return translator;
}

async function tryBrowserBuiltInTranslate(text, sourceLang, targetLang, { allowDownload = false } = {}) {
  if (typeof window.Translator === 'undefined') {
    throw new Error('Browser Translator API unavailable');
  }
  if (!sourceLang || sourceLang === 'auto') {
    const detector = await getBrowserLanguageDetector({ allowDownload });
    const detected = await detector.detect(text);
    sourceLang = detected?.[0]?.detectedLanguage || 'en';
  }
  if (sourceLang === targetLang) {
    return { translatedText: text, detectedLang: sourceLang, provider: 'same-lang' };
  }
  const translator = await getBrowserTranslatorInstance(sourceLang, targetLang, { allowDownload });
  const translatedText = await translator.translate(text);
  return {
    translatedText,
    detectedLang: sourceLang,
    provider: 'browser-on-device',
  };
}

function splitLeadingBulletClient(rawText) {
  const match = /^([•·▪▫◦‣⁃\-*]\s+)(.+)$/.exec((rawText || '').trim());
  if (!match) return { prefix: '', body: (rawText || '').trim() };
  return { prefix: match[1], body: match[2].trim() };
}

function isNonTranslatableClient(text) {
  const t = text.trim();
  if (!t) return true;
  if (/^@[a-zA-Z0-9_.-]+$/.test(t)) return true;
  if (/^https?:\/\/\S+$/i.test(t)) return true;
  if (/^[\d.,%+\-/:KMBkmb万亿\s]+$/.test(t)) return true;
  return false;
}

async function tryBrowserBatchTranslate(boxes, sourceLang, targetLang, { allowDownload = false } = {}) {
  if (typeof window.Translator === 'undefined' || !boxes.length) {
    throw new Error('Browser Translator API unavailable');
  }
  let resolvedSource = sourceLang;
  if (!resolvedSource || resolvedSource === 'auto') {
    const sample = boxes.map((b) => b.text).filter(Boolean).slice(0, 6).join('\n');
    const detector = await getBrowserLanguageDetector({ allowDownload });
    const detected = await detector.detect(sample);
    resolvedSource = detected?.[0]?.detectedLanguage || 'en';
  }
  if (resolvedSource === targetLang) {
    return { provider: 'same-lang', translations: boxes.map((b) => b.text) };
  }
  const translator = await getBrowserTranslatorInstance(resolvedSource, targetLang, { allowDownload });
  const translations = [];
  for (const box of boxes) {
    const { prefix, body } = splitLeadingBulletClient(box.text);
    if (!body || isNonTranslatableClient(body)) {
      translations.push(box.text);
      continue;
    }
    const out = await translator.translate(body);
    translations.push(`${prefix}${out}`);
  }
  return { provider: 'browser-on-device', translations };
}

// ---------- Text Translation ----------
function detectSingleArticleUrl(raw) {
  const trimmed = String(raw || '').trim();
  if (!/^https?:\/\/\S+$/i.test(trimmed)) return null;
  try {
    const u = new URL(trimmed);
    if (u.protocol === 'http:' || u.protocol === 'https:') return u.toString();
  } catch {
    return null;
  }
  return null;
}

function updateTextUrlBanner() {
  const url = detectSingleArticleUrl(el.sourceText.value);
  el.textUrlHint.classList.toggle('hidden', !url);
}

async function runTextTranslation(saveToHistory = true) {
  clearTimeout(state.textDebounceTimer);
  updateTextUrlBanner();
  const text = el.sourceText.value;
  if (!text.trim()) {
    el.targetText.innerHTML = `<span class="placeholder-text" data-i18n="text.targetPlaceholder">${t('text.targetPlaceholder')}</span>`;
    state.textMetaFromHistory = false;
    el.textProviderMeta.textContent = '';
    setStatus('status.ready');
    return;
  }

  if (state.textAbortController) {
    state.textAbortController.abort();
  }
  state.textAbortController = new AbortController();

  const sourceLang = el.sourceLang.value;
  const targetLang = el.targetLang.value;
  const started = performance.now();
  const llmConfig = getActiveLlmConfig();
  const providerKey = getEffectiveClientProviderKey();

  const cacheKey = getClientCacheKey(providerKey, sourceLang, targetLang, text);
  const clientCached = getClientCachedText(cacheKey);
  if (clientCached) {
    const elapsed = Math.round(performance.now() - started);
    el.targetText.textContent = clientCached.translatedText;
    state.textMetaFromHistory = false;
    el.textProviderMeta.textContent = `${clientCached.provider} (cache) · ${elapsed} ms`;
    setStatus('status.done', 'success');
    if (saveToHistory) {
      pushHistory(text, clientCached.translatedText, sourceLang, targetLang);
    }
    return;
  }

  setStatus('status.translating', 'loading');

  try {
    let result;
    const useBrowserOnly = !llmConfig && state.prefs.freeProvider === 'browser';
    const tryBrowserFirst = !llmConfig && state.prefs.freeProvider === 'auto';

    if (useBrowserOnly || tryBrowserFirst) {
      try {
        result = await tryBrowserBuiltInTranslate(text, sourceLang, targetLang, {
          allowDownload: useBrowserOnly,
        });
      } catch (err) {
        if (useBrowserOnly) throw err;
      }
    }

    if (!result && llmConfig?.type === 'ollama' && shouldUseDirectBrowserOllama(llmConfig.baseUrl)) {
      try {
        result = await ollamaDirectTranslateSingle({
          baseUrl: llmConfig.baseUrl,
          model: llmConfig.model,
          text,
          sourceLang,
          targetLang,
          signal: state.textAbortController.signal,
        });
      } catch (err) {
        if (err.name === 'AbortError') throw err;
        // Fall back seamlessly to free server engine without re-attempting VPS localhost
        const res = await fetch('./api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: state.textAbortController.signal,
          body: JSON.stringify({
            text,
            sourceLang,
            targetLang,
            freeProvider: state.prefs.freeProvider === 'ollama' ? 'auto' : state.prefs.freeProvider,
            llmConfig: null,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
        result = { ...data, fallbackFrom: `ollama:${llmConfig.model}`, fallbackReason: err.message };
      }
    }

    if (!result) {
      const res = await fetch('./api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: state.textAbortController.signal,
        body: JSON.stringify({
          text,
          sourceLang,
          targetLang,
          freeProvider: state.prefs.freeProvider === 'ollama' ? 'auto' : state.prefs.freeProvider,
          ollamaUrl: state.prefs.ollamaUrl,
          ollamaModel: state.prefs.ollamaModel,
          llmConfig,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      result = data;
    }

    setClientCachedText(cacheKey, result);
    const elapsed = Math.round(performance.now() - started);
    el.targetText.textContent = result.translatedText;
    state.textMetaFromHistory = false;
    const cacheTag = result.cached ? ' (cache)' : '';
    const fbTag = result.fallbackFrom ? t('article.fallbackNotice') : '';
    el.textProviderMeta.textContent = `${result.provider}${cacheTag}${fbTag} · ${elapsed} ms`;
    setStatus('status.done', 'success');

    if (saveToHistory) {
      pushHistory(text, result.translatedText, sourceLang, targetLang);
    }
  } catch (err) {
    if (err.name === 'AbortError') return;
    state.textMetaFromHistory = false;
    el.targetText.textContent = t('text.translateFailed', { message: err.message });
    setStatus('status.error', 'error');
  }
}

function scheduleTextTranslation() {
  updateCharCount();
  updateTextUrlBanner();
  if (!el.chkAutoTranslate.checked) return;
  clearTimeout(state.textDebounceTimer);
  state.textDebounceTimer = setTimeout(() => runTextTranslation(false), 200);
}

function speakText(text, langCode) {
  if (!text || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  if (langCode && langCode !== 'auto') {
    utter.lang = TTS_LANG_MAP[langCode] || langCode;
  }
  window.speechSynthesis.speak(utter);
}

// ---------- Image Translation & Canvas Renderer ----------
function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

function colorDist(r1, g1, b1, r2, g2, b2) {
  return Math.hypot(r1 - r2, g1 - g2, b1 - b2);
}

function sampleBoxColors(imgData, imgW, imgH, bx, by, bw, bh) {
  const data = imgData.data;
  const bgR = [];
  const bgG = [];
  const bgB = [];

  const pushPixel = (px, py, arrR, arrG, arrB) => {
    const x = Math.max(0, Math.min(imgW - 1, Math.round(px)));
    const y = Math.max(0, Math.min(imgH - 1, Math.round(py)));
    const idx = (y * imgW + x) * 4;
    arrR.push(data[idx]);
    arrG.push(data[idx + 1]);
    arrB.push(data[idx + 2]);
  };

  const stepX = Math.max(1, Math.floor(bw / 16));
  const stepY = Math.max(1, Math.floor(bh / 8));
  for (let x = bx; x <= bx + bw; x += stepX) {
    pushPixel(x, by - 2, bgR, bgG, bgB);
    pushPixel(x, by + bh + 2, bgR, bgG, bgB);
  }
  for (let y = by; y <= by + bh; y += stepY) {
    pushPixel(bx - 2, y, bgR, bgG, bgB);
    pushPixel(bx + bw + 2, y, bgR, bgG, bgB);
  }

  const bR = median(bgR);
  const bG = median(bgG);
  const bB = median(bgB);

  const innerSamples = [];
  const iStepX = Math.max(1, Math.floor(bw / 44));
  const iStepY = Math.max(1, Math.floor(bh / 28));
  for (let y = by + 1; y < by + bh - 1; y += iStepY) {
    for (let x = bx + 1; x < bx + bw - 1; x += iStepX) {
      const ix = Math.max(0, Math.min(imgW - 1, Math.round(x)));
      const iy = Math.max(0, Math.min(imgH - 1, Math.round(y)));
      const idx = (iy * imgW + ix) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      innerSamples.push({ r, g, b, dist: colorDist(r, g, b, bR, bG, bB) });
    }
  }

  innerSamples.sort((a, b) => b.dist - a.dist);
  const topCount = Math.max(3, Math.floor(innerSamples.length * 0.06));
  const top = innerSamples.slice(0, topCount);

  let fR = median(top.map((p) => p.r));
  let fG = median(top.map((p) => p.g));
  let fB = median(top.map((p) => p.b));

  if (colorDist(fR, fG, fB, bR, bG, bB) < 60) {
    const lum = 0.299 * bR + 0.587 * bG + 0.114 * bB;
    if (lum < 128) {
      fR = 245; fG = 247; fB = 250;
    } else {
      fR = 17; fG = 24; fB = 39;
    }
  }

  return {
    bg: `rgb(${bR}, ${bG}, ${bB})`,
    fg: `rgb(${fR}, ${fG}, ${fB})`,
  };
}

function wrapParagraphLines(ctx, text, maxWidth) {
  const lines = [];
  const paragraphs = text.split('\n');

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }

    // Tokenize into Latin word+space chunks or single CJK chars so wrapping works cleanly for any script
    const tokens = trimmed.match(/[A-Za-z0-9@._/:+-]+\s*|[^\s]/g) || [trimmed];
    let current = '';

    for (const tok of tokens) {
      const candidate = current + tok;
      if (current && ctx.measureText(candidate.trimEnd()).width > maxWidth) {
        // Keep closing punctuation attached to the current line if slightly over, or move last char if needed
        if (/^[，。！？、：；）】」』,.!?;:)]+$/.test(tok.trim()) && current.length > 1) {
          lines.push((current + tok.trim()).trimEnd());
          current = '';
          continue;
        }
        lines.push(current.trimEnd());
        current = tok.trimStart();
      } else {
        current = candidate;
      }
    }
    if (current.trim()) {
      lines.push(current.trimEnd());
    }
  }

  return lines.length ? lines : [text];
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
  ctx.fill();
}

/**
 * Reusable in-place image translation renderer onto any Canvas (used by both
 * the Image Translation tab and inline images inside the Article Reader).
 */
function renderBlocksOntoCanvas(img, blocks, canvas, cachedColors = null) {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  canvas.width = w;
  canvas.height = h;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);

  let colors = cachedColors;
  if (!colors || colors.length !== blocks.length) {
    const imgData = ctx.getImageData(0, 0, w, h);
    colors = blocks.map((block) => {
      const bx = Math.round(block.x * w);
      const by = Math.round(block.y * h);
      const bw = Math.max(8, Math.round(block.width * w));
      const bh = Math.max(8, Math.round(block.height * h));
      return sampleBoxColors(imgData, w, h, bx, by, bw, bh);
    });
  }

  const fontFamily = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Microsoft YaHei", sans-serif';

  for (let blockIdx = 0; blockIdx < blocks.length; blockIdx += 1) {
    const block = blocks[blockIdx];
    const text = (block.translated || '').trim();
    if (!text) continue;

    const bx = Math.round(block.x * w);
    const by = Math.round(block.y * h);
    const bw = Math.max(8, Math.round(block.width * w));
    const bh = Math.max(8, Math.round(block.height * h));
    const singleLineH = Math.max(10, Math.round((block.lineHeight || block.height) * h));
    const isMultiLine = (block.lineCount || 1) > 1;

    const { bg, fg } = colors[blockIdx];

    const padX = Math.min(4, Math.max(2, Math.round(singleLineH * 0.14)));
    const padY = Math.min(4, Math.max(2, Math.round(singleLineH * 0.16)));
    ctx.fillStyle = bg;
    drawRoundedRect(
      ctx,
      Math.max(0, bx - padX),
      Math.max(0, by - padY),
      Math.min(w - Math.max(0, bx - padX), bw + padX * 2),
      Math.min(h - Math.max(0, by - padY), bh + padY * 2),
      Math.min(5, singleLineH * 0.18)
    );

    const fontWeight = singleLineH > 26 ? '600' : '400';

    if (isMultiLine) {
      const maxParaWidth = Math.max(bw, Math.min(w - bx - 6, bw + 8));
      const maxParaHeight = bh + padY * 2;
      let fontSize = Math.min(44, Math.max(11, Math.round(singleLineH * 0.9)));
      let lines = [text];
      const lineSpacing = 1.3;

      while (fontSize >= 10) {
        ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
        lines = wrapParagraphLines(ctx, text, maxParaWidth);
        const totalH = lines.length * fontSize * lineSpacing;
        if (totalH <= maxParaHeight || fontSize === 10) {
          break;
        }
        fontSize -= 1;
      }

      const lineStep = fontSize * lineSpacing;
      const totalTextH = lines.length * lineStep;
      const startY = by + Math.max(0, (bh - totalTextH) / 2) + lineStep * 0.5;

      ctx.fillStyle = fg;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < lines.length; i += 1) {
        ctx.fillText(lines[i], bx, startY + i * lineStep);
      }
      continue;
    }

    const isRightAligned = block.x + block.width > 0.7 && block.width < 0.28;
    const isNumericLike = /^[\d.,%+\-万亿KMBkmbtoken\s]+$/i.test(text);

    let fontSize = Math.max(11, Math.round(singleLineH * 0.9));
    const maxAllowedWidth = isRightAligned
      ? Math.max(bw * 1.3, bw + 36)
      : Math.min(w - bx - 6, Math.max(bw * 1.25, bw + 36));

    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    while (fontSize > 9 && ctx.measureText(text).width > maxAllowedWidth) {
      fontSize -= 1;
      ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    }

    ctx.fillStyle = fg;
    ctx.textBaseline = 'middle';
    const centerY = by + bh / 2;

    if (isRightAligned && (isNumericLike || bw < w * 0.22)) {
      ctx.textAlign = 'right';
      ctx.fillText(text, bx + bw, centerY);
    } else {
      ctx.textAlign = 'left';
      ctx.fillText(text, bx, centerY);
    }
  }

  return colors;
}

function renderTranslatedCanvas() {
  const img = state.imageElement;
  if (!img) return;
  state.blockColorsCache = renderBlocksOntoCanvas(
    img,
    state.blocks,
    el.resultCanvas,
    state.blockColorsCache
  );
  drawOverlayBoxes();
  if (state.lightbox.open && !state.lightbox.customSourceImg) {
    renderLightboxCanvas();
  }
}

function drawOverlayBoxes() {
  const img = state.imageElement;
  const overlay = el.overlayBoxesCanvas;
  if (!img) return;
  overlay.width = img.naturalWidth;
  overlay.height = img.naturalHeight;
  const ctx = overlay.getContext('2d');
  ctx.clearRect(0, 0, overlay.width, overlay.height);

  if (!el.chkShowBoxes.checked) return;
  ctx.strokeStyle = '#3b82f6';
  ctx.lineWidth = Math.max(1.5, img.naturalWidth / 500);
  ctx.fillStyle = 'rgba(59, 130, 246, 0.14)';
  for (const b of state.blocks) {
    const x = b.x * overlay.width;
    const y = b.y * overlay.height;
    const bw = b.width * overlay.width;
    const bh = b.height * overlay.height;
    ctx.fillRect(x, y, bw, bh);
    ctx.strokeRect(x, y, bw, bh);
  }
}

function renderBlocksList() {
  if (!state.blocks.length) {
    el.blocksPanel.classList.add('hidden');
    el.blocksList.innerHTML = '';
    return;
  }

  el.blocksPanel.classList.remove('hidden');
  el.blocksList.innerHTML = '';

  state.blocks.forEach((block, idx) => {
    const row = document.createElement('div');
    row.className = 'block-row';

    const badge = document.createElement('span');
    badge.className = 'block-index';
    badge.textContent = String(idx + 1);

    const orig = document.createElement('div');
    orig.className = 'block-original';
    orig.textContent = block.original;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'block-edit';
    input.value = block.translated;
    input.addEventListener('input', () => {
      state.blocks[idx].translated = input.value;
      renderTranslatedCanvas();
    });

    row.append(badge, orig, input);
    el.blocksList.appendChild(row);
  });
}

/**
 * Downscale oversized photos/Retina screenshots before uploading to OCR while keeping
 * the full-resolution image in the browser for crisp Canvas rendering.
 * Limits short side <= 1440px and total pixels <= 2.4MP so tall screenshots stay sharp.
 */
function prepareImageForOcr(img, originalDataUrl) {
  const origW = img.naturalWidth;
  const origH = img.naturalHeight;
  const shortSide = Math.min(origW, origH);
  const pixels = origW * origH;

  let scale = 1;
  if (shortSide > 1440) {
    scale = Math.min(scale, 1440 / shortSide);
  }
  if (pixels * scale * scale > 2_400_000) {
    scale = Math.min(scale, Math.sqrt(2_400_000 / pixels));
  }

  // If image is already compact and under ~180 KB base64, avoid unnecessary re-encoding
  if (scale >= 0.99 && originalDataUrl.length < 180_000) {
    return originalDataUrl;
  }

  const targetW = Math.max(32, Math.round(origW * scale));
  const targetH = Math.max(32, Math.round(origH * scale));
  const offscreen = document.createElement('canvas');
  offscreen.width = targetW;
  offscreen.height = targetH;
  const ctx = offscreen.getContext('2d');
  // Paint white backdrop so transparent PNGs convert cleanly to JPEG
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const jpegUrl = offscreen.toDataURL('image/jpeg', 0.82);
  return jpegUrl.length < originalDataUrl.length ? jpegUrl : originalDataUrl;
}

async function processImageFile(fileOrDataUrl) {
  if (state.imageAbortController) {
    state.imageAbortController.abort();
    state.imageAbortController = null;
  }

  let dataUrl;
  if (typeof fileOrDataUrl === 'string') {
    dataUrl = fileOrDataUrl;
  } else {
    dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error(t('image.readError')));
      reader.readAsDataURL(fileOrDataUrl);
    });
  }

  state.imageId += 1;
  state.imageDataUrl = dataUrl;
  state.ocrCache = null;
  state.blockColorsCache = null;

  const img = new Image();
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = () => reject(new Error(t('image.decodeError')));
    img.src = dataUrl;
  });
  state.imageElement = img;

  el.sourcePreviewImg.src = dataUrl;
  el.emptyImageHint.classList.add('hidden');
  el.sourceCanvasWrap.classList.remove('hidden');
  el.btnRetranslateImage.disabled = false;
  el.btnClearImage.disabled = false;

  // On narrow screens, automatically focus the translated result once processed
  if (window.innerWidth <= 860 && state.imageViewMode === 'split') {
    setImageViewMode('result');
  }

  await translateCurrentImage();
}

async function translateCurrentImage({ forceOcr = false } = {}) {
  if (!state.imageDataUrl || !state.imageElement) return;

  if (state.imageAbortController) {
    state.imageAbortController.abort();
  }
  const controller = new AbortController();
  state.imageAbortController = controller;
  const currentImageId = state.imageId;

  setStatus('status.ocrTranslating', 'loading');
  const started = performance.now();

  try {
    let ocrData = !forceOcr && state.ocrCache?.imageId === currentImageId ? state.ocrCache : null;
    let ocrMs = 0;

    // Phase 1: Lightweight upload + OCR (skipped when re-translating the same image)
    if (!ocrData) {
      state.lastImageMeta = { type: 'loading', stage: 'preparing' };
      renderImageProviderMeta();

      const uploadDataUrl = prepareImageForOcr(state.imageElement, state.imageDataUrl);
      const payloadKb = Math.max(1, Math.round((uploadDataUrl.length * 0.75) / 1024));
      state.lastImageMeta = { type: 'loading', stage: 'ocr', kb: payloadKb };
      renderImageProviderMeta();

      const ocrStart = performance.now();
      const ocrRes = await fetch('./api/ocr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ imageDataUrl: uploadDataUrl }),
      });
      const ocrJson = await ocrRes.json();
      if (!ocrRes.ok) throw new Error(ocrJson.error || `HTTP ${ocrRes.status}`);

      ocrMs = ocrJson.timings?.ocrMs ?? Math.round(performance.now() - ocrStart);
      ocrData = {
        imageId: currentImageId,
        ocrEngine: ocrJson.ocrEngine,
        width: ocrJson.width,
        height: ocrJson.height,
        boxes: ocrJson.boxes || [],
      };
      state.ocrCache = ocrData;
      state.blockColorsCache = null;

      // Preview OCR boxes immediately if toggled on
      if (el.chkShowBoxes.checked) {
        state.blocks = ocrData.boxes.map((box) => ({ ...box, original: box.text, translated: box.text }));
        drawOverlayBoxes();
      }
    }

    // Phase 2: Single-request batch translation (or instant on-device translation)
    const boxes = ocrData.boxes || [];
    state.lastImageMeta = {
      type: 'loading',
      stage: ocrMs > 0 ? 'translating' : 'retranslating',
      count: boxes.length,
      ocrMs,
    };
    renderImageProviderMeta();

    const transStart = performance.now();
    let translationProvider = 'none';
    let translations = [];

    if (boxes.length > 0) {
      const sourceLang = el.sourceLang.value;
      const targetLang = el.targetLang.value;
      const llmConfig = getActiveLlmConfig();
      const useBrowserOnly = !llmConfig && state.prefs.freeProvider === 'browser';
      const tryBrowserFirst = !llmConfig && state.prefs.freeProvider === 'auto';

      let browserBatch = null;
      if (useBrowserOnly || tryBrowserFirst) {
        try {
          browserBatch = await tryBrowserBatchTranslate(boxes, sourceLang, targetLang, {
            allowDownload: useBrowserOnly,
          });
        } catch (err) {
          if (useBrowserOnly) throw err;
        }
      }

      if (browserBatch) {
        translationProvider = browserBatch.provider;
        translations = browserBatch.translations;
      } else {
        const transJson = await translateBlocksSmart({
          blocks: boxes.map((b) => ({ text: b.text })),
          sourceLang,
          targetLang,
          signal: controller.signal,
        });
        translationProvider = transJson.translationProvider || 'google-fast';
        translations = transJson.translations || [];
      }
    }

    if (controller.signal.aborted || state.imageId !== currentImageId) return;

    const transMs = Math.round(performance.now() - transStart);
    state.blocks = boxes.map((box, index) => ({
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

    const elapsed = Math.round(performance.now() - started);

    el.emptyResultHint.classList.add('hidden');
    el.resultCanvasWrap.classList.remove('hidden');
    el.btnDownloadImage.disabled = false;

    renderTranslatedCanvas();
    renderBlocksList();

    state.lastImageMeta = {
      type: 'done',
      ocrEngine: ocrData.ocrEngine,
      translationProvider,
      ocrMs,
      transMs,
      count: state.blocks.length,
      elapsed,
    };
    renderImageProviderMeta();
    setStatus('status.imageDone', 'success');
  } catch (err) {
    if (err.name === 'AbortError') return;
    state.lastImageMeta = { type: 'error', message: err.message };
    renderImageProviderMeta();
    setStatus('status.imageFailed', 'error');
  }
}

function clearImageWorkspace() {
  if (state.imageAbortController) {
    state.imageAbortController.abort();
    state.imageAbortController = null;
  }
  state.imageId += 1;
  state.imageDataUrl = null;
  state.imageElement = null;
  state.ocrCache = null;
  state.blockColorsCache = null;
  state.blocks = [];
  state.lastImageMeta = null;
  el.sourcePreviewImg.src = '';
  el.emptyImageHint.classList.remove('hidden');
  el.sourceCanvasWrap.classList.add('hidden');
  el.emptyResultHint.classList.remove('hidden');
  el.resultCanvasWrap.classList.add('hidden');
  el.blocksPanel.classList.add('hidden');
  el.blocksList.innerHTML = '';
  renderImageProviderMeta();
  el.btnRetranslateImage.disabled = true;
  el.btnDownloadImage.disabled = true;
  el.btnClearImage.disabled = true;
  el.imageFileInput.value = '';
  setImageViewMode('split');
  setStatus('status.ready');
}

// ---------- Article & X Long-form Bilingual Reader ----------
function toProxiedImageUrl(rawUrl) {
  if (!rawUrl) return '';
  if (rawUrl.startsWith('data:') || rawUrl.startsWith('blob:')) return rawUrl;
  return `./api/proxy-image?url=${encodeURIComponent(rawUrl)}`;
}

function parseRichHtmlToArticle(html, plainText = '') {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html || '', 'text/html');
  const root = doc.querySelector('article') || doc.querySelector('main') || doc.body;

  const blocks = [];
  let seq = 0;
  const seenImages = new Set();
  let title = '';

  const pushImage = (imgEl) => {
    const src = imgEl.getAttribute('src') || imgEl.getAttribute('data-src') || '';
    if (!src || !/^https?:\/\//i.test(src)) return;
    if (/emoji|profile_images|avatar|twemoji|abs-0\.twimg/i.test(src)) return;
    const wAttr = Number(imgEl.getAttribute('width') || 0);
    const hAttr = Number(imgEl.getAttribute('height') || 0);
    if ((wAttr > 0 && wAttr < 48) || (hAttr > 0 && hAttr < 48)) return;
    if (seenImages.has(src)) return;
    seenImages.add(src);
    seq += 1;
    blocks.push({
      id: `b${seq}`,
      type: 'image',
      url: src,
      width: wAttr || null,
      height: hAttr || null,
      caption: (imgEl.getAttribute('alt') || '').trim(),
      translatable: false,
    });
  };

  if (root) {
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
    let node = walker.currentNode;
    const visited = new Set();

    while (node) {
      if (!visited.has(node)) {
        const tag = node.tagName ? node.tagName.toLowerCase() : '';
        if (['script', 'style', 'noscript', 'svg', 'nav', 'footer', 'button'].includes(tag)) {
          visited.add(node);
          node.querySelectorAll('*').forEach((c) => visited.add(c));
        } else if (tag === 'img') {
          pushImage(node);
          visited.add(node);
        } else if (tag === 'pre') {
          const text = (node.textContent || '').trimEnd();
          if (text) {
            seq += 1;
            blocks.push({ id: `b${seq}`, type: 'code', lang: '', text, translatable: false });
          }
          visited.add(node);
          node.querySelectorAll('*').forEach((c) => visited.add(c));
        } else if (['h1', 'h2', 'h3', 'p', 'blockquote', 'li'].includes(tag)) {
          // Extract any inline images inside this element before consuming it
          node.querySelectorAll('img').forEach((im) => {
            pushImage(im);
            visited.add(im);
          });
          const links = [];
          node.querySelectorAll('a[href]').forEach((a) => {
            const href = a.getAttribute('href') || '';
            if (/^https?:\/\//i.test(href)) {
              links.push({ text: (a.textContent || '').trim() || href, url: href });
            }
          });
          const text = (node.textContent || '').replace(/\s+\n/g, '\n').trim();
          if (text) {
            if (tag === 'h1' && !title && blocks.length <= 1) {
              title = text;
            } else {
              seq += 1;
              if (tag === 'h1' || tag === 'h2' || tag === 'h3') {
                blocks.push({
                  id: `b${seq}`,
                  type: 'heading',
                  level: Number(tag[1]),
                  text,
                  links,
                  translatable: true,
                });
              } else if (tag === 'blockquote') {
                blocks.push({ id: `b${seq}`, type: 'quote', text, links, translatable: true });
              } else if (tag === 'li') {
                const ordered = node.parentElement?.tagName?.toLowerCase() === 'ol';
                blocks.push({ id: `b${seq}`, type: 'list-item', ordered, text, links, translatable: true });
              } else {
                blocks.push({ id: `b${seq}`, type: 'paragraph', text, links, translatable: true });
              }
            }
          }
          visited.add(node);
          node.querySelectorAll('*').forEach((c) => visited.add(c));
        } else if (tag === 'hr') {
          seq += 1;
          blocks.push({ id: `b${seq}`, type: 'divider', translatable: false });
          visited.add(node);
        }
      }
      node = walker.nextNode();
    }
  }

  // Fallback to plain text paragraphs if HTML had no semantic block tags
  if (!blocks.length && plainText && plainText.trim()) {
    const paras = plainText.trim().split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
    paras.forEach((p, idx) => {
      if (idx === 0 && !title && p.length < 160) {
        title = p;
      } else {
        seq += 1;
        blocks.push({ id: `b${seq}`, type: 'paragraph', text: p, links: [], translatable: true });
      }
    });
  }

  if (!blocks.length) return null;

  return {
    sourceType: 'rich-paste',
    url: '',
    title: title || (getActiveUiLang() === 'zh-CN' ? '粘贴的文章' : 'Pasted Article'),
    author: { name: getActiveUiLang() === 'zh-CN' ? '剪贴板富文本' : 'Clipboard Rich Content', handle: '', avatar: '' },
    createdAt: '',
    coverImage: null,
    blocks,
  };
}

function createArticleImageFigure(imgUrl, caption = '') {
  const figure = document.createElement('figure');
  figure.className = 'ab-figure';

  const toolbar = document.createElement('div');
  toolbar.className = 'ab-figure-toolbar';

  const statusSpan = document.createElement('span');
  statusSpan.className = 'ab-figure-status';
  statusSpan.textContent = '';

  const actions = document.createElement('div');
  actions.className = 'ab-figure-actions';

  const btnTranslate = document.createElement('button');
  btnTranslate.type = 'button';
  btnTranslate.className = 'primary-soft-btn';
  btnTranslate.textContent = t('article.imgTranslate');

  const btnToggle = document.createElement('button');
  btnToggle.type = 'button';
  btnToggle.className = 'ghost-btn hidden';
  btnToggle.textContent = t('article.imgShowOriginal');

  const btnZoom = document.createElement('button');
  btnZoom.type = 'button';
  btnZoom.className = 'ghost-btn';
  btnZoom.textContent = t('article.imgZoom');

  actions.append(btnTranslate, btnToggle, btnZoom);
  toolbar.append(statusSpan, actions);

  const stage = document.createElement('div');
  stage.className = 'ab-figure-stage';

  const imgEl = document.createElement('img');
  imgEl.className = 'ab-figure-img';
  imgEl.loading = 'lazy';
  imgEl.alt = caption || 'Article image';
  imgEl.src = toProxiedImageUrl(imgUrl);

  const canvasEl = document.createElement('canvas');
  canvasEl.className = 'ab-figure-canvas hidden';

  stage.append(imgEl, canvasEl);
  figure.append(toolbar, stage);

  if (caption) {
    const cap = document.createElement('figcaption');
    cap.className = 'ab-figure-caption';
    cap.textContent = caption;
    figure.appendChild(cap);
  }

  let showingTranslated = false;
  let translatedReady = false;

  const openThisLightbox = () => {
    if (!imgEl.complete || !imgEl.naturalWidth) return;
    openLightbox(showingTranslated && translatedReady ? 'result' : 'source', {
      sourceImg: imgEl,
      resultCanvas: translatedReady ? canvasEl : null,
    });
  };

  imgEl.addEventListener('click', openThisLightbox);
  canvasEl.addEventListener('click', openThisLightbox);
  btnZoom.addEventListener('click', openThisLightbox);

  btnToggle.addEventListener('click', () => {
    if (!translatedReady) return;
    showingTranslated = !showingTranslated;
    canvasEl.classList.toggle('hidden', !showingTranslated);
    imgEl.classList.toggle('hidden', showingTranslated);
    btnToggle.textContent = showingTranslated ? t('article.imgShowOriginal') : t('article.imgShowTranslated');
  });

  btnTranslate.addEventListener('click', async () => {
    if (!imgEl.complete || !imgEl.naturalWidth) return;
    btnTranslate.disabled = true;
    statusSpan.textContent = t('article.imgTranslating');

    try {
      // Export same-origin proxied image to dataURL for OCR
      const rawCanvas = document.createElement('canvas');
      rawCanvas.width = imgEl.naturalWidth;
      rawCanvas.height = imgEl.naturalHeight;
      rawCanvas.getContext('2d').drawImage(imgEl, 0, 0);
      const rawDataUrl = rawCanvas.toDataURL('image/png');
      const uploadDataUrl = prepareImageForOcr(imgEl, rawDataUrl);

      const ocrRes = await fetch('./api/ocr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageDataUrl: uploadDataUrl }),
      });
      const ocrJson = await ocrRes.json();
      if (!ocrRes.ok) throw new Error(ocrJson.error || `HTTP ${ocrRes.status}`);

      const boxes = ocrJson.boxes || [];
      if (!boxes.length) {
        statusSpan.textContent = t('article.imgNoText');
        btnTranslate.disabled = false;
        return;
      }

      const transJson = await translateBlocksSmart({
        blocks: boxes.map((b) => ({ text: b.text })),
        sourceLang: el.sourceLang.value,
        targetLang: el.targetLang.value,
      });

      const mergedBlocks = boxes.map((box, i) => ({
        ...box,
        original: box.text,
        translated: transJson.translations?.[i] ?? box.text,
      }));

      renderBlocksOntoCanvas(imgEl, mergedBlocks, canvasEl);
      translatedReady = true;
      showingTranslated = true;
      imgEl.classList.add('hidden');
      canvasEl.classList.remove('hidden');
      btnToggle.classList.remove('hidden');
      btnToggle.textContent = t('article.imgShowOriginal');
      statusSpan.textContent = t('article.imgDone', { count: mergedBlocks.length });
    } catch (err) {
      statusSpan.textContent = t('image.failed', { message: err.message });
    } finally {
      btnTranslate.disabled = false;
    }
  });

  return figure;
}

function renderArticleDocument(article) {
  el.articleReader.innerHTML = '';
  el.articleEmpty.classList.add('hidden');
  el.articleToolbar.classList.remove('hidden');
  el.articleReader.classList.remove('hidden');

  const header = document.createElement('header');
  header.className = 'article-header';

  const authorRow = document.createElement('div');
  authorRow.className = 'article-author-row';

  const authorInfo = document.createElement('div');
  authorInfo.className = 'article-author-info';

  if (article.author?.avatar) {
    const avatar = document.createElement('img');
    avatar.className = 'article-avatar';
    avatar.src = toProxiedImageUrl(article.author.avatar);
    avatar.alt = article.author.name || '';
    authorInfo.appendChild(avatar);
  }

  const authorMeta = document.createElement('div');
  const nameEl = document.createElement('div');
  nameEl.className = 'article-author-name';
  nameEl.textContent = article.author?.name || article.author?.handle || '';
  const subEl = document.createElement('div');
  subEl.className = 'article-author-sub';
  subEl.textContent = [article.author?.handle, article.createdAt].filter(Boolean).join(' · ');
  authorMeta.append(nameEl, subEl);
  authorInfo.appendChild(authorMeta);
  authorRow.appendChild(authorInfo);

  if (article.url && /^https?:\/\//i.test(article.url)) {
    const srcLink = document.createElement('a');
    srcLink.className = 'article-source-link';
    srcLink.href = article.url;
    srcLink.target = '_blank';
    srcLink.rel = 'noopener noreferrer';
    srcLink.textContent = t('article.sourceLink');
    authorRow.appendChild(srcLink);
  }

  header.appendChild(authorRow);

  const titleOrig = document.createElement('h1');
  titleOrig.className = 'article-title-orig';
  titleOrig.textContent = article.title || '';

  const titleTrans = document.createElement('div');
  titleTrans.className = 'article-title-trans';
  titleTrans.id = 'article-title-trans';
  titleTrans.textContent = article.translatedTitle || '';

  header.append(titleOrig, titleTrans);

  if (article.coverImage) {
    header.appendChild(createArticleImageFigure(article.coverImage));
  }

  el.articleReader.appendChild(header);

  const body = document.createElement('div');
  body.className = 'article-body';

  let orderedCounter = 0;
  article.blocks.forEach((block, index) => {
    if (block.type !== 'list-item' || !block.ordered) {
      orderedCounter = 0;
    }

    if (block.type === 'image') {
      body.appendChild(createArticleImageFigure(block.url, block.caption || ''));
      return;
    }

    if (block.type === 'divider') {
      const hr = document.createElement('hr');
      hr.className = 'ab-divider';
      body.appendChild(hr);
      return;
    }

    if (block.type === 'code') {
      const wrap = document.createElement('div');
      wrap.className = 'ab-code-wrap';
      const pre = document.createElement('pre');
      pre.className = 'ab-code-pre';
      const code = document.createElement('code');
      code.textContent = block.text || '';
      pre.appendChild(code);
      wrap.appendChild(pre);
      body.appendChild(wrap);
      return;
    }

    if (block.type === 'embed') {
      const wrap = document.createElement('div');
      wrap.className = 'ab-block ab-quote';
      const a = document.createElement('a');
      a.className = 'article-source-link';
      a.href = /^https?:\/\//i.test(block.url || '') ? block.url : '#';
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = block.text || block.url;
      wrap.appendChild(a);
      body.appendChild(wrap);
      return;
    }

    const blockWrap = document.createElement('div');
    let extraClass = '';
    if (block.type === 'heading') extraClass = ` ab-heading-${block.level || 2}`;
    else if (block.type === 'quote') extraClass = ' ab-quote';
    else if (block.type === 'list-item') extraClass = ' ab-list-item';
    blockWrap.className = `ab-block${extraClass}`;

    if (block.type === 'list-item') {
      const bullet = document.createElement('span');
      bullet.className = 'ab-list-bullet';
      if (block.ordered) {
        orderedCounter += 1;
        bullet.textContent = `${orderedCounter}.`;
      } else {
        bullet.textContent = '•';
      }
      blockWrap.appendChild(bullet);
    }

    const origEl = document.createElement('div');
    origEl.className = 'ab-orig';
    origEl.textContent = block.text || '';

    const transEl = document.createElement('div');
    transEl.className = block.translated ? 'ab-trans' : 'ab-trans pending';
    transEl.dataset.blockIndex = String(index);
    transEl.textContent = block.translated || t('article.translatingBlock');

    blockWrap.append(origEl, transEl);

    if (Array.isArray(block.links) && block.links.length > 0) {
      const linksRow = document.createElement('div');
      linksRow.className = 'ab-links-row';
      const seenHref = new Set();
      for (const lk of block.links) {
        if (!lk?.url || !/^https?:\/\//i.test(lk.url) || seenHref.has(lk.url)) continue;
        seenHref.add(lk.url);
        const a = document.createElement('a');
        a.className = 'ab-link-pill';
        a.href = lk.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = `↗ ${lk.text || lk.url}`;
        linksRow.appendChild(a);
      }
      if (linksRow.childNodes.length) blockWrap.appendChild(linksRow);
    }

    body.appendChild(blockWrap);
  });

  el.articleReader.appendChild(body);
}

async function translateLoadedArticle() {
  const article = state.article;
  if (!article) return;

  if (state.articleAbortController) {
    state.articleAbortController.abort();
  }
  const controller = new AbortController();
  state.articleAbortController = controller;
  const runSeq = ++state.articleSeq;

  const llmConfig = getActiveLlmConfig();
  const sourceLang = el.sourceLang.value;
  const targetLang = el.targetLang.value;

  // Build translation queue: index -1 represents article.title, >= 0 represents article.blocks[idx]
  const queue = [];
  if (article.title && article.title.trim()) {
    queue.push({ kind: 'title', text: article.title });
  }
  article.blocks.forEach((b, idx) => {
    if (b.translatable && b.text && b.text.trim()) {
      queue.push({ kind: 'block', index: idx, text: b.text });
    }
  });

  const total = queue.length;
  if (!total) {
    setStatus('status.articleDone', 'success');
    return;
  }

  el.articleProgressTrack.classList.remove('hidden');
  el.articleProgressFill.style.width = '4%';
  setStatus('status.articleTranslating', 'loading');

  const batchSize = llmConfig ? 8 : 20;
  let done = 0;
  let lastProvider = llmConfig ? `${llmConfig.type}:${llmConfig.model}` : 'google-fast';
  let hadFallback = false;
  let prevContext = '';

  try {
    for (let offset = 0; offset < queue.length; offset += batchSize) {
      if (controller.signal.aborted || state.articleSeq !== runSeq) return;
      const slice = queue.slice(offset, offset + batchSize);

      const data = await translateBlocksSmart({
        blocks: slice.map((item) => ({ text: item.text })),
        sourceLang,
        targetLang,
        context: { title: article.title || '', prevContext },
        signal: controller.signal,
      });

      if (controller.signal.aborted || state.articleSeq !== runSeq) return;

      lastProvider = data.translationProvider || lastProvider;
      if (data.fallbackFrom) hadFallback = true;

      const translations = data.translations || [];
      slice.forEach((item, j) => {
        const translatedText = translations[j] ?? item.text;
        if (item.kind === 'title') {
          article.translatedTitle = translatedText;
          const titleNode = document.getElementById('article-title-trans');
          if (titleNode) titleNode.textContent = translatedText;
        } else {
          article.blocks[item.index].translated = translatedText;
          const node = el.articleReader.querySelector(`.ab-trans[data-block-index="${item.index}"]`);
          if (node) {
            node.textContent = translatedText;
            node.classList.remove('pending');
          }
        }
      });

      prevContext = slice.slice(-2).map((s) => s.text).join(' ').slice(0, 260);
      done += slice.length;
      const pct = Math.min(100, Math.round((done / total) * 100));
      el.articleProgressFill.style.width = `${pct}%`;
      el.articleProgressMeta.textContent =
        t('article.progress', { done, total, provider: lastProvider }) +
        (hadFallback ? t('article.fallbackNotice') : '');
    }

    el.articleProgressMeta.textContent =
      t('article.progressDone', { total, provider: lastProvider }) +
      (hadFallback ? t('article.fallbackNotice') : '');
    setTimeout(() => {
      if (state.articleSeq === runSeq) el.articleProgressTrack.classList.add('hidden');
    }, 600);
    setStatus('status.articleDone', 'success');
  } catch (err) {
    if (err.name === 'AbortError') return;
    el.articleProgressMeta.textContent = t('image.failed', { message: err.message });
    setStatus('status.articleFailed', 'error');
  }
}

async function fetchAndLoadArticle(rawUrl) {
  const url = String(rawUrl || el.articleUrlInput.value || '').trim();
  if (!url) {
    el.articleUrlInput.focus();
    return;
  }
  el.articleUrlInput.value = url;

  if (state.articleAbortController) {
    state.articleAbortController.abort();
  }
  const controller = new AbortController();
  state.articleAbortController = controller;

  el.btnFetchArticle.disabled = true;
  setStatus('status.articleFetching', 'loading');
  el.articleToolbar.classList.remove('hidden');
  el.articleProgressMeta.textContent = t('article.fetching');

  try {
    const res = await fetch('./api/fetch-article', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ url }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

    state.article = {
      ...data,
      translatedTitle: '',
      blocks: (data.blocks || []).map((b) => ({ ...b, translated: '' })),
    };
    renderArticleDocument(state.article);
    await translateLoadedArticle();
  } catch (err) {
    if (err.name === 'AbortError') return;
    el.articleProgressMeta.textContent = t('image.failed', { message: err.message });
    setStatus('status.articleFailed', 'error');
  } finally {
    el.btnFetchArticle.disabled = false;
  }
}

function buildArticleMarkdown() {
  const a = state.article;
  if (!a) return '';
  const mode = state.articleViewMode;
  const lines = [];

  if (a.title) {
    if (mode === 'original') lines.push(`# ${a.title}`);
    else if (mode === 'translated') lines.push(`# ${a.translatedTitle || a.title}`);
    else lines.push(`# ${a.translatedTitle || a.title}\n\n> ${a.title}`);
  }
  if (a.author?.name || a.url) {
    lines.push([a.author?.name, a.author?.handle, a.url].filter(Boolean).join(' · '));
  }
  if (a.coverImage) lines.push(`![](${a.coverImage})`);

  let ord = 0;
  for (const b of a.blocks) {
    if (b.type !== 'list-item' || !b.ordered) ord = 0;
    if (b.type === 'image') {
      lines.push(`![${b.caption || ''}](${b.url})`);
      continue;
    }
    if (b.type === 'divider') {
      lines.push('---');
      continue;
    }
    if (b.type === 'code') {
      lines.push(`\`\`\`${b.lang || ''}\n${b.text || ''}\n\`\`\``);
      continue;
    }
    if (b.type === 'embed') {
      lines.push(`[${b.text || b.url}](${b.url})`);
      continue;
    }
    const orig = b.text || '';
    const trans = b.translated || orig;
    const prefix =
      b.type === 'heading'
        ? `${'#'.repeat(Math.min(6, (b.level || 2) + 1))} `
        : b.type === 'quote'
          ? '> '
          : b.type === 'list-item'
            ? b.ordered
              ? `${++ord}. `
              : '- '
            : '';

    if (mode === 'original') {
      lines.push(`${prefix}${orig}`);
    } else if (mode === 'translated') {
      lines.push(`${prefix}${trans}`);
    } else {
      lines.push(`${prefix}${orig}\n\n${prefix}${trans}`);
    }
  }
  return lines.join('\n\n');
}

function clearArticleWorkspace() {
  if (state.articleAbortController) {
    state.articleAbortController.abort();
    state.articleAbortController = null;
  }
  state.articleSeq += 1;
  state.article = null;
  el.articleUrlInput.value = '';
  el.articleReader.innerHTML = '';
  el.articleReader.classList.add('hidden');
  el.articleToolbar.classList.add('hidden');
  el.articleProgressTrack.classList.add('hidden');
  el.articleProgressMeta.textContent = '';
  el.articleEmpty.classList.remove('hidden');
  setStatus('status.ready');
}

// ---------- Settings & Channel Preferences Modal ----------
function updateLlmModalVisibility() {
  const mode = el.selectLlmType.value;
  el.llmOllamaFields.classList.toggle('hidden', mode !== 'ollama');
  el.llmOpenaiFields.classList.toggle('hidden', mode !== 'openai');
  el.llmTestRow.classList.toggle('hidden', mode === 'none');
  el.btnConfirmLlm.classList.add('hidden');
  if (mode === 'none') {
    el.llmStatusBox.classList.add('hidden');
  }
}

function renderDetectedOllamaModels(models) {
  el.ollamaModelsDatalist.innerHTML = '';
  el.ollamaDetectedModels.innerHTML = '';
  if (!Array.isArray(models) || !models.length) {
    el.ollamaDetectedModels.classList.add('hidden');
    return;
  }
  const current = el.inputOllamaModel.value.trim();
  for (const name of models) {
    const opt = document.createElement('option');
    opt.value = name;
    el.ollamaModelsDatalist.appendChild(opt);

    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `model-chip${name === current ? ' active' : ''}`;
    chip.textContent = name;
    chip.addEventListener('click', () => {
      el.inputOllamaModel.value = name;
      el.ollamaDetectedModels.querySelectorAll('.model-chip').forEach((c) => {
        c.classList.toggle('active', c.textContent === name);
      });
    });
    el.ollamaDetectedModels.appendChild(chip);
  }
  el.ollamaDetectedModels.classList.remove('hidden');
}

async function probeOllamaModelsQuietly() {
  try {
    const rawUrl = el.inputOllamaUrl.value.trim() || 'http://localhost:11434';
    let models = [];
    if (shouldUseDirectBrowserOllama(rawUrl)) {
      models = await ollamaDirectGetModels(rawUrl);
    } else {
      const res = await fetch(`./api/ollama-status?url=${encodeURIComponent(rawUrl)}`);
      const data = await res.json();
      if (data.available && Array.isArray(data.models)) {
        models = data.models;
      }
    }
    if (models.length) {
      const cur = el.inputOllamaModel.value.trim();
      const curExists = cur && models.some((m) => m === cur || m === `${cur}:latest`);
      if (!cur || !curExists) {
        el.inputOllamaModel.value = models[0];
      }
      renderDetectedOllamaModels(models);
    }
  } catch {
    // Silent probe
  }
}

function openSettings() {
  updateSystemLangOptionLabel();
  state.llmTestVerified = null;
  el.selectUiLang.value = state.prefs.uiLang || 'system';
  el.selectFreeProvider.value = state.prefs.freeProvider === 'browser' ? 'browser' : 'auto';

  let initialLlmType = state.prefs.llmType || 'none';
  if (initialLlmType === 'none' && state.prefs.freeProvider === 'ollama') {
    initialLlmType = 'ollama';
  }
  if (!state.prefs.llmEnabled && state.prefs.freeProvider !== 'ollama') {
    initialLlmType = 'none';
  }
  el.selectLlmType.value = initialLlmType;
  el.inputOllamaUrl.value = state.prefs.ollamaUrl || 'http://localhost:11434';
  el.inputOllamaModel.value = state.prefs.ollamaModel || 'qwen2.5:14b';
  el.inputLlmBaseUrl.value = state.prefs.llmBaseUrl || '';
  el.inputLlmModel.value = state.prefs.llmModel || '';
  el.inputLlmApiKey.value = state.prefs.llmApiKey || '';

  el.llmStatusBox.classList.add('hidden');
  el.llmStatusBox.className = 'llm-status-box hidden';
  el.llmStatusBox.textContent = '';
  updateLlmModalVisibility();
  updateLlmActiveIndicator();
  el.settingsModal.classList.remove('hidden');

  if (el.selectLlmType.value === 'ollama') {
    probeOllamaModelsQuietly();
  }
}

function saveSettingsFromModal({ forceEnableLlm = false } = {}) {
  const llmType = el.selectLlmType.value;
  state.prefs.uiLang = el.selectUiLang.value || 'system';
  state.prefs.freeProvider = el.selectFreeProvider.value === 'browser' ? 'browser' : 'auto';
  state.prefs.ollamaUrl = el.inputOllamaUrl.value.trim() || 'http://localhost:11434';
  state.prefs.ollamaModel = el.inputOllamaModel.value.trim() || 'qwen2.5:14b';
  state.prefs.llmBaseUrl = el.inputLlmBaseUrl.value.trim();
  state.prefs.llmModel = el.inputLlmModel.value.trim();
  state.prefs.llmApiKey = el.inputLlmApiKey.value.trim();
  state.prefs.llmType = llmType;

  if (llmType === 'none') {
    state.prefs.llmEnabled = false;
  } else if (forceEnableLlm) {
    state.prefs.llmEnabled = true;
  } else if (llmType === 'ollama') {
    state.prefs.llmEnabled = Boolean(state.prefs.ollamaUrl && state.prefs.ollamaModel);
  } else {
    state.prefs.llmEnabled = Boolean(state.prefs.llmBaseUrl && state.prefs.llmModel);
  }

  localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.prefs));
  updateLlmActiveIndicator();
  applyUiLanguage();
  closeSettings();
}

function closeSettings() {
  el.settingsModal.classList.add('hidden');
}

// ---------- Event Listeners ----------
el.tabText.addEventListener('click', () => switchTab('text'));
el.tabImage.addEventListener('click', () => switchTab('image'));
el.tabArticle.addEventListener('click', () => switchTab('article'));

el.btnOpenDetectedUrl.addEventListener('click', () => {
  const url = detectSingleArticleUrl(el.sourceText.value);
  if (!url) return;
  switchTab('article');
  fetchAndLoadArticle(url);
});

document.querySelectorAll('.article-mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => setArticleViewMode(btn.dataset.mode));
});

el.btnFetchArticle.addEventListener('click', () => fetchAndLoadArticle());
el.articleUrlInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    fetchAndLoadArticle();
  }
});

el.btnArticleRetranslate.addEventListener('click', () => translateLoadedArticle());
el.btnArticleClear.addEventListener('click', clearArticleWorkspace);
el.btnArticlePrint.addEventListener('click', () => window.print());
el.btnArticleCopyMd.addEventListener('click', async () => {
  const md = buildArticleMarkdown();
  if (!md) return;
  await navigator.clipboard.writeText(md);
  el.btnArticleCopyMd.textContent = t('article.copiedMd');
  setTimeout(() => {
    el.btnArticleCopyMd.textContent = t('article.copyMd');
  }, 1400);
});

el.btnArticleRichPaste.addEventListener('click', async () => {
  try {
    if (navigator.clipboard?.read) {
      const items = await navigator.clipboard.read();
      let html = '';
      let plain = '';
      for (const item of items) {
        if (!html && item.types.includes('text/html')) {
          html = await (await item.getType('text/html')).text();
        }
        if (!plain && item.types.includes('text/plain')) {
          plain = await (await item.getType('text/plain')).text();
        }
      }
      const parsed = parseRichHtmlToArticle(html, plain);
      if (parsed) {
        state.article = {
          ...parsed,
          translatedTitle: '',
          blocks: parsed.blocks.map((b) => ({ ...b, translated: '' })),
        };
        renderArticleDocument(state.article);
        await translateLoadedArticle();
        return;
      }
    } else if (navigator.clipboard?.readText) {
      const plain = await navigator.clipboard.readText();
      const maybeUrl = detectSingleArticleUrl(plain);
      if (maybeUrl) {
        await fetchAndLoadArticle(maybeUrl);
        return;
      }
      const parsed = parseRichHtmlToArticle('', plain);
      if (parsed) {
        state.article = {
          ...parsed,
          translatedTitle: '',
          blocks: parsed.blocks.map((b) => ({ ...b, translated: '' })),
        };
        renderArticleDocument(state.article);
        await translateLoadedArticle();
        return;
      }
    }
    el.articleToolbar.classList.remove('hidden');
    el.articleProgressMeta.textContent = t('article.pasteEmpty');
  } catch {
    el.articleToolbar.classList.remove('hidden');
    el.articleProgressMeta.textContent = t('article.pasteEmpty');
  }
});

el.btnTheme.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

el.btnHistory.addEventListener('click', () => {
  renderHistory();
  el.historyDrawer.classList.toggle('hidden');
});
el.btnCloseHistory.addEventListener('click', () => el.historyDrawer.classList.add('hidden'));
el.btnClearHistory.addEventListener('click', () => {
  state.history = [];
  localStorage.removeItem(HISTORY_KEY);
  renderHistory();
});

document.querySelectorAll('.chip-btn:not(.llm-preset-btn)').forEach((btn) => {
  btn.addEventListener('click', () => {
    el.sourceLang.value = btn.dataset.src;
    el.targetLang.value = btn.dataset.tgt;
    if (state.activeTab === 'text' && el.sourceText.value.trim()) runTextTranslation();
    if (state.activeTab === 'image' && state.imageDataUrl) translateCurrentImage();
    if (state.activeTab === 'article' && state.article) translateLoadedArticle();
  });
});

el.btnSwapLang.addEventListener('click', () => {
  const src = el.sourceLang.value;
  const tgt = el.targetLang.value;
  if (src === 'auto') return;
  el.sourceLang.value = tgt;
  el.targetLang.value = src;
  if (state.activeTab === 'text' && el.sourceText.value.trim()) runTextTranslation();
  if (state.activeTab === 'article' && state.article) translateLoadedArticle();
});

el.sourceLang.addEventListener('change', () => {
  if (state.activeTab === 'text' && el.sourceText.value.trim()) runTextTranslation();
  if (state.activeTab === 'article' && state.article) translateLoadedArticle();
});
el.targetLang.addEventListener('change', () => {
  if (state.activeTab === 'text' && el.sourceText.value.trim()) runTextTranslation();
  if (state.activeTab === 'image' && state.imageDataUrl) translateCurrentImage();
  if (state.activeTab === 'article' && state.article) translateLoadedArticle();
});

el.sourceText.addEventListener('input', scheduleTextTranslation);
el.sourceText.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
    e.preventDefault();
    runTextTranslation(true);
  }
});

el.btnTranslateText.addEventListener('click', () => runTextTranslation(true));
el.btnClearText.addEventListener('click', () => {
  el.sourceText.value = '';
  updateCharCount();
  runTextTranslation(false);
});

el.btnPasteText.addEventListener('click', async () => {
  try {
    const clip = await navigator.clipboard.readText();
    if (clip) {
      el.sourceText.value = clip;
      updateCharCount();
      runTextTranslation(true);
    }
  } catch {
    el.sourceText.focus();
  }
});

el.btnSpeakSource.addEventListener('click', () => {
  speakText(el.sourceText.value, el.sourceLang.value);
});
el.btnSpeakTarget.addEventListener('click', () => {
  const txt = el.targetText.textContent;
  if (txt && !el.targetText.querySelector('.placeholder-text')) {
    speakText(txt, el.targetLang.value);
  }
});

el.btnCopyText.addEventListener('click', async () => {
  const txt = el.targetText.textContent;
  if (!txt || el.targetText.querySelector('.placeholder-text')) return;
  await navigator.clipboard.writeText(txt);
  el.btnCopyText.textContent = t('text.copied');
  setTimeout(() => { el.btnCopyText.textContent = t('text.copy'); }, 1200);
});

// Image view modes
document.querySelectorAll('.view-mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => setImageViewMode(btn.dataset.mode));
});

// Image upload / drop / paste
el.emptyImageHint.addEventListener('click', () => el.imageFileInput.click());
el.imageFileInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (file) processImageFile(file);
});

el.dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  el.dropZone.classList.add('drag-over');
});
el.dropZone.addEventListener('dragleave', () => {
  el.dropZone.classList.remove('drag-over');
});
el.dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  el.dropZone.classList.remove('drag-over');
  const file = e.dataTransfer?.files?.[0];
  if (file && file.type.startsWith('image/')) {
    processImageFile(file);
  }
});

window.addEventListener('paste', (e) => {
  const activeTag = document.activeElement?.tagName?.toLowerCase();
  const isTypingInInput = activeTag === 'input' || activeTag === 'textarea';

  // In Article tab (when not typing inside the URL box), support rich HTML paste directly
  if (state.activeTab === 'article' && !isTypingInInput) {
    const html = e.clipboardData?.getData('text/html') || '';
    const plain = e.clipboardData?.getData('text/plain') || '';
    const singleUrl = detectSingleArticleUrl(plain);
    if (singleUrl && !html.includes('<p') && !html.includes('<article')) {
      e.preventDefault();
      fetchAndLoadArticle(singleUrl);
      return;
    }
    if (html || (plain && plain.length > 60)) {
      const parsed = parseRichHtmlToArticle(html, plain);
      if (parsed) {
        e.preventDefault();
        state.article = {
          ...parsed,
          translatedTitle: '',
          blocks: parsed.blocks.map((b) => ({ ...b, translated: '' })),
        };
        renderArticleDocument(state.article);
        translateLoadedArticle();
        return;
      }
    }
  }

  const items = e.clipboardData?.items;
  if (!items) return;
  for (const item of items) {
    if (item.type.startsWith('image/')) {
      const file = item.getAsFile();
      if (file) {
        e.preventDefault();
        switchTab('image');
        processImageFile(file);
        break;
      }
    }
  }
});

el.chkShowBoxes.addEventListener('change', drawOverlayBoxes);
el.btnRetranslateImage.addEventListener('click', (e) => {
  translateCurrentImage({ forceOcr: Boolean(e.shiftKey) });
});
el.btnClearImage.addEventListener('click', clearImageWorkspace);
el.btnDownloadImage.addEventListener('click', () => {
  if (!state.imageElement) return;
  const link = document.createElement('a');
  link.download = `quicktrans-${Date.now()}.png`;
  link.href = el.resultCanvas.toDataURL('image/png');
  link.click();
});
el.btnCopyAllBlocks.addEventListener('click', async () => {
  if (!state.blocks.length) return;
  const text = state.blocks.map((b) => `${b.original}\n→ ${b.translated}`).join('\n\n');
  await navigator.clipboard.writeText(text);
  el.btnCopyAllBlocks.textContent = t('blocks.copied');
  setTimeout(() => { el.btnCopyAllBlocks.textContent = t('blocks.copyAll'); }, 1200);
});

// Settings modal
el.btnSettings.addEventListener('click', openSettings);
el.btnCloseSettings.addEventListener('click', closeSettings);
el.settingsModal.addEventListener('click', (e) => {
  if (e.target === el.settingsModal) closeSettings();
});

el.selectLlmType.addEventListener('change', () => {
  updateLlmModalVisibility();
  if (el.selectLlmType.value === 'ollama') {
    probeOllamaModelsQuietly();
  }
});

document.querySelectorAll('.llm-preset-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    el.inputLlmBaseUrl.value = btn.dataset.url || '';
    el.inputLlmModel.value = btn.dataset.model || '';
    el.btnConfirmLlm.classList.add('hidden');
  });
});

el.btnTestLlm.addEventListener('click', async () => {
  const type = el.selectLlmType.value;
  if (type === 'none') return;

  const baseUrl = type === 'ollama'
    ? (el.inputOllamaUrl.value.trim() || 'http://localhost:11434')
    : el.inputLlmBaseUrl.value.trim();
  const model = type === 'ollama'
    ? el.inputOllamaModel.value.trim()
    : el.inputLlmModel.value.trim();
  const apiKey = type === 'openai' ? el.inputLlmApiKey.value.trim() : '';

  el.btnTestLlm.disabled = true;
  el.btnConfirmLlm.classList.add('hidden');
  el.llmStatusBox.className = 'llm-status-box';
  el.llmStatusBox.textContent = t('settings.llmTesting');

  try {
    let data;
    if (type === 'ollama' && shouldUseDirectBrowserOllama(baseUrl)) {
      data = await ollamaDirectTest({
        baseUrl,
        model,
        targetLang: el.targetLang.value || 'zh-CN',
      });
    } else {
      const res = await fetch('./api/llm-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          baseUrl,
          apiKey,
          model,
          targetLang: el.targetLang.value || 'zh-CN',
        }),
      });
      data = await res.json();
    }

    if (type === 'ollama' && Array.isArray(data.models) && data.models.length) {
      if (data.model) {
        el.inputOllamaModel.value = data.model;
      } else if (!el.inputOllamaModel.value.trim()) {
        el.inputOllamaModel.value = data.models[0];
      }
      renderDetectedOllamaModels(data.models);
    }

    if (data.ok) {
      if (type === 'ollama' && data.model) {
        el.inputOllamaModel.value = data.model;
      }
      state.llmTestVerified = { type, model: data.model, provider: data.provider };
      el.llmStatusBox.className = 'llm-status-box ok';
      el.llmStatusBox.textContent = t('settings.llmTestOk', {
        ms: data.latencyMs ?? 0,
        provider: data.provider || data.model,
        orig: data.sampleOriginal || 'Hello, world!',
        trans: data.sampleTranslated || '',
      });
      el.btnConfirmLlm.classList.remove('hidden');
    } else {
      state.llmTestVerified = null;
      el.llmStatusBox.className = 'llm-status-box error';
      el.llmStatusBox.textContent = t('settings.llmTestFail', {
        error: data.error || 'Unknown error',
      });
    }
  } catch (err) {
    state.llmTestVerified = null;
    el.llmStatusBox.className = 'llm-status-box error';
    el.llmStatusBox.textContent = t('settings.llmTestFail', { error: err.message });
  } finally {
    el.btnTestLlm.disabled = false;
  }
});

el.btnConfirmLlm.addEventListener('click', () => saveSettingsFromModal({ forceEnableLlm: true }));
el.btnSaveSettings.addEventListener('click', () => saveSettingsFromModal());

// ---------- Lightbox (Click-to-Zoom, Wheel Zoom, Drag Pan, Pinch Zoom) ----------
function getLightboxImages() {
  return {
    sourceImg: state.lightbox.customSourceImg || state.imageElement,
    resultCanvas: state.lightbox.customSourceImg ? state.lightbox.customResultCanvas : el.resultCanvas,
  };
}

function applyLightboxTransform() {
  const { tx, ty, scale } = state.lightbox;
  el.lightboxCanvas.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
  el.lbZoomLabel.textContent = `${Math.round(scale * 100)}%`;
}

function renderLightboxCanvas() {
  const { sourceImg: img, resultCanvas } = getLightboxImages();
  if (!img) return;
  const canvas = el.lightboxCanvas;
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (state.lightbox.mode === 'result' && resultCanvas && resultCanvas.width > 0) {
    ctx.drawImage(resultCanvas, 0, 0, w, h);
  } else {
    ctx.drawImage(img, 0, 0, w, h);
  }
}

function getFitScale() {
  const { sourceImg: img } = getLightboxImages();
  if (!img) return 1;
  const rect = el.lightboxStage.getBoundingClientRect();
  const availW = Math.max(200, rect.width - 48);
  const availH = Math.max(200, rect.height - 96);
  return Math.min(2.0, availW / img.naturalWidth, availH / img.naturalHeight);
}

function setLightboxZoomAt(newScale, clientX, clientY) {
  const clamped = Math.max(0.25, Math.min(8, newScale));
  const rect = el.lightboxStage.getBoundingClientRect();
  const mx = clientX !== undefined ? clientX - rect.left : rect.width / 2;
  const my = clientY !== undefined ? clientY - rect.top : rect.height / 2;
  const oldScale = state.lightbox.scale;

  state.lightbox.tx = mx - ((mx - state.lightbox.tx) / oldScale) * clamped;
  state.lightbox.ty = my - ((my - state.lightbox.ty) / oldScale) * clamped;
  state.lightbox.scale = clamped;
  applyLightboxTransform();
}

function resetLightboxToScale(targetScale) {
  const { sourceImg: img } = getLightboxImages();
  if (!img) return;
  const rect = el.lightboxStage.getBoundingClientRect();
  state.lightbox.scale = targetScale;
  state.lightbox.tx = (rect.width - img.naturalWidth * targetScale) / 2;
  state.lightbox.ty = (rect.height - img.naturalHeight * targetScale) / 2;
  applyLightboxTransform();
}

function setLightboxMode(mode) {
  const { resultCanvas } = getLightboxImages();
  const hasResult = Boolean(resultCanvas && resultCanvas.width > 0);
  if (mode === 'result' && !hasResult) {
    mode = 'source';
  }
  state.lightbox.mode = mode;
  el.lbModeSource.classList.toggle('active', mode === 'source');
  el.lbModeResult.classList.toggle('active', mode === 'result');
  el.lbModeResult.disabled = !hasResult;
  renderLightboxCanvas();
}

function openLightbox(mode, custom = null) {
  state.lightbox.customSourceImg = custom?.sourceImg || null;
  state.lightbox.customResultCanvas = custom?.resultCanvas || null;
  const { sourceImg } = getLightboxImages();
  if (!sourceImg) return;
  state.lightbox.open = true;
  el.imageLightbox.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  setLightboxMode(mode);
  requestAnimationFrame(() => {
    resetLightboxToScale(getFitScale());
  });
}

function closeLightbox() {
  state.lightbox.open = false;
  state.lightbox.customSourceImg = null;
  state.lightbox.customResultCanvas = null;
  state.lightbox.pointers.clear();
  state.lightbox.dragging = false;
  el.imageLightbox.classList.add('hidden');
  document.body.style.overflow = '';
}

el.sourceCanvasWrap.addEventListener('click', () => openLightbox('source'));
el.resultCanvasWrap.addEventListener('click', () => openLightbox('result'));
el.lbModeSource.addEventListener('click', () => setLightboxMode('source'));
el.lbModeResult.addEventListener('click', () => setLightboxMode('result'));
el.btnCloseLightbox.addEventListener('click', closeLightbox);

el.lbZoomIn.addEventListener('click', () => setLightboxZoomAt(state.lightbox.scale * 1.25));
el.lbZoomOut.addEventListener('click', () => setLightboxZoomAt(state.lightbox.scale / 1.25));
el.lbZoomFit.addEventListener('click', () => resetLightboxToScale(getFitScale()));
el.lbZoomActual.addEventListener('click', () => resetLightboxToScale(1));

el.lightboxStage.addEventListener('wheel', (e) => {
  e.preventDefault();
  const factor = Math.exp(-e.deltaY * 0.0022);
  setLightboxZoomAt(state.lightbox.scale * factor, e.clientX, e.clientY);
}, { passive: false });

el.lightboxStage.addEventListener('dblclick', (e) => {
  const fit = getFitScale();
  const target = Math.abs(state.lightbox.scale - fit) < 0.15 ? Math.max(fit * 2, 1.8) : fit;
  if (Math.abs(target - fit) < 0.01) {
    resetLightboxToScale(fit);
  } else {
    setLightboxZoomAt(target, e.clientX, e.clientY);
  }
});

el.lightboxStage.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  el.lightboxStage.setPointerCapture(e.pointerId);
  state.lightbox.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

  if (state.lightbox.pointers.size === 1) {
    state.lightbox.dragging = true;
    state.lightbox.dragStartX = e.clientX;
    state.lightbox.dragStartY = e.clientY;
    state.lightbox.startTx = state.lightbox.tx;
    state.lightbox.startTy = state.lightbox.ty;
    state.lightbox.lastPinchDist = null;
    el.lightboxStage.classList.add('dragging');
  } else if (state.lightbox.pointers.size === 2) {
    state.lightbox.dragging = false;
    const pts = [...state.lightbox.pointers.values()];
    state.lightbox.lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  }
});

el.lightboxStage.addEventListener('pointermove', (e) => {
  if (!state.lightbox.pointers.has(e.pointerId)) return;
  state.lightbox.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

  if (state.lightbox.pointers.size === 2) {
    const pts = [...state.lightbox.pointers.values()];
    const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    const midX = (pts[0].x + pts[1].x) / 2;
    const midY = (pts[0].y + pts[1].y) / 2;
    if (state.lightbox.lastPinchDist && state.lightbox.lastPinchDist > 0) {
      const ratio = dist / state.lightbox.lastPinchDist;
      setLightboxZoomAt(state.lightbox.scale * ratio, midX, midY);
    }
    state.lightbox.lastPinchDist = dist;
  } else if (state.lightbox.dragging) {
    state.lightbox.tx = state.lightbox.startTx + (e.clientX - state.lightbox.dragStartX);
    state.lightbox.ty = state.lightbox.startTy + (e.clientY - state.lightbox.dragStartY);
    applyLightboxTransform();
  }
});

function handlePointerEnd(e) {
  state.lightbox.pointers.delete(e.pointerId);
  if (state.lightbox.pointers.size < 2) {
    state.lightbox.lastPinchDist = null;
  }
  if (state.lightbox.pointers.size === 0) {
    state.lightbox.dragging = false;
    el.lightboxStage.classList.remove('dragging');
  }
}

el.lightboxStage.addEventListener('pointerup', handlePointerEnd);
el.lightboxStage.addEventListener('pointercancel', handlePointerEnd);

window.addEventListener('keydown', (e) => {
  if (!state.lightbox.open) return;
  if (e.key === 'Escape') {
    closeLightbox();
  } else if (e.key === ' ') {
    e.preventDefault();
    setLightboxMode(state.lightbox.mode === 'result' ? 'source' : 'result');
  } else if (e.key === '+' || e.key === '=') {
    setLightboxZoomAt(state.lightbox.scale * 1.2);
  } else if (e.key === '-') {
    setLightboxZoomAt(state.lightbox.scale / 1.2);
  } else if (e.key === '0') {
    resetLightboxToScale(getFitScale());
  }
});

window.addEventListener('languagechange', () => {
  if (state.prefs.uiLang === 'system') {
    applyUiLanguage();
  }
});

// Init
initTheme();
updateLlmActiveIndicator();
applyUiLanguage();

// Support deep link / PWA share_target (?url=https://x.com/... or ?text=...)
(function handleStartupArticleQuery() {
  const params = new URLSearchParams(window.location.search);
  const directUrl = params.get('url');
  const sharedText = params.get('text') || '';
  const urlInText = sharedText.match(/https?:\/\/\S+/i)?.[0] || '';
  const candidate = detectSingleArticleUrl(directUrl || urlInText);
  if (candidate) {
    switchTab('article');
    fetchAndLoadArticle(candidate);
  }
})();

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
