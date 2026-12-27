// Luật trò 8, Người giữ ngựa trời (docs/games/em-be-xoai-08-nguoi-giu-ngua-troi.md). Chỉ có số, không có hình, nên test bằng node được.
// Mặt sân là x (phải) và z (về phía người xem), tính bằng mét, giữa sân là 0. Đội 0 là Rồng, đội 1 là Hổ. Chia đội dùng lại của trò 3.

/** Số đo từ video, trừ các dòng ghi (em) là em đặt.
 *  dai: cả trận. doi: bao lâu đổi máng. gia, hao, it: bó cỏ lúc vừa nhặt, mỗi giây rơi mất, thấp nhất còn (em).
 *  chay, om: chạy tay không, chạy lúc ôm cỏ (em: chậm hơn 15%). truot: sân băng, mất chừng này giây mới đổi hẳn hướng (em).
 *  lao: lướt nhanh bao nhiêu, laoLau: lướt bao lâu, ôm cỏ thì bằng nửa (em). laoCho: bao lâu lao tiếp được (em).
 *  khung: bị đụng thì đứng khựng (em). mien: vừa bị đụng xong thì bấy lâu không bị đụng nữa (em). mat: bị đụng rơi thêm (em). im: bấy lâu chưa nhặt được cỏ thì nhắc (em). */
export const SO = { dai: 90, doi: 15, gia: 2400, hao: 120, it: 100, chay: 2.7, om: 2.3, truot: 0.2, lao: 6.2, laoLau: 0.45, laoCho: 1.5, khung: 0.6, mien: 1.6, mat: 200, van: 5.2, im: 8 };
/** Sân bầu dục, viền đá bao quanh. */
export const SAN = { rx: 8, rz: 4.7, le: 0.5 };
/** Ba vòng sáng dưới ba máng cỏ: trái, giữa, phải. */
export const MANG = [{ x: -5.5, z: -1.9 }, { x: 0, z: -3.45 }, { x: 5.4, z: -1.95 }], VONG = 1.15;
/** Ngựa trong chuồng. r: chuồng gỗ chắn đường. an: tới gần bấy nhiêu là ngựa ăn được. */
export const NGUA = { x: -4.75, z: 2.0, r: 1.2, an: 2.05 };
/** Hai hố trũng: chạy qua được, bị kéo nhẹ xuống giữa. */
export const HO = [{ x: 1.1, z: 0.95, rx: 2.7, rz: 1.15, sau: 0.62, keo: 2.2 }, { x: -2.3, z: -1.45, rx: 1.3, rz: 0.72, sau: 0.4, keo: 1.8 }];
/** Chỗ đứng lúc bắt đầu, theo đội rồi theo bạn. */
export const DAU = [[[-0.6, 3.35], [0.75, 3.55]], [[2.1, 3.5], [3.45, 3.2]]];
const THAN = 0.42, TUONG = [-2.7, 2.1, Math.hypot(2.7, 2.1)], kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), xa = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/** Mặt sân cao bao nhiêu ở (x, z): 0 là phẳng, âm là trong hố. */
export function cao(x, z) { let y = 0; for (const h of HO) { const q = ((x - h.x) / h.rx) ** 2 + ((z - h.z) / h.rz) ** 2; if (q < 1) y -= h.sau * (1 - q) ** 2 * (1 + 2 * q); } return y; }

/** Sáu lượt máng sáng, mỗi máng đúng hai lần, không máng nào sáng hai lượt liền. */
export function lichMang(rnd = Math.random) {
  const tron = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, a = tron([0, 1, 2]), b = tron([0, 1, 2]);
  if (b[0] === a[2]) b.push(b.shift()); return [...a, ...b];
}

