// Luật trò 1, Chui ra từ trứng đá (docs/games/em-be-xoai-01-trung-da.md). Chỉ có số, không có hình, nên test bằng node được.
// Mặt sân là x (phải) và z (về phía người xem). Cần đẩy lên là z âm. Trứng bán kính 1.
import { mep, conDung } from '../../../shared/art/mep.js';

export const SO = {
  tim: 5, nhanh: 8.7, da: 2.6, tha: 1.7, // tốc độ tối đa; độ bám lúc đẩy cần và lúc thả cần
  nhe: 3.4, khung: 0.35, bay: 0.8, // va dưới mức này thì không lóe; giây mất lái; độ bám lúc đang văng
  mat: 2, cot: 0.75, roi: 0.55, che: 1.5, // rơi xong chờ bao lâu; cột sáng báo trước; thời gian rơi xuống; bong bóng
  nut: [null, 45, 20], sap: [null, 49, 24], mot: 75, het: 100, treu: 3.5,
  thuong: [5, 3, 1, 0],
};
export const MUC = {
  de: { ten: 'Dễ', nghi: 0.55, le: 1.1, quen: 0.35, tre: 2, suc: 0.72, nham: false, ne: false },
  thuong: { ten: 'Thường', nghi: 0.28, le: 1.7, quen: 0.08, tre: 1, suc: 0.92, nham: true, ne: false },
  ac: { ten: 'Ác mộng', nghi: 0.14, le: 1.9, quen: 0, tre: 0, suc: 1, nham: true, ne: true },
};
/** Chỗ đứng lúc đầu: bạn 1, 2 hàng sau, bạn 3, 4 hàng trước. */
export const CHO = [[-2.6, -2.3], [2.6, -2.3], [-2.6, 2.5], [2.6, 2.5]];
export const seeded = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const cach = (x, z, lop) => mep(Math.atan2(x, z), lop) - Math.hypot(x, z);

export class TrungDa {
  /** `ban`: [{ may: có phải máy không }], đúng bốn bạn. */
  constructor({ ban = [{}, {}, {}, {}], muc = 'thuong', rnd = Math.random } = {}) {
    this.rnd = rnd; this.M = MUC[muc]; this.t = 0; this.lop = 2; this.xong = false; this.tin = []; this.da = {};
    // o: 'lan' đang lăn, 'roi' đang rơi, 'xuong' đang được thả xuống, 'loai' đã hết tim
    this.trung = ban.map((b, i) => ({ i, may: !!b.may, x: CHO[i][0], z: CHO[i][1], y: 0, vx: 0, vz: 0, vy: 0, gx: 0, gz: 0, tim: SO.tim, o: 'lan', dem: 0, che: 0, khung: 0, lucLoai: null, treu: 0, nao: { t: rnd() * 0.4, gx: 0, gz: 0, dich: null } }));
  }
  /** Cần của người thật: y dương là đẩy lên. */
  gat(i, x, y) { const e = this.trung[i], l = Math.max(1, Math.hypot(x, y)); e.gx = x / l; e.gz = -y / l; }
  nho(t, o = {}) { this.tin.push({ t, ...o }); }
  /** Lấy các chuyện vừa xảy ra. */
  lay() { const l = this.tin; this.tin = []; return l; }
  get con() { return this.trung.filter((e) => e.o !== 'loai'); }
  /** Đang nứt lớp nào, 0..1 là sắp rơi tới đâu. */
  get nut() { for (const l of [2, 1]) if (this.lop === l && this.t >= SO.nut[l]) return { lop: l, k: Math.min(1, (this.t - SO.nut[l]) / (SO.sap[l] - SO.nut[l])) }; return null; }

