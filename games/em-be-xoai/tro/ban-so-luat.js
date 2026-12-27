// Luật trò 7, Bắn sổ sinh tử (docs/games/em-be-xoai-07-ban-so-sinh-tu.md). Chỉ có số, không có hình, nên test bằng node được.
// Chỗ trên màn hình: x từ 0 (mép trái) tới 1 (mép phải), y từ 0 (trên) tới 1 (dưới). Khoảng cách tính theo bề ngang màn hình.

/** Số đo từ video, trừ các dòng ghi (em) là em đặt.
 *  dai: cả trận. toc: tâm ngắm chạy hết cỡ, mấy phần bề ngang một giây. nap: hai phát cách nhau ít nhất, bấm nút rồi có bạn vận động (em). giu: giữ nút thì mấy giây một phát (em). bay: đạn mực bay bao lâu.
 *  hut: bắn lệch ra ngoài trang bấy nhiêu vẫn trúng, bấm nút rồi vận động (em). cho: bấm sớm hơn lúc nạp xong bấy lâu vẫn nhận (em). tre: cú vỗ tay tính lại chỗ trang sách lúc camera chụp, nhiều nhất bấy lâu (em). im: bấy lâu không bắn thì nhắc (em). */
export const SO = { dai: 60, toc: 0.6, nap: [0.25, 0.4], giu: 1 / 3, bay: 0.25, hut: [0.012, 0.04], cho: 0.12, tre: 0.4, im: 6 };
export const DIEM = { trang: 150, vang: 300, sach: 100, cuoi: 250 };
/** Các đoạn, tính từ lúc bắt đầu: nửa trận, bị che màn, ba hàng trang, sách sáng lên, sách hiện ra. */
export const LUC = { nua: 30, che: [35, 38], hang: [41, 46], sang: 51, sach: 53 };
/** Sách khổng lồ: vỡ sau đúng `phat` phát của cả bàn, không đủ thì sau `tu` giây tự vỡ (em). r: bán kính lúc mới hiện và lúc sắp vỡ. vang: số trang vàng văng ra. */
export const SACH = { phat: 30, tu: 5, x: 0.5, y: 0.42, r: [0.125, 0.225], vang: 24 };
/** Người to che màn: bầu dục giữa màn, bắn vào đây chỉ dính mực. */
export const CHE = { x: 0.5, y: 0.56, rx: 0.36, ry: 0.56 };
/** Trang sách mở, bề ngang và bề cao khi ở gần nhất. */
export const TRANG = { w: 0.07, h: 0.11 };
export const THAP = [0.27, 0.73], CHO = [0.18, 0.39, 0.61, 0.82].map((x) => [x, 0.65]);
const TI = 16 / 9, HANG = [0.27, 0.47, 0.67], THUONG = [5, 3, 1, 0], kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), muot = (u) => u * u * (3 - 2 * u);

/** Trang `p` đang ở đâu lúc `t`: { x, y, s: cỡ, u: đã đi mấy phần đường }. */
export function cho(p, t) { const s = t - p.t, u = kep(s / p.dai); return p.no ? { x: p.x + p.vx * (1 - Math.exp(-1.5 * s)) / 1.5, y: p.y + p.vy * (1 - Math.exp(-1.5 * s)) / 1.5 + 0.045 * s * s, s: 0.5 + 0.5 * kep(s / 0.5), u } : { x: p.x + p.vx * s, y: p.y + p.vy * s + p.cong * Math.sin(u * Math.PI) + Math.sin(s * 2.4 + p.id) * 0.012, s: p.s[0] + (p.s[1] - p.s[0]) * muot(u), u }; }
export const conBay = (p, t) => p.trung == null && t >= p.t && t < p.t + p.dai;
/** Điểm (x, y) cách mép trang bao xa, 0 là ở trong. */
export function xaTrang(p, x, y, t) { const q = cho(p, t); return Math.hypot(Math.max(0, Math.abs(x - q.x) - TRANG.w * q.s / 2), Math.max(0, Math.abs(y - q.y) - TRANG.h * q.s / 2) / TI); }
export const trongChe = (x, y, t) => t >= LUC.che[0] && t < LUC.che[1] && ((x - CHE.x) / CHE.rx) ** 2 + ((y - CHE.y) / CHE.ry) ** 2 <= 1;
export const coSach = (phat) => SACH.r[0] + (SACH.r[1] - SACH.r[0]) * phat / SACH.phat;

