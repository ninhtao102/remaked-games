# Trang thử tay cầm

> **Anh bảo làm 25/12/2026** ("Làm trang thử tay cầm cả ở admin và web game chính"). Để kiểm cặp Joy-Con mua trên Shopee trong hạn đổi trả 15 ngày. **CHƯA THỬ VỚI TAY CẦM THẬT**, mới chạy bằng tay cầm giả lập.

## Mở ở đâu
- **Web game:** nút tròn hình tay cầm ở góc phải sảnh. Đóng bằng nút **Đóng**, Esc, hoặc ☰ trên điện thoại. Nút trên tay cầm đang thử không đóng trang, vì đang phải bấm thử nó.
- **Web admin:** Điều khiển › **Tay cầm**.

Hai nơi dùng chung một trang. Phải mở bằng `localhost` trên máy nối Bluetooth với tay cầm.

## Hai cách đọc
| | Tự nhận | Đọc riêng từng bên |
|---|---|---|
| Phải làm gì | bấm một nút trên tay cầm | bấm **Cho phép**, chọn từng bên trong bảng của Chrome. Mỗi trang cho phép một lần, lần sau tự nhớ |
| Đọc được | nút, cần gạt, rung cả cặp | thêm cảm biến, pin, độ đều của sóng, rung riêng từng bên |
| Loại tay cầm | mọi loại | chỉ Joy-Con |
| Game đang dùng | **có** | chưa |

## Từng mục kiểm
| Mục | Đạt khi | Lỗi khi |
|---|---|---|
| Nhận đúng tên | máy báo Joy-Con (L) hoặc (R) | máy báo Pro Controller |
| Đủ nút | đã bấm mọi nút. Không tính Home và Chụp vì máy Mac có thể giữ riêng | một nút kẹt quá 15 giây, hoặc anh bấm **Có nút hỏng** |
| Cần đứng yên | buông tay 3 giây, lệch dưới 12% | lệch từ 18%: trong game nhân vật sẽ tự đi. Ở giữa là hơi lệch, vẫn dùng được |
| Cần đủ hướng | gạt hết cỡ được cả 8 hướng | |
| Rung | anh trả lời có rung | anh trả lời không rung |
| Cảm biến | vung mạnh một cái và nghiêng quá 45 độ | 15 giây không có số nào gửi về |
| Kết nối đều | theo dõi đủ 60 giây, chỗ khựng lâu nhất dưới 100 ms | khựng quá 250 ms. Ở giữa là hơi khựng |

Cuối mỗi bên có một dòng kết luận: còn mấy mục chưa thử, **giữ được**, hoặc **nên đổi trả** kèm lý do. Kết quả giữ tới khi tải lại trang, không lưu vào máy.

Mốc 12%, 100 ms, 250 ms là em tự đặt; mốc 18% lấy đúng vùng chết của game.

## Dòng "Game đang thấy"
Cho biết game tính mấy người chơi, và đang nhận hướng, A, B, Dừng thế nào. Cặp Joy-Con hiện chỉ là **một người**, vì Chrome tự gộp hai bên.

## Trong code
- [shared/joycon.js](../shared/joycon.js): đọc Joy-Con qua WebHID và Gamepad API, không vẽ gì. Hàm `gamePad` là cách game đọc tay cầm thật, `shared/input.js` dùng chung.
- [shared/thu-tay-cam.js](../shared/thu-tay-cam.js), `shared/thu-tay-cam.css`: trang thử.
- `test/joycon.test.js`: giải mã nút, cần gạt, cảm biến, rung.

## Chưa làm
Mỗi bé cầm một bên, rung và vung tay **trong game**: chờ thử tay cầm thật rồi hỏi anh.
