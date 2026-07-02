"""Comedy image effects and meme tooling."""

from __future__ import annotations

import random
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps

FONT_PATHS = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
]


def _load_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for path in FONT_PATHS:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def _fit_text(draw: ImageDraw.ImageDraw, text: str, max_width: int, start_size: int = 72):
    size = start_size
    while size > 12:
        font = _load_font(size)
        bbox = draw.textbbox((0, 0), text, font=font, stroke_width=max(2, size // 18))
        width = bbox[2] - bbox[0]
        if width <= max_width:
            return font, bbox
        size -= 4
    font = _load_font(12)
    return font, draw.textbbox((0, 0), text, font=font)


def _draw_outlined_text(
    draw: ImageDraw.ImageDraw,
    xy: tuple[int, int],
    text: str,
    font: ImageFont.ImageFont,
    fill: str = "white",
    stroke_fill: str = "black",
    anchor: str = "mm",
):
    stroke = max(2, font.size // 16) if hasattr(font, "size") else 2
    draw.text(xy, text, font=font, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=stroke_fill)


def add_meme_text(image: Image.Image, top: str = "", bottom: str = "") -> Image.Image:
    img = image.convert("RGBA")
    draw = ImageDraw.Draw(img)
    width, height = img.size

    for text, y_ratio in ((top.strip(), 0.08), (bottom.strip(), 0.92)):
        if not text:
            continue
        font, bbox = _fit_text(draw, text.upper(), int(width * 0.92), start_size=max(28, width // 12))
        text_h = bbox[3] - bbox[1]
        y = int(height * y_ratio)
        if y_ratio < 0.5:
            y = max(text_h // 2 + 8, y)
        else:
            y = min(height - text_h // 2 - 8, y)
        _draw_outlined_text(draw, (width // 2, y), text.upper(), font)

    return img.convert("RGB")


def apply_comedy_filter(image: Image.Image, style: str) -> Image.Image:
    img = image.convert("RGB")

    if style == "cartoon":
        img = img.filter(ImageFilter.EDGE_ENHANCE_MORE)
        img = ImageEnhance.Color(img).enhance(1.6)
        img = ImageEnhance.Contrast(img).enhance(1.25)
    elif style == "vintage":
        img = ImageOps.grayscale(img).convert("RGB")
        img = ImageEnhance.Contrast(img).enhance(1.1)
        sepia = Image.new("RGB", img.size, (112, 66, 20))
        img = Image.blend(img, sepia, 0.35)
    elif style == "neon":
        boosted = ImageEnhance.Color(img).enhance(2.2)
        boosted = ImageEnhance.Brightness(boosted).enhance(1.1)
        edges = img.filter(ImageFilter.FIND_EDGES)
        img = Image.blend(boosted, edges.convert("RGB"), 0.18)
    elif style == "clown":
        img = ImageEnhance.Color(img).enhance(2.0)
        img = ImageEnhance.Sharpness(img).enhance(2.0)
        draw = ImageDraw.Draw(img)
        w, h = img.size
        draw.ellipse((w * 0.35, h * 0.18, w * 0.65, h * 0.42), fill=(255, 40, 40))
        draw.ellipse((w * 0.42, h * 0.24, w * 0.48, h * 0.30), fill="white")
        draw.ellipse((w * 0.52, h * 0.24, w * 0.58, h * 0.30), fill="white")
        draw.ellipse((w * 0.44, h * 0.26, w * 0.46, h * 0.28), fill="black")
        draw.ellipse((w * 0.54, h * 0.26, w * 0.56, h * 0.28), fill="black")
    else:
        img = ImageEnhance.Color(img).enhance(1.3)

    return img


def add_speech_bubble(image: Image.Image, text: str) -> Image.Image:
    img = image.convert("RGBA")
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    w, h = img.size

    bubble_w = int(w * 0.72)
    bubble_h = int(h * 0.22)
    x0 = (w - bubble_w) // 2
    y0 = int(h * 0.06)
    x1 = x0 + bubble_w
    y1 = y0 + bubble_h

    draw.rounded_rectangle((x0, y0, x1, y1), radius=24, fill=(255, 255, 255, 235), outline=(20, 20, 20, 255), width=4)
    tail = [(x0 + bubble_w // 3, y1), (x0 + bubble_w // 3 - 20, y1 + 35), (x0 + bubble_w // 3 + 30, y1)]
    draw.polygon(tail, fill=(255, 255, 255, 235), outline=(20, 20, 20, 255))

    font, _ = _fit_text(draw, text, bubble_w - 40, start_size=max(24, bubble_w // 14))
    wrapped = _wrap_text(text, font, bubble_w - 40, draw)
    text_y = y0 + (bubble_h - len(wrapped) * (font.size + 6)) // 2 + font.size // 2
    for line in wrapped:
        _draw_outlined_text(draw, (w // 2, text_y), line, font, fill="#111", stroke_fill="white", anchor="mm")
        text_y += font.size + 6

    return Image.alpha_composite(img, overlay).convert("RGB")


def _wrap_text(text: str, font: ImageFont.ImageFont, max_width: int, draw: ImageDraw.ImageDraw) -> list[str]:
    words = text.split()
    if not words:
        return [""]
    lines: list[str] = []
    current = words[0]
    for word in words[1:]:
        trial = f"{current} {word}"
        bbox = draw.textbbox((0, 0), trial, font=font)
        if bbox[2] - bbox[0] <= max_width:
            current = trial
        else:
            lines.append(current)
            current = word
    lines.append(current)
    return lines


def add_emoji_rain(image: Image.Image) -> Image.Image:
    img = image.convert("RGBA")
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    emojis = ["😂", "🤣", "😆", "🎭", "🤡", "✨", "💀", "👀"]
    w, h = img.size
    font = _load_font(max(28, min(w, h) // 18))
    random.seed(hash(img.tobytes()) % 2**32)
    for _ in range(18):
        emoji = random.choice(emojis)
        x = random.randint(20, w - 20)
        y = random.randint(20, h - 20)
        draw.text((x, y), emoji, font=font, anchor="mm")
    return Image.alpha_composite(img, overlay).convert("RGB")


def image_to_bytes(image: Image.Image, fmt: str = "PNG") -> bytes:
    buf = BytesIO()
    image.save(buf, format=fmt)
    return buf.getvalue()
