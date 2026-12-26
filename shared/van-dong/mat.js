// Mắt của game: mở camera, đưa từng hình sang luồng nhận dáng, trả về khớp xương kèm giờ chụp. Hình không rời khỏi máy và không được lưu.
import { oRong } from './cho-dung.js';
const TI = 16 / 9;
/** Làn thứ i của n làn, [mép trái, bề rộng] trong hình gốc. Làn 0 là bạn đứng bên trái màn hình, tức bên phải hình gốc. Làn chồm sang nhau một chút. */
export const lanCua = (i, n) => { const w = Math.min(1, 1 / n * 1.25), g = 1 - (i + 0.5) / n; return [Math.min(1 - w, Math.max(0, g - w / 2)), w]; };

export class Mat {
  constructor({ dang, loi }) { this.dang = dang; this.loi = loi; this.video = Object.assign(document.createElement('video'), { muted: true, playsInline: true }); this.so = { fps: 0, mat: 0, tre: 0, rong: 0, cao: 0 }; this.gio = []; this.cuoi = 0; }
  static async danhSach() { return (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput').map((d) => ({ id: d.deviceId, ten: d.label || 'Camera' })); }
  /** canvas: nguồn hình giả để thử, không có thì mở camera thật. Đang mở sẵn đúng camera đó thì dùng tiếp, chỉ đổi cách chia làn: đổi game không phải mở lại. */
  async mo({ id, canvas, nguoi = 1, lan = false, moHinh = 'full', may = 'GPU' }) {
    const nguon = canvas ?? id ?? null, tiep = this.song && nguon === this.nguon; if (!tiep) this.dong(); this.cau = { nguoi, lan, moHinh }; const lan1 = this.luot = (this.luot ?? 0) + 1; this.gom = null; this.sau = null; this.ban = true; this.chi = null;
    if (!tiep) {
      const s = canvas ? canvas.captureStream(30) : await navigator.mediaDevices.getUserMedia({ audio: false, video: { ...(id ? { deviceId: { exact: id } } : {}), width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } });
      if (lan1 !== this.luot) { s.getTracks().forEach((t) => t.stop()); return; }
      this.luong = s; this.nguon = nguon; s.getTracks()[0].onended = () => { this.dong(); this.loi('Camera vừa bị ngắt'); }; this.video.srcObject = s; await this.video.play(); if (lan1 !== this.luot) return;
    }
    // mỗi làn một luồng riêng: một bộ nhận dáng nhìn cả khung chỉ thấy được hai người (thử 26/12). Luồng nào hợp thì giữ lại, thiếu mới mở thêm
    const loai = `${moHinh} ${may} ${lan ? 1 : nguoi}`, can = lan ? nguoi : 1, co = (this.tho ?? []).filter((w) => w.loai === loai).slice(0, can); for (const w of this.tho ?? []) if (!co.includes(w)) w.terminate(); this.tho = co;
    const nhom = [...co, ...await Promise.all(Array.from({ length: can - co.length }, () => new Promise((ok, hong) => {
      const w = new Worker('/shared/van-dong/may.js', { type: 'module' }); w.loai = loai; w.onerror = (e) => hong(new Error(e.message || 'Không chạy được bộ nhận dáng'));
      w.onmessage = ({ data: d }) => { if (d.k === 'xong') ok(w); if (d.k === 'loi') hong(new Error(d.loi)); }; w.postMessage({ k: 'mo', nguoi: lan ? 1 : nguoi, moHinh, may });
    })))];
    if (lan1 !== this.luot) { nhom.slice(co.length).forEach((w) => w.terminate()); return; } this.tho = nhom; nhom.forEach((w) => { w.onmessage = ({ data: d }) => { if (d.l === this.luot) this.nhan(d); }; }); this.ban = false; this.cho();
  }
  /** Camera còn đang chạy. */
  get song() { return this.luong?.getVideoTracks()[0]?.readyState === 'live'; }
  /** Chỉ đọc các làn này, null là đọc hết. */
  chon(l) { this.chi = l; }
  cho() { const l = this.luot; this.video.requestVideoFrameCallback((now, m) => { if (l !== this.luot || !this.luong) return; this.cho(); this.gui(m.captureTime ?? now); }); }
  async gui(chup) {
    // đang bận thì nhớ hình mới nhất, xong là đọc ngay. Bỏ hẳn hình đó thì máy hơi chậm một chút đã tụt còn nửa số hình (anh đứng thử 26/12)
    if (this.ban) { this.sau = chup; return; } this.ban = true; this.sau = null; const v = this.video, W = this.so.rong = v.videoWidth, H = this.so.cao = v.videoHeight, { nguoi, lan } = this.cau, l = this.luot; if (!W) { this.ban = false; return; }
    try {
      const chi = lan && this.chi, so = chi || Array.from({ length: lan ? nguoi : 1 }, (_, i) => i), lans = lan ? so.map((i) => (chi ? oRong(i, nguoi, chi) : lanCua(i, nguoi))) : null, anh = await Promise.all(lans ? lans.map(([x, w]) => createImageBitmap(v, x * W, 0, w * W, H)) : [createImageBitmap(v)]);
      if (l !== this.luot) { anh.forEach((a) => a.close()); return; } this.cuoi = Math.max(this.cuoi + 1, Math.round(chup)); this.gom = { con: anh.length, ds: [], mat: 0, chup, luc: performance.now() }; anh.forEach((a, k) => this.tho[so[k]].postMessage({ k: 'hinh', l, anh: a, lan: lans?.[k], so: so[k], t: this.cuoi }, [a]));
    } catch { this.ban = false; }
  }
  nhan(d) {
    const g = this.gom; if (!g) return; if (d.k === 'loi') this.loi(d.loi); else g.ds.push(...d.nguoi); if (--g.con > 0) return; this.gom = null; this.ban = false;
    const now = performance.now(); g.mat = now - g.luc; this.gio.push(now); while (now - this.gio[0] > 2000) this.gio.shift();
    const s = this.so, em = (a, b) => (a ? a + (b - a) * 0.1 : b); s.fps = this.gio.length / 2; s.mat = em(s.mat, g.mat); s.tre = em(s.tre, now - g.chup); this.dang(g.ds, g.chup / 1000, this.ti); if (this.sau != null && this.luong) this.gui(this.sau);
  }
  get ti() { return (this.so.rong || 16) / (this.so.cao || 9) || TI; }
  dong() { this.luot = (this.luot ?? 0) + 1; this.luong?.getTracks().forEach((t) => t.stop()); this.luong = null; this.nguon = undefined; this.video.srcObject = null; this.tho?.forEach?.((w) => w.terminate()); this.tho = null; this.gom = null; this.sau = null; this.gio = []; }
}
