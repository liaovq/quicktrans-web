# QuickTrans · 免费极速文本、图片 & 文章双语翻译

[English](./README.md) | 简体中文

轻量、零 npm 依赖的本地 / 自托管翻译 Web App（`v1.5.1`），采用 Apple 极简视觉风格，主打**免配置、免费、极速**：

- **线上体验**：https://www.twenor.com/translate/

## 核心特性

- **文本极速翻译**：优先使用浏览器端侧 Translator API（Chrome 支持时），自动衔接免费极速在线翻译（Google GTX / MyMemory）或可选本地 Ollama；支持即时翻译、语音朗读（TTS）与本地最近 15 条历史记录。
- **图片原位翻译**：支持上传、手机拍照、拖放与 `⌘V` / `Ctrl+V` 剪贴板粘贴截图；跨平台本地 OCR 自动把多行折行合并为完整语义段落后整段翻译，再于浏览器 Canvas 上采样背景/高纯度文字颜色，以统一字号和自动换行原位回填译文，支持双语逐段微调实时重绘与 PNG 下载。
- **X 长文 & 网页图文双语阅读**：粘贴 X 长文 / 推文链接（`https://x.com/.../status/...`）、普通外文网页链接，或直接在页面 `⌘V` 粘贴浏览器复制的富文本，完整保留标题、引用、列表、代码块、超链接与所有高清配图；支持 `双语对照` / `仅译文` / `仅原文` 一键切换，点击文章内任意配图可直接原位 OCR 翻译图内文字，支持复制 Markdown、打印导出 PDF 与 PWA 分享直达。
- **可选 LLM 高准确度优先引擎（断线自动回退免费）**：在设置中支持配置本地 **Ollama**（如 `qwen2.5:14b`）或 **OpenAI 兼容 API**（DeepSeek / Gemini / OpenAI / OpenRouter），配备真实「检测并测试翻译」按钮，检测确认后优先以带上下文的批量 LLM 翻译文本、图片与长文；未配置或 LLM 不可用时自动无缝回退至默认免费通道。
- **全屏放大查看器（Lightbox）**：点击原图或译图即可放大查看，支持以鼠标指针为中心的滚轮局部缩放（`25%` – `800%`）、左键拖拽平移、手机端双指捏合缩放，以及在当前放大局部位置一键切换（或按 `Space`）实时对比原图与译图。
- **跨平台 & 中英双语界面**：
  - **服务端 OCR 自动路由**：macOS（原生 Apple Vision）→ Windows（原生 `Windows.Media.Ocr`）→ Linux / Docker（常驻热 RapidOCR OpenVINO / ONNX）→ Tesseract 兜底。
  - **客户端全端访问**：桌面浏览器、Windows、iPhone Safari、Android Chrome 均可直接使用，支持浅色 / 深色主题、PWA 添加到主屏幕，以及中英双语界面（默认跟随系统语言，可在设置中手动切换）。
- **子路径部署友好**：全部静态资源与 API 均采用相对路径（`./`），可直接部署在域名子路径（如 `https://example.com/translate/`）。

## 本地运行

```bash
# 仅本机访问 (http://127.0.0.1:3456)
npm start

# 局域网访问（供同一 Wi-Fi 下的 iPhone / Android / Windows 访问）
npm run start:lan
```

## Docker 部署（Linux 服务器推荐）

默认 `docker-compose.yml` 将端口严格绑定在宿主机的 `127.0.0.1` 回环地址（不直接暴露公网端口），建议配合 Nginx / Caddy 反向代理提供 HTTPS 访问：

```bash
# 如需自定义宿主机监听端口，可先创建 .env（例如 HOST_PORT=18100）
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
    proxy_read_timeout 120s;
    client_max_body_size 20m;
}
```

## 更新日志

- **v1.5.1**：支持从远程线上站点（如 `https://www.twenor.com/translate/`）**由浏览器直连用户本机 Ollama**（`http://localhost:11434`），统一覆盖模型扫描、样例检测、文本翻译、图片 OCR 块翻译与文章长文分批翻译；支持旧缓存模型名自动对齐至本机已装模型、精准 CORS 诊断提示，以及本机 Ollama 离线时自动回退免费通道。
- **v1.5.0**：新增「文章阅读」Tab，完整支持 X 长文（Draft.js 结构化块与内嵌高清配图原位还原）、普通推文、外文网页正文及浏览器富文本粘贴保底，提供双语对照/仅译文/仅原文切换、SSRF 防护图片代理、文章配图一键原位 OCR 翻译、Markdown 复制、PDF 打印与 PWA `share_target`；升级设置为可选 **LLM 优先引擎**（本地 Ollama + OpenAI 兼容 API），新增真实检测与样例翻译接口（`POST /api/llm-test`）、上下文批量 JSON 翻译及不可用时自动回退免费通道。
- **v1.4.0**：全链路性能深度优化——服务端静态资源内存预压缩（`br`/`gzip` + `ETag`/`304`/`immutable`）配合 Service Worker 实现二次访问秒开；修复 Chrome 端侧 AI 静默下载阻塞；升级为单次批量 POST 翻译 + 429 熔断器 + 前后端 LRU 缓存；新增前端自适应轻量化传图、常驻热 RapidOCR Worker（OpenVINO 优先 / ONNX 回退）、拆分 `/api/ocr` + `/api/translate-blocks` 支持切换语言零 OCR 秒重译与分阶段耗时展示。
- **v1.3.1**：为 `index.html` 静态资源引用增加版本参数（`?v=1.3.1`），解决版本发布后 CDN / 浏览器命中旧缓存的问题。
- **v1.3.0**：将主 README 调整为英文为主并增加[简体中文文档](./README.zh-CN.md)链接；新增中英双语界面，支持在设置中切换界面语言（默认跟随系统语言）。
- **v1.2.0**：支持图片多行语义合并整段翻译与全屏交互式缩放查看器（Lightbox）。
- **v1.0.0**：初始版本发布，支持极速文本翻译与跨平台图片原位翻译。
