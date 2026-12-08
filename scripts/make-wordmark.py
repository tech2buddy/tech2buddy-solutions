"""
Builds the Tech2Buddy owl-eye wordmark ("Option A") as outlined SVG files.

The letters are the real Bricolage Grotesque outlines (semibold, 96pt optical size), turned into paths so
the files work anywhere, with no font needed. The dd are drawn with the same geometry as
src/components/EyeWordmark.tsx, so the downloads match the site exactly.

Usage (from web/):  python scripts/make-wordmark.py <path-to-Bricolage-woff2-or-ttf>
The woff2 next/font downloads lives in .next/static/media (the one whose name table says Bricolage).
"""
import subprocess
import sys
import types
from pathlib import Path

# fontTools needs `brotli` to read WOFF2. If it isn't installed, borrow Node's built-in brotli.
try:
    import brotli  # noqa: F401
except ImportError:
    shim = types.ModuleType("brotli")
    js = "const z=require('zlib');const c=[];process.stdin.on('data',d=>c.push(d)).on('end',()=>process.stdout.write(z.brotliDecompressSync(Buffer.concat(c))))"
    shim.decompress = lambda data: subprocess.run(["node", "-e", js], input=data, capture_output=True, check=True).stdout
    shim.error = Exception
    sys.modules["brotli"] = shim

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

TRACKING = -45  # -0.045em, as on the site
# Eye "d" geometry (1000 units/em), mirrored from EyeWordmark.tsx
ADV, ASC, STEM = 640, 703, 104
STEM_X = ADV - 30 - STEM
R, RING = 270, 92
CX, CY = STEM_X + 24 - R, -266
PUPIL, GAZE = 96, (48, -32)
KERN = -20

INK, BLUE = "#1d1d1f", "#2F5BFF"
TONES = {
    "": dict(text=INK, two=INK, two_op=0.25, ring=BLUE, stem=INK, white="#FFFFFF", pupil=INK),
    "-white": dict(text="#FFFFFF", two="#FFFFFF", two_op=0.35, ring=BLUE, stem="#FFFFFF", white=INK, pupil="#FFFFFF"),
    "-mono": dict(text=INK, two=INK, two_op=0.25, ring=INK, stem=INK, white="none", pupil=INK),
}


def main(src: str):
    font = TTFont(src)
    if "fvar" in font:
        font = instantiateVariableFont(font, {"wght": 600, "opsz": 96})
    gs, cmap, hmtx = font.getGlyphSet(), font.getBestCmap(), font["hmtx"]

    def glyph(ch, x):
        name = cmap[ord(ch)]
        pen = SVGPathPen(gs)
        gs[name].draw(TransformPen(pen, (1, 0, 0, -1, x, 0)))  # font y-up -> SVG y-down
        return pen.getCommands(), hmtx[name][0]

    parts, x = [], 0
    for ch in "Tech2Bu":
        d, adv = glyph(ch, x)
        parts.append(("two" if ch == "2" else "text", d))
        x += adv + TRACKING
    eyes = [x, x + ADV + KERN]
    x = eyes[1] + ADV + KERN
    d, adv = glyph("y", x)
    parts.append(("text", d))
    width = x + adv

    top, bottom = -ASC - 20, 200  # room for the y's descender
    out = Path(__file__).resolve().parent.parent / "public" / "brand"
    for suffix, t in TONES.items():
        svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 {top} {width + 40} {bottom - top}" role="img" aria-label="Tech2Buddy">']
        for kind, d in parts:
            op = f' fill-opacity="{t["two_op"]}"' if kind == "two" else ""
            svg.append(f'<path d="{d}" fill="{t[kind]}"{op}/>')
        for ex in eyes:
            svg.append(f'<circle cx="{ex + CX}" cy="{CY}" r="{R - RING / 2}" fill="{t["white"]}" stroke="{t["ring"]}" stroke-width="{RING}"/>')
            svg.append(f'<rect x="{ex + STEM_X}" y="{-ASC}" width="{STEM}" height="{ASC}" fill="{t["stem"]}"/>')
            svg.append(f'<circle cx="{ex + CX + GAZE[0]}" cy="{CY + GAZE[1]}" r="{PUPIL}" fill="{t["pupil"]}"/>')
        svg.append("</svg>")
        path = out / f"tech2buddy-wordmark{suffix}.svg"
        path.write_text("\n".join(svg), encoding="utf-8")
        print("wrote", path.name, f"({width:.0f} x {bottom - top} units)")


if __name__ == "__main__":
    main(sys.argv[1])
