#!/usr/bin/env python3
"""Готує завантажені фото до розмірів і пропорцій слотів сайту.

Використання:
  1. Скачайте фото зі сторінок із images/PHOTO-CREDITS.md.
  2. Покладіть оригінали в images/_originals/ з іменами слотів:
     hero.jpg, services.jpg, about-1.jpg, about-2.jpg,
     master-1.jpg … master-4.jpg, gallery-1.jpg … gallery-7.jpg
     (підходить .jpg / .jpeg / .png / .webp)
  3. Запустіть:  pip install pillow  &&  python3 prepare_images.py
Скрипт обріже фото по центру під потрібну пропорцію, зменшить і збереже WebP у потрібну папку.
Фокус можна зсунути: FOCUS['master-1'] = (0.5, 0.25) — частка ширини та висоти (0..1).
"""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "_originals"
SLOTS = {  # ім'я: (папка, ширина, висота)
    "hero": ("hero", 1920, 1080), "services": ("services", 1200, 1500),
    "about-1": ("about", 1200, 1500), "about-2": ("about", 900, 1125),
    **{f"master-{i}": ("masters", 900, 1200) for i in range(1, 5)},
    "gallery-1": ("gallery", 1200, 1200),
    **{f"gallery-{i}": ("gallery", 800, 800) for i in range(2, 6)},
    "gallery-6": ("gallery", 1600, 800), "gallery-7": ("gallery", 1600, 800),
}
FOCUS = {"hero": (0.68, 0.40), **{f"master-{i}": (0.5, 0.25) for i in range(1, 5)}}  # решта: по центру

def main():
    SRC.mkdir(exist_ok=True)
    done, missing = [], []
    for name, (folder, w, h) in SLOTS.items():
        src = next((p for ext in ("jpg", "jpeg", "png", "webp") if (p := SRC / f"{name}.{ext}").exists()), None)
        if not src:
            missing.append(name); continue
        im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
        im = ImageOps.fit(im, (w, h), Image.LANCZOS, centering=FOCUS.get(name, (0.5, 0.5)))
        out = ROOT / folder / f"{name}.webp"
        out.parent.mkdir(exist_ok=True)
        im.save(out, "WEBP", quality=80, method=6)
        done.append(f"{folder}/{name}.webp ({out.stat().st_size // 1024} КБ)")
    print("Готово:", *done, sep="\n  ") if done else print("Оригіналів не знайдено у", SRC)
    if missing: print("Немає оригіналів для:", ", ".join(missing))

if __name__ == "__main__":
    main()