/** Dễ, thường, một bậc dành cho máy cùng đội với bé, ác mộng. nhanh: chạy bằng mấy phần. nghi: chần chừ trước khi đổi việc. lao: mỗi giây có cơ hội thì lao bao nhiêu phần. canh: có đuổi bạn ôm cỏ không. don: biết trước máng nào sắp sáng. thang: cứ chạy thẳng qua hố hay vòng qua. */
export const BAC = [{ nhanh: 0.7, nghi: [1.0, 2.6], lao: 0.1, canh: 0, don: 0 }, { nhanh: 0.86, nghi: [0.5, 1.5], lao: 0.7, canh: 3.2, don: 0 }, { nhanh: 0.94, nghi: [0.25, 0.8], lao: 1.5, canh: 4.4, don: 1 }, { nhanh: 1, nghi: [0.1, 0.4], lao: 3, canh: 5.5, don: 2.5 }];
const MUC = { de: 0, thuong: 1, ac: 3 };

/** Cả một trận. */
export class NguaTroi {
  /** doi, cua: từ chiaDoi của trò 3. nguoi: chỗ ngồi nào có người thật. dai: trận dài bao lâu, bàn có bạn vận động thì ngắn hơn. */
  constructor({ doi, cua, nguoi = [], muc = 'thuong', dai = SO.dai, rnd = Math.random }) {
    const goc = MUC[muc] ?? 1; Object.assign(this, { doi, cua, rnd, dai, t: 0, xong: false, tin: [], lich: lichMang(rnd), luot: 0, da: new Set(), giay: 10 }); this.dsDoi = [0, 1].map((d) => ({ d, diem: 0, lan: 0 }));
    // cùng đội với người thật thì máy chơi hơn một bậc, để bé không bị kéo xuống
    this.ban = cua.map((c, i) => { const cho = doi[c.doi].indexOf(i), [x, z] = DAU[c.doi][cho]; return { i, ...c, cho, may: !nguoi[i], bac: BAC[Math.min(3, goc + (doi[c.doi].some((k) => k !== i && nguoi[k]) ? 1 : 0))], x, z, y: cao(x, z), vx: 0, vz: 0, gx: 0, gz: 0, huong: 0, di: 0, co: 0, lao: 0, lx: 0, lz: 0, sau: 0, khung: 0, mien: 0, trung: 9, im: 0, giao: 0, dung: 0, nghi: 0.2 + rnd() * 0.5, viec: null, ke: 0 }; });
  }
  nho(t, o = {}) { this.tin.push({ t, luc: this.t, ...o }); }
  lay() { const l = this.tin; this.tin = []; return l; }
  get con() { return Math.max(0, this.dai - this.t); }
  /** Máng đang sáng, máng sắp sáng (null nếu là lượt cuối), còn bao lâu nữa đổi. */
  get mang() { return this.lich[this.luot]; }
  get mangSau() { return this.lich[this.luot + 1] ?? null; }
  get sapDoi() { return (this.luot + 1) * this.moiLuot - this.t; }
  get moiLuot() { return this.dai / this.lich.length; }
  /** Rớt mạng hay ra khỏi khung hình thì máy chơi hộ, trở lại thì trả. */
  thay(i, may) { const b = this.ban[i]; if (b.may === may) return; b.may = may; b.gx = b.gz = 0; b.viec = null; b.nghi = 0.3; b.im = 0; }

  /* ----- Người chơi ----- */
  /** Cần gạt: x sang phải, y lên phía trên màn hình. */
  gat(i, x, y) { const b = this.ban[i]; if (b.may) return; const r = Math.hypot(x, y); b.gx = r > 0.18 ? x / Math.max(1, r) : 0; b.gz = r > 0.18 ? -y / Math.max(1, r) : 0; }
  /** Nút LAO: lướt về phía đang gạt, không gạt thì về phía đang nhìn. */
  bam(i) { return !this.ban[i].may && this.phong(this.ban[i]); }
  phong(b) {
    if (this.xong || b.sau > 0 || b.khung > 0) return false; const r = Math.hypot(b.gx, b.gz); [b.lx, b.lz] = r > 0.18 ? [b.gx / r, b.gz / r] : [Math.sin(b.huong), Math.cos(b.huong)];
    b.lao = SO.laoLau * (b.co ? 0.5 : 1); b.sau = SO.laoCho; b.huong = Math.atan2(b.lx, b.lz); this.nho('lao', { i: b.i }); return true;
  }

