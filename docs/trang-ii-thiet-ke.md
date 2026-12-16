# Trang II — Bậc Thang Của Những Kẻ Đã Khuất (bản đã làm)

- Ảnh concept: `docs/concept/trang2-concept.webp`.
- Bẫy: ống thác mực ở hàng 2, cột 1 của `assets/traps2.webp` ("Ảnh 4"). Ảnh được xóa nền trắng lúc chạy, giống 3 ảnh trước.
- Khối đá: ô ở hàng 1, cột 4 của tileset.
- Mã nguồn: `LEVEL2` trong `src/chrono-ink.html`.
- Kiểm thử: `node tools/verify-level2.js`.

Bản đồ rộng 3000 × 1400, chia 3 khu, có 2 Đèn checkpoint.

Thông số vật lý dùng để tính:
- Zero nhảy cao tối đa ≈ 131 px.
- Thân Zero và Bóng Ma cao 44 px.

## Luật mới của Trang II

1. **Bóng Ma hóa đá.** Khi đoạn ghi kết thúc, Bóng Ma không tan mà hóa đá mực ngay tại chỗ, kể cả khi đang lơ lửng giữa không trung.
   - Nó làm bậc thang trong **8 giây** (≥ 6 giây như yêu cầu), sau đó vỡ vụn.
   - Thanh xám trên đầu cho biết thời gian còn lại.
   - Khi Zero giẫm lên, tiếng thì thầm lần lượt là:
     1. "...ngươi đang giẫm lên ta..."
     2. "...nặng quá..."
     3. "...cứ giẫm đi... ta quen rồi..."
2. **Tối đa 2 Bóng Ma.** Bóng cũ vẫn chạy tiếp chu kỳ của nó hoặc đứng làm bậc. Ghi bóng thứ 3 thì bóng cũ nhất vỡ.
3. **Khối đá đẩy được.**
   - Zero đẩy chậm (120 px/s), chỉ khi chân chạm đất.
   - Bóng Ma đẩy y như lúc được ghi hình.
   - Khối đá rơi theo trọng lực. Nếu rơi khỏi khu của nó thì vỡ và một khối mới rơi xuống chỗ cũ.
   - **Tua lại (R) đưa khối đá về đúng vị trí lúc bắt đầu ghi.** Nhờ vậy Bóng Ma đẩy lại được đúng như đã ghi.
4. **Thác mực ăn mòn.**
   - Chảy 3,5 giây, ngắt 2 giây. Dòng mực có đầu và đuôi rơi thật (1600 px/s), nên chỗ thấp tắt muộn hơn chỗ cao.
   - Trước khi phun, ống nhỏ vài giọt mực báo hiệu.
   - Zero chạm dòng đang chảy thì tan và hồi sinh ở Đèn gần nhất.
   - Dòng mực bị chặn từ vật cản cao nhất trở xuống: đá, Bóng Ma, hoặc nền đá. Tấm lưới sắt thì để mực chảy qua.
   - Khối đá dưới dòng chảy mòn dần: sống được 3,6 giây bị mực xối. Bóng Ma đứng chắn chỉ chịu được 1,1 giây ("...bỏng quá...").
5. **Bập bênh tính theo trọng lượng (mô-men).**
   - Trọng lượng: Zero = 1, Bóng Ma = 0,5 ("nhẹ như tro"), khối đá = 2.
   - Bên nào nặng hơn thì hạ xuống, nghiêng tối đa 25°. Hai bên bằng nhau thì nằm ngang.
   - Hai đầu ván có gờ chặn đá.

## Khu 1 — Tháp Bóng Ma 3 tầng

Bức tường trơn cao **320 px**, gấp 2,4 lần tầm nhảy, không có bệ phụ. Đèn 1 đặt trên đỉnh.

| Cách leo | Chân Zero lên tới | Kết quả |
|---|---|---|
| Nhảy không | 131 | ✗ |
| Đứng trên 2 bóng chồng | 219 | ✗ (bot: thiếu 100 px) |
| Cưỡi 1 bóng đang nhảy rồi hóa đá ở đỉnh | 306 | ✗ (bot: thiếu 13 px) |
| **Cưỡi Bóng Ma 2 bật lên từ đầu Bóng Ma 1, hóa đá ở đỉnh** | **350** | ✓ (dư 31 px) |

