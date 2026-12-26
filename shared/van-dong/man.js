// Các màn vận động dùng chung cho Baby Mango và Xích Lô: bật camera, vào chỗ, giơ tay nhận nhân vật (docs/14-van-dong.md). Luật động tác nằm ở shared/van-dong.
import { VanDong, loiCamera, dsCamera, camDaChon } from './van-dong.js';
import { GoiNhanVat } from './cho-dung.js';
import { O_GOI, denCamera, manGioTay, manVaoCho } from '../art/bang-van-dong.js';
import { makeSanMau } from '../art/nguoi-mau.js';
import { CHO_NGOI } from '../art/trung-da.js';
import { free } from '../art/ve.js';
import { nameOf, versionOf } from '../who.js';
import { icon } from '../icons.js';
import { sfx, voice } from '../audio.js';

const PAD = { cho: { kind: 'stick', a: 'CHƠI LUÔN', b: 'THÔI', hint: 'Chờ các bạn vào chỗ' }, goi: { kind: 'stick', a: 'NHẬN', b: '', hint: 'Bấm A để nhận nhân vật đang gọi' } };
const GIA = new URLSearchParams(location.search).has('gia'), mat = (id) => { const i = new Image(); i.src = `/shared/mat/${id}-${versionOf(id)}.webp`; return i; };

