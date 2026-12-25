# Tay cầm

> **CHƯA DUYỆT.** Xem [05-cho-duyet.md](05-cho-duyet.md).

| Nguồn | Di chuyển | A | B | Dừng |
|---|---|---|---|---|
| Điện thoại | cần ảo nửa trái | nút lớn | nút nhỏ | ☰ |
| Bàn phím 1 | W A S D | Space | Shift trái | Esc |
| Bàn phím 2 | mũi tên | Enter | Shift phải | Esc |
| Gamepad USB/Bluetooth | cần trái / D-pad | nút dưới | nút phải | Start |

Màn chọn có đủ 25 nhân vật, xếp theo ba thế giới; bạn khác đã chọn thì tự đổi sang con còn trống. Nền tay cầm cùng màu với bạn đó trên màn hình lớn.

Gamepad đi qua Gamepad API chuẩn của trình duyệt nên mua tay cầm về là cắm vào thử được.

**Chữ trên hai nút** đổi theo game: Nón Bay là NÉM và LƯỚT, Xích Lô là DÙNG ĐỒ (A) và DRIFT (B), menu là CHỌN và LẠI.

**Nút Dừng:** đang đấu thì tạm dừng, ở sảnh và các menu thì mở bảng Cài đặt.

## Chế độ vận động
Anh chốt 24/12: làm **cả hai**, cảm biến điện thoại trước, webcam toàn thân đợt sau.

| `motion` | Động tác | Thành |
|---|---|---|
| `steer` | nghiêng điện thoại như vô lăng | trục x |
| `swing` | vung tay | nút A |
| `shake` | lắc liên tục | A và B luân phiên |
| `jump` | nhún người khi cầm máy | nút A |

Trình duyệt chỉ cho đọc cảm biến qua **HTTPS**, nên chế độ này dùng cổng 8443 với chứng chỉ tự ký. Lần đầu điện thoại sẽ cảnh báo, chọn tiếp tục. iPhone còn hỏi quyền "Motion & Orientation".

Tay lái dùng góc **chênh** so với lúc bấm "Cân lại", nên cầm dọc, ngang, iPhone hay Android đều đúng chiều.

Game dùng vận động: Xích Lô Thần Tốc (`steer`).

**An toàn:** nhắc trẻ cầm chắc máy, đứng cách nhau một sải tay.
