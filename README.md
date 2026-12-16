# CHRONO INK — Mực Thời Gian

A 2D time-loop puzzle platformer (HTML5 Canvas, single file).

- `index.html` — **the game**, a single self-contained file (the images are embedded as base64). Open it directly in a browser.
- `src/chrono-ink.html` — editable source code (image placeholders `__ASSET_*__`).
- `assets/` — the 3 original sprite sheets (Zero, Bóng Ma, tileset).
- `tools/build.py` — packages `src` + `assets` → `index.html`: `python3 tools/build.py`
- `tools/verify-level1.js` — Playwright bot that plays Trang I to the end and tests the cheat paths.

Controls: A/D or ←/→ move · W/↑/Space jump · R record/rewind Bóng Ma · Backspace respawn · Esc pause.
