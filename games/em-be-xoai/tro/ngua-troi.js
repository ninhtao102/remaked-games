// Trò 8, Người giữ ngựa trời: phần hình, tiếng, tay cầm. Luật nằm ở ngua-troi-luat.js, sân vẽ theo luật ở shared/art/cuoc-ngua.js. Vận động làm đợt sau: bạn nào đang đứng trước camera thì máy chơi thay trò này.
import { THREE, Puffs, Rings, clamp, rand } from '../../../shared/stage.js';
import { atDetail, free } from '../../../shared/art/ve.js';
import { makeHero } from '../../../shared/art/heroes.js';
import { NANG, NHIN, makeAnhNgua, makeBanNgua, makeSanNgua, suong } from '../../../shared/art/cuoc-ngua.js';
import { giayNgua, huyHieuDau, oDoi } from '../../../shared/art/bang-ngua-troi.js';
import { diemTrung, tinGiua } from '../../../shared/art/bang-ban-so.js';
import { nhacRieng } from '../../../shared/art/bang-am-phu.js';
import { DOI, O_DOI, diemBat, doiThang, dongHoTron, theHaiDoi } from '../../../shared/art/bang-khong-cay.js';
import { denNhanVat, donDen, makeTheDoi } from '../../../shared/art/the-bai.js';
import { O_HD, chuLon, goi, ruyBang } from '../../../shared/art/bang-tay-du.js';
import { ambient, music, nhipNhac, sfx, voice } from '../../../shared/audio.js';
import { CAU, noi, trongTran } from '../../../shared/doc.js';
import { calm } from '../../../shared/fx.js';
import { chiaDoi } from './khong-cay-luat.js';
import { NGUA, NguaTroi, SO, TapNgua } from './ngua-troi-luat.js';

const GIAY = ['#ffd640', '#e2412c', '#2f74d8', '#43b649', '#ff8fbf', '#ffffff'], kep = (v, a = 0, b = 1) => clamp(v, a, b), em = (u) => u * u * (3 - 2 * u), tron = (a, b, u) => a + (b - a) * u;
/** Máy quay sát mặt ngựa lúc mở màn, và chỗ bốn bạn đứng lúc ăn mừng: hai bạn thắng đứng trước. */
const GAN = { pos: [-2.1, 2.5, 7.4], look: [-4.35, 1.65, 1.9], fov: 34 }, MUNG = { pos: [-1.1, 4.1, 11.4], look: [-1, 1.35, 0], fov: 38 }, DUNG = [[-2, 1.55], [-0.3, 1.75], [2.4, 0.2], [3.9, 0.45]];
/** Đúng nhóm bạn này đã chơi mấy trận, để trận sau đổi bạn cùng đội. */
const nho = new Map();

/** Nền riêng của trò: cả sân ngựa, dựng một lần dùng cho mọi trận. */
export const nen = { ten: 'ngua', nang: NANG, suong, duyet: (art) => art.canh8?.['san-ngua'], tao(v) { const root = atDetail(v, () => makeSanNgua(v)); return { root, tick(dt, t) { root.tick(dt, t); } }; } };

