// Đọc tay cầm thật: Joy-Con qua WebHID (đọc riêng từng bên) và mọi loại qua Gamepad API (docs/13-thu-tay-cam.md).
// Không đụng DOM lúc nạp, để test chạy được trong Node.

export const NINTENDO = 0x057e, IDS = { 0x2006: 'L', 0x2007: 'R' };
const BITS = {
  R: [[0, 1, 'y'], [0, 2, 'x'], [0, 4, 'b'], [0, 8, 'a'], [0, 0x10, 'sr'], [0, 0x20, 'sl'], [0, 0x40, 'r'], [0, 0x80, 'zr'], [1, 2, 'plus'], [1, 4, 'stick'], [1, 0x10, 'home']],
  L: [[2, 1, 'down'], [2, 2, 'up'], [2, 4, 'right'], [2, 8, 'left'], [2, 0x10, 'sr'], [2, 0x20, 'sl'], [2, 0x40, 'l'], [2, 0x80, 'zl'], [1, 1, 'minus'], [1, 8, 'stick'], [1, 0x20, 'capture']],
};
export const BUTTONS = { L: BITS.L.map((b) => b[2]), R: BITS.R.map((b) => b[2]) };
const u8 = (d) => (d instanceof Uint8Array ? d : new Uint8Array(d.buffer, d.byteOffset, d.byteLength));
const pair = (b, i) => [b[i] | ((b[i + 1] & 15) << 8), (b[i + 1] >> 4) | (b[i + 2] << 4)];

/** Cữ cần gạt đọc từ bộ nhớ tay cầm: 9 byte, hai bên xếp khác thứ tự. Bộ nhớ trống (toàn FF) thì trả null. */
export function parseCal(side, b) {
  if (b.length < 9 || b.every((v) => v === 255) || b.every((v) => v === 0)) return null;
  const q = [pair(b, 0), pair(b, 3), pair(b, 6)], [max, mid, min] = side === 'L' ? q : [q[2], q[0], q[1]];
  return [...max, ...mid, ...min].some((v) => v < 200) ? null : { max, mid, min };
}
export const NOMINAL = { max: [1400, 1400], mid: [2048, 2048], min: [1400, 1400] };
const axis = (v, c, i) => { const d = v - c.mid[i]; return Math.max(-1, Math.min(1, d / (d > 0 ? c.max[i] : c.min[i]))); };

/** Giải một gói 0x30 hoặc 0x21 (không kèm mã gói). x sang phải, y lên trên, từ -1 tới 1. */
export function parseReport(side, data, cal = NOMINAL, full = true) {
  const b = u8(data), raw = pair(b, side === 'L' ? 5 : 8), out = { pressed: new Set(BITS[side].filter(([i, m]) => b[2 + i] & m).map((k) => k[2])), raw, x: axis(raw[0], cal, 0), y: axis(raw[1], cal, 1), battery: Math.min(4, b[1] >> 5), charging: !!(b[1] & 0x10), motion: [] };
  if (full && b.length >= 48) { const v = new DataView(b.buffer, b.byteOffset); for (let f = 0; f < 3; f++) { const n = [0, 1, 2, 3, 4, 5].map((k) => v.getInt16(12 + f * 12 + k * 2, true)); if (n.some(Boolean)) out.motion.push({ acc: n.slice(0, 3).map((k) => k * 0.000244), gyro: n.slice(3).map((k) => k * 0.07) }); } }
  return out;
}

/** 4 byte rung cho một bên: tần số thấp, tần số cao (Hz), mạnh 0 tới 1. */
export function rumbleBytes(low, high, amp) {
  amp = Math.max(0, Math.min(1, amp)); if (!amp) return [0, 1, 0x40, 0x40];
  const enc = (f) => Math.round(32 * Math.log2(f / 10)), hf = (enc(Math.max(82, Math.min(1252, high))) - 0x60) * 4, lf = enc(Math.max(41, Math.min(626, low))) - 0x40, k = Math.log2(amp * 1000) * 32 - 0x60;
  const ha = Math.max(0, Math.min(200, 2 * Math.round((amp < 0.117 ? k / (5 - amp * amp) - 1 : amp < 0.23 ? k - 0x5c : k * 2 - 0xf6) / 2))), h = ha / 2;
  return [hf & 255, ha + ((hf >> 8) & 1), lf + (h & 1 ? 0x80 : 0), 0x40 + (h >> 1)];
}

