// Trang phục thầy trò Đường Tăng cho nhân vật quân cờ (docs/games/em-be-xoai-01-trung-da.md).
// Bốn chỗ mặc, mỗi chỗ bốn món. Mũ tự đo đầu từng nhân vật rồi ôm theo, nên vừa cả 25 con. Thân quân cờ và thân version 3 dùng chung một bộ, xem `mayThan`.
import { THREE, Kit, Cape, PI, TAU, ball, box, tube, cone, ring, lathe, curve, horn, plate, petal, moon, star, toon, drawn, halo, noise } from './ve.js';

export const BO = { dt: 'Đường Tăng', nk: 'Tôn Ngộ Không', bg: 'Trư Bát Giới', st: 'Sa Tăng' };
export const CHO = { dau: 'Đầu', than: 'Thân', deo: 'Đeo', cam: 'Cầm tay' };
const T = {
  'dau-dt': ['Mũ thất phật', 'Bảy cánh sen vàng, hai dải lụa đỏ'], 'dau-nk': ['Vòng kim cô', 'Vòng vàng cuộn hai đầu, cặp lông trĩ dài'], 'dau-bg': ['Mũ vải tai heo', 'Mũ đen thêu vàng, hai tai heo to'], 'dau-st': ['Tóc đỏ búi', 'Tóc đỏ xù, vòng vàng gắn trăng khuyết'],
  'than-dt': ['Cà sa đỏ', 'Ô vải viền vàng, vắt qua vai trái'], 'than-nk': ['Áo vàng, váy da hổ', 'Thắt lưng lụa xanh, váy vằn hổ'], 'than-bg': ['Áo đen hở bụng', 'Bụng tròn lòi ra, đai lụa xanh'], 'than-st': ['Áo rêu', 'Vạt trước viền vàng, thắt lưng da'],
  'deo-dt': ['Tràng hạt nhỏ', 'Hạt gỗ đỏ, tua vàng'], 'deo-nk': ['Khăn choàng đỏ', 'Bay theo gió khi chạy'], 'deo-bg': ['Khăn vắt vai', 'Khăn bông kẻ sọc'], 'deo-st': ['Tràng hạt lớn', 'Mười sáu hạt to như quả trứng cút'],
  'cam-dt': ['Thiền trượng', 'Gậy vàng đeo chín vòng'], 'cam-nk': ['Gậy như ý', 'Thân đỏ, hai đầu bịt vàng'], 'cam-bg': ['Đinh ba', 'Cào sắt chín răng'], 'cam-st': ['Xẻng trăng khuyết', 'Một đầu trăng, một đầu xẻng'],
};
export const DO = Object.entries(T).map(([id, [name, note]]) => { const [cho, bo] = id.split('-'); return { id, cho, bo, name, note }; });
/** Nguyên bộ của một người. */
export const tronBo = (b) => ({ dau: b, than: b, deo: b, cam: b });

const GOLD = '#f6bf3a', GOLD2 = '#ffdf7a', RED = '#d92a22', at = (l, y) => { for (let i = 1; i < l.length; i++) if (y <= l[i][1] && l[i][1] > l[i - 1][1]) return l[i - 1][0] + (l[i][0] - l[i - 1][0]) * Math.max(0, (y - l[i - 1][1]) / (l[i][1] - l[i - 1][1])); return 0.2; };

