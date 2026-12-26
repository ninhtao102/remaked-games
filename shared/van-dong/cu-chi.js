// Cử chỉ điều khiển menu bằng người (docs/15-dieu-khien-va-giong-doc.md). Chỉ có phép tính, nên test bằng node được.
//
//   hai tay giơ thẳng            → chon   (chọn, chốt, sẵn sàng)
//   tay TRÁI co trước ngực       → lai    (đang điều hướng), tay PHẢI duỗi về đâu thì dời một ô về đó, thu về vai rồi mới nhận lần sau
//   đứng thẳng, hai tay sau đầu  → ve     (quay về; đang trong trận thì là tạm dừng)
//
// Trái phải tính theo NGƯỜI CHƠI, hình đưa vào là hình gốc chưa lật, giống dong-tac.js.
import { SO, GioTay } from './dong-tac.js';

const MUI = 0, TAI = [7, 8], VAI = [11, 12], KHUYU = [13, 14], CO = [15, 16], HONG = [23, 24], CHAN = [27, 28];
const giua = (l, [a, b]) => [0, 1, 2].map((k) => (l[a][k] + l[b][k]) / 2), DO = 180 / Math.PI;
/** Số có thể chỉnh sau khi anh đứng thử. Độ dài tính bằng phần thân, thời gian tính bằng giây. */
export const CC = {
  chon: 0.6, ve: 0.8, tam: 1.5, lai: 0.3, huong: 0.15, // giữ bao lâu thì nhận; tam: tạm dừng giữa trận
  buong: 1.5, // bạn cầm lái buông tay bao lâu thì bạn khác cầm được
  ho: 0.16, // đang giữ mà máy mất dấu bấy nhiêu thì chưa tính là buông
  dau: 0.38, xoe: 0.18, khuyu: -0.12, // sau đầu: bàn tay cách tai tối đa, khuỷu chìa ra khỏi bàn tay tối thiểu, khuỷu được thấp hơn vai chừng nào
  dung: 0.86, // chân còn dài bấy nhiêu phần so với lúc đứng thẳng
  nguc: [0.45, 0.58], gap: [112, 128], // tay trái ở ngực: cách giữa ngực tối đa, khuỷu gập tối đa. Số sau là để giữ, rộng hơn cho đỡ chập chờn
  duoi: 0.6, cheo: 0.62, // tay phải duỗi: bàn tay xa vai tối thiểu; sang trái thì tay phải vắt qua người nên có mức riêng
  thu: 0.5, // tay phải cách vai dưới mức này là đã thu về
};
const goc3 = (a, b, c) => { const u = [0, 1, 2].map((i) => a[i] - b[i]), w = [0, 1, 2].map((i) => c[i] - b[i]), l = Math.hypot(...u) * Math.hypot(...w) || 1; return Math.acos(Math.max(-1, Math.min(1, u.reduce((s, x, i) => s + x * w[i], 0) / l))) * DO; };

