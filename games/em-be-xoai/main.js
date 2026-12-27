// Baby Mango: New World Adventure. Hai chế độ của game gốc (Phiêu lưu, Tiệc), mở sẵn hết. Mỗi trò là một file trong tro/.
import { THREE, createStage } from '/shared/stage.js';
import { Input } from '/shared/input.js';
import { UI, esc, lineup, goHome, addStars } from '/shared/ui.js';
import { sfx, music, ambient } from '/shared/audio.js';
import { OPT, ART, WHO, nameOf, versionMac } from '/shared/who.js';
import { icon } from '/shared/icons.js';
import { calm } from '/shared/fx.js';
import { atDetail, free } from '/shared/art/ve.js';
import { makeHero } from '/shared/art/heroes.js';
import { CHO_NGOI } from '/shared/art/trung-da.js';
import { NANG, NHIN, makeCanh, makeVach } from '/shared/art/vach-nui.js';
import { O_THE, theBonBan, theTroChoi } from '/shared/art/bang-tay-du.js';
import { makeTheBai, denNhanVat } from '/shared/art/the-bai.js';
import { Khung } from '/shared/khung.js';
import { phoiDo, boBua, boCu, boDau } from './phoi-do.js';
import { CAU, CO_TEN, docHuongDan, noi } from '/shared/doc.js';
import { buocNao } from '/shared/art/bang-van-dong.js';
import { taoVanDong } from '/shared/van-dong/man.js';
import { taoTruyen } from './hanh-trinh.js';
import { PHIM } from './loi-phim.js';
import { TRO, CHUONG, LAM_ROI, LAM_DO, cong, xep, tuiTro } from './danh-sach.js';

document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: '/games/em-be-xoai/bm.css' }));
const input = new Input(), stage = createStage({ fov: 38, far: 500 }), { scene, camera: cam, renderer, sun, hemi } = stage, ui = new UI(input, stage), khung = new Khung();
Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 }); sun.shadow.radius = 3;
const PAD = { menu: { kind: 'stick', a: 'CHỌN', b: 'LẠI' }, phoi: { kind: 'stick', a: 'XONG', b: 'BỪA', hint: 'Lên xuống chọn chỗ mặc, trái phải đổi đồ' }, qua: { kind: 'stick', a: 'TIẾP', b: '' } };
const MUC = [['de', 'Dễ', 'Máy chậm, hay quên. Hợp với bé nhỏ', '#43b649'], ['thuong', 'Thường', 'Máy chơi vừa sức', '#ff9f1c'], ['ac', 'Ác mộng', 'Máy nhanh, né giỏi, không nhường', '#ee4b33']];

