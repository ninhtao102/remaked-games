// Trò 1, Chui ra từ trứng đá: phần hình, tiếng, tay cầm. Luật nằm ở trung-da-luat.js.
import { THREE, Puffs, Rings, damp, clamp, rand } from '../../../shared/stage.js';
import { atDetail, free } from '../../../shared/art/ve.js';
import { CHO_NGOI, makeTrung, makeManh, makeBong, makeCot, makeBay } from '../../../shared/art/trung-da.js';
import { NHIN } from '../../../shared/art/vach-nui.js';
import { mep } from '../../../shared/art/mep.js';
import { lanMau, makeMuiTen, nhinLan } from '../../../shared/art/mui-ten.js';
import { makeToMau } from '../../../shared/art/nguoi-mau.js';
import { HD, O_CHOI, O_MAU, buocNao, giayVanDong, mayChoiHo, oThe } from '../../../shared/art/bang-van-dong.js';
import { chuLon, giayHuongDan, thanhTimHet, ruyBang } from '../../../shared/art/bang-tay-du.js';
import { sfx, voice, music, ambient } from '../../../shared/audio.js';
import { CAU, CO_TEN, noi, trongTran } from '../../../shared/doc.js';
import { calm } from '../../../shared/fx.js';
import { TrungDa, SO, CHO } from './trung-da-luat.js';

const CAO = 1.02, DA = ['#c9b8a0', '#a89a8a', '#8d8278', '#e6dcc4'], GIAY = ['#ffd640', '#ff7ab0', '#6fd0ff', '#8fe06a', '#ffffff', '#ff7a5a'];
const nhin = (cam, k = 1) => { const [x, y, z] = NHIN.pos; cam.fov = NHIN.fov; cam.position.set(x, y * k, z * k); cam.lookAt(...NHIN.look); };