/** Một hình camera thành cử chỉ, chưa tính giờ. `cu`: hình trước, để các mức giữ rộng hơn mức bắt đầu. chan: chân dài bao nhiêu lúc đứng thẳng, không biết thì bỏ qua. */
export function doc1(p, ti, cu = {}, chan = null) {
  const d = p.diem, k = p.khop, v = giua(d, VAI), h = giua(d, HONG), T = Math.hypot((v[0] - h[0]) * ti, v[1] - h[1]) || 1e-3;
  // ngang dương là về bên PHẢI của người chơi, đứng dương là lên cao
  const N = (a, b) => (a[0] - b[0]) * ti / T, L = (a, b) => (a[1] - b[1]) / T; const ro = CO.map((i) => d[i][3] >= SO.mo);
  // hai tay sau đầu: đủ cả hai tay, mỗi tay sát tai bên mình, khuỷu ngang vai trở lên và chìa ra ngoài
  const dau = [0, 1].every((i) => { const c = d[CO[i]], t = d[TAI[i]], e = d[KHUYU[i]], b = i ? 1 : -1; return Math.hypot((c[0] - t[0]) * ti, c[1] - t[1]) / T < CC.dau && L(d[VAI[i]], e) > CC.khuyu && N(c, e) * b > CC.xoe; });
  const cd = (giua(k, CHAN)[1] - giua(k, HONG)[1]) / (Math.hypot(...[0, 1, 2].map((i) => giua(k, VAI)[i] - giua(k, HONG)[i])) || 1), thay = Math.max(d[27][3], d[28][3]) > 0.4;
  const ve = dau && (!thay || !chan || cd > chan * CC.dung);
  // tay trái ở ngực: bàn tay trong khoảng ngực, khuỷu gập. Mất dấu cổ tay thì giữ như cũ, vì tay phải vắt qua có thể che mất
  const c0 = d[CO[0]], j = cu.lai ? 1 : 0, g0 = goc3(k[VAI[0]], k[KHUYU[0]], k[CO[0]]), cao0 = L(v, c0), xa0 = Math.abs(N([v[0], 0], [c0[0], 0]));
  const trong = xa0 < CC.nguc[j] && cao0 < 0.18 && cao0 > -0.82, lai = !ve && (ro[0] ? trong && g0 < CC.gap[j] : !!cu.lai && trong);
  // tay phải: vai tới bàn tay, nhìn trên mặt phẳng màn hình
  const vp = d[VAI[1]], c1 = d[CO[1]], x = N(vp, c1), y = L(vp, c1), xa = Math.hypot(x, y), g1 = goc3(k[VAI[1]], k[KHUYU[1]], k[CO[1]]); let huong = null;
  if (ro[1] || xa > CC.duoi) {
    if (x < -CC.cheo && Math.abs(y) < 0.42) huong = 'left'; // vắt ngang người, khuỷu gập cũng được
    else if (xa > CC.duoi && g1 > 118) { const a = Math.atan2(y, x) * DO; huong = Math.abs(a) < 40 ? 'right' : a > 50 && a < 125 ? 'up' : a < -50 && a > -125 ? 'down' : null; }
  }
  const san = !huong && (xa < CC.thu || g1 < 100); return { lai, huong, san, ve, T, cd, thay };
}

/** Cử chỉ của một bạn, có tính giờ. */
export class CuChi {
  constructor(ti = 16 / 9) { this.ti = ti; this.gio = new GioTay(ti, [SO.gio, SO.ha]); this.chan = null; this.t = null; this.moi(); }
  /** Màn mới hiện ra: phải buông tay một lần rồi mới nhận, kẻo tay còn giơ từ màn trước bấm luôn. */
  moi() { this.doiNha = true; this.san = false; this.giu = 0; this.viec = null; this.lauLai = 0; this.lai = false; this.huong = null; this.lauHuong = 0; this.daChi = false; this.mat = 0; this.cu = {}; this.lucCuoi = -9; }
  /** giuVe: giữ sau đầu bao lâu. Trả { bam: chon|ve|hướng|null, ... } để vẽ. */
  xem(p, t, { giuVe = CC.ve, chan = null } = {}) {
    const dt = this.t == null ? 0 : Math.min(0.3, Math.max(0, t - this.t)); this.t = t; const [a, b] = this.gio.xem(p), r = doc1(p, this.ti, this.cu, chan ?? this.chan); this.cu = r;
    // tự nhớ lúc đứng thẳng: chân dài nhất từng thấy, quên dần để đổi người vẫn đúng
    if (r.thay) this.chan = this.chan == null || r.cd > this.chan ? r.cd : this.chan + (r.cd - this.chan) * (1 - Math.exp(-dt / 20)); let bam = null; const hai = a && b, viec = hai ? 'chon' : r.ve ? 've' : null;
    if (viec || r.lai) this.lucCuoi = t;
    if (this.doiNha) { if (!viec) this.doiNha = false; this.viec = null; this.giu = 0; } else if (viec) {
      if (viec !== this.viec) { this.viec = viec; this.giu = 0; this.daBam = false; } else this.giu += dt / (viec === 've' ? giuVe : CC.chon); this.mat = 0; this.ngat();
      if (this.giu >= 1 && !this.daBam) { this.daBam = true; bam = viec; }
    } else if (this.viec && (this.mat += dt) > CC.ho) { this.viec = null; this.giu = 0; }
    if (!viec) {
      if (r.lai) { this.lauLai += dt; this.matLai = 0; if (this.lauLai >= CC.lai) this.lai = true; } else if ((this.matLai = (this.matLai ?? 0) + dt) > CC.ho) this.ngat();
      if (this.lai) {
        if (r.san) { this.san = true; this.daChi = false; this.lauHuong = 0; this.huong = null; }
        else if (r.lai && this.san && !this.daChi && r.huong) { this.lauHuong = r.huong === this.huong ? this.lauHuong + dt : 0; this.huong = r.huong; if (this.lauHuong >= CC.huong) { this.daChi = true; bam = r.huong; } }
      }
    }
    return { bam, lai: this.lai, san: this.san, huong: this.daChi ? this.huong : null, viec: this.daBam && this.giu >= 1 ? null : this.viec, giu: Math.min(1, this.giu), sau: r.ve };
  }
  ngat() { this.lai = false; this.lauLai = 0; this.san = false; this.huong = null; this.lauHuong = 0; this.daChi = false; }
}

