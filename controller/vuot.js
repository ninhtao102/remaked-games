// Hai ô vuốt của trò nhảy: mỗi ngón cái một ô, cả hai cùng vuốt một hướng thì thành một cái gạt (docs/games/em-be-xoai-05-nhay-bo-bien.md).
import { DemVong, HaiNgon, gocCua } from '../games/em-be-xoai/tro/nhay-bien-luat.js';

/** ra: ngón đi khỏi chỗ đặt bấy nhiêu điểm ảnh là lúc tính nhịp. du: đi tới đây thì chốt hướng. ve: ngón về gần chỗ đặt thì gạt tiếp được, không cần nhấc lên. nho: tâm vòng xoay lấy theo bấy nhiêu giây gần nhất. */
const V = { ra: 13, du: 26, ve: 12, nho: 0.8, tam: 9 };
const MUI = [0, 45, 90, 135, 180, 225, 270, 315].map((g) => `<path data-g="${g}" transform="rotate(${g} 100 100)" d="M100 12 L114 32 H86Z"/>`).join('');

/** Một ngón: đưa chỗ chạm từng lúc vào, trả về hướng vuốt. Tách riêng cho dễ thử. */
export class MotNgon {
  dat(x, y, t) { this.o = [x, y]; this.san = true; this.luc = null; this.cu = [x, y, t]; }
  /** Trả về { goc, t } khi vừa vuốt xong một cái. */
  di(x, y, t) {
    const dx = x - this.o[0], dy = y - this.o[1], r = Math.hypot(dx, dy); let kq = null;
    if (!this.san) { if (r < V.ve) { this.san = true; this.luc = null; } } else { if (this.luc == null && r >= V.ra) this.luc = t; if (r < V.ra) this.luc = null; if (r >= V.du) { this.san = false; kq = { goc: gocCua(dx, dy), t: this.luc ?? t }; } }
    this.cu = [x, y, t]; return kq;
  }
}
/** gat(góc, cách đây mấy mili giây), xoay(tổng số vòng), mot(): chỉ có một ngón vuốt. */
export function taoVuot(el, { gat, xoay, mot }) {
  const hai = new HaiNgon(), dem = [new DemVong(), new DemVong()], o = [...el.children].map((e, k) => { e.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true"><circle class="v1" cx="100" cy="100" r="96"/><circle class="v2" cx="100" cy="100" r="88"/>${MUI}</svg><i></i>`; return { k, e, i: e.querySelector('i'), svg: e.querySelector('svg'), n: new MotNgon(), id: null, vet: [], sang: 0, cho: 0 }; }); let bat = false;
  const nay = (q, goc) => { const g = (Math.round(goc / 45) * 45) % 360; for (const p of q.svg.querySelectorAll('path')) p.classList.toggle('sang', +p.dataset.g === g); clearTimeout(q.sang); q.sang = setTimeout(() => q.svg.querySelectorAll('.sang').forEach((p) => p.classList.remove('sang')), 260); };
  const thaNgon = (q) => { q.id = null; q.vet = []; dem[q.k].a = null; q.i.style.transform = ''; q.svg.style.translate = ''; };
  for (const q of o) {
    q.e.addEventListener('pointerdown', (e) => { e.preventDefault(); if (q.id != null) return; q.id = e.pointerId; q.e.setPointerCapture(q.id); q.n.dat(e.clientX, e.clientY, e.timeStamp / 1000); const r = q.e.getBoundingClientRect(); q.svg.style.translate = `${e.clientX - r.left - r.width / 2}px ${e.clientY - r.top - r.height / 2}px`; q.goc = [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]; q.i.style.transform = `translate(${q.goc[0]}px,${q.goc[1]}px)`; });
    q.e.addEventListener('pointermove', (e) => {
      if (e.pointerId !== q.id) return; const t = e.timeStamp / 1000, x = e.clientX, y = e.clientY, dx = x - q.n.o[0], dy = y - q.n.o[1], R = 62, d = Math.hypot(dx, dy), s = d > R ? R / d : 1; q.i.style.transform = `translate(${q.goc[0] + dx * s}px,${q.goc[1] + dy * s}px)`;
      const kq = q.n.di(x, y, t); if (kq) { nay(q, kq.goc); clearTimeout(q.cho); const g = hai.vuot(q.k, kq.goc, kq.t); if (g) { o.forEach((p) => clearTimeout(p.cho)); gat(g.goc, Math.max(0, performance.now() - g.t * 1000)); } else q.cho = setTimeout(mot, 320); }
      // xoay: tâm là giữa vùng ngón tay vừa đi qua, nên vẽ vòng ở đâu cũng đếm được
      q.vet = q.vet.filter((p) => t - p[2] < V.nho); q.vet.push([x, y, t]); const [cx, cy] = [0, 1].map((n) => { const l = q.vet.map((p) => p[n]); return (Math.max(...l) + Math.min(...l)) / 2; }), cu = dem[q.k].vong, moi = dem[q.k].xem(x - cx, y - cy, V.tam); if (moi !== cu) xoay((dem[0].vong + dem[1].vong) / 2);
    });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) q.e.addEventListener(ev, (e) => { if (e.pointerId === q.id) thaNgon(q); });
  }
  return { bat(on) { if (on === bat) return; bat = on; el.hidden = !on; o.forEach(thaNgon); }, tha() { o.forEach(thaNgon); } };
}
