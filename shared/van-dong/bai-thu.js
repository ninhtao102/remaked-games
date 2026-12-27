// Bài thử vận động: đọc lệnh, chấm xem máy hiểu đúng không (docs/14-van-dong.md). Mỗi bước: { noi, nho, giay, dau, cham(r), gia }.
// `dau`: bỏ qua bấy nhiêu giây đầu cho người ta kịp đổi thế. `gia`: thế của người giả khi chạy thử không cần camera.
import { DANG, HINH, TEN_HINH, chamDang, chamNet } from '../../games/em-be-xoai/tro/am-phu-luat.js';
import { TaoDang, VeHinh } from './dong-tac.js';
const X = ['xuong', 'xuong'], L = ['len', 'len'], T = ['len', 'xuong'], P = ['xuong', 'len'];
export const TRO = { trung: 'Trò 1, trứng đá', xichlo: 'Xích Lô kiểu võ', na: 'Trò 2, bắn ná', nem: 'Trò 3, ném: vung tay', buoc: 'Trò 3, ăn: bước thật', xoay: 'Trò 3, ăn: xoay ngực', ta: 'Trò 4, kéo cột: tạ, squat, burpee', ve: 'Trò 5, nhảy: nắm tay vẽ đường', hinh: 'Trò 6, chui lỗ: vẽ hình', dang: 'Trò 6, chui lỗ: tạo dáng', vo: 'Trò 7, bắn sách: vỗ tay' };
/** Trò nào chỉ đủ chỗ cho hai bạn đứng. */
export const HAI = new Set(['xichlo', 'nem', 'buoc', 'xoay', 'ta', 'dang']);
const BON = [['SANG TRÁI', -1, 0], ['SANG PHẢI', 1, 0], ['LÊN TRƯỚC', 0, 1], ['LÙI LẠI', 0, -1]];
/** Tám hướng của trò 5: độ, tên, dấu mũi tên. */
export const HUONG8 = [[0, 'LÊN', '↑'], [45, 'CHÉO LÊN PHẢI', '↗'], [90, 'SANG PHẢI', '→'], [135, 'CHÉO XUỐNG PHẢI', '↘'], [180, 'XUỐNG', '↓'], [225, 'CHÉO XUỐNG TRÁI', '↙'], [270, 'SANG TRÁI', '←'], [315, 'CHÉO LÊN TRÁI', '↖']];
export const lechGoc = (a, b) => Math.abs((((a - b) % 360) + 540) % 360 - 180);
const goc = [['Nhìn thẳng màn hình', '', 0, (h) => Math.abs(h) < 20], ['Xoay PHẢI một nửa', 'mắt vẫn nhìn màn hình', 32, (h) => h > 15 && h < 80], ['Xoay PHẢI hết cỡ', 'khoảng 60 độ là đủ', 60, (h) => h > 60], ['Nhìn thẳng màn hình', '', 0, (h) => Math.abs(h) < 20], ['Xoay TRÁI một nửa', 'mắt vẫn nhìn màn hình', -32, (h) => h < -15 && h > -80], ['Xoay TRÁI hết cỡ', 'khoảng 60 độ là đủ', -60, (h) => h < -60]];

/** Trò 6, vẽ hình: đếm số nét đã vẽ xong. `cac`: các nét có thể của lần vừa rồi. */
export class NetThu { constructor(ti) { this.m = new VeHinh(ti); this.lan = 0; this.cac = []; } xem(p, t) { const r = this.m.xem(p, t), xong = r.xong && r.cac.some((l) => chamNet(l, 'doc', 'hinh') != null); if (xong) { this.lan++; this.cac = r.cac; } return { ...r, vuon: xong, lan: this.lan, luc: t, net: this.cac }; } }
export const mucNet = (cac, hinh) => Math.max(0, ...cac.map((l) => chamNet(l, hinh, 'hinh') ?? 0));
export { TaoDang };

