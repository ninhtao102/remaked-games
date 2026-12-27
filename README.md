# Xóm Quậy

Bộ web game chơi chung trong nhà cho trẻ con. TV hoặc máy tính là màn hình, điện thoại là tay cầm. Không cần tài khoản, không cần cài ứng dụng, chạy trong mạng Wi-Fi ở nhà.

![Sảnh Xóm Quậy chiều Giáng sinh, ba cổng vào ba game](docs/anh/sanh.webp)

| Game | Kiểu chơi | Số người | Tình trạng |
|---|---|---|---|
| [Nón Bay](#nón-bay) | Đấu trường ném nón | 1 đến 8 | Chơi được trọn vẹn |
| [Xích Lô Thần Tốc](#xích-lô-thần-tốc) | Đua xích lô, chia màn hình | 1 đến 4 | Chơi được trọn vẹn |
| [Baby Mango: New World Adventure](#baby-mango-new-world-adventure) | 43 mini game theo chuyện Tây Du | 1 đến 4 | Xong trò 1 đến 7, đang làm từng trò |

Thiếu người thì máy vào chơi cùng.

## Chạy và chơi

Cần Node.js 20. Mở Terminal trong thư mục `remaked-games` rồi chạy **đúng một lệnh** theo trường hợp của máy.

**1. Có nvm và Node.js 20:** tự chuyển sang Node 20 rồi chạy.

```bash
nvm use 20 && npm start
```

**2. Có Node.js 20, không có nvm:**

```bash
npm start
```

**Ngoại lệ, máy chưa có Node.js 20:** cài Node 20 rồi chạy luôn.

Đã có nvm:

```bash
nvm install 20 && npm start
```

Chưa có nvm (macOS, Linux): lệnh này cài nvm trước, rồi cài Node 20 và chạy.

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.42.0/install.sh | bash && . "$HOME/.nvm/nvm.sh" && nvm install 20 && npm start
```

Lần đầu máy tự cài thư viện nên cần có Internet, các lần sau thì không. Muốn tắt thì bấm Ctrl + C.

Khi Terminal hiện "XÓM QUẬY đã mở cửa!":

1. Trên TV hoặc máy tính, mở `http://localhost:8080`.
2. Điện thoại nối cùng Wi-Fi, quét mã QR trên màn hình, đặt tên và chọn nhân vật.
3. Gạt cần cho nhân vật đi tới cổng của một game rồi bấm nút A.

Trang admin mở ở `http://localhost:8090`, chỉ vào được trên chính máy đang chạy. Chạy kiểm thử bằng `npm test`.

File nhạc nền không có trong kho code. Máy mới tải về sẽ phát nhạc tự tổng hợp thay vào, tiếng động vẫn đủ.

Kết quả duyệt hình cũng không có trong kho code. Máy mới tải về vì thế chỉ có tám nhân vật, nhân vật và sân đấu hiện ở Version 1, chưa đẹp như ảnh bên dưới. Mở trang admin, chọn version rồi bấm **Duyệt** từng hình thì game dùng ngay.

## Tay cầm

![Tay cầm trên điện thoại khi chơi Nón Bay](docs/anh/tay-cam.webp)

| Nguồn | Di chuyển | Nút A | Nút B | Tạm dừng |
|---|---|---|---|---|
| Điện thoại | cần gạt bên trái | nút vàng lớn | nút xanh nhỏ | nút đỏ góc phải |
| Bàn phím, người thứ nhất | W A S D | Space | Shift trái | Esc |
| Bàn phím, người thứ hai | phím mũi tên | Enter | Shift phải | Esc |
| Tay cầm USB hoặc Bluetooth | cần trái | nút dưới | nút phải | Start |

Chữ trên nút điện thoại đổi theo từng game. Điện thoại còn có chế độ **Vận động**: nghiêng máy để lái, vung tay để ném. Chế độ này cần mở tay cầm qua HTTPS (cổng 8443). Lần đầu điện thoại sẽ cảnh báo chứng chỉ vì máy ở nhà tự ký.

## Nón Bay

Ném nón vào đối thủ, né nón của người khác, nón bay ra rồi quay về tay.

![Trận tám người ở Sân Đình](docs/anh/non-bay-san-dinh.webp)

- **Nút A** ném nón, giữ lâu thì ném xa hơn. Nón đang bay thì bấm A để gọi về.
- **Nút B** lướt để né.
- **Ba chế độ:** Đấu tự do, Hai phe, Giữ Trống.
- **Tám sân:** Sân Đình, Chợ Nổi, Hang Đèn, Đỉnh Tuyết, Thảm Phòng Ngủ, Đường Ray Gỗ, Vành Đai Kẹo, Trạm Bóng Nảy.
- **Sáu loại bùa** nhặt trên sân.

![Trận ở Chợ Nổi, rơi xuống sông là ướt](docs/anh/non-bay-cho-noi.webp)

Luật đầy đủ: [docs/games/non-bay.md](docs/games/non-bay.md).

## Xích Lô Thần Tốc

Tám xe đua ba vòng. Xe tự chạy, người chơi chỉ lái, drift và dùng đồ.

![Bốn người đua ở Phố Cổ Hà Nội, mỗi người một góc màn hình](docs/anh/xich-lo-bon-nguoi.webp)

- **Nút B** giữ khi vào cua để drift, tia lửa đổi màu thì thả ra để tăng tốc.
- **Nút A** dùng món đồ vừa nhặt. Có bảy món, từ Ớt Hiểm tăng tốc tới Diều Kéo cho xe cuối bảng.
- **Chín đường đua:** Phố Đèn Lồng, Phòng Ngủ Khổng Lồ, Dải Kẹo Ngân Hà, Phố Cổ Hà Nội, Tam Đảo, Sa Pa, Quy Nhơn, Nha Trang, Đà Lạt.
- Đua một đường hoặc đua cúp ba đường. **Ba cúp:** Ba Thế Giới, Phố Núi, Biển và Hoa.
- **Ba mức tốc độ:** Dễ, Vừa, Nhanh. Mức Dễ có máy đỡ lái cho bạn nhỏ.

![Đua một mình ở Sa Pa, ruộng bậc thang và cáp treo](docs/anh/xich-lo-sa-pa.webp)

Luật đầy đủ: [docs/games/xich-lo.md](docs/games/xich-lo.md).

## Baby Mango: New World Adventure

Em bé Xoài và các bạn đi thỉnh kinh qua 43 mini game. Trước khi chơi, mỗi bạn tự phối mũ, áo, khăn và binh khí của thầy trò Đường Tăng cho nhân vật của mình.

![Chọn đồ thầy trò cho bốn nhân vật](docs/anh/baby-mango-phoi-do.webp)

- **Phiêu lưu:** đi theo chuyện trên bản đồ, 36 trò chia bốn chương.
- **Tiệc:** chơi theo giờ, tự xếp danh sách trò, hoặc chọn đúng một trò.

Trò nào làm xong thì sáng lên trong menu. Hiện có trò 1 đến 7.

### Phiêu lưu trên bản đồ

Bốn bạn nối đuôi nhau đi trên bản đồ, mỗi trò là một nơi. Hiện có bản đồ chương 1, đi tới nơi nào cũng được, không khóa trò.

![Bản đồ chương 1, bốn bạn đang đứng ở Long Cung](docs/anh/baby-mango-ban-do.webp)

- Một bạn dẫn đường: gạt cần để đi, nút A để chơi, nút B để xem cả bản đồ. Tới nơi thì có giọng đọc kể chuyện trước khi vào trò.
- Chơi xong thì kinh cộng dồn vào bảng của bốn bạn. Chơi lại một trò thì lấy lần nhiều kinh nhất.
- Tắt máy, lần sau mở lại vẫn đi tiếp được từ chỗ cũ.

| Màn chờ, chạy đúng bốn bạn đang chơi | Cộng kinh sau mỗi trò |
|---|---|
| ![Bốn bạn chạy trên nền núi trong lúc chờ](docs/anh/baby-mango-man-cho.webp) | ![Bảng kinh thỉnh được của bốn bạn](docs/anh/baby-mango-cong-kinh.webp) |

### Trò 1: Chui ra từ trứng đá

Mỗi bạn ở trong một quả trứng đá, lăn húc nhau khỏi vách núi. Mỗi bạn có năm mạng, vành đá ngoài nứt rồi rơi dần, ai còn lại cuối cùng thì thắng và trứng nở.

![Bốn quả trứng đá trên vách núi](docs/anh/baby-mango-trung-da.webp)

| Thẻ bài giới thiệu | Màn hướng dẫn |
|---|---|
| ![Thẻ bài bốn người chơi](docs/anh/baby-mango-the-bai.webp) | ![Cách chơi trò 1](docs/anh/baby-mango-cach-choi.webp) |

### Trò 2: Bắn ná lên ngôi vua

Bốn bạn nằm trong bốn cái ná, tay ôm cây thụt cắm xuống đất. Đồng hồ chạy từ 5,000 về 0,000, nhấc cây thụt càng sát số 0 càng nhiều điểm. Nhấc xong thì ná bắn nhân vật bay lên trời rồi rơi tõm xuống hồ. Chơi năm lượt, ai nhiều điểm nhất thì thắng.

![Bốn bạn nằm ná, đồng hồ đang đếm về 0](docs/anh/baby-mango-ban-na.webp)

- Chỉ dùng **nút A**, mỗi lượt được bấm một lần. Trên điện thoại cả màn hình là một nút tròn lớn.
- Bấm muộn thì lượt đó không có điểm.
- Game đo độ trễ Wi-Fi của từng điện thoại rồi trừ đi, nên bấm bằng điện thoại hay bàn phím đều công bằng.

| Màn hướng dẫn | Vừa nhấc cây thụt | Điểm từng lượt |
|---|---|---|
| ![Cách chơi trò 2](docs/anh/baby-mango-ban-na-cach-choi.webp) | ![Nhân vật lóe sáng rồi bay lên](docs/anh/baby-mango-ban-na-bay.webp) | ![Thời gian và điểm của bốn bạn](docs/anh/baby-mango-ban-na-diem.webp) |

### Trò 3: Không sợ cay

Hai đội đấu nhau 60 giây. Mỗi đội có một bạn ném đứng trên bệ và một bạn ăn chạy dưới sân. Bạn ném thả ớt về sân mình, thả đá sang sân bên kia. Bạn ăn chạy tới vệt vàng để đớp ớt, tránh vệt đỏ có dấu X. Làm đúng liền năm lần thì cả đội bốc lửa, điểm được nhân rưỡi.

![Hai đội ném ớt, ném đá, Đội Hổ đang bốc lửa](docs/anh/baby-mango-khong-cay.webp)

- Chỉ dùng **cần gạt**: bạn ném gạt sang trái hoặc phải, bạn ăn gạt để chạy.
- Ném nhầm hoặc trúng đá thì bị trừ điểm. Càng về cuối đá rơi càng nhiều.
- Chơi lại thì đổi vai. Một hoặc hai bạn cũng chơi được, máy vào thay chỗ trống.

| Chia hai đội | Màn hướng dẫn | Đội thua xì khói |
|---|---|---|
| ![Đội Rồng gặp Đội Hổ](docs/anh/baby-mango-khong-cay-hai-doi.webp) | ![Cách chơi của bạn ném](docs/anh/baby-mango-khong-cay-cach-choi.webp) | ![Đội Hổ thắng, Đội Rồng xì khói](docs/anh/baby-mango-khong-cay-an-mung.webp) |

### Trò 4: Nhổ cột vàng

Bốn bạn thi nhổ cột vàng ở sân Long Cung trong 55 giây. Kéo càng nhanh thì mỗi lần cột lên càng nhiều. Nhổ bật cột lên là được thưởng, xong càng sớm thưởng càng lớn. Dưới mỗi cột giấu một món đồ, bạn thắng giơ món của mình lên khoe.

![Bốn bạn nhổ cột ở Long Cung, một bạn vừa nhổ được cây chổi](docs/anh/baby-mango-nho-cot.webp)

- Trên điện thoại dùng **hai ngón**: ngón phải giữ nút **NẮM**, ngón trái đẩy cần lên thật nhanh, rồi thả cả hai và làm lại.
- Hết giờ mà chưa ai nhổ được thì bạn kéo cột cao nhất thắng.
- Các bạn chơi nhổ xong hết thì trận dừng, không đợi máy.

| Màn hướng dẫn | Đang kéo | Bạn thắng khoe đồ |
|---|---|---|
| ![Cách chơi trò 4 bằng hai ngón tay](docs/anh/baby-mango-nho-cot-cach-choi.webp) | ![Bốn cột vừa nhô lên khỏi cát](docs/anh/baby-mango-nho-cot-dang-keo.webp) | ![Xoài thắng, giơ cây chổi](docs/anh/baby-mango-nho-cot-an-mung.webp) |

### Trò 5: Nhảy bên bờ biển

Hai đội thi nhảy trên bãi biển đêm. Mũi tên chạy từ biển vào theo nhạc, chạm vòng thì vuốt đúng hướng. Càng đúng nhịp càng nhiều điểm, "Tuyệt vời" liền nhau thì điểm tăng dần. Cuối bài là phần XOAY: vẽ vòng tròn thật nhanh để lấy thêm điểm.

![Bốn bạn đang nhảy, Đội Rồng được Tuyệt vời 19 lần liền](docs/anh/baby-mango-nhay-bien.webp)

- Trên điện thoại dùng **hai ngón cái cùng vuốt** theo hướng mũi tên.
- Ở màn hướng dẫn, game đo xem TV chậm bao nhiêu rồi trừ đi, nên chiếu qua AirPlay vẫn canh nhịp được.
- Mỗi trận phát một bài, trận sau đổi bài. Từ ba bạn trở lên, chơi lại thì đổi bạn cùng đội.
- Mức Dễ có ít mũi tên hơn, hợp với bé nhỏ.

| Màn hướng dẫn | Phần XOAY | Đội thắng |
|---|---|---|
| ![Cách chơi trò 5 bằng hai ngón cái](docs/anh/baby-mango-nhay-bien-cach-choi.webp) | ![Bốn bạn xoay trên sàn ô màu](docs/anh/baby-mango-nhay-bien-xoay.webp) | ![Đội Hổ ăn mừng bên bờ biển](docs/anh/baby-mango-nhay-bien-an-mung.webp) |

### Trò 6: Lẻn vào âm phủ

Bốn bạn nhảy vào hố lửa ở cổng âm phủ rồi rơi mãi trong lòng núi. Cứ một lúc lại có một bức tường đá lao tới, trên tường khoét một cái lỗ. Vẽ đúng hình cái lỗ thì chui lọt, vẽ sai hoặc vẽ chậm thì đâm sầm vào tường. Hết 20 bức thì rơi tới đáy, ai nhiều điểm nhất thắng.

![Bốn bạn đang rơi, hai bạn vừa vẽ xong chữ L trước khi tường tới](docs/anh/baby-mango-am-phu.webp)

- Trên điện thoại dùng **một ngón vẽ thẳng lên màn hình**, chạm là đặt bút, nhấc ngón là xong. Vẽ sai thì vẽ lại ngay, kịp thì vẫn qua.
- Vẽ càng giống càng nhiều điểm, "Tuyệt vời" liền nhau thì được cộng thêm. Đâm tường không mất điểm, không ai bị loại.
- Có tám hình, từ gạch thẳng tới bậc thang. Tường tới ngày càng nhanh.

| Miệng hố lửa | Màn hướng dẫn | Bạn thắng dưới đáy hố |
|---|---|---|
| ![Đếm ngược bên hố lửa trước cổng âm phủ](docs/anh/baby-mango-am-phu-mieng-ho.webp) | ![Cách chơi trò 6 bằng một ngón tay](docs/anh/baby-mango-am-phu-cach-choi.webp) | ![Bạn số 1 thắng, bốn bạn đứng trên bệ đá giữa dung nham](docs/anh/baby-mango-am-phu-an-mung.webp) |

Chơi trước camera thì chọn một trong hai kiểu:

- **Vẽ hình**, tới bốn bạn: nắm hai tay lại rồi vẽ theo cái lỗ, tách hai tay ra là vẽ xong.
- **Tạo dáng**, tới hai bạn: cả người xếp theo cái lỗ hình người, có chữ T, chữ Y, side squat, lunge ngang và nhiều dáng khác.

![Kiểu Tạo dáng, hình người màu vàng nhắc dáng cần xếp](docs/anh/baby-mango-am-phu-tao-dang.webp)

### Trò 7: Bắn sổ sinh tử

Trong điện Diêm Vương, trang sổ sinh tử bay khắp nơi. Bốn bạn đứng sau bốn khẩu súng mực hình rồng, ngắm rồi bắn mực vào từng trang. Hết 60 giây, ai nhiều điểm nhất thắng.

![Bốn bạn bắn mực vào những trang sách bay trước ngai Diêm Vương](docs/anh/baby-mango-ban-so.webp)

- Trên điện thoại **gạt cần để ngắm, bấm nút BẮN**. Giữ nút thì súng tự bắn, hợp với bé nhỏ.
- Trang xanh 150 điểm, trang vàng 300 điểm. Ai bắn trúng trước thì được, bắn trượt không mất điểm.
- Giữa trận Diêm Vương chui lên che màn hình. Gần cuối hiện ra quyển sách khổng lồ, phát nào trúng cũng có điểm, sách vỡ thì trang vàng văng đầy trời.

| Màn hướng dẫn | Diêm Vương che màn | Sách khổng lồ | Cả nhà ăn mừng |
|---|---|---|---|
| ![Cách chơi trò 7 bằng cần gạt và nút BẮN](docs/anh/baby-mango-ban-so-cach-choi.webp) | ![Diêm Vương khổng lồ giơ hai tay trêu, mực bắn tung tóe](docs/anh/baby-mango-ban-so-che-man.webp) | ![Bốn bạn cùng bắn quyển sách khổng lồ khi còn 6 giây](docs/anh/baby-mango-ban-so-sach-to.webp) | ![Bạn số 1 thắng, Diêm Vương dính mực đầy mặt ngồi phía sau](docs/anh/baby-mango-ban-so-an-mung.webp) |

Chơi trước camera, tới bốn bạn: tay phải làm khẩu súng để ngắm, tay trái ngửa rồi vỗ nhẹ từ dưới lên là bắn.

![Màn hướng dẫn trò 7 kiểu vỗ tay](docs/anh/baby-mango-ban-so-vo-tay.webp)

### Trò 8: Người giữ ngựa trời

Hai đội thi cho ngựa trời ăn trên sân băng trong 90 giây. Chạy tới máng cỏ đang sáng để lấy một bó, rồi mang về cho ngựa thật nhanh. Cỏ rơi dần dọc đường, tới càng sớm càng nhiều điểm.

![Ba bạn đang ôm cỏ chạy về, ngựa vừa ăn xong một bó](docs/anh/baby-mango-ngua-troi.webp)

- Trên điện thoại **gạt cần để chạy, bấm nút LAO** để vọt tới. Lao trúng bạn đội kia thì bó cỏ của bạn ấy hụt đi 200 điểm.
- Lao xong nút tối đi, sáng dần lại trong 1,5 giây thì bấm được tiếp.
- Mười lăm giây máng cỏ đổi chỗ một lần. Từ ba bạn trở lên, chơi lại thì đổi bạn cùng đội.
- Ở màn hướng dẫn, ai gạt cần thì chạy thử được ngay.

| Vào trận | Màn hướng dẫn | Lao trúng đội bạn | Đội thắng |
|---|---|---|---|
| ![Ngựa đói bụng, máy quay sát mặt ngựa](docs/anh/baby-mango-ngua-troi-vao-tran.webp) | ![Cách chơi trò 8 bằng cần gạt và nút LAO](docs/anh/baby-mango-ngua-troi-cach-choi.webp) | ![Hai bạn vừa bị đụng, cỏ văng ra](docs/anh/baby-mango-ngua-troi-lao.webp) | ![Đội Rồng thắng, đứng cạnh con ngựa no bụng](docs/anh/baby-mango-ngua-troi-an-mung.webp) |

![Tay cầm trò 8, nút LAO vừa bấm đang tối đi](docs/anh/baby-mango-ngua-troi-nut-lao.webp)

Trò này chưa chơi trước camera được. Bạn nào đang bật vận động thì máy chơi thay.

### Trò 9: Hội bàn đào

Vườn đào trên trời mở hội. Bốn bạn bưng chồng đĩa đào đi theo thảm đỏ tới bàn của Vương Mẫu, đặt xuống rồi quay ra bưng chồng mới. Hết 100 giây, ai nhiều điểm nhất thì thắng.

![Bốn bạn bưng những chồng đào cao đi trên thảm đỏ](docs/anh/baby-mango-hoi-dao.webp)

- Trên điện thoại chỉ có **một cần gạt**: gạt nhẹ thì đi êm, gạt hết thì đi nhanh nhưng đĩa rơi từng cái. Vòng quanh cần màu xanh là êm, màu cam là đang vội.
- Chồng đào cao dần từ 2 tới 12 đĩa. Càng nhiều đĩa còn trên tay lúc đặt thì điểm càng vọt.
- Đụng bạn khác thì cả hai chồng cùng lắc.
- Gần nửa trận, bờ đá nháy vàng rồi biến mất. Bước hụt là ngã xuống ao sen.

| Màn hướng dẫn | Bờ đá sắp mất | Ăn mừng |
|---|---|---|
| ![Cách chơi trò 9: gạt nhẹ và gạt mạnh](docs/anh/baby-mango-hoi-dao-cach-choi.webp) | ![Bờ đá nháy vàng, chữ Coi chừng ngã xuống ao](docs/anh/baby-mango-hoi-dao-sap-mat-bo.webp) | ![Bạn thắng đứng cạnh bàn tiệc của Vương Mẫu](docs/anh/baby-mango-hoi-dao-an-mung.webp) |

![Tay cầm trò 9, bên phải là chồng đào còn 6 đĩa](docs/anh/baby-mango-hoi-dao-dien-thoai.webp)

Trò này cũng chưa chơi trước camera được. Bạn nào đang bật vận động thì máy chơi thay.

Danh sách 43 trò và tiến độ: [docs/games/em-be-xoai.md](docs/games/em-be-xoai.md).

## Có gì dùng chung cho cả ba game

- **25 nhân vật** dáng quân cờ thuộc ba thế giới: làng quê, đồ chơi, vũ trụ kẹo màu.
- **Ba bản hình** nhẹ, vừa, đẹp. Game tự chọn theo sức máy, hoặc chọn tay trong admin.
- **Sảnh đổi theo ngày thật:** mùa, lễ Tết, giờ trong ngày, kèm thời tiết mô phỏng theo mùa.
- **Trang admin** bật tắt nhân vật, sân, đường đua, món đồ, chọn nhạc và duyệt hình trước khi vào game.

## Trong thư mục có gì

| Thư mục | Nội dung |
|---|---|
| `server/` | Máy chủ Node: phát trang web, nối điện thoại với màn hình, API admin |
| `web/` | Sảnh trên màn hình lớn |
| `controller/` | Trang tay cầm trên điện thoại |
| `games/` | Mỗi game một thư mục |
| `shared/` | Hình 3D, âm thanh, giao diện và phần đọc tay cầm dùng chung |
| `admin/` | Trang admin |
| `cloudflare/` | Bản chạy trên Cloudflare để chơi bằng thiết bị ngoài nhà, có passcode. Xem [docs/16](docs/16-dua-len-cloudflare.md) |
| `docs/` | Đặc tả, luật chơi, tiến độ. Bắt đầu từ [docs/00-tong-quan.md](docs/00-tong-quan.md) |
| `test/` | Kiểm thử tự động |

`data/` (cấu hình, kết quả duyệt) và `shared/music/` (nhạc nền) chỉ có trên máy nhà.

Game viết bằng JavaScript thuần với [three.js](https://threejs.org), không có bước build. Hình trong game vẽ bằng code.

Làm việc hằng ngày ở nhánh `develop`.
