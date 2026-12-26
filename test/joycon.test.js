import test from 'node:test';
import assert from 'node:assert/strict';
import { BUTTONS, NOMINAL, JoyCon, parseCal, parseReport, rumbleBytes, gamePad, kindOf, splitPad } from '../shared/joycon.js';
import { blank, feed, feedMotion, grade, verdict } from '../shared/thu-tay-cam.js';

const pack = (x, y) => [x & 255, (x >> 8) | ((y & 15) << 4), y >> 4];
const packet = ({ r = 0, m = 0, l = 0, left = [2048, 2048], right = [2048, 2048], bat = 0x80, acc } = {}) => { const b = new Uint8Array(48); b.set([1, bat, r, m, l, ...pack(...left), ...pack(...right)]); if (acc) for (let f = 0; f < 3; f++) acc.forEach((v, i) => new DataView(b.buffer).setInt16(12 + f * 12 + i * 2, v, true)); return b; };
const pad = (id, down = [], axes = [0, 0, 0, 0]) => ({ id, axes, buttons: Array.from({ length: 22 }, (_, i) => ({ pressed: down.includes(i), value: +down.includes(i) })) });
const ID = (p) => `Joy-Con (STANDARD GAMEPAD Vendor: 057e Product: ${p})`;

test('Joy-Con: nút từng bên, không lẫn sang bên kia', () => {
  assert.deepEqual([...parseReport('R', packet({ r: 0x08, m: 0x02, l: 0xff })).pressed].sort(), ['a', 'plus']);
  assert.deepEqual([...parseReport('L', packet({ l: 0x82, m: 0x01, r: 0xff })).pressed].sort(), ['minus', 'up', 'zl']);
  assert.equal(BUTTONS.L.length, 11); assert.equal(BUTTONS.R.length, 11);
});
test('Joy-Con: cần gạt, pin, cảm biến', () => {
  const s = parseReport('L', packet({ left: [3448, 648], bat: 0x50, acc: [4098, 0, 0, 100, 0, 0] }));
  assert.equal(s.x, 1); assert.equal(s.y, -1); assert.equal(s.battery, 2); assert.equal(s.charging, true); assert.equal(s.motion.length, 3); assert.ok(Math.abs(s.motion[0].acc[0] - 1) < 0.01);
  const r = parseReport('R', packet({ left: [0, 0], right: [2048, 2748] })); assert.equal(r.x, 0); assert.equal(r.y, 0.5); assert.equal(r.motion.length, 0);
});
test('Joy-Con: cữ cần gạt hai bên xếp khác nhau, bộ nhớ trống thì bỏ', () => {
  const max = pack(1300, 1310), mid = pack(2000, 2010), min = pack(1200, 1210), want = { max: [1300, 1310], mid: [2000, 2010], min: [1200, 1210] };
  assert.deepEqual(parseCal('L', [...max, ...mid, ...min]), want); assert.deepEqual(parseCal('R', [...mid, ...min, ...max]), want);
  assert.equal(parseCal('L', Array(9).fill(255)), null); assert.equal(parseCal('R', Array(9).fill(0)), null);
});
test('Joy-Con: rung nằm trong mức an toàn, mạnh 0 là đứng im', () => {
  assert.deepEqual(rumbleBytes(160, 320, 0), [0, 1, 0x40, 0x40]);
  for (const a of [0.05, 0.15, 0.3, 0.6, 1, 9]) { const b = rumbleBytes(160, 320, a); assert.ok(b.every((v) => Number.isInteger(v) && v >= 0 && v <= 255)); assert.ok((b[1] & 0xfe) <= 0xc8 && b[3] <= 0x72); }
  assert.ok(rumbleBytes(160, 320, 0.6)[1] > rumbleBytes(160, 320, 0.3)[1]);
});
test('Gamepad: tách cặp Joy-Con, xoay lại khi một bên dùng riêng', () => {
  assert.equal(kindOf(ID('200e')), 'LR'); assert.equal(kindOf(ID('2009')), 'pro'); assert.equal(kindOf('Xbox 360 Controller'), null);
  const [l, r] = splitPad(pad(ID('200e'), [12, 1, 21], [0.5, -1, 0, 1])); assert.deepEqual([...l.pressed], ['up']); assert.deepEqual([...r.pressed], ['a', 'sr']); assert.deepEqual([l.x, l.y, r.y], [0.5, 1, -1]);
  const [a] = splitPad(pad(ID('2006'), [0, 9], [-1, 0])); assert.deepEqual([...a.pressed], ['left', 'minus']); assert.equal(a.y, 1); // cầm dọc gạt lên = cầm ngang gạt trái
  const [b] = splitPad(pad(ID('2007'), [0, 9], [1, 0])); assert.deepEqual([...b.pressed], ['a', 'plus']); assert.equal(b.y, 1);
});
test('Gamepad: game đọc hướng, A, B, Dừng như cũ', () => {
  assert.deepEqual(gamePad(pad('x', [0, 7, 9], [0.3, 0.4])), { a: true, b: true, start: true, x: 0.3, y: -0.4 });
  assert.deepEqual(gamePad(pad('x', [15, 12], [0.3, 0.4])), { a: false, b: false, start: false, x: 1, y: 1 });
});
/** Tay cầm giả: trả lời lệnh như máy thật. dumb: không trả lời gì. */
class Fake extends EventTarget {
  constructor(dumb) { super(); this.productId = 0x2006; this.productName = 'Joy-Con (L)'; this.opened = false; this.dumb = dumb; this.sent = []; }
  async open() { this.opened = true; } async close() { this.opened = false; }
  async sendReport(id, d) {
    this.sent.push([id, ...d]); if (this.dumb || id !== 1) return; const b = packet(); b[12] = 0x90; b[13] = d[9]; if (d[9] === 0x10) { b.set(d.slice(10, 15), 14); b.set(d[11] === 0x60 ? [...pack(1000, 1000), ...pack(2100, 2100), ...pack(1000, 1000)] : Array(11).fill(255), 19); }
    queueMicrotask(() => this.say(0x21, b));
  }
  say(id, b) { this.dispatchEvent(Object.assign(new Event('inputreport'), { reportId: id, data: new DataView(b.buffer) })); }
}
test('Joy-Con: mở máy thì lấy cữ, bật rung, cảm biến, đủ số liệu; đóng thì thôi nghe', async () => {
  const d = new Fake(), j = new JoyCon(d); await j.open(); assert.ok(j.calibrated); assert.deepEqual(j.cal.mid, [2100, 2100]);
  assert.deepEqual(d.sent.filter((s) => s[0] === 1 && s[10] !== 0x10).map((s) => [s[10], s[11]]), [[0x48, 1], [0x40, 1], [3, 0x30]]);
  d.say(0x30, packet({ left: [3100, 2100], acc: [1, 2, 3, 4, 5, 6] })); assert.equal(j.state.x, 1); await j.rumble(5); assert.equal(d.sent.at(-1)[0], 0x10); assert.deepEqual(d.sent.at(-1).slice(2, 6), [0, 1, 0x40, 0x40]);
  await j.close(); const s = j.state; d.say(0x30, packet()); assert.equal(j.state, s);
});
test('Joy-Con: hàng nhái không trả lời lệnh vẫn đọc được bằng cữ mặc định', async () => { const d = new Fake(true), j = new JoyCon(d); await j.open(); assert.equal(j.calibrated, false); assert.equal(j.cal, NOMINAL); d.say(0x30, packet({ l: 2 })); assert.ok(j.state.pressed.has('up')); await j.close(); });

