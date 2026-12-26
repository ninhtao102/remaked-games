// Các bảng của trò 6 (Lẻn vào âm phủ), vẽ trên khung 1280 x 720: nét vẽ phát sáng, bóng người khớp lỗ, chữ khen, lời nhắc riêng, bảng vẽ trên điện thoại, các tờ hướng dẫn.
import { CHO_NGOI, veHuyHieu } from './cho-ngoi.js';
import { W, H, O_HD, chu, dong, giay, ruyBang, tich, goi, mo, lo, mix } from './bang-tay-du.js';
import { bangVe, phanDau, vetSang } from './bang-ve.js';
export { bangVe, phanDau, vetSang };
import { vua, vienThuoc } from './bang-van-dong.js';
import { chuKhen } from './bang-nho-cot.js';
import { loe } from './hinh-cay.js';
import { xuong } from './nguoi-roi.js';
import { DANG, duongHinh } from '../../games/em-be-xoai/tro/am-phu-luat.js';

const MUC = '#2b1a22', VANG = '#f6bf3a', KEM = '#fff4d6', G = '#8a2a18', kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* ---------- Nét vẽ ---------- */
/** Hình mẫu nhỏ trong bong bóng, luôn đi cạnh đầu bút. */
export function mauNho(c, x, y, hinh, mau, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = MUC; c.beginPath(); c.arc(0, 0, 33, 0, 7); c.fill(); c.fillStyle = '#4a3a62'; c.beginPath(); c.arc(0, 0, 29, 0, 7); c.fill(); c.lineCap = c.lineJoin = 'round'; const p = duongHinh(hinh), k = 24; for (const [m, w] of [['#ffffff', 11], [mau, 6]]) { c.strokeStyle = m; c.lineWidth = w; c.beginPath(); p.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a * k, b * k)); c.stroke(); } c.restore(); }
/** Nét của một bạn ngay trước nhân vật. hinh: hình đang vẽ, mau: hình của bức tường, u: vẽ được bao nhiêu. p: nét thật nếu có, tính quanh gốc, cỡ 1. */
export function neVe(c, x, y, so, { hinh, mau = hinh, u = 1, p = null, xong = false, s = 82, t = 0, mo: a = 1, nho = true } = {}) { const q = (p ?? phanDau(duongHinh(hinh), u)).map(([X, Y]) => [x + X * s, y + Y * s]), m = CHO_NGOI[so].color; vetSang(c, q, m, { xong, but: !xong, t, mo: a }); if (nho && !xong) { const [bx, by] = q.at(-1); c.save(); c.globalAlpha = a; mauNho(c, bx + 50, by - 46, mau, m); c.restore(); } if (xong) loe(c, ...q.at(-1), 19, 'rgba(255,255,255,.9)', t * 3); }

/* ---------- Bóng người ---------- */
const VOCQ = { vai: [0.2, 0.74], hong: [0.13, 0.16], tay: [0.36, 0.34], chan: [0.4, 0.4], dau: [0, 1.12, 0.2], ban: 0.07 };
/** Bóng người que của người chơi. khuc: mức khớp 0..3 của tám khúc, khớp thì sáng. s: điểm ảnh cho một đơn vị (cả người cao chừng 2). */
export function bongKhop(c, x, y, so, { goc, khuc = Array(8).fill(0), s = 78, mo: a = 1 } = {}) {
  const k = xuong(goc, VOCQ), m = CHO_NGOI[so].color, [gx, gy] = k.giua, P = ([X, Y]) => [x + (X - gx) * s, y - (Y - gy) * s], net = (l, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); l.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...P(q))); c.stroke(); }, w = s * 0.15, het = khuc.every((v) => v > 0), K = [[k.vai[0], k.khuyu[0]], [k.khuyu[0], k.tay[0]], [k.vai[1], k.khuyu[1]], [k.khuyu[1], k.tay[1]], [k.hong[0], k.goi[0]], [k.goi[0], k.chan[0]], [k.hong[1], k.goi[1]], [k.goi[1], k.chan[1]]], than = [k.vai[0], k.vai[1], k.hong[1], k.hong[0], k.vai[0]], [dx, dy] = P(k.dau), R = s * 0.21; c.save(); c.globalAlpha = a; c.lineCap = c.lineJoin = 'round';
  if (het) { K.forEach((l) => net(l, w * 3, '#ffc21e33')); net(than, w * 3, '#ffc21e33'); } K.forEach((l) => net(l, w + 8, MUC)); net(than, w + 8, MUC); c.fillStyle = MUC; c.beginPath(); c.arc(dx, dy, R + 4, 0, 7); c.fill();
  K.forEach((l, i) => net(l, w, khuc[i] ? (het ? '#ffc21e' : mix(m, '#ffffff', 0.25)) : '#8d8398')); c.fillStyle = het ? '#ffe08a' : mix(m, '#ffffff', 0.55); net(than, w, c.fillStyle); c.beginPath(); c.moveTo(...P(k.vai[0])); for (const q of [k.vai[1], k.hong[1], k.hong[0]]) c.lineTo(...P(q)); c.fill(); c.beginPath(); c.arc(dx, dy, R, 0, 7); c.fill();
  K.forEach((l, i) => { if (khuc[i] > 1) net(l, w * 0.34, '#ffffff'); }); c.restore();
}

