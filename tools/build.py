#!/usr/bin/env python3
"""Build one self-contained HTML file: embeds assets/*.webp and the fonts as base64."""
import base64, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / "src" / "chrono-ink.html").read_text(encoding="utf-8")
b64 = lambda p: base64.b64encode(p.read_bytes()).decode("ascii")

for key, name in (("ZERO", "zero"), ("GHOST", "ghost"), ("TILES", "tiles"), ("TRAPS", "traps2")):
    src = src.replace(f'"__ASSET_{key}__"', f'"data:image/webp;base64,{b64(root / "assets" / f"{name}.webp")}"')

RANGES = {
    "latin": "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
    "vietnamese": "U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB",
}
FACES = [("Grenze Gotisch", "grenze-gotisch", w, "normal") for w in (600, 800)] + \
        [("EB Garamond", "eb-garamond", w, st) for w, st in ((400, "normal"), (400, "italic"), (700, "normal"))]
css = []
fonts = root / "assets" / "fonts"
for family, slug, weight, style in FACES:
    for subset, rng in RANGES.items():
        f = fonts / f"{slug}-{subset}-{weight}-{style}.woff2"
        css.append(f"@font-face{{font-family:'{family}';font-style:{style};font-weight:{weight};font-display:swap;"
                   f"src:url(data:font/woff2;base64,{b64(f)}) format('woff2');unicode-range:{rng};}}")
src = src.replace("/*__FONTS__*/", "\n".join(css))

out = root / "index.html"
out.write_text(src, encoding="utf-8")
print(f"wrote {out} ({out.stat().st_size/1024:.0f} KB)")
