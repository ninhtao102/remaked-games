// Luật trò 4, Nhổ cột vàng (docs/games/em-be-xoai-04-nho-cot-vang.md). Chỉ có số, không có hình, nên test bằng node được.

/** cao: cột phải lên bấy nhiêu. gio: hết giờ, chưa nhổ xong thì thôi. thuong: điểm mỗi giây còn lại. dau: lên tới đây thì ló đầu vàng, sắp xong. len: một lần kéo cột lên trong bấy lâu.
 *  nam: nắm cột mất bấy lâu, đẩy cần sớm hơn thì tay chưa chắc. can: đẩy cần quá mức này là kéo, dưới mức kia là đã thả. nhac: bao lâu chưa kéo thì nhắc. nan: các bạn thật xong hết thì nán lại mấy giây rồi dừng, có bạn đang rớt mạng dở trận thì nán lâu hơn để kịp vào lại. */
export const SO = { cao: 1280, gio: 55, thuong: 230, dau: 1080, len: 0.4, nam: 0.15, can: [0.8, 0.35], nhac: 4, muoi: 10, nan: [2, 6] };
/** Năm mức khen, đo từ video bản gốc. len: [ít nhất, nhiều nhất]. */
export const MUC = [{ ten: 'Cố lên!', len: [3, 3] }, { ten: 'Được đấy', len: [13, 18] }, { ten: 'Tốt', len: [24, 29] }, { ten: 'Rất tốt', len: [32, 47] }, { ten: 'Tuyệt vời!', len: [50, 71] }];
/** Từng cách kéo. moc: nhanh hơn mấy giây thì được mức 4, 3, 2, chậm quá mốc cuối vẫn được mức 1. he: mỗi lần kéo ăn gấp mấy lần một cái đẩy cần, bù cho bài tập lâu và mệt hơn.
 *  Cần: từ lúc nắm chắc tới lúc cần lên hết. Nâng tạ: từ lúc tay rời hông tới lúc qua đầu. Squat, burpee: cả một cái, từ lúc bắt đầu hạ tới lúc đứng thẳng lại. */
export const CACH = { can: { ten: 'Đẩy cần', moc: [0.12, 0.22, 0.4, 0.8], he: 1 }, ta: { ten: 'Nâng tạ', moc: [0.14, 0.22, 0.4, 0.9], he: 1.25 }, squat: { ten: 'Squat', moc: [0.95, 1.3, 1.8, 3], he: 1.75 }, sau: { ten: 'Squat sâu', moc: [1.15, 1.6, 2.2, 3.5], he: 2.25 }, burpee: { ten: 'Burpee', moc: [2.6, 3.6, 5, 8], he: 4.4 } };
/** Máy kéo mỗi cái cách nhau mấy giây, cột lên bao nhiêu. */
const MAY = { de: { nhip: [1.45, 1.95], len: [20, 34] }, thuong: { nhip: [1.28, 1.52], len: [30, 38] }, ac: { nhip: [0.95, 1.12], len: [32, 53] } }, THUONG = [5, 3, 1, 0];
const kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** Kéo hết `giay` giây thì được mức mấy và cột lên bao nhiêu. */
export function sucKeo(cach, giay) {
  const { moc, he } = CACH[cach], i = moc.findIndex((m) => giay <= m), muc = i < 0 ? 1 : 4 - i, [a, b] = MUC[muc].len, tu = i > 0 ? moc[i - 1] : moc[0] * 0.4, k = i < 0 ? 0 : kep((moc[i] - giay) / (moc[i] - tu)); return { muc, len: Math.round((a + (b - a) * k) * he) };
}
const mucCua = (len) => { for (let m = 4; m > 0; m--) if (len >= MUC[m].len[0]) return m; return 0; };

export class NhoCot {
  /** ban: [{ may }] theo chỗ ngồi. */
  constructor({ ban = [{}, {}, {}, {}], muc = 'thuong', rnd = Math.random } = {}) {
    this.rnd = rnd; this.muc = MAY[muc] ?? MAY.thuong; this.t = 0; this.xong = false; this.tin = []; this.da = new Set(); this.giay = SO.muoi;
    this.duLuc = null; this.nguoi = ban.map((b, i) => ({ i, may: !!b.may, that: !b.may, o: 'tha', cao: 0, tu: 0, toi: 0, luc: -9, nam: 0, y: 0, giu: false, xong: null, thuong: 0, cuoi: 0, lan: 0, hen: 0.25 + this.rnd() * 0.5 }));
  }
  nho(t, o = {}) { this.tin.push({ t, ...o }); }
  lay() { const l = this.tin; this.tin = []; return l; }
  /** Rớt mạng, ra khỏi khung hình thì máy kéo hộ. Trở lại thì trả. */
  thay(i, may) { const e = this.nguoi[i]; if (e.may === may) return; e.may = may; e.o = 'cho'; e.giu = false; e.y = 0; e.cuoi = this.t; e.hen = this.t + 0.6; }
  duoc(e) { return !this.xong && e.xong == null; }

