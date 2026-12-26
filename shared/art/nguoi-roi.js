// Dáng của trò 6 (Lẻn vào âm phủ): rơi, uốn theo tám hình nét, mười bốn dáng thể dục, đập vào tường, cháy sém rồi tỉnh lại. Dùng được cho mọi nhân vật của hệ thống.
// Nhân vật gốc tay chân ngắn, không gập được, nên lúc rơi thì thay bằng tay chân dẻo hai khúc, lấy đúng màu áo của nhân vật đó. Quân cờ không có chân: hai nắm đấm bay tới đúng chỗ bàn tay.
import { THREE, Kit, PI, ball, lathe, toon, drawn, detail } from './ve.js';
import { gocVe } from '../../games/em-be-xoai/tro/am-phu-luat.js';

const kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), em = (u) => { const k = kep(u); return k * k * (3 - 2 * k); }, H = (g) => [Math.sin(g * PI / 180), Math.cos(g * PI / 180)];
/** Vóc của nhân vật lúc rơi. dau: tâm đầu và bán kính. */
export const VOC = { vai: [0.33, 0.74], hong: [0.17, 0.22], tay: [0.42, 0.4], chan: [0.4, 0.38], dau: [0, 1.14, 0.5], ban: 0.15 }, CO = 0.86; // CO: nhân vật thu nhỏ chừng này cho vừa cái lỗ
/** Tám hình nét: hai tay chỉ một phía, hai chân chỉ một phía, thân là đoạn giữa. nga: cả người nằm ngang. */
export const UON = { ngang: { tay: 0, chan: 180, nga: -90 }, doc: { tay: 0, chan: 180 }, L: { tay: 0, chan: 90 }, J: { tay: 0, chan: 270 }, bay: { tay: 270, chan: 180 }, bacP: { tay: 270, chan: 90 }, bacT: { tay: 90, chan: 270 }, moc: { tay: 270, chan: 270 } };
/** Tay giơ lên thì giãn ra, cho bàn tay ló khỏi mũ. y: phần hướng lên của khúc tay. */
const gian = (y) => 1 + 0.5 * Math.max(0, y) ** 3;
export const gocUon = (ten) => { const { tay: t, chan: c } = UON[ten]; return t % 180 ? [t, t, t, t, c, c, c, c] : [t - 4, t, t + 4, t, ...(c === 180 ? [184, 182, 176, 178] : [c, c, c, c])]; };
/** Tám góc thành vị trí các khớp [x, y], gốc ở chân nhân vật. Trả thêm `giua`: tâm của cả dáng, để đặt dáng vào giữa lỗ. */
export function xuong(g, { vai, hong, tay, chan, dau, ban } = VOC) {
  const noi = (o, a, l, t) => { const [x, y] = H(a); if (t) l *= gian(y); return [o[0] + x * l, o[1] + y * l]; }, o = { vai: [], khuyu: [], tay: [], hong: [], goi: [], chan: [], dau }; [-1, 1].forEach((d, i) => { const v = [vai[0] * d, vai[1]], k = noi(v, g[i * 2], tay[0], 1), q = [hong[0] * d, hong[1]], e = noi(q, g[4 + i * 2], chan[0]); o.vai.push(v); o.khuyu.push(k); o.tay.push(noi(k, g[i * 2 + 1], tay[1], 1)); o.hong.push(q); o.goi.push(e); o.chan.push(noi(e, g[5 + i * 2], chan[1])); });
  const l = [...o.khuyu, ...o.tay, ...o.goi, ...o.chan].map(([x, y]) => [x, y, ban]).concat([dau]), m = (k) => (Math.min(...l.map((q) => q[k] - q[2])) + Math.max(...l.map((q) => q[k] + q[2]))) / 2; o.giua = [m(0), m(1)]; return o;
}

