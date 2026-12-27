# Đưa web lên Cloudflare

> **Anh chốt 27/12/2026: "Chốt, làm luôn".** **Cả hai web đã lên mạng 18 giờ 14 phút ngày 27/12/2026.** Cập nhật lần 2 lúc 21 giờ 40 cùng ngày: thêm trò 8 và trò 9, kho duyệt trên mạng đủ 343 mục, khớp với máy nhà. Còn bước thử thật với TV và điện thoại, xem [Các bước](#các-bước).

## Em hiểu thế này
| Kênh | Là web nào | Địa chỉ |
|---|---|---|
| **crazyon** | sảnh Xóm Quậy, ba game, tay cầm điện thoại | `crazyon.<tài khoản>.workers.dev` |
| **factory** | Xưởng: xem hình, duyệt, bật tắt cấu hình | `factory.<tài khoản>.workers.dev` |

`<tài khoản>` là tên miền con của đúng tài khoản đang chạy hub. Hai tên này đang trống, em đã hỏi thử: cả hai trả về "không có gì ở đây". Bản chạy trong nhà bằng `npm start` **vẫn giữ nguyên**, mất mạng vẫn chơi được.

## Vào web bằng passcode
- Mở lần đầu thì hiện một màn nhập sáu số. Đúng thì thiết bị đó nhớ 90 ngày*, khỏi nhập lại.
- **Không có passcode thì không tải được gì**, kể cả hình, nhạc, file code.
- **Quét QR trên TV thì điện thoại vào thẳng**, không phải nhập. Mã QR kèm một vé dùng được 10 phút*, chỉ TV đã nhập passcode mới xin được vé.
- Sáu số thì máy dò được nếu cho thử thoải mái. Sai 5 lần thì địa chỉ mạng đó chờ 15 phút*. Cả web sai quá 100 lần một ngày* thì hôm đó không nhận thiết bị mới, thiết bị đã vào vẫn chơi bình thường.
- Dặn máy tìm kiếm không ghi lại hai web này.

**Passcode không nằm trong code**, vì kho GitHub của dự án đang để công khai. Anh tự gõ nó vào Cloudflare bằng một lệnh lúc em làm xong, sau này đổi cũng bằng lệnh đó.

## Chơi qua mạng thì nhanh chậm ra sao
Em đo từ máy này tới Cloudflare ngày 27/12: tín hiệu vào trạm **Singapore**, đi và về mất khoảng **53 phần nghìn giây**.

| | Trong nhà | Qua Cloudflare |
|---|---|---|
| Bấm trên điện thoại tới lúc TV nhận | vài phần nghìn giây | khoảng **55 tới 70** phần nghìn giây (em tính từ số đo, chưa chạy thật) |
| Trò chạy nhảy, đua xe | tốt | chơi được, hơi trễ nếu để ý |
| Trò canh nhịp (2, 5, 16) | tốt | đã có sẵn phần đo và trừ độ trễ |
| Mất mạng ngoài | vẫn chơi | không chơi được |

Nếu anh chơi thấy trễ thì em làm thêm bước sau: điện thoại và TV cùng wifi thì **nói thẳng với nhau**, Cloudflare chỉ giới thiệu lúc đầu.

**Được thêm:** địa chỉ có khóa bảo mật thật, nên điện thoại hết cảnh báo chứng chỉ, cảm biến nghiêng máy và camera mở được trên mọi thiết bị.

## Có tốn tiền, có ảnh hưởng hub không
Gói miễn phí tính theo ngày và **tính chung cho cả tài khoản**, nên em tính kỹ để không giành phần của hub.

| Giới hạn mỗi ngày | Mình dùng | Còn dư |
|---|---|---|
| 100.000 lượt gọi, **chung với hub** | mở TV vào Baby Mango khoảng 145 lượt, mỗi điện thoại khoảng 50. Một buổi bốn điện thoại chừng 500 tới 1.000 lượt | nhiều |
| 100.000 lượt gọi phòng chơi. Hub không dùng loại này | 20 tin từ điện thoại tính một lượt. Bốn điện thoại gạt liên tục, em hạ từ 60 xuống 30 tin một giây* | khoảng **4 giờ rưỡi** chơi liên tục một ngày |
| 13.000 đơn vị thời gian phòng chơi | khoảng 450 mỗi giờ, không ai chơi thì ngủ, không tính | hơn 24 giờ |
| 20.000 file, mỗi file 25 MB | khoảng 1.160 file mỗi web, file to nhất 13,2 MB | đủ |

Hết phần miễn phí thì web game dừng tới 7 giờ sáng hôm sau. **Hub chỉ bị kéo theo nếu cạn dòng đầu tiên**, nên em thêm hai chốt: người chưa có passcode chỉ tốn đúng một lượt, và trình duyệt giữ lại nhạc, hình, giọng đọc để lần sau khỏi gọi.

Nếu anh muốn hub không dính chút nào thì mở một tài khoản Cloudflare khác, cách làm y hệt.

## Phần duyệt trong Xưởng
Bây giờ kết quả duyệt nằm trong một file ở máy anh. Đưa lên mạng thì phải chọn một nơi làm gốc, không thì hai bên lệch nhau.

- **Bản trên mạng làm gốc.*** Anh duyệt từ điện thoại hay từ máy khác thì game trên mạng đổi ngay.
- Lần đầu em chép 296 mục đã duyệt lên. Lần cập nhật sau thêm 47 mục của trò 8 và 9.
- Ở máy có lệnh kéo kết quả về trước khi em làm việc, giữ bản cũ phòng khi hỏng.
- Đưa code mới lên thì mục nào **đã có trên mạng được giữ nguyên**, chỉ thêm những mục mới có ở máy này.

## Code nằm ở đâu
Mọi thứ của bản trên mạng ở thư mục `cloudflare/`, thư viện để riêng nên `npm start` ở nhà không nặng thêm.

| File | Việc |
|---|---|
| `crazyon.js`, `factory.js` | cửa vào của hai web |
| `cong.js`, `ve.js`, `dem-sai.js`, `trang-vao.html` | cổng passcode: màn nhập số, thẻ 90 ngày, vé QR, đếm lần sai |
| `phong.js` | phòng chơi, dùng chung luật với `server/room.js`. Không ai gửi gì thì ngủ, thức dậy vẫn nhớ ai ngồi đâu |
| `kho.js` | kho duyệt, dùng chung luật với bản ở nhà qua `server/kho.js` |
| `tep.js` | trả file, cắt khúc nhạc để tua được |
| `dung.mjs` | gom file cần đưa lên, khoảng 1.160 file, 107 MB mỗi web |
| `keo.mjs` | kéo kết quả duyệt trên mạng về máy này |
| `thu.mjs` | bài thử trên bộ giả lập |

**Hai web ghép với nhau thế nào:** passcode và kho duyệt chỉ nằm ở `factory`, `crazyon` gọi sang. Vì vậy passcode gõ một lần, và phải đưa `factory` lên trước. Mỗi web vẫn hỏi passcode riêng một lần trên mỗi thiết bị, vì trình duyệt coi là hai web khác nhau.

**Đổi khi chơi qua mạng:** điện thoại gửi tối đa 30 lần một giây, đứng yên chỉ gửi nhịp 5 giây một lần. Mất kết nối thì thử lại thưa dần, tối đa 20 tới 30 giây một lần, để lúc web dừng không ăn vào phần miễn phí của hub. Mã QR vẽ lại 5 phút một lần. Điện thoại tắt màn hình quá 20 giây thì TV coi như đã rời, mở lại là tự vào đúng tên cũ.

**Nhật ký** trên Cloudflare chỉ ghi lỗi, không ghi địa chỉ mạng hay từng lượt mở.

**Camera vẫn như đã hứa:** hình chỉ xử lý trên máy đang mở web, không gửi lên Cloudflare, không lưu.

**Nhạc và giọng đọc:** file nhạc không nằm trên GitHub nên em đưa lên từ máy này. Có passcode che thì chỉ nhà mình nghe.

## Các bước
| # | Bước | Ai làm | Tình trạng |
|---|---|---|---|
| 1 | Chốt phương án | **anh** | xong |
| 2 | Viết code, thử trên bộ giả lập | em | xong |
| 3 | Đăng nhập Cloudflare trên máy này, tự gõ passcode | **anh** | xong |
| 4 | Đưa **factory** lên, rồi **crazyon** | em, sau khi anh gật | xong |
| 5 | Thử thật: TV và bốn điện thoại, đo độ trễ | **anh** và em | chờ |
| 6 | Kéo kết quả duyệt về lần đầu, `node cloudflare/keo.mjs <địa chỉ factory>` | **anh** gõ passcode một lần, sau đó em tự chạy | chờ |

**Bước 3, chạy trong Terminal ở thư mục dự án.** Công cụ của Cloudflare cần Node 22, chỉ dùng để đưa web lên, bản chơi trong nhà vẫn là Node 20.

Đăng nhập, trình duyệt mở ra thì bấm đồng ý ở đúng tài khoản đang chạy hub:

```bash
cd cloudflare && nvm use 22 && npx wrangler login
```

Gõ passcode. Nếu hỏi có tạo Worker tên `factory` không thì chọn có:

```bash
cd cloudflare && nvm use 22 && npm run passcode
```

**Anh mở được bốn tài khoản Cloudflare.** Trước khi đưa bản mới lên phải xem lệnh có trỏ vào đúng tài khoản chạy hub không: `npx wrangler deployments list --name hub` phải ra kết quả. Nhầm thì đặt biến `CLOUDFLARE_ACCOUNT_ID`, mã tài khoản không ghi vào đây vì kho GitHub công khai.

## Về sau cập nhật thế nào
Chạy trong thư mục `cloudflare/`, Node 22:

| Lệnh | Việc |
|---|---|
| `npm run dung && npm run thu` | gom file rồi thử trên máy, khoảng hai phút |
| `npm run thu -- mo` | thử xong để mở mà xem, địa chỉ và passcode thử hiện trong Terminal |
| `npm run dua:factory` rồi `npm run dua:crazyon` | đưa bản mới lên. Mục duyệt chỉ có ở máy này được thêm vào kho, mục đã có trên mạng giữ nguyên |
| `npm run passcode` | đổi passcode, mọi thiết bị phải nhập lại (chậm nhất 10 phút) |
| `npm run keo` | kéo kết quả duyệt về `data/admin.json`, bản cũ giữ ở `data/admin-cu/`. **Bản trên mạng đè bản ở máy:** vừa ghi duyệt ở máy thì đưa `factory` lên trước rồi mới kéo |

**Sau khi có bản trên mạng, đừng duyệt ở Xưởng trong nhà nữa.** Lần kéo sau sẽ ghi đè. Lệnh kéo có in ra những mục chỉ có ở máy này trước khi ghi.

## Đã thử gì
- **Bộ giả lập, 9 bài đạt:** chưa có thẻ thì không tải được file nào; thẻ và vé tự chế bị từ chối; sai năm lần phải chờ; tua nhạc đúng từng byte; 296 mục duyệt chép đủ, duyệt xong game thấy ngay; bốn điện thoại vào phòng; phòng ngủ 85 giây rồi thức vẫn nhớ chỗ ngồi; điện thoại im lặng bị bỏ ra.
- **Trình duyệt:** nhập sai, nhập đúng, đọc mã QR thật rồi mở vé như máy lạ, gạt cần thì nhân vật trên TV chạy, vào Baby Mango, mở Xưởng.
- **Trên mạng thật, lúc chưa nhập passcode:** cả hai web chỉ hiện màn nhập số, file, nhạc, kho duyệt đều bị chặn, máy tìm kiếm bị từ chối, nhập sai thì đếm đúng.
- **Chưa thử:** bên trong web trên mạng thật, độ trễ khi chơi, điện thoại và TV thật.

## Em tự đề xuất, anh sửa nếu không ưng
1. Quét QR thì khỏi nhập passcode.
2. Hai web chung một passcode. Bé nào biết số thì mở được cả Xưởng.
3. Bản trên mạng làm gốc cho phần duyệt.
4. Chỉ một phòng chơi chung. Hai nhà mở cùng lúc thì cùng thấy một dàn tay cầm.
5. Tài liệu trong GitHub không ghi địa chỉ thật và passcode.
6. Thời tiết trên mạng luôn là thời tiết mô phỏng theo mùa, giống cấu hình đang có ở nhà.

Số có dấu * là em đặt tạm.

**Nguồn:** giới hạn đọc ở trang của Cloudflare ngày 27/12/2026: [Workers](https://developers.cloudflare.com/workers/platform/limits/), [phòng chơi, tức Durable Objects](https://developers.cloudflare.com/durable-objects/platform/pricing/), [file tĩnh](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/).
