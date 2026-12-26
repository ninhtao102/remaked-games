import test from 'node:test';
import assert from 'node:assert/strict';
import { DUONG, Track } from '../games/xich-lo/duong.js';
import { Race, seeded, roll, weights, addCup, cupOrder, clockText, LEVELS, ITEMS, TIME, DRIFT } from '../games/xich-lo/luat.js';

const T = Object.fromEntries(DUONG.map((d) => [d.id, new Track(d)])), DT = 1 / 60;
const make = (id = 'pho', o = {}) => new Race(T[id], { level: 'vua', rnd: seeded(4), cars: Array.from({ length: 8 }, (_, i) => ({ bot: i > 0 })), ...o });
/** Đường vắng, chỉ một xe người, cho dễ xét từng luật. */
const solo = (id = 'pho', o = {}) => { const r = make(id, { cars: [{ bot: false }], ...o }); r.go(); return r; };
const run = (r, s, f) => { for (let t = 0; t < s; t += DT) { f?.(r); r.step(DT); } };

test('xích lô: tự chạy tới, kéo xuống thì phanh, thả ra chạy lại', () => {
  const r = solo(), c = r.cars[0]; r.assist = 1; run(r, 4); const v = c.v; assert.ok(v > r.L.v * 0.85, 'tự chạy'); run(r, 1.5, () => r.input(0, { y: -1 })); assert.ok(c.v < v * 0.45, 'phanh'); run(r, 3, () => r.input(0, {})); assert.ok(c.v > v * 0.8);
});
test('xích lô: lái phải thì lệch phải, không ra khỏi lề quá mức', () => {
  for (const x of [1, -1]) { const r = solo(), c = r.cars[0]; r.assist = 0; c.d = 5; c.off = 0; run(r, 0.7, () => r.input(0, { x })); assert.ok(c.off * x > 0.5, String(x)); run(r, 6, () => { r.input(0, { x }); assert.ok(Math.abs(c.off) <= r.track.w / 2 + 0.63); }); }
});
test('xích lô: drift ba nấc 0,6 / 1,1 / 1,8 giây', () => {
  DRIFT.boost.forEach((secs, k) => { const r = solo(), c = r.cars[0]; r.assist = 0; c.v = r.L.v; let n = 0; while (c.lv < k + 1 && n++ < 400) { r.input(0, { x: 1, b: true }); c.off = 0; r.step(DT); } r.drain(); r.input(0, { x: 1 }); r.step(DT); const e = r.drain().find((q) => q.t === 'boost'); assert.equal(e.why, 'drift' + (k + 1)); assert.equal(e.secs, secs); });
  const r = solo(), c = r.cars[0]; c.v = r.L.v; run(r, 0.2, () => r.input(0, { x: 1, b: true })); assert.ok(c.drift); r.drain(); r.input(0, {}); r.step(DT); assert.ok(!r.drain().some((q) => q.t === 'boost'), 'giữ quá ngắn thì không được gì');
});
test('xích lô: bấm A đúng lúc ĐI thì được đẩy, bấm sớm hay muộn thì không', () => {
  for (const [at, ok] of [[-1, false], [-0.05, true], [0.1, true], [0.5, true], [1, false]]) { const r = make('pho', { cars: [{ bot: false }] }); r.t = -2; let gone = false, sent = false, got = false; for (let i = 0; i < 240; i++) { if (!gone && r.t >= 0) { gone = true; r.go(); } const a = !sent && r.t >= at; sent ||= a; r.input(0, { a }); r.step(DT); got ||= r.drain().some((e) => e.t === 'boost' && e.why === 'start'); } assert.equal(got, ok, String(at)); }
});
test('xích lô: ra cỏ thì chậm, đang tăng tốc thì không', () => {
  const at = (boost) => { const r = solo(), c = r.cars[0]; r.assist = 0; c.v = r.L.v; run(r, 1.2, () => { c.off = r.track.w / 2 + 0.3; c.ang = 0; if (boost) c.boost = 1; }); assert.ok(c.grass); return c.v / r.L.v; }; assert.ok(at(false) < 0.75); assert.ok(at(true) > 1.2);
});
test('xích lô: xe dẫn đầu không có đồ mạnh, diều chỉ cho xe chót, món tắt trong admin không ra', () => {
  const rnd = seeded(9), got = (p, list) => new Set(Array.from({ length: 600 }, () => roll(p, 8, rnd, list)));
  assert.deepEqual([...got(1)].sort(), ['bun', 'non', 'ot']); for (let p = 1; p < 8; p++) assert.ok(!got(p).has('dieu'), String(p)); assert.ok(got(8).has('dieu')); for (let p = 1; p < 6; p++) assert.ok(!('may' in weights(p, 8)));
  for (let p = 1; p <= 8; p++) assert.ok(![...got(p, ['ot', 'mit'])].some((k) => !['ot', 'mit'].includes(k)));
});
test('xích lô: từng món đồ làm đúng việc của nó', () => {
  const two = () => { const r = make('pho', { cars: [{ bot: false }, { bot: false }] }); r.go(); const [a, b] = r.cars; r.assist = 1; a.d = 20; b.d = 40; a.off = b.off = 0; a.v = b.v = 15; r.rank(); r.drain(); return { r, a, b }; }, fire = (q, i, item) => { q.r.cars[i].item = item; q.r.t = Math.max(1, q.r.t); q.r.input(i, { a: true }); q.r.step(DT); q.r.input(i, {}); };
  const hit = (q, s = 6) => { let e = null; run(q.r, s, () => { e ??= q.r.drain().find((x) => x.t === 'hit') ?? null; }); return e; };
  let q = two(); fire(q, 0, 'ot'); assert.ok(Math.abs(q.a.boost - TIME.ot) < 0.05);
  q = two(); fire(q, 0, 'ong'); assert.equal(q.r.things[0].kind, 'ong'); assert.equal(hit(q)?.i, 1);
  q = two(); fire(q, 0, 'ong'); q.b.shield = 8; assert.equal(hit(q), null); assert.equal(q.b.shield, 0, 'nón chắn đúng một đòn');
  q = two(); q.b.d = 28; q.r.track.at(28); fire(q, 0, 'mit'); assert.equal(hit(q, 3)?.kind, 'mit');
  q = two(); fire(q, 1, 'bun'); assert.ok(q.r.things[0].d < 40); assert.equal(hit(q)?.i, 0);
  q = two(); fire(q, 0, 'may'); assert.ok(q.b.wet > 2.9 && q.a.wet === 0);
  q = two(); fire(q, 0, 'dieu'); run(q.r, 1); assert.ok(q.a.h > 1.5 && q.a.v > q.r.L.v * 1.2); q.r.hurt(q.a, 1, 'mit'); assert.equal(q.a.spin, 0, 'đang bay thì không trúng đòn'); run(q.r, 5); assert.ok(q.a.h < 0.1);
  q = two(); q.r.hurt(q.a, 1, 'bun'); run(q.r, TIME.spin + 0.2); q.r.hurt(q.a, 1, 'bun'); assert.equal(q.a.spin, 0, 'vừa trúng xong thì được yên');
});
test('xích lô: dốc nhảy bay lên rồi đáp xuống', () => { const r = solo('phong'), c = r.cars[0], p = r.track.ramps[0]; r.assist = 1; c.d = p.d - 14; c.off = 0; c.v = r.L.v; let top = 0; run(r, 2.5, () => { top = Math.max(top, c.h); }); assert.ok(top > 2, String(top)); assert.equal(c.h, 0); });

