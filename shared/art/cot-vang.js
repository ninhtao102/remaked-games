// Trò 4 của Baby Mango: cột Như Ý, ụ cát có lỗ, ánh sáng phun từ lỗ cột, bốn món đồ dưới cột, và các dáng ôm cột, kéo, khoe đồ, mệt lả.
// Trang duyệt và game dùng chung. Mọi thứ nhận thời gian từ ngoài nên đặt đúng khung hình nào cũng được.
import { THREE, Kit, PI, TAU, noise, detail, ball, box, tube, ring, horn, curve, lathe, petal, gem, toon, drawn } from './ve.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), kep = (v) => Math.max(0, Math.min(1, v)), em = (u) => { u = kep(u); return u * u * (3 - 2 * u); };
const VANG = '#f6b82e', VANG2 = '#ffd964', SAM = '#c98312', DO = '#d8301f';
/** ho: lúc đầu cột đã ló lên bấy nhiêu. dai: kéo hết thì lên thêm bấy nhiêu. diem: cả cột là bao nhiêu điểm. dau: từ điểm này trở đi là đầu vàng dưới. r: bán kính. */
export const COT = { ho: 1.05, dai: 4.5, diem: 1280, dau: 1080, r: 0.3 };
/** Đang kéo được `cao` điểm thì đỉnh cột ở đâu so với mặt đất. */
export const dinhCot = (cao) => COT.ho + cao / COT.diem * COT.dai;

