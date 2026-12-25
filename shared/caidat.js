// Bảng Cài đặt: nhạc, âm lượng nhạc, đổi bài. Dùng chung cho sảnh và mọi game (docs/12-nhac-nen.md).
import { sfx, isMuted, toggleMute, musicOn, setMusic, musicVol, setMusicVol, track, skip } from './audio.js';
import { icon } from './icons.js';
import { spark, boing } from './juice.js';
import { shake } from './fx.js';

const PAD = { kind: 'stick', a: 'CHỌN', b: 'LẠI', hint: 'Lên xuống để chọn hàng, trái phải để chỉnh' };
const TOP = 10;
/** Mở bảng trên một UI bất kỳ. Trả về khi bảng đóng. */
export function openSettings(ui, root) {
  return new Promise((done) => {
    const arrow = (d, name, label) => `<button class="gb round quiet" data-d="${d}" style="--c:var(--lam)" aria-label="${label}">${icon(name)}</button>`;
    const s = document.createElement('div'); s.className = 'screen caidat'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', 'Cài đặt');
    s.innerHTML = `<section class="bang"><h2><span>Cài đặt</span></h2>
      <div class="muc" data-k="nhac">${icon('note')}<strong>Nhạc</strong><div class="chinh"><button class="gb gat quiet" role="switch"><i></i><span class="t"></span></button></div></div>
      <div class="muc" data-k="vol">${icon('soundOn')}<strong>Âm lượng nhạc</strong><div class="chinh">${arrow(-1, 'minus', 'Nhỏ hơn')}<span class="cot">${Array.from({ length: TOP }, (_, i) => `<i data-v="${i + 1}" style="--i:${i}"></i>`).join('')}</span><b class="so"></b>${arrow(1, 'plus', 'To hơn')}</div></div>
      <div class="muc" data-k="bai">${icon('disc')}<strong>Đổi bài</strong><div class="chinh">${arrow(-1, 'prev', 'Bài trước')}<span class="bai"><b></b><small></small></span>${arrow(1, 'next', 'Bài sau')}</div></div>
      <button class="gb xong quiet" data-k="xong" style="--c:var(--la)">${icon('check')}<span class="t">Xong</span></button></section>
      <p class="keys"><span>Lên xuống chọn hàng</span><span>Trái phải để chỉnh</span><span><b class="key b">B</b>đóng</span></p>`;
    root.append(s); sfx('open');
    const $ = (q) => s.querySelector(q), rows = [...s.querySelectorAll('[data-k]')], prev = ui.menu, layout = ui.input.lastLayout; ui.input.layout(PAD);
    const on = () => musicOn() && !isMuted(), turn = (v) => { if (v && isMuted()) toggleMute(); setMusic(v); };
    const act = {
      nhac: (d) => { const v = d ? d > 0 : !on(); if (v === on()) return false; turn(v); boing($('.gat')); },
      vol: (d) => { const v = musicVol() + (d || 1); if (v < 0 || v > TOP) return false; if (d >= 0 && !on()) turn(true); setMusicVol(v); },
      bai: (d) => { const r = skip(d || 1); if (r === false) return false; if (r && !on()) turn(true); if (r) boing($('.bai')); },
      xong: (d) => (d ? false : close()),
    };
    const paint = () => {
      const t = track(), v = musicVol(), o = on(); s.classList.toggle('tat', !o);
      $('.gat').setAttribute('aria-checked', o); $('.gat').style.setProperty('--c', o ? 'var(--la)' : '#a99a86'); $('.gat .t').textContent = o ? 'Bật' : 'Tắt';
      $('.cot').querySelectorAll('i').forEach((e, i) => e.classList.toggle('day', i < v)); $('.so').textContent = v;
      $('.bai b').textContent = t ? t.name : 'Nhạc của máy'; $('.bai small').textContent = !t ? 'chưa duyệt bài nào' : t.n > 1 ? `bài ${t.i + 1} trong ${t.n}` : 'chỗ này chỉ có một bài';
      $('[data-k=bai]').classList.toggle('mo', !t || t.n < 2); for (const b of s.querySelectorAll('[data-k=bai] button')) b.disabled = !t || t.n < 2;
      rows.forEach((r, i) => r.classList.toggle('sel', i === menu.i));
    };
    const run = (k, d) => { const r = act[k](d); if (r === false) { if (!menu.stuck) { menu.stuck = true; sfx('edge'); shake(rows[menu.i], 5); } } else if (k !== 'xong') { sfx('move'); paint(); } };
    let shut = false;
    const close = () => { if (shut) return; shut = true; for (const e of ['nhac', 'muted']) removeEventListener(e, paint); s.remove(); ui.menu = prev; if (prev) prev.ready = Math.max(prev.ready, performance.now() + 250); if (layout) ui.input.layout(layout); done(); };
    const menu = ui.menu = { i: 0, back: true, settings: true, ready: performance.now() + 250, stuck: false, close,
      move: (d) => { if (d === 'left' || d === 'right') { run(rows[menu.i].dataset.k, d === 'left' ? -1 : 1); return; } const n = Math.max(0, Math.min(rows.length - 1, menu.i + (d === 'up' ? -1 : 1))); if (n !== menu.i) { menu.i = n; sfx('move'); paint(); } else if (!menu.stuck) { menu.stuck = true; sfx('edge'); shake(rows[n], 5); } },
      choose: (i) => { if (i < 0) { close(); return; } const k = rows[i].dataset.k; if (k === 'xong') { sfx('ok'); spark(rows[i], 14); } run(k, 0); } };
    rows.forEach((r, i) => { r.onpointerenter = () => { if (menu.i !== i) { menu.i = i; paint(); } }; });
    s.onclick = (e) => {
      menu.stuck = false; const row = e.target.closest('[data-k]'), b = e.target.closest('button'), bar = e.target.closest('.cot i'); if (!row) return; menu.i = rows.indexOf(row);
      if (bar) { const v = Number(bar.dataset.v); if (!on()) turn(true); setMusicVol(v); sfx('move'); paint(); } else if (b) { if (row === b) menu.choose(menu.i); else run(row.dataset.k, Number(b.dataset.d ?? 0)); }
    };
    for (const e of ['nhac', 'muted']) addEventListener(e, paint); paint();
  });
}
