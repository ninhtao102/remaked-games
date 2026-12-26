// Mục Vận động trong trang admin: bạn mẫu, màn vào chỗ, màn giơ tay nhận nhân vật, ba tờ hướng dẫn, nhãn lúc chơi (docs/14-van-dong.md).
import { THREE } from '/shared/stage.js';
import { free } from '/shared/art/ve.js';
import { makeHero } from '/shared/art/heroes.js';
import { tronBo } from '/shared/art/trang-phuc.js';
import { makeTrung } from '/shared/art/trung-da.js';
import { makeNa } from '/shared/art/na-ban.js';
import { makeXeMau } from '/shared/art/xe-mau.js';
import { lanMau, makeMuiTen, nhinLan } from '/shared/art/mui-ten.js';
import { buildDuong, lightDuong } from '/shared/art/duong.js';
import { XE } from '/shared/art/xe.js';
import { DANG, bongMau, makeSanMau, makeToMau, tron } from '/shared/art/nguoi-mau.js';
import { HD, O_CHOI, O_GOI, O_MAU, buocNao, denCamera, giayVanDong, manGioTay, manVaoCho, mayChoiHo, oThe } from '/shared/art/bang-van-dong.js';
import { bangCamLai, giuTamDung, goiY, menuMau } from '/shared/art/bang-cam-lai.js';
import { chuLon, thanhTimHet } from '/shared/art/bang-tay-du.js';
import { dongHo } from '/shared/art/bang-ban-na.js';
import { versionMac, versionOf } from '/shared/who.js';
import { AI, C, TEN, man } from '/admin/bm-mau.js';
import { canhChoi } from '/admin/baby-mango.js';
import { san } from '/admin/baby-mango-2.js';

export const KINDS = {
  vd: { label: 'Chơi bằng vận động', note: 'Hình vẽ như soi gương: bạn mẫu giơ tay bên nào thì người chơi giơ tay bên đó. T là tay trái, P là tay phải của người chơi. Bấm vào hình để xem chuyển động.', cams: [''], wide: true, list: [
    man('ban-mau', 'Bạn mẫu', 'Làm động tác trong mọi tờ hướng dẫn. Tay trái xanh chữ T, tay phải đỏ chữ P'),
    man('vao-cho', 'Vào chỗ, bốn bạn', 'Dùng cho trò 1 và trò 2. Bóng người vẽ từ khớp xương, không hiện hình thật của camera'),
    man('vao-cho-xe', 'Vào chỗ, Xích Lô', 'Hai bạn phải cách nhau một sải tay rưỡi thì mới bắt đầu được'),
    man('gio-tay', 'Giơ tay nhận nhân vật', 'Máy gọi từng nhân vật, ai giơ một tay trước thì nhận. Nhận rồi thì bóng đổi màu và đeo mặt nhân vật'),
    man('cach-choi-trung', 'Hướng dẫn trò 1', 'Hai tay lăn tới, một tay lăn lùi, xoay người đổi hướng'),
    man('cach-choi-na', 'Hướng dẫn trò 2', 'Co người rồi vươn lên, đứng, ngồi ghế hay ngồi xổm đều được'),
    man('cach-choi-xe', 'Hướng dẫn Xích Lô', 'Xuống tấn, hai tay thẳng để chạy. Đấm, squat hay lunge sang bên nào thì cua bên đó'),
    man('cu-chi', 'Hướng dẫn điều khiển bằng người', 'Tay trái lên ngực rồi tay phải chỉ hướng, hai tay lên trời là chọn, hai tay sau đầu là quay lại'),
    man('cam-lai', 'Bảng cầm lái ở menu', 'Góc dưới bên phải: ai đang lái, máy đang hiểu gì. Dòng cuối thay cho nút A, nút B. Giữ hai tay thì viền ô đầy dần'),
    man('tam-dung', 'Giữ để tạm dừng', 'Chỉ có trong trận: đứng thẳng, hai tay sau đầu, giữ tới khi vòng cam đầy'),
    man('luc-choi', 'Nhãn lúc đang chơi', 'Đèn camera, mũi tên hướng dưới chân trứng, lời gọi khi bạn nào ra khỏi khung hình')] },
};
const em = (u) => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); }, lapVao = (a, b, u, s = 0.35) => tron(a, b, em(u / s)), kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mat = (id) => { const i = new Image(); i.src = `/shared/mat/${id}-${versionOf(id)}.webp`; return i; }, ANH = AI.map(([a]) => mat(a)); await Promise.allSettled(ANH.map((i) => i.decode()));
const DS = AI.map(([, ], i) => ({ ten: TEN[i], anh: ANH[i] }));
/** Đưa giữa cảnh 3D vào đúng ô bên phải của tờ hướng dẫn. */
const vaoO = (cam, o) => cam.setViewOffset(1280, 720, 640 - o.x - o.w / 2, 360 - o.y - o.h / 2, 1280, 720);

