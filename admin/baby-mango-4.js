// Mục Baby Mango trong trang admin, trò 4: cột Như Ý, món đồ, Long Cung, dáng nhân vật, các bảng.
import { THREE } from '/shared/stage.js';
import { atDetail } from '/shared/art/ve.js';
import { makeHero } from '/shared/art/heroes.js';
import { tronBo } from '/shared/art/trang-phuc.js';
import { makeTheBai } from '/shared/art/the-bai.js';
import { MON, datLan, dinhCot, makeBanCot, makeLan, makeMonCot } from '/shared/art/cot-vang.js';
import { LO, NANG, NHIN, makeCanhBien, makeSanBien } from '/shared/art/long-cung.js';
import { WHO, nameOf, versionMac } from '/shared/who.js';
import * as BANG from '/shared/art/bang-tay-du.js';
import * as B4 from '/shared/art/bang-nho-cot.js';
import { O_ANH, chonAnh } from '/shared/art/bang-khong-cay.js';
import { HD, O_CHOI, O_MAU, buocNao, giayVanDong, oThe } from '/shared/art/bang-van-dong.js';
import { makeToMau } from '/shared/art/nguoi-mau.js';
import { NhoCot, SO } from '/games/em-be-xoai/tro/nho-cot-luat.js';
import { AI, C, TEN, it, man } from '/admin/bm-mau.js';

export const TEN_TRO = 'Nhổ cột vàng', CAU = 'Nhổ cột thật nhanh';
export const KINDS = {
  cot4: { label: 'Trò 4: Cột và món đồ', note: 'Trò Nhổ cột vàng. Bấm vào hình rồi bấm nút để xem chuyển động.', cams: [''], wide: true, move: ['Cho chạy', 'Đứng yên'], list: [it('cot-nhu-y', 'Cột Như Ý', 'Thân đỏ, rồng vàng quấn quanh, số trên thân là số điểm đã kéo được. Thấy đầu vàng dưới là sắp nhổ xong'), it('phun-sang', 'Ánh sáng từ lỗ cột', 'Càng kéo lên cao càng sáng, nước xoáy và bong bóng nhiều dần'), it('mon-duoi-cot', 'Bốn món đồ dưới cột', 'Nhổ lên mới biết: cây thụt, cây chổi, cái muôi, kẹo bông'), it('cot-hoa-mon', 'Cột teo lại thành món đồ', 'Bật khỏi lỗ, xoay tròn, bé tí lại')] },
  dang4: { label: 'Trò 4: Dáng nhân vật', note: 'Dáng nào cũng dùng được cho mọi nhân vật đang bật.', cams: [''], wide: true, move: ['Cho diễn', 'Đứng yên'], list: [it('om-keo', 'Ôm cột và kéo', 'Cúi xuống nắm, rướn người kéo, thở rồi kéo tiếp'), it('bat-ngua', 'Bật ngửa khi cột tuột ra', 'Cầm món đồ trên tay mà ngơ ngác'), it('khoe-do', 'Khoe món đồ', 'Nhổ xong thì nhảy cổ vũ các bạn còn lại'), it('met-la', 'Mệt lả', 'Hết giờ mà chưa nhổ được')] },
  canh4: { label: 'Trò 4: Long Cung', note: 'Sân đá dưới đáy biển, bốn lỗ cột, lan can ngọc, cung điện mờ phía sau.', cams: ['Lúc chơi', 'Nhìn rộng'], so: [0, 1], wide: true, list: [it('long-cung', 'Long Cung', 'Hình đầu đúng là góc nhìn lúc chơi')] },
  man4: { label: 'Trò 4: Các màn và bảng', note: 'Phối đồ, đếm ngược, chữ Bắt đầu và Kết thúc dùng lại của trò 1.', cams: [''], wide: true, list: [man('chon-anh-4', 'Chọn ảnh đại diện', 'Sáu bạn đang kéo cột, anh chọn một bạn'), man('the-tro-choi-4', 'Thẻ trò chơi', 'Màn đầu tiên khi vào trò, ở giữa là ảnh đại diện'), man('the-bon-ban-4', 'Thẻ bốn bạn', 'Khoe trang phục vừa phối'), man('giay-cot', 'Hướng dẫn điện thoại, hai ngón', 'Phải giữ NẮM, trái đẩy cần lên, thả cả hai rồi làm lại'), man('van-dong-cot', 'Hướng dẫn vận động, ba bài', 'Bạn mẫu làm nâng tạ, squat rồi burpee. Làm bài nào cũng được'), man('chu-khen', 'Chữ khen và ô điểm', 'Năm mức, mỗi mức một màu. Vòng kim cô là đang dẫn đầu'), man('luc-choi-4', 'Lúc đang chơi', 'Bốn máy tự kéo theo đúng luật thật'), man('nho-duoc', 'Nhổ được cột', 'Cột tuột ra, hiện điểm thưởng theo số giây còn lại'), man('het-gio-4', 'Hết giờ', 'Bạn nhổ được thì khoe đồ, bạn chưa kịp thì mệt lả')] },
};
const chai = (i) => { const [a, b] = AI[i]; return makeHero(a, { v: versionMac(a), color: C[i], bo: tronBo(b) }); }, banCot = (v, i) => makeBanCot(v, chai(i), versionMac(AI[i][0]), i);
/** Một chỗ nhổ cột, có sẵn bạn mẫu thứ `i`. */
const lan = (v, i, { x = 0, nguoi = true } = {}) => makeLan(v, i, { x, ban: nguoi ? banCot(v, i) : null });

