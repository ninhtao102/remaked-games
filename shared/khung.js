// Khung 1280 x 720 dùng chung cho Baby Mango và các màn vận động: lớp vẽ phẳng phủ lên cảnh 3D, và ống kính khớp đúng khung đó.
// Màn hình không đúng 16:9 thì khung nằm giữa, phần dư vẫn thấy cảnh và nền tràn ra.
import { W, H } from './art/bang-tay-du.js';

export class Khung {
  constructor() {
    this.c = document.createElement('canvas'); this.c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1'; document.querySelector('#view').after(this.c); this.x = this.c.getContext('2d'); this.f = null; this.yen = false;
    const vua = () => { const w = innerWidth, h = innerHeight, r = Math.min(devicePixelRatio, 1.6); this.k = Math.min(w / W, h / H); this.x0 = (w - W * this.k) / 2; this.y0 = (h - H * this.k) / 2; this.r = r; this.c.width = Math.round(w * r); this.c.height = Math.round(h * r); this.yen = false; }; addEventListener('resize', vua); vua();
  }
  /** Đổi lớp vẽ. `f(c)` trả về false thì để yên hình đó tới khi gọi `moi()`. */
  dat(f) { this.f = f; this.yen = false; this.t0 = performance.now(); if (!f) { this.x.setTransform(1, 0, 0, 1, 0, 0); this.x.clearRect(0, 0, this.c.width, this.c.height); } }
  moi() { this.yen = false; }
  ve() { if (!this.f || this.yen) return; const c = this.x; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.c.width, this.c.height); const q = this.k * this.r; c.setTransform(q, 0, 0, q, this.x0 * this.r, this.y0 * this.r); this.yen = this.f(c) === false; }
  /** Cho ống kính nhìn đúng khung 16:9, lệch (dx, dy) điểm trong khung, phần dư của màn hình thấy thêm cảnh. */
  ong(cam, dx = 0, dy = 0) { const mx = this.x0 / this.k, my = this.y0 / this.k; cam.setViewOffset(W, H, dx - mx, dy - my, W + mx * 2, H + my * 2); }
  /** Ô trong khung, đổi ra điểm trên màn hình cho setViewport (gốc ở góc dưới bên trái). */
  o({ x, y, w, h }) { const k = this.k; return [this.x0 + x * k, innerHeight - this.y0 - (y + h) * k, w * k, h * k]; }
}