test('Trang thử: chấm đạt, lỗi, còn thiếu', () => {
  const good = { name: 'Joy-Con (L)', hid: true, on: true, now: 70000, link: { ms: 61000, gap: 30 } }, r = blank('L'), at = (l, k) => l.find((i) => i.k === k).s;
  assert.match(verdict(grade(r, { ...good, now: 0 })).text, /^Còn 6 mục|^Còn 5 mục/);
  for (const b of BUTTONS.L) if (b !== 'capture') feed(r, new Set([b]), [], 0); for (let k = 0; k < 8; k++) feed(r, new Set(), [[Math.cos(k * Math.PI / 4), Math.sin(k * Math.PI / 4)]], 1);
  feedMotion(r, [[0, 0, 1], [3, 0, 0], [1, 0, 0]].map((acc) => ({ acc, gyro: [0, 0, 0] }))); r.rest = { dev: 0.05 }; r.rumble = true;
  assert.equal(verdict(grade(r, good)).text, 'Giữ được'); r.rest.dev = 0.15; assert.equal(verdict(grade(r, good)).text, 'Giữ được, có mục hơi yếu');
  r.rest.dev = 0.2; assert.equal(at(grade(r, good), 'yen'), 'loi'); assert.equal(at(grade(r, { ...good, link: { ms: 9000, gap: 300 } }), 'noi'), 'loi'); assert.equal(verdict(grade(r, { ...good })).s, 'loi');
  feed(r, new Set(['up']), [], 0); feed(r, new Set(['up']), [], 15001); assert.equal(at(grade(r, good), 'nut'), 'loi'); feed(r, new Set(), [], 15100); assert.equal(at(grade(r, good), 'nut'), 'dat');
  assert.equal(at(grade(blank('R'), { ...good, now: 16000 }), 'cam'), 'loi'); assert.equal(at(grade(blank(null), { name: 'x', pro: true }), 'ten'), 'loi');
});