export function studio(kind, { id }, v, env) {
  const { scene, cam, small, key } = env; let T = 0, over = () => {}, root = new THREE.Group(), tick = (dt, t) => { T = t; }, aim = () => {}, ve = null; scene.add(root);
  const k = (R, w, [x, y, a, b], h) => { const s = w / 1280; return [x * s, h - (y + b) * s, a * s, b * s]; };
  if (id === 'ban-mau') {
    const s = makeSanMau(), L = [DANG.dung, DANG.haiTay, DANG.motTay, DANG.phai, DANG.trai, DANG.chay, DANG.benPhai, DANG.benTrai, DANG.lungePhai, DANG.lungeTrai, DANG.camTrai, DANG.camPhai, DANG.hat, DANG.co, DANG.vuon, DANG.xom, DANG.vuon, DANG.ghe, DANG.gheVuon], N = ['Đứng thẳng', 'Giơ hai tay', 'Giơ một tay', 'Xoay phải', 'Xoay trái', 'Xuống tấn, hai tay thẳng', 'Squat sang phải', 'Squat sang trái', 'Lunge chân phải', 'Lunge chân trái', 'Đấm tay trái', 'Đấm tay phải', 'Hất hai tay', 'Co người', 'Vươn lên', 'Ngồi xổm', 'Bật dậy, vươn lên', 'Ngồi ghế', 'Ngồi ghế, vươn lên']; let i = 1, lech = 0;
    root.add(s.mau); s.scene.add(s.mau); s.mau.dat(L[1]); tick = (dt, t) => { T = t; i = Math.floor(t / 1.6 + 0.4) % L.length; s.mau.pose(dt, L[i], { mood: /vươn|hai tay$|Hất/i.test(N[i]) ? 'vui' : 'thuong' }); lech += ((i === 5 ? 2.6 : -5.2 * (L[i].buoc ?? 0)) - lech) * (1 - Math.exp(-6 * dt)); }; ve = (R, w, h) => s.ve(R, [0, 0, w, h], { cao: 2.5, giua: 0.98, lech });
    over = (c) => { c.fillStyle = 'rgba(43,26,34,.86)'; c.beginPath(); c.roundRect(440, 634, 400, 58, 29); c.fill(); c.font = '800 32px Baloo'; c.fillStyle = '#fff6df'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(N[i], 640, 665); }; root = s.scene;
  }
  if (id === 'vao-cho') {
    const dung = bongMau(DANG.dung), dai = 9; over = (c) => { const t = T, nhun = (i) => bongMau({ ...DANG.dung, khom: 0.03 + 0.03 * Math.sin(t * 2 + i) }), u = (t + 1.4) % dai, g1 = em((u - 3) / 1.2), g3 = em((u - 4.4) / 1), giu = (a) => kep((u - a) / 1.6); manVaoCho(c, { t, lan: [{ k: nhun(0), tt: 'du' }, { k: nhun(1), ...(g1 < 1 ? { tt: 'lech' } : giu(4.4) < 1 ? { tt: 'giu', giu: giu(4.4) } : { tt: 'du' }), dx: 62 * (1 - g1), s: 150 }, giu(0.2) < 1 ? { k: nhun(2), tt: 'giu', giu: giu(0.2), s: 204 } : { k: nhun(2), tt: 'du', s: 204 }, u < 3.4 ? { k: dung, tt: 'trong' } : g3 < 1 ? { k: nhun(3), tt: 'gan', s: 222 - 62 * g3, dy: 44 * (1 - g3) } : giu(5.6) < 1 ? { k: nhun(3), tt: 'giu', giu: giu(5.6), s: 160 } : { k: nhun(3), tt: 'du', s: 160 }] }); };
  }
  if (id === 'vao-cho-xe') over = (c) => { const u = (T + 0.6) % 8, g = em((u - 2.6) / 1.4), dam = u > 5.6 ? em((u - 5.6) / 0.3) * (1 - em((u - 7) / 0.3)) : 0, giu = kep((u - 4.1) / 1.4), l = (dx, p, s) => ({ k: bongMau(tron(DANG.dung, p, dam)), dx: dx * (1 - g), s, ...(g < 1 ? { tt: 'sat' } : giu < 1 ? { tt: 'giu', giu } : { tt: 'du' }) }); manVaoCho(c, { t: T, xe: true, cach: g, doXa: 1 - dam, lan: [l(120, DANG.camPhai, 205), l(-120, DANG.camTrai, 178)] }); };
  if (id === 'gio-tay') {
    const s = makeSanMau(), hs = AI.map(([a, b], i) => { const h = makeHero(a, { v: versionMac(a), color: C[i], bo: tronBo(b) }); h.scale.setScalar(0.95); s.scene.add(h); return h; }), NHAN = [2, 0, 3, 1], CO = [178, 150, 200, 160], DAI = 3; s.mau.visible = false; let g = 1, u = 0, da = 0;
    tick = (dt, t) => { T = t; const q = (t + DAI + 0.5) % (DAI * 4 + 1.5); g = Math.min(3, Math.floor(q / DAI)); u = q - g * DAI; da = g + (u > 2.1 ? 1 : 0); hs.forEach((h, i) => { h.visible = i === g; h.pose(dt, { cheer: i === g && u > 2.1 }); }); };
    ve = (R, w, h) => s.ve(R, k(R, w, [O_GOI.x, O_GOI.y, O_GOI.w, O_GOI.h], h), { cao: 3.15, giua: 1.12 });
    over = (c) => { const lan = NHAN.map((_, i) => { const nv = NHAN.indexOf(i), cua = nv < da ? nv : null, dang = nv === g && u < 2.1, gio = dang ? em((u - 0.5) / 0.3) : nv === g ? 1 - em((u - 2.3) / 0.3) : 0, tay = i % 2; return { k: bongMau(tron(DANG.dung, tay ? DANG.motTay : DANG.gioT, gio)), cua, tay, giu: dang ? kep((u - 0.9) / 1.2) : 0, s: CO[i] * 0.95 }; }); manGioTay(c, { ds: DS, lan, goi: g, t: T }); }; root = s.scene;
  }
  const HDS = { 'cach-choi-trung': HD.trung, 'cach-choi-na': HD.na, 'cach-choi-xe': HD.xe, 'cu-chi': HD.menu }[id];
  if (HDS) {
    const to = makeToMau(HDS, { buocNao, oThe, O_MAU }); let choi;
    if (id === 'cach-choi-trung') choi = choiTrung(v, env); if (id === 'cach-choi-na') choi = choiNa(v, env); if (id === 'cach-choi-xe') choi = choiXe(v, env); if (id === 'cu-chi') choi = choiMenu(); root = choi.root;
    tick = (dt, t) => { T = t; choi.tick(dt, t, to.tick(dt, t)); };
    ve = (R, w, h) => { choi.cam(cam); cam.aspect = w / h; cam.updateProjectionMatrix(); R.setViewport(0, 0, w, h); R.render(scene, cam); to.ve(R, (o) => k(R, w, [o.x, o.y, o.w, o.h], h)); R.setViewport(0, 0, w, h); };
    over = (c) => { giayVanDong(c, HDS, { t: T }); choi.over?.(c, buocNao(HDS, T)); };
  }
  if (id === 'cam-lai') {
    const B = [['dung', 1.5], ['lai', 0.9], ['chiPhai', 0.8], ['lai', 0.7], ['chiPhai', 0.8], ['lai', 0.7], ['chiTrai', 0.8], ['lai', 0.7], ['haiTay', 1.5], ['dung', 1.1], ['sauDau', 1.7]], TONG = B.reduce((a, b) => a + b[1], 0), HUONG = { chiPhai: 'right', chiTrai: 'left' };
    over = (c) => { let u = T % TONG, i = 0, chon = 0; while (u >= B[i][1]) { u -= B[i][1]; if (B[i][0] === 'chiPhai') chon++; if (B[i][0] === 'chiTrai') chon--; i++; } const [d] = B[i], cu = B[(i + B.length - 1) % B.length][0], huong = u > 0.22 ? HUONG[d] : null; if (huong) chon += huong === 'right' ? 1 : -1; const viec = { haiTay: 'chon', sauDau: 've' }[d], giu = viec ? kep((u - 0.3) / (viec === 'chon' ? 0.6 : 0.8)) : 0, lai = /^(lai|chi)/.test(d);
      menuMau(c, { x: 0, y: 0, w: 1280, h: 720 }, { chon, giu: viec === 'chon' ? giu : 0, tieuDe: 'Chọn trò', vuaChon: huong ? kep((u - 0.22) * 4) : 0 }); goiY(c, 560, 672); bangCamLai(c, { k: bongMau(tron(DANG[cu], DANG[d], em(u / 0.24))), so: 0, lai, san: lai && (i > 1 || u > 0.4), huong, viec: viec && giu > 0 ? viec : null, giu, sau: d === 'sauDau', t: T }); denCamera(c, { t: T }); };
  }
  if (id === 'tam-dung') { const w = canhChoi(v, env); root = w.root; tick = (dt, t) => { T = t; w.tick(dt, t, 0.3); }; aim = () => { cam.clearViewOffset(); choiTrung.nhin(cam); }; over = (c) => { const u = T % 3.6; thanhTimHet(c, { ds: [{ con: 4 }, { con: 5, dan: true }, { con: 3 }, { con: 4 }] }); if (u > 0.5) giuTamDung(c, { giu: kep((u - 0.5) / 1.5), t: T }); denCamera(c, { t: T }); }; }
  if (id === 'luc-choi') {
    const w = canhChoi(v, env), m = [0, 1, 2].map((i) => { const q = makeMuiTen(); q.position.y = -0.5; w.eggs[i].add(q); return q; }); root = w.root; const G = [20, -60, 45]; tick = (dt, t) => { T = t; w.tick(dt, t, 0.3); m.forEach((q, i) => q.chi(G[i] + Math.sin(t + i) * 14, i === 1 ? 'lui' : 'tien', dt)); }; aim = () => { cam.clearViewOffset(); choiTrung.nhin(cam); }; over = (c) => { thanhTimHet(c, { ds: [{ con: 4 }, { con: 5, dan: true }, { con: 3 }, { con: 4 }] }); mayChoiHo(c, 1085, 588, { t: T, so: 4 }); denCamera(c, { t: T }); };
  }
  return { w: 960, h: 540, root, tick, aim, ve, over: (c, w, h) => { c.save(); c.scale(w / 1280, h / 720); over(c); c.restore(); } };
}

