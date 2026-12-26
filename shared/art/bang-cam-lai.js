// Điều khiển menu bằng người (docs/15-dieu-khien-va-giong-doc.md): hình ba cử chỉ, bảng cầm lái ở góc màn hình, vòng giữ tay để tạm dừng.
// Trang duyệt và game dùng chung. Bóng người vẽ từ khớp xương, như soi gương.
import { CHO_NGOI } from './trung-da.js';
import { chu, dong, goi, mix } from './bang-tay-du.js';
import { DANG, bongMau } from './nguoi-mau.js';
import { bong, muiTen, vienThuoc, vua } from './bang-van-dong.js';

const PI = Math.PI, TAU = PI * 2, MUC = '#2b1a22', KEM = '#fff6df', VANG = '#f6bf3a', XANH = '#38b54a', CAM = '#ef8a1f', kep = (v) => Math.max(0, Math.min(1, v));
/** Ba việc: chọn, dời ô, quay về. Mỗi việc một màu, dùng thống nhất ở mọi màn. */
export const VIEC = { chon: { mau: XANH, d: DANG.haiTay, chu: 'chọn' }, doi: { mau: '#2f8fe6', d: DANG.chiPhai, chu: 'dời ô' }, ve: { mau: CAM, d: DANG.sauDau, chu: 'quay lại' } };
const nho = {}, khop = (v) => (nho[v] ??= bongMau(VIEC[v].d));

/** Nửa người trong vòng tròn. `giu` 0..1: vòng đầy dần khi giữ tay. */
export function vongNguoi(c, x, y, r, k, { mau = '#8fa9d6', nen = '#dfe9fb', vien = VANG, giu = 0, mauGiu = XANH, sau = false, mat = null, chuTay = true, s = r * 1.16 } = {}) {
  c.save(); c.fillStyle = 'rgba(20,10,20,.32)'; c.beginPath(); c.arc(x, y + r * 0.08, r * 1.16, 0, 7); c.fill(); c.fillStyle = MUC; c.beginPath(); c.arc(x, y, r * 1.13, 0, 7); c.fill(); c.fillStyle = vien; c.beginPath(); c.arc(x, y, r * 1.07, 0, 7); c.fill(); c.fillStyle = MUC; c.beginPath(); c.arc(x, y, r * 1.015, 0, 7); c.fill();
  c.save(); c.beginPath(); c.arc(x, y, r * 0.975, 0, 7); c.clip(); const g = c.createRadialGradient(x, y - r * 0.4, r * 0.1, x, y, r * 1.1); g.addColorStop(0, '#ffffff'); g.addColorStop(1, nen); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); bong(c, k, { x, y: y + s * 1.42, s, mau: mix(mau, '#ffffff', 0.55), mau2: mau, sau, mat, chuTay }); c.restore();
  if (giu > 0) { c.lineCap = 'round'; for (const [m, w] of [[MUC, r * 0.27], [mauGiu, r * 0.17]]) { c.strokeStyle = m; c.lineWidth = w; c.beginPath(); c.arc(x, y, r * 1.07, -PI / 2, -PI / 2 + TAU * kep(giu)); c.stroke(); } }
  c.restore();
}
/** Hình nhỏ thay cho nút A, nút B. */
export function hinhCuChi(c, v, x, y, r = 30, o = {}) { vongNguoi(c, x, y, r, khop(v), { vien: VIEC[v].mau, mau: '#7f8fc0', sau: v === 've', chuTay: r > 26, ...o }); }
/** Dòng nhắc cuối menu, thay cho "A đồng ý, B quay lại". */
export function goiY(c, x, y, { ds = ['doi', 'chon', 've'], r = 29, size = 25 } = {}) {
  c.save(); c.font = `800 ${size}px Baloo,system-ui,sans-serif`; const w = ds.map((v) => r * 2.26 + 12 + c.measureText(VIEC[v].chu).width), cach = 34; let X = x - (w.reduce((a, b) => a + b, 0) + cach * (ds.length - 1)) / 2; c.restore();
  ds.forEach((v, i) => { hinhCuChi(c, v, X + r * 1.13, y, r); chu(c, VIEC[v].chu, X + r * 2.26 + 12, y + 2, size, { al: 'left', mau: KEM, vien: MUC, kem: false }); X += w[i] + cach; });
}