/* ---------- Cột Như Ý ---------- */
const DAI = COT.ho + COT.dai, tai = (diem) => -(COT.ho + diem / COT.diem * COT.dai); // chỗ của một mốc điểm trên cột, tính từ đỉnh xuống
const anhThan = () => drawn(512, 2048, (c, W, H) => {
  const y0 = -0.42, y1 = tai(COT.dau), Y = (y) => (y0 - y) / (y0 - y1) * H, g = c.createLinearGradient(0, 0, W, 0); for (const [u, m] of [[0, '#8e1713'], [0.3, '#c9281c'], [0.5, '#e8432c'], [0.7, '#c9281c'], [1, '#8e1713']]) g.addColorStop(u, m); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.globalAlpha = 0.12; for (let i = 0; i < 120; i++) { c.fillStyle = i % 2 ? '#ff8a5a' : '#6d0f10'; c.fillRect(noise(i) * W, noise(i + 40) * H, 2 + noise(i + 9) * 4, 60 + noise(i + 3) * 260); } c.globalAlpha = 1; c.lineCap = 'round';
  const may = (x, y, s, d) => { for (const [m, w] of [['#8a4a08', 13], [VANG2, 7]]) { c.strokeStyle = m; c.lineWidth = w * s; c.beginPath(); for (let i = 0; i <= 26; i++) { const u = i / 26, a = -PI / 2 + u * TAU * 1.25, q = 30 * s * (1 - u * 0.78); c.lineTo(x + Math.cos(a) * q * d, y + Math.sin(a) * q); } c.moveTo(x, y - 30 * s); c.quadraticCurveTo(x - 44 * s * d, y - 40 * s, x - 74 * s * d, y - 14 * s); c.stroke(); } };
  for (let i = 0; i < 26; i++) { const x = (i * 197) % W, y = 40 + i * H / 26; if (Math.abs(x - W / 2) > 95) may(x, y, 0.8 + noise(i) * 0.35, i % 2 ? 1 : -1); }
  for (let d = 0; d <= COT.dau; d += 100) { const y = Y(tai(d)), to = d % 200 === 0; if (y < 12) continue; c.fillStyle = '#7a3c06'; c.fillRect(0, y - (to ? 13 : 5), W, to ? 26 : 10); c.fillStyle = VANG2; c.fillRect(0, y - (to ? 8 : 3), W, to ? 16 : 6); if (!to || !d) continue;
    c.save(); c.translate(W / 2, y); c.scale(0.72, 1.2); c.fillStyle = '#7a3c06'; c.beginPath(); c.roundRect(-88, -48, 176, 96, 42); c.fill(); const q = c.createLinearGradient(0, -42, 0, 42); q.addColorStop(0, '#fff1a8'); q.addColorStop(1, '#f0a826'); c.fillStyle = q; c.beginPath(); c.roundRect(-80, -40, 160, 80, 36); c.fill(); c.font = '800 74px Baloo,system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#8c1a12'; c.fillText(String(d), 0, 6); c.restore(); }
});
/** Hai đầu bọc vàng: vòng dày, viền răng cưa, ngọc đỏ. y tăng về phía đầu cột (lat = -1 là đầu dưới). */
function dauVang(k, y, dai, lat) {
  const R = COT.r, D = detail(), Y = (a) => y + a * lat; k.add(lathe([[0, 0], [R * 1.2, 0], [R * 1.28, 0.05], [R * 1.24, dai * 0.5], [R * 1.3, dai - 0.1], [R * 1.16, dai - 0.02], [R * 0.7, dai + 0.03], [0, dai + 0.04]].map(([r, a]) => [r, Y(a)]), 34), VANG).add(ring(R * 1.27, 0.052, 40), VANG2, 0, Y(0.05), 0, { rx: PI / 2 }).add(ring(R * 1.27, 0.05, 40), VANG2, 0, Y(dai - 0.1), 0, { rx: PI / 2 });
  if (D > 1) for (let i = 0; i < 8; i++) { const a = i * TAU / 8; i % 2 ? k.add(ring(0.075, 0.018, 14), SAM, Math.sin(a) * R * 1.27, Y(dai * 0.5), Math.cos(a) * R * 1.27, { ry: a, ink: 0 }) : k.add(ball(0.058, 12), '#ff4a3a', Math.sin(a) * R * 1.26, Y(dai * 0.5), Math.cos(a) * R * 1.26, { sz: 0.6 }); }
}
/** Cột Như Ý. `root.len(cao)` đặt theo số điểm đã kéo được, gốc của root là miệng lỗ. */
export function makeCot(v = 3) {
  const root = new THREE.Group(), cot = new THREE.Group(), D = detail(), k = new Kit(v, { gloss: 0.95, ink: 0.022 }), y0 = -0.42, y1 = tai(COT.dau); root.add(cot); root.cot = cot;
  const than = new THREE.Mesh(new THREE.CylinderGeometry(COT.r, COT.r, y0 - y1, [8, 14, 24, 40][D], 1, true, -PI, TAU).translate(0, (y0 + y1) / 2, 0), toon({ v, gloss: 0.8, map: anhThan() })); than.castShadow = than.receiveShadow = true; cot.add(than);
  dauVang(k, -0.44, 0.42, 1); dauVang(k, y1 + 0.02, DAI + y1 - 0.02, -1); k.add(lathe([[0, 0], [0.2, 0], [0.24, 0.05], [0.14, 0.1], [0.17, 0.2], [0.1, 0.3], [0, 0.34]], 24), VANG2, 0, 0, 0); if (D > 1) for (let i = 0; i < 6; i++) k.add(petal(0.22, 0.17, 0.35, 0.3, 0.02, 3, 5), VANG, Math.sin(i * TAU / 6) * 0.14, 0.02, Math.cos(i * TAU / 6) * 0.14, { ry: i * TAU / 6, rx: 0.55, ink: 0 });
  if (D > 1) { // rồng vàng quấn quanh thân, đầu rồng ở trên
    const n = 60, buoc = 400 / COT.diem * COT.dai, tu = tai(100) + 0.3, den = y1 + 0.2, goc = (y) => -(y - tai(100)) / buoc * TAU, r = COT.r + 0.05, P = Array.from({ length: n + 1 }, (_, i) => { const y = tu + (den - tu) * i / n, a = goc(y); return [Math.sin(a) * r, y, Math.cos(a) * r]; }); // vòng qua mặt trước ở mốc 100, 500, 900 nên không che số nào
    k.add(horn(P, (t) => 0.092 * Math.min(1, 0.6 + t * 6) * (1 - t * 0.85), 130, 9), VANG, 0, 0, 0); const [x, y, z] = P[0], a = goc(tu), dau = (dx, dy, dz) => [x * 1.16 + Math.cos(a) * dx + Math.sin(a) * dz, y + dy, z * 1.16 - Math.sin(a) * dx + Math.cos(a) * dz]; // đầu rồng ngóc lên, nhìn ra trước
    k.add(ball(0.135, 18), VANG2, ...dau(0, 0.07, 0.02), { sy: 0.88 }).add(ball(0.09, 14), VANG2, ...dau(-0.1, 0.045, 0.05), { sy: 0.8 }).add(ball(0.026, 8), DO, ...dau(-0.17, 0.07, 0.07), { ink: 0 }).add(ball(0.04, 10), '#fff', ...dau(-0.03, 0.12, 0.12), { ink: 0 }).add(ball(0.021, 8), '#2b1420', ...dau(-0.04, 0.12, 0.153), { ink: 0 });
    for (const [d, e] of [[0.02, 0.06], [0.1, 0.0]]) k.add(horn([dau(d, 0.15, e), dau(d + 0.05, 0.26, e), dau(d + 0.14, 0.31, e)], (t) => 0.032 * (1 - t * 0.9), 7, 7), '#fff0b0', 0, 0, 0, { ink: 0 }); k.add(horn([dau(-0.15, 0.03, 0.06), dau(-0.24, 0.0, 0.08), dau(-0.27, 0.09, 0.08)], (t) => 0.015 * (1 - t * 0.8), 7, 5), '#ff7a3a', 0, 0, 0, { ink: 0 }); for (let i = 0; i < 4; i++) k.add(petal(0.15, 0.1, 0.4, 0.2, 0.02, 3, 4), '#ff8a3a', ...dau(0.1, 0.06 + (i - 1.5) * 0.06, 0.02), { rz: -1.2 - (i - 1.5) * 0.35, ry: a, ink: 0 });
  }
  cot.add(k.done()); root.len = (cao, rung = 0) => { cot.position.set(rung * 0.03, dinhCot(cao), 0); cot.rotation.set(0, 0, rung * 0.03); cot.scale.setScalar(1); cot.visible = true; };
  /** Bật khỏi lỗ: bay lên, xoay, teo lại thành món đồ. u 0..1. */
  root.bat = (u) => { const q = em(u); cot.visible = u < 0.94; cot.position.set(q * 0.35, dinhCot(COT.diem) + Math.sin(kep(u * 1.15) * PI) * 0.7 - q * 3.1, q * 0.3); cot.rotation.set(0, u * 14, -q * 0.5); cot.scale.setScalar(1 - q * 0.86); }; root.len(0); return root;
}