Lời giải:
1. Ghi Bóng Ma 1 chạy sát chân tường và đứng yên. Nó hóa đá làm bậc 1.
2. Nhảy lên đầu Bóng Ma 1 rồi bấm R. Đứng chờ một nhịp, bật nhảy, và **bấm R ngay đỉnh cú nhảy**. Bóng Ma 2 sẽ hóa đá giữa không trung, thành bậc 2.
3. Sau khi tua lại, Zero lại đứng trên đầu Bóng Ma 1. Nhảy lên đầu Bóng Ma 2 trước khi nó bật lên. Nó nâng Zero lên rồi hóa đá. Zero nhảy lên đỉnh tường.

Bấm R lệch khỏi đỉnh cú nhảy **±0,15 giây** vẫn qua được (bot đã kiểm).

## Khu 2 — Chặn Thác Mực Ăn Mòn

- Hành lang phía dưới: thác 1, rồi hố gai rộng 120 px, rồi thác 2.
- Hai thác chảy **lệch pha 2,75 giây**, nên không bao giờ cùng ngắt. Bot đã thử 56 thời điểm nhảy khác nhau và chết cả 56 lần.
- Phía trên hành lang là lối đi lát đá, có tấm lưới sắt ngay dưới vòi 1. Một cột đá chặn khối đá đúng trên tấm lưới.

Lời giải:
1. Trên đỉnh tháp, bấm R, nhảy qua giếng và đẩy khối đá lên tấm lưới. Bấm R để tua lại.
2. Khối đá về chỗ cũ, còn Bóng Ma đẩy lại nó lên lưới. Lúc đó thác 1 bị chặn từ tấm lưới trở xuống.
3. Zero thả mình xuống giếng, chờ ở mép hố, canh lúc thác 2 ngắt thì nhảy qua.

Đèn 2 đặt sau hành lang.

## Khu 3 — Cân Bằng Bập Bênh & Khóa Cổng

- Vực gai rộng 440 px. Bập bênh dài 440 px bắc ngang vực.
- Bên trái, trên gờ cao 200 px, có **nút giữ cửa**:
  - Từ bờ trái: thiếu 69 px.
  - Từ đầu ván trái khi ván nâng lên hết cỡ: dư 20 px.
- **Khối đá nằm bên phải vực**, cạnh cửa thoát.

Lời giải:
1. Đi qua bập bênh sang bờ phải, nhảy qua khối đá, rồi đẩy nó xuống đầu phải của ván. Ván nghiêng phải, đầu trái nhấc cao.
2. Đi ngược lên đầu ván trái, bấm R, nhảy lên gờ, đứng lên nút, bấm R.
3. Bóng Ma giữ nút, cửa mở trong 8 giây. Zero chạy xuống ván, nhảy qua khối đá, lao vào cửa.

Tự đứng giữ nút rồi chạy thì cửa đóng ngay khi rời nút. Bóng Ma chỉ nặng 0,5 nên không thay được khối đá làm đối trọng.

## Mạch truyện Trang II

- **Mở trang**, giọng nói nói kiểu đánh máy: "Đừng ngoái nhìn lại. Những cái bóng phía sau chỉ là công cụ để nâng bước ngươi lên cao." Zero thấy dưới chân vách toàn những hình người bị tẩy dở.
- **Trong trang:**
  - Bóng hóa đá thì thầm khi bị giẫm.
  - Giọng nói khen: "chúng tự biết thân phận mình".
  - Mảnh ký ức 1/2 nằm trên lối đi lát đá: Người Vẽ tẩy đi hình người bạn.
  - Mảnh ký ức 2/2 nằm trên gờ nút: "những kẻ đã khuất xếp hàng dưới chân ta... chưa bao giờ hỏi chúng có đau không". Mảnh này nối Người Vẽ với việc Zero giẫm lên chính mình.
- **Giữa Trang II và III:**
  - Zero nhận ra những bức tượng có đôi mắt giống mình.
  - Tiếng thì thầm đếm số bậc thang.
  - Đôi mắt đỏ lóe ở mép trang, báo trước Glitch của Trang IV.
  - Giọng nói nhắc tới Trang III: "có kẻ bắt chước từng bước ngươi đi".

## Các bẫy còn lại trong Ảnh 4 (để dành)

| Sprite | Dự kiến dùng |
|---|---|
| Bánh răng gai, chùy xích, Glitch | Trang IV |
| Tháp laser | Trang III |
| Quạt gió | Trang V |
