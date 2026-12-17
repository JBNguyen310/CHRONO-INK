# Trang V — Điểm Hội Tụ (thiết kế đã làm) và Ending

Trang cuối, nơi cú lật xảy ra. **Không có Kẻ Xóa Sổ nào cả**: mỗi lần nhấn [R], Zero đã tự xé một mảnh linh hồn và bỏ nó lại phía sau. Ở trang này **[R] bị khóa**. Zero phải tự vượt ba khu vực để đón ba Bản Thể Quá Khứ trở về. Đủ 3/3 thì Cổng Trung Tâm mở và game chuyển sang Ending.

Ảnh concept: `docs/concept/trang5-concept.webp`. Sprite quạt gió lấy từ `assets/traps2.webp`, hàng 3, cột 1. Sprite gốc thổi sang phải nên được xoay 90° để thổi lên.

## Cú lật (cắt cảnh mở màn)

Trang IV khép lại bằng câu: *"Trang V đang chờ: ở đó, ngươi sẽ gặp kẻ đã làm tất cả những điều này."* Cắt cảnh Trang V trả lời câu đó:

1. **Giọng nói:** "Không có Kẻ Xóa Sổ nào cả. Chính những lần ngươi bấm [R] đã xé nhỏ linh hồn mình và đày ải họ lại phía sau. Hãy đón họ trở về."
2. **Zero:** "Kẻ đã làm tất cả những điều này"... là ta sao?
3. **Giọng nói:** "Ta chưa bao giờ là người dẫn đường. Ta là phần vội vã nhất trong ngươi… Ta là ngươi."
   - Trong lúc câu này hiện ra, bóng khổng lồ của Zero và một Bóng Ma chồng lên nhau mờ dần sau chữ.
4. **Thì thầm:** "...lần này... đừng để ai ở lại phía sau nữa..."

## Luật chơi mới

- **[R] khóa.**
  - Góc trái, dưới tên trang, có tấm biển đỏ/xám: `[R] KHÓA — KHÔNG THỂ NHÂN BẢN`.
  - Nhấn R thì tấm biển rung, màn hình rung nhẹ, có tiếng "từ chối" và dòng chữ *"Không thể tạo thêm bản sao nữa..."*. Không tạo ra Bóng Ma nào.
- **Bộ đếm linh hồn:** góc phải hiện `LINH HỒN ĐÃ HỢP NHẤT n / 3`, thay cho bảng Bóng Ma.
- **Bản Thể Quá Khứ:**
  - Mỗi Bản Thể là một Bóng Ma đứng chờ và luôn quay mặt nhìn Zero. Khi Zero lại gần trong vòng 260 px, nó thì thầm một câu.
  - Chạm vào thì hợp nhất: 70 hạt sáng xanh ngọc bay ra rồi bị hút về tim Zero. Bộ đếm tăng, và câu thoại của Bản Thể hiện ra ngay, chen trước các câu hướng dẫn.
- **Cổng Trung Tâm:**
  - Một vòm đá giữa đại sảnh, có cổng xoáy bên trong và 3 ổ khóa. Mỗi Bản Thể đón về thì một ổ sáng lên và cổng sáng thêm.
  - Đủ 3/3: 0,9 giây sau cả ba ổ khóa vỡ tung cùng lúc, đến 1,3 giây thì cổng mở.
  - Cùng lúc đó Zero tỏa hào quang xanh ngọc (hạt sáng bay quanh người) và hai tháp laser tắt.

## Bản đồ 3000 × 1500

