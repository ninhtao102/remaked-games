// Phần truyện của Baby Mango chạy trong game: màn chờ, bản đồ hành trình, lời kể, cộng kinh. Hình vẽ ở shared/art/bang-truyen.js, luật ở luat-truyen.js.
import { THREE } from '/shared/stage.js';
import { sfx, music, ambient } from '/shared/audio.js';
import { nameOf, versionOf } from '/shared/who.js';
import { dangNoi, giayDoc, im, noi } from '/shared/doc.js';
import { chupChay } from '/shared/art/chay.js';
import { banDo as veBanDo, bangKinh, bangLoi, daiDoan, diemCua, manCho, manChoTrum, napTruyen } from '/shared/art/bang-truyen.js';
import { TRO, CHUONG } from './danh-sach.js';
import { CAU_VUI, LOI_KE } from './truyen.js';
import { taoRap } from './rap-phim.js';
import { banMoi, daXong, docLuu, ghiKinh, huongDi, keTiep, tongKinh, xepAi } from './luat-truyen.js';

const KHOA = 'bm.truyen', TEN = Object.fromEntries(TRO.map((t) => [t.so, t.ten])), CO = CHUONG[0].tro.filter((t) => t.nap).map((t) => t.so), kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), em = (u) => u * u * (3 - 2 * u), nghi = (ms) => new Promise((r) => setTimeout(r, ms));
/** Hai khung hình: chắc chắn hình vừa đặt đã lên màn rồi mới làm việc nặng. */
const hienRoi = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