/* ---------- Bản hình nào chạy: ?v= để thử > cấu hình admin > tự chọn theo sức máy ---------- */
const ep = Number(new URLSearchParams(location.search).get('v')), AUTO = !OPT['bm.v'] || OPT['bm.v'] === 'auto', ngay = () => new Date().toDateString(); let autoV = 3;
try { const m = JSON.parse(localStorage.getItem('bm.may')); if (m?.day === ngay()) autoV = m.v; } catch { /* chưa đo lần nào */ }
/** Nền mặc định: bãi đá trên đỉnh núi, dùng cho menu và trò 1. Trò nào có nền riêng thì file của trò xuất `nen` cùng dạng này. */
const NUI = { ten: 'vach', nang: NANG, duyet: (art) => art.vach?.['vach-nui'], tao(v) { const root = new THREE.Group(), [vach, canh] = atDetail(v, () => [makeVach(v), makeCanh(v)]); root.add(vach, canh); return { root, vach, canh, tick(dt, t) { vach.tick(dt, t); canh.tick(dt, t); } }; } }, daDung = new Map();
const gan = (list, v) => { const l = list?.length ? list : [3]; return l.filter((k) => k <= v).at(-1) ?? l[0]; }, muon = () => (ep >= 1 && ep <= 3 ? ep : AUTO ? autoV : Number(OPT['bm.v'])), banHinh = (n = NUI) => gan(n.duyet(ART), muon());
const do_ = { t: 0, n: 0, cu: 0, ratio: Math.min(devicePixelRatio, 1.6), fps: 0, cpu: 0, truoc: 0, tran: false }, GOC = do_.ratio, datNet = (r) => { do_.ratio = r; renderer.setPixelRatio(r); renderer.setSize(innerWidth, innerHeight, false); };
/** Máy yếu dần thì bớt điểm ảnh trước, vẫn chậm thì trò sau dùng bản nhẹ hơn. Nhớ tới hết ngày. */
function doSuc() {
  const now = performance.now(), g = do_, hut = now - g.cu; g.cu = now; if (hut > 500 || document.hidden || !M.dang) { g.t = now + 1500; g.n = 0; return; } if (now < g.t) return; g.n++; if (now - g.t < 3000) return; g.fps = g.n / (now - g.t) * 1000; g.t = now; g.n = 0;
  if (g.fps >= 45 || g.tran) return;
  // bớt điểm ảnh rồi mà không nhanh hơn, máy thì đang rảnh: màn hình bị khóa 30 hình một giây (chế độ tiết kiệm pin), trả lại độ nét và giữ nguyên bản hình
  if (g.truoc && g.fps < g.truoc * 1.12 && g.cpu < 9) { g.tran = true; datNet(GOC); return; }
  if (g.ratio > 0.8) { g.truoc = g.fps; datNet(Math.max(0.75, g.ratio * 0.8)); g.t = now + 600; return; }
  if (AUTO && !ep && g.fps < 38 && autoV > 1 && !g.thap) { g.thap = true; autoV--; try { localStorage.setItem('bm.may', JSON.stringify({ day: ngay(), v: autoV })); } catch { /* bộ nhớ đầy */ } }
}

/* ---------- Dùng chung cho mọi trò ---------- */
const M = { /** Nhân vật của các bạn đang chờ lượt. */ cho4: () => cho.map((p) => p.animal), stage, khung, input, ui, ghe: [], nen: null, man: null, v: 3, muc: 'thuong', dang: false, sang, veGhe, tim: (p, so, con, loai, diem) => { if (p?.key?.startsWith('pad:')) input.send({ t: 'tim', id: p.key.slice(4), so, con, loai, diem }); } };
function sang(kieu) { const NANG = (M.nen?.loai ?? NUI).nang; hemi.color.set(NANG.tren); hemi.groundColor.set(NANG.duoi); sun.color.set(NANG.color); sun.position.set(...NANG.pos); hemi.intensity = kieu === 'dung' ? 1.25 : NANG.nen; sun.intensity = kieu === 'dung' ? 1.5 : NANG.power; }
/** Đổi sang nền `loai`. Nền dựng rồi thì giữ lại dùng tiếp, đổi version thì dọn bản cũ. */
function dungNen(loai = NUI) { const v = banHinh(loai); let n = daDung.get(loai.ten); M.v = v; if (M.nen && M.nen === n && n.v === v) return; M.nen?.root.removeFromParent(); if (n && n.v !== v) { free(n.root); n = null; } if (!n) { n = Object.assign(loai.tao(v), { v, loai }); daDung.set(loai.ten, n); } scene.add(n.root); scene.fog = loai.suong?.() ?? null; M.nen = n; }

