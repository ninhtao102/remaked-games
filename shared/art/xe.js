// Ba kiểu xích lô của Xích Lô Thần Tốc (docs/games/xich-lo.md). Chạy như nhau, chỉ khác hình.
// Xe nhìn về +z. Người đạp ngồi sau, thùng trước chở món đồ vừa nhặt; bẻ lái thì cả thùng và hai bánh trước quay theo.
import { THREE, Kit, PI, TAU, noise, ball, dome, box, slab, tube, cone, ring, lathe, curve, horn, star, gear, petal, glass, halo, heart, atDetail } from './ve.js';
import { damp } from '../stage.js';

export const XE = [
  { id: 'tre', world: 'lang', name: 'Xích Lô Tre', note: 'Khung tre, thùng đan mây, đèn lồng lúc lắc sau xe', rider: 'de', item: 'non' },
  { id: 'cot', world: 'dochoi', name: 'Xích Lô Dây Cót', note: 'Thùng nhựa có núm, chìa vặn dây cót quay tít sau lưng', rider: 'cotket', item: 'mit' },
  { id: 'keo', world: 'vutru', name: 'Xích Lô Kẹo', note: 'Bánh xe là bánh vòng phủ đường, khung kẹo gậy, thùng thạch trong', rider: 'bip', item: 'ot' },
];
const GOLD = '#f6bf3a', CREAM = '#fff3d6', INK = '#3a2b2a';
const R = 0.52; // bán kính bánh
const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
/** Bánh xe quay quanh trục x. */
const WHEEL = {
  tre(k, c) { const o = { ry: PI / 2 }; k.add(ring(R - 0.06, 0.075, 30), INK, 0, 0, 0, o).add(ring(R - 0.15, 0.03, 28), GOLD, 0, 0, 0, o); for (let i = 0; i < 6; i++) k.add(tube(0.018, 0.018, (R - 0.13) * 2, 6), '#e8d5a8', 0, 0, 0, { rx: i * PI / 6, ink: 0 }); k.add(tube(0.1, 0.1, 0.2, 14), c, 0, 0, 0, { rz: PI / 2 }).two((d) => k.add(ball(0.06, 10), GOLD, 0.11 * d, 0, 0, { ink: 0 })); },
  cot(k, c) { const o = { ry: PI / 2 }; k.add(tube(R, R, 0.24, 30), '#3d4a66', 0, 0, 0, { rz: PI / 2 }); for (let i = 0; i < 14; i++) k.add(box(0.26, 0.09, 0.12, 0.03), '#2c364e', 0, Math.cos(i * TAU / 14) * R, Math.sin(i * TAU / 14) * R, { rx: i * TAU / 14, ink: 0 }); k.two((d) => { k.add(tube(R * 0.72, R * 0.72, 0.04, 28), '#ffd23f', 0.125 * d, 0, 0, { rz: PI / 2 }).add(gear(R * 0.52, 9, 0.05), c, 0.165 * d, 0, 0, o).add(ball(0.09, 12), '#ffffff', 0.19 * d, 0, 0, { sx: 0.6 }); }); },
  keo(k, c, i) { const o = { ry: PI / 2 }, ic = ['#ff7fb8', '#7fd0ff', '#8ff0c8'][i % 3]; k.add(ring(R - 0.17, 0.17, 34), '#e2a45e', 0, 0, 0, o).two((d) => k.add(ring(R - 0.17, 0.155, 34), ic, 0.045 * d, 0, 0, { ...o, ink: 0 })); for (let j = 0; j < 22; j++) { const a = j * 2.4, d = j % 2 ? 1 : -1; k.add(tube(0.02, 0.02, 0.085, 6), ['#ffffff', '#ff5a7a', '#ffe36b', '#5fd0c4', '#a98af0'][j % 5], 0.185 * d, Math.sin(a) * (R - 0.17 + (noise(j) - 0.5) * 0.12), Math.cos(a) * (R - 0.17 + (noise(j) - 0.5) * 0.12), { rx: a * 3, ink: 0 }); } k.add(star(0.17, 0.085, 5, 0.3), c, 0, 0, 0, o); },
};
/** Phần sau: khung, yên, bàn đạp. b đứng yên so với xe. */
const BACK = {
  tre(k, c) {
    const T = '#d9a955', T2 = '#a8743c', dk = mix(c, '#2b1408', 0.3); const pole = (p, r = 0.055) => { k.add(curve(p, r, 14, 8), T); for (const q of [p[0], p.at(-1)]) k.add(ball(r * 1.45, 9), T2, ...q); };
    pole([[0, 0.5, -1.12], [0, 0.42, -0.5], [0, 0.5, 0.3]], 0.075); pole([[0, 0.5, -1.12], [0, 0.72, -0.85], [0, 0.78, -0.5]]); pole([[0, 0.42, -0.35], [0, 0.72, -0.4]]); pole([[-0.42, 0.72, -0.9], [-0.46, 0.68, -0.55], [-0.4, 0.62, 0.02]]); pole([[0.42, 0.72, -0.9], [0.46, 0.68, -0.55], [0.4, 0.62, 0.02]]);
    k.add(box(1, 0.11, 0.98, 0.05), T, 0, 0.7, -0.48); for (let i = 0; i < 6; i++) k.add(box(0.13, 0.05, 0.96, 0.02), i % 2 ? '#e8bd6c' : '#cf9a48', -0.42 + i * 0.168, 0.765, -0.48, { ink: 0 }); k.add(ring(0.56, 0.055, 34), c, 0, 0.79, -0.48, { rx: PI / 2 });
    // chắn bùn cong ôm bánh sau, viền vàng
    k.add(horn([[0, 0.44, -0.42 - 0.02], [0, 0.98, -0.72], [0, 1.16, -1.1], [0, 1.02, -1.55], [0, 0.72, -1.8]], (t) => 0.1 + 0.05 * Math.sin(t * PI), 20, 8), c, 0, 0, 0, { sx: 1.7 }).add(horn([[0, 0.98, -0.72], [0, 1.24, -1.1], [0, 1.1, -1.58], [0, 0.76, -1.86]], (t) => 0.035, 16, 6), GOLD); k.two((d) => k.add(tube(0.045, 0.045, 0.62, 8), dk, 0.17 * d, 0.62, -1.12, { rz: 0 }));
    k.add(tube(0.09, 0.09, 0.16, 12), GOLD, 0, 0.42, -0.35, { rz: PI / 2 }); for (const s of [-1, 1]) k.add(box(0.06, 0.05, 0.3, 0.02), INK, 0.14 * s, 0.42 + 0.12 * s, -0.35).add(box(0.2, 0.05, 0.13, 0.02), GOLD, 0.24 * s, 0.42 + 0.12 * s, -0.35 + 0.12 * s);
  },
  cot(k, c) {
    const c2 = mix(c, '#ffffff', 0.35); k.add(box(1.16, 0.42, 1.18, 0.16), c, 0, 0.6, -0.5).add(box(1.2, 0.12, 1.22, 0.05), '#ffd23f', 0, 0.55, -0.5).add(box(0.5, 0.22, 1.5, 0.08), '#3f8fe0', 0, 0.42, -0.25); for (const x of [-0.36, 0.36]) for (const z of [-0.95, -0.05]) k.add(tube(0.1, 0.1, 0.09, 16), c2, x, 0.84, z);
    k.add(ring(0.56, 0.05, 34), '#ffffff', 0, 0.82, -0.5, { rx: PI / 2 }); k.two((d) => { k.add(box(0.16, 0.3, 0.8, 0.07), '#43b649', 0.64 * d, 0.6, -0.6); for (let i = 0; i < 3; i++) k.add(tube(0.075, 0.09, 0.42, 12), '#cfd8e2', 0.62 * d, 0.78, -0.82 + i * 0.2, { rx: -0.5 }).add(ball(0.07, 10), '#ff8a3d', 0.62 * d, 0.97, -0.92 + i * 0.2, { glow: 1 }); k.add(tube(0.1, 0.1, 0.08, 16), '#ff5a4a', 0.4 * d, 0.62, -1.1, { rx: PI / 2 }).add(ball(0.06, 10), '#ffe08a', 0.4 * d, 0.62, -1.15, { glow: 1 }); });
    k.add(box(0.36, 0.2, 0.5, 0.08), '#3f8fe0', 0, 1.02, -1.16, { rx: 0.25 });
  },
  keo(k, c) {
    const cane = (p, r = 0.075) => { k.add(curve(p, r, 24, 10), '#ffffff'); const q = new THREE.CatmullRomCurve3(p.map((a) => new THREE.Vector3(...a))), n = Math.round(q.getLength() / 0.17); for (let i = 0; i < n; i++) { const a = q.getPointAt((i + 0.5) / n), t = q.getTangentAt((i + 0.5) / n); k.add(tube(r * 1.09, r * 1.09, 0.075, 12), i % 2 ? '#ff4f7e' : c, a.x, a.y, a.z, { rx: Math.atan2(Math.hypot(t.x, t.z), t.y), ry: Math.atan2(t.x, t.z), ink: 0 }); } };
    cane([[0, 0.52, -1.12], [0, 0.44, -0.5], [0, 0.52, 0.32]], 0.085); cane([[-0.44, 0.58, -1], [-0.5, 0.62, -0.45], [-0.4, 0.58, 0.1]]); cane([[0.44, 0.58, -1], [0.5, 0.62, -0.45], [0.4, 0.58, 0.1]]);
    k.add(lathe([[0, 0.62], [0.56, 0.62], [0.64, 0.7], [0.62, 0.8], [0.5, 0.84], [0, 0.84]], 36), '#f0b46a', 0, 0, -0.48).add(lathe([[0, 0.8], [0.6, 0.79], [0.63, 0.83], [0.52, 0.89], [0, 0.89]], 36), c, 0, 0, -0.48, { ink: 0 }); for (let i = 0; i < 14; i++) k.add(ball(0.065, 9), i % 2 ? '#fff6e2' : '#ffd0e4', Math.sin(i * TAU / 14) * 0.6, 0.8, -0.48 + Math.cos(i * TAU / 14) * 0.6, { ink: 0 });
    k.add(horn([[0, 0.9, -0.82], [0, 1.18, -1.15], [0, 1.04, -1.6], [0, 1.22, -1.95]], (t) => 0.2 * (1 - t * 0.72), 20, 10), '#a98af0', 0, 0, 0, { sx: 1.35 }).add(star(0.2, 0.1, 5, 0.09), '#ffe36b', 0, 1.3, -1.98, { glow: 1 });
  },
};
/** Phần trước: thùng chở đồ, chắn bùn, tay lái. Gốc ở trục quay (0, 0, 0.3). */
const FRONT = {
  tre(k, c) {
    const W = '#d8a65a', W2 = '#a8703a'; k.add(box(1.02, 0.1, 0.98, 0.04), W2, 0, 0.5, 0.62);
    const wall = [[0.5, 0.52], [0.56, 0.72], [0.62, 0.92], [0.6, 0.96], [0.53, 0.9], [0.44, 0.56], [0, 0.56]]; k.add(lathe(wall, 30), W, 0, 0, 0.62, { sx: 0.98, sz: 0.88 }); for (let j = 0; j < 4; j++) k.add(ring(0.525 + j * 0.026, 0.026, 32), j % 2 ? W2 : '#f0c987', 0, 0.6 + j * 0.095, 0.62, { rx: PI / 2, sx: 0.98, sy: 0.88, ink: 0 }); for (let i = 0; i < 22; i++) { const a = i * TAU / 22; k.add(slab(0.05, 0.36, 0.03), i % 2 ? W2 : '#efc583', Math.sin(a) * 0.575, 0.75, 0.62 + Math.cos(a) * 0.515, { ry: a, rx: 0.17, ink: 0 }); } k.add(ring(0.615, 0.055, 34), c, 0, 0.96, 0.62, { rx: PI / 2, sx: 0.98, sy: 0.88 });
    k.two((d) => { k.add(horn([[0.78 * d, 0.62, 0.02], [0.78 * d, 1.1, 0.28], [0.78 * d, 1.2, 0.66], [0.78 * d, 1.02, 1.08], [0.78 * d, 0.7, 1.32]], (t) => 0.07 + 0.035 * Math.sin(t * PI), 18, 8), c, 0, 0, 0).add(horn([[0.78 * d, 1.14, 0.28], [0.78 * d, 1.28, 0.66], [0.78 * d, 1.08, 1.12]], () => 0.026, 12, 6), GOLD, 0, 0, 0, { ink: 0 }).add(tube(0.04, 0.04, 0.3, 8), W2, 0.64 * d, R, 0.62, { rz: PI / 2 }).add(curve([[0.42 * d, 0.55, 0.1], [0.46 * d, 0.9, -0.08], [0.4 * d, 1.22, -0.2]], 0.042, 10, 8), '#d9a955').add(ball(0.09, 12), c, 0.4 * d, 1.25, -0.21); });
    k.add(tube(0.045, 0.045, 0.84, 10), '#d9a955', 0, 1.22, -0.2, { rz: PI / 2 }).add(dome(0.1, PI / 2, 16), GOLD, 0.2, 1.26, -0.2).add(ball(0.03, 8), '#d8392b', 0.2, 1.37, -0.2);
    k.add(tube(0.12, 0.15, 0.16, 16), GOLD, 0, 0.8, 1.16, { rx: PI / 2 }).add(ball(0.12, 14), '#fff0b0', 0, 0.8, 1.23, { sz: 0.5, glow: 1 });
  },
  cot(k, c) {
    const c2 = mix(c, '#ffffff', 0.32); k.add(box(1.14, 0.2, 1.04, 0.08), '#3f8fe0', 0, 0.55, 0.62); const y = 0.8; k.two((d) => k.add(box(0.13, 0.42, 1.06, 0.05), c, 0.52 * d, y, 0.62)); k.add(box(1.16, 0.42, 0.13, 0.05), c, 0, y, 1.1).add(box(1.16, 0.3, 0.13, 0.05), c, 0, y - 0.06, 0.14);
    for (let i = 0; i < 4; i++) k.two((d) => k.add(tube(0.055, 0.055, 0.06, 14), c2, 0.52 * d, 1.04, 0.24 + i * 0.26)); for (let i = 0; i < 3; i++) k.add(tube(0.055, 0.055, 0.06, 14), c2, -0.26 + i * 0.26, 1.04, 1.1);
    k.two((d) => { k.add(tube(0.15, 0.15, 0.1, 20), '#ffffff', 0.32 * d, 0.82, 1.19, { rx: PI / 2 }).add(ball(0.12, 14), '#fff2a8', 0.32 * d, 0.82, 1.24, { sz: 0.45, glow: 1 }).add(box(0.34, 0.1, 1.02, 0.05), '#ffd23f', 0.8 * d, 1.13, 0.62).add(box(0.34, 0.1, 0.36, 0.05), '#ffd23f', 0.8 * d, 1.04, 1.17, { rx: 0.65 }).add(tube(0.05, 0.05, 0.36, 10), '#cfd8e2', 0.62 * d, R, 0.62, { rz: PI / 2 }); }); k.add(box(0.26, 0.1, 0.06, 0.02), '#2c364e', 0, 0.76, 1.18);
    k.add(tube(0.055, 0.07, 0.7, 12), '#cfd8e2', 0, 0.98, -0.1, { rx: -0.4 }).add(ring(0.26, 0.055, 26), '#ff5a4a', 0, 1.27, -0.22, { rx: PI / 2 - 0.4 }).add(slab(0.5, 0.05, 0.06), '#ffffff', 0, 1.27, -0.22, { rx: -0.4 }).add(ball(0.07, 12), '#ffd23f', 0, 1.29, -0.23);
  },
  keo(k, c) {
    k.add(lathe([[0, 0.46], [0.42, 0.46], [0.54, 0.54], [0.6, 0.7], [0.56, 0.74], [0, 0.66]], 34), '#f0b46a', 0, 0, 0.62).add(ring(0.585, 0.07, 36), '#fff6e2', 0, 0.74, 0.62, { rx: PI / 2 }); for (let i = 0; i < 16; i++) k.add(ball(0.07, 9), i % 2 ? c : '#ffffff', Math.sin(i * TAU / 16) * 0.59, 0.76, 0.62 + Math.cos(i * TAU / 16) * 0.59, { ink: 0 });
    k.two((d) => { k.add(tube(0.06, 0.06, 0.32, 10), '#ffffff', 0.64 * d, R, 0.62, { rz: PI / 2 }).add(horn([[0.8 * d, 0.92, 0.14], [0.8 * d, 1.18, 0.5], [0.8 * d, 1.14, 0.92], [0.8 * d, 0.9, 1.22]], (t) => 0.1 * Math.sin(PI * (0.15 + t * 0.7)) + 0.02, 18, 9), c, 0, 0, 0, { sx: 1 }).add(star(0.13, 0.062, 5, 0.06), '#ffe36b', 0.8 * d, 1.28, 0.66, { ry: PI / 2 }).add(curve([[0.36 * d, 0.62, 0.06], [0.42 * d, 0.95, -0.12], [0.38 * d, 1.24, -0.22]], 0.05, 10, 8), '#ffffff').add(ball(0.12, 14), d > 0 ? '#ff4f7e' : '#5fd0c4', 0.4 * d, 1.28, -0.24); });
    k.add(tube(0.05, 0.05, 0.8, 10), '#ff4f7e', 0, 1.22, -0.21, { rz: PI / 2 }).add(heart(0.15, 0.1), '#ff4f7e', 0, 0.66, 1.21).add(ball(0.09, 12), '#fff2a8', 0.26, 0.66, 1.17, { glow: 1 }).add(ball(0.09, 12), '#fff2a8', -0.26, 0.66, 1.17, { glow: 1 });
  },
};

