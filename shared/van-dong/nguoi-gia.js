// Người giả 3D đứng trước camera, biết trước tư thế, để đo xem bộ nhận dáng đọc đúng tới đâu. Chỉ dùng khi thử, không vào game.
import * as THREE from '/vendor/three/build/three.module.js';

/** [ra trước, ra ngoài, lên] của cánh tay trên và cẳng tay. */
export const TAY = { xuong: [[0, 0.12, -1], [0.1, 0.05, -1]], len: [[0, 0.18, 1], [0, -0.05, 1]], thang: [[1, -0.05, 0], [1, -0.1, 0]], cheo: [[0.6, 0.8, 0], [0.6, 0.8, 0]], hong: [[-0.5, 0.35, -0.8], [0.85, -0.15, 0.1]], gat: [[0.45, 0.3, -0.75], [0.5, -0.85, 0.25]], chum: [[0.35, 0.15, -0.9], [0.45, -0.7, 0.6]],
  nguc: [[0.3, 0.35, -0.9], [0.5, -0.86, 0.25]], vai: [[0.1, 0.55, -0.8], [0.3, 0, 0.95]], ngoai: [[0.08, 1, 0], [0.08, 1, 0.02]], trong: [[0.95, -0.3, 0], [0.3, -0.95, 0]], sauDau: [[-0.1, 0.92, 0.4], [-0.45, -0.72, 0.55]] };
const len = new THREE.Vector3(0, 1, 0), V = (x, y, z) => new THREE.Vector3(x, y, z);

