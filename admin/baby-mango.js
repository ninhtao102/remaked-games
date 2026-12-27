// Mục Baby Mango trong trang admin, trò 1: trang phục, trứng đá, vách núi, khung cảnh, các bảng. Trò 2 tới 8 ở baby-mango-2.js tới -8.js, phần truyện ở baby-mango-truyen.js.
// `mot: true` là chỉ có một bản, không chia version. `over` là lớp vẽ phẳng phủ lên cảnh 3D.
import { THREE } from '/shared/stage.js';
import { atDetail } from '/shared/art/ve.js';
import { makeTheBai } from '/shared/art/the-bai.js';
import { makeHero } from '/shared/art/heroes.js';
import { ROBE } from '/shared/art/pieces.js';
import { BO, DO, makeMon, tronBo } from '/shared/art/trang-phuc.js';
import { makeTrung, makeManh, makeBong, makeCot, makeBay } from '/shared/art/trung-da.js';
import { NANG, NHIN, makeCanh, makeVach } from '/shared/art/vach-nui.js';
import { versionMac } from '/shared/who.js';
import * as BANG from '/shared/art/bang-tay-du.js';
import { AI, C, TEN, chon, it, man } from '/admin/bm-mau.js';
import { KINDS as K2, studio as studio2 } from '/admin/baby-mango-2.js';
import { KINDS as K3, studio as studio3 } from '/admin/baby-mango-3.js';
import { KINDS as K4, studio as studio4 } from '/admin/baby-mango-4.js';
import { KINDS as K5, studio as studio5 } from '/admin/baby-mango-5.js';
import { KINDS as K7, studio as studio7 } from '/admin/baby-mango-7.js';
import { KINDS as K8, studio as studio8 } from '/admin/baby-mango-8.js';
import { KINDS as K9, studio as studio9 } from '/admin/baby-mango-9.js';
import { KINDS as K6, studio as studio6 } from '/admin/baby-mango-6.js';
import { KINDS as KT, studio as studioTruyen } from '/admin/baby-mango-truyen.js';

await Promise.allSettled(['800 40px Baloo', '700 20px BVN'].map((f) => document.fonts.load(f, '1ấđA')));
export const KINDS = {
  ...KT,
  ...K8,
  ...K9,
  ...K7,
  ...K6,
  ...K5,
  ...K4,
  ...K3,
  ...K2,
  phuc: { label: 'Trang phục', sets: Object.entries(BO).map(([set, l]) => ({ set, label: `Bộ ${l}`, note: 'Trái là món đồ để riêng, phải là lúc mặc. Từng món đổi riêng được, bộ này trộn với bộ kia được, vừa cả 25 nhân vật.' })), cams: ['Món đồ', 'Mặc lên'], so: [0, 1], move: ['Cho chạy', 'Đứng yên'], list: DO.map((d) => ({ ...it(d.id, d.name, d.note, { mot: true, from: 3 }), set: d.bo })) },
  trung: { label: 'Trò 1: Trứng đá', note: 'Bốn màu là bốn bạn chơi. Lỗ thủng nhỏ chỉ lộ mặt, trứng giữ dáng tròn để lăn.', cams: [''], wide: true, move: ['Cho lăn', 'Đứng yên'], list: [it('trung-da', 'Trứng đá bốn màu', 'Hoa văn mây vàng, hai tay hai chân thò ra'), it('manh-vo', 'Trứng nở', 'Vỏ văng ra từng mảnh khi thắng'), it('bong-bong', 'Bong bóng che chở', 'Bọc 1,5 giây sau khi hồi sinh, theo màu bạn chơi'), it('cot-sang', 'Cột sáng hồi sinh', 'Báo chỗ trứng sắp rơi xuống'), it('bay-ngang', 'Con vật bay ngang', 'Chim sẻ mập và dưa hấu có cánh, bay qua trước ống kính để trêu')] },
  vach: { label: 'Trò 1: Vách núi', note: 'Ba lớp đá. Vành ngoài rơi trước, vành trong rơi sau, cuối cùng chỉ còn lõi.', cams: ['Còn nguyên', 'Đang nứt', 'Đang rơi'], so: [0, 1, 2], wide: true, move: ['Cho nứt rồi rơi', 'Về lúc đầu'], list: [it('vach-nui', 'Mỏm đá', 'Góc nhìn này đúng là góc nhìn lúc chơi')] },
  canh: { label: 'Trò 1: Khung cảnh', note: 'Cột đá trong mây, thác nước, đảo đá lơ lửng, cây lá vàng, tia nắng.', cams: ['Nhìn rộng', 'Nhìn thấp'], so: [0, 1], wide: true, list: [it('khung-canh', 'Trời mây quanh vách núi', 'Dùng làm nền cho trò này')] },
  man: { label: 'Trò 1: Các màn và bảng', note: 'Bấm vào hình để xem chuyển động. Mỗi bảng chỉ có một bản, cảnh phía sau tự theo version máy chọn.', cams: [''], wide: true, list: [man('phoi-do', 'Phối đồ', 'Hiện sau khi chọn nhân vật, trước khi vào trò'), man('the-tro-choi', 'Thẻ trò chơi', 'Màn đầu tiên khi vào trò'), man('the-bon-ban', 'Thẻ bốn bạn', 'Khoe trang phục vừa phối'), man('giay-huong-dan', 'Giấy hướng dẫn', 'Bạn nào gạt cần rồi thì hiện dấu tích'), man('thanh-tim', 'Thanh tim lúc chơi', 'Vòng kim cô là đang dẫn đầu, dấu X là đã bị loại'), man('chu-lon', 'Chữ lớn', 'Đếm ngược, bắt đầu, kết thúc')] },
};
const MAU = chon(['de', 'muop']);

