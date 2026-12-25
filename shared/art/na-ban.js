// Trò 2 của Baby Mango: ná gỗ, dây thừng, miếng da, cây thụt, nhân vật nằm ná và cú rơi xuống hồ.
// Mỗi ná là một nhóm đặt ở chân ná. `den(chế độ, giây)` nhảy tới đúng lúc đó, `tick` chạy tiếp, nên trang duyệt và game dùng chung.
import { THREE, Kit, PI, TAU, noise, detail, ball, dome, box, tube, ring, horn, curve, lathe, toon, inkMat, drawn } from './ve.js';
import { makeHero } from './heroes.js';

export const MAT_NUOC = -0.35;
/** Bốn chỗ: chân ná đứng ở x, cây thụt cắm ở `cam` [x, z]. Ná 2 và 4 cao hơn, kéo ra gần màn hình hơn. */
export const CHO_NA = [{ x: -3, cao: false, cam: [-3.75, 2.5] }, { x: -1, cao: true, cam: [-1.4, 3.35] }, { x: 1, cao: false, cam: [1.35, 2.5] }, { x: 3, cao: true, cam: [3.95, 3.3] }];
const LOE = 0.35, VUT = 0.12, ROI = 0.62, NGA = 0.92, TAM = [0, 0.8, 0.64], TAM_CAO = 1.14; // TAM: chỗ hai tay nắm, tính theo người

/* ---------- Dây thừng: ống cong cập nhật được ---------- */
let mapDay; const anhDay = () => { mapDay ??= drawn(64, 32, (c) => { c.fillStyle = '#c99a52'; c.fillRect(0, 0, 64, 32); for (let i = -1; i < 3; i++) { c.strokeStyle = '#7d5526'; c.lineWidth = 5; c.beginPath(); c.moveTo(i * 32, 32); c.lineTo(i * 32 + 32, 0); c.stroke(); c.strokeStyle = '#ecc884'; c.lineWidth = 5; c.beginPath(); c.moveTo(i * 32 + 12, 32); c.lineTo(i * 32 + 44, 0); c.stroke(); } }); mapDay.wrapS = mapDay.wrapT = THREE.RepeatWrapping; mapDay.userData = { shared: true }; return mapDay; };
function dayThung(v, r = 0.045) {
  const D = detail(), n = [0, 4, 8, 12][D], m = [0, 4, 6, 8][D], g = new THREE.BufferGeometry(), N = (n + 1) * (m + 1), P = new Float32Array(N * 3), Q = new Float32Array(N * 3), U = new Float32Array(N * 2), id = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; id.push(a, a + 1, b, b, a + 1, b + 1); }
  g.setIndex(id); for (const [k, a, s] of [['position', P, 3], ['normal', Q, 3], ['uv', U, 2]]) g.setAttribute(k, new THREE.BufferAttribute(a, s));
  const o = new THREE.Group(), th = new THREE.Mesh(g, toon({ v, map: anhDay() })); th.castShadow = true; th.frustumCulled = false; o.add(th); if (D > 1) { const k = new THREE.Mesh(g, inkMat(0.014, '#3b2415')); k.frustumCulled = false; o.add(k); }
  const c = new THREE.Vector3(), t = new THREE.Vector3(), x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3(0, 0, 1), w = new THREE.Vector3(0, 1, 0), mid = new THREE.Vector3();
  o.set = (a, b, trung = 0) => { mid.lerpVectors(a, b, 0.5); mid.y -= trung; const L = a.distanceTo(b) + trung; for (let i = 0; i <= n; i++) { const u = i / n, e = 1 - u; c.set(0, 0, 0).addScaledVector(a, e * e).addScaledVector(mid, 2 * e * u).addScaledVector(b, u * u); t.set(0, 0, 0).addScaledVector(a, -e).addScaledVector(mid, e - u).addScaledVector(b, u).normalize(); x.crossVectors(Math.abs(t.z) > 0.9 ? w : z, t).normalize(); y.crossVectors(t, x);
    for (let j = 0; j <= m; j++) { const q = j / m * TAU, s = Math.sin(q), k = Math.cos(q), I = i * (m + 1) + j; Q[I * 3] = x.x * k + y.x * s; Q[I * 3 + 1] = x.y * k + y.y * s; Q[I * 3 + 2] = x.z * k + y.z * s; for (let d = 0; d < 3; d++) P[I * 3 + d] = [c.x, c.y, c.z][d] + Q[I * 3 + d] * r; U[I * 2] = u * L * 3.4; U[I * 2 + 1] = j / m; } } for (const k of ['position', 'normal', 'uv']) g.attributes[k].needsUpdate = true; };
  return o;
}

