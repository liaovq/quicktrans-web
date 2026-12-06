import contextlib
import json
import math
import os
import sys
import time
from PIL import Image

MAX_PIXELS = int(os.environ.get("OCR_MAX_PIXELS", "2400000"))
OCR_BACKEND = os.environ.get("OCR_BACKEND", "auto").strip().lower()
OCR_THREADS = int(os.environ.get("OCR_THREADS", str(min(4, os.cpu_count() or 2))))


def init_engine():
    t0 = time.perf_counter()
    order = (
        ["openvino", "onnxruntime"]
        if OCR_BACKEND == "auto"
        else [OCR_BACKEND]
    )
    errors = []

    with contextlib.redirect_stdout(sys.stderr):
        for backend in order:
            if backend == "openvino":
                try:
                    from rapidocr_openvino import RapidOCR as OvRapidOCR

                    try:
                        engine = OvRapidOCR(use_cls=False, rec_batch_num=16)
                    except TypeError:
                        engine = OvRapidOCR()
                    return engine, "rapidocr-openvino", round((time.perf_counter() - t0) * 1000)
                except Exception as exc:
                    errors.append(f"openvino: {exc}")
            elif backend in ("onnxruntime", "onnx"):
                try:
                    from rapidocr_onnxruntime import RapidOCR as OrtRapidOCR

                    try:
                        engine = OrtRapidOCR(
                            intra_op_num_threads=OCR_THREADS,
                            inter_op_num_threads=1,
                            use_cls=False,
                            rec_batch_num=16,
                        )
                    except TypeError:
                        engine = OrtRapidOCR()
                    return engine, "rapidocr-onnx", round((time.perf_counter() - t0) * 1000)
                except Exception as exc:
                    errors.append(f"onnxruntime: {exc}")

    raise RuntimeError(f"Failed to initialize RapidOCR ({'; '.join(errors)})")


def run_ocr(engine, backend_name, image_path):
    t0 = time.perf_counter()
    with Image.open(image_path) as im:
        orig_w, orig_h = im.size
        img_rgb = im.convert("RGB")
        pixels = orig_w * orig_h
        if pixels > MAX_PIXELS:
            scale = math.sqrt(MAX_PIXELS / float(pixels))
            new_w = max(32, int(round(orig_w * scale)))
            new_h = max(32, int(round(orig_h * scale)))
            img_for_ocr = img_rgb.resize((new_w, new_h), Image.Resampling.BILINEAR)
            ocr_w, ocr_h = new_w, new_h
        else:
            img_for_ocr = img_rgb
            ocr_w, ocr_h = orig_w, orig_h

    try:
        result, elapse = engine(img_for_ocr, use_cls=False)
    except TypeError:
        result, elapse = engine(img_for_ocr)

    boxes = []
    if result:
        for item in result:
            pts, text, conf = item
            text = (text or "").strip()
            if not text:
                continue
            xs = [p[0] for p in pts]
            ys = [p[1] for p in pts]
            min_x, max_x = max(0.0, min(xs)), min(float(ocr_w), max(xs))
            min_y, max_y = max(0.0, min(ys)), min(float(ocr_h), max(ys))
            bw = max_x - min_x
            bh = max_y - min_y
            if bw <= 0 or bh <= 0:
                continue
            boxes.append({
                "text": text,
                "confidence": float(conf),
                "x": min_x / ocr_w,
                "y": min_y / ocr_h,
                "width": bw / ocr_w,
                "height": bh / ocr_h,
            })

    boxes.sort(key=lambda b: (round(b["y"], 2), b["x"]))
    total_ms = round((time.perf_counter() - t0) * 1000)
    timings = {"totalMs": total_ms}
    if isinstance(elapse, (list, tuple)) and len(elapse) >= 3:
        timings["detMs"] = round(float(elapse[0]) * 1000)
        timings["clsMs"] = round(float(elapse[1]) * 1000)
        timings["recMs"] = round(float(elapse[2]) * 1000)

    return {
        "engine": backend_name,
        "width": orig_w,
        "height": orig_h,
        "ocrWidth": ocr_w,
        "ocrHeight": ocr_h,
        "boxes": boxes,
        "timings": timings,
    }


def run_worker():
    engine, backend_name, init_ms = init_engine()
    sys.stdout.write(json.dumps({"ready": True, "engine": backend_name, "initMs": init_ms}) + "\n")
    sys.stdout.flush()

    for raw_line in sys.stdin:
        line = raw_line.strip()
        if not line:
            continue
        req_id = None
        try:
            payload = json.loads(line)
            req_id = payload.get("id")
            image_path = payload.get("imagePath")
            if not image_path:
                raise ValueError("Missing imagePath")
            with contextlib.redirect_stdout(sys.stderr):
                result = run_ocr(engine, backend_name, image_path)
            resp = {"id": req_id, "ok": True, **result}
        except Exception as exc:
            resp = {"id": req_id, "ok": False, "error": str(exc)}
        sys.stdout.write(json.dumps(resp, ensure_ascii=False) + "\n")
        sys.stdout.flush()


def main():
    if len(sys.argv) >= 2 and sys.argv[1] == "--worker":
        run_worker()
        return

    if len(sys.argv) < 2:
        sys.stderr.write("Usage: rapidocr_ocr.py <image_path> | --worker\n")
        sys.exit(1)

    engine, backend_name, _ = init_engine()
    with contextlib.redirect_stdout(sys.stderr):
        result = run_ocr(engine, backend_name, sys.argv[1])
    print(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()
