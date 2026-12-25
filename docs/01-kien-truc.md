# Kiến trúc

> **CHƯA DUYỆT.** Xem [05-cho-duyet.md](05-cho-duyet.md).

```
remaked-games
├─ docs/                 đặc tả, lộ trình
├─ server/index.js       HTTP + HTTPS + WebSocket, mã QR, thời tiết
├─ web/                  sảnh chính (màn hình lớn)
├─ controller/           trang tay cầm trên điện thoại
├─ admin/                web admin riêng, cổng 8090 (06-admin.md)
├─ shared/               dùng chung cho sảnh và mọi game
│  ├─ input.js           gộp điện thoại, bàn phím, gamepad thành "người chơi"
│  ├─ stage.js           khung Three.js, hạt hiệu ứng, vòng lặp
│  ├─ roster.js          danh sách 25 nhân vật, ai được chọn khi chơi
│  ├─ who.js, mat/       cấu hình đang dùng và chân dung chụp sẵn
│  ├─ cast.js, faces.js  tám con vật hình version 1
│  ├─ art/               hình: heroes, items (version 1); ve, heroes2, items2, maps2 (version 2, 3)
│  ├─ options.js         khai báo mọi cấu hình bật tắt
│  ├─ season.js          mùa, lễ, thời tiết, giờ trong ngày
│  ├─ audio.js, fx.js    tiếng, giọng, tiếng nền, hiệu ứng nhỏ (11-am-thanh-hieu-ung.md)
│  ├─ tracks.js, music/  nhạc nền đã tải (12-nhac-nen.md)
│  ├─ podium.js          bục trao giải (10-bang-xep-hang.md)
│  ├─ caidat.js          bảng Cài đặt: nhạc, âm lượng nhạc, đổi bài (12-nhac-nen.md)
│  └─ ui.js, ui.css      menu, đếm ngược, bảng điểm, bảng xếp hạng, tạm dừng
├─ games/<tên>/          mỗi game một thư mục độc lập
├─ tools/                công cụ chụp chân dung
├─ test/                 kiểm thử tự động
└─ config.json           cổng mạng, thời tiết thật
```

## Luồng dữ liệu
Điện thoại → (WebSocket, dự phòng POST + SSE) → server → màn hình chính. Màn hình chính gửi ngược **layout** (nút nào hiện) và lệnh rung.

Mỗi game nằm trong iframe của sảnh, nhờ vậy giữ được toàn màn hình, quyền phát tiếng và kết nối tay cầm khi đổi game.

## Gói tin
| Hướng | Gói | Ý nghĩa |
|---|---|---|
| tay cầm → server | `hello {id,name,animal}` | vào phòng hoặc nối lại |
| tay cầm → màn hình | `in {x,y,a,b,an,bn}` | cần, nút đang giữ, **số lần bấm** cộng dồn |
| màn hình → tay cầm | `layout {kind,a,b,motion}` | đổi giao diện tay cầm |
| màn hình → tay cầm | `buzz {id,ms,fx,text}` | rung, kèm hiệu ứng `hit`, `point`, `charm`, `win` |
| màn hình → tay cầm | `color {id,color}` | tô tay cầm cùng màu người chơi |

Dùng bộ đếm số lần bấm để bấm nhanh giữa hai khung hình không bị mất.

## Thêm game mới
1. Tạo `games/<tên>/index.html` và `main.js`, dùng `createStage`, `Input`, `ui`.
2. Gửi `input.layout({...})` khi vào màn.
3. Thêm một mục vào `GAMES` trong `web/hub.js`.
