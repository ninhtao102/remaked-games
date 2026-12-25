# Baby Mango: New World Adventure

Tên tiếng Việt: **Em bé Xoài: Phiêu lưu thế giới mới**. Anh đặt ngày 24/12/2026, thay tên tạm "Dê Gọi Mưa".

> **Cốt truyện: đã duyệt 25/12/2026.** Bảng 10 trò chia theo ba nơi bên dưới là bản em xếp lại, chờ anh xem. Làm sau Xích Lô.

Em bé **Xoài** chui qua hốc cây xoài sau nhà và lạc sang thế giới mới, dê **Be** đi cùng. Ba hành trình: Làng quê → Đồ chơi → Vũ trụ kẹo màu. Qua hết ba nơi thì hốc cây mở lại, cả nhóm về nhà.

## Chế độ
- **Kể chuyện:** 3 hành trình, 10 minigame, cộng sao từ đầu tới cuối.
- **Chơi nhanh:** 5 minigame ngẫu nhiên.
- **Tự chọn:** chơi một minigame bất kỳ.

Điểm: hạng 1 được 3 sao, hạng 2 được 2, hạng 3 được 1. Bằng điểm thì cùng hạng.

## Đợt 1: 10 minigame
| # | Nơi | Tên | Cách chơi | Nút | Vận động | Thắng |
|---|---|---|---|---|---|---|
| 1 | Làng quê | Gánh Nước | Múc ở giếng, đổ vào chum của mình. Bị húc thì đổ nước | cần, A húc | vung | nhiều gánh nhất |
| 2 | Làng quê | Đập Niêu | Niêu đu đưa trên đầu, đập đúng lúc. Niêu đỏ bị trừ | A | vung | nhiều điểm nhất |
| 3 | Làng quê | Hứng Mưa Trái | Hứng trái chín, tránh đá | cần | cần | nhiều điểm nhất |
| 4 | Đồ chơi | Nhảy Dây Cót | Thanh gạt đồ chơi quét vòng, nhanh dần | A nhảy | nhún | trụ lâu nhất |
| 5 | Đồ chơi | Suỵt! Gấu Ngủ | Gấu bông ngủ thì đi, gấu mở mắt thì đứng im | cần | cần | tới đích trước |
| 6 | Đồ chơi | Đua Thuyền Giấy | Chèo trái, phải luân phiên trong bồn tắm, đều nhịp nhanh hơn | A, B | lắc | tới đích trước |
| 7 | Vũ trụ kẹo màu | Kẹo Vỡ | Ô kẹo giẫm vào sẽ tan | cần, A nhảy | nhún | trụ lâu nhất |
| 8 | Vũ trụ kẹo màu | Né Sao Băng | Tránh vòng sáng trước khi sao rơi | cần | cần | trụ lâu nhất |
| 9 | Vũ trụ kẹo màu | Húc Khỏi Bánh | Húc bạn rơi khỏi chiếc bánh đang nhỏ lại | cần, A húc | vung | trụ lâu nhất |
| 10 | Vũ trụ kẹo màu | Đánh Trống Sao | Gõ A hoặc B đúng lúc nốt chạm vạch | A, B | lắc | nhiều điểm nhất |

## Đợt sau
11 Bắt Đom Đóm · 12 Kéo Co · 13 Ô Ăn Quan Chạy · 14 Thả Diều · 15 Nặn Tò He (nhớ hình) · 16 Bịt Mắt Bắt Dê · 17 Xếp Bánh Chưng · 18 Cà Kheo · 19 Lật Nón Tìm Đôi · 20 Đi Cầu Khỉ · 21 Bắn Bi · 22 Rước Đèn (nối đuôi) · 23 Múa Lân (2 người một con) · 24 Hứng Mưa Về Làng (cả nhà cùng phe)

## Thêm minigame
Một file trong `minigames/`, xuất `{ id, chapter, title, how, layout, time, create(ctx) }`. `create` trả về `{ update(dt), scores() }`, tùy chọn `done()`.
