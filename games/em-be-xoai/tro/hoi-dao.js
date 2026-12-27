// Trò 9, Hội bàn đào: phần hình, tiếng, tay cầm. Luật nằm ở hoi-dao-luat.js, sân vẽ theo luật ở shared/art/hoi-dao.js. Vận động làm đợt sau: bạn nào đang đứng trước camera thì máy chơi thay trò này.
import { THREE, Puffs, Rings, clamp, rand } from '../../../shared/stage.js';
import { atDetail, free } from '../../../shared/art/ve.js';
import { NANG, NHIN, banDao, makeAnhDao, makeSanDao, suong } from '../../../shared/art/hoi-dao.js';
import { chuRoi, giayDao } from '../../../shared/art/bang-hoi-dao.js';
import { huyHieuDau } from '../../../shared/art/bang-ngua-troi.js';
import { diemTrung, tinGiua } from '../../../shared/art/bang-ban-so.js';
import { oDiem } from '../../../shared/art/bang-nho-cot.js';
import { dongHoTron } from '../../../shared/art/bang-khong-cay.js';
import { nhacRieng } from '../../../shared/art/bang-am-phu.js';
import { O_HD, chuLon, goi, ruyBang } from '../../../shared/art/bang-tay-du.js';
import { ambient, music, nhipNhac, sfx, voice } from '../../../shared/audio.js';
import { CAU, noi, trongTran } from '../../../shared/doc.js';
import { calm } from '../../../shared/fx.js';
import { BAN, HoiDao, SO, TAP, TapDao } from './hoi-dao-luat.js';

const GIAY = ['#ffd640', '#e2412c', '#2f74d8', '#43b649', '#ff8fbf', '#ffffff'], kep = (v, a = 0, b = 1) => clamp(v, a, b), nghe = (x) => kep(x / 9, -0.7, 0.7), em = (u) => u * u * (3 - 2 * u), tron = (a, b, u) => a + (b - a) * u;
/** Máy quay sát Vương Mẫu lúc mở màn. Lúc ăn mừng: hạng nhất đứng cạnh bàn tiệc, ba bạn kia đứng phía trước (hình anh duyệt 27/12). */
const GAN = { pos: [2.3, 3.3, 3.6], look: [3.7, 2.05, -5], fov: 34 }, MUNG = { pos: [2.9, 5.2, 10.2], look: [2.9, 0.95, -1.4], fov: 38 }, DUNG = [[2.55, -2.5, 0.1], [0.6, 2.6, 0.2], [3.15, 2.7, -0.05], [5.05, 2.0, -0.35]], VM_MUNG = 4.55;

/** Nền riêng của trò: cả vườn đào, dựng một lần dùng cho mọi trận. */
export const nen = { ten: 'dao', nang: NANG, suong, duyet: (art) => art.canh9?.['vuon-dao'], tao(v) { const root = atDetail(v, () => makeSanDao(v)); return { root, tick(dt, t) { root.tick(dt, t); } }; } };

