import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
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
    return true;
  });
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

async function runVisionOcr(imagePath, langs = 'zh-Hans,en-US,ja-JP,ko-KR') {
  if (process.platform !== 'darwin') {
    throw new Error('Apple Vision OCR requires macOS');
  }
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
  return {
    engine: 'apple-vision',
    width: parsed.width,
    height: parsed.height,
    boxes: filterNoiseBoxes(parsed.boxes, parsed.width, parsed.height),
  };
}

async function runWindowsOcr(imagePath) {
  if (process.platform !== 'win32') {
    throw new Error('Windows OCR requires win32');
  }
  const { stdout } = await execFileAsync(
    'powershell',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', WIN_OCR_PS1, '-ImagePath', imagePath],
    { timeout: 20000, maxBuffer: 4 * 1024 * 1024 }
  );
  const parsed = JSON.parse(stdout.trim());
  return {
    engine: 'windows-ocr',
    width: parsed.width,
    height: parsed.height,
    boxes: filterNoiseBoxes(parsed.boxes, parsed.width, parsed.height),
  };
}

async function runRapidOcr(imagePath) {
  const pythonBin = process.env.OCR_PYTHON || 'python3';
  const { stdout } = await execFileAsync(pythonBin, [RAPIDOCR_PY, imagePath], {
    timeout: 30000,
    maxBuffer: 4 * 1024 * 1024,
  });
  const parsed = JSON.parse(stdout.trim());
  return {
    engine: 'rapidocr',
    width: parsed.width,
    height: parsed.height,
    boxes: filterNoiseBoxes(parsed.boxes, parsed.width, parsed.height),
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

  return {
    width: imgWidth,
    height: imgHeight,
    boxes: filterNoiseBoxes(boxes, imgWidth, imgHeight),
  };
}

async function runTesseractOcr(imagePath) {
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
  };
}

/**
 * Detect image text across platforms:
 * macOS Apple Vision -> Windows WinRT OCR -> RapidOCR (Linux/Docker) -> Tesseract fallback.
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
