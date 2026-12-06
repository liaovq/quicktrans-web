FROM node:22-bookworm-slim

# Install Python + RapidOCR (OpenVINO primary + ONNXRuntime fallback) + Tesseract fallback for Linux servers
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    tesseract-ocr \
    tesseract-ocr-chi-sim \
    tesseract-ocr-eng \
    libgl1 \
    libglib2.0-0 \
    libgomp1 \
    && pip3 install --no-cache-dir --break-system-packages rapidocr-openvino rapidocr-onnxruntime pillow \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json ./
COPY server ./server
COPY public ./public

ENV HOST=0.0.0.0
ENV PORT=3456
ENV OCR_BACKEND=auto
EXPOSE 3456

CMD ["node", "server/index.js"]
