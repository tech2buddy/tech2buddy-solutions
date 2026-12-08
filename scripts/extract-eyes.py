"""Cut Buddy's eyes into layers so they can track the cursor and blink.

For each pose it writes public/buddy/eyes/<pose>/:
  eN-ball.png     the eyeball (sclera, iris painted out), alpha = eye shape
  eN-iris.png     the iris + pupil + highlight, alpha = iris disc
and src/lib/eyes.ts with the geometry (percent of the image).

Run from web/:  python scripts/extract-eyes.py
"""

import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
from scipy.spatial import ConvexHull

LID = 105
POSES = sys.argv[1:] or ["wave", "portrait", "think", "laptop", "parcel"]
OUT = "public/buddy/eyes"


def hsv(a):
    rgb = a / 255.0
    mx, mn = rgb.max(2), rgb.min(2)
    d = mx - mn
    s = np.where(mx > 0, d / np.maximum(mx, 1e-6), 0)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    h = np.zeros_like(mx)
    m = d > 1e-6
    rm = m & (mx == r)
    gm = m & (mx == g) & ~rm
    bm = m & ~rm & ~gm
    h[rm] = (60 * ((g - b)[rm] / d[rm])) % 360
    h[gm] = 60 * ((b - r)[gm] / d[gm]) + 120
    h[bm] = 60 * ((r - g)[bm] / d[bm]) + 240
    return h, s, mx


def hull_mask(shape, ys, xs):
    pts = np.stack([xs, ys], 1)
    hull = ConvexHull(pts)
    poly = [tuple(map(float, pts[v])) for v in hull.vertices]
    im = Image.new("L", (shape[1], shape[0]), 0)
    ImageDraw.Draw(im).polygon(poly, fill=255)
    return np.asarray(im) > 0


def diffuse_fill(img, known, region, iters=4000):
    """Fill region pixels that are not known from known neighbours (normalised diffusion)."""
    v = img.copy()
    w = known.astype(float)
    unknown = region & ~known
    for _ in range(iters):
        acc = np.zeros_like(v)
        wsum = np.zeros(w.shape)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            acc += np.roll(np.roll(v * w[..., None], dy, 0), dx, 1)
            wsum += np.roll(np.roll(w, dy, 0), dx, 1)
        upd = unknown & (wsum > 0)
        v[upd] = acc[upd] / wsum[upd][:, None]
        w = np.where(upd, 1.0, w)
    return v


