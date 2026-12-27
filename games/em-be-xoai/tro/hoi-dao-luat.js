// Luật trò 9, Hội bàn đào (docs/games/em-be-xoai-09-hoi-ban-dao.md). Chỉ có số, không có hình, nên test bằng node được.
// Mặt sàn là x (phải) và z (về phía người xem), tính bằng mét. Đường đi hình chữ L: từ cửa trái chạy ngang, tới góc phải thì rẽ lên bàn.

/** Số đo từ video, trừ các dòng ghi (em) là em đặt.
 *  dai: cả trận. them, cao: mỗi chuyến thêm mấy đĩa, nhiều nhất mấy đĩa. sang, mat: bờ đá nháy vàng lúc nào, mất lúc nào (phần của cả trận).
 *  chay: gạt hết cần thì chạy bao nhanh. da: đổi hướng mất chừng này giây (em). ve: đặt xong bao lâu thì hiện lại ở cửa trái.
 *  nga: ngã ao bao lâu thì hiện lại (em). roi: đang quá đà thì mỗi chừng này giây rơi một đĩa (em). im: bấy lâu không đi thì nhắc. */
export const SO = { dai: 100, them: 2, cao: 12, sang: 0.54, mat: 0.595, chay: 3.1, da: 0.16, ve: 3, nga: 2, roi: 0.11, im: 6, thuong: [5, 3, 1, 0] };
/** Đường đi: dải ngang z từ `tren` tới `duoi`, dải dọc x từ `trai` tới `phai`. cua: cửa trái. */
export const DUONG = { cua: -7.4, tren: 1.1, duoi: 4.1, trai: 1.9, phai: 5.5, het: -3.0 };
/** Bồn hoa giữa đường, sau thành ao sen. Bờ đá phía trước và bên phải dày `le`. */
export const BON = { x0: -5.6, x1: 1.9, z0: -1.4, z1: 1.1 }, LE = 0.62;
/** Bàn của Vương Mẫu. dat: bưng tới sau vạch này là tự đặt. cuaSau: chạy tay không ra cửa này. */
export const BAN = { x: 3.7, z: -4.05, dat: -2.2, cuaSau: [-3.3, -4.4] };
/** Chỗ đứng lúc bắt đầu và lúc hiện lại, theo chỗ ngồi. */
export const DAU = [1.62, 2.3, 2.98, 3.64];
const THAN = 0.4, kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** k đĩa còn lại thì được mấy điểm: 51, 133, 246, 390, 565, 771… đúng sáu mức trong video. */
export const diemDia = (k) => (k * (31 * k + 71)) / 2;
/** Chuyến thứ n (từ 1) bưng mấy đĩa. */
export const soDia = (n) => Math.min(SO.cao, n * SO.them);

/* ---------- Chồng đĩa ---------- */
/** Hai số trong ngoặc là lúc còn một đĩa và lúc đủ 12 đĩa. nhip: lắc nhanh chậm. tat: bao lâu thì đứng lại. quan: đổi hướng gấp thì nghiêng bấy nhiêu.
 *  buoc, mu, chan: chạy càng nhanh chồng càng rung theo bước chân. nga, cong: mức nghiêng thì rơi đĩa.
 *  Dò bằng máy cho khớp video: chạy hết ga còn 1, 2 đĩa, đi khéo còn 4 tới 6, đi thật chậm giữ được 8 mà ít chuyến hơn. */
export const CHONG = { nhip: [6.9, 5.9], tat: 0.32, quan: [3.6, 2.2], buoc: [46, 97], mu: 3.2, chan: 11, nga: [0.98, 0.2], cong: 1.14 };
/** Nghiêng quá mức này (rad) thì đĩa trên cùng rơi. */
export const nguong = (k) => CHONG.nga[0] - (CHONG.nga[0] - CHONG.nga[1]) * ((k - 1) / (SO.cao - 1)) ** CHONG.cong;

