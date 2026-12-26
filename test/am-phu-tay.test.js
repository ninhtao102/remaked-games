// Trò 6: nét vẽ đi từ điện thoại, máy chủ, màn hình lớn tới luật, và hai bài thử ở trang vận động.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Room } from '../server/room.js';
import { Input } from '../shared/input.js';
import { MotNet } from '../controller/ve.js';
import { TAY, totNhat, But, KhungNet, HocDang } from '../games/em-be-xoai/tro/am-phu-tay.js';
import { DANG, HINH, duongHinh, gocVe } from '../games/em-be-xoai/tro/am-phu-luat.js';
import { TRO, kich, Cham, mucNet } from '../shared/van-dong/bai-thu.js';

const phang = (h, k = 300) => duongHinh(h).flatMap(([x, y]) => [Math.round(500 + x * k), Math.round(500 + y * k)]);
const ban = () => { const i = Object.create(Input.prototype); i.players = [{ key: 'pad:1' }]; return [i, i.players[0]]; };

test('nét từ điện thoại: máy chủ chỉ chuyển số, đồ lạ thì bỏ', () => {
  const r = new Room(), got = [], host = r.connect((o) => got.push(o)); r.message(host, { t: 'host' }); const a = r.connect(() => {}); r.message(a, { t: 'hello', id: '1', animal: 'de' }); const gui = (m) => { r.message(a, { t: 'in', x: 0, y: 0, an: 0, bn: 0, ...m }); return got.at(-1); };
  assert.equal(gui({}).n, undefined, 'trò khác thì gói không có nét'); let m = gui({ n: 2, p: [10, 20, 30, 40], h: 1 }); assert.deepEqual([m.n, m.p, m.h], [2, [10, 20, 30, 40], true]);
  for (const p of ['abc', null, { length: 4 }, 7]) { m = gui({ n: 3, p }); assert.ok(Array.isArray(m.p) && m.p.length === 0, JSON.stringify(p)); }
  m = gui({ n: 3, p: Array(5000).fill(1e9) }); assert.ok(m.p.length <= 200 && m.p.every((v) => Number.isFinite(v) && Math.abs(v) <= 1e4)); m = gui({ n: 3, p: ['x', NaN, 5, {}] }); assert.ok(m.p.every(Number.isFinite));
});
test('nét từ điện thoại: rớt gói nhấc tay vẫn không mất nét, tải lại trang vẫn vẽ được', () => {
  const [i, p] = ban(); i.net(p, { n: 1, p: [0, 0, 100, 0], h: false }); assert.equal(p.nets, undefined); i.net(p, { n: 1, p: [0, 0, 100, 0, 300, 0], h: true }); i.net(p, { n: 1, p: [0, 0, 100, 0, 300, 0], h: true }); assert.equal(p.nets.length, 1, 'gói nhấc tay gửi lặp chỉ tính một nét');
  i.net(p, { n: 2, p: [0, 0, 0, 200], h: false }); i.net(p, { n: 3, p: [0, 0], h: false }); assert.equal(p.nets.length, 2, 'nét 2 mất gói nhấc tay nhưng đã sang nét 3 thì vẫn tính'); i.net(p, { n: 1, p: [0, 0, 9, 9], h: true }); assert.equal(p.nets.length, 3); assert.equal(p.net.so, 1);
});
test('gom điểm trên điện thoại: nét dài vẫn gọn, còn điểm đầu và điểm cuối', () => {
  const n = new MotNet(); for (let k = 0; k <= 4000; k++) n.them(k * 2, 0); n.them(8001, 0); n.them(8010, 0, true); assert.ok(n.p.length <= 79 && n.p.length > 20); assert.deepEqual(n.p[0], [0, 0]); assert.ok(8010 - n.p.at(-1)[0] < 300);
  for (const h of Object.keys(HINH)) { const m = new MotNet(), d = duongHinh(h); for (let k = 0; k + 1 < d.length; k++) for (let u = 0; u < 1; u += 0.02) m.them(500 + 300 * (d[k][0] + (d[k + 1][0] - d[k][0]) * u), 500 + 300 * (d[k][1] + (d[k + 1][1] - d[k][1]) * u)); m.them(500 + 300 * d.at(-1)[0], 500 + 300 * d.at(-1)[1], true); assert.equal(totNhat([m.p.map((q) => q.map((v) => v / 1000))], h, 'cham').m, 3, h); }
});
test('cây bút: điện thoại, tay cầm và hai tay đều ra đúng nét, bắt đầu trận thì bỏ nét cũ', () => {
  for (const h of Object.keys(HINH)) {
    { const [i, p] = ban(); i.net(p, { n: 1, p: phang('ngang'), h: true }); const b = new But(p, 'cham'); assert.equal(b.doc(0.016).xong.length, 0, 'nét vẽ trước trận'); i.net(p, { n: 2, p: phang(h).slice(0, 4), h: false }); assert.ok(b.doc(0.016).ve); i.net(p, { n: 2, p: phang(h), h: true }); const r = b.doc(0.016); assert.equal(r.xong.length, 1); assert.equal(r.ve, null); assert.equal(totNhat(r.xong[0], h, 'cham').m, 3, h); assert.equal(b.doc(0.016).xong.length, 0); }
    { const p = { a: true, x: 0, y: 0 }, b = new But(p, 'can'), d = duongHinh(h); for (let k = 0; k + 1 < d.length; k++) { const v = [d[k + 1][0] - d[k][0], d[k + 1][1] - d[k][1]], l = Math.hypot(...v); p.x = v[0] / l; p.y = -v[1] / l; for (let t = 0; t < 0.6 * l / 1; t += 1 / 60) b.doc(1 / 60); } p.a = false; const r = b.doc(1 / 60); assert.equal(r.xong.length, 1); assert.equal(totNhat(r.xong[0], h, 'can').m, 3, `cần gạt ${h}`); }
  }
  const p = { net: null, nets: [[[[0, 0], [1, 0]]]] }, b = new But(p, 'hinh'); const r0 = b.doc(0.016); assert.equal(r0.xong.length, 0, 'nét hai tay vẽ trước trận'); assert.equal(r0.ve, null); p.net = { p: [[0, 0], [0.1, 0]], cac: [[[0, 0], [0.2, 0]]], dung: TAY.dung }; const r = b.doc(0.016); assert.equal(r.ve.length, 2); assert.equal(r.dung, TAY.dung); assert.equal(new But({ a: true, x: 0, y: 0 }, 'can').doc(0.016).ve, null, 'giữ nút mà chưa đẩy thì chưa có nét');
});
test('nét vẽ lên màn hình luôn nằm gọn trong ô, không giật', () => {
  const k = new KhungNet(); let q = k.dat([[0, 0], [0.01, 0]], 0.016); assert.ok(Math.abs(q[1][0]) < 0.1); for (let i = 0; i < 200; i++) q = k.dat([[0, 0], [2, 0]], 0.016); assert.ok(Math.abs(q[0][0] + 0.5) < 0.02 && Math.abs(q[1][0] - 0.5) < 0.02);
});
test('học dáng: giữ yên mới tính, nhớ riêng chân của từng bạn, bản đổi bên cũng nhớ', () => {
  for (const d of Object.keys(DANG)) { const h = new HocDang(), g = gocVe(d); assert.equal(h.xem(g, d, 0), false); assert.equal(h.xem(g, d, 0.2), false); assert.equal(h.xem(null, d, 0.3), false, 'mất người thì tính lại'); assert.equal(h.xem(g, d, 0.4), false); assert.equal(h.xem(g, d, 0.7), false); assert.equal(h.xem(g, d, 0.9), true, d); assert.equal(h.cham(g, d).muc, 3); if (DANG[d].lat) assert.equal(h.cham(gocVe(d, true), d, true).muc, 3, `${d} đổi bên`); assert.equal(h.xem(g, d, 2), false, 'chỉ khen một lần'); }
  const h = new HocDang(), g = [...gocVe('chuDai')]; g[4] -= 0; for (const t of [0, 0.3, 0.6]) h.xem(g, 'chuT', t); assert.equal(h.duoc.has('chuT'), false, 'dang chân thì không phải chữ T');
});
test('trang thử vận động: hai bài của trò 6 đủ tám hình và mười bốn dáng, chấm đúng sai được', () => {
  assert.ok(TRO.hinh && TRO.dang); for (const that of [false, true]) { const v = kich('hinh', Math.random, that), d = kich('dang', Math.random, that); assert.equal(new Set(v.map((b) => b.hinh).filter(Boolean)).size, 8); assert.equal(new Set(d.map((b) => b.dang).filter(Boolean)).size, 14); assert.equal(d.filter((b) => b.dang).length, 14 + Object.values(DANG).filter((o) => o.lat).length); }
  const b = kich('hinh').find((q) => q.hinh === 'L'), thu = (h) => { const c = new Cham(), net = [duongHinh(h)]; c.buoc(b); c.ghi({ lan: 0, net: [] }, 0.1); c.ghi({ lan: 1, net }, 1.5); c.xong(); return c.muc[b.muc].dung; }; assert.equal(thu('L'), 1); assert.equal(thu('ngang'), 0); assert.equal(mucNet([], 'L'), 0);
  const s = kich('dang').find((q) => q.dang === 'chuY'); assert.ok(s.cham({ goc: gocVe('chuY') })); assert.ok(!s.cham({ goc: gocVe('chuT') })); assert.ok(!s.cham({ goc: null }));
});
