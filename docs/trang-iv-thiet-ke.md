# Trang IV — Lời Nguyền Lặp Lại (thiết kế đã làm)

Trang dài nhất và căng nhất trước cú lật ở Trang V. Nhấn **R** tua lại **cả thế giới**: bánh răng, quái Glitch và bập bênh cũng quay về lúc bắt đầu ghi. Mỗi lần có tối đa 2 Bóng Ma. Bóng Ma hết đoạn ghi sẽ hóa đá và đứng yên thêm 8 giây.

Lời mở màn (gõ chữ): *"Kẻ Xóa Sổ đang ở ngay trang sau. Hắn ghét những kẻ sống sót."*

Ảnh concept: `docs/concept/trang4-concept.webp`. Sprite lấy từ `assets/traps2.webp`: bánh răng gai (hàng 1, cột 1), quả cầu xích gai (hàng 1, cột 2), quái Glitch (hàng 3, cột 2).

## Bản đồ 3600 × 1400 · 4 khu vực · 3 Đèn Ký Ức

| Khu vực | Vị trí | Nội dung | Đèn |
|---|---|---|---|
| 1. Xưởng Bánh Răng | x 40–960, sàn y 1080 | Cặp G1 (x 460) và cặp G2 (x 720) cắn khít lối đi | CP1 (840, 1080) |
| 2. Hầm Mồi Nhử | x 920–1760 | Glitch tuần tra sàn hầm; hố ở x 960–1040 rơi xuống đường hầm cụt; bệ thủy lực x 1560 đưa lên Chìa 1 | CP2 (1732, 680) |
| 3. Hành Lang Xích | x 1760–3120 | Bệ 1 (cần gạt S1), lối đi y 640 với 3 quả cầu xích, nút S2 giữ cổng T, cần gạt S3 nâng bệ 2 lên Chìa 2 | CP3 (3088, 400) |
| 4. Cổng Ba Khóa | x 3120–3560 | Laser L4 (chu kỳ 3,5 giây, sáng 2 giây), bập bênh, gờ M, gờ Chìa 3, cổng sắt GX và cửa teal | — |

## Cơ chế mới

### Bánh răng gai cắn khít
- Mỗi cặp gồm 2 bánh răng bán kính 72, quay liên tục ngược chiều nhau. Vùng chết là dải rộng 1,6 lần bán kính ở kẽ răng.
- Zero chạm vào khi **đang ghi** thì đoạn ghi tự tua lại ngay. Khi không ghi thì chết.
- Bóng Ma đang phát lại mà chạm kẽ răng sẽ **bị kẹt cứng** và bánh răng dừng. Thời gian kẹt là **JAM_TIME = 4,0 giây**, đo bằng đồng hồ bước cố định 1/120 giây. Bot đo được đúng 4,000 giây.
- Trong lúc kẹt có vòng đếm ngược 4.0 → 0 ở kẽ răng, khói và vết mực bắn ra.
- Giây cuối (GEAR_WARN = 1,0 giây) bánh răng rung và kêu lạch cạch để báo trước.
- Hết giờ thì Bóng Ma bị nghiền và kẽ răng lại chết người ngay trong bước đó. Bot đứng trong khe 0,05 giây trước khi hết giờ vẫn sống, đến lúc cắn thì chết.

### Quả cầu xích gai
- Góc lắc là θ = 1,0 · sin(2π(t + lệch pha) / 3,2). Dây dài 160, cầu bán kính 24.
- Ba con lắc ở x 2410 / 2550 / 2690, lệch pha 0 / −0,56 / −1,12 giây, nên chúng lắc nối đuôi nhau như một con sóng.
- Chạm cầu là chết. Cầu đi xuyên qua Bóng Ma.

### Quái Glitch
- Các trạng thái: tuần tra, đuổi, tụ lực dịch chuyển, hồi sức, ăn, đánh hơi.
- Mục tiêu là **thứ đang chuyển động gần nhất** trong lãnh địa của nó, cả Zero lẫn Bóng Ma. Thứ đứng yên chỉ bị phát hiện khi ở gần dưới 140 px.
- Nó chỉ đổi mục tiêu khi mục tiêu mới gần hơn hẳn (khoảng cách dưới một nửa), nên không bị giật qua lại giữa hai con mồi.
- Tốc độ đuổi 290 (Zero chạy 250). Khi cách dưới 150 px thì vồ tới, rồi nghỉ 0,9 giây.
- Khi mục tiêu ở tầng khác hoặc nó bị kẹt quá 0,3 giây, nó **dịch chuyển chớp** tới sàn của mục tiêu, tối đa 260 px. Trước đó có 0,9 giây tụ lực với bóng đỏ hiện ở điểm đến, đủ để người chơi phản ứng.
- Ăn Bóng Ma mất 1,4 giây. Bắt được Zero thì Zero chết.
- Có tường vô hình chỉ chặn quái, nên nó không ra khỏi hầm.
- Mỗi bước chỉ làm việc với vài hình chữ nhật. Phần ngẫu nhiên chỉ dùng cho hiệu ứng nhấp nháy, nên logic chạy tất định và tua lại chính xác.