/** that: người thật cần thời gian đọc lệnh rồi mới đổi thế (anh đổi thế sau khi chữ hiện 0,7 tới 1,5 giây, tivi nối AirPlay), và xuống tấn lâu thì mỏi, nên lệnh chậm hơn, ít lượt hơn. */
export function kich(tro, rnd = Math.random, that = false) {
  const ra = [], cham = that ? 1.5 : 0, sau = (l) => (that ? l.slice(0, 4) : l);
  if (tro === 'trung') {
    for (const [noi, nho, q, dung] of goc) ra.push({ muc: 'Hướng ngực', noi, nho, giay: 2.6, dau: 1.5, cham: (r) => dung(r.huong), so: (r) => r.goc, gia: { quay: q, tay: X } });
    let truoc = -1; for (let i = 0; i < 20; i++) { const quay = i < 8 ? 0 : i < 14 ? 60 : -60; if (i === 8 || i === 14) ra.push({ noi: quay > 0 ? 'Xoay PHẢI hết cỡ' : 'Xoay TRÁI hết cỡ', nho: 'rồi giữ nguyên hướng đó', giay: 2.2, gia: { quay, tay: X } }); let k; do k = Math.floor(rnd() * 3); while (k === truoc); truoc = k; ra.push({ muc: 'Hai tay, một tay, buông', noi: ['BUÔNG TAY', 'MỘT TAY', 'HAI TAY'][k], nho: ['đứng yên', 'lùi', 'tiến'][k], giay: 1.7, dau: 1, cham: (r) => r.tay === k, gia: { quay, tay: [X, i % 2 ? T : P, L][k] } }); }
  } else if (tro === 'xichlo') {
    const chay = { tan: 0.8, tay: ['thang', 'thang'] }; ra.push({ noi: 'Xuống tấn, hai tay thẳng trước ngực', nho: 'giữ thế chạy', giay: 3, gia: chay }, { muc: 'Giữ thế chạy 15 giây, không tự cua', noi: 'GIỮ THẾ CHẠY', nho: '15 giây', giay: 15, dau: 0, het: true, cham: (r) => r.ga && r.x === 0, gia: chay });
    for (const d of sau([-1, 1, 1, -1, 1, -1])) ra.push({ muc: 'Squat sang bên, cua bên đó', noi: d < 0 ? 'SQUAT SANG TRÁI' : 'SQUAT SANG PHẢI', nho: 'hai tay vẫn thẳng trước ngực', giay: 2, dau: 1.1, cham: (r) => r.ga && Math.sign(r.x) === d, gia: { sang: d, tan: 0.7, tay: ['thang', 'thang'] } }, { muc: 'Xuống tấn lại thì chạy thẳng', noi: 'XUỐNG TẤN GIỮA', nho: '', giay: 1.6, dau: 1, cham: (r) => r.ga && r.x === 0, gia: chay });
    for (const d of sau([1, -1, -1, 1, -1, 1])) ra.push({ muc: 'Lunge, cua bên chân bước', noi: d < 0 ? 'LUNGE CHÂN TRÁI' : 'LUNGE CHÂN PHẢI', nho: 'bước chân đó ra trước, gập gối', giay: 2, dau: 1.1, cham: (r) => r.ga && Math.sign(r.x) === d, gia: { buoc: d, tan: 0.8, tay: ['thang', 'thang'] } }, { muc: 'Xuống tấn lại thì chạy thẳng', noi: 'XUỐNG TẤN GIỮA', nho: '', giay: 1.6, dau: 1, cham: (r) => r.ga && r.x === 0, gia: chay });
    for (let i = 0; i < (that ? 2 : 3); i++) ra.push({ noi: 'ĐỨNG THẲNG DẬY', nho: 'hai tay vẫn thẳng', giay: 1.6, dau: 1, muc: 'Đứng dậy thì xe dừng', cham: (r) => !r.ga, gia: { tay: ['thang', 'thang'] } }, { noi: 'XUỐNG TẤN', nho: '', giay: 1.4, gia: chay });
    const l = [-1, 1].flatMap((d) => Array(that ? 5 : 10).fill(d)); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    for (const d of l) ra.push({ muc: d < 0 ? 'Đấm TRÁI, cua trái' : 'Đấm PHẢI, cua phải', noi: d < 0 ? 'ĐẤM TRÁI' : 'ĐẤM PHẢI', nho: d < 0 ? 'tay phải gạt' : 'tay trái gạt', giay: 1.6, dau: 0.9, cham: (r) => Math.sign(r.x) === d, gia: { tan: 0.8, tay: d < 0 ? ['cheo', 'gat'] : ['gat', 'cheo'] } }, { noi: 'HAI TAY THẲNG', nho: '', giay: 1.1, gia: chay });
  } else if (tro === 'nem') {
    const l = [0, 1].flatMap((d) => Array(that ? 6 : 10).fill(d)); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } ra.push({ noi: 'BUÔNG HAI TAY', nho: 'nhịp nhanh dần, nhìn chữ mà vung', giay: 1.6, gia: { tay: X } });
    l.forEach((d, i) => { const nhanh = i >= l.length / 2; ra.push({ muc: d ? 'Vung tay PHẢI, ném sang phải' : 'Vung tay TRÁI, ném sang trái', noi: d ? 'TAY PHẢI!' : 'TAY TRÁI!', nho: 'vung từ dưới lên ngang mặt', giay: nhanh ? 0.75 : 1, dem: true, ben: d ? 1 : -1, nhip: true, gia: { tay: d ? P : T } }, { noi: 'Hạ tay', nho: '', giay: nhanh ? 0.55 : 0.8, nhip: true, gia: { tay: X } }); });
  } else if (tro === 'buoc' || tro === 'xoay') {
    const b = tro === 'buoc', giua = b ? { muc: 'Về giữa thì đứng yên', noi: 'VỀ GIỮA', nho: 'về chỗ lúc lấy mẫu', giay: 1.8, dau: 1.2, cham: (r) => Math.hypot(r.x, r.y) < 0.45, gia: {} } : { muc: 'Buông tay thì đứng yên', noi: 'BUÔNG TAY', nho: 'nhìn thẳng màn hình', giay: 1.7, dau: 1.1, cham: (r) => Math.hypot(r.x, r.y) < 0.3, gia: { tay: X } };
    for (let lan = 0; lan < (that ? 2 : 3); lan++) for (const [noi, x, y] of BON) ra.push({ muc: { '-1,0': 'Sang trái', '1,0': 'Sang phải', '0,1': 'Lên trên', '0,-1': 'Xuống dưới' }[`${x},${y}`], noi: b ? `BƯỚC ${noi}` : x ? `XOAY ${x < 0 ? 'TRÁI' : 'PHẢI'}, HAI TAY` : y > 0 ? 'NHÌN THẲNG, HAI TAY' : 'NHÌN THẲNG, MỘT TAY', nho: b ? 'một bước thoải mái rồi đứng đó' : 'giơ tay ngang mặt', giay: 1.8, dau: 1.2, cham: (r) => r.x * x + r.y * y > 0.55 && Math.abs(r.x * y) + Math.abs(r.y * x) < 0.5, gia: b ? { di: x * 0.35, toi: y * 0.3 } : { quay: x * 60, tay: y < 0 ? T : L } }, giua);
  } else if (tro === 'ta') {
    const len = (i, dem) => ({ muc: 'Nâng tạ', noi: 'NÂNG TẠ LÊN!', nho: 'duỗi thẳng quá đầu', giay: i > 3 ? 0.8 : 1.1, dem, bai: ['ta'], nhip: true, gia: { tay: L } }), dung = (noi = 'ĐỨNG THẲNG', giay = 1.3) => ({ noi, nho: '', giay, nhip: true, gia: { tay: X } });
    ra.push({ noi: 'HẠ TAY XUỐNG HÔNG', nho: 'tay không, hay cầm chai nước nhỏ đều được', giay: 1.6, gia: { tay: X } }); for (let i = 0; i < (that ? 6 : 8); i++) ra.push(len(i, true), { noi: 'Hạ xuống', nho: '', giay: i > 3 ? 0.6 : 0.9, nhip: true, gia: { tay: X } });
    for (const [muc, noi, tan, bai] of [['Squat thường', 'SQUAT!', 0.95, ['squat', 'sau']], ['Squat sâu', 'SQUAT SÂU!', 1.45, ['sau']]]) { ra.push(dung('Đứng thẳng, sắp squat', 1.8)); for (let i = 0; i < (that ? 4 : 6); i++) ra.push({ muc, noi, nho: 'ngồi xuống rồi đứng thẳng dậy', giay: 0.75, dem: true, bai, sau: 1, nhip: true, gia: { tan, tay: X } }, { ...dung('ĐỨNG LÊN!', 1), keo: true }); }
    ra.push(dung('Sắp burpee, dọn chỗ trống trước mặt', that ? 4 : 1.8)); for (let i = 0; i < (that ? 2 : 4); i++) ra.push({ muc: 'Burpee', noi: 'CHỐNG TAY, NẰM XUỐNG!', nho: 'rồi đứng dậy, nhảy giơ tay', giay: 1.6, dem: true, bai: ['burpee'], sau: 1, nhip: true, gia: { nam: 1, tay: ['thang', 'thang'] } }, { ...dung('BẬT DẬY, NHẢY!', 1.9), keo: true, gia: { nhay: 1, tay: L } }, { ...dung('ĐỨNG THẲNG', 1.2), keo: true });
  } else if (tro === 've') {
    // mũi tên chạm vòng ở `moc` giây từ đầu bước, nên vẽ sớm một chút vẫn tính vào đúng mũi tên đó
    const xao = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, mt = (muc, giay, k) => { const [g, ten, dau] = HUONG8[k]; return { muc, noi: `${dau} ${ten}`, nho: 'đúng lúc mũi tên chạm vòng', giay, moc: giay * 0.4, huong: g, phach: true, dem: true, hop: (r) => lechGoc(r.goc, g) <= 35, gia: { ve: g, moc: giay * 0.4 } }; }, nghi = (giay, noi, nho = '') => ({ noi, nho, giay, phach: true, gia: { noi: true } }), tam = () => xao([0, 1, 2, 3, 4, 5, 6, 7]);
    ra.push(nghi(3, 'NẮM HAI TAY TRƯỚC NGỰC', 'chân rộng hơn vai một chút'), nghi(2.4, 'GIỮ YÊN', 'mũi tên chạm vòng thì vẽ theo, rồi thu tay về ngực')); for (const k of tam()) ra.push(mt('Vẽ chậm, 1,4 giây một vạch', 1.385, k)); ra.push(nghi(2.8, 'THU TAY VỀ NGỰC', 'sắp nhanh hơn một chút')); for (const k of [...tam(), ...tam()]) ra.push(mt('Nhịp bài thưa, 0,92 giây', 0.923, k));
    ra.push(nghi(3.2, 'THU TAY VỀ NGỰC', 'sắp nhanh gấp đôi, không kịp cũng không sao')); for (let i = 0; i < 4; i++) { for (const k of tam().slice(0, 4)) ra.push(mt('Nhịp bài đủ, 0,46 giây', 0.4615, k)); ra.push(nghi(1.6, 'THU TAY VỀ NGỰC')); }
    ra.push(nghi(2.4, 'SẮP XOAY', 'vẫn nắm tay, vẽ vòng tròn to như khuấy nồi'), { muc: 'Xoay vòng', noi: 'XOAY THẬT NHANH!', nho: 'vẽ vòng tròn to trước ngực', giay: 6, dau: 1.5, phach: true, xoay: true, cham: (r) => r.vong > 1, so: (r) => r.vong, gia: { xoay: 1.4 } });
  } else if (tro === 'hinh') {
    ra.push({ noi: 'BUÔNG HAI TAY', nho: 'nhìn hình ở bên trái, nắm hai tay lại vẽ rồi tách tay ra', giay: that ? 4 : 1.5, gia: { tay: X } }); const l = Object.keys(HINH);
    for (let lan = 0; lan < 2; lan++) for (const h of l) ra.push({ muc: ['Một nét', 'Hai nét', 'Ba nét'][HINH[h].length - 1], noi: `VẼ ${TEN_HINH[h].toUpperCase()}`, nho: 'nắm hai tay, vẽ, rồi tách hai tay', giay: that ? 3 : 2.9, dem: true, hinh: h, hop: (r) => mucNet(r.net, h) > 0, gia: { hinh: h } }, { noi: 'Buông tay', nho: '', giay: that ? 0.6 : 0.9, nhip: true, gia: { tay: X } });
  } else if (tro === 'dang') {
    ra.push({ noi: 'ĐỨNG THẲNG', nho: 'nhìn hình ở bên trái rồi xếp người theo, đi chân trần cho khỏi trượt', giay: that ? 3 : 1.5, gia: { tay: X } });
    for (const [d, o] of Object.entries(DANG)) for (const lat of o.lat ? [false, true] : [false]) ra.push({ muc: { tay: 'Xếp hai tay', dang: 'Dang chân', ha: 'Hạ người', mot: 'Đứng một chân' }[o.loai], noi: `${o.ten.toUpperCase()}${lat ? ', ĐỔI BÊN' : ''}`, nho: 'giữ yên một chút', giay: 2.2, dau: 1.4, dang: d, lat, cham: (r) => !!r.goc && chamDang(r.goc, d, { lat }).muc > 0, gia: { dang: d, lat } });
  } else if (tro === 'vo') {
    const CHO5 = [['GIỮA', 0.5, 0.5], ['TRÁI', 0.12, 0.5], ['PHẢI', 0.88, 0.5], ['TRÊN', 0.5, 0.14], ['DƯỚI', 0.5, 0.86], ['GIỮA', 0.5, 0.5]], ngam = (x, y, o = {}) => ({ ngam: [x, y, 0], ...o });
    ra.push({ noi: 'GIƠ TAY PHẢI TRƯỚC NGỰC', nho: 'làm khẩu súng, tay trái hạ thấp', giay: that ? 3 : 1.6, gia: ngam(0.5, 0.5) });
    for (const [ten, x, y] of CHO5) ra.push({ muc: 'Đưa tâm ngắm tới dấu cộng', noi: `NGẮM ${ten}`, nho: 'đưa tay phải tới khi tâm ngắm trùng dấu cộng', giay: 2.2, dau: 1.4, dich: [x, y], cham: (r) => r.cam && Math.hypot(r.x - x, r.y - y) < 0.2, gia: ngam(x, y) });
    ra.push({ noi: 'NGỬA BÀN TAY TRÁI', nho: 'chữ hiện VỖ thì vỗ lên dưới tay phải, vỗ nhẹ thôi', giay: that ? 4 : 1.5, gia: ngam(0.5, 0.5) });
    for (let i = 0; i < (that ? 10 : 12); i++) { const [, x, y] = CHO5[i % 5]; ra.push({ noi: 'Ngắm', nho: 'hạ tay trái', giay: that ? 0.9 : 0.8, nhip: true, dich: [x, y], gia: ngam(x, y) }, { muc: 'Vỗ một cái là một phát, trúng chỗ đang ngắm', noi: 'VỖ!', nho: '', giay: 0.7, dem: true, nhip: true, dich: [x, y], hop: (r) => Math.hypot(r.phat.x - x, r.phat.y - y) < 0.2, so: null, gia: ngam(x, y, { vo: 1 }) }); }
    ra.push({ noi: 'NGHỈ TAY', nho: 'buông hai tay xuống', giay: 2, gia: { tay: X } }, { muc: 'Buông tay thì không bắn', noi: 'BUÔNG TAY', nho: 'cử động thoải mái', giay: 3, dau: 0.6, cham: (r) => !r.cam && !r.vuon, gia: { tay: X } }, { noi: 'GIƠ SÚNG LÊN', nho: 'sắp vỗ thật nhanh', giay: 1.8, gia: ngam(0.5, 0.5) });
    ra.push({ muc: 'Vỗ liên tục 15 giây', noi: 'VỖ LIÊN TỤC!', nho: 'nhanh theo sức mình', giay: 15, dau: 0, het: true, lien: true, cham: () => true, so: (r) => r.lan, gia: ngam(0.5, 0.5, { vo: 2 }) });
  } else for (let i = 0; i < 10; i++) ra.push({ muc: 'Co người', noi: 'CO LẠI', nho: 'chụm hai tay trước ngực', giay: 1.8 + rnd() * 0.8, dau: 1.2, cham: (r) => r.co, gia: { tan: i % 2 ? 0.9 : 0, tay: ['chum', 'chum'] } }, { muc: 'Vươn', noi: 'VƯƠN!', nho: 'hai tay lên trời', giay: 1.4, dem: true, gia: { tay: L } });
  return ra.map((b) => (b.phach ? b : b.nhip ? { ...b, giay: b.giay + (that ? 0.35 : 0) } : b.het ? { ...b, dau: b.dau + cham } : { ...b, giay: b.giay + cham, ...(b.dau != null ? { dau: b.dau + cham * 0.9 } : {}) }));
}

