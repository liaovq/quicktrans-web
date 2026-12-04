import json
import sys
from PIL import Image
from rapidocr_onnxruntime import RapidOCR

def main():
    if len(sys.argv) < 2:
        sys.stderr.write("Usage: rapidocr_ocr.py <image_path>\n")
        sys.exit(1)

    image_path = sys.argv[1]
    with Image.open(image_path) as im:
        width, height = im.size

    engine = RapidOCR()
    result, _ = engine(image_path)

    boxes = []
    if result:
        for item in result:
            pts, text, conf = item
            text = (text or "").strip()
            if not text:
                continue
            xs = [p[0] for p in pts]
            ys = [p[1] for p in pts]
            min_x, max_x = max(0.0, min(xs)), min(float(width), max(xs))
            min_y, max_y = max(0.0, min(ys)), min(float(height), max(ys))
            bw = max_x - min_x
            bh = max_y - min_y
            if bw <= 0 or bh <= 0:
                continue
            boxes.append({
                "text": text,
                "confidence": float(conf),
                "x": min_x / width,
                "y": min_y / height,
                "width": bw / width,
                "height": bh / height,
            })

    boxes.sort(key=lambda b: (round(b["y"], 2), b["x"]))
    print(json.dumps({"width": width, "height": height, "boxes": boxes}, ensure_ascii=False))

if __name__ == "__main__":
    main()
