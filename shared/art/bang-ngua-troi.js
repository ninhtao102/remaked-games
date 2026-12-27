// Các bảng của trò 8 (Người giữ ngựa trời), vẽ trên khung 1280 x 720: điện thoại có nút LAO, tờ hướng dẫn ba bước, ô điểm hai đội, huy hiệu trên đầu.
import { CHO_NGOI, veHuyHieu } from './cho-ngoi.js';
import { DOI } from './bang-khong-cay.js';
import { W, H, TRAN, O_HD, chu, dong, giay, ruyBang, tich, goi, mo, lo, mix, vuong, ngon } from './bang-tay-du.js';
import { dienThoaiBan, ngonPhai } from './bang-ban-so.js';
import { vua } from './bang-van-dong.js';

const MUC = '#2b1a22', VANG = '#f6bf3a', PI = Math.PI, kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** Màn điện thoại lúc chơi: cần gạt bên trái, nút LAO bên phải. cho 0..1: nút nguội tới đâu. */
export const dienThoaiLao = (c, x, y, s, o = {}) => dienThoaiBan(c, x, y, s, { nut: 'LAO', ...o });

/* ---------- Lúc chơi ---------- */
/** Ô điểm một đội ở góc dưới. nay 0..1: vừa được cộng điểm. */
export function oDoi(c, so, { diem = 0, ghe = so ? [2, 3] : [0, 1], dan = false, nay = 0, may = [] } = {}) {
  const m = DOI[so], X = (x) => (so ? W - x : x), y = 668; c.save(); const P = (g) => { c.beginPath(); c.moveTo(X(-TRAN), y - 40 - g); c.lineTo(X(420), y - 40 - g); c.quadraticCurveTo(X(462 + g), y - 40 - g, X(446 + g), y - 8); c.lineTo(X(420 + g), H + TRAN); c.lineTo(X(-TRAN), H + TRAN); c.closePath(); };
  if (dan) { c.fillStyle = VANG; P(13); c.fill(); } c.fillStyle = MUC; P(7); c.fill(); const g = c.createLinearGradient(0, y - 40, 0, H); g.addColorStop(0, m.sang); g.addColorStop(0.28, m.mau); g.addColorStop(1, mix(m.mau, '#1a1020', 0.35)); c.fillStyle = g; P(0); c.fill(); c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(X(-TRAN), y - 33); c.lineTo(X(420), y - 33); c.lineTo(X(415), y - 21); c.lineTo(X(-TRAN), y - 21); c.fill();
  ghe.forEach((s, i) => { const x = X(52 + (so ? 1 - i : i) * 78); veHuyHieu(c, x, y + 2, 34, CHO_NGOI[s]); if (may[s]) { c.fillStyle = MUC; goi(c, x - 25, y + 20, 50, 24, 12); c.fill(); c.fillStyle = '#5b6470'; goi(c, x - 22, y + 23, 44, 18, 9); c.fill(); dong(c, 'Máy', x, y + 33, 16, { al: 'center', dam: 800, mau: '#fff' }); } }); if (dan) vuong(c, X(91), y - 50, 0.82);
  c.save(); c.translate(X(296), y + 4); c.fillStyle = MUC; goi(c, -112, -31, 224, 62, 31); c.fill(); c.fillStyle = '#3a2734'; goi(c, -107, -26, 214, 52, 26); c.fill(); const q = 1 + Math.sin(kep(nay) * PI) * 0.2; c.scale(q, q); chu(c, diem.toLocaleString('vi-VN'), 0, 2, 44, { kem: false, mau: nay > 0 ? '#fff3b0' : '#ffffff', mau2: nay > 0 ? '#ffc23a' : '#eadfe6' }); c.restore(); c.restore();
}
/** Huy hiệu số trên đầu một bạn. dan: đội đang dẫn thì đội vòng kim cô. */
export function huyHieuDau(c, x, y, so, { dan = false, s = 1 } = {}) { c.save(); c.translate(x, y); c.scale(s, s); veHuyHieu(c, 0, 0, 23, CHO_NGOI[so]); if (dan) vuong(c, 0, -31, 0.5); c.restore(); }

/* ---------- Tờ hướng dẫn điện thoại ---------- */
/** d: kết quả của TapNgua.buoc. xong: bạn nào đã mang thử được một bó. */
export function giayNgua(c, d, { so = 0, xong = [1, 1, 0, 0] } = {}) {
  const o = O_HD; c.save(); lo(c, () => { c.moveTo(o.x + 26, o.y); c.roundRect(o.x, o.y, o.w, o.h, 26); }); c.clip('evenodd'); mo(c, 0.62); giay(c, 140, 66, 1000, 584, 4); c.restore(); for (const [k, w] of [[MUC, 18], [VANG, 9], ['#fff0b4', 3]]) { c.strokeStyle = k; c.lineWidth = w; goi(c, o.x, o.y, o.w, o.h, 26); c.stroke(); }
  ruyBang(c, W / 2, 72, 420, 80, 'Cách chơi'); const S = 1.06, x = 396, y = 254, g = d.gat; dienThoaiLao(c, x, y, S, { so, gat: g, nhan: d.nhan, cho: d.cho }); ngon(c, x + (-98 + g[0] * 25) * S - 6, y + (8 + g[1] * 25) * S, 0.72); ngonPhai(c, x + 108 * S + (1 - d.nhan) * 12, y + (18 + d.nhan * 6) * S + (1 - d.nhan) * 22, 0.76);
  [['1', 'Lấy cỏ', 'ở vòng sáng'], ['2', 'Cho ngựa', 'mang thật nhanh'], ['3', 'Bấm LAO', 'đụng đội bạn']].forEach(([n, a, b], i) => { const w = 142, X = 246 + i * 151, on = d.buoc === i, yy = 442; c.fillStyle = MUC; goi(c, X - w / 2 - 4, yy - 44, w + 8, 96, 20); c.fill(); c.fillStyle = on ? '#ffd45a' : '#fff4d6'; goi(c, X - w / 2, yy - 40, w, 88, 16); c.fill(); c.fillStyle = on ? '#d6301f' : '#a5764a'; c.beginPath(); c.arc(X - w / 2 + 10, yy - 36, 17, 0, 7); c.fill(); dong(c, n, X - w / 2 + 10, yy - 34, 23, { al: 'center', dam: 800, mau: '#fff' }); vua(c, a, X + 3, yy - 3, 28, w - 18, { mau: on ? '#7a2410' : '#5a3a22' }); vua(c, b, X, yy + 27, 19, w - 12, { mau: '#6a4426' }); });
  dong(c, 'Cỏ rơi dần, tới sớm nhiều điểm hơn', o.x + o.w / 2, 486, 26, { al: 'center', dam: 800, mau: '#8a2a18' }); c.strokeStyle = '#b9833f'; c.lineWidth = 3; c.setLineDash([10, 9]); c.beginPath(); c.moveTo(200, 526); c.lineTo(1080, 526); c.stroke(); c.setLineDash([]); dong(c, 'Ai cũng mang thử một bó nhé', 214, 578, 28, { dam: 800 }); xong.forEach((e, i) => { const X = 716 + i * 104; veHuyHieu(c, X, 576, 34, CHO_NGOI[i]); if (e) tich(c, X + 26, 596, 0.62, Math.min(1, e)); });
}