const Y = new THREE.Vector3(0, -1, 0), A = new THREE.Vector3(), khoi = () => drawn(64, 64, (c) => { const g = c.createRadialGradient(28, 26, 4, 32, 32, 30); g.addColorStop(0, 'rgba(236,228,238,.95)'); g.addColorStop(0.6, 'rgba(176,160,182,.7)'); g.addColorStop(1, 'rgba(140,120,150,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }); let KHOI = null, THAN = null;
/** Màu áo ở cánh tay của nhân vật, đọc thẳng từ hình. */
const mauTay = (arm, du) => { let c = null; arm.traverse((o) => { const a = !c && o.isMesh && o.geometry.attributes.color; if (!a) return; const n = Math.min(60, a.count); c = new THREE.Color(0, 0, 0); for (let i = 0; i < n; i++) { c.r += a.getX(i) / n; c.g += a.getY(i) / n; c.b += a.getZ(i) / n; } }); return c ?? new THREE.Color(du); };

/** h: nhân vật, hv: version của nhân vật (4 là quân cờ). `dien(dt, { viec, goc, u, xoay })`: viec roi | nhay | hinh | dang | dap | chay | tinh | dung | thang | thua; goc: tám góc của dáng; hinh: tên hình nét; u: 0..1 trong việc đó. Gốc của root là giữa người. */
export function makeBanRoi(v, h, hv, so = 0) {
  const root = new THREE.Group(), g = new THREE.Group(), nga = new THREE.Group(), { armL, armR, legL, legR, head } = h.parts, quan = hv === 4, rig = h.rig; root.add(nga); nga.add(g); g.add(h); let T = so * 1.7, giua = [0, 0.8], lan = 0, sem = false; const vai0 = [armL, armR].map((a) => a.position.clone()), giu = armR.children.slice(1);
  const G = [300, 330, 60, 30, 200, 210, 160, 150].map((a) => { const [x, y] = H(a); return new THREE.Vector2(x, y); }), Z = [0.16, 0.16], K = (f, o) => { const k = new Kit(Math.min(v, hv === 4 ? 3 : hv), { gloss: 0.35, ink: 0.015, ...o }); f(k); return k.done(); };
  const ao = mauTay(armL, h.mau.hand), khuc = (l, r1, r2, c, them) => K((k) => { k.add(lathe([[0, r1 * 0.95], [r1 * 0.72, r1 * 0.66], [r1, 0], [(r1 + r2) / 2, -l / 2], [r2, -l], [r2 * 0.7, -l - r2 * 0.66], [0, -l - r2 * 0.95]], 18), c); them?.(k); });
  const chi = quan ? [] : [0, 1].map((i) => { const d = i ? 1 : -1, V = VOC, q = { nam: K((k) => k.add(ball(0.135, 18), h.mau.hand, 0, -0.06, 0.01).add(ball(0.052, 10), h.mau.hand, -0.1 * d, -0.02, 0.07)), bap: khuc(V.tay[0], 0.098, 0.082, ao), cang: khuc(V.tay[1], 0.082, 0.074, ao), dui: khuc(V.chan[0], 0.118, 0.098, ao), ong: khuc(V.chan[1], 0.098, 0.088, ao, (k) => k.add(ball(0.16, 18), h.mau.foot, 0, -V.chan[1] - 0.05, 0.05, { sy: 0.66, sz: 1.25 })) }; Object.values(q).forEach((o) => rig.add(o)); return q; });
  const noi = (o, x, y, z, a) => { o.position.set(x, y, z); A.set(a.x, a.y, 0).normalize(); o.quaternion.setFromUnitVectors(Y, A); };
  const D = detail(), khoiS = Array.from({ length: [0, 3, 5, 6][D] }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: KHOI ??= khoi(), transparent: true, depthWrite: false })); s.visible = false; root.add(s); return s; }), meshes = []; h.traverse((o) => { if (o.isMesh && o !== h.face?.mesh && !Array.isArray(o.material) && o.material.vertexColors && o.material.side !== THREE.BackSide) meshes.push([o, o.material]); });
  /** Ám khói đen, chỉ còn hai mắt sáng. */
  const am = (on) => { if (on === sem) return; sem = on; THAN ??= toon({ v: 3, vertex: true, color: '#4c4048' }); meshes.forEach(([o, m]) => { o.material = on ? THAN : m; }); };
  root.h = h; root.dien = (dt, { viec = 'roi', goc = null, hinh = null, u = 0, xoay = 0, nhanh = 16 } = {}) => {
    T += dt; const s = Math.sin, bay = viec !== 'dung' && viec !== 'thang' && viec !== 'thua'; let g8, nz = 0, mood = 'ngac', q = 14, sc = [1, 1, 1], dy = 0, quay = 0;
    if (viec === 'hinh') { g8 = gocUon(hinh); nz = UON[hinh].nga ?? 0; mood = 'ha'; q = nhanh; } else if (viec === 'dang') { g8 = goc; mood = 'vui'; q = nhanh; quay = xoay; }
    else if (viec === 'dap') { g8 = [285, 300, 75, 60, 225, 235, 135, 125]; mood = 'ngac'; q = 40; const k = Math.sin(kep(u * 3) * PI / 2); sc = [1 + 0.16 * k, 1 + 0.12 * k, 1 - 0.62 * k]; }
    else if (viec === 'chay') { g8 = [240 + s(T * 3) * 6, 200, 120 - s(T * 3) * 6, 160, 192, 200, 168, 160]; mood = 'ngac'; nz = s(T * 5) * 9; q = 9; }
    else if (viec === 'tinh') { const r = em(u) * 360 * 2; g8 = [230, 170, 130, 190, 200, 170, 160, 190]; mood = u > 0.6 ? 'vui' : 'buon'; q = 14; quay = r; }
    else if (viec === 'nhay') { const k = Math.sin(kep(u) * PI); g8 = u < 0.25 ? [215, 190, 145, 170, 200, 175, 160, 185] : [325, 345, 35, 15, 215, 170, 145, 190]; dy = 0; q = 20; mood = 'ha'; sc = [1 - 0.06 * k, 1 + 0.1 * k, 1]; }
    else if (viec === 'dung') { g8 = [205, 185 + s(T * 2) * 3, 155, 175 - s(T * 2) * 3, 182, 181, 178, 179]; mood = 'thuong'; }
    else if (viec === 'thang') { const w = s(T * 9) * 10; g8 = [325 + w, 350 + w, 35 + w, 10 + w, 190, 185, 170, 175]; dy = Math.abs(s(T * 5)) * 0.3; mood = 'vui'; }
    else if (viec === 'thua') { const w = s(T * 14) * 9; g8 = [222, 110 + w, 138, 250 - w, 183, 182, 177, 178]; mood = 'buon'; }
    else { const a = s(T * 7.5) * 16, b = s(T * 7.5 + 1.4) * 18; g8 = [302 + a, 336 + b, 58 + b, 24 + a, 206 + b * 0.8, 196 - a, 154 + a * 0.8, 164 - b]; nz = s(T * 1.6 + so) * 7; mood = so % 2 ? 'ha' : 'ngac'; q = 12; }
    const f = dt ? 1 - Math.exp(-q * dt) : 1; G.forEach((e, i) => { const [x, y] = H(g8[i]); e.x += (x - e.x) * f; e.y += (y - e.y) * f; if (e.x * e.x + e.y * e.y < 1e-3) e.set(x, y); });
    h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); h.pose(dt || 0.001, bay ? { air: true } : {}); rig.position.y = 0; rig.rotation.set(0, 0, 0); const V = VOC, goc8 = G.map((e) => Math.atan2(e.x, e.y) * 180 / PI), k = xuong(goc8);
    if (quan) [armL, armR].forEach((a, i) => { a.position.set(k.tay[i][0] * 1.12, k.tay[i][1], 0.32); a.scale.setScalar(1); a.rotation.set(0, 0, 0); });
    else { armL.visible = armR.visible = legL.visible = legR.visible = false; const cheo = [0, 1].map((i) => Math.sign(G[i * 2].x) === (i ? -1 : 1) && Math.abs(G[i * 2].x) > 0.8); chi.forEach((q, i) => { const z = cheo[i] ? 0.46 : G[i * 2].y > 0.6 ? -0.06 : 0.1, lech = cheo[i] ? -0.2 : 0, zc = 0.02 + (Math.abs(G[4 + i * 2].x) > 0.9 && Math.sign(G[4 + i * 2].x) === (i ? -1 : 1) ? 0.2 : 0); Z[i] += (z - Z[i]) * f; const g1 = G[i * 2], g2 = G[i * 2 + 1]; noi(q.bap, k.vai[i][0], k.vai[i][1] + lech, Z[i], g1); q.bap.scale.y = gian(g1.y / g1.length()); noi(q.cang, k.khuyu[i][0], k.khuyu[i][1] + lech, Z[i] + 0.02, g2); q.cang.scale.y = gian(g2.y / g2.length()); noi(q.nam, k.tay[i][0], k.tay[i][1] + lech, Z[i] + 0.03, g2); noi(q.dui, k.hong[i][0], k.hong[i][1], zc, G[4 + i * 2]); noi(q.ong, k.goi[i][0], k.goi[i][1], zc, G[5 + i * 2]); }); }
    giu.forEach((o) => { o.visible = false; }); const c = bay ? k.giua : [0, 0]; giua = giua.map((x, i) => x + (c[i] - x) * f); g.position.set(-giua[0], -giua[1] + (bay ? 0 : dy), 0); lan += (nz - lan) * f; nga.rotation.set(0, quay * PI / 180, lan * PI / 180); nga.scale.set(...sc); if (quan && viec === 'hinh') { const l = UON[hinh].chan === 90 ? 1 : UON[hinh].chan === 270 ? -1 : 0; h.rotation.z = l * 0.34; }
    am(viec === 'chay' || (viec === 'dap' && u > 0.5)); const kh = viec === 'chay' ? 1 : viec === 'tinh' ? 1 - u : 0; khoiS.forEach((e, i) => { const w = (T * 0.9 + i / khoiS.length) % 1; e.visible = kh > 0.05; e.position.set(s(i * 2.3 + T) * 0.35, 0.5 + w * 1.1, 0.3); e.scale.setScalar((0.22 + w * 0.5) * kh); e.material.opacity = (1 - w) * 0.85; }); h.mood?.(mood); if (mood === 'vui' || viec === 'hinh') head.rotation.x = -0.08;
  };
  root.dien(0, { viec: 'roi' }); return root;
}
/** Dáng thể dục theo tên. */
export const viecDang = (ten, lat = false) => ({ viec: 'dang', goc: gocVe(ten, lat), xoay: ten === 'lunge' ? (lat ? -38 : 38) : 0 });
