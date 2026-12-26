// Mục Baby Mango trong trang admin, trò 2: ná, cây thụt, bờ hồ, thác nước, các bảng.
import { THREE } from '/shared/stage.js';
import { atDetail } from '/shared/art/ve.js';
import { makeTheBai } from '/shared/art/the-bai.js';
import { makeHero } from '/shared/art/heroes.js';
import { tronBo } from '/shared/art/trang-phuc.js';
import { CHO_NA, MAT_NUOC, makeNa, makeThanNa, makeThut, makeTung } from '/shared/art/na-ban.js';
import { NANG, NHIN, makeBoHo, makeCanhHo } from '/shared/art/ho-thac.js';
import { versionMac } from '/shared/who.js';
import * as BANG from '/shared/art/bang-tay-du.js';
import * as B2 from '/shared/art/bang-ban-na.js';
import { AI, C, TEN, it, man } from '/admin/bm-mau.js';

export const TEN_TRO = 'Bắn ná lên ngôi vua', CAU = 'Nhấc cây thụt gần số 0 nhất';
export const KINDS = {
  na: { label: 'Trò 2: Ná và cây thụt', note: 'Trò Bắn ná lên ngôi vua. Bấm vào hình rồi bấm nút để xem chuyển động.', cams: [''], wide: true, move: ['Cho bắn', 'Đứng yên'], list: [it('na-nguoi', 'Bốn bạn nằm ná', 'Ôm chặt cây thụt, bấm Cho bắn để xem lóe sáng, bay lên rồi rơi xuống hồ'), it('na-trong', 'Ná gỗ hai cỡ', 'Dây thừng, miếng da, chạc quấn dây đỏ. Ná trống thì miếng da đung đưa'), it('cay-thut', 'Cây thụt bốn màu', 'Mỗi bạn một màu theo chỗ ngồi'), it('roi-ho', 'Rơi xuống hồ', 'Nước bắn tung, sóng lan, rồi ngoi lên nhấp nhô')] },
  ho: { label: 'Trò 2: Bờ hồ và khung cảnh', note: 'Bờ cỏ, hồ nước xanh ngọc, vách đá, thác nước, cầu vồng, cành đào trĩu quả.', cams: ['Lúc chơi', 'Nhìn rộng'], so: [0, 1], wide: true, list: [it('ho-thac', 'Hồ dưới chân thác', 'Hình đầu đúng là góc nhìn lúc chơi')] },
  man2: { label: 'Trò 2: Các màn và bảng', note: 'Phối đồ, chữ Bắt đầu và Kết thúc dùng lại của trò 1.', cams: [''], wide: true, list: [man('the-tro-choi-2', 'Thẻ trò chơi', 'Màn đầu tiên khi vào trò. Hình đại diện là Xoài Tôn Ngộ Không'), man('the-bon-ban-2', 'Thẻ bốn bạn', 'Khoe trang phục vừa phối'), man('giay-huong-dan-2', 'Giấy hướng dẫn', 'Điện thoại chỉ có một nút lớn. Bạn nào bấm thử rồi thì hiện dấu tích'), man('luot', 'Báo lượt', 'Hiện khoảng một giây đầu mỗi lượt'), man('dong-ho', 'Đang đếm', 'Đồng hồ hiện suốt tới 0,000. Bấm vào để xem cả một lượt'), man('ket-luot', 'Điểm từng lượt', 'Ô thời gian trên từng ná, rồi điểm vàng cộng vào thanh dưới. Bạn thứ ba nhấc muộn')] },
};
const DIEM = [4113, 2090, 0, 1564], GIO = [93, 274, null, 486], TONG = [[3105, 1830, 2599, 973], [7218, 3920, 2599, 2537]];

