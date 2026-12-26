// Bức tường của trò 6: bốn tấm đá đứng thành hàng, mỗi tấm một cái lỗ, viền sáng màu của bạn đứng đó. Lỗ khoét thật: vẽ hình cái lỗ ra ảnh nhỏ, dò đường viền rồi cắt vào tấm đá.
import { THREE, Kit, PI, TAU, noise, detail, ball, box, curve, plate, ring, rock, star, toon, drawn } from './ve.js';
import { CHO_NGOI } from './trung-da.js';
import { duongHinh, gocVe } from '../../games/em-be-xoai/tro/am-phu-luat.js';
import { CO, VOC, xuong } from './nguoi-roi.js';

/** Bốn chỗ rơi, bề rộng, bề cao một tấm. */
export const CHO = [-3.93, -1.31, 1.31, 3.93], TAM = [2.56, 3.1];
const kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), PX = 44, W = Math.round((TAM[0] + 0.2) * PX), Hh = Math.round((TAM[1] + 0.2) * PX);

/** Tô hình cái lỗ lên c, gốc ở giữa tấm, y hướng lên, đơn vị như cảnh 3D. */
function toLo(c, { hinh, dang, lat }) {
  c.strokeStyle = c.fillStyle = '#fff'; c.lineCap = c.lineJoin = 'round';
  if (hinh) { const p = duongHinh(hinh), day = p.length > 3 ? 0.76 : p.length > 2 ? 0.88 : 1, X = (TAM[0] - 0.34 - day) / 2, Y = Math.min((TAM[1] - 0.5 - day) / 2, p.length > 2 ? 0.92 : 0.8), m = (k) => Math.max(0.001, ...p.map((q) => q[k])); c.lineWidth = day; c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x / m(0) * (m(0) > 0.01 ? X : 0), -y / m(1) * (m(1) > 0.01 ? Y : 0))); c.stroke(); return; }
  const k = xuong(gocVe(dang, lat)), [gx, gy] = k.giua, P = ([x, y]) => [(x - gx) * CO, (y - gy) * CO], net = (w, ...l) => { c.lineWidth = w; c.beginPath(); l.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...P(q))); c.stroke(); }; c.beginPath(); c.arc(...P(k.dau), VOC.dau[2] * CO + 0.1, 0, 7); c.fill();
  for (const i of [0, 1]) { net(0.38, k.vai[i], k.khuyu[i], k.tay[i]); net(0.44, k.hong[i], k.goi[i], k.chan[i]); } c.lineWidth = 0.42; c.beginPath(); [k.vai[0], k.vai[1], k.hong[1], k.hong[0]].forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...P(q))); c.closePath(); c.stroke(); c.fill();
}
const NHO = new Map();
/** Đường viền ngoài của lỗ: danh sách [x, y] khép kín, ngược chiều kim đồng hồ. */
export function vienLo(lo) {
  const ten = `${lo.hinh ?? lo.dang}${lo.lat ? '-lat' : ''}`; if (NHO.has(ten)) return NHO.get(ten);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; const c = cv.getContext('2d', { willReadFrequently: true }); c.translate(W / 2, Hh / 2); c.scale(PX, -PX); toLo(c, lo); const d = c.getImageData(0, 0, W, Hh).data, a = (x, y) => (x < 0 || y < 0 || x >= W || y >= Hh ? 0 : d[(y * W + x) * 4 + 3] / 255), M = 0.5;
  // ô vuông trượt: mỗi ô một đoạn, nối lại thành vòng, chỉ lấy vòng dài nhất
  const noi = new Map();
  for (let y = -1; y < Hh; y++) for (let x = -1; x < W; x++) { const v = [a(x, y), a(x + 1, y), a(x + 1, y + 1), a(x, y + 1)], t = (i, j) => (M - v[i]) / (v[j] - v[i]), E = [() => [x + t(0, 1), y], () => [x + 1, y + t(1, 2)], () => [x + t(3, 2), y + 1], () => [x, y + t(0, 3)]], ma = [`n${x},${y}`, `d${x + 1},${y}`, `n${x},${y + 1}`, `d${x},${y}`], n = v.reduce((s, q, i) => s + (q >= M ? 1 << i : 0), 0); for (const [i, j] of { 1: [[3, 0]], 2: [[0, 1]], 3: [[3, 1]], 4: [[1, 2]], 5: [[3, 0], [1, 2]], 6: [[0, 2]], 7: [[3, 2]], 8: [[2, 3]], 9: [[2, 0]], 10: [[0, 1], [2, 3]], 11: [[2, 1]], 12: [[1, 3]], 13: [[1, 0]], 14: [[0, 3]] }[n] ?? []) noi.set(ma[i], [E[i](), ma[j]]); }
  const vong = []; while (noi.size) { let k = noi.keys().next().value; const l = []; while (noi.has(k)) { const [p, q] = noi.get(k); noi.delete(k); l.push(p); k = q; } vong.push(l); } const l = vong.sort((p, q) => q.length - p.length)[0], n = Math.max(40, Math.round(l.length / 5)), m = l.length;
  let P = Array.from({ length: n }, (_, i) => { const j = Math.floor(i * m / n); let x = 0, y = 0; for (let e = -2; e <= 2; e++) { const o = l[(j + e + m) % m]; x += o[0] / 5; y += o[1] / 5; } return [(x + 0.5 - W / 2) / PX, -(y + 0.5 - Hh / 2) / PX]; }); const dt = P.reduce((s, [x, y], i) => { const [u, w] = P[(i + 1) % n]; return s + x * w - u * y; }, 0); if (dt < 0) P = P.reverse(); NHO.set(ten, P); return P;
}

