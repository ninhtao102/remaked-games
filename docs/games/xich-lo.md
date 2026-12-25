# Xích Lô Thần Tốc

> **Luật và toàn bộ hình đợt đầu (ba xe, ba đường, tám món đồ): đã duyệt 25/12/2026.** Chưa code luật đua.

Đua xích lô độ 3D, 8 xe, 3 vòng, chia màn hình 1–4 người. Thiếu người thì máy chạy cho đủ 8 xe.

## Lái
- Tự chạy tới, kéo cần xuống để phanh. Trẻ nhỏ chỉ cần lái trái phải.
- **Drift:** giữ B khi đang cua, tia lửa đổi màu vàng → hồng → lam. Thả ra được tăng tốc 0,6 / 1,1 / 1,8 giây.
- **Khởi hành:** bấm A đúng lúc hiện "ĐI!" được tăng tốc.
- Vệt mũi tên tăng tốc, dốc nhảy; đang tăng tốc thì băng qua cỏ không chậm, đó là đường tắt.
- **Hỗ trợ lái** (mặc định bật ở mức Dễ): kéo nhẹ xe về giữa đường.

## Ba kiểu xích lô
Nhân vật thuộc thế giới nào thì đạp xe của thế giới đó. Ba kiểu **chạy như nhau**, chỉ khác hình. Màu xe là màu người chơi.

| Xe | Thế giới | Hình |
|---|---|---|
| Xích Lô Tre | Làng quê | khung tre, thùng đan mây, chắn bùn cong, đèn lồng sau xe |
| Xích Lô Dây Cót | Đồ chơi | thùng nhựa có núm, bánh răng ở trục, chìa vặn dây cót quay sau lưng |
| Xích Lô Kẹo | Vũ trụ kẹo màu | bánh xe là bánh vòng phủ đường, khung kẹo gậy, thùng thạch trong |

Người đạp ngồi sau, thùng xe ở trước **chở món đồ vừa nhặt**, nên nhìn là biết bạn nào đang có gì. Bẻ lái thì cả thùng trước quay theo, đúng kiểu xích lô.

## Đồ trong giỏ tre
Một món một hình, dùng chung cho cả ba đường, để bé chỉ phải nhớ bảy hình.

| Đồ | Tác dụng | Hay ra khi |
|---|---|---|
| Ớt Hiểm | tăng tốc 1,5 giây | mọi hạng |
| Mít Lăn | lăn thẳng, nảy thành đường, xoay xe trúng | hạng giữa |
| Vũng Bùn | thả sau xe | hạng đầu |
| Ong Đuổi | đuổi xe ngay phía trước | hạng giữa, cuối |
| Nón Chắn | chắn một đòn, 8 giây | hạng đầu |
| Mây Mưa | xe phía trước ướt và chậm 3 giây | hạng cuối |
| Diều Kéo | tự lái và bay nhanh 4 giây | chỉ hạng chót |

Xe dẫn đầu không bao giờ nhận đồ mạnh. Máy chạy nhanh chậm nhẹ theo khoảng cách để cuộc đua luôn sát nhau.

## Đường đua
| # | Đường | Thế giới | Mức | Điểm riêng |
|---|---|---|---|---|
| 1 | **Phố Đèn Lồng** | Làng quê | Dễ | phố cổ lúc hoàng hôn, đường rộng, cầu ngói bắc qua sông, lũy tre, ruộng lúa |
| 2 | **Phòng Ngủ Khổng Lồ** | Đồ chơi | Vừa | đường nhựa đồ chơi trên sàn phòng, cầu vượt kê bằng khối gỗ, chui gầm giường, dốc nhảy |
| 3 | **Dải Kẹo Ngân Hà** | Vũ trụ kẹo màu | Khó | đường kẹo lơ lửng, lên cao xuống thấp, cua nghiêng, chui qua bánh vòng |

Hai đường cũ **Vịnh Đảo Đá** và **Đèo Mây** để đợt sau.

## Chế độ
Đua một đường, hoặc **Cúp Làng** (3 đường cộng điểm 10-8-6-5-4-3-2-1). Mức: Dễ, Vừa, Nhanh.

## Trong code
- `games/xich-lo/duong.js`: tim đường, bề rộng, độ cao, chỗ đặt giỏ quà, vệt tăng tốc, dốc nhảy. Hình và luật cùng đọc file này.
- `shared/art/duong.js`, `shared/art/xe.js`, `shared/art/do-dua.js`: phần hình.

## Đã kiểm (phần hình)
- Ba đường dài 445, 535, 560 đơn vị; chạy khoảng 25 giây một vòng, sẽ chỉnh lại khi có luật đua.
- Đã quét cả ba đường: không có vật nào chắn lòng đường ngoài giỏ quà và dốc nhảy. Cầu vượt cao hơn 5,5 so với đường bên dưới.
- Tốc độ vẽ riêng đường đua ở 1920 x 1080 trên máy Mac này: một người 6,7 đến 8,2 ms, bốn người 13,4 đến 15,1 ms mỗi khung hình. Để mượt 60 hình mỗi giây cần dưới 16,6 ms, **chưa tính 8 xe**, nên khi chia bốn màn hình phải có mức hình nhẹ hơn.
