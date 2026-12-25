// Trò 2, Bắn ná lên ngôi vua: luật thuần, không dính hình ảnh. Đặc tả: docs/games/em-be-xoai-02-ban-na.md.
// Giờ `t` của mỗi lượt tính theo số 0: âm là chưa tới, đồng hồ trên màn hình là -t.

export const SO = { luot: 5, dau: -6.5, chay: -5, cho: 0.12, roi: 2.3, cach: 0.18, cham: 0.62, gio: 3.3, diem: 4.3, het: 7.5 };
/** Máy bấm trước số 0 bao nhiêu giây [ít nhất, nhiều nhất], và hay quên bấm tới đâu. */
export const MUC = { de: { lech: [0.4, 1.4], quen: 0.1 }, thuong: { lech: [0.15, 0.7], quen: 0 }, ac: { lech: [0.03, 0.25], quen: 0 } };
const BAC = [[100, 4000], [200, 3000], [250, 2500], [300, 2000], [400, 1750], [500, 1500], [600, 1250], [700, 1150], [800, 1050], [900, 950]], THUONG = [5, 3, 1, 0];

/** Điểm một lượt theo số mili giây còn lại lúc bấm. null là muộn. Khớp cả 20 lần bắn trong video bản gốc. */
export const diem = (ms) => (ms == null ? 0 : (BAC.find(([m]) => ms <= m)?.[1] ?? 900) + Math.floor((1000 - ms) / 8));

export class BanNa {
  /** ban: [{ may }] theo chỗ ngồi. */
  constructor({ ban = [{}, {}, {}, {}], muc = 'thuong', rnd = Math.random } = {}) {
    this.rnd = rnd; this.muc = MUC[muc] ?? MUC.thuong; this.n = 0; this.xong = false; this.tin = []; this.nguoi = ban.map((b, i) => ({ i, may: !!b.may, o: 'keo', ms: null, tong: 0, dinh: null })); this.moLuot();
  }
  nho(t, o = {}) { this.tin.push({ t, ...o }); }
  /** Lấy các chuyện vừa xảy ra. */
  lay() { const l = this.tin; this.tin = []; return l; }
  moLuot() { this.n++; this.t = SO.dau; this.da = new Set(); this.giay = 6; for (const e of this.nguoi) { Object.assign(e, { o: 'keo', ms: null }); this.tinh(e); } this.nho('luot', { n: this.n }); }
  /** Máy chọn sẵn lúc bấm của lượt này. */
  tinh(e) { const { lech: [a, b], quen } = this.muc; e.dinh = !e.may || this.rnd() < quen ? null : -(a + (b - a) * this.rnd()); }
  /** Bạn thật rớt mạng thì máy bấm hộ, nối lại thì trả cho bạn đó. */
  thay(i, may) { const e = this.nguoi[i]; if (e.may === may) return; e.may = may; if (e.o !== 'keo') return; this.tinh(e); if (e.dinh != null && e.dinh < this.t) e.dinh = this.t + 0.1; }
  /** Bấm nút. `t` là lúc ngón tay chạm, đã trừ độ trễ đường truyền. Chỉ lần đầu của lượt mới tính. */
  bam(i, t = this.t) {
    const e = this.nguoi[i]; if (this.xong || e.o !== 'keo' || t < SO.chay || t > 0) return false;
    e.o = 'bay'; e.ms = Math.round(-t * 1000); this.nho('bam', { i, ms: e.ms }); return true;
  }
  /** Chuyện chỉ xảy ra một lần trong lượt, khi đồng hồ qua mốc `s`. */
  moc(s, ten, f) { if (this.t < s || this.da.has(ten)) return; this.da.add(ten); f(); }

  buoc(dt) {
    if (this.xong) return; this.t += dt; const S = SO;
    this.moc(S.chay, 'chay', () => this.nho('chay'));
    const con = Math.ceil(-this.t); if (this.t >= S.chay && con < this.giay && con > 0) { this.giay = con; this.nho('giay', { con }); }
    for (const e of this.nguoi) if (e.may && e.o === 'keo' && e.dinh != null && this.t >= e.dinh) this.bam(e.i, Math.min(0, e.dinh));
    this.moc(0, 'khong', () => this.nho('khong'));
    this.moc(S.cho, 'muon', () => { for (const e of this.nguoi) if (e.o === 'keo') { e.o = 'muon'; this.nho('muon', { i: e.i }); } });
    for (const e of this.nguoi) if (e.o !== 'muon') { const s = S.roi + e.i * S.cach; this.moc(s, 'roi' + e.i, () => { e.o = 'roi'; this.nho('roi', { i: e.i }); }); this.moc(s + S.cham, 'tom' + e.i, () => this.nho('tom', { i: e.i })); }
    this.moc(S.gio, 'gio', () => this.nho('gio'));
    this.moc(S.diem, 'diem', () => { const ds = this.nguoi.map((e) => { const cong = diem(e.ms), cu = e.tong; e.tong += cong; return { i: e.i, ms: e.ms, cong, cu, tong: e.tong }; }); this.nho('diem', { ds }); });
    if (this.t >= S.het) { if (this.n >= S.luot) { this.xong = true; this.nho('xong'); } else this.moLuot(); }
  }
  /** Ai bấm sát số 0 nhất lượt này. Muộn hết thì không có ai. */
  get nhat() { const l = this.nguoi.filter((e) => e.ms != null), m = Math.min(...l.map((e) => e.ms)); return l.filter((e) => e.ms === m).map((e) => e.i); }
  hang() { const l = [...this.nguoi].sort((a, b) => b.tong - a.tong || a.i - b.i).map((e) => ({ i: e.i, tong: e.tong })); l.forEach((e, k) => { e.hang = k && l[k - 1].tong === e.tong ? l[k - 1].hang : k + 1; e.thuong = THUONG[e.hang - 1]; }); return l; }
}
