// Dáng nhảy của trò 5 (Nhảy bên bờ biển): nhún chờ, tám hướng, trượt nhịp, xoay tít, thắng, thua. Dùng được cho mọi nhân vật của hệ thống.
import { THREE, PI } from './ve.js';
const DOWN = new THREE.Vector3(0, -1, 0), A = new THREE.Vector3(), kep = (v) => Math.max(0, Math.min(1, v)), em = (u) => { const k = kep(u); return k * k * (3 - 2 * k); }, vot = (u) => { const k = kep(u) - 1; return 1 + 2.7 * k ** 3 + 1.7 * k * k; }; // vot: vút tới rồi nảy lại một chút
/** Một cái gạt kéo dài bấy lâu (giây) rồi về nhún. */
export const DAI_GAT = 0.4;
/** h: nhân vật, hv: version của nhân vật (4 là quân cờ, tay rời). `dien(dt, { viec, huong, u, phach })`: viec nhun | gat | truot | xoay | thang | thua; huong tính độ, 0 lên, 90 phải màn hình; phach: phách của bài nhạc. */
export function makeBanNhay(v, h, hv, so = 0) {
  const root = new THREE.Group(), g = new THREE.Group(), { head, armL, armR } = h.parts, tay = [armL, armR], vai = tay.map((a) => a.position.clone()), giu = armR.children.slice(1), quan = hv === 4; root.add(g); g.add(h); let goc = 0, T = so;
  const dat = (i, x, y, z) => { const a = tay[i]; if (quan) { a.position.set(x, y, z); a.scale.setScalar(1); return; } A.set(x, y, z).sub(vai[i]); a.scale.y = Math.min(2.3, Math.max(0.9, A.length() / 0.36)); a.quaternion.setFromUnitVectors(DOWN, A.normalize()); };
  const nghi = [[-0.62, 0.78, 0.34], [0.62, 0.78, 0.34]], P = [[0, 0, 0], [0, 0, 0]];
  root.h = h; root.dien = (dt, { viec = 'nhun', huong = 0, u = 0, phach = T * 13 / 6 } = {}) => {
    T += dt; let mood = 'vui', ngua = 0; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1); h.rotation.set(0, 0, 0); h.pose(dt || 0.001, viec === 'thang' ? { cheer: true } : {}); if (!quan) for (const a of tay) a.scale.y = 1; for (const o of giu) o.visible = viec === 'thang';
    const p = (phach % 2 + 2) % 2, nhun = Math.abs(Math.sin(p * PI)), ben = Math.sin(phach * PI), tha = (k) => nghi.forEach(([x, y, z], i) => { const s = Math.sin(phach * PI + i * PI); P[i] = [x + s * 0.06, y + s * 0.17 + nhun * 0.05, z + s * 0.12].map((q) => q * k); });
    if (viec !== 'xoay') goc = 0;
    if (viec === 'nhun' || viec === 'gat') {
      const k = viec === 'gat' ? vot(u / 0.28) * (1 - em((u - 0.62) / 0.38)) : 0, a = huong * PI / 180, X = Math.sin(a), Y = Math.cos(a), n = 1 - Math.min(1, Math.abs(k)); tha(1); const len = Math.max(0, Y), xu = Math.max(0, -Y);
      g.position.set(ben * 0.05 * n + X * 0.3 * k, nhun * 0.07 * n + len * 0.36 * Math.sin(kep(u / 0.75) * PI) * (k > 0 ? 1 : 0), 0); g.scale.set(1 + (xu * 0.13 - len * 0.05) * k + (1 - nhun) * 0.03 * n, 1 + (len * 0.13 - xu * 0.24) * k - (1 - nhun) * 0.05 * n, 1 + xu * 0.1 * k); g.rotation.z = -ben * 0.07 * n - X * (0.36 - xu * 0.12) * k; h.rotation.y = X * 0.42 * k; ngua = (len * 0.3 - xu * 0.26) * k;
      if (k) for (let i = 0; i < 2; i++) { // chéo và ngang: tay phía đó vươn hết cỡ, tay kia gập qua ngực chỉ cùng hướng. Thẳng lên, thẳng xuống: hai tay song song
        const d = i ? 1 : -1, chinh = Math.abs(X) > 0.1 && Math.sign(X) === d, t = Math.abs(X) < 0.1 ? (Y > 0 ? [d * 0.86, 1.72, 0.3] : [d * 0.42, 0.28, 0.66]) : chinh ? [d * (0.5 + Math.abs(X) * 0.72), 0.88 + Y * 0.98, 0.42] : [X * 0.5, 0.82 + Y * 0.3, 0.74]; P[i] = P[i].map((q, j) => q + (t[j] - q) * k); }
      P.forEach((q, i) => dat(i, ...q)); mood = viec === 'gat' && u < 0.75 ? 'ha' : 'vui';
    }
    if (viec === 'truot') { const l = Math.sin(kep(u) * PI), w = Math.sin(u * 22) * l; g.rotation.z = w * 0.16; g.rotation.x = -l * 0.16; g.position.y = l * 0.05; dat(0, -0.9, 0.95 + w * 0.4, 0.2); dat(1, 0.9, 0.95 - w * 0.4, 0.2); mood = 'ngac'; }
    if (viec === 'xoay') { goc += dt * 15; h.rotation.y = goc; const w = Math.sin(T * 9); g.position.set(Math.sin(T * 5) * 0.09, 0.1 + Math.abs(w) * 0.13, 0); g.rotation.z = Math.sin(T * 5) * 0.09; dat(0, -0.92, 1.08 + w * 0.05, 0.06); dat(1, 0.92, 1.08 - w * 0.05, 0.06); mood = 'ha'; }
    if (viec === 'thang') { g.position.y = nhun * 0.2; g.rotation.z = ben * 0.1; mood = 'vui'; }
    if (viec === 'thua') { const w = Math.sin(T * 3); g.scale.set(1.04, 0.92 + w * 0.012, 1.04); g.rotation.x = 0.12; dat(0, -0.2, 0.62 + Math.max(0, Math.sin(T * 7)) * 0.05, 0.66); dat(1, 0.2 - Math.max(0, Math.sin(T * 7)) * 0.12, 0.64, 0.66); mood = 'buon'; }
    h.mood?.(mood); if (ngua) head.rotation.x = -ngua;
  };
  root.dien(0.001); return root;
}
