// Mắt của game: mở camera, đưa từng hình sang luồng nhận dáng, trả về khớp xương kèm giờ chụp. Hình không rời khỏi máy và không được lưu.
const TI = 16 / 9;
/** Làn thứ i của n làn, [mép trái, bề rộng] trong hình gốc. Làn 0 là bạn đứng bên trái màn hình, tức bên phải hình gốc. Làn chồm sang nhau một chút. */
export const lanCua = (i, n) => { const w = Math.min(1, 1 / n * 1.25), g = 1 - (i + 0.5) / n; return [Math.min(1 - w, Math.max(0, g - w / 2)), w]; };

export class Mat {
  constructor({ dang, loi }) { this.dang = dang; this.loi = loi; this.video = Object.assign(document.createElement('video'), { muted: true, playsInline: true }); this.so = { fps: 0, mat: 0, tre: 0, rong: 0, cao: 0 }; this.gio = []; this.cuoi = 0; }
  static async danhSach() { return (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput').map((d) => ({ id: d.deviceId, ten: d.label || 'Camera' })); }
  /** canvas: nguồn hình giả để thử, không có thì mở camera thật. */
  async mo({ id, canvas, nguoi = 1, lan = false, moHinh = 'full', may = 'GPU' }) {
    this.dong(); this.cau = { nguoi, lan, moHinh }; const lan1 = ++this.luot || (this.luot = 1);
    const s = canvas ? canvas.captureStream(30) : await navigator.mediaDevices.getUserMedia({ audio: false, video: { ...(id ? { deviceId: { exact: id } } : {}), width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } });
    if (lan1 !== this.luot) { s.getTracks().forEach((t) => t.stop()); return; }
    this.luong = s; s.getTracks()[0].onended = () => { this.dong(); this.loi('Camera vừa bị ngắt'); }; this.video.srcObject = s; await this.video.play();
    // mỗi làn một luồng riêng: một bộ nhận dáng nhìn cả khung chỉ thấy được hai người (thử 26/12)
    const nhom = this.tho = await Promise.all(Array.from({ length: lan ? nguoi : 1 }, () => new Promise((ok, hong) => {
      const w = new Worker('/shared/van-dong/may.js', { type: 'module' }); w.onerror = (e) => hong(new Error(e.message || 'Không chạy được bộ nhận dáng'));
      w.onmessage = ({ data: d }) => { if (d.k === 'xong') ok(w); if (d.k === 'loi') hong(new Error(d.loi)); }; w.postMessage({ k: 'mo', nguoi: lan ? 1 : nguoi, moHinh, may });
    })));
    if (lan1 !== this.luot) { nhom.forEach((w) => w.terminate()); return; } nhom.forEach((w) => { w.onmessage = ({ data: d }) => this.nhan(d); }); this.ban = false; this.cho();
  }
  cho() { const l = this.luot; this.video.requestVideoFrameCallback((now, m) => { if (l !== this.luot || !this.luong) return; this.cho(); this.gui(m.captureTime ?? now); }); }
  async gui(chup) {
    if (this.ban) return; this.ban = true; const v = this.video, W = this.so.rong = v.videoWidth, H = this.so.cao = v.videoHeight, { nguoi, lan } = this.cau, l = this.luot; if (!W) { this.ban = false; return; }
    try {
      const lans = lan ? Array.from({ length: nguoi }, (_, i) => lanCua(i, nguoi)) : null, anh = await Promise.all(lans ? lans.map(([x, w]) => createImageBitmap(v, x * W, 0, w * W, H)) : [createImageBitmap(v)]);
      if (l !== this.luot) { anh.forEach((a) => a.close()); return; } this.cuoi = Math.max(this.cuoi + 1, Math.round(chup)); this.gom = { con: anh.length, ds: [], mat: 0, chup, luc: performance.now() }; anh.forEach((a, i) => this.tho[i].postMessage({ k: 'hinh', anh: a, lan: lans?.[i], so: i, t: this.cuoi }, [a]));
    } catch { this.ban = false; }
  }
  nhan(d) {
    const g = this.gom; if (!g) return; if (d.k === 'loi') this.loi(d.loi); else g.ds.push(...d.nguoi); if (--g.con > 0) return; this.gom = null; this.ban = false;
    const now = performance.now(); g.mat = now - g.luc; this.gio.push(now); while (now - this.gio[0] > 2000) this.gio.shift();
    const s = this.so, em = (a, b) => (a ? a + (b - a) * 0.1 : b); s.fps = this.gio.length / 2; s.mat = em(s.mat, g.mat); s.tre = em(s.tre, now - g.chup); this.dang(g.ds, g.chup / 1000, this.ti);
  }
  get ti() { return (this.so.rong || 16) / (this.so.cao || 9) || TI; }
  dong() { this.luot = (this.luot ?? 0) + 1; this.luong?.getTracks().forEach((t) => t.stop()); this.luong = null; this.video.srcObject = null; this.tho?.forEach?.((w) => w.terminate()); this.tho = null; this.gom = null; this.gio = []; }
}
