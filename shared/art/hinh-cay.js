// Hình vẽ phẳng nhỏ của trò 3 (Không sợ cay): quả ớt, tảng đá, ngọn lửa. Dùng trong thẻ, băng ba món, thanh lửa.
const MUC = '#2b1a22', TAU = Math.PI * 2;
/** Quả ớt cao khoảng 80 khi s = 1. */
export function veOt(c, x, y, s = 1, rot = 0.35) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = c.lineCap = 'round'; const P = () => { c.beginPath(); c.moveTo(-17, -24); c.bezierCurveTo(-26, 0, -14, 30, -28, 44); c.bezierCurveTo(6, 40, 26, 8, 18, -24); c.quadraticCurveTo(0, -36, -17, -24); c.closePath(); };
  c.strokeStyle = MUC; c.lineWidth = 11; P(); c.stroke(); const g = c.createLinearGradient(-20, 0, 24, 6); g.addColorStop(0, '#ff6a4a'); g.addColorStop(0.45, '#e8291d'); g.addColorStop(1, '#a51218'); c.fillStyle = g; P(); c.fill(); c.strokeStyle = 'rgba(255,225,205,.85)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-10, -14); c.quadraticCurveTo(-14, 4, -11, 18); c.stroke();
  for (const [m, w] of [[MUC, 17], ['#3f8a2e', 8]]) { c.strokeStyle = m; c.lineWidth = w; c.beginPath(); c.moveTo(1, -28); c.quadraticCurveTo(2, -42, 12, -47); c.stroke(); } c.beginPath(); c.moveTo(-21, -18); c.quadraticCurveTo(-18, -34, 1, -33); c.quadraticCurveTo(20, -34, 22, -18); c.quadraticCurveTo(14, -26, 10, -16); c.quadraticCurveTo(4, -26, 0, -15); c.quadraticCurveTo(-5, -26, -10, -16); c.quadraticCurveTo(-14, -25, -21, -18); c.closePath(); c.strokeStyle = MUC; c.lineWidth = 5; c.stroke(); c.fillStyle = '#5fae3e'; c.fill(); c.restore();
}
/** Tảng đá rộng khoảng 76 khi s = 1. */
export function veDa(c, x, y, s = 1, rot = 0) {
  const L = [[-36, 6], [-28, -22], [-4, -34], [24, -27], [38, -2], [30, 24], [4, 33], [-26, 27]]; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = 'round'; const P = (l) => { c.beginPath(); l.forEach((p) => c.lineTo(...p)); c.closePath(); }; P(L); c.strokeStyle = MUC; c.lineWidth = 11; c.stroke(); c.fillStyle = '#8b98a3'; c.fill(); for (const [m, l] of [['#c3ccd2', [L[1], L[2], L[3], [6, -10], [-18, -4]]], ['#a7b2ba', [L[0], L[1], [-18, -4], [-14, 18], L[7]]], ['#6f7c88', [L[4], L[5], L[6], [8, 14], [6, -10], L[3]]]]) { c.fillStyle = m; P(l); c.fill(); } c.strokeStyle = 'rgba(43,26,34,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-14, 0); c.lineTo(-4, 8); c.lineTo(-8, 18); c.stroke(); c.restore();
}
/** Ngọn lửa cao khoảng 80 khi s = 1. `tat` là chưa cháy. */
export function veLua(c, x, y, s = 1, t = 0, tat = false) {
  const n = (i) => Math.sin(t * 7 + i * 2) * 3; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; const P = (k, d) => { c.beginPath(); c.moveTo(0, 38); c.bezierCurveTo(-44 * k, 38, -36 * k, -2 + d, -20 * k + n(1) * k, -20 * k + d); c.quadraticCurveTo(-16 * k, -4 + d, -8 * k, -4 + d); c.bezierCurveTo(-14 * k, -26 * k + d, 2 * k, -34 * k + d, 4 * k + n(2) * k, -48 * k + d); c.bezierCurveTo(20 * k, -30 * k + d, 14 * k, -16 * k + d, 18 * k, -6 + d); c.quadraticCurveTo(24 * k, -12 * k + d, 24 * k + n(3) * k, -22 * k + d); c.bezierCurveTo(42 * k, 0 + d, 42 * k, 38, 0, 38); c.closePath(); }; P(1, 0); c.strokeStyle = MUC; c.lineWidth = 12; c.stroke(); for (const [m, k, d] of tat ? [['#6b5a66', 1, 0], ['#847380', 0.62, 12]] : [['#f0451c', 1, 0], ['#ff9a1f', 0.72, 8], ['#ffe25a', 0.42, 18]]) { c.fillStyle = m; P(k, d); c.fill(); } c.restore();
}
/** Ngôi sao nhiều cánh phía sau chữ điểm. */
export const loe = (c, x, y, r, mau, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = mau; c.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, q = i % 2 ? r * 0.72 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); c.restore(); };