export class Chong {
  constructor(k = 0) { this.nap(k); }
  /** Bưng chồng mới k đĩa. */
  nap(k) { Object.assign(this, { k, x: 0, z: 0, vx: 0, vz: 0, cho: 0, pha: 0 }); }
  get nghieng() { return Math.hypot(this.x, this.z); }
  /** Bị đụng: chồng giật về phía (x, z). */
  giat(x, z, m) { this.vx += x * m; this.vz += z * m; }
  /** ax, az: đang tăng tốc về đâu. nhanh 0..1: đang chạy nhanh cỡ nào. (hx, hz): hướng chạy. Trả về số đĩa vừa rơi. */
  buoc(dt, ax, az, nhanh = 0, hx = 1, hz = 0) {
    if (!this.k) return 0; const c = (this.k - 1) / (SO.cao - 1), w = CHONG.nhip[0] + (CHONG.nhip[1] - CHONG.nhip[0]) * c, q = CHONG.quan[0] + (CHONG.quan[1] - CHONG.quan[0]) * c; this.pha += dt * CHONG.chan * (0.35 + 0.65 * nhanh);
    const r = Math.sin(this.pha) * (CHONG.buoc[0] + (CHONG.buoc[1] - CHONG.buoc[0]) * c) * nhanh ** CHONG.mu; this.vx += (-w * w * this.x - 2 * CHONG.tat * w * this.vx - ax * q - hz * r) * dt; this.vz += (-w * w * this.z - 2 * CHONG.tat * w * this.vz - az * q + hx * r) * dt; this.x += this.vx * dt; this.z += this.vz * dt;
    const n = this.nghieng, M = 1.05; if (n > M) { this.x *= M / n; this.z *= M / n; } this.cho = Math.max(0, this.cho - dt); if (this.k > 1 && !this.cho && n > nguong(this.k)) { this.k--; this.cho = SO.roi; return 1; } return 0;
  }
}

/** Dễ, thường, ác mộng. nhanh: chạy đường thẳng. goc: chậm lại ở góc rẽ. em: chồng đang nghiêng thì nương tay. ngau: mỗi chuyến nhanh chậm lệch nhau bao nhiêu. tam: rẽ rộng hay hẹp. */
export const BAC = { de: { nhanh: 1, goc: 1, em: 0, ngau: 0, tam: 0.25, nghi: [1, 2.6] }, thuong: { nhanh: 0.98, goc: 0.92, em: 0, ngau: 0.14, tam: 0.6, nghi: [0.3, 1.2] }, ac: { nhanh: 0.94, goc: 0.74, em: 0.16, ngau: 0.08, tam: 1, nghi: [0.05, 0.4] } };

/** Cả một trận. */
export class HoiDao {
  /** nguoi: chỗ ngồi nào có người thật. dai: trận dài bao lâu. */
  constructor({ nguoi = [], muc = 'thuong', dai = SO.dai, rnd = Math.random } = {}) {
    Object.assign(this, { rnd, dai, t: 0, xong: false, tin: [], da: new Set(), giay: 10, bo: 1, bac: BAC[muc] ?? BAC.thuong });
    this.ban = DAU.map((z, i) => ({ i, may: !nguoi[i], x: DUONG.cua + 0.5, y: 0, z, vx: 0, vz: 0, ax: 0, az: 0, gx: 0, gz: 0, huong: Math.PI / 2, di: 0, o: 'di', luc: 0, chuyen: 0, chong: new Chong(), diem: 0, dat: 0, lucDat: -1, va: 9, im: 0 })); for (const b of this.ban) this.nap(b, true);
  }
  nho(t, o = {}) { this.tin.push({ t, luc: this.t, ...o }); }
  lay() { const l = this.tin; this.tin = []; return l; }
  get con() { return Math.max(0, this.dai - this.t); }
  /** Bờ đá: 1 là còn nguyên, giữa 0 và 1 là đang nháy vàng, 0 là đã mất. */
  get sapMat() { return !this.bo || this.t < this.dai * SO.sang ? null : (this.dai * SO.mat - this.t); }
  /** Hiện ở cửa trái với chồng mới. moi: qua chuyến kế, không thì chồng y như cũ (vừa ngã ao). */
  nap(b, moi) { if (moi) b.chuyen++; Object.assign(b, { o: 'di', luc: 0, x: DUONG.cua + (this.t ? 0.1 : 0.5), y: 0, z: DAU[b.i], vx: 0, vz: 0, ax: 0, az: 0, huong: Math.PI / 2, va: 9, im: 0 }); b.chong.nap(soDia(b.chuyen)); const B = this.bac, r = this.rnd; b.tinh = { nghi: B.nghi[0] + r() * (B.nghi[1] - B.nghi[0]), nhanh: kep(B.nhanh + (r() - 0.7) * B.ngau * 2, 0.3, 1), goc: kep(B.goc + (r() - 0.6) * B.ngau * 2, 0.3, 1), z: 1.75 + r() * 1.7, x: 2.75 + r() * 1.9 }; if (this.t) this.nho('nap', { i: b.i, k: b.chong.k }); }
  /** Rớt mạng hay ra khỏi khung hình thì máy chơi hộ, trở lại thì trả. */
  thay(i, may) { const b = this.ban[i]; if (b.may === may) return; b.may = may; b.gx = b.gz = 0; b.im = 0; }
  /** Cần gạt: x sang phải, y lên phía trên màn hình. Gạt nhẹ thì đi chậm. */
  gat(i, x, y) { const b = this.ban[i]; if (b.may) return; const r = Math.hypot(x, y); b.gx = r > 0.15 ? x / Math.max(1, r) : 0; b.gz = r > 0.15 ? -y / Math.max(1, r) : 0; }