/* ---------- Bốn chỗ ngồi: người thật trước, máy cho đủ ---------- */
const daChoi = new Map(); let luot = 0, may = [], cho = [];
function veGhe(i) { const g = M.ghe[i], cu = g.h; g.h = makeHero(g.id, { v: g.hv, color: g.color, bo: g.bo }); if (cu) { cu.removeFromParent(); bo(cu); } }
const bo = (root) => root.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); for (const m of [].concat(o.material)) { if (m.map && !m.map.userData?.shared) m.map.dispose(); m.dispose(); } } });
/** Xếp chỗ. Hơn bốn bạn thì ai chơi ít hơn được vào trước, bạn còn lại chờ lượt sau. `giu` là chưa tính một lượt chơi. */
function xepGhe(giu = false) {
  if (VD.on && VD.cho.length) { const cu = M.ghe, moi = VD.ghe(); cho = VD.doi(); M.ghe = moi.map((g) => { g.hv = versionMac(g.id); const s = cu.find((q) => q.h && q.id === g.id && q.hv === g.hv && q.color === g.color && JSON.stringify(q.bo) === JSON.stringify(g.bo)); if (s) { g.h = s.h; s.h = null; } return g; }); donGhe(cu); return; }
  const on = input.players.filter((p) => p.online), vao = [...on].sort((a, b) => (daChoi.get(a.key) ?? 0) - (daChoi.get(b.key) ?? 0) || a.idx - b.idx).slice(0, 4).sort((a, b) => a.idx - b.idx); if (!giu) vao.forEach((p) => daChoi.set(p.key, ++luot)); cho = on.filter((p) => !vao.includes(p));
  const trung = new Set(vao.map((p) => p.animal)); may = may.filter((b) => !trung.has(b.animal)); if (may.length < 4 - vao.length) { const co = new Set([...trung, ...may.map((b) => b.animal)]); for (const b of lineup({ players: vao }, 8).filter((q) => q.bot && !co.has(q.animal))) { if (may.length >= 4 - vao.length) break; may.push(Object.assign(b, { key: 'may:' + b.animal, boMay: boBua() })); } }
  const cu = M.ghe; M.ghe = [...vao, ...may.slice(0, 4 - vao.length)].map((p, i) => { const color = CHO_NGOI[i].color, hv = versionMac(p.animal), g = { i, p, may: !!p.bot, id: p.animal, ten: p.name, color, hv, bo: p.bot ? p.boMay : boCu(p.key) ?? p.boTam ?? (p.boTam = boDau(i)) }; const s = cu.find((q) => q.p.key === p.key && q.id === g.id && q.color === color && JSON.stringify(q.bo) === JSON.stringify(g.bo)); if (s?.h) { g.h = s.h; s.h = null; } return g; });
  donGhe(cu);
}
/** Dọn nhân vật của ghế cũ không dùng lại, dựng nhân vật còn thiếu, báo màu cho điện thoại. */
function donGhe(cu) { cu.forEach((g) => { if (g.h) { g.h.removeFromParent(); bo(g.h); } }); M.ghe.forEach((g, i) => { if (!g.h) veGhe(i); }); for (const g of M.ghe) if (!g.may) { g.p.color = g.color; if (g.p.key.startsWith('pad:')) input.send({ t: 'color', id: g.p.key.slice(4), color: g.color }); } }
const laNguoi = () => (VD.on ? VD.cho.filter((c) => c.p) : input.players.filter((p) => p.online)).length;

/* ---------- Khung hình ---------- */
function ve() { const t0 = performance.now(), m = M.man; if (m?.ve3d) m.ve3d(); else { renderer.setViewport(0, 0, innerWidth, innerHeight); m?.cam(); renderer.render(scene, cam); } khung.ve(); do_.cpu += (performance.now() - t0 - do_.cpu) * 0.05; }
let boQua = null; stage.loop((dt) => { input.poll(); VD.nhip(dt); ui.update(dt); if (boQua && !ui.paused && !ui.menu && input.players.some((p) => p.aHit)) boQua(); if (!ui.paused && stage.render === ve) { M.man?.tick(dt); doSuc(); } });
/** Đợi `s` giây, bấm A thì qua luôn. */
const doi = (s) => new Promise((r) => { let x = false; const het = () => { if (x) return; x = true; boQua = null; r(); }; ui.sleep(0.5).then(() => { if (!x) boQua = het; }); ui.sleep(s).then(het); });
/** Chuyển màn: mây tím khép vào, đổi cảnh, rồi mở ra. `mau` là 'trang' thì lóe trắng thay cho mây tím. */
const man = document.createElement('div'); man.className = 'bm-man'; document.querySelector('#ui').append(man);
const khep = async (f, mau = '') => { const nhanh = calm(); man.classList.toggle('trang', mau === 'trang'); man.classList.add('dong'); await new Promise((r) => setTimeout(r, nhanh ? 60 : 260)); await f(); ve(); await new Promise((r) => setTimeout(r, 40)); man.classList.remove('dong'); };