  /* ----- Máy ----- */
  /** Đường tới (x, z): vòng qua chuồng ngựa nếu chuồng chắn ngang. */
  toi(b, x, z, gan = 0.25) {
    let dx = x - b.x, dz = z - b.z; const r = Math.hypot(dx, dz); if (r < gan) { b.gx = b.gz = 0; return r; } dx /= r; dz /= r; const nx = NGUA.x - b.x, nz = NGUA.z - b.z, doc = nx * dx + nz * dz, lech = nx * dz - nz * dx;
    if (doc > 0 && doc < r - 0.4 && Math.abs(lech) < NGUA.r + THAN + 0.1 && Math.hypot(nx, nz) < 3.2) { const s = lech >= 0 ? 0.9 : -0.9; [dx, dz] = [dx * 0.45 - dz * s, dz * 0.45 + dx * s]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; }
    b.gx = dx * b.bac.nhanh; b.gz = dz * b.bac.nhanh; return r;
  }
  mayChoi(b, dt) {
    const B = b.bac, dich = this.ban.filter((q) => q.doi !== b.doi), viec = b.co ? 'giao' : 'lay'; if (b.viec !== viec) { b.viec = viec; b.nghi = B.nghi[0] + this.rnd() * (B.nghi[1] - B.nghi[0]); b.ke = (this.rnd() - 0.5) * 1.1; }
    if ((b.nghi -= dt) > 0) { b.gx *= 0.9; b.gz *= 0.9; return; } const kip = (p) => this.rnd() < p * dt;
    // bạn thứ hai của đội canh chừng: bạn đội kia đang ôm bó cỏ còn đáng giá mà ở gần thì đuổi theo rồi lao
    const moi = b.cho === 1 && !b.co ? dich.filter((q) => q.co > 700 && !q.mien && xa(q, b) < B.canh).sort((p, q) => xa(p, b) - xa(q, b))[0] : null;
    if (moi) { const r = xa(moi, b), s = kep(r / SO.lao, 0, 0.4); this.toi(b, moi.x + moi.vx * s, moi.z + moi.vz * s, 0.1); if (r < 2.4 && !b.sau && kip(B.lao * 2)) this.phong(b); return; }
    if (b.co) { this.toi(b, NGUA.x + 1.4, NGUA.z + b.ke * 0.5, 0.05); const can = dich.find((q) => xa(q, b) < 1.9 && !q.mien && (q.x - b.x) * b.gx + (q.z - b.z) * b.gz > 0); if (!b.sau && kip(can ? B.lao : B.lao * 0.35)) this.phong(b); return; }
    let m = this.mang; const n = this.mangSau; if (B.don && n !== null && (this.sapDoi < B.don || xa(b, MANG[m]) / SO.chay > this.sapDoi)) m = n; const M = MANG[m], r = this.toi(b, M.x + b.ke * 0.7, M.z + 0.35, 0.3); if (r > 3.5 && !b.sau && kip(B.lao * 0.5)) this.phong(b);
  }

