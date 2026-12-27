// Chiếu phim truyện trong game: hình ở shared/art/phim.js, nhạc ở shared/nhac-phim.js, tiếng ở tieng-phim.js. Luật chiếu: docs/games/em-be-xoai-phim.md.
import { ambient, audioOn, baiRieng, sfx } from '/shared/audio.js';
import { giayDoc, im, noi, sanSangDoc } from '/shared/doc.js';
import { OPT, versionMac } from '/shared/who.js';
import { CHO_NGOI } from '/shared/art/trung-da.js';
import { W, H, TRAN, goi } from '/shared/art/bang-tay-du.js';
import { chieuPhim, makePhim } from '/shared/art/phim.js';
import { NhacPhim, lichNhac } from '/shared/nhac-phim.js';
import { PHIM } from './loi-phim.js';
import { TIENG } from './tieng-phim.js';

const GIU = 1, TRE = 0.5, NHAC = 3, kep = (v) => Math.max(0, Math.min(1, v)); // GIU: giây giữ nút để bỏ qua. TRE: hình diễn sau lúc lật trang. NHAC: cân nhạc thấp hơn giọng khoảng 9 dB

/** mayTrong: đưa máy vẽ nền trong, kiểu B dùng để chụp các bạn. */
export function taoRap({ M, khep, mayTrong }) {
  const { ui, input } = M;
  /** Chiếu liền các phim trong `ds`. Hết hoặc bỏ qua thì trả về { don, bo }: gọi `don()` lúc màn đã khép để dọn hình. */
  async function chieu(ds) {
    const kieu = OPT['bm.phim'] === 'tranh' ? 'tranh' : 'sach', doc = ['xoai', 'de'].map((id, i) => ({ id, v: versionMac(id), color: CHO_NGOI[i].color, bo: null }));
    let may, p, nhac = null, moc = -2, cu = 0, dem = 0, nghi = false, het, bo = false, xong = 0, giu = 0, hien = 6; const ket = new Promise((r) => { het = r; }), tha = new Set(), an = new Map();
    const dau = () => (p.t < p.lich[0].tu ? -1 : p.canh.i);
    /** Đánh nhạc từ chỗ đang chiếu tới hết cảnh. */
    const danh = () => { const k = dau(), L = k < 0 ? { ten: 'bia', tu: p.t, dai: p.lich[0].tu - p.t } : { ten: p.canh.ten, tu: p.t, dai: p.canh.tu + p.canh.dai - p.t }; if (L.dai > 0.6) nhac?.canh(lichNhac([{ ...L, tu: 0 }])[0], nhac.ctx.currentTime + 0.03); };
    const xemNghi = () => { if ((ui.paused || document.hidden) && !nghi) { nghi = true; nhac?.cat(0.25); im(); } };
    const thoi = (s) => { if (xong) return; xong = 1; bo = s; im(); het(); };
    const sang = () => { if (p.t < 0.6 || xong) return; sfx('tap', { vol: 0.5 }); im(); nhac?.cat(0.35); dem = 99; p.sang(); };
    await sanSangDoc; await khep(() => {
      may = makePhim(kieu, { ghe: M.ghe.map((g) => ({ id: g.id, v: g.hv, color: g.color, bo: g.bo })), doc, R: kieu === 'tranh' ? mayTrong() : null }); p = chieuPhim(may, ds.flatMap((k) => PHIM[k].canh), { giayDoc, noi: (s) => noi(s, { ngay: true }) });
      input.layout({ kind: 'stick', a: 'TIẾP', b: '', hint: 'Bấm để sang cảnh, giữ một giây để bỏ qua phim' }); ambient([]); nhac = baiRieng((ctx, ra, tat) => (tat ? null : new NhacPhim(ctx, ra, { to: NHAC }))); ui.canPause = true; if (M.VD.on) M.VD.kieu = 'cho';
      M.man = { tick() {
        const nay = performance.now(), dt = Math.min(0.25, (nay - (cu || nay)) / 1000); cu = nay; if (kieu === 'tranh') mayTrong(); if (nghi) { nghi = false; p.lui(); tha.clear(); an.clear(); /* cú bấm Chơi tiếp không tính là sang cảnh */ dem = 0; danh(); return; }
        p.tick(dt); const k = dau(); if (!nhac && audioOn() && k !== moc) nhac = baiRieng((ctx, ra, tat) => (tat ? null : new NhacPhim(ctx, ra, { to: NHAC }))); if (k !== moc) { moc = k; dem = 0; danh(); if (k < 0) { if (kieu === 'sach') setTimeout(() => { if (!xong && !nghi) sfx('moSach', { vol: 0.8 }); }, 650); } else { ambient(TIENG[p.canh.ten].nen); if (k) sfx(kieu === 'sach' ? 'latTrang' : 'open', { vol: 0.8 }); if (kieu === 'sach') setTimeout(() => { if (!xong && !nghi && dau() === k) sfx('giayDung', { vol: 0.6 }); }, 620); } }
        if (k >= 0) { const s = p.t - p.canh.tu - TRE, l = TIENG[p.canh.ten].dong ?? []; while (dem < l.length && s >= l[dem][0]) { const [, ten, vol = 1, x = 0, rate = 1] = l[dem++]; if (s - l[dem - 1][0] < 0.3) sfx(ten, { vol, x, rate }); } }
        if (xong) return; hien = Math.max(0, hien - dt); let g = 0;
        for (const q of input.players) if (!q.vd) { if (!q.a && !q.aUp) { tha.add(q.key); an.delete(q.key); continue; } if (!tha.has(q.key)) continue; /* nút còn đang bấm từ menu */ if (q.a) { const n = (an.get(q.key) ?? 0) + dt; an.set(q.key, n); g = Math.max(g, n); } else { if ((an.get(q.key) ?? 0) < GIU) sang(); an.delete(q.key); hien = 3; } }
        giu = g; if (giu > 0.15) hien = 1.5; if (giu >= GIU) { sfx('ok'); thoi(true); } for (const e of ui.menu ? [] : M.VD.hit) { if (e.bam === 've') { sfx('back'); thoi(true); } else if (e.bam === 'chon') sang(); }
        if (p.xong) thoi(false);
      }, ve3d() { may.ve(M.stage.renderer, innerWidth, innerHeight); } };
      M.khung.dat((c) => {
        p.over(c); const L = p.canh, con = L.tu + L.dai - p.t; if (L.ten === 'ram' && con < 0.7) { c.fillStyle = `rgba(255,251,234,${kep(1 - con / 0.6)})`; c.fillRect(-TRAN, -TRAN, W + TRAN * 2, H + TRAN * 2); }
        const mo = Math.min(1, hien * 2); if (mo > 0 && !xong) { const s = giu > 0.15 ? 'Giữ thêm chút nữa để bỏ qua phim' : M.VD.on ? 'Giơ hai tay: cảnh kế · Hai tay sau đầu: bỏ qua phim' : 'Bấm TIẾP: cảnh kế · Giữ một giây: bỏ qua phim', w = M.VD.on ? 600 : 520; c.save(); c.globalAlpha = mo * 0.92; c.fillStyle = 'rgba(43,20,38,.72)'; goi(c, 22, 20, w, 46, 23); c.fill(); if (giu > 0.15) { c.save(); c.clip(); c.fillStyle = '#f6a13a'; c.fillRect(22, 20, w * kep(giu / GIU), 46); c.restore(); } c.font = '700 20px BVN,system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff6df'; c.fillText(s, 22 + w / 2, 44); c.restore(); }
      });
    });
    const gio = setInterval(xemNghi, 60); await ket; clearInterval(gio); ui.canPause = false; M.VD.kieu = null; nhac?.tat(bo ? 0.35 : 0.8); ambient([]);
    return { bo, don: () => may.bo() };
  }
  return { chieu };
}
