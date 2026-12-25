// Hiệu ứng nhỏ vẽ bằng HTML, dùng chung cho màn hình lớn và tay cầm (docs/11-am-thanh-hieu-ung.md). Vòng sáng 3D nằm ở stage.js.
import { OPT } from './who.js';

export const SMALL = OPT['fx.small'] !== false;
export const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const TINT = ['#ffd640', '#ffffff', '#ff7ab0', '#6fd0ff', '#8fe06a', '#ff7a5a'];
/** Chữ bay lên rồi tan, ví dụ +1 hay tên bùa. x, y tính bằng điểm ảnh. */
export function floatText(x, y, text, color = '#ffd640', big = 1) {
  if (!SMALL || calm()) return; const e = document.createElement('b'); e.className = 'bay'; e.textContent = text; e.style.cssText = `left:${x}px;top:${y}px;color:color-mix(in srgb,${color},#fff 30%);font-size:${Math.round(38 * big)}px`; document.body.append(e);
  e.animate([{ transform: 'translate(-50%,-40%) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-110%) scale(1.25)', opacity: 1, offset: 0.22 }, { transform: 'translate(-50%,-135%) scale(1)', opacity: 1, offset: 0.65 }, { transform: 'translate(-50%,-190%) scale(.85)', opacity: 0 }], { duration: 950, easing: 'ease-out', fill: 'both' }); setTimeout(() => e.remove(), 960);
}
/** Pháo giấy rơi khắp màn hình (tay cầm của người thắng). */
export function paper(n = 46) {
  if (!SMALL || calm()) return; const l = document.createElement('div'); l.className = 'sparks'; document.body.append(l);
  for (let i = 0; i < n; i++) { const q = document.createElement('i'), w = 8 + Math.random() * 9; q.style.cssText = `left:${Math.random() * 100}%;top:-30px;width:${w}px;height:${w * 1.5}px;background:${TINT[i % 6]};border-radius:2px`; l.append(q); q.animate([{ transform: 'none' }, { transform: `translate(${Math.random() * 120 - 60}px,${innerHeight + 60}px) rotate(${Math.random() * 900 - 450}deg) rotateX(${Math.random() * 900}deg)` }], { duration: 1500 + Math.random() * 1500, delay: Math.random() * 700, easing: 'cubic-bezier(.3,.2,.6,1)', fill: 'both' }); }
  setTimeout(() => l.remove(), 3900);
}
/** Lắc ngang một cái: báo hết đường, hoặc bị hạ. */
export function shake(el, px = 7) { if (!calm()) el.animate([0, -px, px, -px * 0.6, px * 0.4, 0].map((x) => ({ translate: `${x}px 0` })), { duration: 260 }); }
/** Màn khép tròn quanh (x, y) khi vào game, mở ra khi về. Xong bằng đồng hồ nên tab bị che cũng không treo. */
export async function iris(open, x = innerWidth / 2, y = innerHeight / 2) {
  document.querySelector('.iris')?.remove(); if (calm() || !SMALL) return; const e = document.createElement('i'); e.className = 'iris'; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.append(e); const D = Math.hypot(innerWidth, innerHeight) * 2.1 + 'px', a = { width: D, height: D }, b = { width: '0px', height: '0px' };
  e.animate(open ? [b, a] : [a, b], { duration: 420, easing: open ? 'cubic-bezier(.5,0,.8,.4)' : 'cubic-bezier(.2,.6,.5,1)', fill: 'both' }); await new Promise((r) => setTimeout(r, 430)); if (open) e.remove();
}
