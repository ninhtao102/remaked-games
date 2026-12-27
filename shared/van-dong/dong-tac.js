// Đổi khớp xương thành động tác của từng game (docs/14-van-dong.md). Chỉ có phép tính, nên test bằng node được.
//
// TRÁI PHẢI: mọi thứ ở đây tính theo NGƯỜI CHƠI. Tay trái là tay trái của người đó, xoay phải là xoay về phía tay phải của người đó,
// cũng là phía bên phải màn hình khi người đó đứng nhìn màn hình. Hình camera đưa vào phải là hình GỐC, chưa lật gương:
// trong hình gốc, người nhìn vào camera có tay trái nằm ở bên phải hình. Trang nào muốn soi gương thì chỉ lật lúc vẽ.
//
// Một người: { diem: 33 điểm [x, y, z, rõ] trong hình (0..1), khop: 33 điểm [x, y, z, rõ] tính bằng mét, gốc ở hông, y xuống, z âm là gần camera }

export const SO = {
  thang: 8, het: 60, nhay: 45, // độ: dưới mức này coi như thẳng; xoay thật bấy nhiêu là hết cỡ 90; đổi bên quá gắt thì nghi máy nhìn nhầm
  tay: [-0.3, -0.6], // trò 1 và lúc nhận nhân vật: người thật giơ tay chỉ tới ngang mặt (đo anh 26/12), nên qua vai là giơ, xuống dưới vai là hạ
  gio: 0.36, ha: 0.12, mo: 0.45, // cổ tay cao hơn mũi bao nhiêu phần thân thì là giơ, thấp hơn mức nào thì là hạ; dưới độ rõ này thì chưa dám đổi
  doi: 0.3, // giây chờ trước khi tin là chỉ có một tay: anh đổi tay mất tới 0,3 đến 0,5 giây (đo 26/12)
  dang: 1.15, khep: 0.95, ben: 0.91, day: 0.94, // squat sang bên: hai bàn chân cách nhau hơn mấy phần thân thì chỉ cần hông hạ tới mức này
  nga: [0.15, 0.09, 0.3], // squat sang bên, lunge ngang: hông dồn về một chân mấy phần thân thì bắt đầu cua, thôi cua, cua gắt
  buoc: [0.42, 0.3, 0.75], hep: 0.85, che: 0.45, // lunge tới: chân trước cách chân sau mấy phần thân, cũng ba mức; hai chân dang rộng hơn `hep` thì là xuống tấn, phải lệch hơn nữa mới tính
  tan: 0.86, dung: 0.89, // chân còn bao nhiêu phần so với lúc đứng thẳng thì là xuống tấn, là đứng dậy
  duoi: 0.86, gap: 0.8, hon: 0.18, chac: 0.06, // tay thẳng tới mức nào là duỗi, là gập; tay này phải thẳng hơn tay kia bao nhiêu mới là đấm; giữ bao lâu mới tin
  gat: 0.78, // tay kia phải gập, hoặc chúc xuống hơn mức này mới là gạt. Lunge làm một vai chúc xuống mà tay vẫn thẳng, không phải đấm
  lech: [0.25, 0.17], // người thật gạt chỉ hạ tay lưng chừng (đo anh 26/12): tay này thấp hơn tay kia chừng này là đấm, là thôi. Chỉ xét lúc chân không cua
  cheo: 38, vua: 0.6, // độ đấm chéo để cua gắt; cua vừa là mấy phần tay lái
  nghi: 0.5, // vươn xong bao lâu mới được tính co lại
  cung: 0.1, // trò 3: hai tay lên gần như cùng lúc thì không biết ném bên nào, bỏ
  ngang: 0.35, doc: 0.3, yen: 0.08, troi: 0.5, tieu: 1.4, sai: [0.22, 0.45], // trò 3, bước thật: mấy mét là hết nửa sân ngang, dọc; lệch chừng này đầu coi như đứng yên; đường chân trời ở giữa hình; ống kính webcam thường gặp; sải bước riêng của từng bạn ngắn nhất, dài nhất
  drift: 0.5, lo: 0.6, len: 1.5, // giữ cua gắt bao lâu thì drift; lỡ thế bao lâu thì xe chưa chậm
};
const MUI = 0, TAI = [7, 8], VAI = [11, 12], KHUYU = [13, 14], CO = [15, 16], HONG = [23, 24], CHAN = [27, 28]; // [trái, phải] của người chơi
const giua = (l, [a, b]) => [0, 1, 2].map((k) => (l[a][k] + l[b][k]) / 2), kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), dai = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), DO = 180 / Math.PI;

/** Ngực quay bao nhiêu độ so với màn hình, dương là quay sang phải của người chơi. Đo bằng vai và hông vì mắt vẫn nhìn màn hình. */
export function gocNguc(p) {
  let x = 0, z = 0; for (const [cap, nang] of [[VAI, 0.7], [HONG, 0.3]]) { const [a, b] = cap, dx = p.khop[a][0] - p.khop[b][0], dz = p.khop[a][2] - p.khop[b][2], l = Math.hypot(dx, dz) || 1; x += dx / l * nang; z += dz / l * nang; }
  return Math.atan2(-z, x) * DO;
}
// Bộ nhận dáng đọc góc xoay nhỏ hơn thật, đều cả hai bên (đo bằng người giả 26/12). [máy đọc, thật]
const CONG = [[0, 0], [5, 15], [11, 30], [26, 45], [45, 60], [76, 75], [90, 90], [180, 180]];
const noi = (v, a, b) => { const i = Math.max(1, CONG.findIndex((q) => q[a] >= v)), [o, n] = [CONG[i - 1], CONG[i]]; return o[b] + (n[b] - o[b]) * (v - o[a]) / (n[a] - o[a]); };
export const bu = (g) => Math.sign(g) * noi(Math.abs(g), 0, 1), nguoc = (g) => Math.sign(g) * noi(Math.abs(g), 1, 0);
/** Góc xoay thật: chiều sâu của vai cho biết quay bên nào, bề ngang vai trong hình hẹp lại bao nhiêu thì góp thêm độ lớn. Giơ tay thì vai so lại nên có hệ số riêng. */
export function gocThat(p, mau, ti = 16 / 9, tay = 0) {
  // bạn đứng lệch sang bên thì camera thấy như đang xoay sẵn, nên trừ góc lúc lấy mẫu
  const g0 = mau?.goc ?? 0, g = bu(gocNguc(p)) - g0; if (!mau?.vaiNgang || Math.abs(g0) > 10) return g;
  // hệ số tự học theo từng bạn: vai trong hình không thể rộng hơn lúc đứng thẳng
  mau.he ??= [1, 0.86, 0.77]; let r = (p.diem[VAI[0]][0] - p.diem[VAI[1]][0]) * ti / than(p, ti) / mau.vaiNgang; if (r > mau.he[tay]) mau.he[tay] += (Math.min(r, 1.1) - mau.he[tay]) * 0.3;
  r /= mau.he[tay]; const h = Math.acos(kep(r)) * DO; return Math.sign(g) * (Math.abs(g) + (Math.abs(g) < 8 ? Math.min(h, 12) : h)) / 2;
}
/** Xoay thật 60 độ là đủ 90. Trả về -90..90. */
export const goc90 = (g) => Math.sign(g) * kep((Math.abs(g) - SO.thang) / (SO.het - SO.thang)) * 90;