export function tao(M) {
  const { stage, khung, nen: canh, ghe, v, input, ui } = M, { scene, camera: cam, renderer: R } = stage, san = canh.root, root = new THREE.Group(), bui = new Puffs(220), vong = new Rings(12, !calm()), P = new THREE.Vector3(); scene.add(root); root.add(bui, vong);
  const nguoi = ghe.map((g) => !g.may && !g.p.vd), coVd = ghe.some((g) => g.p.vd), ai = ghe.filter((_, i) => nguoi[i]).map((g) => g.p.key).join(), luotNay = nho.get(ai) ?? 0, { doi: cap, cua } = chiaDoi(nguoi, luotNay * 2), doi = cap.map((l) => l.toSorted()), hang = doi.flat(), that = (i) => (nguoi[i] ? ghe[i].p : null), nghe = (x) => kep(x / 9, -0.7, 0.7);
  const ban = atDetail(v, () => ghe.map((g, i) => makeBanNgua(v, makeHero(g.id, { v: g.hv, color: g.color, bo: g.bo }), g.hv, cua[i].doi))); let t = 0, daDoi = false;
  san.vao(null); san.don(); R.compileAsync?.(san, cam, scene).catch(() => {});
  // ảnh đại diện của trò là Xoài ôm cỏ (anh chọn 27/12), nên thẻ trò chơi luôn là Xoài. Ảnh có nền riêng, lúc đó giấu sân đi
  let anh = atDetail(v, () => makeAnhNgua(v, ['xoai', 'nk'], 0)); root.add(anh); san.visible = false; const boAnh = () => { if (anh) { free(anh); anh = null; } san.visible = true; };
  const nhin = (N) => { cam.fov = N.fov; cam.position.set(...N.pos); cam.lookAt(...N.look); }, phu = (dt) => { bui.update(dt); vong.update(dt); };
  /** Báo cho từng điện thoại: số chỗ ngồi, màu đội, điểm của đội nếu đang trong trận. */
  const bao = (diem = null) => ghe.forEach((g, i) => { if (nguoi[i]) M.tim(g.p, i + 1, diem ? 1 : 0, cua[i].doi === 1, diem?.[cua[i].doi]); });
  /** Vừa lao xong: nút trên điện thoại tối đi rồi sáng dần lại, đúng bằng lúc chờ. */
  const baoLao = (i, diem = null) => { if (nguoi[i]) M.tim(ghe[i].p, i + 1, 2, cua[i].doi === 1, diem?.[cua[i].doi]); };

  /* ---------- Thẻ hai đội ---------- */
  function theDoi() {
    const sc = new THREE.Scene(), con = new THREE.PerspectiveCamera(15, 1, 0.1, 60), bs = hang.map((i) => ban[i]), the = makeTheDoi(bs, DOI.map((d) => d.mau)); let s = 0; denNhanVat(sc); sc.add(the); bs.forEach((b) => { b.vong.visible = false; });
    return { doc: [CAU.gapDoi, ...(coVd ? [CAU.dienThoai] : [])], giay: coVd ? 7.5 : 3.8,
      tick(dt) { s += dt; bs.forEach((b, k) => { const u = (s + k * 0.7) % 2.8; b.dien(dt, k % 2 ? { khoe: u < 1.2 } : { co: 1 - (s * 0.05) % 0.5, chay: 0.3 }); }); },
      ve3d() { the.ve(R, sc, con, (i) => khung.o(O_DOI[i])); R.setViewport(0, 0, innerWidth, innerHeight); },
      ve: (c, o) => theHaiDoi(c, { ten: ghe.map((g) => g.ten), may: nguoi.map((q) => !q), ghe: hang, vai: false, ...o }),
      don() { bs.forEach((b) => { b.rotation.set(0, 0, 0); b.vong.visible = true; b.removeFromParent(); }); free(the); donDen(sc); } };
  }

  /* ---------- Tiếng và chữ bay, dùng chung cho tờ hướng dẫn và trận ---------- */
  let bay = [], tru = [], nhac = ghe.map(() => -9), hiLuc = -9; const xoaBay = () => { bay = []; tru = []; nhac = ghe.map(() => -9); };
  /** Chuyện của người chơi thật thì tiếng rõ, chuyện của máy thì nhỏ, để cả sân không ồn. */
  function chuyen(e, g, rieng, diem) {
    san.tin(e); const b = g.ban[e.i], x = nghe(b?.x ?? 0), p = rieng ? that(e.i) : null, to = p ? 1 : 0.35;
    if (e.t === 'lao') { sfx('dash', { x, vol: 0.7 * to }); if (p) baoLao(e.i, diem); input.buzz(p, 30); }
    if (e.t === 'nhat') { sfx('stepGrass', { x, vol: 1.3 * to }); if (p) sfx('catch', { x, vol: 0.6 }); vong.go(b.x, 0.05, b.z, '#ffe27a', 1.6, 0.4); input.buzz(p, 45); }
    if (e.t === 'an') {
      bay.push({ ...e, luc: t, cao: bay.filter((q) => t - q.luc < 0.9).length }); sfx('nhai', { x: nghe(NGUA.x), vol: p ? 0.9 : 0.4 }); if (p) sfx('coin', { x, vol: 0.45 }); if (e.diem > 900 && t - hiLuc > (p ? 3 : 7)) { hiLuc = t; sfx('nguaHi', { x: nghe(NGUA.x), vol: p ? 0.5 : 0.28, rate: rand(0.94, 1.08) }); }
      bui.burst(NGUA.x + 0.7, 1.7, NGUA.z + 0.4, ['#ffd640', '#fff3a0', '#8fd15a'], p ? 14 : 6, 3, 0.09); input.buzz(p, 80, { fx: 'point', text: `+${e.diem}` });
    }
    if (e.t === 'dung') { const q = g.ban[e.bi], n = rieng ? that(e.bi) : null; sfx('hit', { x: nghe(q.x), vol: p || n ? 0.7 : 0.3 }); if (p || n) voice(ghe[e.bi].id, { x: nghe(q.x), vol: 0.55, rate: 0.9 }); if (e.hao) tru.push({ ...e, luc: t }); vong.go(q.x, 0.05, q.z, '#ffffff', 1.5, 0.35); input.buzz(n, 240, { fx: 'hit' }); input.buzz(p, 60); }
  }
  /** Chữ bay và huy hiệu. cho(p): điểm 3D ra chỗ trên khung. */
  function veBay(c, cho, g, ds, dan, s = 1) {
    ds.forEach((i) => huyHieuDau(c, ...cho(san.dauBan(i, P)), i, { dan: dan === cua[i].doi, s })); for (const e of tru) { const [x, y] = cho(san.dauBan(e.bi, P)); diemBat(c, x, y - 26 * s, -Math.round(e.hao), (t - e.luc) / 0.9); }
    for (const e of bay) { const [x, y] = cho(san.dauNgua(P)); diemTrung(c, x + 20 * s, y - e.cao * 34 * s, e.i, e.diem, (t - e.luc) / 1.1, 1.1 * s); } bay = bay.filter((e) => t - e.luc < 1.1); tru = tru.filter((e) => t - e.luc < 0.9);
  }

  /* ---------- Hướng dẫn: bạn mẫu diễn bằng luật thật, ai cầm cần của mình thì chạy thử được ngay ---------- */
  const F = Math.max(0, nguoi.indexOf(true)), B = doi[1 - cua[F].doi].find((i) => !nguoi[i]) ?? doi[1 - cua[F].doi][0], hien = [...new Set([F, B, ...[0, 1, 2, 3].filter((i) => nguoi[i])])].sort(); let tap = null, D = null, tHd = 0, baoLuc = 0, nhacHd = 16;
  const O = O_HD, gan = () => { cam.clearViewOffset(); cam.fov = 38; cam.position.set(-2.5, 8.6, 7.4); cam.lookAt(-3, 0.4, 0); cam.aspect = O.w / O.h; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }, choHd = (p) => { p.project(cam); return [O.x + (p.x + 1) / 2 * O.w, O.y + (1 - p.y) / 2 * O.h]; };
  function nhipHd(dt) {
    if (!tap) { boAnh(); xoaBay(); san.don(); san.vao(ban); ban.forEach((b, i) => { b.visible = hien.includes(i); }); tap = new TapNgua({ doi, cua, a: F, b: B, hien }); bao(); } t += dt; tHd += dt;
    ghe.forEach((g, i) => { const p = that(i); if (!p || p.online === false) return; tap.gat(i, p.x, p.y); if (p.aHit) tap.bam(i); }); D = tap.buoc(Math.min(dt, 0.05)); for (const e of D.tin) chuyen(e, tap.g, e.that); san.tick(dt, t, tap.g); phu(dt);
    if ((baoLuc -= dt) < 0) { baoLuc = 2; bao(); } if ((nhacHd -= dt) < 0) { nhacHd = 9; const i = hien.find((k) => that(k) && !tap.dem[k]); if (i != null) noi(tap.g.ban[i].co ? CAU.hdMangCo : CAU.hdLayCo, { nhe: true }); }
  }
  /** Cả màn là sân mờ phía sau, rồi vẽ lại góc chuồng ngựa vào ô bên phải. */
  function veHd() {
    R.setViewport(0, 0, innerWidth, innerHeight); nhin(NHIN); khung.ong(cam); R.shadowMap.autoUpdate = true; R.render(scene, cam); gan(); R.setScissorTest(true); R.setScissor(...khung.o(O)); R.setViewport(...khung.o(O)); R.shadowMap.autoUpdate = false; R.render(scene, cam); R.shadowMap.autoUpdate = true; R.setScissorTest(false); R.setViewport(0, 0, innerWidth, innerHeight);
  }

  /* ---------- Trong trận ---------- */
  let luat = null, chuTo = null, hienBang = 0, dang = false, rung = 0, nay = [-9, -9], nuaLuc = -9, daNoiDoi = false; const chu = (s, loai, giay, size = 170, y = 250) => { chuTo = { s, loai, size, t: 0, giay, y }; }, nhipChu = (dt) => { if (chuTo && (chuTo.t += dt) > chuTo.giay) chuTo = null; }, veChu = (c) => { if (chuTo) chuLon(c, chuTo.s, { size: chuTo.size, loai: chuTo.loai, y: chuTo.y, k: Math.min(1, chuTo.t * 5) }); };
  const cho = (p) => { p.project(cam); return [((p.x + 1) / 2 * innerWidth - khung.x0) / khung.k, ((1 - p.y) / 2 * innerHeight - khung.y0) / khung.k]; }, lac = () => { if (rung > 0.002) { cam.position.x += rand(-rung, rung); cam.position.y += rand(-rung, rung) * 0.6; } }, diemDoi = () => luat.dsDoi.map((q) => q.diem);
  function veBang(c) {
    const dan = luat.dan, e = em(hienBang); cam.updateMatrixWorld(); veBay(c, cho, luat, [0, 1, 2, 3], dan);
    luat.ban.forEach((b, i) => { if (!b.may && !b.co && !luat.xong && t - nhac[i] < 3.4) { const [x, y] = cho(san.dauBan(i, P)); nhacRieng(c, kep(x, 140, 1140), Math.max(170, y - 74), i, 'Chạy vào vòng sáng nhé', { t }); } });
    c.save(); c.translate(0, (e - 1) * 150); dongHoTron(c, luat.con, { t, dai: luat.dai }); c.restore(); tinGiua(c, 'Nửa trận rồi!', { k: (t - nuaLuc) / 1.6 });
    c.save(); c.translate(0, (1 - e) * 120); [0, 1].forEach((d) => oDoi(c, d, { diem: luat.dsDoi[d].diem, ghe: doi[d], dan: dan === d, may: luat.ban.map((b) => b.may), nay: 1 - kep((t - nay[d]) / 0.4) })); c.restore(); if (dang && luat.con <= 5 && luat.con > 0) chuLon(c, String(Math.ceil(luat.con)), { y: 250, size: 150, k: kep((1 - (luat.con % 1)) * 3 + 0.2) }); veChu(c);
  }
  const TIN = {
    doi() { sfx('gate', { vol: 0.8 }); sfx('twinkle', { vol: 0.7 }); if (!daNoiDoi) { daNoiDoi = true; noi(CAU.doiMang, { can: true }); } },
    nua() { nuaLuc = t; sfx('bell', { vol: 0.8 }); }, muoi() { noi(CAU.muoiGiay, { can: true }); nhipNhac(1.1); }, giay(e) { sfx(e.con > 3 ? 'tick' : 'count', { vol: e.con > 3 ? 0.8 : 0.5, rate: e.con > 3 ? 1 : 1 + (3 - e.con) * 0.08 }); },
    nhac(e) { nhac[e.i] = t; input.buzz(that(e.i), 60, { fx: 'charm', text: 'Tìm máng sáng nhé' }); }, an(e) { nay[e.d] = t; if (that(e.i)) bao(diemDoi()); }, dung(e) { if (that(e.i) || that(e.bi)) rung = Math.max(rung, calm() ? 0.02 : 0.08); },
  };
  /** Cần gạt và nút của từng bạn vào luật. Bạn rớt mạng thì máy chơi hộ, nối lại thì trả. */
  function dieuKhien() { ghe.forEach((_, i) => { const p = that(i); if (!p) return; const vang = p.online === false; if (luat.ban[i].may !== vang) { luat.thay(i, vang); if (vang) sfx('lost'); } if (vang) return; luat.gat(i, p.x, p.y); if (p.aHit) luat.bam(i); }); }

  async function choi(muc) {
    boAnh(); xoaBay(); san.don(); san.vao(ban); ban.forEach((b) => { b.visible = true; b.rotation.set(0, 0, 0); }); luat = new NguaTroi({ doi, cua, nguoi, muc }); music('arena'); ambient(['wind', 'spark']);
    // máy quay sát mặt con ngựa đang đói, rồi lùi ra thấy cả sân và bốn bạn
    let s = 0; const canhVao = (dt) => { t += dt; s += dt; rung *= Math.exp(-7 * dt); san.tick(dt, t, dang || luat.t > 0 ? luat : { ban: luat.ban, t: 9, luot: 0, moiLuot: 0, mang: -1, xong: false }); phu(dt); nhipChu(dt); hienBang = Math.min(1, hienBang + dt * 3); };
    khung.dat((c) => { const a = kep(Math.min(s * 4, (2.5 - s) * 5)); if (a > 0) { c.globalAlpha = a; ruyBang(c, 640, 610, 700, 108, 'Ngựa đói bụng rồi!'); c.globalAlpha = 1; } }); M.man = { tick: canhVao, cam() { const u = em(kep((s - 2.2) / 1.5)); cam.fov = tron(GAN.fov, NHIN.fov, u); cam.position.set(...GAN.pos.map((q, n) => tron(q, NHIN.pos[n], u))); cam.lookAt(...GAN.look.map((q, n) => tron(q, NHIN.look[n], u))); lac(); khung.ong(cam); } }; bao(diemDoi());
    await ui.sleep(0.6); sfx('nguaHi', { x: -0.4, vol: 0.7 }); await ui.sleep(1.6); sfx('whoosh', { vol: 0.6 }); await ui.sleep(1.5);
    hienBang = 0; khung.dat(veBang); ui.canPause = true; for (const [so, c] of [['3', 'ba'], ['2', 'hai'], ['1', 'mot']]) { chu(so, 'dem', 0.72, 230); noi(CAU[c]); sfx('count'); sfx('drum', { vol: 0.6 }); await ui.sleep(0.78); } chu('Bắt đầu!', 'dau', 0.9, 170); noi(CAU.batDau); sfx('go'); sfx('drum'); ghe.forEach((_, i) => input.buzz(that(i), 80));
    let het; dang = true; M.dang = true; trongTran(true); M.man.tick = (dt) => {
      if (dang) { dieuKhien(); if ((baoLuc -= dt) < 0) { baoLuc = 2; bao(diemDoi()); } } const n = Math.max(1, Math.ceil(dt * 60 - 0.01)); for (let k = 0; k < n; k++) luat.buoc(dt / n); for (const e of luat.lay()) { chuyen(e, luat, !luat.ban[e.i]?.may, diemDoi()); TIN[e.t]?.(e); } if (dang && luat.xong) { dang = false; het(); } canhVao(dt);
    };
    await new Promise((r) => { het = r; }); M.dang = false; trongTran(false); nhipNhac(1); G.doiLuot(); await ui.sleep(0.4); chu('Kết thúc!', 'ket', 1.8, 170); noi(CAU.ketThuc, { ngay: true }); sfx('bell'); sfx('drum'); await ui.sleep(1.9);
    await an(luat.dan); ui.canPause = false; return luat.hang();
  }
  /** Hai bạn thắng nhảy lên trước cạnh con ngựa no bụng, hai bạn kia đứng sau. Hòa thì cả bốn cùng mừng. */
  async function an(thang) {
    const w = thang ?? 0, thu = [...doi[w], ...doi[1 - w]], tu = thu.map((i) => ban[i].position.clone()), nhat = (k) => thang === null || k < 2, LAU = 0.75; let s = 0, dap = false, hi = 0.9; music('win'); ambient([]); xoaBay(); chuTo = null;
    khung.dat((c) => { if (s > LAU) doiThang(c, thang, { k: Math.min(1, (s - LAU) * 3) }); [0, 1].forEach((d) => oDoi(c, d, { diem: luat.dsDoi[d].diem, ghe: doi[d], dan: thang === d, may: luat.ban.map((b) => b.may) })); });
    M.man = { tick(dt) {
      t += dt; s += dt; const u = kep(s / LAU); san.tick(dt, t, null); phu(dt); thu.forEach((i, k) => { const b = ban[i], [x, z] = DUNG[k]; b.position.set(tron(tu[k].x, x, u), tron(tu[k].y, k > 1 ? -0.3 : 0, u) + Math.sin(u * Math.PI) * 1.4, tron(tu[k].z, z, u)); b.rotation.y = k > 1 ? -0.35 : 0; b.dien(dt, u < 1 ? { khoe: true } : { khoe: nhat(k) }); });
      if (u >= 1 && !dap) { dap = true; sfx('land'); sfx('win'); thu.forEach((i, k) => { const p = ban[i].position; vong.go(p.x, p.y + 0.05, p.z, nhat(k) ? '#ffe27a' : '#cfd6da', 1.8, 0.5); if (nhat(k)) { bui.burst(p.x, 0.3, p.z, GIAY, 16, 5, 0.13); input.buzz(that(i), 400, { fx: 'win' }); } }); }
      if (dap && (hi -= dt) < 0) { hi = 1.25; san.tin({ t: 'an', diem: 800 }); thu.slice(0, 2).forEach((i) => san.co.roi(ban[i].position.x, 2.8, ban[i].position.z, 8, 1.5)); } if (dap && Math.random() < dt * 30) bui.one(rand(-6, 6), 6, rand(-1, 3), rand(-0.6, 0.6), -1, 0, GIAY[Math.floor(rand(6))], 0.1, 2.6, 1.2);
    }, cam() { const u = em(kep(s / 1.1)); cam.fov = tron(NHIN.fov, MUNG.fov, u); cam.position.set(...NHIN.pos.map((q, n) => tron(q, MUNG.pos[n], u))); cam.lookAt(...NHIN.look.map((q, n) => tron(q, MUNG.look[n], u))); khung.ong(cam); } };
    await ui.sleep(LAU + 0.4); sfx('nguaHi', { x: -0.4, vol: 0.6 }); await ui.sleep(0.6); voice(ghe[thu[0]].id, { vol: 1 }); await ui.sleep(0.7); voice(ghe[thu[1]].id, { vol: 1 }); await ui.sleep(1.9);
  }

  const G = {
    pad: { kind: 'stick', ban: 1, lao: SO.laoCho, a: 'LAO', b: '', hint: 'Gạt cần để chạy. Bấm LAO để vọt tới' },
    the: { tick(dt) { t += dt; anh?.dien(dt, t); }, cam() { cam.fov = 38; cam.position.set(0, 0.25, 7.2); cam.lookAt(0, 0, 0); khung.ong(cam, 0, 74); } },
    theDoi, bao, choi, coMay: nguoi.some((q) => !q), doi, cua, loi: ['hdLayCo', 'hdMangCo', 'hdLao', 'thuNgua'], lau: 45, thu: (p, st, dt, i) => !nguoi[i] || !!tap?.dem[i], vd: null, get luat() { return luat; }, get tap() { return tap; },
    hd: { tick: nhipHd, ve3d: veHd, ve(c, { xong }) { if (!D) return; giayNgua(c, D, { so: F, xong }); gan(); c.save(); goi(c, O.x, O.y, O.w, O.h, 24); c.clip(); veBay(c, choHd, tap.g, hien, null, 0.9); c.restore(); } },
    /** Tên bảng hạng và câu đọc: thắng thua tính theo đội. */
    ketQua: () => { const w = luat.dan; return w === null ? { title: 'Hai đội hòa nhau!', doc: CAU.hoa } : { title: `${DOI[w].ten} thắng!`, doc: [w ? CAU.hoThang : CAU.rongThang, CAU.voTay] }; },
    /** Chơi xong một trận: lần sau đúng các bạn này thì đổi bạn cùng đội. */ doiLuot() { if (daDoi) return; daDoi = true; nho.set(ai, luotNay + 1); },
    dong() { dang = false; trongTran(false); nhipNhac(1); boAnh(); san.vao(null); san.don(); free(root); ban.forEach(free); let s = 0; M.man = { tick(dt) { s += dt; san.tick(dt, t + s); }, cam() { nhin(NHIN); khung.ong(cam); } }; },
  };
  return G;
}
