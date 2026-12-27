// Trò 8 của Baby Mango: ngựa trời trong chuồng gỗ, tượng ngựa đá, máng cỏ treo xích vàng, vòng sáng, mũi tên, bó cỏ vơi dần, cọng cỏ rơi.
import { THREE, Kit, PI, TAU, noise, detail, ball, box, tube, cone, ring, horn, curve, lathe, petal, plate, drawn, halo } from './ve.js';

const VANG = '#ffc93a', VANG2 = '#e09a1e', SON = '#c8322e', kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), muot = (u) => u * u * (3 - 2 * u);
const MAU = { than: '#9c5a34', nhat: '#b9764a', bom: '#4a2a24', bom2: '#6b3b2c', mom: '#e8b88e', trang: '#fff6e6', mong: '#3a2a2e', cuong: '#d6392f', vang: VANG }, DA = { than: '#e6e9ee', nhat: '#f2f4f7', bom: '#c9d0da', bom2: '#dfe4ea', mom: '#f2f4f7', trang: '#f7f8fa', mong: '#b3bcc9', cuong: '#cfd6df', vang: '#d5dbe4' };

/* ---------- Ngựa trời ---------- */
/** Đầu và cổ: nhóm có hai khớp, `co` ở vai và `dau` ở gáy, `ham` là hàm dưới. Mặt nhìn về +z. da: bản tượng đá. */
function dauNgua(v, M, da) {
  const D = detail(), co = new THREE.Group(), dau = new THREE.Group(), ham = new THREE.Group(), opt = da ? { gloss: 0.1, ink: 0.022 } : { gloss: 0.32, ink: 0.022 };
  const c = new Kit(v, opt); c.add(horn([[0, -0.32, -0.22], [0, 0.12, 0.02], [0, 0.55, 0.16], [0, 0.92, 0.2]], (t) => 0.47 - 0.2 * muot(t), 14, 18), M.than).add(horn([[0, -0.2, 0.12], [0, 0.2, 0.24], [0, 0.56, 0.34]], (t) => 0.26 * (1 - t * 0.55), 10, 12), M.nhat, 0, 0, 0, { ink: 0 });
  // bờm: từng lọn cong sang hai bên, lọn trên chồng lọn dưới
  const n = [0, 5, 8, 11][D]; for (let i = 0; i < n; i++) { const t = i / (n - 1), y = 1.0 - t * 1.12, z = -0.1 - t * 0.38; for (const d of i % 2 ? [-1, 1] : [1, -1]) c.add(horn([[0, y, z], [d * 0.2, y + 0.1, z - 0.16], [d * (0.34 + t * 0.1), y - 0.12, z - 0.16], [d * (0.33 + t * 0.12), y - 0.4, z - 0.02], [d * (0.42 + t * 0.1), y - 0.52, z - 0.04]], (u) => 0.135 * (1 - u * 0.82), 10, 8), (i + (d > 0)) % 3 ? M.bom : M.bom2, 0, 0, 0, i % 2 ? { ink: 0 } : {}); }
  co.add(c.done());
  const h = new Kit(v, opt); h.add(ball(0.36, 26), M.than, 0, 0.1, 0.02, { sy: 1.04, sz: 1.05 }).add(horn([[0, 0.12, 0.08], [0, 0.04, 0.42], [0, -0.05, 0.72]], (t) => 0.33 - 0.09 * Math.sin(t * PI) - 0.03 * t, 14, 20), M.than).add(ball(0.285, 24), M.mom, 0, -0.05, 0.78, { sy: 0.82, sz: 0.92, sx: 1.08 });
  h.add(plate((s) => { s.moveTo(0, -0.42); s.bezierCurveTo(0.13, -0.3, 0.1, -0.1, 0.09, 0.05); s.bezierCurveTo(0.2, 0.14, 0.14, 0.32, 0, 0.36); s.bezierCurveTo(-0.14, 0.32, -0.2, 0.14, -0.09, 0.05); s.bezierCurveTo(-0.1, -0.1, -0.13, -0.3, 0, -0.42); }, 0.05, 0.02, 10), M.trang, 0, 0.325, 0.38, { rx: -1.14, ink: 0 }); // vệt trắng giữa mặt
  h.two((d) => { // tai, mắt, lỗ mũi, má
    h.add(petal(0.34, 0.2, 0.12, 0.4, 0.05), M.than, d * 0.2, 0.36, -0.06, { rz: -d * 0.3, rx: 0.1 }).add(petal(0.24, 0.11, 0.12, 0.3, 0.03), da ? M.bom : '#e79a86', d * 0.205, 0.39, -0.02, { rz: -d * 0.3, rx: 0.1, ink: 0 });
    if (da) h.add(ball(0.1, 16), M.bom, d * 0.25, 0.17, 0.27, { sz: 0.7 }); else h.add(ball(0.155, 22), '#fffdf6', d * 0.215, 0.2, 0.265, { sz: 0.72, sy: 1.14, ry: d * 0.45, even: 1 }).add(ball(0.095, 18), '#3a2018', d * 0.243, 0.2, D > 2 ? 0.366 : 0.372, { sz: D > 2 ? 0.5 : 0.62, sy: 1.12, ry: d * 0.35 }).add(ball(0.034, 10), '#ffffff', d * 0.21, 0.25, D > 2 ? 0.412 : 0.428, { ink: 0, glow: 1 }).add(horn([[d * 0.07, 0.4, 0.27], [d * 0.21, 0.44, 0.3], [d * 0.34, 0.36, 0.2]], (t) => 0.032 * Math.sin(kep(t * 0.9 + 0.1) * PI) + 0.008, 8, 7), M.bom, 0, 0, 0, { ink: 0 });
    // con ngươi và lỗ mũi phải để có viền: bản nhẹ tự bỏ chi tiết nhỏ không viền
    h.add(ball(0.05, 12), da ? M.mong : '#7a3f34', d * 0.115, 0.02, 1.0, { sy: 1.2, sz: 0.55, rz: -d * 0.3 }); if (!da) h.add(ball(0.08, 12), '#ff9a86', d * 0.25, -0.01, 0.42, { sz: 0.6, sy: 0.7, sx: 0.45, ink: 0 });
  });
  h.add(ring(0.262, 0.036, 26), M.cuong, 0, -0.01, 0.56, { sy: 0.98 }).add(ring(0.375, 0.034, 28), M.cuong, 0, 0.1, 0.0, { rx: 0.1, sy: 1.03 }); h.two((d) => { h.add(curve([[d * 0.255, 0.0, 0.56], [d * 0.33, 0.06, 0.28], [d * 0.37, 0.1, 0.0]], 0.03, 8, 7), M.cuong, 0, 0, 0, { ink: 0 }).add(tube(0.085, 0.085, 0.05, 18), M.vang, d * 0.285, 0.0, 0.56, { rz: PI / 2 }).add(tube(0.075, 0.075, 0.05, 18), M.vang, d * 0.385, 0.1, 0.0, { rz: PI / 2 }); });
  for (let i = 0; i < [0, 3, 4, 5][D]; i++) h.add(horn([[(i - 2) * 0.05, 0.42, -0.1], [(i - 2) * 0.08, 0.56, 0.12], [(i - 2) * 0.1 + 0.02, 0.42, 0.32], [(i - 2) * 0.12 + 0.05, 0.3, 0.38]], (t) => 0.075 * (1 - t * 0.85), 8, 7), i % 2 ? M.bom2 : M.bom, 0, 0, 0, i % 2 ? { ink: 0 } : {}); // tóc mái
  h.add(box(0.26, 0.05, 0.1, 0.02), da ? M.trang : '#fffdf6', 0, -0.2, 0.92, { ink: 0 }); dau.add(h.done());
  const j = new Kit(v, opt); j.add(ball(0.21, 20), M.mom, 0, -0.06, 0.36, { sy: 0.5, sz: 1.1 }).add(horn([[0, 0, -0.06], [0, -0.03, 0.14], [0, -0.05, 0.34]], () => 0.17, 8, 14), M.than, 0, 0, 0, { sy: 0.7 }); if (!da) j.add(ball(0.15, 16), '#8c2a34', 0, 0.02, 0.36, { sy: 0.32, sz: 1.1, ink: 0 }).add(ball(0.11, 14), '#f58a8f', 0, 0.045, 0.4, { sy: 0.34, sz: 1.35, ink: 0 }).add(box(0.2, 0.05, 0.07, 0.02), '#fffdf6', 0, 0.05, 0.54, { ink: 0 }); ham.add(j.done()); ham.position.set(0, -0.2, 0.36); dau.add(ham);
  dau.position.set(0, 1.0, 0.2); co.add(dau); co.userData = { dau, ham }; return co;
}
/** Ngựa trời cả mình. `dien(dt, t, { viec, nhin, sang })`. viec: ngong | ha (há miệng chờ) | nhai | vui (hí vang). nhin: quay đầu sang bên nào, rad. */
export function makeNgua(v = 3) {
  const D = detail(), g = new THREE.Group(), than = new THREE.Group(), k = new Kit(v, { gloss: 0.32, ink: 0.024 }), M = MAU; g.add(than);
  k.add(ball(0.6, 28), M.than, 0, 1.12, -0.35, { sz: 1.5, sy: 0.98 }).add(ball(0.5, 24), M.than, 0, 1.2, 0.3, { sy: 1.08 }).add(ball(0.42, 20), M.nhat, 0, 1.02, 0.42, { sy: 1.0, ink: 0 }).add(ball(0.56, 24), M.than, 0, 1.18, -0.95, { sy: 1.02 });
  for (const [x, z, a] of [[0.29, 0.42, -0.04], [-0.29, 0.42, 0.06], [0.31, -1.0, 0.05], [-0.31, -1.0, -0.05]]) k.add(horn([[x, 1.0, z], [x * 1.05, 0.55, z + a], [x, 0.16, z]], (t) => 0.2 - 0.09 * muot(kep(t * 1.4)) + (t > 0.85 ? (t - 0.85) * 0.25 : 0), 10, 12), M.than).add(tube(0.14, 0.18, 0.18, 18), M.mong, x, 0.09, z).add(ring(0.145, 0.05, 16), '#ffffff', x, 0.24, z, { rx: PI / 2 }); // vành lông trắng trên móng
  // yên đỏ hoa văn mây, chăn yên vàng, đai
  k.add(new THREE.SphereGeometry(0.64, [6, 12, 20, 30][D], 12, 0, TAU, 0, 1.45), VANG, 0, 1.13, -0.38, { sz: 0.92, sy: 1.0 }).add(new THREE.SphereGeometry(0.66, [6, 12, 20, 30][D], 12, 0, TAU, 0, 1.3), SON, 0, 1.13, -0.38, { sz: 0.8, sy: 1.0, ink: 0 }).add(ball(0.3, 20), '#8e2230', 0, 1.78, -0.36, { sy: 0.38, sz: 1.35 }).add(horn([[-0.2, 1.8, -0.7], [0, 2.02, -0.76], [0.2, 1.8, -0.7]], () => 0.07, 10, 9), VANG, 0, 0, 0);
  if (D > 1) k.two((d) => { for (const [z, y, r] of [[-0.2, 1.3, 0.09], [-0.55, 1.36, 0.075]]) k.add(ring(r, 0.024, 16, PI * 1.6), VANG, d * 0.655, y, z, { ry: PI / 2, rz: d, ink: 0 }); for (let i = 0; i < 4; i++) k.add(cone(0.045, 0.14, 8), i % 2 ? VANG : SON, d * 0.66, 1.0, -0.72 + i * 0.22, { rx: PI, ink: 0 }); });
  k.add(ring(0.535, 0.045, 32), SON, 0, 1.2, 0.34, { rx: 0.42, sy: 1.08 }).add(ball(0.13, 16), VANG, 0, 0.86, 0.86).add(ring(0.128, 0.018, 16), VANG2, 0, 0.86, 0.86, { rx: PI / 2, ink: 0 }).add(ball(0.03, 8), '#5a2a1a', 0, 0.78, 0.95, { ink: 0 }); // chuông vàng trước ngực
  than.add(k.done()); const co = dauNgua(v, M, false), { dau, ham } = co.userData; co.position.set(0, 1.42, 0.42); than.add(co);
  const duoi = new THREE.Group(), q = new Kit(v, { gloss: 0.3, ink: 0.02 }); for (let i = 0; i < [0, 3, 5, 7][D]; i++) { const x = (i - 3) * 0.05; q.add(horn([[x * 0.4, 0, 0], [x, 0.22, -0.3], [x * 1.6, -0.1, -0.52], [x * 2.2, -0.62, -0.46], [x * 2.6, -0.8, -0.62]], (t) => 0.1 * Math.sin(kep(0.25 + t * 0.75) * PI) + 0.012, 12, 8), i % 2 ? M.bom2 : M.bom, 0, 0, 0, i % 2 ? { ink: 0 } : {}); } duoi.add(q.done()); duoi.position.set(0, 1.42, -1.42); than.add(duoi);
  const quang = halo('#ffd65a', 5.2, 0); quang.position.set(0, 1.9, 0); g.add(quang); let ha = 0, ng = 0, bat = 0, gat = 0, yaw = 0; g.dau = dau;
  /** Chỗ miệng ngựa, để cọng cỏ và điểm bay lên từ đó. */
  g.mieng = (o) => dau.localToWorld(o.set(0, -0.1, 1.0));
  g.dien = (dt, t, { viec = 'ngong', nhin = 0, sang = 0 } = {}) => {
    const e = Math.min(1, (dt || 0.03) * 9), V = viec === 'vui', H = viec === 'ha', N = viec === 'nhai'; ha += ((V ? 0.62 + Math.sin(t * 22) * 0.1 : H ? 0.52 + Math.sin(t * 7) * 0.06 : N ? 0.12 + Math.abs(Math.sin(t * 9)) * 0.24 : 0.03) - ha) * Math.min(1, e * 2); ng += ((V ? -0.62 : H ? -0.08 : N ? 0.2 : Math.sin(t * 1.3) * 0.06) - ng) * e; bat += ((V ? 1 : 0) - bat) * e; gat = N ? Math.sin(t * 9) * 0.06 : Math.sin(t * 1.9) * 0.03; yaw += (nhin - yaw) * e * 0.6;
    ham.rotation.x = ha; dau.rotation.set(0.22 + ng + gat, yaw * 0.6, Math.sin(t * 1.1) * 0.05 + (N ? Math.sin(t * 4.5) * 0.08 : 0)); co.rotation.set(0.1 + (H ? 0.24 : 0) - bat * 0.2 + Math.sin(t * 1.6) * 0.02, yaw * 0.4, 0); than.rotation.x = -bat * (0.12 + Math.abs(Math.sin(t * 7)) * 0.05); than.position.y = bat * Math.abs(Math.sin(t * 7)) * 0.16; than.scale.set(1 + Math.sin(t * 2.2) * 0.008, 1 - Math.sin(t * 2.2) * 0.008, 1); duoi.rotation.set(0, 0, Math.sin(t * (V ? 9 : 2.4)) * (V ? 0.5 : 0.22)); quang.material.opacity = sang * 0.75;
  }; g.dien(0, 0); return g;
}
/** Tượng đầu ngựa đá trên bệ, ngậm xích treo máng. */
export function makeTuongNgua(v = 3) {
  const g = new THREE.Group(), k = new Kit(v, { gloss: 0.1, ink: 0.03 }), co = dauNgua(v, DA, true); k.add(box(1.3, 0.36, 1.3, 0.1), '#aab4c4', 0, 0.18, 0).add(box(1.05, 0.9, 1.05, 0.1), '#c3cbd8', 0, 0.8, 0).add(box(1.25, 0.2, 1.25, 0.08), '#e2e7ee', 0, 1.33, 0); if (detail() > 1) for (const a of [0, PI / 2, -PI / 2]) k.add(ring(0.24, 0.045, 20, PI * 1.6), '#9aa6b8', Math.sin(a) * 0.54, 0.82, Math.cos(a) * 0.54, { ry: a, rz: 0.6, ink: 0 }).add(ball(0.09, 10), '#9aa6b8', Math.sin(a) * 0.54, 0.82, Math.cos(a) * 0.54, { sz: 0.5, ry: a, ink: 0 });
  g.add(k.done()); co.position.set(0, 1.72, 0); co.scale.setScalar(1.05); co.userData.dau.rotation.x = 0.35; co.userData.ham.rotation.x = 0.12; g.add(co); return g;
}

