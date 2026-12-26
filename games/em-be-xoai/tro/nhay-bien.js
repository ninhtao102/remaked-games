// Trò 5, Nhảy bên bờ biển: phần hình, tiếng, tay cầm, vận động. Luật nằm ở nhay-bien-luat.js, bài nhạc ở shared/nhac-nhay.js.
import { THREE, Puffs, Rings, clamp, rand } from '../../../shared/stage.js';
import { atDetail, free } from '../../../shared/art/ve.js';
import { makeHero } from '../../../shared/art/heroes.js';
import { tronBo } from '../../../shared/art/trang-phuc.js';
import { CHO_NGOI } from '../../../shared/art/trung-da.js';
import { LAN, LECH, NANG, NHIN, makeBaiBien, makeSanKhau, makeSanNhay, mauDen, nhinAnh } from '../../../shared/art/bai-bien.js';
import { makeBanNhay } from '../../../shared/art/nguoi-nhay.js';
import { chamThu, chuNhip, chuXoay, daiNhay, giayNhay, huyHieuDau, nhipVe, nhipVuot, soVong, vetVe } from '../../../shared/art/bang-nhay.js';
import { DOI, O_DOI, doiThang, theHaiDoi } from '../../../shared/art/bang-khong-cay.js';
import { O_HD, chuLon, ruyBang } from '../../../shared/art/bang-tay-du.js';
import { HD, O_CHOI, O_MAU, buocNao, giayVanDong, mayChoiHo, oThe } from '../../../shared/art/bang-van-dong.js';
import { makeToMau } from '../../../shared/art/nguoi-mau.js';
import { denNhanVat, makeTheDoi } from '../../../shared/art/the-bai.js';
import { ART, versionMac } from '../../../shared/who.js';
import { ambient, audioOn, baiRieng, music, musicOn, napBai, sfx, veDoTo, voice } from '../../../shared/audio.js';
import { TRACKS } from '../../../shared/tracks.js';
import { calm } from '../../../shared/fx.js';
import { NhacFile, NhacNhay } from '../../../shared/nhac-nhay.js';
import { CAU, noi, trongTran } from '../../../shared/doc.js';
import { CanGat, ChinhNhip, DemVong, HDN, HaiNgon, NhayBien, SO, ThuNhay } from './nhay-bien-luat.js';

const GIAY = ['#ffd640', '#ff7ab0', '#6fd0ff', '#8fe06a', '#ffffff', '#ff7a5a'], em = (u) => u * u * (3 - 2 * u), tron = (a, b, u) => a + (b - a) * u;
const phachCua = (t) => t / SO.phach;
/** Nền riêng của trò: bãi biển đêm. o: { phach, mau } theo bài nhạc, bỏ trống thì đèn tự đổi. */
export const nen = { ten: 'bai-bien', nang: NANG, duyet: (art) => art.canh5?.['bai-bien'], tao(v) { const root = atDetail(v, () => makeBaiBien(v)); return { root, tick(dt, t, o) { const phach = phachCua(t); root.tick(dt, t, o ?? { phach, mau: mauDen(phach), sang: 1 }); } }; } };
/** Nhớ tới lúc rời game: nhóm bạn này đã chơi mấy lượt, để ba bốn bạn thì lượt sau đổi bạn cùng đội. */
const nho = { luot: new Map() };

/** Các bài đã duyệt: 0 là bài em soạn, 1 trở đi là bài có file trong shared/tracks.js. Mỗi trận một bài, nhớ bài vừa phát để trận sau sang bài kế. */
const BAI0 = { phach: SO.phach }, dsBai = () => { const l = (ART.music?.nhay5 ?? [0]).map((k) => (k ? TRACKS.nhay5[k - 1] : BAI0)).filter(Boolean); return l.length ? l : [BAI0]; };
async function chonBaiNhac() { const l = dsBai(); let k = -1; try { k = Number(localStorage.getItem('nhac.nhay5') ?? -1); } catch { /* chế độ riêng tư */ } k = (k + 1) % l.length; try { localStorage.setItem('nhac.nhay5', k); } catch { /* bộ nhớ đầy */ } const b = l[k]; if (!b.src) return b; const buf = await napBai(b.src); return buf ? { ...b, buf } : BAI0; } // máy khác chưa có file thì dùng bài em soạn

