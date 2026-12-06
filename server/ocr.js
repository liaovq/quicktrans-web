import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import readline from 'node:readline';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VISION_BIN = path.join(__dirname, 'vision_ocr');
const VISION_SRC = path.join(__dirname, 'vision_ocr.swift');
const WIN_OCR_PS1 = path.join(__dirname, 'win_ocr.ps1');
const RAPIDOCR_PY = path.join(__dirname, 'rapidocr_ocr.py');

const MIME_TO_EXT = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const BULLET_RE = /^[•·▪▫◦‣⁃\-*]\s+/;
const HANDLE_RE = /^@[a-zA-Z0-9_.-]+$/;
const NUMERIC_OR_METRIC_RE = /^[\d.,%+\-/:KMBkmb万亿\s]+$/;

function filterNoiseBoxes(boxes, imgWidth, imgHeight) {
  return (boxes || []).filter((b) => {
    const text = (b.text || '').trim();
    if (!text) return false;
    const pxW = b.width * (imgWidth || 1);
    const pxH = b.height * (imgHeight || 1);
    if (pxW < 8 || pxH < 7) return false;
    // Skip isolated symbol/bullet glyphs without letters or digits
    if (/^[^a-zA-Z0-9\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]+$/.test(text)) {
      return false;
    }
    // Skip tiny isolated single-letter icon artifacts (e.g. badge "x" icon)
    if (text.length === 1 && /^[a-zA-Z]$/.test(text) && pxW < 28 && pxH < 28) {
      return false;
    }
    return true;
  });
}

function isIsolatedToken(text) {
  const t = text.trim();
  return BULLET_RE.test(t) || HANDLE_RE.test(t) || NUMERIC_OR_METRIC_RE.test(t);
}

function joinLineTexts(prevText, nextText) {
  const a = prevText.trim();
  const b = nextText.trim();
  if (!a) return b;
  if (!b) return a;
  if (a.endsWith('-') && /^[a-zA-Z]/.test(b)) {
    return a.slice(0, -1) + b;
  }
  const endsCjk = /[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af。，！？、：；）】」』]$/.test(a);
  const startsCjk = /^[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af（【「『]/.test(b);
  return endsCjk && startsCjk ? `${a}${b}` : `${a} ${b}`;
}

/**
 * Merge consecutive OCR lines belonging to the same prose paragraph while keeping
 * separate columns, bullets, @handles, and UI metric labels independent.
 */
export function mergeBoxesIntoParagraphs(boxes) {
  if (!boxes || boxes.length <= 1) {
    return (boxes || []).map((b) => ({ ...b, lineHeight: b.height, lineCount: 1 }));
  }

  const sorted = [...boxes].sort((a, b) => {
    const dy = a.y - b.y;
    const tol = Math.min(a.height, b.height) * 0.45;
    if (Math.abs(dy) > tol) return dy;
    return a.x - b.x;
  });

  const groups = [];

  for (const box of sorted) {
    let matchedGroup = null;

    // Search backwards for the closest preceding group that this line continues
    for (let i = groups.length - 1; i >= 0; i -= 1) {
      const g = groups[i];
      const last = g.lastLine;

      // Stop searching if group is too far above
      if (box.y - (last.y + last.height) > g.avgLineHeight * 1.3) {
        continue;
      }

      if (isIsolatedToken(last.text) || isIsolatedToken(box.text)) {
        continue;
      }

      // Must be on a subsequent line (not side-by-side column on the same row)
      if (box.y < last.y + last.height * 0.45) {
        continue;
      }

      // Similar font height
      const heightRatio = box.height / g.avgLineHeight;
      if (heightRatio < 0.68 || heightRatio > 1.48) {
        continue;
      }

      // Tight vertical prose spacing (distinct paragraphs separated by blank lines stay separate)
      const vGap = box.y - (last.y + last.height);
      if (vGap < -g.avgLineHeight * 0.35 || vGap > g.avgLineHeight * 0.85) {
        continue;
      }

      // Left-aligned or horizontally overlapping column check
      const xStartDiff = Math.abs(box.x - g.x);
      const overlapStart = Math.max(g.x, box.x);
      const overlapEnd = Math.min(g.x + g.width, box.x + box.width);
      const overlap = Math.max(0, overlapEnd - overlapStart);
      const minW = Math.min(g.width, box.width);
      const aligned = xStartDiff <= Math.max(g.avgLineHeight * 1.6, 0.045) || (minW > 0 && overlap / minW >= 0.5);
      if (!aligned) {
        continue;
      }

      // Guard against merging two short independent UI labels (e.g. "Context Window" + "75% used")
      const looksLikeProse =
        g.lineCount > 1 ||
        last.text.length >= 18 ||
        last.width >= 0.32 ||
        /[,;:\-–—]$/.test(last.text.trim());
      if (!looksLikeProse) {
        continue;
      }

      matchedGroup = g;
      break;
    }

    if (matchedGroup) {
      const prevBottom = matchedGroup.y + matchedGroup.height;
      const prevRight = matchedGroup.x + matchedGroup.width;
      const nextRight = box.x + box.width;
      const nextBottom = box.y + box.height;

      matchedGroup.x = Math.min(matchedGroup.x, box.x);
      matchedGroup.y = Math.min(matchedGroup.y, box.y);
      matchedGroup.width = Math.max(prevRight, nextRight) - matchedGroup.x;
      matchedGroup.height = Math.max(prevBottom, nextBottom) - matchedGroup.y;
      matchedGroup.text = joinLineTexts(matchedGroup.text, box.text);
      matchedGroup.confidence = Math.min(matchedGroup.confidence, box.confidence);
      matchedGroup.avgLineHeight =
        (matchedGroup.avgLineHeight * matchedGroup.lineCount + box.height) /
        (matchedGroup.lineCount + 1);
      matchedGroup.lineCount += 1;
      matchedGroup.lastLine = box;
    } else {
      groups.push({
        x: box.x,
        y: box.y,
        width: box.width,
        height: box.height,
        text: box.text.trim(),
        confidence: box.confidence,
        avgLineHeight: box.height,
        lineCount: 1,
        lastLine: box,
      });
    }
  }

  return groups.map((g) => ({
    x: g.x,
    y: g.y,
    width: g.width,
    height: g.height,
    text: g.text,
    confidence: g.confidence,
    lineHeight: g.avgLineHeight,
    lineCount: g.lineCount,
  }));
}

