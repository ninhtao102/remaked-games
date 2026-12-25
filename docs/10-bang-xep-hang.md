# Bảng xếp hạng

> **Đang chờ anh xem.** Làm lại ngày 25/12/2026 vì bản cũ xấu.

## Màn kết quả
Trái là bục trao giải 3D, phải là bảng xếp hạng, dưới là ba nút.

- **Bục:** hạng 3, 2, 1 lần lượt rơi xuống, hạng nhất rơi sau cùng rồi đội vương miện, pháo giấy nổ. Đồng hạng thì bậc cao bằng nhau và cùng mang một số.
- **Bảng:** hiện từ hạng chót lên hạng nhất. Mỗi hàng có huy chương (vàng, bạc, đồng, từ hạng 4 là thẻ số), chân dung, tên, vạch so điểm, điểm đếm tăng dần. Hàng lấy màu người chơi, hạng nhất màu vàng.
- **Hai phe:** cả phe thắng đứng chung bậc nhất; bảng còn hai thẻ lớn, mỗi thẻ ghi đủ bạn trong phe.
- **Phông:** đổi theo thế giới của sân vừa đấu (làng quê đèn lồng trống đình, đồ chơi khối gỗ bóng bay, vũ trụ kẹo mút hành tinh).
- Người chơi máy có nhãn **máy**, tên không còn chữ "(máy)" dài.
- 2,2 giây đầu chưa nhận nút, để bấm vội không làm trôi mất bục.

## Bảng điểm lúc đang chơi
Mỗi bạn một thẻ: chân dung, điểm, vạch tiến độ tới mốc thắng. Ai dẫn đầu thì đội vương miện, ai bị hạ thì thẻ xám. Hai phe thì gộp còn hai thẻ.

## Dùng trong game mới
- `ui.chips(người, { goal, teams })`
- `await ui.results({ title, rows, unit, teams, world, stars, options })`; `value` là số thì đếm tăng dần, là chữ (giờ đua) thì hiện nguyên.
- Bục ở `shared/podium.js`, mượn renderer của game nên không mở thêm khung hình 3D.
- Chân dung ở `shared/mat/<mã>-<version>.webp`. Sửa hình nhân vật thì chụp lại: `node tools/chan-dung.mjs`, mở `http://localhost:8099`, chờ chữ "Xong".
