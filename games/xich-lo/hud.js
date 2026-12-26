// Bảng nhỏ trên từng màn đua: hạng, vòng, giờ, món đồ, bản đồ nhỏ. Vẽ bằng HTML, chữ to nhỏ theo khung của mỗi người.
import { esc } from '/shared/ui.js';
import { face } from '/shared/who.js';
import { icon } from '/shared/icons.js';
import { calm } from '/shared/fx.js';
import { ITEMS, clockText } from './luat.js';

const root = document.querySelector('#ui'), el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
export const pic = (id) => `/shared/anh/do-${id}.webp`;
export const shot = (id) => `/shared/anh/duong-${id}.webp`;
const pop = (e, k = 1.35) => { if (!calm()) e.animate([{ scale: k }, { scale: 1 }], { duration: 320, easing: 'cubic-bezier(.2,1.8,.4,1)' }); };

export class Hud {
  constructor({ race, people, rects, eyes }) {
    this.race = race; this.people = people; this.eyes = eyes; this.n = race.n; const one = rects.length === 1;
    this.root = el(`<div class="xl ${['', 'mot', 'hai', 'ba', 'bon'][rects.length]}"></div>`); root.append(this.root);
    this.boxes = eyes.map((w, k) => {
      const [x, y, W, H] = rects[k], p = people[w.car.i], b = el(`<section class="xl-man" style="left:${x * 100}%;top:${y * 100}%;width:${W * 100}%;height:${H * 100}%;--c:${p.color}"><i class="xl-gio-lua"></i><div class="xl-do"><img alt="" hidden><b class="key ${p.vd ? 'gio' : ''}">${p.vd ? icon('vandong') : 'A'}</b></div><div class="xl-vong">${icon('flag')}<b>1/${race.laps}</b></div>${one ? '<div class="xl-dong">0:00,0</div>' : ''}<div class="xl-hang"><b>1</b><small>/${race.n}</small></div>${one ? '' : `<div class="xl-ten"><span class="pod">${face(p.animal)}</span>${esc(p.name)}</div>`}<div class="xl-tin"></div></section>`);
      this.root.append(b); const q = (s) => b.querySelector(s); return { b, car: w.car, item: q('.xl-do'), img: q('img'), lap: q('.xl-vong b'), place: q('.xl-hang b'), rank: q('.xl-hang'), tin: q('.xl-tin'), clock: q('.xl-dong'), wind: q('.xl-gio-lua'), was: {}, spin: 0 };
    });
    // bản đồ nhỏ
    this.map = el('<canvas class="xl-map" width="420" height="420"></canvas>'); this.root.append(this.map); this.cx = this.map.getContext('2d'); this.faces = people.map((p) => { const i = new Image(); i.src = face(p.animal).match(/src="([^"]+)/)[1]; return i; }); this.drawTrack();
    // cột thứ hạng: một người thì ở mép trái, ba người thì ở ô trống
    if (one || rects.length === 3) { this.col = el(`<ol class="xl-cot">${people.map((p) => `<li style="--c:${p.color}"><span class="pod">${face(p.animal)}</span>${one ? '' : `<b>${esc(p.name)}</b>`}</li>`).join('')}</ol>`); this.root.append(this.col); this.li = [...this.col.children]; this.li.forEach((e, i) => { if (!people[i].bot) e.classList.add('minh'); }); }
    for (const id of [...ITEMS, 'gio']) new Image().src = pic(id);
  }
  drawTrack() {
    const s = this.race.track.s, xs = s.map((q) => q.x), zs = s.map((q) => q.z), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...zs), d = Math.max(...zs), k = 330 / Math.max(b - a, d - c), S = 420; this.at = (x, z) => [S / 2 + (x - (a + b) / 2) * k, S / 2 + (z - (c + d) / 2) * k];
    const o = this.bg = Object.assign(document.createElement('canvas'), { width: S, height: S }), g = o.getContext('2d'), path = () => { g.beginPath(); s.forEach((q, i) => { const [x, y] = this.at(q.x, q.z); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); }; g.lineJoin = 'round'; for (const [w, col] of [[30, '#2b2118'], [20, '#fff6e2'], [12, '#ffd97a']]) { path(); g.lineWidth = w; g.strokeStyle = col; g.stroke(); }
    const q = s[0], [x, y] = this.at(q.x, q.z); g.save(); g.translate(x, y); g.rotate(Math.atan2(q.tz, q.tx)); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#2b2118' : '#fff'; g.fillRect(-6 + j * 6, -15 + i * 5, 6, 5); } g.restore();
  }
  update(dt) {
    const r = this.race;
    for (const h of this.boxes) {
      const c = h.car, w = h.was, set = (k, v, f) => { if (w[k] !== v) { const old = w[k]; w[k] = v; f(v, old); } };
      set('place', c.place, (v) => { h.place.textContent = v; h.rank.dataset.h = Math.min(v, 4); pop(h.rank); }); set('lap', Math.min(r.laps, Math.max(1, c.lap)), (v) => { h.lap.textContent = `${v}/${r.laps}`; pop(h.lap.parentElement); });
      if (h.clock) h.clock.textContent = clockText(c.done ?? Math.max(0, r.t)); if (c.rolling > 0) { h.spin += dt; const k = r.items[Math.floor(h.spin * 14) % r.items.length]; set('item', '?' + k, () => { h.img.src = pic(k); h.img.hidden = false; h.item.classList.add('quay'); h.item.classList.remove('co'); }); } else set('item', c.item, (v) => { h.img.hidden = !v; h.item.classList.remove('quay'); h.item.classList.toggle('co', !!v); if (v) { h.img.src = pic(v); pop(h.item, 1.5); } });
      set('gio', c.boost > 0 || c.kite > 0, (v) => h.wind.classList.toggle('on', v)); set('xong', c.done != null, (v) => h.b.classList.toggle('xong', v));
    }
    if (this.li) r.cars.forEach((c, i) => { const e = this.li[i]; if (e.p !== c.place) { e.p = c.place; e.style.setProperty('--k', c.place - 1); } });
    const g = this.cx; g.clearRect(0, 0, 420, 420); g.drawImage(this.bg, 0, 0); for (const c of [...r.order].reverse().sort((a, b) => (a.bot ? 0 : 1) - (b.bot ? 0 : 1))) { const p = r.track.at(c.d), [x, y] = this.at(p.x, p.z), col = this.people[c.i].color; g.beginPath(); g.arc(x, y, c.bot ? 10 : 23, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = c.bot ? 3.5 : 5; g.strokeStyle = '#2b2118'; g.stroke(); const im = this.faces[c.i]; if (!c.bot && im.complete && im.naturalWidth) g.drawImage(im, x - 19, y - 19, 38, 38); }
  }
  /** Chữ hiện giữa màn của một người. */
  say(car, text, { color = '#ffd640', big = false, secs = 1.3 } = {}) { const h = this.boxes.find((q) => q.car === car); if (!h) return; const e = el(`<b class="${big ? 'to' : ''}" style="color:${color}">${text}</b>`); h.tin.replaceChildren(e); setTimeout(() => e.remove(), secs * 1000); }
  finish(car) { const h = this.boxes.find((q) => q.car === car); if (h) this.say(car, car.place === 1 ? 'VỀ NHẤT!' : `Về thứ ${car.place}!`, { big: true, secs: 60, color: ['#ffd640', '#e6eef6', '#ffb98a'][car.place - 1] ?? '#ffffff' }); }
  close() { this.root.remove(); }
}