/* ---------- Đo đầu ---------- */
const N = 48, RAY = new THREE.Raycaster(), O3 = new THREE.Vector3(), D3 = new THREE.Vector3();
/** Bắn tia quanh trán để biết đầu rộng tới đâu ở từng hướng. Sừng, tai chìa ra thì bỏ qua. */
export function doDau(geos, on) {
  const ms = geos.map((g) => { g.boundingSphere = null; return new THREE.Mesh(g); }), ry = on.r?.[1] ?? on.flat * 0.5, y0 = (on.y ?? 0) + ry * 0.62;
  const hit = (o, d) => { RAY.set(O3.set(...o), D3.set(...d)); return RAY.intersectObjects(ms, false)[0]; };
  const front = hit([on.x ?? 0, y0, 3], [0, 0, -1])?.point.z ?? 0.35, back = hit([0, y0, -3], [0, 0, 1])?.point.z ?? -0.35, cz = (front + Math.max(back, front - 1.15)) / 2;
  const raw = []; for (let i = 0; i < N; i++) { const a = i / N * TAU; let m = 0; for (const e of [-0.04, 0, 0.05]) { const h = hit([Math.sin(a) * 3, y0 + e, cz + Math.cos(a) * 3], [-Math.sin(a), 0, -Math.cos(a)]); if (h) m = Math.max(m, 3 - h.distance); } raw.push(m || 0.35); }
  const mid = [...raw].sort((a, b) => a - b)[N / 2 | 0], cut = raw.map((r) => Math.min(Math.max(r, mid * 0.82), mid * 1.2)), R = cut.map((_, i) => { let s = 0, m = 0; for (let j = -3; j <= 3; j++) { const v = cut[(i + j + N) % N]; s += v; m = Math.max(m, v); } return (s / 7 + m) / 2; });
  const tops = [[0, 0], [0.12, 0], [-0.12, 0], [0, 0.12], [0, -0.12]].map(([x, z]) => hit([x, 4, cz + z], [0, -1, 0])?.point.y ?? y0 + 0.15).sort((a, b) => a - b), top = Math.min(tops[2], y0 + 0.62);
  const r = (a) => { const q = ((a / TAU) % 1 + 1) % 1 * N, i = Math.floor(q); return R[i % N] + (R[(i + 1) % N] - R[i % N]) * (q - i); };
  return { y: y0, cz, r, top, mid, p: (a, y = 0, off = 0) => [Math.sin(a) * (r(a) + off), y0 + y, cz + Math.cos(a) * (r(a) + off)] };
}
/** Đai ôm quanh trán: cao h, dày d. */
function dai(f, y, h, d, off = 0.004) {
  const p = [], id = []; for (let i = 0; i < N; i++) { const a = i / N * TAU; for (const [o, e] of [[off, -h / 2], [off + d, -h / 2], [off + d, h / 2], [off, h / 2]]) p.push(...f.p(a, y + e, o)); }
  for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4, c = (i + 1) % N * 4 + k, e = (i + 1) % N * 4 + (k + 1) % 4; id.push(a, c, b, b, c, e); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); const q = g.toNonIndexed(); q.computeVertexNormals(); return q;
}
/** Chỏm mũ phủ từ đai lên đỉnh, cao H. `k` nhỏ thì vuông vai, lớn thì nhọn. */
function chom(f, H, k = 0.5, off = 0.012) {
  const J = 9, p = [], id = []; for (let j = 0; j <= J; j++) { const t = j / J, s = (1 - t * t) ** k; for (let i = 0; i < N; i++) { const a = i / N * TAU, r = (f.r(a) + off) * s; p.push(Math.sin(a) * r, f.y + H * t, f.cz + Math.cos(a) * r); } }
  for (let j = 0; j < J; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; id.push(a, b, b + N, a, b + N, a + N); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g;
}

/* ---------- Vải trên thân ---------- */
/** Dải vải bám mặt áo: các điểm [góc, cao, nhô ra], nửa rộng w. */
function vat(ROBE, pts, w, d = 0.03) {
  const c = new THREE.CatmullRomCurve3(pts.map(([a, y, o = 0]) => { const r = at(ROBE, y) + 0.016 + o; return new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r); })), M = 40, p = [], id = [], q = new THREE.Vector3(), t = new THREE.Vector3(), n = new THREE.Vector3(), s = new THREE.Vector3();
  for (let i = 0; i <= M; i++) { c.getPointAt(i / M, q); c.getTangentAt(i / M, t); n.set(q.x, 0.12, q.z).normalize(); s.crossVectors(t, n).normalize(); const k = typeof w === 'function' ? w(i / M) : w; const G = [[-1, 0], [1, 0], [1, 1], [-1, 1]]; for (const j of [0, 1, 1, 2, 2, 3, 3, 0]) { const [u, e] = G[j]; p.push(q.x + s.x * k * u + n.x * d * e, q.y + s.y * k * u + n.y * d * e, q.z + s.z * k * u + n.z * d * e); } }
  // mỗi mặt có đỉnh riêng: mịn dọc theo dải, sắc ở bốn cạnh
  for (let i = 0; i < M; i++) for (let k = 0; k < 4; k++) { const a = i * 8 + k * 2, b = a + 1, e = a + 8, f = b + 8; id.push(a, e, b, b, e, f); } const Z = p.length / 3; for (const r of [0, M * 8]) for (const j of [0, 2, 4, 6]) p.push(...p.slice((r + j) * 3, (r + j) * 3 + 3)); id.push(Z, Z + 1, Z + 2, Z, Z + 2, Z + 3, Z + 4, Z + 6, Z + 5, Z + 4, Z + 7, Z + 6);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g;
}
/** Lớp vải có hoa văn mặc ngoài áo, từ y0 tới y1. `rang` là độ lởm chởm của gấu. */
function lop(ROBE, y0, y1, map, off = 0.02, rang = 0) {
  const n = 10, g = lathe(Array.from({ length: n + 1 }, (_, i) => { const y = y0 + (y1 - y0) * i / n; return [at(ROBE, Math.max(0.11, y)) + off + (rang ? (1 - i / n) * 0.035 : 0), y]; }), 64), a = g.attributes.position;
  if (rang) for (let i = 0; i < a.count; i++) { const k = 1 - (a.getY(i) - y0) / (y1 - y0); if (k > 0.01) { const w = Math.atan2(a.getX(i), a.getZ(i)); a.setY(i, a.getY(i) + k * k * rang * Math.abs(((w / TAU * 13) % 1 + 1) % 1 - 0.5) * 2); } }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, toon({ v: 3, map })); m.material.side = THREE.DoubleSide; m.castShadow = m.receiveShadow = true; return m;
}
const vaiCaSa = () => drawn(1024, 512, (c, w, h) => { c.fillStyle = '#d3231d'; c.fillRect(0, 0, w, h); for (let y = 0, k = 0; y < h; y += 86, k++) for (let x = k % 2 ? -64 : 0; x < w; x += 128) { c.fillStyle = (x / 64 + k) % 3 ? '#df3127' : '#bd1a1c'; c.fillRect(x, y, 128, 86); c.strokeStyle = '#ffce4a'; c.lineWidth = 9; c.strokeRect(x, y, 128, 86); c.fillStyle = '#ffd96a'; c.beginPath(); c.arc(x + 64, y + 43, 9, 0, 7); c.fill(); } });
const daHo = () => drawn(1024, 512, (c, w, h) => { c.fillStyle = '#ff9a2b'; c.fillRect(0, 0, w, h); const g = c.createLinearGradient(0, h, 0, 0); g.addColorStop(0, 'rgba(255,244,214,.85)'); g.addColorStop(0.35, 'rgba(255,220,150,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#3a2016'; for (let i = 0; i < 46; i++) { const x = (i * 167) % w, y = 30 + (i * 97) % (h - 60), l = 46 + noise(i) * 56, d = i % 2 ? 1 : -1; for (const e of [-w, 0, w]) { c.beginPath(); c.moveTo(x + e, y); c.quadraticCurveTo(x + e + l * 0.5 * d, y - 26, x + e + l * d, y + 6); c.quadraticCurveTo(x + e + l * 0.5 * d, y - 4, x + e, y + 13); c.fill(); } } });
/** Vải rêu xếp ly, gấu thêu chỉ vàng. */
const vaiReu = () => drawn(1024, 512, (c, w, h) => { c.fillStyle = '#73844a'; c.fillRect(0, 0, w, h); const n = 24; for (let i = 0; i < n; i++) { const x = i / n * w, g = c.createLinearGradient(x, 0, x + w / n, 0); g.addColorStop(0, 'rgba(38,48,20,.5)'); g.addColorStop(0.24, 'rgba(38,48,20,0)'); g.addColorStop(0.62, 'rgba(214,226,150,.3)'); g.addColorStop(1, 'rgba(38,48,20,.14)'); c.fillStyle = g; c.fillRect(x, 0, w / n + 1, h); } c.fillStyle = '#4c5a2d'; c.fillRect(0, h - 132, w, 132); c.fillStyle = '#f6bf3a'; c.fillRect(0, h - 140, w, 14); c.fillRect(0, h - 26, w, 18); c.strokeStyle = '#ffdf7a'; c.lineWidth = 9; c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const x = (i + 0.5) / 16 * w, y = h - 82; c.beginPath(); for (let j = 0; j <= 24; j++) { const u = j / 24, a = u * 7.6, r = 25 * (1 - u * 0.8); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.stroke(); } });
const hat = (k, ROBE, n, r, drop, c, big) => { for (let i = 0; i < n; i++) { const a = -PI + (i + 0.5) / n * TAU, y = 0.875 - drop * ((1 + Math.cos(a)) / 2) ** 1.35, q = at(ROBE, y) + r * 0.72 + 0.03; k.add(ball(r, big ? 18 : 10), c[i % c.length], Math.sin(a) * q, y, Math.cos(a) * q, { sy: 0.94, ink: big ? undefined : 0 }); } };
const no = (k, c, x, y, z, s = 1) => { k.two((d) => k.add(petal(0.17 * s, 0.13 * s, 0.4, 0.3, 0.05), c, x, y, z, { rz: 1.35 * d }).add(petal(0.26 * s, 0.09 * s, 0.35, 0.1, 0.03), c, x + 0.02 * d, y, z, { rz: PI - 0.28 * d })).add(ball(0.05 * s, 12), c, x, y, z + 0.02); };

/* ---------- Bốn chỗ mặc ---------- */
const DAU = {
  dt: (k, f) => {
    const H = Math.max(0.17, f.top - f.y + 0.05); k.add(chom(f, H, 0.42), '#b81d1f').add(dai(f, 0, 0.085, 0.035), GOLD); k.add(ball(0.065, 14), GOLD, 0, f.y + H + 0.03, f.cz).add(ball(0.035, 10), RED, 0, f.y + H + 0.1, f.cz);
    const la = (s) => plate((c) => { c.moveTo(-0.062 * s, 0); c.bezierCurveTo(-0.15 * s, 0.13 * s, -0.09 * s, 0.24 * s, 0, 0.37 * s); c.bezierCurveTo(0.09 * s, 0.24 * s, 0.15 * s, 0.13 * s, 0.062 * s, 0); c.closePath(); }, 0.03, 0.012);
    for (let i = -3; i <= 3; i++) { const a = i * 0.46, s = 1.02 - Math.abs(i) * 0.07, [x, y, z] = f.p(a, 0.03, 0.022), tilt = 0.14; k.add(la(s), GOLD, x, y, z, { ry: a, rx: tilt }); const q = 0.02, X = x + Math.sin(a) * q, Z = z + Math.cos(a) * q; k.add(la(s * 0.7), '#c6211f', X, y + 0.03, Z, { ry: a, rx: tilt, ink: 0 }).add(ball(0.033 * s, 12), '#fff0b8', X + Math.sin(a) * 0.05, y + 0.135 * s, Z + Math.cos(a) * 0.05, { ink: 0 }); }
    k.two((d) => { const [x, y, z] = f.p(1.62 * d, -0.01, 0.06); k.add(ball(0.05, 12), GOLD, x, y, z).add(petal(0.56, 0.12, 0.12, 0, 0.022), RED, x, y, z, { rz: PI - 0.14 * d, ry: 0 }).add(petal(0.1, 0.08, 0.1), GOLD2, x + 0.075 * d, y - 0.5, z + 0.05, { rz: PI, ink: 0 }); });
  },
  nk: (k, f) => {
    k.add(dai(f, 0, 0.075, 0.045), GOLD).add(dai(f, 0, 0.024, 0.054), GOLD2, 0, 0, 0, { ink: 0 });
    k.two((d) => { const [x, y, z] = f.p(0.13 * d, 0, 0.05); k.add(curve([[0, 0, 0], [0.02 * d, 0.1, 0.02], [0.1 * d, 0.14, 0.02], [0.14 * d, 0.07, 0.01], [0.09 * d, 0.03, 0.015], [0.07 * d, 0.075, 0.02]], 0.026, 22, 8), GOLD, x - 0.06 * d, y, z); });
    k.two((d) => { const [x, y, z] = f.p(0.62 * d, 0.05, -0.02), P = [[x, y, z], [x + 0.06 * d, y + 0.42, z - 0.02], [x + 0.2 * d, y + 0.84, z - 0.28], [x + 0.36 * d, y + 0.94, z - 0.74], [x + 0.46 * d, y + 0.68, z - 1.12]], c = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p))), S = 11; k.add(ball(0.085, 14), RED, x, y + 0.03, z).add(ball(0.05, 12), '#ff6a4a', x, y + 0.11, z, { ink: 0 });
      for (let i = 0; i < S; i++) { const a = i / S, b = (i + 1) / S, seg = [0, 0.5, 1].map((q) => c.getPointAt(a + (b - a) * q).toArray()); k.add(horn(seg, () => 0.052 * (1 - a) ** 0.55 + 0.008, 6, 8), i % 2 ? '#7a2f1c' : '#ffb63a', 0, 0, 0, { ink: 0 }); } });
  },
  bg: (k, f) => {
    const H = Math.max(0.2, f.top - f.y + 0.09); k.add(chom(f, H, 0.62, 0.018), '#2f2b3f').add(dai(f, 0.005, 0.11, 0.04), '#46405e').add(dai(f, 0.052, 0.018, 0.048), GOLD, 0, 0, 0, { ink: 0 }).add(dai(f, -0.042, 0.018, 0.048), GOLD, 0, 0, 0, { ink: 0 });
    const [x, y, z] = f.p(0, 0.03, 0.05); k.add(plate((c) => { c.moveTo(-0.11, -0.07); c.lineTo(0.11, -0.07); c.quadraticCurveTo(0.13, 0.08, 0, 0.17); c.quadraticCurveTo(-0.13, 0.08, -0.11, -0.07); }, 0.03, 0.012), GOLD, x, y, z, { rx: -0.1 }).add(ball(0.04, 14), '#37b6a0', x, y + 0.02, z + 0.02, { sz: 0.7 }); k.add(ball(0.05, 12), GOLD, 0, f.y + H, f.cz);
    k.two((d) => { const [a, b, c] = f.p(1.18 * d, 0.02, 0.03); k.add(petal(0.46, 0.4, 0.75, 0.25, 0.055), '#f6a8a0', a, b, c, { rz: -1.05 * d, ry: 0.35 * d, rx: 0.15 }).add(petal(0.33, 0.25, 0.75, 0.25, 0.05), '#ff8a90', a + 0.03 * d, b + 0.01, c + 0.035, { rz: -1.05 * d, ry: 0.35 * d, rx: 0.15, ink: 0 }); });
  },
  st: (k, f) => {
    const C = ['#e2482a', '#c93620', '#f0643a']; for (let j = 0; j < 2; j++) for (let i = 0; i < 13; i++) { const a = 0.95 + i / 12 * (TAU - 1.9), [x, y, z] = f.p(a, j ? -0.13 : 0.06, j ? 0.02 : -0.01), s = 0.115 + noise(i + j * 20) * 0.05; k.add(ball(s, 14), C[(i + j) % 3], x, y, z); k.add(petal(0.2, 0.11, 0.5, 0.2, 0.04), C[(i + j + 1) % 3], x, y, z, { ry: a, rx: j ? 2 : 0.9 }); }
    k.add(chom(f, Math.max(0.1, f.top - f.y + 0.03), 0.5, 0), '#d8402a').add(ball(0.17, 18), C[0], 0, f.top + 0.13, f.cz - 0.02, { sy: 0.9 }).add(ring(0.12, 0.032, 20), GOLD, 0, f.top + 0.035, f.cz - 0.02, { rx: PI / 2 }); for (let i = 0; i < 5; i++) k.add(petal(0.2, 0.09, 0.4, 0.2, 0.04), C[i % 3], 0, f.top + 0.2, f.cz - 0.02, { ry: i * 1.257, rx: 0.5 });
    k.add(dai(f, 0.005, 0.07, 0.045), GOLD); const [x, y, z] = f.p(0, 0.09, 0.05); k.add(moon(0.11, 0.04), GOLD2, x, y, z, { rz: PI / 2 }).add(ball(0.035, 12), '#4aa3e0', x, y - 0.075, z + 0.03, { ink: 0 });
  },
};
const THAN = {
  dt: { robe: '#f6e2b4', cape: { bg: '#d3231d', edge: '#ffce4a', pat: 'casa', m: '#ffce4a', n: '#bd1a1c', inner: '#f2b53c' }, ve: (k, R, body) => {
    body.add(lop(R, 0.12, 0.6, vaiCaSa())); k.add(vat(R, [[-0.75, 0.86], [-0.55, 0.72, 0.01], [-0.1, 0.56, 0.02], [0.5, 0.4, 0.02], [1.1, 0.33, 0.02]], (t) => 0.1 + t * 0.05), RED).add(vat(R, [[-0.62, 0.86, 0.03], [-0.42, 0.74, 0.04], [0.02, 0.61, 0.05], [0.6, 0.47, 0.05], [1.12, 0.41, 0.045]], 0.016, 0.02), GOLD, 0, 0, 0, { ink: 0 });
    k.two((d) => k.add(vat(R, [[0.75 * d, 0.88], [0.3 * d, 0.79], [-0.05 * d, 0.68]], 0.035, 0.02), '#fff6df')); const a = -0.5, y = 0.7, q = at(R, y) + 0.08; k.add(ring(0.07, 0.022, 20), GOLD, Math.sin(a) * q, y, Math.cos(a) * q, { ry: a }).add(ball(0.032, 10), '#37b6a0', Math.sin(a) * q, y, Math.cos(a) * q, { ink: 0 });
  } },
  nk: { robe: '#ffc62a', ve: (k, R, body) => {
    body.add(lop(R, 0.13, 0.5, daHo(), 0.03, 0.1)); k.add(tube(at(R, 0.53) + 0.03, at(R, 0.45) + 0.036, 0.1, 40), '#2b7fc4', 0, 0.49, 0); no(k, '#3b97e0', 0.02, 0.49, 0.47, 1.05);
    k.two((d) => k.add(vat(R, [[1.1 * d, 0.86], [0.42 * d, 0.76, 0.005], [-0.02 * d, 0.58, 0.012]], 0.045, 0.024), '#e8482c')); k.add(vat(R, [[0, 0.6, 0.03], [0, 0.55, 0.03]], 0.05, 0.02), '#e8482c'); for (const [a, y] of [[0.5, 0.62], [-0.5, 0.62]]) { const q = at(R, y) + 0.02; k.add(ball(0.03, 10), '#fff3c0', Math.sin(a) * q, y, Math.cos(a) * q, { ink: 0 }); }
  } },
  bg: { robe: '#332f45', ve: (k, R) => {
    k.add(ball(1, 28), '#f7c3ac', 0, 0.44, 0.17, { sx: 0.335, sy: 0.265, sz: 0.36 }).add(ball(0.02, 8), '#b8665a', 0, 0.4, 0.526, { ink: 0, sy: 1.4 }); k.two((d) => k.add(vat(R, [[0.55 * d, 0.87], [0.62 * d, 0.72, 0.02], [0.78 * d, 0.55, 0.05], [0.72 * d, 0.36, 0.06], [0.5 * d, 0.2, 0.05]], 0.032, 0.03), GOLD));
    k.add(tube(at(R, 0.27) + 0.02, at(R, 0.2) + 0.024, 0.09, 40), '#2f9a8a', 0, 0.235, 0); no(k, '#45bfa8', -0.02, 0.24, 0.515, 0.8); for (let i = 0; i < 7; i++) { const a = 1.3 + i * 0.61, q = at(R, 0.6) + 0.012; k.add(ball(0.045, 10), '#4b4666', Math.sin(a) * q, 0.6, Math.cos(a) * q, { sz: 0.6, ink: 0 }); }
  } },
  st: { robe: '#6d7d45', ve: (k, R, body) => {
    body.add(lop(R, 0.115, 0.5, vaiReu(), 0.022));
    // hai vạt cổ vắt chéo, vạt phải nằm trên; vải mờ nên không dùng chung độ bóng với thắt lưng
    const co = new Kit(3, { gloss: 0, ink: 0.014 });
    for (const [d, o] of [[-1, 0.002], [1, 0.036]]) { const V = (e, f) => [[1.75 * d, 0.872 + f, 0.004 + e], [0.95 * d, 0.845 + f, o + e], [0.45 * d, 0.76 + f, o + e], [0.05 * d, 0.62 + f, o * 0.8 + e], [-0.26 * d, 0.49 + f, -0.02 + e * 0.4]]; co.add(vat(R, V(0, 0), (t) => 0.05 + t * 0.02, 0.02), '#4f5e30').add(vat(R, V(0.02, 0.016), 0.021, 0.008), '#f1e2b2', 0, 0, 0, { ink: 0 }); } co.done().children.slice().forEach((m) => body.add(m));
    // vạt trước buông tròn đầu, viền vàng
    const w = (s) => (t) => s * (0.8 + t * 0.35) * Math.sqrt(Math.max(0.02, 1 - (Math.max(0, t - 0.68) / 0.33) ** 2)); k.add(vat(R, [[0, 0.44, 0.02], [0, 0.32, 0.03], [0, 0.2, 0.035], [0, 0.135, 0.03]], w(0.135), 0.02), GOLD).add(vat(R, [[0, 0.44, 0.042], [0, 0.32, 0.052], [0, 0.21, 0.057], [0, 0.155, 0.054]], w(0.108), 0.008), '#8c9d55', 0, 0, 0, { ink: 0 }).add(ball(0.034, 14), GOLD2, 0, 0.27, at(R, 0.27) + 0.076, { sz: 0.45, ink: 0 });
    // thắt lưng da, khóa tròn
    k.add(tube(at(R, 0.525) + 0.03, at(R, 0.425) + 0.036, 0.115, 44), '#7a4a26', 0, 0.475, 0); for (const y of [0.423, 0.527]) k.add(ring(at(R, y) + 0.034, 0.012, 44), GOLD, 0, y, 0, { rx: PI / 2, ink: 0 }); for (let i = 0; i < 12; i++) { const a = 0.42 + i / 11 * (TAU - 0.84), q = at(R, 0.475) + 0.036; k.add(ball(0.019, 8), GOLD2, Math.sin(a) * q, 0.475, Math.cos(a) * q, { ink: 0 }); }
    k.add(ball(0.092, 24), GOLD, 0, 0.475, at(R, 0.475) + 0.035, { sz: 0.42 }).add(ring(0.062, 0.012, 22), '#b06a1c', 0, 0.475, at(R, 0.475) + 0.068, { ink: 0 }).add(ball(0.045, 16), '#4aa3e0', 0, 0.475, at(R, 0.475) + 0.066, { sz: 0.55, ink: 0 });
  } },
};
const DEO = {
  dt: { ve: (k, R) => { hat(k, R, 34, 0.036, 0.36, ['#8a2f1c', '#a53a22']); k.add(ball(0.06, 14), GOLD, 0, 0.5, 0.475).add(cone(0.05, 0.16, 12), GOLD2, 0, 0.385, 0.49).add(ball(0.03, 8), '#37b6a0', 0, 0.44, 0.5, { ink: 0 }); } },
  nk: { cape: { bg: '#e0281f', edge: '#ffcf52', pat: 'lua', m: '#ff6a3a', n: '#ffb03c', inner: '#9a1420' }, ve: (k) => { k.add(ring(0.25, 0.085, 30), '#e0281f', 0, 0.86, 0.01, { rx: PI / 2, sz: 1.05 }); no(k, '#f04a34', 0.12, 0.83, 0.32, 0.95); } },
  bg: { ve: (k, R) => { const P = [[0.42, 0.4, 0.12], [0.2, 0.56, 0.1], [-0.35, 0.76, 0.05], [-1.1, 0.9, 0.05], [-1.9, 0.82, 0.05], [-2.5, 0.62, 0.05], [-2.75, 0.42, 0.05]]; k.add(vat(R, P, 0.105, 0.04), '#fff7e6'); for (const t of [0.04, 0.1, 0.9, 0.96]) { const i = Math.min(P.length - 2, Math.floor(t * (P.length - 1))), u = t * (P.length - 1) - i, A = P[i], B = P[i + 1], m = (q) => A.map((v, j) => v + (B[j] - v) * q + (j === 2 ? 0.045 : 0)); k.add(vat(R, [m(u - 0.1), m(u + 0.1)], 0.1, 0.008), t < 0.5 ? '#e8503a' : '#3b97e0', 0, 0, 0, { ink: 0 }); } } },
  st: { ve: (k, R) => { hat(k, R, 16, 0.082, 0.37, ['#f3e3bd', '#e6cf9c'], true); k.add(ball(0.11, 18), '#c8542e', 0, 0.47, 0.53).add(ring(0.05, 0.014, 14), GOLD2, 0, 0.47, 0.635, { ink: 0 }); } },
};
const CAM = {
  dt: (k) => { k.add(tube(0.032, 0.036, 1.5, 12), '#c98a2e', 0, 0.2, 0); for (const y of [-0.52, 0.32, 0.86]) k.add(tube(0.05, 0.05, 0.07, 14), GOLD, 0, y, 0); k.add(curve([[0, 0.92, 0], [-0.2, 1.04, 0], [-0.23, 1.24, 0], [-0.1, 1.42, 0], [0, 1.47, 0], [0.1, 1.42, 0], [0.23, 1.24, 0], [0.2, 1.04, 0], [0, 0.92, 0]], 0.034, 44, 8), GOLD).add(ball(0.055, 12), GOLD2, 0, 1.53, 0).add(cone(0.035, 0.12, 10), GOLD2, 0, 1.62, 0);
    k.add(lathe([[0, 0], [0.07, 0.01], [0.085, 0.05], [0.04, 0.08], [0.06, 0.12], [0.035, 0.18], [0, 0.26]], 16), '#fff0b8', 0, 1.02, 0); for (let i = 0; i < 9; i++) { const d = i % 2 ? 1 : -1, j = Math.floor(i / 2), y = i === 8 ? 0.98 : 1.1 + j * 0.085, x = i === 8 ? 0 : [0.225, 0.235, 0.215, 0.16][j] * d; k.add(ring(0.056, 0.013, 14), GOLD2, x + 0.025 * d, y - 0.045, 0.02, { ry: 0.5 * d }); } },
  nk: (k) => { k.add(tube(0.05, 0.05, 1.45, 16), '#d42a22', 0, 0.28, 0); for (const [y, d] of [[-0.5, -1], [1.06, 1]]) { k.add(tube(0.064, 0.064, 0.3, 18), GOLD, 0, y, 0); for (const e of [-0.12, 0, 0.12]) k.add(ring(0.066, 0.014, 18), GOLD2, 0, y + e, 0, { rx: PI / 2, ink: 0 }); k.add(ball(0.066, 14), GOLD2, 0, y + 0.15 * d, 0, { sy: 0.55 }); } k.add(curve(Array.from({ length: 20 }, (_, i) => [Math.sin(i * 0.9) * 0.052, 0.36 + i * 0.026, Math.cos(i * 0.9) * 0.052]), 0.01, 40, 5), GOLD2, 0, 0, 0, { ink: 0 }); },
  bg: (k) => { k.add(tube(0.036, 0.042, 1.5, 12), '#7a4a26', 0, 0.2, 0); for (const y of [-0.5, 0.4, 0.8]) k.add(tube(0.054, 0.054, 0.06, 14), GOLD, 0, y, 0); k.add(box(0.94, 0.12, 0.12, 0.045), '#5d6a86', 0, 1, 0.01).add(box(0.24, 0.17, 0.16, 0.05), GOLD, 0, 1, 0.01).add(ball(0.045, 12), RED, 0, 1, 0.1, { sz: 0.6 }); k.two((d) => k.add(ball(0.08, 14), GOLD, 0.48 * d, 1, 0.01)); for (let i = 0; i < 9; i++) k.add(horn([[0, 0, 0], [0, -0.07, 0.13], [0, -0.2, 0.2]], (t) => 0.034 * (1 - t) ** 0.7 + 0.003, 7, 7), '#dfe7f2', (i - 4) * 0.105, 0.97, 0.05); },
  st: (k) => { k.add(tube(0.034, 0.036, 1.4, 12), '#6b4423', 0, 0.24, 0); for (const y of [-0.38, 0.3, 0.9]) k.add(tube(0.05, 0.05, 0.07, 14), GOLD, 0, y, 0); k.add(moon(0.27, 0.05), '#dbe6f2', 0, 1.2, 0, { rz: PI / 2 }).add(ball(0.06, 14), GOLD, 0, 0.965, 0); k.add(plate((c) => { c.moveTo(-0.05, 0); c.quadraticCurveTo(-0.17, -0.06, -0.16, -0.2); c.quadraticCurveTo(0, -0.27, 0.16, -0.2); c.quadraticCurveTo(0.17, -0.06, 0.05, 0); c.closePath(); }, 0.035, 0.012), '#dbe6f2', 0, -0.4, 0); },
};
/* ---------- Mặc lên thân có chân (version 2, 3) ---------- */
const AO = [[0.4, 0.1], [0.425, 0.15], [0.415, 0.3], [0.405, 0.42], [0.39, 0.52], [0.35, 0.63], [0.285, 0.76], [0.215, 0.87], [0.21, 1.2]];
const dayAo = (y) => { for (let i = 1; i < AO.length; i++) if (y <= AO[i][1]) { const [a, p] = AO[i - 1], [b, q] = AO[i]; return a + (b - a) * Math.max(0, (y - p) / (q - p)); } return 0.21; };
/** Phép nắn từ thân áo quân cờ sang thân nhỏ có chân. `gau` là độ cao gấu áo, `no(y)` là độ phồng thêm của bụng. */
export const mayThan = (ROBE, gau = 0.17, no = () => 1) => (p) => { const y = Math.min(0.87, Math.max(0.1, p.y)), k = dayAo(y) / at(ROBE, y) * no(y); p.x *= k; p.z *= k; p.y = p.y > 0.87 ? p.y : gau + (Math.max(0.05, p.y) - 0.1) * (0.87 - gau) / 0.77; };
/** Đo bụng: thân cũ phình hơn áo bao nhiêu ở từng độ cao, chỉ đo phía trước. */
export function doBung(geos) {
  const ms = geos.map((g) => { g.boundingSphere = null; return new THREE.Mesh(g); }), S = []; for (let i = 0; i <= 8; i++) { const y = 0.1 + i * 0.0963; let m = 1; for (const a of [-0.7, -0.35, 0, 0.35, 0.7]) { RAY.set(O3.set(Math.sin(a) * 3, y, Math.cos(a) * 3), D3.set(-Math.sin(a), 0, -Math.cos(a))); const h = RAY.intersectObjects(ms, false)[0]; if (h) m = Math.max(m, (3 - h.distance) / dayAo(y)); } S.push(Math.min(m, 1.7)); }
  return (y) => { const q = Math.min(7.999, Math.max(0, (y - 0.1) / 0.0963)), i = Math.floor(q); return S[i] + (S[i + 1] - S[i]) * (q - i); };
}
/** Bốn món theo lựa chọn, chỗ nào không chọn thì trả null: giữ đồ gốc. */
export const mac = (o) => ((c) => ({ dau: DAU[c.dau] ?? null, than: THAN[c.than] ?? null, deo: DEO[c.deo] ?? null, cam: CAM[c.cam] ?? null }))(o ?? {});