/** Đồng hồ của trò: chạy theo bài nhạc để tiếng và hình khớp nhau. Trình duyệt chưa cho phát tiếng thì chạy bằng đồng hồ máy, được phép rồi thì nhạc vào đúng chỗ đang chạy. */
class DongNhac {
  /** tu: bắt đầu từ phách nào. lap: [a, b] hát đi hát lại đoạn này. cham: các phách có mũi tên. nhac: bài của trận. */
  constructor({ tu = 0, lap = null, cham, nhac = BAI0 } = {}) { Object.assign(this, { lap, cham, nhac, S: nhac.phach, bai: null, xong: false, dung0: null }); this.moc = performance.now() / 1000 - tu * this.S + 0.15; this.mo(); }
  mo() {
    this.co = musicOn(); this.bai?.tat(); const p = Math.max(0, performance.now() / 1000 + 0.12 - this.moc) / this.S, { buf, dau } = this.nhac;
    this.bai = baiRieng((ctx, ra, chiTrong) => (buf && !chiTrong ? new NhacFile(ctx, ra, { buf, dau, phach: this.S, to: veDoTo(this.nhac) }).phat(p) : new NhacNhay(ctx, ra, { chiTrong, phach: this.S, ...(this.cham ? { cham: this.cham } : {}) }).phat(p, 0.12, this.lap)));
  }
  /** Gọi mỗi khung hình: nắn đồng hồ máy theo đồng hồ âm thanh từng chút, khỏi giật. */
  nhip() { if (this.xong || this.dung0 != null) return this.t; if ((!this.bai && audioOn()) || (this.bai && this.co !== musicOn())) this.mo(); if (this.bai && audioOn()) { const d = performance.now() / 1000 - this.bai.t - this.moc; this.moc += Math.abs(d) > 0.06 ? d : d * 0.08; } return this.t; }
  get t() { return this.dung0 ?? performance.now() / 1000 - this.moc; }
  /** Lúc `ms` (theo performance.now) là giây thứ mấy của bài. */
  luc(ms) { return ms / 1000 - this.moc; }
  /** Tạm dừng thì nhạc tắt hẳn. Chơi tiếp thì hát lại từ bốn phách trước cho cả nhà bắt lại nhịp. */
  nghi(on) { if (this.xong || on === (this.dung0 != null)) return; if (on) { this.dung0 = this.t; this.bai?.tat(); this.bai = null; return; } this.moc = performance.now() / 1000 - Math.max(0, this.dung0 - 4 * this.S) + 0.15; this.dung0 = null; this.mo(); }
  dung() { this.xong = true; this.bai?.tat(); this.bai = null; }
}
/** Đọc cái gạt của một bạn, bất kể cầm gì: điện thoại vuốt hai ngón, camera thấy hai tay nắm, tay cầm gạt cần, bàn phím. Trả về các cái gạt mới: [{ goc, at }], at tính bằng mili giây. */
function docGat(p, nhoGat) {
  const l = p.vuot ?? []; if (l.length) p.vuot = []; if (p.vd || p.key.startsWith('pad:')) return l; const t = performance.now() / 1000, q = nhoGat[p.key] ??= { can: [new CanGat(), new CanGat()], hai: new HaiNgon() }, a = q.can[0].xem(p.x, p.y, t); if (!p.can2) return a ? [{ goc: a.goc, at: a.t * 1000 }] : [];
  const b = q.can[1].xem(p.can2.x, p.can2.y, t), ra = []; for (const [k, e] of [[0, a], [1, b]]) { const g = e && q.hai.vuot(k, e.goc, e.t); if (g) ra.push({ goc: g.goc, at: g.t * 1000 }); } return ra; // tay cầm hai cần: gạt cả hai như bản gốc
}

