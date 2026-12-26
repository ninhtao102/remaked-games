// Luật trò 6, Lẻn vào âm phủ (docs/games/em-be-xoai-06-len-vao-am-phu.md). Chỉ có số, không có hình, nên test bằng node được.
// Nét vẽ: danh sách điểm [x, y], x sang phải, y xuống dưới, đơn vị nào cũng được. Góc tay chân: độ, 0 là chỉ lên trời, 90 là sang tay phải của người chơi, 180 là xuống đất.

/** cho: nét từ điện thoại tới muộn bấy lâu vẫn nhận. day: qua bức cuối rồi rơi thêm mấy giây mới tới đáy. thay: nhìn thấy tường nhiều nhất từ mấy giây trước. giu: giữ dáng bấy lâu là chốt. nhanh: qua bức thứ mấy thì nhắc là tường tới nhanh hơn. nhac: đâm mấy bức liền thì nhắc.
 *  gian: bạn vận động cần ít nhất mấy giây một bức: [vẽ hình, vẽ hình ba đoạn, dáng chỉ có tay, dáng có chân]. */
export const SO = { cho: 0.2, day: 2.6, thay: 5.5, giu: 0.4, nhanh: 10, nhac: 3, gian: [2.4, 2.8, 2.4, 3.4] };
/** Bốn mức như bản gốc. lech: nét vẽ lệch trung bình tới mấy độ, vẽ bằng ngón tay hoặc cần, rồi vẽ bằng hai tay nắm. tay, chan: tạo dáng, khúc lệch nhiều nhất tới mấy độ. */
export const MUC = [{ ten: 'Cố lên!', diem: 0 }, { ten: 'Tốt', diem: 150, lech: [28, 34], tay: 30, chan: 38 }, { ten: 'Rất tốt', diem: 300, lech: [20, 24], tay: 22, chan: 28 }, { ten: 'Tuyệt vời', diem: 600, lech: [14, 18], tay: 15, chan: 20 }];
/** Điểm một lần "Tuyệt vời" khi trước đó đã được liền `n` lần. Năm lần đầu đúng như video: 600 650 652 655 657. */
export const diemLien = (n) => (n < 1 ? 600 : Math.floor(650 + (n - 1) * 2.5));

