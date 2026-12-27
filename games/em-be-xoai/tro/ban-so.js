// Trò 7, Bắn sổ sinh tử: phần hình, tiếng, tay cầm, vận động. Luật nằm ở ban-so-luat.js, sân bắn vẽ theo luật ở shared/art/san-ban.js.
import { THREE, Puffs, Rings, clamp } from '../../../shared/stage.js';
import { atDetail, free, noise } from '../../../shared/art/ve.js';
import { makeHero } from '../../../shared/art/heroes.js';
import { CHO_NGOI } from '../../../shared/art/cho-ngoi.js';
import { NANG, NHIN, makeDien, suong } from '../../../shared/art/dien-diem-vuong.js';
import { makeAnhBan, makeSanBan } from '../../../shared/art/san-ban.js';
import { khuonTrang, makeTrang } from '../../../shared/art/sach-bay.js';
import { diemTrung, giayBan, nhipBan, tamNgam, tinGiua } from '../../../shared/art/bang-ban-so.js';
import { nhacRieng } from '../../../shared/art/bang-am-phu.js';
import { dongHoTron } from '../../../shared/art/bang-khong-cay.js';
import { oDiem } from '../../../shared/art/bang-nho-cot.js';
import { H, O_HD, TRAN, W, chuLon, goi, ruyBang } from '../../../shared/art/bang-tay-du.js';
import { HD, O_CHOI, O_MAU, buocNao, giayVanDong, mayChoiHo, nhipVo, oThe } from '../../../shared/art/bang-van-dong.js';
import { makeToMau } from '../../../shared/art/nguoi-mau.js';
import { ambient, music, sfx, voice } from '../../../shared/audio.js';
import { CAU, noi, trongTran } from '../../../shared/doc.js';
import { calm } from '../../../shared/fx.js';
import { BanSo, CHO, TapBan } from './ban-so-luat.js';

const GIAY = ['#ffd640', '#fff0a8', '#ffb52e', '#ffffff'], kep = (v, a = 0, b = 1) => clamp(v, a, b), em = (u) => u * u * (3 - 2 * u), tron = (a, b, u) => a + (b - a) * u;
/** Bốn bạn đứng trước điện: lúc giới thiệu và lúc ăn mừng. */
const DUNG = [-2.5, -0.83, 0.83, 2.5].map((x, i) => [x, 0, i % 3 ? 4.6 : 4]), NHIN_MUNG = { pos: [0, 3, 12.6], look: [0, 1.75, 0], fov: 40 };
/** Ba trang chờ sẵn trong tờ hướng dẫn, đúng ba chỗ bạn mẫu ngắm: [x, y, trang vàng]. */
const TAP = { tay: [[0.3, 0.38], [0.7, 0.32, 1], [0.5, 0.6]], vo: [[0.24, 0.42], [0.72, 0.34, 1], [0.5, 0.62]] };

/** Nền riêng của trò: điện Diêm Vương. */
export const nen = { ten: 'dien', nang: NANG, suong, duyet: (art) => art.canh7?.['dien-diem-vuong'], tao(v) { const root = atDetail(v, () => makeDien(v)); return { root, tick(dt, t) { root.tick(dt, t); } }; } };

