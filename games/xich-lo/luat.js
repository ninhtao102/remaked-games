// Luật đua của Xích Lô Thần Tốc (docs/games/xich-lo.md). Không dùng three, chạy thử được bằng node.
// Xe nằm trong hệ toạ độ của đường: `d` là quãng đã đi (cộng dồn qua các vòng, âm khi còn đứng sau vạch),
// `off` lệch phải so với tim đường, `ang` góc mũi xe so với hướng đường (dương là quay phải). Nhờ vậy xe không bao giờ lạc sang nhánh cầu vượt.

export const LAPS = 3;
export const CUP = [10, 8, 6, 5, 4, 3, 2, 1];
/** Ba mức. v: tốc độ tối đa, assist: hỗ trợ lái, bot: máy giỏi cỡ nào (0..1), turn: tay lái (rad/giây). */
export const LEVELS = {
  de: { name: 'Dễ', v: 18.5, assist: 0.75, bot: 0.12, turn: 2 },
  vua: { name: 'Vừa', v: 22.5, assist: 0.12, bot: 0.6, turn: 2.2 },
  nhanh: { name: 'Nhanh', v: 27, assist: 0.05, bot: 0.85, turn: 2.45 },
};
export const ITEMS = ['ot', 'mit', 'bun', 'ong', 'non', 'may', 'dieu'];
export const DRIFT = { at: [0.55, 1.2, 2], boost: [0.6, 1.1, 1.8] }; // giữ bao lâu thì tia đổi màu, thả ra được tăng tốc mấy giây
export const TIME = { ot: 1.5, non: 8, may: 3, dieu: 4, roll: 0.9, gift: 2.6, spin: 1.05, safe: 1.6, bun: 26, mit: 7, ong: 7 };
export const EDGE = 0.62; // tâm xe ra khỏi mép đường được bấy nhiêu; xa hơn là cây, hàng rào, vực
const HALF = 0.72, LONG = 1.75; // nửa bề ngang và chiều dài xe khi va nhau

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export function seeded(s) { return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Tỉ lệ ra đồ theo hạng. Xe đầu không bao giờ có đồ mạnh (mít, ong, mây, diều); diều chỉ dành cho xe chót. */
export function weights(place, n) {
  if (place === 1) return { ot: 2, bun: 4, non: 4 }; if (place === n) return { ot: 2, ong: 2, may: 3, dieu: 4 };
  const r = (place - 1) / Math.max(1, n - 1);
  if (r < 0.4) return { ot: 3, bun: 2.5, non: 2, mit: 3 }; if (r < 0.8) return { ot: 3, mit: 3, ong: 3, non: 1 }; return { ot: 3, mit: 1, ong: 3, may: 3 };
}
export function roll(place, n, rnd, allowed = ITEMS) {
  const w = Object.entries(weights(place, n)).filter(([k]) => allowed.includes(k)); if (!w.length) return allowed.includes('ot') ? 'ot' : null;
  let q = rnd() * w.reduce((s, [, v]) => s + v, 0); for (const [k, v] of w) if ((q -= v) < 0) return k; return w.at(-1)[0];
}
export const slot = (track, i) => ({ d: -4.6 - i * 2.5, off: (i % 2 ? 1 : -1) * track.w * 0.21 }); // khớp ô vẽ trên mặt đường
/** Giờ đua kiểu 1:23,4. */
export const clockText = (t) => { const q = Math.floor(t * 10 + 1e-6), m = Math.floor(q / 600), s = Math.floor(q / 10) % 60; return `${m}:${String(s).padStart(2, '0')},${q % 10}`; };

export class Race {
  /** cars: [{ bot, skill }] theo thứ tự ô xuất phát. assist: null là theo mức. */
  constructor(track, { cars, level = 'vua', laps = LAPS, assist = null, items = ITEMS, rnd = Math.random }) {
    const L = LEVELS[level]; Object.assign(this, { track, L, laps, rnd, items, assist: assist ?? L.assist, t: -99, phase: 'grid', goal: laps * track.len, events: [], things: [], n: cars.length, seq: 0, wetAt: -99 });
    this.gifts = track.gifts.flatMap(({ d }) => [-0.34, -0.115, 0.115, 0.34].map((k) => ({ d, off: k * track.w, on: true, back: 0 })));
    this.cars = cars.map((c, i) => { const s = slot(track, i); return { i, bot: !!c.bot, skill: c.skill ?? L.bot, d: s.d, off: s.off, ang: 0, v: 0, h: 0, vh: 0, air: false, drift: 0, charge: 0, lv: 0, boost: 0, spin: 0, safe: 0, wet: 0, shield: 0, kite: 0, item: null, rolling: 0, grass: false, place: i + 1, lap: 0, done: null, steer: 0, slide: 0, wallT: 0, early: -9, started: false, tre: c.tre ?? 0, in: { x: 0, y: 0, b: false, a: false, ga: true }, ai: { t: 0, line: s.off, use: 1, drift: false, wob: rnd() * 6 } }; });
    this.order = [...this.cars];
  }
  emit(t, o) { this.events.push({ t, ...o }); }
  drain() { const e = this.events; this.events = []; return e; }
  go() { this.phase = 'race'; this.t = 0; for (const c of this.cars) { if (c.bot) { if (this.rnd() < 0.25 + c.skill * 0.5) this.fire(c, 0.5 + c.skill * 0.6, 'start'); } else if (c.early > -0.15) { c.started = true; this.fire(c, 1.3, 'start'); } } }
  fire(c, secs, why) { if (c.spin > 0) return; c.boost = Math.max(c.boost, secs); this.emit('boost', { i: c.i, why, secs }); }
  /** Quãng ngắn nhất tính theo vòng, từ -nửa vòng tới +nửa vòng. */
  gap(a, b) { const l = this.track.len, g = (((a - b) % l) + l) % l; return g > l / 2 ? g - l : g; }

  /** a là vừa bấm, b là đang giữ, ga: false là thôi đạp (chơi bằng vận động, đứng thẳng dậy). `tre` của xe: camera báo chậm mấy giây, trừ đi lúc tính khởi hành. */
  input(i, { x = 0, y = 0, a = false, b = false, ga = true }) { const c = this.cars[i], q = c.in; q.x = x; q.y = y; q.b = b; q.ga = ga; if (a) { q.a = this.phase === 'race'; if (!q.a) c.early = this.t - c.tre; } }

  step(dt) {
    this.t += dt; // lúc đếm ngược thì t âm, chạy dần tới 0
    for (const c of this.cars) this.move(c, dt);
    if (this.phase !== 'race') return;
    this.bump(); this.stuff(dt); this.rank();
  }

  move(c, dt) {
    const T = this.track, L = this.L, s = T.at(c.d), live = this.phase === 'race', auto = c.bot || c.done != null, u = auto ? this.brain(c, s, dt) : c.in, w2 = T.w / 2;
    for (const k of ['boost', 'spin', 'safe', 'wet', 'shield', 'kite', 'wallT']) if (c[k] > 0) { c[k] = Math.max(0, c[k] - dt); if (!c[k] && (k === 'shield' || k === 'kite')) this.emit('off', { i: c.i, kind: k }); }
    if (c.rolling > 0 && (c.rolling -= dt) <= 0) { c.rolling = 0; c.item = roll(c.place, this.n, this.rnd, this.items); if (c.item === 'may' && this.t - this.wetAt < 12) c.item = 'ong'; if (c.item && !this.items.includes(c.item)) c.item = 'ot'; this.emit('got', { i: c.i, item: c.item }); }
    if (!live) { c.steer = damp(c.steer, auto ? 0 : u.x, 9, dt); return; }
    if (u.a) { u.a = false; if (!auto && this.t - c.tre < 0.6 && !c.started) { c.started = true; this.fire(c, this.t - c.tre < 0.3 ? 1.3 : 0.8, 'start'); } else if (c.item && c.spin <= 0 && c.done == null) this.use(c); }

    const x = c.spin > 0 ? 0 : clamp(u.x, -1, 1), kite = c.kite > 0; c.steer = damp(c.steer, x, 11, dt);
    // drift
    const can = c.spin <= 0 && !c.air && !kite && c.v > L.v * 0.5 && u.y > -0.6;
    if (!c.drift && u.b && can && Math.abs(x) > 0.3) { c.drift = Math.sign(x); c.charge = 0; c.lv = 0; this.emit('drift', { i: c.i }); }
    if (c.drift) {
      if (!can || !u.b) { const lv = c.lv; c.drift = 0; c.charge = 0; c.lv = 0; if (can && lv) this.fire(c, DRIFT.boost[lv - 1], 'drift' + lv); } else { c.charge += dt * (0.8 + 0.35 * clamp(x * c.drift, 0, 1)); const lv = DRIFT.at.filter((q) => c.charge >= q).length; if (lv > c.lv) { c.lv = lv; this.emit('spark', { i: c.i, lv }); } }
    }
    c.slide = damp(c.slide, c.drift * 0.42, 6, dt);
    // lái
    const run = c.v / L.v, spd = c.v * Math.cos(c.ang) / Math.max(0.35, 1 - s.k * c.off); let turn;
    if (kite) turn = s.k * spd - c.ang * 5 - c.off * 0.35;
    else {
      const q = c.drift ? c.drift * (0.72 + 0.62 * x * c.drift) : x; turn = q * L.turn * clamp(run * 1.6, 0, 1); if (c.air) turn *= 0.25; if (c.wet > 0) turn *= 0.85;
      const as = auto ? 0 : this.assist * (c.drift ? 0.25 : 1); turn += as * (s.k * spd * 0.95 - c.ang * 2.2 - c.off * 0.09); turn -= c.ang * (c.drift ? 0.15 : 0.75);
    }
    if (c.spin > 0) turn = s.k * spd - c.ang * 4;
    c.ang = clamp(c.ang + (turn - s.k * spd) * dt, -0.95, 0.95);
    // tốc độ
    c.grass = Math.abs(c.off) > w2 - 0.25 && !c.air && !kite; let top = L.v;
    if (c.bot) top *= this.band(c); if (c.drift) top *= 0.97; else top *= 1 - 0.06 * Math.abs(x); if (c.wet > 0) top *= 0.62; if (c.done != null) top *= 0.72;
    top *= 1 - clamp(s.up, -0.3, 0.3) * 0.18; // lên dốc chậm một chút, xuống dốc nhanh một chút
    if (kite) top = L.v * 1.55; else if (c.boost > 0) top *= 1.42; else if (c.grass) top *= 0.62;
    if (c.spin > 0) top = L.v * 0.12; else if (u.y < -0.35 && !kite) top *= 1 - clamp((-u.y - 0.35) / 0.5) * 0.72;
    if (!auto && !u.ga && !kite) top = 0;
    c.v = damp(c.v, top, c.spin > 0 ? 3.2 : top < c.v ? (u.y < -0.35 ? 3.4 : 1.8) : c.boost > 0 || kite ? 5 : 1.5, dt);
    // tiến
    const od = c.d; c.d += c.v * Math.cos(c.ang) / Math.max(0.35, 1 - s.k * c.off) * dt; c.off += c.v * Math.sin(c.ang) * dt;
    const lim = w2 + EDGE; if (Math.abs(c.off) > lim) { const sd = Math.sign(c.off), out = c.ang * sd; c.off = sd * lim; if (out > 0) { if (out > 0.16 && c.wallT <= 0) { this.emit('wall', { i: c.i, hard: out }); c.wallT = 0.4; c.v *= 1 - 0.42 * Math.sin(out); } c.ang = -sd * Math.min(0.14, out * 0.35); if (c.drift && out > 0.35) { c.drift = 0; c.lv = 0; c.charge = 0; } } }
    // cao thấp: dốc nhảy, diều
    let floor = 0; const lapd = ((c.d % T.len) + T.len) % T.len;
    for (const r of T.ramps) { const q = this.gap(lapd, r.d), p = this.gap(od, r.d); if (Math.abs(c.off) < T.w * 0.31) { if (q > -3.25 && q < 3.25) floor = 1.5 * ((q + 3.25) / 6.5) ** 1.5; if (p < 3.25 && q >= 3.25 && !c.air && !kite && c.v > L.v * 0.4) { c.air = true; c.h = 1.5; c.vh = 7.4 * clamp(c.v / L.v, 0.6, 1.3); this.emit('jump', { i: c.i }); } } }
    if (kite) { c.h = damp(c.h, 2.3, 4, dt); c.air = false; c.up = true; } else if (c.up || c.air) { c.up = false; c.air = true; c.vh -= 21 * dt; c.h += c.vh * dt; if (c.h <= floor) { c.h = floor; c.vh = 0; c.air = false; this.emit('land', { i: c.i }); if (c.spin <= 0) this.fire(c, 0.45, 'land'); } } else c.h = floor;
    if (kite) c.vh = 0;
    // vệt tăng tốc
    if (!c.air && !kite) for (const [k, b] of T.boosts.entries()) if (Math.abs(this.gap(lapd, b.d)) < 3.75 && Math.abs(c.off - b.off) < 2.4 && c.pad !== k && c.spin <= 0) { c.pad = k; c.padT = this.t; this.fire(c, 0.95, 'pad'); }
    if (c.pad != null && this.t - c.padT > 1.5) c.pad = null;
    // giỏ quà
    if (c.done == null) for (const [k, g] of this.gifts.entries()) if (g.on && Math.abs(c.off - g.off) < 1.2 && Math.abs(this.gap(lapd, g.d)) < 1.3 && c.h < 1.6) { g.on = false; g.back = TIME.gift; const got = !c.item && !c.rolling; if (got) c.rolling = TIME.roll; this.emit('gift', { i: c.i, g: k, got }); }
    // vòng, về đích
    const lap = Math.floor(c.d / T.len) + 1; if (c.done == null && c.d >= this.goal) { c.done = this.t - (c.d - this.goal) / Math.max(1, c.v); c.lap = this.laps; c.drift = 0; c.item = null; c.rolling = 0; this.rank(); this.emit('finish', { i: c.i, place: c.place, time: c.done }); } else if (c.done == null && lap > c.lap && c.d >= 0) { c.lap = lap; if (lap > 1) this.emit('lap', { i: c.i, lap }); }
  }

  /** Máy nhanh chậm nhẹ theo khoảng cách tới người chạy đầu, để cuộc đua sát nhau. */
  band(c) { const h = this.cars.filter((q) => !q.bot); const ref = h.length ? Math.max(...h.map((q) => q.d)) : this.order[Math.floor(this.n / 2)].d, gap = clamp((ref - c.d) / 60, -1, 1); return (0.885 + c.skill * 0.075 + (((c.i * 37) % 8) / 7 - 0.5) * 0.035) * (1 + gap * (gap > 0 ? 0.13 : 0.12)); }

  /** Máy lái: nhìn trước, ôm phía trong cua, nhặt giỏ, tránh bùn và mít. */
  brain(c, s, dt) {
    const T = this.track, a = c.ai, u = c.in, ahead = 5 + c.v * 0.42; u.y = 0; a.wob += dt; if (this.phase !== 'race') return u; const f = T.at(c.d + ahead), m = T.at(c.d + ahead * 0.5), lim = T.w / 2 - 1.3;
    if ((a.t -= dt) <= 0) { a.t = 0.35 + this.rnd() * 0.5; a.lane = clamp(clamp(f.k * 55, -1, 1) * lim * (0.35 + 0.5 * c.skill) + (((c.i * 53) % 8) / 7 - 0.5) * T.w * 0.42, -lim, lim);
      if (!c.item && !c.rolling) { const g = this.gifts.filter((q) => q.on && this.gap(q.d, c.d) > 3 && this.gap(q.d, c.d) < 30).sort((p, q) => Math.abs(p.off - c.off) - Math.abs(q.off - c.off))[0]; if (g) a.lane = g.off; }
      const pad = T.boosts.find((b) => { const q = this.gap(b.d, c.d); return q > 3 && q < 26; }); if (pad && this.rnd() < 0.3 + c.skill * 0.6) a.lane = pad.off; const rp = T.ramps.find((b) => { const q = this.gap(b.d, c.d); return q > 0 && q < 30; }); if (rp) a.lane = clamp(a.lane, -T.w * 0.24, T.w * 0.24); }
    let want = a.lane ?? c.off; for (const q of this.things) { if (q.kind === 'ong' || q.kind === 'may') continue; const g = this.gap(q.d, c.d); if (g > 0.5 && g < 15 && Math.abs(q.off - want) < 1.9 && this.rnd() < 0.15 + c.skill * 0.75) want = q.off + (q.off > 0 ? -2.6 : 2.6); }
    const need = Math.atan2(want - c.off, ahead) + Math.sin(a.wob * 1.3 + c.i) * 0.03 * (1.3 - c.skill), spd = c.v * Math.cos(c.ang) / Math.max(0.35, 1 - s.k * c.off), k = (s.k + m.k) / 2; let x = (k * spd + (need - c.ang) * 3.6 + c.ang * 0.75) / this.L.turn;
    if (c.drift) { u.b = !(k * c.drift < 0.012 || c.charge > DRIFT.at[2] + 0.15) || (c.lv === 0 && k * c.drift > 0.005 && c.charge < 0.4); x = clamp((x * c.drift - 0.72) / 0.62, -1, 1) * c.drift; } else { u.b = false; if (Math.abs(k) > 0.034 && Math.abs(f.k) > 0.022 && f.k * k > 0 && Math.abs(c.off + Math.sign(k) * 1) < lim + 1 && this.rnd() < dt * (0.6 + c.skill * 4)) { u.b = true; x = Math.sign(k) * Math.max(0.5, Math.abs(x)); } }
    u.x = clamp(x, -1, 1);
    if (c.item && c.done == null && (a.use -= dt) <= 0) { const near = this.cars.some((q) => q !== c && q.done == null && this.gap(q.d, c.d) > 2 && this.gap(q.d, c.d) < 26 && Math.abs(q.off - c.off) < 2.4), back = this.cars.some((q) => q !== c && this.gap(c.d, q.d) > 2 && this.gap(c.d, q.d) < 18); const ok = c.item === 'mit' ? near && Math.abs(c.ang) < 0.12 : c.item === 'bun' ? back : c.item === 'ot' ? Math.abs(f.k) < 0.05 : true; if (ok || a.use < -7) { u.a = true; a.use = 1.2 + this.rnd() * 3; } }
    return u;
  }

  use(c) {
    const k = c.item; c.item = null; this.emit('use', { i: c.i, item: k }); const put = (o) => { const q = { id: ++this.seq, kind: k, by: c.i, t: 0, ...o }; this.things.push(q); return q; };
    if (k === 'ot') this.fire(c, TIME.ot, 'ot'); else if (k === 'non') c.shield = TIME.non; else if (k === 'dieu') { c.kite = TIME.dieu; c.drift = 0; c.lv = 0; c.charge = 0; c.wet = 0; }
    else if (k === 'mit') put({ d: c.d + 2.6, off: c.off, vd: Math.max(c.v, this.L.v) * Math.cos(c.ang) + 13, vo: Math.sin(c.ang) * (c.v + 13), hop: 0 });
    else if (k === 'bun') put({ d: c.d - 2.6, off: c.off });
    else if (k === 'ong') { const t = this.order[this.order.indexOf(c) - 1]; if (t && t.done == null) put({ d: c.d + 1.5, off: c.off, to: t.i }); else this.fire(c, 0.8, 'ot'); } // không còn ai phía trước thì ong đẩy cho một đoạn
    else if (k === 'may') { this.wetAt = this.t; for (const o of this.cars) if (o !== c && o.done == null && o.d > c.d) { if (o.kite > 0) continue; if (this.block(o, 'may')) continue; o.wet = TIME.may; this.emit('wet', { i: o.i, by: c.i }); } }
  }
  block(o, kind) { if (o.shield <= 0) return false; o.shield = 0; o.safe = Math.max(o.safe, 0.8); this.emit('block', { i: o.i, kind }); return true; }
  /** Trúng đòn: xoay tròn một lúc rồi được yên một lúc. */
  hurt(o, by, kind) { if (o.safe > 0 || o.kite > 0 || o.spin > 0 || o.done != null) return false; if (this.block(o, kind)) return true; o.spin = TIME.spin; o.safe = TIME.spin + TIME.safe; o.boost = 0; o.drift = 0; o.lv = 0; o.charge = 0; this.emit('hit', { i: o.i, by, kind }); return true; }

  bump() {
    const l = this.cars; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j]; if (a.kite > 0 || b.kite > 0 || Math.abs(a.h - b.h) > 1.3) continue; const dd = this.gap(a.d, b.d), dw = a.off - b.off; if (Math.abs(dd) >= LONG || Math.abs(dw) >= HALF * 2) continue;
      const px = HALF * 2 - Math.abs(dw), pd = LONG - Math.abs(dd), rel = Math.abs(a.v - b.v), fresh = !(a.met === b.i && this.t - a.metT < 0.5); a.met = b.i; b.met = a.i; a.metT = b.metT = this.t;
      if (px < pd) { const s = Math.sign(dw) || (i % 2 ? 1 : -1), wa = a.boost > 0 ? 0.25 : 0.5, wb = b.boost > 0 ? 0.25 : 0.5, q = px * 0.4 / (wa + wb); a.off += s * q * wa; b.off -= s * q * wb; a.ang = clamp(a.ang + s * 0.05, -0.95, 0.95); b.ang = clamp(b.ang - s * 0.05, -0.95, 0.95); if (fresh) this.emit('bump', { i: a.i, j: b.i, hard: Math.min(1, rel / 8 + 0.3) }); }
      else { const s = Math.sign(dd) || 1, [f, r] = s > 0 ? [a, b] : [b, a]; f.d += pd * 0.15; r.d -= pd * 0.15; // đẩy ra từ từ, khỏi giật hình
         if (r.v > f.v) { const m = (f.v + r.v) / 2; f.v = m + rel * 0.28; r.v = m - rel * 0.18; } if (fresh) this.emit('bump', { i: a.i, j: b.i, hard: Math.min(1, rel / 8 + 0.2) }); } }
  }

  stuff(dt) {
    const T = this.track, lim = T.w / 2 - 0.35; for (const [k, g] of this.gifts.entries()) if (!g.on && (g.back -= dt) <= 0) { g.on = true; this.emit('giftback', { g: k }); }
    for (const q of this.things) {
      q.t += dt; const hit = (r, own = 0.6) => this.cars.find((c) => !(c.i === q.by && q.t < own) && c.kite <= 0 && c.h < 1.2 && Math.abs(c.off - q.off) < r + HALF && Math.abs(this.gap(c.d, q.d)) < r + LONG / 2);
      if (q.kind === 'mit') { const s = T.at(q.d), k = 1 / Math.max(0.35, 1 - s.k * q.off); q.vo -= s.k * q.vd * q.vd * k * dt * 0.55; q.d += q.vd * k * dt; q.off += q.vo * dt; if (Math.abs(q.off) > lim) { q.off = Math.sign(q.off) * lim; q.vo = -q.vo * 0.8; q.hop = 0; this.emit('knock', { id: q.id, d: q.d, off: q.off }); } if (q.t > TIME.mit) q.gone = true; const c = hit(0.6, 0.8); if (c) { const ok = this.hurt(c, q.by, 'mit'); if (ok || c.safe > 0) q.gone = true; } }
      else if (q.kind === 'bun') { if (q.t > TIME.bun) q.gone = true; const c = hit(0.75, 1.2); if (c && this.hurt(c, q.by, 'bun')) q.gone = true; }
      else if (q.kind === 'ong') { const o = this.cars[q.to], g = o.d - q.d; q.d += (o.v + clamp(g * 1.6, 6, 20)) * dt; // luôn nhanh hơn xe bị đuổi nên thế nào cũng tới
        q.off = damp(q.off, g < 14 ? o.off : clamp(o.off * 0.4 + Math.sin(q.t * 5), -lim, lim), g < 14 ? 5 : 2, dt); if (o.done != null || q.t > TIME.ong) q.gone = true; else if (g < 1.2 && Math.abs(q.off - o.off) < 1.3) { this.hurt(o, q.by, 'ong'); q.gone = true; } }
      if (q.gone) this.emit('gone', { id: q.id, kind: q.kind, d: q.d, off: q.off });
    }
    this.things = this.things.filter((q) => !q.gone);
  }

  rank() { this.order = [...this.cars].sort((a, b) => (a.done ?? 1e9) - (b.done ?? 1e9) || b.d - a.d); this.order.forEach((c, i) => { if (this.phase === 'race' && c.done == null && c.place !== i + 1) this.emit('place', { i: c.i, from: c.place, to: i + 1 }); if (c.done == null || c.place !== i + 1) c.place = i + 1; }); }
  get humansDone() { const h = this.cars.filter((c) => !c.bot); return (h.length ? h : this.cars).every((c) => c.done != null); }
  /** Người đã về hết: chạy nốt phần còn lại không cần vẽ, để máy cũng có giờ thật. */
  settle(max = 90) { for (let t = 0; t < max && this.cars.some((c) => c.done == null); t += 1 / 60) this.step(1 / 60); this.events = []; for (const c of this.cars) if (c.done == null) c.dnf = true; }
}

/** Cộng điểm Cúp Làng. table: [{ total, last }] theo số xe. Bằng điểm thì ai về trước ở đường vừa rồi xếp trên. */
export function addCup(table, race) { race.order.forEach((c, k) => { const r = table[c.i] ??= { total: 0, last: 0, add: 0 }; r.add = CUP[k] ?? 0; r.total += r.add; r.last = k + 1; }); return table; }
export const cupOrder = (table) => table.map((r, i) => ({ i, ...r })).sort((a, b) => b.total - a.total || a.last - b.last);
