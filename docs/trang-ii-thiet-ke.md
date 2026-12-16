# Trang II — Bậc Thang Của Những Kẻ Đã Khuất (bản thiết kế)

Ảnh concept: `docs/concept/trang2-concept.webp`. Ảnh bẫy: `assets/traps2.webp`.
Cốt truyện: xem `docs/cot-truyen.md` (dòng Trang II).

Màn chơi đi từ trái sang phải qua 3 khu, đúng thứ tự trong concept. Mỗi khu có một đèn (Cột Mực) làm checkpoint.

## Câu nói mở trang (Giọng nói từ lề giấy)

> "Đừng ngoái nhìn lại. Những cái bóng phía sau chỉ là công cụ để nâng bước ngươi lên cao."

Câu này nối tiếp lời khen "đừng ngoái lại" ở Trang I. Giọng nói vẫn không nói dối, chỉ coi các cái bóng là đồ vật.

## Luật mới của Trang II: bóng ma hóa bậc thang

Ở Trang I, bóng ma phát lại xong thì đứng lại nhìn Zero rồi tan. Vì thế không thể chồng 2 bóng: khi ghi bóng thứ hai, bóng thứ nhất đã tan mất.

Ở Trang II, bóng ma phát lại xong **trong lúc đang đứng trên mặt đất** sẽ **hóa đá mực**:
- Nó đông cứng tại chỗ, màu xám đá, mắt mờ dần, và Zero đứng lên được.
- Nó tồn tại khoảng 15 giây, hoặc cho tới khi bóng thứ 4 ra đời thì bóng cũ nhất vỡ vụn.
- Khi Zero giẫm lên, nó thì thầm: *"...ngươi đang giẫm lên ta..."*

Đây chính là "bậc thang của những kẻ đã khuất": trang này dạy người chơi dùng chính mình làm bậc. Giọng nói khen điều đó, còn tiếng thì thầm cho thấy cái giá phải trả.

HUD thêm ô **"Bóng ma: x/3 khả dụng"** như trong concept.

## Khu 1 — Tháp Bóng Ma 3 Tầng

Có 2 bậc tường, đèn checkpoint đặt trên đỉnh.

Thông số hiện tại: nhảy tối đa ≈131 px, thân cao 44 px.

| Bậc | Cao | Nhảy không | Trên 1 bóng | Trên 2 bóng |
|---|---|---|---|---|
| Bậc 1 | 155 px | 131 → **thiếu 24** | 175 → **thừa 20** | — |
| Bậc 2 (tính từ bậc 1) | 196 px | — | 175 → **thiếu 21** | 219 → **thừa 23** |

- Bậc 1 dạy cách dùng 1 bóng hóa đá.
- Bậc 2 bắt buộc chồng 2 bóng: bóng 1 đứng sát tường, bóng 2 nhảy lên đầu bóng 1, Zero nhảy lên bóng 2.
- Ký ức 1/2 đặt trên đỉnh tháp: Người Vẽ tẩy hình một người bạn, vẽ lại mãi không xong.

## Khu 2 — Thác Mực Ăn Mòn & Khối Đá Đẩy

- **Vòi 1** đổ thác mực đỏ xuống. Mực lan thành dòng chảy dọc rãnh sàn, phủ kín lối đi phía bên phải nên không đi qua được.
- **Khối đá** cần **2 người đẩy**. Zero đẩy một mình thì đá không nhúc nhích.
  - Cách làm: ghi một bóng đẩy đá, tua lại, rồi Zero đẩy cùng bóng.
  - Khi đá vào dưới vòi, dòng mực bị chặn. Rãnh khô trong khoảng 1 giây và lối đi mở ra.
  - Đá bị mực ăn mòn dần: sau khoảng 20 giây nó vỡ và thác chảy lại. Nếu chết, khu này được đặt lại.
- **Vòi 2** đổ xuống một khe vực và chảy **theo nhịp** (≈2 giây chảy / 2 giây tắt). Zero nhảy qua khe trong lúc vòi tắt. Đây là thử thách nhịp điệu, không cần bóng.
- Một hình người bị tẩy dở đứng cạnh khối đá, làm "những kẻ đã khuất" hiện rõ.

## Khu 3 — Bập Bênh Đối Trọng & Cửa Thoát

- Bập bênh bắc qua hố gai đỏ.
  - **Đầu phải** gắn sẵn khối đá nặng 2 đơn vị.
  - **Đầu trái** có nút bấm.
  - Zero và bóng ma mỗi người nặng 1. Bên nào nặng hơn thì hạ xuống; hai bên bằng nhau thì bập bênh nằm ngang.
- Cửa thoát nằm trên gờ cao bên phải. Cửa chỉ mở khi có người **đứng giữ nút** ở đầu trái.
- Lời giải:
  1. Ghi một bóng đứng lên nút. Đầu trái vẫn nhô lên, vì 1 nhẹ hơn 2.
  2. Tua lại. Zero đi qua bập bênh sang đầu phải, trèo lên khối đá như một bậc, rồi nhảy lên gờ cửa trong lúc bóng còn giữ nút.
- Gờ cửa không với tới được nếu đứng trên mặt ván. Chỉ đứng trên khối đá mới tới được, nên người chơi phải nhận ra khối đá chính là bậc thang.
- Ký ức 2/2 đặt cạnh cửa.

## Bộ bẫy `traps2.webp`: chia theo GDD

| Sprite | Dùng ở | Lý do |
|---|---|---|
| Thác mực / vòi | **Trang II** (2 vòi) | Đúng concept |
| Bánh răng gai | Trang IV | GDD: "bánh răng" và hy sinh bóng trong bánh răng |
| Chùy xích | Trang IV | GDD: "bẫy xích" |
| Tháp laser | Trang III | Hai tháp đối xứng; thân bóng chắn tia |
| Quạt gió | Trang V | "Tháp gió cao" giam Bóng Quá Khứ |
| Glitch | Trang IV | Trang II chỉ có một cảnh lóe đôi mắt đỏ trong bóng tối ở đoạn chuyển trang |

## Việc kỹ thuật khi xây

- Thêm `traps2.webp` vào `tools/build.py` và đưa qua cùng bộ lọc xóa nền trắng. Có sẵn khung vector dự phòng.
- Cơ chế mới cần làm:
  - bóng hóa đá;
  - khối đá đẩy cần nhiều người;
  - dòng mực chảy và bị chặn;
  - vòi chảy theo nhịp;
  - bập bênh tính theo trọng lượng (thay cho máy trạng thái của Trang I);
  - nút bấm gắn trên bập bênh.
- Hệ thống màn chơi tách thành `LEVELS[]` để Trang I và Trang II dùng chung engine. Trang I giữ nguyên cách bóng tan như cũ.
- Bot Playwright:
  - chạy hết lời giải;
  - thử các cách gian lận: leo bậc 2 bằng 1 bóng, đẩy đá một mình, mở cửa mà không có bóng;
  - kiểm tra không có chỗ nào kẹt.
