// Nhạc phim của Baby Mango: em tự soạn, không khí Tây Du Ký, nhẹ để nhường lời kể. Máy tự hòa âm, không cần file. Đặc tả: docs/games/em-be-xoai-phim.md.
// Giọng Rê, chỉ dùng năm nốt Rê Mi Fa# La Si. Sáo trúc dẫn, đàn tranh rải, đàn nhị ở đoạn buồn, mõ, chuông chùa, bè dây nền.
// Mỗi cảnh một đoạn riêng, số phách co giãn vài phần trăm cho vừa đúng cảnh, nên bấm sang cảnh nào thì nhạc vào đúng đoạn cảnh đó.

const PHACH = 0.789, hz = (m) => 440 * 2 ** ((m - 69) / 12), BAC = { C: 0, D: 2, E: 4, F: 6, G: 7, A: 9, B: 11 }; // F ở đây luôn là Fa thăng
const not = (s) => 12 * (+s[1] + 1) + BAC[s[0]];
/** Hợp âm: nốt trầm, rồi các nốt đàn tranh rải. Toàn quãng thoáng, ít bậc ba, cho ra màu cổ. */
const HOP = { D: [38, 50, 57, 62, 64, 69], B: [35, 47, 54, 59, 62, 66], G: [31, 50, 55, 59, 62, 69], A: [33, 52, 57, 59, 64, 69], E: [40, 52, 59, 62, 64, 71], F: [30, 54, 57, 61, 66, 69] };
/**
 * hop: mỗi chữ một hợp âm hai phách. ca: mỗi ô nửa phách, gạch là ngân, chấm là nghỉ, `a/b` là hai nốt nhanh, `^` là láy từ dưới lên.
 * rai: đàn tranh rải thưa 1, đều 2, dày 4. mo: gõ mõ. nhi: đàn nhị thay sáo. chuong, trong, lap: giây tính từ đầu cảnh.
 */
export const DOAN = {
  bia: { hop: 'DA', ca: '. . . . . .', rai: 0, vuot: [0.75], chuong: [0.05] },
  'goc-cay': { hop: 'DGBA', ca: 'A4 - D5 E5 ^F5 - - E5 D5 E5 B4 - A4 -', rai: 2 },
  'khi-da': { hop: 'DBGADA', ca: '. . A4 B4 D5 - E5 - F5 A5 F5 E5 D5 - E5 F5 ^A5 - B5 A5 F5 -', rai: 2, lap: [1.9, 2.1, 2.35], vuot: [1.5] },
  'long-cung': { hop: 'BGDA', ca: 'B5 - A5 F5 - - E5 F5 ^A5 - F5 E5 D5 - - -', rai: 4, lap: [0.8, 2.6, 4.4] },
  'dai-nao': { hop: 'DGAD', ca: 'D5 D5/E5 F5 A5 B5 A5 F5 A5 D6 B5 A5/B5 A5 F5 E5 D5 .', rai: 4, mo: 2, vo: 1 },
  'ngu-hanh': { hop: 'BGEBF', ca: 'B4 - - D5 ^E5 - D5 B4 A4 - - - B4 - D5 B4 ^F4 -', rai: 1, nhi: 1, trong: [2.1, 3.1] },
  'thay-tro': { hop: 'DGBGAD', ca: 'D5 - E5 F5 ^A5 - F5 E5 F5 - D5 B4 A4 - B4 D5 ^E5 - F5 E5 D5 - - -', rai: 2, mo: 1 },
  'cau-treo': { hop: 'GDBAD', ca: '^A5 - B5 A5 F5 - A5 B5 D6 - B5 A5 F5 - E5 F5 D5 -', rai: 2, mo: 1 },
  'hoc-cay': { hop: 'EBGA', ca: '. . B4 - D5 - F5 - E5 F5 A5 B5 D6 - E6 -', rai: 4, lap: [0.8, 1.8, 2.6, 3.2], vuot: [3.4, 4.2] },
  'kho-kinh': { hop: 'DGDA', ca: 'F5/E5 D5 . A4 B4 D5 E5 . F5/A5 F5 . E5 D5 E5 B4 .', rai: 2, mo: 1, lap: [1.4, 1.7, 2.1] },
  'chuong-vang': { hop: 'DAGAD', ca: 'A4 - - - D5 - E5 - ^F5 - - E5 D5 - - - D5 -', rai: 1, chuong: [0.3, 3.6] },
  'roi-xuong': { hop: 'GAD', ca: 'D5 E5 F5 A5 B5 D6 ^E6 - D6 -', rai: 4, vuot: [0.6], ket: 1 },
  'roi-kinh': { hop: 'DGBAD', ca: 'D5 - E5 F5 ^A5 - F5 E5 F5 A5 B5 - A5 F5 E5 F5 D5 -', rai: 2, mo: 1 },
  'hoa-than': { hop: 'DEGA', ca: 'A4 D5 . B4 E5 . D5 F5 . E5 ^A5 - B5 A5 F5 -', rai: 2, lap: [1.4, 2.15, 2.9, 3.65] },
  'nho-loi': { hop: 'GAD', ca: 'A4 - D5 - E5 - ^F5 - - -', rai: 1, chuong: [0.4] },
  'trung-da': { hop: 'BGEA', ca: 'D6 - B5 A5 B5 A5 F5 E5 A5 F5 E5 D5 E5 D5 B4 A4', rai: 4, mo: 1 },
  ram: { hop: 'DD', ca: '. . D5 - - -', rai: 0, trong: [0.55], lap: [0.9, 1.1, 1.35], ket: 1 },
};
const RAI = [[1, 3, 4, 3], [1, 3, 5, 4], [2, 4, 5, 3]]; // thứ tự gảy, đổi theo ô cho khỏi đều đều

