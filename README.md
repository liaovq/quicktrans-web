# QuickTrans · 免费极速文本 & 图片原位翻译

轻量、零 npm 依赖的本地/自托管翻译 Web App，主打**免配置、免费、极速**：

- **文本翻译**：优先使用浏览器端侧 Translator API（Chrome 支持时），自动衔接免费极速在线翻译（Google GTX / MyMemory）或本地 Ollama，支持即时翻译、语音朗读（TTS）与本地历史记录。
- **图片原位翻译**：支持上传、手机拍照、拖放与 `⌘V` / `Ctrl+V` 剪贴板粘贴截图；跨平台本地 OCR 识别文字坐标后，在浏览器 Canvas 上自动采样背景/文字颜色并原位回填译文，支持双语逐行微调实时重绘与 PNG 下载。
- **跨平台支持**：
  - **服务端 OCR 自动适配**：macOS（原生 Apple Vision）→ Windows（原生 `Windows.Media.Ocr`）→ Linux / Docker（RapidOCR ONNX）→ Tesseract 兜底。
  - **客户端全端访问**：桌面浏览器、Windows、iPhone Safari、Android Chrome 均可直接使用，支持浅色/深色主题与 PWA 添加到主屏幕。
- **子路径友好**：全部静态资源与 API 均采用相对路径（`./`），可直接部署在域名子路径（如 `https://example.com/translate/`）。

## 本地运行

```bash
# 仅本机访问 (http://127.0.0.1:3456)
npm start

# 局域网访问（供同一 Wi-Fi 下的 iPhone / Android / Windows 访问）
npm run start:lan
```

## Docker 部署（Linux 服务器推荐）

```bash
docker compose up -d --build
```

## Nginx 子路径反向代理示例（如 `/translate/`）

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
    client_max_body_size 20m;
}
```