  /* ----- Chạy, đụng nhau ----- */
  di(b, dt) {
    for (const k of ['sau', 'khung', 'mien', 'lao']) b[k] = Math.max(0, b[k] - dt); b.trung += dt; const nhanh = b.co ? SO.om : SO.chay;
    if (b.lao > 0) { b.vx = b.lx * SO.lao; b.vz = b.lz * SO.lao; } else { const k = 1 - Math.exp(-dt / (b.khung ? 0.24 : SO.truot)), gx = b.khung ? 0 : b.gx, gz = b.khung ? 0 : b.gz; b.vx += (gx * nhanh - b.vx) * k; b.vz += (gz * nhanh - b.vz) * k; for (const h of HO) { const qx = (b.x - h.x) / h.rx, qz = (b.z - h.z) / h.rz, q = qx * qx + qz * qz; if (q < 1) { const l = Math.sqrt(q) * (1 - q) * 2.4; b.vx -= qx * h.keo * l * dt / 0.35; b.vz -= qz * h.keo * l * dt / 0.35; } } }
    b.x += b.vx * dt; b.z += b.vz * dt; const r = Math.hypot(b.gx, b.gz); if (r > 0.1 && !b.khung && !b.lao) { const a = Math.atan2(b.gx, b.gz), d = Math.atan2(Math.sin(a - b.huong), Math.cos(a - b.huong)); b.huong += d * (1 - Math.exp(-dt * 13)); } b.di = b.khung ? 0 : kep(Math.max(r, Math.hypot(b.vx, b.vz) / SO.chay * 0.5));
  }
  /** Trong sân, ngoài chuồng ngựa, không đứng lồng vào nhau. */
  chan(b) {
    const A = SAN.rx - SAN.le, B = SAN.rz - SAN.le, day = (nx, nz) => { const v = b.vx * nx + b.vz * nz; if (v < 0) { b.vx -= v * nx; b.vz -= v * nz; } };
    for (let k = 0; k < 4; k++) {
      // chuồng dựng sát góc tường: từ chỗ ngựa đứng ra tới tường là một khối, không ai lọt ra sau
      const u = kep(((b.x - NGUA.x) * TUONG[0] + (b.z - NGUA.z) * TUONG[1]) / TUONG[2] ** 2), dx = b.x - NGUA.x - TUONG[0] * u, dz = b.z - NGUA.z - TUONG[1] * u, r = Math.hypot(dx, dz) || 1, R = NGUA.r + THAN; if (r < R) { b.x += dx / r * (R - r); b.z += dz / r * (R - r); day(dx / r, dz / r); }
      const q = Math.hypot(b.x / A, b.z / B); if (q > 1) { const nx = b.x / A ** 2, nz = b.z / B ** 2, l = Math.hypot(nx, nz); b.x /= q; b.z /= q; day(-nx / l, -nz / l); } else if (r >= R) break;
    }
    b.y = cao(b.x, b.z);
  }
  dung(a, b) {
    const dx = b.x - a.x, dz = b.z - a.z, r = Math.hypot(dx, dz) || 0.01, nx = dx / r, nz = dz / r;
    // cả hai cùng lao vào nhau thì cả hai cùng văng
    if (a.doi !== b.doi && r < 1.0) { const l1 = a.lao > 0 && !b.mien, l2 = b.lao > 0 && !a.mien; if (l1) this.trung(a, b, nx, nz); if (l2) this.trung(b, a, -nx, -nz); }
    if (r < THAN * 2) { const d = (THAN * 2 - r) / 2; a.x -= nx * d - nz * d * 0.4; a.z -= nz * d + nx * d * 0.4; b.x += nx * d - nz * d * 0.4; b.z += nz * d + nx * d * 0.4; } // lách nhẹ sang bên, không thì hai bạn đâm đầu vào nhau rồi đứng mãi
  }
  trung(a, b, nx, nz) { const hao = b.co ? Math.min(SO.mat, b.co - SO.it) : 0; b.co -= hao; b.khung = SO.khung; b.mien = SO.mien; b.lao = 0; b.trung = 0; b.vx = nx * SO.van; b.vz = nz * SO.van; a.lao = Math.min(a.lao, 0.08); a.dung++; this.nho('dung', { i: a.i, bi: b.i, hao }); }