/* ---------- Ô bên phải: game đi theo động tác của bạn mẫu ---------- */
/** Trò 1: trứng lăn theo, mũi tên chỉ hướng. Hết một vòng thì về đúng chỗ cũ. */
function choiTrung(v, env) {
  const w = canhChoi(v, env), e = w.eggs[0], m = makeMuiTen(), cho = { x: 0, z: 0 }; w.eggs.slice(1).forEach((q) => { q.visible = false; }); m.position.y = -0.5; e.add(m);
  return { root: w.root, cam: (c) => { nhinLan(c); vaoO(c, O_CHOI); }, tick: (dt, t, q) => { lanMau(e, m, q, dt, cho); w.vach.tick(dt, t); w.canh.tick(dt, t); } };
}
choiTrung.nhin = (cam, fov = 38, p = [0, 12.6, 14.6], l = [0, 0, 0.5]) => { cam.fov = fov; cam.position.set(...p); cam.lookAt(...l); };
/** Menu bốn ô hai hàng, ô chọn đi theo tay của bạn mẫu. */
function choiMenu() {
  let q = null; const B = HD.menu.buoc, di = { right: 1, left: -1, down: 2, up: -2 };
  return { root: new THREE.Group(), cam: () => {}, tick: (dt, t, r) => { q = r; }, over: (c) => { if (!q) return; const { i, b, u } = q, qua = B.slice(0, i).reduce((a, e) => a + (di[e.viec] ?? 0), 0), xong = di[b.viec] && u > 0.25; menuMau(c, O_CHOI, { chon: qua + (xong ? di[b.viec] : 0), cot: 2, giu: b.viec === 'chon' ? kep((u - 0.3) / 0.6) : 0, vuaChon: xong ? kep((u - 0.25) * 4) : 0 }); if (b.viec === 've' && u > 0.3) giuQuayLai(c, kep((u - 0.3) / 0.8)); vienO(c); } };
}
const vienO = (c) => { for (const [k, w] of [['#2b1a22', 18], ['#f6bf3a', 9], ['#fff0b4', 3]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.roundRect(O_CHOI.x, O_CHOI.y, O_CHOI.w, O_CHOI.h, 24); c.stroke(); } };
function giuQuayLai(c, k) { c.save(); c.beginPath(); c.roundRect(O_CHOI.x, O_CHOI.y, O_CHOI.w, O_CHOI.h, 24); c.clip(); c.fillStyle = `rgba(30,16,34,${0.5 * k})`; c.fillRect(O_CHOI.x, O_CHOI.y, O_CHOI.w, O_CHOI.h); chuLon(c, k < 1 ? 'Quay lại...' : 'Đã quay lại', { x: O_CHOI.x + O_CHOI.w / 2, y: O_CHOI.y + O_CHOI.h / 2, size: 44, k: 1 }); c.restore(); }
/** Trò 2: co thì ôm cây thụt, vươn thì bay lên. */
function choiNa(v, env) {
  const w = san(v, env), n = w.na[1]; w.na.forEach((q, i) => { q.visible = i === 1; }); let ms = 0, bay = -1;
  return { root: w.root, cam: (c) => { c.fov = 58; c.position.set(-1.1, 2.6, 13.2); c.lookAt(-1.1, 2.1, 0); vaoO(c, O_CHOI); }, tick: (dt, t, { b, u }) => { const co = b.viec === 'co'; ms = co ? (b.s - u) * 1000 + 4 : 4; bay = co ? -1 : u; co ? n.den('keo') : n.den('bay', u); w.tick(dt, t, co ? u / b.s : 1); }, over: (c) => { dongHo(c, ms, { x: O_CHOI.x + O_CHOI.w / 2, y: O_CHOI.y + 48, size: 56 }); if (bay > 0.6) chuLon(c, '+4124', { x: O_CHOI.x + O_CHOI.w / 2, y: O_CHOI.y + 110, size: 34, k: kep((bay - 0.6) * 5) }); } };
}
/** Xích Lô: chạy trên phố Hà Nội, cua thật đúng khúc cua của đường. */
function choiXe(v, env) {
  const { scene, hemi, key } = env, id = 'hanoi'; key.shadow.mapSize.set(4096, 4096); Object.assign(key.shadow.camera, { left: -118, right: 118, top: 118, bottom: -118, near: 1, far: 340 }); key.shadow.normalBias = 0.12; key.shadow.radius = 2; const w = buildDuong(id, scene, v); lightDuong(id, { scene, sun: key, hemi });
  const m = makeXeMau({ duong: w.track, loai: XE[0].id, nguoi: XE[0].rider, color: C[0], v }); w.root.add(m.root); return { root: w.root, cam: (c) => { m.cam(c); vaoO(c, O_CHOI); }, over: (c) => m.over(c, O_CHOI), tick: (dt, t, q) => { m.tick(dt, t, q); w.update(dt, t); } };
}