/* ---------- Nét vẽ ---------- */
/** Tám hình lỗ, mỗi hình là các đoạn [sang phải, xuống dưới]. */
export const HINH = { ngang: [[1, 0]], doc: [[0, 1]], L: [[0, 1], [1, 0]], J: [[0, 1], [-1, 0]], bay: [[1, 0], [0, 1]], bacP: [[1, 0], [0, 1], [1, 0]], bacT: [[-1, 0], [0, 1], [-1, 0]], moc: [[1, 0], [0, 1], [-1, 0]] };
export const TEN_HINH = { ngang: 'gạch ngang', doc: 'gạch dọc', L: 'chữ L', J: 'chữ J', bay: 'số 7', bacP: 'bậc thang phải', bacT: 'bậc thang trái', moc: 'móc vuông' };
/** Hình thành đường gấp khúc nằm gọn giữa ô, cạnh dài nhất bằng 1. Trang vẽ lỗ trên tường, hình mẫu và nét của máy đều lấy ở đây. */
export function duongHinh(ten) { const p = [[0, 0]]; for (const [x, y] of HINH[ten]) { const [a, b] = p.at(-1); p.push([a + x, b + y]); } const X = p.map((q) => q[0]), Y = p.map((q) => q[1]), m = (l) => (Math.min(...l) + Math.max(...l)) / 2, s = Math.max(Math.max(...X) - Math.min(...X), Math.max(...Y) - Math.min(...Y)); return p.map(([x, y]) => [(x - m(X)) / s, (y - m(Y)) / s]); }
const N = 36, IT = 0.15, GAY = 45, lechRad = (a, b) => { const d = Math.abs(a - b) % (2 * Math.PI); return Math.min(d, 2 * Math.PI - d) * 180 / Math.PI; };
const daiNet = (p) => { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; };
/** Chia nét thành 36 khúc dài bằng nhau, trả về hướng từng khúc. */
function huongNet(p) {
  const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const T = L.at(-1), q = []; let k = 1;
  for (let i = 0; i <= N; i++) { const s = T * i / N; while (k < p.length - 1 && L[k] < s) k++; const u = (s - L[k - 1]) / (L[k] - L[k - 1] || 1), a = p[k - 1], b = p[k]; q.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } return q.slice(1).map((a, i) => Math.atan2(a[1] - q[i][1], a[0] - q[i][0]));
}
/** Ghép nét vào các đoạn của hình mẫu sao cho lệch ít nhất. Đoạn nào cũng phải có mặt ít nhất 15% nét và tự nó không được lệch quá 45 độ, không thì một gạch thẳng cũng lọt chữ L. */
function ghep(h, doan) {
  const K = doan.length, it = Math.ceil(N * (K === 1 ? 1 : IT)), S = doan.map(([x, y]) => { const a = Math.atan2(y, x), s = [0]; h.forEach((v, i) => s.push(s[i] + lechRad(v, a))); return s; }); let nhat = 99;
  const di = (k, tu, tong) => { if (k === K - 1) { const q = S[k][N] - S[k][tu]; if (N - tu >= it && q / (N - tu) <= GAY) nhat = Math.min(nhat, (tong + q) / N); return; } for (let e = tu + it; e <= N - it * (K - 1 - k); e++) { const q = S[k][e] - S[k][tu]; if (q / (e - tu) <= GAY) di(k + 1, e, tong + q); } }; di(0, 0, 0); return nhat;
}
/** Nét lệch hình mẫu trung bình mấy độ. Vẽ xuôi hay ngược đều được. 99 là không phải hình đó. */
export function lechNet(p, ten) { if (p.length < 2 || !(daiNet(p) > 0)) return 99; return Math.min(ghep(huongNet(p), HINH[ten]), ghep(huongNet([...p].reverse()), HINH[ten])); }
/** Nét ngắn hơn bấy nhiêu thì là chạm nhầm, coi như chưa vẽ. Màn điện thoại tính theo cạnh ngắn, cần theo tầm gạt, hai tay theo phần thân. */
export const NGAN = { cham: 0.07, can: 0.35, hinh: 0.25 };
/** Nét này được mức mấy (0 tới 3), null nếu chỉ là chạm nhầm. */
export function chamNet(p, ten, cach = 'cham') { if (daiNet(p) < (NGAN[cach] ?? 0)) return null; const e = lechNet(p, ten), c = cach === 'hinh' ? 1 : 0; for (let m = 3; m > 0; m--) if (e <= MUC[m].lech[c]) return m; return 0; }