/** Thân dài bao nhiêu trong hình (vai tới hông), thước đo chung cho người lớn và trẻ nhỏ. */
const than = (p, ti) => { const v = giua(p.diem, VAI), h = giua(p.diem, HONG); return Math.hypot((v[0] - h[0]) * ti, v[1] - h[1]) || 1e-3; };
/** Chân dài theo chiều đứng, so với thân. Ngồi xổm hay xuống tấn thì ngắn lại, đi xa hay lại gần thì không đổi. */
const chan = (p) => { const h = giua(p.khop, HONG), c = giua(p.khop, CHAN), v = giua(p.khop, VAI); return { dai: (c[1] - h[1]) / (dai(v, h) || 1), ro: Math.min(p.diem[27][3], p.diem[28][3]), mot: Math.max(p.diem[27][3], p.diem[28][3]) }; };

/** Hai bàn chân cách nhau mấy phần thân. Squat sang bên thì chân dang rất rộng, một chân gập, chân kia duỗi, nên hông không hạ nhiều như xuống tấn. Không đo góc gối: đứng thẳng máy cũng đọc thành gập 40 độ. */
export const chanRong = (p) => { const k = p.khop, [a, b] = CHAN.map((i) => k[i]); return Math.hypot(a[0] - b[0], a[2] - b[2]) / (dai(giua(k, VAI), giua(k, HONG)) || 1); };

/** Dáng chân, tính bằng phần thân, dương là bên phải của người chơi. nghieng: hông dồn về chân nào (squat sang bên, lunge ngang). buoc: chân nào bước ra trước (lunge tới), nhìn bằng chiều sâu và bằng chân nào bị che: chân sau khuất sau chân trước nên máy thấy mờ hơn hẳn. */
export const dangChan = (p) => { const k = p.khop, T = dai(giua(k, VAI), giua(k, HONG)) || 1, [a, b] = CHAN.map((i) => k[i]); return { nghieng: ((a[0] + b[0]) / 2 - giua(k, HONG)[0]) / T, buoc: (a[2] - b[2]) / T + SO.che * (p.diem[CHAN[1]][3] - p.diem[CHAN[0]][3]), ngang: Math.abs(a[0] - b[0]) / T }; };
/** Vượt ngưỡng thì cua vừa, càng sâu càng gắt, tới 1 là hết cỡ. */
const muc = (v, [tu, , het]) => SO.vua + (1 - SO.vua) * kep((v - tu) / (het - tu));

/** Chỗ đứng trong hình: hông ngang ở đâu, hai bàn chân cao thấp ở đâu, thân dài mấy mét. */
const choDung = (p) => ({ x: giua(p.diem, HONG)[0], y: giua(p.diem, CHAN)[1], m: dai(giua(p.khop, VAI), giua(p.khop, HONG)) || 0.5 });

/** Lấy mẫu lúc đứng thẳng buông tay: trung bình nhiều hình. */
export class Mau {
  constructor() { this.n = 0; this.than = 0; this.chan = 0; this.vaiNgang = 0; this.goc = 0; this.nghieng = 0; this.buoc = 0; this.cho = { x: 0, y: 0, m: 0 }; }
  them(p, ti = 16 / 9) { const c = chan(p), k = 1 / ++this.n, tron = (cu, moi) => cu + (moi - cu) * k; this.than = tron(this.than, than(p, ti)); this.chan = tron(this.chan, c.dai); this.vaiNgang = tron(this.vaiNgang, (p.diem[VAI[0]][0] - p.diem[VAI[1]][0]) * ti / than(p, ti)); this.goc = tron(this.goc, bu(gocNguc(p))); const d = dangChan(p); this.nghieng = tron(this.nghieng, d.nghieng); this.buoc = tron(this.buoc, d.buoc); const q = choDung(p), c0 = this.cho; for (const i of ['x', 'y', 'm']) c0[i] = tron(c0[i], q[i]); return this; }
  get du() { return this.n >= 12; }
}

/** Tay nào đang giơ, theo hai mức [giơ, hạ]. Mất dấu cổ tay thì giữ như cũ, vì lúc xoay ngang người thì thân che mất tay phía xa. */
export class GioTay {
  constructor(ti = 16 / 9, muc = SO.tay) { this.ti = ti; this.muc = muc; this.tay = [false, false]; }
  xem(p) {
    const T = than(p, this.ti), moc = p.diem[MUI][1]; [0, 1].forEach((i) => { const c = p.diem[CO[i]], cao = (moc - c[1]) / T; if (c[3] < SO.mo && !(cao > this.muc[0])) return; if (cao > this.muc[0]) this.tay[i] = true; else if (cao < this.muc[1]) this.tay[i] = false; });
    return this.tay;
  }
}

/** Trò 1: ngực quay đâu nhắm đó, hai tay tiến, một tay lùi. Trả { x, y } như cần gạt: x phải, y lên. */
export class LanTrung {
  constructor(mau, ti = 16 / 9) { this.mau = mau; this.ti = ti; this.gio = new GioTay(ti); this.goc = 0; this.so = 0; this.cho = null; this.luc = null; this.ngo = null; }
  xem(p, t) {
    const dt = this.luc == null ? 1 : t - this.luc; this.luc = t; const n = this.gio.xem(p).filter(Boolean).length; let moi = kep(gocThat(p, this.mau, this.ti, n), -100, 100);
    // đang quay hẳn một bên mà hình sau lại thành bên kia: máy lẫn vai trước vai sau, đợi thấy chắc rồi mới tin
    if (Math.abs(this.goc) > SO.nhay && moi * this.goc < 0 && Math.abs(moi) > SO.nhay * 0.6) { this.ngo ??= t; if (t - this.ngo < 0.4) moi = this.goc; } else this.ngo = null;
    this.goc += (moi - this.goc) * (1 - Math.exp(-14 * Math.min(dt, 0.5)));
    if (n === 1) { if (this.so !== 1) { this.cho ??= t; if (t - this.cho >= SO.doi) { this.so = 1; this.cho = null; } } } else { this.so = n; this.cho = null; }
    const a = goc90(this.goc) / DO, d = this.so === 2 ? 1 : this.so === 1 ? -1 : 0;
    return { x: Math.sin(a) * d || 0, y: Math.cos(a) * d || 0, goc: this.goc, huong: a * DO, tay: this.so, lam: ['yen', 'lui', 'tien'][this.so] };
  }
}

