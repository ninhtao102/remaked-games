// Bảng vẽ của trò âm phủ: cả màn điện thoại là giấy, một ngón vẽ, nhấc tay là xong (docs/games/em-be-xoai-06-len-vao-am-phu.md).
import { nenVe, netVe } from '../shared/art/bang-ve.js';

/** buoc: hai điểm liền nhau cách ít nhất bấy nhiêu phần nghìn cạnh ngắn. nhieu: nhiều điểm hơn mức này thì bỏ bớt một nửa. mep: chừa hai mép màn bấy nhiêu điểm ảnh, kẻo iPhone tưởng là vuốt lùi trang. */
const V = { buoc: 14, nhieu: 78, mep: 20 };
/** Gom điểm của một nét, đơn vị phần nghìn cạnh ngắn. Nét dài mấy cũng gửi gọn trong một gói. Tách riêng cho dễ thử. */
export class MotNet {
  constructor() { this.p = []; this.buoc = V.buoc; }
  them(x, y, cuoi = false) { const n = this.p.length, a = this.p[n - 1]; if (a && Math.hypot(x - a[0], y - a[1]) < (cuoi ? 3 : this.buoc)) return false; this.p.push([Math.round(x), Math.round(y)]); if (this.p.length > V.nhieu) { this.p = this.p.filter((_, i) => i % 2 === 0 || i === this.p.length - 1); this.buoc *= 2; } return true; }
}
/** el: chỗ đặt bảng. gui(điểm nối đuôi nhau, đã nhấc tay chưa, là nét mới): gửi lên màn hình lớn. */
export function taoBangVe(el, { gui }) {
  const nen = document.createElement('canvas'), tren = document.createElement('canvas'), c = tren.getContext('2d'); el.append(nen, tren); let bat = false, so = 0, cho = true, id = null, net = null, khung = null, W = 0, H = 0, S = 1, trang = 'trong', luc = 0, chup = 0, ban = true;
  const doi = (k) => { trang = k; luc = performance.now(); ban = true; }, vua = () => { const r = el.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!r.width) return; [W, H] = [r.width, r.height]; S = Math.min(W, H); for (const e of [nen, tren]) { e.width = Math.round(W * d); e.height = Math.round(H * d); } const q = nen.getContext('2d'); q.setTransform(d, 0, 0, d, 0, 0); c.setTransform(d, 0, 0, d, 0, 0); nenVe(q, W, H, so); ban = true; };
  /** Chỉ vẽ lại khi có gì đổi; lúc chờ thì vòng tròn thở nhè nhẹ, khoảng 20 hình một giây. */
  const ve = (now) => {
    if (!bat) return; khung = requestAnimationFrame(ve); if (trang === 'sai' && now - luc > 750) { net = null; doi('trong'); } if (!ban && !(trang === 'sai' || now - chup > 50)) return; if (!ban && trang === 'dung') return; ban = false; chup = now; c.clearRect(0, 0, W, H); if (!cho) netVe(c, W, H, { so, trang, tay: false, t: now / 1000, k: (now - luc) / 500, p: (net?.p ?? []).map(([x, y]) => [x * S / 1000 / W, y * S / 1000 / H]) });
  };
  const diem = (e) => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) / S * 1000, (e.clientY - r.top) / S * 1000]; }, gon = () => net.p.flat();
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); if (id != null || cho || e.clientX < V.mep || e.clientX > innerWidth - V.mep) return; id = e.pointerId; try { el.setPointerCapture(id); } catch { /* ngón tay đã nhấc */ } net = new MotNet(); net.them(...diem(e)); doi('ve'); gui(gon(), false, true); });
  el.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; let co = false; for (const q of e.getCoalescedEvents?.() ?? []) co = net.them(...diem(q)) || co; co = net.them(...diem(e)) || co; if (co) { ban = true; gui(gon(), false); } });
  const nhac = (e) => { if (id == null || (e && e.pointerId !== id)) return; id = null; if (e?.type === 'pointerup') net.them(...diem(e), true); gui(gon(), true); if (net.p.length < 3) { net = null; doi('trong'); } else doi('ve'); };
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(ev, nhac); new ResizeObserver(() => { if (bat) vua(); }).observe(el);
  return {
    bat(on) { if (on !== bat) { bat = on; el.hidden = !on; net = null; id = null; cancelAnimationFrame(khung); if (on) { doi('trong'); khung = requestAnimationFrame(ve); } } if (on) vua(); },
    tha() { nhac(); },
    /** Màn hình lớn báo: s là số chỗ ngồi (0 là lượt sau mới chơi), con: 0 vẽ được, 1 đúng rồi, 2 chưa đúng, 3 chưa vào hoặc đã hết trận nên bảng để trống. Đang đặt tay thì không đụng vào nét đang vẽ. */
    bao(s, con) { cho = !s || con === 3; if (s && s - 1 !== so) { so = s - 1; vua(); } ban = true; if (cho && id == null && net) { net = null; doi('trong'); } if (id != null || cho) return; if (con === 1) { if (net) doi('dung'); } else if (con === 2) { if (net) doi('sai'); } else if (trang === 'dung' || (trang === 've' && performance.now() - luc > 900)) { net = null; doi('trong'); } },
  };
}