  /* ----- Máy ----- */
  mayChoi(b, dt) {
    const B = this.bac, T = b.tinh; if ((T.nghi -= dt) > 0) { b.gx = b.gz = 0; return; }
    // nhắm một điểm chạy trước mặt trên đường chữ L bo góc: tam là rẽ rộng cỡ nào
    const R = B.tam, gx = T.x - R, gz = T.z - R; let tx, tz, goc = false; if (b.x < gx) { tx = b.x + 1.2; tz = T.z; goc = b.x > gx - 1.1; } else if (b.z > gz) { goc = true; const a = Math.atan2(b.x - gx, b.z - gz) + 0.6 / R; tx = a > Math.PI / 2 ? T.x : gx + Math.sin(a) * R; tz = a > Math.PI / 2 ? b.z - 1 : gz + Math.cos(a) * R; } else { tx = T.x; tz = b.z - 1.2; goc = b.z > gz - 0.7; }
    let dx = tx - b.x, dz = tz - b.z; let r = Math.hypot(dx, dz) || 1; dx /= r; dz /= r; for (const q of this.ban) if (q !== b && q.o === 'di') { const ex = b.x - q.x, ez = b.z - q.z, d = Math.hypot(ex, ez); if (d < 1.15 && ex * dx + ez * dz < 0.3) { const k = (1.15 - d) * (0.5 + B.em); dx += ex / (d || 1) * k; dz += ez / (d || 1) * k; } }
    if (!this.bo) { if (b.z > DUONG.duoi - 0.55) dz -= 0.5; if (b.x > DUONG.phai - 0.55) dx -= 0.5; if (b.x < DUONG.trai + 0.45 && b.z < DUONG.tren + 0.45) { dx += 0.5; dz += 0.3; } } r = Math.hypot(dx, dz) || 1;
    const f = (goc ? T.goc : T.nhanh) * (1 - B.em * kep(b.chong.nghieng / nguong(b.chong.k))); b.gx = dx / r * f; b.gz = dz / r * f;
  }

  /* ----- Đi, chặn, đụng ----- */
  di(b, dt) {
    const k = 1 - Math.exp(-dt / SO.da), vx = b.vx + (b.gx * SO.chay - b.vx) * k, vz = b.vz + (b.gz * SO.chay - b.vz) * k; b.ax += ((vx - b.vx) / dt - b.ax) * 0.5; b.az += ((vz - b.vz) / dt - b.az) * 0.5; b.vx = vx; b.vz = vz; b.x += vx * dt; b.z += vz * dt; b.va += dt;
    const r = Math.hypot(b.gx, b.gz); if (r > 0.1) { const a = Math.atan2(b.gx, b.gz), d = Math.atan2(Math.sin(a - b.huong), Math.cos(a - b.huong)); b.huong += d * (1 - Math.exp(-dt * 11)); } b.di = kep(Math.hypot(vx, vz) / SO.chay);
  }
  /** Còn bờ đá thì chặn lại. Mất bờ thì bước quá mép là ngã. Trả về true là vừa ngã. */
  chan(b) {
    const D = DUONG, m = this.bo ? THAN : -0.08; if (b.x < D.cua) { b.x = D.cua; b.vx = Math.max(0, b.vx); } if (b.x < BON.x0 && b.z < D.tren + THAN) { b.z = D.tren + THAN; b.vz = Math.max(0, b.vz); } // góc trong cùng bên trái có chậu cây, lúc nào cũng chặn
    if (b.z < D.het) { b.z = D.het; b.vz = Math.max(0, b.vz); }
    const ngoai = b.z > D.duoi - m || b.x > D.phai - m, trong = b.x < D.trai + m && b.z < D.tren + m && b.x >= BON.x0; if (!ngoai && !trong) return false; if (!this.bo) return true;
    if (b.z > D.duoi - m) { b.z = D.duoi - m; b.vz = Math.min(0, b.vz); } if (b.x > D.phai - m) { b.x = D.phai - m; b.vx = Math.min(0, b.vx); }
    if (trong) { if (D.trai + m - b.x < D.tren + m - b.z) { b.x = D.trai + m; b.vx = Math.max(0, b.vx); } else { b.z = D.tren + m; b.vz = Math.max(0, b.vz); } } return false;
  }
  dung(a, b) {
    const dx = b.x - a.x, dz = b.z - a.z, r = Math.hypot(dx, dz) || 0.01; if (r >= THAN * 2) return; const nx = dx / r, nz = dz / r, d = (THAN * 2 - r) / 2; a.x -= nx * d; a.z -= nz * d; b.x += nx * d; b.z += nz * d;
    const va = a.vx * nx + a.vz * nz, vb = -(b.vx * nx + b.vz * nz), toc = va + vb; if (toc < 0.35) return; if (a.va > 0.5 || b.va > 0.5) this.nho('va', { i: a.i, bi: b.i, m: toc });
    // ai lao tới thì chồng của người đó lắc nhiều hơn, người đứng yên lắc bằng nửa
    a.chong.giat(nx, nz, toc * (va > vb ? 0.42 : 0.21)); b.chong.giat(nx, nz, toc * (vb > va ? 0.42 : 0.21)); a.va = b.va = 0; a.vx -= nx * toc * 0.5; a.vz -= nz * toc * 0.5; b.vx += nx * toc * 0.5; b.vz += nz * toc * 0.5;
  }

