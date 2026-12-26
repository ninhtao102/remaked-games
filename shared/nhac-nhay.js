// Bài nhạc của trò 5, Nhảy bên bờ biển: em soạn, máy tự hòa âm, không cần file. 130 phách một phút, 80 ô nhịp, dài 147,7 giây, đoạn nào mũi tên dày thì nhạc dồn đoạn đó.
// Trống hội, sáo trúc, đàn tranh, tiếng sóng, thêm bè điện tử cho ra sàn nhảy. Mọi nốt xếp theo phách nên bật từ giữa bài cũng đúng nhịp.
import { BAI_DU, SO } from '../games/em-be-xoai/tro/nhay-bien-luat.js';

const S = SO.phach, hz = (m) => 440 * 2 ** ((m - 69) / 12), N = { D4: 62, E4: 64, G4: 67, A4: 69, B4: 71, D5: 74, E5: 76, G5: 79, A5: 81, B5: 83, D6: 86, E6: 88, G6: 91 };
export const TONG = SO.xoay[0] + SO.xoay[1];
/** Hợp âm từng ô: Sol, Rê, Mi thứ, Đô. Giai điệu chỉ dùng năm nốt Sol La Si Rê Mi nên nghe ra điệu dân ca. */
const HOP = [[43, 67, 71, 74], [38, 66, 69, 74], [40, 64, 67, 71], [36, 64, 67, 72]];
const loi = (s) => s.trim().split(/\s*\|\s*/).map((o) => o.trim().split(/\s+/)); // mỗi ô tám nửa phách, dấu chấm là nghỉ, gạch là ngân
const A = loi('D5 . E5 D5 . B4 D5 . | A4 . B4 A4 . . D5 . | E5 . G5 E5 . D5 B4 . | A4 . G4 A4 - . . . | D5 . E5 G5 . E5 D5 . | A5 . G5 E5 - . D5 . | E5 . D5 B4 . D5 E5 . | G5 - - . . . D5 E5');
const B = loi('G5 . G5 A5 . G5 E5 D5 | A5 . A5 B5 . A5 - D5 | B5 . A5 G5 . E5 G5 . | E5 . D5 E5 G5 - . . | G5 . G5 A5 . B5 A5 G5 | D6 - B5 A5 - . G5 A5 | B5 . G5 E5 . D5 E5 G5 | G5 - . G5 - . . .');
const C = loi('B5 A5 G5 A5 B5 . D6 . | A5 G5 E5 G5 A5 . D5 . | G5 E5 D5 E5 G5 . B5 . | A5 - G5 - E5 - D5 - | B5 A5 G5 A5 B5 . D6 . | D6 B5 A5 B5 D6 . E6 . | E6 D6 B5 D6 E6 . G5 . | G5 - - - G5 . . .');
const LANG = loi('E5 - - - G5 - E5 - | D5 - - - - - B4 - | A4 - - - B4 - D5 - | B4 - - - - - - - | E5 - - - G5 - A5 - | B5 - - - - - A5 - | G5 - - - E5 - D5 - | E5 - - - - - - -');
/** Các đoạn theo ô nhịp: từ ô, tới ô, bè nào kêu. */
export const DOAN = [
  { tu: 0, den: 2, ten: 'dạo' }, { tu: 2, den: 10, ten: 'A nhẹ', ca: A, kich: 1, bass: 1 }, { tu: 10, den: 18, ten: 'A', ca: A, kich: 1, vo: 1, bass: 1, dem: 1, tranh: 1 }, { tu: 18, den: 34, ten: 'B', ca: B, kich: 1, vo: 1, bass: 1, dem: 1, tranh: 1, chuong: 1 },
  { tu: 34, den: 42, ten: 'C dồn', ca: C, kich: 1, vo: 1, bass: 1, dem: 1, hoi: 1, tranh: 1 }, { tu: 42, den: 48, ten: 'lặng', ca: LANG, nen: 1, song: 1, thua: 1 }, { tu: 48, den: 50, ten: 'dâng', dang: 1, nen: 1 }, { tu: 50, den: 58, ten: 'trống hội', ca: A, kich: 1, vo: 1, bass: 1, hoi: 1, tranh: 1 },
  { tu: 58, den: 66, ten: 'B lại', ca: B, kich: 1, vo: 1, bass: 1, dem: 1, tranh: 1, chuong: 1 }, { tu: 66, den: 74, ten: 'cao trào', ca: C, kich: 1, vo: 1, bass: 1, dem: 1, hoi: 1, tranh: 1, chuong: 1 }, { tu: 74, den: 80, ten: 'xoay', xoay: 1, kich: 1, vo: 1, bass: 1, hoi: 1 },
];
const doanCua = (o) => DOAN.find((d) => o >= d.tu && o < d.den), CHAM = new Set(BAI_DU.map((m) => m.p));