/** Mọi trang sách của một trận, trừ trang vàng văng ra lúc sách vỡ. */
export function lichTrang(rnd = Math.random) {
  const l = [], tb = (a, b) => a + rnd() * (b - a), them = (t, o) => l.push({ id: 0, t, vang: false, trung: null, cong: 0, vy: 0, s: [0.6, 1.1], ...o });
  // trang bay lẻ: ra từ sau hai tháp, phần nhiều băng qua giữa màn
  for (let t = 0.1, n = 0; t < SO.dai - 1; n++) {
    const ben = n % 2, ngang = rnd() < 0.8, d = ben === (ngang ? 0 : 1) ? 1 : -1, x = THAP[ben], toc = ngang ? tb(0.24, 0.34) : tb(0.12, 0.17), dai = (d > 0 ? 1.05 - x : x + 0.05) / toc, y = tb(0.27, 0.71), con = SO.dai - t, vang = con > 30 ? 0.08 : con > 19 ? 0.2 : 0.25;
    if (t < LUC.hang[0] - 0.8 || t >= LUC.hang[1] - 1.2) them(t, { x, vx: d * toc, y, vy: tb(-0.03, 0.03), cong: -tb(0.02, 0.1), dai, vang: rnd() < vang }); t += (t >= LUC.sang && t < LUC.sach + SACH.tu ? 0.75 : 0.31) * tb(0.7, 1.3);
  }
  // ba hàng nối nhau, hàng giữa chạy ngược
  HANG.forEach((y, h) => { const d = h % 2 ? -1 : 1, toc = 0.3, cach = 0.125 / toc; for (let t = LUC.hang[0] - 1, k = 0; t < LUC.hang[1] - 0.6; t += cach, k++) them(t, { x: d > 0 ? -0.05 : 1.05, vx: d * toc, y, dai: 1.1 / toc, s: [0.95, 0.95], hang: h, vang: (k + h) % 4 === 2 }); });
  return l.sort((a, b) => a.t - b.t).map((p, id) => ({ ...p, id }));
}

/** Máy. nghi: nghỉ giữa hai phát. lech: tay run, lệch tới mấy phần bề ngang. toc: chạy tâm ngắm nhanh mấy phần. sach: mấy giây một phát khi bắn sách. */
const MAY = { de: { nghi: [2, 3.3], lech: 0.046, toc: 0.5, sach: 1.5 }, thuong: { nghi: [1.35, 2.35], lech: 0.038, toc: 0.65, sach: 0.8 }, ac: { nghi: [0.85, 1.45], lech: 0.026, toc: 0.9, sach: 0.42 } };

export class BanSo {
  /** ban: [{ may, vd }] theo chỗ ngồi. vd: chơi bằng vận động. */
  constructor({ ban = [{}, {}, {}, {}], muc = 'thuong', rnd = Math.random } = {}) {
    this.rnd = rnd; this.de = muc === 'de'; this.muc = MAY[muc] ?? MAY.thuong; this.t = 0; this.xong = false; this.tin = []; this.trang = lichTrang(rnd); this.sach = null; this.doan = {}; this.dai = SO.dai;
    this.ban = ban.map((b, i) => ({ i, may: !!b.may, vd: !!b.vd, x: CHO[i][0], y: CHO[i][1], diem: 0, sau: 0, cho: 0, giu: false, phat: 0, trang: 0, vang: 0, muc: 0, im: 0, y0: null })); this.ban.forEach((b) => this.hen(b, 0.6)); this.nap = SO.nap[this.ban.some((b) => b.vd && !b.may) ? 1 : 0];
  }
  nho(t, o = {}) { this.tin.push({ t, luc: this.t, ...o }); }
  lay() { const l = this.tin; this.tin = []; return l; }
  /** Rớt mạng, ra khỏi khung hình thì máy chơi hộ. Trở lại thì trả. */
  thay(i, may) { const b = this.ban[i]; if (b.may === may) return; b.may = may; b.giu = false; b.cho = 0; b.im = this.t; this.hen(b, 0.4); }
  get con() { return Math.max(0, SO.dai - this.t); }
  get che() { return this.t >= LUC.che[0] && this.t < LUC.che[1]; }

