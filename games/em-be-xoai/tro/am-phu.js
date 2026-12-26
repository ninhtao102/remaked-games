// Trò 6, Lẻn vào âm phủ: phần hình, tiếng, tay cầm, vận động. Luật nằm ở am-phu-luat.js, đọc nét vẽ và dáng nằm ở am-phu-tay.js.
import { THREE, Puffs, Rings, clamp, rand } from '../../../shared/stage.js';
import { atDetail, free } from '../../../shared/art/ve.js';
import { makeHero } from '../../../shared/art/heroes.js';
import { tronBo } from '../../../shared/art/trang-phuc.js';
import { CHO_NGOI } from '../../../shared/art/cho-ngoi.js';
import { BE, DUNG, NANG, NANG_CONG, NHIN, NHIN_CONG, NHIN_DAY, makeCong, makeDay, makeLongHo, suongCong, suongLongHo } from '../../../shared/art/ham-lua.js';
import { CO, makeBanRoi, viecDang } from '../../../shared/art/nguoi-roi.js';
import { CHO, makeTam } from '../../../shared/art/tuong-lo.js';
import { makeSanRoi } from '../../../shared/art/roi.js';
import { O_KIEU, bongKhop, chonKieu, giayVe, khenRoi, neVe, nhacRieng, nhanhHon, nhipHD } from '../../../shared/art/bang-am-phu.js';
import { oDiem } from '../../../shared/art/bang-nho-cot.js';
import { H, O_HD, TRAN, W, chuLon, goi, ruyBang } from '../../../shared/art/bang-tay-du.js';
import { HD, O_CHOI, O_MAU, buocNao, giayVanDong, mayChoiHo, oThe } from '../../../shared/art/bang-van-dong.js';
import { dangTen, makeSanMau, makeToMau, veHinhMau } from '../../../shared/art/nguoi-mau.js';
import { goiY } from '../../../shared/art/bang-cam-lai.js';
import { versionMac } from '../../../shared/who.js';
import { ambient, music, sfx, voice } from '../../../shared/audio.js';
import { CAU, noi, trongTran } from '../../../shared/doc.js';
import { calm } from '../../../shared/fx.js';
import { AmPhu, DANG, TEN_KHUC } from './am-phu-luat.js';
import { But, HocDang, KhungNet, TAY, totNhat } from './am-phu-tay.js';

const GIAY = ['#ffd640', '#ff7ab0', '#6fd0ff', '#8fe06a', '#ffffff', '#ff7a5a'], DA = ['#8e4a48', '#6d3340', '#b8685a', '#ffb347'], kep = (v, a = 0, b = 1) => clamp(v, a, b), em = (u) => u * u * (3 - 2 * u), tron = (a, b, u) => a + (b - a) * u, suongDay = () => new THREE.Fog('#8a2a24', 24, 60);
/** Hình máy vẽ nhầm khi định đâm tường. */
const NHAM = { ngang: 'L', doc: 'J', L: 'doc', J: 'bacT', bay: 'ngang', bacP: 'bay', bacT: 'L', moc: 'J' };
/** Nền riêng của trò: lòng hố, cổng và đáy hố. Mỗi lúc chỉ hiện một nơi, hai nơi sau vào trận mới dựng. */
export const nen = { ten: 'am-phu', nang: NANG, suong: suongLongHo, duyet: (art) => art.canh6?.['long-ho'], tao(v) {
  const root = new THREE.Group(), noi3 = { ho: atDetail(v, () => makeLongHo(v)) }; root.add(noi3.ho); let dang = 'ho';
  return { root, toc: 12, san() { if (noi3.cong) return; noi3.cong = atDetail(v, () => makeCong(v)); noi3.day = atDetail(v, () => makeDay(v, CHO_NGOI.map((c) => c.color))); for (const k of ['cong', 'day']) { noi3[k].visible = false; root.add(noi3[k]); } }, sang(k) { dang = k; for (const [n, o] of Object.entries(noi3)) o.visible = n === k; }, tick(dt, t) { noi3[dang].tick(dt, t, this.toc); } };
} };
/** Nhớ tới lúc rời game: đã chơi mấy trận (trận đầu đúng thứ tự hình của bản gốc), lần trước chọn kiểu vận động nào. */
const nho = { luot: 0, kieu: 'hinh' };