const later = (ms) => new Promise((r) => setTimeout(r, ms));
/** Một bên Joy-Con nối qua WebHID. */
export class JoyCon {
  constructor(device) {
    this.device = device; this.side = IDS[device.productId]; this.name = device.productName; this.cal = NOMINAL; this.calibrated = false; this.state = null; this.online = false; this.n = 0; this.wait = new Map();
    this.motionAt = 0; this.resetLink(); this.onReport = (e) => this.report(e); this.onHide = () => { this.link.last = 0; };
  }
  resetLink() { this.link = { last: 0, ms: 0, n: 0, gap: 0, skip: performance.now() + 2500 }; }
  async open() {
    if (this.online || this.busy) return; this.busy = true;
    try {
      if (!this.device.opened) await this.device.open();
      this.device.addEventListener('inputreport', this.onReport); globalThis.document?.addEventListener('visibilitychange', this.onHide); this.online = true; this.fullAt = 0; this.startAt = performance.now();
      await this.calibrate(); await this.wake(); this.resetLink(); clearInterval(this.timer); this.timer = setInterval(() => this.watch(), 1000);
    } finally { this.busy = false; }
  }
  /** Bật rung, cảm biến và chế độ gửi đủ số liệu. */
  async wake() { for (const [c, v] of [[0x48, 1], [0x40, 1], [0x03, 0x30]]) await this.command(c, [v]); }
  /** Chrome cũng nói chuyện với tay cầm này để cấp cho game, có thể tắt cảm biến sau khi mình bật. Mất số liệu thì bật lại. */
  watch() { const t = performance.now(); if (!this.online || this.busy || globalThis.document?.hidden) return; if (t - this.fullAt > 1500 || t - this.motionAt > 1500) { this.tries = (this.tries ?? 0) + 1; if (this.tries < 8 || this.tries % 10 === 0) this.wake().catch(() => {}); } else this.tries = 0; }
  async send(id, bytes) { if (!this.device.opened) return; await this.device.sendReport(id, new Uint8Array(bytes)); }
  /** Gửi lệnh rồi chờ tay cầm trả lời. Không trả lời thì thử lại một lần, vẫn không thì trả null. */
  async command(cmd, args) {
    for (let k = 0; k < 2; k++) {
      const p = new Promise((r) => { this.wait.set(cmd, r); }), body = new Uint8Array(48); body.set([this.n++ & 15, 0, 1, 0x40, 0x40, 0, 1, 0x40, 0x40, cmd, ...args]);
      try { await this.send(0x01, body); } catch { return null; }
      const r = await Promise.race([p, later(350).then(() => null)]); this.wait.delete(cmd); if (r) return r;
    }
    return null;
  }
  async calibrate() {
    const L = this.side === 'L', read = async (at, n) => { const r = await this.command(0x10, [at & 255, at >> 8, 0, 0, n]); return r && r[0] === (at & 255) && r[1] === at >> 8 ? r.slice(5, 5 + n) : null; };
    const u = await read(L ? 0x8010 : 0x801b, 11), own = u && u[0] === 0xb2 && u[1] === 0xa1 ? parseCal(this.side, u.slice(2)) : null, f = own ? null : await read(L ? 0x603d : 0x6046, 9), c = own ?? (f && parseCal(this.side, f));
    if (c) { this.cal = c; this.calibrated = true; }
  }
  report(e) {
    const b = u8(e.data), t = performance.now(); if (e.reportId !== 0x30 && e.reportId !== 0x21) return;
    if (e.reportId === 0x21) this.wait.get(b[13])?.(b.slice(14));
    const s = parseReport(this.side, b, this.cal, e.reportId === 0x30); if (e.reportId === 0x30) { this.fullAt = t; if (s.motion.length) this.motionAt = t; else s.motion = []; }
    this.state = s; this.onState?.(s);
    const l = this.link, at = e.timeStamp || t; if (t > l.skip && !globalThis.document?.hidden) { if (l.last) { const g = at - l.last; l.ms += g; l.n++; if (g > l.gap) l.gap = g; } l.last = at; }
  }
  async rumble(ms = 500, amp = 0.6) { const r = rumbleBytes(160, 320, amp), off = rumbleBytes(0, 0, 0); await this.send(0x10, [this.n++ & 15, ...r, ...r]); await later(ms); await this.send(0x10, [this.n++ & 15, ...off, ...off]); }
  lost() { this.online = false; clearInterval(this.timer); this.device.removeEventListener('inputreport', this.onReport); globalThis.document?.removeEventListener('visibilitychange', this.onHide); }
  async close() { if (!this.online) return; this.lost(); try { await this.device.close(); } catch { /* tay cầm vừa tắt */ } }
}