const nenMenu = () => { dungNen(); sang('san'); M.nen.vach.lai(); khung.dat(null); let t = 0; M.man = { tick(dt) { t += dt; M.nen.tick(dt, t); }, cam() { cam.fov = 44; const a = Math.sin(t * 0.09) * 0.5; cam.position.set(Math.sin(a) * 25, 8 + Math.sin(t * 0.13), Math.cos(a) * 25); cam.lookAt(0, 0.4, -2); khung.ong(cam); } }; stage.render = ve; };

const VD = M.VD = taoVanDong({ M, khep, xepGhe });
/** Màn chờ, bản đồ, lời kể. Chơi tiếp chuyến trước thì máy vẫn là các bạn cũ. */
const TR = taoTruyen({ M, khep, xepGhe, nenMenu, pad: PAD.menu, mot: (...a) => mot(...a), datMay: (l) => { may = l.filter((g) => WHO.includes(g.id)).map((g) => ({ bot: true, key: 'may:' + g.id, idx: 0, name: nameOf(g.id), animal: g.id, x: 0, y: 0, a: false, b: false, boMay: g.bo ?? boBua() })); } });

/* ---------- Một trò, từ thẻ trò chơi tới lúc có hạng ---------- */
async function choiTro(tro, truyen = false) {
  let g, the, sc, mod; if (VD.hong) await VD.moLai(); input.layout(PAD.qua); xepGhe();
  await TR.cho([async () => { mod = await (tro.nap ?? tro.thu)(); }, () => { dungNen(mod.nen); sang('san'); }, () => { g = M.tro = mod.tao(M); }, () => renderer.compileAsync?.(scene, cam).catch(() => {})], { trum: tro.trum ? tro : null, truyen });
  await khep(() => { let t = 0; M.man = { tick(dt) { t += dt; g.the.tick(dt); }, cam: g.the.cam }; khung.dat((c) => theTroChoi(c, { t, ten: tro.ten, cau: tro.cau, so: tro.so, tong: TRO.length })); stage.render = ve; noi([tro.ten, tro.cau + '!'], { cho: 0.5 }); });
  music('hub'); sfx('whoosh'); sfx('gate', { vol: 0.8 }); await doi(3.2); const luotSau = cho.length ? `Lượt sau: ${cho.map((p) => p.name).join(', ')}` : ''; let donThe;
  if (g.theDoi) { // trò chia đội: thẻ hai đội, giọng đọc nói ai làm gì
    const d = g.theDoi(); donThe = d.don; await khep(() => { let t = 0; M.man = { tick(dt) { t += dt; d.tick(dt); }, ve3d: d.ve3d }; khung.dat((c) => d.ve(c, { t, duoi: luotSau })); noi(d.doc, { cho: 0.45 }); }); sfx('swipe'); await doi(d.giay);
  } else {
    await khep(() => { sc = new THREE.Scene(); denNhanVat(sc); the = makeTheBai(M.ghe.map((q) => q.h)); sc.add(the); let t = 0; const con = new THREE.PerspectiveCamera(13, 1, 0.1, 60); M.man = { tick(dt) { t += dt; M.ghe.forEach((q, i) => q.h.pose(dt, { cheer: t > 0.5 + i * 0.55 && t < 1.5 + i * 0.55 })); }, ve3d() { the.ve(renderer, sc, con, (i) => khung.o(O_THE[i])); renderer.setViewport(0, 0, innerWidth, innerHeight); } }; khung.dat((c) => theBonBan(c, { ten: M.ghe.map((q) => q.ten), may: M.ghe.map((q) => q.may), t, tieu: luotSau || tro.ten })); });
    donThe = () => { M.ghe.forEach((q) => q.h.removeFromParent()); the.children.forEach((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.map.dispose(); o.material.dispose(); } }); sc.traverse((o) => { if (o.isLight) o.dispose(); }); }; sfx('swipe'); await doi(3.4);
  }
  // có bạn chơi vận động: chưa đủ người trong khung hình thì vào chỗ lại, rồi mới đọc động tác theo trò này
  // trò có nhiều kiểu vận động thì chọn kiểu trước; kiểu phải dang tay thì hai bạn đứng xa nhau hơn
  if (VD.on && g.chonVd && M.ghe.some((q) => q.p.vd)) { await g.chonVd({ khep, truoc: donThe }); donThe = null; }
  const vd = VD.on && g.vd && M.ghe.some((q) => q.p.vd) ? g.vd : null; if (vd) VD.vd.xa = !!vd.xa; if (vd && (VD.thieu(vd.can) || VD.gan())) await VD.vaoCho({ nhanh: true, can: vd.can }); if (VD.on) VD.vd.dung(vd ? g.vd.kieu : null); input.layout(g.pad); const mo = g.pad.tim ?? (g.pad.nut || g.pad.keo ? 1 : 0); if (!g.bao) M.ghe.forEach((q, i) => { if (!q.may) M.tim(q.p, i + 1, mo, false); }); if (mo || g.bao) cho.forEach((p) => M.tim(p, 0, 0, false));
  // trò chia vai thì mỗi vai một tờ hướng dẫn, chỉ các bạn vai đó làm thử; trò khác thì cả bốn bạn cùng một tờ
  const phan = g.phan ?? [{ ai: [0, 1, 2, 3], hd: g.hd, vd, loi: g.loi, thu: g.thu, lau: g.lau }]; if (vd) VD.kieu = 'cho'; let lui; for (const [k, p] of phan.entries()) { lui = await huongDan(p, !!vd, k ? null : donThe); if (lui) break; } VD.kieu = null;
  if (lui) { await khep(() => { VD.vd?.dung(null); if (!g.phan) vd.don(); g.dong(); nenMenu(); }); return null; } noi(CAU.duoc);
  if (!g.choi) { await ui.sleep(1.2); await khep(() => { VD.vd?.dung(null); g.dong(); nenMenu(); }); return null; } // trò đang làm dở, mới có tới hướng dẫn
  await khep(() => { if (!phan.length) donThe?.(); }); const hang = await g.choi(M.muc); M.dang = false; VD.vd?.dung(null); g.ket = () => { g.dong(); }; return { hang, dong: g.ket };
}
/** Một tờ hướng dẫn: các bạn `p.ai` làm thử, đủ dấu tích thì xong; bỏ máy đi chỗ khác thì 25 giây sau tự xong. `lui`: hai tay sau đầu là thôi. Trả về 'lui' nếu bỏ trò. */
async function huongDan(p, lui, truoc) {
  const vd = p.vd, xong = [0, 0, 0, 0], thu = p.ai.map((i) => { const q = M.ghe[i]; return { i, q, cho: q.may ? 0.9 + Math.random() * 1.5 : p.lau ?? (q.p.vd ? 45 : 25) }; }); let t = 0, het, ra = null; const ket = new Promise((r) => { het = (k) => { ra ??= k ?? ''; r(ra); }; }), dh = vd ? docHuongDan(vd.bang, vd.kieu) : null;
  if (!vd) noi(p.loi.map((k) => CAU[k]), { cho: 0.5 });
  await khep(() => { truoc?.(); const hd = vd?.hd ?? p.hd; M.man = { cam: hd.cam, ve3d: hd.ve3d, tick(dt) { t += dt; hd.tick(dt); if (t > 0.3) dh?.buoc(buocNao(vd.bang, vd.t).i); if (lui && !ui.menu && VD.hit.some((e) => e.bam === 've')) { sfx('back'); het('lui'); } for (const s of thu) { const { i, q } = s; if (s.xong) { xong[i] = Math.min(1, xong[i] + dt * 5); continue; } s.cho -= dt; if (s.cho <= 0 || (q.p.online === false && !q.p.vd) || (!q.may && (q.p.vd ? !vd || vd.thu(q.p, s, dt, i) : p.thu(q.p, s, dt, i)))) { s.xong = true; sfx('ok', { x: (i - 1.5) * 0.4, rate: 1 + i * 0.12 }); if (!q.may) input.buzz(q.p, 60, { fx: 'point', text: 'Được rồi!' }); if (thu.every((k) => k.xong)) ui.sleep(1).then(() => het()); } } } }; khung.dat((c) => hd.ve(c, { t, xong })); });
  return ket;
}