### Khác
- **Bệ thủy lực:** chỉ đi lên khi có người đứng trên đó hơn 0,2 giây.
- **Chìa khóa:** nhặt rồi giữ luôn, kể cả khi tua lại. HUD hiện "Số khóa n/3".
- **Cổng Ba Khóa:** có đủ 3 chìa và Zero đến gần thì 3 sợi xích lần lượt đứt, mỗi sợi 0,4 giây. Sau đó cổng GX và cửa mở.

## Lời giải theo 4 khu vực

1. **Xưởng Bánh Răng**
   - Bóng 1: nhấn R và chạy vào G1. Đoạn ghi tự tua lại, Bóng 1 lao vào kẹt G1.
   - Bóng 2: nhấn R, chạy qua khe G1 đang kẹt rồi vào G2.
   - Sau lần tua thứ hai, Zero lướt qua cả hai khe trong khoảng 2,2 giây. Bot vượt qua với G1 còn 2,2 giây và G2 còn 3,2 giây.
2. **Hầm Mồi Nhử**
   - Ghi một Bóng Ma nhảy xuống hố. Tua lại trước khi Glitch tóm được Zero (bot ghi 2,55 giây).
   - Sau lần tua, Glitch lao theo Bóng Ma xuống hầm cụt sau 2,1 giây và ăn nó sau 3,3 giây.
   - Trong lúc đó Zero nhảy qua hố, lên bệ thủy lực và đã ra khỏi tầm với ở giây thứ 5,5. Lấy Chìa 1, thắp CP2.
3. **Hành Lang Xích**
   - Bóng 1 giữ cần gạt S1 để Zero đi bệ 1 lên lối đi.
   - Bóng 2 đứng trên nút S2 để giữ cổng T mở.
   - Zero canh nhịp, lướt một mạch qua 3 quả cầu (2,4 giây), gạt S3, lên bệ 2. Lấy Chìa 2, thắp CP3.
4. **Cổng Ba Khóa**
   - Thả người qua laser.
   - Một Bóng Ma ngồi đầu trái bập bênh. Zero đứng đầu phải được nhấc lên, nhảy qua khe tối của laser lên gờ M rồi lên gờ cao nhất. Lấy Chìa 3.
   - Xuống cửa, 3 xích đứt và cửa mở.

Bot chơi trọn trang trong **40,3 giây**, 6 Bóng Ma, 0 lần chết.

## Cửa sổ thời gian (bot đo)

Dò thời điểm bắt đầu lướt qua 3 quả cầu trong chu kỳ 3,2 giây, mỗi mẫu cách nhau 0,05 giây (`.` = sống, `#` = chết):

```
.#######.............................##############.......######
```

Có 27/64 điểm bắt đầu sống sót, tức khoảng 1,35 giây mỗi chu kỳ. Cửa sổ chính dài khoảng 1,45 giây liền: đủ rộng để canh bằng mắt, đủ hẹp để phải canh.

## Kiểm tra đồng thời (`tools/verify-level4.js`)

| Thử | Kết quả |
|---|---|
| A. Đi thẳng vào G1 | chết (bánh răng) |
| B. Thời gian kẹt | đúng 4,000 giây; trong khe 0,05 giây trước khi hết giờ vẫn sống, lúc cắn thì chết |
| C. Một Bóng Ma chạy qua cả hai cặp | chết ở G2 |
| D. Không có mồi, chạy thẳng tới bệ | Glitch tóm |
| E. Nhảy qua Glitch đang lao tới | Glitch vồ trúng |
| F. Dụ Glitch ra miệng hầm rồi lùi | không bước nào nó rời lãnh địa |
| G. Không có ai giữ S2 | cổng T chặn |
| H. Dò pha của quả cầu | sai nhịp là chết (chuỗi ở trên) |
| I. Không có Bóng Ma trên bập bênh | không lên được gờ M |
| J. Nhảy qua lúc laser sáng | chết |
| K. Tới cửa khi mới có 2 chìa | cửa vẫn khóa |
| L. Tua lại thế giới | Glitch về đúng chỗ cũ |

## Mạch truyện

- **Mở màn:** câu của Giọng nói ở trên. Zero nghe trang giấy "kêu lạch cạch như ruột một chiếc đồng hồ". Một tiếng thì thầm: Glitch "sinh ra từ những vệt tẩy... của ngươi".
- **Mảnh ký ức:**
  1. Cái đồng hồ vẽ lại lần thứ một trăm; các vệt tẩy "đen lại, và bắt đầu cựa quậy".
  2. Ở trên mái hành lang: trang cuối của Người Vẽ trước khi gấp sổ.
- **Thì thầm:** dồn dập và van xin, theo số Bóng Ma đã tạo, khi Bóng Ma bị nghiền và khi Bóng Ma bị ăn.
- **Lời dẫn sang Trang V:**
  - Zero nhận ra con quái "thèm những Bóng Ma hơn cả ta... như thể nó biết chúng thuộc về ai".
  - Tiếng thì thầm đếm số lần Zero bắt chúng chết thay.
  - Trang cuối trắng trơn. Không có Kẻ Xóa Sổ nào đứng chờ, chỉ có những vệt tẩy kéo dài từ dưới chân Zero.