/* ---------- Tạo dáng ---------- */
const D = [180, 180, 180, 180], RONG = [212, 212, 148, 148];
/** Mười bốn dáng. goc: [tay trái trên, cẳng, tay phải trên, cẳng, đùi trái, ống trái, đùi phải, ống phải]; [a, b] là khoảng nào cũng đúng. loai: tay | dang | ha | mot. xoay: xoay người nhìn ngang nên chân nào ở trước cũng như nhau. lat: có bản đổi bên. */
export const DANG = {
  chuT: { ten: 'Chữ T', loai: 'tay', goc: [270, 270, 90, 90, ...D] },
  chuI: { ten: 'Chữ I', loai: 'tay', goc: [355, 0, 5, 0, ...D] },
  nguoiRom: { ten: 'Người rơm', loai: 'tay', goc: [270, 180, 90, 180, ...D] },
  xuongRong: { ten: 'Xương rồng', loai: 'tay', goc: [270, 0, 90, 0, ...D] },
  chuY: { ten: 'Chữ Y', loai: 'tay', goc: [320, 320, 40, 40, ...D] },
  chuL: { ten: 'Chữ L', loai: 'tay', lat: true, goc: [355, 0, 90, 90, ...D] },
  chuLn: { ten: 'L ngược', loai: 'tay', lat: true, goc: [270, 270, 170, 180, ...D] },
  chuNhan: { ten: 'Chữ nhân', loai: 'dang', goc: [205, 205, 155, 155, ...RONG] },
  chuDai: { ten: 'Chữ đại', loai: 'dang', goc: [270, 270, 90, 90, ...RONG] },
  chuX: { ten: 'Chữ X', loai: 'dang', goc: [320, 320, 40, 40, ...RONG] },
  lunge: { ten: 'Lunge ngang', loai: 'ha', lat: true, xoay: true, goc: [270, 270, 90, 90, 180, 270, 90, 180] }, // hai chân vuông (anh 26/12)
  sideSquat: { ten: 'Side squat', loai: 'ha', lat: true, goc: [355, 0, 5, 0, [206, 220], [215, 258], [108, 150], [186, 205]] }, // một chân chéo (anh 26/12). Khoảng lấy từ lần anh đứng thử và từ người giả
  coChan: { ten: 'Co một chân', loai: 'mot', lat: true, goc: [270, 270, 90, 90, 180, 180, 100, 215] },
  gioChan: { ten: 'Giơ chân ngang', loai: 'mot', lat: true, goc: [270, 270, 90, 90, 180, 180, 115, 115] },
};
const dc = (a) => (360 - a) % 360, LAT = [2, 3, 0, 1, 6, 7, 4, 5];
/** Dáng đổi bên trái phải. */
export const latGoc = (g) => LAT.map((k) => (Array.isArray(g[k]) ? [360 - g[k][1], 360 - g[k][0]] : dc(g[k])));
export const gocDang = (ten, lat = false) => (lat ? latGoc(DANG[ten].goc) : DANG[ten].goc);
/** Góc giữa khoảng, để vẽ dáng ra hình. */
export const gocVe = (ten, lat = false) => gocDang(ten, lat).map((g) => (Array.isArray(g) ? (g[0] + g[1]) / 2 : g));
const xa = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); }, lechKhuc = (g, m) => (g == null || Number.isNaN(g) ? 180 : Array.isArray(m) ? (g >= m[0] && g <= m[1] ? 0 : Math.min(xa(g, m[0]), xa(g, m[1]))) : xa(g, m));
/** Chân phải dang hoặc phải nhấc thì phải thấy rõ: đi được ít nhất nửa đường từ lúc đứng thẳng, đúng phía. Chân phải thẳng thì không được dang hẳn ra. */
const thayRo = (g, m) => { const k = Array.isArray(m) ? (Math.abs(m[0] - 180) < Math.abs(m[1] - 180) ? m[0] : m[1]) : m, d = k - 180; return Math.abs(d) < 20 ? xa(g, k) <= 26 : (g - 180) / d >= 0.5; };
const mucKhuc = (e, i) => { for (let m = 3; m > 0; m--) if (e <= MUC[m][i < 4 ? 'tay' : 'chan']) return m; return 0; };
/** Chấm một dáng. goc: tám góc đọc được, khúc nào không thấy thì null. rieng: góc chân riêng của bạn này học ở màn hướng dẫn. Trả { muc, khuc: mức từng khúc, te: khúc lệch nhất }. */
export function chamDang(goc, ten, { lat = false, rieng = null } = {}) {
  const m = gocDang(ten, lat).map((g, i) => rieng?.[i] ?? g), mot = (g) => { const khuc = g.map((v, i) => (i > 3 && v != null && !thayRo(v, m[i]) ? 0 : mucKhuc(lechKhuc(v, m[i]), i))), muc = Math.min(...khuc), lech = g.map((v, i) => lechKhuc(v, m[i]) / (i < 4 ? 30 : 38)); return { muc, khuc, te: muc === 3 ? null : lech.indexOf(Math.max(...lech)), tong: lech.reduce((a, b) => a + b) }; };
  const a = mot(goc); if (!DANG[ten].xoay) return a; const b = mot([...goc.slice(0, 4), goc[6], goc[7], goc[4], goc[5]]); return b.tong < a.tong ? b : a; // xoay ngang thì hai chân đổi chỗ cho nhau vẫn ra đúng bóng ấy
}
export const TEN_KHUC = ['cánh tay trái', 'cẳng tay trái', 'cánh tay phải', 'cẳng tay phải', 'đùi trái', 'ống chân trái', 'đùi phải', 'ống chân phải'];

