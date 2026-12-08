"""Render the Tech2Buddy app icon (white Specs mark on Buddy Blue) to PNG. Run from web/."""
import numpy as np
from PIL import Image, ImageDraw

TUFTS = (((9, 14), (13.6, 18.2)), ((55, 14), (50.4, 18.2)))


def icon(n0):
    s4 = 4
    n = n0 * s4
    k = n / 64
    bg = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    ImageDraw.Draw(bg).rounded_rectangle([0, 0, n - 1, n - 1], radius=int(14.5 * k), fill="#2F5BFF")
    T = lambda x, y: (8.5 * k + x * 0.735 * k, 9 * k + y * 0.735 * k)
    s = 0.735 * k
    m = np.zeros((n, n), np.uint8)
    for cx in (20, 44):
        x, y = T(cx, 30)
        ro, ri = (12.5 + 3.25) * s, (12.5 - 3.25) * s
        ring = Image.new("L", (n, n), 0)
        rd = ImageDraw.Draw(ring)
        rd.ellipse([x - ro, y - ro, x + ro, y + ro], fill=255)
        rd.ellipse([x - ri, y - ri, x + ri, y + ri], fill=0)
        m = np.maximum(m, np.asarray(ring))
    mask = Image.fromarray(m)
    md = ImageDraw.Draw(mask)
    for a, b in TUFTS:
        p, q = T(*a), T(*b)
        md.line([p, q], fill=255, width=int(6.5 * s))
        for c in (p, q):
            md.ellipse([c[0] - 3.25 * s, c[1] - 3.25 * s, c[0] + 3.25 * s, c[1] + 3.25 * s], fill=255)
    for cx in (23, 47):
        x, y = T(cx, 28)
        r = 5.2 * s
        md.ellipse([x - r, y - r, x + r, y + r], fill=255)
    bg.paste((255, 255, 255, 255), (0, 0), mask)
    ImageDraw.Draw(bg).polygon([T(28.8, 46), T(35.2, 46), T(32, 51)], fill="#F5A524")
    return bg.resize((n0, n0), Image.LANCZOS)


icon(180).save("src/app/apple-icon.png")
icon(512).save("public/brand/tech2buddy-app-icon-512.png")
print("icons written")