/* ---------- Chuồng gỗ ---------- */
/** Rào gỗ nửa vòng phía trước, rơm lót nền, xô nước. Bán kính theo luật (NGUA.r). */
export function makeChuong(v = 3, r = 1.2) {
  const g = new THREE.Group(), D = detail(), k = new Kit(v, { gloss: 0.12, ink: 0.022 }), GO = ['#a86a3a', '#96592e', '#b97a46'], n = 7, P = Array.from({ length: n }, (_, i) => { const a = -1.75 + i / (n - 1) * 3.5; return [Math.sin(a) * r, Math.cos(a) * r, a]; });
  k.add(tube(r * 1.02, r * 1.08, 0.07, 36), '#d9a648', 0, 0.03, 0, { ink: 0 }); P.forEach(([x, z, a], i) => { k.add(tube(0.085, 0.105, 0.94 + (i % 2) * 0.1, 12), GO[i % 3], x, 0.47, z, { rz: (noise(i) - 0.5) * 0.12 }).add(ball(0.1, 12), GO[(i + 1) % 3], x, 0.98 + (i % 2) * 0.05, z, { sy: 0.7 }); if (D > 1) for (const y of [0.36, 0.76]) k.add(ring(0.115, 0.03, 12), '#e6c688', x, y, z, { rx: PI / 2 + 0.2, ink: 0 }); });
  for (let i = 0; i < n - 1; i++) { const [x0, z0] = P[i], [x1, z1] = P[i + 1], L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0); for (const [y, s] of [[0.38, 0], [0.78, 1]]) k.add(tube(0.062, 0.062, L + 0.24, 10), GO[(i + s) % 3], (x0 + x1) / 2, y + (noise(i + s) - 0.5) * 0.05, (z0 + z1) / 2, { rx: PI / 2, ry: a, rz: 0 }); }
  const s = [0, 20, 60, 120][D]; for (let i = 0; i < s; i++) { const a = noise(i) * TAU, q = Math.sqrt(noise(i + 50)) * r * 1.12; k.add(new THREE.BoxGeometry(0.02, 0.016, 0.26 + noise(i + 9) * 0.2), ['#f0c65a', '#dba93c', '#ffe08a'][i % 3], Math.sin(a) * q, 0.075 + noise(i + 3) * 0.03, Math.cos(a) * q, { ry: noise(i + 7) * PI, ink: 0 }); }
  k.add(lathe([[0, 0.06], [0.2, 0.06], [0.25, 0.38], [0.27, 0.38]], 20), '#8a5430', 1.45, 0, 0.5).add(ring(0.255, 0.024, 22), VANG, 1.45, 0.3, 0.5, { rx: PI / 2, ink: 0 }).add(tube(0.23, 0.23, 0.02, 20), '#8fe0ff', 1.45, 0.34, 0.5, { ink: 0 }); g.add(k.done()); return g;
}