  buoc(dt) {
    if (this.xong) { for (const b of this.ban) { b.gx = b.gz = 0; if (b.o === 'di') { this.di(b, dt); this.chan(b); } } return; } this.t += dt; const moc = (s, ten) => { if (this.t >= s && !this.da.has(ten)) { this.da.add(ten); this.nho(ten); return true; } return false; };
    moc(this.dai * SO.sang, 'sang'); if (moc(this.dai * SO.mat, 'mat')) this.bo = 0; moc(this.dai - 10, 'muoi'); const con = Math.ceil(this.con - 1e-6); if (con < this.giay && con > 0) { this.giay = con; this.nho('giay', { con }); }
    const l = this.ban.filter((b) => b.o === 'di'); for (const b of l) { if (b.may) this.mayChoi(b, dt); this.di(b, dt); } for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) this.dung(l[i], l[j]);
    for (const b of this.ban) {
      b.luc += dt; if (b.o === 've') { const L = SO.ve, u = b.luc, [cx, cz] = BAN.cuaSau, q = kep(u / (L * 0.62)), x1 = 1.5, z1 = -2.35, a = 0.24; if (q < a) { b.x = b.tu[0] + (x1 - b.tu[0]) * q / a; b.z = b.tu[1] + (z1 - b.tu[1]) * q / a; b.huong = Math.atan2(x1 - b.tu[0], z1 - b.tu[1]); } else { const e = (q - a) / (1 - a), g = kep((e - 0.76) / 0.24); b.x = x1 + (cx - x1) * Math.min(1, e / 0.76); b.z = z1 + (cz - z1) * g; b.huong = g ? Math.PI : -Math.PI / 2; } b.di = q < 1 ? 1 : 0; if (u >= L) this.nap(b, true); continue; }
      if (b.o === 'nga') { b.y = -4.2 * b.luc * b.luc; b.x += b.vx * dt * 0.5; b.z += b.vz * dt * 0.5; if (b.luc >= SO.nga) this.nap(b, false); continue; }
      if (this.chan(b)) { this.nho('nga', { i: b.i, k: b.chong.k, x: b.x, z: b.z }); b.o = 'nga'; b.luc = 0; b.di = 0; b.chong.k = 0; continue; }
      const h = Math.hypot(b.vx, b.vz) || 1; if (b.chong.buoc(dt, b.ax, b.az, b.di, b.vx / h, b.vz / h)) this.nho('roi', { i: b.i, k: b.chong.k, x: b.x, z: b.z, nx: b.chong.x, nz: b.chong.z });
      if (b.z < BAN.dat) { const k = b.chong.k, diem = diemDia(k); b.diem += diem; b.dat += k; b.lucDat = this.t; this.nho('dat', { i: b.i, k, diem }); Object.assign(b, { o: 've', luc: 0, tu: [b.x, b.z], vx: 0, vz: 0, im: 0 }); b.chong.k = 0; } else if (!b.may && b.di < 0.1 && (b.im += dt) >= SO.im) { b.im = 0; this.nho('nhac', { i: b.i }); } else if (b.di >= 0.1) b.im = 0;
    }
    if (this.t >= this.dai - 1e-6) { this.t = this.dai; this.xong = true; this.nho('xong'); }
  }
  /** Chạy tới giây `t`, từng bước ngắn. */
  toiGiay(t) { while (!this.xong && this.t < t - 1e-6) this.buoc(Math.min(1 / 60, t - this.t)); }
  /** Ai đang dẫn đầu, null là chưa ai có điểm hoặc bằng nhau. */
  get dan() { const m = Math.max(...this.ban.map((b) => b.diem)), l = this.ban.filter((b) => b.diem === m); return m && l.length === 1 ? l[0].i : null; }
  /** Bằng điểm thì ai đặt được nhiều đĩa hơn đứng trên, vẫn bằng thì cùng hạng. Thưởng 5, 3, 1, 0 quyển kinh. */
  hang() { const v = (b) => b.diem * 1000 + b.dat; let truoc = null; return [...this.ban].sort((a, b) => v(b) - v(a) || a.i - b.i).map((b, n) => { const hang = truoc && truoc.v === v(b) ? truoc.hang : n + 1; truoc = { v: v(b), hang }; return { i: b.i, hang, tong: b.diem, thuong: SO.thuong[hang - 1] }; }); }
}

