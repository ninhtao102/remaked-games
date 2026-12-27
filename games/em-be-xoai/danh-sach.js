// 43 trò của Baby Mango theo đúng thứ tự game gốc (docs/games/em-be-xoai.md). Trò có `man` là đã làm xong màn chơi.
// Bốn chương: mỗi chương khép lại bằng một trận trùm.
const L = [
  ['Chui ra từ trứng đá', 'Đừng rơi khỏi vách núi'], ['Bắn ná lên ngôi vua', 'Nhấc cây thụt gần số 0 nhất'], ['Không sợ cay', 'Ăn ớt, né đá'], ['Nhổ cột vàng', 'Nhổ cột thật nhanh'], ['Nhảy bên bờ biển', 'Nhảy đúng nhịp nào'], ['Lẻn vào âm phủ', 'Vẽ đúng hình cái lỗ'], ['Bắn sổ sinh tử', 'Bắn rơi nhiều trang nhất'], ['Người giữ ngựa trời', 'Mang cỏ cho ngựa thật nhanh'], ['Hội bàn đào', 'Bưng đào cho Vương Mẫu nào'], ['Nhị Lang ra lệnh', 'Gạt theo hướng mũi tên'], ['Bàn tay trừng phạt', 'Né bàn tay khổng lồ'],
  ['Lời thầy dạy', 'Nhớ chuỗi nút sáng'], ['Phá bùa Ngũ Hành Sơn', 'Dò mã mở khóa'], ['Đội vòng kim cô', 'Gạt đúng nhịp'], ['Cướp tú cầu', 'Giữ cầu thật lâu'], ['Gió Hoàng Phong', 'Bấm gần số không nhất'], ['Vượt sông Lưu Sa', 'Người lái, người chèo'], ['Rung cây nhân sâm', 'Đại tiên ló ra thì dừng'], ['Nhảy bên ngôi đền', 'Gạt đúng nhịp'], ['Lột mặt yêu quái', 'Tô theo đường viền'], ['Ai là yêu quái thật?', 'Né khi yêu quái hiện hình'],
  ['Kim Giác, Ngân Giác', 'Nghe vua nào thì theo vua nấy'], ['Xe đụng Hỏa Vân động', 'Húc nhau xuống dung nham'], ['Đấu hộ pháp Linh Cát', 'Nhớ chuỗi hướng'], ['Chạy trốn nọc độc', 'Truyền độc sang đội kia'], ['Nhảy ở động Tỳ Bà', 'Gạt đúng nhịp'], ['Lén tới sau Thiết Phiến', 'Bà quay lại thì đứng yên'], ['Đấu Ngưu Ma Vương', 'Né khi Ngưu Ma Vương lăn'],
  ['Cho Hoàng My ăn dưa', 'Giữ thăng bằng chồng dưa'], ['Mắc tơ động nhện', 'Xoay kén gỡ dây'], ['Trong miệng sư tử', 'Bấm nút không trùng ai'], ['Ba vua Lạnh, Nóng, Bụi', 'Trượt gần tâm bia nhất'], ['Đếm thỏ', 'Đếm cho đúng'], ['Nhặt kinh Phật', 'Nhặt nhiều kinh nhất'], ['Nhảy bên sông', 'Gạt đúng nhịp'], ['Rùa trắng nổi giận', 'Né trên lưng rùa'],
  ['Thi ăn ớt', 'Nút nào sáng thì bấm'], ['Nhà trâu đá bóng', 'Quạt bóng vào khung thành'], ['Trò biến hình', 'Nhớ mặt nhân vật'], ['Ghép tranh', 'Đặt mảnh đúng ô'], ['Đấu súng với Hồ Ly', 'Thấy trái tim thì bấm'], ['Thi bơi', 'Bơi đúng kiểu'], ['Đuổi theo Ngưu Ma Vương', 'Ném cho tới khi hết máu'],
];
/** Màn chơi của trò đã làm: số thứ tự → hàm nạp file. */
const MAN = { 1: () => import('./tro/trung-da.js'), 2: () => import('./tro/ban-na.js'), 3: () => import('./tro/khong-cay.js'), 4: () => import('./tro/nho-cot.js'), 5: () => import('./tro/nhay-bien.js'), 6: () => import('./tro/am-phu.js'), 7: () => import('./tro/ban-so.js'), 8: () => import('./tro/ngua-troi.js'), 9: () => import('./tro/hoi-dao.js') };
/** Trò đang làm dở: chưa hiện trong menu, mở bằng ?thu=số. */
const DO_DANG = {};
const TRUM = [11, 21, 28, 36, 43];
export const TRO = L.map(([ten, cau], i) => ({ so: i + 1, ten, cau, trum: TRUM.includes(i + 1), nap: MAN[i + 1] ?? null, thu: DO_DANG[i + 1] ?? null }));
export const CHUONG = [['Từ trứng đá tới bàn tay Phật', 1, 11, '#43b649'], ['Lên đường thỉnh kinh', 12, 21, '#ff9f1c'], ['Hỏa Diệm Sơn', 22, 28, '#ee4b33'], ['Tới Tây Thiên', 29, 36, '#9a5be0']].map(([ten, tu, den, color], i) => ({ so: i + 1, ten, color, tro: TRO.slice(tu - 1, den) }));
export const LAM_ROI = TRO.filter((t) => t.nap), LAM_DO = TRO.filter((t) => t.thu && !t.nap);

/* ---------- Cộng kinh thư ---------- */
/** Cộng thưởng của một trò vào bảng. `hang`: [{ i, thuong }], i là chỗ ngồi 0..3. */
export function cong(bang, hang) { const b = [...(bang ?? [0, 0, 0, 0])]; for (const h of hang) b[h.i] += h.thuong; return b; }
/** Xếp hạng theo tổng kinh thư, bằng điểm thì cùng hạng. */
export function xep(bang) { const l = bang.map((v, i) => ({ i, tong: v })).sort((a, b) => b.tong - a.tong || a.i - b.i); l.forEach((r, k) => { r.hang = k && l[k - 1].tong === r.tong ? l[k - 1].hang : k + 1; }); return l; }
/** Bốc trò ngẫu nhiên cho chế độ chơi theo giờ: đi hết lượt rồi mới lặp lại, và không lặp liền nhau khi còn trò khác. */
export function tuiTro(ds, rnd = Math.random) { let tui = [], cuoi = null; return () => { if (!tui.length) { tui = [...ds]; for (let i = tui.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [tui[i], tui[j]] = [tui[j], tui[i]]; } if (tui.length > 1 && tui[0] === cuoi) tui.push(tui.shift()); } return (cuoi = tui.shift()); }; }