export class NguoiGia {
  constructor({ W = 1280, H = 720, fov = 36, caoMay = 1.35 } = {}) {
    this.canvas = Object.assign(document.createElement('canvas'), { width: W, height: H }); this.r = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, preserveDrawingBuffer: true }); this.r.setSize(W, H, false); this.r.shadowMap.enabled = true;
    this.cam = new THREE.PerspectiveCamera(fov, W / H, 0.1, 50); this.cam.position.set(0, caoMay, 0); this.cam.lookAt(0, caoMay - 0.35, -3.2); this.s = new THREE.Scene(); this.s.background = new THREE.Color('#cfc8bb');
    const den = new THREE.DirectionalLight('#fff', 2.2); den.position.set(1.5, 4, 1); den.castShadow = true; const san = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({ color: '#9a7f5f' })); san.rotation.x = -Math.PI / 2; san.receiveShadow = true;
    const tuong = new THREE.Mesh(new THREE.PlaneGeometry(20, 8), new THREE.MeshStandardMaterial({ color: '#d8d2c6' })); tuong.position.set(0, 4, -5.5); this.s.add(new THREE.HemisphereLight('#fff', '#a89880', 1.6), den, san, tuong); this.ds = [];
  }
  /** ds: [{ x, xa, cao, quay, tay: ['len', 'xuong'], tan: 0..1, sang: -1..1, buoc: -1..1, nam: 0..1 nằm sấp đầu về phía camera, nhay: 0..1, ao, dau: đầu quay lệch bao nhiêu độ so với ngực }]. x là mét về bên phải của người đó khi nhìn màn hình. */
  ve(ds) {
    for (const g of this.ds) { this.s.remove(g); g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); } this.ds = ds.map((d) => this.nan(d)); this.s.add(...this.ds); this.r.render(this.s, this.cam);
  }
  nan({ x = 0, xa = 3.2, cao = 1.2, quay = 0, tay = ['xuong', 'xuong'], tan = 0, sang = 0, buoc = 0, nam = 0, nhay = 0, ao = '#c8443a', da = '#e2ad84', nhin = true }) {
    const g = new THREE.Group(), M = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }), k = cao / 1.7, ong = (a, b, r1, r2, c) => { const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CapsuleGeometry(1, 1, 6, 14), M(c)); const L = d.length(), r = (r1 + r2) / 2; m.geometry.dispose(); m.geometry = new THREE.CapsuleGeometry(r, L, 6, 14); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(len, d.normalize()); m.castShadow = true; g.add(m); return m; }, cau = (p, r, c, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), M(c)); m.position.copy(p); m.scale.set(sx, sy, sz); m.castShadow = true; g.add(m); return m; };
    // trong nhóm: ngực nhìn về +z, tay trái của người ở +x
    const hy = 0.9 - tan * 0.26, sy = hy + 0.5;
    // buoc: lunge tới, 1 là chân phải bước ra trước, gối trước gập, gối sau hạ thấp
    // sang: squat sang bên, 1 là sang tay phải của mình. Hông dồn về một chân gập, chân kia duỗi
    const sx = -sang * 0.2;
    for (const d of [1, -1]) { let h = V(0.1 * d, hy, 0), kn = V((0.12 + tan * 0.24) * d, hy * 0.52, 0.03 + tan * 0.16), a = V((0.12 + tan * 0.22) * d, 0.08, 0); if (sang) { h.x += sx; const gap = Math.sign(-sang) === d; a = V(d * 0.42 * Math.abs(sang) + 0.12 * d * (1 - Math.abs(sang)), 0.08, 0); const m = h.clone().add(a).multiplyScalar(0.5), L = h.distanceTo(a); if (gap) m.add(V(d * 0.5, 0, 0.9).normalize().multiplyScalar(Math.sqrt(Math.max(0, 0.41 ** 2 - L * L / 4)))); kn = m; } if (buoc) { const truoc = Math.sign(-buoc) === d, B = Math.abs(buoc); a = V(d * 0.12, truoc ? 0.08 : 0.08 + 0.07 * B, (truoc ? 0.42 : -0.46) * B); const m = h.clone().add(a).multiplyScalar(0.5), L = h.distanceTo(a), e = a.clone().sub(h).normalize(), ra = truoc ? V(0, 0.2, 1) : V(0, -0.6, 1); ra.addScaledVector(e, -ra.dot(e)).normalize(); kn = m.addScaledVector(ra, Math.sqrt(Math.max(0, 0.42 ** 2 - L * L / 4))); } ong(h, kn, 0.085, 0.07, '#2f3d5c'); ong(kn, a, 0.062, 0.05, '#2f3d5c'); const gi = cau(V(a.x, a.y - 0.035, a.z + 0.07), 0.07, '#f2f2f2', 0.75, 0.6, 1.7); gi.castShadow = true; }
    const tren = g.children.length; const t = cau(V(0, hy + 0.27, 0), 0.2, ao, 0.95, 1.55, 0.6); t.castShadow = true; cau(V(0, hy + 0.02, 0), 0.165, '#2f3d5c', 1, 0.7, 0.75); ong(V(-0.13, sy - 0.02, 0), V(0.13, sy - 0.02, 0), 0.07, 0.07, ao);
    [1, -1].forEach((d, i) => { const [v, c] = TAY[tay[i]].map(([tr, ng, l]) => V(ng * d, l, tr).normalize()), S = V(0.18 * d, sy - 0.02, 0), E = S.clone().addScaledVector(v, 0.28), W = E.clone().addScaledVector(c, 0.25); ong(S, S.clone().lerp(E, 0.6), 0.058, 0.055, ao); ong(S, E, 0.045, 0.042, da); ong(E, W, 0.04, 0.032, da); cau(W.clone().addScaledVector(c, 0.07), 0.055, da, 0.85, 1.1, 0.85); });
    ong(V(0, sy, 0), V(0, sy + 0.1, 0.01), 0.055, 0.055, da); const dau = new THREE.Group(), dg = g; dau.position.set(0, sy + 0.24, 0.02); const D = (m) => { dg.remove(m); dau.add(m); return m; };
    D(cau(V(0, 0, 0), 0.115, da, 0.88, 1.15, 1)); D(cau(V(0, 0.035, -0.022), 0.122, '#2a1c14', 0.92, 1.08, 0.98)); D(cau(V(0, -0.012, 0.118), 0.018, '#d2976d', 0.9, 1.3, 1)); for (const d of [1, -1]) { D(cau(V(0.04 * d, 0.022, 0.1), 0.017, '#fff', 1.2, 0.8, 0.6)); D(cau(V(0.04 * d, 0.022, 0.109), 0.009, '#1c1410')); D(cau(V(0.04 * d, 0.05, 0.103), 0.02, '#2a1c14', 1.2, 0.25, 0.5)); D(cau(V(0.1 * d, 0, 0), 0.025, da, 0.5, 1.2, 0.9)); } D(cau(V(0, -0.058, 0.103), 0.024, '#a83c3c', 1.2, 0.3, 0.5));
    // người quay sang phải của mình thì ngực (+z) ngả về -x của nhóm; mắt vẫn nhìn màn hình
    const a = -quay * Math.PI / 180; dau.rotation.y = nhin ? -a * 0.85 : 0; g.add(dau); if (sang) for (const o of g.children.slice(tren)) o.position.x += sx; g.scale.setScalar(k); g.rotation.order = 'YXZ'; g.rotation.set(nam * 1.42, a, 0); g.position.set(-x, nhay * 0.2 + nam * 0.1, -xa); return g;
  }
}
