"""
Turns the store product photos (shot on pure white) into transparent WebP cutouts.
Colour-to-alpha against white: the white background disappears, soft shadows and
the clear case stay see-through, so the products sit inside any card colour.
Run from web/:  python scripts/cutout-store.py
"""
from pathlib import Path
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parent.parent
src, out = root / "assets" / "store-src", root / "public" / "store"
out.mkdir(parents=True, exist_ok=True)

for f in sorted(src.glob("*.png")):
    im = Image.open(f).convert("RGB").resize((720, 720), Image.LANCZOS)
    c = np.asarray(im).astype(np.float32) / 255.0
    # treat near-white (paper noise) as pure white
    c = np.where(c > 0.975, 1.0, c)
    a = (1.0 - c).max(axis=2, keepdims=True)
    a = np.clip(a * 1.04, 0, 1)
    rgb = np.where(a > 0, (c - (1 - a)) / np.maximum(a, 1e-6), 0)
    rgba = np.concatenate([np.clip(rgb, 0, 1), a], axis=2)
    Image.fromarray((rgba * 255).round().astype(np.uint8), "RGBA").save(out / f"{f.stem}.webp", "WEBP", quality=88, method=6)
    print(f.stem, "ok")