/** Một cánh tay: duỗi thẳng tới đâu, chỉ xuống hay chỉ ra, chếch ra ngoài bao nhiêu độ. */
export function canhTay(p, i) {
  const k = p.khop, v = k[VAI[i]], e = k[KHUYU[i]], c = k[CO[i]], L = dai(v, e) + dai(e, c) || 1, s = [0, 1, 2].map((q) => c[q] - v[q]), l = Math.hypot(...s) || 1, ra = i === 0 ? s[0] : -s[0];
  return { thang: l / L, xuong: s[1] / l, cheo: Math.atan2(ra, Math.max(1e-3, -s[2])) * DO, ro: p.diem[CO[i]][3] };
}

/** Xích Lô kiểu võ: đấm bên nào, squat hay lunge sang bên nào thì cua bên đó. Tay với chân ngược nhau thì theo tay. */
export class LaiVo {
  constructor(mau, ti) { this.mau = mau; /* tay duỗi thẳng trước ngực đã ngang vai, nên ở đây phải giơ qua đầu mới tính */ this.gio = new GioTay(ti, [SO.gio, SO.ha]); this.tan = this.ha = this.ben = false; this.the = 'buong'; this.lai = 0; this.tuCheo = null; this.tot = -9; this.len = false; this.thu = false; this.an = 0; this.day = 0; this.chanBen = 0; this.kieuChan = null; }
  /** Chân đang cua bên nào: -1..1, 0 là không. */
  doChan(p) {
    const d = dangChan(p), n = d.nghieng - (this.mau?.nghieng ?? 0), b = d.buoc - (this.mau?.buoc ?? 0), k = this.kieuChan, du = d.ngang > SO.hep ? 0.25 : 0; if (!this.tan) { this.kieuChan = null; return 0; }
    if (Math.abs(n) > SO.nga[k === 'ben' ? 1 : 0]) { this.kieuChan = 'ben'; return Math.sign(n) * muc(Math.abs(n), SO.nga); }
    if (Math.abs(b) > SO.buoc[k === 'buoc' ? 1 : 0] + du) { this.kieuChan = 'buoc'; return Math.sign(b) * muc(Math.abs(b), SO.buoc); } this.kieuChan = null; return 0;
  }
  xem(p, t) {
    const c = chan(p), ti = c.dai / (this.mau?.chan || c.dai); /* lunge thì chân sau khuất, thấy một chân là đủ */ if (c.mot > 0.4) { const rong = chanRong(p); this.ha = this.ha ? ti < SO.dung : ti < SO.tan; this.ben = this.ben ? rong > SO.khep && ti < SO.day : rong > SO.dang && ti < SO.ben; this.tan = this.ha || this.ben; }
    const tay = [0, 1].map((i) => canhTay(p, i)), [gt, gp] = this.gio.xem(p), len = gt && gp; if (len && !this.len) this.an++; this.len = len;
    // tay càng duỗi, càng ngang vai thì điểm càng cao; hai tay ngang điểm là chạy, một tay hơn hẳn là đấm bên đó
    const diem = tay.map((a) => a.thang - Math.max(0, a.xuong - 0.15)), hon = diem[0] - diem[1], i0 = hon > 0 ? 0 : 1, ngang = tay.map((a) => a.xuong < 0.62), rui = tay.map((a) => a.xuong > 0.75 && a.thang > SO.gap);
    let the = len ? 'len' : rui[0] && rui[1] ? 'buong' : Math.abs(hon) > SO.hon && tay[i0].thang > 0.72 && ngang[i0] && (tay[1 - i0].thang < SO.duoi || tay[1 - i0].xuong > SO.gat) ? (i0 ? 'phai' : 'trai') : tay.every((a) => a.thang > SO.duoi && a.xuong < SO.gat) ? 'chay' : tay.every((a) => a.thang < SO.duoi || a.xuong > 0.62) ? 'thu' : this.the;
    const l = tay[1].xuong - tay[0].xuong, j = l > 0 ? 0 : 1; if (the !== 'len' && the !== 'buong' && !this.kieuChan && ngang[j] && tay[j].thang > 0.72 && Math.abs(l) > SO.lech[this.the === (j ? 'phai' : 'trai') ? 1 : 0]) the = j ? 'phai' : 'trai';
    if (the !== this.the) { if (this.moi !== the) { this.moi = the; this.tuMoi = t; } if (t - this.tuMoi < SO.chac) the = this.the; } else this.moi = null;
    if (the === 'chay' && this.the === 'thu') this.day++; this.the = the;
    const i = the === 'trai' ? 0 : 1, cua = the === 'trai' || the === 'phai', ben = i ? 1 : -1, bac = c.mot > 0.4 ? this.doChan(p) : this.chanBen; // bac: bước chân
    // một hình lẻ đổi bên thì chưa tin
    if (Math.sign(bac) !== Math.sign(this.chanBen)) { this.tuBac ??= t; if (t - this.tuBac >= SO.chac) { this.chanBen = bac; this.tuBac = null; } } else { this.chanBen = bac; this.tuBac = null; }
    // chân dồn hẳn sang một bên thì chân thắng, kể cả lúc tay buông hay dang ra giữ thăng bằng
    const sau = Math.abs(this.chanBen) > 0.95; this.lai = sau && !(cua && this.chanBen * ben > 0) ? this.chanBen : cua ? ben * (tay[i].cheo > SO.cheo || this.chanBen * ben > 0 ? 1 : SO.vua) : the === 'len' ? 0 : this.chanBen; const gat = Math.abs(this.lai) > 0.95;
    if (gat) this.tuCheo ??= t; else this.tuCheo = null; const drift = this.tuCheo != null && t - this.tuCheo >= SO.drift;
    // giơ tay dùng đồ thì người hay nhổm dậy: đang chạy vẫn giữ ga, giơ quá lâu mới thôi
    if (the !== 'len') this.tuLen = null; else this.tuLen ??= t; const dungDo = the === 'len' && t - this.tuLen < SO.len && t - this.tot <= SO.lo;
    if (dungDo || (this.tan && (the === 'chay' || cua || this.lai))) this.tot = t; const ga = t - this.tot <= SO.lo;
    return { x: this.lai, ga, drift, the, tan: this.tan, an: this.an, day: this.day, chan: ti, tay, bac: this.kieuChan };
  }
}

