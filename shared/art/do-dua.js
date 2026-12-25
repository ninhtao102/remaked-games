// Bảy món đồ và giỏ quà của Xích Lô Thần Tốc (docs/games/xich-lo.md). Một món một hình, dùng chung cho cả ba đường đua.
import { THREE, Kit, PI, TAU, noise, ball, box, tube, cone, ring, lathe, curve, horn, plate, star, petal, glass, halo, Face, atDetail, detail } from './ve.js';

export const DO_DUA = [
  { id: 'gio', name: 'Giỏ Quà', type: 'Đặt trên đường', note: 'Chạy qua là nhặt được một món bất ngờ' },
  { id: 'ot', name: 'Ớt Hiểm', type: 'Dùng cho mình', note: 'Cay xè, phóng nhanh 1,5 giây' },
  { id: 'mit', name: 'Mít Lăn', type: 'Phóng ra trước', note: 'Lăn thẳng, nảy thành đường, trúng ai người đó quay vòng' },
  { id: 'bun', name: 'Vũng Bùn', type: 'Thả lại sau', note: 'Ai chạy vào là trượt' },
  { id: 'ong', name: 'Ong Đuổi', type: 'Phóng ra trước', note: 'Bay đuổi theo xe ngay phía trước' },
  { id: 'non', name: 'Nón Chắn', type: 'Dùng cho mình', note: 'Đỡ một đòn, giữ được 8 giây' },
  { id: 'may', name: 'Mây Mưa', type: 'Gửi cho bạn', note: 'Theo xe phía trước, làm ướt và chậm 3 giây' },
  { id: 'dieu', name: 'Diều Kéo', type: 'Dùng cho mình', note: 'Diều kéo xe tự bay 4 giây, chỉ dành cho bạn chạy sau cùng' },
].map((i) => ({ ...i, world: 'chung' }));
const GOLD = '#f6bf3a', LINE = '#2b1a22';