/* ---------- Ná và cây thụt ---------- */
const GO = '#8f5a34', DA_THUOC = '#7c4426';
/** Thân ná hình chữ Y. Đỉnh hai nhánh ở (±rong, cao). */
export function makeThanNa(v = 3, cao = false) {
  const D = detail(), h = cao ? 2.75 : 2.1, w = cao ? 0.95 : 0.74, q = h * 0.42, k = new Kit(v, { gloss: 0.16, ink: 0.022 }), R = cao ? 0.17 : 0.15;
  k.add(horn([[0, 0.02, 0], [0.02, q * 0.5, 0], [-0.01, q, 0], [0, q + 0.16, 0]], (t) => R * (1.12 - t * 0.12 + 0.05 * Math.sin(t * 19)), 14, 12), GO);
  k.two((d) => { const P = [[0, q - 0.02, 0], [d * w * 0.42, q + h * 0.09, 0], [d * w * 0.8, q + h * 0.27, 0.01], [d * w * 0.93, q + h * 0.44, 0], [d * w, h, 0]]; k.add(horn(P, (t) => R * (0.98 - t * 0.24 + 0.05 * Math.sin(t * 23 + d)), 20, 11), GO); k.add(tube(R * 0.8, R * 0.76, 0.1, 14), '#e3b46c', d * w, h + 0.02, 0).add(tube(R * 0.52, R * 0.52, 0.012, 12), '#c48d47', d * w, h + 0.074, 0, { ink: 0 }).add(tube(R * 0.24, R * 0.24, 0.014, 10), '#e9c284', d * w, h + 0.077, 0, { ink: 0 });
    for (let i = 0; i < 3; i++) k.add(ring(R * 0.86, 0.032, 16), i % 2 ? '#e0b56a' : '#c4934b', d * w * 0.985, h - 0.13 - i * 0.055, 0, { rx: PI / 2, ry: 0.1 * i, ink: i === 1 ? undefined : 0 }); });
  // vân gỗ, mắt gỗ, dây da quấn chạc ba, chân đế
  if (D > 1) { for (let i = 0; i < 7; i++) { const a = i * 0.9 - 1.6, y = 0.12 + noise(i) * q * 0.5; k.add(curve([[Math.sin(a) * R * 1.07, y, Math.cos(a) * R * 1.07], [Math.sin(a + 0.1) * R * 1.05, y + 0.18, Math.cos(a + 0.1) * R * 1.05], [Math.sin(a) * R * 1.02, y + 0.34, Math.cos(a) * R * 1.02]], 0.011, 6, 4), '#5d361d', 0, 0, 0, { ink: 0 }); } k.add(ring(0.045, 0.014, 12), '#5d361d', 0.02, q * 0.62, R * 1.02, { ink: 0 }); }
  for (let i = 0; i < 4; i++) k.add(ring(R * 1.1, 0.036, 20), i % 2 ? '#a6432f' : '#8c3427', 0, q - 0.2 + i * 0.062, 0, { rx: PI / 2, ry: (i - 1.5) * 0.12, ink: i === 1 ? undefined : 0 }); k.two((d) => { for (let i = 0; i < 3; i++) k.add(ring(R * 1.04, 0.034, 18), i % 2 ? '#a6432f' : '#8c3427', d * w * (0.27 + i * 0.075), q + h * (0.045 + i * 0.018), 0, { rx: PI / 2, rz: 0, ry: 0, s: 1, sx: 1, ink: 0 }); });
  k.add(box(0.62, 0.13, 0.5, 0.04), '#7a4a2b', 0, 0.05, 0).add(box(0.46, 0.09, 0.4, 0.03), '#96623b', 0, 0.15, 0); if (D > 2) for (const [x, z] of [[-0.24, 0.18], [0.24, 0.18], [-0.24, -0.18], [0.24, -0.18]]) k.add(ball(0.032, 8), '#d9a94c', x, 0.125, z, { sy: 0.5, ink: 0 });
  const g = k.done(); return { g, h, w };
}
/** Cây thụt: gốc ở đáy chén cao su, cán dựng lên theo +y. */
export function makeThut(v = 3, color = '#2a86d8', dai = 1.3) {
  const k = new Kit(v, { gloss: 0.75, ink: 0.018 }), c = new THREE.Color(color), toi = '#' + c.clone().multiplyScalar(0.62).getHexString();
  k.add(lathe([[0, 0.3], [0.07, 0.3], [0.1, 0.27], [0.17, 0.235], [0.245, 0.16], [0.285, 0.07], [0.3, 0.02], [0.3, 0], [0, 0]], 30), color).add(ring(0.292, 0.028, 32), toi, 0, 0.028, 0, { rx: PI / 2 }).add(ring(0.105, 0.022, 20), toi, 0, 0.285, 0, { rx: PI / 2, ink: 0 }).add(tube(0.066, 0.085, 0.13, 16), color, 0, 0.35, 0);
  k.add(tube(0.042, 0.042, dai - 0.38, 14), '#b9c4cc', 0, 0.38 + (dai - 0.38) / 2, 0).add(ring(0.045, 0.016, 14), '#8e9aa3', 0, 0.44, 0, { rx: PI / 2, ink: 0 }).add(ball(0.066, 16), '#d5dde2', 0, dai, 0, { sy: 0.8 }); if (detail() > 1) k.add(tube(0.012, 0.012, dai - 0.6, 5), '#ffffff', -0.026, 0.42 + (dai - 0.38) / 2, 0.034, { ink: 0 }); return k.done();
}
/** Miếng da lúc ná trống. */
const makeMieng = (v) => { const k = new Kit(v, { gloss: 0.2, ink: 0.018 }); k.add(ring(0.3, 0.05, 22, PI * 0.86), DA_THUOC, 0, 0.2, 0, { rz: PI * 1.07, sz: 2.7 }); if (detail() > 1) for (const z of [-0.09, 0.09]) for (let i = 0; i < 7; i++) { const a = PI * (1.15 + i * 0.117); k.add(ball(0.014, 6), '#f0c98a', Math.cos(a) * 0.352, 0.2 + Math.sin(a) * 0.352, z, { ink: 0 }); } k.two((d) => k.add(ring(0.05, 0.02, 12), '#d9a94c', d * 0.3, 0.17, 0, { ink: 0 })); return k.done(); };
/** Dải da đỡ dưới bụng lúc kéo căng, tính theo người. */
const makeDai = (v) => { const k = new Kit(v, { gloss: 0.2, ink: 0.018 }); k.add(ring(0.57, 0.052, 34, PI * 1.06), DA_THUOC, 0, 0.42, 0, { rx: PI / 2, rz: -PI * 0.03, sz: 3.1 }); if (detail() > 1) for (const y of [0.31, 0.53]) for (let i = 0; i < 11; i++) { const a = PI * (0.08 + i * 0.084); k.add(ball(0.017, 6), '#f0c98a', Math.cos(a) * 0.618, y, Math.sin(a) * 0.618, { ink: 0 }); } k.two((d) => k.add(ring(0.065, 0.026, 14), '#d9a94c', d * 0.6, 0.42, -0.04, { ink: 0 })); return k.done(); };

