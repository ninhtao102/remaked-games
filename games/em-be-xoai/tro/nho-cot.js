// Trò 4, Nhổ cột vàng: phần hình, tiếng, tay cầm, vận động. Luật nằm ở nho-cot-luat.js.
import { THREE, Puffs, Rings, clamp, rand } from '../../../shared/stage.js';
import { atDetail, free } from '../../../shared/art/ve.js';
import { CHO_NGOI } from '../../../shared/art/trung-da.js';
import { DUNG, dinhCot, datLan, makeBanCot, makeLan } from '../../../shared/art/cot-vang.js';
import { LO, NANG, NHIN, makeCanhBien, makeSanBien } from '../../../shared/art/long-cung.js';
import { O_HD, chuLon, ruyBang } from '../../../shared/art/bang-tay-du.js';
import { chuKhen, chuThuong, giayCot, muoiGiay, nhipTay, oDiem } from '../../../shared/art/bang-nho-cot.js';
import { makeToMau } from '../../../shared/art/nguoi-mau.js';
import { HD, O_CHOI, O_MAU, buocNao, giayVanDong, mayChoiHo, oThe } from '../../../shared/art/bang-van-dong.js';
import { makeHero } from '../../../shared/art/heroes.js';
import { tronBo } from '../../../shared/art/trang-phuc.js';
import { versionMac } from '../../../shared/who.js';
import { sfx, voice, music, ambient } from '../../../shared/audio.js';
import { CAU, CO_TEN, noi, trongTran } from '../../../shared/doc.js';
import { calm } from '../../../shared/fx.js';
import { NhoCot, MUC, SO } from './nho-cot-luat.js';

/** Nền riêng của trò: sân Long Cung dưới đáy biển. */
export const nen = { ten: 'long-cung', nang: NANG, duyet: (art) => art.canh4?.['long-cung'], tao(v) { const root = new THREE.Group(), [san, canh] = atDetail(v, () => [makeSanBien(v), makeCanhBien(v)]); root.add(san, canh); return { root, tick(dt, t) { san.tick(dt, t); canh.tick(dt, t); } }; } };
const GIAY = ['#ffd640', '#ff7ab0', '#6fd0ff', '#8fe06a', '#ffffff', '#ff7a5a'], CAT = ['#f3e2b0', '#dcc489', '#fff6d8'], NUOC = ['#ffffff', '#dff8ff', '#9fe3f2'], CAO = [0.72, 0.84, 1, 1.13, 1.28], LECH = [1.15, 1.35, 0.95, 1.35, 1.8]; // CAO: tiếng kéo cao dần theo mức khen. LECH: chữ khen dài thì đứng xa cột hơn, để không che số trên cột
const em = (u) => u * u * (3 - 2 * u), tron = (a, b, u) => a + (b - a) * u, P3 = new THREE.Vector3(), GIUA = LO[1];
const nhin = (cam) => { cam.fov = NHIN.fov; cam.position.set(...NHIN.pos); cam.lookAt(...NHIN.look); };

