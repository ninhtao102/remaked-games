// Sân chơi trò 8: ghép sân băng, máng cỏ, ngựa trời, bốn bạn theo đúng trạng thái của luật (NguaTroi). Màn chơi, tờ hướng dẫn và trang duyệt dùng chung.
import { THREE, Kit, noise, ball, gem, halo, star } from './ve.js';
import { CAO_MANG, NANG, NHIN, makeSanBang, suong } from './san-ngua.js';
import { makeBoCo, makeChuong, makeMang, makeMuiTen, makeNgua, makeRoiCo, makeVongSang, xich } from './ngua-troi.js';
import { DOI, makeVong } from './ot-da.js';
import { CHO_NGOI } from './cho-ngoi.js';
import { makeHero } from './heroes.js';
import { tronBo } from './trang-phuc.js';
import { versionMac } from '../who.js';
import { MANG, NGUA, SO, VONG, cao } from '../../games/em-be-xoai/tro/ngua-troi-luat.js';

export { NANG, NHIN, suong };
const kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), DOWN = new THREE.Vector3(0, -1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), C = CHO_NGOI.map((n) => n.color);
export const NHIN_NGUA = 1.18; // hướng ngựa quay mặt, chếch về phía người xem

/* ---------- Một bạn chơi ---------- */
/** Bong bóng khí lúc lao: trong ở giữa, đậm màu ở rìa, nên vẫn thấy rõ người bên trong. */
const matBong = (mau) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { m: { value: new THREE.Color(mau) }, a: { value: 0 } }, vertexShader: 'varying vec3 n,e;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-q.xyz);gl_Position=projectionMatrix*q;}', fragmentShader: 'varying vec3 n,e;uniform vec3 m;uniform float a;void main(){float r=1.-max(0.,dot(normalize(n),normalize(e)));gl_FragColor=linearToOutputTexel(vec4(mix(m,vec3(1.),smoothstep(.75,1.,r)*.7),a*(.1+.8*r*r*r)));}' });
/**
 * Bọc một nhân vật (makeHero) thành bạn chăn ngựa. so: đội nào, -1 là không vẽ vòng màu đội.
 * `dien(dt, { chay, co, lao, trung, khoe })`. co: 0 là tay không, tới 1 là bó đầy. lao: 0..1 lướt còn bao nhiêu. trung: bị đụng bao nhiêu giây rồi. khoe: ăn mừng.
 */