  /* ----- Ngắm và bắn ----- */
  /** Cần gạt: x sang phải, y lên trên. Thả cần thì đứng yên. */
  gat(i, x, y, dt) { const b = this.ban[i], d = Math.hypot(x, y); if (b.may || d < 0.12) return; const k = SO.toc * dt / Math.max(1, d); b.x = kep(b.x + x * k, 0.02, 0.98); b.y = kep(b.y - y * k * TI, 0.04, 0.96); }
  /** Vận động: tâm ngắm nằm đúng chỗ bàn tay. */
  dat(i, x, y) { const b = this.ban[i]; if (b.may) return; b.x = kep(x, 0.02, 0.98); b.y = kep(y, 0.04, 0.96); }
  /** Trang mà bạn này bắn lúc này thì trúng, null nếu trượt. */
  nham(b, x = b.x, y = b.y, t = this.t) { if (trongChe(x, y, t)) return null; const hut = SO.hut[b.vd && !b.may ? 1 : 0]; let nhat = null, it = hut + 1e-9; for (const p of this.trang) { if (p.t > t) break; if (!conBay(p, t)) continue; const d = xaTrang(p, x, y, t); if (d < it || (d === it && nhat && p.vang && !nhat.vang)) { nhat = p; it = d; } } return nhat; }
  trongSach(x, y, r = 0) { return !!this.sach && this.sach.no == null && Math.hypot((x - SACH.x), (y - SACH.y) / TI) <= coSach(this.sach.phat) + r; }
  /** Bấm nút. Chưa nạp xong mà bấm sớm chút xíu thì nhớ lại, nạp xong là bắn. */
  bam(i) { const b = this.ban[i]; if (this.xong || b.may) return false; if (this.t >= b.sau) return this.phat(b); if (b.sau - this.t <= SO.cho) b.cho = b.sau; return false; }
  /** Giữ nút. */
  giu(i, on) { this.ban[i].giu = on && !this.ban[i].may; }
  /** Cú vỗ tay: chỗ ngắm chốt trước lúc vỗ, và giờ camera chụp cú vỗ. */
  vo(i, x, y, luc = this.t) { const b = this.ban[i]; if (this.xong || b.may || this.t < b.sau - 0.03) return false; this.dat(i, x, y); return this.phat(b, kep(luc, this.t - SO.tre, this.t)); }
  /** Một phát mực. Trúng hay trượt tính ngay lúc bóp cò, mực bay tới sau. */
  phat(b, t = this.t) {
    const { x, y } = b, den = this.t + SO.bay, o = { i: b.i, x, y, den }; b.sau = this.t + this.nap; b.cho = 0; b.phat++; b.im = this.t;
    if (trongChe(x, y, t)) { b.muc++; this.nho('ban', { ...o, vao: 'mat' }); return true; }
    if (this.trongSach(x, y, SO.hut[b.vd ? 1 : 0])) { const s = this.sach, cuoi = ++s.phat >= SACH.phat, diem = cuoi ? DIEM.cuoi : DIEM.sach; b.diem += diem; this.nho('ban', { ...o, vao: 'sach', diem, n: s.phat }); if (cuoi) this.no(true); return true; }
    const p = this.nham(b, x, y, t); if (!p) { this.nho('ban', { ...o, vao: null }); return true; } const diem = p.vang ? DIEM.vang : DIEM.trang, q = cho(p, den); p.trung = b.i; p.den = den; b.diem += diem; b[p.vang ? 'vang' : 'trang']++; this.nho('ban', { ...o, x: q.x, y: q.y, vao: 'trang', id: p.id, vang: p.vang, diem }); return true;
  }
  /** Sách khổng lồ vỡ, trang vàng văng ra. */
  no(ban) {
    const s = this.sach; s.no = this.t; this.nho('no', { ban }); const n = this.trang.length; for (let k = 0; k < SACH.vang; k++) { const a = (k + this.rnd() * 0.6) / SACH.vang * Math.PI * 2, v = 0.22 + (k % 3) * 0.13 + this.rnd() * 0.06; this.trang.push({ id: n + k, t: this.t, no: true, vang: true, trung: null, x: SACH.x + Math.cos(a) * 0.05, y: SACH.y + Math.sin(a) * 0.06, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 1.25 - 0.06, dai: 3.2 + this.rnd() * 0.8, s: [1, 1] }); } this.trang.sort((a, b) => a.t - b.t);
  }

