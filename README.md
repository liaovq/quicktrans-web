# QuickTrans · Free Instant Text, Image & Article Translator

English | [简体中文](./README.zh-CN.md)

A lightweight, zero-npm-dependency local / self-hosted translation web app (`v1.5.1`) featuring an Apple-inspired minimalist UI, built around **zero-config, free, and instant** translation:

- **Live Demo**: https://www.twenor.com/translate/

## Key Features

- **Instant Text Translation**: Prioritizes the browser's on-device Translator API (when supported by Chrome), seamlessly falling back to free online translation (Google GTX / MyMemory) or optional local Ollama. Supports real-time typing translation, Text-to-Speech (TTS), and local history for the last 15 translations.
- **In-Place Image Translation**: Supports file upload, mobile camera capture, drag-and-drop, and `⌘V` / `Ctrl+V` clipboard screenshot pasting. Cross-platform local OCR merges multi-line text into semantic paragraphs for full-context translation, samples background and high-contrast text colors on an HTML5 Canvas, and renders wrapped translations back in place with uniform font sizing, live bilingual side-by-side editing, and PNG export.
- **X Article & Web Bilingual Reader**: Paste an X Article / X post URL (`https://x.com/.../status/...`), any web article URL, or rich HTML copied from your browser to read with full original layout (headings, quotes, lists, code blocks, links, cover & inline images) in `Bilingual` / `Translated` / `Original` modes. Click any embedded image to run in-place OCR image translation or open the Lightbox zoom viewer; supports Markdown copy, Print/PDF export, `?url=` deep links, and PWA `share_target`.
- **Optional Priority LLM Engine (with Auto Free Fallback)**: Configure local **Ollama** (e.g., `qwen2.5:14b`) or any **OpenAI-compatible API** (DeepSeek / Gemini / OpenAI / OpenRouter) in Settings, run a live **Check & Test Translation** check, and confirm to prioritize high-accuracy context-aware chunk translation. When unconfigured or offline, QuickTrans seamlessly falls back to the free fast channel.
- **Full-Screen Lightbox Viewer**: Click either the original or translated image to inspect in full screen, supporting cursor-centered wheel zoom (`25%` – `800%`), left-drag panning, mobile pinch-to-zoom, and instant toggling (`Space` or top toggle) between original and translated views at the exact zoomed position.
- **Cross-Platform & Bilingual UI**:
  - **Automatic Server-Side OCR Routing**: macOS (native Apple Vision) → Windows (native `Windows.Media.Ocr`) → Linux / Docker (persistent warm RapidOCR OpenVINO / ONNX) → Tesseract fallback.
  - **Works Everywhere**: Runs on desktop browsers, Windows, iPhone Safari, and Android Chrome, with light/dark theme, PWA home-screen support, and English / Simplified Chinese UI (follows system language by default, switchable in Settings).
- **Subpath Deployment Friendly**: All static assets and API endpoints use relative paths (`./`), making it ready to host under a domain subpath (e.g., `https://example.com/translate/`).

## Run Locally

```bash
# Localhost only (http://127.0.0.1:3456)
npm start

# LAN access (for iPhone / Android / Windows on the same Wi-Fi)
npm run start:lan
```

## Docker Deployment (Recommended for Linux Servers)

By default, `docker-compose.yml` binds strictly to `127.0.0.1` on the host (never exposing the port publicly). Pair it with Nginx or Caddy as a reverse proxy for HTTPS:

```bash
# Optionally create a .env file to customize the host port (e.g., HOST_PORT=18100)
docker compose up -d --build
```

## Nginx Subpath Reverse Proxy Example (e.g., `/translate/`)

```nginx
location = /translate {
    return 301 /translate/;
}

location /translate/ {
    proxy_pass http://127.0.0.1:3456/;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_read_timeout 120s;
    client_max_body_size 20m;
}
```

## Changelog

- **v1.5.1**: Enabled **browser-direct local Ollama** routing when accessing a remote/self-hosted QuickTrans domain (e.g., `https://www.twenor.com/translate/`) with `http://localhost:11434`, allowing the browser to call the user's own Mac/PC Ollama directly for text, image OCR, and article translation (with automatic model auto-alignment, clear CORS guidance, and seamless fallback to free translation when offline).
- **v1.5.0**: Added the **Article Reader** tab for X Articles (full Draft.js blocks + inline `media_entities` images), regular X posts, web articles, and browser Rich HTML Paste fallback, complete with Bilingual/Translated/Original view modes, SSRF-safe image proxying, one-click in-place OCR translation for embedded article images, Markdown export, Print/PDF styling, and PWA `share_target`; upgraded Settings with an optional **Priority LLM Engine** (local Ollama + OpenAI-compatible APIs), live connectivity + sample translation verification (`POST /api/llm-test`), context-aware LLM JSON batching, and automatic fallback to free translation.
- **v1.4.0**: Major end-to-end performance overhaul — added pre-compressed in-memory static caching (`ETag` / `304` / `immutable`) + App Shell Service Worker for instant repeat page loads; fixed non-blocking Chrome on-device AI checks; upgraded translation to single-request multi-block batch POST with 429 circuit breaker and LRU caching; added client-side smart image resizing, persistent warm RapidOCR worker (OpenVINO primary + ONNX fallback), two-phase OCR/translate APIs with cached OCR reuse on language switches, and per-stage latency telemetry.
- **v1.3.1**: Added version query strings (`?v=1.3.1`) to static assets in `index.html` to bust CDN/browser caches across releases.
- **v1.3.0**: Switched primary README to English with a [Simplified Chinese doc](./README.zh-CN.md) link, and added a bilingual UI (`English` / `简体中文`) with a Settings language switcher that defaults to following the system language.
- **v1.2.0**: Added paragraph-level OCR merging for in-place image translation and an interactive full-screen Lightbox zoom viewer.
- **v1.0.0**: Initial release with instant text translation and cross-platform in-place image translation.
