import { WHO, PCOLORS, OPT, nameOf } from './who.js';
import { gamePad, canPhai } from './joycon.js';

const KEYS = {
  kb1: { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', a: 'Space', b: 'ShiftLeft', name: 'Phím 1' },
  kb2: { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', a: 'Enter', b: 'ShiftRight', name: 'Phím 2' },
};
const DEAD = 0.18;

/** Gộp điện thoại, bàn phím, gamepad thành danh sách người chơi thống nhất. */
export class Input {
  constructor({ join = true } = {}) {
    this.players = []; this.join = join; this.onJoin = null; this.onMenu = null; this.down = new Set(); this.pads = new Map(); this.lastLayout = null;
    for (const r of JSON.parse(sessionStorage.getItem('roster') || '[]')) this.add(r.key, r.name, r.animal, true);
    addEventListener('keydown', (e) => this.key(e, true));
    addEventListener('keyup', (e) => this.key(e, false));
    addEventListener('blur', () => { this.down.clear(); for (const p of this.players) if (p.key.startsWith('kb')) p.a = p.b = false; });
    this.connect(); if (OPT.mang) setInterval(() => this.send({ t: 'nhip' }), 30e3); // qua Cloudflare: đường im lặng lâu quá thì bị cắt
  }
  connect() {
    const ws = this.ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
    ws.onopen = () => { this.hong = 0; this.send({ t: 'host' }); if (this.lastLayout) this.layout(this.lastLayout); };
    ws.onmessage = (e) => this.message(JSON.parse(e.data));
    ws.onclose = () => { const n = this.hong = (this.hong ?? 0) + 1; setTimeout(() => this.connect(), OPT.mang ? Math.min(30e3, 500 * 2 ** n) : 1000); if (OPT.mang && n === 3) fetch('/api/info').then((r) => { if (r.status === 401) top.location.reload(); }).catch(() => {}); };
  }
  send(o) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify(o)); }
  layout(l) { this.lastLayout = l; this.send({ t: 'layout', layout: l }); }
  /** Rung tay cầm. fx: hit, point, charm, win; text: chữ bay trên điện thoại. */
  buzz(p, ms = 80, { fx, text } = {}) { if (p?.key?.startsWith('pad:')) this.send({ t: 'buzz', id: p.key.slice(4), ms, fx, text }); }

  /** Đo độ trễ từng điện thoại. `p.tre` là số mili giây một chiều, `p.anAt` là lúc ngón tay chạm nút A. */
  doTre() { for (const p of this.players) if (p.online && p.key.startsWith('pad:')) this.send({ t: 'ping', id: p.key.slice(4), k: Math.round(performance.now()) }); }

  message(m) {
    if (m.t === 'pads') {
      const seen = new Set();
      for (const d of m.pads) {
        const key = 'pad:' + d.id; seen.add(key);
        let p = this.find(key);
        if (!p && d.online && this.join) p = this.add(key, d.name, d.animal);
        if (p) { p.name = d.name; p.animal = d.animal; p.online = d.online; if (!d.online) { p.offAt ??= performance.now(); p.x = p.y = 0; p.a = p.b = false; } else { p.offAt = null; this.send({ t: 'color', id: d.id, color: p.color }); } }
      }
      for (const p of this.players) if (p.key.startsWith('pad:') && !seen.has(p.key)) { p.online = false; p.offAt ??= performance.now(); }
      this.save();
    } else if (m.t === 'in') {
      const p = this.find('pad:' + m.id);
      if (!p) return;
      p.x = m.x; p.y = m.y; p.a = m.a; p.b = m.b;
      if (p.an0 == null || m.an < p.an0) { p.an0 = m.an; p.bn0 = m.bn; }   // tay cầm vừa tải lại trang
      if (m.an > p.an0) p.anAt = performance.now() - (p.tre ?? 0);
      p.an += m.an - p.an0; p.bn += Math.max(0, m.bn - p.bn0); p.an0 = m.an; p.bn0 = m.bn;
      if (m.v != null) { if (p.v0 == null || m.v < p.v0) { p.v0 = m.v === 1 ? 0 : m.v; p.q0 = m.q; } if (m.v > p.v0) p.vuot = [...(p.vuot ?? []), { goc: m.g, at: performance.now() - (p.tre ?? 0) - m.vt }].slice(-6); p.vong = (p.vong ?? 0) + Math.max(0, m.q - p.q0); p.v0 = m.v; p.q0 = m.q; } // trò nhảy: hai ngón vuốt cùng một hướng
      if (m.n != null) this.net(p, m);
    } else if (m.t === 'pong') {
      const p = this.find('pad:' + m.id); if (!p) return;
      p.tres = [...(p.tres ?? []), Math.max(0, performance.now() - m.k)].slice(-7); p.tre = Math.min(150, [...p.tres].sort((a, b) => a - b)[p.tres.length >> 1] / 2);
    } else if (m.t === 'menu') this.onMenu?.(this.find('pad:' + m.id));
  }
  /** Trò âm phủ: điện thoại là bảng vẽ. `p.net` là nét đang vẽ { so, p, xong }, `p.nets` là các nét vừa nhấc tay mà trò chưa đọc. */
  net(p, m) {
    const d = []; for (let i = 0; i + 1 < m.p.length; i += 2) d.push([m.p[i] / 1000, m.p[i + 1] / 1000]); const xep = (l) => { if (l.length > 1) p.nets = [...(p.nets ?? []), l].slice(-6); }; let c = p.net;
    if (c && m.n < c.so) c = p.net = null; /* tay cầm vừa tải lại trang */ if (!c || m.n > c.so) { if (c && !c.xong) xep(c.p); /* gói tin báo nhấc tay bị gói sau đè mất */ p.net = { so: m.n, p: d, xong: m.h }; if (m.h) xep(d); } else if (!c.xong) { c.p = d; if (m.h) { c.xong = true; xep(d); } }
  }
  find(key) { return this.players.find((p) => p.key === key); }
  add(key, name, animal, quiet = false) {
    if (this.players.length >= 8) return null;
    const used = new Set(this.players.map((p) => p.animal));
    if (!WHO.includes(animal)) animal = WHO.find((a) => !used.has(a)) ?? WHO[0];
    const idxs = new Set(this.players.map((p) => p.idx));
    let idx = 0; while (idxs.has(idx)) idx++;
    const p = { key, idx, name: name ?? nameOf(animal), animal, color: PCOLORS[idx], x: 0, y: 0, a: false, b: false, an: 0, bn: 0, anSeen: 0, bnSeen: 0, online: true,
      aHit: false, bHit: false, aUp: false, bUp: false, aTaps: 0, bTaps: 0, nav: null, navT: 0, prevA: false, prevB: false };
    this.players.push(p); this.players.sort((a, b) => a.idx - b.idx);
    if (!quiet) { this.save(); this.onJoin?.(p); }
    return p;
  }
  remove(p) { this.players = this.players.filter((q) => q !== p); this.save(); }
  save() { sessionStorage.setItem('roster', JSON.stringify(this.players.map(({ key, name, animal }) => ({ key, name, animal })))); }

  key(e, on) {
    if (e.target?.matches?.('input,textarea')) return;
    if (e.code === 'Escape' && on && !e.repeat) { this.onMenu?.(null); return; }
    for (const [key, k] of Object.entries(KEYS)) {
      if (!Object.values(k).includes(e.code)) continue;
      if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
      if (e.code === 'Enter' && e.target?.matches?.('button')) return;
      if (e.repeat) return;
      on ? this.down.add(e.code) : this.down.delete(e.code);
      let p = this.find(key);
      if (!p && on && this.join) { p = this.add(key); if (!p) return; }
      if (!p) return;
      if (e.code === k.a) { p.a = on; if (on) { p.an++; p.anAt = Math.min(performance.now(), e.timeStamp || Infinity); } }
      if (e.code === k.b) { p.b = on; if (on) p.bn++; }
    }
  }
  /** Gọi đúng một lần mỗi khung hình. */
  poll() {
    for (const [key, k] of Object.entries(KEYS)) {
      const p = this.find(key); if (!p) continue;
      const d = (c) => (this.down.has(c) ? 1 : 0);
      const x = d(k.right) - d(k.left), y = d(k.up) - d(k.down), n = Math.hypot(x, y) || 1;
      p.x = x / n; p.y = y / n;
    }
    for (const g of navigator.getGamepads?.() ?? []) {
      if (!g) continue;
      const key = 'gp:' + g.index, { a, b, start, x, y } = gamePad(g);
      let p = this.find(key);
      if (!p) { if (!this.join || !(a || start)) continue; p = this.add(key, `Tay cầm ${g.index + 1}`); if (!p) continue; p.a = a; p.an++; p.start = start; continue; }
      p.x = x; p.y = y; p.can2 = canPhai(g);
      if (a && !p.a) { p.an++; p.anAt = performance.now(); } if (b && !p.b) p.bn++; if (start && !p.start) this.onMenu?.(p);
      p.a = a; p.b = b; p.start = start;
    }
    const now = performance.now();
    for (const p of this.players) {
      if (Math.hypot(p.x, p.y) < DEAD) { p.x = 0; p.y = 0; }
      p.aTaps = p.an - p.anSeen; p.bTaps = p.bn - p.bnSeen; p.anSeen = p.an; p.bnSeen = p.bn;
      p.aHit = p.aTaps > 0; p.bHit = p.bTaps > 0;
      p.aUp = !p.a && (p.prevA || p.aHit); p.bUp = !p.b && (p.prevB || p.bHit);
      p.prevA = p.a; p.prevB = p.b;
      const dir = Math.abs(p.x) > 0.55 ? (p.x > 0 ? 'right' : 'left') : Math.abs(p.y) > 0.55 ? (p.y > 0 ? 'up' : 'down') : null;
      p.nav = null;
      if (!dir) p.navDir = null;
      else if (dir !== p.navDir) { p.navDir = dir; p.nav = dir; p.navT = now + 420; }
      else if (now > p.navT) { p.nav = dir; p.navT = now + 160; }
    }
  }
}
