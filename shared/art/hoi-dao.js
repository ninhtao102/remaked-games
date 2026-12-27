// Sân chơi trò 9: ghép vườn đào, bàn tiệc, Vương Mẫu, bốn bạn bưng chồng đĩa theo đúng trạng thái của luật (HoiDao). Màn chơi, tờ hướng dẫn và trang duyệt dùng chung.
import { THREE, Kit, noise, star } from './ve.js';
import { MAT_AO, NANG, NHIN, laAo, makeVuonDao, suong } from './vuon-dao.js';
import { BAN_CAO, TANG, makeBanTiec, makeKhoDia, makeLoe, makeRoiDao, xepBan } from './dao-tien.js';
import { makeVuongMau } from './vuong-mau.js';
import { makeVong } from './ot-da.js';
import { CHO_NGOI } from './cho-ngoi.js';
import { makeHero } from './heroes.js';
import { tronBo } from './trang-phuc.js';
import { versionMac } from '../who.js';
import { BAN, SO } from '../../games/em-be-xoai/tro/hoi-dao-luat.js';

export { NANG, NHIN, suong };
const kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), DOWN = new THREE.Vector3(0, -1, 0), A = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), C = CHO_NGOI.map((n) => n.color);
/** Chân chồng đĩa nằm trước ngực: cao bấy nhiêu, cách người bấy nhiêu. */
export const TAY = { y: 0.64, z: 0.9 };

/* ---------- Một bạn chơi ---------- */
/** Bọc một nhân vật (makeHero) thành bạn bưng đào. so: chỗ ngồi, -1 là không vẽ vòng màu.
 *  `dien(dt, { chay, k, nx, nz, va, nga, khoe })`. k: mấy đĩa trên tay. nx, nz: chồng đang nghiêng về đâu, theo hướng của nhân vật. va: bị đụng bao nhiêu giây rồi. ngoanh: ngoái đầu về phía người xem. nga: rơi xuống ao bao nhiêu giây rồi, null là không ngã. khoe: ăn mừng. */
export function makeBanDao(v, h, hv, so = 0) {
  const root = new THREE.Group(), g = new THREE.Group(), { armL, armR, head } = h.parts, tay = [armL, armR], vai = tay.map((a) => a.position.clone()), giu = armR.children.slice(1), quan = hv === 4, dx = head.rotation.x, dy = head.rotation.y; root.add(g); g.add(h); if (so >= 0) { root.vong = makeVongNguoi(so); root.add(root.vong); }
  const sao = new THREE.Group(), k0 = new Kit(v, { gloss: 0.6, ink: 0.02 }).add(star(0.15), '#ffd93a', 0, 0, 0, { even: 1 }).done({ shadow: false }); for (let i = 0; i < 3; i++) { const o = i ? k0.clone() : k0; o.position.set(Math.cos(i * 2.1) * 0.55, 0, Math.sin(i * 2.1) * 0.55); sao.add(o); } sao.position.y = 2.1; root.add(sao);
  let T = noise(so + 3) * 9, nx = 0, nz = 0; const dat = (i, x, y, z) => { const a = tay[i]; if (quan) { a.position.set(x, y, z); a.scale.setScalar(1); return; } A.set(x, y, z).sub(vai[i]); a.scale.y = Math.max(0.9, A.length() / 0.36); a.quaternion.setFromUnitVectors(DOWN, A.normalize()); };
  root.h = h; root.dien = (dt, { chay = 0, k = 0, nx: x = 0, nz: z = 0, va = 9, nga = null, khoe = false, ngoanh = 0 } = {}) => {
    T += dt; const f = Math.min(1, dt * 14 || 1), lo = Math.hypot(x, z) > 0.16, bi = va < 0.35; nx += (x - nx) * f; nz += (z - nz) * f; h.mood(nga != null || bi ? 'ngac' : khoe ? 'vui' : k && lo ? 'ngac' : k > 5 ? 'quyet' : 'thuong'); if (!quan) for (const a of tay) a.scale.y = 1; head.rotation.x = dx; head.rotation.y = dy; h.pose(dt || 0.001, khoe ? { cheer: true } : { speed: nga != null ? 0 : Math.min(1, chay), air: nga != null });
    for (const o of giu) o.visible = !k && nga == null; const nhun = Math.abs(Math.sin(T * 14)) * 0.035 * chay; root.nhun = nhun; if (k && nga == null) { dat(0, -0.36, TAY.y - 0.02 + nhun, TAY.z - 0.06); dat(1, 0.36, TAY.y - 0.02 + nhun, TAY.z - 0.06); head.rotation.x -= k > 3 ? 0.16 : 0.06; } head.rotation.y += ngoanh;
    // chồng ngả bên nào thì người nhoài theo bên đó để đỡ
    g.rotation.set(kep(nz * 0.4, -0.22, 0.22) - (k ? 0.05 : 0), 0, kep(-nx * 0.4, -0.22, 0.22)); g.position.set(0, 0, 0); if (nga != null) { g.rotation.set(nga * 2.2, nga * 3, 0); } if (bi) g.position.x = Math.sin(T * 60) * 0.03; if (root.vong) root.vong.visible = nga == null;
    sao.visible = va < 0.8; if (sao.visible) { sao.rotation.y = T * 6; sao.scale.setScalar(Math.min(1, va * 9) * Math.min(1, (0.8 - va) * 5)); }
  }; root.dien(0.001); return root;
}
const makeVongNguoi = (so) => { const o = makeVong(0, 0.62); o.children[0].material.color.set(C[so]); return o; };
/** Một bạn của trận: q { id, hv, color, bo }, i: chỗ ngồi. */
export const banDao = (v, q, i, so = i) => { const hv = q.hv ?? versionMac(q.id); return makeBanDao(v, makeHero(q.id, { v: hv, color: q.color ?? C[i], bo: typeof q.bo === 'string' ? tronBo(q.bo) : q.bo }), hv, so); };
/** Xếp chồng lên tay một bạn đang đứng ở `o` (vị trí, hướng). chong: { k, x, z } nghiêng theo sân. Trả về ngọn chồng. */
export const bung = (kho, o, chong, seed = 0, s = o.scale.x) => { const c = Math.sin(o.rotation.y), d = Math.cos(o.rotation.y); return kho.chong(o.position.x + c * TAY.z * s, o.position.y + (TAY.y + (o.nhun ?? 0)) * s, o.position.z + d * TAY.z * s, chong, { s, seed }); };
/** Đổi độ nghiêng theo sân sang độ nghiêng theo hướng nhân vật. */
export const theoNguoi = (r, x, z) => ({ nx: x * Math.cos(r) - z * Math.sin(r), nz: x * Math.sin(r) + z * Math.cos(r) });

