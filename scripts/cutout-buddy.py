"""Cut Buddy out of his white background, so he can stand on coloured shapes.

Only the white that touches the picture's edge is removed (a flood fill from the border),
so his white sneakers and eye highlights stay. The edge is feathered by how white each border pixel is.

    python scripts/cutout-buddy.py wave   ->  public/buddy/wave-cut.png
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

pose = sys.argv[1] if len(sys.argv) > 1 else "wave"
root = Path(__file__).resolve().parent.parent / "public" / "buddy"
src = Image.open(root / f"{pose}.png").convert("RGB")
rgb = np.asarray(src).astype(np.float32)


# how far each pixel is from pure white (0 = white), and how coloured it is
dist = 255 - rgb.min(axis=2)
sat = rgb.max(axis=2) - rgb.min(axis=2)
h, w = dist.shape
yy, xx = np.mgrid[0:h, 0:w]

# his sneakers are white too and touch the background: shield them (ellipses, full-res pixels)
shoes = np.zeros_like(near := dist < 4)
for cx, cy, rx, ry in [(393, 1142, 100, 92), (686, 1134, 134, 92)]:
    shoes |= ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 1

def from_border(mask):
    labels, _ = ndimage.label(mask)
    edge = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    return np.isin(labels, edge[edge != 0])

# the floor shadow: light, grey, joined to the edge, outside the sneakers
pale = from_border(((dist < 70) & (sat < 14) & ~shoes) | near)
bg = from_border(near)
shadow = pale & ~bg

alpha = np.full((h, w), 255.0)
alpha[bg] = 0
alpha[shadow] = np.clip((dist[shadow] - 4) / 70, 0, 1) * 150  # becomes a soft real shadow
# feather the outline by whiteness
rim = ndimage.binary_dilation(pale, iterations=3) & ~pale
alpha[rim] = np.clip((dist[rim] - 4) / 40 * 255, 0, 255)

rgb_out = rgb.copy()
rgb_out[shadow] = (40, 40, 52)
a = Image.fromarray(alpha.astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))
out = Image.fromarray(rgb_out.astype(np.uint8)).convert("RGBA")
out.putalpha(a)
out.save(root / f"{pose}-cut.png", optimize=True)
print("saved", root / f"{pose}-cut.png")
