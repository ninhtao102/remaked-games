// Các màn vận động dùng chung cho Baby Mango và Xích Lô: bật camera, vào chỗ, giơ tay nhận nhân vật (docs/14-van-dong.md). Luật động tác nằm ở shared/van-dong.
import { VanDong, loiCamera, dsCamera, camDaChon } from './van-dong.js';
import { GoiNhanVat } from './cho-dung.js';
import { Mau } from './dong-tac.js';
import { layCam, muonCam } from './cam.js';
import { BangLai } from './ghep.js';
import { O_GOI, manGioTay, manVaoCho } from '../art/bang-van-dong.js';
import { makeSanMau } from '../art/nguoi-mau.js';
import { CHO_NGOI } from '../art/trung-da.js';
import { free } from '../art/ve.js';
import { OPT, nameOf, versionOf } from '../who.js';
import { icon } from '../icons.js';
import { sfx, voice } from '../audio.js';
import { CAU, CO_TEN, noi } from '../doc.js';

const PAD = { cho: { kind: 'stick', a: 'CHƠI LUÔN', b: 'THÔI', hint: 'Chờ các bạn vào chỗ' }, goi: { kind: 'stick', a: 'NHẬN', b: '', hint: 'Bấm A để nhận nhân vật đang gọi' } };
const mat = (id) => { const i = new Image(); i.src = `/shared/mat/${id}-${versionOf(id)}.webp`; return i; };