/** Tờ hướng dẫn: vẫn luật thật, mỗi chuyến bưng `TAP.dia` đĩa. Bạn mẫu đi êm một chuyến, rồi chạy vội một chuyến cho đổ. */
export const TAP = { dia: 6, em: 0.62, voi: 1, nghi: 4 };
/** Lái theo đường chữ L tới bàn. f: gạt mạnh cỡ nào, R: rẽ rộng cỡ nào. Trả về [x, y] của cần gạt, y lên trên. */
export function lai(b, f, { x = 3.7, z = 2.55, R = 1.4 } = {}) { const gx = x - R, gz = z - R; let tx, tz; if (b.x < gx) { tx = b.x + 1.2; tz = z; } else if (b.z > gz) { const a = Math.atan2(b.x - gx, b.z - gz) + 0.6 / R; tx = a > Math.PI / 2 ? x : gx + Math.sin(a) * R; tz = a > Math.PI / 2 ? b.z - 1 : gz + Math.cos(a) * R; } else { tx = x; tz = b.z - 1.2; } const dx = tx - b.x, dz = tz - b.z, r = Math.hypot(dx, dz) || 1; return [dx / r * f, -dz / r * f]; }
/** Ai tự cầm cần thì bạn mẫu nhường, `TAP.nghi` giây không làm gì thì diễn tiếp. dem: mỗi bạn tự tay đặt được mấy chồng. `buoc(dt)` trả về { g, tin, gat, voi } để vẽ điện thoại trên tờ. */
export class TapDao {
  constructor({ a = 0, hien = [a] } = {}) { const g = this.g = new HoiDao({ nguoi: [1, 1, 1, 1], dai: 1e6, rnd: () => 0.5 }); Object.assign(this, { a, hien, dem: [0, 0, 0, 0], yen: [9, 9, 9, 9], voi: false, nghi: 0.5, ngon: [0, 0] }); for (const b of g.ban) { b.chuyen = TAP.dia / SO.them; b.chong.nap(TAP.dia); if (!hien.includes(b.i)) b.o = 'an'; else if (b.i !== a) b.x += 0.3; } }
  mau(i) { return this.yen[i] > TAP.nghi; }
  gat(i, x, y) { if (Math.hypot(x, y) > 0.15) this.yen[i] = 0; if (!this.mau(i)) this.g.gat(i, x, y); }
  buoc(dt) {
    const g = this.g, b = g.ban[this.a], A = this.mau(this.a); for (let i = 0; i < 4; i++) this.yen[i] += dt; let v = [0, 0]; if (A && b.o === 'di' && (this.nghi -= dt) < 0) v = lai(b, this.voi ? TAP.voi : TAP.em, this.voi ? { R: 0.4 } : {});
    if (A) { this.ngon = this.ngon.map((o, i) => o + (v[i] - o) * Math.min(1, dt * 14)); g.gat(this.a, ...v); } else this.ngon = [b.gx, -b.gz]; for (const i of this.hien) if (i !== this.a && this.mau(i)) g.gat(i, 0, 0);
    for (const q of g.ban) q.chuyen = Math.min(q.chuyen, TAP.dia / SO.them - 1 + (q.o !== 've')); g.buoc(dt); const tin = g.lay().filter((e) => this.hien.includes(e.i)); for (const e of tin) { const that = !this.mau(e.i); e.that = that; if (e.t === 'dat' && that) this.dem[e.i]++; if (e.t === 'nap' && e.i === this.a && A) { this.voi = !this.voi; this.nghi = 0.6; } }
    return { g, tin, gat: [this.ngon[0], -this.ngon[1]], voi: this.voi };
  }
}
