import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Store } from '../server/admin.js';
import { Room } from '../server/room.js';
import { TRACKS } from '../shared/tracks.js';
import { HEROES, playable } from '../shared/roster.js';

const file = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'xq-')), 'admin.json');
test('cấu hình: có mặc định, từ chối giá trị sai, đọc lại được', () => {
  const f = file(), s = new Store(f);
  assert.equal(s.options()['nb.goal'], 8);
  assert.equal(s.setOption('nb.goal', 99), false); assert.equal(s.setOption('khong.co', true), false); assert.equal(s.setOption('hub.season', 'toString'), false);
  assert.equal(s.setOption('nb.goal', 5), true); assert.equal(new Store(f).options()['nb.goal'], 5);
});
test('duyệt hình: chỉ nhận mã và trạng thái hợp lệ', () => {
  const s = new Store(file());
  assert.equal(s.setReview('hero:de', { status: 'sua', note: 'sừng to hơn', on: true, v: 3 }), true); assert.equal(s.data.review['hero:de'].note, 'sừng to hơn');
  assert.equal(s.setReview('__proto__', { status: 'duyet', on: true, v: 1 }), false); assert.equal(s.setReview('hero:de', { status: 'xong', on: true, v: 1 }), false); assert.equal(s.setReview('hero:de', { status: 'duyet', on: true, v: 5 }), false); assert.equal(s.setReview('map:dinh', { status: 'duyet', on: true, v: 4 }), false); assert.equal(s.data.review['hero:de'].v, 3);
  // art(): chỉ gồm hình đã duyệt và đang bật
  assert.equal(s.setReview('hero:de', { status: 'duyet', on: true, v: 4 }), true); assert.equal(s.setReview('hub:dao', { status: 'duyet', on: true, v: 2 }), true); assert.equal(s.setReview('map:dinh', { status: 'duyet', on: false, v: 3 }), true); assert.equal(s.setReview('map:cho', { status: 'sua', on: true, v: 3 }), true);
  assert.deepEqual(s.art(), { hero: { de: 4 }, map: {}, item: {}, hub: { dao: [2] }, music: {}, off: ['map:dinh'] });
  // sảnh duyệt được nhiều version
  assert.equal(s.setReview('hub:dao', { status: 'duyet', on: true, v: 3, vs: [3, 1, 9] }), true); assert.deepEqual(s.art().hub, { dao: [1, 3] }); assert.equal(s.setReview('hub:dao', { status: 'duyet', on: true, v: 3, vs: [] }), false);
});
test('duyệt nhạc: ba chỗ, bài 0 đến 4, không lẫn vào hình', () => {
  const s = new Store(file()), r = { status: 'duyet', on: true };
  assert.equal(s.setReview('nhac:sanh', { ...r, v: 0 }), true); assert.equal(s.setReview('nhac:choi', { ...r, v: 4 }), true); assert.equal(s.setReview('nhac:choi', { ...r, v: 5 }), false); assert.equal(s.setReview('nhac:la', { ...r, v: 1 }), false); assert.equal(s.setReview('map:dinh', { ...r, v: 0 }), false);
  assert.deepEqual(s.art(), { hero: {}, map: {}, item: {}, hub: {}, music: { choi: [4] }, off: [] });
  assert.equal(s.setReview('nhac:sanh', { ...r, v: 4, vs: [4, 1, 9, 2, 0] }), true); assert.deepEqual(s.art().music.sanh, [1, 2, 4]); assert.equal(s.setReview('nhac:sanh', { ...r, v: 4, vs: [] }), false);
  assert.equal(s.setReview('nhac:sanh', { ...r, status: 'sua', v: 1 }), true); assert.equal(s.art().music.sanh, undefined);
  for (const [k, l] of Object.entries(TRACKS)) for (const t of l) { assert.ok(fs.statSync('.' + t.src).size > 1e6, k + ' ' + t.name); assert.ok(t.to - t.from > 30); }
});
test('nhân vật được chơi: phải duyệt và đang bật, tám con vật cũ luôn có', () => {
  assert.equal(HEROES.length, 25); assert.equal(playable().length, 8); assert.ok(!playable().includes('xoai')); assert.ok(playable({ hero: { xoai: 4 }, off: [] }).includes('xoai'));
  assert.ok(!playable({ hero: { xoai: 4 }, off: ['hero:de'] }).includes('de'));
  const r = new Room(() => playable({ hero: { bip: 4 }, off: [] })), c = r.connect(() => {}); r.message(c, { t: 'hello', id: '1', animal: 'bip' }); assert.equal(r.list()[0].animal, 'bip');
  const q = new Room(), d = q.connect(() => {}); q.message(d, { t: 'hello', id: '1', animal: 'bip' }); assert.notEqual(q.list()[0].animal, 'bip');
});
test('màu tay cầm: chỉ màn hình lớn gửi được, sai định dạng thì bỏ', () => {
  const r = new Room(), got = [], pad = r.connect((m) => got.push(m)), host = r.connect(() => {}); r.message(pad, { t: 'hello', id: 'x' }); r.message(pad, { t: 'color', id: 'x', color: '#112233' }); r.message(host, { t: 'host' }); r.message(host, { t: 'color', id: 'x', color: 'url(x)' }); assert.equal(got.filter((m) => m.t === 'color').length, 0);
  r.message(host, { t: 'color', id: 'x', color: '#112233' }); assert.deepEqual(got.at(-1), { t: 'color', color: '#112233' });
});
test('rung tay cầm: chỉ nhận hiệu ứng có trong danh sách', () => {
  const r = new Room(), got = [], pad = r.connect((m) => got.push(m)), host = r.connect(() => {}); r.message(pad, { t: 'hello', id: 'x' }); r.message(host, { t: 'host' });
  r.message(host, { t: 'buzz', id: 'x', ms: 9999, fx: 'point', text: '+1' }); assert.deepEqual(got.at(-1), { t: 'buzz', ms: 600, fx: 'point', text: '+1' });
  r.message(host, { t: 'buzz', id: 'x', ms: 50, fx: 'la' }); assert.deepEqual(got.at(-1), { t: 'buzz', ms: 50 });
});
test('phòng: không trùng con vật, nối lại giữ chỗ, chuyển đúng gói bấm nút', () => {
  const r = new Room(), got = [], host = r.connect((o) => got.push(o)); r.message(host, { t: 'host' });
  const a = r.connect(() => {}), b = r.connect(() => {}); r.message(a, { t: 'hello', id: '1', name: '<b>Tí</b>', animal: 'de' }); r.message(b, { t: 'hello', id: '2', animal: 'de' });
  const l = r.list(); assert.equal(l[0].animal, 'de'); assert.notEqual(l[1].animal, 'de'); assert.ok(!/[<>]/.test(l[0].name));
  r.message(a, { t: 'in', x: 9, y: NaN, a: 1, b: 0, an: 3, bn: 0 }); assert.deepEqual(got.at(-1), { t: 'in', id: '1', x: 1, y: 0, a: true, b: false, an: 3, bn: 0 });
  r.disconnect(a); assert.equal(r.list()[0].online, false); const a2 = r.connect(() => {}); r.message(a2, { t: 'hello', id: '1', animal: 'de' }); assert.equal(r.list().length, 2); assert.equal(r.list()[0].online, true);
});
