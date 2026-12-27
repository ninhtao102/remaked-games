// Đồ nghề vẽ tranh giấy cắt cho phim truyện Baby Mango: mây, cung điện, trời, người giấy. Đặc tả: docs/games/em-be-xoai-phim.md.
// Mỗi hàm trả về một canvas nền trong, vẽ một lần rồi giữ. Các cảnh xếp từ những miếng này nằm ở canh-phim.js.
import { noise } from './nhieu.js';

export const PI = Math.PI, TAU = PI * 2, MUC = '#3b2230';
export const tam = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
/** Loang dọc nhiều màu. */
export const loang = (c, y0, y1, l) => { const g = c.createLinearGradient(0, y0, 0, y1); l.forEach((m, i) => g.addColorStop(i / (l.length - 1), m)); return g; };
/** Tô rồi viền mực cho đường vừa vạch. */
export const to = (c, mau, w = 5, muc = MUC) => { if (mau) { c.fillStyle = mau; c.fill(); } if (w) { c.strokeStyle = muc; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); } };
export const xoay = (c, x, y, r, s, f) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(Array.isArray(s) ? s[0] : s, Array.isArray(s) ? s[1] : s); f(); c.restore(); };
/** Vệt loang màu nước và sớ giấy phủ lên hình đã vẽ, chỉ ăn vào chỗ có hình. */
export function giayMau(o, { dam = 0.045, soi = 0.018, seed = 1 } = {}) {
  const c = o.getContext('2d'), { width: w, height: h } = o; c.save(); c.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 46; i++) { const x = noise(i + seed) * w, y = noise(i + seed + 50) * h, r = (0.08 + noise(i + seed + 90) * 0.2) * Math.max(w, h), g = c.createRadialGradient(x, y, r * 0.2, x, y, r), m = i % 2 ? '255,250,230' : '120,60,90'; g.addColorStop(0, `rgba(${m},${dam * (i % 2 ? 1 : 0.55)})`); g.addColorStop(0.82, `rgba(${m},${dam * (i % 2 ? 0.8 : 0.45)})`); g.addColorStop(1, `rgba(${m},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  const s = tam(256, 256), x2 = s.getContext('2d'), d = x2.createImageData(256, 256); for (let i = 0; i < 65536; i++) { let q = Math.imul(i + seed * 977, 374761393); q = Math.imul(q ^ (q >>> 13), 1274126177); q = (q ^ (q >>> 16)) >>> 0; const v = q & 1 ? 255 : 90; d.data.set([v, v * 0.94, v * 0.86, ((q >>> 8) & 255) * soi], i * 4); } x2.putImageData(d, 0, 0); c.fillStyle = c.createPattern(s, 'repeat'); c.fillRect(0, 0, w, h); c.restore(); return o;
}

/* ---------- Mây ---------- */
/** Cụm mây kiểu tranh cuộn: các bụm tròn dính liền, viền mực, sáng ở trên, có vòng cuộn. bum: [x, y, bán kính]. day: y của đáy phẳng. */
export function cumMay(c, bum, { mau = ['#ffffff', '#ffe3dc', '#f3b9b4'], muc = MUC, w = 5, day = null, net = 'rgba(255,255,255,.95)', bong = 'rgba(214,120,120,.4)' } = {}) {
  const y0 = Math.min(...bum.map((b) => b[1] - b[2])), y1 = day ?? Math.max(...bum.map((b) => b[1] + b[2])), hop = (r) => { c.beginPath(); for (const [x, y, R] of bum) { c.moveTo(x + R + r, y); c.arc(x, y, R + r, 0, TAU); if (day != null) c.rect(x - R - r, y, (R + r) * 2, Math.max(0, day - y)); } };
  c.fillStyle = muc; hop(w); c.fill(); c.fillStyle = loang(c, y0, y1, mau); hop(0); c.fill(); c.save(); hop(0); c.clip();
  for (const [x, y, R] of bum) { const g = c.createRadialGradient(x - R * 0.25, y - R * 0.35, R * 0.1, x, y, R); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.7, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); }
  bum.forEach(([x, y, R], i) => { c.lineCap = 'round'; c.strokeStyle = net; c.lineWidth = R * 0.09; c.beginPath(); c.arc(x, y, R * 0.83, PI * 1.08, PI * 1.62); c.stroke(); if (R < 34) return; c.strokeStyle = bong; c.lineWidth = R * 0.075; const d = i % 2 ? 1 : -1; c.beginPath(); for (let k = 0; k <= 34; k++) { const a = k / 34 * TAU * 1.45, r = R * 0.52 * (1 - k / 34 * 0.86); c.lineTo(x + Math.cos(a - PI * 0.6) * r * d, y + R * 0.1 + Math.sin(a - PI * 0.6) * r); } c.stroke(); }); c.restore();
}
/** Dải mây chạy ngang hết ảnh: ba hàng bụm chồng nhau, hàng trước thấp hơn hàng sau, nên không thấy chân bụm. */
export function daiMay(w, h, { n = 9, seed = 1, cao = 0.62, ...m } = {}) {
  const o = tam(w, h), c = o.getContext('2d'); for (let k = 0; k < 3; k++) { const b = [], R0 = w / n * (0.72 - k * 0.05), y0 = h * (1 - cao) + k * h * 0.2 + R0 * 0.55; for (let i = -1; i <= n + 1; i++) { const u = (i + (k % 2 ? 0.5 : 0)) / n, d = noise(i * 3 + seed + k * 17) - 0.5, R = R0 * (0.78 + noise(i + seed + k * 31) * 0.4); b.push([u * w + d * R0 * 0.4, y0 + d * h * 0.16 + (Math.cos(u * PI * 3 + seed) * h * 0.05), R]); } cumMay(c, b, { ...m, day: h + 20 }); } return giayMau(o, { seed });
}
export function motMay(w, h, { seed = 1, ...m } = {}) { const o = tam(w, h), c = o.getContext('2d'), R = h * 0.27; cumMay(c, [[w * 0.2, h * 0.64, R * 0.8], [w * 0.38, h * 0.45, R * 1.12], [w * 0.6, h * 0.42, R * 1.28], [w * 0.8, h * 0.62, R * 0.86], [w * 0.5, h * 0.68, R]], m); return giayMau(o, { seed }); }

/* ---------- Cung điện ---------- */
function mai(c, x, y, w, h, dinh, mau) { // mái cong: y là mép dưới, h là chiều cao mái
  const v = w / 2, d = dinh / 2, P = () => { c.beginPath(); c.moveTo(x - v - w * 0.07, y - h * 0.34); c.quadraticCurveTo(x - v * 0.86, y + h * 0.06, x, y + h * 0.06); c.quadraticCurveTo(x + v * 0.86, y + h * 0.06, x + v + w * 0.07, y - h * 0.34); c.quadraticCurveTo(x + v * 0.72, y - h * 0.2, x + d, y - h); c.lineTo(x - d, y - h); c.quadraticCurveTo(x - v * 0.72, y - h * 0.2, x - v - w * 0.07, y - h * 0.34); c.closePath(); };
  P(); to(c, loang(c, y - h, y, mau), 0); c.save(); P(); c.clip(); const n = Math.round(w / 26); for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, a = x + u * d, b = x + u * v * 1.02; c.strokeStyle = 'rgba(40,16,40,.36)'; c.lineWidth = 5; c.beginPath(); c.moveTo(a, y - h); c.quadraticCurveTo(x + u * v * 0.62, y - h * 0.28, b, y + h * 0.1); c.stroke(); c.strokeStyle = 'rgba(255,240,200,.35)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(a + 4, y - h); c.quadraticCurveTo(x + u * v * 0.62 + 4, y - h * 0.28, b + 4, y + h * 0.1); c.stroke(); } c.restore(); P(); to(c, null, 5.5);
  for (const [l, m] of [[13, MUC], [7, '#ffcf4a']]) { c.strokeStyle = m; c.lineWidth = l; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - v - w * 0.07, y - h * 0.34); c.quadraticCurveTo(x - v * 0.86, y + h * 0.06, x, y + h * 0.06); c.quadraticCurveTo(x + v * 0.86, y + h * 0.06, x + v + w * 0.07, y - h * 0.34); c.stroke(); c.beginPath(); c.moveTo(x - d - 6, y - h); c.lineTo(x + d + 6, y - h); c.stroke(); }
  for (const s of [-1, 1]) for (const [l, m] of [[11, MUC], [5.5, '#ffe27a']]) { c.strokeStyle = m; c.lineWidth = l; c.beginPath(); c.moveTo(x + s * d, y - h); c.quadraticCurveTo(x + s * (d + 24), y - h - 8, x + s * (d + 14), y - h - 30); c.stroke(); c.beginPath(); c.moveTo(x + s * (v + w * 0.07), y - h * 0.34); c.quadraticCurveTo(x + s * (v + w * 0.07 + 20), y - h * 0.5, x + s * (v + w * 0.07 + 6), y - h * 0.34 - 34); c.stroke(); }
}
/** Điện nhiều tầng: x là giữa, y là chân bệ. */
export function dien(c, x, y, w, { tang = 2, maiMau = ['#3fa7a0', '#1f6f86'], cua = true } = {}) {
  const be = w * 0.075; for (let i = 0; i < 2; i++) { c.beginPath(); c.roundRect(x - w * (0.56 - i * 0.05), y - be * (i + 1), w * (1.12 - i * 0.1), be + 4, 8); to(c, i ? '#fff2d6' : '#e9cfae'); } let Y = y - be * 2, W = w;
  for (let k = 0; k < tang; k++) {
    const h = W * (k ? 0.16 : 0.3), v = W * 0.82; c.beginPath(); c.rect(x - v / 2, Y - h, v, h); to(c, loang(c, Y - h, Y, ['#7c2436', '#c4463a'])); const n = k ? 5 : 6;
    for (let i = 0; i < n; i++) { const X = x - v / 2 + v * (i + 0.5) / n, b = v / n * 0.62; if (k || !cua || Math.abs(i - (n - 1) / 2) > 1) { c.beginPath(); c.roundRect(X - b / 2, Y - h * 0.78, b, h * 0.6, 6); to(c, '#ffd873', 3.5); c.strokeStyle = '#a83a2c'; c.lineWidth = 3; for (let j = 1; j < 4; j++) { c.beginPath(); c.moveTo(X - b / 2 + b * j / 4, Y - h * 0.78); c.lineTo(X - b / 2 + b * j / 4, Y - h * 0.18); c.stroke(); } } }
    if (!k && cua) { const b = v * 0.27, g = c.createRadialGradient(x, Y - h * 0.4, 4, x, Y - h * 0.4, b); g.addColorStop(0, '#fffbd8'); g.addColorStop(1, '#ffc94e'); c.beginPath(); c.moveTo(x - b / 2, Y); c.lineTo(x - b / 2, Y - h * 0.62); c.quadraticCurveTo(x, Y - h * 1.02, x + b / 2, Y - h * 0.62); c.lineTo(x + b / 2, Y); c.closePath(); to(c, g); }
    for (let i = 0; i <= n; i++) { const X = x - v / 2 + v * i / n, q = W * 0.017; c.beginPath(); c.roundRect(X - q, Y - h, q * 2, h, 4); to(c, '#f0533c', 4); c.beginPath(); c.roundRect(X - q * 1.5, Y - q * 1.6, q * 3, q * 1.8, 4); to(c, '#ffe9bf', 3.5); }
    c.beginPath(); c.rect(x - v / 2 - 8, Y - h - 6, v + 16, W * 0.034); to(c, '#2f8f86', 4); for (let i = 0; i < n * 3; i++) { c.beginPath(); c.arc(x - v / 2 + v * (i + 0.5) / n / 3, Y - h - 6 + W * 0.017, W * 0.0075, 0, 7); to(c, '#ffd45a', 0); }
    const hm = W * (k === tang - 1 ? 0.24 : 0.16); mai(c, x, Y - h + 4, W * 1.12, hm, W * (k === tang - 1 ? 0.42 : 0.66), maiMau); Y -= h + hm - 12; W *= 0.7;
  }
  const s = w * 0.028; for (const [dy, r] of [[0, 1.5], [-2.3, 1.05], [-4, 0.62]]) { c.beginPath(); c.arc(x, Y + dy * s - s, r * s, 0, 7); to(c, '#ffd45a'); }
}

/* ---------- Người giấy ---------- */
export const mat2 = (c, x, y, r, nhin = [0, 0]) => { c.beginPath(); c.ellipse(x, y, r * 0.82, r, 0, 0, 7); to(c, '#ffffff', r * 0.16); c.beginPath(); c.ellipse(x + nhin[0] * r * 0.3, y + nhin[1] * r * 0.3 + r * 0.06, r * 0.5, r * 0.62, 0, 0, 7); to(c, '#4a2418', 0); c.beginPath(); c.arc(x + nhin[0] * r * 0.3 - r * 0.16, y + nhin[1] * r * 0.3 - r * 0.2, r * 0.2, 0, 7); to(c, '#ffffff', 0); };
/** Tôn Ngộ Không bằng giấy, cưỡi mây múa gậy. Gốc ở giữa bụng, cao chừng 520. */
export function khiGiay() {
  const o = tam(860, 860), c = o.getContext('2d'); c.translate(430, 470);
  // khăn choàng bay và đuôi
  c.beginPath(); c.moveTo(-40, -60); c.bezierCurveTo(-150, -100, -230, -40, -350, -96); c.bezierCurveTo(-318, -44, -338, -22, -372, 6); c.bezierCurveTo(-262, 34, -160, 40, -56, 26); c.closePath(); to(c, loang(c, -100, 40, ['#ff6a4a', '#c8262e'])); c.strokeStyle = 'rgba(255,214,150,.8)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-70, -34); c.bezierCurveTo(-160, -60, -240, -10, -330, -46); c.stroke(); c.beginPath(); c.moveTo(-70, 2); c.bezierCurveTo(-160, -10, -230, 22, -320, 2); c.stroke();
  for (const [l, m] of [[30, MUC], [20, '#a8602c']]) { c.strokeStyle = m; c.lineWidth = l; c.lineCap = 'round'; c.beginPath(); c.moveTo(-40, 96); c.bezierCurveTo(-140, 150, -190, 90, -170, 40); c.bezierCurveTo(-160, 10, -120, 20, -130, 52); c.stroke(); }
  // cây gậy vàng, vắt chéo sau lưng
  xoay(c, 70, -30, -0.62, 1, () => { c.beginPath(); c.roundRect(-330, -13, 660, 26, 13); to(c, loang(c, -13, 13, ['#ff8a5a', '#c22a26']), 6); for (const d of [-1, 1]) { c.beginPath(); c.roundRect(d > 0 ? 238 : -334, -18, 96, 36, 14); to(c, loang(c, -18, 18, ['#fff0a0', '#f0a024']), 6); for (const u of [262, 290]) { c.strokeStyle = '#b86a14'; c.lineWidth = 4; c.beginPath(); c.moveTo(d * u, -15); c.lineTo(d * u, 15); c.stroke(); } } });
  // chân
  for (const [x, y, r] of [[-54, 128, 0.42], [70, 112, -0.7]]) xoay(c, x, y, r, 1, () => { c.beginPath(); c.roundRect(-27, -30, 54, 96, 24); to(c, '#3f6fb5', 6); c.beginPath(); c.moveTo(-30, 44); c.lineTo(30, 44); c.quadraticCurveTo(66, 58, 64, 86); c.lineTo(-32, 86); c.closePath(); to(c, '#33263f', 6); c.fillStyle = '#ffd45a'; c.fillRect(-27, 42, 54, 9); });
  // thân áo vàng, váy da hổ
  c.beginPath(); c.moveTo(-74, -58); c.quadraticCurveTo(0, -92, 74, -58); c.quadraticCurveTo(92, 20, 98, 74); c.lineTo(-98, 74); c.quadraticCurveTo(-92, 20, -74, -58); to(c, loang(c, -80, 74, ['#ffe27a', '#f4ab2c']), 6); c.beginPath(); c.moveTo(-84, 44); c.lineTo(84, 44); c.lineTo(122, 128); c.quadraticCurveTo(80, 116, 62, 138); c.quadraticCurveTo(20, 118, 0, 140); c.quadraticCurveTo(-30, 118, -60, 138); c.quadraticCurveTo(-84, 116, -122, 128); c.closePath(); to(c, loang(c, 44, 140, ['#ffb24a', '#ef7f2a']), 6);
  c.fillStyle = '#5a2a1c'; for (const [x, y, r, s] of [[-80, 84, 0.3, 1], [-44, 100, 0.1, 1.1], [-8, 86, 0, 1], [30, 104, -0.1, 1.1], [68, 86, -0.3, 1], [98, 108, -0.4, 0.8], [-104, 110, 0.4, 0.8]]) xoay(c, x, y, r, s, () => { c.beginPath(); c.moveTo(-7, -14); c.quadraticCurveTo(8, 0, -4, 18); c.quadraticCurveTo(-14, 2, -7, -14); c.fill(); });
  c.beginPath(); c.roundRect(-88, 30, 176, 26, 10); to(c, '#c8262e', 5.5); c.beginPath(); c.roundRect(-20, 24, 40, 38, 9); to(c, '#ffd45a', 5.5);
  // hai tay
  const tay = (l, [hx, hy]) => { for (const [w, m] of [[52, MUC], [41, '#ffce4e']]) { c.strokeStyle = m; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(...l[0]); c.quadraticCurveTo(...l[1], ...l[2]); c.stroke(); } xoay(c, l[2][0], l[2][1], Math.atan2(hy - l[2][1], hx - l[2][0]), 1, () => { c.beginPath(); c.roundRect(-10, -27, 24, 54, 8); to(c, '#c8262e', 5.5); }); c.beginPath(); c.arc(hx, hy, 31, 0, 7); to(c, '#a8602c', 6); c.strokeStyle = MUC; c.lineWidth = 4; for (const d of [-9, 3, 15]) { c.beginPath(); c.moveTo(hx + d, hy + 4); c.lineTo(hx + d + 2, hy + 22); c.stroke(); } };
  tay([[-66, -34], [-130, -14], [-128, 44]], [-94, 72]); tay([[66, -34], [140, -40], [164, -78]], [182, -110]);
  // khăn quàng đỏ
  c.beginPath(); c.moveTo(-72, -78); c.quadraticCurveTo(0, -34, 72, -78); c.quadraticCurveTo(84, -44, 62, -34); c.quadraticCurveTo(0, -4, -62, -34); c.quadraticCurveTo(-84, -44, -72, -78); to(c, '#e0352f', 6);
  // đầu
  xoay(c, 0, -178, -0.06, 1, () => {
    for (const d of [-1, 1]) for (const [l, i] of [[21, 0], [12, 1]]) { const p = (u) => { const a = 1 - u; return [d * (a * a * 34 + 2 * a * u * 78 + u * u * 236), a * a * -104 + 2 * a * u * -290 + u * u * -176]; }; for (let k = 0; k < 26; k++) { c.strokeStyle = i ? (Math.floor(k / 3) % 2 ? '#8a4a24' : '#ffe39a') : MUC; c.lineWidth = l * (1 - k / 26 * 0.45); c.lineCap = 'round'; c.beginPath(); c.moveTo(...p(k / 26)); c.lineTo(...p((k + 1) / 26)); c.stroke(); } }
    for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 122, 6, 36, 42, 0, 0, 7); to(c, '#a8602c', 6); c.beginPath(); c.ellipse(d * 124, 8, 20, 26, 0, 0, 7); to(c, '#ffc79a', 0); }
    c.beginPath(); c.moveTo(-118, 8); for (const [a, b, x, y] of [[-140, -60, -96, -76], [-88, -122, -40, -108], [-20, -146, 8, -112], [56, -134, 74, -92], [132, -84, 118, 8], [116, 100, 0, 104], [-116, 100, -118, 8]]) c.quadraticCurveTo(a, b, x, y); to(c, loang(c, -120, 100, ['#c67a38', '#93501f']), 6);
    c.beginPath(); c.moveTo(0, -46); c.bezierCurveTo(28, -78, 98, -66, 92, -2); c.bezierCurveTo(104, 52, 60, 90, 0, 90); c.bezierCurveTo(-60, 90, -104, 52, -92, -2); c.bezierCurveTo(-98, -66, -28, -78, 0, -46); to(c, loang(c, -60, 90, ['#ffe2c0', '#ffc392']), 5);
    for (const d of [-1, 1]) { c.fillStyle = 'rgba(255,110,90,.5)'; c.beginPath(); c.ellipse(d * 64, 38, 19, 13, 0, 0, 7); c.fill(); mat2(c, d * 38, 0, 27, [0.5, -0.1]); c.strokeStyle = '#6b3414'; c.lineWidth = 10; c.beginPath(); c.moveTo(d * 16, -36); c.quadraticCurveTo(d * 40, -54, d * 66, -44); c.stroke(); }
    c.beginPath(); c.ellipse(0, 26, 10, 6, 0, 0, 7); to(c, '#a8602c', 0); c.beginPath(); c.moveTo(-34, 44); c.quadraticCurveTo(0, 56, 36, 42); c.quadraticCurveTo(26, 80, 0, 80); c.quadraticCurveTo(-26, 80, -34, 44); to(c, '#8a1f2c', 5); c.beginPath(); c.moveTo(-28, 47); c.quadraticCurveTo(0, 57, 30, 46); c.lineTo(26, 57); c.quadraticCurveTo(0, 66, -23, 57); c.closePath(); to(c, '#ffffff', 0);
    c.beginPath(); c.moveTo(-122, -34); c.quadraticCurveTo(0, -86, 122, -34); c.lineTo(118, -62); c.quadraticCurveTo(0, -116, -118, -62); c.closePath(); to(c, loang(c, -110, -30, ['#fff0a0', '#eda021']), 6); c.beginPath(); c.moveTo(0, -124); c.quadraticCurveTo(26, -92, 0, -62); c.quadraticCurveTo(-26, -92, 0, -124); to(c, '#ff5a3a', 5.5); for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 62, -76, 8, 0, 7); to(c, '#4fd0c0', 4); }
  });
  return giayMau(o, { dam: 0.06, soi: 0.04, seed: 5 });
}
/** Thiên binh bị hất văng: mắt xoáy, mũ tua đỏ. */
export function binhGiay(mau = '#4a78c8') {
  const o = tam(460, 520), c = o.getContext('2d'); c.translate(230, 300);
  for (const [x, r] of [[-38, 0.5], [40, -0.35]]) xoay(c, x, 96, r, 1, () => { c.beginPath(); c.roundRect(-20, -20, 40, 70, 16); to(c, '#f4e2c0'); c.beginPath(); c.roundRect(-24, 32, 56, 34, 14); to(c, '#33263f'); });
  for (const [d, a] of [[-1, -2.5], [1, -0.7]]) { const x = d * 60, h = [x + Math.cos(a) * 88, -20 + Math.sin(a) * 88]; for (const [w, m] of [[44, MUC], [34, mau]]) { c.strokeStyle = m; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, -20); c.lineTo(...h); c.stroke(); } c.beginPath(); c.arc(h[0], h[1], 23, 0, 7); to(c, '#ffd9b0'); }
  c.beginPath(); c.moveTo(-60, -44); c.quadraticCurveTo(0, -64, 60, -44); c.lineTo(80, 92); c.quadraticCurveTo(0, 116, -80, 92); c.closePath(); to(c, mau); c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3.5; for (let j = 0; j < 6; j++) for (let i = -5; i < 6; i++) { c.beginPath(); c.arc(i * 24 + (j % 2) * 12, -34 + j * 22, 12, 0, PI); c.stroke(); } c.restore(); c.beginPath(); c.roundRect(-76, 44, 152, 24, 8); to(c, '#ffd45a'); c.beginPath(); c.arc(0, 2, 24, 0, 7); to(c, '#ffe27a');
  xoay(c, 0, -118, 0.08, 1, () => {
    c.beginPath(); c.ellipse(0, 6, 80, 74, 0, 0, 7); to(c, loang(c, -60, 80, ['#ffe6c8', '#ffcb9c'])); for (const d of [-1, 1]) { c.strokeStyle = MUC; c.lineWidth = 6; c.beginPath(); for (let k = 0; k <= 30; k++) { const a = k / 30 * TAU * 2, r = 3 + k * 0.62; c.lineTo(d * 32 + Math.cos(a) * r, 6 + Math.sin(a) * r); } c.stroke(); } c.beginPath(); c.ellipse(0, 50, 13, 16, 0, 0, 7); to(c, '#8a1f2c');
    c.beginPath(); c.moveTo(-92, 2); c.bezierCurveTo(-92, -110, 92, -110, 92, 2); c.quadraticCurveTo(0, -46, -92, 2); to(c, loang(c, -90, 0, ['#ffe58c', '#e2982a'])); for (const d of [-1, 1]) { c.beginPath(); c.roundRect(d * 84 - 14, -8, 28, 62, 12); to(c, '#e2982a'); } c.beginPath(); c.moveTo(0, -84); c.bezierCurveTo(-46, -150, 30, -170, 20, -120); c.bezierCurveTo(56, -160, 62, -100, 0, -84); to(c, '#e0352f');
  });
  return giayMau(o, { dam: 0.06, soi: 0.04, seed: 8 });
}
export function daoGiay() { const o = tam(150, 150), c = o.getContext('2d'); c.translate(75, 82); for (const [d, r] of [[-1, -0.7], [1, 0.7]]) xoay(c, 0, -34, r, 1, () => { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(d * 20 - 12, -34, 0, -40); c.quadraticCurveTo(d * 20 + 12, -20, 0, 0); to(c, '#6db84a', 4.5); }); c.beginPath(); c.moveTo(0, 52); c.bezierCurveTo(-74, 24, -56, -52, 0, -30); c.bezierCurveTo(56, -52, 74, 24, 0, 52); to(c, loang(c, -40, 52, ['#ffd0a8', '#ff6f8e']), 5); c.strokeStyle = 'rgba(190,40,80,.6)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -28); c.quadraticCurveTo(-18, 8, 0, 48); c.stroke(); return o; }
export function giaoGiay() { const o = tam(460, 110), c = o.getContext('2d'); c.translate(0, 55); c.beginPath(); c.roundRect(12, -8, 340, 16, 8); to(c, '#a8602c'); c.beginPath(); c.moveTo(340, -14); c.quadraticCurveTo(396, -34, 448, 0); c.quadraticCurveTo(396, 34, 340, 14); c.closePath(); to(c, '#dfeaf2'); c.beginPath(); c.moveTo(330, 0); c.quadraticCurveTo(300, 40, 282, 34); c.quadraticCurveTo(300, 12, 318, 0); to(c, '#e0352f'); return o; }

/* ---------- Trời ---------- */
/** Trời có tia nắng toả từ (x, y), 0..1. */
export function troiTia(w, h, { mau = ['#ff7f5a', '#ffb45a', '#ffe08e', '#ffc4a0'], x = 0.5, y = 0.42, tia = 'rgba(255,255,230,.42)', n = 15, net = 'rgba(255,255,255,.55)', seed = 3 } = {}) {
  const o = tam(w, h), c = o.getContext('2d'), X = w * x, Y = h * y; c.fillStyle = loang(c, 0, h, mau); c.fillRect(0, 0, w, h); const R = Math.hypot(w, h);
  for (let i = 0; i < n; i++) { const a = i / n * TAU + noise(i + seed) * 0.16, b = 0.07 + noise(i + seed + 20) * 0.1, g = c.createRadialGradient(X, Y, 0, X, Y, R * 0.75); g.addColorStop(0, tia); g.addColorStop(1, 'rgba(255,255,230,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(X, Y); c.arc(X, Y, R, a - b, a + b); c.fill(); }
  const g = c.createRadialGradient(X, Y, 0, X, Y, h * 0.55); g.addColorStop(0, 'rgba(255,253,225,.95)'); g.addColorStop(0.4, 'rgba(255,244,190,.5)'); g.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.lineCap = 'round'; for (let i = 0; i < 11; i++) { const px = noise(i + seed + 60) * w, py = noise(i + seed + 80) * h * 0.75, r = h * (0.035 + noise(i) * 0.05), d = i % 2 ? 1 : -1; c.strokeStyle = net; c.lineWidth = h * 0.006; c.beginPath(); for (let k = 0; k <= 36; k++) { const q = k / 36 * TAU * 1.5, s = r * (1 - k / 36 * 0.85); c.lineTo(px + Math.cos(q) * s * d, py + Math.sin(q) * s); } c.stroke(); c.beginPath(); c.moveTo(px + r * d, py); c.bezierCurveTo(px + r * d * 1.1, py + r * 1.5, px - r * d * 2, py + r * 0.9, px - r * d * 4.6, py + r * 1.35); c.stroke(); }
  return giayMau(o, { dam: 0.05, seed });
}
/** Mặt đất nhìn từ rất cao: sông, đồng cỏ, đảo nhỏ. */
export function datXa(w, h) { const o = tam(w, h), c = o.getContext('2d'); c.fillStyle = loang(c, 0, h, ['#8fdcd8', '#4fb0c8']); c.beginPath(); c.moveTo(0, h * 0.34); c.quadraticCurveTo(w / 2, h * 0.02, w, h * 0.34); c.lineTo(w, h); c.lineTo(0, h); c.fill(); for (const [x, y, r, q, m] of [[0.2, 0.62, 0.2, 0.2, '#8fcb62'], [0.5, 0.42, 0.13, 0.1, '#a5d470'], [0.78, 0.6, 0.19, 0.17, '#7fc05a'], [0.52, 0.86, 0.17, 0.15, '#94cf66']]) { c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU, s = 0.86 + noise((i % 26) + x * 90) * 0.26; c.lineTo(x * w + Math.cos(a) * r * w * s, y * h + Math.sin(a) * q * h * s); } c.closePath(); to(c, m, 6, '#f5e3a8'); const v = Array.from({ length: 13 }, (_, i) => { const a = noise(i + x * 40) * TAU, s = noise(i + x * 70) * 0.66; return [x * w + Math.cos(a) * r * w * s, y * h + Math.sin(a) * q * h * s, i]; }).sort((a, b) => a[1] - b[1]); for (const [X, Y, i] of v) if (i % 4 === 0) { const n = 34 + noise(i + x) * 20; c.beginPath(); c.moveTo(X - n * 0.8, Y); c.quadraticCurveTo(X - n * 0.3, Y - n * 0.5, X, Y - n * 1.25); c.quadraticCurveTo(X + n * 0.3, Y - n * 0.5, X + n * 0.8, Y); c.closePath(); to(c, loang(c, Y - n * 1.25, Y, ['#f2e2b8', '#8a9a62', '#6a9a50']), 3.5); } else { c.strokeStyle = '#6b4630'; c.lineWidth = 5; c.beginPath(); c.moveTo(X, Y); c.lineTo(X, Y - 12); c.stroke(); c.beginPath(); c.arc(X, Y - 20, 13, 0, 7); to(c, i % 3 ? '#5fae52' : '#f39ab4', 3); c.beginPath(); c.arc(X - 4, Y - 24, 5, 0, 7); to(c, 'rgba(255,255,255,.4)', 0); } } return giayMau(o, { seed: 12 }); }
/** Quyển kinh bay, ba màu bìa. mo: đang mở. */
export function kinhBay(mau = '#e8a628', mo = false) {
  const o = tam(260, 230), c = o.getContext('2d'); c.translate(130, 118);
  if (mo) { // một quyển liền: bìa là một miếng, hai trang giấy cùng khớp vào gáy ở giữa
    c.beginPath(); c.moveTo(-120, -60); c.lineTo(120, -60); c.lineTo(120, 74); c.lineTo(14, 92); c.quadraticCurveTo(0, 100, -14, 92); c.lineTo(-120, 74); c.closePath(); to(c, mau, 6);
    const trang = (d, l, m) => { c.beginPath(); c.moveTo(0, -56 + l); c.quadraticCurveTo(d * 44, -100 + l, d * 108, -78 + l); c.lineTo(d * 108, 50 + l); c.quadraticCurveTo(d * 44, 32 + l, 0, 74 + l); c.closePath(); to(c, m, 5); };
    for (const d of [-1, 1]) trang(d, 9, '#f0d6a4'); for (const d of [-1, 1]) { const g = c.createLinearGradient(0, 0, d * 108, 0); g.addColorStop(0, '#efd3a0'); g.addColorStop(0.22, '#fff6dc'); g.addColorStop(1, '#fffdf0'); trang(d, 0, g); }
    c.strokeStyle = '#c79a6a'; c.lineWidth = 5; c.lineCap = 'round'; for (const d of [-1, 1]) for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(d * 20, -44 + i * 21); c.quadraticCurveTo(d * 50, -68 + i * 21, d * 90, -56 + i * 21); c.stroke(); }
    c.beginPath(); c.moveTo(-7, 60); c.lineTo(-7, 108); c.lineTo(0, 98); c.lineTo(7, 108); c.lineTo(7, 60); c.closePath(); to(c, '#e0463a', 4); } else { c.beginPath(); c.roundRect(-66, -84, 140, 172, 10); to(c, '#fff3d2', 6); c.beginPath(); c.roundRect(-78, -92, 140, 172, 10); to(c, mau, 6); c.beginPath(); c.roundRect(-78, -92, 28, 172, [10, 0, 0, 10]); to(c, '#c8322e', 5); c.beginPath(); c.roundRect(-34, -70, 78, 96, 6); to(c, '#fff3d2', 4.5); xoay(c, 5, -20, 0, 1, () => { for (let i = -2; i <= 2; i++) xoay(c, 0, 20, i * 0.5, 1, () => { c.beginPath(); c.ellipse(0, -24, 9, 22, 0, 0, 7); to(c, '#ff7f9c', 3); }); }); } return o;
}
