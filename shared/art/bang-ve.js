// Bảng vẽ của trò 6 (Lẻn vào âm phủ): vệt sáng, nền bảng, nét của bạn này. Trang tay cầm và màn hình lớn dùng chung, nên không kéo theo thư viện 3D.
import { CHO_NGOI, veHuyHieu } from './cho-ngoi.js';
import { chu, tich, goi, ngon, mix, mayGoc } from './bang-tay-du.js';

const TAU = Math.PI * 2, MUC = '#2b1a22', kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* ---------- Nét vẽ ---------- */
/** Lấy một phần đầu của đường gấp khúc, u 0..1 theo chiều dài. */
export function phanDau(p, u) { const d = p.slice(1).map(([x, y], i) => Math.hypot(x - p[i][0], y - p[i][1])); let con = d.reduce((a, b) => a + b, 0) * kep(u); const o = [p[0]]; for (let i = 0; i < d.length; i++) { if (con <= d[i]) { const k = d[i] ? con / d[i] : 0; o.push([p[i][0] + (p[i + 1][0] - p[i][0]) * k, p[i][1] + (p[i + 1][1] - p[i][1]) * k]); break; } o.push(p[i + 1]); con -= d[i]; } return o; }
/** Vệt sáng theo các điểm trên màn hình. xong: đủ hình, đổi sang vàng. but: vẽ đốm sáng ở đầu bút. */
export function vetSang(c, p, mau, { w = 15, xong = false, but = true, mo: a = 1, t = 0 } = {}) {
  if (!p.length) return; const m = xong ? '#ffc21e' : mau, net = (s, k) => { c.strokeStyle = s; c.lineWidth = k; c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke(); }; c.save(); c.globalAlpha = a; c.lineCap = c.lineJoin = 'round'; net(m + '40', w * 2.5); net(m + '66', w * 1.8); net(MUC, w + 8); net(m, w); net(mix(m, '#ffffff', 0.72), w * 0.38);
  if (but) { const [x, y] = p.at(-1), r = w * (1.05 + Math.sin(t * 14) * 0.1), g = c.createRadialGradient(x, y, 2, x, y, r * 2.5); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.35, m + 'cc'); g.addColorStop(1, m + '00'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.5, 0, 7); c.fill(); c.fillStyle = MUC; c.beginPath(); c.arc(x, y, r + 4, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.restore();
}

/* ---------- Bảng vẽ trên điện thoại ---------- */
/** Nền bảng. Đứng yên nên điện thoại chỉ vẽ một lần. */
export function nenVe(c, w, h, so = 0) {
  const n = CHO_NGOI[so], m = n.color, u = Math.min(w, h) / 390, nx = Math.round(w / u / 35.2), ny = Math.round(h / u / 35.5); c.save(); const g = c.createRadialGradient(w / 2, h / 2, h * 0.1, w / 2, h / 2, Math.max(w, h) * 0.62); g.addColorStop(0, mix(m, '#1c1436', 0.42)); g.addColorStop(1, mix(m, '#120a24', 0.78)); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.1)'; for (let y = 1; y < ny; y++) for (let x = 1; x < nx; x++) { c.beginPath(); c.arc(x / nx * w, y / ny * h, 1.7 * u, 0, 7); c.fill(); }
  c.globalAlpha = 0.32; for (const [x, y, a, b] of [[58, h / u - 78, 1, -1], [w / u - 58, h / u - 78, -1, -1], [w / u - 58, 60, -1, 1]]) mayGoc(c, x * u, y * u, 0.92 * u, a, b); c.globalAlpha = 1; c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4 * u; c.setLineDash([16 * u, 13 * u]); goi(c, 26 * u, 18 * u, w - 52 * u, h - 36 * u, 26 * u); c.stroke(); c.setLineDash([]); veHuyHieu(c, 66 * u, 56 * u, 25 * u, n); c.restore();
}
/** Nét vẽ và lời nhắn. p: các điểm tính bằng 0..1 của màn. trang: trong | ve | dung | sai. tay: vẽ cả ngón tay, bỏ đi khi có ngón tay thật. */
export function netVe(c, w, h, { so = 0, p = [], trang = 'trong', t = 0, k = 1, tay = true } = {}) {
  const m = CHO_NGOI[so].color, u = Math.min(w, h) / 390, nhan = (s, y, size, o) => { c.save(); c.translate(w / 2, y); c.scale(u, u); chu(c, s, 0, 0, size, { kem: false, day: 0.16, ...o }); if (trang === 'dung') tich(c, 156, -6, 1); c.restore(); }; c.save();
  if (trang === 'trong') { const a = Math.sin(t * 3) * 0.5 + 0.5; c.strokeStyle = `rgba(255,255,255,${0.35 + a * 0.4})`; c.lineWidth = 5 * u; c.beginPath(); c.arc(w / 2, h * 0.42, (46 + a * 12) * u, 0, TAU); c.stroke(); ngon(c, w / 2, h * 0.42, 0.62 * u); nhan('Nhìn TV rồi vẽ ở đây!', h * 0.82, w > h ? 38 : 32); }
  else if (p.length) { const rung = trang === 'sai' ? Math.sin(t * 40) * 7 * u * kep(1 - k) : 0, q = p.map(([x, y]) => [x * w + rung, y * h]); vetSang(c, q, trang === 'sai' ? '#a89aa8' : mix(m, '#ffffff', 0.25), { w: 24 * u, xong: trang === 'dung', but: trang === 've', t }); if (tay && trang === 've') { const [x, y] = q.at(-1); ngon(c, x, y + 10 * u, 0.66 * u); } if (trang === 'dung') nhan('Đúng rồi!', h * 0.86, 54, { mau: '#fff3a0', mau2: '#ffb52e' }); if (trang === 'sai') nhan('Vẽ lại nào!', h * 0.86, 48, { mau: '#ffffff', mau2: '#ffd0c4' }); }
  c.restore();
}
/** Cả màn điện thoại cầm ngang là bảng vẽ. Không hiện hình cái lỗ, để nhìn TV. */
export function bangVe(c, w, h, o = {}) { nenVe(c, w, h, o.so); netVe(c, w, h, o); }
