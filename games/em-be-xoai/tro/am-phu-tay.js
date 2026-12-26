// Trò 6: đọc nét vẽ và dáng của từng bạn, bất kể cầm gì. Chỉ có số nên test bằng node được. Luật chấm nằm ở am-phu-luat.js.
import { chamDang, chamNet, DANG, gocDang, latGoc } from './am-phu-luat.js';

/** nhanh: đẩy hết cần thì bút đi mấy đơn vị một giây. dung: hai tay nắm vẽ đủ hình rồi đứng yên bấy lâu là tự chốt. */
export const TAY = { nhanh: 2.6, dung: 0.35, buoc: 0.03 };
/** Trong các nét có thể thì lấy nét giống hình nhất. Trả { m: mức 0..3 hoặc null, p }. */
export function totNhat(cac, hinh, cach) { let r = { m: null, p: cac.at(-1) ?? [] }; for (const p of cac) { const m = chamNet(p, hinh, cach); if (m != null && (r.m == null || m > r.m)) r = { m, p }; } return r; }

/** Cây bút của một bạn. `doc(dt)` trả về { ve: các nét có thể của nét đang vẽ (null nếu chưa đặt bút), xong: các nét vừa vẽ xong, dung } */
export class But {
  /** p: người chơi. cach: 'cham' là điện thoại, 'can' là tay cầm hoặc bàn phím, 'hinh' là hai tay nắm trước camera. */
  constructor(p, cach) { this.p = p; this.cach = cach; this.net = null; this.sach(); }
  sach() { this.net = null; this.p.nets = []; this.cu = this.p.net?.so ?? null; }
  doc(dt) {
    const p = this.p, xong = this.cach === 'hinh' ? p.nets ?? [] : (p.nets ?? []).map((l) => [l]); if (xong.length) p.nets = [];
    if (this.cach === 'cham') { const n = p.net; return { ve: n && !n.xong && n.p.length > 1 ? [n.p] : null, xong, dung: 0 }; }
    if (this.cach === 'hinh') { const n = p.net; return { ve: n?.p.length > 1 ? [n.p, ...n.cac] : null, xong, dung: n?.dung ?? 0 }; }
    // cần gạt, phím mũi tên: giữ A là đặt bút, đẩy về đâu thì bút đi về đó, nhả A là xong
    if (p.a) { this.net ??= { p: [[0, 0]], q: [0, 0] }; const { q } = this.net, a = this.net.p.at(-1); q[0] += p.x * TAY.nhanh * dt; q[1] -= p.y * TAY.nhanh * dt; if (Math.hypot(q[0] - a[0], q[1] - a[1]) >= TAY.buoc) this.net.p.push([...q]); return { ve: this.net.p.length > 1 ? [this.net.p] : null, xong, dung: 0 }; }
    if (this.net) { if (this.net.p.length > 1) xong.push([this.net.p]); this.net = null; } return { ve: null, xong, dung: 0 };
  }
}

/** Nét thật đưa về ô vuông cạnh 1 quanh gốc để vẽ lên màn hình. Nét lớn dần thì ô cũng lớn dần theo, không giật. */
export class KhungNet {
  constructor(nho = 0.4) { this.nho = nho; this.o = null; }
  dat(p, dt) { const X = p.map((q) => q[0]), Y = p.map((q) => q[1]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y), m = { x: (a + b) / 2, y: (c + d) / 2, r: Math.max(this.nho, b - a, d - c) }; if (!this.o) this.o = m; else { const k = 1 - Math.exp(-12 * dt); for (const n of ['x', 'y', 'r']) this.o[n] += (m[n] - this.o[n]) * k; } return p.map(([x, y]) => [(x - this.o.x) / this.o.r, (y - this.o.y) / this.o.r]); }
  moi() { this.o = null; }
}

const LECH_HOC = 52, xa = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180), gan = (g, m) => (Array.isArray(m) ? (g >= m[0] && g <= m[1] ? 0 : Math.min(xa(g, m[0]), xa(g, m[1]))) : xa(g, m)), giua = (m) => (Array.isArray(m) ? (m[0] + m[1]) / 2 : m);
/**
 * Màn hướng dẫn kiểu tạo dáng: xem bạn này làm dáng nào thì học luôn hai chân của bạn ấy, vì mỗi người gập gối, dang chân một kiểu.
 * `xem(goc, dáng, t)` trả về true khi vừa làm được dáng đó. `rieng`: góc chân riêng đưa vào luật.
 */
export class HocDang {
  constructor() { this.rieng = {}; this.duoc = new Set(); this.giu = null; }
  xem(goc, ten, t) {
    if (!goc) { this.giu = null; return false; } const lay = (lat) => { const m = gocDang(ten, lat), tay = [0, 1, 2, 3].every((i) => goc[i] != null && gan(goc[i], m[i]) <= 32), chan = [4, 5, 6, 7].every((i) => { if (goc[i] == null) return false; const k = giua(m[i]), d = k - 180; return Math.abs(d) < 20 ? xa(goc[i], k) <= 26 : (goc[i] - 180) / d >= 0.5 && gan(goc[i], m[i]) <= LECH_HOC; }); return tay && chan; };
    let nguon = goc, lat = false, ok = lay(false); if (!ok && DANG[ten].lat) { ok = lay(true); lat = ok; } if (!ok && DANG[ten].xoay) { nguon = [...goc.slice(0, 4), goc[6], goc[7], goc[4], goc[5]]; const g0 = goc; goc = nguon; ok = lay(false); if (!ok) { ok = lay(true); lat = ok; } goc = g0; }
    if (!ok || this.giu?.ten !== ten || this.giu.lat !== lat) { this.giu = ok ? { ten, lat, tu: t, l: [nguon] } : null; return false; } this.giu.l.push(nguon); if (t - this.giu.tu < 0.45 || this.duoc.has(ten)) return false;
    const tb = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = this.giu.l[0][i]; return a + this.giu.l.reduce((s, g) => s + (((g[i] - a) % 360 + 540) % 360 - 180), 0) / this.giu.l.length; }); if (DANG[ten].loai !== 'tay') { const l = (g) => g.map((v, i) => (i < 4 ? null : (v + 360) % 360)), thuan = lat ? latGoc(tb) : tb; this.rieng[ten] = l(thuan); if (DANG[ten].lat) this.rieng[ten + '-lat'] = l(latGoc(thuan)); } this.duoc.add(ten); return true;
  }
  /** Dáng đang đứng được mức mấy, sau khi đã học. */
  cham(goc, ten, lat = false) { return chamDang(goc, ten, { lat, rieng: this.rieng[ten + (lat ? '-lat' : '')] }); }
}
