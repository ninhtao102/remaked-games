# Nút bấm

> **CHỜ ANH XEM.** Làm lại ngày 24/12/2026 theo yêu cầu "nút chưa gamify". Đã chạy thật ở sảnh, Nón Bay, tay cầm, admin.

## Một kiểu nút dùng chung
Lớp `.gb` trong [shared/ui.css](../shared/ui.css): khối nhựa dày, viền mực như hình trong game, vệt sáng cứng trên mặt.

| Lúc | Nút làm gì |
|---|---|
| Rê chuột tới | sáng lên, tiếng "tích" nhỏ |
| Nhấn xuống | lún hẳn xuống, tiếng "bụp" |
| Thả ra | nảy như thạch, bắn sao quanh mép |
| Đang được chọn bằng tay cầm | nhấc lên, viền vàng, vệt sáng quét qua, hiện phím **A** |

Máy đặt chế độ giảm chuyển động thì bỏ nảy, bắn sao và vệt sáng.

## Màu theo việc
| Màu | Dùng cho |
|---|---|
| Xanh lá | đi tiếp, chơi, đã duyệt |
| Vàng | nút **A**, thứ đang chọn |
| Xanh lam | nút **B**, đổi, chơi lại |
| Đỏ | về sảnh, đóng, tạm dừng, cần sửa |

Phím A, B vẽ trên màn hình lớn cùng màu với nút A, B trên điện thoại để bé chưa đọc được chữ vẫn bấm đúng.

## Từng chỗ
- **Sảnh:** thẻ game thành nút lớn có hình vẽ nhô ra ngoài, nút chơi vàng. Giờ, mùa, thời tiết, tiếng, toàn màn hình có hình đổi theo trạng thái.
- **Nón Bay:** chọn chế độ bằng hình; chọn sân bằng **ảnh chụp sân thật**; chọn số người bằng hàng nón (nón trắng là máy). Tạm dừng và kết quả dùng nút dài có hình.
- **Tay cầm:** A và B là nút vòm nằm trong ổ, có hình và chữ theo từng game; cần gạt có mũi tên; chọn con vật có dấu tích.
- **Admin:** cùng kiểu, cỡ nhỏ.

## Trong code
- Hình: [shared/icons.js](../shared/icons.js), `icon('play')`. Vẽ bằng SVG, không dùng emoji.
- Nảy, sao, tiếng: [shared/juice.js](../shared/juice.js), gọi `juice()` một lần mỗi trang.
- Game mới dùng `ui.choose` là có sẵn: có `art` thì ra thẻ, chỉ có `icon` thì ra nút dài.
- Chữ mới trên tay cầm thì thêm vào `LOOK` trong [controller/pad.js](../controller/pad.js), không thêm thì nút chỉ có chữ.

Ảnh sân chụp lúc mở Nón Bay lần đầu của mỗi phiên, mất khoảng 2 giây trên máy Mac này.