export function makeBanNgua(v, h, hv, so = 0) {
  const root = new THREE.Group(), g = new THREE.Group(), { armL, armR, head } = h.parts, tay = [armL, armR], vai = tay.map((a) => a.position.clone()), giu = armR.children.slice(1), quan = hv === 4, bo = makeBoCo(v); root.add(g); g.add(h, bo); if (so >= 0) { root.vong = makeVong(so, 0.66); root.add(root.vong); }
  const mau = so < 0 ? '#ffe27a' : DOI[so].sang, bong = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), matBong(mau)), quang = halo(mau, 3, 0), vet = [0, 1, 2, 3, 4].map((i) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.05 + (i % 2) * 0.025, 1.2, 4, 8).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffffff' : mau, transparent: true, opacity: 0.8, depthWrite: false })); m.position.set((i - 2) * 0.27, 0.42 + noise(i) * 0.95, -1.15 - noise(i + 4) * 0.4); return m; }); bong.position.y = quang.position.y = 0.95; const lao = new THREE.Group(); lao.add(bong, ...vet); root.add(lao, quang);
  const sao = new THREE.Group(), k = new Kit(v, { gloss: 0.6, ink: 0.02 }).add(star(0.17), '#ffd93a', 0, 0, 0, { even: 1 }).done({ shadow: false }); for (let i = 0; i < 4; i++) { const o = i ? k.clone() : k; o.position.set(Math.cos(i * Math.PI / 2) * 0.62, 0, Math.sin(i * Math.PI / 2) * 0.62); sao.add(o); } sao.position.y = 2.15; root.add(sao);
  let T = noise(so + 3) * 9, om = 0, L = 0; const dat = (i, x, y, z) => { const a = tay[i]; if (quan) { a.position.set(x, y, z); a.scale.setScalar(1); return; } A.set(x, y, z).sub(vai[i]); a.scale.y = Math.max(0.9, A.length() / 0.36); a.quaternion.setFromUnitVectors(DOWN, A.normalize()); };
  root.h = h; root.bo = bo; root.dien = (dt, { chay = 0, co = 0, lao: l = 0, trung = 9, khoe = false } = {}) => {
    T += dt; const nga = trung < SO.khung + 0.25, u = kep(trung / (SO.khung + 0.25)); L += ((l > 0 ? 1 : 0) - L) * Math.min(1, dt * 18 || 1); om += ((co > 0 ? 1 : 0) - om) * Math.min(1, dt * 16 || 1);
    h.mood(nga ? 'ngac' : l > 0 ? 'quyet' : 'thuong'); if (!quan) for (const a of tay) a.scale.y = 1; h.pose(dt || 0.001, khoe ? { cheer: true } : { speed: nga ? 0 : Math.min(1, chay), air: nga && u < 0.6 }); const buoc = Math.sin(T * 14) * 0.05 * chay;
    for (const o of giu) o.visible = !(co > 0 || l > 0 || nga); bo.visible = co > 0; if (co > 0) { bo.den(co); bo.position.set(0, 0.62 + buoc, 0.68); bo.rotation.set(0.1, 0, Math.sin(T * 7) * 0.05 * chay); bo.scale.multiplyScalar(0.55 + om * 0.45); const r = co > 0.58 ? 0.3 : co > 0.22 ? 0.22 : 0.14; dat(0, -0.25, 0.53 + buoc, 0.7 + r); dat(1, 0.25, 0.7 + buoc, 0.7 + r); }
    if (l > 0 && !co) { dat(0, -0.46, 0.92, -0.32); dat(1, 0.46, 0.92, -0.32); }
    g.rotation.set(L * 0.42 + (nga ? -0.75 * Math.sin(Math.min(1, u * 1.3) * Math.PI) : 0), nga ? (1 - (1 - u) ** 2) * Math.PI * 2 : 0, 0); g.position.set(0, nga ? Math.sin(Math.min(1, u * 1.6) * Math.PI) * 0.55 : L * 0.06, 0); g.scale.set(1 - L * 0.06, 1 - L * 0.04, 1 + L * 0.14); if (nga) head.rotation.z = Math.sin(T * 16) * 0.16 * (1 - u);
    lao.visible = L > 0.05; bong.material.uniforms.a.value = L; bong.scale.set(0.86, 0.98, 1.15 + L * 0.2); vet.forEach((m, i) => { m.material.opacity = L * 0.85; m.scale.z = 0.5 + ((T * 9 + i * 0.37) % 1) * 0.9; }); quang.material.opacity = 0.22 * L; sao.visible = trung < 1.1; if (sao.visible) { sao.rotation.y = T * 5; sao.position.y = 2.15 + (nga ? 0.2 : 0); sao.scale.setScalar(Math.min(1, trung * 8) * Math.min(1, (1.1 - trung) * 5)); }
  }; root.dien(0.001); return root;
}
/** Bốn bạn của trận: ds [{ id, hv, color, bo }] theo chỗ ngồi, cua: từ chiaDoi. */
export const banNgua = (v, q, i, so) => { const hv = q.hv ?? versionMac(q.id); return makeBanNgua(v, makeHero(q.id, { v: hv, color: q.color ?? C[i], bo: typeof q.bo === 'string' ? tronBo(q.bo) : q.bo }), hv, so); };