  buoc(dt) {
    if (this.xong) { for (const b of this.ban) { b.gx = b.gz = 0; this.di(b, dt); this.chan(b); } return; } this.t += dt;
    const l = Math.min(this.lich.length - 1, Math.floor(this.t / this.moiLuot + 1e-9)); if (l !== this.luot) { this.luot = l; this.nho('doi', { mang: this.mang, lan: l }); }
    for (const b of this.ban) { if (b.may) this.mayChoi(b, dt); this.di(b, dt); } for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) this.dung(this.ban[i], this.ban[j]);
    for (const b of this.ban) {
      this.chan(b); if (b.co) b.co = Math.max(SO.it, b.co - SO.hao * dt);
      if (!b.co && !b.khung && xa(b, MANG[this.mang]) < VONG) { b.co = SO.gia; b.im = 0; this.nho('nhat', { i: b.i, mang: this.mang }); }
      else if (b.co && !b.khung && xa(b, NGUA) < NGUA.an) { const diem = Math.round(b.co), D = this.dsDoi[b.doi]; b.co = 0; b.giao += diem; b.im = 0; D.diem += diem; D.lan++; this.nho('an', { i: b.i, d: b.doi, diem }); }
      else if (!b.co && !b.may && (b.im += dt) >= SO.im) { b.im = 0; this.nho('nhac', { i: b.i }); }
    }
    const moc = (s, ten) => { if (this.t >= s && !this.da.has(ten)) { this.da.add(ten); this.nho(ten); } }; moc(this.dai / 2, 'nua'); moc(this.dai - 10, 'muoi'); const con = Math.ceil(this.con - 1e-6); if (con < this.giay && con > 0) { this.giay = con; this.nho('giay', { con }); }
    if (this.t >= this.dai - 1e-6) { this.t = this.dai; this.xong = true; this.nho('xong'); }
  }
  /** Chạy tới giây `t`, từng bước ngắn để không ai nhảy qua nhau. */
  toiGiay(t) { while (!this.xong && this.t < t - 1e-6) this.buoc(Math.min(1 / 60, t - this.t)); }

  /** Đội đang dẫn, null là bằng nhau. */
  get dan() { const [a, b] = this.dsDoi; return a.diem === b.diem ? null : a.diem > b.diem ? 0 : 1; }
  /** Hai bạn cùng đội cùng hạng. Đội thắng mỗi bạn 3 quyển kinh, hòa thì ai cũng 3. */
  hang() { const w = this.dan; return this.ban.map((b) => { const nhat = w === null || b.doi === w; return { i: b.i, hang: nhat ? 1 : 2, tong: this.dsDoi[b.doi].diem, thuong: nhat ? 3 : 0 }; }).sort((p, q) => p.hang - q.hang || p.i - q.i); }
}

/** Tờ hướng dẫn: vẫn luật thật, nhưng chỉ máng bên trái sáng và ai cũng ở phía ngựa cho vừa khung hình. */
export const TAP = { x: 1.5, z: 2.7, nha: [1.25, 0.4], nghi: 4 };
/**
 * Bạn mẫu `a` lấy cỏ, cho ngựa ăn, rồi lao vào bạn mẫu `b` của đội kia đang ôm cỏ. Ai tự cầm cần thì bạn mẫu nhường, `TAP.nghi` giây không làm gì thì diễn tiếp.
 * hien: chỗ ngồi nào có mặt. dem: mỗi bạn tự tay giao được mấy bó. `buoc(dt)` trả về { g, tin, gat, nhan, buoc, cho } để vẽ điện thoại trên tờ.
 */