/** Bảng hạng. `rows`: [{ i, hang, diem }]. */
async function bang({ title, doc, rows, stars = 0, options, dong }) {
  khung.dat(null); dong?.(); music('win'); ambient([]); input.layout(PAD.menu); if (stars) addStars(stars);
  const k = await ui.results({ title, doc, unit: icon('kinh'), stars, options, rows: rows.map((r) => { const g = M.ghe[r.i]; return { p: { name: g.ten, animal: g.id, color: g.color, bot: g.may, bo: g.bo }, place: r.hang, value: r.diem }; }) }); nenMenu(); return k;
}
const ten = (l) => l.map((i) => esc(M.ghe[i].ten)).join(', '), nhat = (rows) => { const l = rows.filter((r) => r.hang === 1).map((r) => r.i); return l.length > 1 ? `${ten(l)} cùng về nhất!` : `${ten(l)} về nhất!`; };
/** Câu đọc kết quả: hòa thì đọc tên từng bạn. */
const docNhat = (rows, cau) => { const l = rows.filter((r) => r.hang === 1).map((r) => M.ghe[r.i].ten); return l.length > 1 ? [...l, CAU.cungNhat] : [cau(l[0]), CAU.voTay]; };
const HOME = { icon: 'home', title: 'Về sảnh', color: 'var(--do)' }, LAI = { icon: 'retry', title: 'Chơi lại', color: 'var(--la)' };
/** Chơi lẻ một trò, chơi lại bao nhiêu lần cũng được. Trả về 'chon' hoặc 'ke'. `nhan`: đang đi Phiêu lưu, đưa kết quả cho bản đồ cộng; trận cuối chương thưởng gấp đôi. */
async function mot(tro, ke = null, nhan = null) {
  for (;;) { const r = await choiTro(tro, !!nhan); if (!r) return 'chon'; if (nhan) { if (tro.trum) r.hang.forEach((h) => { h.thuong *= 2; }); nhan(r.hang); } const rows = r.hang.map((h) => ({ i: h.i, hang: h.hang, diem: h.thuong })), o = [...(nhan ? [{ icon: 'map', title: 'Đi tiếp', color: 'var(--la)', k: 'chon' }] : ke ? [{ icon: 'play', title: 'Trò tiếp theo', color: 'var(--la)', k: 'ke' }] : []), { ...LAI, k: 'lai', color: ke || nhan ? 'var(--lam)' : 'var(--la)' }, { icon: 'may', title: `Máy: ${MUC.find((m) => m[0] === M.muc)[1]}`, color: 'var(--tim)', k: 'muc' }, ...(nhan ? [] : [{ icon: 'map', title: 'Chọn trò khác', color: 'var(--vang)', k: 'chon' }]), { ...HOME, k: 've' }].filter((q) => q.k !== 'muc' || M.tro.coMay || M.ghe.some((g) => g.may));
    let k = o[await bang({ ...(M.tro.ketQua?.() ?? { title: nhat(rows), doc: docNhat(rows, CO_TEN.nhat) }), rows, stars: 2, options: o, dong: r.dong })].k; if (k === 'muc') { await chonMuc(); k = 'lai'; } if (k === 've') { goHome(); return 've'; } if (k !== 'lai') return k; }
}
/** Tiệc: chơi nhiều trò liền nhau, gom kinh thư. `lay(n)` trả về trò thứ n, null là hết. */
async function tiec(lay, nhan) {
  let tong = null; for (let n = 0; ; n++) { const tro = lay(n); if (!tro) return; const r = await choiTro(tro); if (!r) return; tong = cong(tong, r.hang); const het = lay(n + 1, true) == null, rows = xep(tong).map((q) => ({ i: q.i, hang: q.hang, diem: q.tong }));
    const k = await bang({ doc: het ? docNhat(rows, CO_TEN.tiec) : `Hết trò ${n + 1}!`, title: het ? `${ten(rows.filter((q) => q.hang === 1).map((q) => q.i))} vô địch bữa tiệc!` : `Sau trò ${n + 1}${nhan(n)}`, rows, stars: het ? 4 : 1, dong: r.dong, options: het ? [{ icon: 'cup', title: 'Mở tiệc khác', color: 'var(--la)' }, HOME] : [{ icon: 'play', title: 'Trò tiếp theo', color: 'var(--la)' }, { icon: 'cup', title: 'Nghỉ tiệc', color: 'var(--vang)' }, HOME] }); if (k === (het ? 1 : 2)) { goHome(); return 've'; } if (het || k === 1) return; }
}

