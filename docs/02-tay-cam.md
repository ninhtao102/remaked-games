# Tay cầm

> **CHƯA DUYỆT.** Xem [05-cho-duyet.md](05-cho-duyet.md).

| Nguồn | Di chuyển | A | B | Dừng |
|---|---|---|---|---|
| Điện thoại | cần ảo nửa trái | nút lớn | nút nhỏ | ☰ |
| Bàn phím 1 | W A S D | Space | Shift trái | Esc |
| Bàn phím 2 | mũi tên | Enter | Shift phải | Esc |
| Gamepad USB/Bluetooth | cần trái / D-pad | nút dưới | nút phải | Start |

Màn chọn có đủ 25 nhân vật, xếp theo ba thế giới; bạn khác đã chọn thì tự đổi sang con còn trống. Nền tay cầm cùng màu với bạn đó trên màn hình lớn.

Gamepad đi qua Gamepad API chuẩn của trình duyệt nên mua tay cầm về là cắm vào thử được. Mua về thì kiểm bằng [trang thử tay cầm](13-thu-tay-cam.md) ở sảnh hoặc admin. Một cặp Joy-Con hiện tính là một người chơi.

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
| `tilt` | nghiêng máy về phía nào | cần gạt cả hai trục |

Trình duyệt chỉ cho đọc cảm biến qua **HTTPS**, nên chế độ này dùng cổng 8443 với chứng chỉ tự ký. Lần đầu điện thoại sẽ cảnh báo, chọn tiếp tục. iPhone còn hỏi quyền "Motion & Orientation".

Tay lái dùng góc **chênh** so với lúc bấm "Cân lại", nên cầm dọc, ngang, iPhone hay Android đều đúng chiều.

Game dùng vận động: Xích Lô Thần Tốc (`steer`), trò 1 của Baby Mango (`tilt`, phép tính ở `controller/nghieng.js`, có test cho cả Android và iPhone).

**Tim trên tay cầm:** bố cục có `tim: 5` thì cần gạt chiếm cả màn, hai nút ẩn, phía trên hiện số chỗ ngồi và năm trái tim. Game gửi `{ t: 'tim', id, so, con, loai }`, máy chủ chuyển riêng cho đúng điện thoại đó.

**Trò chỉ có một nút:** bố cục có `nut: 'thut'` thì cả màn là một nút tròn lớn vẽ cây thụt đúng màu của bạn đó. Dùng chung gói `tim`: `con: 1` là còn bấm được, `con: 0` thì nút xám tới lượt sau.

**Trò ngắm bắn:** bố cục có `ban: 1` thì cần gạt bên trái, nút BẮN lớn bên phải, ở giữa là số chỗ ngồi và điểm. Gói `tim` kèm `diem`; trúng thì mực nháy quanh nút. Thêm `lao: 1.5` (trò 8) thì nút là LAO: gói `tim` có `con: 2` nghĩa là vừa lao, nút tối đi rồi sáng dần trong 1,5 giây; ô điểm mang màu đội.

**Trò bưng đồ:** bố cục có `dao: 12` (sức chứa tối đa) thì cần gạt to bên trái, bên phải là khay hiện chồng đĩa và số đĩa. Gói `tim`: `con` là 1 đang bưng, 2 đang quay về, 0 chưa vào; số đĩa gửi trong `diem` vì máy chủ chặn `con` ở 9. Vòng quanh cần xanh khi gạt nhẹ, cam khi gạt quá 0,8.

**Đo độ trễ:** màn hình lớn gửi `{ t: 'ping', id, k }`, điện thoại trả `{ t: 'pong', k }`. `input.js` tính ra `p.tre` (mili giây một chiều) và `p.anAt` (lúc ngón tay chạm nút A), trò nào cần bấm chính xác thì dùng.

**An toàn:** nhắc trẻ cầm chắc máy, đứng cách nhau một sải tay.