/** Trò 2: co rồi vươn. `luc` là giờ vươn, nội suy giữa hai hình nên chính xác hơn khoảng cách hai hình. */
export class CoVuon {
  constructor(mau, ti = 16 / 9) { this.mau = mau; this.ti = ti; this.co = false; this.lan = 0; this.luc = -9; this.truoc = null; }
  xem(p, t) {
    const T = than(p, this.ti), v = giua(p.diem, VAI), h = giua(p.diem, HONG), c = chan(p), chanTi = c.dai / (this.mau?.chan || c.dai), ro = c.ro > 0.4, [a, b] = CO.map((i) => p.diem[i]);
    const nguc = (q) => q[1] > v[1] - 0.35 * T && q[1] < h[1] - 0.05 * T && Math.abs((q[0] - v[0]) * this.ti) < 0.45 * T, chum = nguc(a) && nguc(b) && Math.abs(a[0] - b[0]) * this.ti < 0.6 * T, xom = ro && chanTi < 0.75, khom = (this.mau?.than ?? T) * 0.72 > T;
    const tay = Math.min(...[a, b].map((q) => (p.diem[MUI][1] - q[1]) / T)) - SO.gio, muc = { tay, t };
    // chỉ tính lúc hai tay lên. Ngồi xổm rồi đứng dậy mà chưa giơ tay thì vẫn là đang co (anh duyệt 26/12)
    if ((chum || xom || khom) && !(t - this.luc < SO.nghi)) this.co = true;
    const o = this.truoc;
    const luc = this.co && tay >= 0 ? (o && o.tay < 0 ? o.t + (t - o.t) * (-o.tay / (tay - o.tay)) : t) : null;
    if (luc != null) { this.co = false; this.lan++; this.luc = luc; } this.truoc = muc;
    return { co: this.co, vuon: luc != null, luc: this.luc, lan: this.lan, chum, xom, khom };
  }
}

/** Trò 3, bạn ném: vung tay nào từ dưới vai lên ngang mặt là ném sang bên đó, hạ cả hai tay mới ném tiếp được. `ben`: -1 trái, 1 phải. */
export class VungTay {
  constructor(mau, ti = 16 / 9) { this.gio = new GioTay(ti); this.san = false; this.cho = null; this.ben = 0; this.lan = 0; this.luc = -9; }
  xem(p, t) {
    const [a, b] = this.gio.xem(p), ha = !a && !b; let vuon = false; if (ha && !this.cho) this.san = true;
    if (!ha && this.san) { this.san = false; if (a !== b) this.cho = { ben: a ? -1 : 1, t }; }
    if (this.cho) { if (a && b && t - this.cho.t < SO.cung) this.cho = null; else if (ha || t - this.cho.t >= SO.cung) { this.ben = this.cho.ben; this.luc = this.cho.t; this.lan++; this.cho = null; vuon = true; } }
    return { nem: vuon ? this.ben : 0, ben: this.ben, lan: this.lan, luc: this.luc, vuon, san: this.san, tay: [a, b] };
  }
}

/** Trò 3, bạn ăn: bước thật. Đứng lệch khỏi chỗ lấy mẫu bao nhiêu thì nhân vật tới đúng chỗ đó trong sân: x phải, y lên (tới gần TV), -1..1.
 *  Ngang đo bằng hông. Dọc đo bằng bàn chân cao thấp trong hình, thêm chút độ dài thân vì camera đặt cao thấp không biết trước. */
export class BuocThat {
  constructor(mau, ti = 16 / 9) { this.mau = mau; this.ti = ti; this.o = null; this.luc = null; this.xaNhat = null; }
  xem(p, t) {
    const c = choDung(p), T = than(p, this.ti); if (!this.mau?.than || !this.mau.cho?.m) { const cu = this.mau?.than ? this.mau : null, q = new Mau().them(p, this.ti); this.mau = cu ? Object.assign(cu, { cho: q.cho }) : q; } const m = this.mau, T0 = m.than, met = m.cho.m / T0; // met: một phần hình cao bằng mấy mét, lúc đứng giữa
    const ro = Math.min(p.diem[27][3], p.diem[28][3]) > 0.4, kt = T0 / T, kc = ro ? (m.cho.y - SO.troi) / Math.max(0.05, c.y - SO.troi) : kt, xa = kep(kc * 0.65 + kt * 0.35, 0.6, 1.6); // xa: gấp mấy lần khoảng cách lúc lấy mẫu
    const moi = [-((c.x - 0.5) * xa - (m.cho.x - 0.5)) * this.ti * met, (1 - xa) * SO.tieu * met], k = this.o ? 1 - Math.exp(-14 * Math.min(t - this.luc, 0.5)) : 1; this.luc = t; this.o = moi.map((v, i) => (this.o?.[i] ?? 0) + (v - (this.o?.[i] ?? 0)) * k);
    if (this.xaNhat) this.o.forEach((v, i) => { const q = this.xaNhat[i]; q[v < 0 ? 0 : 1] = Math.max(q[v < 0 ? 0 : 1], Math.abs(v)); });
    const [ngang, doc] = m.sai ?? [SO.ngang, SO.doc], ra = (v, het) => kep((Math.abs(v) - SO.yen) / (het - SO.yen)) * Math.sign(v) || 0; return { x: ra(this.o[0], ngang), y: ra(this.o[1], doc), met: this.o };
  }
  /** Lúc làm thử: ghi bạn này bước xa tới đâu về mỗi phía. */
  hoc() { this.xaNhat = [[0, 0], [0, 0]]; }
  /** Làm thử xong: sải bước của riêng bạn này thành mức hết nửa sân, nên bé và người lớn chơi chung một luật. Bước ngắn hơn ở bên nào thì lấy bên đó. Phía nào chưa bước thì giữ mức chung. */
  chot() { const l = this.xaNhat; this.xaNhat = null; if (!l || !this.mau) return null; return (this.mau.sai = l.map(([a, b], i) => { const co = [a, b].filter((v) => v > SO.yen * 2); return co.length ? kep(Math.min(...co) * 0.9, SO.sai[0], SO.sai[1]) : [SO.ngang, SO.doc][i]; })); }
}