/* ---------- Ụ cát, ánh sáng, bong bóng ---------- */
export function makeUCat(v = 3, so = 0) {
  const k = new Kit(v, { gloss: 0.05, ink: 0.02 }), D = detail(); const g = lathe([[1.36, -0.31], [1.34, -0.02], [1.2, 0.015], [0.85, 0.09], [0.56, 0.2], [0.42, 0.24], [0.35, 0.16], [0.34, -0.3]], 40), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), r = Math.hypot(x, z); if (r > 0.4) { const f = 1 + 0.07 * Math.sin(Math.atan2(x, z) * 5 + so); a.setX(i, x * f); a.setZ(i, z * f); } } g.computeVertexNormals(); k.add(g, '#ecd39a', 0, 0, 0, { ink: 0 }); k.add(ring(0.385, 0.05, 34), '#d9b56c', 0, 0.215, 0, { rx: PI / 2 });
  if (D > 1) for (let i = 0; i < 7; i++) { const q = i * 0.9 + so, r = 0.75 + noise(i + so) * 0.4; i % 3 ? k.add(ball(0.05 + noise(i) * 0.05, 9), ['#fff4dc', '#e6a98c', '#a9c4c0'][i % 3], Math.sin(q) * r, 0.1, Math.cos(q) * r, { sy: 0.6 }) : k.add(horn([[0, 0, 0], [0.02, 0.05, 0.05], [0.0, 0.06, 0.12]], (t) => 0.075 * (1 - t * 0.9), 6, 8), '#ffb7a0', Math.sin(q) * r, 0.1, Math.cos(q) * r, { ry: q }); }
  return k.done();
}
const tia = () => drawn(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, h, 0, 0); g.addColorStop(0, 'rgba(255,244,190,.95)'); g.addColorStop(0.35, 'rgba(255,190,80,.55)'); g.addColorStop(1, 'rgba(255,150,40,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(0,0,0,${0.2 + noise(i) * 0.5})`; c.fillRect(i * 7 + noise(i + 5) * 5, 0, 2 + noise(i + 8) * 4, h); } });
const bot = () => drawn(64, 64, (c) => { const g = c.createRadialGradient(26, 24, 3, 32, 32, 29); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.3, 'rgba(225,248,255,.28)'); g.addColorStop(0.8, 'rgba(200,240,255,.35)'); g.addColorStop(0.95, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
/** Ánh vàng và nước xoáy phun lên quanh cột. `den(k)` 0..1 theo độ cao đã kéo; `tick(dt, nay)`, nay 0..1 là vừa kéo một cái. */
export function makePhun(v = 3, so = 0) {
  const g = new THREE.Group(), D = detail(), map = tia(), M = (o) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, opacity: o }), non = [[0.36, 0.62, 1, 0.8], [0.4, 1.0, 0.72, 0.5]].map(([a, b, h, o]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(b, a, 1, 28, 1, true).translate(0, 0.5, 0), M(o)); m.renderOrder = 3; g.add(m); return [m, h, o]; }), quang = new THREE.Mesh(new THREE.CircleGeometry(1.5, 36).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: drawn(128, 128, (c) => { const q = c.createRadialGradient(64, 64, 8, 64, 64, 63); q.addColorStop(0, 'rgba(255,220,120,.95)'); q.addColorStop(0.4, 'rgba(255,170,60,.45)'); q.addColorStop(1, 'rgba(255,150,40,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); }) })); quang.position.y = 0.27; quang.renderOrder = 2; g.add(quang);
  const xoay = [0, 1, 2].slice(0, [0, 1, 2, 3][D]).map((i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.032, 6, 34, PI * 1.35).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: i % 2 ? '#fff3c4' : '#bff3ff', transparent: true, depthWrite: false })); g.add(m); return m; }), B = bot(), bb = Array.from({ length: [0, 5, 9, 14][D] }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: B, transparent: true, depthWrite: false })); s.renderOrder = 5; g.add(s); return s; }); let T = so * 1.7, K = 0, nay0 = 0;
  g.den = (k) => { K = kep(k); }; g.tick = (dt, nay = 0) => { T += dt; nay0 = Math.max(nay, nay0 - dt * 2.4); const k = 0.18 + K * 0.82, s = k * (1 + nay0 * 0.35); non.forEach(([m, h, o], i) => { m.scale.set(0.75 + s * 0.5, s * h * 3.4 * (1 + Math.sin(T * 7 + i) * 0.05), 0.75 + s * 0.5); m.position.y = 0.2; m.rotation.y = T * (i ? -0.9 : 1.3); m.material.opacity = o * (0.35 + s * 0.65); }); quang.scale.setScalar(0.5 + s * 0.7); quang.material.opacity = 0.35 + s * 0.6;
    xoay.forEach((m, i) => { const u = (T * (0.55 + K * 0.5) + i / xoay.length) % 1; m.position.y = 0.25 + u * (0.6 + s * 2); m.scale.set(0.75 + u * 0.8, 1, 0.75 + u * 0.8); m.rotation.y = T * 5 + i * 2; m.material.opacity = Math.sin(u * PI) * (0.3 + s * 0.6); }); bb.forEach((b, i) => { const u = (T * (0.32 + noise(i) * 0.35) + noise(i + 7)) % 1, r = 0.42 + noise(i + 3) * 0.35 + u * 0.35; b.visible = i < bb.length * (0.3 + s * 0.7); b.position.set(Math.sin(i * 2.4 + T * 1.6) * r, 0.25 + u * (1 + s * 3), Math.cos(i * 2.4 + T * 1.6) * r); b.scale.setScalar((0.1 + noise(i + 11) * 0.17) * Math.min(1, u * 6, (1 - u) * 6)); }); }; g.tick(0.5); return g;
}

