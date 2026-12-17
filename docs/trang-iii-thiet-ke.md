# Trang III — Điệu Vũ Nghịch Lý (thiết kế đã làm)

Ảnh concept gốc: `docs/concept/trang3-concept.webp`.
Câu mở trang (hiện kiểu máy đánh chữ): *"Khi hai bản thể nhảy cùng một nhịp... bức tường ngăn cách sẽ sụp đổ."*

Mọi con số dưới đây đã được `tools/verify-level3.js` kiểm chứng: chơi hết màn trong 48,2 giây, dùng 4 bóng, 0 lần chết.

## Bản đồ 3200 × 1400 (camera bám theo Zero)

- **Tháp Trái** (x 40–1200): sàn đáy y 1320, tầng giữa y 840, tầng trên y 640, đỉnh y 240.
- **Vực giữa** (x 1200–2000):
  - Đáy vực đầy gai đỏ.
  - **Cột kính** dọc ở x 1580–1620.
  - Lối đi hẹp (catwalk) ở y 640, đi qua một cửa kính.
  - **Cầu trên đỉnh** ở y 240, có cửa ra ở giữa.
- **Tháp Phải** (x 2000–3160):
  - Khối đế đặc.
  - Hành lang ở y 600.
  - Giếng đứng, với gờ E1 ở x 2680–2760, y 480.
  - Đỉnh ở y 240. Bệ N2 cao hơn một bậc, ở y 160.

## Cạm bẫy

- **Laser.** Dùng sprite tháp pháo ở hàng 2, cột 2 của `assets/traps2.webp`. Tia màu đỏ #E63946 và dừng ở khối đặc đầu tiên nó gặp. Có 3 kiểu:
  - Chu kỳ: sáng 2 giây, tắt 1,5 giây. Rung báo trước 0,45 giây.
  - Liên tục: chỉ tắt khi có điều kiện, ví dụ Z2 tắt khi B1 được nhấn.
  - Treo trên giàn: C1 và C2 trên cầu, lệch pha nhau.
- **Gai tường thò thụt.** Thò ra 1,5 giây, thụt vào 1,5 giây, dài 84 px.
  - Mất 0,12 giây để thò ra hoặc thụt vào.
  - Chỉ gây chết khi thò quá 35 %.
  - Kêu lạch cạch báo trước 0,35 giây.
- **Nghịch lý.** Nếu tia laser chạm vào Bóng Ma đang phát lại, **Zero chết** và hồi sinh ở Đèn Ký Ức.
- **Tua cả thế giới.** Khi bấm R để tua, đồng hồ cạm bẫy, nút, cần gạt, cửa, bệ di động và kính đều quay về đúng lúc bắt đầu ghi. Nhờ vậy bóng phát lại gặp đúng thế giới nó đã thấy.

## Lời giải theo 3 khu vực

1. **Khu 1, Tháp Trái.**
   - Ghi một bóng đứng trên nút A1. Thang máy (x 1000) đưa Zero lên y 920.
   - Lao qua hành lang laser Z1 khi tia tắt. Cửa sổ an toàn: xuất phát 0–0,5 giây sau khi tia tắt.
   - Lên tầng giữa thì gặp Đèn 1. Cửa kính ở catwalk mở.
2. **Khu 2, chéo tháp.**
   - Bóng 1 chạy về giữ **cần gạt G** ở tháp trái. Đây là cần gạt giữ tay, phải có người đứng mới bật. Nó hạ bệ P bên tháp phải xuống y 360.
   - Bóng 2 đứng trên **nút B1** ở tháp phải, làm tắt màn laser Z2.
   - Zero leo giếng: nhảy lên E1, rồi lên P, rồi lên đỉnh, né gai K1 và K2. Cửa sổ nhảy từ E1 sang P rộng khoảng 0,6 giây.
   - Lên đỉnh thì gặp Đèn 2.
3. **Khu 3, Lõi Năng Lượng 0/2.**
   - Ghi một bóng chạy từ đỉnh phải sang đỉnh trái và giẫm N1 vào khoảng giây thứ 4,05 của bản ghi.
   - Tua lại. Zero nhảy lên N2 khi thanh nhịp đếm về 0.
   - Hai lần nhấn phải lệch nhau **≤ 0,3 giây**. Đủ 2/2 thì kính vỡ, lõi sáng và cửa mở.
   - Chạy qua cầu giữa hai lần tia C1/C2. Cửa sổ xuất phát rộng khoảng 1,4 giây.

## Kiểm tra đồng thời

- Mỗi lần nút chuyển từ thả sang nhấn được đóng dấu `downAt = W.clock`. Đồng hồ này chạy theo bước cố định 120 Hz, nên không phụ thuộc FPS.
- Khi cả N1 và N2 cùng được nhấn và `|N1.downAt − N2.downAt| ≤ 0,3 giây`, hai nút đồng bộ. Nếu lệch hơn, màn hình hiện "lệch nhịp X giây".
- **Thanh nhịp (HUD):**
  - Lúc ghi, mỗi lần Zero nhấn nút được đánh dấu vào bản ghi.
  - Khi bóng phát lại, HUD đếm ngược đến lúc bóng giẫm nút và gõ nhịp như máy đếm nhịp.
- Bot đo cửa sổ thực tế: lệch ±0,25 giây thì qua, lệch ±0,4 giây thì trượt.

## Mạch truyện

- Bóng phản chiếu trong vực đi trễ và lật ngược.
- Tiếng thì thầm gọi **"Zero"** khi đi ngang kính.
- 2 mảnh ký ức: *"ta ghét nhìn mình trong gương"*, *"hai nửa trang giấy"*.
- Kính vỡ khi đồng bộ thành công.
- Đoạn chuyển trang gieo mầm cho Trang IV (bánh răng, Glitch).