/* ---------- Chữ khen, lời nhắc ---------- */
/** muc 0 Cố lên, 1 Tốt, 2 Rất tốt, 3 Tuyệt vời. diem hiện bên dưới, chuỗi liền thì hiện số nhân. */
export function khenRoi(c, x, y, muc, { k = 0.4, diem = 0, lien = 0, s = 0.86 } = {}) { if (k <= 0 || k >= 1) return; chuKhen(c, x, y, [0, 2, 3, 4][muc], k, s); if (!muc || !diem) return; c.save(); c.globalAlpha = kep((1 - k) * 5); chu(c, `+${diem}`, x - (lien > 1 ? 26 : 0), y + 40 - k * 30, 30 * s / 0.86, { mau: '#ffffff', mau2: '#ffe27a', kem: false, day: 0.22 }); if (lien > 1) { const X = x + 42, Y = y + 40 - k * 30; vienThuoc(c, X, Y, 56, 30, '#ff7a1e'); dong(c, `×${lien}`, X, Y + 2, 22, { al: 'center', dam: 800, mau: '#fff' }); } c.restore(); }
/** Lời nhắc nhỏ cho riêng một bạn, khi trượt ba bức liền. */
export function nhacRieng(c, x, y, so, chuNhac, { t = 0 } = {}) { const w = 236, Y = y + Math.sin(t * 4) * 3; c.save(); c.fillStyle = MUC; goi(c, x - w / 2 - 5, Y - 29, w + 10, 58, 22); c.fill(); c.beginPath(); c.moveTo(x - 13, Y + 24); c.lineTo(x + 13, Y + 24); c.lineTo(x, Y + 46); c.fill(); c.fillStyle = CHO_NGOI[so].color; goi(c, x - w / 2, Y - 24, w, 48, 18); c.fill(); c.fillStyle = KEM; goi(c, x - w / 2 + 5, Y - 19, w - 10, 38, 14); c.fill(); vua(c, chuNhac, x, Y + 2, 23, w - 26, { mau: G }); c.restore(); }
/** Báo tường tới nhanh hơn, giữa phía trên. k 0..1. */
export function nhanhHon(c, k) { if (k <= 0 || k >= 1) return; const q = k < 0.12 ? 0.5 + k / 0.12 * 0.6 : 1.1 - Math.min(0.1, (k - 0.12) * 2); c.save(); c.globalAlpha = kep((1 - k) * 5); c.translate(W / 2, 78); c.scale(q, q); chu(c, 'Nhanh hơn nào!', 0, 0, 62, { mau: '#fff3a0', mau2: '#ff7a1e', day: 0.16, nghieng: 0.12 }); c.restore(); }