/** Ghi kết quả của một người qua các bước. Bước có `keo` là phần sau của động tác trước (ngồi xuống rồi đứng lên): vẫn chấm tiếp bước trước. */
export class Cham {
  constructor() { this.muc = {}; this.b = null; }
  buoc(b) { if (b.keo && this.b) { this.them = (this.them ?? 0) + this.s; return; } this.xong(); this.them = 0; this.b = b; this.lay = []; this.tapRa = null; this.lan0 = this.lan1 = this.luc = null; }
  /** r: kết quả động tác ở hình này, s: giây từ đầu bước. */
  ghi(r, s) { this.s = s; s += this.them ?? 0; const b = this.b; if (!b?.muc) return; if (b.dem) { this.lan0 ??= r.lan - (r.vuon ? 1 : 0); if (r.lan > this.lan0) { this.luc ??= s; this.lan1 = r.lan - this.lan0; this.ben = r.ben; (this.tapRa ??= []).push(r.bai); this.r = r; } if (r.vuon && b.moc != null && b.tu != null) this.luc = r.luc - b.tu - b.moc; return; } const ok = b.cham(r); if (ok) this.luc ??= s; else if (!b.het) this.luc = null; if (s >= b.dau) this.lay.push([ok, b.so?.(r)]); }
  xong() {
    const b = this.b; this.b = null; if (!b?.muc) return; const m = (this.muc[b.muc] ??= { dung: 0, tong: 0, cham: [], so: [] }); m.tong++;
    const n = this.lay.length, dung = b.dem ? this.luc != null && this.lan1 === 1 && (b.ben == null || b.ben === this.ben) && (!b.bai || b.bai.includes(this.tapRa?.at(-1))) && (!b.hop || b.hop(this.r)) : n > 0 && this.lay.filter((q) => q[0]).length / n >= (b.het ? 0.98 : 0.6); if (dung) { m.dung++; if (this.luc != null && !b.het) m.cham.push(this.luc); } else (m.sai ??= []).push(b.noi);
    if (b.so && n) { const v = this.lay.map((q) => q[1]), tb = v.reduce((a, c) => a + c, 0) / n; m.so.push([b.noi, Math.round(tb), Math.round(Math.max(...v) - Math.min(...v))]); }
  }
}
