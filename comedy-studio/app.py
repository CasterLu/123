"""Comedy Studio — generate and edit comedy images."""

from __future__ import annotations

import io
import uuid
from pathlib import Path

from flask import Flask, jsonify, render_template, request, send_file
from PIL import Image
from werkzeug.utils import secure_filename

from comedy import (
    ComfyUIClient,
    ComfyUIError,
    add_emoji_rain,
    add_meme_text,
    add_speech_bubble,
    apply_comedy_filter,
    generate_comedy_card,
    generate_from_prompt,
)

BASE_DIR = Path(__file__).resolve().parent
UPLOAD_DIR = BASE_DIR / "uploads"
OUTPUT_DIR = BASE_DIR / "output"
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp", "gif"}

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 16 * 1024 * 1024

UPLOAD_DIR.mkdir(exist_ok=True)
OUTPUT_DIR.mkdir(exist_ok=True)


def _allowed(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def _load_upload() -> Image.Image:
    if "image" not in request.files:
        raise ValueError("請上傳一張圖片")
    file = request.files["image"]
    if not file.filename:
        raise ValueError("檔名無效")
    if not _allowed(file.filename):
        raise ValueError("支援格式：PNG, JPG, JPEG, WEBP, GIF")
    return Image.open(file.stream)


def _save_result(image: Image.Image, prefix: str) -> str:
    name = f"{prefix}_{uuid.uuid4().hex[:10]}.png"
    path = OUTPUT_DIR / name
    image.save(path, format="PNG")
    return name


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/health")
def health():
    comfy = ComfyUIClient()
    return jsonify(
        {
            "status": "ok",
            "service": "comedy-studio",
            "comfyui": {
                "url": comfy.base_url,
                "available": comfy.is_available(),
            },
        }
    )


@app.get("/api/comfyui/status")
def api_comfyui_status():
    client = ComfyUIClient()
    if not client.is_available():
        return jsonify(
            {
                "ok": False,
                "available": False,
                "url": client.base_url,
                "error": "無法連線本機 ComfyUI，請先啟動 ComfyUI（預設 http://127.0.0.1:8188）",
            }
        )
    try:
        models = client.list_checkpoints()
        default_model = client.resolve_model()
    except ComfyUIError as exc:
        return jsonify({"ok": False, "available": True, "url": client.base_url, "error": str(exc)})
    return jsonify(
        {
            "ok": True,
            "available": True,
            "url": client.base_url,
            "models": models,
            "default_model": default_model,
        }
    )


def _parse_int(value: str | None, default: int) -> int:
    try:
        return int(value) if value else default
    except ValueError:
        return default


def _parse_float(value: str | None, default: float) -> float:
    try:
        return float(value) if value else default
    except ValueError:
        return default


def _comfyui_generate_txt2img():
    prompt = request.form.get("prompt", "").strip()
    if not prompt:
        raise ValueError("請輸入 prompt")
    client = ComfyUIClient()
    if not client.is_available():
        raise ComfyUIError("ComfyUI 未啟動，請在本機先跑起來")
    return client.generate_txt2img(
        prompt=prompt,
        negative_prompt=request.form.get("negative", "").strip() or "blurry, low quality, watermark",
        width=_parse_int(request.form.get("width"), 768),
        height=_parse_int(request.form.get("height"), 768),
        steps=_parse_int(request.form.get("steps"), 24),
        cfg=_parse_float(request.form.get("cfg"), 7.0),
        seed=_parse_int(request.form.get("seed"), None) if request.form.get("seed") else None,
        model=request.form.get("model", "").strip() or None,
    )


@app.post("/api/generate/comfyui/txt2img")
def api_comfyui_txt2img():
    try:
        result = _comfyui_generate_txt2img()
    except (ValueError, ComfyUIError) as exc:
        return jsonify({"ok": False, "error": str(exc)}), 400
    filename = _save_result(result.image, "comfy_txt2img")
    return jsonify(
        {
            "ok": True,
            "filename": filename,
            "url": f"/output/{filename}",
            "seed": result.seed,
            "model": result.model,
        }
    )


@app.post("/api/generate/comfyui/img2img")
def api_comfyui_img2img():
    try:
        image = _load_upload()
        prompt = request.form.get("prompt", "").strip()
        if not prompt:
            raise ValueError("請輸入 prompt")
        client = ComfyUIClient()
        if not client.is_available():
            raise ComfyUIError("ComfyUI 未啟動，請在本機先跑起來")
        result = client.generate_img2img(
            image=image,
            prompt=prompt,
            negative_prompt=request.form.get("negative", "").strip() or "blurry, low quality, watermark",
            denoise=_parse_float(request.form.get("denoise"), 0.65),
            steps=_parse_int(request.form.get("steps"), 24),
            cfg=_parse_float(request.form.get("cfg"), 7.0),
            seed=_parse_int(request.form.get("seed"), None) if request.form.get("seed") else None,
            model=request.form.get("model", "").strip() or None,
        )
    except (ValueError, ComfyUIError) as exc:
        return jsonify({"ok": False, "error": str(exc)}), 400
    filename = _save_result(result.image, "comfy_img2img")
    return jsonify(
        {
            "ok": True,
            "filename": filename,
            "url": f"/output/{filename}",
            "seed": result.seed,
            "model": result.model,
        }
    )


@app.post("/api/generate/card")
def api_generate_card():
    setup = request.form.get("setup", "").strip() or None
    punchline = request.form.get("punchline", "").strip() or None
    image = generate_comedy_card(setup=setup, punchline=punchline)
    filename = _save_result(image, "card")
    return jsonify({"ok": True, "filename": filename, "url": f"/output/{filename}"})


@app.post("/api/generate/prompt")
def api_generate_prompt():
    prompt = request.form.get("prompt", "").strip()
    if not prompt:
        return jsonify({"ok": False, "error": "請輸入喜劇 prompt"}), 400
    image = generate_from_prompt(prompt)
    filename = _save_result(image, "prompt")
    return jsonify({"ok": True, "filename": filename, "url": f"/output/{filename}"})


@app.post("/api/edit/meme")
def api_edit_meme():
    try:
        image = _load_upload()
    except ValueError as exc:
        return jsonify({"ok": False, "error": str(exc)}), 400
    top = request.form.get("top", "")
    bottom = request.form.get("bottom", "")
    result = add_meme_text(image, top=top, bottom=bottom)
    filename = _save_result(result, "meme")
    return jsonify({"ok": True, "filename": filename, "url": f"/output/{filename}"})


@app.post("/api/edit/filter")
def api_edit_filter():
    try:
        image = _load_upload()
    except ValueError as exc:
        return jsonify({"ok": False, "error": str(exc)}), 400
    style = request.form.get("style", "cartoon")
    result = apply_comedy_filter(image, style=style)
    filename = _save_result(result, "filter")
    return jsonify({"ok": True, "filename": filename, "url": f"/output/{filename}"})


@app.post("/api/edit/bubble")
def api_edit_bubble():
    try:
        image = _load_upload()
    except ValueError as exc:
        return jsonify({"ok": False, "error": str(exc)}), 400
    text = request.form.get("text", "").strip() or "這也太好笑了吧！"
    result = add_speech_bubble(image, text=text)
    filename = _save_result(result, "bubble")
    return jsonify({"ok": True, "filename": filename, "url": f"/output/{filename}"})


@app.post("/api/edit/emoji-rain")
def api_edit_emoji_rain():
    try:
        image = _load_upload()
    except ValueError as exc:
        return jsonify({"ok": False, "error": str(exc)}), 400
    result = add_emoji_rain(image)
    filename = _save_result(result, "emoji")
    return jsonify({"ok": True, "filename": filename, "url": f"/output/{filename}"})


@app.get("/output/<path:filename>")
def serve_output(filename: str):
    safe = secure_filename(filename)
    path = OUTPUT_DIR / safe
    if not path.exists():
        return jsonify({"error": "not found"}), 404
    return send_file(path, mimetype="image/png")


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5050, debug=True)
