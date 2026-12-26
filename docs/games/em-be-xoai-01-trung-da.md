# Trò 1: Chui ra từ trứng đá

> **Anh duyệt kế hoạch 25/12/2026.** Luật và hình đã xong. **Anh chơi thử và duyệt màn chơi 25/12, đã đẩy lên nhánh develop.** Theo game gốc: Hatched From Stone Eggs, [video phút 19:44](https://www.youtube.com/watch?v=G2yg4iM1Hjs&t=1184).

## Anh đã chốt
- Làm trò này trước, xong mới sang trò khác.
- Tối đa 4 người chơi.
- Dùng nhân vật của hệ thống. Chọn xong, vào Baby Mango thì được phối đồ theo thầy trò Đường Tăng.

## Các bước
| # | Bước | Ra cái gì | Ai duyệt |
|---|---|---|---|
| 1 | Kế hoạch | file này | **anh** |
| 2 | Luật chơi | viết đủ luật và số liệu vào file này | |
| 3 | Nhân vật, vật phẩm, bản đồ, khung cảnh | xem được trong admin, tab Baby Mango | **anh** |
| 4 | Màn hướng dẫn | chạy được trên TV và điện thoại | |
| 5 | Màn chơi | chơi được từ đầu tới bảng hạng | |
| 6 | Test | luật chạy thử bằng node, chơi thử 1 đến 4 người, đo độ mượt | |
| 7 | Bản chơi thử | anh và các bé chơi | **anh** |
| 8 | Đẩy code | nhánh develop | |

## Đi từ sảnh vào trò
1. **Phối đồ** (màn mới).
2. **Thẻ trò chơi:** tranh tròn, tên trò, một câu "Đừng rơi khỏi vách núi".
3. **Bốn người đấu nhau:** bốn thẻ màu xanh, đỏ, lục, vàng lần lượt hiện nhân vật đã phối đồ.
4. **Hướng dẫn:** giấy cũ, hình điện thoại với cần gạt đang nghiêng, quả trứng lăn theo. Ai gạt cần thì hiện dấu tích. Đủ dấu thì vào.
5. **Giới thiệu:** máy quay lướt sát mặt từng bạn trong trứng, rồi lùi ra thấy cả vách núi.
6. **3, 2, 1, Bắt đầu.**
7. **Chơi**, rồi chữ **Kết thúc**.
8. **Bảng hạng** có sẵn của hệ thống.

## Màn phối đồ
Bốn nhân vật đứng cạnh nhau trên sân khấu, mỗi bạn tự chỉnh nhân vật của mình bằng điện thoại, cùng một lúc.

| Chỗ mặc | Đường Tăng | Tôn Ngộ Không | Trư Bát Giới | Sa Tăng |
|---|---|---|---|---|
| Đầu | mũ thất phật | vòng kim cô, lông trĩ | mũ vải, tai heo | tóc đỏ búi, vòng vàng |
| Thân | cà sa đỏ ô vàng | áo vàng, váy da hổ | áo đen hở bụng, thắt lưng | áo xanh rêu, thắt lưng da (anh bỏ giáp vai 25/12) |
| Đeo | tràng hạt nhỏ | khăn choàng đỏ | khăn vắt vai | tràng hạt lớn |
| Cầm tay | thiền trượng chín vòng | gậy như ý | đinh ba chín răng | xẻng trăng khuyết |

- Bốn chỗ, mỗi chỗ năm lựa chọn: bốn món trên hoặc đồ gốc của nhân vật. Trộn thoải mái.
- Gạt lên xuống để đổi chỗ mặc, trái phải để đổi món, A là xong, B là trộn ngẫu nhiên.
- Đủ người bấm xong thì đi tiếp. Lần sau nhớ bộ đã chọn. Máy mặc ngẫu nhiên.
- Đồ phải vừa cả 25 nhân vật, kể cả con có sừng, tai dài, vành đai.

## Luật rút ra từ bản gốc
| Việc | Bản gốc | Làm theo |
|---|---|---|
| Điều khiển | chỉ cần gạt, không có nút | y vậy |
| Mạng | 5 tim mỗi người | y vậy |
| Húc nhau | cả hai lóe trắng rồi bật ra, ai nhanh hơn đẩy mạnh hơn | y vậy, lực bật chỉnh khi test |
| Rơi | mất 1 tim, khoảng 2 giây sau rơi từ trên trời xuống giữa sân | y vậy |
| Vừa hồi sinh | bong bóng màu che chở khoảng 1,5 giây | y vậy |
| Vách núi nhỏ lại | khoảng 20 giây thì nứt vành ngoài, 4 giây sau vành đó rơi | y vậy |
| Vách nhỏ lần hai | hết trận mới thấy nứt lần hai, khoảng giây 45 | nứt lần hai ở giây 45 |
| Kết thúc | còn một người, trứng vỡ, nhân vật chui ra ăn mừng | y vậy |
| Xếp hạng | ai trụ lâu hơn hạng cao hơn | y vậy, thưởng 5, 3, 1, 0 như bản gốc |
| Trò nghịch | có con bay vèo ngang trước máy quay che mắt | chim, dưa hấu bay ngang |

Trận trong video dài khoảng 43 giây.

## Hình phải vẽ
| Loại | Món |
|---|---|
| Trang phục | 16 món ở bảng trên |
| Vật phẩm | trứng đá bốn màu có hoa văn vàng, lỗ vỡ lộ mặt, hai tay và hai chân thò ra; trứng vỡ thành mảnh; bong bóng che chở; cột sáng hồi sinh |
| Bản đồ | mỏm đá phủ rêu, vành ngoài nứt và rơi thành hai đợt |
| Khung cảnh | núi đá cao trong mây, thác, cây vàng hai bên, đảo đá nhỏ bay, tia nắng, sương |
| Giao diện | thẻ trò chơi, thẻ bốn người, giấy hướng dẫn, thanh tim dưới màn hình, dấu tích, chữ Bắt đầu và Kết thúc |

Hình 3D làm ba version như Nón Bay và Xích Lô, chọn bằng cấu hình.

## Em tự đề xuất, anh sửa nếu không ưng
1. Cốt truyện: Xoài và Be chui qua hốc cây, lạc vào thế giới Tây Du Ký.
2. Nhiều hơn 4 điện thoại thì bốn bạn vào trước chơi, bạn còn lại xem, trận sau đổi lượt. Ít hơn 4 thì máy vào cho đủ.
3. Máy có ba mức Dễ, Vừa, Khó như bản gốc.
4. Trong trứng chỉ thấy đầu và tay, nên áo và đồ cầm tay hiện rõ ở màn phối đồ, thẻ bốn người và lúc trứng vỡ.
5. Chỗ nào bản gốc hiện con thỏ thì thay bằng nhân vật của mình.

# Luật chơi
Số đo lấy từ video bản gốc. Số có dấu * là em đặt tạm, chỉnh lại ở bước test.

## Sân
- Mỏm đá có ba lớp: lõi, vành trong, vành ngoài. Mép méo tự nhiên, hình và luật dùng chung một đường mép.
- Một quả trứng rộng bằng khoảng một phần tám sân lúc đầu.
- Chỗ đứng lúc đầu: bốn bạn xếp ô vuông quanh giữa sân, bạn 1 và 2 hàng sau, bạn 3 và 4 hàng trước.

## Lăn và húc
- Đẩy cần thì trứng tăng tốc theo hướng đó, thả cần thì lăn chậm dần. Trứng có đà, không dừng ngay được.
- Từ đứng yên tới nhanh nhất mất khoảng 0,9 giây. Nhanh nhất thì lăn qua sân lúc đầu trong khoảng 2 giây.
- Hai trứng chạm nhau thì bật ra theo đường nối hai tâm. Ai lao vào nhanh hơn thì đẩy bạn kia mạnh hơn và ít bị bật lại hơn.
- Va nhẹ chỉ đẩy nhau, không lóe. Va mạnh thì cả hai lóe trắng, 0,35 giây không lái được (lúc viết luật là 0,25; chạy thử thấy trận quá dài nên tăng).
- Không có nút nào khác, không có tăng tốc.

## Rơi và hồi sinh
- Tâm trứng ra khỏi mép là rơi, mất 1 tim ngay lúc đó.
- 2 giây sau cột sáng hiện ở chỗ trống nhất gần giữa sân, trứng rơi từ trên xuống.
- Bong bóng che chở 1,5 giây: không ai đẩy được, ai lao vào thì tự bật ngược ra, mình đẩy bạn khác vẫn được. Hết giờ thì bong bóng vỡ.
- Hết 5 tim là bị loại, thanh tim hiện dấu X. Bạn bị loại vẫn gạt cần được để chọn con vật bay ngang trêu người đang chơi*.

## Sân nhỏ lại
| Giây | Chuyện gì |
|---|---|
| 20 | vành ngoài nứt, rung, đá vụn rơi |
| 24 | vành ngoài rơi hẳn, ai đứng trên đó rơi theo |
| 45 | vành trong nứt |
| 49 | vành trong rơi hẳn, chỉ còn lõi |
| 75* | vẫn chưa xong thì mọi người còn 1 tim |
| 100* | hết giờ |

## Thắng và xếp hạng
- Còn một bạn thì dừng. Trứng của bạn đó vỡ, nhân vật mặc nguyên bộ đồ nhảy ra ăn mừng.
- Ai bị loại sau hạng cao hơn. Hai bạn cùng rơi tim cuối trong một khung hình thì cùng hạng.
- Hết giờ thì ai nhiều tim hơn hạng cao hơn, bằng tim thì cùng hạng.
- Thưởng: hạng nhất 5, hạng hai 3, hạng ba 1, hạng tư 0.

## Người chơi máy
| | Dễ | Thường | Ác mộng |
|---|---|---|---|
| Phản ứng | 0,5 giây* | 0,28 giây* | 0,14 giây* |
| Giữ khoảng cách với mép | hay quên | khá | tốt |
| Thấy đá nứt | chạy trễ 2 giây* | chạy trễ 1 giây* | chạy ngay |
| Húc | húc bừa | nhắm bạn gần mép | nhắm bạn gần mép, né khi bị nhắm |

## Điện thoại
- Màn hình chỉ có một cần gạt lớn và năm trái tim. Bị húc thì rung ngắn, rơi thì rung dài.
- Bị loại thì tim tắt hết, dòng chữ dưới nhắc gạt trái phải để thả con vật bay ra trêu.
- Kiểu vận động: nghiêng điện thoại về hướng nào thì lăn về hướng đó. Nghiêng khoảng 22 độ là hết cần.
- Vận động cả người qua camera: xem [kế hoạch vận động](../14-van-dong.md). Anh duyệt 26/12, đã ghép vào game cùng ngày, chờ anh đứng thử.
- Điện thoại rớt mạng giữa trận thì máy lăn hộ, nối lại thì bạn đó lăn tiếp.

# Đã làm và đã thử (25/12)
**File:** luật và máy chơi ở `games/em-be-xoai/tro/trung-da-luat.js`, hình và tiếng ở `tro/trung-da.js`. Khung chung cho 43 trò: `main.js`, `danh-sach.js`, `phoi-do.js`, `shared/khung.js`.

**Chạy thử luật:** 300 trận máy đấu máy mỗi mức. Trận dài trung vị 56 giây (Dễ), 45 giây (Thường), 45 giây (Ác mộng); gần như không có hòa. Một người chơi giả kiểu người lớn cẩn thận thắng 62, 26, 18 phần trăm.

**Chạy trên trình duyệt:** đủ đường từ sảnh, phối đồ, menu, hướng dẫn, trận, nở trứng, bảng hạng rồi về sảnh; ba bản hình; màn 16:9 và 4:3; một và hai người thật cùng máy, bốn điện thoại giả; một điện thoại rớt mạng. Bản 3 được 55 đến 60 hình mỗi giây trên máy này.

**Chưa thử:** điện thoại thật (kể cả kiểu nghiêng máy), TV thật, trẻ con chơi thật.

**Đã sửa theo ý anh:** tay chân giật lúc chơi (nhịp vung bị nhảy mỗi khi trứng đổi tốc độ), bỏ giáp vai áo rêu.

**Đã sửa lúc kiểm bản đẩy lên:** nhân vật để Version 1 thì không mặc được đồ và vẽ trứng bị lỗi. Giờ Baby Mango dùng Version 2 thay cho Version 1.

**Em tự quyết, anh sửa nếu không ưng**
- Hướng dẫn: ai chưa gạt thì 25 giây sau tự vào trận.
- Hai bạn cùng rơi tim cuối thì hiện "Hòa nhau!".
- Vào Baby Mango, màu tay cầm đổi theo chỗ ngồi: xanh, đỏ, lục, vàng. Về sảnh thì trả màu cũ.
- Sao cho sảnh: chơi lẻ một trò được 2, mỗi trò trong tiệc 1, hết tiệc 4.

# Hình đã vẽ (duyệt 25/12)
- **Theo cấu hình nhân vật của anh:** trang phục mặc được cả lên quân cờ lẫn nhân vật V3 có chân. Trứng, thẻ và màn phối đồ lấy đúng version anh chọn, không dùng nhân vật đã tắt.
- **Áo rêu**: vải xếp ly, thắt lưng da, không còn giáp vai vì giơ tay lên thì hỏng (anh bảo bỏ 25/12).
- **Dải ruy băng** vẽ lại theo ý anh: lụa uốn cong, đuôi lượn, chữ thêu nghiêng theo đường cong.
- Trứng: anh dặn không lộ cả mặt, không để khoảng đen, giữ dáng tròn. Đã thu nhỏ đầu và lỗ thủng, lót kín phía sau bằng màu vỏ.
- Mũ dài như lông trĩ và tai heo thò đầu ngọn ra ngoài vỏ, giống tai thỏ ở bản gốc.
- Đồ cầm tay và áo không thấy khi ở trong trứng, chỉ thấy ở màn phối đồ, thẻ bốn bạn và lúc nở.
- Mỗi chỗ ngồi có hình huy hiệu riêng: khiên xanh, tròn đỏ, lục giác lục, hoa vàng.
- File hình: `shared/art/trang-phuc.js`, `trung-da.js`, `vach-nui.js`, `bang-tay-du.js`. Mép đá lúc chơi dùng đúng hàm `mep()` của hình.
