# CHRONO INK — Mực Thời Gian

Game giải đố đi cảnh vòng lặp thời gian (HTML5 Canvas, 1 file duy nhất).

- `index.html` — **bản chơi**, 1 file tự chứa (ảnh đã nhúng base64). Mở trực tiếp bằng trình duyệt.
- `src/chrono-ink.html` — mã nguồn để chỉnh sửa (ảnh để dạng placeholder `__ASSET_*__`).
- `assets/` — 3 sprite sheet gốc (Zero, Bóng Ma, tileset).
- `tools/build.py` — đóng gói `src` + `assets` → `index.html`: `python3 tools/build.py`
- `tools/verify-level1.js` — bot Playwright tự chơi hết Trang I và thử các đường gian lận.

Điều khiển: A/D hoặc ←/→ di chuyển · W/↑/Space nhảy · R ghi/tua Bóng Ma · Backspace hồi sinh tại Đèn Ký Ức · M bật/tắt nhạc · Esc tạm dừng.

Phông chữ (giấy phép SIL OFL, nhúng trong file): Grenze Gotisch, EB Garamond — xem `assets/fonts/`.
Âm thanh: tạo bằng WebAudio ngay trong code, không dùng file âm thanh.
