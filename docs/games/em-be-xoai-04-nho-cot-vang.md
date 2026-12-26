# Trò 4: Nhổ cột vàng

> **Anh duyệt kế hoạch 26/12/2026**: điện thoại hai ngón; vận động ba bài: nâng tạ thẳng tay, squat nhanh, burpee. **Anh duyệt cả 18 hình cùng ngày**, ảnh đại diện là Xoài, dặn sửa đuôi cá (đã sửa: đuôi dựng đứng, thêm vây và mắt). Màn hướng dẫn và màn chơi xong 26/12, **anh duyệt trò 4 cùng ngày**. Mở trong menu, hoặc vào thẳng bằng `?thu=4`. Theo game gốc: Pulling The "Gold Pillar", [video phút 24:42](https://www.youtube.com/watch?v=G2yg4iM1Hjs&t=1482).

## Trò này chơi thế nào
Dưới Long Cung có bốn cây cột vàng cắm sâu, mỗi bạn một cây. Đây là đoạn Tôn Ngộ Không đi lấy gậy Như Ý.

- Cúi xuống nắm cột, kéo lên, buông ra, rồi nắm lại kéo tiếp. **Làm càng nhanh, càng dứt khoát thì cột lên càng nhiều.**
- Mỗi lần kéo hiện một chữ khen: Cố lên, Được đấy, Tốt, Rất tốt, Tuyệt vời.
- Cột lên hết thì bật ra. Hóa ra ở dưới chỉ là một món đồ bé tí, buồn cười.
- Ai nhổ ra trước được thưởng nhiều điểm hơn.

## Điều khiển
| Bản gốc | Trên điện thoại |
|---|---|
| Giữ nút | ngón phải giữ nút **NẮM** |
| Đẩy cần lên | ngón trái đẩy cần lên: **KÉO** |
| Thả nút | thả cả hai, rồi làm lại từ đầu |

**Anh chốt 26/12: hai ngón, giống bản gốc.** Phải thả cả nút lẫn cần thì mới nắm lại được.

Tay cầm rời và bàn phím: giữ nút A, đẩy cần hoặc phím lên.

## Luật đo từ bản gốc
Em đọc điểm và chữ khen của trận trong video, cứ một phần mười giây một lần, đủ 26 lần kéo của người chơi.

| Việc | Bản gốc | Làm theo |
|---|---|---|
| Cột cao | 1.280 điểm chiều cao, lên tới đâu điểm tới đó | y vậy |
| Một lần kéo | cột lên trong khoảng 0,4 giây | y vậy |
| Nhịp nhanh nhất | khoảng 0,8 giây một lần kéo | y vậy |
| Tuyệt vời | cột lên 50 tới 71 | y vậy |
| Rất tốt | 32 tới 47 | y vậy |
| Tốt | 26 | y vậy |
| Cố lên (kéo hụt) | 3 | y vậy |
| Được đấy | chỉ thấy ở máy | khoảng 15* |
| Thời gian | khoảng 55 giây, không hiện đồng hồ | 55 giây, **10 giây cuối hiện đồng hồ*** |
| Thưởng nhổ xong | số giây còn lại × 230 | y vậy |
| Thưởng cuối trò | hạng 1 được 5 quyển kinh, hạng 2 được 3, hạng 3 được 1, hạng 4 không có | y vậy |
| Hết trận sớm | đợi hết giờ, kể cả khi chỉ còn máy | **anh chốt 26/12: các bạn thật nhổ xong hết thì dừng luôn, không đợi máy** |
| Hai đầu cột màu vàng, thân đỏ | thấy đầu vàng dưới là sắp nhổ xong | y vậy |

Trong trận đó người chơi nhổ xong ở giây 25, được 8.107 điểm. Hai máy xong ở giây 53 và 55, máy thứ tư không kịp.

**Chưa rõ:** video không quay tay cầm, nên em không biết chính xác bản gốc tính mạnh yếu bằng gì. Màn hướng dẫn chỉ ghi "giữ nút rồi đẩy cần lên nhanh hết mức". Em đề xuất tính theo **khoảng cách từ lúc nắm tới lúc cần lên hết**: càng ngắn càng mạnh. Thả tay sớm thì kéo hụt.*

## Số người
Bốn người đấu nhau, ai lo cột người nấy. Thiếu người thì máy vào chơi.

| Máy | Nhổ xong lúc |
|---|---|
| Dễ | thường không kịp* |
| Thường | khoảng giây 53, như máy trong video |
| Ác mộng | khoảng giây 32* |

Bé chỉ được chữ "Tốt", nhịp hơn một giây một lần, thì vừa kịp nhổ ra lúc gần hết giờ.

## Luật đã viết
Nằm ở `games/em-be-xoai/tro/nho-cot-luat.js`, có 7 test.

| Lần kéo | Điện thoại: từ lúc nắm tới lúc cần lên hết | Cột lên |
|---|---|---|
| Tuyệt vời | tới 0,12 giây | 50 tới 71 |
| Rất tốt | tới 0,22 giây | 32 tới 47 |
| Tốt | tới 0,4 giây | 24 tới 29 |
| Được đấy | lâu hơn, hoặc đẩy khi chưa nắm chắc (dưới 0,15 giây) | 13 tới 18 |
| Cố lên | thả tay sớm | 3 |

- Vào trận là kéo được ngay, như bản gốc.
- Máy chạy thử 100 trận mỗi mức: Dễ không trận nào kịp; Thường kịp 97 trận, trung bình ở giây 53; Ác mộng kịp cả 100, ở giây 32.

## Vận động
**Anh chốt 26/12 ba bài:** cầm tạ nâng thẳng tay, squat hoặc deep squat thật nhanh, burpee. Em hiểu là **bài nào cũng kéo được cột, ai thích bài nào làm bài đó**, đổi giữa trận cũng được, máy tự nhận ra.

| Bài | Nắm cột | Kéo cột | Mỗi lần kéo mạnh gấp |
|---|---|---|---|
| Nâng tạ | hạ hai tay xuống ngang hông, hoặc co tạ về vai | nâng thẳng hai tay quá đầu | 1,25 |
| Squat | ngồi xuống | đứng bật dậy | 1,75 |
| Deep squat | ngồi sâu, hông thấp gần đầu gối | đứng bật dậy | 2,25 |
| Burpee | chống tay, nằm sấp | đứng dậy | 4,4 |

Bài càng lâu và càng mệt thì mỗi lần kéo càng nhiều, để ai chọn bài nào cũng nhổ xong cùng lúc:

| Làm đều, nhanh | Số lần | Nhổ xong ở giây |
|---|---|---|
| Nâng tạ | 27 | 33 |
| Squat | 20 | 34 |
| Deep squat | 16 | 34 |
| Burpee | 8 | 32 |

Làm chậm hơn thì có thể không kịp 55 giây, như bản gốc.

### Mỗi bài nhanh chậm tính sao
| Mức khen | Nâng tạ (lúc tay đi lên) | Squat (cả lần) | Deep squat (cả lần) | Burpee (cả lần) |
|---|---|---|---|---|
| Tuyệt vời | 0,14 giây | 0,95 | 1,15 | 2,6 |
| Rất tốt | 0,22 | 1,3 | 1,6 | 3,6 |
| Tốt | 0,4 | 1,8 | 2,2 | 5 |
| Được đấy | 0,9 | 3 | 3,5 | 8 |

Mốc nâng tạ lấy từ số đo lần anh đứng thử. Mốc squat và burpee là em ước tính*, chưa đo người thật.

### Chỗ khó
| Khó | Xử lý |
|---|---|
| Một động tác bị đếm hai lần (squat xong giơ tay, burpee xong nhảy vỗ tay) | trong nửa giây sau squat, hơn một giây sau burpee, giơ tay không tính thêm |
| Nằm sấp thì camera mất người | mất người trên 0,35 giây rồi đứng dậy vẫn tính là burpee. Màn chơi trò này đợi khoảng 4 giây* mới cho máy chơi hộ, trò khác đợi 2 giây |
| Vẫy tay ở trên cao | không tính, tay phải xuống mới nắm lại được |
| Camera nháy | động tác nhanh quá sức người thì bỏ |

### An toàn và chỗ đứng
- Nâng tạ và squat: mỗi bạn rộng khoảng 0,8 mét, tối đa 4 bạn.
- Burpee: mỗi bạn cần khoảng 1,2 × 2 mét, sàn không trơn, dẹp bàn ghế. Em đề xuất **tối đa 2 bạn*** làm burpee cùng lúc.
- **Bé để tay không** hoặc cầm chai nước nhỏ. Tạ thật chỉ cho người lớn, và không vung nhanh. Nhìn quạt trần trước khi nâng.

### Đã thử
Hai người giả chạy qua máy đo người thật: tạ 8/8, squat 6/6, deep squat 6/6, burpee 4/4 mỗi người, không đếm thừa. **Chưa có người thật thử.** Thử ở `/van-dong`, mục "Trò 4, kéo cột".

## Giọng đọc
Giọng Trúc Ly. Trong trận không câu nào đè câu nào.

| Lúc | Đọc |
|---|---|
| Thẻ trò chơi | "Nhổ cột vàng", "Nhổ cột thật nhanh!" |
| Hướng dẫn, điện thoại | "Giữ nút Nắm, đẩy cần lên để kéo, rồi thả ra làm lại!", "Ai cũng kéo thử một cái nhé!" |
| Hướng dẫn, vận động | đọc từng bước trên tờ: "Nâng thẳng hai tay lên: kéo!", "Squat: ngồi xuống nắm cột", "Burpee: chống tay xuống sàn"… và "Làm bài nào cũng được, đổi bài cũng được". **15 câu đã ghi tiếng** |
| Có bạn thấy đầu vàng đầu tiên | "Bin sắp nhổ được rồi!" |
| Có bạn nhổ xong đầu tiên | "Bin nhổ được cột rồi!" |
| Còn 10 giây | "Còn mười giây nữa thôi!" |
| Kết quả | "Bin về nhất! Cả nhà vỗ tay nào!" |
| 4 giây* chưa kéo | "Giữ nút Nắm rồi đẩy cần lên nào!" hoặc "Nâng tay, squat hay burpee, bài nào cũng được!" |

**Không đọc chữ khen.** Bốn bạn kéo cùng lúc thì mỗi giây có bốn, năm chữ, đọc ra là loạn. Thay bằng tiếng động: kéo càng mạnh tiếng càng cao, tiếng của máy nhỏ hơn và có hạn mức như trò 3.

## Hình đã vẽ
18 hình, xem ở Xưởng: Baby Mango › 4. Nhổ cột vàng. Code: `shared/art/cot-vang.js`, `long-cung.js`, `bang-nho-cot.js`, `nguoi-mau.js` (ba bài tập).

| Nhóm | Gồm |
|---|---|
| Cột | cột Như Ý: hai đầu vàng chạm rồng mây, thân đỏ có vạch mốc để thấy cột đang lên |
| Khung cảnh | Long Cung: san hô, cỏ biển, lan can đá, tia nắng xuyên nước, cá bơi, bong bóng |
| Hiệu ứng | nước xoáy và ánh sáng phun lên từ lỗ cột, mạnh dần theo độ cao |
| Dáng nhân vật | cúi ôm cột, rướn người kéo, bật ngửa ôm món đồ, mệt lả khi hết giờ |
| Món đồ dưới cột | xem mục dưới |
| Màn và bảng | thẻ trò chơi, tờ hướng dẫn điện thoại, tờ hướng dẫn vận động, chữ khen năm mức, ô điểm |
| Ảnh đại diện | Xoài mặc đồ Tôn Ngộ Không đang kéo cột, anh chọn 26/12. Ảnh ở ô chọn trò: `games/em-be-xoai/anh/4.webp` |

Cột, khung cảnh và món đồ có ba bản hình như mọi trò.

### Món đồ nhổ lên
Bản gốc nhổ lên cây thụt bồn cầu có cán vàng, mỗi bạn một kiểu. Em đề xuất **bốn món khác nhau, bốc ngẫu nhiên**: cây thụt, cây chổi, cái muôi múc canh, cây kẹo bông.*

## Đã thử cả trận (26/12)
Code: `games/em-be-xoai/tro/nho-cot.js`. Điện thoại: `layout.keo` trong `controller/pad.js`.

| Thử | Kết quả |
|---|---|
| Bốn điện thoại giả, đẩy cần nhanh chậm khác nhau | xếp hạng đúng thứ tự nhanh chậm, kinh 5, 3, 1, 0; cả bốn xong thì hết trận luôn |
| Hai người giả trước camera | nâng tạ 8/8, burpee 3/3, squat 3/3, không đếm thừa |
| Bước ra khỏi khung hình | máy kéo hộ sau 4 giây, bước vào lại thì trả sau 0,3 giây |
| Rớt mạng điện thoại | máy kéo hộ ngay |
| Tiệc hai trò liền nhau, tạm dừng, chơi lại | chạy hết, không lỗi |
| Ba bản hình, màn 16:9 và 4:3 | V3 khoảng 300 lượt vẽ, 60 hình một giây trên máy này |
| Giọng đọc trong trận | không câu nào đè nhau |

**Chưa thử:** người thật tập ba bài, điện thoại thật, TV, cách đọc chữ "Squat" và "Burpee".

## Em tự đề xuất, anh sửa nếu không ưng
1. Cách tính mạnh yếu ở mục "Chưa rõ", và mức "Được đấy".
2. Hiện đồng hồ ở 10 giây cuối. Bản gốc không có.
3. Mỗi bài tập kéo mạnh gấp bao nhiêu, và mốc nhanh chậm của squat, burpee.
4. Bốn món đồ dưới cột.
5. Mức Dễ và Ác mộng của máy.
6. Ai nhổ xong thì giơ món đồ lên nhảy cổ vũ các bạn còn lại.
7. Bên phải mỗi cột là nhân vật, trên thân cột có số 200, 400… để thấy đã kéo được bao nhiêu.
8. Tối đa 2 bạn làm burpee cùng lúc.
9. Bốn món đồ dưới cột chia ngẫu nhiên, mỗi bạn một món khác nhau.
10. Các bạn thật nhổ xong hết thì nán 2 giây* cho thấy cột bật ra rồi mới dừng. Có bạn đang rớt mạng thì nán 6 giây* để kịp vào lại.
11. Chưa ai nhổ được mà hết giờ thì bạn kéo cao nhất thắng.

Số có dấu * là em đặt tạm, chỉnh lại ở bước thử.

## Các bước
| # | Bước | Ra cái gì | Ai duyệt | Xong |
|---|---|---|---|---|
| 1 | Kế hoạch | file này | **anh** | 26/12 |
| 2 | Luật chơi | luật, luật nhận động tác, bảng câu đọc vào file này | | 26/12 |
| 3 | Hình | xem được trong admin, tab Baby Mango | **anh** | 26/12 |
| 4 | Màn hướng dẫn | TV, điện thoại, vận động, có giọng đọc | | 26/12 |
| 5 | Màn chơi | chơi được từ đầu tới bảng hạng | | 26/12 |
| 6 | Test | chỉ thử trò 4 và phần dùng chung có sửa | | 26/12, xem mục Đã thử cả trận |
| 7 | Bản chơi thử | anh và các bé chơi | **anh** | duyệt 26/12 |
| 8 | Ghi vào README | mô tả trò và ảnh chụp thật | | 26/12 |
| 9 | Đẩy code | nhánh develop | | 26/12 |