/** Cảnh vách núi đủ thứ, có bốn trứng. */
export function canhChoi(v, { scene, hemi, key }, trung = true) {
  hemi.color.set(NANG.tren); hemi.groundColor.set(NANG.duoi); hemi.intensity = NANG.nen; key.color.set(NANG.color); key.intensity = NANG.power; key.position.set(...NANG.pos); Object.assign(key.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 }); key.shadow.bias = -0.0006; key.shadow.radius = 3;
  const root = new THREE.Group(), vach = makeVach(v), canh = makeCanh(v); root.add(vach, canh); scene.add(root); const eggs = trung ? AI.map(([id, b], i) => { const e = makeTrung(v, { id, hv: versionMac(id), bo: tronBo(b), color: C[i], label: i + 1 }); e.position.set([-2.6, 2.5, -2.1, 2.7][i], 1.02, [-1.9, -1.6, 2.4, 2.7][i]); e.lan.rotation.y = (i % 2 ? -1 : 1) * 0.3; root.add(e); return e; }) : [];
  return { root, vach, canh, eggs, tick: (dt, t, run = 0) => { vach.tick(dt, t); canh.tick(dt, t); eggs.forEach((e) => e.tick(dt, { run })); } };
}
const nhin = (cam, a = 0, k = 1) => { const [x, y, z] = NHIN.pos, q = z * k; cam.fov = NHIN.fov; cam.position.set(Math.sin(a) * q + x, y * k, Math.cos(a) * q); cam.lookAt(...NHIN.look); };