  /* ----- Máy ----- */
  hen(b, them = 0) { const [a, c] = this.muc.nghi; b.luc = this.t + them + a + this.rnd() * (c - a); b.dich = null; b.lx = (this.rnd() + this.rnd() - 1) * this.muc.lech * 2; b.ly = (this.rnd() + this.rnd() - 1) * this.muc.lech * 2 * TI; }
  chon(b) {
    const nguoi = this.de ? this.ban.filter((q) => !q.may) : [], l = this.trang.filter((p) => conBay(p, this.t + 0.35) && cho(p, this.t).u < 0.7 && !this.ban.some((q) => q !== b && q.may && q.dich === p) && !(p.vang && nguoi.some((q) => xaTrang(p, q.x, q.y, this.t) < 0.12))); if (!l.length) return null;
    const diem = (p) => { const q = cho(p, this.t + 0.3); return Math.hypot(q.x - b.x, (q.y - b.y) / TI) - (p.vang ? 0.18 : 0) + this.rnd() * 0.2; }; let nhat = l[0], it = 9; for (const p of l) { const d = diem(p); if (d < it) { it = d; nhat = p; } } return nhat;
  }
  chayMay(b, dt) {
    const s = this.sach && this.sach.no == null; if (s && !b.oSach) { b.oSach = true; b.luc = this.t + 0.3 + this.rnd() * this.muc.sach; } if (!s) b.oSach = false;
    if (!s && !b.dich && this.t > b.luc - 0.9) b.dich = this.chon(b); if (!s && b.dich && !conBay(b.dich, this.t)) b.dich = this.chon(b);
    const e = s ? { x: SACH.x + (b.i - 1.5) * 0.04, y: SACH.y + 0.03 * (b.i % 2) } : b.dich ? cho(b.dich, this.t) : null; if (!e) { if (this.t > b.luc) b.luc = this.t + 0.2; return; }
    const X = kep(e.x + b.lx, 0.02, 0.98) - b.x, Y = (kep(e.y + b.ly, 0.04, 0.96) - b.y) / TI, d = Math.hypot(X, Y), k = Math.min(1, SO.toc * this.muc.toc * dt / (d || 1)); b.x += X * k; b.y += Y * k * TI;
    if (this.t >= b.luc && this.t >= b.sau && d < 0.02) { this.phat(b); if (s) { b.luc = this.t + this.muc.sach * (0.8 + this.rnd() * 0.4); b.dich = null; } else this.hen(b); }
  }

  /** Tua tới giờ `t` của trận. */
  toi(t) {
    if (this.xong || t <= this.t) return; const dt = Math.min(0.1, t - this.t); this.t = Math.min(t, SO.dai); const qua = (ten, luc) => { if (!this.doan[ten] && this.t >= luc) { this.doan[ten] = true; return true; } return false; };
    if (qua('nua', LUC.nua)) this.nho('nua'); if (qua('che', LUC.che[0])) this.nho('che'); if (qua('hetChe', LUC.che[1])) this.nho('hetChe'); if (qua('hang', LUC.hang[0] - 1)) this.nho('hang'); if (qua('sang', LUC.sang)) this.nho('sang'); if (qua('sach', LUC.sach)) { this.sach = { tu: this.t, phat: 0, no: null }; this.nho('sach'); }
    if (this.sach && this.sach.no == null && this.t >= LUC.sach + SACH.tu) this.no(false);
    for (const b of this.ban) { if (b.may) { this.chayMay(b, dt); continue; } if ((b.cho && this.t >= b.cho) || (b.giu && this.t >= b.sau - this.nap + Math.max(SO.giu, this.nap))) this.phat(b); if (this.t - b.im >= SO.im) { b.im = this.t; this.nho('nhac', { i: b.i }); } }
    if (this.t >= SO.dai) { this.xong = true; this.nho('xong'); }
  }
  /** Các trang đang thấy trên màn, kể cả trang đã trúng mà mực chưa bay tới. */
  get hien() { return this.trang.filter((p) => this.t >= p.t && this.t < p.t + p.dai && (p.trung == null || this.t < p.den)); }
  get dan() { const m = Math.max(...this.ban.map((b) => b.diem)); return m > 0 ? this.ban.filter((b) => b.diem === m).map((b) => b.i) : []; }
  hang() { const l = this.ban.map((b) => ({ i: b.i, tong: b.diem })).sort((a, b) => b.tong - a.tong || a.i - b.i); l.forEach((e, k) => { e.hang = k && l[k - 1].tong === e.tong ? l[k - 1].hang : k + 1; e.thuong = THUONG[e.hang - 1]; }); return l; }
}

/** Sân tập trong tờ hướng dẫn: mấy trang đứng yên một chỗ chờ bắn, trúng rồi thì nửa giây sau có trang khác thế vào. Đồng hồ chạy từ số âm nên không dính tới các đoạn của trận.
 *  dich: [[x, y, vàng không]]. */
export class TapBan extends BanSo {
  constructor({ ban, dich, rnd = Math.random }) { super({ ban: ban.map((b) => ({ ...b, may: false })), rnd }); this.t = -1000; this.ban.forEach((b) => { b.sau = this.t; }); this.dich = dich.map((d) => ({ d, p: null })); this.so = 0; this.trang = []; this.toi(this.t); }
  toi(t) {
    this.t = t; for (const o of this.dich) if (!o.p || (o.p.trung != null && t >= o.p.den + 0.5)) { const [x, y, vang] = o.d; o.p = { id: this.so++, t, x, y, vx: 0, vy: 0, cong: 0, dai: 1e6, s: [1.35, 1.35], vang: !!vang, trung: null }; } this.trang = this.dich.map((o) => o.p).sort((a, b) => a.t - b.t);
    for (const b of this.ban) if ((b.cho && t >= b.cho) || (b.giu && t >= b.sau - this.nap + Math.max(SO.giu, this.nap))) this.phat(b);
  }
}