/**
 * Bảng cầm lái ở góc dưới bên phải: ai đang lái menu, máy đang hiểu gì.
 * k: khớp của bạn đang lái. so: chỗ ngồi 0..3, để trống thì chưa ai lái. lai: tay trái đang ở ngực. san: tay phải đã thu về, nhận hướng được. huong: left | right | up | down. viec: chon | ve đang giữ, giu 0..1.
 */
export function bangCamLai(c, { k, so = null, mat = null, lai = false, san = false, huong = null, viec = null, giu = 0, sau = false, t = 0, x = 1140, y = 560, nhac = null } = {}) {
  const p = so == null ? null : CHO_NGOI[so], r = 60, m = p?.color ?? '#a99ac0';
  for (const [h, dx, dy, a] of [['left', -1, 0, PI], ['right', 1, 0, 0], ['up', 0, -1, -PI / 2], ['down', 0, 1, PI / 2]]) { const on = huong === h, d = 88 + (on ? 8 : lai && san ? Math.sin(t * 5) * 2.5 : 0); c.save(); c.globalAlpha = lai && san ? 1 : 0.42; muiTen(c, x + dx * d, y + dy * d, on ? 0.85 : 0.55, a, on ? '#ffd23f' : lai && san ? '#ffffff' : '#b7adc6'); c.restore(); }
  vongNguoi(c, x, y, r, k ?? khop('doi'), { mau: m, vien: p ? m : '#8b7ca6', giu: viec ? giu : 0, mauGiu: viec ? VIEC[viec].mau : XANH, sau, mat });
  const [s, n] = nhac ? [nhac, '#6d5a80'] : viec === 'chon' ? ['Giữ để chọn', '#2c9a45'] : viec === 've' ? ['Giữ để quay lại', '#d9731a'] : lai && !san ? ['Thu tay phải về vai', '#d9731a'] : lai ? ['Tay phải chỉ hướng', '#2f7fd6'] : ['Đặt tay trái lên ngực', '#6d5a80']; vienThuoc(c, x, y + 126, 244, 40, n); vua(c, s, x, y + 128, 23, 220, { mau: '#fff' });
}

/** Trong trận: hai tay để sau đầu, giữ tới khi vòng đầy thì tạm dừng. */
export function giuTamDung(c, { k, giu = 0, t = 0, x = 640, y = 300, so = 0 } = {}) {
  const q = kep(giu * 6); c.save(); c.globalAlpha = q; c.fillStyle = 'rgba(30,16,34,.42)'; c.fillRect(-900, -900, 3080, 2520); c.translate(x, y); c.scale(0.85 + 0.15 * q, 0.85 + 0.15 * q); vongNguoi(c, 0, 0, 118, k ?? khop('ve'), { mau: CHO_NGOI[so].color, vien: '#fff0b4', giu, mauGiu: CAM, sau: true });
  vienThuoc(c, 0, 168, 380, 62, '#d9731a'); dong(c, giu >= 1 ? 'Tạm dừng' : 'Giữ yên để tạm dừng', 0, 170, 34, { al: 'center', dam: 800, mau: '#fff' }); if (giu < 1) chu(c, 'Bỏ tay xuống là chơi tiếp', 0, 226, 25, { mau: KEM, vien: MUC, kem: false }); c.restore();
}