export function tao(M) {
  const { stage, khung, nen, ghe, v, input, ui } = M, { scene, camera: cam } = stage, root = new THREE.Group(), bui = new Puffs(260), vong = new Rings(12), Q = new THREE.Quaternion(), U = new THREE.Quaternion(), E = new THREE.Euler(), AX = new THREE.Vector3(), P = new THREE.Vector3();
  scene.add(root); root.add(bui, vong); nen.vach.lai();
  const { trung, bong, cot, chim } = atDetail(v, () => ({ trung: ghe.map((g, i) => makeTrung(v, { id: g.id, hv: g.hv, bo: g.bo, color: g.color, label: i + 1 })), bong: ghe.map((g) => makeBong(v, { color: g.color })), cot: ghe.map((g) => makeCot(v, { color: g.color })), chim: ['chim', 'dua', 'chim', 'dua'].map((l) => Object.assign(makeBay(l, v), { loai: l })) }));
  trung.forEach((o, i) => { o.position.set(CHO[i][0], CAO, CHO[i][1]); root.add(o); }); for (const o of [...bong, ...cot, ...chim]) { o.visible = false; root.add(o); }
  const mui = []; let t = 0, luat = null, rung = 0, gan = 1, chuTo = null, cuoi = null; const nghe = (i) => clamp((luat ? luat.trung[i].x : CHO[i][0]) / 11, -0.7, 0.7), day = (n) => { if (!calm()) rung = Math.max(rung, n); };
  const goc = trung.map(() => 0), duong = trung.map(() => 0), dap = trung.map(() => 0);
  /** Lăn đúng quãng đường đã đi; đi chậm lại thì tự đứng thẳng, quay mặt ra ngoài. */
  function lan(i, vx, vz, dt, dung = true) {
    const o = trung[i].lan, s = Math.hypot(vx, vz); if (s > 0.02) { o.quaternion.premultiply(Q.setFromAxisAngle(AX.set(vz / s, 0, -vx / s), s * dt)); if (Math.abs(vx) > 0.6) goc[i] = damp(goc[i], clamp(vx * 0.12, -0.75, 0.75), 4, dt); }
    if (dung && s < 3) o.quaternion.slerp(U.setFromEuler(E.set(0, goc[i], 0)), 1 - Math.exp(-7 * (1 - s / 3) * dt)); goc[i] = damp(goc[i], 0, 0.5, dt); duong[i] += s * dt; if (duong[i] > 1.7) { duong[i] = 0; if (dung) sfx('daLan', { x: nghe(i), vol: 0.35 + Math.min(0.6, s / 14), rate: 0.85 + s * 0.03 }); }
  }
  const chung = (dt) => { t += dt; nen.tick(dt, t); bui.update(dt); vong.update(dt); rung *= Math.exp(-6 * dt); };
  const lac = () => { if (rung > 0.002) { cam.position.x += rand(-1, 1) * rung; cam.position.y += rand(-1, 1) * rung; } };

  /* ---------- Thẻ trò chơi, giấy hướng dẫn ---------- */
  const G = {
    pad: { kind: 'stick', a: '', b: '', tim: SO.tim, motion: 'tilt', hint: 'Gạt cần để lăn trứng' },
    the: { tick(dt) { chung(dt); trung.forEach((o) => o.tick(dt, { run: 0.15 })); }, cam() { nhin(cam, 1.34); khung.ong(cam, 0, 74); } },
    /** Cảnh mẫu trong ô bên phải tờ giấy: quả 1 húc quả 2 rơi khỏi vách. */
    hd: {
      tick(dt) {
        chung(dt); const s = t % 4, chay = Math.min(1, s / 1.3), sau = Math.max(0, s - 1.3), z = 1.2, x0 = -5.4 + chay * chay * 6.2 + Math.min(0.5, sau) * 0.8, x1 = 2.9 + Math.min(sau, 2.4) * 6.8, roi = Math.max(0, x1 - 9.2) / 6.8; trung.forEach((o, i) => { o.visible = i < 2; o.tick(dt, { run: 0.8 }); });
        trung[0].position.set(x0, CAO, z); trung[0].lan.rotation.set(0, 0, -(x0 + 5.4)); trung[1].position.set(x1, CAO - roi * roi * 14, z); trung[1].lan.rotation.set(0, 0, -(x1 - 2.9)); if (sau > 0 && sau <= dt) { trung[0].loe(); trung[1].loe(); bui.burst(1.85, 1, z, ['#ffffff', '#ffe9a8'], 10, 3, 0.12); }
      },
      cam() { cam.fov = 66; cam.position.set(5.2, 9.4, 14.6); cam.lookAt(5.2, -0.6, 0.6); khung.ong(cam, -226, 57); },
      ve: (c, o) => giayHuongDan(c, o),
    },
    /** Câu đọc cho tờ hướng dẫn chơi bằng điện thoại. */
    loi: ['hdTrung', 'thuTrung'],
    /** Đã gạt thử cần đủ hai hướng chưa. */
    thu(p, s) { const l = Math.hypot(p.x, p.y); if (l < 0.5) return false; s.huong ??= new Set(); s.huong.add(Math.round(Math.atan2(p.x, p.y) / (Math.PI / 2))); s.lau = (s.lau ?? 0) + 1; return s.huong.size > 1 && s.lau > 14; },
    /** Chơi bằng vận động: bạn mẫu làm từng động tác, trứng lăn theo. Ai cũng tiến một lúc, lùi một lúc là xong. */
    vd: ghe.some((g) => g.p.vd) ? vanDong() : null,
    choi, dong() { free(root); nen.vach.lai(); },
    get luat() { return luat; }, trung,
  };

  function vanDong() {
    const to = makeToMau(HD.trung, { buocNao, oThe, O_MAU }), m = makeMuiTen(), cho = { x: -1.8, z: 0 }; m.position.y = -0.5;
    return { kieu: 'trung', bang: HD.trung, get t() { return t; }, hd: {
      tick(dt) { if (!m.parent) trung[0].add(m); chung(dt); trung.forEach((o, i) => { o.visible = i === 0; }); lanMau(trung[0], m, to.tick(dt, t), dt, cho); }, cam() { nhinLan(cam); khung.ong(cam, 640 - O_CHOI.x - O_CHOI.w / 2, 360 - O_CHOI.y - O_CHOI.h / 2); },
      ve3d() { const R = stage.renderer; R.setViewport(0, 0, innerWidth, innerHeight); this.cam(); R.render(scene, cam); to.ve(R, (o) => khung.o(o)); R.setViewport(0, 0, innerWidth, innerHeight); }, ve: (c, o) => giayVanDong(c, HD.trung, { ...o, t, den: false }),
    }, thu(p, s, dt) { if (p.lam === 'tien') s.tien = (s.tien ?? 0) + dt; if (p.lam === 'lui') s.lui = (s.lui ?? 0) + dt; return s.tien > 0.4 && s.lui > 0.35; }, don() { m.removeFromParent(); free(to.scene); } };
  }

  /* ---------- Thanh tim, chữ lớn, tay cầm ---------- */
  const mat = [9, 9, 9, 9], hien = (s, loai, giay, size = 170) => { chuTo = { s, loai, size, t: 0, giay }; khung.moi(); }, bao = () => ghe.forEach((g, i) => { if (!g.may) M.tim(g.p, i + 1, Math.max(0, luat.trung[i].tim), luat.trung[i].o === 'loai'); }); let baoLuc = 0, hienTim = 0;
  function veBang(c) {
    const l = luat.trung, top = Math.max(...l.map((e) => e.tim)), dan = l.filter((e) => e.tim === top).length === 1; let dong = false; c.save(); c.translate(0, (1 - hienTim) * 130); if (hienTim < 1) dong = true;
    thanhTimHet(c, { ds: l.map((e, i) => { const q = mat[i] / 0.7; if (q < 1) dong = true; return { con: Math.max(0, e.tim), loai: e.o === 'loai' && q >= 1, dan: dan && e.tim === top, vua: q < 1 ? Math.max(0.01, q) : 0 }; }) }); c.restore(); ghe.forEach((g, i) => { if (g.p.vd && l[i].may && l[i].o !== 'loai' && !luat.xong) { dong = true; mayChoiHo(c, 209 + i * 292, 588, { t, so: i + 1 }); } }); if (chuTo) { dong = true; chuLon(c, chuTo.s, { size: chuTo.size, loai: chuTo.loai, k: Math.min(1, chuTo.t * 5) }); } return dong;
  }

  /* ---------- Chuyện xảy ra trong trận ---------- */
  const nguoi = (i) => (ghe[i].may ? null : ghe[i].p), CO = {
    huc(e) { const x = clamp(e.x / 11, -0.7, 0.7); if (!e.manh) { sfx('knockStone', { x, vol: 0.4 + e.luc }); return; } sfx('daHuc', { x, vol: 0.6 + e.luc * 0.7 }); if (e.luc > 0.45) sfx('hit', { x, vol: e.luc * 0.5 }); trung[e.a].loe(); trung[e.b].loe(); bui.burst(e.x, CAO + 0.2, e.z, ['#ffffff', '#fff0b8', ...DA], 8 + Math.round(e.luc * 14), 3 + e.luc * 4, 0.13); vong.go(e.x, 0.1, e.z, '#ffffff', 1.4 + e.luc * 1.6, 0.35); day(0.05 + e.luc * 0.16); for (const i of [e.a, e.b]) { input.buzz(nguoi(i), 50 + Math.round(e.luc * 60)); if (e.luc > 0.5 && Math.random() < 0.35) voice(ghe[i].id, { x, vol: 0.5 }); } },
    roi(e) { const x = nghe(e.i); mat[e.i] = 0; khung.moi(); sfx('fall', { x, vol: 1 }); voice(ghe[e.i].id, { x, vol: 0.7, rate: 1.1 }); input.buzz(nguoi(e.i), 320, { fx: 'hit' }); if (e.by != null) input.buzz(nguoi(e.by), 60, { fx: 'point', text: 'Húc rơi!' }); bao(); },
    loai(e) { noi(CO_TEN.loai(ghe[e.i].ten), { cho: 0.3 }); sfx('last', { x: nghe(e.i), vol: 0.6 }); khung.moi(); bao(); },
    cot(e) { trung[e.i].lan.quaternion.identity(); goc[e.i] = 0; const c = cot[e.i]; c.position.set(e.x, 0, e.z); c.visible = true; c.tan = 0; sfx('twinkle', { x: nghe(e.i), vol: 0.8 }); sfx('thaXuong', { x: nghe(e.i), vol: 0.9 }); },
    dap(e) { const q = luat.trung[e.i], x = nghe(e.i); cot[e.i].tan = 0.001; dap[e.i] = 1; sfx('land', { x }); sfx('daHuc', { x, vol: 0.6 }); vong.go(q.x, 0.1, q.z, ghe[e.i].color, 2.6, 0.5); bui.burst(q.x, 0.2, q.z, DA, 16, 4, 0.16); day(0.08); input.buzz(nguoi(e.i), 60); },
    'het-che'(e) { const q = luat.trung[e.i]; sfx('pop', { x: nghe(e.i) }); bui.burst(q.x, CAO, q.z, [ghe[e.i].color, '#ffffff'], 14, 3.4, 0.1, 2); },
    nut() { noi(CAU.nut, { can: true }); sfx('daNut', { vol: 1.2 }); day(0.12); for (const g of ghe) if (!g.may) input.buzz(g.p, 90); },
    sap(e) { sapLuc[e.lop] = 0; sfx('daSap', { vol: 1.2 }); day(0.5); for (const g of ghe) if (!g.may) input.buzz(g.p, 220); for (let k = 0; k < 26; k++) { const a = k / 26 * Math.PI * 2, r = mep(a, e.lop) * 0.96; bui.one(Math.sin(a) * r, 0.1, Math.cos(a) * r, Math.sin(a) * 2, rand(1, 4), Math.cos(a) * 2, DA[k % 4], rand(0.14, 0.34), rand(0.7, 1.2)); } },
    'mot-tim'() { mat.forEach((_, i) => { if (luat.trung[i].o !== 'loai') mat[i] = 0; }); hien('Còn 1 tim!', 'dem', 1.3, 130); noi(CAU.motTim, { can: true }); sfx('bad'); bao(); },
    treu(e) { const o = chim.find((q) => q.loai === e.loai && !q.visible); if (!o) return; o.visible = true; Object.assign(o.userData, { t: 0, h: e.huong, y: rand(-0.5, 0.7), k: rand(5.2, 6.4) }); sfx('whoosh', { x: -e.huong * 0.6 }); sfx(e.loai === 'chim' ? 'phi' : 'boost', { vol: 0.5, x: -e.huong * 0.5 }); },
    xong() {},
  }, sapLuc = { 1: null, 2: null }; let nutKeu = 0;

  /** Đặt mọi thứ đúng theo luật ở khung hình này. */
  function theo(dt) {
    luat.trung.forEach((e, i) => {
      const o = trung[i]; o.visible = !(e.o === 'xuong' && e.y >= 40) && e.y > -30; o.position.set(e.x, CAO + e.y, e.z); lan(i, e.vx, e.vz, dt, e.o === 'lan'); dap[i] = Math.max(0, dap[i] - dt * 4); const q = Math.sin(dap[i] * Math.PI) * 0.16; o.lan.scale.set(1 + q, 1 - q, 1 + q);
      const le = e.o === 'lan' ? mep(Math.atan2(e.x, e.z), luat.lop) - Math.hypot(e.x, e.z) : 0; const mat2 = e.o !== 'lan' || le < 1 || e.khung > 0 ? 'ngac' : Math.hypot(e.vx, e.vz) > 5 ? 'quyet' : 'thuong'; if (mat2 !== o.mood && t > (o.doi ?? 0)) { o.mood = mat2; o.doi = t + 0.4; } o.tick(dt, { run: e.o === 'lan' ? Math.min(1, Math.hypot(e.vx, e.vz) / SO.nhanh + (Math.hypot(e.gx, e.gz) > 0.1 ? 0.3 : 0)) : 1 }); if (o.label) o.label.visible = e.o !== 'loai' && e.y > -3;
      if (mui[i]) mui[i].chi(ghe[i].p.huong, M.dang && e.o === 'lan' && !e.may ? ghe[i].p.lam : 'yen', dt);
      const b = bong[i]; b.visible = e.che > 0; if (b.visible) { b.position.copy(o.position); b.tick(dt, t); b.mo(Math.min(1, e.che * 5)); } const c = cot[i]; if (c.visible) { c.tick(dt, t); if (c.tan) { c.tan += dt; c.mo(1 - c.tan / 0.4); if (c.tan > 0.4) { c.visible = false; c.tan = 0; } } else c.mo(1); }
      mat[i] += dt;
    });
    const n = luat.nut; if (n) { nen.vach.nut(n.lop, 0.15 + n.k * 0.85); nutKeu -= dt; if (nutKeu <= 0) { nutKeu = 0.75 - n.k * 0.45; sfx('daNut', { vol: 0.35 + n.k * 0.6, x: rand(-0.5, 0.5) }); day(0.02 + n.k * 0.05); } } for (const l of [2, 1]) if (sapLuc[l] != null && sapLuc[l] < 3) { sapLuc[l] += dt; nen.vach.roi(l, sapLuc[l]); }
    for (const o of chim) if (o.visible) { const u = o.userData; u.t += dt; const k = u.t / 1.7; if (k > 1) { o.visible = false; continue; } cam.updateMatrixWorld(); const r = Math.tan(cam.fov * Math.PI / 360) * u.k * innerWidth / innerHeight + 1.4; P.set((k * 2 - 1) * r * u.h, u.y + Math.sin(k * Math.PI) * 0.5, -u.k).applyMatrix4(cam.matrixWorld); o.tick(dt, t); o.position.copy(P); o.quaternion.copy(cam.quaternion).multiply(Q.setFromAxisAngle(AX.set(0, 1, 0), u.h * 1.05)); }
    if (chuTo && (chuTo.t += dt) > chuTo.giay) { chuTo = null; khung.moi(); } gan = damp(gan, [0.83, 0.91, 1][luat.lop], 1.6, dt); if ((baoLuc -= dt) < 0) { baoLuc = 2; bao(); }
  }

  /* ---------- Cả trận ---------- */
  async function choi(muc) {
    luat = new TrungDa({ ban: ghe.map((g) => ({ may: g.may })), muc }); t = 0; G.vd?.don(); ghe.forEach((g, i) => { if (g.p.vd) { mui[i] = makeMuiTen(); mui[i].position.y = -0.5; trung[i].add(mui[i]); } }); trung.forEach((o, i) => { o.visible = true; o.position.set(CHO[i][0], CAO, CHO[i][1]); o.lan.rotation.set(0, 0, 0); }); music('arena'); ambient(['wind', 'bird']);
    // lướt qua từng mặt rồi lùi ra xa
    const DI = [...CHO.map(([x, z], i) => ({ tu: [x * 0.42, 2.3, z + (i < 2 ? 4.3 : 4.6)], toi: [x * 1.02, 1.15, z] })), { tu: [0, NHIN.pos[1], NHIN.pos[2]], toi: NHIN.look }], g = { k: 0 }, tron = (a, b, u) => a + (b - a) * u, LAU = 0.95; let fov = 40, ai = -1;
    khung.dat((c) => { if (g.k < 3.9) { const i = Math.min(3, Math.floor(g.k)), u = g.k - i, a = Math.min(1, Math.min(u, 1 - u) * 7); c.globalAlpha = a; ruyBang(c, 640, 624, 400, 88, ghe[i].ten, { mau: CHO_NGOI[i].color }); c.globalAlpha = 1; } });
    trung.forEach((o) => { o.label.visible = false; });
    M.man = { tick(dt) { chung(dt); g.k = Math.min(5, g.k + dt / LAU); const i = Math.floor(g.k); if (i < 4 && i !== ai) { ai = i; voice(ghe[i].id, { vol: 0.8, x: nghe(i) }); sfx('swipe', { vol: 0.5 }); } trung.forEach((o, n) => { o.tick(dt, { run: n === ai ? 0.9 : 0.15 }); o.mood = n === ai ? 'vui' : 'thuong'; }); }, cam() { const i = Math.min(3, Math.floor(g.k)), u = clamp((g.k - i) * (i === 3 ? 0.62 : 1), 0, 1), e = i === 3 ? clamp((g.k - 3.75) / 1.2, 0, 1) : clamp((u - 0.72) / 0.28, 0, 1), s = e * e * (3 - 2 * e), A = DI[i], B = DI[i + 1]; fov = i === 3 ? tron(36, NHIN.fov, s) : 36; cam.fov = fov; cam.position.set(...A.tu.map((q, n) => tron(q, B.tu[n], s))); cam.lookAt(...A.toi.map((q, n) => tron(q, B.toi[n], s))); khung.ong(cam); } };
    await ui.sleep(LAU * 5); bao(); trung.forEach((o) => { o.mood = 'quyet'; });
    M.man = { tick(dt) { chung(dt); hienTim = Math.min(1, hienTim + dt * 3); theo(dt); }, cam() { nhin(cam, gan); lac(); khung.ong(cam); } }; khung.dat(veBang); ui.canPause = true;
    for (const [s, c] of [['3', 'ba'], ['2', 'hai'], ['1', 'mot']]) { hien(s, 'dem', 0.72, 230); noi(CAU[c]); sfx('count'); sfx('drum', { vol: 0.6 }); await ui.sleep(0.78); } hien('Bắt đầu!', 'dau', 0.9, 170); noi(CAU.batDau); sfx('go'); sfx('drum'); for (const q of ghe) if (!q.may) input.buzz(q.p, 80);
    let dang = true, het; M.dang = true; trongTran(true); M.man.tick = (dt) => {
      chung(dt); if (dang) { ghe.forEach((q, i) => { if (q.may) return; const e = luat.trung[i], vang = q.p.online === false; if (e.may !== vang) { e.may = vang; khung.moi(); if (vang && e.o !== 'loai') { sfx('lost'); if (q.p.vd) noi(CAU.mayHo, { can: true }); } } if (!vang) luat.gat(i, q.p.x, q.p.y); }); const n = Math.max(1, Math.ceil(dt * 120 - 0.01)); for (let k = 0; k < n && !luat.xong; k++) luat.buoc(dt / n); for (const e of luat.lay()) CO[e.t]?.(e); if (luat.xong) { dang = false; het(); } } else luat.trung.forEach((e) => { if (e.o === 'lan') { e.vx *= Math.exp(-3 * dt); e.vz *= Math.exp(-3 * dt); const r = mep(Math.atan2(e.x, e.z), luat.lop) - 0.4; if (Math.hypot(e.x, e.z) < r) { e.x += e.vx * dt; e.z += e.vz * dt; } } else if (e.o === 'roi' || e.o === 'loai') luat.rot(e, dt); e.che = Math.max(0, e.che - dt); }); theo(dt);
    };
    await new Promise((r) => { het = r; }); M.dang = false; trongTran(false); const hang = luat.hang(), nhat = hang.filter((h) => h.hang === 1); await ui.sleep(0.55); hien('Kết thúc!', 'ket', 1.7, 170); noi(CAU.ketThuc); sfx('bell'); sfx('drum'); await ui.sleep(1.75); if (nhat.length === 1) await an(nhat[0].i); else { hien('Hòa nhau!', 'dau', 1.6, 160); noi(CAU.hoa); sfx('win'); await ui.sleep(1.7); }
    ui.canPause = false; return hang;
  }
  /** Trứng người thắng nứt rồi vỡ, nhân vật mặc nguyên bộ đồ nhảy ra. */
  async function an(i) {
    const e = luat.trung[i], g = ghe[i], o = trung[i], h = g.h; if (e.o !== 'lan') { Object.assign(e, { o: 'lan', x: 0, z: 0, y: 0, vx: 0, vz: 0, che: 0 }); CO.cot({ i, x: 0, z: 0 }); cot[i].tan = 0.001; dap[i] = 1; } const X = e.x, Z = e.z; music('win'); ambient([]);
    const manh = atDetail(v, () => makeManh(v, { color: g.color })); manh.position.set(X, CAO, Z); manh.visible = false; root.add(manh); h.position.set(X, 0, Z); h.rotation.set(0, 0, 0); h.visible = false; root.add(h); h.scale.setScalar(1.25); let s = 0, no = null, k = 0; hienTim = 0; khung.dat(null);
    M.man = { tick(dt) { chung(dt); s += dt; k = Math.min(1, k + dt * 1.1); luat.trung.forEach((q, n) => { if (n !== i) { if (q.o !== 'lan') luat.rot(q, dt); trung[n].visible = q.y > -30 && q.o === 'lan'; } }); theo2(dt); if (no == null) { o.position.set(X, CAO, Z); const r = Math.max(0, s - 0.6); o.lan.rotation.set(0, 0, Math.sin(s * 42) * Math.min(0.13, r * 0.14)); o.tick(dt, { run: 1 }); o.mood = 'quyet'; } else { no += dt; manh.no(no / 1.35); manh.visible = no < 1.35; const y = Math.max(0, 5.4 * no - 9.8 * no * no * 0.9); h.position.y = y; h.pose(dt, { cheer: true, air: y > 0.05 }); h.mood?.('vui'); if (Math.random() < dt * 26) bui.one(X + rand(-3, 3), 5.5, Z + rand(-1.5, 2), rand(-0.6, 0.6), -1, 0, GIAY[Math.floor(rand(6))], 0.1, 2.4, 1.2); } }, cam() { const u = k * k * (3 - 2 * k), A = [NHIN.pos[0], NHIN.pos[1] * gan, NHIN.pos[2] * gan], B = [X * 0.8, 3.1, Z + 8.4], L = NHIN.look, N = [X, 1.45, Z]; cam.fov = NHIN.fov; cam.position.set(...A.map((q, n) => q + (B[n] - q) * u)); cam.lookAt(...L.map((q, n) => q + (N[n] - q) * u)); lac(); khung.ong(cam); } };
    const theo2 = (dt) => { for (const c of cot) if (c.visible) { c.tan = (c.tan || 0) + dt; c.mo(Math.max(0, 1 - c.tan / 0.4)); if (c.tan > 0.4) c.visible = false; } bong.forEach((b) => { b.visible = false; }); chim.forEach((q) => { q.visible = false; }); };
    await ui.sleep(0.9); sfx('daNut', { vol: 1.2 }); await ui.sleep(0.4); sfx('daNut', { vol: 1.3 }); day(0.06); await ui.sleep(0.45); no = 0; o.visible = false; manh.visible = h.visible = true; sfx('trungNo', { vol: 1.2 }); sfx('win'); day(0.25); bui.burst(X, CAO, Z, [g.color, '#fff3d9', '#ffd640'], 40, 7, 0.17); vong.go(X, 0.1, Z, '#ffe27a', 5, 0.7); input.buzz(nguoi(i), 400, { fx: 'win' });
    await ui.sleep(0.35); voice(g.id, { vol: 1.1 }); khung.dat((c) => { ruyBang(c, 640, 622, 640, 104, `${g.ten} thắng!`, { mau: g.color }); return false; }); await ui.sleep(2.7); h.removeFromParent(); h.scale.setScalar(1);
  }
  return G;
}