export function tao(M) {
  const { stage, khung, nen: canh, ghe, v, input, ui } = M, { scene, camera: cam } = stage, root = new THREE.Group(), bui = new Puffs(260), vong = new Rings(12); scene.add(root); root.add(bui, vong);
  const lan = atDetail(v, () => ghe.map((g, i) => makeLan(v, i, { x: LO[i], ban: makeBanCot(v, makeHero(g.id, { v: g.hv, color: g.color, bo: g.bo }), g.hv, i) }))); root.add(...lan.map((l) => l.g)); lan.forEach((l) => { l.g.visible = false; });
  // ảnh đại diện của trò là Xoài mặc đồ Tôn Ngộ Không đang kéo cột (anh chọn 26/12), nên thẻ trò chơi luôn là Xoài, không theo bạn đang chơi
  let mau = atDetail(v, () => makeLan(v, 1, { x: GIUA, ban: makeBanCot(v, makeHero('xoai', { v: versionMac('xoai'), color: CHO_NGOI[0].color, bo: tronBo('nk') }), versionMac('xoai'), 0) })); root.add(mau.g); mau.cot.len(430); mau.phun.den(0.3); const boMau = () => { if (mau) { free(mau.g); mau = null; } };
  let t = 0, luat = null, rung = 0, chuTo = null, hienBang = 0, baoLuc = 0, xongLuc = 0; const khen = ghe.map(() => ({ muc: 2, t: -9 })), mon = [0, 1, 2, 3].sort(() => Math.random() - 0.5), nghe = (i) => LO[i] / 8, day = (n) => { if (!calm()) rung = Math.max(rung, n); }, nguoi = (i) => (ghe[i].may ? null : ghe[i].p);
  const chung = (dt) => { t += dt; canh.tick(dt, t); bui.update(dt); vong.update(dt); rung *= Math.exp(-6 * dt); if (chuTo && (chuTo.t += dt) > chuTo.giay) chuTo = null; }, lac = () => { if (rung > 0.002) { cam.position.x += rand(-1, 1) * rung; cam.position.y += rand(-1, 1) * rung; } };
  const hien = (s, loai, giay, size = 170) => { chuTo = { s, loai, size, t: 0, giay }; }, chieu = (x, y, z = 0) => { P3.set(x, y, z).project(cam); return [((P3.x + 1) / 2 * innerWidth - khung.x0) / khung.k, ((1 - P3.y) / 2 * innerHeight - khung.y0) / khung.k]; };

  /* ---------- Hướng dẫn: chỗ của bạn thứ nhất đứng một mình giữa cảnh, kéo theo bạn mẫu hoặc theo hai ngón tay ---------- */
  const thuLuat = new NhoCot({ ban: [{}, {}, {}, {}] }), e = { cao: 180, tu: 180, toi: 180, luc: -9, xong: null }; let tHd = 0, dangKeo = false;
  /** Một nhịp của cảnh mẫu. keo: lúc này đang kéo, len: kéo lên bao nhiêu. */
  function nhipMau(dt, keo, len) {
    boMau(); lan.forEach((l, i) => { l.g.visible = !i; }); lan[0].g.position.x = GIUA; chung(dt); if (!thuLuat.xong) { thuLuat.t = Math.min(thuLuat.t, 20); thuLuat.buoc(dt); thuLuat.lay(); }
    if (keo && !dangKeo) { if (e.toi > 1000) e.toi = 120; e.tu = e.toi; e.toi += len; e.luc = tHd; sfx('keoCot', { vol: 0.28, rate: CAO[4] }); } dangKeo = keo; const k = clamp((tHd - e.luc) / SO.len, 0, 1); e.cao = e.tu + (e.toi - e.tu) * (1 - (1 - k) ** 2); datLan(lan[0], e, tHd, dt);
  }
  const camHd = (o, xa, fov) => { cam.fov = fov; cam.position.set(GIUA + 0.6, 3.1, xa); cam.lookAt(GIUA + 0.6, 2.15, 0); khung.ong(cam, 640 - o.x - o.w / 2, 360 - o.y - o.h / 2); }, khenHd = (c, o) => { const k = (tHd - e.luc) / 0.9; if (k > 0 && k < 1) chuKhen(c, o.x + o.w * 0.73, o.y + 66, 4, k, 0.62); };
  /** Làm thử: phải đủ một lần nắm rồi đẩy cần. Thả tay sớm thì điện thoại nhắc. */
  function thu(p, st, dt, i) { const q = thuLuat.nguoi[i], cu = q.lan, cao = q.toi; thuLuat.tay(i, !!p.a, p.y); if (q.lan === cu) return false; if (q.toi - cao > MUC[0].len[1]) { sfx('keoCot', { x: nghe(i), rate: CAO[3] }); return true; } sfx('hutCot', { x: nghe(i) }); input.buzz(p, 50, { fx: 'charm', text: 'Đẩy cần lên đã nhé!' }); return false; }

  const coVd = ghe.some((g) => g.p.vd);
  const G = {
    pad: { kind: 'stick', keo: 1, a: 'NẮM', b: '', hint: 'Giữ NẮM, đẩy cần lên thật nhanh, rồi thả cả hai' },
    the: { tick(dt) { chung(dt); if (!mau) return; mau.phun.tick(dt); mau.ban.dien(dt, { viec: 'keo', u: 0.46 + Math.sin(t * 2.6) * 0.1, dinh: dinhCot(430), mon: 0 }); }, cam() { cam.fov = 41; cam.position.set(GIUA + 0.45, 1.95, 7.1); cam.lookAt(GIUA + 0.45, 1.42, 0); khung.ong(cam, 0, 74); } },
    hd: { tick(dt) { tHd += dt; nhipMau(dt, nhipTay(tHd).day > 0.8, 64); }, cam() { camHd(O_HD, 15, 37); }, ve(c, o) { giayCot(c, { ...o, t: tHd }); khenHd(c, O_HD); } },
    loi: ['hdCot', 'thuCot'], thu, vd: coVd ? vanDong() : null, choi, lan, get luat() { return luat; },
    dong() { G.vd?.don(); free(root); let s = 0; M.man = { tick(dt) { s += dt; canh.tick(dt, t + s); }, cam() { nhin(cam); cam.position.x = Math.sin(s * 0.2) * 0.6; cam.lookAt(...NHIN.look); khung.ong(cam); } }; },
  };
  /** Vận động: bạn mẫu làm lần lượt nâng tạ, squat, burpee. Làm bài nào, đổi bài lúc nào cũng được. */
  function vanDong() {
    const hd = HD.nho, to = makeToMau(hd, { buocNao, oThe, O_MAU }); let bo = false;
    return { kieu: 'ta', bang: hd, get t() { return tHd; }, hd: {
      tick(dt) { tHd += dt; const { b, u } = to.tick(dt, tHd); nhipMau(dt, b.viec === 'keo' && u > 0.12, [62, 118, 240][b.the]); }, cam() { camHd(O_CHOI, 17.5, 40); },
      ve3d() { const R = stage.renderer; R.setViewport(0, 0, innerWidth, innerHeight); this.cam(); R.render(scene, cam); to.ve(R, (o) => khung.o(o)); R.setViewport(0, 0, innerWidth, innerHeight); }, ve(c, o) { giayVanDong(c, hd, { ...o, t: tHd }); khenHd(c, O_CHOI); },
    }, thu(p, st, dt, i) { const q = p.tap; p.tap = null; if (!q || q.giay == null) return false; sfx('keoCot', { x: nghe(i), rate: CAO[3] }); return true; }, don() { if (!bo) { bo = true; free(to.scene); } } };
  }

  /* ---------- Các bảng trong trận ---------- */
  /** Báo cho từng điện thoại: chỗ ngồi, và còn đang kéo hay nhổ được rồi. */
  const bao = () => { baoLuc = 2; ghe.forEach((g, i) => { if (!g.may) M.tim(g.p, i + 1, luat.nguoi[i].xong == null ? 1 : 0, false); }); };
  function veBang(c) {
    const { dan, xong } = luat; c.save(); c.translate(0, (1 - em(hienBang)) * 130); luat.nguoi.forEach((q, i) => { const [x] = chieu(LO[i] + 0.45, 0); oDiem(c, x, 672, i, { diem: luat.diem(q), dan: dan.includes(i), xong: q.xong != null, nay: 1 - Math.min(1, (luat.t - q.luc) / SO.len), may: q.may }); }); c.restore();
    luat.nguoi.forEach((q, i) => { const [x, y] = chieu(LO[i] + 0.9, 3.25); if (q.xong != null) chuThuong(c, x, y - 40, q.thuong, (luat.t + xongLuc - q.xong) / 2.6); else if (!xong) chuKhen(c, chieu(LO[i] + LECH[khen[i].muc], 3.25)[0], y, khen[i].muc, (luat.t - khen[i].t) / 0.85, 0.85); if (ghe[i].p.vd && q.may && !xong) mayChoiHo(c, x, 588, { t, so: i + 1 }); });
    if (M.dang && !xong) muoiGiay(c, luat.con); if (chuTo) chuLon(c, chuTo.s, { size: chuTo.size, loai: chuTo.loai, y: 250, k: Math.min(1, chuTo.t * 5) });
  }

  /* ---------- Chuyện xảy ra trong trận ---------- */
  const CHUYEN = {
    nam(q) { sfx('namCot', { x: nghe(q.i), vol: 0.7 }); },
    keo({ i, muc, cach }) {
      const x = nghe(i), nguoiKeo = cach !== 'may'; khen[i] = { muc, t: luat.t }; if (muc) sfx('keoCot', { x, vol: nguoiKeo ? 0.55 + muc * 0.1 : 0.22, rate: CAO[muc] }); else sfx('hutCot', { x });
      if (muc > 1) bui.burst(LO[i], 0.35, 0.2, CAT, 3 + muc * 2, 1.6 + muc * 0.4, 0.09); if (muc === 4 && nguoiKeo) { vong.go(LO[i], 0.12, 0, '#ffe27a', 1.3, 0.4); day(0.02); } input.buzz(nguoi(i), 30 + muc * 22, muc === 4 ? { fx: 'charm', text: MUC[4].ten } : undefined);
    },
    dau({ i, nhat }) { sfx('stars', { x: nghe(i), vol: 0.7 }); if (nhat) noi(CO_TEN.sapNho(ghe[i].ten)); },
    nho({ i, thuong, nhat }) {
      const x = nghe(i); sfx('nhoCot', { x }); if (nhat) { sfx('crown', { x }); noi(CO_TEN.nhoDuoc(ghe[i].ten), { can: true }); } else voice(ghe[i].id, { x, vol: 0.7 });
      day(0.09); bui.burst(LO[i], 0.5, 0.2, [ghe[i].color, '#ffd640', ...NUOC], 34, 5.5, 0.15); vong.go(LO[i], 0.12, 0, '#ffe27a', 2.6, 0.6); input.buzz(nguoi(i), 350, { fx: 'win' }); input.buzz(nguoi(i), 1, { fx: 'point', text: `+${thuong}` }); bao();
    },
    nhac({ i }) { noi(ghe[i].p.vd ? CAU.nhacBai : CAU.nhacCot, { nhe: true }); input.buzz(nguoi(i), 60, { fx: 'charm', text: 'Kéo cột đi nào!' }); },
    muoi() { noi(CAU.muoiGiay, { can: true }); }, giay({ con }) { sfx(con > 3 ? 'tick' : 'count', { vol: con > 3 ? 1 : 0.55, rate: con > 3 ? 1 : 1 + (3 - con) * 0.08 }); }, xong() {},
  };
  /** Đưa tay cầm, điện thoại, động tác của từng bạn vào luật. Mất kết nối hay ra khỏi khung hình thì máy kéo hộ. */
  function dieuKhien() {
    ghe.forEach((g, i) => { if (g.may) return; const p = g.p, vang = p.online === false, q = p.tap; p.tap = null; if (luat.nguoi[i].may !== vang) { luat.thay(i, vang); if (vang) { sfx('lost'); if (p.vd) noi(CAU.mayHo, { can: true }); } } if (vang) return; if (p.vd) { if (q) luat.tap(i, q.bai, q.giay); } else luat.tay(i, !!p.a, p.y); });
  }
  const dien = (dt) => lan.forEach((l, i) => datLan(l, luat.nguoi[i], luat.t + xongLuc, dt, { mon: mon[i], het: luat.xong }));

  /* ---------- Cả trận ---------- */
  async function choi(muc) {
    boMau(); G.vd?.don(); t = 0; lan.forEach((l, i) => { l.g.visible = true; l.g.position.x = LO[i]; }); luat = new NhoCot({ ban: ghe.map((g) => ({ may: g.may })), muc }); music('arena'); ambient(['bien', 'bong']);
    // lướt qua mặt từng bạn đang ôm cột, rồi lùi ra góc nhìn lúc chơi
    const DI = [...LO.map((x) => ({ tu: [x + 0.75, 1.7, 6.6], toi: [x + 0.6, 1.3, 0] })), { tu: NHIN.pos, toi: NHIN.look }], LAU = 0.95; let k = 0, ai = -1;
    khung.dat((c) => { if (k < 3.9) { const i = Math.min(3, Math.floor(k)), u = k - i; c.globalAlpha = Math.min(1, Math.min(u, 1 - u) * 7); ruyBang(c, 640, 624, 400, 88, ghe[i].ten, { mau: CHO_NGOI[i].color }); c.globalAlpha = 1; } });
    M.man = { tick(dt) { chung(dt); dien(dt); k = Math.min(5, k + dt / LAU); const i = Math.floor(k); if (i < 4 && i !== ai) { ai = i; voice(ghe[i].id, { vol: 0.8, x: nghe(i) }); sfx('swipe', { vol: 0.5 }); } }, cam() { const i = Math.min(3, Math.floor(k)), u = i === 3 ? clamp((k - 3.75) / 1.2, 0, 1) : clamp((k - i - 0.72) / 0.28, 0, 1), s = em(u), A = DI[i], B = DI[i + 1]; cam.fov = i === 3 ? tron(27, NHIN.fov, s) : 27; cam.position.set(...A.tu.map((q, n) => tron(q, B.tu[n], s))); cam.lookAt(...A.toi.map((q, n) => tron(q, B.toi[n], s))); khung.ong(cam); } };
    await ui.sleep(LAU * 5); let dang = false, het; khung.dat(veBang); bao();
    M.man = { tick(dt) {
      hienBang = Math.min(1, hienBang + dt * 3); if (luat.xong) xongLuc += dt; if (dang) { dieuKhien(); if ((baoLuc -= dt) < 0) bao(); luat.buoc(dt); for (const q of luat.lay()) CHUYEN[q.t]?.(q); if (luat.xong) { dang = false; het(); } } chung(dt); dien(dt);
    }, cam() { nhin(cam); lac(); khung.ong(cam); } };
    ui.canPause = true; for (const [so, c] of [['3', 'ba'], ['2', 'hai'], ['1', 'mot']]) { hien(so, 'dem', 0.72, 230); noi(CAU[c]); sfx('count'); sfx('drum', { vol: 0.6 }); await ui.sleep(0.78); }
    hien('Bắt đầu!', 'dau', 0.9, 170); noi(CAU.batDau); sfx('go'); sfx('drum'); ghe.forEach((g, i) => { g.p.tap = null; input.buzz(nguoi(i), 80); }); const cho = new Promise((r) => { het = r; }); dang = true; M.dang = true; trongTran(true);
    await cho; M.dang = false; trongTran(false); hien('Kết thúc!', 'ket', 1.8, 170); noi(CAU.ketThuc, { ngay: true }); sfx('bell'); sfx('drum'); await ui.sleep(1.9);
    const hang = luat.hang(), dau = hang.filter((h) => h.hang === 1); if (dau.length === 1) await an(dau[0].i); else { hien('Hòa nhau!', 'dau', 1.6, 160); noi(CAU.hoa); sfx('win'); await ui.sleep(1.8); } ui.canPause = false; return hang;
  }
  /** Máy quay tới gần bạn thắng đang giơ món đồ lên khoe. Hết giờ mà chưa ai nhổ được thì bạn kéo cao nhất ăn mừng tay không. */
  async function an(i) {
    const g = ghe[i], duoc = luat.nguoi[i].xong != null, X = LO[i] + (duoc ? 0.75 : 0.6); let s = 0; music('win'); ambient([]); sfx('win'); khung.dat(null); input.buzz(nguoi(i), 400, { fx: 'win' }); bui.burst(LO[i] + DUNG.x, 0.4, 0.6, GIAY, 26, 5, 0.13); vong.go(LO[i] + DUNG.x, 0.12, DUNG.z, '#ffe27a', 2.4, 0.6);
    M.man = { tick(dt) { chung(dt); s += dt; xongLuc += dt; dien(dt); if (!duoc) lan[i].ban.dien(dt, { viec: 'mung' }); if (Math.random() < dt * 26) bui.one(X + rand(-3, 3), 5, rand(-1.4, 1.6), rand(-0.6, 0.6), -1, 0, GIAY[Math.floor(rand(6))], 0.09, 2.4, 1.2); }, cam() { const u = em(clamp(s / 1.1, 0, 1)), B = [X + 0.3, 2.1, 9.4], L = [X, 1.35, 0]; cam.fov = tron(NHIN.fov, 27, u); cam.position.set(...NHIN.pos.map((q, n) => tron(q, B[n], u))); cam.lookAt(...NHIN.look.map((q, n) => tron(q, L[n], u))); lac(); khung.ong(cam); } };
    await ui.sleep(1.1); voice(g.id, { vol: 1.1 }); khung.dat((c) => { ruyBang(c, 640, 622, 640, 104, `${g.ten} thắng!`, { mau: g.color }); return false; }); await ui.sleep(2.9);
  }
  return G;
}