/** M: { ui, input, khung, stage, ghe, man } của game. khep: đổi màn. xepGhe: xếp bốn nhân vật để gọi. xe: Xích Lô, tối đa hai bạn, đứng cách nhau. cau: lời trên ô ở menu. */
export function taoVanDong({ M, khep, xepGhe, xe = false, cau = 'Đứng trước camera, giơ tay mà chơi' }) {
  const { ui, input, khung, stage } = M, VD = { vd: null, cho: [], hong: 0, biet: new Set(), den: { x: 1032, y: 8, s: 1 }, get on() { return !!VD.vd?.song; } };
  /* đèn báo camera: nằm trên mọi màn, kể cả menu, để lúc nào cũng biết camera đang bật */
  const den = Object.assign(document.createElement('canvas'), { width: 480, height: 104, hidden: true }), dx = den.getContext('2d'); den.setAttribute('role', 'img'); den.setAttribute('aria-label', 'Camera đang bật'); den.style.position = 'fixed'; document.querySelector('#ui').append(den); let tDen = 0, denCu = 0;
  VD.nhip = (dt) => { VD.vd?.poll(); den.hidden = !VD.on; if (den.hidden) return; tDen += dt; if (tDen - denCu < 0.06) return; denCu = tDen; const o = VD.den; den.style.cssText = `position:fixed;z-index:60;pointer-events:none;height:auto;left:${khung.x0 + o.x * khung.k}px;top:${khung.y0 + o.y * khung.k}px;width:${240 * o.s * khung.k}px`; dx.setTransform(2, 0, 0, 2, 0, 0); dx.clearRect(0, 0, 240, 52); denCamera(dx, { x: 230, y: 26, t: tDen }); };
  const pad = () => input.players.filter((p) => p.online && !p.key.startsWith('kb'));

  /** Bốn chỗ ngồi khi chơi vận động: ai nhận nhân vật nào thì ngồi đúng chỗ đó, chỗ trống để máy chơi. */
  VD.ghe = () => {
    M.ghe.forEach((g) => { const c = VD.cho[g.i]; if (c && c.id === g.id) c.bo = g.bo; });
    for (const p of pad()) if (!VD.biet.has(p.key)) { VD.biet.add(p.key); const c = VD.cho.findLast((q) => !q.p); if (c) { c.p = p; if (!VD.cho.some((q) => q.id === p.animal)) c.id = p.animal; } } // bạn cầm điện thoại vào sau
    return VD.cho.map((c, i) => { const color = CHO_NGOI[i].color, p = c.p ?? { bot: true, key: 'may:' + c.id, idx: i, name: nameOf(c.id), animal: c.id, x: 0, y: 0 }; if (c.p) c.p.color = color; return { i, p, may: !c.p, id: c.id, ten: c.p && !c.p.vd ? c.p.name : nameOf(c.id), color, bo: c.bo }; });
  };
  VD.doi = () => pad().filter((p) => !VD.cho.some((c) => c.p === p));
  /** Có bạn vận động nào đang ngồi chơi mà không đứng trong khung hình. */
  VD.thieu = () => VD.cho.some((c) => c.p?.vd && !c.p.online);
  VD.tat = () => { VD.hong = 0; VD.vd?.dong(); VD.vd = null; VD.cho = []; den.hidden = true; };
  addEventListener('pagehide', () => VD.vd?.dong());

  /** Màn vào chỗ. `mo`: việc mở camera đang chạy. Trả về true khi vào chỗ xong, false khi thôi. */
  VD.vaoCho = async ({ mo = null, nhanh = false } = {}) => {
    const vd = VD.vd; let t = 0, xong = 0, r = { lan: vd.lan.map(() => ({ tt: 'trong' })), du: 0, cach: 1 }, san = !mo, het; const cu = vd.lan.map(() => ''), ket = new Promise((f) => { het = f; }); let loi = null;
    input.layout(PAD.cho); vd.dung(null); mo?.then(() => { san = true; t = 0; }, (e) => { loi = e; het(null); });
    await khep(() => { M.man = { ve3d() {}, tick(dt) {
      t += dt; if (!san) return; if (!vd.song) { het(false); return; } r = vd.vaoCho(dt); r.lan.forEach((l, i) => { if (l.tt === 'du' && cu[i] !== 'du') sfx('ok', { x: ((i + 0.5) / vd.n - 0.5) * 1.2, rate: 1 + i * 0.12 }); cu[i] = l.tt; });
      xong = r.du === vd.n ? xong + dt : 0; const bam = t > 0.6 && !ui.menu && input.players.find((p) => p.aHit || p.bHit); if (xong > 0.9 || (bam?.aHit && r.du) || (nhanh && t > 20)) het(true); else if (bam?.bHit) { sfx('back'); het(false); }
    } }; khung.dat((c) => manVaoCho(c, { ...r, xe, t, den: false, nhac: !san ? 'Đang mở camera, chờ một chút' : t > 10 && r.du && r.du < vd.n ? 'Bấm A để chơi luôn với các bạn đã vào chỗ' : t > 10 && !r.du ? 'Lùi ra cho camera thấy từ đầu tới chân. Bấm B để thôi' : null })); });
    const k = await ket; if (loi) throw loi; return k;
  };

  /** Màn gọi nhân vật, ai giơ một tay trước thì nhận. Trả về số bạn đã nhận. */
  VD.goiTen = async () => {
    const vd = VD.vd, ghe = M.ghe, ds = ghe.map((g) => ({ ten: nameOf(g.id), anh: mat(g.id) })), goi = new GoiNhanVat({ so: ghe.length, lan: vd.lan.map((l) => l.tt === 'du'), pad: pad().map((p) => p.key) }), s = makeSanMau(); let t = 0, het, cu = -1; s.mau.visible = false; vd.dung(null); input.layout(PAD.goi);
    const ai = (k) => (typeof k === 'number' ? vd.ban[k] : input.find(k)), ket = new Promise((f) => { het = f; });
    await khep(() => {
      ghe.forEach((g) => { s.scene.add(g.h); g.h.position.set(0, 0, 0); g.h.rotation.set(0, 0, 0); g.h.scale.setScalar(0.95); });
      M.man = { tick(dt) {
        t += dt; vd.bong(dt); if (!vd.song) { het(); return; } if (ui.menu) return; if (goi.dang !== cu) { cu = goi.dang; sfx('swipe'); voice(ghe[cu].id, { vol: 0.8 }); }
        const r = t > 0.5 ? goi.buoc(dt, vd.lan.map((l) => (l.p ? l.tay : [])), input.players.filter((p) => p.aHit).map((p) => p.key)) : null; if (r) { sfx('crown'); voice(ghe[r.so].id, { vol: 1 }); input.buzz(ai(r.nhan), 80, { fx: 'point', text: `${ds[r.so].ten}!` }); }
        ghe.forEach((g, i) => { g.h.visible = i === goi.dang; g.h.pose(dt, { cheer: i === goi.dang && goi.nghi > 0 }); }); if (goi.xong) het();
      }, ve3d() { s.ve(stage.renderer, khung.o(O_GOI), { cao: 3.15, giua: 1.12 }); stage.renderer.setViewport(0, 0, innerWidth, innerHeight); } };
      khung.dat((c) => manGioTay(c, { ds, xe, goi: goi.dang, t, den: false, lan: vd.lan.map((l, i) => { const n = goi.laAi(i), q = goi.lan[i]; return { k: l.bong?.k, s: l.bong?.s, cua: n < 0 ? null : n, giu: n < 0 ? q.giu : 0, tay: q.tay }; }) }));
    });
    await ket; VD.cho = ghe.map((g, i) => ({ id: g.id, bo: g.bo, p: goi.cua[i] == null ? null : ai(goi.cua[i]) })); VD.biet = new Set(pad().map((p) => p.key)); vd.ban.forEach((b, i) => { const n = goi.laAi(i); if (n >= 0) { b.animal = ghe[n].id; b.name = nameOf(b.animal); } });
    await khep(() => { M.man = null; khung.dat(null); ghe.forEach((g) => { g.h.removeFromParent(); g.h.visible = true; g.h.scale.setScalar(1); }); free(s.scene); }); return VD.cho.filter((c) => c.p?.vd).length;
  };

  /** Từ lúc chọn số bạn tới lúc nhận xong nhân vật. */
  async function bat(n) {
    VD.tat(); xepGhe(true); const vd = VD.vd = new VanDong({ n, xe, gia: GIA, loi: () => { VD.hong = n; ui.banner('Camera vừa bị ngắt, máy chơi hộ', 3, true); sfx('lost'); } });
    try { if (!await VD.vaoCho({ mo: vd.mo() })) { VD.tat(); return; } } catch (e) { VD.tat(); await hoiLoi(loiCamera(e), n); return; }
    await nhanLai();
  }
  async function nhanLai() { while (VD.on && !await VD.goiTen()) { const k = await ui.choose({ title: 'Chưa bạn nào nhận nhân vật', sub: 'Giơ thẳng một tay lên cao rồi giữ một chút', back: false, options: [{ icon: 'retry', title: 'Gọi lại', color: 'var(--la)' }, { icon: 'back', title: 'Tắt camera', color: 'var(--do)' }] }); if (k === 1) { VD.tat(); break; } } }
  async function hoiLoi(sub, n) { const k = await ui.choose({ title: 'Chưa mở được camera', sub, options: [{ icon: 'retry', title: 'Thử lại', color: 'var(--la)' }, { icon: 'back', title: 'Thôi, chơi bằng điện thoại', color: 'var(--lam)' }] }); if (k === 0) await bat(n); }
  async function chonSo() { const k = await ui.choose({ title: 'Mấy bạn chơi bằng vận động?', sub: 'Đứng cách màn hình chừng 3 mét. Bạn khác vẫn cầm điện thoại chơi chung được', options: (xe ? [1, 2] : [1, 2, 3, 4]).map((n, i) => ({ art: `<b class="bm-so">${n}</b>`, title: `${n} bạn`, color: CHO_NGOI[i].color })) }); if (k >= 0) await bat(k + 1); }
  /** Trận trước camera bị ngắt: hỏi mở lại trước khi vào trò mới, kẻo cả bốn chỗ toàn máy. */
  VD.moLai = async () => { const n = VD.hong; VD.tat(); const k = await ui.choose({ title: 'Camera vừa bị ngắt', sub: 'Xem lại dây cắm hoặc nắp che camera', back: false, options: [{ icon: 'vandong', title: 'Mở lại camera', color: 'var(--la)' }, { icon: 'play', title: 'Chơi không cần camera', color: 'var(--lam)' }] }); if (k === 0) await bat(n); };
  /** Mục Vận động ở menu chính. */
  VD.menu = async () => {
    if (!VD.on) { VD.tat(); await chonSo(); return; } const cam = GIA ? [] : await dsCamera(), o = [{ icon: 'retry', title: 'Nhận lại nhân vật', color: 'var(--la)', f: async () => { if (await VD.vaoCho()) await nhanLai(); } }, { icon: 'vandong', title: 'Đổi số bạn', color: 'var(--lam)', f: chonSo }, { icon: 'swap', title: 'Trái phải bị ngược', color: 'var(--tim)', f: async () => { VD.vd.doiLat(); if (await VD.vaoCho()) await nhanLai(); } }, ...(cam.length > 1 ? [{ icon: 'cog', title: 'Đổi camera', color: 'var(--vang)', f: async () => { const c = await ui.choose({ title: 'Dùng camera nào?', options: cam.map((d) => ({ icon: 'vandong', title: d.ten.replace(/[<>&"]/g, ''), color: 'var(--lam)' })) }); if (c >= 0) { camDaChon(cam[c].id); await bat(VD.vd.n); } } }] : []), { icon: 'back', title: 'Tắt camera', color: 'var(--do)', f: async () => VD.tat() }];
    const k = await ui.choose({ title: 'Vận động', sub: `${VD.cho.filter((c) => c.p?.vd).length} bạn đang chơi bằng vận động. Giơ tay trái mà bóng hiện chữ P thì chọn Trái phải bị ngược`, options: o }); if (k >= 0) await o[k].f();
  };
  VD.the = () => ({ art: icon('vandong'), title: 'Vận động', text: VD.on ? `Đang bật, ${VD.cho.filter((c) => c.p?.vd).length} bạn` : cau, color: '#2f9be6' });
  return VD;
}