/* ---------- Bốn món đồ dưới cột ---------- */
export const MON = [{ id: 'thut', ten: 'Cây thụt' }, { id: 'choi', ten: 'Cây chổi' }, { id: 'muoi', ten: 'Cái muôi' }, { id: 'keo', ten: 'Kẹo bông' }];
/** Món đồ cán vàng, tâm ở chỗ tay cầm, đầu món đồ hướng lên. */
export function makeMonCot(v = 3, id = 'thut') {
  const D = detail(), k = new Kit(v, { gloss: 0.8, ink: 0.018 }); k.add(tube(0.05, 0.05, 0.86, 16), id === 'keo' ? '#fff3e0' : DO, 0, 0.08, 0).add(lathe([[0, -0.4], [0.07, -0.4], [0.085, -0.36], [0.075, -0.22], [0.085, -0.18], [0.05, -0.17], [0, -0.17]], 18), VANG).add(ball(0.07, 14), VANG2, 0, -0.42, 0).add(ring(0.062, 0.02, 18), VANG2, 0, 0.42, 0, { rx: PI / 2 });
  if (id === 'thut') k.add(lathe([[0, 0.72], [0.06, 0.72], [0.1, 0.66], [0.22, 0.62], [0.3, 0.5], [0.33, 0.44], [0.33, 0.4], [0.27, 0.42], [0, 0.56]].map(([r, y]) => [r, 1.1 - y]), 32), '#ff6d52').add(ring(0.32, 0.03, 34), '#ffb09a', 0, 0.685, 0, { rx: PI / 2 });
  if (id === 'choi') { k.add(lathe([[0.05, 0.42], [0.13, 0.5], [0.17, 0.62], [0.14, 0.68], [0, 0.68]], 22), '#c98a3a'); const n = [0, 8, 14, 22][D]; for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt(i / n) * 0.15; k.add(horn([[Math.sin(a) * r, 0.62, Math.cos(a) * r], [Math.sin(a) * r * 1.7, 0.86, Math.cos(a) * r * 1.7], [Math.sin(a) * r * 2.3, 1.05 + noise(i) * 0.1, Math.cos(a) * r * 2.3]], (t) => 0.042 * (1 - t * 0.5), 4, 6), ['#f0c65a', '#e0ad3c', '#ffe08a'][i % 3], 0, 0, 0, { ink: i % 2 ? 0 : undefined }); } k.add(ring(0.165, 0.026, 26), DO, 0, 0.6, 0, { rx: PI / 2 }); }
  if (id === 'muoi') k.add(new THREE.SphereGeometry(0.29, [8, 14, 24, 34][D], 14, 0, TAU, PI * 0.42, PI * 0.58), '#dfe7ee', 0, 0.72, 0.12, { rx: 0.35 }).add(ring(0.284, 0.026, 34), '#ffffff', 0, 0.8, 0.15, { rx: PI / 2 + 0.35 }).add(new THREE.CircleGeometry(0.262, 30), '#f0a24a', 0, 0.755, 0.135, { rx: -PI / 2 + 0.35, ink: 0 }).add(ball(0.055, 10), '#5fae3e', 0.08, 0.8, 0.16, { ink: 0, sy: 0.5 }).add(ball(0.05, 10), '#e8432c', -0.09, 0.79, 0.12, { ink: 0, sy: 0.5 });
  if (id === 'keo') { for (const [x, y, z, r, m] of [[0, 0.72, 0, 0.27, '#ffb3dc'], [-0.17, 0.62, 0.05, 0.18, '#ff9bd0'], [0.18, 0.64, 0.03, 0.19, '#ffc6e6'], [0.05, 0.93, 0, 0.2, '#ffc6e6'], [-0.1, 0.86, 0.08, 0.17, '#ffb3dc'], [0.02, 0.6, 0.15, 0.16, '#ffa6d6'], [-0.02, 1.08, 0.02, 0.11, '#ffd9ef']]) k.add(ball(r, 18), m, x, y, z); if (D > 1) for (const [x, y, z] of [[0.12, 0.8, 0.22], [-0.14, 0.72, 0.21], [0, 0.98, 0.17]]) k.add(gem(0.028), '#fff', x, y, z, { ink: 0 }); }
  return k.done();
}

