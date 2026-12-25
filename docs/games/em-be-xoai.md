# Baby Mango: New World Adventure

Tên tiếng Việt: **Em bé Xoài: Phiêu lưu thế giới mới**. Anh đặt ngày 24/12/2026, thay tên tạm "Dê Gọi Mưa".

> **CHƯA DUYỆT.** Xem [05-cho-duyet.md](../05-cho-duyet.md).

**Đề xuất, chờ anh chốt:** em bé **Xoài** (nhân vật thứ 25, mới thêm) là nhân vật chính. Xoài chui qua hốc cây xoài sau nhà và lạc sang thế giới mới, dê **Be** đi cùng. Ba thế giới đã chọn là ba hành trình: Làng quê → Đồ chơi → Vũ trụ kẹo màu.

Danh sách minigame bên dưới vẫn là bản cũ (truyện gọi mưa). Anh chốt truyện thì em xếp lại chặng cho khớp.

## Chế độ
- **Kể chuyện:** 4 chặng, 10 minigame, cộng sao từ đầu tới cuối.
- **Chơi nhanh:** 5 minigame ngẫu nhiên.
- **Tự chọn:** chơi một minigame bất kỳ.

Điểm: hạng 1 được 3 sao, hạng 2 được 2, hạng 3 được 1. Bằng điểm thì cùng hạng.

## Đợt 1: 10 minigame
| # | Chặng | Tên | Cách chơi | Nút | Vận động | Thắng |
|---|---|---|---|---|---|---|
| 1 | Đồng Hạn | Gánh Nước | Múc ở giếng, đổ vào chum của mình. Bị húc thì đổ nước | cần, A húc | vung | nhiều gánh nhất |
| 2 | Đồng Hạn | Đập Niêu | Niêu đu đưa trên đầu, đập đúng lúc. Niêu đỏ bị trừ | A | vung | nhiều điểm nhất |
| 3 | Đồng Hạn | Hứng Mưa Trái | Hứng trái chín, tránh đá | cần | cần | nhiều điểm nhất |
| 4 | Rừng Già | Nhảy Dây Rừng | Dây leo quét vòng, nhanh dần | A nhảy | nhún | trụ lâu nhất |
| 5 | Rừng Già | Suỵt! Hổ Ngủ | Hổ ngủ thì đi, hổ mở mắt thì đứng im | cần | cần | tới đích trước |
| 6 | Sông Mây | Đua Thuyền | Chèo trái, phải luân phiên, đều nhịp nhanh hơn | A, B | lắc | tới đích trước |
| 7 | Sông Mây | Mây Vỡ | Ô mây giẫm vào sẽ tan | cần, A nhảy | nhún | trụ lâu nhất |
| 8 | Cổng Trời | Né Sét | Tránh vòng sáng trước khi sét đánh | cần | cần | trụ lâu nhất |
| 9 | Cổng Trời | Húc Khỏi Mây | Húc bạn rơi khỏi đám mây đang nhỏ lại | cần, A húc | vung | trụ lâu nhất |
| 10 | Cổng Trời | Đánh Trống Trời | Gõ A hoặc B đúng lúc nốt chạm vạch | A, B | lắc | nhiều điểm nhất |

## Đợt sau
11 Bắt Đom Đóm · 12 Kéo Co · 13 Ô Ăn Quan Chạy · 14 Thả Diều · 15 Nặn Tò He (nhớ hình) · 16 Bịt Mắt Bắt Dê · 17 Xếp Bánh Chưng · 18 Cà Kheo · 19 Lật Nón Tìm Đôi · 20 Đi Cầu Khỉ · 21 Bắn Bi · 22 Rước Đèn (nối đuôi) · 23 Múa Lân (2 người một con) · 24 Hứng Mưa Về Làng (cả nhà cùng phe)

## Thêm minigame
Một file trong `minigames/`, xuất `{ id, chapter, title, how, layout, time, create(ctx) }`. `create` trả về `{ update(dt), scores() }`, tùy chọn `done()`.
