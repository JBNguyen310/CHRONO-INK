#!/usr/bin/env python3
"""Build a single self-contained HTML file: embeds assets/*.webp as base64 data URIs."""
import base64, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / "src" / "chrono-ink.html").read_text(encoding="utf-8")
for key, name in (("ZERO", "zero"), ("GHOST", "ghost"), ("TILES", "tiles")):
    data = base64.b64encode((root / "assets" / f"{name}.webp").read_bytes()).decode("ascii")
    src = src.replace(f'"__ASSET_{key}__"', f'"data:image/webp;base64,{data}"')
out = root / "index.html"
out.write_text(src, encoding="utf-8")
print(f"wrote {out} ({out.stat().st_size/1024:.0f} KB)")
