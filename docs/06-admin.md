# Web admin

Web riêng ở `http://localhost:8090`, **chỉ mở được trên máy chạy server**, nên trẻ cầm điện thoại không vào nhầm. Không đăng nhập.

## Ba cấp tab
Từ 26/12, tab chia thành **nhóm › tab › mục**, theo ý anh cho dễ xem, dễ xử lý.

| Nhóm | Tab bên trong |
|---|---|
| **Chờ duyệt** | gom mọi hình còn chờ hoặc cần sửa của mọi nhóm; mở trang là vào đây nếu còn việc |
| **Dùng chung** | Sảnh, Nhân vật, Nhạc nền |
| **Nón Bay** | Bản đồ, Vật phẩm |
| **Xích Lô** | Xe, Đường đua, Món đồ |
| **Baby Mango** | mỗi trò một tab, rồi Trang phục. Trò mới tự có tab |
| **Điều khiển** | Vận động, Tay cầm |
| **Cấu hình** | Chung, Nón Bay, Xích Lô, Baby Mango, Điều khiển |

- Cấp ba là hàng **Mục**: ba thế giới, bộ trang phục, hay từng phần của một trò.
- Số đỏ là số hình còn chờ anh, dấu ✓ là đã duyệt hết. Hình đang tắt không tính.
- **Duyệt cả … hình** ở đầu mỗi mục: duyệt hết phần còn chờ, đủ các bản hoặc đúng bản đang lọc (nhân vật, bản đồ, vật phẩm chỉ chọn một bản nên lấy V3). Bỏ qua hình "Cần sửa" và hình đang tắt. Bấm nhầm thì có **Hoàn tác** trong 12 giây.
- Mỗi mục có địa chỉ riêng, ví dụ `#mango/tro3/ot`, bấm Quay lại của trình duyệt được. Địa chỉ cũ như `#hero` vẫn mở đúng.
- Cây tab nằm ở `admin/nhom.js`, kiểm bằng `test/xuong-tab.test.js`.

## Duyệt hình
- Hình là mô hình 3D thật sẽ dùng trong game. Bấm vào để xoay xem.
- Mỗi hình đặt cạnh nhau ba version V1, V2, V3 (nhân vật thêm Quân cờ). Bấm **Duyệt** để chọn đúng một bản, riêng sảnh và Xích Lô chọn được nhiều bản. Hoặc **Cần sửa** kèm ghi chú. Có công tắc bật tắt.
- Nhân vật có thêm cột **Quân cờ**. Sảnh có ô chọn giờ, mùa, thời tiết, lễ hội ngay trong khung xoay.
- Trong khung xoay có nút đổi V1, V2, V3 để so ngay tại chỗ; nhân vật có nút cho chạy.
- Lưu ngay vào `data/admin.json`. Em đọc file này để biết anh muốn sửa gì. Có hai server cùng mở thì server nào cũng đọc lại file trước khi lưu, không xóa mất phần duyệt của nhau.

## Mục Xích Lô
Ba kiểu xe, chín đường đua (sáu đường khắp Việt Nam, ba đường của ba thế giới), giỏ quà và bảy món đồ của [Xích Lô Thần Tốc](games/xich-lo.md), gom vào một chỗ. Mỗi thứ có **ba version** đặt cạnh nhau, duyệt được **nhiều bản cùng lúc** như sảnh. Đường đua chụp cả toàn cảnh lẫn góc nhìn trên đường; khung xem lớn đổi version được.
- Bấm vào hình xe rồi **Cho chạy** để xem xe lăn bánh, bẻ lái, tăng tốc.
- Bấm vào hình đường đua rồi **Chạy thử một vòng** để ngồi sau xe chạy hết đường. Đây là xe tự chạy cho anh xem cảnh, không phải game.
- Cấu hình riêng: version hình (tự chọn hoặc chọn tay) và **hỗ trợ lái** (chỉ mức Dễ, luôn bật, luôn tắt).

## Nhóm Baby Mango
Hình theo từng trò của [Baby Mango](games/em-be-xoai.md). Trò 2 (Bắn ná lên ngôi vua) có 11 hình, ở tab riêng: ná và cây thụt, hồ dưới chân thác, sáu màn và bảng. Trò 1 có 29 hình: 16 món trang phục, 5 thứ về trứng đá, vách núi, khung cảnh và 6 màn, bảng. Trứng, vách và khung cảnh có **ba version**, duyệt được nhiều bản. Trang phục và các bảng chỉ có một bản vì nhân vật quân cờ cũng chỉ có một bản. Bấm vào hình để xem chuyển động: trứng lăn, vỏ vỡ, đá nứt rồi rơi.

Cấu hình riêng `bm.v`: version hình của Baby Mango, tự chọn theo sức máy hoặc chọn tay.

## Điều khiển › Vận động
Tám hình của phần [chơi bằng vận động](14-van-dong.md#hình): bạn mẫu, hai màn vào chỗ, màn giơ tay nhận nhân vật, ba tờ hướng dẫn, nhãn lúc chơi. Mỗi thứ một bản, bấm vào hình để xem chuyển động.

## Nghe và duyệt nhạc
**Dùng chung › Nhạc nền**: ba chỗ (sảnh, khi chơi, kết quả), mỗi chỗ duyệt được nhiều bài, game phát lần lượt. Xem [12-nhac-nen.md](12-nhac-nen.md).

**Điều khiển › Tay cầm**: kiểm tay cầm mới mua, không có gì để duyệt. Xem [13-thu-tay-cam.md](13-thu-tay-cam.md).

## Cấu hình
Khai báo một chỗ ở `shared/options.js`. Mục nào game chưa dùng tới thì admin ghi rõ "chưa nối vào game", không giả vờ là đã chạy.

## Luật
Hình mới **chưa vào game** cho tới khi anh duyệt. Duyệt xong thì tải lại trang game là thấy:
- **Bản đồ, vật phẩm, nhân vật**: chạy đúng version đã duyệt. Tắt công tắc một sân, một bùa hay một nhân vật thì nó biến khỏi game. Tắt vũ khí ném thì dùng nón V1.
- **Sảnh**: duyệt nhiều bản, dòng **Version hình sảnh** ở mục Cấu hình chọn bản chạy. Xem [03-sanh.md](03-sanh.md).
- Quay lại tab admin thì trang tự lấy dữ liệu mới, tránh bấm trên dữ liệu cũ làm mất dấu duyệt.
- **Nhạc nền**: chạy đúng các bài đã duyệt, bỏ hết thì dùng nhạc máy tổng hợp.
