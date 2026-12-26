// Luật trò 5, Nhảy bên bờ biển (docs/games/em-be-xoai-05-nhay-bo-bien.md). Chỉ có số, không có hình, nên test bằng node được.
// Giờ trong file này là giờ của bài nhạc: 0 là nốt đầu. Hướng là độ, 0 là thẳng lên, 90 là sang phải màn hình, cũng là phía tay phải của người chơi.
import { chiaDoi } from './khong-cay-luat.js';

/** phach: một phách (130 phách một phút). vao: nhạc dạo mấy phách rồi mới tới phách 0 của bảng mũi tên. xoay: phần XOAY bắt đầu ở phách nào, dài mấy phách. bay: mũi tên trôi từ xa tới vòng. sai: gạt lệch hướng tới mức này vẫn nhận.
 *  cho: đợi thêm bấy lâu rồi mới báo trượt, vì điện thoại qua Wi-Fi và camera báo về trễ. cap: hai ngón vuốt cách nhau trong bấy lâu thì là cùng một cái gạt. nhac: trượt liền mấy lần thì nhắc trên điện thoại. */
export const SO = { phach: 60 / 130, vao: 8, xoay: [296, 24], bay: 1.8, sai: 35, cho: { can: 0.12, vd: 0.3 }, cap: 0.25, nhac: 4, kinh: 3 };
/** Bốn mức khen: 0 trượt, 1 tốt, 2 rất tốt, 3 tuyệt vời. diem đo từ video. lech: lệch nhịp nhiều nhất mấy giây, theo cách chơi. */
export const MUC = [{ ten: 'Trượt', diem: 0 }, { ten: 'Tốt', diem: 5, lech: { can: 0.2, vd: 0.3 } }, { ten: 'Rất tốt', diem: 25, lech: { can: 0.12, vd: 0.2 } }, { ten: 'Tuyệt vời!', diem: 57, lech: { can: 0.07, vd: 0.12 } }];
export const HUONG = { U: 0, UR: 45, R: 90, DR: 135, D: 180, DL: 225, L: 270, UL: 315 };

/* ---------- Bài: 139 mũi tên đo từ video bản gốc ---------- */
const H = 'U UL UR UL UR UL UR UR UL UR U UL UR L UR UL UR U UR UL R UL UR UL U U UL UR UL UR UR UL UR UL UR U UR UR R R UL UL UL U UL UR L UR UL UR U UR UL R UL UR UL U D R UL UR UL R L UR UL U U L UR UL UR UL UR L R DL DR UL UR U U D U UL UR UL UR DL DR DL DR UL UR UL UR UL UR UL UR UL UL UR UR UL UR L UR UL UR U UR UL R UL UL UR U D UR UR UL UL UR UL U U UL UR UL UR UR UR UR UL U D U'.split(' ');
const P = '-1 3 7 15 17 19 21 22 23 25 27 31 33 35 37 39 41 43 45 47 49 51 53 55 57 59 63 65 67 69 70 71 73 75 76 77 81 82 85 86 89 90 91 93 95 97 99 101 103 105 107 109 111 113 115 117 119 121 123 131 132 133 134 135 136 137 138 139 141 143 144 145 146 151 152 153 154 155 156 157 158 159 163 167 171 175 179 183 187 195 196 197 198 203 204 205 206 211 212 213 214 215 216 217 218 223 225 227 229 231 233 235 237 239 241 243 245 247 249 251 257 258 261 262 265 266 267 269 271 272 273 274 275 276 277 278 279 281 283'.split(' ').map(Number);
/** Bài đủ: y như bản gốc. */
export const BAI_DU = P.map((p, k) => ({ p: p + SO.vao, h: H[k] }));
/** Bài thưa: bỏ bớt để không có hai mũi tên nào gần nhau hơn hai phách. Giữ được nhiều mũi tên nhất có thể, chỗ nào chọn được thì giữ hướng hiếm, khác hướng trước, nên đủ cả tám hướng. */
export const BAI_THUA = (() => {
  const dem = {}; for (const m of BAI_DU) dem[m.h] = (dem[m.h] ?? 0) + 1; const tot = [{ d: 0, l: [] }]; // tot[k]: cách giữ tốt nhất trong k mũi tên đầu
  BAI_DU.forEach((m, k) => { let j = k; while (j && m.p - BAI_DU[j - 1].p < 2) j--; const cu = tot[j].l.at(-1), d = tot[j].d + 1 + 0.4 / dem[m.h] + (cu && cu.h !== m.h ? 0.05 : 0); tot.push(d > tot[k].d + 1e-9 ? { d, l: [...tot[j].l, m] } : tot[k]); }); return tot.at(-1).l;
})();
/** Cả bàn chung một bài: mức Dễ, hoặc có bạn chơi bằng vận động, thì chơi bài thưa. */
export const chonBai = (muc, vd) => (muc === 'de' || vd ? 'thua' : 'du');

