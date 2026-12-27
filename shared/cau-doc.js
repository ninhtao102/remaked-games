// Mọi câu giọng đọc nói ra ngoài tên màn và tên ô chọn (docs/15-dieu-khien-va-giong-doc.md). Chỉ có dữ liệu.
// Thêm hay sửa câu thì chạy `node tools/cau-doc.mjs` xem câu nào chưa có tiếng, rồi `tools/doc-giong.py` để đọc thêm.
// Viết câu ngắn, có dấu chấm than: bộ đọc không có nút cảm xúc, độ hào hứng nằm ở cách viết.
export const CAU = {
  chao: 'Xin chào cả nhà! Hôm nay mình chơi trò gì nào?',
  thu: 'Giọng đọc thế này đã vừa chưa nào?',
  // camera và điều khiển bằng người
  moCam: 'Đang mở camera, chờ một chút nhé!', hoiCam: 'Bấm Cho phép trên máy để mở camera nhé!', hongCam: 'Chưa mở được camera rồi!', ngatCam: 'Ôi, camera vừa bị ngắt rồi!', tatCam: 'Đã tắt camera!', vangCam: 'Không thấy ai nữa, nên camera tự tắt nhé!',
  camMo: 'Camera bật rồi! Tay trái đặt lên ngực, tay phải chỉ hướng. Giơ thẳng hai tay để chọn!', nhac: 'Đặt tay trái lên ngực, tay phải chỉ hướng. Muốn chọn thì giơ thẳng hai tay nhé!', nhacThu: 'Thu tay phải về vai, rồi chỉ tiếp nhé!', nhacVe: 'Muốn quay lại thì đứng thẳng, hai tay để sau đầu!', nhacKhung: 'Bước vào trước camera nào!',
  // vào chỗ, nhận nhân vật
  vaoCho: 'Vào chỗ nào! Đứng vào vạch, lùi ra cho camera thấy từ đầu tới chân nhé!', gan: 'Lùi lại một chút nào!', xa: 'Tiến lại gần thêm chút nữa!', lech: 'Bước vào giữa vạch nhé!', sat: 'Hai bạn đứng xa nhau ra nào!', giu: 'Đứng yên một chút!', du: 'Tuyệt vời! Vào chỗ xong rồi!', luon: 'Giơ thẳng hai tay để chơi luôn nhé!', mayHo: 'Máy đang chơi hộ. Vào lại vạch nhé!',
  // phối đồ
  phoiVd: 'Phối đồ thôi! Tay trái lên ngực, tay phải chỉ để đổi đồ. Xong thì giơ thẳng hai tay!', phoi: 'Phối đồ thôi! Lên xuống để chọn chỗ mặc, trái phải để đổi đồ!', dep: 'Đẹp quá!',
  // hướng dẫn chơi bằng điện thoại
  hdTrung: 'Gạt cần để lăn trứng. Húc bạn khác rơi khỏi vách núi! Vành đá ngoài sẽ nứt rồi rơi đấy!', hdNa: 'Bấm A để nhấc cây thụt. Mỗi lượt chỉ được bấm một lần. Càng sát số không càng nhiều điểm!', hdXe: 'Xe tự chạy, bạn chỉ cần lái! Giữ B khi vào cua để lấy đà, bấm A để dùng đồ!', hdNon: 'Giữ nút để lấy đà, thả ra để ném! Nón sẽ tự bay về với bạn!',
  // trò 3, Không sợ cay
  hdNem: 'Bạn ném: ớt thì gạt về sân mình, đá thì gạt sang sân bên kia!', hdAn: 'Bạn ăn: chạy tới vệt vàng để đớp ớt, tránh vệt đỏ có dấu chéo!', thuNem: 'Bạn ném thử mỗi bên một cái nhé!', thuAn: 'Bạn ăn chạy thử một vòng nhé!',
  vungNem: 'Vung tay để ném nào!', gatNem: 'Gạt cần để ném nào!', buocAn: 'Bước theo vệt vàng nào!', gatAn: 'Gạt cần để chạy nào!', conBen: 'Còn một bên nữa thôi!', conPhia: 'Thử nốt mấy phía còn lại nhé!', nhamDa: 'Đá thì ném sang sân bên kia nhé!',
  rong: 'Đội Rồng!', ho: 'Đội Hổ!', rongLua: 'Đội Rồng bốc lửa!', hoLua: 'Đội Hổ bốc lửa!', rongThang: 'Đội Rồng thắng!', hoThang: 'Đội Hổ thắng!', doiVai: 'Đổi vai nào!', luiRa: 'Bạn nghỉ lùi ra ngoài nhé, lượt sau tới bạn!', nhieuDa: 'Đá rơi nhiều hơn rồi, cẩn thận nhé!',
  // trò 4, Nhổ cột vàng
  hdCot: 'Giữ nút Nắm, đẩy cần lên để kéo, rồi thả ra làm lại!', thuCot: 'Ai cũng kéo thử một cái nhé!', nhacCot: 'Giữ nút Nắm rồi đẩy cần lên nào!', nhacBai: 'Nâng tay, squat hay burpee, bài nào cũng được!',
  // trò 5, Nhảy bên bờ biển
  gapDoi: 'Đội Rồng gặp Đội Hổ!', hdNhay: 'Mũi tên chạm vòng thì hai ngón cùng vuốt theo hướng mũi tên!', hdNhayVd: 'Nắm hai tay trước ngực. Mũi tên chạm vòng thì vẽ một đường theo hướng mũi tên!', thuNhay: 'Ai cũng vuốt thử theo mũi tên nhé!', xoayNao: 'Xoay thật nhanh nào!',
  // trò 6, Lẻn vào âm phủ
  theLo: 'Vẽ đúng hình cái lỗ để chui qua tường!', hdLo: 'Nhìn hình cái lỗ trên tường!', hdVe: 'Lấy ngón tay vẽ y như vậy!', hdNhac: 'Vẽ xong thì nhấc tay lên!', hdVeCan: 'Giữ nút A rồi gạt cần, vẽ y như vậy!', hdVeVd: 'Nắm hai tay lại rồi vẽ hình cái lỗ!', hdTach: 'Vẽ xong thì tách hai tay ra!', hdDang: 'Xếp người thành hình cái lỗ!', hdGiu: 'Giữ yên một chút là qua!', hdChan: 'Nhớ đi chân trần cho khỏi trượt nhé!', nhay: 'Nhảy!', kieuNao: 'Chơi kiểu nào?', nhanhHon: 'Tường tới nhanh hơn rồi!', veHinh: 'Vẽ hình!', taoDang: 'Tạo dáng!',
  // trò 7, Bắn sổ sinh tử
  theBan: 'Bắn trúng thật nhiều trang sách nhé!', hdNgam: 'Gạt cần để ngắm!', hdBan: 'Bấm nút to để bắn!', hdVang: 'Trang vàng được gấp đôi điểm!', hdSung: 'Tay phải làm khẩu súng, đưa đi đâu ngắm đó!', hdVo: 'Ngửa bàn tay trái, vỗ lên dưới tay phải để bắn!', hdNhe: 'Vỗ nhẹ thôi nhé!', thuBan: 'Ai cũng bắn thử ba phát nhé!', banDi: 'Bắn!', sachTo: 'Sách khổng lồ! Bắn đi!',
  // trò 8, Người giữ ngựa trời
  hdLayCo: 'Chạy tới máng sáng để lấy cỏ!', hdMangCo: 'Mang cỏ về cho ngựa thật nhanh!', hdLao: 'Bấm nút lao để đẩy bạn đội kia!', thuNgua: 'Ai cũng mang thử một bó nhé!', doiMang: 'Máng cỏ đổi chỗ rồi!',
  // trò 9, Hội bàn đào
  hdDiEm: 'Gạt nhẹ để đi êm!', hdDiVoi: 'Đi vội là rơi đào đấy!', thuDao: 'Ai cũng bưng thử một chồng nhé!', coiAo: 'Coi chừng ngã xuống ao!',
  thuTrung: 'Ai cũng gạt thử một vòng nhé!', thuNa: 'Ai cũng bấm thử một cái nhé!', duoc: 'Được rồi! Vào trận thôi!', dienThoai: 'Trò này chơi bằng điện thoại. Quét mã ở sảnh để vào chơi nhé!',
  // trong trận
  ba: 'Ba!', hai: 'Hai!', mot: 'Một!', di: 'Đi thôi!', batDau: 'Bắt đầu!', ketThuc: 'Kết thúc!', hoa: 'Hòa nhau rồi!', motTim: 'Ai cũng chỉ còn một tim thôi! Cố lên!', nut: 'Vách núi sắp nứt! Chạy vào trong mau!', muoiGiay: 'Còn mười giây nữa thôi!', luotCuoi: 'Lượt cuối rồi! Cố lên!', vongCuoi: 'Vòng cuối rồi! Tăng tốc nào!', tamDung: 'Tạm dừng!', choiTiep: 'Chơi tiếp nào!',
  cungNhat: 'Cùng về nhất!', voTay: 'Cả nhà vỗ tay nào!', nghi: 'Nghỉ chút nha!', ketQua: 'Xem kết quả nào!',
};
/** Câu có tên nhân vật. Tên bạn tự gõ thì chưa có tiếng ghi sẵn, giọng của máy đọc thay. */
export const CO_TEN = { ten: (t) => t, goi: (t) => `Ai chơi ${t}? Giơ một tay!`, nhan: (t) => `${t} đã có chủ!`, loai: (t) => `${t} bị loại rồi!`, nhat: (t) => `${t} về nhất!`, voDich: (t) => `${t} vô địch!`, tru: (t) => `${t} trụ cuối!`, cup: (t) => `${t} đoạt cúp!`, tiec: (t) => `${t} vô địch bữa tiệc!`, nem: (t) => `${t} ném!`, an: (t) => `${t} ăn!`, nghi: (t) => `${t} nghỉ lượt này!`, sapNho: (t) => `${t} sắp nhổ được rồi!`, nhoDuoc: (t) => `${t} nhổ được cột rồi!` };
/** Câu trên màn hình thành câu để đọc: bỏ thẻ, đổi ký hiệu, gộp khoảng trắng. */
export const chuan = (s) => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).replace(/&amp;/g, '&').normalize('NFC').replace(/\s+/g, ' ').trim();