export function studio(kind, item, v, env) { return KT[kind] ? studioTruyen(kind, item, v, env) : K9[kind] ? studio9(kind, item, v, env) : K8[kind] ? studio8(kind, item, v, env) : K7[kind] ? studio7(kind, item, v, env) : K6[kind] ? studio6(kind, item, v, env) : K5[kind] ? studio5(kind, item, v, env) : K4[kind] ? studio4(kind, item, v, env) : K3[kind] ? studio3(kind, item, v, env) : K2[kind] ? studio2(kind, item, v, env) : atDetail(v, () => dung(kind, item, v, env)); }
function dung(kind, { id }, v, env) {
  const { scene, cam, small, key } = env, hop = new THREE.Group();
  if (kind === 'phuc') {
    small(); scene.add(hop); const [cho, b] = id.split('-'), mon = makeMon(id, ROBE), h = makeHero(MAU, { v: versionMac(MAU), color: C[0], bo: { [cho]: b } }), G = { dau: [0, 0.95, 0, 3.9, 1.08], than: [0, 0, 0, 3.1, 0.6], deo: [0, 0, 0, 3.1, 0.6], cam: [0, 0.75, 0, 4.6, 1.14] }[cho]; if (id === 'dau-nk') { G[3] = 5; G[4] = 1.4; } mon.position.set(G[0], G[1], G[2]); if (cho === 'cam') mon.rotation.z = -0.14; const m = new THREE.Group(); m.add(mon); hop.add(m, h);
    return { w: 600, h: 540, root: hop, tick: (dt, t, run) => { h.pose(dt, { speed: run ? 1 : 0 }); mon.tick?.(t); }, aim: (a, i) => { m.visible = i !== 1; h.visible = i !== 0; m.position.x = i === undefined ? -1.15 : 0; h.position.x = i === undefined ? 1.15 : 0; m.rotation.y = h.rotation.y = i === undefined ? -a : 0; const q = i === undefined ? 0 : a * 0.9, d = i === 0 ? G[3] : i === 1 ? 5.1 : 6.6, y = i === 0 ? G[4] : 1.14; cam.position.set(Math.sin(q) * d, y + d * 0.13, Math.cos(q) * d); cam.lookAt(0, y, 0); } };
  }
  if (kind === 'trung') {
    small(); Object.assign(key.shadow.camera, { left: -7, right: 7, top: 5, bottom: -5, far: 24 }); scene.add(hop); const ts = [], egg = (i, x, o = {}) => { const e = makeTrung(v, { id: AI[i][0], hv: versionMac(AI[i][0]), bo: tronBo(AI[i][1]), color: C[i], ...o }); e.position.set(x, 1.05, 0); hop.add(e); return e; }; let D = 9.6, Y = 1.15;
    if (id === 'trung-da') { const e = [0, 1, 2, 3].map((i) => egg(i, (i - 1.5) * 2.75, { label: i + 1 })); let r = 0; ts.push((dt, t, run) => { r = run ? r + dt * 2.6 : r % (Math.PI * 2) * Math.exp(-dt * 5); e.forEach((q, i) => { q.lan.rotation.set(run ? r + i * 0.8 : 0, run ? 0 : Math.sin(t * 0.7 + i) * 0.35 + (1.5 - i) * 0.1, 0); q.tick(dt, { run: run ? 1 : 0.12 }); if (run && Math.random() < dt * 0.5) q.loe(); }); }); D = 11.6; Y = 1.35; }
    else if (id === 'manh-vo') { const m = [0, 0.13, 0.33].map((k, i) => { const q = makeManh(v, { color: C[1] }); q.position.set((i - 1) * 4.2, 1.05, 0); hop.add(q); return { q, k }; }), hs = [1, 2].map((i) => { const h = makeHero(AI[1][0], { v: versionMac(AI[1][0]), color: C[1], bo: tronBo('dt') }); h.position.set((i - 1) * 4.2, 0, 0); hop.add(h); return h; }), e = egg(1, -4.2); m[0].q.visible = false; ts.push((dt, t, run) => { m.forEach(({ q, k }) => q.no(run ? (t % 2.2) / 1.5 : k)); hs.forEach((h, i) => h.pose(dt, { cheer: i > 0 || run })); e.tick(dt, { run: 0.6 }); e.lan.rotation.z = Math.sin(t * 18) * 0.05; }); D = 14.5; Y = 1.7; hop.position.x = -0.9; }
    else if (id === 'bong-bong') { const e = [0, 2, 3].map((i, j) => { const q = egg(i, (j - 1) * 3.4), b = makeBong(v, { color: C[i] }); q.position.y = 1.35; b.position.copy(q.position); hop.add(b); return { q, b }; }); ts.push((dt, t) => e.forEach(({ q, b }) => { q.tick(dt, { run: 0.2 }); b.tick(dt, t); })); D = 11; Y = 1.4; }
    else if (id === 'cot-sang') { const c = makeCot(v), e = egg(0, 0), nen = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ color: '#5f8fb4' })); nen.position.set(0, 8, -9); const san = new THREE.Mesh(new THREE.CircleGeometry(14, 40).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#8f8a7c' })); san.position.y = -0.02; san.receiveShadow = true; hop.add(nen, san, c); ts.push((dt, t, run) => { c.tick(dt, t); const u = run ? (t % 2) / 1.1 : 0.55; e.position.y = u < 1 ? 1.05 + (1 - u * u) * 5.2 : 1.05; e.tick(dt, { run: u < 1 ? 1 : 0.1 }); }); D = 13; Y = 2.6; }
    else { const a = makeBay('chim', v), b = makeBay('dua', v), w = new THREE.Group(); w.add(a, b); a.position.x = -1.7; b.position.x = 1.7; hop.add(w); ts.push((dt, t, run) => { a.tick(dt, t); b.tick(dt, t + 0.3); for (const [q, x, d] of [[a, -1.7, 1], [b, 1.7, -1]]) { q.position.y += 1.2 + Math.sin(t * 2 + x) * 0.15; q.position.x = run ? ((t * 3 * d + x + 60) % 12) - 6 : x; q.rotation.y = run ? d * 1.2 : 0; } }); D = 6.6; Y = 1.25; }
    return { w: 960, h: 540, root: hop, tick: (dt, t, run) => ts.forEach((f) => f(dt, t, run)), aim: (a) => { cam.position.set(Math.sin(a) * D, Y + D * 0.2, Math.cos(a) * D); cam.lookAt(0, Y, 0); } };
  }
  if (kind === 'vach' || kind === 'canh') {
    const w = canhChoi(v, env, kind === 'vach'); let t0 = null, T = 0; const dat = (s) => { w.vach.lai(); if (s < 4) { w.vach.nut(2, Math.max(0, s / 4)); return; } w.vach.roi(2, s - 4); if (s > 6) s < 10 ? w.vach.nut(1, (s - 6) / 4) : w.vach.roi(1, s - 10); };
    return { w: 960, h: 540, root: w.root, tick: (dt, t, run) => { T = t; w.tick(dt, t, 0.15); if (kind === 'vach') { if (run) { t0 ??= t; dat(Math.min(14, (t - t0) % 14.5)); } else if (t0 !== null) { t0 = null; w.vach.lai(); } } }, aim: (a, i) => { if (kind === 'vach') { if (i !== undefined) { w.vach.lai(); if (i === 1) w.vach.nut(2, 0.85); if (i === 2) w.vach.roi(2, 0.62); } nhin(cam, a); return; } cam.fov = i === 1 ? 46 : 50; const q = i === 1 ? [16, 3.6] : [30, 9]; cam.position.set(Math.sin(a) * q[0], q[1], Math.cos(a) * q[0]); cam.lookAt(0, i === 1 ? -0.4 : -2.6, -4); } };
  }
  /* ---------- Các màn ---------- */
  let over = () => {}, T = 0, tick, aim, root, ve; const len = (t) => { T = t; };
  if (id === 'the-bon-ban' || id === 'phoi-do') {
    const doi = id === 'phoi-do', bo = doi ? [{ dau: 'nk', than: 'nk', deo: 'nk', cam: 'nk' }, { dau: 'dt', than: 'st', cam: 'dt' }, { dau: 'bg', than: 'bg', deo: 'st', cam: 'nk' }, { than: 'nk', deo: 'dt', cam: 'bg' }] : AI.map(([, b]) => tronBo(b)), hs = AI.map(([a], i) => makeHero(a, { v: versionMac(a), color: C[i], bo: bo[i] })), X = doi ? 2.56 : 1.925; hs.forEach((h, i) => { h.position.x = (i - 1.5) * X; hop.add(h); });
    if (doi) { const w = canhChoi(v, env, false); root = w.root; root.add(hop); hop.position.set(0, 0, 3); const L = new THREE.DirectionalLight('#fff4de', 0.7); L.position.set(-4, 5, 12); scene.add(L); env.key.intensity = 1.5; env.hemi.intensity = 1.25; tick = (dt, t) => { len(t); w.tick(dt, t); hs.forEach((h) => h.pose(dt, {})); }; const NAME = (b, i) => ['dau', 'than', 'deo', 'cam'].map((c) => (b[c] ? DO.find((d) => d.id === `${c}-${b[c]}`).name : 'Đồ gốc')); const ds = bo.map((b, i) => ({ ten: TEN[i], mon: NAME(b, i), o: [0, 2, 3, 0][i], xong: i === 1 })); over = (c) => BANG.manPhoiDo(c, { ds, t: T }); aim = () => { cam.fov = 14; cam.position.set(0, 5.4, 27); cam.lookAt(0, 0.42, 3); }; }
    else { root = makeTheBai(hs); scene.add(root); small(); Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, far: 24 }); tick = (dt, t) => { len(t); hs.forEach((h, i) => h.pose(dt, { cheer: t % 6 > 1.5 * i && t % 6 < 1.5 * i + 1.1 })); }; over = (c) => BANG.theBonBan(c, { ten: TEN, may: [0, 0, 0, 1], t: T }); aim = () => {}; ve = (R, w, h) => { const k = w / BANG.W; root.ve(R, scene, cam, (i) => { const o = BANG.O_THE[i]; return [o.x * k, h - (o.y + o.h) * k, o.w * k, o.h * k]; }); R.setViewport(0, 0, w, h); }; }
  } else {
    const w = canhChoi(v, env); root = w.root; tick = (dt, t) => { len(t); w.tick(dt, t, 0.15); }; aim = (a) => nhin(cam, a);
    if (id === 'the-tro-choi') { over = (c) => BANG.theTroChoi(c, { t: T }); aim = () => { nhin(cam, 0, 1.34); cam.setViewOffset(1280, 720, 0, 74, 1280, 720); }; }
    if (id === 'thanh-tim') { w.eggs[3].visible = false; over = (c) => BANG.thanhTimHet(c, { ds: [{ con: 3 }, { con: 5, dan: true }, { con: 2, vua: 0.2 + (T % 1.6) / 1.6 * 0.8 }, { con: 0, loai: true }] }); }
    if (id === 'chu-lon') over = (c) => { BANG.chuLon(c, String(3 - Math.floor(T % 3)), { x: 250, y: 250, size: 210, k: Math.min(1, (T % 1) * 5) }); BANG.chuLon(c, 'Bắt đầu!', { x: 800, y: 235, size: 150, loai: 'dau' }); BANG.chuLon(c, 'Kết thúc!', { x: 640, y: 530, size: 160, loai: 'ket' }); };
    if (id === 'giay-huong-dan') { const [e0, e1] = w.eggs; w.eggs[2].visible = w.eggs[3].visible = false; tick = (dt, t) => { len(t); w.tick(dt, t, 0.8); const s = t % 4, run = Math.min(1, s / 1.3), hit = Math.max(0, s - 1.3), z = 1.2; e0.position.set(-5.4 + run * run * 6.2 + Math.min(0.5, hit) * 0.8, 1.02, z); e0.lan.rotation.z = -(e0.position.x + 5.4); const x = 2.9 + Math.min(hit, 2.4) * 6.8, roi = Math.max(0, x - 9.2) / 6.8; e1.position.set(x, 1.02 - roi * roi * 14, z); e1.lan.rotation.z = -(x - 2.9); if (hit > 0 && hit < 0.06) { e0.loe(); e1.loe(); } }; over = (c) => BANG.giayHuongDan(c, { t: T }); aim = () => { cam.fov = 58; cam.position.set(3.4, 9.4, 14.6); cam.lookAt(3.4, -0.6, 0.6); cam.setViewOffset(1280, 720, -226, 57, 1280, 720); }; }
  }
  return { w: 960, h: 540, root, tick, aim, ve, over: (c, w, h) => { c.save(); c.scale(w / 1280, h / 720); over(c); c.restore(); } };
}