/** Cả sân. */
export function san(v, { scene, hemi, key }, { nguoi = true, lans = true } = {}) {
  hemi.color.set(NANG.tren); hemi.groundColor.set(NANG.duoi); hemi.intensity = NANG.nen; key.color.set(NANG.color); key.intensity = NANG.power; key.position.set(...NANG.pos); Object.assign(key.shadow.camera, { left: -13, right: 13, top: 10, bottom: -9, near: 1, far: 40 }); key.shadow.bias = -0.0006; key.shadow.radius = 3;
  const root = new THREE.Group(), s = makeSanBien(v), canh = makeCanhBien(v), ls = lans ? LO.map((x, i) => lan(v, i, { x, nguoi })) : []; root.add(s, canh, ...ls.map((l) => l.g)); scene.add(root);
  return { root, ls, nen: (dt, t) => { s.tick(dt, t); canh.tick(dt, t); } };
}
const nhin = (cam, a = 0, k = 1) => { const [x, y, z] = NHIN.pos, q = z * k; cam.fov = NHIN.fov; cam.position.set(Math.sin(a) * q + x, y * k, Math.cos(a) * q); cam.lookAt(...NHIN.look); };

export function studio(kind, item, v, env) { return atDetail(v, () => dung(kind, item, v, env)); }
function dung(kind, { id }, v, env) {
  const { scene, cam, small, key } = env, hop = new THREE.Group();
  if (kind === 'canh4') { const w = san(v, env, { nguoi: false }); w.ls.forEach((l) => l.cot.len(0)); return { w: 960, h: 540, root: w.root, tick: (dt, t) => { w.nen(dt, t); w.ls.forEach((l) => l.phun.tick(dt)); }, aim: (a, i) => { if (i === 1) { cam.fov = 40; cam.position.set(Math.sin(a - 0.22) * 25, 8.5, Math.cos(a - 0.22) * 25); cam.lookAt(0, 2.4, -3); } else nhin(cam, a); } }; }
  if (kind === 'man4') return cacMan(id, v, env);
  small(); Object.assign(key.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, far: 28 }); scene.add(hop); let D = 9, Y = 1.4, Q = 0.14, tick = () => {}; const nen = (m = '#2f86ac', san = '#d9c795') => { const n = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ color: m })); n.position.set(0, 0, -8); const s = new THREE.Mesh(new THREE.CircleGeometry(11, 50).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: san })); s.position.y = -0.02; s.receiveShadow = true; hop.add(n, s); };
  if (kind === 'cot4') {
    if (id === 'cot-nhu-y') { nen(); const l = [0, 620, 1240].map((c, i) => { const o = lan(v, i, { x: (i - 1) * 2.9, nguoi: false }); o.cot.len(c); o.phun.visible = false; hop.add(o.g); return o; }); tick = (dt, t, run) => l.forEach((o, i) => o.cot.len(run ? ((t * 0.16 + i * 0.33) % 1) * 1280 : [0, 620, 1240][i])); D = 13.4; Y = 2.6; }
    if (id === 'phun-sang') { nen('#1f5f86', '#8fa08a'); const l = [0.05, 0.5, 1].map((k, i) => { const o = lan(v, i, { x: (i - 1) * 3, nguoi: false }); o.cot.len(k * 1240); o.phun.den(k); hop.add(o.g); return o; }); tick = (dt, t, run) => l.forEach((o, i) => o.phun.tick(dt, run && (t + i * 0.3) % 1 < 0.06 ? 1 : 0)); D = 13; Y = 2.6; }
    if (id === 'mon-duoi-cot') { const l = MON.map((m, i) => { const o = makeMonCot(v, m.id); o.position.set((i - 1.5) * 1.15, 0.45, 0); hop.add(o); return o; }); tick = (dt, t, run) => l.forEach((o, i) => { o.rotation.set(0.12, run ? t * 2 : 0.5, i % 2 ? 0.14 : -0.14); o.position.y = 0.45 + (run ? Math.abs(Math.sin(t * 3 + i)) * 0.25 : 0); }); D = 4.9; Y = 0.78; }
    if (id === 'cot-hoa-mon') { nen(); const l = [0.12, 0.42, 0.72].map((u, i) => { const o = lan(v, i, { x: (i - 1) * 3.4, nguoi: false }); o.cot.bat(u); o.phun.den(0.8); hop.add(o.g); return o; }), m = makeMonCot(v, 'thut'); hop.add(m); m.position.set(4.5, 1, 0.6); tick = (dt, t, run) => { l.forEach((o, i) => { o.cot.bat(run ? (t * 0.55 + i * 0.3) % 1 : [0.12, 0.42, 0.72][i]); o.phun.tick(dt); }); m.rotation.y = t; }; D = 17.5; Y = 3.4; }
  } else {
    nen(); const them = (i, x, o = {}) => { const l = lan(v, i, { x, ...o }); hop.add(l.g); return l; }, chay = (l, f) => { tick = (dt, t, run) => l.forEach((o, i) => f(o, i, dt, t, run)); };
    if (id === 'om-keo') { chay([them(0, -3.9), them(1, -0.45), them(3, 3)], (l, i, dt, t, run) => { const s = run ? (t + i * 0.4) % 1.15 : [0.9, 0.3, 0.52][i], cao = [60, 420, 760][i] + (run ? (Math.floor((t + i * 0.4) / 1.15) % 6 + Math.min(1, s / 0.4)) * 52 : 0); l.cot.len(cao); l.phun.den(cao / 1280); l.phun.tick(dt); l.ban.dien(dt, { viec: s < 0.42 ? 'keo' : s < 0.62 ? 'cho' : 'nam', u: s < 0.42 ? s / 0.42 : (s - 0.42) / 0.2, dinh: dinhCot(cao) }); }); D = 12.2; Y = 2.0; }
    if (id === 'bat-ngua') { chay([them(1, -3.9), them(2, -0.45), them(0, 3)], (l, i, dt, t, run) => { const u = run ? Math.min(1, (t + i * 0.5) % 2 / 1.2) : [0.2, 0.5, 0.95][i]; l.cot.bat(u); l.phun.den(1 - u * 0.7); l.phun.tick(dt); l.ban.dien(dt, { viec: 'bat', u, mon: i }); }); D = 13; Y = 2.2; }
    if (id === 'khoe-do') { chay([0, 1, 2, 3].map((i) => them(i, (i - 1.5) * 2.6 - 0.95)), (l, i, dt) => { l.cot.cot.visible = l.phun.visible = false; l.ban.dien(dt, { viec: 'khoe', mon: i }); }); D = 13; Y = 1.3; }
    if (id === 'met-la') { chay([them(2, -3.9), them(3, -0.45), them(1, 3)], (l, i, dt) => { const c = [520, 860, 1130][i]; l.cot.len(c); l.phun.den(0.1); l.phun.tick(dt); l.ban.dien(dt, { viec: 'met' }); }); D = 12.4; Y = 2.2; }
  }
  return { w: 960, h: 540, root: hop, tick, aim: (a) => { cam.fov = 30; const q = Math.cos(Q) * D, y = Y + Math.sin(Q) * D; cam.position.set(Math.sin(a) * q, y, Math.cos(a) * q); cam.lookAt(0, Y, 0); } };
}

