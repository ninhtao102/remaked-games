// Cảm giác bấm nút: tiếng, nảy, bắn sao. Dùng chung cho sảnh, game, tay cầm, admin (docs/09-nut-bam.md).
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const TINT = ['#ffd640', '#ffffff', '#ff7ab0', '#6fd0ff', '#8fe06a'];
const STAR = 'polygon(50% 0,63% 34%,100% 38%,72% 61%,81% 98%,50% 77%,19% 98%,28% 61%,0 38%,37% 34%)';
/** Bắn sao quanh mép một nút. */
export function spark(el, n = 12) {
  if (calm()) return; const r = el.getBoundingClientRect(); if (!r.width) return;
  const layer = document.createElement('div'); layer.className = 'sparks'; (el.closest('dialog') ?? document.body).append(layer); let last;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.4, d = 34 + Math.random() * 40, s = 10 + Math.random() * 13, q = document.createElement('i');
    q.style.cssText = `left:${r.left + r.width * (0.5 + Math.cos(a) * 0.46) - s / 2}px;top:${r.top + r.height * (0.5 + Math.sin(a) * 0.42) - s / 2}px;width:${s}px;height:${s}px;background:${TINT[i % TINT.length]};clip-path:${i % 3 ? STAR : 'circle(38%)'}`; layer.append(q);
    last = q.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(1) rotate(${a * 60}deg)`, opacity: 1, offset: 0.6 }, { transform: `translate(${Math.cos(a) * d * 1.25}px,${Math.sin(a) * d * 1.25 + 18}px) scale(0) rotate(${a * 120}deg)`, opacity: 0.6 }], { duration: 480 + Math.random() * 160, easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'forwards' });
  }
  setTimeout(() => layer.remove(), 700); return last;
}
/** Nảy phồng một cái như thạch. Dùng scale riêng nên không đụng vào transform của nút. */
export function boing(el) { if (!calm()) el.animate([{ scale: '1' }, { scale: '1.1 .9' }, { scale: '.95 1.07' }, { scale: '1.03 .98' }, { scale: '1' }], { duration: 380, easing: 'ease-out' }); }
/** Gắn cho mọi nút .gb trong trang, kể cả nút sinh ra sau. */
export function juice({ sfx, stars = true } = {}) {
  let over = null; const btn = (e) => e.target.closest?.('.gb:not(:disabled)');
  document.addEventListener('pointerover', (e) => { const b = btn(e); if (b === over) return; over = b; if (b && e.pointerType === 'mouse' && !b.classList.contains('quiet')) sfx?.('hover'); });
  document.addEventListener('pointerdown', (e) => { if (btn(e)) sfx?.('tap'); });
  document.addEventListener('click', (e) => { const b = btn(e); if (!b) return; if (stars) spark(b, b.classList.contains('sm') ? 7 : 12); if (b.isConnected) boing(b); }, true);
}
