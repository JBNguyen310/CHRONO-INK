# Trang III — Điệu Vũ Nghịch Lý (ghi chú concept, CHƯA code)

Ảnh concept: `docs/concept/trang3-concept.webp`.

Câu mở trang: *"Khi hai bản thể nhảy cùng một nhịp... bức tường ngăn cách sẽ sụp đổ."*

## Những gì đọc được từ ảnh

**Bố cục:** hai tháp đối xứng, Tháp Trái và Tháp Phải, bị ngăn bởi một **cột/tường pha lê teal** ở giữa.
- Dưới chân cột có **2 hố gai đỏ**.
- Trên đỉnh là **cổng vòm teal phát sáng**, tức là lối ra, đặt trên một cây cầu nối hai tháp, có lan can.

**HUD mới:**
- "Bóng Ma: 2/2 khả dụng": vẫn tối đa 2 bóng như Trang II.
- Đồng hồ hẹn giờ, ghi "Acive HUDB" (chữ bị lỗi trong ảnh): ý là bộ đếm thời gian đang chạy.
- **"Lõi Năng Lượng: 0/2"**: phải kích hoạt 2 lõi thì cổng mới mở.

**Tháp Trái** (Zero bắt đầu ở đây, tầng dưới), xếp nhiều tầng:
- Tầng đáy: bẫy gai thò thụt trên tường, khối đá, và nhãn "Timed or roaving (Nút A1)". Có thể là nút hẹn giờ.
- Tầng giữa:
  - Tia **laser đỏ** bắn ngang từ tường.
  - Nút teal trên một bệ, nối dây sang tháp phải.
  - Chỗ này có hình Zero đang chạy.
- Tầng trên:
  - "Shadow Clone 2 (Nút D2)" đứng ở một ô cửa.
  - Một khối đá đen nhô ra.
- Đỉnh: nút teal, có hiệu ứng nhấn.
- Đỉnh giữa, ngay mép cầu: một **cần gạt** (lever). Có hình Zero đang nhảy tới, kèm icon đồng hồ.

**Tháp Phải:**
- Tầng trên: bệ có "Shadow Clone 1 (Nút B1)", với gai tường bên cạnh.
- Tầng giữa:
  - Gai tường.
  - Laser đỏ bắn từ hai phía.
  - Nhãn "Tiềm biạt thò-thụt" (chữ bị lỗi trong ảnh): ý là **gai thò thụt**.
- Tầng đáy: **tháp pháo laser** (turret) trên sàn, bắn ngang.

**Dây năng lượng teal** nối nút ở tháp này sang cơ cấu ở tháp kia:
- Nút B1 bên phải mở laser hoặc gai bên trái.
- Nút bên trái nối sang bên phải.
- Ý chính là **hai tháp phụ thuộc lẫn nhau**.

## Ý tưởng cơ chế rút ra (để bàn trước khi code)

1. **Soi gương / nhảy cùng nhịp.** Đúng với chủ đề trong `cot-truyen.md`: Bóng Ma bên tháp kia di chuyển như soi gương.
   - Bóng Ma ghi ở một tháp sẽ phát lại ở tháp đối diện, theo kiểu gương (lật trái/phải).
   - Hoặc: cột pha lê chỉ vỡ khi Zero và một bóng **cùng nhấn hai nút đối xứng trong cùng một nhịp**, lệch nhau không quá X giây. Đây chính là câu "nhảy cùng một nhịp".
2. **Laser.** Dùng sprite tháp laser trong `assets/traps2.webp`.
   - Có tia bật/tắt theo chu kỳ.
   - Có tia bị nút ở tháp bên kia tắt đi.
   - Bóng Ma có thể đứng chắn tia, giống cơ chế chắn thác ở Trang II.
3. **Gai thò thụt** trên tường, chạy theo nhịp: thêm áp lực canh thời gian.
4. **2 Lõi Năng Lượng.** Mỗi tháp có một lõi. Cả 2 lõi phải sáng thì cầu hoặc cổng ở đỉnh mới mở.
5. **Cần gạt ở đỉnh.** Có thể là bước cuối: gạt xong thì cổng mở trong một khoảng thời gian ngắn (icon đồng hồ).

## Mạch truyện (theo `cot-truyen.md`)

- Bóng Ma bắt đầu **gọi tên "...Zero..."**.
- Mảnh ký ức: Người Vẽ viết *"ta ghét nhìn mình trong gương"*.
- Câu hỏi của trang: ai mới là bản gốc?
- Đoạn chuyển trang từ Trang II đã gieo trước câu: "có kẻ bắt chước từng bước ngươi đi".

## Điều cần hỏi lại trước khi code

- Bóng Ma có thật sự phát lại kiểu **gương ở tháp đối diện** không, hay vẫn phát lại tại chỗ như Trang I–II?
- Trang này có bộ đếm thời gian tổng của cả màn không, hay chỉ hẹn giờ cho từng nút hoặc cần gạt?