/* ---------- Hai mươi bức tường ---------- */
/** Cách bức trước mấy giây, đo từ video. Bức đầu tính từ lúc bắt đầu. */
export const CACH = [8, 8.9, 6.06, 5.72, 4.45, 4.47, 3.5, 3.45, 2.98, 2.93, 2.54, 2.4, 2.23, 2.22, 1.95, 1.86, 1.65, 1.67, 1.47, 1.48];
const HINH20 = ['ngang', 'doc', 'ngang', 'doc', 'L', 'bay', 'L', 'J', 'L', 'bacP', 'bacT', 'moc', 'L', 'moc', 'bacT', 'L', 'doc', 'ngang', 'doc', 'ngang'];
const DANG20 = ['chuT', 'nguoiRom', 'chuY', 'xuongRong', 'chuDai', 'chuLn', 'chuNhan', 'chuL', 'chuX', 'sideSquat', 'chuT', 'lunge', 'coChan', 'nguoiRom', 'sideSquat', 'gioChan', 'chuI', 'chuDai', 'chuY', 'chuNhan'], LAT20 = new Set([14]);
/** Đổi chỗ các hình cùng độ khó, chỗ dễ vẫn dễ, chỗ khó vẫn khó. Không để hai bức liền nhau trùng hình nếu còn cách khác. */
function tron(l, nhom, rnd) { let nhat = l, it = 99; for (let lan = 0; lan < 40 && it > 0; lan++) { const r = [...l]; for (const n of new Set(l.map(nhom))) { const cho = l.flatMap((x, i) => (nhom(x) === n ? [i] : [])), q = cho.map((i) => l[i]); for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } cho.forEach((i, k) => { r[i] = q[k]; }); } const trung = r.filter((x, i) => i && x === r[i - 1]).length; if (trung < it) { it = trung; nhat = r; } } return nhat; }
/** Lịch cả trận. vd: null, 'hinh' (vẽ bằng hai tay nắm) hoặc 'dang' (tạo dáng) nếu có bạn vận động. luot: chơi lại lần thứ mấy, lần đầu đúng y bảng đo từ video. */
export function lichTuong({ vd = null, luot = 0, rnd = Math.random } = {}) {
  const h = luot ? tron(HINH20, (x) => HINH[x].length, rnd) : HINH20, d = luot ? tron(DANG20, (x) => DANG[x].loai, rnd) : DANG20; let t = 0, [a, b, c, e] = SO.gian;
  return CACH.map((g, k) => { const can = vd === 'hinh' ? (HINH[h[k]].length > 2 ? b : a) : vd === 'dang' ? (DANG[d[k]].loai === 'tay' ? c : e) : 0, cach = Math.max(g, can); t += cach; return { k, t, cach, hinh: h[k], dang: d[k], lat: !!DANG[d[k]].lat && (luot ? rnd() < 0.5 : LAT20.has(k)) }; });
}

/** Máy: qua được mấy phần các bức, và trong đó bao nhiêu là tốt, rất tốt, tuyệt vời. Mức Thường ngang ba máy trong video. */
const MAY = { de: { qua: 0.15, chia: [0.5, 0.3, 0.2] }, thuong: { qua: 0.3, chia: [0.3, 0.2, 0.5] }, ac: { qua: 0.75, chia: [0.1, 0.2, 0.7] } }, KHO = [0, 1.2, 1, 0.7], THUONG = [5, 3, 1, 0];