const DA = ['#7f88c8', '#6d76b8', '#9aa2d8'], DONG = '#e0a23c';
/** Một tấm đá. lo: { hinh } hoặc { dang, lat }. so: chỗ ngồi. */
export function makeTam(v = 3, lo = { hinh: 'L' }, so = 0) {
  const D = detail(), P = vienLo(lo), root = new THREE.Group(), [w, h] = TAM, k = new Kit(v, { gloss: 0.15, ink: 0.028 }), mau = CHO_NGOI[so].color, me = (i) => (noise(i * 3.7 + so * 11) - 0.5) * 0.07;
  k.add(plate((s) => { const c = 0.16, l = [[-w / 2 + c, -h / 2], [0, -h / 2 + me(1)], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2 + me(2), 0], [w / 2, h / 2 - c], [w / 2 - c, h / 2], [0, h / 2 + me(3)], [-w / 2 + c, h / 2], [-w / 2, h / 2 - c], [-w / 2 + me(4), 0], [-w / 2, -h / 2 + c]]; l.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); const q = new THREE.Path(); [...P].reverse().forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x, y)); q.closePath(); s.holes.push(q); }, 0.42, 0.045, 4), DA[0], 0, 0, 0, {});
  const trong = (x, y, r) => P.every(([a, b]) => Math.hypot(a - x, b - y) > r) && !trongLo(P, x, y);
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const X = x * (w / 2 - 0.2), Y = y * (h / 2 - 0.2); if (!trong(X, Y, 0.14)) continue; k.add(ball(0.095, 14), DONG, X, Y, 0.23, { sz: 0.6 }); if (D > 1) k.add(ring(0.125, 0.026, 20), '#8a5a20', X, Y, 0.235, { ink: 0 }); }
  if (D > 1) { // vân mây khắc và vết nứt, chỗ nào còn đá thì mới có
    const may = (x, y, d, e) => { if (!trong(x, y, 0.24)) return; k.add(curve(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * TAU * 1.2, r = 0.17 * (1 - i / 16); return [Math.cos(a) * r * d, Math.sin(a) * r * e, 0]; }), 0.022, 20, 5), '#4d5798', x, y, 0.24, { ink: 0 }); }; for (const x of [-1, 1]) for (const y of [-1, 1]) { may(x * (w / 2 - 0.42), y * (h / 2 - 0.52), x, y); may(x * (w / 2 - 0.78), y * (h / 2 - 0.3), -x, y); }
    for (let i = 0; i < (D > 2 ? 9 : 5); i++) { const x = (noise(i + so * 7) - 0.5) * (w - 0.5), y = (noise(i * 2.3 + so + 5) - 0.5) * (h - 0.4); if (!trong(x, y, 0.2)) continue; const a = noise(i + 9) * PI; k.add(box(0.22 + noise(i) * 0.12, 0.022, 0.02, 0.005), '#4a5494', x, y, 0.245, { rz: a, ink: 0 }).add(box(0.13, 0.018, 0.02, 0.005), '#4a5494', x + Math.cos(a) * 0.12, y + Math.sin(a) * 0.12, 0.245, { rz: a + 0.9, ink: 0 }); }
  }
  const da = k.done(); root.add(da); const C = new THREE.CatmullRomCurve3(P.map(([x, y]) => new THREE.Vector3(x, y, 0.25)), true), sang = new THREE.Mesh(new THREE.TubeGeometry(C, P.length, 0.052, [0, 4, 6, 8][D], true), new THREE.MeshBasicMaterial({ color: new THREE.Color(mau).lerp(new THREE.Color('#ffffff'), 0.42) })), vien = new THREE.Mesh(new THREE.TubeGeometry(C, P.length, 0.1, [0, 4, 6, 8][D], true), new THREE.MeshBasicMaterial({ color: mau })); vien.position.z = -0.03; root.add(sang, vien);
  if (D > 1) { const quang = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.7, h + 0.7), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: anhQuang(P, mau) })); quang.position.z = 0.27; quang.renderOrder = 3; root.add(quang); root.quang = quang; }
  root.da = da; root.sang = sang; root.P = P; root.mau = mau; root.tick = (t) => { if (root.quang) root.quang.material.opacity = 0.7 + Math.sin(t * 6 + so) * 0.25; }; return root;
}
function trongLo(P, x, y) { let t = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, d] = P[j]; if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) t = !t; } return t; }
const anhQuang = (P, mau) => drawn(270, 330, (c, w, h) => { const s = w / (TAM[0] + 0.7); c.translate(w / 2, h / 2); c.lineJoin = 'round'; c.beginPath(); P.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * s, -y * s)); c.closePath(); for (const [q, a] of [[44, 0.1], [30, 0.16], [18, 0.26], [8, 0.5]]) { c.strokeStyle = mau; c.globalAlpha = a; c.lineWidth = q; c.stroke(); } });