/** Số riêng của trò 4. Tay đo từ mũi tới cổ tay, tính bằng mấy lần thân, dương là cao hơn mũi. */
const TAP = {
  ta: [-1, -0.2], // nâng từ hông: hai cổ tay thấp hơn mũi hơn một thân rồi lên tới ngang trán. Anh giơ tay chỉ tới đó (đo 26/12)
  vai: [-0.28, 0.25], // đẩy từ vai: hạ về ngang vai rồi duỗi thẳng quá đầu
  ngoi: [0.88, 0.8, 0.62, 0.92], // squat: bắt đầu hạ, đủ thấp, squat sâu, đứng lại (phần chân so với lúc đứng thẳng)
  som: [0.4, 1], // nhanh hơn chừng này giây thì không phải squat, không phải burpee
  kem: [0.5, 1.2], // vừa đứng dậy sau squat, burpee mà giơ tay ngay trong bấy lâu thì là phần cuối của động tác đó, không tính thêm
  nam: 0.4, mat: 0.35, // burpee: đầu xuống dưới mức này của chiều cao, hoặc máy mất dấu người bấy lâu vì người nằm sát sàn
};
/** Trò 4: ba bài tập, làm bài nào cũng được, máy tự biết. Nâng tạ (hai tay từ hông lên quá đầu), squat (thường hoặc sâu), burpee (chống tay xuống sàn, nằm, đứng dậy).
 *  Một cái chỉ tính một lần, lấy bài nặng nhất: squat kèm giơ tay là squat, burpee kèm nhảy giơ tay là burpee. `giay`: làm nhanh cỡ nào, null là hụt. */
export class TapTa {
  constructor(mau, ti = 16 / 9) { this.mau = mau; this.ti = ti; this.san = null; this.lan = 0; this.hutLan = 0; this.bai = null; this.giay = null; this.luc = -9; this.truoc = null; this.dinh = -9; this.cao = null; }
  /** Đầu cách bàn chân bao nhiêu trong hình, so với lúc đứng thẳng. Người nằm thì gần 0. */
  dau(p) { const y0 = this.mau?.cho?.y || p.diem[CHAN[0]][1]; if (!this.xuong) { const h = y0 - p.diem[MUI][1]; this.cao = this.cao ? this.cao + (h - this.cao) * 0.1 : h; } return (y0 - p.diem[MUI][1]) / (this.cao || 1); }
  ra(bai, giay, t) { this.san = null; this.tuTay = null; this.dinh = -9; this.luc = t; this.bai = bai; this.giay = giay; if (bai !== 'ta') this.kem = t + TAP.kem[bai === 'burpee' ? 1 : 0]; if (giay == null) this.hutLan++; else this.lan++; return { bai, giay }; }
  xem(p, t) {
    const o = this.truoc, c = chan(p), chanTi = c.mot > 0.4 ? c.dai / (this.mau?.chan || c.dai) : o?.chanTi ?? 1, T = than(p, this.ti), tay = Math.min(...CO.map((i) => (p.diem[i][3] < SO.mo && o ? -2 : (p.diem[MUI][1] - p.diem[i][1]) / T))), dau = this.dau(p), q = { t, chanTi, tay, dau }, cat = (k, m) => (o && (o[k] - m) * (q[k] - m) < 0 ? o.t + (t - o.t) * (m - o[k]) / (q[k] - o[k]) : t);
    this.truoc = q; let vua = null; const [bat, du, sau, len] = TAP.ngoi, mat = o && t - o.t > TAP.mat;
    // chân: từ lúc bắt đầu hạ tới lúc đứng thẳng lại
    if (!this.xuong && (chanTi < bat || dau < 0.8)) this.xuong = { t: cat('chanTi', bat), thap: chanTi, nam: false };
    if (this.xuong) {
      const x = this.xuong; x.thap = Math.min(x.thap, chanTi); if (dau < TAP.nam || (mat && (x.thap < du || o.dau < 0.75))) x.nam = true;
      if (chanTi > len && dau > 0.85) { const giay = cat('chanTi', len) - x.t; this.xuong = null; if (giay < TAP.som[x.nam ? 1 : 0]) { /* máy đọc nhiễu một hai hình, không ai làm nhanh vậy được */ } else if (x.nam) vua = this.ra('burpee', giay, t); else if (x.thap < du) vua = this.ra(x.thap < sau ? 'sau' : 'squat', giay, t); else if (x.thap < bat - 0.03 && giay > 0.25 && !this.tuTay) vua = this.ra('squat', null, t); }
    }
    // tay: chỉ tính khi chân đang đứng. Lần đầu phải đưa từ hông lên, sau đó hạ về hông hay chỉ hạ về vai đều được
    const [ha, qua] = TAP.ta, [vai, thang] = TAP.vai; if (tay < ha) { if (this.tuTay && this.dinh > -0.55 && !this.xuong) vua ??= this.ra('ta', null, t); this.san = 'hong'; this.tuTay = null; this.dinh = -9; }
    else if (!this.san && this.dinh > 0.1 && tay < vai) { this.san = 'vai'; this.tuTay = null; this.dinh = -9; }
    else if (this.san && !vua) { const hong = this.san === 'hong', [a, b] = hong ? TAP.ta : TAP.vai; if (tay >= a) { this.tuTay ??= cat('tay', a); this.dinh = Math.max(this.dinh, tay); if (tay >= b && this.tuTay < (this.kem ?? 0)) { this.san = null; this.tuTay = null; this.dinh = tay; } else if (tay >= b && !this.xuong) { vua = this.ra('ta', (cat('tay', b) - this.tuTay) * (hong ? 1 : 1.5), t); this.dinh = tay; } } else this.tuTay = null; }
    else if (!this.san) this.dinh = Math.max(this.dinh, tay);
    return { keo: vua, bai: this.bai, giay: this.giay, lan: this.lan, hut: this.hutLan, vuon: !!vua && vua.giay != null, luc: this.luc, xuong: !!this.xuong, chan: chanTi, tay, dau };
  }
}

/** Số riêng của trò 5, đo bằng mấy phần thân (vai tới hông, người lớn khoảng nửa mét). */
const VE = {
  nguc: -0.45, quanh: 0.4, // hai tay nắm trước ngực thì thấp hơn vai chừng này; chỗ nghỉ riêng của từng bạn chỉ được lệch bấy nhiêu
  ra: 0.24, du: 0.4, ngan: 0.3, ve: 0.2, // ra khỏi vùng ngực là lúc tính nhịp; vạch dài tới đây thì chốt hướng ngay; ngắn hơn mà đã quay về thì vẫn nhận nếu tới mức này; về gần chừng này thì vẽ tiếp được
  ho: 0.75, cham: 0.7, // hai cổ tay cách nhau quá mức này là chưa nắm; mất hơn bấy nhiêu giây mới ra tới nơi thì là dời tay chứ không phải vẽ
  yen: 0.5, quen: 0.35, // tay chậm hơn chừng này một giây, giữ bấy lâu, thì đó là chỗ nghỉ của bạn đó
  vong: 0.12, nho: 1.1, // xoay: vòng nhỏ hơn mức này thì hướng không tin được; tâm vòng lấy theo bấy nhiêu giây gần nhất
};
/** Trò 5: nắm hai tay vẽ một đường theo hướng mũi tên (cách anh ra). Đo điểm giữa hai cổ tay so với vai nên thân nghiêng, nhún thoải mái. Chỉ tính vạch đi ra khỏi ngực, vạch thu về thì bỏ.
 *  `goc`: độ, 0 là lên trời, 90 là sang tay phải của người chơi. `luc`: giờ tay ra khỏi vùng ngực. `vong`: đã khuấy được mấy vòng, từ lúc gọi xoay(true). */
