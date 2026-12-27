// Camera thành tay cầm: mỗi làn đứng là một bạn, mỗi hình camera đổi ra cần gạt hoặc nút bấm mà game đang đọc (docs/14-van-dong.md).
import { Mat } from './mat.js';
import { layCam } from './cam.js';
import { NhomLai } from './cu-chi.js';
import { Mau, LanTrung, CoVuon, LaiVo, VungTay, BuocThat, TapTa, VeDuong, VeHinh, TaoDang, VoTay, GioTay, latNguoc } from './dong-tac.js';
import { CHO, xemCho, boTrung, lechLan, cachXa, bongThat, gomBong } from './cho-dung.js';

const nho = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* chế độ riêng tư */ } return null; };
const LOI = { NotAllowedError: 'Trình duyệt chưa được phép dùng camera. Bấm biểu tượng camera trên thanh địa chỉ để cho phép.', NotFoundError: 'Không tìm thấy camera nào.', NotReadableError: 'Camera đang bị ứng dụng khác dùng.', OverconstrainedError: 'Camera đã chọn không còn nối vào máy.' };
export const loiCamera = (e) => LOI[e?.name] ?? `Chưa mở được camera: ${e?.message ?? e}`;
export const dsCamera = async () => { try { return await Mat.danhSach(); } catch { return []; } };
export const camDaChon = (id) => nho('vd.cam', id);