for (const [i, d] of DUONG.entries()) test(`xích lô: ${d.name}, đua trọn cuộc ở mức Dễ mà bé không chạm tay lái`, () => {
  const r = make(d.id, { level: 'de', rnd: seeded(i + 1), cars: Array.from({ length: 8 }, (_, k) => ({ bot: k !== 7 })) }); r.go(); let last = -99; const laps = new Set();
  for (let t = 0; t < 150 && !r.humansDone; t += DT) { r.step(DT); for (const c of r.cars) { assert.ok(Number.isFinite(c.d + c.off + c.v + c.h), 'số hỏng'); assert.ok(Math.abs(c.off) <= r.track.w / 2 + 1.6); } for (const e of r.drain()) if (e.t === 'lap' && e.i === 7) laps.add(e.lap); assert.ok(r.cars[7].d >= last - 0.9, 'không chạy lùi'); last = r.cars[7].d; }
  assert.ok(r.humansDone, 'về được đích'); assert.deepEqual([...laps], [2, 3]); r.settle(); assert.ok(r.cars.every((c) => c.done > 40)); assert.deepEqual([...r.cars].map((c) => c.place).sort(), [1, 2, 3, 4, 5, 6, 7, 8]);
  const o = r.order.map((c) => c.done); assert.deepEqual(o, [...o].sort((a, b) => a - b)); assert.ok(o.at(-1) - o[0] < 20, 'cuộc đua sát nhau');
});
test('Cúp Làng: cộng điểm 10-8-6-5-4-3-2-1, bằng điểm thì xét đường cuối', () => {
  const c = (i) => ({ i }), t = addCup([], { order: [2, 0, 1].map(c) }); assert.deepEqual(t.map((r) => r.total), [8, 6, 10]); addCup(t, { order: [0, 2, 1].map(c) }); assert.deepEqual(t.map((r) => r.total), [18, 12, 18]); assert.deepEqual(cupOrder(t).map((r) => r.i), [0, 2, 1]);
  assert.equal(clockText(83.46), '1:23,4'); assert.equal(clockText(59.99), '0:59,9'); assert.equal(Object.keys(LEVELS).length, 3); assert.equal(ITEMS.length, 7);
});
test('xích lô vận động: đứng thẳng dậy thì xe dừng, camera báo chậm vẫn khởi hành đẹp', () => {
  const r = solo(), c = r.cars[0]; r.assist = 1; run(r, 4, () => r.input(0, {})); assert.ok(c.v > r.L.v * 0.8); run(r, 3, () => r.input(0, { ga: false })); assert.ok(c.v < 0.5, String(c.v)); run(r, 3, () => r.input(0, { ga: true })); assert.ok(c.v > r.L.v * 0.7);
  const di = (tre, luc) => { const q = make('pho', { cars: [{ bot: false, tre }] }); q.go(); let co = false; run(q, 1.5, () => { q.input(0, { a: Math.abs(q.t - luc) < DT / 2 }); co ||= q.drain().some((e) => e.why === 'start'); }); return co; }; assert.equal(di(0, 0.75), false); assert.equal(di(0.25, 0.75), true);
});