async function writeTempImage(dataUrl) {
  const match = /^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/.exec(dataUrl);
  if (!match) {
    throw new Error('Invalid image data URL');
  }
  const mime = match[1].toLowerCase();
  const ext = MIME_TO_EXT[mime] || 'png';
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 15 * 1024 * 1024) {
    throw new Error('Image exceeds 15 MB size limit');
  }
  const tempPath = path.join(os.tmpdir(), `qt-ocr-${crypto.randomUUID()}.${ext}`);
  await fs.writeFile(tempPath, buffer);
  return tempPath;
}

/**
 * Persistent warm RapidOCR worker process communicating over NDJSON stdin/stdout.
 * Eliminates ~1s Python + ONNX/OpenVINO cold-start overhead on every image request.
 */
class RapidOcrWorker {
  constructor() {
    this.proc = null;
    this.rl = null;
    this.readyPromise = null;
    this.engineName = null;
    this.initMs = null;
    this.queue = [];
    this.active = null;
    this.stderrTail = '';
  }

  getStatus() {
    return {
      running: Boolean(this.proc && !this.proc.killed && this.proc.exitCode === null),
      engine: this.engineName,
      initMs: this.initMs,
    };
  }

  async ensureStarted() {
    if (this.readyPromise) return this.readyPromise;

    this.readyPromise = new Promise((resolve, reject) => {
      const pythonBin = process.env.OCR_PYTHON || 'python3';
      const proc = spawn(pythonBin, [RAPIDOCR_PY, '--worker'], {
        stdio: ['pipe', 'pipe', 'pipe'],
        env: { ...process.env, PYTHONUNBUFFERED: '1' },
      });
      this.proc = proc;
      this.stderrTail = '';

      let settledReady = false;
      const startTimer = setTimeout(() => {
        if (!settledReady) {
          settledReady = true;
          this.reset(new Error('RapidOCR worker startup timed out'));
          reject(new Error('RapidOCR worker startup timed out'));
        }
      }, 30000);

      proc.stderr.on('data', (chunk) => {
        this.stderrTail = (this.stderrTail + chunk.toString('utf8')).slice(-2000);
      });

      const rl = readline.createInterface({ input: proc.stdout });
      this.rl = rl;

      rl.on('line', (line) => {
        const trimmed = line.trim();
        if (!trimmed) return;
        let msg;
        try {
          msg = JSON.parse(trimmed);
        } catch {
          return;
        }

        if (!settledReady && msg.ready) {
          settledReady = true;
          clearTimeout(startTimer);
          this.engineName = msg.engine || 'rapidocr';
          this.initMs = msg.initMs ?? null;
          console.log(`[ocr] Persistent worker ready: ${this.engineName} (init ${this.initMs} ms)`);
          resolve();
          return;
        }

        if (this.active && (msg.id === this.active.id || msg.id === null)) {
          const current = this.active;
          this.active = null;
          clearTimeout(current.timer);
          if (msg.ok) {
            current.resolve(msg);
          } else {
            current.reject(new Error(msg.error || 'RapidOCR worker error'));
          }
          this.pump();
        }
      });

      proc.on('error', (err) => {
        clearTimeout(startTimer);
        const wrapped = new Error(`RapidOCR spawn error: ${err.message}`);
        if (!settledReady) {
          settledReady = true;
          reject(wrapped);
        }
        this.reset(wrapped);
      });

      proc.on('exit', (code, signal) => {
        clearTimeout(startTimer);
        const detail = this.stderrTail.trim().split('\n').slice(-2).join(' | ');
        const err = new Error(
          `RapidOCR worker exited (code=${code}, signal=${signal})${detail ? `: ${detail}` : ''}`
        );
        if (!settledReady) {
          settledReady = true;
          reject(err);
        }
        this.reset(err);
      });
    });

    return this.readyPromise;
  }