| Khu vực | Vị trí | Nội dung |
|---|---|---|
| Đại sảnh | x 1080–1920, sàn y 1000 | Điểm xuất phát (1300, 1000). Cổng Trung Tâm ở x 1500. Đèn 1 (1140, 1000) |
| 1. Hố Gai Đá | góc dưới trái | Bậc xuống (top 1160). Cột A rộng 80 (top 1200), cột B chỉ rộng 40 (top 1240), cột C có **Bản Thể 1** (top 1200), cột D có mảnh ký ức 1 (top 1160). Đáy hố y 1440 phủ gai. Khe giữa các cột rộng 80–120 px |
| 2. Tháp Gió | góc trên trái | Hành lang y 920 dẫn tới quạt (Đèn 2 ở x 860). Giếng gió rộng 240 px (x 480–720), hai vách lót 4 hàng gai cố định. Gờ trái (y 400) có cần gạt K và mảnh ký ức 2. Gờ phải (y 400) có lồng sắt nhốt **Bản Thể 2** |
| 3. Tường Kính | bên phải | Trần y 360 treo 2 tháp laser bắn dọc xuống (x 2200 và 2360). Ba bậc đá S1/S2/S3 (top 900/800/720) xen giữa hai tia. Tường kính x 2480–2520, vết nứt ngang tầm S3. **Bản Thể 3** đứng sau kính (x 2740). Đèn 3 (1980, 1000) |

## Cơ chế và con số

**Luồng gió quạt**
- Trong cột gió, trọng lực được thay bằng một lực nâng: vận tốc dọc tiến dần về −240 px/s (gia tốc 3000).
- Lên tới mép trên (tâm Zero ở y 330) thì trọng lực quay lại, nên Zero bập bềnh lơ lửng ở đỉnh.
- Cả cột lắc ngang theo hình sin: 150 px/s, chu kỳ 2,4 giây, tính theo đồng hồ thế giới nên lần nào chơi cũng giống nhau.
- Zero chạy được 250 px/s, nên giữ A/D ngược chiều gió vẫn đứng vững giữa cột. Bot giữ được trong vòng ±22 px quanh giữa cột và lên tới đỉnh trong 2,2 giây.
- Gió chỉ cộng thêm vào chuyển động ngang rồi đi qua va chạm như bình thường, nên không bao giờ ép Zero kẹt vào vách.
- Ra khỏi cột ở trên đỉnh thì rơi xuống một trong hai gờ.

**Tường kính có vết nứt**
- Kính là khối đặc. Chỉ khi Zero áp sát vết nứt (tâm người ở y 630–730) và đang đẩy sang phải thì kính mới vỡ.
- Kính vỡ thì khối va chạm biến mất ngay trong bước đó, nên không thể kẹt trong kính.
- Đẩy kính từ dưới sàn không có tác dụng.

**Laser luân phiên**
- Chu kỳ 2,4 giây. LA sáng 0–1,1 giây, LB sáng 1,2–2,3 giây. Mỗi tia nhấp nháy báo trước khi bật.
- Đứng trên bậc đá thì luôn an toàn. Chỉ phải canh lúc nhảy băng qua tia, và mỗi lần có khoảng 1,2–1,3 giây.

**Ổ khóa linh hồn**
- Ổ khóa không cần chìa và không cần Zero đứng gần. Đủ 3/3 là cả ba vỡ cùng lúc.

## Lời giải

1. **Hố Gai Đá:** từ đại sảnh đi xuống bậc, nhảy A → B → C, chạm Bản Thể 1. Có thể sang D lấy ký ức. Rồi nhảy ngược C → B → A → bậc → khối đá → đại sảnh.
2. **Tháp Gió:** nhảy từ mép đại sảnh lên hành lang, đi vào cột gió, giữ A/D chống gió lắc để né gai. Lên tới đỉnh thì sang trái gạt cần K. Bay ngang qua cột sang gờ phải, vào lồng đã mở, chạm Bản Thể 2, rồi bước khỏi mép gờ để rơi về đại sảnh.
3. **Tường Kính:** đứng dưới sàn rồi nhảy lên S1. Chờ LA tắt thì nhảy sang S2. Chờ LB tắt thì nhảy sang S3. Đẩy vào vết nứt, kính vỡ, chạm Bản Thể 3.
4. Đủ 3/3: laser tắt, đi bộ về đại sảnh và bước vào Cổng Trung Tâm.

