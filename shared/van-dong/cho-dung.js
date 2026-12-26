// Vào chỗ và nhận nhân vật cho phần chơi bằng vận động (docs/14-van-dong.md). Chỉ có phép tính, test bằng node được.
// Đầu vào là khớp xương theo hình GỐC của camera. Ra màn hình thì soi gương: ngang trên màn hình = 1 - ngang trong hình gốc.
const giua = (l, [a, b]) => [(l[a][0] + l[b][0]) / 2, (l[a][1] + l[b][1]) / 2], VAI = [11, 12], KHUYU = [13, 14], CO = [15, 16], HONG = [23, 24], GOI = [25, 26], CHAN = [27, 28], kep = (v, a, b) => Math.max(a, Math.min(b, v));
/** Số có thể chỉnh sau khi anh đứng thử. */
export const CHO = {
  tay: 0.45, // trên mũi phải còn trống mấy phần thân để giơ tay
  nho: 0.085, // thân ngắn hơn mấy phần chiều cao hình thì là đứng quá xa
  lech: 0.3, nga: 0.4, // lệch giữa làn mấy phần bề rộng làn thì nhắc, đã vào chỗ rồi thì rộng tay hơn
  mau: 30, // lấy mẫu bao nhiêu hình
  mat: 2, matNam: 4, // mất dấu mấy giây thì máy chơi hộ. matNam: trò có burpee, nằm xuống là camera mất người
  chan: 0.92, // Xích Lô: bàn chân cao hơn mép dưới hình chừng này để bước lunge tới vẫn còn thấy
  xa: 3.1, // Xích Lô: hai bạn cách nhau mấy lần chiều dài thân là đủ một sải tay rưỡi
  giu: 1, cho: 8, // giữ tay mấy giây thì nhận nhân vật; gọi mấy giây không ai nhận thì gọi bạn khác
};
export const thanDai = (p, ti) => { const v = giua(p.diem, VAI), h = giua(p.diem, HONG); return Math.hypot((v[0] - h[0]) * ti, v[1] - h[1]) || 1e-3; };
/** Bạn đứng lệch giữa làn `i` bao nhiêu, tính bằng phần bề ngang hình, dương là lệch về bên phải màn hình. */
export const lechLan = (p, i, n) => 1 - giua(p.diem, HONG)[0] - (i + 0.5) / n;

/**
 * Có bạn nghỉ thì chỉ nhìn các làn đang chơi, ô nhìn nới rộng về phía làn trống để bạn ăn bước xa không bị mất dấu.
 * chon: các làn đang chơi. Trả về [mép trái, bề rộng] của làn i, tính trong hình gốc.
 */
export function oRong(i, n, chon) {
  const g = 1 - (i + 0.5) / n, xa = (l) => (l.length ? Math.min(0.3125, 0.625 * Math.min(...l.map((k) => Math.abs(k - i))) / n) : 0.3125); // làn số lớn nằm bên trái hình gốc
  const x0 = Math.max(0, g - xa(chon.filter((k) => k > i))), x1 = Math.min(1, g + xa(chon.filter((k) => k < i))); return [x0, x1 - x0];
}

/** Hai làn chồm sang nhau nên một người có thể bị thấy hai lần. Giữ ở làn gần hơn, làn kia coi như trống. */
export function boTrung(l) {
  const n = l.length, ra = [...l]; for (let i = 0; i < n - 1; i++) { const a = ra[i], b = ra[i + 1]; if (!a || !b) continue; if (Math.abs(giua(a.diem, HONG)[0] - giua(b.diem, HONG)[0]) < 0.3 / n) ra[Math.abs(lechLan(a, i, n)) <= Math.abs(lechLan(b, i + 1, n)) ? i + 1 : i] = null; } return ra;
}
/** Bạn này đứng được chưa: trong | gan | xa | lech | duoc. `roi`: đã vào chỗ rồi. */
export function xemCho(p, i, n, ti, { xe = false, roi = false } = {}) {
  if (!p) return 'trong'; const T = thanDai(p, ti), hong = giua(p.diem, HONG)[1], chan = giua(p.diem, CHAN)[1], du = roi ? 0.12 : 0;
  if (p.diem[0][1] < (CHO.tay - du) * T - du * 0.2 || hong + 0.25 * T > 1 + du || (xe && chan > CHO.chan + du * 0.6)) return 'gan'; if (T < CHO.nho * (roi ? 0.8 : 1)) return 'xa'; if (Math.abs(lechLan(p, i, n)) > (roi ? CHO.nga : CHO.lech) / n) return 'lech'; return 'duoc';
}
/** Hai bạn Xích Lô đã đứng đủ xa nhau tới đâu, 1 là đủ. */
export const cachXa = (a, b, ti) => (a && b ? Math.min(1, Math.abs(giua(a.diem, HONG)[0] - giua(b.diem, HONG)[0]) * ti / ((thanDai(a, ti) + thanDai(b, ti)) / 2) / CHO.xa) : 1);