/* ---------- Dáng nhân vật ---------- */
const DOWN = V3(0, -1, 0), A = V3(), Q = V3();
/** Chỗ đứng so với lỗ cột, và góc quay về phía cột. Mặt vẫn thấy được từ ống kính. */
export const DUNG = { x: 0.92, z: 0.34, nga: -0.86 };
/**
 * Bọc một nhân vật (makeHero) thành bạn nhổ cột. Gốc của nhóm là miệng lỗ.
 * `dien(dt, { viec, u, dinh, mon })`. viec: nam (cúi ôm cột) | keo (u 0..1, rướn người) | cho (vừa kéo xong, thở) | bat (u, bật ngửa) | khoe (giơ món đồ) | met | mung. dinh: đỉnh cột ở đâu.
 */
export function makeBanCot(v, h, hv, so = 0) {
  const root = new THREE.Group(), xoay = new THREE.Group(), g = new THREE.Group(), { head, armL, armR } = h.parts, tay = [armL, armR], vai = tay.map((a) => a.position.clone()), giu = armR.children.slice(1), quan = hv === 4, mon = new THREE.Group(), kho = MON.map((m) => { const o = makeMonCot(v, m.id); o.visible = false; mon.add(o); return o; }); root.add(xoay); xoay.add(g); g.add(h, mon); let T = so * 1.3;
  const kg = new Kit(v, { gloss: 0.8, ink: 0.01 }).add(lathe([[0, 0.1], [0.022, 0.05], [0.036, 0], [0.026, -0.035], [0, -0.045]], 12), '#bfeeff'), giot = Array.from({ length: 4 }, (_, i) => { const o = i ? null : kg.done({ shadow: false }); return o; }); const mo = giot[0], ds = [mo, mo.clone(), mo.clone(), mo.clone()]; root.add(...ds);
  const dat = (i, x, y, z) => { const a = tay[i]; if (quan) { a.position.set(x, y, z); a.scale.setScalar(1); return; } A.set(x, y, z).sub(vai[i]); a.scale.y = Math.max(0.9, A.length() / 0.36); a.quaternion.setFromUnitVectors(DOWN, A.normalize()); };
  /** Đặt tay vào một điểm tính theo miệng lỗ, dù người đang nghiêng hay xoay. */
  const cham = (i, x, y, z) => { xoay.updateMatrix(); g.updateMatrix(); Q.set(x, y, z).applyMatrix4(xoay.matrix.clone().multiply(g.matrix).invert()); dat(i, Q.x, Q.y, Q.z); };
  root.h = h; root.dien = (dt, { viec = 'nam', u = 0, dinh = 1.05, mon: m = so % 4 } = {}) => {
    T += dt; let mood = 'thuong', ngua = 0; const r = COT.r + (quan ? 0.13 : 0.06); xoay.position.set(DUNG.x, 0, DUNG.z); xoay.rotation.y = DUNG.nga; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1); mon.visible = viec === 'bat' || viec === 'khoe'; kho.forEach((o, i) => { o.visible = i === m; });
    h.pose(dt || 0.001, viec === 'mung' ? { cheer: true } : {}); if (!quan) for (const a of tay) a.scale.y = 1; for (const o of giu) o.visible = viec === 'mung' || viec === 'met'; ds.forEach((o) => { o.visible = false; });
    const nghieng = (a) => { g.rotation.x = a; g.position.y += Math.abs(Math.sin(a)) * (quan ? 0.6 : 0.22); }; // nghiêng thì nhấc lên, đế và giày không chìm xuống sàn
    const om = (y, lech = 0.2) => { y = Math.min(y, dinh - 0.12); cham(0, 0.16, y + lech * 0.5, r); cham(1, r * 0.96, y - lech * 0.5, 0.1); };
    if (viec === 'nam') { const w = Math.sin(T * 9) * 0.012; g.scale.set(1.05, 0.86 + w, 1.05); g.position.z = -0.1; nghieng(0.34); om(0.62); mood = 'quyet'; ngua = 0.24; }
    if (viec === 'keo') { const q = em(u / 0.7), n = Math.sin(kep(u) * PI); g.scale.set(1.05 - q * 0.11, 0.86 + q * 0.24, 1.05 - q * 0.11); g.position.set(0, n * 0.2, -0.1 - q * 0.12); nghieng(0.34 - q * 0.62); om(0.62 + q * 0.98, 0.2 + q * 0.06); mood = 'quyet'; ngua = 0.24 - q * 0.1; giotBay(u); }
    if (viec === 'cho') { const q = 1 - em(u); g.scale.set(1, 0.97 + Math.sin(T * 8) * 0.02, 1); nghieng(0.1 - q * 0.38); om(1.0 + q * 0.6); mood = 'thuong'; }
    if (viec === 'bat') { const q = em(u / 0.45), n = Math.sin(kep(u / 0.75) * PI), l = Math.sin(kep((u - 0.45) / 0.55) * PI * 3) * (1 - u) * 0.12; g.position.set(0, n * 0.55, -q * 0.75); nghieng(-q * 0.62 + l); g.scale.set(1 + l, 1 - l, 1 + l); mood = 'ngac'; mon.position.set(-0.3, 0.68, 0.84); mon.rotation.set(0.45, 0, 0.85 + Math.sin(u * 20) * 0.2 * (1 - u)); mon.scale.setScalar(0.4 + 0.6 * q); dat(1, -0.08, 0.5, 0.76); dat(0, -0.38, 0.76, 0.76); }
    if (viec === 'khoe') { const w = Math.abs(Math.sin(T * 4.6)); xoay.rotation.y = -0.22; g.position.y = w * 0.16; g.rotation.z = Math.sin(T * 4.6) * 0.06; mood = 'vui'; const X = 0.86, Y = 1.62; dat(1, X, Y, 0.28); dat(0, -0.82, 1.42 + w * 0.2, 0.2); mon.position.set(X + 0.02, Y + 0.1, 0.34); mon.rotation.set(0.1, 0.3, -0.16 + Math.sin(T * 4.6) * 0.1); mon.scale.setScalar(1.05); }
    if (viec === 'met') { const w = Math.sin(T * 3.4); xoay.rotation.y = -0.35; g.scale.set(1.07 + w * 0.02, 0.84 - w * 0.025, 1.07); nghieng(0.2); mood = 'buon'; dat(0, -0.6, 0.5, 0.36); dat(1, 0.6, 0.5, 0.36); ngua = -0.1; ds.forEach((o, i) => { const q = (T * 0.8 + i * 0.25) % 1; o.visible = true; o.position.set(DUNG.x + (i % 2 ? 0.5 : -0.5) * (1 + q * 0.4), 1.75 + Math.sin(q * PI) * 0.22 - q * 0.6, DUNG.z + 0.25); o.scale.setScalar(1.5); }); }
    if (viec === 'mung') { mood = 'vui'; xoay.rotation.y = -0.2; }
    h.mood?.(mood); if (ngua) head.rotation.x = -ngua;
  };
  function giotBay(u) { if (u < 0.15 || u > 0.95) return; ds.forEach((o, i) => { const q = (u - 0.15) / 0.8; o.visible = true; o.position.set(DUNG.x + (i - 1.5) * (0.28 + q * 0.4), 1.95 + Math.sin(q * PI * 0.8) * 0.5, DUNG.z + 0.2); o.rotation.z = -(i - 1.5) * 0.6; o.scale.setScalar(1.7 * (1 - q * 0.5)); }); }
  root.dien(0.001, {}); return root;
}