/** g: phần chính (để đo cỡ), x: phần thêm (quầng sáng, hạt). Trả về hàm chạy theo thời gian. */
const B = {
  gio(g, x, kit, lite) {
    const N = lite ? 16 : 34, bx = (w, h, d, r) => (lite ? new THREE.BoxGeometry(w, h, d) : box(w, h, d, r)), rg = (a, b, n) => (lite ? new THREE.TorusGeometry(a, b, 5, 18) : ring(a, b, n)), bl = (a, n) => ball(a, lite ? 9 : n);
    const W = '#d8a65a', W2 = '#a8703a'; g.add(kit((k) => {
      k.add(lathe([[0, 0], [0.5, 0], [0.62, 0.18], [0.72, 0.5], [0.74, 0.58], [0.66, 0.58], [0.6, 0.46], [0, 0.4]], N), W); for (let j = 0; j < 5; j++) k.add(rg(0.545 + j * 0.043, 0.032, 34), j % 2 ? W2 : '#f0c987', 0, 0.08 + j * 0.105, 0, { rx: PI / 2, ink: 0 }); for (let i = 0; i < N - 8; i++) { const a = i * TAU / (N - 8); k.add(bx(0.06, 0.5, 0.03, 0.01), i % 2 ? W2 : '#efc583', Math.sin(a) * 0.645, 0.28, Math.cos(a) * 0.645, { ry: a, rx: 0.36, ink: 0 }); }
      k.add(rg(0.72, 0.06, 36), '#e8443a', 0, 0.59, 0, { rx: PI / 2 }).add(curve([[-0.7, 0.58, 0], [-0.62, 1.1, 0], [0, 1.42, 0], [0.62, 1.1, 0], [0.7, 0.58, 0]], 0.055, lite ? 10 : 30, lite ? 5 : 9), W2); for (let i = 0; i < 13; i++) { const a = PI * (0.06 + i * 0.88 / 12); k.add(bl(0.075, 8), i % 2 ? '#ffd23f' : '#e8443a', -Math.cos(a) * 0.69, 0.6 + Math.sin(a) * 0.8, 0, { ink: 0 }); }
      k.add(bl(0.24, 16), '#ff8a3d', -0.3, 0.62, 0.22).add(bl(0.22, 16), '#7cc94a', 0.32, 0.6, 0.2).add(bl(0.22, 16), '#ff6f9c', 0.28, 0.62, -0.26).add(bl(0.2, 16), '#5fb8ff', -0.3, 0.6, -0.26).add(star(0.42, 0.2, 5, 0.17), '#ffe04a', 0, 0.98, 0);
      k.two((d) => k.add(petal(0.34, 0.26, 0.5, 0.3, 0.04, 4, 6), '#e8443a', 0, 1.42, 0, { rz: -1.15 * d })).add(bl(0.09, 12), GOLD, 0, 1.43, 0);
    })); const h = halo('#ffd84a', 3, 0.5); h.position.y = 0.95; x.add(h); return (t) => { g.rotation.y = t * 0.9; g.position.y = Math.sin(t * 2.2) * 0.07; h.material.opacity = 0.4 + Math.sin(t * 4) * 0.12; };
  },
  ot(g, x, kit) {
    g.add(kit((k) => { k.add(horn([[0, 1.18, 0], [0.12, 0.82, 0], [0.08, 0.36, 0], [-0.2, -0.02, 0], [-0.52, -0.2, 0]], (t) => 0.27 * Math.sin(PI * (0.3 + t * 0.7)) ** 0.8 + 0.012, 34, 18), '#f0321f'); k.add(lathe([[0, 0.12], [0.1, 0.1], [0.24, 0], [0.27, -0.1], [0.2, -0.08], [0, 0]], 18), '#4fa83c', 0, 1.17, 0); for (let i = 0; i < 6; i++) k.add(petal(0.2, 0.14, -0.6, 0.3, 0.02, 3, 5), '#66c24a', Math.sin(i * TAU / 6) * 0.17, 1.17, Math.cos(i * TAU / 6) * 0.17, { ry: i * TAU / 6, rx: 2, ink: 0 }); k.add(horn([[0, 1.22, 0], [0.02, 1.42, 0], [0.16, 1.58, 0]], (t) => 0.055 - t * 0.012, 10, 9), '#4fa83c').add(horn([[-0.02, 1.02, 0.2], [0.03, 0.72, 0.245], [0, 0.44, 0.215]], (t) => 0.035 * Math.sin(PI * t) + 0.004, 12, 7), '#ffb0a0', 0, 0, 0, { ink: 0 }); }));
    const f = new Face({ iris: '#7a1a10', brow: LINE, blush: null, eye: 0.95, mouth: 'grin' }, { flat: 0.56, y: 0.68, x: 0.085, z: 0.275 }); f.set('quyet'); g.add(f.mesh);
    const fl = [[-0.62, 0.02, 0.05, 1], [-0.4, 0.2, -0.3, 0.9], [-0.86, 0.1, -0.08, 0.8], [-0.18, 0.06, -0.38, 0.7], [-0.66, 0.24, -0.22, 0.75]].map(([X, Y, Z, s], i) => { const o = kit((k) => { const f = (r, h, c, z) => k.add(horn([[0, -0.12, z], [0.05, h * 0.35, z], [-0.05, h, z]], (q) => r * Math.sin(PI * (0.28 + q * 0.72)) + 0.004, 14, 12), c, 0, 0, 0, { glow: 1 }); f(0.21, 0.62, '#ff6a1a', 0); f(0.13, 0.4, '#ffd23f', 0.1); f(0.06, 0.22, '#fff6c8', 0.17); }); o.position.set(X, Y, Z); o.userData.s = s; x.add(o); return o; }), h = halo('#ff6a2a', 3.2, 0.55); h.position.set(-0.2, 0.5, -0.4); x.add(h);
    return (t) => { g.rotation.z = Math.sin(t * 3) * 0.06; fl.forEach((o, i) => { const s = o.userData.s; o.scale.set(s, s * (0.8 + Math.abs(Math.sin(t * 7 + i * 1.9)) * 0.55), s); o.rotation.z = 0.35 + Math.sin(t * 5 + i) * 0.12; }); h.material.opacity = 0.45 + Math.sin(t * 11) * 0.1; };
  },
  mit(g, x, kit) {
    g.add(kit((k) => { const S = [0.74, 0.62, 0.62]; k.add(ball(1, 30), '#9dbb3c', 0, 0.62, 0, { sx: S[0], sy: S[1], sz: S[2] }); const n = 190; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996, X = Math.cos(a) * r, Z = Math.sin(a) * r; if (Z > 0.8 && Math.abs(y) < 0.42) continue; k.add(cone(0.062, 0.12, 5), i % 3 ? '#b9cf4e' : '#86a531', y * S[0] * 1.03, 0.62 + X * S[1] * 1.03, Z * S[2] * 1.03, { rx: Math.atan2(Z, X), rz: -Math.asin(y) * 0.95, ink: 0 }); } k.add(tube(0.07, 0.1, 0.24, 12), '#8a5a34', 0.82, 0.64, 0, { rz: -PI / 2 }).add(petal(0.42, 0.26, 0.4, 0.2, 0.03, 4, 6), '#4fa83c', 0.88, 0.68, 0, { rz: 0.4 }); }));
    const f = new Face({ iris: '#4a5a10', brow: LINE, eye: 1.05, mouth: 'grin', blush: 'rgba(255,120,60,.4)' }, { flat: 0.74, y: 0.63, z: 0.665 }); f.set('quyet'); g.add(f.mesh); const h = halo('#d8f060', 2.8, 0.35); h.position.set(0, 0.62, -0.5); x.add(h);
    const li = kit((k) => { for (let i = 0; i < 3; i++) k.add(ring(0.9 + i * 0.13, 0.028, 26, 0.85), '#ffffff', 0, 0.62, 0, { rz: 2.7 + i * 0.05, glow: 1 }); }); x.add(li); return (t) => { g.rotation.z = Math.sin(t * 2.6) * 0.16; g.position.x = Math.sin(t * 2.6) * -0.1; li.visible = Math.cos(t * 2.6) > 0; };
  },
  bun(g, x, kit) {
    const splat = (R, n, s) => plate((q) => { for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, r = R * (0.8 + 0.12 * Math.sin(a * n + s) + 0.08 * Math.sin(a * (n + 4) + s * 2)); q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } }, 0.08, 0.05);
    g.add(kit((k) => { k.add(splat(1.12, 7, 0.4), '#6b4226', 0, 0.06, 0, { rx: -PI / 2 }).add(splat(0.86, 6, 1.4), '#87562f', 0, 0.13, 0, { rx: -PI / 2, ink: 0 }).add(splat(0.5, 5, 2.4), '#a06c3e', -0.12, 0.19, 0.08, { rx: -PI / 2, ink: 0 }); for (const [X, Z, r] of [[1.12, 0.42, 0.13], [-1.1, -0.5, 0.15], [0.5, -1.05, 0.11], [-0.72, 0.95, 0.12]]) k.add(ball(r, 12), '#7a4c2a', X, 0.06, Z, { sy: 0.5 }); for (const [X, Z, r] of [[0.42, 0.3, 0.09], [-0.5, 0.42, 0.06], [0.1, -0.48, 0.07]]) k.add(ball(r, 10), '#d8a878', X, 0.24, Z, { sy: 0.35, ink: 0 }); }, 0.024));
    const bl = [[0.32, -0.12, 0.24], [-0.42, -0.26, 0.17], [0.02, 0.46, 0.2]].map(([X, Z, r], i) => { const o = kit((k) => k.add(ball(r, 20), '#94603a').add(ball(r * 0.24, 9), '#ffe6c8', -r * 0.35, r * 0.55, r * 0.6, { ink: 0 })); o.position.set(X, 0.16, Z); g.add(o); return [o, i]; });
    return (t) => bl.forEach(([o, i]) => { const q = (t * 0.55 + i * 0.37) % 1, s = q < 0.86 ? 0.25 + q : 0.001; o.scale.setScalar(Math.max(0.001, s)); o.position.y = 0.12 + q * 0.12; });
  },
  ong(g, x, kit) {
    g.add(kit((k) => { k.add(ball(0.5, 28), '#ffc52e', 0, 0.62, 0, { sx: 0.95, sy: 0.88, sz: 1.18 }); for (const [z, r] of [[-0.12, 0.452], [-0.36, 0.352]]) k.add(ring(r, 0.075, 32), '#3a2426', 0, 0.62, z, { sy: 0.93, ink: 0 }); k.add(cone(0.1, 0.32, 14), '#3a2426', 0, 0.6, -0.72, { rx: -PI / 2 }).two((d) => k.add(curve([[0.13 * d, 1.0, 0.32], [0.2 * d, 1.24, 0.4], [0.33 * d, 1.32, 0.52]], 0.026, 12, 7), '#3a2426').add(ball(0.072, 12), '#ff6a4a', 0.34 * d, 1.33, 0.53).add(ball(0.09, 10), '#3a2426', 0.24 * d, 0.2, 0.16, { ink: 0 }).add(ball(0.08, 10), '#3a2426', 0.2 * d, 0.2, -0.14, { ink: 0 })); k.add(ring(0.31, 0.055, 26, PI), '#d8392b', 0, 0.92, 0.12, { sy: 0.9 }).add(ball(0.16, 14), '#4db4ff', -0.17, 1.12, 0.26, { sz: 0.55 }).add(ball(0.16, 14), '#4db4ff', 0.17, 1.12, 0.26, { sz: 0.55 }); }));
    const f = new Face({ iris: '#5a2a10', brow: LINE, eye: 0.98, mouth: 'grin', blush: 'rgba(255,110,70,.5)' }, { flat: 0.74, y: 0.6, z: 0.58 }); f.set('quyet'); g.add(f.mesh);
    const wings = [-1, 1].map((d) => { const o = new THREE.Group(); for (const [l, a] of [[0.78, 0.75], [0.56, 1.5]]) { const w = new THREE.Mesh(petal(l, l * 0.52, 0, 0, 0.02), glass('#dff6ff', 0.62)); w.rotation.z = -a * d; o.add(w); } o.position.set(0.2 * d, 0.98, -0.1); g.add(o); return [o, d]; }); const h = halo('#ffd84a', 2.8, 0.4); h.position.set(0, 0.65, -0.5); x.add(h);
    return (t) => { g.position.y = Math.sin(t * 3) * 0.08; g.rotation.z = Math.sin(t * 2.1) * 0.08; wings.forEach(([o, d]) => { o.rotation.y = Math.sin(t * 46) * 0.7 * d; }); };
  },
  non(g, x, kit) {
    g.add(kit((k) => { k.add(lathe([[0, 0.86], [0.05, 0.84], [0.5, 0.42], [1, 0.02], [1.02, -0.03], [0.97, -0.04], [0.5, 0.33], [0, 0.72]], 46), '#f3d68e', 0, 0.42, 0); for (let j = 1; j < 9; j++) k.add(ring(0.115 * j, 0.014, 44), j % 2 ? '#c99a48' : '#e0b868', 0, 0.42 + 0.86 - j * 0.0955, 0, { rx: PI / 2, ink: 0 }); for (let i = 0; i < 18; i++) { const u = Math.sin(i * TAU / 18), w = Math.cos(i * TAU / 18); k.add(curve([[u * 0.06, 1.25, w * 0.06], [u * 0.5, 0.848, w * 0.5], [u * 0.98, 0.445, w * 0.98]], 0.011, 6, 5), '#d4a656', 0, 0, 0, { ink: 0 }); } k.add(ring(1, 0.045, 48), '#e8443a', 0, 0.42, 0, { rx: PI / 2 }).add(ball(0.09, 14), '#e8443a', 0, 1.3, 0); k.two((d) => k.add(curve([[0.62 * d, 0.62, 0], [0.5 * d, 0.24, 0.12], [0, 0.02, 0.2]], 0.035, 16, 8), '#ff7f9f')); k.add(ball(0.1, 12), '#ff7f9f', 0, 0.02, 0.2); }));
    const s = new THREE.Mesh(ball(1.24, 36), glass('#8fe8ff', 0.2)); s.position.y = 0.7; s.renderOrder = 4; x.add(s); const rg = kit((k) => { for (const r of [0, PI / 2]) k.add(ring(1.25, 0.022, 60), '#c8f6ff', 0, 0.7, 0, { ry: r, glow: 1 }); k.add(ring(1.25, 0.022, 60), '#c8f6ff', 0, 0.7, 0, { rx: PI / 2, glow: 1 }); }); x.add(rg); const h = halo('#7fdcff', 3.8, 0.45); h.position.y = 0.7; x.add(h);
    return (t) => { g.rotation.y = t * 1.2; rg.rotation.y = -t * 0.6; rg.position.y = 0; s.material.opacity = 0.17 + Math.sin(t * 3) * 0.05; };
  },
  may(g, x, kit) {
    g.add(kit((k) => { for (const [X, Y, Z, r, c] of [[0, 0.98, 0, 0.46, '#9fb3d6'], [-0.48, 0.88, -0.02, 0.34, '#8aa0c8'], [0.5, 0.88, -0.02, 0.35, '#8aa0c8'], [-0.24, 1.25, -0.06, 0.32, '#b8c8e4'], [0.24, 1.27, -0.08, 0.34, '#b8c8e4'], [-0.78, 0.8, -0.06, 0.2, '#7d92bc'], [0.8, 0.8, -0.06, 0.21, '#7d92bc'], [0, 0.82, -0.26, 0.4, '#7d92bc']]) k.add(ball(r, 24), c, X, Y, Z); }, 0.026));
    const f = new Face({ iris: '#2a3a6a', brow: LINE, eye: 0.95, blush: 'rgba(255,130,160,.55)' }, { flat: 0.74, y: 0.98, z: 0.475 }); f.set('buon'); g.add(f.mesh);
    const drops = Array.from({ length: 12 }, (_, i) => { const o = kit((k) => k.add(lathe([[0, 0.2], [0.05, 0.06], [0.075, -0.02], [0.05, -0.09], [0, -0.11]], 12), i % 3 ? '#4db4ff' : '#a8e4ff', 0, 0, 0, { glow: 1 })); x.add(o); return o; }), z = kit((k) => k.add(plate((s) => { s.moveTo(0.08, 0.34); s.lineTo(-0.16, -0.04); s.lineTo(0, -0.04); s.lineTo(-0.08, -0.36); s.lineTo(0.2, 0.06); s.lineTo(0.04, 0.06); s.closePath(); }, 0.07, 0.015), '#ffe04a', 0.62, 0.34, 0.1)); x.add(z);
    return (t) => { g.position.y = Math.sin(t * 1.8) * 0.05; drops.forEach((o, i) => { const q = (t * 1.3 + noise(i)) % 1; o.position.set(-0.66 + (i % 6) * 0.25, 0.62 - q * 0.85, (i > 5 ? -0.16 : 0.18)); o.scale.setScalar(q > 0.88 ? (1 - q) * 8 : 1); }); z.visible = t % 1.6 < 1.1; };
  },
  dieu(g, x, kit) {
    const tail = [], w = new THREE.Group(); g.add(w);
    w.add(kit((k) => { // diều sáo hình lưỡi liềm, có hai đuôi
      const wing = (R, c, z, d, ink) => k.add(plate((s) => { s.moveTo(-R, 0.05 * R); s.bezierCurveTo(-R * 0.72, R * 0.62, R * 0.72, R * 0.62, R, 0.05 * R); s.bezierCurveTo(R * 0.6, R * 0.12, R * 0.35, -R * 0.16, 0, -R * 0.16); s.bezierCurveTo(-R * 0.35, -R * 0.16, -R * 0.6, R * 0.12, -R, 0.05 * R); }, d, 0.02, 18), c, 0, 1.05, z, { ink }); wing(1.12, '#e8443a', 0, 0.05); wing(0.9, '#ffd23f', 0.045, 0.02, 0); wing(0.66, '#3fb8a8', 0.075, 0.02, 0); wing(0.4, '#fff3d6', 0.105, 0.02, 0); k.add(star(0.17, 0.08, 5, 0.05), '#e8443a', 0, 1.13, 0.15);
      k.add(plate((s) => { s.moveTo(0, 0.1); s.bezierCurveTo(0.52, -0.05, 0.42, -0.45, 0, -0.52); s.bezierCurveTo(-0.42, -0.45, -0.52, -0.05, 0, 0.1); }, 0.04, 0.02, 14), '#ff8a3d', 0, 0.82, 0.01).add(tube(0.025, 0.025, 2.1, 8), '#a8743c', 0, 1.17, -0.05, { rz: PI / 2 }).add(tube(0.025, 0.025, 1.35, 8), '#a8743c', 0, 0.98, -0.06); k.add(tube(0.055, 0.055, 0.62, 12), '#d9a955', 0, 1.62, 0.02, { rz: PI / 2 }).two((d) => k.add(ball(0.08, 12), '#a8743c', 0.31 * d, 1.62, 0.02)); }));
    const f = new Face({ iris: '#7a3a10', brow: LINE, eye: 0.95, mouth: 'grin', blush: 'rgba(255,60,60,.4)' }, { flat: 0.6, y: 0.62, z: 0.075 }); f.set('vui'); w.add(f.mesh);
    for (let i = 0; i < 14; i++) { const d = i % 2 ? 1 : -1, n = i >> 1, o = kit((k) => k.add(petal(0.22, 0.17, 0, 0, 0.03, 3, 5), ['#e8443a', '#ffd23f', '#3fb8a8', '#ff8a3d'][n % 4], 0, -0.1, 0, { rz: PI }), 0.012); w.add(o); tail.push([o, d, n]); } const h = halo('#ffe08a', 3.4, 0.36); h.position.set(0, 1.05, -0.5); x.add(h);
    return (t) => { w.position.y = Math.sin(t * 1.6) * 0.08; w.rotation.set(-0.12, Math.sin(t * 0.9) * 0.15, Math.sin(t * 1.3) * 0.09); tail.forEach(([o, d, n]) => { const q = Math.sin(t * 4 - n * 0.8) * 0.022 * (n + 1); o.position.set(d * (0.13 + n * 0.035) + q, 0.32 - n * 0.165, -0.02 + Math.sin(t * 3 - n) * 0.03 * n); o.rotation.z = q * 2.2; }); };
  },
};
/** `lite`: ít mặt hơn, cho giỏ quà rải nhiều trên đường. Một món đồ. root.children[0] là phần chính, root.tick(t) cho nó động đậy. `still`: bỏ quầng sáng, dùng khi để trong thùng xe. */
export const makeDoDua = (id, { still = false, lite = false, v = detail() } = {}) => atDetail(v, () => dung(id, still, lite || v < 2), [0, 0.06, 0.03, 0]);
function dung(id, still, lite) {
  const root = new THREE.Group(), g = new THREE.Group(), x = new THREE.Group(), kit = (f, ink = 0.02) => { const k = new Kit(3, { gloss: 0.6, ink }); f(k); return k.done(); }; root.add(g); const up = B[id](g, x, kit, lite); if (!still) root.add(x); root.tick = (t) => up(t); root.tick(0.4); return root;
}