  reset(err) {
    if (this.rl) {
      this.rl.close();
      this.rl = null;
    }
    if (this.proc && !this.proc.killed) {
      try {
        this.proc.kill('SIGKILL');
      } catch {}
    }
    this.proc = null;
    this.readyPromise = null;
    this.engineName = null;

    if (this.active) {
      const current = this.active;
      this.active = null;
      clearTimeout(current.timer);
      current.reject(err);
    }
    while (this.queue.length > 0) {
      const next = this.queue.shift();
      next.reject(err);
    }
  }

  pump() {
    if (this.active || this.queue.length === 0 || !this.proc?.stdin?.writable) {
      return;
    }
    const job = this.queue.shift();
    this.active = job;
    job.timer = setTimeout(() => {
      const timeoutErr = new Error('RapidOCR worker request timed out');
      this.reset(timeoutErr);
    }, 30000);
    this.proc.stdin.write(`${JSON.stringify({ id: job.id, imagePath: job.imagePath })}\n`);
  }

  async recognize(imagePath) {
    await this.ensureStarted();
    return new Promise((resolve, reject) => {
      const id = crypto.randomUUID();
      this.queue.push({ id, imagePath, resolve, reject, timer: null });
      this.pump();
    });
  }
}

const rapidWorker = new RapidOcrWorker();

export function getOcrWorkerStatus() {
  return rapidWorker.getStatus();
}

/**
 * Proactively warm up the persistent RapidOCR worker on Linux servers at startup
 * so the first image translation has zero cold-start delay.
 */
export function warmupOcrEngine() {
  if (process.platform === 'darwin' || process.platform === 'win32') return;
  if (process.env.OCR_DISABLE_WARMUP === '1') return;
  rapidWorker.ensureStarted().catch((err) => {
    console.warn(`[ocr] Background RapidOCR warmup skipped: ${err.message}`);
  });
}

async function runVisionOcr(imagePath, langs = 'zh-Hans,en-US,ja-JP,ko-KR') {
  if (process.platform !== 'darwin') {
    throw new Error('Apple Vision OCR requires macOS');
  }
  const t0 = performance.now();
  try {
    await fs.access(VISION_BIN);
  } catch {
    await execFileAsync('swiftc', ['-O', VISION_SRC, '-o', VISION_BIN], { timeout: 30000 });
  }

  const { stdout } = await execFileAsync(VISION_BIN, [imagePath, langs], {
    timeout: 15000,
    maxBuffer: 4 * 1024 * 1024,
  });
  const parsed = JSON.parse(stdout);
  const filtered = filterNoiseBoxes(parsed.boxes, parsed.width, parsed.height);
  return {
    engine: 'apple-vision',
    width: parsed.width,
    height: parsed.height,
    boxes: mergeBoxesIntoParagraphs(filtered),
    timings: { totalMs: Math.round(performance.now() - t0) },
  };
}

async function runWindowsOcr(imagePath) {
  if (process.platform !== 'win32') {
    throw new Error('Windows OCR requires win32');
  }
  const t0 = performance.now();
  const { stdout } = await execFileAsync(
    'powershell',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', WIN_OCR_PS1, '-ImagePath', imagePath],
    { timeout: 20000, maxBuffer: 4 * 1024 * 1024 }
  );
  const parsed = JSON.parse(stdout.trim());
  const filtered = filterNoiseBoxes(parsed.boxes, parsed.width, parsed.height);
  return {
    engine: 'windows-ocr',
    width: parsed.width,
    height: parsed.height,
    boxes: mergeBoxesIntoParagraphs(filtered),
    timings: { totalMs: Math.round(performance.now() - t0) },
  };
}