/** Nước bắn: vòng cánh nước, giọt nước, vòng sóng lan. `no(u)` với u 0..1. `to` là cỡ. */
export function makeTung(v = 3, to = 1) {
  const D = detail(), root = new THREE.Group(), n = [0, 16, 34, 60][D], M = new THREE.MeshBasicMaterial({ color: '#e9fdff' }), giot = new THREE.InstancedMesh(ball(0.075, 8), M, n), d = new THREE.Object3D(); giot.frustumCulled = false; root.add(giot);
  const canh = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.55, 1, [0, 10, 20, 32][D], 1, true), new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, map: drawn(512, 128, (c, w, h) => { for (let i = 0; i < 26; i++) { const x = i / 26 * w, l = h * (0.35 + noise(i) * 0.6), g = c.createLinearGradient(0, h, 0, h - l); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.5, 'rgba(196,246,252,.8)'); g.addColorStop(1, 'rgba(255,255,255,.15)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 12, h); c.quadraticCurveTo(x - 9, h - l * 0.6, x, h - l); c.quadraticCurveTo(x + 9, h - l * 0.6, x + 12, h); c.fill(); } }) })); root.add(canh);
  const song = [0, 1, 2].slice(0, D).map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#f2ffff', transparent: true, depthWrite: false })); m.position.y = 0.02; root.add(m); return m; });
  root.no = (u) => { root.visible = u > 0 && u < 1; if (!root.visible) return; const s = u * 1.25; canh.visible = u < 0.5; const e = Math.min(1, u / 0.5), r = to * (0.42 + e * 0.75), H = to * 1.5 * Math.sin(Math.min(1, e * 1.05) * PI) ** 0.8; canh.scale.set(r, Math.max(0.01, H), r); canh.position.y = H / 2; canh.material.opacity = 1 - e * 0.5;
    for (let i = 0; i < n; i++) { const a = noise(i) * TAU, k = 0.35 + noise(i + 40) * 0.9, up = (3.2 + noise(i + 80) * 3.4) * Math.sqrt(to), y = up * s - 6.2 * s * s, x = to * (0.2 + k * s * 1.7); d.position.set(Math.cos(a) * x, Math.max(-0.2, y), Math.sin(a) * x); d.scale.setScalar(y < -0.05 ? 0.001 : (0.5 + noise(i + 9)) * to * (1 - u * 0.4)); d.updateMatrix(); giot.setMatrixAt(i, d.matrix); } giot.instanceMatrix.needsUpdate = true;
    song.forEach((m, i) => { const q = Math.max(0, u - i * 0.13) * 1.1; m.visible = q > 0; m.scale.setScalar(to * (0.5 + q * 2.3)); m.material.opacity = Math.max(0, 0.75 - q); }); }; root.no(0); return root;
}

/* ---------- Ná có người ---------- */
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), DOWN = V3(0, -1, 0), em = (u) => u * u * (3 - 2 * u);
/** `so` 0..3 là chỗ. Chế độ: `keo` đang căng, `bay` vừa nhấc (lóe, vọt lên trời), `roi` rơi xuống hồ, `muon` nhấc muộn, `trong` ná không. */
export function makeNa(v = 3, { so = 0, id = 'xoai', hv = 4, bo, color = '#2a86d8', nguoi = true } = {}) {
  const cho = CHO_NA[so], root = new THREE.Group(), na = makeThanNa(v, cho.cao), [cx, cz] = [cho.cam[0] - cho.x, cho.cam[1]], huong = Math.atan2(cx, cz); root.position.set(cho.x, 0, 0); root.add(na.g); root.na = na;
  const dinh = [-1, 1].map((d) => V3(d * na.w * 0.985, na.h - 0.18, 0.13)), day = dinh.map(() => { const o = dayThung(v); root.add(o); return o; }), mieng = makeMieng(v); root.add(mieng);
  const than = new THREE.Group(), h = makeHero(id, { v: hv, color, bo }), dai = makeDai(v), thut = makeThut(v, color), tung = makeTung(v, 1.05), tung2 = makeTung(v, 0.7); than.add(h, dai); root.add(than, thut, tung, tung2); than.rotation.order = 'YXZ'; if (!nguoi) than.visible = thut.visible = false;
  const { head, armL, armR, legL, legR } = h.parts, vai = [armL, armR].map((a) => a.position.clone()), giu = armR.children.slice(1), quan = hv === 4;
  // lóe sáng: đổi tạm sang sơn trắng, viền mực đổi sang vàng
  const trang = new THREE.MeshBasicMaterial({ color: '#fffbe9' }), vang = inkMat(0.055, '#ffc840'), goc = []; h.traverse((o) => { if (o.isMesh) goc.push([o, o.material]); }); thut.traverse((o) => { if (o.isMesh) goc.push([o, o.material]); }); let sang = 0;
  const loe = (k) => { if (k === sang) return; sang = k; for (const [o, m] of goc) o.material = !k ? m : !Array.isArray(m) && m.side === THREE.BackSide ? vang : k < 2 || (m.map && m.transparent) ? m : Array.isArray(m) ? m.map(() => trang) : trang; }; // 2: trắng xóa, 1: còn viền vàng
  const G0 = V3(cx, TAM_CAO, cz), Oq = V3(), dat = (lean) => Oq.set(0, TAM[1] * Math.cos(lean) - TAM[2] * Math.sin(lean), TAM[1] * Math.sin(lean) + TAM[2] * Math.cos(lean)).applyAxisAngle(V3(0, 1, 0), huong), C0 = G0.clone().sub(dat(NGA)), F = V3(0, na.h * 0.98, -0.1), HO = V3((so - 1.5) * 0.35, MAT_NUOC, -3.3 + (so % 2) * 0.5), BO = V3(0.1, MAT_NUOC, -1.95);
  const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e1 = new THREE.Euler(), dich = V3(), A = V3(), B = V3();
  const om = (co) => { for (const o of giu) o.visible = !co; [armL, armR].forEach((a, i) => { const d = i ? 1 : -1; if (!co) { if (!quan) a.scale.y = 1; return; } dich.set(d * 0.085, TAM[1] + (i ? 0.1 : -0.1), TAM[2]); if (quan) { a.position.copy(dich).x += d * 0.05; a.scale.setScalar(1); return; } A.copy(dich).sub(vai[i]); a.scale.y = Math.max(1, A.length() / 0.33); a.quaternion.setFromUnitVectors(DOWN, A.normalize()); }); };
  const camThut = (x, y, z, rx, rz) => { thut.quaternion.copy(than.quaternion).multiply(q1.setFromEuler(e1.set(rx, 0, rz))); thut.position.set(0, -1.14, 0).applyQuaternion(thut.quaternion).add(A.set(x, y, z).applyQuaternion(than.quaternion)).add(than.position); };
  let che = 'keo', tu = 0, T = noise(so) * 9; root.hero = h; root.thut = thut;
  const dayTheo = () => { than.updateMatrix(); day.forEach((o, i) => o.set(dinh[i], A.set(i ? 0.6 : -0.6, 0.42, -0.06).applyMatrix4(than.matrix), 0)); mieng.visible = false; dai.visible = true; }, trong = (s) => { const w = s < 0 ? 0 : Math.exp(-s * 1.5) * Math.cos(s * 9), y = na.h * (0.27 + 0.3 * w * w), z = 0.27 - w * 1.05; mieng.visible = true; dai.visible = false; mieng.position.set(Math.sin(T * 1.1 + so) * 0.02, y, z); mieng.rotation.x = Math.atan2(-z, na.h - y) * 0.9; day.forEach((o, i) => o.set(dinh[i], B.set(i ? 0.3 : -0.3, 0.17, 0).applyEuler(mieng.rotation).add(mieng.position), 0.05 + 0.05 * Math.abs(w))); };
  /** Giấu ná, chỉ để lại người và nước (dùng khi xem riêng cú rơi). */
  root.anNa = () => { na.g.visible = false; for (const o of day) o.visible = false; mieng.traverse((o) => { o.visible = false; }); };
  root.den = (c, s = 0) => { che = c; tu = s; root.tick(0); };
  root.tick = (dt, gap = 0) => {
    T += dt; tu += dt; tung.no(0); tung2.no(0); let co = false, o = {}, mood = 'quyet', ngua = 0; than.visible = thut.visible = nguoi; than.scale.setScalar(1);
    if (che === 'trong' || !nguoi) { than.visible = thut.visible = false; trong(tu); loe(0); return; }
    if (che === 'keo') { co = true; const r = 0.006 + gap * 0.016; than.position.copy(C0).add(A.set(Math.sin(T * 37) * r, Math.sin(T * 2.2) * 0.025 + Math.sin(T * 43) * r, Math.sin(T * 1.7) * 0.02)); than.rotation.set(NGA + Math.sin(T * 2.2) * 0.02, huong, Math.sin(T * 1.5 + so) * 0.03); thut.position.set(cx + Math.sin(huong) * 0.05, 0, cz + 0.08); thut.rotation.set(-0.06, 0, Math.sin(T * 31) * r * 0.6); ngua = NGA * 0.8; dayTheo(); loe(0); }
    else if (che === 'bay' || che === 'muon') {
      const xit = che === 'muon', s = tu, a = xit ? 0.22 : LOE; co = s < a + 0.5; mood = xit ? 'buon' : 'ngac';
      if (s < a) { const u = em(s / a), n = Math.sin(Math.min(1, s / a) * PI); than.position.copy(C0); than.position.y += n * 0.22 + u * 0.1; than.position.addScaledVector(A.copy(C0).normalize(), n * 0.12); than.rotation.set(NGA * (1 - u * 0.62), huong * (1 - u * 0.4), Math.sin(s * 60) * 0.06); camThut(0, TAM[1], TAM[2], -0.5 - u * 1.4, 0.5 * u); ngua = NGA * 0.5; dayTheo(); }
      else if (!xit) { const w = Math.min(1, (s - a) / VUT), f = Math.max(0, s - a - VUT); than.position.lerpVectors(A.copy(C0).add(B.set(0, 0.1, 0)), F, w * w); than.position.y += f * 13; than.position.z -= f * 6.5; than.rotation.set(NGA * 0.38 - w * 0.5 - f * 5.5, huong * 0.6 * (1 - w), f * 2); camThut(0.1, TAM[1], TAM[2] + 0.05, -1.9, 0.5); than.visible = thut.visible = f < 1.1; if (f <= 0) dayTheo(); else trong(f); o = { air: true }; }
      else { const u = Math.min(1, (s - a) / 0.72), f = s - a - 0.72; if (u < 1) { const e = 1 - u; A.copy(C0).multiplyScalar(e * e).addScaledVector(F, 2 * e * u * 1.12).addScaledVector(BO, u * u); than.position.copy(A); than.rotation.set(NGA * 0.38 - u * 2.6, huong * (1 - u), u * 0.8); camThut(0.1, TAM[1], TAM[2], -1.9, 0.5); if (u < 0.3) dayTheo(); else trong((u - 0.3) * 0.72); } else { trong(0.5 + f); noi(BO, f); tung2.position.copy(BO); tung2.no(f / 0.9); thut.visible = false; co = false; mood = 'buon'; } }
      loe(xit ? 0 : s < 0.03 ? 0 : s < 0.17 ? 2 : s < 0.33 ? 1 : 0);
    } else { // roi
      trong(2 + tu); loe(0); const u = tu / ROI; if (u < 1) { than.position.set(HO.x, HO.y + 9.5 * (1 - u * u), HO.z); than.rotation.set(PI * 0.86 + u * 0.3, 0.3 * (so - 1.5), u * 2.4); o = { air: true }; mood = 'ngac'; } else { noi(HO, tu - ROI); tung.position.copy(HO); tung.no((tu - ROI) / 1.15); mood = 'thuong'; } thut.visible = false;
    }
    h.mood(mood); h.pose(dt || 0.001, o); om(co); if (ngua) head.rotation.x = -ngua; if (che === 'keo' && !quan) { legL.rotation.x = 0.35 + Math.sin(T * 5) * 0.22; legR.rotation.x = 0.35 - Math.sin(T * 5) * 0.22; }
  };
  /** Ngoi lên, nhấp nhô ngang ngực. */
  function noi(P, f) { const u = Math.min(1, f / 0.75); than.position.set(P.x, P.y - 0.48 - 1.1 * (1 - em(u)) + Math.sin(T * 2.6 + so) * 0.05, P.z); than.rotation.set(-0.08, 0.12 * (1.5 - so), Math.sin(T * 1.9 + so) * 0.09); dai.visible = false; }
  root.tick(0.001); return root;
}
