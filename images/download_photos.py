#!/usr/bin/env python3
"""Завантажує стокові фото зі сторінок Unsplash у images/_originals/ і готує їх до сайту.

Запуск (на вашому комп'ютері, де є доступ до інтернету):
    pip install pillow
    python3 images/download_photos.py                    # лише фото з підтвердженою ліцензією
    python3 images/download_photos.py --include-unverified   # ще й ті, де ліцензію треба перевірити самому

Скрипт: качає оригінали → перевіряє, що це зображення → зберігає як images/_originals/<слот>.jpg →
запускає prepare_images.py. Слоти без фото лишаються заглушками. Те, що не вдалося, виводиться у звіті.
Ліцензія Unsplash: https://unsplash.com/license (безкоштовне використання; атрибуція бажана).
"""
import argparse, io, subprocess, sys, urllib.request
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent
ORIG = ROOT / "_originals"
# слот: (id фото на Unsplash, автор, ліцензію підтверджено на сторінці?)
PHOTOS = {
    "hero":      ("BBGyxhtPpC0", "Redd Francisco", True),
    "about-2":   ("dU6eE_j2My8", "Joshua Lawrence", True),
    "services":  ("P0llk_dL7DE", "Hair Spies", True),
    "gallery-1": ("PDDvMlScofU", "Redd Francisco", True),
    "gallery-4": ("Xw1NnubpdPY", "—", True),
    "about-1":   ("k6RsU8om2UE", "František Čaník", False),
    "gallery-2": ("ydd_DCROCTA", "Hair Spies", False),
    "gallery-3": ("I2qtMgu8IJA", "Adam Sherez", False),
}
URL = "https://unsplash.com/photos/{id}/download?force=true&w=2400"

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (portfolio-demo downloader)"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.read()

def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--include-unverified", action="store_true", help="качати й фото, ліцензію яких треба перевірити вручну")
    ap.add_argument("--no-prepare", action="store_true", help="лише завантажити, не запускати prepare_images.py")
    args = ap.parse_args(argv)
    ORIG.mkdir(exist_ok=True)
    ok, failed, skipped = [], [], []
    for slot, (pid, author, verified) in PHOTOS.items():
        if not verified and not args.include_unverified:
            skipped.append(slot); continue
        target = ORIG / f"{slot}.jpg"
        if any((ORIG / f"{slot}.{e}").exists() for e in ("jpg", "jpeg", "png", "webp")):
            ok.append(f"{slot} (вже є)"); continue
        try:
            data = fetch(URL.format(id=pid))
            im = Image.open(io.BytesIO(data)); im.verify()
            im = Image.open(io.BytesIO(data))
            if min(im.size) < 600:
                raise ValueError(f"замале зображення {im.size}")
            im.convert("RGB").save(target, "JPEG", quality=92)
            ok.append(f"{slot} ← {pid} ({author})")
        except Exception as e:
            failed.append(f"{slot} ({pid}): {type(e).__name__}: {e}")
    print("Завантажено:", *ok, sep="\n  ") if ok else print("Нічого не завантажено.")
    if failed: print("НЕ вдалося:", *failed, sep="\n  ")
    if skipped: print("Пропущено (ліцензію треба підтвердити; запустіть з --include-unverified):", ", ".join(skipped))
    print("Без кандидатів (лишаються заглушками): gallery-5, gallery-6, gallery-7, master-1 … master-4")
    if ok and not args.no_prepare:
        subprocess.run([sys.executable, str(ROOT / "prepare_images.py")], check=False)
    return 1 if failed else 0

if __name__ == "__main__":
    sys.exit(main())
