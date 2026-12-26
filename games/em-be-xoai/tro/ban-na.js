// Trò 2, Bắn ná lên ngôi vua: phần hình, tiếng, tay cầm. Luật nằm ở ban-na-luat.js.
import { THREE, Puffs, Rings, clamp, rand } from '../../../shared/stage.js';
import { atDetail, free } from '../../../shared/art/ve.js';
import { CHO_NGOI } from '../../../shared/art/trung-da.js';
import { CHO_NA, MAT_NUOC, makeNa } from '../../../shared/art/na-ban.js';
import { NANG, NHIN, makeBoHo, makeCanhHo } from '../../../shared/art/ho-thac.js';
import { chuLon, ruyBang } from '../../../shared/art/bang-tay-du.js';
import { LUC_BAM, VONG, dongHo, giayHuongDan, luot as veLuot, oGio, thanhDiemHet } from '../../../shared/art/bang-ban-na.js';
import { makeToMau } from '../../../shared/art/nguoi-mau.js';
import { HD, O_CHOI, O_MAU, buocNao, giayVanDong, mayChoiHo, oThe } from '../../../shared/art/bang-van-dong.js';
import { tronBo } from '../../../shared/art/trang-phuc.js';
import { versionMac } from '../../../shared/who.js';
import { sfx, voice, music, ambient } from '../../../shared/audio.js';
import { CAU, noi, trongTran } from '../../../shared/doc.js';
import { calm } from '../../../shared/fx.js';
import { BanNa, SO } from './ban-na-luat.js';

/** Nền riêng của trò: hồ dưới chân thác. */
export const nen = { ten: 'ho', nang: NANG, duyet: (art) => art.ho?.['ho-thac'], tao(v) { const root = new THREE.Group(), [ho, canh] = atDetail(v, () => [makeBoHo(v), makeCanhHo(v)]); root.add(ho, canh); return { root, tick(dt, t) { ho.tick(dt, t); canh.tick(dt, t); } }; } };
const GIAY = ['#ffd640', '#ff7ab0', '#6fd0ff', '#8fe06a', '#ffffff', '#ff7a5a'], NUOC = ['#ffffff', '#dff8ff', '#9fe3f2'], CO = ['#ffffff', '#fff0b8', '#8fc65a', '#6fa94f'], LOE = 0.35, PHICH = 0.94; // LOE: từ lúc bấm tới lúc ná bật; PHICH: từ lúc muộn tới lúc chạm nước
const nhin = (cam, k = 1, x = 0) => { const [X, y, z] = NHIN.pos; cam.fov = NHIN.fov; cam.position.set(X + x, y, z * k); cam.lookAt(...NHIN.look); }, em = (u) => u * u * (3 - 2 * u), tron = (a, b, u) => a + (b - a) * u;