export class NhacNhay {
  /** out: nơi nhận tiếng. to: độ to chung, mức sẵn có đo được -19, bằng độ to chung của mọi bài. chiTrong: chỉ gõ nhịp, dùng khi nhà tắt nhạc. */
  constructor(ctx, out, { to = 0.515, chiTrong = false, cham = CHAM, phach = S } = {}) {
    this.ctx = ctx; this.S = phach; /* chỉ gõ trống thay cho một bài khác thì theo phách của bài đó */ this.chiTrong = chiTrong; this.cham = cham; /* phách nào có mũi tên thì gõ thêm */ const g = (v, d) => { const q = ctx.createGain(); q.gain.value = v; q.connect(d); return q; };
    this.out = g(to * 0.62, out); this.nen = g(1, this.out); this.ca = g(0.9, this.out); // nen: bè đệm, bị trống đẩy lùi mỗi phách cho ra nhịp nhảy
    const D = ctx.createDelay(1), f = g(0.3, D); D.delayTime.value = S * 0.75; D.connect(f); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; D.connect(lp); lp.connect(g(0.3, this.out)); this.vang = D; this.ca.connect(D);
    const n = this.on = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = n.getChannelData(0); let s = 9; for (let i = 0; i < d.length; i++) d[i] = ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1; this.day = new Map(); this.bat = null;
  }
  /* ---------- Nhạc cụ ---------- */
  nut(t, len, { f, to, loai = 'sine', am = 0.3, vao = 0.004, ra = this.out, loc, locTo, lech = 0, rung }) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = loai; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + Math.min(len, 0.12)); o.detune.value = lech; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(am, t + vao); g.gain.setValueAtTime(am, t + Math.max(vao, len * 0.55)); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    if (rung) { const l = c.createOscillator(), q = c.createGain(); l.frequency.value = 5.6; q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(rung, t + Math.min(0.35, len * 0.6)); l.connect(q).connect(o.detune); l.start(t); l.stop(t + len); }
    let e = o; if (loc) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.Q.value = 1.2; q.frequency.setValueAtTime(loc, t); if (locTo) q.frequency.exponentialRampToValueAtTime(locTo, t + len); e = o.connect(q); } e.connect(g).connect(ra); o.start(t); o.stop(t + len + 0.03);
  }
  xi(t, len, { f = 5000, to, q = 0.8, loai = 'bandpass', am = 0.2, vao = 0, ra = this.out }) {
    const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.on; s.loop = true; b.type = loai; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(vao ? 0.0001 : am, t); if (vao) g.gain.linearRampToValueAtTime(am, t + vao); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b).connect(g).connect(ra); s.start(t, (t * 7.3) % 1.5); s.stop(t + len + 0.03);
  }
  /** Dây đàn tranh gảy: rung một dây thật bằng số, mỗi cao độ làm một lần rồi giữ lại. */
  gay(t, m, am = 0.3) { am *= 1.9;
    let b = this.day.get(m); const c = this.ctx; if (!b) { const R = c.sampleRate, n = Math.round(R / hz(m)), L = Math.floor(R * 0.9); b = c.createBuffer(1, L, R); const d = b.getChannelData(0); let s = m * 31 + 7; for (let i = 0; i < n; i++) d[i] = ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1; for (let i = 1; i < n; i++) d[i] = d[i] * 0.6 + d[i - 1] * 0.4; for (let i = n; i < L; i++) d[i] = (d[i - n] * 0.52 + d[i - n + 1 < i ? i - n + 1 : i - n] * 0.48) * 0.996; this.day.set(m, b); }
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.setValueAtTime(am, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85); s.connect(g).connect(this.ca); s.start(t); s.stop(t + 0.88);
  }
  /** Sáo trúc: hơi thở, luyến từ dưới lên, rung cuối nốt. */
  sao(t, m, len, am = 0.2) { am *= 1.5; const f = hz(m); this.nut(t, len, { f: f * 0.94, to: f, loai: 'triangle', am, vao: 0.03, ra: this.ca, rung: len > 0.4 ? 22 : 9 }); this.nut(t, len, { f: f * 2, loai: 'sine', am: am * 0.42, vao: 0.04, ra: this.ca, rung: 14 }); this.xi(t, Math.min(0.16, len), { f: f * 2.2, q: 2.4, am: am * 0.55, ra: this.ca }); }
  /** Bè chính điện tử, chồng hai tiếng lệch nhau một chút. */
  day2(t, m, len, am = 0.07) { for (const l of [-9, 9]) this.nut(t, len, { f: hz(m), loai: 'sawtooth', am: am * 1.9, loc: 7500, locTo: 2200, lech: l, ra: this.ca }); }
  kich(t, am = 0.62) { this.nut(t, 0.26, { f: 165, to: 47, am }); this.xi(t, 0.02, { f: 3600, am: am * 0.7 }); this.nen.gain.setValueAtTime(0.32, t); this.nen.gain.linearRampToValueAtTime(1, t + S * 0.72); }
  vo(t, am = 0.6) { for (const d of [0, 0.011, 0.023]) this.xi(t + d, d ? 0.13 : 0.03, { f: 2100, q: 0.6, am }); this.xi(t, 0.11, { f: 5200, loai: 'highpass', am: am * 0.8 }); }
  leng(t, am = 0.2, len = 0.045) { this.xi(t, len, { f: 8200, loai: 'highpass', am }); }
  /** Trống hội: mặt trống to, ngân. cac: gõ vành. */
  hoi(t, am = 0.6, cao = 1) { am *= 0.62; this.nut(t, 0.42, { f: 138 * cao, to: 74 * cao, am }); this.nut(t, 0.2, { f: 262 * cao, to: 190 * cao, am: am * 0.25, loai: 'triangle' }); this.xi(t, 0.07, { f: 900, q: 0.5, am: am * 0.9 }); }
  cac(t, am = 0.2) { am *= 1.4; this.nut(t, 0.05, { f: 1250, to: 980, am, loai: 'square', loc: 3000 }); this.xi(t, 0.025, { f: 2600, q: 3, am }); }
  chum(t, am = 0.24, len = 1.6) { this.xi(t, len, { f: 6200, loai: 'highpass', am: am * 1.8 }); for (const f of [2960, 4210, 5380]) this.nut(t, len * 0.5, { f, loai: 'square', am: am * 0.035 }); }
  chuong(t, m, am = 0.1) { this.nut(t, 0.7, { f: hz(m + 12), am, ra: this.ca }); this.nut(t, 0.3, { f: hz(m + 12) * 2.76, am: am * 0.4, ra: this.ca }); }
  song(t, len, am = 0.17) { this.xi(t, len, { f: 380, to: 1500, q: 0.5, loai: 'lowpass', am, vao: len * 0.55 }); }

  /* ---------- Xếp nốt ---------- */
  /** Một phần tư phách. k đếm từ đầu bài. */
  xep(k, t) {
    const p = k / 4, o = Math.floor(p / 4), n = k % 16, d = doanCua(o); if (this.chiTrong) { if (n % 4 === 0) { this.nut(t, 0.16, { f: 150, to: 55, am: n ? 0.55 : 0.8 }); this.cac(t, this.cham.has(p) ? 0.3 : 0.1); } return; }
    if (!d) { if (k === TONG * 4) { this.kich(t); this.hoi(t, 0.9); this.chum(t, 0.4, 2.6); for (const m of [55, 67, 71, 74, 79]) this.nut(t, 1.8, { f: hz(m), loai: 'sawtooth', am: 0.07, loc: 3200, locTo: 500 }); this.gay(t, 91, 0.4); } return; }
    const O = o - d.tu, nang = d.xoay ? (O > 3 ? 5 : O > 1 ? 2 : 0) : 0, h = HOP[o % 4].map((m) => m + nang), cham = n % 4 === 0 && this.cham.has(p);
    if (n === 0 && O === 0 && o > 0) { this.chum(t, 0.3); if (o === 2) this.hoi(t, 0.8); }
    if (o < 2) { if (k === 0) { this.song(t, S * 7.5, 0.3); [67, 69, 71, 74, 76, 79, 81, 83, 86].forEach((m, i) => this.gay(t + i * 0.055, m, 0.3)); } if (o === 0 ? n % 8 === 0 : n % 4 === 0) this.hoi(t, 0.55); if (o === 1 && (n > 7 ? true : n % 2 === 0)) this.cac(t, 0.08 + n * 0.012); if (k === 16) this.sao(t, N.D5, S * 1.9, 0.16); if (k === 24) this.sao(t, N.E5, S * 0.9, 0.17); if (k === 28) this.sao(t, N.G5, S * 0.9, 0.18); }
    if (d.kich && n % 4 === 0) this.kich(t); if (d.vo && n % 8 === 4) this.vo(t); if (d.kich) { if (n % 4 === 2) this.leng(t, 0.8, 0.1); else if (d.vo && n % 2) this.leng(t, 0.34); }
    if (d.bass && n % 4 === 2) this.nut(t, S * 0.42, { f: hz(h[0]), loai: 'sawtooth', am: 0.24, loc: 1500, locTo: 240, ra: this.nen }); if (d.bass && n % 4 === 2) this.nut(t, S * 0.42, { f: hz(h[0]), am: 0.16, ra: this.nen });
    if (d.dem && [0, 3, 6, 10, 14].includes(n)) for (const m of h.slice(1)) for (const l of [-8, 8]) this.nut(t, S * 0.6, { f: hz(m), loai: 'sawtooth', am: 0.075, loc: 5200, locTo: 1300, lech: l, ra: this.nen });
    if (d.nen && n === 0) for (const m of [h[0] + 12, ...h.slice(1)]) this.nut(t, S * 4, { f: hz(m), loai: 'triangle', am: 0.09, vao: 0.25, ra: this.nen }); if (d.song && n === 0 && O % 3 === 0) this.song(t, S * 11, 0.26);
    if (d.tranh && n % 2 === 0 && !(n % 4 === 0 && O % 2)) this.gay(t, h[1 + (n / 2 + O) % 3] + (n % 8 === 6 ? 12 : 0), 0.13); if (d.chuong && n === 12 && O % 2) this.chuong(t, h[3], 0.08);
    if (d.hoi) { if ([0, 6, 8, 11, 14].includes(n)) this.hoi(t, n ? 0.34 : 0.5, n === 11 ? 1.25 : 1); if (O % 4 === 3 && n >= 8) this.hoi(t, 0.2 + (n - 8) * 0.03, 1.3); if (n % 4 === 2) this.cac(t, 0.09); }
    if (d.thua && n % 8 === 0) { this.hoi(t, n ? 0.16 : 0.3); if (n) this.cac(t, 0.08); }
    if (d.dang) { const u = (O * 16 + n) / 32; if (n % (O ? 1 : 2) === 0) this.vo(t, 0.06 + u * 0.24); if (k % 32 === 0) this.xi(t, S * 8, { f: 500, to: 7000, q: 1.5, am: 0.26, vao: S * 7.5 }); if (n % 4 === 0) this.day2(t, [N.D5, N.E5, N.G5, N.A5][n / 4] + (O ? 12 : 0), S * 0.8, 0.05); }
    if (cham) { this.cac(t, 0.16); if (!d.thua) this.hoi(t, 0.22, 1.5); else this.chuong(t, h[3], 0.1); } // mũi tên nào cũng có một tiếng gõ đúng lúc chạm vòng
    if (d.ca && n % 2 === 0) { const l = d.ca[O % 8], i = n / 2, m = l[i]; if (N[m]) { let len = 1; while (l[i + len] === '-') len++; const dai = len * S * 0.5; this.sao(t, N[m], dai * (d.thua ? 1.02 : 0.95), d.thua ? 0.24 : 0.2); if (!d.thua && (d.dem || d.hoi)) this.day2(t, N[m] - (d.hoi ? 0 : 12), dai * 0.9, 0.045); if (d.tu >= 34 && !d.thua) this.gay(t, N[m] + 12, 0.1); } }
    if (d.xoay) { const len = O * 16 + n, u = len / 96, thang = [67, 71, 74, 79, 83, 86, 83, 79, 74, 71]; const m = thang[k % 10] + nang; // cứ hai ô lại lên một tông, càng xoay càng hăng
      this.day2(t, m, S * 0.24, 0.05 + u * 0.03); if (n % 2 === 0) this.gay(t, m + 12, 0.14); if (O > 2 || n % 2 === 0) this.cac(t, 0.05 + u * 0.13); if (O === 5) this.vo(t, 0.08 + n * 0.016); if (len === 0) this.xi(t, S * 24, { f: 400, to: 9000, q: 1.2, am: 0.24, vao: S * 23 }); }
  }

  /* ---------- Bật, tắt ---------- */
  /** Xếp sẵn mọi nốt từ phách `tu` tới `den`, phách 0 rơi vào giờ `luc0`. Dùng để hòa cả bài ra một lượt. */
  xepTu(luc0, tu = 0, den = TONG + 0.25) { for (let k = Math.ceil(tu * 4 - 1e-6); k < den * 4; k++) this.xep(k, luc0 + k * S / 4); }
  /** Bật bài. `luc0`: giờ của phách 0 theo đồng hồ âm thanh. lap: [a, b] thì hát tới phách b quay lại a, còn `t` vẫn chạy tới. */
  phat(tu = 0, tre = 0.12, lap = null) { this.dung(); this.luc0 = this.ctx.currentTime + tre - tu * this.S; let k = Math.ceil(tu * 4 - 1e-6); const buoc = () => { const het = (this.ctx.currentTime + 0.35 - this.luc0) / this.S * 4; for (; k < het && (lap || k <= TONG * 4); k++) this.xep(lap && k >= lap[1] * 4 ? lap[0] * 4 + (k - lap[0] * 4) % ((lap[1] - lap[0]) * 4) : k, Math.max(this.ctx.currentTime, this.luc0 + k * this.S / 4)); }; buoc(); this.bat = setInterval(buoc, 60); return this; }
  /** Đang ở giây thứ mấy của bài. */
  get t() { return this.bat ? this.ctx.currentTime - this.luc0 : 0; }
  dung() { clearInterval(this.bat); this.bat = null; }
  /** Tắt hẳn, kể cả nốt đã xếp. */
  tat() { this.dung(); const g = this.out.gain, t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, 0.05); setTimeout(() => this.out.disconnect(), 400); }
}
/** Bài có file (shared/tracks.js, mục nhay5), dùng y như NhacNhay. buf: đã giải nén sẵn, để bật là trúng đúng phách. */
export class NhacFile {
  constructor(ctx, out, { buf, phach, dau = 0, to = 1 }) { Object.assign(this, { ctx, buf, S: phach, dau, to }); this.out = ctx.createGain(); this.out.connect(out); this.bat = null; }
  phat(tu = 0, tre = 0.12) { const t = this.ctx.currentTime + tre, s = this.bat = this.ctx.createBufferSource(); s.buffer = this.buf; this.out.gain.setValueAtTime(0, t); this.out.gain.linearRampToValueAtTime(this.to, t + 0.03); s.connect(this.out); s.start(t, this.dau + tu * this.S); this.luc0 = t - tu * this.S; return this; }
  get t() { return this.bat ? this.ctx.currentTime - this.luc0 : 0; }
  tat() { const g = this.out.gain, t = this.ctx.currentTime, s = this.bat; this.bat = null; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, 0.05); try { s?.stop(t + 0.35); } catch { /* chưa bật */ } setTimeout(() => this.out.disconnect(), 400); }
}
/** Hòa một đoạn bài ra một dải số, để đo độ to và để lưu file. Hòa từng 16 phách rồi cộng lại, vì xếp cả bài một lượt thì máy đuối. `moi(phần đã xong)`. */
export async function hoaBai({ tu = 0, den = TONG + 6, hzMau = 32000, moi } = {}) {
  const ra = new Float32Array(Math.ceil((den - tu) * S * hzMau)), DUOI = 7; for (let p = tu; p < Math.min(den, TONG + 0.25); p += 16) { const q = Math.min(p + 16, TONG + 0.25, den), o = new OfflineAudioContext(1, Math.ceil((q - p + DUOI) * S * hzMau), hzMau), n = new NhacNhay(o, o.destination); n.xepTu(-p * S, p, q); const d = (await o.startRendering()).getChannelData(0), i0 = Math.round((p - tu) * S * hzMau); for (let i = 0; i < d.length && i0 + i < ra.length; i++) ra[i0 + i] += d[i]; moi?.((q - tu) / (den - tu)); }
  return { mau: ra, hz: hzMau };
}