Bot chơi trọn trang trong **39,1 giây**, 0 lần chết, nhặt đủ 2/2 mảnh ký ức.

## Ending

1. Bước vào cổng: trang giấy bạc dần thành màu kem trong khoảng 1,5 giây.
2. Ba dòng chữ gõ máy hiện trên nền giấy sạch, Zero đứng giữa. Space hiện nhanh hoặc sang dòng; tự sang sau 6 giây; Esc nhảy tới khung cuối.
   - "Khi mảnh ký ức cuối cùng hòa làm một, cuốn sổ phác thảo bỗng lặng đi..."
   - "Không có nhà tù nào cả, cũng chẳng có quái vật nào săn đuổi. Giọt mực ấy chỉ đang bị kẹt trong chính sự vội vã của mình — luôn muốn bỏ lại quá khứ để chạy về phía trước."
   - "Nhưng không có dấu chân cũ, làm sao có bước đi mới?"
3. Khung cuối, khoảng 5 giây:
   - Zero vươn mình rồi tan thành 22 nét mực. Các nét vẽ dần thành viền một cánh cửa vòm, và cửa đầy ánh sáng xanh ngọc của thế giới thực, có tia sáng tỏa ra.
   - Sau đó hiện tên **CHRONO INK** và dòng `HẾT — CẢM ƠN BẠN ĐÃ ĐỒNG HÀNH CÙNG ZERO`.
   - Kèm một dòng đếm số Bóng Ma đã bỏ lại suốt hành trình, đọc từ dữ liệu lưu ở các trang trước: "…và tất cả đã được đón về".
4. Hai nút:
   - **CHƠI LẠI TỪ ĐẦU**: quay về Lời Mở Đầu.
   - **CHỌN MÀN**: mở bảng chọn Trang I–V, bấm hoặc dùng phím 1–5.
   - Điều khiển: ←/→ để chọn, Enter để xác nhận, chuột bấm được, Esc về màn hình chính.

## Kiểm tra đồng thời (`tools/verify-level5.js`)

| Thử | Kết quả |
|---|---|
| Nhấn R | không ghi, không có Bóng Ma; hiện chữ từ chối và tấm biển rung |
| A. Thả trôi trong gió, không lái (4 thời điểm vào cột) | 2/4 lần bị hất vào gai; lái về giữa cột thì sống |
| B. Giữ phím ép vào vách trong gió | không bao giờ bị ghim kẹt |
| C. Đẩy kính từ sàn | không vỡ, chỉ vết nứt mới phá được kính |
| D. Nhảy S1 → S2 lúc LA đang sáng | chết vì laser |
| E. Tới cổng khi mới có 2/3 | cổng vẫn khóa |
| F. Rơi xuống hố gai | hồi sinh ở Đèn, Bản Thể đã hợp nhất vẫn giữ nguyên |
| G. Đi vào lồng khi chưa gạt cần | song sắt chặn lại |
| H. Thời điểm mở khóa | ổ khóa vỡ ở 0,9 giây, cổng mở ở đúng 1,30 giây |
| Ending | 3 dòng chữ → khung cuối → nút CHỌN MÀN mở bảng chọn trang, Esc đóng lại, nút CHƠI LẠI TỪ ĐẦU về Lời Mở Đầu |

## Thay đổi kèm theo ở Trang IV

Câu hướng dẫn bây giờ đi theo vị trí:
- Một mẹo mới thay mẹo cũ ngay lập tức, kể cả khi mẹo cũ chưa hiện xong.
- Mẹo mới bỏ những câu đang xếp hàng, vì chúng thuộc về chỗ Zero đã rời đi.
- Một câu sự kiện mà người chơi đã đọc xong thì nhường chỗ cho mẹo mới.

Lời mở đầu của Trang IV được rút ngắn, và hai mẹo ở cửa hầm được gộp làm một. Trang I–III giữ nguyên cách cũ.