/** Một món để riêng, dùng cho trang duyệt và màn phối đồ. Mũ đội lên đầu gỗ, áo mặc lên giá gỗ. */
export function makeMon(id, ROBE, { gloss = 0.4 } = {}) {
  const [cho, b] = id.split('-'), root = new THREE.Group(), k = new Kit(3, { gloss, ink: 0.014 });
  if (cho === 'cam') CAM[b](k);
  else if (cho === 'dau') { const w = new Kit(3, { gloss: 0.2, ink: 0.014 }); w.add(lathe([[0, -0.42], [0.3, -0.38], [0.42, -0.2], [0.45, 0], [0.42, 0.22], [0.3, 0.38], [0, 0.44]], 40), '#dcb27c').add(tube(0.11, 0.15, 0.3, 20), '#b98650', 0, -0.5, 0).add(tube(0.3, 0.34, 0.07, 28), '#8f6238', 0, -0.66, 0); const f = doDau(w.b.slice(0, 1), { r: [0.45, 0.42, 0.45] }); DAU[b](k, f); root.add(w.done()); }
  else { const w = new Kit(3, { gloss: 0.2, ink: 0.014 }), t = cho === 'than' ? THAN[b] : DEO[b]; w.add(lathe(ROBE, 44), cho === 'than' ? t.robe : '#dcb27c').add(tube(0.08, 0.1, 0.2, 18), '#b98650', 0, 0.96, 0).add(ball(0.12, 16), '#b98650', 0, 1.1, 0).add(tube(0.4, 0.44, 0.08, 30), '#8f6238', 0, 0.05, 0); root.add(w.done()); t.ve(k, ROBE, root); if (t.cape) { const a = new Cape({ ...t.cape, top: 0.31, hem: 0.665, yTop: 0.87, yHem: 0.15, arc: PI * 1.06 }); root.add(a.group); root.tick = (s) => a.draw(s, 0.12); } }
  if (k.b.length) root.add(k.done()); return root;
}