/** Cả sân: bờ hồ, khung cảnh, bốn ná có người. */
export function san(v, { scene, hemi, key }, nguoi = true) {
  hemi.color.set(NANG.tren); hemi.groundColor.set(NANG.duoi); hemi.intensity = NANG.nen; key.color.set(NANG.color); key.intensity = NANG.power; key.position.set(...NANG.pos); Object.assign(key.shadow.camera, { left: -11, right: 11, top: 11, bottom: -9, near: 1, far: 40 }); key.shadow.bias = -0.0006; key.shadow.radius = 3;
  const root = new THREE.Group(), ho = makeBoHo(v), canh = makeCanhHo(v), na = AI.map(([id, b], i) => makeNa(v, { so: i, id, hv: versionMac(id), bo: tronBo(b), color: C[i], nguoi })); root.add(ho, canh, ...na); scene.add(root); return { root, na, tick: (dt, t, gap = 0) => { ho.tick(dt, t); canh.tick(dt, t); na.forEach((n) => n.tick(dt, gap)); } };
}
const nhin = (cam, a = 0, k = 1) => { const [x, y, z] = NHIN.pos, q = z * k; cam.fov = NHIN.fov; cam.position.set(Math.sin(a) * q + x, y, Math.cos(a) * q); cam.lookAt(...NHIN.look); };
/** Một lượt mẫu, dài 11 giây. Trả về mili giây còn lại trên đồng hồ. Bạn thứ ba nhấc muộn. */
const DAI = 11.5; function dien(na, s) {
  const con = 5 - s; na.forEach((n, i) => { const bam = GIO[i] === null ? 5 : 5 - GIO[i] / 1000, tre = 7.3 + i * 0.18; if (s < bam) n.den('keo'); else if (GIO[i] === null) n.den('muon', s - bam); else if (s < tre) n.den('bay', s - bam); else n.den('roi', s - tre); }); return Math.max(0, con) * 1000;
}

