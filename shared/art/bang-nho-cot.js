// Các bảng của trò 4 (Nhổ cột vàng), vẽ trên khung 1280 x 720: điện thoại hai ngón, giấy hướng dẫn, chữ khen, ô điểm, chữ thưởng.
import { CHO_NGOI, veHuyHieu } from './trung-da.js';
import { W, H, O_HD, chu, dong, giay, ruyBang, tich, goi, ngon, mo, lo, mix, mui, vuong, chuLon } from './bang-tay-du.js';
import { vua, vienThuoc } from './bang-van-dong.js';
import { loe } from './hinh-cay.js';

const PI = Math.PI, TAU = PI * 2, MUC = '#2b1a22', VANG = '#f6bf3a', kep = (v) => Math.max(0, Math.min(1, v)), G = '#8a2a18';

/* ---------- Lúc chơi ---------- */
/** Năm mức khen, mỗi mức một màu như bản gốc: đỏ, tím, xanh dương, xanh lá, cam. */
export const KHEN = [['Cố lên!', '#ffb3a6', '#e2331f', 40], ['Được đấy', '#ead0ff', '#8a48d6', 42], ['Tốt', '#c8ecff', '#2387e0', 48], ['Rất tốt', '#dcffb0', '#3aa92f', 52], ['Tuyệt vời!', '#fff3a0', '#ff8412', 58]];
/** Chữ khen bật ra trên đầu cột. k 0..1. */
export function chuKhen(c, x, y, muc, k = 0.4, s = 1) {
  if (k <= 0 || k >= 1) return; const [ten, a, b, co] = KHEN[muc], q = (k < 0.14 ? 0.3 + k / 0.14 * 0.95 : 1.25 - Math.min(0.25, (k - 0.14) * 2.2)) * s; c.save(); c.globalAlpha = kep((1 - k) * 5); c.translate(x, y - k * 34); c.rotate(muc ? -0.05 : Math.sin(k * 40) * 0.05); c.scale(q, q); if (muc === 4) { loe(c, 0, 0, 104, 'rgba(255,214,70,.55)', k * 2); for (let i = 0; i < 7; i++) { const g = i * TAU / 7 + 0.4, r = 74 + k * 62; loe(c, Math.cos(g) * r * 1.35, Math.sin(g) * r * 0.62, 9 * (1 - k * 0.5), i % 2 ? '#fff' : '#ffe04a', g); } }
  chu(c, ten, 0, 0, co, { mau: a, mau2: b, day: 0.15, nghieng: 0.1 }); c.restore();
}
/** Ô điểm dưới chân mỗi bạn. dan: đang dẫn. xong: đã nhổ được. nay 0..1: điểm vừa tăng. */
export function oDiem(c, x, y, so, { diem = 0, dan = false, xong = false, nay = 0, may = false, s = 1 } = {}) {
  const n = CHO_NGOI[so], w = 214, h = 56; c.save(); c.translate(x, y); c.scale(s, s); const P = (d) => goi(c, -w / 2 - d, -h / 2 - d, w + d * 2, h + d * 2, h / 2 + d); c.save(); c.translate(0, 6); c.fillStyle = 'rgba(10,20,40,.4)'; P(5); c.fill(); c.restore(); if (dan || xong) { c.fillStyle = VANG; P(9); c.fill(); } c.fillStyle = MUC; P(5); c.fill(); const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, mix(n.color, '#ffffff', 0.3)); g.addColorStop(0.3, n.color); g.addColorStop(1, mix(n.color, '#1a1020', 0.35)); c.fillStyle = g; P(0); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; goi(c, -w / 2 + 8, -h / 2 + 4, w - 16, 19, 10); c.fill();
  const q = 1 + Math.sin(kep(nay) * PI) * 0.2; c.save(); c.translate(24, 2); c.scale(q, q); chu(c, diem.toLocaleString('vi-VN'), 0, 0, 38, { kem: false, mau: '#fff', mau2: nay || xong ? '#ffe27a' : '#eef3ff' }); c.restore(); veHuyHieu(c, -w / 2 + 16, 0, 35, n); if (dan) vuong(c, -w / 2 + 16, -44, 0.62); if (xong) tich(c, w / 2 - 12, -h / 2 + 4, 0.62); if (may) { vienThuoc(c, w / 2 - 34, h / 2 + 2, 58, 24, '#5b6470'); dong(c, 'Máy', w / 2 - 34, h / 2 + 4, 17, { al: 'center', dam: 800, mau: '#fff' }); } c.restore();
}
/** Dòng thưởng lúc nhổ được cột. k 0..1. */
export function chuThuong(c, x, y, diem, k = 0.4) { if (k <= 0) return; const q = k < 0.12 ? 0.4 + k / 0.12 * 0.8 : 1.2 - Math.min(0.2, (k - 0.12) * 1.6); c.save(); c.globalAlpha = kep((1 - k) * 6); c.translate(x, y - kep(k) * 24); c.scale(q, q); loe(c, 0, 4, 132, 'rgba(255,236,170,.42)', k * 1.5); chu(c, 'Nhổ được rồi!', 0, -26, 42, { mau: '#ffe45a', mau2: '#ff6a12', day: 0.17 }); chu(c, `Thưởng +${diem.toLocaleString('vi-VN')}`, 0, 24, 34, { mau: '#ffffff', mau2: '#ffe27a', kem: false, day: 0.2 }); c.restore(); }
/** Mười giây cuối: số lớn ở giữa phía trên, nhịp theo từng giây. */
export function muoiGiay(c, con, { x = W / 2, y = 86 } = {}) { const n = Math.ceil(con); if (n > 10 || n < 1) return; chuLon(c, String(n), { x, y, size: 112, loai: n > 3 ? 'dem' : 'ket', k: Math.min(1, 0.55 + (n - con) * 4) }); }