/* ---------- Bó cỏ ---------- */
const RO = ['#f2c750', '#e0a934', '#ffe08c', '#c98f2a', '#f7d672'];
function coCot(v, R, dai, n, seed) {
  const k = new Kit(v, { gloss: 0.1, ink: 0.02 }); if (R > 0.12) k.add(horn([[-dai * 0.4, 0, 0], [0, 0, 0], [dai * 0.4, 0, 0]], (t) => R * (1.04 - 0.24 * Math.sin(t * PI)), 10, 14), '#e3ae3c');
  for (let i = 0; i < n; i++) { const a = i * 2.4 + seed, q = R * (R > 0.12 ? (i % 3 ? 0.95 + noise(i + seed) * 0.09 : 0.15 + noise(i + seed) * 0.7) : 0.2 + noise(i + seed) * 0.8), l = dai * ((R > 0.12 && i % 3 === 0 ? 1.0 : 0.82) + noise(i + seed + 7) * 0.3), y = Math.sin(a) * q, z = Math.cos(a) * q, w = (R > 0.12 ? 0.012 : 0.015) + noise(i + 3) * 0.009, x = (noise(i + seed + 5) - 0.5) * 0.12, e = 1.22 + noise(i + 11) * 0.34; k.add(horn([[x - l / 2, y * e, z * e], [x - l * 0.2, y, z], [x + l * 0.2, y, z], [x + l / 2, y * e, z * e]], () => w, 5, 4), RO[i % 5], 0, 0, 0, { ink: i % 5 ? 0 : 0.012 }); }
  if (R > 0.12) for (const x of [-0.2, 0.2]) k.add(ring(R * 1.06, 0.034, 26), '#c23a2c', x * dai / 0.95, 0, 0, { ry: PI / 2, sz: 1 }).add(ball(0.055, 10), '#e8503c', x * dai / 0.95, R * 0.75, R * 0.8, { ink: 0 }); else k.add(ring(0.085, 0.024, 14), '#c23a2c', 0, 0, 0, { ry: PI / 2, ink: 0 });
  return k.done();
}
/** Bó cỏ nằm ngang theo x. `den(k)` 1 là đầy, 0 là còn vài cọng. */
export function makeBoCo(v = 3) {
  const D = detail(), g = new THREE.Group(), l = [[0.29, 1.0, [0, 34, 80, 130][D]], [0.2, 0.92, [0, 22, 50, 84][D]], [0.09, 0.8, [0, 8, 13, 18][D]]].map(([R, L, n], i) => { const o = coCot(v, R, L, n, i * 17); g.add(o); return o; });
  g.den = (k) => { const n = k > 0.58 ? 0 : k > 0.22 ? 1 : 2; l.forEach((o, i) => { o.visible = i === n; }); const u = n === 0 ? (k - 0.58) / 0.42 : n === 1 ? (k - 0.22) / 0.36 : k / 0.22; g.scale.setScalar(0.86 + 0.14 * kep(u)); }; g.den(1); return g;
}
/** Cọng cỏ rơi dọc đường: bay ra, nằm trên băng rồi mờ dần. `roi(x, y, z, n)` thả n cọng ở (x, y, z). */
export function makeRoiCo(v = 3, cao = () => 0) {
  const N = [0, 24, 60, 110][detail()], m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.022, 0.03), new THREE.MeshLambertMaterial({ color: '#ffffff' }), N), d = new THREE.Object3D(), c = new THREE.Color(), p = Array.from({ length: N }, (_, i) => { m.setColorAt(i, c.set(RO[i % 5])); return { s: 99 }; }); let sau = 0; m.frustumCulled = false; m.castShadow = true;
  m.roi = (x, y, z, n = 1, manh = 1) => { for (let i = 0; i < n; i++) { const q = p[sau], r = sau + (p.lan = (p.lan ?? 0) + 1) * 0.37; sau = (sau + 1) % N; const a = noise(r) * TAU, l = (0.3 + noise(r + 5) * 0.9) * manh; Object.assign(q, { s: 0, x, y, z, vx: Math.cos(a) * l, vz: Math.sin(a) * l, vy: (0.8 + noise(r + 8) * 1.6) * manh, a: noise(r + 2) * PI, w: (noise(r + 3) - 0.5) * 14 }); } };
  m.don = () => p.forEach((q) => { q.s = 99; });
  m.tick = (dt) => { p.forEach((q, i) => { q.s += dt; if (q.s > 3.2) d.scale.setScalar(0.0001); else { q.vy -= 6.5 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const s = cao(q.x, q.z) + 0.03; if (q.y < s) { q.y = s; q.vx *= 0.82; q.vz *= 0.82; q.vy = 0; q.w *= 0.8; } q.a += q.w * dt; d.position.set(q.x, q.y, q.z); d.rotation.set(q.y > s + 0.02 ? q.a * 0.7 : 0, q.a, 0); d.scale.setScalar(q.s > 2.4 ? Math.max(0.0001, (3.2 - q.s) / 0.8) : 1); } d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.instanceMatrix.needsUpdate = true; }; m.tick(0); return m;
}

/* ---------- Máng cỏ ---------- */
/** Máng gỗ treo xích. Gốc ở đáy máng. `sang(k)` 0 là gỗ đỏ sẫm trống không, 1 là vàng rực đầy cỏ. */
export function makeMang(v = 3) {
  const D = detail(), g = new THREE.Group(), lam = (sang) => {
    const k = new Kit(v, { gloss: sang ? 0.75 : 0.25, ink: 0.026 }), A = sang ? '#ffbe2c' : '#8e2430', B = sang ? '#fff0a0' : '#c9862a', T = sang ? '#e8901a' : '#651726', W = 1.05, w = 0.78, H = 0.72;
    // lòng thuyền: đáy hẹp, miệng rộng, hai đầu cong vểnh
    k.add(plate((s) => { s.moveTo(-w, 0); s.lineTo(w, 0); s.quadraticCurveTo(W + 0.1, 0.25, W + 0.22, H + 0.2); s.quadraticCurveTo(W, H - 0.06, W - 0.25, H - 0.06); s.lineTo(-W + 0.25, H - 0.06); s.quadraticCurveTo(-W, H - 0.06, -W - 0.22, H + 0.2); s.quadraticCurveTo(-W - 0.1, 0.25, -w, 0); }, 0.1, 0.02, 10), A, 0, 0.06, 0.4, { rx: 0.16 }).add(plate((s) => { s.moveTo(-w, 0); s.lineTo(w, 0); s.quadraticCurveTo(W + 0.1, 0.25, W + 0.22, H + 0.2); s.quadraticCurveTo(W, H - 0.06, W - 0.25, H - 0.06); s.lineTo(-W + 0.25, H - 0.06); s.quadraticCurveTo(-W, H - 0.06, -W - 0.22, H + 0.2); s.quadraticCurveTo(-W - 0.1, 0.25, -w, 0); }, 0.1, 0.02, 10), T, 0, 0.06, -0.4, { rx: -0.16 });
    k.add(box(w * 2 + 0.14, 0.1, 0.86, 0.04), T, 0, 0.05, 0); k.two((d) => k.add(box(0.1, H + 0.1, 0.92, 0.04), A, d * (W - 0.06), 0.42, 0, { rz: -d * 0.24 }).add(horn([[d * (W + 0.1), H + 0.1, 0.46], [d * (W + 0.34), H + 0.4, 0.46], [d * (W + 0.14), H + 0.56, 0.46], [d * (W + 0.06), H + 0.38, 0.46]], (t) => 0.07 * (1 - t * 0.55), 12, 8), B, 0, 0, 0).add(box(0.24, 0.16, 0.7, 0.05), B, d * 0.62, -0.04, 0));
    k.add(box(W * 1.72, 0.09, 0.1, 0.03), B, 0, H + 0.0, 0.52, { ink: 0 }).add(box(w * 2.02, 0.08, 0.08, 0.03), B, 0, 0.14, 0.46, { ink: 0 }); if (D > 1) { for (const [x, d] of [[-0.42, 1], [0.42, -1]]) k.add(ring(0.15, 0.032, 18, PI * 1.55), B, x, 0.42, 0.53, { rz: d > 0 ? 0.3 : 2.4, rx: 0.16, ink: 0 }).add(ring(0.07, 0.026, 12), B, x + d * 0.22, 0.36, 0.52, { rx: 0.16, ink: 0 }); k.add(tube(0.13, 0.13, 0.06, 18), sang ? '#ff5a3a' : '#e0a02e', 0, 0.42, 0.53, { rx: PI / 2 + 0.16 }); }
    const o = k.done(); return o;
  };
  const toi = lam(false), sang = lam(true), co = new THREE.Group(), c = new Kit(v, { gloss: 0.1, ink: 0.02 }); c.add(ball(0.78, 20), '#f0c04a', 0, 0.62, 0, { sy: 0.42, sz: 0.56, ink: 0 }); for (let i = 0; i < [0, 34, 60, 96][D]; i++) { const x = (noise(i) - 0.5) * 1.7, z = (noise(i + 30) - 0.5) * 0.74, y = 0.68 + (1 - Math.abs(x) / 0.95) * 0.24; c.add(horn([[x - 0.26, y - 0.04, z], [x, y + noise(i + 4) * 0.14, z + 0.05], [x + 0.26, y + (noise(i + 8) - 0.6) * 0.3, z + (noise(i + 6) - 0.3) * 0.3]], () => 0.022, 4, 5), RO[i % 5], 0, 0, 0, { ink: i % 5 ? 0 : undefined, ry: 0 }); } for (const x of [-0.36, 0.36]) c.add(ring(0.47, 0.05, 24, PI), '#fff3d6', x, 0.55, 0, { ry: PI / 2, sy: 0.92 }); co.add(c.done()); g.add(toi, sang, co);
  const quang = halo('#ffd24a', 3.6, 0.7); quang.position.set(0, 0.75, 0.5); g.add(quang); let K = -1; g.sang = (k) => { sang.visible = k > 0.5; toi.visible = !sang.visible; co.visible = k > 0.02; const s = k < 1 ? muot(k) * (1 + Math.sin(k * PI) * 0.25) : 1; co.scale.setScalar(Math.max(0.01, s)); co.position.y = (1 - k) * -0.3; quang.material.opacity = 0.62 * k; K = k; }; g.tick = (t) => { if (K > 0) quang.material.opacity = K * (0.55 + Math.sin(t * 3) * 0.1); }; g.sang(0); return g;
}
/** Xích vàng nối hai điểm, tính theo nhóm cha. */
export function xich(k, a, b, trung = 0.2, s = 1) { const n = [0, 7, 12, 17][detail()], P = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * PI) * trung, a[2] + (b[2] - a[2]) * u], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), ry = Math.atan2(-(b[2] - a[2]), b[0] - a[0]), rz = Math.asin((b[1] - a[1]) / L); for (let i = 0; i <= n; i++) k.add(ring(0.078 * s, 0.026 * s, 12), i % 2 ? VANG : VANG2, ...P(i / n), { ry, rz, rx: i % 2 ? PI / 2 : 0, sx: 1.45, ink: i % 2 ? 0 : undefined }); }