/** M: { ui, input, khung, stage, ghe, man } của game. khep: đổi màn. xepGhe: xếp bốn nhân vật để gọi. xe: Xích Lô, tối đa hai bạn, đứng cách nhau. cau: lời trên ô ở menu. */
export function taoVanDong({ M, khep, xepGhe, xe = false, cau = 'Đứng trước camera, giơ tay mà chơi' }) {
  const { ui, input, khung, stage } = M, cam = layCam(), lai = new BangLai(), VD = {
    vd: null, cho: [], hong: 0, biet: new Set(), den: { x: 1032, y: 8, s: 1 }, kieu: null, hit: [], lai,
    /** Camera đang chạy. Lúc mới vào game từ sảnh thì chưa ai nhận nhân vật, nhưng đã lái được menu bằng người. */
    get mo() { return !!VD.vd?.song; },
    /** Đang chơi bằng vận động: camera chạy và đã nhận nhân vật. */
    get on() { return VD.mo && VD.cho.length > 0; },
  }; ui.lai = lai; let cham = 0;
  /** Mỗi khung hình: đọc camera, đưa cử chỉ vào menu. kieu: màn đang mở nhận cử chỉ kiểu nào, để trống thì tự biết. */
  VD.nhip = (dt) => {
    VD.vd?.poll(); /* đọc dáng dưới 20 hình một giây quá 1,5 giây thì game vẽ thưa lại, giữ vậy tới khi tắt vận động */ const f = VD.mo ? VD.vd.mat.so.fps : 0; cham = f > 2 && f < 20 ? cham + dt : 0; if (!VD.mo) stage.thua = false; else if (cham > 1.5) stage.thua = true;
    VD.hit = lai.nhip(dt, { vd: VD.vd, menu: ui.menu, kieu: ui.menu ? 'menu' : VD.kieu ?? (ui.canPause && !ui.paused ? 'tran' : null), den: VD.den, tam: () => ui.pause() });
    VD.vd?.ban.forEach((b) => { b.nav = null; b.bHit = false; }); for (const e of VD.hit) if (VD.kieu === 'rieng') { const b = VD.vd.ban[e.i]; if (e.bam === 'chon') b.aHit = true; else if (e.bam === 've') b.bHit = true; else b.nav = e.bam; }
  };
  const pad = () => input.players.filter((p) => p.online && !p.key.startsWith('kb'));

  /** Bốn chỗ ngồi khi chơi vận động: ai nhận nhân vật nào thì ngồi đúng chỗ đó, chỗ trống để máy chơi. */
  VD.ghe = () => {
    M.ghe.forEach((g) => { const c = VD.cho[g.i]; if (c && c.id === g.id) c.bo = g.bo; });
    for (const p of pad()) if (!VD.biet.has(p.key)) { VD.biet.add(p.key); const c = VD.cho.findLast((q) => !q.p); if (c) { c.p = p; if (!VD.cho.some((q) => q.id === p.animal)) c.id = p.animal; } } // bạn cầm điện thoại vào sau
    return VD.cho.map((c, i) => { const color = CHO_NGOI[i].color, p = c.p ?? { bot: true, key: 'may:' + c.id, idx: i, name: nameOf(c.id), animal: c.id, x: 0, y: 0 }; if (c.p) c.p.color = color; return { i, p, may: !c.p, id: c.id, ten: c.p && !c.p.vd ? c.p.name : nameOf(c.id), color, bo: c.bo }; });
  };
  VD.doi = () => pad().filter((p) => !VD.cho.some((c) => c.p === p));
  /** Có bạn vận động nào đang ngồi chơi mà không đứng trong khung hình. `can`: trò chỉ cần các làn này. */
  VD.thieu = (can = null) => VD.cho.some((c) => c.p?.vd && !c.p.online && (!can || can.includes(c.p.lan)));
  /** Trò phải dang tay mà hai bạn đang đứng sát nhau. */
  VD.gan = () => !!VD.vd?.xa && VD.vd.n > 1 && VD.vd.cach() < 1;
  VD.tat = () => { VD.hong = 0; VD.vd?.dong(); VD.vd = null; VD.cho = []; };
  addEventListener('pagehide', () => { if (muonCam()) VD.vd?.tha(); else VD.vd?.dong(); });
  const loi = (n) => (e) => { VD.hong = VD.cho.length ? n : 0; const vang = !!e?.vang; ui.banner(vang ? 'Không thấy ai nên đã tắt camera' : n ? 'Camera vừa bị ngắt, máy chơi hộ' : 'Camera vừa bị ngắt', 3, true); noi(vang ? CAU.vangCam : CAU.ngatCam, { can: true }); sfx('lost'); };
  const moi = (o) => { VD.vd?.tha(); return (VD.vd = new VanDong(o)); };
  /** Camera chạy nhưng chưa ai nhận nhân vật: chỉ để lái menu. */
  VD.nen = async () => { VD.cho = []; try { await moi({ n: 2, loi: loi(0) }).mo(); } catch { VD.tat(); } };
  /** Gọi một lần lúc mở game. Sảnh đang bật camera thì vào chỗ, nhận nhân vật luôn; vừa bấm Chơi lại từ đầu thì lấy lại đúng các bạn cũ. */
  VD.tuSanh = async () => {
    if (!cam.on) return false; let nho = null; try { nho = JSON.parse(cam.nho); } catch { /* chưa có ai */ }
    if (nho?.tro === location.pathname) {
      try { const vd = moi({ n: nho.n, xe, loi: loi(nho.n) }); await vd.mo(); vd.lan.forEach((l, i) => { if (nho.mau[i]) { l.mau = Object.assign(new Mau(), nho.mau[i]); l.tt = 'du'; } }); VD.cho = nho.cho.map((c) => { const p = c.lan == null ? null : vd.ban[c.lan]; if (p) { p.animal = c.id; p.name = nameOf(c.id); } return { id: c.id, bo: c.bo, p }; }); datCho(); return true; } catch { VD.tat(); return false; }
    }
    await VD.nen(); if (VD.mo) await chonSo(); return VD.on;
  };
  const nhoLai = () => { cam.nho = JSON.stringify({ tro: location.pathname, n: VD.vd.n, mau: VD.vd.lan.map((l) => l.mau), cho: VD.cho.map((c) => ({ id: c.id, bo: c.bo, lan: c.p?.vd ? c.p.lan : null })) }); };
  /** Màu của chỗ ngồi cho bảng cầm lái. */
  const datCho = () => { VD.vd.ban.forEach((b) => { b.cho = null; }); VD.cho.forEach((c, i) => { if (c.p?.vd) c.p.cho = i; }); };
  /** Vào chỗ mà đứng chưa đúng thì nói cho biết, mỗi lỗi nói một lần rồi 6 giây sau mới nhắc lại. */
  const nhacCho = () => { let cu = null, tu = 0, noiLuc = -9; return (r, t) => { const tt = ['sat', 'gan', 'xa', 'lech'].find((k) => r.lan.some((l) => l.tt === k)) ?? null; if (tt !== cu) { cu = tt; tu = t; noiLuc = -9; } if (tt && t - tu > 0.7 && t - noiLuc > 6 && t > 1.5) { noiLuc = t; noi(CAU[tt]); } }; };

  /** Màn vào chỗ. `mo`: việc mở camera đang chạy. `can`: trò chỉ cần các làn này, bạn khác đang nghỉ. Trả về true khi vào chỗ xong, false khi thôi. */
  VD.vaoCho = async ({ mo = null, nhanh = false, can = null } = {}) => {
    const vd = VD.vd; let t = 0, xong = 0, r = { lan: vd.lan.map(() => ({ tt: 'trong' })), du: 0, cach: 1 }, san = !mo, het; const cu = vd.lan.map(() => ''), ket = new Promise((f) => { het = f; }); let hong = null;
    input.layout(PAD.cho); vd.dung(null); VD.kieu = 'cho'; const nhac = nhacCho(); let daNoi = mo && !cam.on ? 'mo' : 'cho'; if (!nhanh || mo) noi(mo && !cam.on ? CAU.moCam : CAU.vaoCho); mo?.then(() => { san = true; t = 0; }, (e) => { hong = e; het(null); });
    await khep(() => { M.man = { ve3d() {}, tick(dt) {
      t += dt; if (!san) { if (t > 4 && !cam.on && daNoi === 'mo') { daNoi = 'hoi'; noi(CAU.hoiCam); } return; } if (!vd.song) { het(false); return; } if (mo && daNoi !== 'cho') { daNoi = 'cho'; noi(CAU.vaoCho); } r = vd.vaoCho(dt); if (can) { r.can = r.lan.filter((_, i) => can.includes(i)); r.lan.forEach((l, i) => { l.nghi = !can.includes(i); }); } nhac(can ? { lan: r.can } : r, t); r.lan.forEach((l, i) => { if (l.tt === 'du' && cu[i] !== 'du') sfx('ok', { x: ((i + 0.5) / vd.n - 0.5) * 1.2, rate: 1 + i * 0.12 }); cu[i] = l.tt; });
      xong = (can ? r.can.every((l) => l.tt === 'du') : r.du === vd.n) ? xong + dt : 0; const bam = t > 0.6 && !ui.menu && input.players.find((p) => p.aHit || p.bHit); if (xong > 0.9 || (bam?.aHit && r.du) || (nhanh && t > 20)) het(true); else if (bam?.bHit) { sfx('back'); het(false); } if (!ui.menu) for (const e of VD.hit) { if (e.bam === 've') { sfx('back'); het(false); } else if (e.bam === 'chon' && r.du && t > 0.6) het(true); }
    } }; khung.dat((c) => manVaoCho(c, { ...r, xe, t, den: false, nhac: !san ? (t > 4 && !vd.mat.luong ? 'Trình duyệt đang hỏi quyền camera, bấm Cho phép trên máy' : 'Đang mở camera, chờ một chút') : t > 10 && r.du && r.du < vd.n ? 'Giơ hai tay, hoặc bấm A, để chơi luôn với các bạn đã vào chỗ' : t > 10 && !r.du ? 'Lùi ra cho camera thấy từ đầu tới chân. Hai tay sau đầu, hoặc bấm B, để thôi' : null })); });
    const k = await ket; VD.kieu = null; if (hong) throw hong; if (k) noi(CAU.du); return k;
  };

  /** Màn gọi nhân vật, ai giơ một tay trước thì nhận. Trả về số bạn đã nhận. */
  VD.goiTen = async () => {
    const vd = VD.vd, ghe = M.ghe, ds = ghe.map((g) => ({ ten: nameOf(g.id), anh: mat(g.id) })), goi = new GoiNhanVat({ so: ghe.length, lan: vd.lan.map((l) => l.tt === 'du'), pad: pad().map((p) => p.key) }), s = makeSanMau(); let t = 0, het, cu = -1; s.mau.visible = false; vd.dung(null); input.layout(PAD.goi);
    const ai = (k) => (typeof k === 'number' ? vd.ban[k] : input.find(k)), ket = new Promise((f) => { het = f; });
    await khep(() => {
      ghe.forEach((g) => { s.scene.add(g.h); g.h.position.set(0, 0, 0); g.h.rotation.set(0, 0, 0); g.h.scale.setScalar(0.95); });
      M.man = { tick(dt) {
        t += dt; vd.bong(dt); if (!vd.song) { het(); return; } if (ui.menu) return; if (goi.dang !== cu) { cu = goi.dang; sfx('swipe'); voice(ghe[cu].id, { vol: 0.6 }); noi(CO_TEN.goi(ds[cu].ten), { cho: 0.25 }); }
        const r = t > 0.5 ? goi.buoc(dt, vd.lan.map((l) => (l.p ? l.tay : [])), input.players.filter((p) => p.aHit).map((p) => p.key)) : null; if (r) { sfx('crown'); voice(ghe[r.so].id, { vol: 0.8 }); noi(CO_TEN.nhan(ds[r.so].ten), { cho: 0.15 }); input.buzz(ai(r.nhan), 80, { fx: 'point', text: `${ds[r.so].ten}!` }); }
        ghe.forEach((g, i) => { g.h.visible = i === goi.dang; g.h.pose(dt, { cheer: i === goi.dang && goi.nghi > 0 }); }); if (goi.xong) het();
      }, ve3d() { s.ve(stage.renderer, khung.o(O_GOI), { cao: 3.15, giua: 1.12 }); stage.renderer.setViewport(0, 0, innerWidth, innerHeight); } };
      khung.dat((c) => manGioTay(c, { ds, xe, goi: goi.dang, t, den: false, lan: vd.lan.map((l, i) => { const n = goi.laAi(i), q = goi.lan[i]; return { k: l.bong?.k, s: l.bong?.s, cua: n < 0 ? null : n, giu: n < 0 ? q.giu : 0, tay: q.tay }; }) }));
    });
    await ket; VD.cho = ghe.map((g, i) => ({ id: g.id, bo: g.bo, p: goi.cua[i] == null ? null : ai(goi.cua[i]) })); VD.biet = new Set(pad().map((p) => p.key)); vd.ban.forEach((b, i) => { const n = goi.laAi(i); if (n >= 0) { b.animal = ghe[n].id; b.name = nameOf(b.animal); } }); datCho(); if (VD.cho.some((c) => c.p?.vd)) nhoLai(); else VD.cho = [];
    await khep(() => { M.man = null; khung.dat(null); ghe.forEach((g) => { g.h.removeFromParent(); g.h.visible = true; g.h.scale.setScalar(1); }); free(s.scene); }); return VD.cho.filter((c) => c.p?.vd).length;
  };

  /** Từ lúc chọn số bạn tới lúc nhận xong nhân vật. */
  async function bat(n) {
    const san = cam.on; VD.hong = 0; VD.cho = []; xepGhe(true); const vd = moi({ n, xe, loi: loi(n) });
    try { if (!await VD.vaoCho({ mo: vd.mo() })) { if (san && cam.on) await VD.nen(); else VD.tat(); return; } } catch (e) { VD.tat(); await hoiLoi(loiCamera(e), n); return; }
    await nhanLai();
  }
  async function nhanLai() { while (VD.mo && !await VD.goiTen()) { const k = await ui.choose({ title: 'Chưa bạn nào nhận nhân vật', sub: 'Giơ thẳng một tay lên cao rồi giữ một chút', back: false, options: [{ icon: 'retry', title: 'Gọi lại', color: 'var(--la)' }, { icon: 'back', title: 'Tắt camera', color: 'var(--do)' }] }); if (k === 1) { VD.tat(); break; } } }
  async function hoiLoi(sub, n) { noi(CAU.hongCam); const k = await ui.choose({ title: 'Chưa mở được camera', sub, options: [{ icon: 'retry', title: 'Thử lại', color: 'var(--la)' }, { icon: 'back', title: 'Thôi, chơi bằng điện thoại', color: 'var(--lam)' }] }); if (k === 0) await bat(n); }
  async function chonSo() { const k = await ui.choose({ title: 'Mấy bạn chơi bằng vận động?', sub: 'Đứng cách màn hình chừng 3 mét. Bạn khác vẫn cầm điện thoại chơi chung được', options: (xe ? [1, 2] : [1, 2, 3, 4]).map((n, i) => ({ art: `<b class="bm-so">${n}</b>`, title: `${n} bạn`, color: CHO_NGOI[i].color })) }); if (k >= 0) await bat(k + 1); }
  /** Trận trước camera bị ngắt: hỏi mở lại trước khi vào trò mới, kẻo cả bốn chỗ toàn máy. */
  VD.moLai = async () => { const n = VD.hong; VD.tat(); const k = await ui.choose({ title: 'Camera vừa bị ngắt', sub: 'Xem lại dây cắm hoặc nắp che camera', back: false, options: [{ icon: 'vandong', title: 'Mở lại camera', color: 'var(--la)' }, { icon: 'play', title: 'Chơi không cần camera', color: 'var(--lam)' }] }); if (k === 0) await bat(n); };
  /** Mục Vận động ở menu chính. */
  VD.menu = async () => {
    if (!VD.on) { if (VD.mo && await ui.choose({ title: 'Vận động', sub: 'Camera đang bật nhưng chưa bạn nào nhận nhân vật', options: [{ icon: 'vandong', title: 'Vào chỗ', color: 'var(--la)' }, { icon: 'back', title: 'Tắt camera', color: 'var(--do)' }] }).then((k) => { if (k === 1) VD.tat(); return k !== 0; })) return; if (!VD.mo) VD.tat(); await chonSo(); return; } const may = cam.gia ? [] : await dsCamera(), o = [{ icon: 'retry', title: 'Nhận lại nhân vật', color: 'var(--la)', f: async () => { if (await VD.vaoCho()) await nhanLai(); } }, { icon: 'vandong', title: 'Đổi số bạn', color: 'var(--lam)', f: chonSo }, { icon: 'swap', title: 'Trái phải bị ngược', color: 'var(--tim)', f: async () => { VD.vd.doiLat(); if (await VD.vaoCho()) await nhanLai(); } }, ...(may.length > 1 ? [{ icon: 'cog', title: 'Đổi camera', color: 'var(--vang)', f: async () => { const c = await ui.choose({ title: 'Dùng camera nào?', options: may.map((d) => ({ icon: 'vandong', title: d.ten.replace(/[<>&"]/g, ''), color: 'var(--lam)' })) }); if (c >= 0) { camDaChon(may[c].id); await bat(VD.vd.n); } } }] : []), { icon: 'back', title: 'Tắt camera', color: 'var(--do)', f: async () => VD.tat() }];
    const k = await ui.choose({ title: 'Vận động', sub: `${VD.cho.filter((c) => c.p?.vd).length} bạn đang chơi bằng vận động. Giơ tay trái mà bóng hiện chữ P thì chọn Trái phải bị ngược`, options: o }); if (k >= 0) await o[k].f();
  };
  /** Admin tắt vận động bằng camera thì không hiện mục này. */
  VD.co = OPT['motion.webcam'] !== false; VD.the = () => ({ art: icon('vandong'), title: 'Vận động', text: VD.mo && !VD.on ? 'Vào chỗ rồi giơ tay nhận nhân vật' : VD.on ? `Đang bật, ${VD.cho.filter((c) => c.p?.vd).length} bạn` : cau, color: '#2f9be6' });
  return VD;
}