export class TapNgua {
  constructor({ doi = [[0, 1], [2, 3]], cua = [0, 0, 1, 1].map((d) => ({ doi: d })), a = 0, b = doi[1 - cua[a].doi][0], hien = [a, b] } = {}) {
    const g = this.g = new NguaTroi({ doi, cua, nguoi: [1, 1, 1, 1], dai: 1e6, rnd: () => 0.4 }); g.lich = [0]; Object.assign(this, { a, b, hien, dem: [0, 0, 0, 0], yen: [9, 9, 9, 9], pha: 0, nghi: 0.7, x: 0, nhan: 0, ngon: [0, 0] });
    const cho = [[-0.5, 2.3], [-2.9, -0.4]]; let n = 0; for (const q of g.ban) Object.assign(q, q.i === a ? { x: -1.9, z: 0.5 } : q.i === b ? { x: TAP.nha[0], z: TAP.nha[1], huong: -Math.PI / 2 } : hien.includes(q.i) ? { x: cho[n][0], z: cho[n++][1] } : { x: 6.2, z: 0.4 + q.i * 0.9 });
  }
  /** Bạn số i đang để bạn mẫu diễn thay. */
  mau(i) { return this.yen[i] > TAP.nghi; }
  gat(i, x, y) { if (Math.hypot(x, y) > 0.18) this.yen[i] = 0; if (!this.mau(i)) this.g.gat(i, x, y); }
  bam(i) { this.yen[i] = 0; return this.g.bam(i); }
  buoc(dt) {
    const g = this.g, a = g.ban[this.a], b = g.ban[this.b], toi = (q, x, z, k = 1) => { const dx = x - q.x, dz = z - q.z, r = Math.hypot(dx, dz); return r < 0.12 ? [0, 0] : [dx / r * k, -dz / r * k]; }, A = this.mau(this.a), B = this.mau(this.b); let v = [0, 0], w = [0, 0]; for (let i = 0; i < 4; i++) this.yen[i] += dt; this.nhan = Math.max(0, this.nhan - dt * 4);
    if (!A) { this.pha = a.co ? 1 : 0; this.nghi = 0; this.x = 0; } else if ((this.nghi -= dt) < 0) {
      if (this.pha === 0) v = toi(a, MANG[0].x + 0.35, MANG[0].z + 0.2); else if (this.pha === 1) v = toi(a, NGUA.x + 0.6, NGUA.z);
      else if (this.pha === 2) { v = B ? toi(a, b.x, b.z) : toi(a, 0, 0.6); const r = B ? Math.hypot(a.x - b.x, a.z - b.z) : 0; if (r < 2.3 && !a.sau) { g.gat(this.a, ...v); g.bam(this.a); this.nhan = 1; if (!B) { this.pha = 3; this.x = 0; } } } else if ((this.x += dt) > 1.7) { this.pha = 0; this.x = 0; g.t = 0; }
    }
    // bạn mẫu của đội kia: tới lượt diễn cú lao, hoặc lúc bạn a tự chơi, thì ôm cỏ đi chậm về phía ngựa cho mà đụng; còn lại thì về chỗ
    if (B) { const di = A ? this.pha === 2 : !this.ve; if (di) { if (!b.co) b.co = SO.gia; w = toi(b, NGUA.x + 1.4, NGUA.z - 0.6, 0.72); } else { if (b.trung > 1) b.co = 0; w = toi(b, ...TAP.nha); if (!w[0] && !w[1]) this.ve = false; } }
    if (A) { this.ngon = this.ngon.map((o, i) => o + (v[i] - o) * Math.min(1, dt * 14)); g.gat(this.a, ...v); } else this.ngon = [a.gx, -a.gz]; if (B) g.gat(this.b, ...w); for (const i of this.hien) if (i !== this.a && i !== this.b && this.mau(i)) g.gat(i, 0, 0);
    g.buoc(dt); for (const q of g.ban) if (this.hien.includes(q.i)) { q.x = Math.min(q.x, TAP.x); q.z = Math.min(q.z, TAP.z); }
    const tin = g.lay().filter((e) => this.hien.includes(e.i)); for (const e of tin) {
      const that = !this.mau(e.i); e.that = that; if (e.t === 'an' && that) this.dem[e.i]++; if (e.i === this.b && e.t === 'an') this.ve = true; if (e.t === 'dung' && e.bi === this.b) this.ve = true; if (e.t === 'lao' && that && e.i === this.a) this.nhan = 1;
      if (A && e.i === this.a) { if (e.t === 'nhat') { this.pha = 1; this.nghi = 0.45; } if (e.t === 'an') { this.pha = 2; this.nghi = 1; this.ve = false; } if (e.t === 'dung') { this.pha = 3; this.nghi = 0; this.x = 0; } }
    }
    return { g, tin, gat: [this.ngon[0], -this.ngon[1]], nhan: this.nhan, buoc: Math.min(2, this.pha), cho: 1 - a.sau / SO.laoCho };
  }
}