export class VanDong {
  /** n: mấy bạn. xe: Xích Lô. loi: gọi khi camera đứt giữa chừng. */
  constructor({ n, xe = false, loi = () => {} }) {
    const cam = this.cam = layCam(); this.loi = loi; this.lech = (cam.goc - performance.timeOrigin) / 1000; /* sảnh giữ camera thì giờ chụp tính theo đồng hồ của sảnh */ this.lai = new NhomLai(n, 16 / 9); this.n = n; this.xe = xe; this.kieu = null; this.lat = nho('vd.lat') === '1'; this.song = false; this.ti = 16 / 9; this.luc = 0;
    this.lan = Array.from({ length: n }, (_, i) => ({ i, p: null, thay: -99, mat: -99, mau: null, moi: null, gio: new GioTay(), tay: [false, false], may: null, r: null, bong: null, dich: null, dx: 0 }));
    this.ban = this.lan.map((l, i) => ({ key: 'vd:' + i, vd: true, lan: i, idx: i, name: `Bạn ${i + 1}`, animal: null, color: '#fff', online: false, x: 0, y: 0, a: false, b: false, an: 0, bn: 0, anSeen: 0, aHit: false, bHit: false, aUp: false, bUp: false, aTaps: 0, bTaps: 0, nav: null, navDir: null, huong: 0, lam: 'yen', ga: false, tan: false, the: 'buong', day: 0, daySeen: 0, dayHit: false, nem: 0, demNem: 0, vuot: [], vong: 0, nam: false }));
  }
  get mat() { return this.cam.mat; }
  /** Người giả đang đứng trước camera, để thử: gia.the[i] = { tay, tan, quay, vang… }. */
  get gia() { return this.cam.nguoiGia; }
  async mo() {
    const cam = this.cam; cam.nghe = { ai: this, dang: (ds, t, ti) => this.nhan(ds, t + this.lech, ti), loi: (e) => { this.dong(true); this.loi(e); } }; let canvas;
    if (cam.gia) { const { NguoiGia } = await import('./nguoi-gia.js'), g = cam.nguoiGia ??= { g: new NguoiGia(), the: [] }; g.the = Array.from({ length: this.n }, (_, i) => g.the[i] ?? {}); g.ve = () => g.g.ve(g.the.map((q, i) => (q.vang ? null : { x: (i - (this.n - 1) / 2) * (this.n === 2 ? 1.6 : 0.82), xa: this.n > 1 || this.xe ? 3.4 : 3, cao: [1.2, 1.32, 1.08, 1.4][i], ao: ['#3d6fb0', '#c8443a', '#3f9a55', '#e0a030'][i], ...q })).filter(Boolean)); g.ve(); clearInterval(g.dem); g.dem = setInterval(() => g.ve(), 33); canvas = g.g.canvas; }
    try { await cam.mo({ id: canvas ? undefined : camDaChon() || undefined, canvas, nguoi: this.n, lan: true, may: 'CPU', moHinh: this.n > 2 ? 'lite' : 'full' }); this.song = cam.nghe?.ai === this && cam.on; } catch (e) { this.dong(); throw e; }
  }
  /** Thôi nghe camera mà không tắt nó, để màn khác mượn tiếp. */
  tha() { this.song = false; if (this.cam.nghe?.ai === this) this.cam.nghe = null; this.lan.forEach((l) => { l.p = null; l.thay = -99; }); this.ban.forEach((b) => { b.online = false; b.x = b.y = 0; }); }
  /** Tắt hẳn camera. `roi`: camera đã tắt rồi. */
  dong(roi = false) { this.tha(); if (!roi) this.cam.dong(); }
  /** Camera tự lật gương làm trái thành phải: đổi lại rồi nhớ luôn cho lần sau. */
  doiLat() { this.lat = !this.lat; nho('vd.lat', this.lat ? '1' : '0'); this.lan.forEach((l) => { l.mau = l.moi = null; }); }
  /** Đọc động tác theo trò nào: trung | na | xe | nem | buoc | ta | ve | hinh | dang | vo, null là chỉ xem dáng, không gạt gì vào menu. Trò có nhiều vai thì đưa một dãy, mỗi làn một kiểu. */
  dung(kieu) {
    // trò chỉ cần vài bạn: các bạn nghỉ bước ra hết thì thôi đọc làn của họ, xem poll()
    this.kieu = kieu; const co = Array.isArray(kieu) ? this.lan.map((l) => l.i).filter((i) => kieu[i]) : []; this.chon = co.length && co.length < this.n ? co : null; this.mat.chon(null);
    this.lan.forEach((l, i) => { l.kieu = Array.isArray(kieu) ? kieu[i] ?? null : kieu; const K = { trung: LanTrung, na: CoVuon, xe: LaiVo, nem: VungTay, buoc: BuocThat, ta: TapTa, ve: VeDuong, vo: VoTay }[l.kieu], K6 = { hinh: VeHinh, dang: TaoDang }[l.kieu]; l.may = K6 ? new K6(this.ti) : K ? new K(l.mau, this.ti) : null; l.r = null; }); this.ban.forEach((b) => { b.x = b.y = b.nem = b.demNem = 0; b.lam = 'yen'; b.a = b.b = b.ga = b.tan = false; b.dem = b.demDay = b.vong = 0; b.vuot = []; b.nam = false; b.net = null; b.nets = []; b.goc = null; b.ngam = null; b.vo = []; }); }
  /** Trò âm phủ, kiểu vẽ hình: bỏ nét đang vẽ của làn này để vẽ nét mới. */
  xoaNet(lan) { const L = this.lan[lan]; if (L?.kieu === 'hinh') L.may?.moi(); this.ban[lan].net = null; }
  /** Trò nhảy: tới phần XOAY thì bật đếm vòng, hết thì tắt. */
  xoay(on) { this.lan.forEach((L) => L.may?.xoay?.(on)); }
  nhan(ds, t, ti) {
    this.ti = ti; this.luc = t; const l = Array(this.n).fill(null); for (const p of ds) { const q = this.lat ? { ...latNguoc(p), lan: this.n - 1 - p.lan } : p; if (q.lan != null && q.lan < this.n) l[q.lan] = q; }
    boTrung(l).forEach((p, i) => {
      const L = this.lan[i], b = this.ban[i]; L.p = p; if (!p) return; this.lai.xem(i, p, t, ti, L.mau?.chan); if (t - L.thay > 0.6) L.tu = t; L.thay = t; L.tay = L.gio.xem(p); L.dich = bongThat(p, ti); if (L.moi) L.moi.them(p, ti); if (!L.may) return; const r = L.r = L.may.xem(p, t);
      if (L.kieu === 'trung') { b.x = r.x; b.y = r.y; b.huong = r.huong; b.lam = r.lam; } else if (L.kieu === 'na') { b.a = r.vuon; if (r.vuon) { b.an++; b.anAt = r.luc * 1000; } }
      else if (L.kieu === 'nem') { if (r.lan > b.demNem) { b.demNem = r.lan; b.nemCho = r.ben; } } else if (L.kieu === 'buoc') { b.x = r.x; b.y = r.y; } else if (L.kieu === 'ta') { if (r.keo) b.tap = r.keo; } else if (L.kieu === 've') { b.x = r.x; b.y = r.y; b.nam = r.nam; b.vong = r.vong; if (r.ve) b.vuot = [...b.vuot, { goc: r.ve.goc, at: r.ve.luc * 1000 }].slice(-6); }
      else if (L.kieu === 'hinh') { b.net = r.but ? { p: r.p, cac: r.cac, dung: r.dung } : null; if (r.xong && r.cac.length) b.nets = [...b.nets, r.cac].slice(-4); } else if (L.kieu === 'dang') { b.goc = r.goc; b.gocLuc = t; }
      else if (L.kieu === 'vo') { b.ngam = r.cam ? { x: r.x, y: r.y, sung: r.sung } : null; if (r.vuon) b.vo = [...b.vo, { x: r.phat.x, y: r.phat.y, at: r.phat.luc * 1000 }].slice(-4); }
      else { b.x = r.x; b.b = r.drift; b.ga = r.ga; b.tan = r.tan; b.the = r.the; b.lam = r.x ? (r.x < 0 ? 'trai' : 'phai') : r.ga ? 'chay' : 'yen'; if (r.an > b.dem) { b.dem = r.an; b.an++; } if (r.day > b.demDay) { b.demDay = r.day; b.day++; } }
    });
  }
  /** Gọi mỗi khung hình của game, giống Input.poll. */
  poll() {
    const now = performance.now() / 1000; if (this.chon && !this.mat.chi && this.lan.every((L) => this.chon.includes(L.i) || now - L.thay > 1.5)) this.mat.chon(this.lat ? this.chon.map((i) => this.n - 1 - i) : this.chon); this.lan.forEach((L, i) => {
      const b = this.ban[i], vang = now - L.thay > (L.kieu === 'ta' ? CHO.matNam : CHO.mat); if (vang) { b.x = b.y = 0; b.lam = 'yen'; b.b = b.ga = false; b.net = null; b.goc = null; b.ngam = null; L.p = null; } b.online = this.song && !vang && (b.online || now - (L.tu ?? now) > 0.3); b.aTaps = b.an - b.anSeen; b.anSeen = b.an; b.aHit = b.aTaps > 0; b.nem = b.nemCho ?? 0; b.nemCho = 0; b.dayHit = b.day > b.daySeen; b.daySeen = b.day;
    });
  }
  /** Bóng người đi mượt theo hình camera. */
  bong(dt) { for (const L of this.lan) { if (!L.p) { if (performance.now() / 1000 - L.thay > 0.5) L.bong = null; } else if (L.dich) L.bong = gomBong(L.bong, L.dich, 1 - Math.exp(-16 * dt)); } }