/** Một chỗ nhổ cột: ụ cát, cột, ánh sáng, bạn chơi (makeBanCot, có thể không có). */
export function makeLan(v, so = 0, { x = 0, ban = null } = {}) { const g = new THREE.Group(), o = { g, cot: makeCot(v), phun: makePhun(v, so), ban }; g.add(makeUCat(v, so), o.cot, o.phun); if (ban) g.add(ban); g.position.x = x; return o; }
/** Bày một chỗ theo luật. e: { cao, luc, xong }, t: đồng hồ của trận, mon: món đồ dưới cột, het: trận đã xong. */
export function datLan(l, e, t, dt, { mon = 0, het = false } = {}) {
  const s = t - e.luc; if (e.xong != null) { const u = Math.min(1, (t - e.xong) / 1.25); l.cot.bat(u); l.phun.den(Math.max(0.15, 1 - u)); l.phun.tick(dt, 0); l.ban?.dien(dt, u < 1 ? { viec: 'bat', u, mon } : { viec: 'khoe', mon }); return; }
  l.cot.len(e.cao, s < 0.4 ? Math.sin(s * 60) * (1 - s / 0.4) : 0); l.phun.den(e.cao / COT.diem); l.phun.tick(dt, s < 0.1 ? 1 : 0); l.ban?.dien(dt, het ? { viec: 'met' } : { viec: s < 0.42 ? 'keo' : s < 0.62 ? 'cho' : 'nam', u: s < 0.42 ? s / 0.42 : (s - 0.42) / 0.2, dinh: dinhCot(e.cao) });
}