export function tao(M) {
  const { stage, khung, nen: canh, ghe, v, input, ui } = M, { scene, camera: cam, renderer: R } = stage, root = new THREE.Group(), bui = new Puffs(260), vong = new Rings(12, !calm()); scene.add(root); root.add(bui, vong); let t = 0;
  const nguoi = (i) => (ghe[i].may ? null : ghe[i].p), laVd = (i) => !ghe[i].may && !!ghe[i].p.vd, coVd = ghe.some((g, i) => laVd(i)), nghe = (i) => CHO[i][0] * 1.4 - 0.7;
  const san = atDetail(v, () => makeSanBan(v, { canh: false })); san.visible = false; root.add(san); R.compileAsync?.(san, cam, scene).catch(() => {}); const vua = san.vua, ngoi = canh.root.ngoi;
  const chung = (dt) => { t += dt; canh.tick(dt, t); bui.update(dt); vong.update(dt); }, nhin = (N) => { cam.fov = N.fov; cam.position.set(...N.pos); cam.lookAt(...N.look); }, hienSung = (f) => san.sung.forEach((s, i) => { s.visible = f(i); });
  // ảnh đại diện của trò là Xoài bắn mực (anh chọn 27/12), nên thẻ trò chơi luôn là Xoài. Ảnh có nền riêng, lúc đó giấu điện đi
  let anh = atDetail(v, () => makeAnhBan(v, ['xoai', 'nk'], 0)); root.add(anh); canh.root.visible = false; const boAnh = () => { if (anh) { free(anh); anh = null; } canh.root.visible = true; };
  /** Báo cho từng điện thoại: số chỗ ngồi, và điểm nếu đang trong trận. */
  const bao = (diem = null) => ghe.forEach((g, i) => { if (!g.may) M.tim(g.p, i + 1, diem ? 1 : 0, false, diem?.[i]); }), layVo = (p) => { const l = p.vo ?? []; p.vo = []; const now = performance.now(); return l.map((e) => ({ x: e.x, y: e.y, cu: (now - e.at) / 1000 })).filter((e) => e.cu < 0.6); };
  /** Các phát vừa bắn, để vẽ tâm ngắm nảy lên và điểm bật ra. */
  let bat = [], no = [], lucBan = [-9, -9, -9, -9]; const xoaBan = () => { bat = []; no = []; lucBan = [-9, -9, -9, -9]; };
  function phat(e, now, that) { san.tin(e); lucBan[e.i] = now; sfx('phunMuc', { x: nghe(e.i), vol: that ? 0.55 : 0.1, rate: 0.92 + e.i * 0.06 }); if (e.diem) bat.push({ ...e, luc: e.den }); if (e.vao) no.push({ ...e, that }); }
  /** Mực vừa bay tới nơi thì mới kêu và rung. */
  function toiNoi(now, bao1) { bat = bat.filter((e) => now - e.luc < 0.8); no = no.filter((e) => { if (now < e.den) return true; const x = nghe(e.i), o = { x, vol: e.that ? 0.55 : 0.1 }; if (e.vao === 'mat') sfx('squelch', o); else { sfx('trungMuc', o); if (e.that) sfx(e.vang ? 'coin' : 'plus', { x, vol: e.vang ? 0.5 : 0.35 }); } if (e.that && e.diem) { input.buzz(nguoi(e.i), e.vang ? 70 : 35, { fx: 'point', text: `+${e.diem}` }); bao1?.(e.i); } return false; }); }

  /* ---------- Hướng dẫn: ba trang đứng yên, bạn mẫu bắn, ai cũng cầm súng của mình bắn thử được ---------- */
  const F = Math.max(0, ghe.findIndex((g, i) => (coVd ? laVd(i) : !g.may))), dich = coVd ? TAP.vo : TAP.tay, K = coVd ? 0.42 : 0.41, O = coVd ? O_CHOI : O_HD, dem = [0, 0, 0, 0], lamLuc = [-9, -9, -9, -9]; let tap = null, tHd = 0, dau = -1, baoLuc = 0;
  const choHd = (x, y) => [O.x + O.w / 2 + (x - 0.5) * W * K, O.y + O.h / 2 + (y - 0.5) * H * K];
  function moHd() { boAnh(); san.visible = true; hienSung((i) => i === F || !ghe[i].may); ghe.forEach((g) => { g.p.vo = []; }); tap = new TapBan({ ban: ghe.map((g, i) => ({ vd: laVd(i) })), dich }); }
  /** Bạn mẫu đang ngắm đâu. phat: đã bắn phát thứ mấy tính từ đầu tờ. */
  function mau() { if (!coVd) { const e = nhipBan(tHd); return { x: e.x, y: e.y, phat: e.n + (e.u >= 1.1 ? 1 : 0) }; } const hd = HD.vo, L = hd.buoc.reduce((a, b) => a + b.s, 0), e = buocNao(hd, tHd), p = nhipVo(e.b.viec, e.u); return { x: p.x, y: p.y, phat: Math.floor(tHd / L) * 6 + (e.i === 3 ? 3 : 0) + p.phat }; }
  const mauLam = () => tHd - lamLuc[F] > 4; // bạn số F tự cầm súng thì bạn mẫu nhường, bốn giây không làm gì thì mẫu lại
  function nhipHd(dt) {
    if (!tap) moHd(); tHd += dt; const q = mau(), xa = (that) => { for (const e of tap.lay()) if (e.t === 'ban') { phat(e, tap.t, that); if (that) dem[e.i]++; } };
    if (mauLam()) { tap.dat(F, q.x, q.y); if (q.phat > dau && dau >= 0) tap.phat(tap.ban[F]); } if (q.phat > dau || dau < 0) dau = q.phat; xa(false);
    ghe.forEach((g, i) => { const p = nguoi(i); if (!p || p.online === false) { tap.giu(i, false); return; } if (p.vd) { if (p.ngam) { lamLuc[i] = tHd; tap.dat(i, p.ngam.x, p.ngam.y); } for (const e of layVo(p)) { lamLuc[i] = tHd; tap.vo(i, e.x, e.y, tap.t - e.cu); } return; } if (p.x || p.y || p.a || p.aHit) lamLuc[i] = tHd; tap.gat(i, p.x, p.y, dt); tap.giu(i, !!p.a); if (p.aHit) tap.bam(i); });
    tap.toi(tap.t + dt); xa(true); toiNoi(tap.t); chung(dt); san.tick(dt, t, tap); if ((baoLuc -= dt) < 0) { baoLuc = 2; bao(); }
  }
  /** Cả màn là điện mờ phía sau, rồi vẽ lại sân bắn thu nhỏ vào ô bên phải. */
  function veHd(to) {
    const mx = khung.x0 / khung.k, my = khung.y0 / khung.k; R.setViewport(0, 0, innerWidth, innerHeight); nhin(NHIN); khung.ong(cam); san.visible = false; R.shadowMap.autoUpdate = false; R.render(scene, cam); R.shadowMap.autoUpdate = true; san.visible = true;
    cam.setViewOffset(W * K, H * K, W / 2 * K - O.x - O.w / 2 - mx, H / 2 * K - O.y - O.h / 2 - my, W + mx * 2, H + my * 2); R.setScissorTest(true); R.setScissor(...khung.o(O)); R.render(scene, cam); R.setScissorTest(false); to?.ve(R, (o) => khung.o(o)); R.setViewport(0, 0, innerWidth, innerHeight);
  }
  function veThem(c) {
    if (!tap) return; const now = tap.t; c.save(); goi(c, O.x, O.y, O.w, O.h, 24); c.clip(); for (const e of bat) diemTrung(c, ...choHd(e.x, e.y), e.i, e.diem, (now - e.luc) / 0.75, 0.8);
    tap.ban.forEach((b, i) => { if (!(i === F && mauLam()) && (ghe[i].may || (laVd(i) ? !ghe[i].p.ngam : ghe[i].p.online === false))) return; tamNgam(c, ...choHd(b.x, b.y), i, { ban: kep((now - lucBan[i]) / 0.3), nap: kep((now - lucBan[i]) / tap.nap), hut: !!tap.nham(b), t: tHd, s: 0.8 }); }); c.restore();
  }

  /* ---------- Trong trận ---------- */
  let luat = null, chuTo = null, hienBang = 0, man = 0, dang = false, trongT = 0, trongSo = 0, giayCuoi = 9; const nhac = ghe.map(() => -9), tinLuc = { nua: -9, sach: -9 };
  const hien = (s, loai, giay, size = 170, y = 250) => { chuTo = { s, loai, size, t: 0, giay, y }; }, nhipChu = (dt) => { if (chuTo && (chuTo.t += dt) > chuTo.giay) chuTo = null; }, veChu = (c) => { if (chuTo) chuLon(c, chuTo.s, { size: chuTo.size, loai: chuTo.loai, y: chuTo.y, k: Math.min(1, chuTo.t * 5) }); };
  /** Màn tối phủ cả khung để đổi góc nhìn. */
  const phu = (c) => { if (man <= 0) return; c.save(); c.globalAlpha = kep(man); c.fillStyle = '#1a0a1e'; c.fillRect(-TRAN, -TRAN, W + TRAN * 2, H + TRAN * 2); c.restore(); }, toi = async (f) => { const D = calm() ? 0.08 : 0.22, chay = (tu, den) => new Promise((r) => { const T0 = performance.now(), b = setInterval(() => { const u = kep((performance.now() - T0) / D / 1000); man = tron(tu, den, u); if (u >= 1) { clearInterval(b); r(); } }, 16); }); await chay(0, 1); await f(); await ui.sleep(0.08); chay(1, 0); };
  function veBang(c) {
    const now = luat.t, dan = luat.dan; dongHoTron(c, luat.con, { t }); bat.forEach((e) => diemTrung(c, e.x * W, e.y * H, e.i, e.diem, (now - e.luc) / 0.75, 0.86));
    luat.ban.forEach((b, i) => { if (laVd(i) && !b.may && !ghe[i].p.ngam) return; tamNgam(c, b.x * W, b.y * H, i, { ban: kep((now - lucBan[i]) / 0.3), nap: kep((now - lucBan[i]) / luat.nap), hut: !!luat.nham(b) || luat.trongSach(b.x, b.y), t, s: 0.92 }); });
    tinGiua(c, 'Nửa trận rồi!', { k: (now - tinLuc.nua) / 1.6 }); tinGiua(c, 'Sách khổng lồ! Bắn đi!', { k: (now - tinLuc.sach) / 1.5, y: 150, mau: ['#fff6a8', '#ff5a2a'] });
    luat.ban.forEach((b, i) => { const x = CHO[i][0] * W; if (laVd(i) && b.may) mayChoiHo(c, x, 588, { t, so: i + 1 }); else if (!b.may && now - nhac[i] < 3.4) nhacRieng(c, x, 560, i, !laVd(i) ? 'Gạt cần, bấm BẮN nhé' : ghe[i].p.ngam ? 'Vỗ tay lên là bắn' : 'Đưa tay phải lên ngắm nhé', { t }); });
    c.save(); c.translate(0, (1 - em(hienBang)) * 130); luat.ban.forEach((b, i) => { oDiem(c, CHO[i][0] * W + 6, 684, i, { diem: b.diem, dan: dan.includes(i), may: b.may, nay: 1 - kep((now - (bat.findLast((e) => e.i === i)?.luc ?? -9)) / 0.4), s: 0.9 }); }); c.restore(); veChu(c); phu(c);
  }
  const CHUYEN = {
    ban(e) { phat(e, luat.t, !!nguoi(e.i) && !luat.ban[e.i].may); },
    nua() { tinLuc.nua = luat.t; sfx('bell', { vol: 0.8 }); sfx('jump', { vol: 0.5, rate: 0.7 }); }, che() { sfx('jelly', { vol: 0.9, rate: 0.8 }); }, hetChe() { sfx('fall', { vol: 0.6 }); }, hang() { sfx('whooshIn'); }, sang() { sfx('twinkle'); sfx('drum', { vol: 0.5 }); },
    sach() { tinLuc.sach = luat.t; noi(CAU.sachTo, { can: true }); sfx('spawn', { vol: 0.9, rate: 0.7 }); sfx('drum'); },
    no() { sfx('trungNo'); sfx('stars', { vol: 0.8 }); const p = san.sach.position; bui.burst(p.x, p.y, p.z, GIAY, 40, 7, 0.16); vong.go(p.x, p.y, p.z, '#ffe27a', 3, 0.6); },
    nhac({ i }) { nhac[i] = luat.t; input.buzz(nguoi(i), 60); }, xong() {}, // đang bắn thì không đọc, chỉ hiện chữ
  };
  /** Tay cầm, điện thoại, động tác của từng bạn vào luật. Mất kết nối hay ra khỏi khung hình thì máy chơi hộ. */
  function dieuKhien(dt) {
    ghe.forEach((g, i) => {
      const p = nguoi(i); if (!p) return; const vang = p.online === false; if (luat.ban[i].may !== vang) { luat.thay(i, vang); if (vang) { sfx('lost'); if (p.vd && dang) noi(CAU.mayHo, { can: true }); } } if (vang) { p.vo = []; return; }
      if (p.vd) { if (p.ngam) luat.dat(i, p.ngam.x, p.ngam.y); const l = layVo(p); if (dang) for (const e of l) luat.vo(i, e.x, e.y, luat.t - e.cu); return; } luat.gat(i, p.x, p.y, dt); luat.giu(i, dang && !!p.a); if (dang && p.aHit) luat.bam(i);
    });
  }
  /** Sách khổng lồ hiện ra thì trống dồn, càng gần vỡ càng nhanh. Năm giây cuối có tiếng tích tắc. */
  function goTrong(dt) { const s = luat.sach; if (s && s.no == null && (trongT -= dt) <= 0) { trongT = 0.3 - 0.14 * s.phat / 30; sfx((trongSo = (trongSo + 1) % 4) === 1 ? 'drum' : 'rim', { vol: 0.32 }); } const g = Math.ceil(luat.con); if (g < giayCuoi && g <= 5 && g > 0) sfx(g > 3 ? 'tick' : 'count', { vol: g > 3 ? 1 : 0.45 }); giayCuoi = g; }

  async function choi(muc) {
    boAnh(); G.vd?.don(); san.don(); xoaBan(); san.visible = true; hienSung(() => false); luat = new BanSo({ ban: ghe.map((g, i) => ({ may: g.may, vd: laVd(i) })), muc }); bao();
    // giới thiệu: lướt qua mặt từng bạn đứng trước điện, rồi lùi ra thấy Diêm Vương ngồi trên ngai
    const nv = atDetail(v, () => ghe.map((g) => makeHero(g.id, { v: g.hv, color: g.color, bo: g.bo }))); nv.forEach((h, i) => { h.position.set(...DUNG[i]); h.scale.setScalar(1.12); root.add(h); }); music('arena'); ambient(['lua', 'drip']); let d = 0, ai = -1; const LAU = 0.9, DI = DUNG.map(([x, y, z]) => ({ tu: [x + 0.45, y + 1.95, z + 7.5], toi: [x + 0.32, y + 1.24, z] })).concat({ tu: NHIN_MUNG.pos, toi: NHIN_MUNG.look });
    khung.dat((c) => { if (d < 3.9) { const i = Math.min(3, Math.floor(d)), u = d - i; c.globalAlpha = kep(Math.min(u, 1 - u) * 7); ruyBang(c, 640, 624, 400, 88, ghe[i].ten, { mau: CHO_NGOI[i].color }); c.globalAlpha = 1; } phu(c); });
    M.man = { tick(dt) { chung(dt); san.tick(dt, t, null); d = Math.min(5, d + dt / LAU); const i = Math.floor(d); if (i < 4 && i !== ai) { ai = i; voice(ghe[i].id, { vol: 0.8, x: nghe(i) }); sfx('swipe', { vol: 0.5 }); } nv.forEach((h, n) => h.pose(dt, { cheer: n === i })); },
      cam() { const i = Math.min(3, Math.floor(d)), u = em(i === 3 ? kep((d - 3.75) / 1.2) : kep((d - i - 0.72) / 0.28)), A = DI[i], B = DI[i + 1]; cam.fov = i === 3 ? tron(27, NHIN_MUNG.fov, u) : 27; cam.position.set(...A.tu.map((a, n) => tron(a, B.tu[n], u))); cam.lookAt(...A.toi.map((a, n) => tron(a, B.toi[n], u))); khung.ong(cam); } };
    await ui.sleep(LAU * 5 + 0.3);
    // vào chỗ súng: ngắm được ngay, hô "Bắn!" mới bắn được
    let het; await toi(() => { nv.forEach((h) => h.removeFromParent()); hienSung(() => true); san.don(); ghe.forEach((g) => { g.p.vo = []; }); bao(luat.ban.map(() => 0)); khung.dat(veBang); M.man = { tick(dt) {
      nhipChu(dt); hienBang = Math.min(1, hienBang + dt * 3); if (!luat.xong) dieuKhien(dt); if (dang) { luat.toi(luat.t + dt); for (const e of luat.lay()) CHUYEN[e.t]?.(e); goTrong(dt); if ((baoLuc -= dt) < 0) { baoLuc = 2; bao(luat.ban.map((b) => b.diem)); } if (luat.xong) { dang = false; het(); } }
      toiNoi(luat.t, (i) => M.tim(ghe[i].p, i + 1, 1, false, luat.ban[i].diem)); chung(dt); san.tick(dt, t, luat);
    }, cam() { nhin(NHIN); khung.ong(cam); } }; });
    ui.canPause = true; await ui.sleep(0.35); for (const [so, c] of [['3', 'ba'], ['2', 'hai'], ['1', 'mot']]) { hien(so, 'dem', 0.72, 230); noi(CAU[c]); sfx('count'); sfx('drum', { vol: 0.6 }); await ui.sleep(0.78); }
    hien('Bắn!', 'dau', 0.9, 170); noi(CAU.banDi); sfx('go'); ghe.forEach((g, i) => { g.p.vo = []; input.buzz(nguoi(i), 80); }); const cho = new Promise((r) => { het = r; }); dang = true; M.dang = true; trongTran(true); await cho; M.dang = false; trongTran(false); bao();
    await an(nv); ui.canPause = false; return luat.hang();
  }
  /** Hết giờ: bốn bạn đứng giữa mưa trang vàng, Diêm Vương mặt dính mực ngồi vẫy tay, rồi máy quay tới gần bạn thắng. */
  async function an(nv) {
    const hang = luat.hang(), nhat = hang.filter((h) => h.hang === 1).map((h) => h.i), mot = nhat.length === 1; let s = 0, gan = null, la = [];
    await toi(() => {
      san.visible = false; san.don(); xoaBan(); root.add(vua); vua.visible = true; vua.scale.setScalar(1); vua.rotation.set(0, 0, 0); vua.position.copy(ngoi); [[-0.34, 2.36], [0.32, 2.05], [0.1, 2.55], [-0.45, 1.98], [0.55, 1.1], [-0.6, 0.62]].forEach(([x, y], i) => vua.dinh(x, y, CHO_NGOI[i % 4].color, 0.6)); nv.forEach((h) => root.add(h));
      la = atDetail(v, () => { const k = khuonTrang(); return Array.from({ length: v > 1 ? 34 : 20 }, (_, i) => { const o = makeTrang(k, 'vang', i); o.scale.setScalar(0.72); root.add(o); return o; }); });
      khung.dat((c) => { if (gan == null) luat.ban.forEach((b, i) => oDiem(c, [186, 480, 800, 1094][i], 662, i, { diem: b.diem, dan: nhat.includes(i), xong: nhat.includes(i), may: b.may })); else if (mot) ruyBang(c, 640, 622, 640, 104, `${ghe[nhat[0]].ten} thắng!`, { mau: ghe[nhat[0]].color }); veChu(c); phu(c); });
      M.man = { tick(dt) { s += dt; if (gan != null) gan += dt; chung(dt); nhipChu(dt); vua.dien(dt, t, { viec: 'vayTay' }); nv.forEach((h, i) => h.pose(dt, { cheer: nhat.includes(i) || (s + i) % 3 < 0.8 })); la.forEach((o, i) => { const u = (t * (0.13 + noise(i) * 0.09) + noise(i + 9)) % 1; o.position.set((noise(i + 3) - 0.5) * 12 + Math.sin(t * 1.3 + i) * 0.5, 7.2 - u * 7.4, -4 + noise(i + 5) * 9); o.vo(t, 1); o.than.rotation.set(Math.sin(t * 1.7 + i) * 0.4, 0, Math.sin(t * 1.4 + i * 2) * 0.5); }); },
        cam() { nhin(NHIN_MUNG); if (gan != null && mot) { const u = em(kep(gan / 1.1)), [X, , Z] = DUNG[nhat[0]], B = [X * 0.96, 2.1, Z + 8.2], L = [X, 1.22, Z]; cam.fov = tron(NHIN_MUNG.fov, 27, u); cam.position.set(...NHIN_MUNG.pos.map((a, n) => tron(a, B[n], u))); cam.lookAt(...NHIN_MUNG.look.map((a, n) => tron(a, L[n], u))); } khung.ong(cam); } };
    });
    await ui.sleep(0.5); hien('Kết thúc!', 'ket', 1.7, 110, 110); noi(CAU.ketThuc, { ngay: true }); sfx('bell'); sfx('drum'); await ui.sleep(2.1);
    gan = 0; music('win'); ambient([]); sfx('win'); if (!mot) { hien('Hòa nhau!', 'dau', 2.2, 140, 150); noi(CAU.hoa); } nhat.forEach((i) => { const [x, , z] = DUNG[i]; bui.burst(x, 0.8, z + 0.6, GIAY, 24, 5, 0.13); vong.go(x, 0.1, z, '#ffe27a', 2.2, 0.6); input.buzz(nguoi(i), 400, { fx: 'win' }); }); await ui.sleep(1); voice(ghe[nhat[0]].id, { vol: 1.1 }); await ui.sleep(2.2);
  }

  const thu = (p, st, dt, i) => dem[i] >= 3, G = {
    choi, get luat() { return luat; }, get tap() { return tap; }, dem, coMay: ghe.some((g) => g.may), bao, lau: 40, thu, vd: null, loi: ['hdNgam', 'hdBan', 'hdVang', 'thuBan'],
    pad: { kind: 'stick', ban: 1, a: 'BẮN', b: '', hint: 'Gạt cần để ngắm. Bấm nút để bắn, giữ cũng được' },
    the: { tick(dt) { t += dt; anh?.dien(dt, t); }, cam() { cam.fov = 38; cam.position.set(0, 0.25, 7.2); cam.lookAt(0, 0, 0); khung.ong(cam, 0, 74); } },
    hd: { tick: nhipHd, ve3d: () => veHd(null), ve(c, o) { giayBan(c, { ...o, t: tHd, so: F }); veThem(c); } },
    dong() { dang = false; trongTran(false); G.vd?.don(); boAnh(); free(root); let s = 0; M.man = { tick(dt) { s += dt; canh.tick(dt, t + s); }, cam() { nhin(NHIN_MUNG); khung.ong(cam); } }; },
  };
  if (coVd) {
    const hd = HD.vo, to = makeToMau(hd, { buocNao, oThe, O_MAU }); let bo = false; const nhacNho = ghe.some((g, i) => !g.may && !laVd(i)) ? 'Bạn cầm điện thoại thì gạt cần để ngắm, bấm nút to để bắn' : hd.nho;
    G.vd = { kieu: 'vo', bang: hd, get t() { return tHd; }, thu, hd: { tick(dt) { to.tick(dt, tHd); nhipHd(dt); }, ve3d: () => veHd(to), ve(c, o) { giayVanDong(c, hd, { ...o, t: tHd, nho: nhacNho }); veThem(c); } }, don() { if (!bo) { bo = true; free(to.scene); } } };
  }
  return G;
}