/** Menu mẫu bốn ô cho trang duyệt và tờ hướng dẫn, vẽ trong ô o. `giu`: viền ô đang chọn đầy dần. */
const O_MENU = [['1', 'Trứng đá', '#43b649'], ['2', 'Bắn ná', '#ff9f1c'], ['3', 'Không sợ cay', '#ee4b33'], ['4', 'Nhổ cà rốt', '#8e5ce6']];
export function menuMau(c, o, { chon = 0, giu = 0, cot = 4, vuaChon = 0, tieuDe = null } = {}) {
  c.save(); c.beginPath(); c.rect(o.x, o.y, o.w, o.h); c.clip(); const g = c.createLinearGradient(0, o.y, 0, o.y + o.h); g.addColorStop(0, '#4f9fd8'); g.addColorStop(1, '#bfe6f2'); c.fillStyle = g; c.fillRect(o.x, o.y, o.w, o.h); c.fillStyle = 'rgba(255,255,255,.5)'; for (const [a, b, r] of [[0.1, 0.22, 0.06], [0.16, 0.24, 0.045], [0.82, 0.16, 0.055], [0.89, 0.19, 0.04], [0.5, 0.9, 0.05]]) { c.beginPath(); c.ellipse(o.x + o.w * a, o.y + o.h * b, o.w * r, o.w * r * 0.42, 0, 0, 7); c.fill(); }
  const hang = Math.ceil(4 / cot), dau = tieuDe ? 118 : 0, w = Math.min(230, (o.w - 20) / cot - 18), h = Math.min(w * 1.12, (o.h - dau - 16) / hang - 16), X0 = o.x + o.w / 2 - (cot - 1) * (w + 18) / 2, Y0 = o.y + dau + (o.h - dau) / 2 - (hang - 1) * (h + 16) / 2 - (tieuDe ? 84 : 0); if (tieuDe) chu(c, tieuDe, o.x + o.w / 2, o.y + 84, 62, { mau: KEM, vien: MUC, kem: false });
  O_MENU.forEach(([so, ten, mau], i) => {
    const x = X0 + (i % cot) * (w + 18), y = Y0 + Math.floor(i / cot) * (h + 16), on = i === chon, e = Math.min(w, h) / 200, r = 24 * e, cao = h * 0.66; c.save(); c.translate(x, y); const k = on ? 1.06 + 0.05 * Math.sin(vuaChon * PI) : 1; c.scale(k, k); const hop = (n, m, rr = r) => { c.fillStyle = m; goi(c, -w / 2 - n, -h / 2 - n, w + n * 2, h + n * 2, rr + n); c.fill(); };
    if (on) hop(13 * e, MUC); if (on) hop(9 * e, '#ffd23f'); hop(4 * e, MUC); hop(0, mau); const q = c.createRadialGradient(0, -h * 0.2, 4, 0, -h * 0.2, w * 0.7); q.addColorStop(0, mix(mau, '#ffffff', 0.45)); q.addColorStop(1, mau); c.fillStyle = MUC; goi(c, -w / 2 + 9 * e, -h / 2 + 9 * e, w - 18 * e, cao, r * 0.75); c.fill(); c.fillStyle = q; goi(c, -w / 2 + 12 * e, -h / 2 + 12 * e, w - 24 * e, cao - 6 * e, r * 0.65); c.fill();
    chu(c, so, 0, -h / 2 + cao * 0.56, 92 * e, { mau: '#fff', vien: MUC, kem: false }); vua(c, ten, 0, h / 2 - (h - cao) * 0.42, Math.max(27 * e, (h - cao) * 0.62), w - 46 * e, { mau: '#fff' });
    if (on && giu > 0) { const P = 2 * (w + h) + 40 * e; c.lineCap = 'round'; c.setLineDash([P * kep(giu), P * 2]); c.strokeStyle = MUC; c.lineWidth = 17 * e; goi(c, -w / 2 - 9 * e, -h / 2 - 9 * e, w + 18 * e, h + 18 * e, r + 8 * e); c.stroke(); c.strokeStyle = XANH; c.lineWidth = 11 * e; c.stroke(); c.setLineDash([]); } c.restore();
  }); c.restore();
}