/** Các mốc nhạc của một phim. lich: danh sách cảnh có `ten, tu, dai` (giây). Dùng chung cho game và lúc thu ra file. */
export const lichNhac = (lich) => [...(lich[0]?.tu > 0.5 ? [{ ten: 'bia', tu: 0, dai: lich[0].tu }] : []), ...lich].map(({ ten, tu, dai }) => ({ ten, tu, dai, n: Math.max(2, Math.round(dai / PHACH)) }));

export class NhacPhim {
  constructor(ctx, out, { to = 1 } = {}) {
    this.ctx = ctx; const g = this.moi = (v, d) => { const q = ctx.createGain(); q.gain.value = v; q.connect(d); return q; };
    const R = ctx.sampleRate; this.out = g(to, out); this.kho = g(0.85, this.out); const vang = ctx.createConvolver(), L = Math.floor(R * 2.8), b = ctx.createBuffer(2, L, R);
    for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let s = 77 + k * 991, q = 0; for (let i = 0; i < L; i++) { s = (s * 16807) % 2147483647; const u = i / L, c = 0.5 - 0.42 * u; q += c * ((s / 2147483647) * 2 - 1 - q); d[i] = q * Math.exp(-u * 6) * Math.min(1, i / (R * 0.012)); } }
    vang.buffer = b; this.vang = vang; this.uot = g(1, vang); vang.connect(g(0.5, this.out)); this.day = new Map();
    const n = this.on = ctx.createBuffer(1, R * 2, R), d = n.getChannelData(0); let s = 5; for (let i = 0; i < d.length; i++) d[i] = ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1;
  }
  /** Đường ra của một nốt: âm lượng, trái phải, phần vang. */
  ra(pan = 0, uot = 0.35) { const c = this.ctx, v = c.createGain(), p = c.createStereoPanner(), w = c.createGain(); p.pan.value = pan; w.gain.value = uot; v.gain.value = 0; v.connect(p); p.connect(this.kho); p.connect(w); w.connect(this.uot); return v; }
  /** Đàn tranh: rung một sợi dây bằng số, có độ ngân và chỗ gảy gần cầu đàn. */
  tranh(t, m, am = 0.2, pan = Math.max(-0.5, Math.min(0.5, (m - 62) / 26))) {
    const c = this.ctx, R = c.sampleRate; let b = this.day.get(m);
    if (!b) {
      const w = 0.62 + 0.26 * Math.max(0, Math.min(1, (m - 50) / 31)), P = R / hz(m) - 1 + w, n = Math.floor(P), le = P - n, /* w: nốt càng cao càng ít hãm, cho khỏi tắt ngay */ dai = Math.floor(R * 2.6), v = new Float32Array(n + 1), giu = 0.9985 - (m - 40) * 0.00006; let s = m * 131 + 7, q = 0; b = c.createBuffer(1, dai, R); const d = b.getChannelData(0), tam = new Float32Array(n + 1);
      for (let i = 0; i <= n; i++) { s = (s * 16807) % 2147483647; q += 0.55 * ((s / 2147483647) * 2 - 1 - q); tam[i] = q; } const cau = Math.max(2, Math.round(n * 0.16)); let tb = 0; for (let i = 0; i <= n; i++) { v[i] = tam[i] - tam[(i - cau + n + 1) % (n + 1)] * 0.8; tb += v[i]; } tb /= n + 1; for (let i = 0; i <= n; i++) v[i] -= tb;
      let k = 0, truoc = 0, dinh = 0; for (let i = 0; i < dai; i++) { const a = v[k], e = v[(k + 1) % (n + 1)], x = a + (e - a) * (1 - le), y = (x * w + truoc * (1 - w)) * giu; truoc = x; d[i] = a; v[k] = y; k = (k + 1) % (n + 1); dinh = Math.max(dinh, Math.abs(a)); }
      for (let i = 0; i < dai; i++) d[i] *= Math.min(1, i / 40) * Math.min(1, (dai - i) / (R * 0.25)) / dinh; this.day.set(m, b);
    }
    const s = c.createBufferSource(), g = this.ra(pan, 0.4), l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 1900 + am * 9000; s.buffer = b; g.gain.setValueAtTime(am * 2.1, t); s.connect(l).connect(g); s.start(t); s.stop(t + 2.6);
  }
  /** Vuốt đàn tranh từ thấp lên cao, nốt sau nhỏ và nhanh hơn. */
  vuot(t, am = 0.085) { [50, 52, 54, 57, 59, 62, 64, 66, 69, 71, 74, 76, 78, 81].forEach((m, i) => this.tranh(t + 0.066 * i - i * i * 0.0009, m, am * (0.65 + 0.35 * Math.sin((i + 1) / 15 * Math.PI)), -0.5 + i * 0.075)); }
  /** Sáo trúc: tiếng trong, hơi thổi lẫn vào, rung dần ở cuối nốt. */
  sao(t, m, dai, { am = 0.15, lay = false, nhi = false } = {}) {
    const c = this.ctx, f = hz(m), g = this.ra(nhi ? -0.12 : 0.12, 0.6), het = t + dai, vao = nhi ? 0.09 : 0.045, os = nhi ? [['sawtooth', 1, 0.62], ['sawtooth', 1.003, 0.3]] : [['sine', 1, 0.86], ['triangle', 1, 0.24], ['sine', 2, 0.16], ['sine', 3, 0.05]];
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(am, t + vao); g.gain.linearRampToValueAtTime(am * 0.8, t + Math.max(vao + 0.02, dai * 0.6)); g.gain.linearRampToValueAtTime(0, het + 0.1);
    let vaoLoc = g; if (nhi) { const l = c.createBiquadFilter(), p = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 1700; p.type = 'peaking'; p.frequency.value = 850; p.gain.value = 5; p.Q.value = 1.1; l.connect(p).connect(g); vaoLoc = l; }
    const rung = c.createOscillator(), rg = c.createGain(); rung.frequency.value = nhi ? 5.4 : 4.9; rg.gain.setValueAtTime(0, t); rg.gain.setValueAtTime(0, t + Math.min(0.22, dai * 0.4)); rg.gain.linearRampToValueAtTime(nhi ? 24 : 13, t + Math.max(0.3, dai * 0.9)); rung.connect(rg); rung.start(t); rung.stop(het + 0.12);
    for (const [loai, k, a] of os) { const o = c.createOscillator(), q = c.createGain(); o.type = loai; q.gain.value = a; if (lay) { const thap = f * (nhi ? 0.891 : 2 ** (-3 / 12)); o.frequency.setValueAtTime(thap * k, t); o.frequency.setValueAtTime(thap * k, t + 0.07); o.frequency.exponentialRampToValueAtTime(f * k, t + (nhi ? 0.2 : 0.1)); } else { o.frequency.setValueAtTime(f * k * (nhi ? 0.985 : 0.992), t); o.frequency.exponentialRampToValueAtTime(f * k, t + 0.06); } rg.connect(o.detune); o.connect(q).connect(vaoLoc); o.start(t); o.stop(het + 0.12); }
    if (!nhi) { const s = c.createBufferSource(), b = c.createBiquadFilter(), q = c.createGain(); s.buffer = this.on; s.loop = true; b.type = 'bandpass'; b.frequency.value = f * 2; b.Q.value = 2.2; q.gain.setValueAtTime(0.34, t); q.gain.linearRampToValueAtTime(0.09, t + 0.12); s.connect(b).connect(q).connect(g); s.start(t); s.stop(het + 0.12); }
  }
  /** Bè dây nền, vào ra chậm nên các hợp âm nối nhau êm. */
  nen(t, ms, dai, am = 0.03) { const c = this.ctx; ms.forEach((m, i) => { const g = this.ra(i % 2 ? 0.45 : -0.45, 0.55), l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(420, t); l.frequency.linearRampToValueAtTime(820, t + dai * 0.6); l.frequency.linearRampToValueAtTime(480, t + dai + 0.7); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(am, t + Math.min(0.7, dai * 0.5)); g.gain.setValueAtTime(am, t + dai); g.gain.linearRampToValueAtTime(0, t + dai + 0.8); l.connect(g); for (const d of [-7, 6]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = d + i; o.connect(l); o.start(t); o.stop(t + dai + 0.85); } }); }
  tram(t, m, dai, am = 0.13) { const c = this.ctx, g = this.ra(0, 0.12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(am, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + dai + 0.3); for (const [loai, k, a] of [['sine', 1, 1], ['triangle', 2, 0.3]]) { const o = c.createOscillator(), q = c.createGain(); o.type = loai; o.frequency.value = hz(m) * k; q.gain.value = a; o.connect(q).connect(g); o.start(t); o.stop(t + dai + 0.32); } }
  /** Tiếng ngân tắt dần, gồm nhiều họa âm lệch. Dùng cho chuông chùa, chuông nhỏ, mõ, trống. */
  ngan(t, bo, am, pan, uot) { const c = this.ctx, g = this.ra(pan, uot); g.gain.setValueAtTime(am, t); for (const [f, a, dai, f2] of bo) { const o = c.createOscillator(), q = c.createGain(); o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + 0.09); q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(a, t + 0.004); q.gain.exponentialRampToValueAtTime(0.0008, t + dai); o.connect(q).connect(g); o.start(t); o.stop(t + dai + 0.02); } }
  chuong(t, am = 0.13) { const f = 146.8; this.ngan(t, [[f, 0.7, 5], [f * 1.005, 0.4, 4.6], [f * 2.01, 0.5, 3.6], [f * 2.42, 0.3, 2.6], [f * 3.02, 0.25, 2], [f * 4.2, 0.14, 1.1], [f * 5.4, 0.08, 0.6]], am, 0, 0.7); }
  lap(t, i = 0, am = 0.035) { const f = hz([86, 90, 93, 95, 98][i % 5]); this.ngan(t, [[f, 1, 1.5], [f * 2.76, 0.3, 0.5], [f * 5.4, 0.1, 0.18]], am, i % 2 ? 0.5 : -0.4, 0.8); }
  mo(t, am = 0.07, cao = 1) { this.ngan(t, [[620 * cao, 1, 0.13, 560 * cao], [1130 * cao, 0.45, 0.06]], am, 0.3, 0.45); }
  trong(t, am = 0.3) { this.ngan(t, [[112, 1, 0.75, 62], [196, 0.25, 0.25, 150]], am, 0, 0.5); }

  /** Một cảnh. t0: lúc cảnh bắt đầu theo giờ của ctx. */
  canh({ ten, dai, n }, t0) {
    const D = DOAN[ten]; if (!D) return; const P = dai / n, hop = [...D.hop], H = (p) => HOP[hop[Math.min(hop.length - 1, Math.floor(p / 2))]], o = D.ca.split(' '), lech = (k) => Math.sin(k * 12.9898 + ten.length) * 0.008; // lech: tay người không gõ đều tăm tắp
    for (let p = 0; p < n; p += 2) { const h = H(p), d = Math.min(2, n - p) * P; this.nen(t0 + p * P, [h[2], h[3], h[4]], d, D.nhi ? 0.034 : 0.027); this.tram(t0 + p * P, h[0] < 33 ? h[0] + 12 : h[0], d); }
    if (D.rai) { const buoc = D.rai === 1 ? 1 : D.rai === 4 && n > 5 ? 0.5 : 0.5; let k = 0; for (let p = 0; p < n - 0.01; p += buoc, k++) { const h = H(p), m = h[RAI[Math.floor(p / 2) % 3][k % 4]]; this.tranh(t0 + p * P + 0.008 + lech(k), m + (D.rai === 4 && k % 4 === 2 ? 12 : 0), (k % 4 ? 0.105 : 0.15) * (D.rai === 1 ? 1.1 : 1)); if (D.rai === 4 && k % 2) this.tranh(t0 + (p + 0.25) * P + lech(k + 9), h[5] + (k % 4 === 3 ? 7 : 0), 0.05); } }
    for (let i = 0; i < Math.min(o.length, n * 2); i++) {
      const s = o[i]; if (s === '.' || s === '-') continue; let k = 1; while (o[i + k] === '-') k++; const cuoi = i + k >= Math.min(o.length, n * 2), d = Math.min(k, n * 2 - i) * P / 2, t = t0 + i * P / 2 + 0.012 + lech(i);
      if (s.includes('/')) s.split('/').forEach((x, j) => this.sao(t + j * P / 4, not(x), P / 4 * 0.9, { am: D.nhi ? 0.07 : 0.082, nhi: D.nhi })); else { const lay = s[0] === '^', m = not(lay ? s.slice(1) : s); this.sao(t, m, d * (cuoi ? 0.92 : k > 1 ? 0.97 : 0.88), { lay, nhi: D.nhi, am: (D.nhi ? 0.08 : 0.092) * (m > 80 ? 0.72 : 1) }); }
    }
    if (D.mo) for (let p = 0; p < n; p += 1 / D.mo) this.mo(t0 + p * P, p % 1 ? 0.03 : p % 2 ? 0.05 : 0.07, p % 1 ? 1.26 : p % 2 ? 1.12 : 1);
    if (D.vo) for (let p = 0; p < n; p += 2) { this.trong(t0 + p * P, 0.12); this.trong(t0 + (p + 1.5) * P, 0.07); }
    D.chuong?.forEach((s) => this.chuong(t0 + s)); D.trong?.forEach((s, i) => this.trong(t0 + s, i ? 0.2 : 0.3)); D.lap?.forEach((s, i) => this.lap(t0 + s, i)); D.vuot?.forEach((s) => this.vuot(t0 + s));
    if (D.ket) [38, 50, 57, 62, 66, 74].forEach((m, i) => this.tranh(t0 + dai - P + i * 0.045, m, 0.12));
  }
  /** Xếp cả phim. tu: bắt đầu từ giây nào của phim (đúng đầu cảnh). */
  phat(lich, t0 = this.ctx.currentTime + 0.05, tu = 0) { for (const c of lichNhac(lich)) if (c.tu >= tu - 0.01) this.canh(c, t0 + c.tu - tu); return this; }
  /** Cắt những nốt đã xếp, giữ dàn nhạc để đánh tiếp đoạn khác. */
  cat(giay = 0.3) { const cu = [this.kho, this.uot], t = this.ctx.currentTime; this.kho = this.moi(0.85, this.out); this.uot = this.moi(1, this.vang); for (const n of cu) { n.gain.setValueAtTime(n.gain.value, t); n.gain.linearRampToValueAtTime(0, t + giay); } setTimeout(() => cu.forEach((n) => n.disconnect()), giay * 1000 + 60); }
  tat(giay = 0.3) { const g = this.out.gain, t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + giay); setTimeout(() => this.out.disconnect(), giay * 1000 + 60); }
}

/** Thu cả bản ra mảng tiếng, không phát loa. Dùng khi dựng video và khi kiểm. */
export async function thuNhac(lich, { them = 2.5, R = 48000 } = {}) { const het = lich.at(-1).tu + lich.at(-1).dai + them, c = new OfflineAudioContext(2, Math.ceil(het * R), R); new NhacPhim(c, c.destination).phat(lich, 0); return c.startRendering(); }