export class VeDuong {
  constructor(mau, ti = 16 / 9) { this.mau = mau; this.ti = ti; this.nghi = mau?.nguc ? [...mau.nguc] : [0, VE.nguc]; this.o = 'san'; this.goc0 = null; this.truoc = null; this.lan = 0; this.luc = -9; this.goc = 0; this.yenTu = null; this.dem = null; this.vet = []; }
  /** Bật lên khi tới phần XOAY, tắt khi hết. */
  xoay(on) { this.dem = on ? { a: null, chieu: 0, nguoc: 0, tong: 0 } : null; }
  xem(p, t) {
    const T = than(p, this.ti), v = giua(p.diem, VAI), ro = CO.filter((i) => p.diem[i][3] >= SO.mo), [a, b] = CO.map((i) => p.diem[i]), ho = Math.hypot((a[0] - b[0]) * this.ti, a[1] - b[1]) / T, nam = ro.length > 0 && (ro.length < 2 || ho < VE.ho);
    if (!nam) { this.o = 've'; this.max = 9; this.truoc = null; this.yenTu = null; return this.ra(null, false); }
    const m = ro.length > 1 ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : p.diem[ro[0]], q = { x: (v[0] - m[0]) * this.ti / T, y: (v[1] - m[1]) / T, t }, o = this.truoc, dt = o ? Math.max(1e-3, t - o.t) : 0, toc = o ? Math.hypot(q.x - o.x, q.y - o.y) / dt : 9; this.truoc = q;
    // chỗ nghỉ riêng: bé hay để tay ở bụng, người lớn ở ngực. Chỉ học lúc tay đứng yên gần ngực
    if (toc < VE.yen && Math.hypot(q.x, q.y - VE.nguc) < VE.quanh) { this.yenTu ??= t; if (t - this.yenTu > VE.quen) { const k = 1 - Math.exp(-3 * dt); this.nghi[0] += (q.x - this.nghi[0]) * k; this.nghi[1] += (q.y - this.nghi[1]) * k; if (this.mau) this.mau.nguc = [...this.nghi]; } } else this.yenTu = null;
    const r = Math.hypot(q.x - this.nghi[0], q.y - this.nghi[1]); let ve = null; q.r = r;
    if (this.o === 've') { if (r >= (this.max ?? 9)) { this.max = r; this.min = r; } this.min = Math.min(this.min ?? r, r); /* còn đang đi ra thì chưa tính là thu về */ if (r <= this.min + 1e-9) this.goc0 = q; if (r < VE.ve || (this.min < 0.55 * (this.max ?? 1) && r > this.min + 0.08)) this.o = 'san'; }
    if (this.o === 'san') { if (!this.goc0 || r <= this.goc0.r + 0.04) this.goc0 = q; const d = this.xa(q); if (d >= VE.ra) { const d0 = o && this.goc0 !== o ? this.xa(o) : 0; this.di = o ? o.t + (t - o.t) * kep((VE.ra - d0) / (d - d0 || 1)) : t; this.o = 'di'; this.dinh = null; } }
    if (this.o === 'di') { const d = this.xa(q); if (!this.dinh || d > this.dinh.d) this.dinh = { ...q, d }; if (this.dinh.d >= VE.du || d < this.dinh.d * 0.85) { const k = this.dinh, cham = k.t - this.goc0.t > VE.cham; if (k.d >= VE.ngan && !cham) { ve = { goc: this.huong(k), luc: this.di }; this.lan++; this.luc = this.di; this.goc = ve.goc; } this.o = 've'; this.max = k.r; this.min = r; this.goc0 = q; } }
    if (this.dem) this.quay(q, t); return this.ra(ve, true, q);
  }
  xa(q) { return Math.hypot(q.x - this.goc0.x, q.y - this.goc0.y); }
  huong(q) { return (Math.atan2(q.x - this.goc0.x, q.y - this.goc0.y) * DO + 360) % 360; }
  /** Khuấy vòng: tâm là giữa vùng tay vừa đi qua, nên vẽ vòng ở đâu, to nhỏ cỡ nào cũng đếm được. */
  quay(q, t) {
    this.vet = this.vet.filter((k) => t - k.t < VE.nho); this.vet.push(q); const [x, y] = ['x', 'y'].map((c) => { const l = this.vet.map((k) => k[c]); return q[c] - (Math.max(...l) + Math.min(...l)) / 2; }); if (Math.hypot(x, y) < VE.vong) return;
    const e = this.dem, g = Math.atan2(y, x), d = e.a == null ? 0 : Math.atan2(Math.sin(g - e.a), Math.cos(g - e.a)), c = Math.sign(d); e.a = g; if (!c || Math.abs(d) > 2) return; /* nhảy qua tâm: đang lắc ngang chứ không phải khuấy */ if (!e.chieu) e.chieu = c; if (c === e.chieu) { e.tong += Math.max(0, Math.abs(d) - e.nguoc); e.nguoc = Math.max(0, e.nguoc - Math.abs(d)); } else if ((e.nguoc += Math.abs(d)) > 1.2) { e.chieu = c; e.tong += e.nguoc; e.nguoc = 0; }
  }
  ra(ve, nam, q) { return { nam, ve, vuon: !!ve, lan: this.lan, luc: this.luc, goc: this.goc, x: q ? q.x - this.nghi[0] : 0, y: q ? q.y - this.nghi[1] : 0, san: this.o === 'san', vong: this.dem ? this.dem.tong / (Math.PI * 2) : 0 }; }
}

/** Số riêng của trò 6, kiểu vẽ hình. Đo bằng mấy phần thân. */
const NET = {
  nam: 0.7, tach: 0.92, nha: 0.28, sat: 0.4, moi: 0.15, // hai cổ tay gần hơn mức này là nắm, xa hơn mức kia là tách; vừa rời nhau thêm chừng này là đang tách, thôi không vẽ thêm. Đã sát hơn mức `sat` và đi xa hơn `moi` thì cổ tay chập chờn gần xa cũng vẫn là đang vẽ
  buoc: 0.03, yen: 0.45, nghi: 0.15, mat: 0.5, // hai điểm liền nhau cách ít nhất chừng này; chậm hơn mức này một giây là tay đang dừng, dừng bấy lâu thì có thể là chỗ bắt đầu nét mới; mất dấu tay quá bấy lâu thì bỏ nét
};
/** Trò 6, kiểu vẽ hình: nắm hai tay là đặt bút, tách tay là nhấc bút. Điểm giữa hai cổ tay so với vai, x sang tay phải của người chơi, y xuống dưới.
 *  Trả { nam, p: cả nét, cac: các nét có thể, bắt đầu từ lúc nắm hoặc từ mỗi lần tay dừng (đưa tay lên ngực rồi mới vẽ thì đoạn đưa tay lên không dính vào), dung: tay đứng yên mấy giây rồi, xong: vừa tách tay }. */
