const SETTINGS_KEY = 'quicktrans_prefs_v2';
const HISTORY_KEY = 'quicktrans_history_v1';
const THEME_KEY = 'quicktrans_theme_v1';

const DEFAULT_PREFS = {
  uiLang: 'system', // 'system' | 'en' | 'zh-CN'
  freeProvider: 'auto', // 'auto' | 'browser' | 'ollama'
  ollamaUrl: 'http://localhost:11434',
  ollamaModel: 'qwen2.5:7b',
};

const I18N = {
  en: {
    'app.title': 'QuickTrans · Free Instant Text & Image Translator',
    'brand.badge': 'Free & Fast',
    'brand.sub': 'Zero-config · Instant text · In-place image translation',
    'nav.ariaLabel': 'Mode switcher',
    'nav.textTab': 'Text',
    'nav.imageTab': 'Image',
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
    'settings.providerLabel': 'Default Translation Provider',
    'settings.providerAuto': 'Smart Free (Chrome On-Device AI → Free Online → Local Ollama)',
    'settings.providerBrowser': 'Browser Translator API Only (Chrome offline)',
    'settings.providerOllama': 'Local Ollama Only (100% private & offline)',
    'settings.ollamaUrl': 'Ollama URL (Optional)',
    'settings.ollamaModel': 'Ollama Model (Optional)',
    'settings.checkOllama': 'Check Local Ollama',
    'settings.ollamaChecking': 'Checking…',
    'settings.ollamaOnlineModels': 'Online · Models: {models}',
    'settings.ollamaOnlineNoModels': 'Online · No models found',
    'settings.ollamaNotDetected': 'Local Ollama not detected (11434)',
    'settings.ollamaCheckFailed': 'Check failed',
    'settings.save': 'Save',
    'lightbox.ariaLabel': 'Image zoom viewer',
    'lightbox.switchAria': 'Toggle original and translated',
    'lightbox.hint': 'Scroll to zoom · Drag to pan · Space to toggle · Esc to close',
    'lightbox.closeAria': 'Close viewer',
    'lightbox.zoomOut': 'Zoom out',
    'lightbox.zoomIn': 'Zoom in',
    'lightbox.fit': 'Fit',
  },
  'zh-CN': {
    'app.title': 'QuickTrans · 免费极速文本 & 图片翻译',
    'brand.badge': '免费极速',
    'brand.sub': '免配置 · 文本秒译 · 图片原位翻译',
    'nav.ariaLabel': '功能切换',
    'nav.textTab': '文本翻译',
    'nav.imageTab': '图片翻译',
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
    'settings.providerLabel': '默认翻译通道',
    'settings.providerAuto': '智能免费（Chrome 端侧 AI → 免费极速在线 → 本地 Ollama）',
    'settings.providerBrowser': '仅浏览器端侧 Translator API（Chrome 离线零流量）',
    'settings.providerOllama': '仅本地 Ollama（完全离线私有）',
    'settings.ollamaUrl': 'Ollama 地址（可选）',
    'settings.ollamaModel': 'Ollama 模型（可选）',
    'settings.checkOllama': '检测本地 Ollama',
    'settings.ollamaChecking': '检测中…',
    'settings.ollamaOnlineModels': '在线 · 模型: {models}',
    'settings.ollamaOnlineNoModels': '在线 · 暂未发现模型',
    'settings.ollamaNotDetected': '未检测到本地 Ollama (11434)',
    'settings.ollamaCheckFailed': '检测失败',
    'settings.save': '保存',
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
  browserDetector: null,
  browserTranslators: new Map(),
  textCache: new Map(),
  lightbox: {
    open: false,
    mode: 'result', // 'source' | 'result'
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
  viewText: document.getElementById('view-text'),
  viewImage: document.getElementById('view-image'),
  btnHistory: document.getElementById('btn-history'),
  historyDrawer: document.getElementById('history-drawer'),
  historyList: document.getElementById('history-list'),
  btnClearHistory: document.getElementById('btn-clear-history'),
  btnCloseHistory: document.getElementById('btn-close-history'),
  btnTheme: document.getElementById('btn-theme'),
  iconSun: document.getElementById('icon-sun'),
  iconMoon: document.getElementById('icon-moon'),
  btnSettings: document.getElementById('btn-settings'),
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

  // Settings modal
  settingsModal: document.getElementById('settings-modal'),
  btnCloseSettings: document.getElementById('btn-close-settings'),
  selectUiLang: document.getElementById('select-ui-lang'),
  selectFreeProvider: document.getElementById('select-free-provider'),
  inputOllamaUrl: document.getElementById('input-ollama-url'),
  inputOllamaModel: document.getElementById('input-ollama-model'),
  btnCheckOllama: document.getElementById('btn-check-ollama'),
  ollamaStatusText: document.getElementById('ollama-status-text'),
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

function switchTab(tab) {
  state.activeTab = tab;
  const isText = tab === 'text';
  el.tabText.classList.toggle('active', isText);
  el.tabImage.classList.toggle('active', !isText);
  el.tabText.setAttribute('aria-selected', String(isText));
  el.tabImage.setAttribute('aria-selected', String(!isText));
  el.viewText.classList.toggle('hidden', !isText);
  el.viewImage.classList.toggle('hidden', isText);
  el.autoTranslateWrap.classList.toggle('hidden', !isText);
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
async function runTextTranslation(saveToHistory = true) {
  clearTimeout(state.textDebounceTimer);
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

  const cacheKey = getClientCacheKey(state.prefs.freeProvider, sourceLang, targetLang, text);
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
    const useBrowserOnly = state.prefs.freeProvider === 'browser';
    const tryBrowserFirst = state.prefs.freeProvider === 'auto';

    if (useBrowserOnly || tryBrowserFirst) {
      try {
        result = await tryBrowserBuiltInTranslate(text, sourceLang, targetLang, {
          allowDownload: useBrowserOnly,
        });
      } catch (err) {
        if (useBrowserOnly) throw err;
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
          freeProvider: state.prefs.freeProvider,
          ollamaUrl: state.prefs.ollamaUrl,
          ollamaModel: state.prefs.ollamaModel,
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
    el.textProviderMeta.textContent = `${result.provider}${cacheTag} · ${elapsed} ms`;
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

function renderTranslatedCanvas() {
  const img = state.imageElement;
  if (!img) return;

  const canvas = el.resultCanvas;
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  canvas.width = w;
  canvas.height = h;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);

  // Sample and cache per-block background/foreground colors once per image/layout
  if (!state.blockColorsCache || state.blockColorsCache.length !== state.blocks.length) {
    const imgData = ctx.getImageData(0, 0, w, h);
    state.blockColorsCache = state.blocks.map((block) => {
      const bx = Math.round(block.x * w);
      const by = Math.round(block.y * h);
      const bw = Math.max(8, Math.round(block.width * w));
      const bh = Math.max(8, Math.round(block.height * h));
      return sampleBoxColors(imgData, w, h, bx, by, bw, bh);
    });
  }

  const fontFamily = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Microsoft YaHei", sans-serif';

  for (let blockIdx = 0; blockIdx < state.blocks.length; blockIdx += 1) {
    const block = state.blocks[blockIdx];
    const text = (block.translated || '').trim();
    if (!text) continue;

    const bx = Math.round(block.x * w);
    const by = Math.round(block.y * h);
    const bw = Math.max(8, Math.round(block.width * w));
    const bh = Math.max(8, Math.round(block.height * h));
    const singleLineH = Math.max(10, Math.round((block.lineHeight || block.height) * h));
    const isMultiLine = (block.lineCount || 1) > 1;

    const { bg, fg } = state.blockColorsCache[blockIdx];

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

  drawOverlayBoxes();
  if (state.lightbox.open) {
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
      const useBrowserOnly = state.prefs.freeProvider === 'browser';
      const tryBrowserFirst = state.prefs.freeProvider === 'auto';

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
        const transRes = await fetch('./api/translate-blocks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            blocks: boxes.map((b) => ({ text: b.text })),
            sourceLang,
            targetLang,
            freeProvider: state.prefs.freeProvider,
            ollamaUrl: state.prefs.ollamaUrl,
            ollamaModel: state.prefs.ollamaModel,
          }),
        });
        const transJson = await transRes.json();
        if (!transRes.ok) throw new Error(transJson.error || `HTTP ${transRes.status}`);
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

// ---------- Settings & Channel Preferences Modal ----------
function openSettings() {
  updateSystemLangOptionLabel();
  el.selectUiLang.value = state.prefs.uiLang || 'system';
  el.selectFreeProvider.value = state.prefs.freeProvider;
  el.inputOllamaUrl.value = state.prefs.ollamaUrl;
  el.inputOllamaModel.value = state.prefs.ollamaModel;
  el.ollamaStatusText.textContent = '';
  el.settingsModal.classList.remove('hidden');
}

function closeSettings() {
  el.settingsModal.classList.add('hidden');
}

// ---------- Event Listeners ----------
el.tabText.addEventListener('click', () => switchTab('text'));
el.tabImage.addEventListener('click', () => switchTab('image'));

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

document.querySelectorAll('.chip-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    el.sourceLang.value = btn.dataset.src;
    el.targetLang.value = btn.dataset.tgt;
    if (state.activeTab === 'text' && el.sourceText.value.trim()) runTextTranslation();
    if (state.activeTab === 'image' && state.imageDataUrl) translateCurrentImage();
  });
});

el.btnSwapLang.addEventListener('click', () => {
  const src = el.sourceLang.value;
  const tgt = el.targetLang.value;
  if (src === 'auto') return;
  el.sourceLang.value = tgt;
  el.targetLang.value = src;
  if (state.activeTab === 'text' && el.sourceText.value.trim()) runTextTranslation();
});

el.sourceLang.addEventListener('change', () => {
  if (state.activeTab === 'text' && el.sourceText.value.trim()) runTextTranslation();
});
el.targetLang.addEventListener('change', () => {
  if (state.activeTab === 'text' && el.sourceText.value.trim()) runTextTranslation();
  if (state.activeTab === 'image' && state.imageDataUrl) translateCurrentImage();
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

el.btnCheckOllama.addEventListener('click', async () => {
  const url = encodeURIComponent(el.inputOllamaUrl.value.trim() || 'http://localhost:11434');
  el.ollamaStatusText.textContent = t('settings.ollamaChecking');
  try {
    const res = await fetch(`./api/ollama-status?url=${url}`);
    const data = await res.json();
    if (data.available) {
      el.ollamaStatusText.textContent = data.models.length
        ? t('settings.ollamaOnlineModels', { models: data.models.slice(0, 4).join(', ') })
        : t('settings.ollamaOnlineNoModels');
      if (data.models.length && !el.inputOllamaModel.value.trim()) {
        el.inputOllamaModel.value = data.models[0];
      }
    } else {
      el.ollamaStatusText.textContent = t('settings.ollamaNotDetected');
    }
  } catch {
    el.ollamaStatusText.textContent = t('settings.ollamaCheckFailed');
  }
});

el.btnSaveSettings.addEventListener('click', () => {
  state.prefs.uiLang = el.selectUiLang.value || 'system';
  state.prefs.freeProvider = el.selectFreeProvider.value;
  state.prefs.ollamaUrl = el.inputOllamaUrl.value.trim() || 'http://localhost:11434';
  state.prefs.ollamaModel = el.inputOllamaModel.value.trim() || 'qwen2.5:7b';
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.prefs));
  applyUiLanguage();
  closeSettings();
});

// ---------- Lightbox (Click-to-Zoom, Wheel Zoom, Drag Pan, Pinch Zoom) ----------
function applyLightboxTransform() {
  const { tx, ty, scale } = state.lightbox;
  el.lightboxCanvas.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
  el.lbZoomLabel.textContent = `${Math.round(scale * 100)}%`;
}

function renderLightboxCanvas() {
  const img = state.imageElement;
  if (!img) return;
  const canvas = el.lightboxCanvas;
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (state.lightbox.mode === 'result' && el.resultCanvas.width > 0) {
    ctx.drawImage(el.resultCanvas, 0, 0, w, h);
  } else {
    ctx.drawImage(img, 0, 0, w, h);
  }
}

function getFitScale() {
  const img = state.imageElement;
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
  const img = state.imageElement;
  if (!img) return;
  const rect = el.lightboxStage.getBoundingClientRect();
  state.lightbox.scale = targetScale;
  state.lightbox.tx = (rect.width - img.naturalWidth * targetScale) / 2;
  state.lightbox.ty = (rect.height - img.naturalHeight * targetScale) / 2;
  applyLightboxTransform();
}

function setLightboxMode(mode) {
  if (mode === 'result' && el.resultCanvas.width === 0) {
    mode = 'source';
  }
  state.lightbox.mode = mode;
  el.lbModeSource.classList.toggle('active', mode === 'source');
  el.lbModeResult.classList.toggle('active', mode === 'result');
  el.lbModeResult.disabled = el.resultCanvas.width === 0;
  renderLightboxCanvas();
}

function openLightbox(mode) {
  if (!state.imageElement) return;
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
applyUiLanguage();

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