export function tao(M) {
  const { stage, khung, nen: canh, ghe, v, input, ui } = M, { scene, camera: cam } = stage, root = new THREE.Group(), bui = new Puffs(260), vong = new Rings(12, !calm()); scene.add(root); root.add(bui, vong); let t = 0, noiO = 'ho';
  const ban = atDetail(v, () => ghe.map((g, i) => makeBanRoi(v, makeHero(g.id, { v: g.hv, color: g.color, bo: g.bo }), g.hv, i))), nguoi = (i) => (ghe[i].may ? null : ghe[i].p), laVd = (i) => !ghe[i].may && !!ghe[i].p.vd, coVd = ghe.some((g, i) => laVd(i)), nghe = (i) => CHO[i] / 6;
  let kieu = 'hinh'; const cachCua = (i) => (laVd(i) ? kieu : ghe[i].p.key?.startsWith('pad:') ? 'cham' : 'can'), laDang = (i) => laVd(i) && kieu === 'dang'; let but = [], net = [];
  const chung = (dt) => { t += dt; canh.tick(dt, t); bui.update(dt); vong.update(dt); }, sang = (N) => { const { sun, hemi } = stage; hemi.color.set(N.tren); hemi.groundColor.set(N.duoi); hemi.intensity = N.nen; sun.color.set(N.color); sun.intensity = N.power; sun.position.set(...N.pos); };
  /** Đổi nơi: cổng, lòng hố, đáy hố. */
  const toiNoi = (k) => { noiO = k; canh.sang(k); scene.fog = { cong: suongCong, ho: suongLongHo, day: suongDay }[k](); sang(k === 'cong' ? NANG_CONG : NANG); }, nhin = (N) => { cam.fov = N.fov; cam.position.set(...N.pos); cam.lookAt(...N.look); };
  const P3 = new THREE.Vector3(), chieu = (x, y, z = 0) => { P3.set(x, y, z).project(cam); return [((P3.x + 1) / 2 * innerWidth - khung.x0) / khung.k, ((1 - P3.y) / 2 * innerHeight - khung.y0) / khung.k]; };
  // ảnh đại diện của trò là Xoài chui lỗ chữ X (anh chọn 27/12), nên thẻ trò chơi luôn là Xoài, không theo bạn đang chơi
  let anh = atDetail(v, () => { const g = new THREE.Group(), tam = makeTam(v, { dang: 'chuX' }, 0), b = makeBanRoi(v, makeHero('xoai', { v: versionMac('xoai'), color: CHO_NGOI[0].color, bo: tronBo('nk') }), versionMac('xoai'), 0); b.scale.setScalar(CO); b.position.z = 0.28; g.add(tam, b); return Object.assign(g, { tam, b }); }); root.add(anh); const boAnh = () => { if (anh) { free(anh); anh = null; } };
  /** Báo cho từng điện thoại: số chỗ ngồi, vẽ được chưa (0), đúng rồi (1), chưa đúng (2), chưa vào trận hoặc đã hết (3). */
  const baoMot = (i, con) => { if (!ghe[i].may) M.tim(ghe[i].p, i + 1, con, false); }, moBut = () => { but = ghe.map((g, i) => (g.may || laDang(i) ? null : new But(g.p, cachCua(i)))); net = ghe.map((g, i) => ({ o: new KhungNet(cachCua(i) === 'can' ? 0.9 : 0.4), p: null, kieu: null, luc: -9 })); }, xoaNet = (i) => { if (laVd(i)) M.VD.vd?.xoaNet(ghe[i].p.lan); };

  /* ---------- Chọn kiểu vận động ---------- */
  /** Hiện một lần trước tờ hướng dẫn. Bạn nào cũng chọn được, bằng tay cầm hoặc bằng người; 12 giây không ai chọn thì lấy kiểu đang sáng. */
  async function chonVd({ khep, truoc }) {
    const VD = M.VD, khoa = VD.vd.n > 2, s = makeSanMau(), veL = veHinhMau('L', 1.4), D3 = ['chuT', 'chuNhan', 'sideSquat', 'chuY'].map((d) => dangTen(d)); let chon = !khoa && nho.kieu === 'dang' ? 1 : 0, T = 0, yen = 0, xong; const cho = new Promise((r) => { xong = r; });
    const doi = (k) => { yen = 0; if (k && khoa) { sfx('edge'); return; } if (k === chon) return; chon = k; sfx('move'); noi(k ? CAU.taoDang : CAU.veHinh); }, chot = () => { if (!xong) return; sfx('ok'); xong(); xong = null; }; VD.kieu = 'rieng'; VD.vd.dung(null); input.layout({ kind: 'stick', a: 'CHỌN', b: '', hint: 'Gạt trái, phải để đổi kiểu' }); noi(CAU.kieuNao, { cho: 0.4 });
    await khep(() => { truoc?.(); boAnh(); toiNoi('ho'); canh.toc = 10; M.man = {
      tick(dt) { T += dt; chung(dt); s.mau.mood('vui'); if (ui.menu) return; if ((yen += dt) > 12) chot(); if (T < 0.5) return; for (const p of new Set([...input.players, ...VD.vd.ban])) { if (p.nav === 'left') doi(0); else if (p.nav === 'right') doi(1); if (p.aHit) chot(); } },
      ve3d() { const R = stage.renderer, o = (q) => khung.o(q); R.setViewport(0, 0, innerWidth, innerHeight); nhin(NHIN); khung.ong(cam); R.render(scene, cam); s.mau.dat(veL(T % 2)); s.ve(R, o(O_KIEU[0]), { cao: 2.5, giua: 1.06 }); s.mau.dat(D3[Math.floor(T / 1.3) % 4]); s.ve(R, o(O_KIEU[1]), { cao: 2.5, giua: 1.06 }); R.setViewport(0, 0, innerWidth, innerHeight); },
    }; khung.dat((c) => { chonKieu(c, { chon, khoa, t: T }); goiY(c, W / 2, 662, { ds: ['doi', 'chon'], r: 32, size: 28 }); }); });
    await cho; VD.kieu = null; kieu = nho.kieu = chon ? 'dang' : 'hinh'; free(s.scene); G.vd = vanDong();
  }

  /* ---------- Hướng dẫn: một bạn làm mẫu trong lòng hố, tường tới đều đều cho cả nhà vẽ thử ---------- */
  const F = Math.max(0, ghe.findIndex((g, i) => (coVd ? laVd(i) : !g.may))), LECH = CHO[1] - CHO[F]; let sk = null, tHd = 0, q = null, k = -1, dc = 0, truocHd = null, baoLuc = 0; const hoc = ghe.map(() => new HocDang()), gocNguoi = ghe.map(() => ({ g: null, luc: -9 }));
  /** Vòng lặp của tờ vận động: mỗi hình hay mỗi dáng một bức tường. chot, toi: giây lúc bạn mẫu xong và lúc tường tới. */
  const lichHd = () => { const hd = HD[kieu], L = []; let x = 0; const n = kieu === 'dang' ? 2 : 3; for (let i = 0; i < hd.buoc.length; i += n) { const b = hd.buoc.slice(i, i + n), s = b.reduce((a, e) => a + e.s, 0); L.push(kieu === 'dang' ? { tu: x, s, dang: b[0].dang, hinh: 'L', chot: 1.35, toi: 2.45 } : { tu: x, s, hinh: b[0].hinh, dang: 'chuT', ve: [b[0].s, b[1].s - 0.15], chot: b[0].s + b[1].s + 0.2, toi: b[0].s + b[1].s + 0.95 }); x += s; } L.vong = x; return L; }; let lich = null;
  const nayHd = () => { if (!coVd) { const e = nhipHD(tHd); return { ...e, k: e.n, dang: 'chuT' }; } const L = lich ??= lichHd(), g = Math.floor(tHd / L.vong), x = tHd - g * L.vong, i = L.findLastIndex((e) => e.tu <= x), e = L[i]; return { ...e, k: g * L.length + i, tu: g * L.vong + e.tu, s: x - e.tu, u: e.ve ? (x - e.tu - e.ve[0]) / e.ve[1] : 0 }; };
  function moHd() { boAnh(); toiNoi('ho'); const kl = coVd ? kieu : 'hinh'; sk = atDetail(v, () => makeSanRoi(v, { ban: [0, 1, 2, 3].map((i) => (i === F ? ban[F] : null)), kieu: [0, 1, 2, 3].map((i) => (i - F > 2 ? 'an' : kl)) /* tấm xa nhất thò ra khỏi mép tờ giấy thì bỏ */, canh: false })); sk.position.x = LECH; root.add(sk); moBut(); }
  function nhipMau(dt) {
    if (!sk) moHd(); tHd += dt; q = nayHd(); if (q.k !== k) { if (k >= 0 && dc < 2) sk.qua(F, 3, k); k = q.k; dc = 0; sk.tuong({ k, hinh: q.hinh, dang: q.dang, t: q.tu + q.toi, cach: q.toi }); }
    if (dc < 1 && q.s >= q.chot) { dc = 1; sk.chot(F, 3, k); } if (dc < 2 && q.s >= q.toi) { dc = 2; for (let i = 0; i < 4; i++) sk.qua(i, 3, k); sfx('whoosh', { vol: 0.25 }); truocHd = { hinh: q.hinh, dang: q.dang, luc: tHd }; }
    canh.toc = sk.tocDo(); chung(dt); sk.tick(dt, t, { now: tHd }); sk.cho.forEach((o, i) => { if (i !== F) { o.sao.visible = false; o.sang.material.opacity = 0; } }); if ((baoLuc -= dt) < 0) { baoLuc = 2; ghe.forEach((g, i) => baoMot(i, 0)); }
  }
  const camHd = (o) => { cam.fov = 50; cam.position.set(CHO[1], 1.5, coVd ? 10.4 : 9.4); cam.lookAt(CHO[1], -0.05, 0); khung.ong(cam, 640 - o.x - o.w / 2, 360 - o.y - o.h / 2); };
  /** Trong ô bên phải: nét mẫu hoặc bóng người, chữ khen, và nét thật của từng bạn vận động ở hai mép ô. */
  function veThem(c, O) {
    if (!q) return; const [x, y] = chieu(CHO[1], 0, 0.6), hien = q.s < q.toi, dang = coVd && kieu === 'dang'; c.save(); goi(c, O.x, O.y, O.w, O.h, 24); c.clip(); if (!dang && hien && q.u > 0) neVe(c, x, y, F, { hinh: q.hinh, u: q.u, xong: q.s >= q.chot, s: 58, t: tHd }); khenRoi(c, x, O.y + 52, 3, { k: (q.s - q.toi) / 0.95, s: 0.66 });
    const vd = ghe.map((g, i) => i).filter(laVd); if (dang) vd.forEach((i, n) => { const g = gocNguoi[i].g, X = O.x + (n % 2 ? O.w - 74 : 74); if (g) bongKhop(c, X, O.y + O.h / 2 + 6, i, { goc: g, khuc: gocNguoi[i].khuc, s: 62 }); });
    else vd.forEach((i, n) => { const X = O.x + (n % 2 ? O.w - 66 : 66), Y = vd.length < 3 ? O.y + O.h / 2 : O.y + 70 + (n >> 1) * 112, e = net[i]; c.globalAlpha = 0.55; c.fillStyle = '#2b1a22'; c.beginPath(); c.arc(X, Y, 50, 0, 7); c.fill(); c.globalAlpha = 1; if (e?.p) neVe(c, X, Y, i, { p: e.p, s: 52, xong: e.kieu === 'dung', t: tHd, nho: false }); }); c.restore();
  }
  /** Làm thử: đúng hình đang hiện (hoặc hình vừa qua) là được. Kiểu tạo dáng thì xếp ba dáng khác nhau. */
  function thu(p, st, dt, i) {
    if (!q) return false; if (laDang(i)) return thuDang(p, dt, i); const hinh = coVd && kieu === 'dang' ? 'L' : q.hinh, ds = [hinh, ...(truocHd && tHd - truocHd.luc < 1.8 && !(coVd && kieu === 'dang') ? [truocHd.hinh] : [])], cach = cachCua(i), e = but[i].doc(dt), n = net[i]; const cham = (cac) => ds.map((h) => totNhat(cac, h, cach)).reduce((a, b) => ((b.m ?? -1) > (a.m ?? -1) ? b : a));
    if (e.ve) { n.p = n.o.dat(e.ve[0], dt); n.kieu = 've'; } else if (n.kieu === 've') { n.p = null; n.o.moi(); } let r = null; for (const cac of e.xong) { r = cham(cac); if (r.m > 0) break; } if (!r && e.ve && e.dung > TAY.dung) { r = cham(e.ve); if (!(r.m > 0)) r = null; }
    if (!r || r.m == null) return false; if (r.m > 0) { n.o.moi(); n.p = n.o.dat(r.p, 1); n.kieu = 'dung'; n.luc = tHd; baoMot(i, 1); xoaNet(i); return true; } baoMot(i, 2); sfx('hutCot', { x: nghe(i), vol: 0.6 }); input.buzz(p, 50); return false;
  }
  /** Tám góc đọc từ camera, khúc nào thoáng mất thì giữ góc cũ một chút. */
  function docGoc(i) { const o = gocNguoi[i], g = ghe[i].p.goc; if (!g) { if (t - o.luc > 0.6) o.g = null; return null; } o.luc = t; const cu = o.g ?? [205, 185, 155, 175, 182, 181, 178, 179]; o.g = g.map((a, j) => a ?? cu[j]); return g; }
  function thuDang(p, dt, i) {
    const g = docGoc(i), h = hoc[i], o = gocNguoi[i], cu = truocHd && q.s < 1.3 && h.giu?.ten === truocHd.dang ? truocHd.dang : q.dang; o.khuc = g ? [false, true].map((l) => (l && !DANG[cu].lat ? null : h.cham(g, cu, l).khuc)).filter(Boolean).reduce((a, b) => (b.filter(Boolean).length > a.filter(Boolean).length ? b : a)) : Array(8).fill(0); if (!h.xem(g, cu, tHd)) return false;
    sfx('pop', { x: nghe(i), rate: 0.9 + h.duoc.size * 0.15 }); return h.duoc.size >= 3;
  }

  /* ---------- Trong trận ---------- */
  let luat = null, san = null, rung = 0, chuTo = null, hienBang = 0, man = 0, nhanhLuc = -9, trongSau = 0, phachT = 0, dang = false; const khen = ghe.map(() => ({ muc: 0, luc: -9 })), nhac = ghe.map(() => ({ chu: '', luc: -9 }));
  const hien = (s, loai, giay, size = 170, y = 250) => { chuTo = { s, loai, size, t: 0, giay, y }; }, day = (n) => { if (!calm()) rung = Math.max(rung, n); }, lac = () => { if (rung > 0.002) { cam.position.x += rand(-1, 1) * rung; cam.position.y += rand(-1, 1) * rung; } }, nhipChu = (dt) => { rung *= Math.exp(-7 * dt); if (chuTo && (chuTo.t += dt) > chuTo.giay) chuTo = null; }, veChu = (c) => { if (chuTo) chuLon(c, chuTo.s, { size: chuTo.size, loai: chuTo.loai, y: chuTo.y, k: Math.min(1, chuTo.t * 5) }); };
  /** Màn tối phủ cả khung để đổi nơi. */
  const phu = (c) => { if (man <= 0) return; c.save(); c.globalAlpha = kep(man); c.fillStyle = '#1a0610'; c.fillRect(-TRAN, -TRAN, W + TRAN * 2, H + TRAN * 2); c.restore(); }, toi = async (f) => { const D = calm() ? 0.08 : 0.22, chay = (tu, den) => new Promise((r) => { const T0 = performance.now(), b = setInterval(() => { const u = kep((performance.now() - T0) / D / 1000); man = tron(tu, den, u); if (u >= 1) { clearInterval(b); r(); } }, 16); }); await chay(0, 1); await f(); await ui.sleep(0.08); chay(1, 0); };
  function veBang(c) {
    const now = luat.t, cao = Math.max(...luat.ban.map((b) => b.diem)); nhanhHon(c, (now - nhanhLuc) / 1.6);
    luat.ban.forEach((b, i) => {
      const [x, y] = chieu(CHO[i], 0, 0.5), w = luat.toiDay(b), kh = khen[i], n = net[i], ho = laVd(i) && b.may;
      if (laDang(i) && !b.may) { const g = gocNguoi[i].g; if (g && w) bongKhop(c, x, 552, i, { goc: g, khuc: b.khuc ?? Array(8).fill(0), s: 60 }); }
      else if (b.may) { const h = b.tay; if (h && w && now >= h.tu && now - kh.luc > 0.35 && !(ghe[i].p.vd && kieu === 'dang')) { const u = (now - h.tu) / (h.den - h.tu); if (h.muc ? now - h.den < 0.5 : u < 1.35) neVe(c, x, y + 6, i, { hinh: h.muc ? w.hinh : NHAM[w.hinh], mau: w.hinh, u, xong: h.muc > 0 && u >= 1, t: now, s: 74 }); } }
      else if (n.p && w) { const cu = now - n.luc; if (n.kieu === 've' || cu < 0.5) neVe(c, x, y + 6, i, { p: n.p, mau: w.hinh, xong: n.kieu === 'dung', t: now, s: 74, mo: n.kieu === 've' ? 1 : kep((0.5 - cu) * 5) * (n.kieu === 'sai' ? 0.6 : 1) }); }
      khenRoi(c, x, y - 176, kh.muc, { k: (now - kh.luc) / 0.95, diem: kh.diem, lien: kh.lien, s: 0.8 }); if (ho) mayChoiHo(c, x, 588, { t, so: i + 1 }); else if (now - nhac[i].luc < 3.4) nhacRieng(c, x, laDang(i) ? 452 : 586, i, nhac[i].chu, { t });
    });
    c.save(); c.translate(0, (1 - em(hienBang)) * 130); luat.ban.forEach((b, i) => { oDiem(c, chieu(CHO[i], 0)[0] + 6, 672, i, { diem: b.diem, dan: cao > 0 && b.diem === cao, may: b.may, nay: 1 - kep((now - khen[i].luc) / 0.4), s: 0.92 }); }); c.restore(); veChu(c); phu(c);
  }
  const CHUYEN = {
    tuong({ k: n }) { san.tuong({ ...luat.tuong[n] }); },
    chot({ i, muc, k: n, len }) { san.chot(i, muc, n); const x = nghe(i), nv = nguoi(i) && !luat.ban[i].may; if (nv) { sfx('namCot', { x, vol: 0.45, rate: 0.9 + muc * 0.15 }); baoMot(i, 1); input.buzz(nguoi(i), 25 + muc * 12); } else if (!len) sfx('pop', { x, vol: 0.14 }); },
    sai({ i }) { const n = net[i]; n.kieu = 'sai'; n.luc = luat.t; baoMot(i, 2); input.buzz(nguoi(i), 50); sfx('hutCot', { x: nghe(i), vol: 0.35 }); },
    qua({ i, k: n, muc, diem, lien }) {
      san.qua(i, muc, n); khen[i] = { muc, diem, lien, luc: luat.t }; const x = nghe(i), nv = !!nguoi(i); sfx('whoosh', { x, vol: nv ? 0.6 : 0.2, rate: 0.95 + muc * 0.14 }); if (nv) { if (muc === 3) sfx('stars', { x, vol: 0.75, rate: 1 + Math.min(lien, 10) * 0.03 }); input.buzz(nguoi(i), 40 + muc * 25, lien > 1 && lien % 5 === 0 ? { fx: 'point', text: `Liền ${lien} lần!` } : undefined); } sau(i);
    },
    dam({ i, k: n }) { san.dam(i, n); khen[i] = { muc: 0, luc: luat.t }; const x = nghe(i), nv = !!nguoi(i); sfx('daVo', { x, vol: nv ? 0.8 : 0.25 }); bui.burst(CHO[i], 0, 0.5, DA, nv ? 16 : 9, 3.6, 0.13); if (nv) { day(0.05); input.buzz(nguoi(i), 160, { fx: 'hit' }); } sau(i); },
    nhac({ i, vi, khuc }) { if (luat.ban[i].may) return; const c = cachCua(i); nhac[i] = { luc: luat.t, chu: vi === 'khuc' ? `Nhìn lại ${TEN_KHUC[khuc]} nhé` : vi === 'nhac' ? { cham: 'Vẽ xong nhớ nhấc tay nhé', can: 'Vẽ xong nhớ nhả nút nhé', hinh: 'Vẽ xong nhớ tách tay nhé' }[c] : 'Nhìn cái lỗ rồi vẽ y vậy nhé' }; }, // đang rơi thì không đọc, chỉ hiện chữ
    nhanh() { nhanhLuc = luat.t; noi(CAU.nhanhHon, { can: true }); sfx('drum', { vol: 0.6 }); }, xong() {},
  };
  /** Qua một bức: nét cũ bỏ đi, điện thoại vẽ được hình mới. */
  function sau(i) { const n = net[i]; if (n.kieu !== 've') { n.p = null; n.o.moi(); } xoaNet(i); baoMot(i, 0); }
  /** Nét vẽ, động tác của từng bạn vào luật. Mất kết nối hay ra khỏi khung hình thì máy chơi hộ. */
  function dieuKhien(dt) {
    ghe.forEach((g, i) => {
      if (g.may) return; const p = g.p, vang = p.online === false, b = luat.ban[i]; if (b.may !== vang) { luat.thay(i, vang); net[i].p = null; if (vang) { sfx('lost'); if (p.vd) noi(CAU.mayHo, { can: true }); } else but[i]?.sach(); } if (vang) return;
      if (laDang(i)) { luat.dang(i, docGoc(i)); return; } const cach = b.cach, w = luat.toiDay(b), e = but[i].doc(dt), n = net[i]; if (!w) return;
      const xet = (cac, ket) => { const r = totNhat(cac, w.hinh, cach), khoa = b.chot; luat.ve(i, r.p); if (!ket) return r; const m = luat.nhac(i, r.p); if (m != null && !khoa) { n.o.moi(); n.p = n.o.dat(r.p, 1); n.kieu = m ? 'dung' : 'sai'; n.luc = luat.t; } return r; };
      for (const cac of e.xong) xet(cac, true); if (!e.ve) { if (n.kieu === 've') { n.p = null; n.o.moi(); } return; } if (n.kieu !== 've' && b.chot) return; /* đúng rồi thì nét vàng được sáng hết, không vẽ đè */ const r = xet(e.ve, false); if (n.kieu !== 've') { n.o.moi(); n.kieu = 've'; } n.p = n.o.dat(r.m > 0 ? r.p : e.ve[0], dt); if (cach === 'hinh' && r.m > 0 && e.dung > TAY.dung) { xet(e.ve, true); xoaNet(i); }
    });
  }
  /** Trống dồn theo tường: tường càng sát nhau thì trống càng nhanh. */
  function goTrong(dt) { const w = luat.toiGan; if (!w || luat.xong) return; const nhip = kep(w.cach / 4, 0.37, 1.4); if ((phachT -= dt) > 0 || w.k < 4) return; phachT = nhip; sfx((trongSau = (trongSau + 1) % 4) === 1 ? 'drum' : 'rim', { vol: 0.16 + 0.16 * kep((5 - w.cach) / 3.5) }); }
  const xoayNguoi = (i) => { const b = luat.ban[i], w = luat.toiDay(b); return laDang(i) && !b.may && w?.dang === 'lunge' && b.khuc?.slice(4).every(Boolean) ? (w.lat ? -38 : 38) : 0; };
  const dienRoi = (dt) => { canh.toc = san.tocDo(); chung(dt); san.tick(dt, t, { now: luat.t, goc: ghe.map((g, i) => (laDang(i) && !luat.ban[i].may ? gocNguoi[i].g : null)), xoay: ghe.map((_, i) => xoayNguoi(i)) }); };

  async function choi(muc) {
    boAnh(); G.vd?.don(); if (sk) { ban[F].removeFromParent(); free(sk); sk = null; } moBut(); const lo = ghe.map((_, i) => (laDang(i) ? 'dang' : 'hinh')); canh.san(); luat = new AmPhu({ ban: ghe.map((g, i) => ({ may: g.may, cach: cachCua(i), rieng: laDang(i) ? hoc[i].rieng : null })), muc, luot: nho.luot }); san = atDetail(v, () => makeSanRoi(v, { ban, kieu: lo, canh: false })); san.san(luat.tuong); san.visible = false; root.add(san);
    // cổng âm phủ: lướt qua mặt từng bạn, lùi ra, đếm 3 2 1 rồi cùng nhảy
    ghe.forEach((g, i) => baoMot(i, 3)); toiNoi('cong'); ban.forEach((b, i) => { root.add(b); b.scale.setScalar(1.25); b.position.set(...DUNG[i]); b.rotation.set(0, 0, 0); }); music('arena'); ambient(['drip', 'spooky']); let d = 0, ai = -1, nhay = null; const LAU = 0.9, DI = DUNG.map(([x, y, z]) => ({ tu: [x + 0.5, y + 1.9, z + 7], toi: [x + 0.35, y + 1.25, z] })).concat({ tu: NHIN_CONG.pos, toi: NHIN_CONG.look });
    khung.dat((c) => { if (d < 3.9) { const i = Math.min(3, Math.floor(d)), u = d - i; c.globalAlpha = kep(Math.min(u, 1 - u) * 7); ruyBang(c, 640, 624, 400, 88, ghe[i].ten, { mau: CHO_NGOI[i].color }); c.globalAlpha = 1; } veChu(c); phu(c); });
    M.man = { tick(dt) {
      chung(dt); nhipChu(dt); d = Math.min(5, d + dt / LAU); const i = Math.floor(d); if (i < 4 && i !== ai) { ai = i; voice(ghe[i].id, { vol: 0.8, x: nghe(i) }); sfx('swipe', { vol: 0.5 }); } if (nhay != null) nhay += dt;
      ban.forEach((b, n) => { const [x, y, z] = DUNG[n], u = nhay == null ? 0 : (nhay - n * 0.07) / 1.05; b.visible = u < 1; if (u <= 0) { b.position.set(x, y, z); b.dien(dt, { viec: 'dung' }); return; } const e = kep((u - 0.2) / 0.8), len = kep(u / 0.2); b.position.set(x * (1 - e * 0.45), y + 1.05 * len + Math.sin(kep(e * 1.6) * Math.PI) * 1.5 - Math.max(0, e - 0.5) * 11, z + (1.5 - z) * e); b.dien(dt, { viec: 'nhay', u }); });
    }, cam() { const i = Math.min(3, Math.floor(d)), u = em(i === 3 ? kep((d - 3.75) / 1.2) : kep((d - i - 0.72) / 0.28)), A = DI[i], B = DI[i + 1]; cam.fov = i === 3 ? tron(27, NHIN_CONG.fov, u) : 27; cam.position.set(...A.tu.map((a, n) => tron(a, B.tu[n], u))); cam.lookAt(...A.toi.map((a, n) => tron(a, B.toi[n], u))); lac(); khung.ong(cam); } };
    await ui.sleep(LAU * 5); ui.canPause = true; for (const [so, c] of [['3', 'ba'], ['2', 'hai'], ['1', 'mot']]) { hien(so, 'dem', 0.72, 190, 170); noi(CAU[c]); sfx('count'); sfx('drum', { vol: 0.6 }); await ui.sleep(0.78); }
    hien('Nhảy!', 'dau', 0.95, 150, 196); noi(CAU.nhay); sfx('go'); nhay = 0; ghe.forEach((g, i) => { input.buzz(nguoi(i), 90); sfx('jump', { x: nghe(i), vol: 0.4 }); }); await ui.sleep(0.75); sfx('fall', { vol: 0.8 }); await ui.sleep(0.3);
    // lòng hố
    let s = 0, het; const vaoHo = () => { toiNoi('ho'); san.visible = true; ban.forEach((b, i) => { san.add(b); b.visible = true; b.scale.setScalar(CO); b.position.set(CHO[i], 0, 0); }); ghe.forEach((g, i) => { but[i]?.sach(); xoaNet(i); baoMot(i, 0); }); khung.dat(veBang); M.man = { tick(dt) {
      s += dt; nhipChu(dt); hienBang = Math.min(1, hienBang + dt * 3); if (dang) { dieuKhien(dt); if ((baoLuc -= dt) < 0) { baoLuc = 2; ghe.forEach((g, i) => { if (!luat.ban[i].chot) baoMot(i, 0); }); } luat.toi(luat.t + dt); for (const e of luat.lay()) CHUYEN[e.t]?.(e); goTrong(dt); if (luat.xong) { dang = false; het(); } } dienRoi(dt);
    }, cam() { nhin(NHIN); cam.fov = tron(58, NHIN.fov, em(kep(s / 1.1))); lac(); khung.ong(cam); } }; };
    await toi(vaoHo); const cho = new Promise((r) => { het = r; }); dang = true; M.dang = true; trongTran(true); hien('Bắt đầu!', 'dau', 0.9, 150); noi(CAU.batDau); sfx('whooshIn'); await cho; M.dang = false; trongTran(false); ghe.forEach((g, i) => baoMot(i, 3)); nho.luot++;
    await an(); ui.canPause = false; return luat.hang();
  }
  /** Xuống tới đáy: cả bốn bạn đáp lên bệ đá, rồi máy quay tới gần bạn thắng. */
  async function an() {
    const hang = luat.hang(), nhat = hang.filter((h) => h.hang === 1).map((h) => h.i), mot = nhat.length === 1; let s = 0, gan = null, dap = [0, 0, 0, 0];
    const oD = (c) => { const cao = Math.max(...luat.ban.map((b) => b.diem)); if (gan == null) luat.ban.forEach((b, i) => { oDiem(c, chieu(BE[i], 0, 1.4)[0], 654, i, { diem: b.diem, dan: b.diem === cao, xong: false, may: b.may }); }); else if (mot) ruyBang(c, 640, 622, 640, 104, `${ghe[nhat[0]].ten} thắng!`, { mau: ghe[nhat[0]].color }); veChu(c); phu(c); };
    await toi(() => { toiNoi('day'); san.visible = false; khen.forEach((e) => { e.luc = -9; }); ban.forEach((b) => { root.add(b); b.scale.setScalar(1.5); b.visible = true; }); khung.dat(oD); M.man = { tick(dt) {
      s += dt; if (gan != null) gan += dt; chung(dt); nhipChu(dt); ban.forEach((b, i) => { const u = (s - 0.1 - i * 0.09) / 0.5, z = i % 3 ? -0.5 : 0.25; if (u < 1) { b.position.set(BE[i], 1.6 + (1 - Math.max(0, u)) * 8, z); b.dien(dt, { viec: 'roi' }); return; } if (!dap[i]) { dap[i] = 1; day(0.05); sfx('land', { x: nghe(i) }); vong.go(BE[i], 0.2, z, '#ffe27a', 1.5, 0.45); bui.burst(BE[i], 0.3, z + 0.3, DA, 8, 3, 0.1); } b.position.set(BE[i], 0.2, z); b.dien(dt, { viec: nhat.includes(i) ? 'thang' : 'thua' }); }); if (gan != null && Math.random() < dt * 26) bui.one((mot ? BE[nhat[0]] : 0) + rand(-3, 3), 6, rand(-1.4, 1.6), rand(-0.6, 0.6), -1, 0, GIAY[Math.floor(rand(6))], 0.1, 2.4, 1.2);
    }, cam() { nhin(NHIN_DAY); if (gan != null && mot) { const u = em(kep(gan / 1.1)), X = BE[nhat[0]], B = [X * 0.92, 3.2, 10.5], L = [X, 1.7, 0]; cam.fov = tron(NHIN_DAY.fov, 27, u); cam.position.set(...NHIN_DAY.pos.map((a, n) => tron(a, B[n], u))); cam.lookAt(...NHIN_DAY.look.map((a, n) => tron(a, L[n], u))); } lac(); khung.ong(cam); } }; });
    await ui.sleep(0.75); hien('Kết thúc!', 'ket', 1.7, 120, 130); noi(CAU.ketThuc, { ngay: true }); sfx('bell'); sfx('drum'); await ui.sleep(2.1);
    gan = 0; music('win'); ambient([]); sfx('win'); if (!mot) { hien('Hòa nhau!', 'dau', 2.2, 150, 170); noi(CAU.hoa); } nhat.forEach((i) => { bui.burst(BE[i], 0.8, 0.6, GIAY, 24, 5, 0.13); vong.go(BE[i], 0.2, 0, '#ffe27a', 2.4, 0.6); input.buzz(nguoi(i), 400, { fx: 'win' }); }); await ui.sleep(1); voice(ghe[nhat[0]].id, { vol: 1.1 }); await ui.sleep(2.2);
  }

  const conDt = ghe.some((g, i) => !g.may && !laVd(i) && cachCua(i) === 'cham'), G = {
    choi, chonVd: coVd ? chonVd : null, get luat() { return luat; }, get kieu() { return kieu; }, get mau() { return q; }, coMay: ghe.some((g) => g.may), hoc,
    pad: { kind: 'stick', ve: 1, a: '', b: '', hint: '' }, bao: () => ghe.forEach((g, i) => baoMot(i, 0)), lau: 40,
    the: { tick(dt) { canh.toc = 20; chung(dt); if (!anh) return; anh.tam.tick(t); anh.b.dien(dt, viecDang('chuX')); anh.rotation.set(0, Math.sin(t * 1.1) * 0.13 - 0.1, Math.sin(t * 1.6) * 0.04); }, cam() { cam.fov = 42; cam.position.set(0.5, 0.6, 7.2); cam.lookAt(0, 0.02, 0); khung.ong(cam, 0, 74); } },
    hd: { tick: nhipMau, cam() { camHd(O_HD); }, ve(c, o) { giayVe(c, { ...o, t: tHd, so: F }); veThem(c, O_HD); } }, loi: ['hdLo', conDt ? 'hdVe' : 'hdVeCan', ...(conDt ? ['hdNhac'] : [])], thu, vd: null,
    dong() { dang = false; G.vd?.don(); boAnh(); free(root); ban.forEach(free); canh.toc = 12; if (noiO === 'cong') toiNoi('ho'); let s = 0; M.man = { tick(dt) { s += dt; canh.tick(dt, t + s); }, cam() { nhin(noiO === 'day' ? NHIN_DAY : NHIN); khung.ong(cam); } }; },
  };
  /** Vận động: bạn mẫu làm theo kiểu đã chọn. */
  function vanDong() {
    const hd = HD[kieu], to = makeToMau(hd, { buocNao, oThe, O_MAU }); let bo = false; const nhacNho = ghe.some((g, i) => !g.may && !laVd(i)) ? (kieu === 'dang' ? 'Bạn cầm điện thoại thì vẽ thử một chữ L' : 'Bạn cầm điện thoại thì lấy một ngón tay vẽ theo cái lỗ') : hd.nho;
    return { kieu, bang: hd, xa: kieu === 'dang', get t() { return tHd; }, thu, hd: {
      tick(dt) { to.tick(dt, tHd); nhipMau(dt); }, cam() { camHd(O_CHOI); }, ve3d() { const R = stage.renderer; R.setViewport(0, 0, innerWidth, innerHeight); this.cam(); R.render(scene, cam); to.ve(R, (o) => khung.o(o)); R.setViewport(0, 0, innerWidth, innerHeight); },
      ve(c, o) { giayVanDong(c, hd, { ...o, t: tHd, ai: [0, 1, 2, 3], nho: nhacNho }); veThem(c, O_CHOI); },
    }, don() { if (!bo) { bo = true; free(to.scene); } } };
  }
  return G;
}