/* ---------- Vòng sáng, mũi tên ---------- */
const anhMan = () => drawn(64, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,220,110,0)'); g.addColorStop(0.55, 'rgba(255,214,90,.42)'); g.addColorStop(1, 'rgba(255,246,190,1)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
/** Vòng sáng dưới máng: màn sáng dựng đứng và vệt sáng trên băng. `den(k)` sáng dần. */
export function makeVongSang(v = 3, r = 1.15) {
  const g = new THREE.Group(), M = (o) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, ...o }), man = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.95, 48, 1, true).translate(0, 0.475, 0), M({ map: anhMan(), color: '#ffe9a0' })), nen = new THREE.Mesh(new THREE.CircleGeometry(r * 1.02, 48).rotateX(-PI / 2), M({ map: drawn(256, 256, (c) => { const q = c.createRadialGradient(128, 128, 20, 128, 128, 126); q.addColorStop(0, 'rgba(255,232,140,.55)'); q.addColorStop(0.72, 'rgba(255,205,80,.62)'); q.addColorStop(0.9, 'rgba(255,246,190,1)'); q.addColorStop(1, 'rgba(255,190,60,.0)'); c.fillStyle = q; c.fillRect(0, 0, 256, 256); }), polygonOffset: true, polygonOffsetFactor: -4 })), tan = Array.from({ length: [0, 4, 8, 14][detail()] }, (_, i) => { const s = halo(i % 2 ? '#ffe27a' : '#ffffff', 0.2, 0.9); g.add(s); return s; }); nen.position.y = 0.03; nen.renderOrder = 2; man.renderOrder = 3; g.add(nen, man); let K = 1;
  g.den = (k) => { K = k; g.visible = k > 0.01; man.scale.set(1, Math.max(0.01, k), 1); nen.scale.setScalar(Math.max(0.01, 0.6 + k * 0.4)); }; g.tick = (t) => { if (!g.visible) return; man.material.opacity = K * (0.82 + Math.sin(t * 4) * 0.14); nen.material.opacity = K * 0.95; tan.forEach((s, i) => { const u = (t * (0.4 + noise(i) * 0.3) + noise(i + 7)) % 1, a = i * 2.4 + t * 0.3; s.position.set(Math.cos(a) * r * 0.9, u * 1.5, Math.sin(a) * r * 0.9); s.material.opacity = Math.sin(u * PI) * K; }); }; g.den(1); g.tick(0.4); return g;
}
/** Mũi tên xanh lá nhún nhảy, chỉ chỗ cần tới. */
export function makeMuiTen(v = 3) { const g = new THREE.Group(), o = new Kit(v, { gloss: 0.6, ink: 0.05 }).add(plate((s) => { s.moveTo(0, -0.46); s.lineTo(0.42, 0.02); s.lineTo(0.19, 0.02); s.lineTo(0.19, 0.46); s.lineTo(-0.19, 0.46); s.lineTo(-0.19, 0.02); s.lineTo(-0.42, 0.02); }, 0.16, 0.05, 6), '#4fd43a', 0, 0, 0, { even: 1 }).done(); g.add(o); g.tick = (t) => { o.position.y = Math.abs(Math.sin(t * 4)) * 0.28; }; return g; }
