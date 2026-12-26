// Trò 3, Không sợ cay: phần hình, tiếng, tay cầm. Luật nằm ở khong-cay-luat.js. 
import { THREE, Puffs, Rings, clamp, rand } from '../../../shared/stage.js';
import { atDetail, free } from '../../../shared/art/ve.js';
import { makeHero } from '../../../shared/art/heroes.js';
import { tronBo } from '../../../shared/art/trang-phuc.js';
import { CHO_NGOI } from '../../../shared/art/trung-da.js';
import { DOI, bangBaMon, daiDoi, diemBat, doiThang, dongHoTron, gatNem, giayCay, huyHieuThu, O_DOI, theHaiDoi } from '../../../shared/art/bang-khong-cay.js';
import { makeBanCay, makeCham, makeDa, makeMay, makeNat, makeOt, makeVet, makeVong } from '../../../shared/art/ot-da.js';
import { NANG, NHIN, SAN, makeCanhCay, makeSan } from '../../../shared/art/san-cay.js';
import { denNhanVat, makeTheDoi } from '../../../shared/art/the-bai.js';
import { O_HD, chuLon, ruyBang } from '../../../shared/art/bang-tay-du.js';
import { makeToMau } from '../../../shared/art/nguoi-mau.js';
import { HD, O_CHOI, O_MAU, buocNao, giayVanDong, mayChoiHo, oThe } from '../../../shared/art/bang-van-dong.js';
import { WHO, versionMac } from '../../../shared/who.js';
import { sfx, voice, music, ambient } from '../../../shared/audio.js';
import { CAU, CO_TEN, dangNoi, giayDoc, noi, trongTran } from '../../../shared/doc.js';
import { calm } from '../../../shared/fx.js';
import { chuan } from '../../../shared/cau-doc.js';
import { AN, CanNem, KhongCay, NEM, SO, ThuAn, ThuNem, chiaDoi, chonLuot } from './khong-cay-luat.js';

/** Nền riêng của trò: hai sân cỏ trên đảo núi giữa mây. */
export const nen = { ten: 'cay', nang: NANG, duyet: (art) => art.san3?.['dao-may'], tao(v) { const root = new THREE.Group(), [san, canh] = atDetail(v, () => [makeSan(v), makeCanhCay(v)]); root.add(san, canh); return { root, tick(dt, t) { canh.tick(dt, t); } }; } };
/** Bạn ăn chơi vận động bằng cách nào. Anh đứng thử ở /van-dong rồi chốt; bước thật là kiểu em đề xuất. */
const KIEU = { [NEM]: 'nem', [AN]: 'buoc' }; // hai bạn vận động là nhiều nhất, đứng thêm nữa thì không đủ chỗ bước, nên ba bốn bạn thì thay nhau (anh chốt 26/12)
const PHIA = { trai: 'Sang trái!', phai: 'Sang phải!', len: 'Chạy lên!', xuong: 'Chạy xuống!' };
/** Nhớ tới lúc rời game. luot: đúng nhóm bạn này đã chơi mấy lượt, để lượt sau đổi vai. dem: mỗi bạn vận động đã chơi mấy lượt, để thay nhau. */
const nho = { luot: new Map(), dem: new Map() };