export function tao(M) {
  const { stage, khung, nen: canh, ghe, v, input, ui } = M, { scene, camera: cam } = stage, root = new THREE.Group(); scene.add(root); let t = 0; const coVd = ghe.some((g) => g.p.vd), nguoi = ghe.map((g) => !g.may), nhom = ghe.filter((g) => !g.may).map((g) => g.p.key).join(), nhoGat = {};
  let luot = nho.luot.get(nhom) ?? 0; const { doi, lan } = new NhayBien({ ban: ghe.map((g) => ({ may: g.may })), luot }), cuaDoi = (i) => (doi[0].includes(i) ? 0 : 1);
  const ban = atDetail(v, () => ghe.map((g, i) => makeBanNhay(v, makeHero(g.id, { v: g.hv, color: g.color, bo: g.bo }), g.hv, i)));
  // ảnh đại diện của trò là Xoài đang chỉ tay sang phải (anh chọn 26/12), nên thẻ trò chơi luôn là Xoài, không theo bạn đang chơi
  let anh = atDetail(v, () => { const g = new THREE.Group(), san = makeSanNhay(v), b = makeBanNhay(v, makeHero('xoai', { v: versionMac('xoai'), color: CHO_NGOI[0].color, bo: tronBo('nk') }), versionMac('xoai'), 0); b.position.set(LAN[1] + LECH, 0.05, 0); g.add(san, b); return Object.assign(g, { san, b }); }); root.add(anh); const boAnh = () => { if (anh) { free(anh); anh = null; } };
  const chung = (dt, o) => { t += dt; canh.tick(dt, t, o); }, nhin = () => { cam.fov = NHIN.fov; cam.position.set(...NHIN.pos); cam.lookAt(...NHIN.look); };
  /** Báo cho từng điện thoại: số chỗ ngồi và đội. */
  const bao = () => ghe.forEach((g, i) => { if (!g.may) M.tim(g.p, i + 1, 0, cuaDoi(i) === 1); });

  /* ---------- Thẻ hai đội ---------- */
  function theDoi() {
    const sc = new THREE.Scene(), con = new THREE.PerspectiveCamera(15, 1, 0.1, 60), bs = lan.map((i) => ban[i]), the = makeTheDoi(bs, DOI.map((d) => d.mau)); let s = 0; denNhanVat(sc); sc.add(the);
    return { doc: [CAU.gapDoi], giay: 3.8,
      tick(dt) { s += dt; const w = s % (4 * SO.phach); bs.forEach((b, k) => b.dien(dt, w < 0.42 ? { viec: 'gat', huong: k < 2 ? 45 : 315, u: w / 0.42, phach: phachCua(s) } : { phach: phachCua(s) })); },
      ve3d() { const R = stage.renderer; the.ve(R, sc, con, (i) => khung.o(O_DOI[i])); R.setViewport(0, 0, innerWidth, innerHeight); },
      ve: (c, o) => theHaiDoi(c, { ten: ghe.map((g) => g.ten), may: ghe.map((g) => g.may), ghe: lan, vai: false, ...o }),
      don() { bs.forEach((b) => { b.rotation.set(0, 0, 0); b.removeFromParent(); }); free(the); sc.traverse((o) => { if (o.isLight) o.dispose(); }); } };
  }

  /* ---------- Hướng dẫn: mũi tên trên tờ chạy đúng phách của nhạc, các bạn vuốt theo thì máy đo luôn khoảng chậm của TV ---------- */
  const DAU = 8, LAP = [DAU, DAU + HDN.vong * 5], chinh = new ChinhNhip(ghe.map((g) => (g.may ? null : g.p.vd ? 'vd' : 'can'))), thuBan = ghe.map(() => ({ q: new ThuNhay(coVd ? HDN.vd : HDN.can), luc: -9, sai: -9, dem: 0, hut: 0 }));
  const nap = chonBaiNhac(); let nhac = null, sk = null, tHd = 0, tBao = 0, cu = -1, trung = -9, lien = 0, daXoay = false;
  function moHd() {
    boAnh(); music(null); nhac = new DongNhac({ tu: DAU, lap: LAP, cham: new Set(Array.from({ length: 5 }, (_, n) => HDN.cham.map((p) => DAU + n * HDN.vong + p)).flat()) }); sk = atDetail(v, () => makeSanKhau(v, { lans: [1], canh: false })); root.add(sk); sk.dat(1, ban[Math.max(0, nguoi.indexOf(true))]); sk.san.vong.forEach((o, i) => { if (i !== 1) o.g.visible = false; });
  }
  /** Một nhịp của cảnh mẫu. q: { u, goc, xoay } của mũi tên trên tờ. */
  function nhipHd(dt, doc) {
    if (!nhac) moHd(); tHd = Math.max(0, nhac.nhip() - DAU * SO.phach); const phach = phachCua(tHd), q = doc(dt), xoay = q.xoay > 0.5; if (cu > 0 && cu < 1 && q.u >= 1) { sk.gat(1, 3, q.goc, tHd); trung = tHd; lien++; } if (xoay) lien = 0; if (xoay && !daXoay) { daXoay = true; if (!coVd) noi(CAU.xoayNao, { nhe: true }); } cu = q.u;
    chung(dt, { phach, mau: mauDen(phach, xoay), sang: 1 }); sk.tick(dt, t, tHd, { phach, bay: q.u ? [{ u: q.u, goc: q.goc }] : [], xoay }); sk.san.vong.forEach((o, i) => { if (i !== 1) o.e.visible = false; }); if ((tBao -= dt) < 0) { tBao = 2; bao(); input.doTre(); }
  }
  const P3 = new THREE.Vector3(), camHd = (o, vd) => { const x = LAN[1] + 0.05; cam.fov = vd ? 52 : 50; cam.position.set(x, 4.4, vd ? 10 : 9.6); cam.lookAt(x, 1.75, 0); khung.ong(cam, 640 - o.x - o.w / 2, 360 - o.y - o.h / 2); };
  /** Chữ khen trong ô, chữ XOAY, và bốn chấm đếm lần trúng dưới huy hiệu từng bạn. */
  function veThem(c, O, xoay, cho) {
    P3.set(LAN[1] + LECH, 2.45, 0).project(cam); const x = ((P3.x + 1) / 2 * innerWidth - khung.x0) / khung.k, y = ((1 - P3.y) / 2 * innerHeight - khung.y0) / khung.k; chuNhip(c, x, Math.max(O.y + 48, y), 3, { lien, k: (tHd - trung) / 0.85, s: 0.72 }); if (xoay) chuXoay(c, { x: O.x + O.w / 2, y: O.y + 52, s: 0.4, t: tHd });
    ghe.forEach((g, i) => { if (g.may) return; const q = thuBan[i], [X, Y, s] = cho(i); chamThu(c, X, Y, Math.min(4, q.dem), { nay: clamp(1 - (tHd - q.luc) / 0.4, 0, 1), sai: clamp(1 - (tHd - q.sai) / 0.45, 0, 1), s }); });
  }
  /** Đủ mũi tên rồi thì còn phải thấy phần XOAY một lần: xoay thử gần một vòng, hoặc xem hết phần đó. */
  const HET_XOAY = (HDN.xoay + 4) * SO.phach, xem = (p, b) => b.du && (tHd > HET_XOAY || (p.vong ?? 0) - b.vong > 0.8);
  /** Làm thử: trúng bốn mũi tên mà lệch đều tay thì đủ để chỉnh nhịp. Bé làm lúc sớm lúc muộn thì sáu lần cũng cho qua. */
  function thu(p, st, dt, i) {
    const b = thuBan[i]; if (b.du) { docGat(p, nhoGat); return xem(p, b); } for (const e of docGat(p, nhoGat)) {
      const s = nhac.luc(e.at) - DAU * SO.phach, r = b.q.gat(e.goc, s); if (!r) continue; if (!r.trung) { b.sai = tHd; if (++b.hut % 2 === 0) input.buzz(p, 40, { fx: 'charm', text: 'Theo hướng mũi tên nhé!' }); continue; }
      chinh.them(i, r.lech); b.dem++; b.luc = tHd; b.hut = 0; sfx('pop', { x: (i - 1.5) * 0.4, rate: 0.9 + b.dem * 0.1, vol: 0.7 }); if (chinh.du(i) || b.dem >= 6) { b.du = true; b.vong = p.vong ?? 0; if (xem(p, b)) return true; input.buzz(p, 60, { fx: 'point', text: 'Đúng nhịp rồi! Chờ XOAY' }); return false; } input.buzz(p, 35, { fx: 'point', text: b.dem < 4 ? `${b.dem}/4` : 'Thêm một cái nữa!' });
    } return false;
  }

  /* ---------- Trong trận ---------- */
  let luat = null, daDoi = false, ngungCanh = null, bui, vong, rung = 0, chuTo = null, hienBang = 0, xongLuc = 0, baoLuc = 0, demLai = 0; const khen = lan.map(() => ({ muc: 3, lien: 0, luc: -9 })), nayDiem = [-9, -9], xoayCu = {}, X = (l) => LAN[l] + LECH, nghe = (l) => LAN[l] / 8, nguoiThat = (i) => (ghe[i].may ? null : ghe[i].p);
  const hien = (s, loai, giay, size = 170) => { chuTo = { s, loai, size, t: 0, giay }; }, chieu = (x, y, z = 0) => { P3.set(x, y, z).project(cam); return [((P3.x + 1) / 2 * innerWidth - khung.x0) / khung.k, ((1 - P3.y) / 2 * innerHeight - khung.y0) / khung.k]; };
  const day = (n) => { if (!calm()) rung = Math.max(rung, n); }, lac = () => { if (rung > 0.002) { cam.position.x += rand(-1, 1) * rung; cam.position.y += rand(-1, 1) * rung; } };
  /** Một khung hình của sân khấu trong trận, lấy giờ của luật. */
  function dien(dt) {
    const phach = (luat.t + xongLuc) / luat.phach, xoay = luat.pha === 'xoay' && !luat.xong; chung(dt, { phach, mau: mauDen(phach, xoay), sang: 1 }); bui.update(dt); vong.update(dt); rung *= Math.exp(-6 * dt); if (chuTo && (chuTo.t += dt) > chuTo.giay) chuTo = null;
    sk.tick(dt, t, luat.t, { phach, bay: luat.xong ? [] : luat.dangBay, xoay, xong: luat.xong, thang: luat.thang });
  }
  function veBang(c) {
    const D = luat.dsDoi, cao = Math.max(1, ...luat.ban.map((b) => b.diem)), T = luat.t; c.save(); c.translate(0, (1 - em(hienBang)) * 130); [0, 1].forEach((d) => daiNhay(c, d, { diem: D[d], ghe: luat.doi[d], may: luat.ban.map((b) => b.may) /* rớt mạng thì cũng hiện chữ Máy */, nay: 1 - clamp((T - nayDiem[d]) / 0.35, 0, 1), dan: D[d] > D[1 - d] })); c.restore();
    if (!luat.xong) lan.forEach((i, l) => { const [x, y] = chieu(X(l), 2.75), b = luat.ban[i]; huyHieuDau(c, x, y, i, { dan: b.diem === cao, s: 0.9 }); if (luat.pha === 'xoay') soVong(c, x + 6, y - 78, Math.floor(b.vong), b.xoay, t); else chuNhip(c, x, y - 74, khen[l].muc, { lien: khen[l].lien, k: (T - khen[l].luc) / 0.8 }); if (ghe[i].p.vd && b.may) { const [x2, y2] = chieu(X(l), -0.1, 0.6); mayChoiHo(c, x2, Math.min(560, y2), { t, so: i + 1 }); } });
    if (luat.pha === 'xoay' && !luat.xong) chuXoay(c, { t, y: 118, k: clamp((T - SO.xoay[0] * luat.phach) / 0.3, 0, 1) }); if (chuTo) chuLon(c, chuTo.s, { size: chuTo.size, loai: chuTo.loai, y: 250, k: Math.min(1, chuTo.t * 5) });
  }
  const CHUYEN = {
    cham({ i, k, muc, lien, diem }) {
      const l = lan.indexOf(i), p = nguoiThat(i); sk.gat(l, muc, luat.mui[k].goc, luat.t); khen[l] = { muc, lien, luc: luat.t }; if (diem) nayDiem[l >> 1] = luat.t; if (!p) return;
      if (muc === 3) sfx('lucLac', { x: nghe(l), vol: 0.75, rate: 1 + Math.min(lien, 12) * 0.02 }); else if (muc) sfx('pop', { x: nghe(l), vol: 0.35, rate: 0.8 + muc * 0.15 }); else sfx('hutCot', { x: nghe(l), vol: 0.5 });
      const moc = muc === 3 && lien >= 10 && lien % 10 === 0; if (moc) { bui.burst(X(l), 1.9, 0.2, GIAY, 16, 4, 0.12); vong.go(X(l), 0.1, 0, '#ffe27a', 1.9, 0.5); } input.buzz(p, muc ? 14 + muc * 8 : 70, moc ? { fx: 'charm', text: `Liền ${lien} lần!` } : undefined);
    },
    nhac({ i }) { input.buzz(nguoiThat(i), 60, { fx: 'charm', text: 'Vuốt lúc chạm vòng nhé!' }); }, // đang nhảy thì không đọc, chỉ nhắc trên điện thoại
    xoay() { M.VD?.vd?.xoay(true); ghe.forEach((g, i) => { xoayCu[i] = null; input.buzz(nguoiThat(i), 160, { fx: 'point', text: 'XOAY!' }); }); sfx('gate', { vol: 0.7 }); noi(CAU.xoayNao, { can: true }); day(0.05); },
    vong({ i, vong: n }) { const l = lan.indexOf(i), p = nguoiThat(i); nayDiem[l >> 1] = luat.t; if (!p) return; sfx('tally', { x: nghe(l), rate: 0.8 + Math.min(n, 60) * 0.012 }); if (n % 5 === 0) input.buzz(p, 25, { fx: 'point', text: `${n} vòng` }); },
    xong() { M.VD?.vd?.xoay(false); },
  };
  /** Tay cầm, điện thoại, động tác của từng bạn vào luật. Mất kết nối hay ra khỏi khung hình thì máy nhảy hộ. */
  function dieuKhien() {
    ghe.forEach((g, i) => {
      if (g.may) return; const p = g.p, vang = p.online === false; if (luat.ban[i].may !== vang) { luat.thay(i, vang); xoayCu[i] = null; if (vang) sfx('lost'); } const ds = docGat(p, nhoGat); if (vang || nhac.t < luat.t - 0.3) return; for (const e of ds) luat.gat(i, e.goc, nhac.luc(e.at));
      if (luat.pha !== 'xoay') return; let n; if (p.vd || p.key.startsWith('pad:')) n = p.vong ?? 0; else { const q = xoayCu[i]?.dem ?? [new DemVong(), new DemVong()]; q[0].xem(p.x, p.y, 0.5); if (p.can2) q[1].xem(p.can2.x, p.can2.y, 0.5); n = Math.max(q[0].vong, q[1].vong); xoayCu[i] = { n: xoayCu[i]?.n ?? 0, dem: q }; }
      const cu = xoayCu[i]?.n ?? n; xoayCu[i] = { ...xoayCu[i], n }; if (n > cu) luat.quay(i, n - cu, p.vd ? 'vd' : p.key.startsWith('pad:') ? 'ngon' : 'can');
    });
  }

  async function choi(muc) {
    boAnh(); nhac?.dung(); G.vd?.don(); if (sk) { ban.forEach((b) => b.removeFromParent()); free(sk); } const lech = chinh.chot(), bai = await nap;
    bui = new Puffs(260); vong = new Rings(12, !calm()); root.add(bui, vong); ban.forEach((b) => { b.rotation.set(0, 0, 0); b.visible = true; }); sk = atDetail(v, () => makeSanKhau(v, { ban: lan.map((i) => ban[i]), canh: false })); root.add(sk); luat = new NhayBien({ ban: ghe.map((g) => ({ may: g.may, cach: g.p.vd ? 'vd' : 'can' })), muc, luot, lech, phach: bai.phach }); G.bai = bai;
    // lướt qua mặt từng đội đang nhún, rồi lùi ra góc nhìn lúc nhảy
    music('arena'); ambient(['bien']); let s = 0; const LAU = 1.35, GAN = [-1, 1].map((d) => ({ pos: [d * 3.75 + LECH + 0.6, 2.3, 8.4], look: [d * 3.75 + LECH, 1.45, 0] })), CUOI = { pos: NHIN.pos, look: NHIN.look };
    khung.dat((c) => { const d = Math.floor(s / LAU), u = s / LAU - d; if (d < 2) { c.globalAlpha = clamp(Math.min(u, 1 - u) * 7, 0, 1); ruyBang(c, 640, 622, 480, 96, DOI[d].ten, { mau: DOI[d].mau }); c.globalAlpha = 1; } });
    M.man = { tick(dt) { const cu = Math.floor(s / LAU); s += dt; const d = Math.floor(s / LAU); if ((s === dt || d !== cu) && d < 2) { voice(ghe[lan[d * 2]].id, { vol: 0.8, x: d - 0.5 }); sfx('swipe', { vol: 0.5 }); } const phach = phachCua(t); chung(dt); bui.update(dt); vong.update(dt); sk.tick(dt, t, -20, { phach }); },
      cam() { const d = Math.min(1, Math.floor(s / LAU)), u = em(clamp(d ? (s / LAU - 1.8) / 1 : (s / LAU - 0.78) / 0.22, 0, 1)), A = GAN[d], B = d ? CUOI : GAN[1]; cam.fov = d ? tron(29, NHIN.fov, u) : 29; cam.position.set(...A.pos.map((q, n) => tron(q, B.pos[n], u))); cam.lookAt(...A.look.map((q, n) => tron(q, B.look[n], u))); khung.ong(cam); } };
    await ui.sleep(LAU * 2.85); let dang = false, het; khung.dat(veBang); bao();
    M.man = { tick(dt) {
      hienBang = Math.min(1, hienBang + dt * 3); if (luat.xong) xongLuc += dt; if (dang) {
        const T = nhac.nhip(), con = Math.ceil((luat.t - T) / luat.phach - 0.02); if (con > 0 && con < 4 && con !== demLai && luat.t > 1) { hien(String(con), 'dem', luat.phach * 0.9, 200); sfx('count', { vol: 0.6 }); } demLai = con; // vừa chơi tiếp sau lúc tạm dừng: đếm cho bắt lại nhịp
        dieuKhien(); if ((baoLuc -= dt) < 0) { baoLuc = 2; bao(); input.doTre(); } luat.toi(T); for (const e of luat.lay()) CHUYEN[e.t]?.(e); if (luat.xong) { dang = false; het(); }
      } dien(dt);
    }, cam() { nhin(); lac(); khung.ong(cam); } };
    ui.canPause = true; for (const [so, c] of [['3', 'ba'], ['2', 'hai'], ['1', 'mot']]) { hien(so, 'dem', 0.72, 230); noi(CAU[c]); sfx('count'); sfx('drum', { vol: 0.6 }); await ui.sleep(0.78); }
    hien('Bắt đầu!', 'dau', 0.9, 170); noi(CAU.batDau); sfx('go'); ghe.forEach((g, i) => { g.p.vuot = []; input.buzz(nguoiThat(i), 80); }); nhac = new DongNhac({ nhac: bai }); const xem = () => nhac.nghi(ui.paused || document.hidden), nhip = setInterval(xem, 60); document.addEventListener('visibilitychange', xem); ngungCanh = () => { clearInterval(nhip); document.removeEventListener('visibilitychange', xem); ngungCanh = null; };
    const cho = new Promise((r) => { het = r; }); dang = true; M.dang = true; trongTran(true); await cho; ngungCanh(); M.dang = false; trongTran(false); G.doiLuot(); hien('Kết thúc!', 'ket', 1.8, 170); noi(CAU.ketThuc, { ngay: true }); sfx('drum'); bui.burst(0, 0.6, 0, GIAY, 30, 7, 0.14); await ui.sleep(2.1); nhac.dung(); await an(luat.thang); ui.canPause = false; return luat.hang();
  }
  /** Máy quay tới gần đội thắng đang ăn mừng, giấy màu rơi. Hòa thì thấy cả bốn bạn. */
  async function an(thang) {
    const x = thang === null ? LECH : (thang ? 1 : -1) * 3.75 + LECH, xa = thang === null ? 13 : 8.7, l = thang === null ? lan : luat.doi[thang]; let s = 0; const cat = () => sk.san.vong.forEach((o) => { o.e.visible = o.g.visible = false; }); /* hết nhảy thì cất vòng, khỏi che các bạn */ cat(); music('win'); ambient([]); sfx('win'); khung.dat((c) => { doiThang(c, thang, { k: Math.min(1, s * 3) }); });
    l.forEach((i) => { const n = lan.indexOf(i); vong.go(X(n), 0.1, 0, '#ffe27a', 2, 0.6); bui.burst(X(n), 0.4, 0.4, GIAY, 16, 5, 0.13); input.buzz(nguoiThat(i), 400, { fx: 'win' }); });
    M.man = { tick(dt) { s += dt; xongLuc += dt; dien(dt); cat(); if (Math.random() < dt * 32) bui.one(x + rand(-4, 4), 5.5, rand(-1.4, 1.8), rand(-0.6, 0.6), -1, 0, GIAY[Math.floor(rand(6))], 0.1, 2.5, 1.2); }, cam() { const u = em(clamp(s / 1.1, 0, 1)), B = [x + 0.2, 3, xa], L = [x + 0.1, 2.3, 0]; cam.fov = tron(NHIN.fov, 32, u); cam.position.set(...NHIN.pos.map((q, n) => tron(q, B[n], u))); cam.lookAt(...NHIN.look.map((q, n) => tron(q, L[n], u))); lac(); khung.ong(cam); } };
    await ui.sleep(0.9); voice(ghe[l[0]].id, { vol: 1 }); await ui.sleep(0.7); voice(ghe[l.at(-1)].id, { vol: 1 }); await ui.sleep(2.2);
  }

  const G = {
    choi, get luat() { return luat; }, get nhac() { return nhac; }, coMay: ghe.some((g) => g.may),
    ketQua: () => { const w = luat.thang; return w === null ? { title: 'Hai đội hòa nhau!', doc: CAU.hoa } : { title: `${DOI[w].ten} thắng!`, doc: [w ? CAU.hoThang : CAU.rongThang, CAU.voTay] }; },
    pad: { kind: 'stick', vuot: 1, a: '', b: '', hint: 'Hai ngón cùng vuốt theo hướng mũi tên. Thấy XOAY thì vẽ vòng tròn thật nhanh' }, bao, lau: 40,
    the: { tick(dt) { chung(dt); if (!anh) return; const phach = phachCua(t); anh.san.tick(dt, t, { phach }); anh.san.vong.forEach((o) => { o.e.visible = false; }); anh.b.dien(dt, { viec: 'gat', huong: 45, u: 0.36 + Math.sin(t * 6.8) * 0.07, phach }); }, cam() { nhinAnh(cam, 40); khung.ong(cam, 0, 66); } },
    theDoi,
    hd: { tick(dt) { nhipHd(dt, () => nhipVuot(tHd)); }, cam() { camHd(O_HD, false); }, ve(c, o) { giayNhay(c, { ...o, t: tHd, so: Math.max(0, nguoi.indexOf(true)) }); veThem(c, O_HD, nhipVuot(tHd).xoay > 0.5, (i) => [716 + i * 104, 624, 1]); } },
    loi: ['hdNhay', 'thuNhay'], thu, vd: coVd ? vanDong() : null, chinh, lan, get giay() { return tHd; },
    /** Khoảng trừ nhịp của từng bạn, lấy từ lúc làm thử. */
    get lech() { return chinh.chot(); },
    /** Chơi xong một trận: lần sau đúng các bạn này thì đổi bạn cùng đội. */ doiLuot() { if (daDoi) return; daDoi = true; nho.luot.set(nhom, luot + 1); },
    dong() { nhac?.dung(); ngungCanh?.(); G.vd?.don(); boAnh(); free(root); ban.forEach(free); /* bạn không đứng trong tờ hướng dẫn thì chưa ai dọn */ if (!luat) music('hub'); let s = 0; M.man = { tick(dt) { s += dt; canh.tick(dt, t + s); }, cam() { nhin(); cam.position.x = Math.sin(s * 0.2) * 0.8; cam.lookAt(...NHIN.look); khung.ong(cam); } }; },
  };
  /** Vận động: bạn mẫu nắm hai tay vẽ theo mũi tên, đúng cách anh ra. */
  function vanDong() {
    const hd = HD.nhay, to = makeToMau(hd, { buocNao, oThe, O_MAU }); let bo = false;
    return { kieu: 've', bang: hd, get t() { return tHd; }, thu, hd: {
      tick(dt) { nhipHd(dt, (d) => nhipVe(to.tick(d, tHd))); }, cam() { camHd(O_CHOI, true); },
      ve3d() { const R = stage.renderer; R.setViewport(0, 0, innerWidth, innerHeight); this.cam(); R.render(scene, cam); to.ve(R, (o) => khung.o(o)); R.setViewport(0, 0, innerWidth, innerHeight); },
      ve(c, o) { giayVanDong(c, hd, { ...o, t: tHd, nho: ghe.some((g) => !g.may && !g.p.vd) ? 'Bạn cầm điện thoại thì hai ngón cùng vuốt theo mũi tên' : hd.nho }); vetVe(c, buocNao(hd, tHd)); veThem(c, O_CHOI, nhipVe(buocNao(hd, tHd)).xoay > 0.5, (i) => [1112 - (3 - i) * 92, 659, 0.9]); },
    }, don() { if (!bo) { bo = true; free(to.scene); } } };
  }
  return G;
}