export class VeHinh {
  constructor(ti = 16 / 9) { this.ti = ti; this.nam = false; this.moi(); }
  /** Bỏ nét đang vẽ: vừa chốt hoặc vừa qua tường. Tay còn nắm thì nét mới bắt đầu từ lúc tay đứng lại. */
  moi() { this.p = []; this.dau = []; this.cho = this.nam; this.ho0 = this.ho1 = 9; this.dungTu = null; this.truoc = null; }
  xem(p, t) {
    const T = than(p, this.ti), v = giua(p.diem, VAI), [a, b] = CO.map((i) => p.diem[i]), ro = a[3] >= SO.mo && b[3] >= SO.mo; if (!ro) { if (this.nam && t - (this.thay ?? t) > NET.mat) { this.nam = false; this.moi(); } return this.ra(t, false); } this.thay = t;
    const ho = Math.hypot((a[0] - b[0]) * this.ti, a[1] - b[1]) / T; if (!this.nam) { if (ho >= NET.nam) return this.ra(t, false); this.nam = true; this.moi(); this.cho = false; } else if (ho > NET.tach) { const net = this.ra(t, true); this.nam = false; this.moi(); return { ...net, nam: false }; }
    this.ho0 = Math.min(this.ho0, ho); const q = [(v[0] - (a[0] + b[0]) / 2) * this.ti / T, ((a[1] + b[1]) / 2 - v[1]) / T], o = this.truoc; if (!o) this.truoc = { q, t }; else if (t - o.t >= 0.08) { const toc = Math.hypot(q[0] - o.q[0], q[1] - o.q[1]) / (t - o.t); this.truoc = { q, t }; if (toc < NET.yen) this.dungTu ??= o.t; else this.dungTu = null; }
    const dung = this.dungTu != null && t - this.dungTu >= NET.nghi; if (this.cho) { if (!dung) return this.ra(t, false); this.cho = false; this.p = []; this.dau = []; }
    const dau = this.p[0]; if (ho < this.ho1 - 0.05 && (this.ho1 > NET.sat || !dau || Math.hypot(q[0] - dau[0], q[1] - dau[1]) < NET.moi)) { this.ho1 = ho; this.p = []; this.dau = []; } /* hai tay còn đang chụm vào nhau thì chưa phải là vẽ */ if (ho > Math.max(NET.sat, this.ho0 + NET.nha)) return this.ra(t, false); const c = this.p.at(-1); if (!c || Math.hypot(q[0] - c[0], q[1] - c[1]) >= NET.buoc) { this.p.push(q); if (this.p.length === 1) this.dau.push(0); } if (dung && this.p.length - 1 > this.dau.at(-1)) this.dau.push(this.p.length - 1); return this.ra(t, false);
  }
  ra(t, xong) { return { nam: this.nam, but: this.nam && !this.cho, p: this.p, cac: this.dau.slice(-5).map((k) => this.p.slice(k)).filter((l) => l.length > 1), dung: this.dungTu == null ? 0 : t - this.dungTu, xong }; }
}
/** Trò 6, kiểu tạo dáng: tám khúc tay chân đang chỉ đi đâu, độ, 0 là lên trời, 90 là sang tay phải của người chơi. Thứ tự: tay trái trên, cẳng, tay phải trên, cẳng, đùi trái, ống trái, đùi phải, ống phải. Khúc nào không thấy rõ, hoặc chĩa thẳng về camera nên ngắn tũn, thì null. */
const KHUC = [[11, 13], [13, 15], [12, 14], [14, 16], [23, 25], [25, 27], [24, 26], [26, 28]];
export function gocKhuc(p, ti = 16 / 9) { const T = than(p, ti); return KHUC.map(([i, j]) => { const a = p.diem[i], b = p.diem[j], x = (a[0] - b[0]) * ti, y = a[1] - b[1]; return Math.min(a[3], b[3]) < 0.35 || Math.hypot(x, y) < 0.16 * T ? null : (Math.atan2(x, y) * DO + 360) % 360; }); }

/** Kiểu tạo dáng: chỉ đọc tám góc, chấm thì để luật của trò lo. */
export class TaoDang { constructor(ti = 16 / 9) { this.ti = ti; } xem(p) { return { goc: gocKhuc(p, this.ti) }; } }

/** Số riêng của trò 7, đo bằng mấy phần thân (vai tới hông, người lớn khoảng nửa mét). */
const VT = {
  tam: [0, 0.16], nua: [0.4, 0.26], truot: 0.22, // khung ngắm trước ngực: tâm lệch sang phải và thấp hơn vai bao nhiêu, nửa bề ngang, nửa bề cao. Tay ra khỏi mép thì khung trượt theo, nhiều nhất chừng này
  xa: 0.4, sat: 0.3, ngang: 0.35, lau: 0.7, // tay vỗ thấp hơn tay súng từ mức này là sẵn sàng, lên tới mức kia là một phát; hai tay lệch ngang quá mức này thì không phải vỗ; đưa lên chậm hơn bấy nhiêu giây thì thôi
  cao: 0.8, buong: 1.0, // tay súng còn cao hơn mức này là đang ngắm, thấp hơn mức kia là đã buông
  chot: [0.09, 0.26], muot: [5, 26, 1.2], doi: 0.7, // chỗ ngắm lấy lúc trước khi chạm từ bấy lâu tới bấy lâu; độ mượt lúc yên, lúc đưa nhanh (một giây), và tốc độ coi là nhanh; chỉ giơ một tay bấy lâu thì tay đó là súng
};
const giuaDay = (l) => { const q = [...l].sort((a, b) => a - b), n = q.length; return n % 2 ? q[n >> 1] : (q[n / 2 - 1] + q[n / 2]) / 2; };
/** Trò 7: tay phải làm khẩu súng, tay trái ngửa vỗ từ dưới lên là bắn (cách anh ra). Tâm ngắm theo chỗ cổ tay chứ không theo hướng ngón trỏ. Hai tay chồng nhau thì máy đọc sai, nên chỗ ngắm lấy từ lúc ngay trước cú vỗ.
 *  Trả { cam: đang giơ súng, x, y: tâm ngắm 0..1, vuon: vừa bắn, phat: { x, y, luc: giờ ngắm, cham: giờ chạm }, lan, sung: 1 tay phải, 0 tay trái, ho: hai tay cách nhau, san: tay vỗ đã hạ xuống }. */