/* ---------- Các màn ---------- */
const P3 = new THREE.Vector3(), chieu = (cam, x, y, z = 0) => { P3.set(x, y, z).project(cam); return [(P3.x + 1) * 640, (1 - P3.y) * 360]; }, vaoO = (cam, o) => cam.setViewOffset(1280, 720, 640 - o.x - o.w / 2, 360 - o.y - o.h / 2, 1280, 720);
const UNG = [['xoai', 'nk'], ['de', 'dt'], ['muop', 'st'], ['nghe', 'bg'], ['chip', 'nk'], ['tia', 'dt'], ['lac', 'st'], ['va', 'bg'], ['coc', 'nk']].filter(([a]) => WHO.includes(a)).slice(0, 6);
/** Cận cảnh một bạn đang rướn người kéo cột, dùng cho ảnh đại diện. */
export const nhinAnh = (cam, x = LO[1]) => { cam.fov = 27; cam.position.set(x + 0.45, 1.95, 7.1); cam.lookAt(x + 0.45, 1.42, 0); };
const DANGANH = (t, i = 0) => ({ viec: 'keo', u: 0.46 + Math.sin(t * 2.6 + i) * 0.1, dinh: dinhCot(430) });

function cacMan(id, v, env) {
  const { scene, cam, small, key } = env; let T = 0, root, over = () => {}, tick = () => {}, aim = (a) => nhin(cam, a), ve; const oTren = (w, h) => (o) => { const s = w / 1280; return [o.x * s, h - (o.y + o.h) * s, o.w * s, o.h * s]; };
  if (id === 'chon-anh-4' || id === 'the-tro-choi-4') {
    const mot = id !== 'chon-anh-4', w = san(v, env, { lans: false }), l = lan(v, 1, { x: LO[1], nguoi: false }), bs = (mot ? UNG.slice(0, 1) : UNG).map(([a, b], i) => { const q = makeBanCot(v, makeHero(a, { v: versionMac(a), color: C[i % 4], bo: tronBo(b) }), versionMac(a), i); l.g.add(q); return q; }); w.root.add(l.g); root = w.root; l.cot.len(430); l.phun.den(0.3);
    tick = (dt, t) => { T = t; w.nen(dt, t); l.phun.tick(dt); bs.forEach((b, i) => b.dien(dt, DANGANH(t, i))); };
    if (mot) { aim = () => { nhinAnh(cam); cam.fov = 41; cam.setViewOffset(1280, 720, 0, 74, 1280, 720); }; over = (c) => BANG.theTroChoi(c, { t: T, ten: TEN_TRO, cau: CAU, so: 4 }); }
    else { aim = () => {}; ve = (R, w2, h2) => { R.setScissorTest(true); bs.forEach((b, i) => { bs.forEach((q) => { q.visible = q === b; }); const o = O_ANH[i], z = oTren(w2, h2)({ x: o.x - o.r, y: o.y - o.r, w: o.r * 2, h: o.r * 2 }); R.setViewport(...z); R.setScissor(...z); nhinAnh(cam); cam.clearViewOffset(); cam.aspect = 1; cam.updateProjectionMatrix(); R.render(scene, cam); }); R.setScissorTest(false); R.setViewport(0, 0, w2, h2); }; over = (c) => chonAnh(c, UNG.map(([a]) => nameOf(a))); }
  } else if (id === 'the-bon-ban-4') {
    const hs = [0, 1, 2, 3].map(chai); root = makeTheBai(hs); scene.add(root); small(); Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, far: 24 }); tick = (dt, t) => { T = t; hs.forEach((h, i) => h.pose(dt, { cheer: t % 6 > 1.5 * i && t % 6 < 1.5 * i + 1.1 })); }; over = (c) => BANG.theBonBan(c, { ten: TEN, may: [0, 0, 0, 1], t: T, tieu: TEN_TRO }); aim = () => {}; ve = (R, w, h) => { root.ve(R, scene, cam, (i) => oTren(w, h)(BANG.O_THE[i])); R.setViewport(0, 0, w, h); };
  } else if (id === 'giay-cot' || id === 'van-dong-cot') {
    const vd = id === 'van-dong-cot', hd = HD.nho, O = vd ? O_CHOI : BANG.O_HD, to = vd && makeToMau(hd, { buocNao, oThe, O_MAU }), w = san(v, env, { lans: false }), l = lan(v, 0, { x: LO[1] }); w.root.add(l.g); root = w.root; const e = { cao: 180, tu: 180, toi: 180, luc: -9, xong: null }; let cu = 0;
    tick = (dt, t) => { T = t; w.nen(dt, t); const q = to && to.tick(dt, t), keo = vd ? q.b.viec === 'keo' && q.u > 0.12 : B4.nhipTay(t).day > 0.8; if (keo && !cu) { if (e.toi > 1000) e.toi = 120; e.tu = e.toi; e.toi += vd ? [62, 118, 240][q.b.the] : 64; e.luc = t; } cu = keo; const k = Math.min(1, (t - e.luc) / 0.4); e.cao = e.tu + (e.toi - e.tu) * (1 - (1 - k) ** 2); datLan(l, e, t, dt); };
    const g = () => { cam.clearViewOffset(); cam.fov = vd ? 40 : 37; cam.position.set(LO[1] + 0.6, 3.1, vd ? 17.5 : 15); cam.lookAt(LO[1] + 0.6, 2.15, 0); vaoO(cam, O); }; aim = g; const khen = (c) => { const k = (T - e.luc) / 0.9; if (k > 0 && k < 1) { cam.updateMatrixWorld(); B4.chuKhen(c, O.x + O.w * 0.73, O.y + 66, 4, k, 0.62); } };
    if (vd) { ve = (R, W, H) => { g(); cam.aspect = W / H; cam.updateProjectionMatrix(); R.setViewport(0, 0, W, H); R.render(scene, cam); to.ve(R, oTren(W, H)); R.setViewport(0, 0, W, H); }; over = (c) => { giayVanDong(c, hd, { t: T }); khen(c); }; } else over = (c) => { B4.giayCot(c, { t: T }); khen(c); };
  } else if (id === 'chu-khen') {
    const w = san(v, env, { nguoi: false }); root = w.root; w.ls.forEach((l, i) => l.cot.len(i * 200)); tick = (dt, t) => { T = t; w.nen(dt, t); w.ls.forEach((l) => l.phun.tick(dt)); };
    over = (c) => { BANG.mo(c, 0.45); [0, 1, 2, 3, 4].forEach((m) => B4.chuKhen(c, [240, 640, 1040, 380, 900][m], m < 3 ? 170 : 320, m, 0.18 + ((T * 0.5 + m * 0.17) % 1) * 0.55, 1.15)); B4.chuThuong(c, 640, 470, 6877, 0.15 + (T * 0.35 % 1) * 0.6); [[0, 846, 0, 0], [1, 8157, 1, 1], [2, 512, 0, 0], [3, 391, 0, 0]].forEach(([i, d, dan, xong]) => B4.oDiem(c, 185 + i * 303, 640, i, { diem: d, dan, xong, may: i === 3 })); };
  } else {
    const w = san(v, env), nho = id === 'nho-duoc', het = id === 'het-gio-4'; root = w.root; let g, khen, hetLuc, s = 5; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), buoc = (dt) => { g.buoc(dt); for (const e of g.lay()) if (e.t === 'keo') khen[e.i] = { muc: e.muc, t: g.t }; }, lai = () => { s = 5; hetLuc = null; khen = [0, 0, 0, 0].map(() => ({ muc: 2, t: -9 })); g = new NhoCot({ ban: Array(4).fill({ may: true }), muc: 'thuong', rnd }); const dich = nho ? 1190 : het ? 900 : 420; g.nguoi.forEach((e, i) => { const k = [1, 0.86, 0.72, 0.6][(i + 2) % 4]; e.cao = e.tu = e.toi = Math.round(dich * k); e.hen = 0.2 + i * 0.27; }); g.t = nho ? 24 : het ? 53.5 : 16; g.nguoi.forEach((e) => { e.hen += g.t; e.luc = g.t - 1; }); if (het) { const e = g.nguoi[2]; e.cao = e.toi = SO.cao; e.xong = 44; e.thuong = Math.round(11 * SO.thuong); } for (let i = 0; i < (nho ? 100 : het ? 130 : 60); i++) buoc(1 / 60); }; lai();
    let dau = 0; tick = (dt, t) => { T = t; dt = Math.min(0.05, dt); w.nen(dt, t); buoc(dt); if (g.xong) { hetLuc ??= t; g.t += dt; } if ((nho && t - dau > 5) || (het && t - dau > 7) || (!nho && !het && t - dau > 26)) { dau = t; lai(); } w.ls.forEach((l, i) => datLan(l, g.nguoi[i], g.t, dt, { mon: i, het: g.xong })); };
    over = (c) => { cam.updateMatrixWorld(); const dan = g.dan; g.nguoi.forEach((e, i) => { const [x] = chieu(cam, LO[i] + 0.45, 0); B4.oDiem(c, x, 672, i, { diem: g.diem(e), dan: dan.includes(i), xong: e.xong != null, nay: 1 - Math.min(1, (g.t - e.luc) / 0.4), may: true }); const [kx, ky] = chieu(cam, LO[i] + 0.9, 3.25); if (e.xong != null) B4.chuThuong(c, kx, ky - 40, e.thuong, (g.t - e.xong) / 2.6); else if (!g.xong) B4.chuKhen(c, kx, ky, khen[i].muc, (g.t - khen[i].t) / 0.85, 0.85); }); if (!g.xong) B4.muoiGiay(c, g.con); else if (het && T - hetLuc < 2.2) BANG.chuLon(c, 'Kết thúc!', { x: 640, y: 200, size: 150, loai: 'ket', k: Math.min(1, (T - hetLuc) * 4) }); };
  }
  return { w: 960, h: 540, root, tick, aim, ve, over: (c, w, h) => { c.save(); c.scale(w / 1280, h / 720); over(c); c.restore(); } };
}