/* ---------- Bảng vẽ trên điện thoại ---------- */
/** Vỏ điện thoại cầm ngang ôm lấy bảng vẽ, tâm ở (x, y), rộng w. */
export function dienThoaiVe(c, x, y, w, o = {}) { const h = w * 390 / 844, d = w * 0.022; c.save(); c.translate(x - w / 2, y - h / 2); c.fillStyle = 'rgba(40,20,10,.3)'; goi(c, -d, d * 0.6, w + d * 2, h + d * 2, w * 0.062); c.fill(); c.fillStyle = MUC; goi(c, -d * 1.5, -d * 1.5, w + d * 3, h + d * 3, w * 0.066); c.fill(); c.fillStyle = '#6a5564'; goi(c, -d, -d, w + d * 2, h + d * 2, w * 0.058); c.fill(); c.save(); goi(c, 0, 0, w, h, w * 0.042); c.clip(); bangVe(c, w, h, o); c.restore(); c.restore(); }
export const diemVe = (hinh, u = 1, { x = 0.5, y = 0.44, s = 0.33 } = {}) => phanDau(duongHinh(hinh), u).map(([a, b]) => [x + a * s * 390 / 844 * 1.2, y + b * s]);

/* ---------- Tờ hướng dẫn điện thoại ---------- */
const HINHHD = ['L', 'ngang', 'bay'], MOT = 3.9; export const VONGHD = HINHHD.length * MOT;
/** Vòng lặp của tờ hướng dẫn. Trả { n: thứ mấy, hinh, s: giây trong lượt, u: vẽ tới đâu, buoc, chot, toi }. chot, toi: giây lúc chốt và lúc tường tới. */
export function nhipHD(t) { const n = Math.floor(t / MOT), s = t - n * MOT, hinh = HINHHD[((n % 3) + 3) % 3], dai = hinh === 'ngang' ? 0.7 : 1.3, chot = 0.95 + dai + 0.2; return { n, hinh, s, u: (s - 0.95) / dai, chot, toi: 3.3, buoc: s < 0.9 ? 0 : s < chot - 0.05 ? 1 : 2, xong: s >= chot, tu: n * MOT }; }
export function giayVe(c, { t = 0, so = 0, xong = [1, 1, 0, 0] } = {}) {
  const o = O_HD, q = nhipHD(t); c.save(); lo(c, () => { c.moveTo(o.x + 26, o.y); c.roundRect(o.x, o.y, o.w, o.h, 26); }); c.clip('evenodd'); mo(c, 0.62); giay(c, 140, 66, 1000, 584, 4); c.restore(); for (const [k, w] of [[MUC, 18], [VANG, 9], ['#fff0b4', 3]]) { c.strokeStyle = k; c.lineWidth = w; goi(c, o.x, o.y, o.w, o.h, 26); c.stroke(); }
  ruyBang(c, W / 2, 72, 420, 80, 'Cách chơi'); dienThoaiVe(c, 396, 266, 404, { so, t, trang: q.s < 0.9 ? 'trong' : q.xong ? 'dung' : 've', p: diemVe(q.hinh, q.u) });
  [['1', 'Nhìn cái lỗ', 'trên bức tường'], ['2', 'Vẽ y như vậy', 'bằng một ngón'], ['3', 'Nhấc tay', 'là chui qua']].forEach(([n, p, b], i) => { const w = 140, X = 240 + i * 156, on = q.buoc === i, y = 440; c.fillStyle = MUC; goi(c, X - w / 2 - 4, y - 44, w + 8, 96, 20); c.fill(); c.fillStyle = on ? '#ffd45a' : KEM; goi(c, X - w / 2, y - 40, w, 88, 16); c.fill(); c.fillStyle = on ? '#d6301f' : '#a5764a'; c.beginPath(); c.arc(X - w / 2 + 10, y - 36, 17, 0, 7); c.fill(); dong(c, n, X - w / 2 + 10, y - 34, 23, { al: 'center', dam: 800, mau: '#fff' }); vua(c, p, X + 3, y - 5, 24, w - 18, { mau: on ? '#7a2410' : '#5a3a22' }); vua(c, b, X, y + 25, 20, w - 16, { mau: '#6a4426' }); });
  dong(c, 'Vẽ sai thì vẽ lại ngay, kịp thì vẫn qua', o.x + o.w / 2, 486, 24, { al: 'center', dam: 800, mau: G }); c.strokeStyle = '#b9833f'; c.lineWidth = 3; c.setLineDash([10, 9]); c.beginPath(); c.moveTo(200, 526); c.lineTo(1080, 526); c.stroke(); c.setLineDash([]); dong(c, 'Ai cũng vẽ thử một hình nhé', 214, 578, 28, { dam: 800 }); xong.forEach((v, i) => { const X = 716 + i * 104; veHuyHieu(c, X, 576, 34, CHO_NGOI[i]); if (v) tich(c, X + 26, 596, 0.62, Math.min(1, v)); });
}

