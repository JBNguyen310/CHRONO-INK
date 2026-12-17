# CHRONO INK — Mực Thời Gian

Game giải đố đi cảnh vòng lặp thời gian (HTML5 Canvas, 1 file duy nhất). Trọn bộ: Lời Mở Đầu → Trang I–V → Ending.

- `index.html` — **bản chơi**, 1 file tự chứa (ảnh đã nhúng base64). Mở trực tiếp bằng trình duyệt.
- `src/chrono-ink.html` — mã nguồn để chỉnh sửa (ảnh để dạng placeholder `__ASSET_*__`).
- `assets/` — 4 sprite sheet gốc: Zero, Bóng Ma, tileset, và bảng cạm bẫy mở rộng `traps2.webp`. Màn 2 dùng ống thác mực, Màn 3 dùng tháp pháo laser, Màn 4 dùng bánh răng, quả cầu xích và quái Glitch, Màn 5 dùng quạt gió ở ảnh này.
- `tools/build.py` — đóng gói `src` + `assets` → `index.html`: `python3 tools/build.py`
- `tools/verify-level1.js` — bot Playwright tự chơi hết Trang I. Nó thử các đường gian lận, chỗ kẹt cũ và mạch truyện, rồi đi tiếp vào Trang II.
- `tools/verify-level2.js` — bot Playwright tự chơi hết Trang II và thử các đường gian lận:
  - leo tường bằng 1 bóng, hoặc bằng 2 bóng đứng chồng;
  - qua thác mà không chặn, thử ở mọi pha của chu kỳ;
  - lên gờ nút mà không dùng bập bênh;
  - tự giữ nút rồi chạy ra cửa.

  Bot cũng đo độ lệch cho phép khi bấm R ở đỉnh cú nhảy.
- `tools/verify-level3.js` — bot Playwright tự chơi hết Trang III (3 khu vực, 4 bóng) và thử các đường gian lận:
  - lên thang máy một mình, lao qua laser hành lang, đi qua màn laser khi không ai đứng B1;
  - leo tháp phải khi không giữ cần gạt, đứng chờ trên gờ E1 lúc gai thò ra;
  - giẫm N1 rồi tự chạy sang N2;
  - đo cửa sổ đồng bộ (lệch ±0,25 giây thì qua, ±0,4 giây thì trượt);
  - nghịch lý (laser chạm Bóng Ma) và việc tua lại cả thế giới khi bấm R.
- `tools/verify-level4.js` — bot Playwright tự chơi hết Trang IV (4 khu vực, 6 bóng) và thử các đường gian lận:
  - đi thẳng vào bánh răng, chỉ dùng 1 bóng cho 2 cặp; đo thời gian kẹt (đúng 4,000 giây, cắn lại ngay bước hết giờ);
  - chạy tới bệ thủy lực khi không có mồi, nhảy qua quái Glitch, dụ quái ra khỏi hầm;
  - dò pha của 3 quả cầu xích, đi qua cổng T khi không ai giữ S2;
  - lên gờ cao khi không có bóng trên bập bênh, nhảy qua laser đang sáng, mở cửa khi mới có 2 chìa;
  - tua lại cả thế giới đưa quái Glitch về chỗ cũ.
- `tools/verify-level5.js` — bot Playwright tự chơi hết Trang V (không có Bóng Ma vì [R] bị khóa) và cả Ending, rồi thử:
  - nhấn R, thả trôi trong gió không lái, ép vào vách trong gió;
  - đẩy kính từ sàn, nhảy qua laser đang sáng, tới cổng khi mới có 2/3;
  - rơi xuống hố gai, đi vào lồng khi chưa gạt cần, thời điểm mở khóa;
  - các nút CHƠI LẠI TỪ ĐẦU và CHỌN MÀN ở Ending.
- `docs/trang-ii-thiet-ke.md` — thiết kế Trang II đúng như bản đã làm, kèm các con số đã được bot kiểm chứng.
- `docs/trang-iii-thiet-ke.md` — thiết kế Trang III đúng như bản đã làm (bản đồ, lời giải, cửa sổ thời gian).
- `docs/trang-iv-thiet-ke.md` — thiết kế Trang IV đúng như bản đã làm (bánh răng kẹt 4 giây, AI quái Glitch, cửa sổ con lắc).
- `docs/trang-v-thiet-ke.md` — thiết kế Trang V và Ending đúng như bản đã làm (cú lật, luồng gió, tường kính, hợp nhất linh hồn).
- `docs/cot-truyen.md` — cốt truyện gốc (story bible) cho cả 5 trang: các giọng kể, mô-típ, tiến trình gieo mầm cho cú lật ở Trang V.

Điều khiển: A/D hoặc ←/→ di chuyển · W/↑/Space nhảy · R ghi/tua Bóng Ma (bị khóa ở Trang V) · Backspace hồi sinh tại Đèn Ký Ức · M bật/tắt nhạc · Esc tạm dừng.

Chọn trang nhanh để thử: phím **1** sang Trang I, phím **2** sang Trang II, phím **3** sang Trang III, phím **4** sang Trang IV, phím **5** sang Trang V, dùng được ở mọi màn hình. Cũng có thể bấm ô "Trang I–V" ở góc dưới bên phải màn chơi, hoặc góc trên bên phải màn hình tiêu đề.

Phông chữ (giấy phép SIL OFL, nhúng trong file): Grenze Gotisch, EB Garamond — xem `assets/fonts/`.
Âm thanh: tạo bằng WebAudio ngay trong code, không dùng file âm thanh.
