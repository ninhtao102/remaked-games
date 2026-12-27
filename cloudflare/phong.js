// Phòng chơi trên Cloudflare: nối điện thoại với màn hình lớn. Luật dùng chung với bản trong nhà ở server/room.js.
// Không ai gửi gì thì Cloudflare cho phòng ngủ và quên hết biến, nên ai đang nối, ghế nào của ai phải cất lại được.
import { DurableObject } from 'cloudflare:workers';
import { Room } from '../server/room.js';
import { playable } from '../shared/roster.js';

const NHIP = '{"t":"nhip"}', TREO = 20e3, NGHI = 60e3, SOAT = 10e3;

export class Phong extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.noi = new Map(); this.luc = 0; this.hen = false;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair(NHIP, NHIP));
    const cu = ctx.storage.kv.get('phong'); this.nguoi = cu?.nguoi ?? playable();
    this.room = new Room(() => this.nguoi); if (cu?.layout) this.room.layout = cu.layout;
    for (const p of cu?.pads ?? []) this.room.pads.set(p.id, { ...p, conn: null });
    // Thức dậy: nối lại từng đường. Hai đường cùng một điện thoại thì đường mở sau được tính.
    for (const ws of ctx.getWebSockets().sort((a, b) => (a.deserializeAttachment()?.luc ?? 0) - (b.deserializeAttachment()?.luc ?? 0))) {
      const a = ws.deserializeAttachment() ?? {}, c = this.them(ws, a.luc);
      if (a.host) { c.host = true; this.room.hosts.add(c); }
      const pad = a.pad && this.room.pads.get(a.pad); if (pad) { if (pad.conn) pad.conn.pad = null; pad.conn = c; c.pad = pad; }
    }
  }
  them(ws, luc = Date.now()) { const c = this.room.connect((o) => { try { ws.send(JSON.stringify(o)); } catch { /* đường vừa đứt */ } }); c.luc = c.mo = luc; this.noi.set(ws, c); return c; }
  /** Chỉ cất khi có người vào ra hay đổi kiểu tay cầm, không cất theo từng cú gạt. */
  cat() { this.ctx.storage.kv.put('phong', { nguoi: this.nguoi, layout: this.room.layout, pads: [...this.room.pads.values()].map(({ id, name, animal, leftAt }) => ({ id, name, animal, leftAt })) }); }

  async fetch() {
    // Danh sách nhân vật đang được chơi có thể vừa đổi ở Xưởng.
    try { this.nguoi = playable((await this.env.KHO.getByName('nha').tuyChon()).art); } catch (e) { console.error(JSON.stringify({ loi: 'khong doc duoc kho', chi: e.message })); }
    const [khach, day] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(day); day.serializeAttachment({ luc: this.them(day).mo }); this.cat();
    return new Response(null, { status: 101, webSocket: khach });
  }
  webSocketMessage(ws, d) {
    if (typeof d !== 'string' || d.length > 8192) return;
    const c = this.noi.get(ws) ?? this.them(ws), luc = c.luc = this.luc = Date.now(); let m; try { m = JSON.parse(d); } catch { return; }
    try { this.room.message(c, m); } catch { return; /* gói hỏng thì bỏ qua */ }
    if (m?.t === 'hello' || m?.t === 'host') ws.serializeAttachment({ luc: c.mo, host: c.host, pad: c.pad?.id });
    if (m?.t === 'hello' || m?.t === 'layout') this.cat();
    if (!this.hen) { this.hen = true; this.ctx.storage.setAlarm(luc + SOAT); }
  }
  roi(ws) { const c = this.noi.get(ws); if (!c) return; this.noi.delete(ws); this.room.disconnect(c); this.cat(); }
  webSocketClose(ws) { this.roi(ws); }
  webSocketError(ws) { this.roi(ws); }
  /** Điện thoại tắt màn hình hay mất sóng thì đường nối không báo đứt. Quá 20 giây không thấy nhịp nào thì coi như đã rời. */
  alarm() {
    const luc = Date.now();
    for (const [ws, c] of this.noi) if (c.pad && luc - Math.max(c.luc, +(this.ctx.getWebSocketAutoResponseTimestamp(ws) ?? 0)) > TREO) { this.roi(ws); try { ws.close(1001, 'im lang'); } catch { /* đã đứt */ } }
    this.hen = luc - this.luc < NGHI; if (this.hen) return this.ctx.storage.setAlarm(luc + SOAT);
  }
}
