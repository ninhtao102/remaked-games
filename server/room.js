import { randomUUID } from 'node:crypto';

import { playable } from '../shared/roster.js';

const MAX_PADS = 8, FX = new Set(['hit', 'point', 'charm', 'win']);
const num = (v) => (Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0);
const count = (v) => (Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);

/** Nét vẽ từ điện thoại: x, y nối đuôi nhau, một nghìn là cạnh ngắn của bảng vẽ. */
const net = (l) => (Array.isArray(l) ? l.slice(0, 160).map((v) => (Number.isFinite(v) ? Math.max(-9999, Math.min(9999, Math.round(v))) : 0)) : []);

/** Một phòng duy nhất trong nhà: nhiều tay cầm, một hoặc vài màn hình. */
export class Room {
  /** heroes: hàm trả về mã các nhân vật đang được chơi. */
  constructor(heroes = () => playable()) { this.heroes = heroes; this.pads = new Map(); this.hosts = new Set(); this.layout = { kind: 'stick', a: 'CHỌN', b: 'NHẢY' }; }

  connect(send) { return { send, token: randomUUID(), pad: null, host: false }; }

  disconnect(conn) {
    this.hosts.delete(conn);
    if (conn.pad && conn.pad.conn === conn) { conn.pad.conn = null; conn.pad.leftAt = Date.now(); this.announce(); }
  }

  list() { return [...this.pads.values()].map(({ id, name, animal, conn }) => ({ id, name, animal, online: !!conn })); }
  toHosts(o) { for (const h of this.hosts) h.send(o); }
  announce() { this.toHosts({ t: 'pads', pads: this.list() }); }

  freeAnimal(want, self) {
    const taken = new Set([...this.pads.values()].filter((p) => p !== self && p.conn).map((p) => p.animal));
    const all = this.heroes(); if (all.includes(want) && !taken.has(want)) return want;
    return all.find((a) => !taken.has(a)) ?? all[0];
  }

  message(conn, m) {
    if (!m || typeof m !== 'object') return;
    switch (m.t) {
      case 'host':
        conn.host = true; this.hosts.add(conn);
        conn.send({ t: 'pads', pads: this.list() });
        break;
      case 'hello': {
        const id = String(m.id ?? '').slice(0, 40);
        if (!id) return;
        let pad = this.pads.get(id);
        if (!pad) {
          if (this.pads.size >= MAX_PADS) {
            const gone = [...this.pads.values()].filter((p) => !p.conn).sort((a, b) => a.leftAt - b.leftAt)[0];
            if (!gone) { conn.send({ t: 'full' }); return; }
            this.pads.delete(gone.id);
          }
          pad = { id }; this.pads.set(id, pad);
        }
        if (conn.pad && conn.pad !== pad && conn.pad.conn === conn) conn.pad.conn = null;
        pad.conn = conn; conn.pad = pad;
        pad.name = String(m.name ?? '').replace(/[<>&"'`]/g, '').trim().slice(0, 12) || 'Bạn nhỏ';
        pad.animal = this.freeAnimal(m.animal, pad);
        conn.send({ t: 'welcome', animal: pad.animal, name: pad.name, layout: this.layout });
        this.announce();
        break;
      }
      case 'in':
        if (conn.pad) this.toHosts({ t: 'in', id: conn.pad.id, x: num(m.x), y: num(m.y), a: !!m.a, b: !!m.b, an: count(m.an), bn: count(m.bn), ...(m.v == null ? {} : { v: count(m.v), g: count(m.g) % 360, vt: Math.min(400, count(m.vt)), q: Number.isFinite(m.q) ? Math.max(0, m.q) : 0 }), ...(m.n == null ? {} : { n: count(m.n), p: net(m.p), h: !!m.h }) }); // v: đã vuốt mấy cái (trò nhảy), g: hướng, vt: vuốt cách đây mấy mili giây, q: đã xoay mấy vòng. n: nét vẽ thứ mấy (trò âm phủ), p: các điểm của nét, h: đã nhấc tay
        break;
      case 'menu':
        if (conn.pad) this.toHosts({ t: 'menu', id: conn.pad.id });
        break;
      case 'layout':
        if (!conn.host || typeof m.layout !== 'object') return;
        this.layout = m.layout;
        for (const p of this.pads.values()) p.conn?.send({ t: 'layout', layout: m.layout });
        break;
      case 'color': // màu của bạn này trên màn hình lớn, để tay cầm tô cùng màu
        if (conn.host && /^#[0-9a-f]{6}$/i.test(m.color)) this.pads.get(m.id)?.conn?.send({ t: 'color', color: m.color });
        break;
      case 'tim': // số chỗ ngồi và số tim của riêng bạn này, hiện trên tay cầm (Baby Mango). Trò một nút: con 1 là còn bấm được
        if (conn.host) this.pads.get(m.id)?.conn?.send({ t: 'tim', so: Math.min(4, count(m.so)), con: Math.min(9, count(m.con)), loai: !!m.loai, ...(m.diem == null ? {} : { diem: count(m.diem) }) }); // diem: điểm đang có (trò bắn sổ)
        break;
      case 'ping': // đo độ trễ: màn hình lớn gửi, tay cầm trả lại ngay, để trò bấm giờ trừ phần đi đường
        if (conn.host) this.pads.get(m.id)?.conn?.send({ t: 'ping', k: count(m.k) });
        break;
      case 'pong':
        if (conn.pad) this.toHosts({ t: 'pong', id: conn.pad.id, k: count(m.k) });
        break;
      case 'buzz':
        if (conn.host) this.pads.get(m.id)?.conn?.send({ t: 'buzz', ms: Math.min(600, count(m.ms)), ...(FX.has(m.fx) ? { fx: m.fx, text: String(m.text ?? '').slice(0, 24) } : {}) });
        break;
    }
  }
}