export class VoTay {
  constructor(mau, ti = 16 / 9) { this.mau = mau; this.ti = ti; this.sung = mau?.sung ?? 1; this.hoc = true; this.lan = 0; this.luc = -9; this.lai(); }
  lai() { this.tam = [...VT.tam]; this.vet = []; this.cam = false; this.san = null; this.truoc = null; this.m = null; this.mot = null; this.phat = null; }
  /** Đổi tay làm súng: 1 là tay phải, 0 là tay trái. */
  doiTay(s) { if (s === this.sung) return; this.sung = s; if (this.mau) this.mau.sung = s; this.lai(); }
  xem(p, t) {
    const T = than(p, this.ti), v = giua(p.diem, VAI), do_ = (i) => { const q = p.diem[CO[i]]; return { x: (v[0] - q[0]) * this.ti / T, y: (q[1] - v[1]) / T, ro: q[3] >= SO.mo }; }, hai = [do_(0), do_(1)];
    // giơ có một tay, tay kia buông: tay đang giơ là súng
    if (this.hoc) { const s = [0, 1].find((i) => hai[i].ro && hai[i].y < VT.tam[1] + VT.nua[1] + 0.1 && hai[1 - i].y > 0.9); if (s == null || s === this.sung) this.mot = null; else { this.mot ??= t; if (t - this.mot > VT.doi) this.doiTay(s); } }
    const s = hai[this.sung], k = hai[1 - this.sung], o = this.truoc, ho = k.y - s.y; let ban = null; if (s.ro) this.cam = this.cam ? s.y < VT.buong : s.y < VT.cao; if (!this.cam) { this.vet = []; this.san = null; this.m = null; this.truoc = null; return this.ra(null, ho); }
    if (s.ro) { this.vet.push([t, s.x, s.y]); while (this.vet[0][0] < t - 0.5) this.vet.shift(); }
    if (s.ro && k.ro && Math.abs(k.x - s.x) < VT.ngang + 0.15) {
      if (ho > VT.xa) this.san = t; // còn ở dưới: nhớ lần cuối
      else if (ho < VT.sat && this.san != null) { const u = o && o.ho > VT.sat ? o.t + (t - o.t) * (o.ho - VT.sat) / (o.ho - ho) : t; if (Math.abs(k.x - s.x) < VT.ngang && t - this.san < VT.lau) ban = this.chot(u); this.san = null; } this.truoc = { t, ho };
    }
    // tay đang vỗ sát lên thì vị trí đọc được không tin được: giữ tâm ngắm chỗ cũ
    const e = this.khung(s.x, s.y, !(ho < VT.sat + 0.05)), m = this.m; if (!m) this.m = { x: e[0], y: e[1], t }; else if (s.ro && ho >= VT.sat + 0.05) { const dt = Math.max(1e-3, t - m.t), toc = Math.hypot(e[0] - m.x, e[1] - m.y) / dt * 0.12, h = VT.muot[0] + (VT.muot[1] - VT.muot[0]) * kep(toc / VT.muot[2]), a = 1 - Math.exp(-h * dt); m.x += (e[0] - m.x) * a; m.y += (e[1] - m.y) * a; m.t = t; } else m.t = t;
    return this.ra(ban, ho);
  }
  /** Chỗ tay (đơn vị thân) thành chỗ trên màn hình 0..1. */
  khung(x, y, truot) { const q = [x, y].map((v, i) => { let d = v - this.tam[i]; const n = VT.nua[i]; if (truot && Math.abs(d) > n) { this.tam[i] = kep(this.tam[i] + (Math.abs(d) - n) * Math.sign(d), VT.tam[i] - VT.truot, VT.tam[i] + VT.truot); d = v - this.tam[i]; } return kep(0.5 + d / n / 2); }); return q; }
  chot(u) { let l = this.vet.filter((q) => u - q[0] >= VT.chot[0] && u - q[0] <= VT.chot[1]); if (!l.length) l = this.vet.filter((q) => q[0] < u).slice(-2); if (!l.length) return null; const [x, y] = this.khung(giuaDay(l.map((q) => q[1])), giuaDay(l.map((q) => q[2])), false); this.lan++; this.luc = u; return (this.phat = { x, y, luc: giuaDay(l.map((q) => q[0])), cham: u }); }
  ra(ban, ho) { return { cam: this.cam, x: this.m?.x ?? 0.5, y: this.m?.y ?? 0.5, vuon: !!ban, phat: ban ?? this.phat, lan: this.lan, luc: this.luc, sung: this.sung, ho, san: this.san != null }; }
}

/** Ai là ai: giữ đúng thứ tự người khi máy trả danh sách lộn xộn. Ghép theo chỗ đứng gần nhất. */
export class XepNguoi {
  constructor(n) { this.cho = Array.from({ length: n }, () => null); }
  xem(ds, t) {
    const con = ds.map((p) => ({ p, x: giua(p.diem, HONG)[0], lan: p.lan })), ra = this.cho.map(() => null);
    if (con.some((c) => c.lan != null)) { for (const c of con) if (c.lan < ra.length) ra[c.lan] = c.p; return ra; }
    const cap = []; this.cho.forEach((q, i) => { if (q && t - q.t < 2) con.forEach((c) => cap.push([Math.abs(c.x - q.x), i, c])); }); cap.sort((a, b) => a[0] - b[0]);
    const xong = new Set(); for (const [d, i, c] of cap) if (d < 0.2 && !ra[i] && !xong.has(c)) { ra[i] = c.p; xong.add(c); this.cho[i] = { x: c.x, t }; }
    // người mới: bạn đứng bên trái màn hình (bên phải hình gốc) nhận số nhỏ hơn
    for (const c of con.filter((c) => !xong.has(c)).sort((a, b) => b.x - a.x)) { const i = this.cho.findIndex((q, j) => !ra[j] && (!q || t - q.t >= 2)); if (i < 0) break; ra[i] = c.p; this.cho[i] = { x: c.x, t }; }
    return ra;
  }
}

/** Camera đã tự lật gương thì máy gọi nhầm tay trái thành tay phải. Lật lại cho đúng người thật. */
const DOI = [0, 4, 5, 6, 1, 2, 3, 8, 7, 10, 9, ...Array.from({ length: 22 }, (_, i) => (i % 2 ? 10 + i : 12 + i))];
export const latNguoc = (p) => ({ lan: p.lan, diem: DOI.map((k) => [1 - p.diem[k][0], ...p.diem[k].slice(1)]), khop: DOI.map((k) => [-p.khop[k][0], ...p.khop[k].slice(1)]) });