/* ---------- Giấy hướng dẫn điện thoại ---------- */
/** Nhịp hai ngón trong hướng dẫn, cảnh 3D cùng theo: nam 0..1 nút đang giữ, day 0..1 cần đang lên. buoc: 0 giữ, 1 đẩy, 2 thả. */
export const VONG = 2.4;
export const nhipTay = (t) => { const s = t % VONG, m = (a, b) => kep((s - a) / (b - a)); return { nam: m(0.1, 0.18) * (1 - m(1.65, 1.75)), day: m(0.95, 1.07) * (1 - m(1.65, 1.8)), buoc: s < 0.95 ? 0 : s < 1.65 ? 1 : 2, s }; };
/** Điện thoại cầm ngang lúc chơi trò này: trái là cần đẩy lên, phải là nút NẮM. */
export function dienThoaiCot(c, x, y, s, { so = 0, nam = 0, day = 0, t = 0 } = {}) {
  const p = CHO_NGOI[so], m = p.color; c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(60,30,10,.28)'; goi(c, -168, -82, 336, 180, 32); c.fill(); c.fillStyle = MUC; goi(c, -174, -94, 348, 180, 34); c.fill(); c.fillStyle = '#55424f'; goi(c, -168, -88, 336, 168, 29); c.fill(); c.save(); goi(c, -152, -78, 304, 148, 18); c.clip(); const g = c.createLinearGradient(0, -78, 0, 70); g.addColorStop(0, mix(m, '#ffffff', 0.55)); g.addColorStop(1, m); c.fillStyle = g; c.fillRect(-152, -78, 304, 148); c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(-152, -78); c.lineTo(10, -78); c.lineTo(-60, 70); c.lineTo(-152, 70); c.fill(); c.restore();
  // rãnh đẩy
  c.fillStyle = MUC; goi(c, -127, -68, 68, 128, 34); c.fill(); c.fillStyle = mix(m, '#1a1020', 0.5); goi(c, -122, -63, 58, 118, 29); c.fill(); for (let i = 0; i < 3; i++) { const a = (t * 1.6 + i / 3) % 1; c.globalAlpha = Math.sin(a * PI) * (day ? 0.25 : 0.95); mui(c, -93, 30 - a * 82, 0.5, -PI / 2, '#ffe27a'); } c.globalAlpha = 1; const Y = 27 - day * 62; c.fillStyle = MUC; c.beginPath(); c.arc(-93, Y + 3, 29, 0, 7); c.fill(); const k = c.createRadialGradient(-101, Y - 10, 3, -93, Y, 28); k.addColorStop(0, '#ffffff'); k.addColorStop(1, '#f3d9a4'); c.fillStyle = k; c.beginPath(); c.arc(-93, Y, 24, 0, 7); c.fill();
  // nút NẮM
  const d = nam * 7; c.fillStyle = MUC; c.beginPath(); c.arc(84, 4, 55, 0, 7); c.fill(); c.fillStyle = '#8c1a12'; c.beginPath(); c.arc(84, 6, 49, 0, 7); c.fill(); const q = c.createLinearGradient(0, -48, 0, 44); q.addColorStop(0, nam > 0.5 ? '#ffb04a' : '#ff7a5a'); q.addColorStop(1, nam > 0.5 ? '#f0781a' : '#d8301f'); c.fillStyle = q; c.beginPath(); c.arc(84, -5 + d, 47, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(84, -28 + d, 28, 11, 0, 0, 7); c.fill(); chu(c, 'NẮM', 84, d - 14, 30, { kem: false }); veHuyHieu(c, -4, 2, 23, p); c.restore();
}
/** Ngón cái bên phải là ngón trái lật lại. */
const ngonPhai = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(-1, 1); ngon(c, 0, 0, s); c.restore(); };
export function giayCot(c, { t = 0, so = 0, xong = [1, 1, 0, 0] } = {}) {
  const o = O_HD, { nam, day, buoc } = nhipTay(t); c.save(); lo(c, () => { c.moveTo(o.x + 26, o.y); c.roundRect(o.x, o.y, o.w, o.h, 26); }); c.clip('evenodd'); mo(c, 0.62); giay(c, 140, 66, 1000, 584, 4); c.restore(); for (const [k, w] of [[MUC, 18], [VANG, 9], ['#fff0b4', 3]]) { c.strokeStyle = k; c.lineWidth = w; goi(c, o.x, o.y, o.w, o.h, 26); c.stroke(); }
  ruyBang(c, W / 2, 72, 420, 80, 'Cách chơi'); const S = 1.17, x = 396, y = 250; dienThoaiCot(c, x, y, S, { so, nam, day, t }); ngon(c, x - 93 * S - (1 - Math.max(nam, day)) * 4, y + (30 - day * 62) * S, 0.68); ngonPhai(c, x + 86 * S + (1 - nam) * 14, y + (24 + nam * 6) * S + (1 - nam) * 24, 0.76);
  const B = [['1', 'Giữ NẮM', 'ngón phải'], ['2', 'Đẩy cần lên', 'thật nhanh'], ['3', 'Thả cả hai', 'rồi làm lại']]; B.forEach(([n, a, b], i) => { const w = 134, X = 246 + i * 150, on = buoc === i, yy = 440; c.fillStyle = MUC; goi(c, X - w / 2 - 4, yy - 44, w + 8, 96, 20); c.fill(); c.fillStyle = on ? '#ffd45a' : '#fff4d6'; goi(c, X - w / 2, yy - 40, w, 88, 16); c.fill(); c.fillStyle = on ? '#d6301f' : '#a5764a'; c.beginPath(); c.arc(X - w / 2 + 10, yy - 36, 17, 0, 7); c.fill(); dong(c, n, X - w / 2 + 10, yy - 34, 23, { al: 'center', dam: 800, mau: '#fff' }); vua(c, a, X + 3, yy - 5, 26, w - 22, { mau: on ? '#7a2410' : '#5a3a22' }); vua(c, b, X, yy + 25, 20, w - 18, { mau: '#6a4426' }); });
  dong(c, 'Đẩy càng nhanh, cột lên càng nhiều', o.x + o.w / 2, 486, 27, { al: 'center', dam: 800, mau: G }); c.strokeStyle = '#b9833f'; c.lineWidth = 3; c.setLineDash([10, 9]); c.beginPath(); c.moveTo(200, 526); c.lineTo(1080, 526); c.stroke(); c.setLineDash([]); dong(c, 'Ai cũng kéo thử một cái nhé', 214, 578, 28, { dam: 800 }); xong.forEach((q, i) => { const X = 716 + i * 104; veHuyHieu(c, X, 576, 34, CHO_NGOI[i]); if (q) tich(c, X + 26, 596, 0.62, Math.min(1, q)); });
}