/** Tạo xe. root.seat: chỗ đặt nhân vật, root.gio: chỗ đặt món đồ, root.pose(dt, { speed 0..1, steer -1..1, drift -1..1, boost 0..1 }). */
export const makeXe = (id, { color = '#e23d28', v = 3 } = {}) => atDetail(v, () => dung(id, color), [0, 0.075, 0.03, 0]);
function dung(id, color) {
  const root = new THREE.Group(), body = new THREE.Group(), front = new THREE.Group(), gloss = id === 'tre' ? 0.35 : 0.8, kit = (f, ink = 0.02) => { const k = new Kit(3, { gloss, ink }); f(k); return k.done(); }; root.add(body); front.position.z = 0.3; body.add(kit((k) => BACK[id](k, color)), front); front.add(kit((k) => FRONT[id](k, color)));
  const wheels = [[-0.8, R, 0.62, front], [0.8, R, 0.62, front], [0, R, -1.12, body]].map(([x, y, z, p], i) => { const o = new THREE.Group(); o.add(kit((k) => WHEEL[id](k, color, i))); o.position.set(x, y, z); p.add(o); return o; });
  const seat = new THREE.Group(), gio = new THREE.Group(); seat.position.set(0, id === 'keo' ? 0.87 : 0.79, -0.48); gio.position.set(0, id === 'cot' ? 0.68 : 0.62, 0.62); body.add(seat); front.add(gio); const ups = [];
  if (id === 'tre') { const l = new THREE.Group(); l.add(kit((k) => { k.add(tube(0.012, 0.012, 0.2, 6), INK, 0, -0.1, 0, { ink: 0 }).add(ball(1, 16), '#ff5a3c', 0, -0.36, 0, { sx: 0.19, sy: 0.17, sz: 0.19, glow: 1 }).add(tube(0.09, 0.09, 0.05, 12), GOLD, 0, -0.19, 0).add(tube(0.09, 0.09, 0.05, 12), GOLD, 0, -0.53, 0).add(cone(0.045, 0.2, 8), '#d8392b', 0, -0.65, 0, { ink: 0 }); for (let i = 0; i < 4; i++) k.add(ring(0.187, 0.01, 18), '#ffd27a', 0, -0.36, 0, { ry: i * PI / 4, sy: 0.9, glow: 1 }); }, 0.012), halo('#ff8a4a', 1.1, 0.4)); l.children[1].position.y = -0.36; l.position.set(0.5, 1.85, -1.12); body.add(l, kit((k) => k.add(curve([[0.34, 0.7, -0.98], [0.42, 1.35, -1.1], [0.5, 1.86, -1.12]], 0.035, 12, 7), '#d9a955'))); ups.push((t, s, st) => { l.rotation.set(-s * 0.7 + Math.sin(t * 3) * 0.1, 0, Math.sin(t * 2.3) * 0.14 + st * 0.4); }); }
  if (id === 'cot') { const q = new THREE.Group(); q.add(kit((k) => { k.add(tube(0.055, 0.055, 0.42, 12), '#cfd8e2', 0, 0, -0.16, { rx: PI / 2 }).two((d) => k.add(ring(0.17, 0.06, 22), GOLD, 0.2 * d, 0, -0.42)).add(box(0.18, 0.16, 0.12, 0.04), GOLD, 0, 0, -0.42); })); q.position.set(0, 1.02, -1.36); body.add(q); let a = 0; ups.push((t, s, st, dt) => { a += dt * (0.8 + s * 9); q.rotation.z = a; }); }
  if (id === 'keo') { const d = new THREE.Mesh(dome(0.6, PI * 0.42, 30), glass(color, 0.26)); d.position.set(0, 0.72, 0.62); d.scale.set(0.98, 1.35, 0.98); d.renderOrder = 4; front.add(d); const h = halo('#ff9ad8', 2.6, 0.35); h.position.set(0, 0.3, -0.2); body.add(h); const w = kit((k) => { k.add(tube(0.025, 0.025, 0.9, 8), '#ffffff', 0, 0.45, 0).add(tube(0.23, 0.23, 0.08, 26), '#ff7fb8', 0, 1.02, 0, { rx: PI / 2 }); for (let i = 0; i < 26; i++) { const r = 0.02 + i * 0.0078, a = i * 0.62; k.two((s) => k.add(ball(0.026, 6), '#ffffff', Math.cos(a) * r, 1.02 + Math.sin(a) * r, 0.042 * s, { ink: 0 })); } }); w.position.set(0.42, 0.8, -1); body.add(w); ups.push((t, s, st) => { w.rotation.set(-s * 0.35 + Math.sin(t * 9) * 0.03 * s, 0.35, -0.12 + st * 0.2); h.material.opacity = 0.28 + s * 0.25; }); }
  let t = Math.random() * 9, sp = 0, st = 0, dr = 0, bo = 0, roll = 0; root.seat = seat; root.gio = gio; root.wheels = wheels;
  root.pose = (dt, { speed = 0, steer = 0, drift = 0, boost = 0 } = {}) => {
    t += dt; sp = damp(sp, speed, 7, dt); st = damp(st, steer, 9, dt); dr = damp(dr, drift, 8, dt); bo = damp(bo, boost, 9, dt); roll += dt * sp * 22; wheels.forEach((w) => { w.rotation.x = roll; }); front.rotation.y = -st * 0.42;
    body.rotation.set(-bo * 0.2 + Math.sin(t * 17) * 0.008 * sp, 0, (st * 0.09 + dr * 0.1) * Math.min(1, sp * 1.5)); body.position.y = Math.abs(Math.sin(t * 13)) * 0.035 * sp + bo * 0.1; root.rotation.order = 'YXZ'; ups.forEach((f) => f(t, sp, st, dt));
  };
  root.pose(0.001); return root;
}