/* ---------- Các màn chọn ---------- */
async function chonMuc() { if (laNguoi() >= 4) return true; const k = await ui.choose({ title: 'Máy chơi giỏi cỡ nào?', start: Math.max(0, MUC.findIndex((m) => m[0] === M.muc)), options: MUC.map(([, title, text, color], i) => ({ art: `<span class="bm-may">${icon('may').repeat(i + 1)}</span>`, title, text, color })) }); if (k < 0) return false; M.muc = MUC[k][0]; try { localStorage.setItem('bm.muc', M.muc); } catch { /* bộ nhớ đầy */ } return true; }
const the = (t) => ({ art: t.nap ? `<img alt="" src="/games/em-be-xoai/anh/${t.so}.webp">` : `<b class="bm-so">${t.so}</b>`, title: t.ten, text: t.nap ? t.cau : 'Chưa làm', color: t.trum ? '#ee4b33' : '#2f9be6', off: !t.nap });
/** Phiêu lưu: chọn chương rồi đi trên bản đồ. Chương nào chưa có trò thì chưa mở. */
async function phieuLuu() {
  for (;;) {
    const c = await ui.choose({ title: 'Phiêu lưu', sub: 'Xoài và Be chui qua hốc cây rồi lạc vào thế giới Tây Du Ký', options: [...CHUONG.map((q) => { const n = q.tro.filter((t) => t.nap).length; return { art: `<b class="bm-so">${q.so}</b>`, title: q.ten, text: n ? `Đi được ${n} trên ${q.tro.length} nơi` : 'Chưa làm', color: q.color, off: !n }; }), { art: icon('play'), title: 'Xem phim', text: 'Xem lại truyện mở đầu', color: '#9a5be0' }] }); if (c < 0) return;
    if (c === CHUONG.length) { const DS = Object.entries(PHIM), k = await ui.choose({ title: 'Xem phim', options: DS.map(([, p], i) => ({ art: `<b class="bm-so">${i + 1}</b>`, title: p.ten, text: p.canh[0][1], color: ['#9a5be0', '#ff9f1c'][i % 2] })) }); if (k >= 0) { await TR.xemPhim([DS[k][0]]); input.layout(PAD.menu); } continue; }
    if (await TR.chuong() === 've') return 've';
  }
}
async function choiTiec() {
  for (;;) { const k = await ui.choose({ title: 'Tiệc', sub: `Chơi nhiều trò liền nhau, ai gom nhiều ${icon('kinh')} nhất thì thắng`, options: [{ art: icon('gio'), title: 'Chơi theo giờ', text: 'Máy bốc trò, hết giờ thì tổng kết', color: '#ff9f1c' }, { art: icon('sach'), title: 'Tự chọn danh sách', text: 'Mình xếp những trò muốn chơi', color: '#9a5be0' }, { art: icon('trung'), title: 'Chơi một trò', text: 'Chọn một trò rồi vào luôn', color: '#43b649' }] }); if (k < 0) return;
    if (k === 0) { const P = [5, 10, 15, 30], p = await ui.choose({ title: 'Chơi bao lâu?', options: P.map((n, i) => ({ art: `<b class="bm-so">${n}</b>`, title: `${n} phút`, color: ['#43b649', '#2f9be6', '#ff9f1c', '#ee4b33'][i] })) }); if (p < 0) continue; const het = performance.now() + P[p] * 60000, boc = tuiTro(LAM_ROI); if (await tiec((n, hoi) => (n && performance.now() > het ? null : hoi ? true : boc()), () => `, còn ${Math.max(0, Math.ceil((het - performance.now()) / 60000))} phút`) === 've') return 've'; continue; }
    if (k === 1) { const ds = []; let o = 0; for (;;) { const l = LAM_ROI, p = await ui.choose({ title: 'Xếp danh sách trò', doc: ds.length ? '' : 'Xếp danh sách trò', sub: ds.length ? ds.map((t, i) => `${i + 1}. ${t.ten}`).slice(-4).join(' &nbsp; ') : 'Chọn trò nào thì trò đó vào cuối danh sách, chọn lại được nhiều lần', dense: true, start: Math.min(o, l.length - 1), options: [...l.map((t) => ({ ...the(t), text: ds.filter((q) => q === t).length ? `Có ${ds.filter((q) => q === t).length} lượt` : 'Chưa chọn' })), { icon: 'play', title: `Chơi ${ds.length} trò`, color: 'var(--la)', off: !ds.length }, { icon: 'back', title: 'Bỏ trò cuối', color: 'var(--do)', off: !ds.length }] }); if (p < 0) break; if (p < l.length) { if (ds.length < 20) ds.push(l[p]); o = p; continue; } if (p === l.length + 1) { ds.pop(); continue; } if (await tiec((n) => ds[n] ?? null, (n) => `/${ds.length}`) === 've') return 've'; break; } continue; }
    const p = await ui.choose({ title: 'Chơi một trò', sub: `Đã làm xong ${LAM_ROI.length} trong ${TRO.length} trò`, dense: LAM_ROI.length > 4, options: LAM_ROI.map((t) => the(t)) }); if (p >= 0 && await mot(LAM_ROI[p]) === 've') return 've'; }
}
const thayDo = async () => { input.layout(PAD.phoi); xepGhe(true); await khep(() => { let r; r = phoiDo(M); M.cho = r; stage.render = ve; }); ui.canPause = true; if (VD.on) VD.kieu = 'rieng'; await M.cho; VD.kieu = null; ui.canPause = false; await khep(nenMenu); TR.chup(); };