async function runRapidOcr(imagePath) {
  const parsed = await rapidWorker.recognize(imagePath);
  const filtered = filterNoiseBoxes(parsed.boxes, parsed.width, parsed.height);
  return {
    engine: parsed.engine || 'rapidocr',
    width: parsed.width,
    height: parsed.height,
    boxes: mergeBoxesIntoParagraphs(filtered),
    timings: parsed.timings || null,
  };
}

function groupTesseractWords(tsvText) {
  const lines = tsvText.trim().split(/\r?\n/);
  if (lines.length < 2) return { width: 0, height: 0, boxes: [] };

  let imgWidth = 0;
  let imgHeight = 0;
  const words = [];

  for (let i = 1; i < lines.length; i += 1) {
    const cols = lines[i].split('\t');
    if (cols.length < 12) continue;
    const level = Number(cols[0]);
    const left = Number(cols[6]);
    const top = Number(cols[7]);
    const width = Number(cols[8]);
    const height = Number(cols[9]);
    const conf = Number(cols[10]);
    const text = cols.slice(11).join('\t').trim();

    if (level === 1) {
      imgWidth = width;
      imgHeight = height;
      continue;
    }
    if (level !== 5 || !text || conf < 30 || width < 6 || height < 7) continue;
    if (/^[^a-zA-Z0-9\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]+$/.test(text)) {
      continue;
    }

    words.push({
      lineKey: `${cols[1]}-${cols[2]}-${cols[3]}-${cols[4]}`,
      left,
      top,
      right: left + width,
      bottom: top + height,
      width,
      height,
      conf,
      text,
    });
  }

  if (!imgWidth || !imgHeight) {
    return { width: 0, height: 0, boxes: [] };
  }

  const byLine = new Map();
  for (const w of words) {
    if (!byLine.has(w.lineKey)) byLine.set(w.lineKey, []);
    byLine.get(w.lineKey).push(w);
  }

  const segments = [];
  for (const lineWords of byLine.values()) {
    lineWords.sort((a, b) => a.left - b.left);
    let current = null;
    for (const w of lineWords) {
      if (!current) {
        current = { ...w, confSum: w.conf, count: 1 };
        continue;
      }
      const gap = w.left - current.right;
      const maxGap = Math.max(current.height * 2.2, 24);
      if (gap <= maxGap) {
        current.text = `${current.text} ${w.text}`;
        current.left = Math.min(current.left, w.left);
        current.top = Math.min(current.top, w.top);
        current.right = Math.max(current.right, w.right);
        current.bottom = Math.max(current.bottom, w.bottom);
        current.height = current.bottom - current.top;
        current.confSum += w.conf;
        current.count += 1;
      } else {
        segments.push(current);
        current = { ...w, confSum: w.conf, count: 1 };
      }
    }
    if (current) segments.push(current);
  }

  const boxes = segments.map((s) => ({
    text: s.text,
    confidence: Math.round((s.confSum / s.count) * 10) / 1000,
    x: s.left / imgWidth,
    y: s.top / imgHeight,
    width: (s.right - s.left) / imgWidth,
    height: (s.bottom - s.top) / imgHeight,
  }));

  const filtered = filterNoiseBoxes(boxes, imgWidth, imgHeight);
  return {
    width: imgWidth,
    height: imgHeight,
    boxes: mergeBoxesIntoParagraphs(filtered),
  };
}

async function runTesseractOcr(imagePath) {
  const t0 = performance.now();
  const { stdout } = await execFileAsync(
    'tesseract',
    [imagePath, 'stdout', '--psm', '6', 'tsv'],
    { timeout: 15000, maxBuffer: 4 * 1024 * 1024 }
  );
  const parsed = groupTesseractWords(stdout);
  return {
    engine: 'tesseract',
    width: parsed.width,
    height: parsed.height,
    boxes: parsed.boxes,
    timings: { totalMs: Math.round(performance.now() - t0) },
  };
}

/**
 * Detect image text across platforms and merge wrapped lines into semantic paragraphs.
 */
export async function detectImageText(dataUrl, langs) {
  const tempPath = await writeTempImage(dataUrl);
  const errors = [];

  try {
    const runners = [];
    if (process.platform === 'darwin') runners.push(() => runVisionOcr(tempPath, langs));
    if (process.platform === 'win32') runners.push(() => runWindowsOcr(tempPath));
    runners.push(() => runRapidOcr(tempPath));
    runners.push(() => runTesseractOcr(tempPath));

    for (const run of runners) {
      try {
        return await run();
      } catch (err) {
        errors.push(err.message);
      }
    }
    throw new Error(`All OCR engines failed: ${errors.join(' | ')}`);
  } finally {
    await fs.unlink(tempPath).catch(() => {});
  }
}