  buoc(dt) {
    if (this.xong) return; this.t += dt; const S = SO;
    for (const l of [2, 1]) { if (this.t >= S.nut[l] && !this.da['n' + l]) { this.da['n' + l] = true; this.nho('nut', { lop: l }); } if (this.t >= S.sap[l] && this.lop === l) { this.lop = l - 1; this.nho('sap', { lop: l }); } }
    if (this.t >= S.mot && !this.da.mot) { this.da.mot = true; for (const e of this.con) e.tim = 1; this.nho('mot-tim'); }
    for (const e of this.trung) { if (e.o === 'loai') { if (e.dem < 3) this.rot(e, dt); this.chocGheo(e, dt); continue; } if (e.may) this.nghi(e, dt); this.lan(e, dt); }
    for (let a = 0; a < this.trung.length; a++) for (let b = a + 1; b < this.trung.length; b++) this.huc(this.trung[a], this.trung[b]);
    for (const e of this.trung) if (e.o === 'lan' && !conDung(e.x, e.z, this.lop)) this.truot(e);
    const c = this.con; if (c.length <= 1 || this.t >= S.het) { this.xong = true; this.nho('xong', { i: c.length === 1 ? c[0].i : null }); }
  }
  lan(e, dt) {
    const S = SO; e.che = Math.max(0, e.che - dt); if (e.che === 0 && e.coChe) { e.coChe = false; this.nho('het-che', { i: e.i }); }
    if (e.o === 'lan') {
      const van = e.khung > 0; e.khung = Math.max(0, e.khung - dt); const s = Math.hypot(e.gx, e.gz) > 0.05 && !van, k = van ? S.bay : s ? S.da : S.tha, q = 1 - Math.exp(-k * dt), X = s ? e.gx * S.nhanh : 0, Z = s ? e.gz * S.nhanh : 0;
      e.vx += (X - e.vx) * q; e.vz += (Z - e.vz) * q; e.x += e.vx * dt; e.z += e.vz * dt; return;
    }
    if (e.o === 'roi') { this.rot(e, dt); if (e.dem < S.mat) return; const [x, z] = this.choTrong(e); Object.assign(e, { o: 'xuong', dem: 0, x, z, y: 40, vx: 0, vz: 0, vy: 0 }); this.nho('cot', { i: e.i, x, z }); return; }
    e.dem += dt; const u = (e.dem - S.cot) / S.roi; e.y = u < 0 ? 40 : 13 * (1 - Math.min(1, u) ** 2);
    if (u >= 1) { Object.assign(e, { o: 'lan', y: 0, dem: 0, che: S.che, coChe: true, khung: 0 }); this.nho('dap', { i: e.i }); }
  }
  rot(e, dt) { e.vy -= 26 * dt; e.y += e.vy * dt; e.x += e.vx * dt; e.z += e.vz * dt; e.dem += dt; }
  /** Tâm đã ra khỏi mép: mất tim ngay, hết tim là bị loại. */
  truot(e) {
    e.tim--; e.vx *= 0.85; e.vz *= 0.85; const l = Math.hypot(e.x, e.z) || 1; if ((e.vx * e.x + e.vz * e.z) / l < 2) { e.vx += e.x / l * 2; e.vz += e.z / l * 2; } // đẩy nhẹ ra ngoài để không xuyên qua vách đá
    Object.assign(e, { o: 'roi', vy: 0, dem: 0, che: 0, coChe: false, khung: 0 }); this.nho('roi', { i: e.i, tim: e.tim, by: e.hucBoi != null && this.t - e.hucLuc < 2.5 ? e.hucBoi : null }); e.hucBoi = null;
    if (e.tim <= 0) { e.o = 'loai'; e.lucLoai = this.t; e.dem = 0; this.nho('loai', { i: e.i }); }
  }
  huc(a, b) {
    if (a.o !== 'lan' || b.o !== 'lan') return; let dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d >= 2) return; if (d < 1e-4) { dx = 1; dz = 0; d = 1; } const nx = dx / d, nz = dz / d, ho = 2 - Math.min(2, Math.hypot(b.x - a.x, b.z - a.z)), A = a.che > 0, B = b.che > 0, m = A === B ? 0.5 : A ? 0 : 1;
    a.x -= nx * ho * m; a.z -= nz * ho * m; b.x += nx * ho * (1 - m); b.z += nz * ho * (1 - m);
    const ua = Math.max(0, a.vx * nx + a.vz * nz), ub = Math.max(0, -(b.vx * nx + b.vz * nz)), toi = a.vx * nx + a.vz * nz - (b.vx * nx + b.vz * nz); if (toi <= 0) return;
    // ai lao vào nhanh hơn thì đẩy bạn kia mạnh hơn và ít bị bật lại hơn; có bong bóng thì không bị đẩy, ai húc vào thì dội ngược lại
    const p = ua / (ua + ub || 1), ja = A === B ? toi * (0.5 + 1.3 * (1 - p)) : A ? 0 : toi * 1.6, jb = A === B ? toi * (0.5 + 1.3 * p) : B ? 0 : toi * 1.6; a.vx -= nx * ja; a.vz -= nz * ja; b.vx += nx * jb; b.vz += nz * jb;
    const manh = toi > SO.nhe; if (manh) { if (ja) a.khung = SO.khung; if (jb) b.khung = SO.khung; } a.hucBoi = b.i; b.hucBoi = a.i; a.hucLuc = b.hucLuc = this.t; if (manh || toi > 0.8) this.nho('huc', { a: a.i, b: b.i, manh, luc: Math.min(1, toi / (SO.nhanh * 1.6)), x: a.x + nx, z: a.z + nz });
  }
  /** Chỗ trống nhất quanh giữa sân. Lớp đang nứt thì không tính là chỗ đứng được. */
  choTrong(e) {
    const lop = this.nut ? this.lop - 1 : this.lop; let hon = [0, 0], diem = -1; for (const r of [0, 1.6, 2.7]) for (let k = 0; k < (r ? 8 : 1); k++) { const a = k * Math.PI / 4, x = Math.sin(a) * r, z = Math.cos(a) * r; if (cach(x, z, lop) < 1.3) continue; const g = Math.min(6, ...this.trung.filter((q) => q !== e && (q.o === 'lan' || q.o === 'xuong')).map((q) => Math.hypot(q.x - x, q.z - z))) - r * 0.25; if (g > diem) { diem = g; hon = [x, z]; } } return hon;
  }
  /** Bạn đã bị loại vẫn gạt cần để thả con vật bay ngang trêu người đang chơi. */
  chocGheo(e, dt) { e.treu = Math.max(0, e.treu - dt); if (e.treu > 0 || this.t - e.lucLoai < 1.2) return; const x = e.may ? (this.rnd() < dt * 0.09 ? (this.rnd() < 0.5 ? -1 : 1) : 0) : Math.abs(e.gx) > 0.6 ? Math.sign(e.gx) : 0; if (!x) return; e.treu = SO.treu; this.nho('treu', { i: e.i, loai: x > 0 ? 'chim' : 'dua', huong: x }); }

  /* ---------- Người chơi máy ---------- */
  nghi(e, dt) {
    const M = this.M, n = e.nao; n.t -= dt; if (e.o !== 'lan') { e.gx = e.gz = 0; return; } if (n.t > 0) { e.gx = n.gx; e.gz = n.gz; return; } n.t = M.nghi * (0.75 + this.rnd() * 0.5);
    const nut = this.nut, lop = nut && this.t - SO.nut[nut.lop] >= M.tre ? this.lop - 1 : this.lop, go = (x, z, s = 1) => { const l = Math.hypot(x, z) || 1; e.gx = n.gx = x / l * s; e.gz = n.gz = z / l * s; };
    const toi = 0.42, X = e.x + e.vx * toi, Z = e.z + e.vz * toi, le = Math.min(cach(X, Z, lop), cach(e.x, e.z, lop) + 0.4);
    if (le < M.le && this.rnd() >= M.quen) { const g = Math.max(0, 1 - le / M.le); go(-e.x - e.vx * (0.35 + g * 0.5), -e.z - e.vz * (0.35 + g * 0.5)); return; }
    const ds = this.trung.filter((q) => q !== e && q.o === 'lan'); if (M.ne) { const s = ds.find((q) => { const dx = e.x - q.x, dz = e.z - q.z, d = Math.hypot(dx, dz), v = (q.vx * dx + q.vz * dz) / (d || 1); return d < 3.8 && v > 4.5 && v > Math.hypot(e.vx, e.vz) + 1.5; }); if (s && cach(e.x, e.z, lop) < 3.4) { const px = -s.vz, pz = s.vx, d = Math.sign(px * -e.x + pz * -e.z) || 1; go(px * d - e.x * 0.6, pz * d - e.z * 0.6); return; } }
    if (!M.nham) { if (n.dich == null || this.rnd() < 0.18 || this.trung[n.dich].o !== 'lan') n.dich = ds.length && this.rnd() < 0.8 ? ds[Math.floor(this.rnd() * ds.length)].i : null; if (n.dich == null) { const a = this.rnd() * 7; go(Math.sin(a) * 3 - e.x, Math.cos(a) * 3 - e.z, 0.6); return; } const q = this.trung[n.dich]; go(q.x - e.x, q.z - e.z, M.suc); return; }
    const chon = ds.filter((q) => !(q.che > 0.5)).map((q) => ({ q, d: Math.hypot(q.x - e.x, q.z - e.z) + Math.max(0, cach(q.x, q.z, lop)) * 1.3 + (q.i === n.dich ? -0.8 : 0) })).sort((a, b) => a.d - b.d)[0]?.q;
    if (!chon) { go(-e.x - e.vx * 0.4, -e.z - e.vz * 0.4, 0.5); return; } n.dich = chon.i;
    // đứng phía trong rồi mới lao ra, để bạn kia bị đẩy về phía mép
    const l = Math.hypot(chon.x, chon.z) || 1, ox = chon.x / l, oz = chon.z / l, qx = chon.x + chon.vx * 0.22, qz = chon.z + chon.vz * 0.22, dx = qx - e.x, dz = qz - e.z, d = Math.hypot(dx, dz) || 1, thang = (dx * ox + dz * oz) / d; if (thang > 0.25 || l < 1.6) go(dx, dz, M.suc); else go(qx - ox * 2.8 - e.x, qz - oz * 2.8 - e.z, M.suc);
  }
  /** Bảng hạng: trụ lâu hơn thì hạng cao hơn; còn trụ lúc hết giờ thì ai nhiều tim hơn. Cùng lúc hoặc cùng tim thì cùng hạng. */
  hang() { const g = (e) => (e.o === 'loai' ? e.lucLoai : 1e4 + e.tim), l = [...this.trung].sort((a, b) => g(b) - g(a)); let truoc = null; return l.map((e, k) => { const v = g(e), hang = truoc && truoc.v === v ? truoc.hang : k + 1; truoc = { v, hang }; return { i: e.i, hang, tim: Math.max(0, e.tim), thuong: SO.thuong[hang - 1] }; }); }
}