/**
 * Cả nhóm cùng đứng trước camera. Ai co tay trái trước thì cầm lái; chưa ai cầm lái thì ai cũng chọn và quay về được.
 * kieu: 'menu' một bạn cầm lái | 'rieng' mỗi bạn điều khiển phần của mình (phối đồ) | 'cho' chỉ nhận chọn và quay về | 'tran' chỉ nhận tạm dừng | null.
 */
export class NhomLai {
  constructor(n, ti) { this.ban = Array.from({ length: n }, () => ({ c: new CuChi(ti), r: null, t: -9 })); this.kieu = null; this.ai = null; this.lucAi = -9; this.hang = []; }
  dat(kieu) { this.kieu = kieu; this.hang = []; this.ban.forEach((b) => { b.c.moi(); b.r = null; }); }
  /** Một hình của bạn đứng ở làn i. */
  xem(i, p, t, ti, chan = null) {
    if (!this.kieu) return; const b = this.ban[i]; b.c.ti = b.c.gio.ti = ti; b.t = t; const r = b.r = b.c.xem(p, t, { giuVe: this.kieu === 'tran' ? CC.tam : CC.ve, chan }), bam = r.bam;
    if (this.kieu === 'menu') { if (this.ai === i && t - b.c.lucCuoi < 0.05) this.lucAi = t; this.nha(t); if (this.ai == null && r.lai) { this.ai = i; this.lucAi = t; } if (this.ai != null && this.ai !== i) return; if (bam) this.hang.push({ i, bam }); return; }
    if (bam && (this.kieu === 'rieng' || (this.kieu === 'cho' && (bam === 'chon' || bam === 've')) || (this.kieu === 'tran' && bam === 've'))) this.hang.push({ i, bam });
  }
  nha(t) { if (this.ai != null && t - this.lucAi > CC.buong) this.ai = null; }
  /** Lấy các cử chỉ vừa xong. */
  lay(t) { this.nha(t); this.ban.forEach((b) => { if (t - b.t > 0.6) { if (b.r) b.c.moi(); b.r = null; } }); const h = this.hang; this.hang = []; return h; }
  /** Bạn đang hiện ở bảng cầm lái: người cầm lái, không có thì bạn đang giữ tay. */
  get hien() { if (this.ai != null && this.ban[this.ai].r) return this.ai; let k = null; this.ban.forEach((b, i) => { if (b.r?.viec && (k == null || b.r.giu > this.ban[k].r.giu)) k = i; }); return k; }
}