/** ?thu=3: vào thẳng trò số 3. Trò đang làm dở, chưa có trong menu, cũng xem trước được bằng cách này. */
const soThu = Number(new URLSearchParams(location.search).get('thu')), dangLam = LAM_DO.find((t) => t.so === soThu), vaoThang = LAM_ROI.find((t) => t.so === soThu);
async function main() {
  await Promise.allSettled(['800 40px Baloo', '700 20px BVN', '500 20px BVN'].map((f) => document.fonts.load(f, '1ấđA'))); try { const m = localStorage.getItem('bm.muc'); if (MUC.some((q) => q[0] === m)) M.muc = m; } catch { /* chế độ riêng tư */ }
  dungNen(); nenMenu(); music('hub'); ambient(['breeze', 'bird']); await VD.tuSanh(); await thayDo();
  if (vaoThang && await mot(vaoThang) === 've') return;
  while (dangLam) {
    await choiTro(dangLam); M.tro.doiLuot?.(); let k; do { k = await ui.choose({ title: 'Hết phần hướng dẫn', sub: 'Màn chơi của trò này làm ở bước sau', back: false, options: [{ icon: 'swap', title: M.tro.doiLuot ? 'Đổi lượt, xem lại' : 'Xem lại', color: 'var(--la)' }, ...(VD.co ? [{ icon: 'vandong', title: 'Vận động', color: 'var(--vang)' }] : []), { icon: 'back', title: 'Vào menu', color: 'var(--lam)' }] }); if (k === 1 && VD.co) { await VD.menu(); nenMenu(); } } while (k === 1 && VD.co); if (k) break;
  }
  for (;;) {
    input.layout(PAD.menu); music('hub'); ambient(['breeze', 'bird']); const k = await ui.choose({ title: 'Baby Mango', sub: 'New World Adventure', options: [{ art: icon('map'), title: 'Phiêu lưu', text: `${TRO.length - 7} trò theo truyện, bốn chương`, color: '#43b649' }, { art: icon('cup'), title: 'Tiệc', text: `Đấu với cả nhà, gom ${icon('kinh')}`, color: '#ff9f1c' }, { art: icon('ao'), title: 'Thay đồ', text: 'Phối lại đồ thầy trò', color: '#9a5be0' }, ...(VD.co ? [VD.the()] : [])] });
    if (k < 0) { goHome(); return; } if (k === 2) { await thayDo(); continue; } if (k === 3) { await VD.menu(); nenMenu(); continue; } if (!await chonMuc()) continue; if (await (k === 0 ? phieuLuu() : choiTiec()) === 've') return;
  }
}
window.__game = { M, VD, TR, ui, input, stage, khung, suc: do_, choiTro, mot, tiec, TRO, LAM_DO, xepGhe, get may() { return may; } };
main();
