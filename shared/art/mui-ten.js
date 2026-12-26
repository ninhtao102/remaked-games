// Mũi tên nằm trên đất trước quả trứng, chỉ hướng sắp lăn. Chỉ hiện cho bạn chơi bằng vận động, vì hướng nằm ở ngực chứ không ở ngón tay.
import { THREE, PI } from './ve.js';
const hinh = (k) => { const s = new THREE.Shape(); [[0, 1], [0.62, 0.32], [0.26, 0.32], [0.26, -0.42], [-0.26, -0.42], [-0.26, 0.32], [-0.62, 0.32]].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x * k + 0, y * k)); return new THREE.ShapeGeometry(s).rotateX(-PI / 2); };
/** `chi(góc, lam, dt)`: góc độ so với phía trên màn hình, dương là sang phải. lam: tien | lui | yen. */
export function makeMuiTen() {
  const root = new THREE.Group(), g = new THREE.Group(), M = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), nen = new THREE.Mesh(hinh(0.86), M('#2b1a22', 0.85)), ruot = new THREE.Mesh(hinh(0.66), M('#4fd36a', 1)); nen.position.y = 0.05; ruot.position.y = 0.07; ruot.renderOrder = 3; nen.renderOrder = 2; g.add(nen, ruot); root.add(g); let a = 0, k = 0, t = 0; const xanh = new THREE.Color('#4fd36a'), cam = new THREE.Color('#ff9a2e');
  root.chi = (goc, lam, dt) => { t += dt; const d = (goc + (lam === 'lui' ? 180 : 0)) * PI / 180; if (k < 0.05) a = d; else a += Math.atan2(Math.sin(d - a), Math.cos(d - a)) * (1 - Math.exp(-14 * dt)); k += ((lam === 'yen' ? 0 : 1) - k) * (1 - Math.exp(-12 * dt)); g.rotation.y = -a; const r = 1.85 + Math.cos(a) * 0.3 + Math.sin(t * 8) * 0.12; nen.position.z = ruot.position.z = -r; g.scale.setScalar(Math.max(0.001, k)); ruot.material.color.copy(lam === 'lui' ? cam : xanh); };
  return root;
}

const DI = { toi: [0, -1], lui: [0, 1], phai: [1, 0], trai: [-1, 0], dung: [0, 0] }, GOC = { phai: 90, trai: -90 }, em = (u) => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };
/** Trứng làm mẫu trong tờ hướng dẫn: lăn theo bước của bạn mẫu, mũi tên chỉ hướng. Hết một vòng thì về đúng chỗ cũ. */
export function lanMau(e, m, { b, u }, dt, cho) {
  const [dx, dz] = DI[b.viec], dai = 2, q = em((u - 0.25) / (b.s - 0.45)), L = dx ? 3.6 : dai; if (dz) { cho.z = dai / 2 * -dz + dz * L * q; cho.x = -1.8; } else if (dx) { cho.x = -dx * 1.8 + dx * L * q; cho.z = dai / 2; }
  e.position.set(cho.x, 1.02, cho.z - 0.6); e.lan.rotation.set(dz ? cho.z : 0, 0, dx ? -cho.x : 0); e.tick(dt, { run: b.viec === 'dung' ? 0.1 : 1 }); m.chi(GOC[b.viec] ?? 0, b.viec === 'dung' ? 'yen' : b.viec === 'lui' ? 'lui' : 'tien', dt);
}
/** Góc nhìn của ô bên phải tờ hướng dẫn trò 1. */
export const nhinLan = (cam) => { cam.fov = 70; cam.position.set(0, 11.2, 7); cam.lookAt(0, 0, -0.6); };