export function tao(M) {
  const { stage, khung, nen: canh, ghe, v, input, ui } = M, { scene, camera: cam } = stage, root = new THREE.Group(), bui = new Puffs(260), vong = new Rings(12); scene.add(root); root.add(bui, vong);
  const na = atDetail(v, () => ghe.map((g, i) => makeNa(v, { so: i, id: g.id, hv: g.hv, bo: g.bo, color: g.color }))); root.add(...na);
  // hình đại diện của trò là Xoài mặc đồ Tôn Ngộ Không (anh chọn 25/12), nên thẻ trò chơi luôn có Xoài ngồi ná giữa, không theo bạn đang chơi
  let mau = atDetail(v, () => makeNa(v, { so: 1, id: 'xoai', hv: versionMac('xoai'), bo: tronBo('nk'), color: CHO_NGOI[0].color })); root.add(mau); na.forEach((n, i) => { n.visible = i !== 1; n.den('trong', 9); }); const boMau = () => { if (mau) { free(mau); mau = null; } };
  let t = 0, tHd = 0, luat = null, rung = 0, chuTo = null, bang = null, hen = [], hienBang = 0, doTre = 0, baoLuc = 0; const nghe = (i) => CHO_NA[i].x / 6, day = (n) => { if (!calm()) rung = Math.max(rung, n); }, nguoi = (i) => (ghe[i].may ? null : ghe[i].p);
  /** Làm `f` sau `s` giây của trò: tạm dừng thì cũng dừng theo. */
  const sau = (s, f) => hen.push({ s, f });
  const chung = (dt) => { t += dt; canh.tick(dt, t); bui.update(dt); vong.update(dt); rung *= Math.exp(-6 * dt); const l = hen; hen = []; for (const h of l) if ((h.s -= dt) > 0) hen.push(h); else h.f(); if ((doTre -= dt) < 0) { doTre = 0.8; input.doTre(); } if (chuTo && (chuTo.t += dt) > chuTo.giay) chuTo = null; };
  const lac = () => { if (rung > 0.002) { cam.position.x += rand(-1, 1) * rung; cam.position.y += rand(-1, 1) * rung; } };

  const G = {
    pad: { kind: 'tap', nut: 'thut', a: 'NHẤC', b: '', hint: 'Bấm khi đồng hồ sắp về 0' },
    the: { tick(dt) { chung(dt); for (const n of [mau, ...na]) n?.tick(dt, 0.3); }, cam() { cam.fov = 40; cam.position.set(-1.1, 2.6, 9.6); cam.lookAt(-1.1, 1, 0); khung.ong(cam); } },
    /** Cảnh mẫu trong ô bên phải tờ giấy: một bạn nhấc cây thụt sát số 0. */
    hd: {
      tick(dt) { boMau(); chung(dt); tHd += dt; const q = tHd % VONG; na.forEach((n, i) => { n.visible = i === 1; }); if (q < LUC_BAM) na[1].den('keo'); else na[1].den('bay', q - LUC_BAM); na[1].tick(dt, Math.min(1, q / LUC_BAM)); },
      cam() { cam.fov = 58; cam.position.set(-1.1, 2.6, 13.2); cam.lookAt(-1.1, 2.1, 0); khung.ong(cam, -226, 57); },
      ve: (c, o) => giayHuongDan(c, { ...o, t: tHd }),
    },
    /** Chơi bằng vận động: bạn mẫu co rồi vươn, cây thụt bật theo. Ai cũng vươn thử một cái là xong. */
    vd: ghe.some((g) => g.p.vd) ? vanDong() : null,
    /** Câu đọc cho tờ hướng dẫn chơi bằng điện thoại. */
    loi: ['hdNa', 'thuNa'],
    /** Hướng dẫn: bấm thử một cái là xong. */
    thu: (p) => p.aHit,
    choi, get luat() { return luat; }, na,
    dong() { free(root); let s = 0; M.man = { tick(dt) { s += dt; canh.tick(dt, t + s); }, cam() { nhin(cam, 1, Math.sin(s * 0.2) * 0.5); khung.ong(cam); } }; },
  };

  function vanDong() {
    const to = makeToMau(HD.na, { buocNao, oThe, O_MAU }); let ms = 0, bay = -1;
    return { kieu: 'na', bang: HD.na, get t() { return tHd; }, hd: {
      tick(dt) { boMau(); chung(dt); tHd += dt; const { b, u } = to.tick(dt, tHd), co = b.viec === 'co'; na.forEach((n, i) => { n.visible = i === 1; }); ms = co ? (b.s - u) * 1000 + 4 : 4; bay = co ? -1 : u; if (co) na[1].den('keo'); else na[1].den('bay', u); na[1].tick(dt, co ? u / b.s : 1); },
      cam() { cam.fov = 58; cam.position.set(-1.1, 2.6, 13.2); cam.lookAt(-1.1, 2.1, 0); khung.ong(cam, 640 - O_CHOI.x - O_CHOI.w / 2, 360 - O_CHOI.y - O_CHOI.h / 2); },
      ve3d() { const R = stage.renderer; R.setViewport(0, 0, innerWidth, innerHeight); this.cam(); R.render(scene, cam); to.ve(R, (o) => khung.o(o)); R.setViewport(0, 0, innerWidth, innerHeight); },
      ve(c, o) { giayVanDong(c, HD.na, { ...o, t: tHd, den: false }); const X = O_CHOI.x + O_CHOI.w / 2; dongHo(c, ms, { x: X, y: O_CHOI.y + 48, size: 56 }); if (bay > 0.6) chuLon(c, '+4124', { x: X, y: O_CHOI.y + 110, size: 34, k: clamp((bay - 0.6) * 5, 0, 1) }); },
    }, thu: (p) => p.aHit, don() { free(to.scene); } };
  }

  /* ---------- Các bảng ---------- */
  const hien = (s, loai, giay, size = 170) => { chuTo = { s, loai, size, t: 0, giay }; };
  /** Báo cho từng điện thoại: chỗ ngồi và nút còn bấm được không. */
  const bao = () => { baoLuc = 2; ghe.forEach((g, i) => { if (!g.may) M.tim(g.p, i + 1, luat.nguoi[i].o === 'keo' ? 1 : 0, false); }); };
  function veBang(c) {
    const T = luat.t, k = bang ? clamp((T - SO.diem) * 2.5, 0, 1) : 0, chay = bang ? clamp((T - SO.diem - 0.35) / 0.7, 0, 1) : 1;
    if (T < SO.chay - 0.12 && !luat.xong) veLuot(c, luat.n, SO.luot, { k: Math.min(1, (T - SO.dau) * 4) }); else if (hienBang > 0.5 && !luat.xong) dongHo(c, clamp(-T, 0, -SO.chay) * 1000);
    if (T >= SO.gio && !luat.xong) { const nhat = luat.nhat; luat.nguoi.forEach((e, i) => { const h = Math.min(1, (T - SO.gio - i * 0.1) * 6); if (h <= 0) return; c.save(); c.globalAlpha = h; c.translate(0, (1 - h) * 24); oGio(c, i, { ms: e.ms, diem: bang ? bang[i].cong : 0, nhat: nhat.includes(i), kd: k }); c.restore(); }); }
    const ds = luat.nguoi.map((e, i) => (bang ? Math.round(tron(bang[i].cu, bang[i].tong, em(chay))) : e.tong)), top = Math.max(...ds), dan = top > 0 && ds.filter((d) => d === top).length === 1;
    c.save(); c.translate(0, (1 - hienBang) * 130); thanhDiemHet(c, { ds: ds.map((d, i) => ({ diem: d, dan: dan && d === top, nay: bang && chay > 0 && chay < 1 && bang[i].cong ? chay : 0 })) }); c.restore();
    ghe.forEach((g, i) => { if (g.p.vd && luat.nguoi[i].may && !luat.xong) mayChoiHo(c, 209 + i * 292, 588, { t, so: i + 1 }); });
    if (chuTo) chuLon(c, chuTo.s, { size: chuTo.size, loai: chuTo.loai, k: Math.min(1, chuTo.t * 5) });
  }

  /* ---------- Chuyện xảy ra trong trận ---------- */
  let dauCu = null; const CHUYEN = {
    luot() { /* đồng hồ chạy thì im, chỉ nói ở đầu lượt */ noi(luat.n >= SO.luot ? CAU.luotCuoi : `Lượt ${luat.n}!`, { can: true }); bang = null; na.forEach((n) => n.den('keo')); sfx('keoNa'); sfx('swipe', { vol: 0.6 }); bao(); },
    chay() { sfx('drum', { vol: 0.5 }); },
    giay(e) { sfx(e.con > 3 ? 'tick' : 'count', { vol: e.con > 3 ? 1 : 0.55, rate: e.con > 3 ? 1 : 1 + (3 - e.con) * 0.08 }); },
    khong() { sfx('go', { vol: 0.55 }); },
    bam(e) {
      const i = e.i, x = nghe(i), [X, Z] = CHO_NA[i].cam; na[i].den('bay'); sfx('thutBat', { x }); bui.burst(X, 0.15, Z, CO, 14, 3.2, 0.1); vong.go(X, 0.05, Z, ghe[i].color, 1.5, 0.4); input.buzz(nguoi(i), 60); bao();
      sau(LOE, () => { sfx('naBat', { x }); voice(ghe[i].id, { x, vol: 0.8, rate: 1.12 }); day(0.05); input.buzz(nguoi(i), 110); bui.burst(CHO_NA[i].x, 1.6, 0.6, ['#ffffff', '#ffe9a8'], 10, 4, 0.1); });
    },
    muon(e) { const i = e.i, x = nghe(i); na[i].den('muon'); sfx('thutBat', { x, vol: 0.6, rate: 0.8 }); input.buzz(nguoi(i), 220, { fx: 'hit' }); bao(); sau(PHICH, () => { sfx('tom', { x, vol: 0.6, rate: 1.15 }); sfx('bad', { x, vol: 0.6 }); bui.burst(CHO_NA[i].x + 0.1, MAT_NUOC + 0.2, -1.95, NUOC, 12, 2.6, 0.1); }); },
    roi(e) { na[e.i].den('roi'); sfx('fall', { x: nghe(e.i), vol: 0.7 }); },
    tom(e) { const x = nghe(e.i); sfx('tom', { x }); day(0.05); input.buzz(nguoi(e.i), 70); sau(0.6, () => voice(ghe[e.i].id, { x, vol: 0.45 })); },
    gio() { [0, 1, 2, 3].forEach((i) => sau(0.01 + i * 0.1, () => sfx('row', { x: nghe(i), rate: 1 + i * 0.08 }))); },
    diem(e) {
      bang = e.ds; const nhat = luat.nhat; sfx('plus'); sau(0.35, () => { for (let k = 0; k < 6; k++) sau(k * 0.11, () => sfx('tally')); }); if (nhat.length) { sfx('stars', { x: nghe(nhat[0]) }); for (const i of nhat) voice(ghe[i].id, { x: nghe(i), vol: 0.8 }); }
      for (const d of e.ds) if (d.cong) input.buzz(nguoi(d.i), 60, { fx: 'point', text: `+${d.cong}` }); const top = Math.max(...e.ds.map((d) => d.tong)), l = e.ds.filter((d) => d.tong === top), dau = l.length === 1 ? l[0].i : null; if (dau != null && dau !== dauCu) sau(1.05, () => sfx('crown', { x: nghe(dau) })); dauCu = dau;
    },
    xong() {},
  };

  /* ---------- Cả trận ---------- */
  async function choi(muc) {
    boMau(); G.vd?.don(); t = 0; hen = []; na.forEach((n) => { n.visible = true; n.den('keo'); }); music('arena'); ambient(['breeze', 'bird']);
    // lướt qua từng mặt rồi lùi ra góc nhìn lúc chơi
    const DI = [...CHO_NA.map(({ cam: [x, z], cao }) => ({ tu: [x * 0.86, 1.75, z + 4.3], toi: [x, cao ? 1.3 : 1.2, z - 0.6] })), { tu: NHIN.pos, toi: NHIN.look }], LAU = 0.95; let k = 0, ai = -1;
    khung.dat((c) => { if (k < 3.9) { const i = Math.min(3, Math.floor(k)), u = k - i; c.globalAlpha = Math.min(1, Math.min(u, 1 - u) * 7); ruyBang(c, 640, 624, 400, 88, ghe[i].ten, { mau: CHO_NGOI[i].color }); c.globalAlpha = 1; } });
    M.man = { tick(dt) { chung(dt); k = Math.min(5, k + dt / LAU); const i = Math.floor(k); if (i < 4 && i !== ai) { ai = i; voice(ghe[i].id, { vol: 0.8, x: nghe(i) }); sfx('swipe', { vol: 0.5 }); } na.forEach((n) => n.tick(dt, 0.2)); }, cam() { const i = Math.min(3, Math.floor(k)), u = i === 3 ? clamp((k - 3.75) / 1.2, 0, 1) : clamp((k - i - 0.72) / 0.28, 0, 1), s = em(u), A = DI[i], B = DI[i + 1]; cam.fov = i === 3 ? tron(34, NHIN.fov, s) : 34; cam.position.set(...A.tu.map((q, n) => tron(q, B.tu[n], s))); cam.lookAt(...A.toi.map((q, n) => tron(q, B.toi[n], s))); khung.ong(cam); } };
    await ui.sleep(LAU * 5);
    luat = new BanNa({ ban: ghe.map((g) => ({ may: g.may })), muc }); let dang = true, het; M.dang = true; trongTran(true); ui.canPause = true; khung.dat(veBang);
    M.man = { tick(dt) {
      if (dang) {
        const nay = luat.t + dt, luc = performance.now(); // nay: đồng hồ của trận ở đúng khung hình này; ngón tay chạm trước đó bao lâu thì lùi lại bấy nhiêu
        ghe.forEach((g, i) => { if (g.may) return; const vang = g.p.online === false; if (luat.nguoi[i].may !== vang) { luat.thay(i, vang); if (vang) sfx('lost'); } if (!vang && g.p.aHit) luat.bam(i, nay - Math.max(0, luc - (g.p.anAt ?? luc)) / 1000); });
        luat.buoc(dt); for (const e of luat.lay()) CHUYEN[e.t]?.(e); if ((baoLuc -= dt) < 0) bao(); if (luat.xong) { dang = false; het(); }
      }
      chung(dt); hienBang = Math.min(1, hienBang + dt * 3); const gap = clamp(1 + luat.t / -SO.chay, 0, 1); na.forEach((n) => n.tick(dt, gap));
    }, cam() { nhin(cam); lac(); khung.ong(cam); } };
    await new Promise((r) => { het = r; }); M.dang = false; trongTran(false); const hang = luat.hang(), nhat = hang.filter((h) => h.hang === 1); hien('Kết thúc!', 'ket', 1.7, 170); noi(CAU.ketThuc); sfx('bell'); sfx('drum'); await ui.sleep(1.75); if (nhat.length === 1) await an(nhat[0].i); else { hien('Hòa nhau!', 'dau', 1.6, 160); noi(CAU.hoa); sfx('win'); await ui.sleep(1.7); }
    ui.canPause = false; return hang;
  }
  /** Bạn thắng phóng từ dưới hồ lên, vượt qua hàng ná, đáp xuống bãi cỏ mặc nguyên bộ đồ. */
  async function an(i) {
    const g = ghe[i], h = g.h, T = [na[i].hero.getWorldPosition(new THREE.Vector3()).x, MAT_NUOC - 0.4, -3], D = [0, 0, 3.9], BAY = 0.95; music('win'); ambient([]); na[i].den('trong', 9); h.position.set(...T); h.rotation.set(0, 0, 0); h.scale.setScalar(1.2); h.visible = false; root.add(h); let s = 0, dap = false, moc = false; khung.dat(null);
    M.man = { tick(dt) {
      chung(dt); s += dt; na.forEach((n) => n.tick(dt, 0)); const u = clamp((s - 0.45) / BAY, 0, 1);
      if (u > 0 && !moc) { moc = true; h.visible = true; sfx('tom', { x: nghe(i) }); sfx('naBat', { x: nghe(i), vol: 0.6 }); bui.burst(T[0], 0, T[2], NUOC, 34, 6, 0.15); }
      h.position.set(tron(T[0], D[0], u), tron(T[1], D[1], u) + Math.sin(u * Math.PI) * 4.6, tron(T[2], D[2], u)); h.rotation.x = u < 1 ? u * Math.PI * 2 : 0; if (u > 0 && u < 1 && Math.random() < dt * 40) bui.one(h.position.x, h.position.y, h.position.z, rand(-0.6, 0.6), -1, 0, NUOC[1], 0.09, 0.7, 6);
      if (u >= 1 && !dap) { dap = true; day(0.14); sfx('land'); sfx('win'); bui.burst(D[0], 0.1, D[2], [g.color, '#ffd640', ...CO], 34, 5, 0.14); vong.go(D[0], 0.06, D[2], '#ffe27a', 3.6, 0.7); input.buzz(nguoi(i), 400, { fx: 'win' }); }
      const sd = Math.max(0, s - 0.45 - BAY), nhay = sd > 0.25 ? Math.abs(Math.sin((sd - 0.25) * 5.2)) * 0.38 * Math.max(0, 1 - sd / 3.4) : 0; if (dap) h.position.y = nhay; h.pose(dt, { cheer: dap, air: u < 1 || nhay > 0.05 }); h.mood?.('vui'); if (dap && Math.random() < dt * 26) bui.one(rand(-3, 3), 5, D[2] + rand(-2, 1.5), rand(-0.6, 0.6), -1, 0, GIAY[Math.floor(rand(6))], 0.09, 2.4, 1.2);
    }, cam() { const u = em(clamp((s - 0.55) / 1.1, 0, 1)), B = [0.5, 2.3, 11.6], L = [0, 1.42, 3.9]; cam.fov = NHIN.fov; cam.position.set(...NHIN.pos.map((q, n) => tron(q, B[n], u))); cam.lookAt(...NHIN.look.map((q, n) => tron(q, L[n], u))); lac(); khung.ong(cam); } };
    await ui.sleep(0.45 + BAY + 0.3); voice(g.id, { vol: 1.1 }); khung.dat((c) => { ruyBang(c, 640, 622, 640, 104, `${g.ten} thắng!`, { mau: g.color }); return false; }); await ui.sleep(2.9); h.removeFromParent(); h.scale.setScalar(1); h.position.set(0, 0, 0);
  }
  return G;
}