/* ---------- Chọn kiểu vận động, tờ mười bốn dáng ---------- */
export const O_KIEU = [0, 1].map((i) => ({ x: 168 + i * 520, y: 178, w: 424, h: 270 })), O_14 = Object.keys(DANG).map((ten, i) => ({ ten, x: 100 + (i % 7) * 156, y: i < 7 ? 142 : 398, w: 144, h: 200 }));
const cua = (c, os, r) => { c.save(); lo(c, () => os.forEach((o) => { c.moveTo(o.x + r, o.y); c.roundRect(o.x, o.y, o.w, o.h, r); })); c.clip('evenodd'); };
/** Màn chọn kiểu, hiện trong màn vào chỗ. so: đang chọn kiểu nào. khoa: đông quá hai bạn thì khóa Tạo dáng. */
export function chonKieu(c, { chon = 0, khoa = false, t = 0 } = {}) {
  cua(c, O_KIEU, 22); mo(c, 0.6); O_KIEU.forEach((o, i) => { const on = chon === i, d = on ? 12 + Math.sin(t * 5) * 2 : 8; c.fillStyle = MUC; goi(c, o.x - d - 14, o.y - d - 14, o.w + d * 2 + 28, 424 + d * 2, 40); c.fill(); c.fillStyle = on ? VANG : '#8a7a86'; goi(c, o.x - d - 8, o.y - d - 8, o.w + d * 2 + 16, 412 + d * 2, 35); c.fill(); c.fillStyle = KEM; goi(c, o.x - 8, o.y - 8, o.w + 16, 412, 28); c.fill(); }); c.restore(); ruyBang(c, W / 2, 84, 620, 84, 'Chơi kiểu nào?');
  [['Vẽ hình', 'Nắm hai tay rồi vẽ hình cái lỗ', 'Tới 4 bạn, nhẹ tay', '#2f7fd6'], ['Tạo dáng', 'Cả người xếp thành hình cái lỗ', 'Tới 2 bạn, như tập thể dục', '#d6301f']].forEach(([a, b, d, m], i) => { const o = O_KIEU[i], X = o.x + o.w / 2; c.strokeStyle = MUC; c.lineWidth = 6; goi(c, o.x, o.y, o.w, o.h, 22); c.stroke(); vienThuoc(c, X, o.y + o.h, 250, 56, m); dong(c, a, X, o.y + o.h + 3, 36, { al: 'center', dam: 800, mau: '#fff' }); vua(c, b, X, o.y + o.h + 56, 27, o.w - 30, { mau: G }); vua(c, d, X, o.y + o.h + 94, 24, o.w - 30, { mau: '#6a4426' }); if (chon === i) tich(c, o.x + o.w - 18, o.y + 14, 1.05); if (i && khoa) { c.fillStyle = 'rgba(40,30,50,.62)'; goi(c, o.x, o.y, o.w, o.h, 22); c.fill(); chu(c, 'Chỉ cho 2 bạn', X, o.y + o.h / 2, 44, { kem: false }); } });
}
export function giay14(c) { cua(c, O_14, 14); mo(c, 0.62); giay(c, 66, 48, 1148, 640, 4); c.restore(); ruyBang(c, W / 2, 62, 560, 80, 'Mười bốn dáng', { mau: '#d6301f' }); O_14.forEach((o, i) => { c.strokeStyle = MUC; c.lineWidth = 5; goi(c, o.x, o.y, o.w, o.h, 14); c.stroke(); c.fillStyle = '#d6301f'; c.beginPath(); c.arc(o.x + 6, o.y + 6, 17, 0, 7); c.fill(); dong(c, String(i + 1), o.x + 6, o.y + 8, 21, { al: 'center', dam: 800, mau: '#fff' }); vua(c, DANG[o.ten].ten, o.x + o.w / 2, o.y + o.h + 26, 25, o.w, { mau: '#5a3a22' }); }); dong(c, 'Tay phải của mình là bên phải hình. Dáng nào lệch một bên thì có cả bản đổi bên.', W / 2, 662, 21, { al: 'center', mau: '#6a4426' }); }