/* ---------- Cả sân ---------- */
/** ban: bốn nhân vật hoặc null. cua: chỗ ngồi nào đội nào. `tick(dt, t, g)`: g là trận theo luật, null là sân trống. `tin(e)`: tin của luật. */
export function makeSanNgua(v, { ban = null, cua = [{ doi: 0 }, { doi: 0 }, { doi: 1 }, { doi: 1 }] } = {}) {
  const root = new THREE.Group(), san = makeSanBang(v), ngua = makeNgua(v), chuong = makeChuong(v, NGUA.r), co = makeRoiCo(v, cao), vun = makeRoiCo(v, cao), chi = makeMuiTen(v), chi2 = makeMuiTen(v); root.add(san, co, vun, chi, chi2); vun.geometry.dispose(); vun.geometry = gem(0.06); for (let i = 0; i < vun.count; i++) vun.setColorAt(i, new THREE.Color(i % 2 ? '#ffffff' : '#bfe6ff'));
  const o = new THREE.Group(); o.position.set(NGUA.x, 0, NGUA.z); o.rotation.y = NHIN_NGUA; ngua.position.z = -0.12; ngua.scale.setScalar(0.96); o.add(chuong, ngua); root.add(o);
  const mang = san.gian.map((g, i) => { const m = makeMang(v), k = new Kit(v, { gloss: 0.7, ink: 0.014 }); m.position.set(0, CAO_MANG, 0.45); m.scale.setScalar(1.08); m.rotation.x = 0.12; g.add(m); for (const d of [-1, 1]) xich(k, [d * 1.42, CAO_MANG + 1.2, 0.72], [d * 1.86, CAO_MANG + 1.52, 1.0], 0.02, 0.9); for (const d of [-1, 1]) xich(k, [d * 1.2, CAO_MANG + 0.95, 0.1], [d * 1.5, 4.0, -0.4], 0.06, 0.9); g.add(k.done({ shadow: false })); const s = makeVongSang(v, VONG); s.position.set(MANG[i].x, 0, MANG[i].z); root.add(s); return { m, s, k: 0, lac: 0 }; });
  const nguoi = ban ? ban.map((q, i) => { if (!q) return null; const b = q.isObject3D ? q : banNgua(v, q, i, cua[i].doi); root.add(b); return b; }) : [], loe = halo('#ffffff', 3.4, 0); root.add(loe); let an = 99, vui = 0, sang = 0, nhin = 0, gio = 0, roi = 0; const S = { ngua, chuong, mang, nguoi, san, co };
  Object.assign(root, S); root.don = () => { an = 99; vui = 0; sang = 0; gio = 0; loe.material.opacity = 0; co.don(); vun.don(); mang.forEach((q) => { q.k = 0; }); };
  /** Đưa bốn bạn vào sân, hoặc cho về hết (null). Sân dựng một lần, trận nào cũng dùng lại. */
  root.vao = (l) => { nguoi.forEach((b) => b?.removeFromParent()); nguoi.length = 0; if (l) { nguoi.push(...l); root.add(...l.filter(Boolean)); } };
  /** Chỗ trên đầu bạn thứ i, để vẽ huy hiệu và điểm. */
  root.dauBan = (i, r = new THREE.Vector3(), y = 2.35) => r.copy(nguoi[i].position).setY(nguoi[i].position.y + y); root.dauNgua = (r = new THREE.Vector3(), y = 3.05) => r.set(NGUA.x + 0.7, y, NGUA.z);
  root.tin = (e) => {
    const p = nguoi[e.i]?.position; if (e.t === 'nhat' && p) { co.roi(p.x, 1.1, p.z, 12, 1.2); mang[e.mang].lac = 1; } if (e.t === 'an') { an = 0; vui = e.diem; sang = 1; ngua.mieng(A); root.worldToLocal(A); co.roi(A.x, A.y, A.z, 16, 1.4); }
    if (e.t === 'dung') { const q = nguoi[e.bi]?.position; if (q) { loe.position.set(q.x, 1.1, q.z); loe.material.opacity = 1; vun.roi(q.x, 0.5, q.z, 9, 1.5); if (e.hao) co.roi(q.x, 1, q.z, 12, 1.6); } } if (e.t === 'lao' && p) vun.roi(p.x, 0.12, p.z, 6, 1);
  };
  root.tick = (dt, t, g = null) => {
    san.tick(dt, t); an += dt; sang = Math.max(0, sang - dt * 0.9); loe.material.opacity = Math.max(0, loe.material.opacity - dt * 6); co.tick(dt); vun.tick(dt); roi += dt; const nha = roi > 0.16; if (nha) roi = 0;
    mang.forEach((q, i) => { const on = g && !g.xong && g.mang === i; q.k = kep(q.k + (on ? 1 : -1) * dt / 0.45 + (on && g.t < 0.05 ? 1 : 0)); q.lac = Math.max(0, q.lac - dt * 2.4); q.m.sang(q.k); q.m.tick(t); q.m.rotation.z = Math.sin(t * 1.1 + i) * 0.015 + Math.sin(q.lac * 16) * q.lac * 0.07; q.s.den(q.k); q.s.tick(t); });
    let gan = null, it = 99; if (g) g.ban.forEach((b, i) => { const o = nguoi[i]; if (!o) return; o.position.set(b.x, b.y, b.z); o.rotation.y = b.huong; const L = SO.laoLau * (b.co ? 0.5 : 1); o.dien(dt, { chay: b.di, co: b.co ? Math.max(0.02, (b.co - SO.it) / (SO.gia - SO.it)) : 0, lao: b.lao / L, trung: b.trung }); if (b.co) { const r = Math.hypot(b.x - NGUA.x, b.z - NGUA.z); if (r < it) { it = r; gan = b; } if (nha && b.di > 0.3) co.roi(b.x, 0.75, b.z, 1, 0.5); } });
    const yaw = gan ? Math.atan2(gan.x - NGUA.x, gan.z - NGUA.z) - NHIN_NGUA : Math.sin(t * 0.6) * 0.35 - 0.3; nhin = kep(Math.atan2(Math.sin(yaw), Math.cos(yaw)), -1.1, 0.9); ngua.dien(dt, t, { viec: an < 0.55 ? 'nhai' : an < 1.5 && vui > 900 ? 'vui' : an < 1.1 ? 'nhai' : gan && it < 4.6 ? 'ha' : 'ngong', nhin, sang });
    chi.visible = !!g && !g.xong && g.t - g.luot * g.moiLuot < 4.5; if (chi.visible) { const q = san.gian[g.mang]; chi.position.set(q.position.x, CAO_MANG + 2.15, q.position.z).addScaledVector(B.set(Math.sin(q.rotation.y), 0, Math.cos(q.rotation.y)), 0.6); chi.tick(t); } chi2.visible = !!gan && !g.xong && gio < 9 && an > 1.2; if (gan) gio += dt; if (chi2.visible) { chi2.position.set(NGUA.x + 0.5, 3.5, NGUA.z + 0.1); chi2.scale.setScalar(0.95); chi2.tick(t + 0.3); }
  }; return root;
}
/** Ánh sáng của sân, dùng chung cho màn chơi và trang duyệt. */
export function denNgua(hemi, key, r = 12) { hemi.color.set(NANG.tren); hemi.groundColor.set(NANG.duoi); hemi.intensity = NANG.nen; key.color.set(NANG.color); key.intensity = NANG.power; key.position.set(...NANG.pos); Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 46 }); key.shadow.bias = -0.0006; key.shadow.radius = 3; }
/** Một bạn ôm bó cỏ, ngựa thò đầu qua rào ngóng theo. Dùng cho ảnh đại diện. */
export function makeAnhNgua(v, [a, bo], i = 0) {
  const g = new THREE.Group(), b = banNgua(v, { id: a, bo }, i % 4, -1), n = makeNgua(v), co = makeRoiCo(v, () => -3), nen = new THREE.Mesh(new THREE.PlaneGeometry(15, 15), new THREE.MeshBasicMaterial({ fog: false, map: nenTrang() })); nen.position.z = -4; b.position.set(0.66, -1.22, 0.45); b.rotation.y = -0.22; b.scale.setScalar(0.92); n.position.set(-1.0, -1.66, -1.15); n.rotation.y = 0.42; n.scale.setScalar(1.02); g.add(nen, n, b, co); let c = 0;
  g.dien = (dt, t) => { b.dien(dt || 0.03, { chay: 0.25, co: 1 }); n.dien(dt || 0.03, t, { viec: 'ha', nhin: 0.35 }); if ((c += dt) > 0.4) { c = 0; co.roi(0.5, -0.3, 0.9, 2, 0.8); } co.tick(dt); }; g.dien(0, i); return g;
}
function nenTrang() { const c = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }), q = c.getContext('2d'), g = q.createRadialGradient(256, 236, 20, 256, 256, 270); g.addColorStop(0, '#fff4c8'); g.addColorStop(0.36, '#8fc4f4'); g.addColorStop(1, '#2c4aa4'); q.fillStyle = g; q.fillRect(0, 0, 512, 512); q.translate(256, 240); q.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 14; i++) { q.rotate(Math.PI / 7); q.beginPath(); q.moveTo(0, 0); q.lineTo(400, -46); q.lineTo(400, 46); q.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
