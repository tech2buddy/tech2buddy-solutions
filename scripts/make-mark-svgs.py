"""
Writes the static Specs owl mark files from the same geometry as src/components/Mark.tsx (`geo`).
Run from web/:  python scripts/make-mark-svgs.py   (then python scripts/make-icons.py for the PNGs)
"""
from pathlib import Path

EYES = ((20, 30), (44, 30))
R, STROKE, PUPIL_R = 12.5, 6.5, 5.2
REST = (3, -2)  # the curious side-glance
TUFTS = ("M9 14L13.6 18.2", "M55 14L50.4 18.2")
BEAK = "M28.8 46H35.2L32 51Z"

INK, BLUE, AMBER = "#1D1D1F", "#2F5BFF", "#F5A524"
TONES = {
    "tech2buddy-mark.svg": dict(ring=BLUE, eye="#FFFFFF", pupil=INK, beak=AMBER),
    "tech2buddy-mark-white.svg": dict(ring="#FFFFFF", eye="none", pupil="#FFFFFF", beak=AMBER),
    "tech2buddy-mark-black.svg": dict(ring=INK, eye="none", pupil=INK, beak=INK),
}


def mark(t, transform=""):
    g = [f'<g{f" transform={chr(34)}{transform}{chr(34)}" if transform else ""}>']
    for cx, cy in EYES:  # eye fills first, rings over them so the bridge fuses cleanly
        if t["eye"] != "none":
            g.append(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="{t["eye"]}"/>')
    for cx, cy in EYES:
        g.append(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="{t["ring"]}" stroke-width="{STROKE}"/>')
    for d in TUFTS:
        g.append(f'<path d="{d}" stroke="{t["ring"]}" stroke-width="{STROKE}" stroke-linecap="round"/>')
    for cx, cy in EYES:
        g.append(f'<circle cx="{cx + REST[0]}" cy="{cy + REST[1]}" r="{PUPIL_R}" fill="{t["pupil"]}"/>')
    g.append(f'<path d="{BEAK}" fill="{t["beak"]}"/>')
    g.append("</g>")
    return "".join(g)


def svg(body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="Tech2Buddy">{body}</svg>\n'


root = Path(__file__).resolve().parent.parent
brand = root / "public" / "brand"
for name, t in TONES.items():
    (brand / name).write_text(svg(mark(t)), encoding="utf-8")

# Favicon: the full-colour owl, as it appears on the site
(root / "src" / "app" / "icon.svg").write_text(svg(mark(TONES["tech2buddy-mark.svg"])), encoding="utf-8")

# App icon: white owl on a Buddy Blue squircle (same placement as make-icons.py)
white = dict(ring="#FFFFFF", eye="none", pupil="#FFFFFF", beak=AMBER)
app = f'<rect width="64" height="64" rx="14.5" fill="{BLUE}"/>' + mark(white, "translate(8.5 9) scale(0.735)")
(brand / "tech2buddy-app-icon.svg").write_text(svg(app), encoding="utf-8")
print("mark SVGs written")