/** Đá vỡ tung lúc đâm vào tường. `no()` cho nổ, `dat(u)` đặt theo thời gian 0..1. */
export function makeVo(v = 3, so = 0) {
  const n = [0, 9, 15, 24][detail()], g = new THREE.Group(), m = new THREE.InstancedMesh(rock(0.3, 0.42, 4, 6, 3).translate(0, -0.2, 0), toon({ v, color: DA[1] }), n), o = new THREE.Object3D(), hat = Array.from({ length: n }, (_, i) => { const a = i / n * TAU + noise(i) * 0.6, r = 0.5 + noise(i + 3) * 0.9; return { x: Math.cos(a) * r, y: Math.sin(a) * r * 1.2, vx: Math.cos(a) * (2.2 + noise(i + 5) * 3), vy: Math.sin(a) * (2 + noise(i + 6) * 3) + 1.2, vz: 2 + noise(i + 8) * 5, s: 0.55 + noise(i + 9) * 0.9, q: noise(i + 2) * 6 }; }), loe = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: drawn(256, 256, (c) => { c.translate(128, 128); const q = c.createRadialGradient(0, 0, 6, 0, 0, 124); q.addColorStop(0, 'rgba(255,255,240,1)'); q.addColorStop(0.35, 'rgba(255,190,90,.85)'); q.addColorStop(1, 'rgba(255,90,30,0)'); c.fillStyle = q; c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 56 : 124; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); }) })); m.castShadow = true; m.frustumCulled = false; g.add(m, loe); loe.position.z = 0.6; let u = 1;
  g.dat = (k) => { u = k; g.visible = k < 1; const t = k * 0.9; hat.forEach((e, i) => { o.position.set(e.x + e.vx * t, e.y + e.vy * t - 5 * t * t, e.vz * t); o.rotation.set(e.q + t * 7, e.q * 2 + t * 5, t * 6); o.scale.setScalar(e.s * (1 - k * k) + 0.001); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; loe.scale.setScalar(0.5 + Math.min(1, k * 5) * 0.9); loe.material.opacity = Math.max(0, 1 - k * 3.2); }; g.no = () => g.dat(0); g.tick = (dt) => { if (u < 1) g.dat(Math.min(1, u + dt / 0.9)); }; g.dat(1); return g;
}
/** Vòng sao bung ra lúc chui lọt. muc 1..3: xanh dương, xanh lá, vàng cam. */
export function makeVongSao(v = 3) {
  const D = detail(), MAU = ['', '#59b8ff', '#7ee05a', '#ffd23a'], n = [0, 7, 10, 14][D], g = new THREE.Group(), ms = MAU.map((c) => c && new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false })), G = star(0.17, 0.08, 5, 0.05), l = Array.from({ length: n }, () => { const s = new THREE.Mesh(G, ms[3]); g.add(s); return s; }), R = new THREE.Mesh(new THREE.TorusGeometry(1, 0.055, 8, 48), ms[3]); g.add(R); let u = 1, muc = 3;
  g.dat = (k, m = muc) => { u = k; muc = m; g.visible = k < 1; const q = 1 - (1 - k) ** 3, r = 0.7 + q * 1.15 * (0.8 + m * 0.1), so = Math.ceil(n * [0, 0.45, 0.7, 1][m]); l.forEach((s, i) => { s.visible = i < so; const a = i / so * TAU + k * 0.8; s.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.3); s.rotation.z = a * 2 + k * 6; s.scale.setScalar((0.6 + (i % 3) * 0.35) * (1 - k ** 3)); s.material = ms[m]; }); R.scale.setScalar(r * 0.86); R.material = ms[m]; ms[m].opacity = 1 - k ** 2; }; g.no = (m) => g.dat(0, m); g.tick = (dt) => { if (u < 1) g.dat(Math.min(1, u + dt / 0.75)); }; g.dat(1, 3); return g;
}
