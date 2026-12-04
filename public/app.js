const SETTINGS_KEY = 'quicktrans_prefs_v2';
const HISTORY_KEY = 'quicktrans_history_v1';
const THEME_KEY = 'quicktrans_theme_v1';

const DEFAULT_PREFS = {
  freeProvider: 'auto', // 'auto' | 'browser' | 'ollama'
  ollamaUrl: 'http://localhost:11434',
  ollamaModel: 'qwen2.5:7b',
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
  imageDataUrl: null,
  imageElement: null,
  blocks: [],
  textDebounceTimer: null,
  textAbortController: null,
  browserTranslators: new Map(),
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
  selectFreeProvider: document.getElementById('select-free-provider'),
  inputOllamaUrl: document.getElementById('input-ollama-url'),
  inputOllamaModel: document.getElementById('input-ollama-model'),
  btnCheckOllama: document.getElementById('btn-check-ollama'),
  ollamaStatusText: document.getElementById('ollama-status-text'),
  btnSaveSettings: document.getElementById('btn-save-settings'),
};

function setStatus(text, tone = '') {
  el.statusBadge.textContent = text;
  el.statusBadge.className = `status-badge${tone ? ` ${tone}` : ''}`;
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
    empty.textContent = '暂无翻译记录';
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
      el.charCount.textContent = `${item.source.length} 字`;
      el.targetText.textContent = item.translated;
      el.textProviderMeta.textContent = '来自历史记录';
      el.historyDrawer.classList.add('hidden');
    });
    el.historyList.appendChild(row);
  }
}

// ---------- Chrome Built-in On-Device Translator ----------
async function tryBrowserBuiltInTranslate(text, sourceLang, targetLang) {
  if (typeof window.Translator === 'undefined') {
    throw new Error('Browser Translator API unavailable');
  }
  if (!sourceLang || sourceLang === 'auto') {
    if (typeof window.LanguageDetector !== 'undefined') {
      const detector = await window.LanguageDetector.create();
      const detected = await detector.detect(text);
      sourceLang = detected?.[0]?.detectedLanguage || 'en';
    } else {
      throw new Error('Source language required for browser translator');
    }
  }
  const key = `${sourceLang}->${targetLang}`;
  let translator = state.browserTranslators.get(key);
  if (!translator) {
    const availability = await window.Translator.availability({
      sourceLanguage: sourceLang,
      targetLanguage: targetLang,
    });
    if (availability === 'unavailable') {
      throw new Error(`Pair ${key} unavailable on device`);
    }
    translator = await window.Translator.create({
      sourceLanguage: sourceLang,
      targetLanguage: targetLang,
    });
    state.browserTranslators.set(key, translator);
  }
  const translatedText = await translator.translate(text);
  return {
    translatedText,
    detectedLang: sourceLang,
    provider: 'browser-on-device',
  };
}

