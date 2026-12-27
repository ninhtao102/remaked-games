// Trò 9 của Baby Mango: đĩa đào tiên, chồng đĩa nghiêng từng tầng, đĩa rơi vỡ, đào lăn, bàn tiệc.
import { THREE, Kit, PI, TAU, noise, detail, ball, box, tube, ring, horn, lathe, petal, plate, star, halo } from './ve.js';

const VANG = '#ffc93a', CAM = '#f0702a', DO = '#c8322e', kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), Y = new THREE.Vector3(0, 1, 0);
/** Mỗi đĩa cao bấy nhiêu, rộng bấy nhiêu. */
export const TANG = 0.4, RONG = 0.5;
const DAO = [[0.02, 1.12], [0.12, 0.96], [0.5, 0.78], [0.9, 0.34], [0.96, -0.08], [0.78, -0.58], [0.4, -0.86], [0.02, -0.8]];
/** Một quả đào chúc ngọn lên: vàng cam ở đáy, hồng ở ngọn. */
export function daoTien(k, x, y, z, r, i = 0, { la = true, n = 14, rx = 0, rz = 0 } = {}) {
  const m = (detail() > 1 ? ['#ffc072', '#ffca86', '#ffb668'] : ['#ff9c84', '#ffa98c', '#ff8f7e'])[i % 3]; k.add(lathe(DAO, n), m, x, y, z, { s: r, rx, rz, ry: i }); if (detail() > 1) for (const [c, q, l] of [['#ffa27c', 1.01, [[0.52, 0.785], [0.93, 0.32], [0.975, 0.06]]], ['#ff8a86', 1.02, [[0.14, 0.965], [0.52, 0.785], [0.9, 0.38]]], ['#fb6480', 1.03, [[0.02, 1.13], [0.14, 0.965], [0.52, 0.785], [0.62, 0.71]]]]) k.add(lathe(l, n), c, x, y, z, { s: r * q, rx, rz, ry: i, ink: 0, even: 1 });
  if (la) for (const d of [-1, 1]) k.add(petal(r * 1.35, r * 0.62, 0.35, 0.2, 0.012, 2, 4), d > 0 ? '#6cbf4c' : '#4a9a42', x, y - r * 0.5, z, { rz: d * 1.15, ry: i * 1.7, rx: 0.3, ink: 0 }); return k;
}
/** Đĩa gỗ son viền vàng, bảy quả đào. Gốc ở đáy đĩa. */
function khuonDia(v) {
  const k = new Kit(v, { gloss: 0.35, ink: 0.02 }), D = detail(), n = [0, 10, 12, 14][D]; k.add(lathe([[0, 0], [0.16, 0], [0.18, 0.035], [0.34, 0.075], [RONG, 0.165], [RONG - 0.015, 0.195], [0.32, 0.12], [0, 0.1]], [0, 14, 20, 26][D]), '#c0542a').add(ring(RONG - 0.005, 0.021, 26), VANG, 0, 0.182, 0, { rx: PI / 2, ink: 0 });
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.2; daoTien(k, Math.cos(a) * 0.295, 0.235, Math.sin(a) * 0.295, 0.148, i, { n, la: i % 2 === 0, rx: Math.sin(a) * 0.25, rz: -Math.cos(a) * 0.25 }); } daoTien(k, 0, 0.285, 0, 0.15, 7, { n, la: false }); return k.done();
}
const thanhDan = (nhom, max, bong = true) => { const g = new THREE.Group(), l = nhom.children.map((m, i) => { const o = new THREE.InstancedMesh(m.geometry, m.material, max); o.frustumCulled = false; o.castShadow = o.receiveShadow = bong && !i; o.count = 0; g.add(o); return o; }); g.l = l; return g; };

