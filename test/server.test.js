import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Store } from '../server/admin.js';
import { boSung } from '../server/kho.js';
import { DUONG, Track } from '../games/xich-lo/duong.js';
import { Room } from '../server/room.js';
import { TRACKS } from '../shared/tracks.js';
import { HEROES, playable } from '../shared/roster.js';

const file = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'xq-')), 'admin.json');
test('đưa lên mạng: kho chỉ nhận thêm mục còn thiếu, mục đã có trên mạng không bị đè', () => {
  const kho = { options: {}, review: { 'man8:a': { status: 'sua', v: 2 } } }, nha = { review: { 'man8:a': { status: 'duyet', v: 1 }, 'man9:b': { status: 'duyet', v: 3 } } };
  assert.equal(boSung(kho, nha), 1); assert.deepEqual(kho.review, { 'man8:a': { status: 'sua', v: 2 }, 'man9:b': { status: 'duyet', v: 3 } }); assert.equal(boSung(kho, nha), 0); assert.equal(boSung(kho, {}), 0);
});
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
  assert.deepEqual(s.art(), { hero: { de: 4 }, map: {}, item: {}, hub: { dao: [2] }, music: {}, xe: {}, duong: {}, do: {}, phuc: {}, trung: {}, vach: {}, canh: {}, man: {}, na: {}, ho: {}, man2: {}, ot: {}, dang: {}, san3: {}, man3: {}, cot4: {}, dang4: {}, canh4: {}, man4: {}, san5: {}, dang5: {}, canh5: {}, man5: {}, tuong6: {}, dang6: {}, canh6: {}, man6: {}, sach7: {}, vua7: {}, canh7: {}, man7: {}, ngua8: {}, dang8: {}, canh8: {}, man8: {}, dao9: {}, dang9: {}, canh9: {}, man9: {}, trphim: {}, trtranh: {}, trcho: {}, trban: {}, trnoi: {}, trbang: {}, vd: {}, off: ['map:dinh'] });
  // sảnh duyệt được nhiều version
  assert.equal(s.setReview('hub:dao', { status: 'duyet', on: true, v: 3, vs: [3, 1, 9] }), true); assert.deepEqual(s.art().hub, { dao: [1, 3] }); assert.equal(s.setReview('hub:dao', { status: 'duyet', on: true, v: 3, vs: [] }), false);
});
test('duyệt hình Baby Mango: mọi loại, nhiều version', () => {
  const s = new Store(file()), r = { status: 'duyet', on: true, v: 3 };
  for (const id of ['phuc:dau-dt', 'man:the-bon-ban', 'canh:khung-canh', 'vach:vach-nui', 'na:na-nguoi', 'ho:ho-thac', 'vd:gio-tay', 'man2:the-tro-choi-2', 'ot:ot-va-da', 'dang:an-ot', 'san3:dao-may', 'man3:the-tro-choi-3', 'cot4:cot-nhu-y', 'dang4:om-keo', 'canh4:long-cung', 'san5:mui-ten', 'dang5:xoay-tit', 'canh5:bai-bien', 'man5:chon-anh-5', 'tuong6:lo-net', 'dang6:the-duc-1', 'canh6:cong-am-phu', 'man6:chon-anh-6', 'sach7:trang-bay', 'vua7:vua-ngoi', 'canh7:dien-diem-vuong', 'man7:chon-anh-7', 'ngua8:ngua-troi', 'dang8:om-co', 'canh8:san-ngua', 'man8:chon-anh-8', 'dao9:chong-dao', 'dang9:bung-dao', 'canh9:vuon-dao', 'man9:chon-anh-9', 'nhac:nhay5', 'man4:giay-cot']) assert.equal(s.setReview(id, { ...r, vs: [3] }), true, id);
  assert.equal(s.setReview('trung:trung-da', { ...r, vs: [3, 1, 9] }), true); assert.deepEqual(s.art().trung, { 'trung-da': [1, 3] }); assert.deepEqual(s.art().phuc, { 'dau-dt': [3] }); assert.equal(s.setReview('trung:trung-da', { ...r, vs: [] }), false);
});
test('duyệt nhạc: ba chỗ, bài 0 đến 4, không lẫn vào hình', () => {
  const s = new Store(file()), r = { status: 'duyet', on: true };
  assert.equal(s.setReview('nhac:sanh', { ...r, v: 0 }), true); assert.equal(s.setReview('nhac:choi', { ...r, v: 4 }), true); assert.equal(s.setReview('nhac:choi', { ...r, v: 5 }), false); assert.equal(s.setReview('nhac:la', { ...r, v: 1 }), false); assert.equal(s.setReview('map:dinh', { ...r, v: 0 }), false);
  assert.deepEqual(s.art(), { hero: {}, map: {}, item: {}, hub: {}, music: { choi: [4] }, xe: {}, duong: {}, do: {}, phuc: {}, trung: {}, vach: {}, canh: {}, man: {}, na: {}, ho: {}, man2: {}, ot: {}, dang: {}, san3: {}, man3: {}, cot4: {}, dang4: {}, canh4: {}, man4: {}, san5: {}, dang5: {}, canh5: {}, man5: {}, tuong6: {}, dang6: {}, canh6: {}, man6: {}, sach7: {}, vua7: {}, canh7: {}, man7: {}, ngua8: {}, dang8: {}, canh8: {}, man8: {}, dao9: {}, dang9: {}, canh9: {}, man9: {}, trphim: {}, trtranh: {}, trcho: {}, trban: {}, trnoi: {}, trbang: {}, vd: {}, off: [] });
  assert.equal(s.setReview('nhac:sanh', { ...r, v: 4, vs: [4, 1, 9, 2, 0] }), true); assert.deepEqual(s.art().music.sanh, [1, 2, 4]); assert.equal(s.setReview('nhac:sanh', { ...r, v: 4, vs: [] }), false);
  assert.equal(s.setReview('nhac:sanh', { ...r, status: 'sua', v: 1 }), true); assert.equal(s.art().music.sanh, undefined);
  assert.equal(s.setReview('nhac:nhay5', { ...r, v: 0, vs: [0] }), true); assert.deepEqual(s.art().music.nhay5, [0], 'trò nhảy: 0 là bài em soạn'); assert.equal(s.setReview('nhac:nhay5', { ...r, v: 2, vs: [2, 0] }), true); assert.deepEqual(s.art().music.nhay5, [0, 2]);
  const tep = Object.values(TRACKS).flat().map((t) => '.' + t.src), coNhac = tep.some((f) => fs.existsSync(f)); // file nhạc không có trong kho code, bản mới tải về thì bỏ qua phần này
  for (const [k, l] of Object.entries(TRACKS)) for (const t of l) { if (coNhac) assert.ok(fs.statSync('.' + t.src).size > 1e6, k + ' ' + t.name); assert.ok(t.to - t.from > 30); }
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
test('đo độ trễ: màn hình lớn gửi ping, đúng tay cầm đó trả pong', () => {
  const r = new Room(), ra = [], ve = [], pad = r.connect((m) => ra.push(m)), host = r.connect((m) => ve.push(m)); r.message(pad, { t: 'hello', id: 'x' }); r.message(host, { t: 'host' }); r.message(host, { t: 'ping', id: 'x', k: 1234 }); assert.deepEqual(ra.at(-1), { t: 'ping', k: 1234 }); r.message(pad, { t: 'pong', k: 1234 }); assert.deepEqual(ve.at(-1), { t: 'pong', id: 'x', k: 1234 });
  const n = ra.length; r.message(pad, { t: 'ping', id: 'x', k: 1 }); assert.equal(ra.length, n, 'tay cầm không tự gửi ping được');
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

test('duyệt đồ Xích Lô: được nhiều version cùng lúc, vào đúng ngăn', () => {
  const s = new Store(file()), r = { status: 'duyet', on: true, v: 3 }; assert.equal(s.setReview('xe:tre', r), true); assert.equal(s.setReview('duong:pho', { ...r, vs: [3, 1] }), true); assert.equal(s.setReview('do:ot', { ...r, on: false }), true);
  assert.equal(s.setReview('duong:pho', { ...r, v: 4 }), false); assert.deepEqual([s.art().xe, s.art().duong, s.art().do, s.art().off], [{ tre: [3] }, { pho: [1, 3] }, {}, ['do:ot']]);
});

test('chín đường đua: khép kín, cua không quá gắt, không chìm dưới sàn, nhánh cầu vượt đủ cao', () => {
  assert.equal(DUONG.length, 9); assert.equal(new Set(DUONG.map((d) => d.id)).size, 9); assert.deepEqual([...new Set(DUONG.map((d) => d.world))], ['lang', 'dochoi', 'vutru']);
  for (const def of DUONG) {
    const t = new Track(def), a = t.at(0), b = t.at(t.len - 0.001); assert.ok(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 0.1, def.id); assert.ok(t.len > 400 && t.len < 650, def.id);
    for (const s of t.s) { assert.ok(Math.abs(s.k) * def.w / 2 < 0.75, `${def.id} cua gắt ở ${s.d | 0}`); if (def.floor !== undefined) assert.ok(s.y - Math.abs(Math.tan(s.bank)) * def.w / 2 > def.floor - 0.03, `${def.id} chìm ở ${s.d | 0}`); }
    for (let i = 0; i < t.n; i += 3) for (let j = i + 25; j < t.n; j += 3) { if (t.n - j + i < 25) continue; const p = t.s[i], q = t.s[j]; if (Math.hypot(p.x - q.x, p.z - q.z) < def.w + 2) assert.ok(Math.abs(p.y - q.y) > 5.5, `${def.id} hai nhánh chạm nhau ở ${p.d | 0} và ${q.d | 0}`); }
    for (const d of [10, t.len * 0.4, t.len * 0.8]) for (const off of [-3, 0, 3]) { const p = t.point(d, off), n = t.near(p.x, p.z, -1, p.y); assert.ok(Math.abs(n.off - off) < 0.3 && Math.abs(n.d - d) < 1.2, `${def.id} tìm sai chỗ`); }
    assert.equal(t.gifts.length, 4); assert.ok([...t.boosts, ...t.ramps].every((x) => Math.min(x.d, t.len - x.d) > 14), `${def.id} đặt đồ sát vạch xuất phát`);
  }
});

test('Hai server cùng mở một file duyệt: cái nào lưu cũng giữ phần của cái kia', () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'xq-')), 'admin.json'), a = new Store(f), b = new Store(f), r = { status: 'duyet', on: true, v: 3 };
  assert.ok(a.setReview('vd:ban-mau', r)); assert.ok(b.setReview('vd:gio-tay', r)); assert.ok(a.setReview('vd:vao-cho', r)); assert.deepEqual(Object.keys(new Store(f).art().vd).sort(), ['ban-mau', 'gio-tay', 'vao-cho']); assert.deepEqual(Object.keys(b.art().vd).length, 3);
});

test('trò nhảy: cái vuốt của điện thoại tới được màn hình lớn, số lạ thì chặn', () => {
  const r = new Room(), got = [], host = r.connect((o) => got.push(o)), a = r.connect(() => {}); r.message(host, { t: 'host' }); r.message(a, { t: 'hello', id: '1' });
  r.message(a, { t: 'in', x: 0, y: 0, an: 0, bn: 0, v: 3, g: 405, vt: 9999, q: 1.25 }); const m = got.at(-1); assert.equal(m.v, 3); assert.equal(m.g, 45); assert.equal(m.vt, 400); assert.equal(m.q, 1.25); r.message(a, { t: 'in', x: 0, y: 0, an: 0, bn: 0, v: 4, q: 'x' }); assert.equal(got.at(-1).q, 0); r.message(a, { t: 'in', x: 0, y: 0, an: 0, bn: 0 }); assert.ok(!('v' in got.at(-1)), 'trò khác không gửi thêm gì');
});