// ---------- Text Translation ----------
async function runTextTranslation(saveToHistory = true) {
  clearTimeout(state.textDebounceTimer);
  const text = el.sourceText.value;
  if (!text.trim()) {
    el.targetText.innerHTML = '<span class="placeholder-text">翻译结果将显示在这里…</span>';
    el.textProviderMeta.textContent = '';
    setStatus('就绪');
    return;
  }

  if (state.textAbortController) {
    state.textAbortController.abort();
  }
  state.textAbortController = new AbortController();

  const sourceLang = el.sourceLang.value;
  const targetLang = el.targetLang.value;
  const started = performance.now();
  setStatus('翻译中…', 'loading');

  try {
    let result;
    const useBrowserOnly = state.prefs.freeProvider === 'browser';
    const tryBrowserFirst = state.prefs.freeProvider === 'auto';

    if (useBrowserOnly || tryBrowserFirst) {
      try {
        result = await tryBrowserBuiltInTranslate(text, sourceLang, targetLang);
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

    const elapsed = Math.round(performance.now() - started);
    el.targetText.textContent = result.translatedText;
    el.textProviderMeta.textContent = `${result.provider} · ${elapsed} ms`;
    setStatus('完成', 'success');

    if (saveToHistory) {
      pushHistory(text, result.translatedText, sourceLang, targetLang);
    }
  } catch (err) {
    if (err.name === 'AbortError') return;
    el.targetText.textContent = `翻译失败：${err.message}`;
    setStatus('出错', 'error');
  }
}

function scheduleTextTranslation() {
  el.charCount.textContent = `${el.sourceText.value.length} 字`;
  if (!el.chkAutoTranslate.checked) return;
  clearTimeout(state.textDebounceTimer);
  state.textDebounceTimer = setTimeout(() => runTextTranslation(false), 360);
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
  const iStepX = Math.max(1, Math.floor(bw / 20));
  const iStepY = Math.max(1, Math.floor(bh / 10));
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
  const topCount = Math.max(1, Math.floor(innerSamples.length * 0.2));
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

  const imgData = ctx.getImageData(0, 0, w, h);

  for (const block of state.blocks) {
    const text = (block.translated || '').trim();
    if (!text) continue;

    const bx = Math.round(block.x * w);
    const by = Math.round(block.y * h);
    const bw = Math.max(8, Math.round(block.width * w));
    const bh = Math.max(8, Math.round(block.height * h));

    const { bg, fg } = sampleBoxColors(imgData, w, h, bx, by, bw, bh);

    const padX = Math.max(2, Math.round(bh * 0.14));
    const padY = Math.max(2, Math.round(bh * 0.14));
    ctx.fillStyle = bg;
    drawRoundedRect(
      ctx,
      Math.max(0, bx - padX),
      Math.max(0, by - padY),
      Math.min(w - Math.max(0, bx - padX), bw + padX * 2),
      Math.min(h - Math.max(0, by - padY), bh + padY * 2),
      Math.min(4, bh * 0.18)
    );

    const isRightAligned = block.x + block.width > 0.7 && block.width < 0.28;
    const isNumericLike = /^[\d.,%+\-万亿KMBkmbtoken\s]+$/i.test(text);

    const fontFamily = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';
    const fontWeight = bh > 26 ? '600' : '500';
    let fontSize = Math.max(10, Math.round(bh * 0.84));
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

async function processImageFile(fileOrDataUrl) {
  let dataUrl;
  if (typeof fileOrDataUrl === 'string') {
    dataUrl = fileOrDataUrl;
  } else {
    dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('无法读取图片文件'));
      reader.readAsDataURL(fileOrDataUrl);
    });
  }

  state.imageDataUrl = dataUrl;
  const img = new Image();
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = () => reject(new Error('图片解码失败'));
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

async function translateCurrentImage() {
  if (!state.imageDataUrl) return;
  setStatus('识图与翻译中…', 'loading');
  el.imageProviderMeta.textContent = '正在识别并原位回填…';

  try {
    const started = performance.now();
    const res = await fetch('./api/translate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageDataUrl: state.imageDataUrl,
        sourceLang: el.sourceLang.value,
        targetLang: el.targetLang.value,
        freeProvider: state.prefs.freeProvider,
        ollamaUrl: state.prefs.ollamaUrl,
        ollamaModel: state.prefs.ollamaModel,
      }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

    state.blocks = data.blocks || [];
    const elapsed = Math.round(performance.now() - started);

    el.emptyResultHint.classList.add('hidden');
    el.resultCanvasWrap.classList.remove('hidden');
    el.btnDownloadImage.disabled = false;

    renderTranslatedCanvas();
    renderBlocksList();

    el.imageProviderMeta.textContent =
      `OCR: ${data.ocrEngine} · ${data.translationProvider} · ${state.blocks.length} 处 · ${elapsed} ms`;
    setStatus('图片翻译完成', 'success');
  } catch (err) {
    el.imageProviderMeta.textContent = `失败：${err.message}`;
    setStatus('图片翻译失败', 'error');
  }
}

function clearImageWorkspace() {
  state.imageDataUrl = null;
  state.imageElement = null;
  state.blocks = [];
  el.sourcePreviewImg.src = '';
  el.emptyImageHint.classList.remove('hidden');
  el.sourceCanvasWrap.classList.add('hidden');
  el.emptyResultHint.classList.remove('hidden');
  el.resultCanvasWrap.classList.add('hidden');
  el.blocksPanel.classList.add('hidden');
  el.blocksList.innerHTML = '';
  el.imageProviderMeta.textContent = '';
  el.btnRetranslateImage.disabled = true;
  el.btnDownloadImage.disabled = true;
  el.btnClearImage.disabled = true;
  el.imageFileInput.value = '';
  setImageViewMode('split');
  setStatus('就绪');
}

// ---------- Channel Preferences Modal ----------
function openSettings() {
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
  el.charCount.textContent = '0 字';
  runTextTranslation(false);
});

el.btnPasteText.addEventListener('click', async () => {
  try {
    const clip = await navigator.clipboard.readText();
    if (clip) {
      el.sourceText.value = clip;
      el.charCount.textContent = `${clip.length} 字`;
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
  const old = el.btnCopyText.textContent;
  el.btnCopyText.textContent = '已复制';
  setTimeout(() => { el.btnCopyText.textContent = old; }, 1200);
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
el.btnRetranslateImage.addEventListener('click', translateCurrentImage);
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
  const old = el.btnCopyAllBlocks.textContent;
  el.btnCopyAllBlocks.textContent = '已复制';
  setTimeout(() => { el.btnCopyAllBlocks.textContent = old; }, 1200);
});

// Settings modal
el.btnSettings.addEventListener('click', openSettings);
el.btnCloseSettings.addEventListener('click', closeSettings);
el.settingsModal.addEventListener('click', (e) => {
  if (e.target === el.settingsModal) closeSettings();
});

el.btnCheckOllama.addEventListener('click', async () => {
  const url = encodeURIComponent(el.inputOllamaUrl.value.trim() || 'http://localhost:11434');
  el.ollamaStatusText.textContent = '检测中…';
  try {
    const res = await fetch(`./api/ollama-status?url=${url}`);
    const data = await res.json();
    if (data.available) {
      el.ollamaStatusText.textContent = data.models.length
        ? `在线 · 模型: ${data.models.slice(0, 4).join(', ')}`
        : '在线 · 暂未发现模型';
      if (data.models.length && !el.inputOllamaModel.value.trim()) {
        el.inputOllamaModel.value = data.models[0];
      }
    } else {
      el.ollamaStatusText.textContent = '未检测到本地 Ollama (11434)';
    }
  } catch {
    el.ollamaStatusText.textContent = '检测失败';
  }
});

el.btnSaveSettings.addEventListener('click', () => {
  state.prefs.freeProvider = el.selectFreeProvider.value;
  state.prefs.ollamaUrl = el.inputOllamaUrl.value.trim() || 'http://localhost:11434';
  state.prefs.ollamaModel = el.inputOllamaModel.value.trim() || 'qwen2.5:7b';
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.prefs));
  closeSettings();
});

// Init
initTheme();
renderHistory();