export function studio(kind, item, v, env) { return atDetail(v, () => dung(kind, item, v, env)); }
function dung(kind, { id }, v, env) {
  const { scene, cam, small, key } = env, hop = new THREE.Group();
  if (kind === 'na') {
    if (id === 'na-nguoi') { const w = san(v, env); let t0 = null; return { w: 960, h: 540, root: w.root, tick: (dt, t, run) => { if (run) { t0 ??= t; dien(w.na, 3.2 + (t - t0) % (DAI - 3.2)); w.tick(dt, t, 1); } else { if (t0 !== null) { t0 = null; w.na.forEach((n) => n.den('keo')); } w.tick(dt, t, 0.3); } }, aim: (a) => { cam.fov = 31; cam.position.set(Math.sin(a) * 12.9, 2.9, Math.cos(a) * 12.9); cam.lookAt(0.05, 1.5, 0.6); } }; }
    small(); Object.assign(key.shadow.camera, { left: -7, right: 7, top: 5, bottom: -5, far: 24 }); scene.add(hop); let D = 9, Y = 1.2, tick = () => {}, lech = 0;
    if (id === 'na-trong') { const l = [0, 1].map((i) => { const n = makeNa(v, { so: i, nguoi: false }); n.position.set(i ? 1.35 : -1.35, 0, 0); n.den('trong', 0.12); hop.add(n); return n; }); let t0 = 0; tick = (dt, t, run) => { if (run && t - t0 > 3) { t0 = t; l.forEach((n) => n.den('trong', 0)); } l.forEach((n) => n.tick(dt)); }; D = 8.2; Y = 1.35; }
    else if (id === 'cay-thut') { const l = C.map((c, i) => { const n = makeThut(v, c); n.position.set((i - 1.5) * 1.25, 0, 0); hop.add(n); return n; }); tick = (dt, t, run) => l.forEach((n, i) => { const u = (t * 1.1 + i * 0.25) % 1; n.position.y = run ? Math.max(0, Math.sin(u * Math.PI * 2)) * 0.9 : 0; n.rotation.z = run ? Math.sin(u * Math.PI * 2) * 0.25 : (i - 1.5) * -0.07; }); D = 5.6; Y = 0.68; }
    else { const w = san(v, env); w.na.forEach((n) => n.anNa()); hop.add(w.root); const xem = (t, run) => w.na.forEach((n, i) => n.den('roi', run ? (t + i * 0.45) % 2.8 : [0.57, 0.8, 1.02, 2.2][i])); tick = (dt, t, run) => { xem(t, run); w.tick(dt, t); }; D = 7.2; Y = 0.55; lech = -3.1; }
    return { w: 960, h: 540, root: hop, tick, aim: (a) => { if (lech) { cam.fov = 40; cam.position.set(Math.sin(a) * D, 2.5, lech + Math.cos(a) * D); cam.lookAt(0, Y, lech); return; } cam.position.set(Math.sin(a) * D, Y + D * 0.16, Math.cos(a) * D); cam.lookAt(0, Y, 0); } };
  }
  if (kind === 'ho') { const w = san(v, env, false); return { w: 960, h: 540, root: w.root, tick: (dt, t) => w.tick(dt, t), aim: (a, i) => { if (i === 1) { cam.fov = 44; cam.position.set(Math.sin(a + 0.14) * 16.5, 5.2, Math.cos(a + 0.14) * 16.5); cam.lookAt(-0.8, 2.4, -3); } else nhin(cam, a); } }; }
  /* ---------- Các màn ---------- */
  let over = () => {}, T = 0, tick, aim, root, ve; const len = (t) => { T = t; };
  if (id === 'the-bon-ban-2') { const hs = AI.map(([a, b], i) => makeHero(a, { v: versionMac(a), color: C[i], bo: tronBo(b) })); root = makeTheBai(hs); scene.add(root); small(); Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, far: 24 }); tick = (dt, t) => { len(t); hs.forEach((h, i) => h.pose(dt, { cheer: t % 6 > 1.5 * i && t % 6 < 1.5 * i + 1.1 })); }; over = (c) => BANG.theBonBan(c, { ten: TEN, may: [0, 0, 0, 1], t: T, tieu: TEN_TRO }); aim = () => {}; ve = (R, w, h) => { const k = w / BANG.W; root.ve(R, scene, cam, (i) => { const o = BANG.O_THE[i]; return [o.x * k, h - (o.y + o.h) * k, o.w * k, o.h * k]; }); R.setViewport(0, 0, w, h); }; }
  else {
    const w = san(v, env); root = w.root; tick = (dt, t) => { len(t); w.tick(dt, t, 0.3); }; aim = (a) => nhin(cam, a); let ms = 0, s = 0;
    if (id === 'the-tro-choi-2') { const mau = makeNa(v, { so: 1, id: 'xoai', hv: versionMac('xoai'), bo: tronBo('nk'), color: C[0] }); root.add(mau); w.na.forEach((n, i) => { n.visible = i !== 1; n.den('trong', 9); }); w.na.push(mau); over = (c) => BANG.theTroChoi(c, { t: T, ten: TEN_TRO, cau: CAU, so: 2 }); aim = () => { cam.fov = 40; cam.position.set(-1.1, 2.6, 9.6); cam.lookAt(-1.1, 1.0, 0); cam.setViewOffset(1280, 720, 0, 0, 1280, 720); }; }
    if (id === 'luot') over = (c) => { B2.luot(c, 1 + Math.floor(T / 2.2) % 5, 5, { k: Math.min(1, (T % 2.2) * 4) }); B2.thanhDiemHet(c, { ds: [0, 0, 0, 0].map(() => ({ diem: 0 })) }); };
    if (id === 'dong-ho') { tick = (dt, t) => { len(t); s = (t + 1.5) % DAI; ms = dien(w.na, s); w.tick(dt, t, s < 5 ? s / 5 : 0); }; over = (c) => { B2.dongHo(c, ms); const l = Math.min(1, Math.max(0, (s - 9.3) * 2.5)); if (s > 8.4) GIO.forEach((g, i) => B2.oGio(c, i, { ms: g, diem: DIEM[i], nhat: i === 0, kd: l })); B2.thanhDiemHet(c, { ds: (l < 1 ? TONG[0] : TONG[1]).map((d, i) => ({ diem: d, dan: i === 0, nay: l < 1 ? 0 : Math.min(1, (s - 9.7) * 2) % 1 })) }); }; }
    if (id === 'ket-luot') { w.na.forEach((n, i) => (i === 2 ? n.den('muon', 2.4) : n.den('roi', 2.4 - i * 0.18))); over = (c) => { B2.dongHo(c, 0); GIO.forEach((g, i) => B2.oGio(c, i, { ms: g, diem: DIEM[i], nhat: i === 0 })); B2.thanhDiemHet(c, { ds: TONG[1].map((d, i) => ({ diem: d, dan: i === 0 })) }); }; }
    if (id === 'giay-huong-dan-2') { w.na.forEach((n, i) => { n.visible = i === 1; }); tick = (dt, t) => { len(t); const q = t % B2.VONG, n = w.na[1]; q < B2.LUC_BAM ? n.den('keo') : n.den('bay', q - B2.LUC_BAM); w.tick(dt, t, Math.min(1, q / B2.LUC_BAM)); }; over = (c) => B2.giayHuongDan(c, { t: T }); aim = () => { cam.fov = 58; cam.position.set(-1.1, 2.6, 13.2); cam.lookAt(-1.1, 2.1, 0); cam.setViewOffset(1280, 720, -226, 57, 1280, 720); }; }
  }
  return { w: 960, h: 540, root, tick, aim, ve, over: (c, w, h) => { c.save(); c.scale(w / 1280, h / 720); over(c); c.restore(); } };
}