  /** Hai bạn đứng đủ xa nhau tới đâu, 1 là đủ. Chỉ xét ở Xích Lô và các kiểu phải dang tay (xa). */
  cach() { return this.xe || this.xa ? cachXa(this.lan[0]?.p, this.lan[1]?.p, this.ti) : 1; }

  /** Một nhịp của màn vào chỗ. Trả về { lan: để vẽ, du: mấy bạn đã vào chỗ, cach }. */
  vaoCho(dt) {
    this.bong(dt); const now = performance.now() / 1000, cach = this.cach();
    const lan = this.lan.map((L, i) => {
      if (L.p) L.mat = now; const vang = now - L.mat; if (vang > 3) { L.mau = L.moi = null; } const p = vang < 0.5 ? L.p ?? L.cuoi : null; if (L.p) L.cuoi = L.p; let tt = xemCho(p, i, this.n, this.ti, { xe: this.xe, roi: !!L.mau }), giu = 0; if (tt === 'duoc' && cach < 1) tt = 'sat';
      if (tt === 'duoc') { if (L.mau) tt = 'du'; else { if (!L.moi) { L.moi = new Mau(); L.gocT = now; } giu = Math.min(1, L.moi.n / CHO.mau); if (giu >= 1) { L.mau = L.moi; L.moi = null; tt = 'du'; } else tt = 'giu'; } } else if (!L.mau) L.moi = null;
      L.tt = L.bong ? tt : 'trong'; return { tt: L.tt, giu, dx: p ? lechLan(p, i, this.n) * 1160 : 0, k: L.bong?.k, s: L.bong?.s, dy: L.bong?.dy ?? 0 };
    });
    return { lan, du: lan.filter((l) => l.tt === 'du').length, cach };
  }
}