/* ---------- Gamepad API ---------- */
const on = (g, i) => !!g.buttons[i]?.pressed;
/** Cách game hiểu một tay cầm thật. y lên trên. */
export function gamePad(g) {
  const dx = on(g, 15) - on(g, 14), dy = on(g, 12) - on(g, 13);
  return { a: on(g, 0), b: on(g, 1) || on(g, 7), start: on(g, 9), x: dx || g.axes[0] || 0, y: dy || -(g.axes[1] || 0) };
}
/** Cần bên phải của tay cầm có hai cần, để trò nhảy đọc cả hai. Joy-Con cầm lẻ một bên thì null. */
export function canPhai(g) { return g.mapping === 'standard' && g.axes.length >= 4 && !['L', 'R'].includes(kindOf(g.id ?? '')) ? { x: g.axes[2] || 0, y: -(g.axes[3] || 0) } : null; }
const names = (g, map) => new Set(Object.entries(map).filter(([, i]) => on(g, i)).map(([k]) => k));
// Chrome xoay nút khi một bên dùng riêng (cầm ngang), nên phải xoay ngược lại để biết nút thật.
const PAIR = { L: { up: 12, down: 13, left: 14, right: 15, l: 4, zl: 6, minus: 8, stick: 10, capture: 17, sl: 18, sr: 19 }, R: { b: 0, a: 1, y: 2, x: 3, r: 5, zr: 7, plus: 9, stick: 11, home: 16, sl: 20, sr: 21 } };
const ALONE = { L: { left: 0, down: 1, up: 2, right: 3, l: 8, minus: 9, capture: 16, sl: 4, sr: 5, zl: 6, stick: 10 }, R: { a: 0, x: 1, b: 2, y: 3, r: 8, plus: 9, home: 16, sl: 4, sr: 5, zr: 7, stick: 10 } };
export const PLAIN = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10, 11: 11, 12: 12, 13: 13, 14: 14, 15: 15 };
/** Loại tay cầm theo tên Chrome báo: 'LR' một cặp, 'L', 'R', 'pro' hoặc null. */
export function kindOf(id) { const m = /vendor:\s*057e\s+product:\s*([0-9a-f]{4})/i.exec(id); return m ? { 2006: 'L', 2007: 'R', '200e': 'LR', 2009: 'pro' }[m[1].toLowerCase()] ?? null : null; }
/** Tách một tay cầm của Gamepad API thành các bên: [{ side, pressed, x, y }]. */
export function splitPad(g) {
  const k = kindOf(g.id), ax = g.axes, z = (v) => (v || 0);
  if (k === 'LR') return [{ side: 'L', pressed: names(g, PAIR.L), x: z(ax[0]), y: -z(ax[1]) }, { side: 'R', pressed: names(g, PAIR.R), x: z(ax[2]), y: -z(ax[3]) }];
  if (k === 'L') return [{ side: 'L', pressed: names(g, ALONE.L), x: -z(ax[1]), y: -z(ax[0]) }];
  if (k === 'R') return [{ side: 'R', pressed: names(g, ALONE.R), x: z(ax[1]), y: z(ax[0]) }];
  return [{ side: null, pro: k === 'pro', pressed: names(g, PLAIN), x: z(ax[0]), y: -z(ax[1]), x2: z(ax[2]), y2: -z(ax[3]) }];
}