export function tao(M) {
  const { stage, khung, nen: canh, ghe, v, input, ui } = M, { scene, camera: cam } = stage, root = new THREE.Group(); scene.add(root);
  const vdHet = ghe.filter((g) => g.p.vd), vdVao = chonLuot(vdHet.map((g) => ({ key: g.p.key, lan: g.p.lan })), nho.dem, M.VD?.vd?.n), vd2 = vdHet.filter((g) => vdVao.includes(g.p.key)), nghi = ghe.map((g) => !!g.p.vd && !vd2.includes(g)), nguoi = ghe.map((g) => !g.may && (!g.p.vd || vd2.includes(g))), ai = ghe.filter((g) => nguoi[g.i]).map((g) => g.p.key).join(), luotNay = nho.luot.get(ai) ?? 0;
  const { doi, cua } = chiaDoi(nguoi, luotNay), hang = [doi[0][NEM], doi[0][AN], doi[1][AN], doi[1][NEM]]; // hang: đứng từ trái qua phải trên thẻ hai đội
  const ban = atDetail(v, () => ghe.map((g, i) => makeBanCay(v, makeHero(g.id, { v: g.hv, color: g.color, bo: g.bo }), g.hv, i))); ban.forEach((b, i) => { b.visible = false; if (cua[i].vai === AN) { b.vong = makeVong(cua[i].doi); b.add(b.vong); } root.add(b); });
  // hình đại diện của trò là Be há miệng đớp ớt (anh chọn 26/12), nên thẻ trò chơi luôn có Be, không theo bạn đang chơi
  let be = atDetail(v, () => makeBanCay(v, makeHero('de', { v: versionMac('de'), color: CHO_NGOI[1].color, bo: tronBo('dt') }), versionMac('de'), 1)); be.position.set(-SAN.x, 0.06, SAN.z); root.add(be); const boBe = () => { if (be) { free(be); be = null; } };
  let t = 0, tBao = 0; const chung = (dt) => { t += dt; canh.tick(dt, t); }, x = (i) => (cua[i].doi ? 0.4 : -0.4);
  /** Báo cho từng điện thoại: số chỗ ngồi, vai, đội. `phan`: đang làm thử phần nào, bạn vai kia thì chờ. */
  const bao = (phan = null) => ghe.forEach((g, i) => { if (nguoi[i] && !g.p.vd) M.tim(g.p, i + 1, cua[i].vai + (phan == null || phan === cua[i].vai ? 0 : 2), cua[i].doi === 1); });

  /* ---------- Thẻ hai đội ---------- */
  function theDoi() {
    const sc = new THREE.Scene(), con = new THREE.PerspectiveCamera(15, 1, 0.1, 60), bs = hang.map((i) => ban[i]), the = makeTheDoi(bs, DOI.map((d) => d.mau)), loi = doi.map(([n, a], d) => [d ? CAU.ho : CAU.rong, nghi[n] ? '' : CO_TEN.nem(ghe[n].ten), nghi[a] ? '' : CO_TEN.an(ghe[a].ten)]), dsNghi = ghe.filter((g) => nghi[g.i]), doc = [...(luotNay ? [CAU.doiVai] : []), ...loi.flat().filter(Boolean), ...dsNghi.map((g) => CO_TEN.nghi(g.ten)), ...(dsNghi.length ? [CAU.luiRa] : [])], lau = doc.map((c) => giayDoc(c) || (giayDoc(CAU.rong) ? 0.9 : 0)); let s = 0; // tên bạn tự gõ thì giọng của máy đọc, không biết trước dài bao lâu
    denNhanVat(sc); sc.add(the); bs.forEach((b) => { b.visible = true; if (b.vong) b.vong.visible = false; });
    // ai được gọi tên thì ném hoặc đớp một cái. Tắt giọng đọc thì lần lượt từng bạn
    const cau = hang.map((i) => chuan(loi[cua[i].doi][1 + cua[i].vai])), lan = hang.map(() => -1), co = lau.some(Boolean), thu = [0, 1, 3, 2]; // thu: gọi ném trái, ăn trái, ném phải, ăn phải
    return { doc, giay: Math.max(3.4, lau.reduce((a, b) => a + b, 0) + 1.3),
      tick(dt) { s += dt; const dang = dangNoi(); bs.forEach((b, k) => { if (lan[k] < 0 && !nghi[hang[k]] && (co ? dang === cau[k] : s > 0.7 + thu[k] * 0.6)) { lan[k] = 0; sfx(cua[hang[k]].vai ? 'pop' : 'throw', { x: (k - 1.5) * 0.35, vol: 0.5 }); } if (lan[k] >= 0) lan[k] += dt; const u = lan[k], an = cua[hang[k]].vai; b.dien(dt, an ? (u >= 0 && u < 0.7 ? { viec: 'dop', u: u / 0.7 } : { viec: 'an', chay: 0.3 }) : u >= 0 && u < 0.75 ? { viec: 'nem', u: u / 0.75, huong: k ? -1 : 1, loai: 'ot' } : { viec: 'bung', loai: 'ot' }); }); },
      ve3d() { const R = stage.renderer; the.ve(R, sc, con, (i) => khung.o(O_DOI[i])); R.setViewport(0, 0, innerWidth, innerHeight); },
      ve: (c, o) => theHaiDoi(c, { ten: ghe.map((g) => g.ten), may: ghe.map((_, i) => !nguoi[i]), nghi, ghe: hang, ...o }),
      don() { bs.forEach((b) => { b.visible = false; b.rotation.set(0, 0, 0); if (b.vong) b.vong.visible = true; root.add(b); }); free(the); sc.traverse((o) => { if (o.isLight) o.dispose(); }); },
    };
  }

  /* ---------- Hướng dẫn hai phần ---------- */
  const mon = atDetail(v, () => ({ ot: makeOt(v), da: makeDa(v, 1), vetOt: makeVet(v), vetDa: makeVet(v, true), cham: makeCham(0) })); for (const o of Object.values(mon)) { o.visible = false; root.add(o); }
  const daThu = [];
  /** Cảnh mẫu của bạn ném: ném ớt về sân mình, ném đá sang sân kia. `ben`: đang làm động tác ném sang đâu, 0 là chưa. */
  function mauNem(b) {
    let tu = 9, huong = 0, cu = 0, dem = 0; b.position.set(-SAN.nem, SAN.be[1], SAN.be[2] + 0.35); b.visible = true;
    return (dt, ben) => {
      if (ben && !cu) { tu = 0; huong = ben; dem++; } cu = ben; tu += dt; const loai = huong > 0 ? 'da' : 'ot', ke = huong > 0 ? 'ot' : 'da', a = tu - 0.1; b.dien(dt, tu < 0.45 ? { viec: 'nem', u: 0.25 + tu / 0.45 * 0.75, huong, loai } : { viec: 'bung', loai: dem ? ke : 'ot' });
      for (const o of Object.values(mon)) o.visible = false; if (!dem || a <= 0 || a >= 1.5) return; const u = a / 1.5, o = mon[loai], k = loai === 'da' ? mon.vetDa : mon.vetOt; o.visible = true; o.position.set(-SAN.nem + huong * 0.8 + (huong * SAN.x + SAN.nem - huong * 0.8) * u, SAN.be[1] + 2.3 + u * 5.2 - u * u * 9.2, SAN.be[2] + 0.4 + (SAN.z - SAN.be[2]) * u); o.rotation.set(a * 5, a * 3, a * 4); k.position.set(huong * SAN.x, 0.07, SAN.z + 0.4); k.den(Math.max(0.02, u));
    };
  }
  /** Cảnh mẫu của bạn ăn: chạy tới từng chỗ, đớp ớt. Bạn cầm điện thoại thì thấy thêm tảng đá rơi giữa sân, phải chạy vòng quanh mà tránh. `buoc`: bạn mẫu đang ở bước nào. */
  function mauAn(b, vd) {
    const L = vd ? [[-1.9, 0.2], [1.9, 0.2], [0.2, -1.3], [0.2, 1.2], [0.2, 1.2]] : [[-2.1, 1.55], [2.1, 1.55], [2.05, -1.55], [-2.05, -1.55]]; let X = 0, Z = 0, dau = -1, tu = 0, s = 0, dop = 9, nga = 0; b.visible = true; mon.cham.visible = vd; mon.vetOt.visible = true; mon.ot.visible = true;
    return (dt, buoc) => {
      s += dt; const i = vd ? buoc : Math.floor((s % 5.2) / 1.3), [tx, tz] = L[i]; if (i !== dau) { dau = i; tu = 0; dop = 9; } tu += dt; const dx = tx - X, dz = tz - Z, r = Math.hypot(dx, dz), d = Math.min(r, SO.chay * dt); if (r > 0.02) { X += dx / r * d; Z += dz / r * d; } const di = r > 0.1; nga += ((di ? Math.atan2(dx, dz) * 0.8 : 0) - nga) * Math.min(1, dt * 9); const u = tu / 1.15; dop += dt; if (u >= 1 && dop > 8) { dop = 0; }
      b.position.set(-SAN.x + X, 0.06, SAN.z + Z); b.dien(dt, dop < 0.6 ? { viec: 'dop', u: 0.33 + dop } : { viec: 'an', chay: di ? 1 : 0, nga }); mon.cham.position.set(-SAN.x + tx, 0.06, SAN.z + tz); mon.cham.tick(t); mon.ot.visible = u < 1; mon.ot.position.set(-SAN.x + tx, 0.5 + (1 - u) * (1 - u) * 5 + (1 - u) * 4, SAN.z + tz); mon.ot.rotation.set(s * 4, s * 2, 1); mon.vetOt.position.set(-SAN.x + tx, 0.07, SAN.z + tz); mon.vetOt.den(u < 1 ? 0.3 + u * 0.7 : 0);
      if (!vd) { const e = (s / 2.6) % 1; mon.da.visible = true; mon.da.position.set(-SAN.x, 0.6 + (1 - e) * (1 - e) * 12, SAN.z - 0.1); mon.da.rotation.set(s * 2, s, 0); mon.vetDa.position.set(-SAN.x, 0.07, SAN.z - 0.1); mon.vetDa.den(0.2 + e * 0.8); } return di ? [dx / r, dz / r] : [0, 0];
    };
  }
  const nhinNem = (vd) => { cam.fov = vd ? 62 : 72; cam.position.set(0, 6.6, 9.6); cam.lookAt(0, 2.5, -2.4); }, nhinAn = (vd) => { cam.fov = vd ? 56 : 62; cam.position.set(-SAN.x, 8.4, 11.6); cam.lookAt(-SAN.x, 0.7, SAN.z - 0.1); };
  /** Một phần của hướng dẫn: chỉ các bạn đúng vai này làm thử. */
  function taoPhan(vai, tong) {
    const lam = doi.map((l) => l[vai]).filter((i) => nguoi[i]), co = lam.some((i) => ghe[i].p.vd), hd = vai ? HD.an : HD.nem, o = co ? O_CHOI : O_HD, to = co && makeToMau(hd, { buocNao, oThe, O_MAU }), tieu = ghe.map(() => 0); let s = 0, mau = null, gat = [0, 0];
    const vong = hd.buoc.reduce((a, b) => a + b.s, 0), cho0 = co ? vong + 6 : 13; let nhac = cho0;
    const dien = {
      tick(dt) {
        if (!mau) { boBe(); ban.forEach((b) => { b.visible = false; }); for (const q of Object.values(mon)) q.visible = false; mau = vai ? mauAn(ban[lam[0]], co) : mauNem(ban[lam[0]]); s = 0; }
        chung(dt); s += dt; const q = to && to.tick(dt, s); if (vai) gat = mau(dt, q?.i ?? 0); else { gat = gatNem(s); mau(dt, q ? (q.u > 0.18 ? { trai: -1, phai: 1 }[q.b.viec] ?? 0 : 0) : Math.abs(gat[0]) > 0.5 ? Math.sign(gat[0]) : 0); }
        if ((tBao -= dt) < 0) { tBao = 2; bao(vai); }
        // làm mãi chưa xong thì nhắc, giọng đọc đang bận thì thôi
        if ((nhac -= dt) < 0) { nhac = 8; const i = lam.find((k) => !tieu[k]); if (i != null) { const vdI = ghe[i].p.vd, do_ = daThu[i]?.size; noi(vai ? (do_ ? CAU.conPhia : vdI ? CAU.buocAn : CAU.gatAn) : do_ ? CAU.conBen : vdI ? CAU.vungNem : CAU.gatNem, { nhe: true }); } }
      },
      cam() { (vai ? nhinAn : nhinNem)(co); khung.ong(cam, 640 - o.x - o.w / 2, 360 - o.y - o.h / 2); },
      ve(c, { xong }) {
        const x2 = lam.map((i) => xong[i]), da = lam.map((i) => daThu[i] ?? new Set()); if (!co) { giayCay(c, vai, { t: s, gat, ai: lam, xong: x2, doi: cua[lam[0]].doi, tong, da }); return; }
        giayVanDong(c, hd, { t: s, den: false, ai: lam, nho: lam.every((i) => ghe[i].p.vd) ? undefined : vai ? 'Bạn cầm điện thoại thì gạt cần để chạy' : 'Bạn cầm điện thoại thì gạt cần để ném', huy: (q) => lam.forEach((i, k) => huyHieuThu(q, 1104 - (lam.length - 1 - k) * 118, vai ? 632 : 628, vai ? 21 : 25, i, { vai, da: da[k], xong: x2[k], t: s })) });
      },
    };
    if (co) dien.ve3d = () => { const R = stage.renderer; R.setViewport(0, 0, innerWidth, innerHeight); dien.cam(); R.render(scene, cam); to.ve(R, (q) => khung.o(q)); R.setViewport(0, 0, innerWidth, innerHeight); };
    /** Bạn ném thử mỗi bên một món, bạn ăn chạy đủ bốn phía. */
    const thu = (p, st, dt, i) => {
      let moi = null; if (vai) { st.k ??= (lanCua(p)?.hoc?.(), new ThuAn()); moi = st.k.buoc(dt, p.x, p.y); }
      else { st.k ??= new ThuNem(); st.can ??= new CanNem(); const ben = p.vd ? p.nem : st.can.buoc(dt, p.x); if (ben) { sfx('throw', { x: ben * 0.6, vol: 0.7 }); if (st.k.nem(ben)) moi = ben < 0 ? 'trai' : 'phai'; } }
      daThu[i] = st.k.da; if (moi) { nhac = Math.max(nhac, 6); if (vai) sfx('pop', { x: x(i), rate: 0.9 + st.k.da.size * 0.12 }); if (!st.k.xong) input.buzz(p, 45, { fx: 'point', text: PHIA[moi] }); } if (st.k.xong) { tieu[i] = 1; if (vai) lanCua(p)?.chot?.(); } return st.k.xong;
    };
    return { ai: lam, hd: dien, loi: vai ? ['hdAn', 'thuAn'] : ['hdNem', 'thuNem'], thu, vd: co ? { bang: hd, kieu: vai ? 'an' : 'nem', get t() { return s; }, hd: dien, thu, don() { free(to.scene); } } : null };
  }
  /** Bộ đọc động tác của làn bạn này đang đứng. */
  const lanCua = (p) => (p.vd ? M.VD?.vd?.lan[p.lan]?.may : null);
  const vaiCo = [NEM, AN].filter((vai) => doi.some((l) => nguoi[l[vai]])), phan = vaiCo.map((vai) => taoPhan(vai, vaiCo.length));

  /* ---------- Màn chơi ---------- */
  const GIAY = ['#ffd640', '#e2412c', '#2f74d8', '#43b649', '#ff8fbf', '#ffffff'], tron = (a, b, u) => a + (b - a) * u, em = (u) => u * u * (3 - 2 * u), P = new THREE.Vector3(), kinh = () => (calm() ? 0.25 : 1);
  let luat = null, daDoi = false, bui = null, khoi = null, vong = null, rung = 0, chuTo = null, hienBang = 0, baoLuc = 0, bat = [], nayDiem = [0, 0], kho = null, mon3 = null, chayLua = false;
  const nguoiThat = (i) => (nguoi[i] ? ghe[i].p : null), day = (k) => { rung = Math.max(rung, k * kinh()); }, hien = (s, loai, giay, size = 170) => { chuTo = { s, loai, size, t: 0, giay }; };
  /** Tiếng ném, đớp, nát, vỡ chia lượt cho đỡ rối: chuyện của người chơi thật thì luôn có tiếng, chuyện của máy và món rơi hụt thì nửa giây hai tiếng là đủ. */
  let tiengGan = []; const tieng = (ten, o, chac) => { tiengGan = tiengGan.filter((q) => q > t - 0.5); if (tiengGan.length >= 2 && !chac) return; tiengGan.push(t); sfx(ten, o); };
  /** Kho đồ dùng đi dùng lại: ớt, đá, vệt báo, ớt nát, đá vỡ. */
  function taoKho() {
    const ho = (n, f) => Array.from({ length: n }, () => { const o = f(); o.visible = false; root.add(o); return o; }), chep = (goc, n) => ho(n, () => goc.clone());
    return atDetail(v, () => ({ ot: chep(mon.ot, 20), da: chep(mon.da, 12), vetOt: ho(14, () => makeVet(v)), vetDa: ho(10, () => makeVet(v, true)), nat: ho(8, () => makeNat(v)), vo: ho(6, () => makeNat(v, true)) }));
  }
  /** Con vật ngồi mây xem trận: bạn đang chờ lượt trước, rồi tới nhân vật không ra sân. */
  function taoKhach() {
    const co = new Set(ghe.map((g) => g.id)), ds = [...(M.cho4?.() ?? []), ...WHO].filter((a) => !co.has(a) && co.add(a)).slice(0, 2), v2 = Math.min(v, 2);
    return atDetail(v2, () => ds.map((a, i) => { const g = new THREE.Group(), h = makeHero(a, { v: Math.min(versionMac(a), versionMac(a) === 4 ? 4 : v2), color: DOI[i].mau }); h.position.y = 0.12; g.add(makeMay(v2), h); g.position.set(i ? 8.9 : -6.1, 4.5, i ? -4.6 : -6.5); g.rotation.y = i ? -0.5 : 0.4; g.h = h; g.vui = 0; root.add(g); return g; }));
  }
  let khach = []; const veKhach = (dt) => khach.forEach((g, i) => { g.vui = Math.max(0, g.vui - dt); g.position.y = 4.5 + Math.sin(t * 1.3 + i * 2) * 0.12; g.h.pose(dt, { sit: true, cheer: g.vui > 0 }); });
  const chieu = (x, y, z) => { P.set(x, y, z).project(cam); return [(P.x + 1) / 2 * innerWidth, (1 - P.y) / 2 * innerHeight].map((q, i) => (q - (i ? khung.y0 : khung.x0)) / khung.k); };
  const lac = () => { if (rung > 0.002) { cam.position.x += rand(-rung, rung); cam.position.y += rand(-rung, rung) * 0.6; } };

  /** Cụm khói xì ra hai bên tai của bạn đang cay: khói mờ của nhân vật màu trắng, đứng trước núi đá xám thì chìm mất. */
  const xiKhoi = (dt, p) => { if (Math.random() < dt * 17) { const d = Math.random() < 0.5 ? -1 : 1; khoi.one(p.x + d * 0.5, p.y + 1.55, p.z + 0.1, d * rand(0.5, 1.2), rand(0.8, 1.5), rand(-0.2, 0.3), Math.random() < 0.4 ? '#ece6de' : '#ffffff', rand(0.15, 0.28), rand(0.7, 1.1), -0.8); } };

  /** Đặt hình đúng theo luật ở khung hình này. */
  function theo(dt) {
    const n = { ot: 0, da: 0, vetOt: 0, vetDa: 0 }, lay = (k) => kho[k][n[k]++] ?? null;
    for (const m of luat.bay) {
      const da = m.loai === 'da', a = SO.bay - m.con, o = lay(m.loai), d = m.san ? 1 : -1, x0 = (m.d ? 1 : -1) * SAN.nem; if (o) { o.visible = a > 0.05; if (a < 1.2) o.position.set(x0 + d * a * 2.6, SAN.be[1] + 2.2 + a * 9 - a * a * 1.6, SAN.be[2] + 0.4 + a); else { const u = m.con / 1.15; o.position.set(m.x, 0.4 + u * u * 5 + u * 5.2, m.z); } o.rotation.set(a * 3, a * 2, a * 4 + m.id); }
      if (m.con < SO.bao) { const q = lay(da ? 'vetDa' : 'vetOt'); if (q) { q.position.set(m.x, 0.06, m.z); q.den(clamp(1 - m.con / SO.bao, 0.001, 1)); } }
    }
    for (const k in n) for (let i = n[k]; i < kho[k].length; i++) kho[k][i].visible = false;
    for (const k of ['nat', 'vo']) for (const o of kho[k]) if (o.tu != null) { o.tu += dt; o.no(o.tu); if (o.tu > 2.2) o.tu = null; }
    for (const d of [0, 1]) {
      const D = luat.dsDoi[d], L = D.chay > 0 ? Math.min(1, D.chay * 3) : 0, ne = luat.banNem(d), an = luat.banAn(d), bn = ban[ne.i], ba = ban[an.i], u = D.tuNem;
      bn.dien(dt, luat.xong && u > 0.42 ? { viec: 'khoi' } : u < 0.42 ? { viec: 'nem', u: 0.3 + u / 0.42 * 0.7, huong: D.ben, loai: D.loai, lua: L } : { viec: 'bung', loai: luat.mon(D.i), lua: L });
      if (an.di > 0.08) { const g = Math.atan2(an.vx, an.vz), q = Math.atan2(Math.sin(g - an.nga), Math.cos(g - an.nga)); an.nga += q * Math.min(1, dt * 9); } else an.nga *= 1 - Math.min(1, dt * 5); an.v = tron(an.v, an.di, Math.min(1, dt * 12)); ba.position.set(an.x, 0.06, an.z);
      ba.dien(dt, an.trung < 0.7 ? { viec: 'trung', u: an.trung / 0.7, lua: L } : an.dop < 0.6 ? { viec: 'dop', u: 0.33 + an.dop / 0.6 * 0.67, chay: an.v, nga: an.nga * 0.8, lua: L } : luat.xong ? { viec: 'khoi' } : { viec: 'an', chay: an.v, nga: an.nga * 0.8, lua: L });
      nayDiem[d] = Math.max(0, nayDiem[d] - dt * 3); if (luat.xong) { xiKhoi(dt, bn.position); xiKhoi(dt, ba.position); }
    }
    for (const b of bat) b.t += dt / 0.85; bat = bat.filter((b) => b.t < 1); if (chuTo && (chuTo.t += dt) > chuTo.giay) chuTo = null; veKhach(dt); bui.update(dt); khoi.update(dt); vong.update(dt); rung *= Math.exp(-7 * dt); hienBang = Math.min(1, hienBang + dt * 3);
  }
  function veBang(c) {
    const e = em(hienBang), T = luat.t; cam.updateMatrixWorld();
    c.save(); c.translate(0, (1 - e) * 120); for (const d of [0, 1]) { const D = luat.dsDoi[d]; daiDoi(c, d, { diem: D.diem, nac: D.nac, chay: Math.min(1, D.chay / SO.lua), nay: nayDiem[d], t, ghe: doi[d], dan: D.diem > luat.dsDoi[1 - d].diem }); } c.restore();
    if (!luat.xong) { c.save(); c.globalAlpha = e; for (const d of [0, 1]) bangBaMon(c, d, luat.ba(d), { t, k: Math.min(1, luat.dsDoi[d].tuNem * 5) }); c.restore(); } c.save(); c.translate(0, (e - 1) * 150); dongHoTron(c, Math.max(0, SO.gio - T), { t }); c.restore();
    for (const b of bat) { let [x, y] = chieu(b.x, b.y, b.z); if (Math.abs(x - 640) < 390) y = b.nem ? Math.min(y, 300) : Math.max(y, 478); diemBat(c, x, y, b.d, b.t); } // tránh băng ba món ở giữa
    for (const b of luat.ban) if (ghe[b.i].p.vd && nguoi[b.i] && b.may && !luat.xong) { const [x, y] = b.vai === AN ? chieu(b.x, 3, b.z) : chieu((b.doi ? 1 : -1) * SAN.nem, SAN.be[1] + 3.4, SAN.be[2]); mayChoiHo(c, clamp(x + (b.vai === AN ? 0 : b.doi ? 92 : -92), 150, 1130), clamp(y + (b.vai === AN ? -40 : 34), 90, 560), { t, so: b.i + 1 }); }
    if (chuTo) chuLon(c, chuTo.s, { size: chuTo.size, loai: chuTo.loai, k: Math.min(1, chuTo.t * 5) });
  }

  /** Chuyện xảy ra trong trận. */
  const bung = (b, d, nem = false) => bat.push({ ...b, d, nem, t: 0.02 }), nghe = (px) => clamp(px / 9, -0.7, 0.7), daNoiLua = [false, false], CHUYEN = {
    nem(e) {
      const D = luat.dsDoi[e.d], X = (e.d ? 1 : -1) * SAN.nem, that = nguoiThat(e.i); D.ben = e.san ? 1 : -1; D.loai = e.loai; tieng('throw', { x: X / 5, vol: that ? 0.6 : 0.3, rate: e.loai === 'da' ? 0.75 : 1 }, !!that); if (e.diem) { nayDiem[e.d] = 1; bung({ x: X, y: SAN.be[1] + 2.9, z: SAN.be[2] + 0.4 }, e.diem, true); }
      if (!e.dung) { if (that) sfx('bad', { x: X / 5, vol: 0.45 }); input.buzz(that, 150, { fx: 'hit', text: e.loai === 'da' ? 'Đá sang sân bên kia!' : 'Ớt về sân mình!' }); } else input.buzz(that, 25);
    },
    nham(e) { if (nguoi[e.i]) nhacBan(e.i, CAU.nhamDa); },
    dop(e) { const { x, z } = luat.ban[e.i], that = nguoiThat(e.i); nayDiem[e.d] = 1; bung({ x, y: 2.7, z }, e.diem); tieng('nhai', { x: nghe(x), vol: that ? 0.9 : 0.55 }, !!that); bui.burst(x, 1.9, z + 0.3, ['#ff5a2a', '#ffd640', '#4f9a35'], 9, 2.8, 0.09); vong.go(x, 0.08, z, '#ffd640', 1.2, 0.35); input.buzz(that, 60, { fx: 'point', text: `+${e.diem}` }); khach[e.d]?.vui !== undefined && (khach[e.d].vui = 0.9); },
    trung(e) { const { x, z } = luat.ban[e.i], that = nguoiThat(e.i); nayDiem[e.d] = 1; bung({ x, y: 2.7, z }, e.diem); tieng('hit', { x: nghe(x), vol: that ? 0.8 : 0.45 }, !!that); voice(ghe[e.i].id, { x: nghe(x), vol: 0.6, rate: 0.85 }); bui.burst(x, 1.6, z, ['#8d99a3', '#c9d2d8', '#ffffff'], 14, 3.6, 0.13); if (that) day(0.09); input.buzz(that, 260, { fx: 'hit' }); },
    nat(e) { const o = kho.nat.find((q) => q.tu == null); if (o) { o.tu = 0; o.position.set(e.m.x, 0.06, e.m.z); o.no(0); } tieng('otNat', { x: nghe(e.m.x), vol: 0.4 }); },
    vo(e) { const o = kho.vo.find((q) => q.tu == null); if (o) { o.tu = 0; o.position.set(e.m.x, 0.06, e.m.z); o.no(0); } tieng('daVo', { x: nghe(e.m.x), vol: 0.5 }); vong.go(e.m.x, 0.06, e.m.z, '#e8dcc4', 1.4, 0.35); day(0.02); },
    lua(e) {
      const l = doi[e.d]; if (e.moi) { sfx('bocLua', { x: e.d ? 0.4 : -0.4, vol: 0.8 }); voice(ghe[l[AN]].id, { x: e.d ? 0.4 : -0.4, vol: 0.6 }); for (const i of l) { const p = ban[i].position; bui.burst(p.x, p.y + 1, p.z, ['#ff5a1f', '#ffb52e', '#fff07a'], 16, 4, 0.13, 2); input.buzz(nguoiThat(i), 160, { fx: 'point', text: 'Bốc lửa!' }); } } // đang cháy mà đầy thanh nữa thì lửa cháy lâu thêm, không kêu lại
      if (!daNoiLua[e.d]) { daNoiLua[e.d] = true; noi(e.d ? CAU.hoLua : CAU.rongLua, { nhe: true }).then((co) => { if (!co) daNoiLua[e.d] = false; }); } /* đang có câu khác thì để lần cháy sau */ tiengLua();
    },
    tat(e) { sfx('xiLua', { x: e.d ? 0.4 : -0.4, vol: 0.5 }); tiengLua(); },
    nhieu() { noi(CAU.nhieuDa, { can: true }); }, muoi() { noi(CAU.muoiGiay, { can: true }); },
    giay(e) { sfx(e.con > 3 ? 'tick' : 'count', { vol: e.con > 3 ? 0.8 : 0.5, rate: e.con > 3 ? 1 : 1 + (3 - e.con) * 0.08 }); }, xong() {},
  };
  /** Tiếng cháy nền, chung cho cả hai đội. */
  const tiengLua = () => { const co = !luat.xong && luat.dsDoi.some((D) => D.chay > 0); if (co !== chayLua) { chayLua = co; ambient(['breeze', 'bird', ...(co ? ['lua'] : [])]); } };
  /** Nhắc bạn đang đứng yên hoặc ném nhầm mãi: mỗi bạn nhiều nhất hai lần mỗi loại, đang có câu khác thì thôi. */
  const daNhac = new Map(), nhacBan = async (i, cau) => { const k = i + cau, n = daNhac.get(k) ?? 0; if (n >= 2) return; daNhac.set(k, n + 1); if (!await noi(cau, { nhe: true })) daNhac.set(k, n); };
  let choNhac = 0; function xemNhac(dt) { if ((choNhac -= dt) > 0) return; for (const b of luat.ban) { if (!nguoi[b.i] || b.may) continue; const vd = ghe[b.i].p.vd, yen = b.vai === AN ? b.yen : luat.dsDoi[b.doi].tuNem - (luat.dsDoi[b.doi].i ? 0 : 5); if (yen < 4) continue; choNhac = 7; nhacBan(b.i, b.vai === AN ? (vd ? CAU.buocAn : CAU.gatAn) : vd ? CAU.vungNem : CAU.gatNem); return; } }

  /** Cần gạt hoặc động tác của từng bạn vào luật. Bạn rớt mạng, ra khỏi khung hình thì máy chơi hộ. */
  function dieuKhien() {
    ghe.forEach((g, i) => {
      if (!nguoi[i]) return; const p = g.p, vang = p.online === false, b = luat.ban[i]; if (b.may !== vang) { luat.thay(i, vang); if (vang) { sfx('lost'); if (p.vd) noi(CAU.mayHo, { can: true }); } } if (vang) return;
      if (!p.vd) luat.gat(i, p.x, p.y); else if (b.vai === AN) luat.dung(i, p.x, p.y); else if (p.nem) luat.vung(i, p.nem);
    });
  }
  async function choi(muc) {
    boBe(); for (const o of Object.values(mon)) o.visible = false; phan.forEach((p) => p.vd?.don()); t = 0; bat = []; music('arena'); ambient(['breeze', 'bird']);
    kho = taoKho(); khach = taoKhach(); bui = new Puffs(260); khoi = new Puffs(90, new THREE.SphereGeometry(1, 12, 9)); khoi.material.emissive.set('#8f8a86'); vong = new Rings(16, !calm()); root.add(bui, khoi, vong); luat = new KhongCay({ doi, cua, nguoi, muc, vd: vd2.length > 0 });
    for (const b of luat.ban) { const o = ban[b.i], s = b.doi ? 1 : -1; o.visible = true; o.rotation.set(0, 0, 0); if (b.vai === NEM) o.position.set(s * SAN.nem, SAN.be[1], SAN.be[2] + 0.35); else { o.position.set(b.x, 0.06, b.z); b.nga = 0; b.v = 0; } } luat.dsDoi.forEach((D, d) => { D.ben = d ? 1 : -1; D.loai = 'ot'; });
    // máy quay sát chảo ớt và hai bạn ném, rồi lùi ra thấy cả hai sân
    const GAN = { pos: [0, 3.9, 3], look: [0, 3, -4.7], fov: 34 }; let s = 0; const nhin = () => { const u = em(clamp((s - 2.2) / 1.5, 0, 1)); cam.fov = tron(GAN.fov, NHIN.fov, u); cam.position.set(...GAN.pos.map((q, n) => tron(q, NHIN.pos[n], u))); cam.lookAt(...GAN.look.map((q, n) => tron(q, NHIN.look[n], u))); lac(); khung.ong(cam); };
    const san = (dt) => { chung(dt); s += dt; theo(dt); }; khung.dat((c) => { const a = clamp(Math.min(s * 4, (2.5 - s) * 5), 0, 1); if (a > 0) { c.globalAlpha = a; ruyBang(c, 640, 610, 700, 108, 'Ăn ớt, né đá!'); c.globalAlpha = 1; } }); M.man = { tick: san, cam: nhin }; bao();
    await ui.sleep(0.5); sfx('gate', { vol: 0.6 }); voice(ghe[doi[0][NEM]].id, { x: -0.4, vol: 0.8 }); await ui.sleep(1); voice(ghe[doi[1][NEM]].id, { x: 0.4, vol: 0.8 }); await ui.sleep(0.8); sfx('whoosh', { vol: 0.6 }); await ui.sleep(1.5);
    hienBang = 0; khung.dat(veBang); ui.canPause = true; for (const [so, c] of [['3', 'ba'], ['2', 'hai'], ['1', 'mot']]) { hien(so, 'dem', 0.72, 230); noi(CAU[c]); sfx('count'); sfx('drum', { vol: 0.6 }); await ui.sleep(0.78); } hien('Bắt đầu!', 'dau', 0.9, 170); noi(CAU.batDau); sfx('go'); sfx('drum'); ghe.forEach((_, i) => input.buzz(nguoiThat(i), 80));
    let dang = true, het; M.dang = true; trongTran(true); M.man.tick = (dt) => {
      if (dang) { dieuKhien(); if ((baoLuc -= dt) < 0) { baoLuc = 2; bao(); } } const n = Math.max(1, Math.ceil(dt * 60 - 0.01)); for (let k = 0; k < n; k++) luat.buoc(dt / n); for (const e of luat.lay()) CHUYEN[e.t]?.(e); if (dang) { xemNhac(dt); if (luat.xong) { dang = false; tiengLua(); het(); } } san(dt);
    };
    await new Promise((r) => { het = r; }); M.dang = false; trongTran(false); G.doiLuot(); await ui.sleep(0.45); hien('Kết thúc!', 'ket', 1.8, 170); noi(CAU.ketThuc, { ngay: true }); sfx('bell'); sfx('drum'); sfx('xiLua', { vol: 0.6 }); await ui.sleep(1.9);
    await an(luat.thang); ui.canPause = false; return luat.hang();
  }
  /** Cả bốn nhảy xuống sân cỏ: đội thắng ăn mừng, đội thua bốc khói. Hòa thì cùng mừng. */
  async function an(thang) {
    const tu = ban.map((b) => b.position.clone()), toi = luat.ban.map((b) => [(b.doi ? 1 : -1) * SAN.x + (b.vai === NEM ? -1.1 : 1.1) * (b.doi ? -1 : 1), SAN.z + (thang === null || b.doi === thang ? 0.9 : 0.2)]), nhat = (i) => thang === null || cua[i].doi === thang; let s = 0, dap = false; const LAU = 0.75;
    music('win'); ambient([]); for (const k in kho) for (const o of kho[k]) { o.visible = false; o.tu = null; } khach.forEach((g) => { g.vui = 9; });
    khung.dat((c) => { if (s > LAU) doiThang(c, thang, { k: Math.min(1, (s - LAU) * 3) }); });
    M.man = { tick(dt) {
      chung(dt); s += dt; const u = clamp(s / LAU, 0, 1); ban.forEach((b, i) => { b.position.set(tron(tu[i].x, toi[i][0], u), tron(tu[i].y, 0.06, u) + Math.sin(u * Math.PI) * 1.5, tron(tu[i].z, toi[i][1], u)); b.dien(dt, { viec: u < 1 || nhat(i) ? 'mung' : 'khoi' }); if (u >= 1 && !nhat(i)) xiKhoi(dt, b.position); }); veKhach(dt); bui.update(dt); khoi.update(dt); vong.update(dt); rung *= Math.exp(-7 * dt);
      if (u >= 1 && !dap) { dap = true; day(0.12); sfx('land'); sfx('win'); ban.forEach((b, i) => { const p = b.position; vong.go(p.x, 0.06, p.z, nhat(i) ? '#ffe27a' : '#cfd6da', 1.8, 0.5); if (nhat(i)) { bui.burst(p.x, 0.3, p.z, GIAY, 16, 5, 0.13); input.buzz(nguoiThat(i), 400, { fx: 'win' }); } }); }
      if (dap && Math.random() < dt * 34) { const X = thang === null ? rand(-7, 7) : (thang ? 1 : -1) * SAN.x + rand(-2.8, 2.8); bui.one(X, 6, SAN.z + rand(-1.5, 2), rand(-0.6, 0.6), -1, 0, GIAY[Math.floor(rand(6))], 0.1, 2.6, 1.2); }
    }, cam() { const u = em(clamp(s / 1.1, 0, 1)), B = [0, 6.4, 15.6], L = [0, 2.1, 0]; cam.fov = tron(NHIN.fov, 34, u); cam.position.set(...NHIN.pos.map((q, n) => tron(q, B[n], u))); cam.lookAt(...NHIN.look.map((q, n) => tron(q, L[n], u))); lac(); khung.ong(cam); } };
    await ui.sleep(LAU + 0.5); voice(ghe[doi[thang ?? 0][NEM]].id, { vol: 1 }); await ui.sleep(0.7); voice(ghe[doi[thang ?? 1][AN]].id, { vol: 1 }); await ui.sleep(2.2);
  }

  const G = {
    pad: { kind: 'stick', a: '', b: '', vai: [{ ten: 'Bạn ném', ngang: 1, hint: 'Gạt cần về sân muốn ném' }, { ten: 'Bạn ăn', hint: 'Gạt cần để chạy, ớt tới miệng là tự đớp' }, { ten: 'Bạn ném', ngang: 1, hint: 'Bạn ăn đang làm thử, chờ chút nhé' }, { ten: 'Bạn ăn', hint: 'Bạn ném làm thử trước, chờ chút nhé' }], hint: '' },
    the: { tick(dt) { chung(dt); be?.dien(dt, { viec: 'dop', u: 0.2 + Math.sin(t * 2) * 0.04, lua: 0.85 }); }, cam() { cam.fov = 40; cam.position.set(-SAN.x + 0.6, 1.3, SAN.z + 5.6); cam.lookAt(-SAN.x, 1.78, SAN.z); khung.ong(cam, 0, 74); } },
    theDoi, phan, bao, choi, /** Bạn nghỉ thì máy chơi thay, nên bốn bạn vẫn có máy. */ coMay: nguoi.some((q) => !q), get luat() { return luat; },
    /** Tên bảng hạng và câu đọc: thắng thua tính theo đội. */
    ketQua: () => { const w = luat.thang; return w === null ? { title: 'Hai đội hòa nhau!', doc: CAU.hoa } : { title: `${DOI[w].ten} thắng!`, doc: [w ? CAU.hoThang : CAU.rongThang, CAU.voTay] }; },
    /** Chơi vận động: mỗi làn đọc động tác theo vai của bạn đứng ở làn đó. */
    vd: vd2.length ? { can: vd2.map((g) => g.p.lan), kieu: Array.from({ length: 4 }, (_, l) => { const g = vd2.find((q) => q.p.lan === l); return g ? KIEU[cua[g.i].vai] : null; }) } : null,
    doi, cua, /** Chơi xong một lượt: lần sau đúng các bạn này thì đổi vai, còn bạn nghỉ thì bạn đó vào. */ doiLuot() { if (daDoi) return; daDoi = true; nho.luot.set(ai, luotNay + 1); for (const k of vdVao) nho.dem.set(k, (nho.dem.get(k) ?? 0) + 1); }, dong() { phan.forEach((p) => p.vd?.don()); free(root); },
  };
  return G;
}