/* ---------- Cả sân ---------- */
/** ban: bốn nhân vật hoặc null. `tick(dt, t, g)`: g là trận theo luật, null là sân trống. `tin(e)`: tin của luật. */
export function makeSanDao(v, { ban = null } = {}) {
  const root = new THREE.Group(), vuon = makeVuonDao(v), tiec = makeBanTiec(v), vm = makeVuongMau(v), kho = makeKhoDia(v, 130); let bo = 1, tong = 0, vui = 0, viec = 'ngoi', con = 0, T = 0; const roi = makeRoiDao(v, kho, (x, z) => laAo(bo)(x, z), MAT_AO), loe = [0, 1, 2, 3].map(() => makeLoe(v)), dinh = [0, 1, 2, 3].map(() => new THREE.Vector3());
  tiec.position.set(BAN.x, 0.12, BAN.z); vm.position.set(BAN.x, 0.34, BAN.z - 1.35); vm.scale.setScalar(1.06); root.add(vuon, tiec, vm, kho, roi, ...loe); const nguoi = ban ? ban.map((q, i) => { if (!q) return null; const b = q.isObject3D ? q : banDao(v, q, i); root.add(b); return b; }) : []; const lam = (w, s) => { viec = w; con = s; };
  Object.assign(root, { vuon, tiec, vm, kho, nguoi, roi }); root.don = () => { tong = 0; vui = 0; viec = 'ngoi'; con = 0; bo = 1; roi.don(); };
  /** Đưa bốn bạn vào sân, hoặc cho về hết (null). Sân dựng một lần, trận nào cũng dùng lại. */
  root.vao = (l) => { nguoi.forEach((b) => b?.removeFromParent()); nguoi.length = 0; if (l) { nguoi.push(...l); root.add(...l.filter(Boolean)); } };
  /** Chỗ trên đầu bạn thứ i, để vẽ huy hiệu và điểm. */
  root.dauBan = (i, r = new THREE.Vector3(), y = 2.3) => r.copy(nguoi[i].position).setY(nguoi[i].position.y + y); root.dinh = dinh; root.xep = (n) => { tong = n; };
  root.tin = (e) => {
    if (e.t === 'roi') { const m = Math.hypot(e.nx, e.nz) || 1; roi.roi(dinh[e.i], e.nx / m, e.nz / m); if (viec !== 'ngac' && viec !== 'vo') lam('ngac', 0.7); } if (e.t === 'nga') { roi.toe(e.x, e.z, 18); for (let i = 0; i < Math.min(e.k, 7); i++) roi.roi(A.set(e.x, 0.8 + i * TANG, e.z), noise(i + e.k) - 0.5, noise(i + 9) - 0.5, 1.2); lam('ngac', 1); }
    if (e.t === 'dat') { tong += e.k; const l = loe[e.i]; l.position.set(BAN.x + (e.i - 1.5) * 0.7, BAN_CAO + 0.7, BAN.z + 0.9); l.no(0.8 + e.k * 0.06); if (e.k >= 4) { lam('vo', 1.7); vui = 1; } else if (e.k > 1) lam('thich', 1.2); }
  };
  root.tick = (dt, t, g = null) => {
    T = t; con -= dt; if (con < 0) viec = t % 17 > 13 ? 'an' : 'ngoi'; vui = Math.max(0, vui - dt * 0.7); kho.bat(); let gan = null, it = 99; if (g) { bo = g.bo; const s = g.sapMat; vuon.tick(dt, t, { con: g.bo, sang: s == null || !g.bo ? 0 : 0.5 - 0.5 * Math.cos((g.t - g.dai * SO.sang) * (s < 2 ? 14 : 7)), vui: Math.max(vui, g.xong ? 0.8 : 0) }); } else vuon.tick(dt, t, { con: bo, vui });
    if (g) g.ban.forEach((b, i) => { const o = nguoi[i]; if (!o) return; o.visible = b.o !== 'an' && !(b.o === 've' && !b.di) && !(b.o === 'nga' && b.y < -2.4); o.position.set(b.x, b.y, b.z); o.rotation.y = b.huong; const n = theoNguoi(b.huong, b.chong.x, b.chong.z); o.dien(dt, { chay: b.di, k: b.chong.k, ...n, va: b.va, nga: b.o === 'nga' ? b.luc : null, khoe: g.xong && b.o === 'di' && !b.chong.k, ngoanh: b.chong.k ? -Math.sin(b.huong) * 0.75 : 0 }); if (!o.visible) return; if (b.o === 'di' && b.chong.k) { dinh[i].copy(bung(kho, o, b.chong, i * 13)); const r = Math.hypot(b.x - BAN.x, b.z - BAN.z); if (r < it) { it = r; gan = b; } } });
    xepBan(kho, BAN.x, BAN_CAO + 0.14, BAN.z, tong); roi.tick(dt); kho.xong(); loe.forEach((l) => l.tick(dt)); vm.dien(dt, t, { viec, nhin: gan ? kep((gan.x - BAN.x) * 0.14, -0.7, 0.4) : Math.sin(t * 0.5) * 0.25 });
  }; return root;
}
/** Ánh sáng của vườn, dùng chung cho màn chơi và trang duyệt. */
export function denDao(hemi, key, r = 12) { hemi.color.set(NANG.tren); hemi.groundColor.set(NANG.duoi); hemi.intensity = NANG.nen; key.color.set(NANG.color); key.intensity = NANG.power; key.position.set(...NANG.pos); Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 46 }); key.shadow.bias = -0.0006; key.shadow.radius = 3; }
/** Một bạn bưng chồng đào đang chực đổ, đĩa trên cùng văng ra. Dùng cho ảnh đại diện. */
export function makeAnhDao(v, [a, bo], i = 0) {
  const g = new THREE.Group(), b = banDao(v, { id: a, bo }, i % 4, -1), kho = makeKhoDia(v, 8), nen = new THREE.Mesh(new THREE.PlaneGeometry(15, 15), new THREE.MeshBasicMaterial({ fog: false, map: nenTrang() })), P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(); nen.position.z = -4; b.position.set(0.56, -1.32, 0.3); b.rotation.y = -1.1; b.scale.setScalar(1.04); g.add(nen, b, kho);
  g.dien = (dt, t) => { const x = -0.34 + Math.sin(t * 2.3 + i) * 0.05, z = 0.04; b.dien(dt || 0.03, { chay: 0.3, k: 4, ngoanh: 0.8, ...theoNguoi(b.rotation.y, x, z) }); kho.bat(); P.copy(bung(kho, b, { k: 4, x, z }, i * 7)); P.x -= 0.1; P.y += 0.14 + Math.sin(t * 2.3 + i) * 0.05; kho.dia(P, Q.setFromEuler(E.set(0.15, i, 0.62)), 1.04); kho.xong(); }; g.dien(0, i); return g;
}
function nenTrang() { const c = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }), q = c.getContext('2d'), g = q.createRadialGradient(256, 236, 20, 256, 256, 270); g.addColorStop(0, '#fff6d8'); g.addColorStop(0.4, '#ffb9c9'); g.addColorStop(1, '#c2447c'); q.fillStyle = g; q.fillRect(0, 0, 512, 512); q.translate(256, 240); q.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 14; i++) { q.rotate(Math.PI / 7); q.beginPath(); q.moveTo(0, 0); q.lineTo(400, -46); q.lineTo(400, 46); q.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