export function tao(M) {
  const { stage, khung, nen: canh, ghe, v, input, ui } = M, { scene, camera: cam, renderer: R } = stage, san = canh.root, root = new THREE.Group(), bui = new Puffs(200), vong = new Rings(10, !calm()), P = new THREE.Vector3(); scene.add(root); root.add(bui, vong);
  const nguoi = ghe.map((g) => !g.may && !g.p.vd), coVd = ghe.some((g) => g.p.vd), that = (i) => (nguoi[i] ? ghe[i].p : null), ban = atDetail(v, () => ghe.map((g, i) => banDao(v, g, i))); let t = 0;
  san.vao(null); san.don(); R.compileAsync?.(san, cam, scene).catch(() => {});
  // ảnh đại diện của trò là Xoài bưng chồng đào chực đổ (anh chọn 27/12). Ảnh có nền riêng, lúc đó giấu vườn đi
  let anh = atDetail(v, () => makeAnhDao(v, ['xoai', 'nk'], 0)); root.add(anh); san.visible = false; stage.sun.position.set(-3, 5, 6); const boAnh = () => { if (anh) { free(anh); anh = null; M.sang('san'); } san.visible = true; };
  const nhin = (N) => { cam.fov = N.fov; cam.position.set(...N.pos); cam.lookAt(...N.look); };

  /* ---------- Điện thoại: số chỗ ngồi, còn mấy đĩa trên tay, hay đang tự chạy về ---------- */
  let daBao = ['', '', '', ''], baoLuc = 0; const baoLai = () => { daBao = ['', '', '', '']; };
  const bao = (g = null, dt = 0) => { if ((baoLuc -= dt) < 0) { baoLuc = 2; baoLai(); } ghe.forEach((q, i) => { if (!nguoi[i]) return; const b = g?.ban[i], con = !b ? 0 : b.o === 'di' ? 1 : 2, k = con === 1 ? b.chong.k : 0, s = con + '/' + k; if (s === daBao[i]) return; daBao[i] = s; M.tim(q.p, i + 1, con, false, k); }); };

  /* ---------- Tiếng và chữ bay, dùng chung cho tờ hướng dẫn và trận ---------- */
  let bay = [], rot = [], roiLuc = ghe.map(() => -9); const xoaBay = () => { bay = []; rot = []; roiLuc = ghe.map(() => -9); };
  /** Chuyện của người chơi thật thì tiếng rõ, chuyện của máy thì nhỏ, để cả sân không ồn. rieng: bạn này đang tự cầm cần. */
  function chuyen(e, g, rieng) {
    san.tin(e); const b = g.ban[e.i], x = nghe(b?.x ?? 0), p = rieng ? that(e.i) : null, to = p ? 1 : 0.4;
    if (e.t === 'roi') { roiLuc[e.i] = t; rot.push({ i: e.i, luc: t, p: san.dinh[e.i].clone() }); sfx('diaRoi', { x, vol: 0.9 * to }); input.buzz(p, 45); }
    if (e.t === 'dat') { bay.push({ ...e, luc: t }); sfx('datDao', { x: nghe(BAN.x), vol: to }); if (p) sfx('coin', { x, vol: 0.45 }); bui.burst(BAN.x + (e.i - 1.5) * 0.7, 1.7, BAN.z + 0.9, ['#ffd640', '#ffb9c9', '#fff3a0'], 5 + e.k * 2, 3, 0.09); input.buzz(p, 80, { fx: 'point', text: `+${e.diem}` }); }
    if (e.t === 'va') { const q = g.ban[e.bi], n = rieng ? that(e.bi) : null, X = (b.x + q.x) / 2; sfx('hit', { x: nghe(X), vol: p || n ? 0.5 : 0.22 }); if (e.m > 1.6 && (p || n)) voice(ghe[e.bi].id, { x: nghe(q.x), vol: 0.5, rate: 0.95 }); vong.go(X, 0.06, (b.z + q.z) / 2, '#ffffff', 1.2, 0.3); input.buzz(p, 90); input.buzz(n, 90); }
    if (e.t === 'nga') { sfx('fall', { x, vol: 0.5 * to }); sfx('splash', { x, vol: to }); input.buzz(p, 300, { fx: 'hit' }); }
    if (e.t === 'nap' && p) sfx('swipe', { x, vol: 0.4 });
  }
  /** Chữ bay và huy hiệu. cho(p): điểm 3D ra chỗ trên khung. */
  function veBay(c, cho, g, ds, dan, s = 1) {
    ds.forEach((i) => { if (san.nguoi[i]?.visible && g.ban[i].o !== 'nga') huyHieuDau(c, ...cho(san.dauBan(i, P)), i, { dan: dan === i, s }); });
    rot = rot.filter((e) => t - e.luc < 0.8); bay = bay.filter((e) => t - e.luc < 1.1); for (const e of rot) { const [x, y] = cho(P.copy(e.p)); chuRoi(c, x + 34 * s, y, (t - e.luc) / 0.8, 0.8 * s); } for (const e of bay) { const [x, y] = cho(P.set(BAN.x + (e.i - 1.5) * 1.1, 2.4, BAN.z + 0.8)); diemTrung(c, x, y, e.i, e.diem, (t - e.luc) / 1.1, 0.95 * s); }
  }

  /* ---------- Hướng dẫn: bạn mẫu diễn bằng luật thật, ai cầm cần của mình thì bưng thử được ngay ---------- */
  const F = Math.max(0, nguoi.indexOf(true)), hien = [...new Set([F, ...[0, 1, 2, 3].filter((i) => nguoi[i])])].sort(); let tap = null, D = null, tHd = 0, cau = 0, nhacHd = 9;
  const O = O_HD, gan = () => { cam.clearViewOffset(); cam.fov = 40; cam.position.set(-1.15, 6.6, 13.4); cam.lookAt(-1.15, 1.45, 0); cam.aspect = O.w / O.h; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }, choHd = (p) => { p.project(cam); return [O.x + (p.x + 1) / 2 * O.w, O.y + (1 - p.y) / 2 * O.h]; };
  function nhipHd(dt) {
    if (!tap) { boAnh(); xoaBay(); san.don(); san.vao(ban); tap = new TapDao({ a: F, hien }); baoLai(); } t += dt; tHd += dt;
    ghe.forEach((_, i) => { const p = that(i); if (p && p.online !== false) tap.gat(i, p.x * cham(p), p.y * cham(p)); }); D = tap.buoc(Math.min(dt, 0.05)); if (!tap.mau(F)) D.voi = Math.hypot(...D.gat) > 0.8; for (const e of D.tin) chuyen(e, tap.g, e.that); san.tick(dt, t, tap.g); bui.update(dt); vong.update(dt); bao(tap.g, dt);
    // câu "Đi vội là rơi đào đấy!" đọc đúng lúc bạn mẫu bắt đầu chạy vội; bạn nào cầm cần luôn thì đọc sau 9 giây
    if (cau === 0 && (tHd > 9 || (tap.voi && tap.nghi < 0))) { cau = 1; nhacHd = 5; noi(CAU.hdDiVoi); } else if (cau && (nhacHd -= dt) < 0 && hien.some((i) => that(i) && !tap.dem[i])) { nhacHd = 12; noi(CAU.thuDao, { nhe: true }); }
  }
  /** Phím bấm và tay cầm rời: giữ nút B (Shift) thì đi chậm, vì phím không gạt nhẹ được. */
  const cham = (p) => (p.b ? 0.6 : 1);
  /** Cả màn là vườn mờ phía sau, rồi vẽ lại đường đi vào ô bên phải. */
  function veHd() {
    R.setViewport(0, 0, innerWidth, innerHeight); nhin(NHIN); khung.ong(cam); R.shadowMap.autoUpdate = true; R.render(scene, cam); gan(); R.setScissorTest(true); R.setScissor(...khung.o(O)); R.setViewport(...khung.o(O)); R.shadowMap.autoUpdate = false; R.render(scene, cam); R.shadowMap.autoUpdate = true; R.setScissorTest(false); R.setViewport(0, 0, innerWidth, innerHeight);
  }
  function veGiay(c, xong) {
    if (!D) return; giayDao(c, D, { so: F, xong, roi: kep(1 - (t - roiLuc[F]) / 0.3), cao: TAP.dia }); gan(); c.save(); goi(c, O.x, O.y, O.w, O.h, 24); c.clip(); veBay(c, choHd, tap.g, hien, null, 0.75);
    // bạn mẫu tự đi rồi nên không nhắc; các bạn khác đứng im quá lâu thì hiện chữ trên đầu, thay nhau từng bạn vì cùng đứng ở cửa
    const im = hien.filter((i) => i !== F && that(i) && ghe[i].p.online !== false && !tap.dem[i] && tap.yen[i] > SO.im && tHd > SO.im && tap.g.ban[i].o === 'di');
    if (im.length) { const i = im[Math.floor(t / 1.8) % im.length], [x, y] = choHd(san.dauBan(i, P, 4.1)), s = 0.8; c.translate(Math.max(O.x + 110, x), Math.max(O.y + 30, y - 24)); c.scale(s, s); nhacRieng(c, 0, 0, i, 'Gạt cần để đi nhé', { t }); } c.restore();
  }

  /* ---------- Trong trận ---------- */
  let luat = null, chuTo = null, hienBang = 0, dang = false, rung = 0, nay = [-9, -9, -9, -9], nhac = [-9, -9, -9, -9], aoLuc = -9; const chu = (s, loai, giay, size = 170, y = 250) => { chuTo = { s, loai, size, t: 0, giay, y }; }, nhipChu = (dt) => { if (chuTo && (chuTo.t += dt) > chuTo.giay) chuTo = null; }, veChu = (c) => { if (chuTo) chuLon(c, chuTo.s, { size: chuTo.size, loai: chuTo.loai, y: chuTo.y, k: Math.min(1, chuTo.t * 5) }); };
  const cho = (p) => { p.project(cam); return [((p.x + 1) / 2 * innerWidth - khung.x0) / khung.k, ((1 - p.y) / 2 * innerHeight - khung.y0) / khung.k]; }, lac = () => { if (rung > 0.002) { cam.position.x += rand(-rung, rung); cam.position.y += rand(-rung, rung) * 0.6; } };
  const oDiemCa = (c, nhat = null) => luat.ban.forEach((b, i) => oDiem(c, 185 + i * 303, 676, i, { diem: b.diem, dan: nhat ? nhat.includes(i) : luat.dan === i, xong: !!nhat?.includes(i), may: b.may, nay: 1 - kep((t - nay[i]) / 0.4), s: 0.94 }));
  function veBang(c) {
    const e = em(hienBang); cam.updateMatrixWorld(); veBay(c, cho, luat, [0, 1, 2, 3], luat.dan);
    luat.ban.forEach((b, i) => { if (!b.may && b.o === 'di' && b.di < 0.1 && !luat.xong && t - nhac[i] < 3.4) { const [x, y] = cho(san.dauBan(i, P, 2.9)); nhacRieng(c, kep(x, 140, 1140), Math.max(170, y - 60), i, 'Gạt cần để đi nhé', { t }); } });
    c.save(); c.translate(0, (e - 1) * 150); dongHoTron(c, luat.con, { t, dai: luat.dai }); c.restore(); tinGiua(c, 'Coi chừng ngã xuống ao!', { k: (t - aoLuc) / 2.6, y: 178, co: 58 });
    c.save(); c.translate(0, (1 - e) * 120); oDiemCa(c); c.restore(); if (dang && luat.con <= 5 && luat.con > 0) chuLon(c, String(Math.ceil(luat.con)), { y: 250, size: 150, k: kep((1 - (luat.con % 1)) * 3 + 0.2) }); veChu(c);
  }
  const TIN = {
    sang() { aoLuc = t; sfx('ready', { vol: 0.8 }); sfx('twinkle', { vol: 0.5 }); noi(CAU.coiAo, { can: true }); }, mat() { sfx('twinkle', { vol: 0.8 }); sfx('splash', { x: -0.3, vol: 0.8 }); sfx('splash', { x: 0.4, vol: 0.6, rate: 0.8 }); rung = Math.max(rung, calm() ? 0.02 : 0.07); },
    muoi() { noi(CAU.muoiGiay, { can: true }); nhipNhac(1.1); }, giay(e) { sfx(e.con > 3 ? 'tick' : 'count', { vol: e.con > 3 ? 0.8 : 0.5, rate: e.con > 3 ? 1 : 1 + (3 - e.con) * 0.08 }); },
    nhac(e) { nhac[e.i] = t; input.buzz(that(e.i), 60, { fx: 'charm', text: 'Gạt cần để đi nhé' }); }, dat(e) { nay[e.i] = t; }, nga(e) { if (that(e.i)) rung = Math.max(rung, calm() ? 0.02 : 0.08); },
  };
  /** Cần gạt của từng bạn vào luật. Bạn rớt mạng thì máy chơi hộ, nối lại thì trả. */
  function dieuKhien() { ghe.forEach((_, i) => { const p = that(i); if (!p) return; const vang = p.online === false; if (luat.ban[i].may !== vang) { luat.thay(i, vang); if (vang) sfx('lost'); } if (!vang) luat.gat(i, p.x * cham(p), p.y * cham(p)); }); }

  async function choi(muc) {
    boAnh(); xoaBay(); san.don(); san.vao(ban); san.vm.position.x = BAN.x; ban.forEach((b) => { b.visible = true; }); luat = new HoiDao({ nguoi, muc }); music('arena'); ambient(['breeze', 'bird']); baoLai();
    // máy quay sát Vương Mẫu đang chờ, rồi lùi ra thấy cả vườn và bốn bạn
    let s = 0; const canhVao = (dt) => { t += dt; s += dt; rung *= Math.exp(-7 * dt); san.tick(dt, t, luat); bui.update(dt); vong.update(dt); nhipChu(dt); hienBang = Math.min(1, hienBang + dt * 3); bao(luat, dt); };
    khung.dat((c) => { const a = kep(Math.min(s * 4, (2.5 - s) * 5)); if (a > 0) { c.globalAlpha = a; ruyBang(c, 640, 610, 820, 108, 'Bưng đào cho Vương Mẫu nào!'); c.globalAlpha = 1; } }); M.man = { tick: canhVao, cam() { const u = em(kep((s - 2.2) / 1.5)); cam.fov = tron(GAN.fov, NHIN.fov, u); cam.position.set(...GAN.pos.map((q, n) => tron(q, NHIN.pos[n], u))); cam.lookAt(...GAN.look.map((q, n) => tron(q, NHIN.look[n], u))); lac(); khung.ong(cam); } };
    await ui.sleep(2.2); sfx('whoosh', { vol: 0.6 }); await ui.sleep(1.5);
    hienBang = 0; khung.dat(veBang); ui.canPause = true; for (const [so, c] of [['3', 'ba'], ['2', 'hai'], ['1', 'mot']]) { chu(so, 'dem', 0.72, 230); noi(CAU[c]); sfx('count'); sfx('drum', { vol: 0.6 }); await ui.sleep(0.78); } chu('Bắt đầu!', 'dau', 0.9, 170); noi(CAU.batDau); sfx('go'); sfx('drum'); ghe.forEach((_, i) => input.buzz(that(i), 80));
    let het; dang = true; M.dang = true; trongTran(true); M.man.tick = (dt) => {
      if (dang) dieuKhien(); const n = Math.max(1, Math.ceil(dt * 60 - 0.01)); for (let k = 0; k < n; k++) luat.buoc(dt / n); for (const e of luat.lay()) { chuyen(e, luat, e.i != null && !luat.ban[e.i].may); TIN[e.t]?.(e); } if (dang && luat.xong) { dang = false; het(); } canhVao(dt);
    };
    await new Promise((r) => { het = r; }); M.dang = false; trongTran(false); nhipNhac(1); await ui.sleep(0.4); chu('Kết thúc!', 'ket', 1.8, 170); noi(CAU.ketThuc, { ngay: true }); sfx('bell'); sfx('drum'); await ui.sleep(1.9);
    const hang = luat.hang(); await an(hang); ui.canPause = false; return hang;
  }
  /** Bạn hạng nhất nhảy tới cạnh bàn tiệc của Vương Mẫu, ba bạn kia đứng phía trước vỗ tay. Bằng điểm nhau thì cùng ăn mừng. */
  async function an(hang) {
    const thu = hang.map((h) => h.i), nhat = hang.filter((h) => h.hang === 1).map((h) => h.i), mot = nhat.length === 1, tu = thu.map((i) => ban[i].position.clone().setY(Math.max(0, ban[i].position.y))), huong = thu.map((i) => ban[i].rotation.y), LAU = 0.8; let s = 0, dap = false, vo = 0.2; music('win'); ambient([]); xoaBay(); chuTo = null; baoLai();
    khung.dat((c) => { if (s > LAU) { c.globalAlpha = kep((s - LAU) * 4); ruyBang(c, 318, 112, 410, 90, mot ? `${ghe[nhat[0]].ten} thắng!` : 'Hòa nhau!', mot ? { mau: ghe[nhat[0]].color } : {}); c.globalAlpha = 1; } oDiemCa(c, nhat); });
    M.man = { tick(dt) {
      t += dt; s += dt; const u = kep(s / LAU); san.tick(dt, t, null); san.vm.position.x = tron(BAN.x, VM_MUNG, em(u)); bui.update(dt); vong.update(dt);
      thu.forEach((i, k) => { const b = ban[i], [x, z, r] = DUNG[k], q = nhat.includes(i); b.visible = true; b.position.set(tron(tu[k].x, x, u), tron(tu[k].y, 0, u) + Math.sin(u * Math.PI) * 1.4, tron(tu[k].z, z, u)); b.rotation.y = huong[k] + Math.atan2(Math.sin(r - huong[k]), Math.cos(r - huong[k])) * em(u); b.dien(dt, u < 1 || q ? { khoe: true } : {}); });
      if (u >= 1 && !dap) { dap = true; sfx('land'); sfx('win'); thu.forEach((i) => { const p = ban[i].position, q = nhat.includes(i); vong.go(p.x, 0.05, p.z, q ? '#ffe27a' : '#cfd6da', 1.8, 0.5); if (q) { bui.burst(p.x, 0.3, p.z, GIAY, 18, 5, 0.13); input.buzz(that(i), 400, { fx: 'win' }); } }); }
      if (dap && (vo -= dt) < 0) { vo = 1.6; san.tin({ t: 'dat', i: nhat[0], k: 6 }); sfx('datDao', { x: nghe(BAN.x), vol: 0.5 }); } if (dap && Math.random() < dt * 30) bui.one(rand(-3, 8), 6.5, rand(-3, 3), rand(-0.6, 0.6), -1, 0, GIAY[Math.floor(rand(6))], 0.1, 2.6, 1.2);
    }, cam() { const u = em(kep(s / 1.1)); cam.fov = tron(NHIN.fov, MUNG.fov, u); cam.position.set(...NHIN.pos.map((q, n) => tron(q, MUNG.pos[n], u))); cam.lookAt(...NHIN.look.map((q, n) => tron(q, MUNG.look[n], u))); khung.ong(cam); } };
    await ui.sleep(LAU + 0.7); for (const i of nhat.slice(0, 2)) { voice(ghe[i].id, { vol: 1 }); await ui.sleep(0.8); } if (!mot) noi(CAU.hoa); await ui.sleep(2.3);
  }

  return {
    pad: { kind: 'stick', dao: SO.cao, a: '', b: '', hint: 'Gạt nhẹ để đi êm, gạt hết để đi nhanh' },
    the: { tick(dt) { t += dt; anh?.dien(dt, t); }, cam() { cam.fov = 38; cam.position.set(0, 0.25, 7.2); cam.lookAt(0, 0, 0); khung.ong(cam, 0, 74); } },
    bao, coMay: nguoi.some((q) => !q), loi: [...(coVd ? ['dienThoai'] : []), 'hdDiEm'], lau: 45, thu: (p, st, dt, i) => !nguoi[i] || !!tap?.dem[i], vd: null, get tap() { return tap; }, get luat() { return luat; }, choi,
    hd: { tick: nhipHd, ve3d: veHd, ve: (c, { xong }) => veGiay(c, xong) },
    dong() { dang = false; trongTran(false); nhipNhac(1); boAnh(); san.vm.position.x = BAN.x; san.vao(null); san.don(); free(root); ban.forEach(free); let s = 0; M.man = { tick(dt) { s += dt; san.tick(dt, t + s); }, cam() { nhin(NHIN); khung.ong(cam); } }; },
  };
}