  /** Điện thoại, tay cầm: đang giữ nút không, cần đẩy lên tới đâu (0..1). Gọi mỗi khung hình. */
  tay(i, giu, y) {
    const e = this.nguoi[i], [len, tha] = SO.can, truoc = e.giu; e.giu = giu; e.y = y; if (e.may || !this.duoc(e)) return;
    if (e.o === 'cho' && !giu && y < tha && this.t - e.luc >= SO.len) e.o = 'tha'; // thả cả hai rồi mới nắm lại được
    if (e.o === 'tha' && giu && y < tha) { e.o = 'nam'; e.nam = this.t; this.nho('nam', { i }); return; }
    if (e.o !== 'nam') return;
    if (y >= len) { const g = this.t - e.nam - SO.nam; g < 0 ? this.keo(i, { muc: 1, len: 15 }, 'can') : this.keo(i, sucKeo('can', g), 'can'); return; } // đẩy lúc tay chưa nắm chắc: vẫn lên, nhưng ít
    if (!giu && truoc) { if (y > tha) this.keo(i, { muc: 0, len: MUC[0].len[0] }, 'can'); else e.o = 'tha'; } // thả nút giữa chừng là hụt; mới nắm đã thả thì coi như chưa làm gì
  }
  /** Vận động: vừa làm xong một cái. Hụt thì giay = null. */
  tap(i, bai, giay) { const e = this.nguoi[i]; if (e.may || !this.duoc(e)) return; this.keo(i, giay == null ? { muc: 0, len: MUC[0].len[0] } : sucKeo(bai, giay), bai); }
  keo(i, { muc, len }, cach) {
    const e = this.nguoi[i]; if (!this.duoc(e)) return; e.tu = e.cao; e.toi = Math.min(SO.cao, e.toi + len); e.luc = this.t; e.cuoi = this.t; e.o = 'cho'; e.lan++; this.nho('keo', { i, muc, len, cach });
  }

  buoc(dt) {
    if (this.xong) return; this.t += dt; const { t } = this;
    for (const e of this.nguoi) {
      if (e.xong != null) continue; if (e.may && t >= e.hen) { const { nhip: [a, b], len: [c, d] } = this.muc, len = Math.round(c + (d - c) * this.rnd()); this.keo(e.i, { muc: mucCua(len), len }, 'may'); e.hen = t + a + (b - a) * this.rnd(); }
      const k = kep((t - e.luc) / SO.len); e.cao = e.toi > e.tu ? e.tu + (e.toi - e.tu) * (1 - (1 - k) ** 2) : e.toi;
      if (e.cao >= SO.dau && !this.da.has('dau' + e.i)) { this.da.add('dau' + e.i); this.nho('dau', { i: e.i, nhat: !this.da.has('dau') }); this.da.add('dau'); }
      if (e.cao >= SO.cao - 1e-6) { e.cao = SO.cao; e.xong = t; e.o = 'xong'; e.thuong = Math.max(0, Math.round((SO.gio - t) * SO.thuong)); this.nho('nho', { i: e.i, thuong: e.thuong, nhat: !this.da.has('nho') }); this.da.add('nho'); }
      else if (!e.may && t - e.cuoi >= SO.nhac) { e.cuoi = t; this.nho('nhac', { i: e.i }); }
    }
    const con = SO.gio - t; if (con <= SO.muoi && !this.da.has('muoi')) { this.da.add('muoi'); this.nho('muoi'); } const c = Math.ceil(con); if (c < this.giay && c > 0) { this.giay = c; this.nho('giay', { con: c }); }
    if (t >= SO.gio || this.du()) { this.xong = true; for (const e of this.nguoi) if (e.xong == null) e.o = 'met'; this.nho('xong'); }
  }
  /** Còn phải đợi ai không: các bạn thật xong hết thì thôi, không đợi máy. Bạn thật đang được máy kéo hộ thì cũng không đợi mãi. Trận toàn máy thì đợi cả bốn. */
  du() { const that = this.nguoi.filter((e) => e.that), ds = that.length ? that : this.nguoi; if (!ds.some((e) => e.xong != null) || ds.some((e) => e.xong == null && !(e.that && e.may))) { this.duLuc = null; return false; } this.duLuc ??= this.t; return this.t - this.duLuc >= SO.nan[ds.every((e) => e.xong != null) ? 0 : 1]; }
  get con() { return Math.max(0, SO.gio - this.t); }
  diem(e) { return Math.round(e.cao) + e.thuong; }
  /** Ai đang cao điểm nhất. Chưa ai có điểm thì không có ai. */
  get dan() { const m = Math.max(...this.nguoi.map((e) => this.diem(e))); return m > 0 ? this.nguoi.filter((e) => this.diem(e) === m).map((e) => e.i) : []; }
  hang() { const l = this.nguoi.map((e) => ({ i: e.i, tong: this.diem(e) })).sort((a, b) => b.tong - a.tong || a.i - b.i); l.forEach((e, k) => { e.hang = k && l[k - 1].tong === e.tong ? l[k - 1].hang : k + 1; e.thuong = THUONG[e.hang - 1]; }); return l; }
}