/** Khớp xương thành bóng trong gương, đúng dạng `bong()` cần. Trả { k, s, dy }: s là cỡ bóng, dy là chân cao thấp so với vạch. `cao`: bao nhiêu điểm màn hình cho cả chiều cao hình camera. */
export function bongThat(p, ti, cao = 430) {
  const T = thanDai(p, ti), s = kep(T * cao * 2, 90, 250), f = cao / s, d = p.diem, [hx, hy] = giua(d, HONG), ro = Math.min(d[27][3], d[28][3]) > 0.4, dat = ro ? Math.max(d[27][1], d[28][1]) : hy + T * 1.72, P = (q) => [(hx - q[0]) * ti * f, (dat - q[1]) * f], cap = (l) => l.map((i) => P(d[i]));
  const vai = cap(VAI), khuyu = cap(KHUYU), co = cap(CO), tai = giua(d, [7, 8]), nam = co.map((c, i) => { const e = khuyu[i], l = Math.hypot(c[0] - e[0], c[1] - e[1]) || 1; return [c[0] + (c[0] - e[0]) / l * 0.07, c[1] + (c[1] - e[1]) / l * 0.07]; }); let goi = cap(GOI), chan = cap(CHAN); const goc = cap(HONG);
  if (!ro) { goi = goc.map((g, i) => [g[0] + (i ? 0.02 : -0.02), g[1] * 0.52]); chan = goc.map((g, i) => [g[0] + (i ? 0.03 : -0.03), 0.02]); }
  const dau = P(tai); dau[1] += 0.03; return { k: { dau, hong: P([hx, hy]), vai, khuyu, co, nam, goc, goi, chan }, s, dy: kep((dat - 0.9) * cao * 0.5, -46, 40) };
}
/** Đi dần từ bóng này sang bóng kia cho đỡ rung. */
export function gomBong(cu, moi, k) { if (!cu) return moi; const tron = (a, b) => (typeof b === 'number' ? a + (b - a) * k : b.map((v, i) => tron(a[i], v))); return { k: Object.fromEntries(Object.entries(moi.k).map(([n, v]) => [n, tron(cu.k[n], v)])), s: tron(cu.s, moi.s), dy: tron(cu.dy, moi.dy) }; }

/**
 * Gọi từng nhân vật, ai giơ đúng một tay và giữ đủ lâu trước thì nhận. Bạn cầm điện thoại bấm A.
 * so: mấy nhân vật. lan: làn nào có người. may: các tay cầm phải đợi, không nhận thì cứ gọi thêm vòng nữa.
 */
export class GoiNhanVat {
  constructor({ so = 4, lan, pad = [] }) { this.cua = Array(so).fill(null); this.lan = lan.map((co, i) => ({ i, co, giu: 0, tay: 0 })); this.pad = pad; this.dang = 0; this.t = 0; this.nghi = 0; this.vong = 0; this.xong = !lan.some(Boolean) && !pad.length; }
  laAi(ai) { return this.cua.findIndex((c) => c === ai); }
  /** tay: mỗi làn [trái, phải] đang giơ. bam: khóa của các tay cầm vừa bấm A. Trả về { nhan, so } lúc có bạn vừa nhận. */
  buoc(dt, tay, bam = []) {
    if (this.xong) return null; if (this.nghi > 0) { this.nghi -= dt; if (this.nghi <= 0) this.ke(); return null; } this.t += dt; let ai = null;
    for (const l of this.lan) { const [a, b] = tay[l.i] ?? [], mot = l.co && !!a !== !!b && this.laAi(l.i) < 0; if (!mot) { l.giu = Math.max(0, l.giu - dt * 3); continue; } l.tay = a ? 0 : 1; l.giu += dt / CHO.giu; if (l.giu >= 1 && ai == null) ai = l.i; }
    if (ai == null) ai = bam.find((k) => this.laAi(k) < 0) ?? null;
    if (ai != null) { this.cua[this.dang] = ai; this.nghi = 1.1; this.nhanMoi = true; return { nhan: ai, so: this.dang }; } if (this.t > CHO.cho && !this.lan.some((l) => l.giu > 0)) this.ke(); return null;
  }
  get con() { return this.lan.some((l) => l.co && this.laAi(l.i) < 0) || this.pad.some((k) => this.laAi(k) < 0); }
  ke() { this.t = 0; this.nghi = 0; this.lan.forEach((l) => { l.giu = 0; }); const trong = this.cua.map((c, i) => (c == null ? i : -1)).filter((i) => i >= 0); if (!trong.length || !this.con) { this.xong = true; return; } const sau = trong.find((i) => i > this.dang); if (sau == null) { if (!this.nhanMoi && ++this.vong >= 2) { this.xong = true; return; } this.nhanMoi = false; } this.dang = sau ?? trong[0]; }
}