/** M: { ui, input, khung, ghe, man, VD }. khep: đổi màn. xepGhe(true): xếp bốn bạn. mot(tro, null, nhan): chơi một trò, nhan(hang) khi có kết quả. datMay: đưa máy của lần trước vào ghế. */
export function taoTruyen({ M, khep, xepGhe, mot, datMay, nenMenu, pad }) {
  const { ui, input, khung } = M;

  /* ---------- Ảnh bốn bạn chạy ---------- */
  const kho = new Map(), mat = new Map(); let A = null, dangNap = null, tho = Promise.resolve(), may = null, donMay = 0;
  const ma = (g) => [g.id, g.hv, g.color, JSON.stringify(g.bo)].join('|'), matCua = (id) => { let i = mat.get(id); if (!i) { i = new Image(); i.src = `/shared/mat/${id}-${versionOf(id)}.webp`; mat.set(id, i); } return i; };
  /** Màn chính vẽ nền đặc nên phải có một bộ vẽ riêng nền trong. Chụp xong một lúc không dùng thì bỏ, đỡ tốn bộ nhớ. */
  const bo = () => { clearTimeout(donMay); donMay = setTimeout(() => { may?.dispose(); may?.forceContextLoss(); may = null; }, 20000); return (may ??= new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })); };
  /** Chụp những bạn chưa có ảnh, từng bạn một để màn hình không đứng. Gọi trước lúc rảnh thì tới màn chờ là có sẵn. */
  function chup() { const ds = M.ghe.map((g) => ({ k: ma(g), id: g.id, v: g.hv, color: g.color, bo: g.bo })); return (tho = tho.then(async () => { for (const d of ds) if (!kho.has(d.k)) { await nghi(16); kho.set(d.k, chupChay(bo(), d)); } while (kho.size > 16) { const k = [...kho.keys()].find((q) => !ds.some((d) => d.k === q)); if (!k) break; kho.delete(k); } }).catch((e) => console.warn('ảnh chạy', e))); }
  const doi = () => M.ghe.map((g) => kho.get(ma(g))).filter(Boolean), nap = () => (dangNap ??= napTruyen().then((a) => (A = a)));

  /* ---------- Màn chờ ---------- */
  let tui = []; const cauVui = () => { if (!tui.length) tui = [...CAU_VUI].sort(() => Math.random() - 0.5); return tui.pop(); };
  /** Hiện màn chờ rồi làm lần lượt các `viec`. Thanh đầy theo từng việc xong, đủ 1,5 giây và xong hết thì đi. trum: trò cuối chương. */
  async function cho(viec, { trum = null, truyen = false } = {}) {
    let t = 0, p = 0, that = 0.06, buoc = 0, het; const cau = cauVui(), xong = new Promise((r) => { het = r; });
    await khep(async () => {
      await Promise.all([chup(), trum && nap()]); const d = doi();
      M.man = { ve3d() {}, tick(dt) { t += dt; const dich = Math.min(that, t / 1.5); p = Math.max(p, p + (dich - p) * Math.min(1, dt * 9)); if ((buoc -= dt) <= 0) { buoc = 0.21; sfx('stepGrass', { vol: 0.3, x: (Math.random() - 0.5) * 0.6 }); } if (that >= 1 && t >= 1.5 && p > 0.985) het(); } };
      khung.dat((c) => (trum ? manChoTrum(c, { t, p, cau, doi: d, A, so: trum.so, ten: trum.ten, gap: truyen }) : manCho(c, { t, p, cau, doi: d })));
    });
    for (const [i, f] of viec.entries()) { await hienRoi(); await f(); that = Math.max(that, (i + 1) / viec.length); } that = 1; await xong;
  }

  /* ---------- Bản đồ ---------- */
  let luu = banMoi(); const ghi = () => { try { localStorage.setItem(KHOA, JSON.stringify(luu)); } catch { /* bộ nhớ đầy */ } }, docMay = () => { try { return docLuu(localStorage.getItem(KHOA)); } catch { return banMoi(); } };
  /** Bạn dẫn đường: người thật đầu tiên còn đang nối máy. */
  const dan = () => (M.ghe.find((g) => !g.may && g.p.online !== false)?.p ?? input.players.find((p) => p.online));
  /** Chỗ đứng khi đi được `u` quãng từ điểm a tới điểm b, đoạn dài đoạn ngắn đều chạy cùng một tốc độ. */
  function viTai(a, b, u) { const n = Math.abs(b - a), d = Math.sign(b - a), l = Array.from({ length: n }, (_, k) => daiDoan(d > 0 ? a + k : a - k - 1)); let q = kep(u) * l.reduce((s, v) => s + v, 0), k = 0; while (k < n - 1 && q > l[k]) q -= l[k++]; return n ? a + d * (k + Math.min(1, q / l[k])) : a; }

  /**
   * Mở bản đồ. `vua`: vừa chơi xong một trò { so, moi, truoc, sau } thì đóng dấu, cộng kinh rồi mới cho đi.
   * `dau`: mới mở lần đầu thì cho nhìn cả chương trước. `phim`: vừa chiếu phim xong, dọn đi. Trả về số trò được chọn, hoặc null là thôi.
   */
  async function moBanDo(vua = null, dau = false, phim = null) {
    const den = M.VD.den.y; let het, nhan = false, tiep = null, buoc = 0, u0 = 0; const ket = new Promise((r) => { het = r; }), cu = vua ? daXong(luu).filter((n) => n !== vua.so) : daXong(luu);
    const S = { t: 0, gan: dau ? 0 : 1, ganDich: dau ? 0 : 1, vi: diemCua(luu.so), di: 0, chay: null, nguoc: false, coi: null, lac: 0, dau: 0, xong: vua ? (vua.moi ? cu : [...cu, vua.so]) : cu, kinh: [0, 0, 0, 0], nay: [0, 0, 0, 0], ke: null, bang: null };
    const nut = (p) => ({ a: p?.aHit, b: p?.bHit, nav: p?.nav }), mo = (so) => CO.includes(so);
    const toi = (so) => { const a = diemCua(luu.so), b = diemCua(so); S.nguoc = b < a; S.coi = null; S.chay = { a, b, so, s: 0, T: kep(0.55 + Math.abs(viQuang(a, b)) / 62, 0.9, 3.2) }; sfx('swipe'); };
    const viQuang = (a, b) => { let n = 0; for (let k = Math.min(a, b); k < Math.max(a, b); k++) n += daiDoan(k); return n; };
    const dung = (so) => { luu.so = so; ghi(); S.coi = so; sfx('land', { vol: 0.5 }); if (tiep) { const h = tiep; tiep = null; gat(h); } else noi(TEN[so], { cho: 0.1, ngay: true }); };
    const gat = (h) => { if (S.chay) { tiep = h; return; } const so = huongDi(luu.so)[h]; if (so) toi(so); else sfx('edge', { vol: 0.6 }); };
    const ke = () => { const cau = LOI_KE[luu.so] ?? ''; sfx('open'); const k = (S.ke = { k: 0, t: 0, cau, giay: Math.max(1.5, giayDoc(cau) || cau.length / 15), doc: false }); noi(cau, { ngay: true, cho: 0.25 }).then(() => { k.doc = true; }); };
    const goiY = () => {
      if (!nhan || S.ke || S.bang) return false; const p = dan(), ai = p ? `${String(p.name).slice(0, 14)} dẫn đường: ` : ''; if (S.coi && !mo(S.coi)) return 'Nơi này chưa mở, sắp có rồi! Gạt cần để đi chỗ khác';
      return ai + (p?.vd ? 'chỉ tay để đi, giơ hai tay để chơi, hai tay sau đầu để ' : 'gạt cần để đi, CHỌN để chơi, LẠI để ') + (S.ganDich ? 'xem cả bản đồ' : 'về menu');
    };
    await khep(async () => {
      phim?.don(); xepGhe(true); const tu = xepAi(luu, M.ghe); ghi(); if (vua) { vua.truoc = tu.map((i) => vua.truoc[i]); vua.sau = tu.map((i) => vua.sau[i]); } S.kinh = vua ? vua.truoc : tongKinh(luu); await Promise.all([nap(), chup(), ...M.ghe.map((g) => matCua(g.id).decode().catch(() => {}))]); input.layout({ ...pad, hint: 'Gạt cần để đi trên bản đồ' }); music('hub'); ambient(['breeze', 'bird', 'bien']); ui.canPause = true; if (M.VD.on) M.VD.kieu = 'rieng'; M.VD.den.y = 82; /* đèn báo camera nằm dưới thanh trên, không che số trò */
      const d = doi(), ds = () => M.ghe.map((g, i) => ({ kinh: S.kinh[i], mat: matCua(g.id), nay: S.nay[i] > 0 ? 1 - S.nay[i] : 0 }));
      M.man = { ve3d() {}, tick(dt) {
        S.t += dt; S.gan = kep(S.gan + Math.sign(S.ganDich - S.gan) * dt * 1.15, Math.min(S.gan, S.ganDich), Math.max(S.gan, S.ganDich)); S.lac = Math.max(0, S.lac - dt * 2.4); S.di = kep(S.di + (S.chay ? 1 : -1) * dt * 5); S.nay = S.nay.map((v) => Math.max(0, v - dt * 1.8)); if (S.dau) S.dau = Math.min(1, S.dau + dt * 1.5);
        const c = S.chay; if (c) { c.s += dt / c.T; S.vi = viTai(c.a, c.b, em(kep(c.s))); if ((buoc -= dt) <= 0) { buoc = 0.21; sfx('stepGrass', { vol: 0.45, x: (Math.random() - 0.5) * 0.4 }); } if (c.s >= 1) { S.vi = c.b; S.chay = null; dung(c.so); } }
        if (S.bang) { const b = S.bang, truoc = b.dem; b.u += dt / 4.2; b.dem = Math.floor(em(kep((b.u - 0.12) / 0.45)) * b.tong); if (b.dem > truoc) sfx('tally', { vol: 1.4 }); if (b.u > 0.66 && !b.keu) { b.keu = true; sfx(b.doi ? 'crown' : 'ok'); } if (b.u > 0.2 && b.u < 1 && input.players.some((p) => p.aHit)) { b.u = 1; } if (b.u > 1.28) { const r = b.r; S.bang = null; r(); } }
        const n = nut(dan()); if (!nhan) return;
        if (S.ke) { const k = S.ke; k.t += dt; k.k = Math.min(1, k.k + dt * 3.2); if (k.k > 0.8 && n.b) { im(); sfx('back'); S.ke = null; return; } if ((k.k > 0.8 && n.a) || (k.doc && k.t > k.giay + 1 && !dangNoi())) { im(); sfx('ok'); nhan = false; het(luu.so); } return; }
        if (n.nav) gat(n.nav); if (S.chay) return;
        if (n.a) { if (mo(luu.so)) { sfx('ok'); ke(); } else { S.lac = 1; sfx('edge'); } } else if (n.b) { sfx('back'); if (S.ganDich) S.ganDich = 0; else { nhan = false; het(null); } }
      } };
      khung.dat((c) => {
        veBanDo(c, { t: S.t, A, gan: S.gan, vi: S.vi, xong: S.xong, coi: S.coi, co: CO, ten: TEN, doi: d, ds: ds(), di: S.di, nguoc: S.nguoc, goiY: goiY(), loi: nhan && !S.ke && S.coi ? huongDi(S.coi) : {}, dongDau: S.dau, lac: S.lac });
        if (S.ke) bangLoi(c, { t: S.t, A, so: luu.so, ten: TEN[luu.so], cau: S.ke.cau, u: (S.ke.t - 0.3) / S.ke.giay, k: S.ke.k, trum: TRO[luu.so - 1].trum }); if (S.bang) bangKinh(c, { t: S.t, A, u: Math.min(1, S.bang.u), ds: S.bang.ds, gap: S.bang.gap });
      });
    }, phim && !phim.bo ? 'trang' : '');
    if (vua) {
      await ui.sleep(0.45); if (vua.moi) { S.xong = [...cu, vua.so]; S.dau = 0.001; await ui.sleep(0.2); sfx('knockWood', { vol: 1.3 }); await ui.sleep(0.7); }
      const them = vua.sau.map((n, i) => n - vua.truoc[i]);
      if (them.some(Boolean)) { sfx('open'); const hang = (l) => l.indexOf(Math.max(...l)); await new Promise((r) => { S.bang = { u: 0, dem: 0, tong: Math.max(...them), r, doi: hang(vua.sau) !== hang(vua.truoc), gap: !!TRO[vua.so - 1].trum, ds: M.ghe.map((g, i) => ({ ten: g.ten, mat: matCua(g.id), cu: vua.truoc[i], them: them[i] })) }; }); S.kinh = vua.sau; S.nay = them.map((n) => (n ? 1 : 0)); sfx('plus'); await ui.sleep(0.5); }
      const k = keTiep(luu, CO); if (k) toi(k); else S.coi = luu.so;
    } else { if (dau) await ui.sleep(1.7); S.ganDich = 1; S.coi = luu.so; noi(TEN[luu.so], { cho: 0.5 }); }
    nhan = true; const k = await ket; ui.canPause = false; M.VD.kieu = null; M.VD.den.y = den; return k;
  }

  /* ---------- Phim ---------- */
  const rap = taoRap({ M, khep, mayTrong: bo });
  /** Xem lại phim từ menu. */
  async function xemPhim(ds) { xepGhe(true); const r = await rap.chieu(ds); await khep(() => { r.don(); nenMenu(); }); music('hub'); ambient(['breeze', 'bird']); }

  /* ---------- Cả chương ---------- */
  /** Chơi chương 1 trên bản đồ. Trả về 've' nếu về sảnh. */
  async function chuong() {
    luu = docMay(); const n = daXong(luu).length;
    if (n) { const k = await ui.choose({ title: 'Đi tiếp chuyến trước?', sub: `Lần trước đã chơi ${n} trên ${CHUONG[0].tro.length} trò, đang đứng ở ${TEN[luu.so]}`, options: [{ icon: 'play', title: 'Đi tiếp', color: 'var(--la)' }, { icon: 'retry', title: 'Đi lại từ đầu', color: 'var(--vang)' }] }); if (k < 0) return null; if (k === 1) luu = banMoi(); else if (luu.ai) datMay(luu.ai.filter((g) => g.may).map((g) => ({ ...g, ten: nameOf(g.id) }))); }
    let phim = null; if (!luu.phim && !daXong(luu).length) { xepGhe(true); phim = await rap.chieu(['mo-dau', 'chuong-1']); luu.phim = 1; ghi(); } // đầu chuyến đi thì chiếu phim, bỏ qua cũng tính là đã chiếu
    for (let vua = null, dau = true; ; dau = false) {
      const so = await moBanDo(vua, dau, phim); phim = null; if (!so) { await khep(nenMenu); return null; } let truoc = null, moi = !luu.xong[so];
      const r = await mot(TRO[so - 1], null, (hang) => { const tu = xepAi(luu, M.ghe); truoc = truoc ? tu.map((i) => truoc[i]) : tongKinh(luu); ghiKinh(luu, so, hang); ghi(); });
      if (r === 've') return 've'; if (truoc) { const tu = tongKinh(luu); vua = { so, moi, truoc, sau: tu }; } else vua = null;
    }
  }
  return { cho, chup, nap, chuong, xemPhim, get luu() { return luu; } };
}