/** Mọi cái đĩa trên sân vẽ chung một lần. Mỗi khung hình: `bat()`, đặt từng đĩa, rồi `xong()`. */
export function makeKhoDia(v = 3, max = 130) {
  const g = thanhDan(khuonDia(v), max), M = new THREE.Matrix4(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), U = new THREE.Vector3(), P = new THREE.Vector3(); let n = 0;
  g.bat = () => { n = 0; }; g.dia = (p, q, s = 1) => { if (n >= max) return; M.compose(p, q, S.setScalar(s)); for (const o of g.l) o.setMatrixAt(n, M); n++; }; g.xong = () => { for (const o of g.l) { o.count = n; o.instanceMatrix.needsUpdate = true; } };
  /** Xếp cả chồng từ chân (x, y, z). k đĩa, nghiêng (nx, nz) rad: càng lên cao càng ngả. Trả về chỗ đĩa trên cùng. */
  g.chong = (x, y, z, { k, x: nx = 0, z: nz = 0 }, { s = 1, seed = 0, lac = 0 } = {}) => { const m = Math.hypot(nx, nz), dx = m ? nx / m : 0, dz = m ? nz / m : 0; P.set(x, y, z); for (let i = 0; i < k; i++) { const a = m * (0.12 + 1.12 * (i + 1) / Math.max(4, k)) + (lac ? Math.sin(lac * 9 + i) * 0.01 : 0); U.set(Math.sin(a) * dx, Math.cos(a), Math.sin(a) * dz); Q.setFromUnitVectors(Y, U).multiply(Q2.setFromAxisAngle(Y, noise(seed + i) * TAU)); g.dia(P, Q, s); P.addScaledVector(U, TANG * s); } return P; };
  return g;
}
/** Đĩa rơi, vỡ, đào lăn, nước bắn. `roi(p, dx, dz)`: một đĩa văng khỏi ngọn chồng. nuoc(x, z): chỗ đó có phải mặt ao không. */
export function makeRoiDao(v, kho, nuoc = () => false, MN = -0.62) {
  const D = detail(), g = new THREE.Group(), k = new Kit(v, { gloss: 0.3, ink: 0.014 }); daoTien(k, 0, 0, 0, 0.16, 1, { n: 12 }); const dao = thanhDan(k.done(), 70), m = new Kit(v, { gloss: 0.25, ink: 0.012 }).add(plate((s) => { s.moveTo(-0.15, -0.07); s.lineTo(0.14, -0.1); s.lineTo(0.05, 0.13); s.closePath(); }, 0.03, 0.006), '#c0542a').done(), vun = thanhDan(m, 70, false), giot = new THREE.InstancedMesh(ball(0.07, 7), new THREE.MeshBasicMaterial({ color: '#e8fbff' }), 60); giot.frustumCulled = false; g.add(dao, vun, giot);
  let dia = [], manh = [], nc = []; const O = new THREE.Object3D(), Q = new THREE.Quaternion(), so = () => Math.random() - 0.5;
  g.roi = (p, dx, dz, luc = 1) => { if (dia.length < 26) dia.push({ p: p.clone(), v: new THREE.Vector3(dx * 2.6 * luc + so() * 0.8, 1.2 + Math.random(), dz * 2.6 * luc + so() * 0.8), r: new THREE.Euler(so(), so() * 6, so()), w: new THREE.Vector3(so() * 9, so() * 5, so() * 9) }); };
  g.toe = (x, z, n = 10) => { for (let i = 0; i < n && nc.length < 60; i++) { const a = Math.random() * TAU, q = 0.5 + Math.random() * 1.6; nc.push({ x, y: MN, z, vx: Math.cos(a) * q, vy: 2.6 + Math.random() * 3, vz: Math.sin(a) * q, t: 0 }); } };
  g.vo = (x, y, z, n = 4) => { for (let i = 0; i < n; i++) for (const loai of i < Math.ceil(n * 0.6) ? ['dao', 'vun'] : ['dao']) if (manh.length < 110) manh.push({ loai, x: x + so() * 0.3, y, z: z + so() * 0.3, vx: so() * 3.4, vy: 1.6 + Math.random() * 2, vz: so() * 3.4, a: Math.random() * 6, w: so() * 14, t: 0, s: 0.8 + Math.random() * 0.4 }); };
  g.don = () => { dia = []; manh = []; nc = []; };
  g.tick = (dt) => {
    dia = dia.filter((e) => { e.v.y -= 13 * dt; e.p.addScaledVector(e.v, dt); e.r.x += e.w.x * dt; e.r.y += e.w.y * dt; e.r.z += e.w.z * dt; const ao = nuoc(e.p.x, e.p.z); if (e.p.y < (ao ? MN : 0.08)) { ao ? g.toe(e.p.x, e.p.z, 7) : g.vo(e.p.x, 0.12, e.p.z, D > 1 ? 4 : 3); return false; } kho.dia(e.p, Q.setFromEuler(e.r)); return true; });
    const c = { dao: 0, vun: 0 }, ds = { dao, vun }; manh = manh.filter((e) => { e.t += dt; if (e.t > 1.7) return false; e.vy -= 12 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; e.a += e.w * dt; const ao = nuoc(e.x, e.z), san = e.loai === 'dao' ? 0.13 : 0.03; if (!ao && e.y < san) { e.y = san; e.vy = Math.abs(e.vy) > 1 ? -e.vy * 0.4 : 0; e.vx *= 0.8; e.vz *= 0.8; e.w *= 0.8; } if (ao && e.y < MN - 0.2) return false; const n = ds[e.loai]; if (c[e.loai] < 70) { O.position.set(e.x, e.y, e.z); O.rotation.set(e.loai === 'vun' && !e.vy ? PI / 2 : e.a, e.a * 0.5, 0); O.scale.setScalar(e.s * kep((1.7 - e.t) * 4)); O.updateMatrix(); for (const o of n.l) o.setMatrixAt(c[e.loai], O.matrix); c[e.loai]++; } return true; }); for (const q of ['dao', 'vun']) for (const o of ds[q].l) { o.count = c[q]; o.instanceMatrix.needsUpdate = true; }
    nc = nc.filter((e) => { e.t += dt; e.vy -= 11 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; return e.y > MN - 0.1; }); nc.forEach((e, i) => { O.position.set(e.x, e.y, e.z); O.rotation.set(0, 0, 0); O.scale.setScalar(1 - Math.min(0.6, e.t)); O.updateMatrix(); giot.setMatrixAt(i, O.matrix); }); giot.count = nc.length; giot.instanceMatrix.needsUpdate = true;
  }; return g;
}