export class AmPhu {
  /** ban: [{ may, cach: 'cham' | 'can' | 'hinh' | 'dang', rieng }] theo chỗ ngồi. rieng: { tên dáng: tám góc } học ở màn hướng dẫn. */
  constructor({ ban = [{}, {}, {}, {}], muc = 'thuong', luot = 0, rnd = Math.random } = {}) {
    this.rnd = rnd; this.de = muc === 'de'; this.muc = MAY[muc] ?? MAY.thuong; this.t = 0; this.xong = false; this.tin = []; this.vd = ban.some((b) => !b.may && b.cach === 'dang') ? 'dang' : ban.some((b) => !b.may && b.cach === 'hinh') ? 'hinh' : null;
    this.tuong = lichTuong({ vd: this.vd, luot, rnd }); this.dai = this.tuong.at(-1).t + SO.day; this.nhin = -1;
    this.ban = ban.map((b, i) => ({ i, may: !!b.may, cach: b.cach ?? 'cham', rieng: b.rieng ?? null, k: 0, diem: 0, lien: 0, dai: 0, truot: 0, dem: [0, 0, 0, 0], chot: 0, luc: 0, net: null, bo: false, giu: [], khuc: null, te: Array(8).fill(0), saiNet: 0, tay: null })); this.ban.forEach((b) => this.hen(b));
  }
  nho(t, o = {}) { this.tin.push({ t, ...o }); }
  lay() { const l = this.tin; this.tin = []; return l; }
  /** Rớt mạng, ra khỏi khung hình thì máy chơi hộ. Trở lại thì trả. */
  thay(i, may) { const b = this.ban[i]; if (b.may === may) return; b.may = may; b.net = null; b.bo = false; b.giu = []; this.hen(b); }
  /** Bức tường đang tới với bạn này. */
  toiDay(b) { return this.tuong[b.k] ?? null; }
  /** Máy định vẽ xong lúc nào, được mức mấy. Vẽ sai thì vẫn vẽ, chỉ là không lọt. */
  hen(b) {
    b.tay = null; const w = this.toiDay(b); if (!b.may || !w) return; const kho = this.vd === 'dang' ? { tay: 1, dang: 2, ha: 3, mot: 3 }[DANG[w.dang].loai] : HINH[w.hinh].length; let muc = 0; if (this.rnd() < this.muc.qua * KHO[kho]) { let r = this.rnd(); muc = 1; while (muc < 3 && r >= this.muc.chia[muc - 1]) r -= this.muc.chia[muc++ - 1]; }
    const den = Math.max(this.t + 0.05, w.t - Math.min(w.cach, 3) * (0.08 + this.rnd() * 0.3)); b.tay = { k: w.k, muc, den, tu: den - Math.min(0.9, w.cach * 0.4) };
  }

  /* ----- Vẽ: ngón tay, cần, hai tay nắm ----- */
  /** Bút đang chạm, `p` là cả nét tới lúc này. Trả về mức của nét nếu dừng ở đây. */
  ve(i, p) { const b = this.ban[i], w = this.toiDay(b); if (this.xong || b.may || !w || b.bo || b.chot) return null; b.net = p; return chamNet(p, w.hinh, b.cach); }
  /** Nhấc bút. Đúng hình thì chốt, sai thì được vẽ lại tới khi tường tới. Trả về mức, null nếu không tính. */
  nhac(i, p = this.ban[i].net) {
    const b = this.ban[i], w = this.toiDay(b); b.net = null; if (b.bo) { b.bo = false; return null; } if (this.xong || b.may || !w || b.chot || !p) return null;
    const m = chamNet(p, w.hinh, b.cach); if (m) this.khoa(b, m); else if (m === 0) { b.saiNet++; this.nho('sai', { i, k: w.k }); } return m;
  }
  khoa(b, muc) { if (muc <= b.chot) return; const cu = b.chot; b.chot = muc; b.luc = this.t; this.nho('chot', { i: b.i, k: b.k, muc, len: cu > 0 }); }