/** Lệch hướng bao nhiêu độ, 0..180. */
export const lechHuong = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
export const gocCua = (x, y) => (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360; // x sang phải, y đi xuống như trên màn hình
export const mucLech = (d, cach = 'can') => { for (let m = 3; m > 0; m--) if (Math.abs(d) <= MUC[m].lech[cach] + 1e-9) return m; return 0; };
/** Điểm một lần "Tuyệt vời" khi trước đó đã đúng liền `n` lần. Mười lần đầu khớp từng điểm với video: 57 58 59 60 61 63 64 66 68 70. Sau đó mỗi lần thêm 2. */
export const diemLien = (n) => (n < 10 ? Math.floor(57 + n + 0.05 * n * n + 1e-9) : 70 + 2 * (n - 9));
/** Điểm cả phần xoay khi đã quay được `n` vòng: vòng sau nhiều điểm hơn vòng trước. */
export const diemXoay = (n) => Math.round(0.53 * n + 0.03 * n * n);
/** Một vòng tay to chậm hơn một vòng cần gạt nên tính nhiều hơn, để cách chơi nào cũng thêm được cỡ như nhau. */
export const HE_XOAY = { can: 1, ngon: 1.6, vd: 3.4 };

/** Hai ngón cái vuốt thành một cái gạt. `vuot(ngón, góc, giờ)` trả về { goc, t } khi ngón kia cũng vừa vuốt gần cùng hướng, chưa đủ thì null. */
export class HaiNgon {
  constructor() { this.cu = [null, null]; }
  vuot(k, goc, t) {
    const o = this.cu[1 - k]; if (!o || Math.abs(t - o.t) > SO.cap || lechHuong(goc, o.goc) > 70) { this.cu[k] = { goc, t }; return null; }
    this.cu = [null, null]; const a = goc * Math.PI / 180, b = o.goc * Math.PI / 180; return { goc: gocCua(Math.sin(a) + Math.sin(b), -Math.cos(a) - Math.cos(b)), t: (t + o.t) / 2 };
  }
}
/** Đếm vòng quay từ một điểm chạy quanh tâm (ngón tay, cần gạt, hai tay nắm). Quay chiều nào cũng được, rung qua lại thì không tính. */
export class DemVong {
  constructor() { this.a = null; this.chieu = 0; this.nguoc = 0; this.tong = 0; }
  /** x, y tính từ tâm. r: gần tâm hơn mức này thì hướng không tin được, bỏ. Trả về tổng số vòng. */
  xem(x, y, r = 0) {
    if (Math.hypot(x, y) <= r) return this.vong; const a = Math.atan2(y, x), d = this.a == null ? 0 : Math.atan2(Math.sin(a - this.a), Math.cos(a - this.a)); this.a = a; if (!d) return this.vong; const c = Math.sign(d);
    if (!this.chieu) this.chieu = c; if (c === this.chieu) { this.tong += Math.max(0, Math.abs(d) - this.nguoc); this.nguoc = Math.max(0, this.nguoc - Math.abs(d)); } else if ((this.nguoc += Math.abs(d)) > 1.2) { this.chieu = c; this.tong += this.nguoc; this.nguoc = 0; } return this.vong;
  }
  get vong() { return this.tong / (Math.PI * 2); }
}

/** Cần gạt hay phím mũi tên thành cái gạt: tính giờ lúc cần vừa ra khỏi giữa, đợi thêm một chút cho hai phím chéo kịp bấm đủ rồi mới chốt hướng. */
export class CanGat {
  constructor() { this.o = 'nghi'; this.t0 = 0; this.v = null; this.goc = 0; }
  /** x sang phải, y lên trên, t giây. Trả về { goc, t } hoặc null. */
  xem(x, y, t) {
    const r = Math.hypot(x, y), g = r > 0.3 ? gocCua(x, -y) : null; if (g == null) { const v = this.o === 'cho' ? this.v : null; this.o = 'nghi'; return v ? { goc: v.goc, t: this.t0 } : null; }
    if (this.o === 'nghi' && r < 0.55) return null; if (this.o === 'nghi' || (this.o === 'giu' && r >= 0.55 && lechHuong(g, this.goc) > 50)) { this.o = 'cho'; this.t0 = t; this.v = null; }
    if (this.o !== 'cho') return null; if (!this.v || r >= this.v.r - 0.02) this.v = { goc: g, r }; if (t - this.t0 < 0.045) return null; this.o = 'giu'; this.goc = this.v.goc; return { goc: this.goc, t: this.t0 };
  }
}
/** Vòng lặp của tờ hướng dẫn, tính theo phách: bốn mũi tên cách nhau bốn phách rồi một đoạn XOAY. Hướng của bốn mũi tên trên tờ điện thoại và tờ vận động. */
export const HDN = { vong: 24, cham: [3, 7, 11, 15], can: [0, 45, 270, 135], vd: [0, 90, 315, 180], xoay: 18 };
/** Làm thử theo mũi tên trên tờ hướng dẫn, vừa làm vừa đo lệch nhịp cho ChinhNhip. Mỗi mũi tên chỉ nhận một lần. */
export class ThuNhay {
  constructor(huong) { this.huong = huong; this.dem = 0; this.cu = -1; }
  /** t: giây của tờ hướng dẫn. Trả về { trung, lech } hoặc null nếu lúc đó không có mũi tên nào gần. */
  gat(goc, t) {
    const p = t / SO.phach, v = Math.floor(p / HDN.vong); let k = -1; for (let n = Math.max(0, (v - 1) * 4); n < (v + 1) * 4; n++) if (t - this.luc(n) > -0.45) k = n; if (k < 0) return null; const lech = t - this.luc(k); if (lech > 1.1 || k === this.cu) return null;
    const trung = lechHuong(goc, this.huong[k % 4]) <= SO.sai + 10; if (trung) { this.cu = k; this.dem++; } return { trung, lech };
  }
  luc(n) { return (Math.floor(n / 4) * HDN.vong + HDN.cham[n % 4]) * SO.phach; }
}

/** Chỉnh nhịp ở màn hướng dẫn. TV hiện hình và phát tiếng chậm thì cả nhà cùng gạt trễ như nhau: lấy khoảng chung đó trừ đi. Bạn vận động được trừ thêm thói quen sớm muộn của riêng mình. */
export class ChinhNhip {
  /** cach: mỗi bạn 'can' hoặc 'vd', bỏ trống là máy. */
  constructor(cach) { this.cach = cach; this.l = cach.map(() => []); }
  /** Bạn i gạt trễ `d` giây so với mũi tên gần nhất (âm là sớm). Xa quá thì không phải gạt theo mũi tên. */
  them(i, d) { if (d > -0.45 && d < 1.1) this.l[i].push(d); }
  /** Bốn lần gần nhất đều nhau thì đủ để tin. */
  du(i) { const l = this.l[i].slice(-4); return l.length === 4 && Math.max(...l) - Math.min(...l) < 0.3; }
  static giua(l) { const s = [...l].sort((a, b) => a - b), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : 0; }
  rieng(i) { return ChinhNhip.giua(this.l[i].slice(-6)); }
  get chung() { return Math.max(0, ChinhNhip.giua(this.l.flatMap((l, i) => (l.length >= 3 ? [this.rieng(i)] : [])))); }
  /** Khoảng trừ cho từng bạn. */
  chot() { const c = this.chung; return this.cach.map((k, i) => (k === 'vd' && this.l[i].length >= 3 ? c + Math.max(-0.25, Math.min(0.25, this.rieng(i) - c)) : c)); }
}

/** Máy nhảy: phần trăm trượt, tốt, rất tốt, tuyệt vời; quay mấy vòng một giây. */
const MAY = { de: { nhip: [0.2, 0.42, 0.28, 0.1], vong: 2.6 }, thuong: { nhip: [0.06, 0.24, 0.31, 0.39], vong: 4 }, ac: { nhip: [0.01, 0.03, 0.14, 0.82], vong: 5.6 } };

export class NhayBien {
  /** ban: [{ may, cach: 'can' | 'vd' }] theo chỗ ngồi. bai: 'du' | 'thua'. luot: chơi lại lần thứ mấy, từ ba người thì mỗi lần đổi bạn cùng đội. lech: khoảng trừ của từng bạn (ChinhNhip.chot). phach: một phách của bài nhạc trận này dài mấy giây. */
  constructor({ ban = [{}, {}, {}, {}], muc = 'thuong', bai, luot = 0, lech = [0, 0, 0, 0], phach = SO.phach, rnd = Math.random } = {}) {
    this.rnd = rnd; this.phach = phach; this.dai = (SO.xoay[0] + SO.xoay[1]) * phach; this.muc = MAY[muc] ?? MAY.thuong; this.t = 0; this.xong = false; this.tin = []; this.pha = 'nhay'; this.lech = lech;
    this.bai = (bai ?? chonBai(muc, ban.some((b) => b.cach === 'vd'))) === 'thua' ? BAI_THUA : BAI_DU; this.mui = this.bai.map((m) => ({ ...m, t: m.p * phach, goc: HUONG[m.h] }));
    this.doi = chiaDoi(ban.map((b) => !b.may), luot * 2).doi.map((l) => [...l].sort((a, b) => a - b)); // hai làn trái là Đội Rồng, hai làn phải là Đội Hổ
    this.ban = ban.map((b, i) => ({ i, may: !!b.may, cach: b.cach ?? 'can', doi: this.doi[0].includes(i) ? 0 : 1, diem: 0, lien: 0, dai: 0, truot: 0, dem: [0, 0, 0, 0], k: 0, vong: 0, xoay: 0, tay: null })); this.ban.forEach((b) => this.hen(b));
  }
  /** Bốn làn từ trái sang phải là chỗ ngồi nào. */
  get lan() { return this.doi.flat(); }
  nho(t, o = {}) { this.tin.push({ t, ...o }); }
  lay() { const l = this.tin; this.tin = []; return l; }
  /** Rớt mạng, ra khỏi khung hình thì máy nhảy hộ. Trở lại thì trả. */
  thay(i, may) { const b = this.ban[i]; if (b.may === may) return; b.may = may; this.hen(b); }
  /** Máy định gạt mũi tên kế tiếp lúc nào. */
  hen(b) { b.tay = null; const m = this.mui[b.k]; if (!b.may || !m) return; let r = this.rnd(), muc = 0; while (muc < 3 && r >= this.muc.nhip[muc]) r -= this.muc.nhip[muc++]; if (!muc) return; const a = muc === 3 ? 0 : MUC[muc + 1].lech.can + 0.005, z = MUC[muc].lech.can; b.tay = { muc, luc: m.t + (a + (z - a) * this.rnd()) * (this.rnd() < 0.5 ? -1 : 1) }; }

  /** Bạn i gạt về hướng `goc` (độ) lúc `t` theo giờ bài nhạc, chưa trừ gì. Trả về mức, hoặc null nếu lúc đó không có mũi tên nào gần. */
  gat(i, goc, t = this.t) {
    const b = this.ban[i], m = this.mui[b.k]; if (this.xong || b.may || !m) return null; const d = t - this.lech[i] - m.t; if (Math.abs(d) > MUC[1].lech[b.cach]) return null; // sớm quá: coi như múa thêm, không phạt
    return this.cham(b, lechHuong(goc, m.goc) <= SO.sai ? mucLech(d, b.cach) : 0, d);
  }
  cham(b, muc, d = 0) {
    const k = b.k++, diem = muc === 3 ? diemLien(b.lien) : MUC[muc].diem; b.lien = muc === 3 ? b.lien + 1 : 0; b.dai = Math.max(b.dai, b.lien); b.diem += diem; b.dem[muc]++; b.truot = muc ? 0 : b.truot + 1; this.nho('cham', { i: b.i, k, muc, diem, lien: b.lien, lech: d }); if (!b.may && b.truot && b.truot % SO.nhac === 0) this.nho('nhac', { i: b.i }); this.hen(b); return muc;
  }
  /** Bạn i đã quay thêm `n` vòng trong phần XOAY. loai: 'can' | 'ngon' | 'vd'. */
  quay(i, n, loai = 'can') { const b = this.ban[i]; if (this.pha === 'xoay' && !b.may && n > 0) this.them(b, n * HE_XOAY[loai]); }
  them(b, n) { const cu = Math.floor(b.vong); b.vong += n; const nay = Math.floor(b.vong); if (nay === cu) return; const d = diemXoay(nay) - diemXoay(cu); b.xoay += d; b.diem += d; this.nho('vong', { i: b.i, vong: nay, diem: d }); }

  /** Tua tới giờ `t` của bài nhạc. Nhạc là đồng hồ chung, nên tiếng và hình không bao giờ trôi khỏi nhau. */
  toi(t) {
    if (this.xong || t <= this.t) return; const dt = t - this.t; this.t = t;
    for (const b of this.ban) while (b.k < this.mui.length) { const m = this.mui[b.k]; if (b.may ? (b.tay ? t >= b.tay.luc : t >= m.t + MUC[1].lech.can) : t > m.t + this.lech[b.i] + MUC[1].lech[b.cach] + SO.cho[b.cach]) this.cham(b, b.may ? b.tay?.muc ?? 0 : 0); else break; }
    const x = SO.xoay[0] * this.phach; if (this.pha === 'nhay' && t >= x) { this.pha = 'xoay'; this.nho('xoay'); } if (this.pha === 'xoay') for (const b of this.ban) if (b.may) this.them(b, Math.min(dt, t - x) * this.muc.vong * (0.85 + this.rnd() * 0.3));
    if (t >= this.dai) { this.xong = true; this.nho('xong'); }
  }
  /** Các mũi tên đang trôi. u: 0 vừa hiện ở xa, 1 đúng vòng, quá 1 là đã qua. */
  get dangBay() { return this.mui.flatMap((m, k) => { const u = 1 - (m.t - this.t) / SO.bay; return u > 0 && u < 1.25 ? [{ k, u, goc: m.goc, h: m.h }] : []; }); }
  get dsDoi() { return this.doi.map((l) => l.reduce((s, i) => s + this.ban[i].diem, 0)); }
  get thang() { const [a, b] = this.dsDoi; return a === b ? null : a > b ? 0 : 1; }
  hang() { const w = this.thang, d = this.dsDoi; return this.ban.map((b) => { const nhat = w === null || b.doi === w; return { i: b.i, hang: nhat ? 1 : 2, tong: d[b.doi], thuong: nhat ? SO.kinh : 0 }; }).sort((p, q) => p.hang - q.hang || p.i - q.i); }
}
