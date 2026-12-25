# Sảnh chính

> **Đã duyệt cả ba version (25/12/2026).** Bản nào chạy là do cấu hình.

Một hòn đảo làng quê lơ lửng. Con vật của mỗi người đi lại thật trên đảo; đi tới cổng game rồi bấm A để vào. Cũng có thể bấm thẻ bằng chuột hoặc phím 1, 2, 3.

- **Giờ thật:** bình minh, ban ngày, hoàng hôn, đêm có sao và đèn.
- **Mùa:** xuân hoa đào, hạ phượng đỏ, thu lá vàng, đông sương giá.
- **Lễ:** Tết và Trung thu tính theo âm lịch, Halloween, Giáng sinh.
- **Thời tiết:** nắng, mây, mưa, giông, gió, tuyết, sương. Mặc định mô phỏng theo mùa. Muốn thời tiết thật thì điền `lat`, `lon` và `live: true` trong `config.json` (server sẽ gửi tọa độ làm tròn tới Open-Meteo).
- **Xem thử:** bấm nhãn mùa, thời tiết, giờ ở góc phải để đổi.
- **Cài đặt:** nút bánh răng góc phải, nút ☰ trên điện thoại hoặc phím Esc: bật tắt nhạc, âm lượng nhạc, đổi bài. Xem [12-nhac-nen.md](12-nhac-nen.md).
- **Cây sao:** mỗi lần thắng được sao, cây đa ở sảnh treo thêm đèn.

## Ba version
Vị trí cổng, đường đi, ao, nhà, cây **giống nhau** ở cả ba. Mùa, giờ, thời tiết, lễ chạy đủ ở cả ba.

| | V1 | V2 | V3 |
|---|---|---|---|
| Đảo | đĩa cỏ, chóp đá | mặt cỏ vẽ tay, đường lát đá, sân gạch hoa, vách đá nhiều lớp | thêm thác nước chảy từ ao xuống mây, rễ cây, đảo con bay quanh |
| Nhà, cây | khối trơn | mái ngói cong, cửa sổ sáng, giếng, đụn rơm, hàng rào | thêm khói bếp, dây phơi, cầu gỗ, cá chép, vịt bơi |
| Cổng Baby Mango | bậc đá, trống | đền mái ngói, quả xoài lớn | cổng xoáy chuyển động, ba thế giới tí hon bay quanh |
| Cổng Nón Bay | nón xoay trên bục | võ đài có cờ, nón lớn chạm viền | bầy nón bay vòng, vòng gió |
| Cổng Xích Lô | cột cờ ca rô | cổng đua, chồng lốp, xích lô chi tiết | đèn xuất phát nhấp nháy, bánh xe quay, cờ bay |
| Trời xa | đồi trơn | trời ba nấc màu, núi nhiều lớp, mây viền | thêm biển mây, núi đá vôi, khinh khí cầu, diều, chim, cầu vồng khi nắng |
| Đêm | đèn lồng | đèn lồng có quầng sáng | thêm đom đóm, trăng có quầng, sao nhấp nháy |

## Chọn version
Admin, mục **Sảnh**: xem cả ba cạnh nhau, đổi mùa, giờ, thời tiết, lễ. Riêng sảnh duyệt được nhiều bản cùng lúc.

**Bản nào chạy:** admin, mục **Cấu hình**, dòng **Version hình sảnh**:
- **Tự chọn theo sức máy** (mặc định): bắt đầu từ V3. Dưới 38 hình mỗi giây suốt 5 giây thì lùi một bản. Máy nhớ tới hết ngày, hôm sau thử lại từ V3.
- **V1 nhẹ nhất, V2 vừa, V3 đẹp nhất**: chạy đúng bản đó.

Bản chưa duyệt thì không bao giờ chạy; lúc đó lấy bản đã duyệt gần nhất. Thêm `?v=1` tới `?v=3` vào địa chỉ để xem thử.

Game nào chưa mở thì ở V2, V3 cổng vẫn đứng đó với biển **Sắp mở**; V1 thì ẩn cổng.

## Độ nặng
Máy Mac này, 1920 x 1080, ban ngày mùa hạ: V1 4,3 ms, V2 4,4 ms, V3 5,8 ms mỗi khung hình. Chưa đo trên máy khác.