  /* ----- Tạo dáng ----- */
  /** Tám góc tay chân đọc được lúc này. Giữ đúng dáng đủ lâu là chốt ở mức thấp nhất trong lúc giữ; còn thời gian thì chỉnh thêm để lên mức. */
  dang(i, goc) {
    const b = this.ban[i], w = this.toiDay(b); if (this.xong || b.may || !w) return null; const q = goc ? chamDang(goc, w.dang, { lat: w.lat, rieng: b.rieng?.[w.dang + (w.lat ? '-lat' : '')] }) : { muc: 0, khuc: Array(8).fill(0), te: null }; b.khuc = q.khuc; b.giu.push([this.t, q.muc, q.te]); while (b.giu.length > 1 && b.giu[1][0] <= this.t - SO.giu) b.giu.shift();
    if (b.giu[0][0] <= this.t - SO.giu + 1e-6) this.khoa(b, Math.min(...b.giu.map((g) => g[1]))); return q;
  }

  /** Tua tới giờ `t` của trận. */
  toi(t) {
    if (this.xong || t <= this.t) return; this.t = t; const w0 = this.tuong.find((w) => w.t > t); const n = w0 ? w0.k : this.tuong.length; if (n !== this.nhin) { if (n > this.nhin && this.nhin < SO.nhanh && n >= SO.nhanh) this.nho('nhanh'); this.nhin = n; if (w0) this.nho('tuong', { k: n }); }
    for (const b of this.ban) for (let w; (w = this.toiDay(b)); ) { if (b.may && b.tay && t >= b.tay.den && !b.chot && b.tay.muc) this.khoa(b, b.tay.muc); const cho = b.may || b.chot || b.cach === 'dang' ? 0 : SO.cho; if (t < w.t + cho) break; this.cham(b, w); }
    if (t >= this.dai) { this.xong = true; this.nho('xong'); }
  }
  /** Tường tới nơi. */
  cham(b, w) {
    let m = b.chot; if (!m && !b.may && b.net && (this.de || b.cach === 'hinh')) m = chamNet(b.net, w.hinh, b.cach) ?? 0; // chưa kịp nhấc tay mà đã đủ hình
    if (!m && !b.may && b.cach === 'dang') { const l = b.giu.filter((g) => g[0] >= w.t - SO.giu / 2); if (l.length > 1 && l[0][0] <= w.t - SO.giu / 4) m = Math.min(...l.map((g) => g[1])); }
    const diem = m === 3 ? diemLien(b.lien) : MUC[m].diem; b.lien = m === 3 ? b.lien + 1 : 0; b.dai = Math.max(b.dai, b.lien); b.diem += diem; b.dem[m]++; b.truot = m ? 0 : b.truot + 1; this.nho(m ? 'qua' : 'dam', { i: b.i, k: w.k, muc: m, diem, lien: b.lien });
    if (!m && !b.may) { const e = b.giu.at(-1)?.[2]; if (e != null) b.te[e]++; if (b.truot % SO.nhac === 0) this.nho('nhac', { i: b.i, vi: b.cach === 'dang' ? 'khuc' : b.net ? 'nhac' : 'net', khuc: b.cach === 'dang' ? b.te.indexOf(Math.max(...b.te)) : null }); } if (m) b.te.fill(0);
    b.k++; b.chot = 0; b.bo = !!b.net && b.cach !== 'hinh'; b.net = null; b.giu = []; b.khuc = null; b.saiNet = 0; this.hen(b); // nét vẽ dở cho bức cũ thì bỏ, đợi nhấc bút rồi mới vẽ bức mới
  }
  /** Bức tường kế tiếp trên màn hình: { ...tường, u } với u 0 vừa hiện ở xa, 1 là tới nơi. */
  get toiGan() { const w = this.tuong[this.nhin]; return w ? { ...w, u: 1 - (w.t - this.t) / Math.min(w.cach, SO.thay) } : null; }
  get dan() { const m = Math.max(...this.ban.map((b) => b.diem)); return m > 0 ? this.ban.filter((b) => b.diem === m).map((b) => b.i) : []; }
  hang() { const l = this.ban.map((b) => ({ i: b.i, tong: b.diem })).sort((a, b) => b.tong - a.tong || a.i - b.i); l.forEach((e, k) => { e.hang = k && l[k - 1].tong === e.tong ? l[k - 1].hang : k + 1; e.thuong = THUONG[e.hang - 1]; }); return l; }
}
