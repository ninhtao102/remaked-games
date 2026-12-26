// Bảng Cài đặt: nhạc, âm lượng nhạc, đổi bài; giọng đọc, âm lượng giọng, tốc độ đọc (docs/15-dieu-khien-va-giong-doc.md). Dùng chung cho sảnh và mọi game (docs/12-nhac-nen.md).
import { sfx, isMuted, toggleMute, musicOn, setMusic, musicVol, setMusicVol, track, skip } from './audio.js';
import { icon } from './icons.js';
import { spark, boing } from './juice.js';
import { shake } from './fx.js';
import { CAU, TOC, docAm, docOn, docToc, im, noi, setDoc, setDocAm, setDocToc } from './doc.js';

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
      <div class="muc" data-k="doc">${icon('soundOn')}<strong>Giọng đọc</strong><div class="chinh"><button class="gb gat quiet" role="switch"><i></i><span class="t"></span></button></div></div>
      <div class="muc" data-k="docam">${icon('soundOn')}<strong>Âm lượng giọng</strong><div class="chinh">${arrow(-1, 'minus', 'Nhỏ hơn')}<span class="cot">${Array.from({ length: TOP }, (_, i) => `<i data-v="${i + 1}" style="--i:${i}"></i>`).join('')}</span><b class="so"></b>${arrow(1, 'plus', 'To hơn')}</div></div>
      <div class="muc" data-k="doctoc">${icon('gio')}<strong>Tốc độ đọc</strong><div class="chinh">${arrow(-1, 'minus', 'Chậm hơn')}<span class="muctoc">${TOC.map((_, i) => `<i data-v="${i}"></i>`).join('')}</span><b class="chu"></b>${arrow(1, 'plus', 'Nhanh hơn')}</div></div>
      <button class="gb xong quiet" data-k="xong" style="--c:var(--la)">${icon('check')}<span class="t">Xong</span></button></section>
      <p class="keys"><span>Lên xuống chọn hàng</span><span>Trái phải để chỉnh</span><span><b class="key b">B</b>đóng</span></p>`;
    root.append(s); sfx('open');
    const $ = (q) => s.querySelector(q), rows = [...s.querySelectorAll('[data-k]')], prev = ui.menu, layout = ui.input.lastLayout; ui.input.layout(PAD);
    const on = () => musicOn() && !isMuted(), turn = (v) => { if (v && isMuted()) toggleMute(); setMusic(v); };
    const o1 = (k, q) => s.querySelector(`[data-k=${k}] ${q}`), ten = (k) => (k === 'xong' ? 'Xong' : o1(k, 'strong').textContent); let hen = 0; const thuGiong = () => { clearTimeout(hen); if (!docOn()) return; hen = setTimeout(() => noi(CAU.thu, { ngay: true }), 260); }; // chỉnh xong thì nói thử một câu
    const act = {
      nhac: (d) => { const v = d ? d > 0 : !on(); if (v === on()) return false; turn(v); boing(o1('nhac', '.gat')); },
      vol: (d) => { const v = musicVol() + (d || 1); if (v < 0 || v > TOP) return false; if (d >= 0 && !on()) turn(true); setMusicVol(v); },
      bai: (d) => { const r = skip(d || 1); if (r === false) return false; if (r && !on()) turn(true); if (r) boing($('.bai')); },
      doc: (d) => { const v = d ? d > 0 : !docOn(); if (v === docOn()) return false; setDoc(v); boing(o1('doc', '.gat')); thuGiong(); },
      docam: (d) => { const v = docAm() + (d || 1); if (v < 0 || v > TOP) return false; if (d >= 0 && !docOn()) setDoc(true); setDocAm(v); thuGiong(); },
      doctoc: (d) => { const v = docToc() + (d || 1); if (v < 0 || v >= TOC.length) return false; if (!docOn()) setDoc(true); setDocToc(v); thuGiong(); },
      xong: (d) => (d ? false : close()),
    };
    const paint = () => {
      const t = track(), v = musicVol(), o = on(); s.classList.toggle('tat', !o);
      for (const [k, b] of [['nhac', o], ['doc', docOn()]]) { const g = o1(k, '.gat'); g.setAttribute('aria-checked', b); g.style.setProperty('--c', b ? 'var(--la)' : '#a99a86'); g.querySelector('.t').textContent = b ? 'Bật' : 'Tắt'; } s.classList.toggle('imdoc', !docOn());
      for (const [k, n] of [['vol', v], ['docam', docAm()]]) { s.querySelectorAll(`[data-k=${k}] .cot i`).forEach((e, i) => e.classList.toggle('day', i < n)); o1(k, '.so').textContent = n; } s.querySelectorAll('.muctoc i').forEach((e, i) => e.classList.toggle('day', i <= docToc())); o1('doctoc', '.chu').textContent = TOC[docToc()][0];
      $('.bai b').textContent = t ? t.name : 'Nhạc của máy'; $('.bai small').textContent = !t ? 'chưa duyệt bài nào' : t.n > 1 ? `bài ${t.i + 1} trong ${t.n}` : 'chỗ này chỉ có một bài';
      $('[data-k=bai]').classList.toggle('mo', !t || t.n < 2); for (const b of s.querySelectorAll('[data-k=bai] button')) b.disabled = !t || t.n < 2;
      rows.forEach((r, i) => r.classList.toggle('sel', i === menu.i));
    };
    const run = (k, d) => { const r = act[k](d); if (r === false) { if (!menu.stuck) { menu.stuck = true; sfx('edge'); shake(rows[menu.i], 5); } } else if (k !== 'xong') { sfx('move'); paint(); } };
    let shut = false;
    const close = () => { if (shut) return; shut = true; clearTimeout(hen); im(); for (const e of ['nhac', 'muted', 'giong']) removeEventListener(e, paint); s.remove(); ui.menu = prev; if (prev) prev.ready = Math.max(prev.ready, performance.now() + 250); if (layout) ui.input.layout(layout); done(); };
    const menu = ui.menu = { i: 0, back: true, settings: true, ready: performance.now() + 250, stuck: false, close, el: () => rows[menu.i],
      move: (d) => { if (d === 'left' || d === 'right') { run(rows[menu.i].dataset.k, d === 'left' ? -1 : 1); return; } const n = Math.max(0, Math.min(rows.length - 1, menu.i + (d === 'up' ? -1 : 1))); if (n !== menu.i) { menu.i = n; sfx('move'); paint(); noi(ten(rows[n].dataset.k), { cho: 0.18, ngay: true }); } else if (!menu.stuck) { menu.stuck = true; sfx('edge'); shake(rows[n], 5); } },
      choose: (i) => { if (i < 0) { close(); return; } const k = rows[i].dataset.k; if (k === 'xong') { sfx('ok'); spark(rows[i], 14); } run(k, 0); } };
    rows.forEach((r, i) => { r.onpointermove = (e) => { if ((e.movementX || e.movementY) && menu.i !== i) { menu.i = i; paint(); } }; });
    s.onclick = (e) => {
      menu.stuck = false; const row = e.target.closest('[data-k]'), b = e.target.closest('button'), bar = e.target.closest('.cot i,.muctoc i'); if (!row) return; menu.i = rows.indexOf(row);
      if (bar && row.dataset.k !== 'vol') { const v = Number(bar.dataset.v); if (!docOn()) setDoc(true); if (row.dataset.k === 'docam') setDocAm(v); else setDocToc(v); sfx('move'); thuGiong(); } else if (bar) { const v = Number(bar.dataset.v); if (!on()) turn(true); setMusicVol(v); sfx('move'); paint(); } else if (b) { if (row === b) menu.choose(menu.i); else run(row.dataset.k, Number(b.dataset.d ?? 0)); }
    };
    for (const e of ['nhac', 'muted', 'giong']) addEventListener(e, paint); paint(); noi(['Cài đặt', ten(rows[0].dataset.k)], { cho: 0.2, ngay: true }); if (ui.lai?.on) s.querySelector('.keys').replaceChildren(ui.lai.dongNhac());
  });
}