def process(pose):
    src = Image.open(f"public/buddy/{pose}.png").convert("RGB")
    a = np.asarray(src).astype(float)
    H, W = a.shape[:2]
    h, s, v = hsv(a)
    lum = a.mean(2)

    yy, xx = np.mgrid[0:H, 0:W]
    amber = (h > 22) & (h < 52) & (s > 0.45) & (v > 0.35)

    # 1. eyes = regions enclosed by the dark lid ring (top half only)
    ring = lum < LID
    ring[int(H * 0.6):] = False
    lab, k = ndimage.label(ring)
    objs = ndimage.find_objects(lab)
    cands = []
    for i in range(1, k + 1):
        sl = objs[i - 1]
        if (sl[0].stop - sl[0].start) * (sl[1].stop - sl[1].start) < 2500:
            continue
        sl = (slice(max(0, sl[0].start - 6), sl[0].stop + 6), slice(max(0, sl[1].start - 6), sl[1].stop + 6))
        c = lab[sl] == i
        n = c.sum()
        if n < 400:
            continue
        f = ndimage.binary_fill_holes(c)
        if f.sum() < n * 1.8:
            f = ndimage.binary_fill_holes(ndimage.binary_closing(c, iterations=4))
        comp = np.zeros((H, W), bool); comp[sl] = c
        filled = np.zeros((H, W), bool); filled[sl] = f
        inner = filled & ~comp
        if inner.sum() < 1500:
            continue
        # an eye encloses white sclera and amber iris
        white = (inner & (s < 0.18) & (v > 0.6)).sum() / inner.sum()
        amb = (inner & amber).sum() / inner.sum()
        if white < 0.12 or amb < 0.05:
            continue
        cands.append((filled.sum(), filled, comp))
    cands = sorted(cands, key=lambda t: -t[0])[:2]
    if len(cands) < 2:
        print(pose, "could not find two eyes", len(cands))
        return None

    irises = []
    for _, filled, comp in cands:
        # 2. iris = the non-white disc inside the eye; a disc opening strips the thin lid edge
        R = np.sqrt(filled.sum() / np.pi)
        sy, sx = ndimage.find_objects(filled.astype(int))[0]
        sy = slice(max(0, sy.start - 4), sy.stop + 4); sx = slice(max(0, sx.start - 4), sx.stop + 4)
        f = filled[sy, sx]
        nonwhite = f & ~((s[sy, sx] < 0.2) & (v[sy, sx] > 0.55))
        holes = ndimage.binary_fill_holes(nonwhite) & ~nonwhite
        hl, hn = ndimage.label(holes)
        if hn:
            hs = ndimage.sum(holes, hl, range(1, hn + 1))
            small = np.isin(hl, np.nonzero(hs < f.sum() * 0.08)[0] + 1)
            nonwhite = nonwhite | small
        rad = max(3, int(R * 0.16))
        k_ = np.hypot(*np.mgrid[-rad:rad + 1, -rad:rad + 1]) <= rad
        op = ndimage.binary_opening(nonwhite, structure=k_)
        lb, nb = ndimage.label(op)
        if nb == 0:
            continue
        op = lb == (np.argmax(ndimage.sum(op, lb, range(1, nb + 1))) + 1)
        ys, xs = np.nonzero(op)
        cy, cx = ys.mean(), xs.mean()
        r = 0
        for _ in range(4):
            ang = np.arctan2(ys - cy, xs - cx)
            dist = np.hypot(ys - cy, xs - cx)
            bins = ((ang + np.pi) / (2 * np.pi) * 72).astype(int) % 72
            py, px = [], []
            for b in range(72):
                m = bins == b
                if m.sum() < 3:
                    continue
                j = np.argmax(np.where(m, dist, -1))
                py.append(ys[j]); px.append(xs[j])
            py, px = np.array(py, float), np.array(px, float)
            A = np.stack([px, py, np.ones_like(px)], 1)
            bvec = px ** 2 + py ** 2
            if r:
                keep = np.abs(np.hypot(py - cy, px - cx) - r) < r * 0.06
                if keep.sum() > 12:
                    A, bvec = A[keep], bvec[keep]
            sol, *_ = np.linalg.lstsq(A, bvec, rcond=None)
            cx, cy = sol[0] / 2, sol[1] / 2
            r = np.sqrt(max(sol[2] + cx ** 2 + cy ** 2, 1))
        cx += sx.start; cy += sy.start
        print(pose, "eye R=%.0f iris r=%.0f" % (R, r))
        disc = (yy - cy) ** 2 + (xx - cx) ** 2 <= (r + 3) ** 2
        # 3. eyeball = enclosed interior (sclera + iris), lid ring excluded
        eye = (filled & ~comp) | (disc & filled)
        eye = ndimage.binary_fill_holes(eye)
        eye = ndimage.binary_opening(eye, iterations=2)
        lab3, k3 = ndimage.label(eye)
        if k3 > 1:
            sizes = ndimage.sum(eye, lab3, range(1, k3 + 1))
            eye = lab3 == (np.argmax(sizes) + 1)
        irises.append((cx, disc, cx, cy, r, eye))

    eyes = []
    os.makedirs(f"{OUT}/{pose}", exist_ok=True)
    for idx, (_, disc, cx, cy, r, eye) in enumerate(sorted(irises, key=lambda t: t[0])):

        y0, y1 = np.nonzero(eye.any(1))[0][[0, -1]]
        x0, x1 = np.nonzero(eye.any(0))[0][[0, -1]]
        pad = 6
        y0, x0 = max(0, y0 - pad), max(0, x0 - pad)
        y1, x1 = min(H, y1 + pad + 1), min(W, x1 + pad + 1)

        crop = a[y0:y1, x0:x1]
        e = eye[y0:y1, x0:x1]
        d = ndimage.binary_dilation(disc, iterations=7)[y0:y1, x0:x1] & e
        sclera_known = e & ~d
        ball = diffuse_fill(crop, sclera_known, e)
        ball[~e] = crop[~e]

        # eye-shape alpha, slightly grown and feathered so the edge melts into the lid ring
        ea = Image.fromarray((ndimage.binary_dilation(e, iterations=1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
        Image.fromarray(np.dstack([ball.clip(0, 255).astype(np.uint8), np.asarray(ea)])).save(f"{OUT}/{pose}/e{idx}-ball.png")

        # iris layer
        ia = Image.fromarray(((disc & ndimage.binary_erosion(eye, iterations=3))[y0:y1, x0:x1] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
        Image.fromarray(np.dstack([crop.astype(np.uint8), np.asarray(ia)])).save(f"{OUT}/{pose}/e{idx}-iris.png")

        ring = ndimage.binary_dilation(eye, iterations=16) & ~ndimage.binary_dilation(eye, iterations=7)
        sel = ring & (v > 0.55)
        lid = np.median(a[sel], axis=0) if sel.any() else np.array([235, 222, 205.0])
        eyes.append({
            "x": x0 / W * 100, "y": y0 / H * 100, "w": (x1 - x0) / W * 100, "h": (y1 - y0) / H * 100,
            "r": float(r / (x1 - x0)),  # iris radius relative to the eye box width
            "lid": "#%02x%02x%02x" % tuple(int(c) for c in lid),
        })

    return eyes


geo = {}
for p in POSES:
    g = process(p)
    if g:
        geo[p] = g
        print(p, json.dumps(g))

with open("src/lib/eyes.ts", "w") as f:
    f.write("// Generated by scripts/extract-eyes.py. Eye boxes are percentages of the render.\n")
    f.write("export type EyeBox = { x: number; y: number; w: number; h: number; r: number; lid: string };\n")
    f.write("export const eyes: Record<string, EyeBox[]> = " + json.dumps(geo, indent=2) + ";\n")
