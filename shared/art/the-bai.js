// Cảnh 3D phía sau thẻ bốn bạn: mỗi thẻ một nhân vật trên nền màu của chỗ ngồi, chụp riêng nên đồ cầm tay không lẫn sang thẻ bên.
import { THREE, drawn, TAU, PI } from './ve.js';
import { CHO_NGOI } from './trung-da.js';

const nen = (color) => drawn(512, 900, (c, w, h) => { const g = c.createRadialGradient(w / 2, h * 0.46, 20, w / 2, h * 0.5, h * 0.62), q = new THREE.Color(color), s = (u, z) => '#' + q.clone().lerp(new THREE.Color(u), z).getHexString(); g.addColorStop(0, s('#ffffff', 0.62)); g.addColorStop(0.55, s('#ffffff', 0.12)); g.addColorStop(1, s('#1a1030', 0.4)); c.fillStyle = g; c.fillRect(0, 0, w, h); c.translate(w / 2, h * 0.46); c.fillStyle = 'rgba(255,255,255,.16)'; for (let j = 0; j < 14; j++) { c.rotate(PI / 7); c.beginPath(); c.moveTo(0, 0); c.lineTo(900, -70); c.lineTo(900, 70); c.fill(); } });
/** `hs`: bốn nhân vật. Trả về `ve(R, cam, o)`, `o(i)` cho biết ô [x, y, rộng, cao] trên màn hình. */
export function makeTheBai(hs) {
  const root = new THREE.Group(), X = 1.925; hs.forEach((h, i) => { h.position.set((i - 1.5) * X, 0, 0); h.rotation.set(0, 0, 0); h.scale.setScalar(1); root.add(h); }); const p = hs.map((_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 6.4), new THREE.MeshBasicMaterial({ map: nen(CHO_NGOI[i].color) })); m.position.set((i - 1.5) * X, 1, -1.6); root.add(m); return m; });
  root.ve = (R, scene, cam, o) => { R.setScissorTest(true); hs.forEach((_, i) => { hs.forEach((h, n) => { h.visible = p[n].visible = n === i; }); const [x, y, w, h] = o(i); R.setViewport(x, y, w, h); R.setScissor(x, y, w, h); cam.clearViewOffset(); cam.fov = 13; cam.aspect = w / h; cam.updateProjectionMatrix(); cam.position.set(p[i].position.x, 2, 17); cam.lookAt(p[i].position.x, 0.86, 0); R.render(scene, cam); }); R.setScissorTest(false); hs.forEach((h) => { h.visible = true; }); };
  return root;
}
/** Đèn cho cảnh nhân vật đứng một mình (thẻ bốn bạn). */
export function denNhanVat(scene) {
  const hemi = new THREE.HemisphereLight('#ffffff', '#b79c7a', 1.75), key = new THREE.DirectionalLight('#fff4de', 2.3), rim = new THREE.DirectionalLight('#cfe4ff', 1.1), san = new THREE.Mesh(new THREE.PlaneGeometry(20, 20).rotateX(-TAU / 4), new THREE.ShadowMaterial({ opacity: 0.24 })); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = 0.03; key.shadow.radius = 5; Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, far: 24 }); key.position.set(-3, 6, 5); rim.position.set(4, 3, -5); san.receiveShadow = true; scene.add(hemi, key, rim, san); return key;
}
/** Dọn đèn và cái sàn hứng bóng mà `denNhanVat` đã thêm, sau khi các bạn đã ra khỏi khung. */
export function donDen(sc) { sc.traverse((o) => { if (o.isLight) o.dispose(); if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); }
const nenDoi = (mau) => drawn(900, 760, (c, w, h) => { const g = c.createRadialGradient(w / 2, h * 0.5, 20, w / 2, h * 0.5, w * 0.62), q = new THREE.Color(mau), s = (u, z) => '#' + q.clone().lerp(new THREE.Color(u), z).getHexString(); g.addColorStop(0, s('#ffffff', 0.72)); g.addColorStop(0.5, s('#ffffff', 0.3)); g.addColorStop(1, s('#1a1030', 0.3)); c.fillStyle = g; c.fillRect(0, 0, w, h); c.translate(w / 2, h * 0.5); c.fillStyle = 'rgba(255,255,255,.2)'; for (let j = 0; j < 14; j++) { c.rotate(PI / 7); c.beginPath(); c.moveTo(0, 0); c.lineTo(900, -70); c.lineTo(900, 70); c.fill(); } });
/** Cảnh sau thẻ hai đội: bốn bạn theo thứ tự trên màn hình từ trái qua phải, hai màu nền. */
export function makeTheDoi(bon, mau) {
  const root = new THREE.Group(), g = [0, 1].map((i) => { const o = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(9, 7.6), new THREE.MeshBasicMaterial({ map: nenDoi(mau[i]) })); m.position.set(0, 1.4, -2.4); o.add(m); bon.slice(i * 2, i * 2 + 2).forEach((h, j) => { h.position.set(j ? 1.22 : -1.22, 0, 0); o.add(h); }); root.add(o); return o; });
  root.ve = (R, scene, cam, o) => { R.setScissorTest(true); g.forEach((q, i) => { g.forEach((e, n) => { e.visible = n === i; }); const [x, y, w, h] = o(i); R.setViewport(x, y, w, h); R.setScissor(x, y, w, h); cam.clearViewOffset(); cam.fov = 15; cam.aspect = w / h; cam.updateProjectionMatrix(); cam.position.set(0, 2.3, 15.6); cam.lookAt(0, 0.98, 0); R.render(scene, cam); }); R.setScissorTest(false); g.forEach((e) => { e.visible = true; }); }; return root;
}
