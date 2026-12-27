import { WHO, PCOLORS, nameOf, face } from './who.js';
import { sfx, duck, music } from './audio.js';
import { shake } from './fx.js';
import { icon, medal, crown } from './icons.js';
import { juice, spark, boing } from './juice.js';
import { openSettings } from './caidat.js';
import { CAU, noi } from './doc.js';

const root = document.querySelector('#ui');
if (root && !root.hidden) juice({ sfx, stars: false }); // sảnh tự gắn riêng
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));

/** Bộ điều phối giao diện của một game: menu, đếm ngược, kết quả, tạm dừng. */
export class UI {
  constructor(input, stage) {
    this.input = input; this.stage = stage; this.menu = null; this.waiters = []; this.paused = false;
    input.onMenu = () => this.pause();
    this.canPause = false;
  }
  /** Hẹn giờ theo thời gian game, nên tạm dừng cũng đứng lại. */
  sleep(s) { return new Promise((done) => this.waiters.push({ s, done })); }
  update(dt) {
    if (!this.paused) for (const w of [...this.waiters]) { w.s -= dt; if (w.s <= 0) { this.waiters.splice(this.waiters.indexOf(w), 1); w.done(); } }
    const m = this.menu; if (!m) return; if (!this.input.players.some((p) => p.navDir)) m.stuck = false;
    for (const p of this.input.players) {
      if (p.nav) m.move(p.nav);
      if (p.aHit && performance.now() > m.ready) { m.choose(m.i); return; }
      if (p.bHit && m.back && performance.now() > m.ready) { sfx('back'); m.choose(-1); return; }
    }
  }
  /** options: [{art,icon,title,text,color,off,doc}], `off` là chưa chọn được, `doc` là câu đọc lên nếu khác chữ trên màn hình. Trả về vị trí được chọn, -1 là quay lại. Không có art thì thành nút dài. */
  choose({ title, sub = '', options, dense = false, back = true, start = 0, keys = true, doc = title, khoa = 250 }) {
    return new Promise((done) => {
      const s = el(`<div class="screen"><h1 class="title">${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}<div class="opts ${dense ? 'dense' : ''}">${options.map((o, i) => `<button class="gb opt quiet ${o.art ? '' : 'bar'} ${o.off ? 'khoa' : ''}" style="--c:${o.color ?? 'var(--la)'};--i:${i}">${o.art ? `<div class="art">${o.art}</div>` : icon(o.icon)}<strong>${o.title}</strong>${o.text ? `<span>${o.text}</span>` : ''}<b class="key">A</b></button>`).join('')}</div>${keys ? `<p class="keys"><span>Cần để chọn</span><span><b class="key">A</b>đồng ý</span>${back ? '<span><b class="key b">B</b>quay lại</span>' : ''}</p>` : ''}</div>`);
      root.append(s); sfx('open'); const btns = [...s.querySelectorAll('.opt')], prev = this.menu, cau = (o) => o?.doc ?? o?.title; if (this.lai?.on) { const h = this.lai.dongNhac(back); if (keys) s.querySelector('.keys').replaceChildren(h); }
      const menu = this.menu = { i: start, back, ready: performance.now() + khoa, /* khoa: chưa nhận nút trong bấy nhiêu ms */ el: () => btns[menu.i],
        paint: () => btns.forEach((b, i) => b.classList.toggle('sel', i === menu.i)),
        move: (d) => {
          const top = (b) => b.offsetTop, cur = btns[menu.i]; let n = menu.i;
          if (d === 'left') n = Math.max(0, n - 1); if (d === 'right') n = Math.min(btns.length - 1, n + 1);
          if (d === 'up' || d === 'down') { const c = btns.map((b, i) => ({ i, dy: top(b) - top(cur), dx: Math.abs(b.offsetLeft - cur.offsetLeft) })).filter((o) => (d === 'up' ? o.dy < -5 : o.dy > 5)).sort((a, b) => Math.abs(a.dy) - Math.abs(b.dy) || a.dx - b.dx)[0]; if (c) n = c.i; }
          if (n !== menu.i) { menu.i = n; sfx('move'); menu.paint(); noi(cau(options[n]), { cho: 0.18, ngay: true }); } else if (!menu.stuck) { menu.stuck = true; sfx('edge'); shake(cur, 5); } // hết đường: kêu một lần cho tới khi thả cần
        },
        choose: (i) => { if (options[i]?.off) { sfx('edge'); shake(btns[i], 6); menu.ready = performance.now() + 250; return; } if (i >= 0) { sfx('ok'); spark(btns[i], 16); } s.remove(); this.menu = prev; done(i); } };
      btns.forEach((b, i) => { b.onclick = () => menu.choose(i); /* chuột nằm yên mà menu hiện ra ngay dưới thì không tính */ b.onpointermove = (e) => { if ((e.movementX || e.movementY) && menu.i !== i) { sfx('move'); noi(cau(options[i]), { cho: 0.25, ngay: true }); } menu.i = i; menu.paint(); }; });
      menu.paint(); noi([].concat(doc, cau(options[menu.i])), { cho: 0.2, ngay: true });
    });
  }
  banner(text, secs = 1, small = false) { const b = el(`<div class="banner ${small ? 'small' : ''}">${text}</div>`); root.append(b); this.sleep(secs).then(() => b.remove()); return b; }
  async countdown() { for (const [n, c] of [['3', 'ba'], ['2', 'hai'], ['1', 'mot']]) { noi(CAU[c]); sfx('count'); sfx('drum', { vol: 0.6 }); this.banner(n, 0.7); await this.sleep(0.75); } noi(CAU.di); sfx('go'); sfx('drum'); this.banner('ĐI!', 0.7); }
  /** Bảng điểm trên cùng khi đang chơi. `goal`: mốc thắng, để vẽ vạch tiến độ. `teams`: [{name,color}] thì gộp theo phe, mỗi người cần có `team`. */
  chips(list, { goal = 0, teams = null } = {}) {
    this.hud?.remove(); const pod = (p, i) => `<span class="pod" data-i="${i}" style="--c:${p.color}">${face(p.animal)}</span>`, last = [];
    const h = this.hud = el(teams ? `<div class="hud doi">${teams.map((t, k) => `<div class="chip" style="--c:${t.color}"><span class="ca">${list.map((p, i) => (p.team === k ? pod(p, i) : '')).join('')}</span><b>0</b><i class="moc"></i>${crown}</div>`).join('')}</div>`
      : `<div class="hud ${list.length > 6 ? 'dong' : ''}">${list.map((p, i) => `<div class="chip" style="--c:${p.color}">${pod(p, i)}<b>0</b><i class="moc"></i>${crown}</div>`).join('')}</div>`); root.append(h);
    const ch = [...h.children], pods = list.map((_, i) => h.querySelector(`.pod[data-i="${i}"]`)), at = (i) => (teams ? list[i].team : i);
    let king = null; const lead = () => { const m = Math.max(...last.map((v) => v ?? 0)), top = ch.map((_, k) => k).filter((k) => m > 0 && last[k] === m); ch.forEach((c, k) => c.classList.toggle('dau', top.includes(k))); if (top.length === 1 && top[0] !== king) { if (king != null) { sfx('crown', { vol: 0.8 }); boing(ch[top[0]]); } king = top[0]; } };
    return { set: (i, v, out = false) => {
      const k = at(i); pods[i].classList.toggle('out', out); if (!teams) ch[k].classList.toggle('out', out); if (last[k] === v) return; const up = last[k] != null && v > last[k]; last[k] = v; ch[k].querySelector('b').textContent = v; if (goal) ch[k].style.setProperty('--v', Math.min(1, v / goal)); if (up) boing(ch[k]); lead();
    }, remove: () => { h.remove(); if (this.hud === h) this.hud = null; } };
  }
  clock() { const c = el('<div class="clock"></div>'); root.append(c); return { set: (s) => { const t = String(Math.max(0, Math.ceil(s))); if (c.textContent !== t) { c.textContent = t; if (s <= 10) boing(c); c.classList.toggle('gap', s <= 3); } }, remove: () => c.remove() }; }
  /** Màn kết quả: bục trao giải bên trái, bảng xếp hạng bên phải (docs/10-bang-xep-hang.md).
      rows đã xếp hạng: [{ p: {name, animal, color, bot, team}, place, value }], value là số hoặc chữ (giờ đua). teams: [{name,color,value}] khi đấu theo phe. */
  async results({ title, doc = title, rows, unit = 'điểm', teams = null, world, stars = 0, options = [{ icon: 'play', title: 'Tiếp tục' }] }) {
    const { openPodium } = await import('./podium.js'), win = teams ? rows.filter((r) => r.place === 1) : rows.slice(0, 3);
    const pod = openPodium(this.stage, { who: win.map((r) => ({ ...r.p, place: r.place })), team: !!teams, world });
    const max = Math.max(1, ...rows.map((r) => (typeof r.value === 'number' ? r.value : 0))), num = (v) => (typeof v === 'number' ? `<b data-to="${v}">0</b><small${unit.startsWith('<svg') ? ' class="hinh"' : ''}>${unit}</small>` : `<b>${esc(v)}</b>`);
    const N = teams ? 2 : rows.length, late = (i) => (0.35 + (N - 1 - i) * Math.min(0.28, 1.5 / N)).toFixed(2);
    const line = (r, i) => `<li class="hang h${Math.min(r.place, 4)}" style="--c:${r.p.color};--d:${late(i)}s;--v:${typeof r.value === 'number' ? r.value / max : 1}">${medal(r.place)}<span class="pod">${face(r.p.animal)}</span><span class="ten"><strong>${esc(r.p.name)}</strong>${r.p.bot ? '<em>máy</em>' : ''}<i class="moc"></i></span><span class="diem">${num(r.value)}</span></li>`;
    const flock = (t, k) => { const l = rows.filter((r) => r.p.team === k), pl = l[0].place; return `<li class="hang phe h${pl}" style="--c:${t.color};--d:${late(pl - 1)}s;--o:${pl}">${medal(pl)}<span class="ten"><strong>${esc(t.name)}</strong><span class="ca">${l.map((r) => `<span class="ban"><span class="pod">${face(r.p.animal)}</span>${esc(r.p.name)}</span>`).join('')}</span></span><span class="diem">${num(t.value)}</span></li>`; };
    const p = this.choose({ title, doc, options, back: false, keys: false }), s = root.lastElementChild; s.classList.add('ketqua'); s.querySelector('.opts').classList.add('dense');
    s.querySelector('.title').after(el(`<section class="bang" style="--n:${N}"><h2><span>${teams ? 'Hai phe' : 'Bảng xếp hạng'}</span></h2><ol>${teams ? teams.map(flock).join('') : rows.map(line).join('')}</ol>${stars ? `<p class="thuong"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 7l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 39l31-4z" fill="#ffc93a" stroke="#2b2118" stroke-width="7" stroke-linejoin="round"/></svg>+${stars} sao cho sảnh</p>` : ''}</section>`));
    this.menu.ready = performance.now() + 2200; // chờ thả đủ ba bạn xuống bục, bấm vội không bị trôi mất
    for (const li of s.querySelectorAll('.hang')) { const b = li.querySelector('[data-to]'); if (!b) continue; const to = Number(b.dataset.to), from = performance.now() + parseFloat(li.style.getPropertyValue('--d')) * 1000 + 180, run = (t) => { if (!b.isConnected) return; const k = Math.min(1, Math.max(0, (t - from) / 700)); b.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(run); }; requestAnimationFrame(run); setTimeout(() => { b.textContent = to; }, from + 900 - performance.now()); }
    // hàng nào trượt vào thì kêu một nốt, càng lên hạng càng cao; số chạy thì lách tách
    const rowsEl = [...s.querySelectorAll('.hang')], cue = (sec, f) => setTimeout(() => { if (s.isConnected && !document.hidden) f(); }, sec * 1000), D = rowsEl.map((li) => parseFloat(li.style.getPropertyValue('--d'))), sorted = [...D].sort((a, b) => a - b);
    sorted.forEach((d, k) => { cue(d, () => sfx('row', { rate: 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][k] / 12) })); for (let q = 1; q < 7; q++) cue(d + 0.18 + q * 0.09, () => sfx('tally')); }); if (stars) cue(sorted.at(-1) + 1, () => sfx('stars'));
    const i = await p; pod.close(); return i;
  }
  /** Bảng Cài đặt. Đang mở mà gọi nữa thì đóng lại. */
  async settings() { if (this.menu?.settings) { sfx('back'); this.menu.close(); return; } await openSettings(this, root); }
  async pause() {
    if (this.menu?.settings || (!this.canPause && !this.paused && this.menu)) { this.settings(); return; } // ở menu và màn kết quả thì mở Cài đặt
    if (!this.canPause || this.paused) return;
    this.paused = this.stage.paused = true; duck(true); sfx('back'); let i = 0;
    for (;;) {
      i = await this.choose({ title: 'Nghỉ chút nha', doc: CAU.tamDung, options: [{ icon: 'play', title: 'Chơi tiếp', color: 'var(--la)' }, { icon: 'cog', title: 'Cài đặt', color: 'var(--tim)' }, { icon: 'retry', title: 'Chơi lại từ đầu', color: 'var(--lam)' }, { icon: 'home', title: 'Về sảnh', color: 'var(--do)' }], back: true, start: i, khoa: 900 }); // đang bấm dồn dập (bắn, đẩy) mà có người tạm dừng thì cú bấm đó không được tính là Chơi tiếp
      if (i !== 1) break; duck(false); await this.settings(); duck(true); // nghe đúng mức thật khi đang chỉnh
    }
    if (i === 2) location.reload(); else if (i === 3) goHome();
    this.paused = this.stage.paused = false; duck(false);
  }
}
export function goHome() { music(null); if (parent !== window) parent.postMessage({ t: 'home' }, location.origin); else location.href = '/'; }
export function addStars(n) { localStorage.setItem('stars', String(Number(localStorage.getItem('stars') || 0) + n)); }

/** Người thật cộng thêm máy cho đủ số lượng. */
export function lineup(input, total) {
  const humans = input.players.filter((p) => p.online), used = new Set(humans.map((p) => p.animal)), pool = [...WHO].sort(() => Math.random() - 0.5), idx = new Set(humans.map((p) => p.idx)), out = [...humans];
  for (let i = 0; out.length < total; i++) {
    let n = 0; while (idx.has(n)) n++; idx.add(n);
    const animal = pool.find((a) => !used.has(a)) ?? pool[i % pool.length]; used.add(animal);
    out.push({ bot: true, key: 'bot' + i, idx: n, name: nameOf(animal), animal, color: PCOLORS[n % 8], x: 0, y: 0, a: false, b: false, aHit: false, bHit: false, aUp: false, bUp: false, aTaps: 0, bTaps: 0 });
  }
  return out;
}
export function rankBy(list, score) {
  const s = list.map((p, i) => ({ p, v: score(p, i) })).sort((a, b) => b.v - a.v);
  s.forEach((r, i) => { r.place = i && s[i - 1].v === r.v ? s[i - 1].place : i + 1; }); return s;
}
