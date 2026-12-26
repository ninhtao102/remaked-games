// Người giữ camera. Sảnh giữ, game chạy trong khung con mượn lại, nên đổi game hay về sảnh không phải mở camera lần nữa (docs/15-dieu-khien-va-giong-doc.md).
// Mở thẳng một game thì trang game đó tự giữ. Hình chỉ đọc trên máy này, không gửi, không lưu.
import { Mat } from './mat.js';

/** Bao nhiêu giây không thấy ai thì tự tắt. */
export const VANG = 300;
export class Cam {
  constructor() {
    this.goc = performance.timeOrigin; this.nghe = null; this.nho = null; this.gia = new URLSearchParams(location.search).has('gia'); this.nguoiGia = null; this.thay = performance.now();
    this.mat = new Mat({ dang: (ds, t, ti) => { if (ds.length) this.thay = performance.now(); this.nghe?.dang(ds, t, ti); }, loi: (e) => { const g = this.nghe; this.dong(); g?.loi(e); this.doi?.(); } });
    setInterval(() => { if (!this.on) return; if (document.hidden) { this.thay = performance.now(); return; } if (performance.now() - this.thay > VANG * 1000) { const g = this.nghe; this.dong(); g?.loi({ vang: true }); this.doi?.(); } }, 2000); addEventListener('pagehide', () => this.dong());
  }
  get on() { return !!this.mat.song; }
  async mo(o) { this.thay = performance.now(); await this.mat.mo(o); this.doi?.(); }
  dong() { this.nho = null; this.mat.dong(); if (this.nguoiGia) { clearInterval(this.nguoiGia.dem); this.nguoiGia = null; } this.doi?.(); }
}
/** Camera dùng chung của trang này. */
export function layCam() { let w = window; try { if (parent !== window && parent.__cam) w = parent; } catch { /* khung ngoài không phải nhà mình */ } return (w.__cam ??= new Cam()); }
export const muonCam = () => { try { return parent !== window && !!parent.__cam; } catch { return false; } };