/* ---------- Bàn tiệc ---------- */
export const BAN_CAO = 1.12;
/** Bàn dài trải khăn cam, viền tua vàng, chân chạm cuộn. Giữa bàn ở gốc, mặt trước về +z. */
export function makeBanTiec(v = 3) {
  const k = new Kit(v, { gloss: 0.25, ink: 0.026 }), D = detail(), W = 1.75, H = BAN_CAO; k.add(box(W * 2, 0.16, 1.3, 0.06), '#9c2a20', 0, H - 0.1, 0).add(box(W * 2 - 0.2, 0.07, 1.42, 0.03), CAM, 0, H - 0.01, 0).add(box(W * 2 - 0.2, 0.62, 0.06, 0.03), CAM, 0, H - 0.34, 0.7);
  // tua răng cưa vàng, khoen, mặt trăng vàng giữa khăn
  const n = 9; for (let i = 0; i < n; i++) { const x = (i / (n - 1) - 0.5) * (W * 2 - 0.55); k.add(plate((s) => { s.moveTo(-0.185, 0); s.lineTo(0.185, 0); s.lineTo(0, -0.27); s.closePath(); }, 0.05, 0.01), i % 2 ? '#ffb23a' : '#d8402a', x, H - 0.6, 0.71); if (D > 1) k.add(ball(0.045, 10), VANG, x, H - 0.89, 0.72, { ink: 0 }); }
  k.add(box(W * 2 - 0.16, 0.07, 0.09, 0.02), VANG, 0, H - 0.6, 0.715, { ink: 0 }).add(tube(0.27, 0.27, 0.05, 30), VANG, 0, H - 0.33, 0.73, { rx: PI / 2 }).add(tube(0.215, 0.215, 0.05, 30), '#fff0b8', 0, H - 0.33, 0.745, { rx: PI / 2, ink: 0 }); daoTien(k, 0, H - 0.36, 0.775, 0.135, 1, { n: 16 });
  k.two((d) => { k.add(horn([[d * (W - 0.12), H - 0.15, 0.45], [d * (W + 0.12), H - 0.42, 0.52], [d * (W - 0.06), 0.42, 0.5], [d * (W + 0.06), 0.1, 0.54]], (t) => 0.15 * (1 - t * 0.35), 16, 10), '#8b2238', 0, 0, 0).add(ball(0.15, 14), VANG, d * (W + 0.05), 0.1, 0.56).add(horn([[d * (W - 0.12), H - 0.15, -0.45], [d * (W + 0.1), 0.5, -0.5], [d * W, 0.1, -0.5]], () => 0.12, 10, 8), '#8b2238', 0, 0, 0).add(horn([[d * W, H - 0.08, 0.6], [d * (W + 0.3), H - 0.02, 0.6], [d * (W + 0.36), H + 0.2, 0.6], [d * (W + 0.2), H + 0.22, 0.6]], (t) => 0.075 * (1 - t * 0.5), 14, 8), VANG, 0, 0, 0, {}); if (D > 1) for (const x of [0.62, 1.12]) k.add(star(0.1, 0.045, 4, 0.03), '#ffd98a', d * x, H - 0.33, 0.735, { ink: 0 }); });
  return k.done();
}
/** Chỗ đặt các chồng đào trên bàn. Cả trận cao dần: `tong` là tổng số đĩa cả bốn bạn đã đặt. */
export const CHO_BAN = [[-1.25, -0.12], [1.25, -0.12], [-0.72, 0.22], [0.74, 0.22]];
export const xepBan = (kho, x, y, z, tong, s = 0.62) => { const n = Math.min(20, Math.ceil(tong / 5)); CHO_BAN.forEach(([a, b], i) => { const k = Math.floor((n + 3 - i) / 4); if (k > 0) kho.chong(x + a, y, z + b, { k, x: (noise(i + 4) - 0.5) * 0.08, z: 0 }, { s, seed: i * 9 }); }); };
/** Khói thơm và lấp lánh lúc vừa đặt đào. */
export function makeLoe(v) { const g = new THREE.Group(), h = halo('#ffe9a0', 4.2, 0), l = Array.from({ length: 8 }, (_, i) => { const o = new Kit(v, { gloss: 0.6, ink: 0.015 }).add(star(0.13), i % 2 ? '#ffd93a' : '#ff9ec4', 0, 0, 0, { even: 1 }).done({ shadow: false }); g.add(o); return o; }); let u = 9, to = 1; g.add(h); g.no = (m = 1) => { u = 0; to = m; }; g.tick = (dt) => { u += dt; const q = kep(u / 0.9); g.visible = q < 1; if (q >= 1) return; h.material.opacity = (1 - q) * 0.75; l.forEach((o, i) => { const a = i * TAU / 8 + 0.3, r = (1 - (1 - q) ** 3) * 1.5 * to; o.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.8 + q * 0.4, 0.2); o.rotation.z = u * 5 + i; o.scale.setScalar((1 - q) * to * 1.2); }); }; g.tick(0); return g; }
