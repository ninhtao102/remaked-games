import test from 'node:test';
import assert from 'node:assert/strict';
import { chiaNhom, conCho, demCho, docDiaChi } from '../admin/nhom.js';
import { OPTIONS } from '../shared/options.js';

const h = (id, them = {}) => ({ id, ...them }), W = { lang: 'Làng', vutru: 'Vũ trụ' };
const K = { hub: { label: 'Sảnh', list: [h('dao', { world: 'lang' })] }, hero: { label: 'Nhân vật', list: [h('xoai', { world: 'lang' }), h('meo', { world: 'vutru' })] }, map: { label: 'Bản đồ', list: [h('ao', { world: 'lang' })] }, item: { label: 'Vật phẩm', list: [h('non', { world: 'lang' })] },
  xe: { label: 'Ba kiểu xe', list: [h('mui')] }, duong: { label: 'Đường đua', sets: [{ set: 'vn', label: 'Việt Nam' }, { set: 'goc', label: 'Gốc' }], list: [h('hn', { set: 'vn' }), h('lang', { set: 'goc' })] },
  man12: { label: 'Trò 12: Các màn', list: [h('a')] }, phuc: { label: 'Trang phục', list: [h('mu')] }, cho: { label: 'Truyện: Màn chờ', list: [h('t1')] }, ban: { label: 'Truyện: Bản đồ', list: [h('t2')] }, da: { label: 'Trò 2: Đá', list: [h('b'), h('c')] }, man2: { label: 'Trò 2: Các màn', list: [h('d')] }, vd: { label: 'Vận động', list: [h('e')] } };
const cay = chiaNhom(K, { WORLDS: W, OPTIONS, xichlo: ['xe', 'duong'], mango: ['man12', 'cho', 'phuc', 'da', 'man2', 'ban'], vandong: ['vd'], tenTro: { 2: 'Bắn ná' } }), nhom = (id) => cay.find((g) => g.id === id);

test('xưởng: hình nào cũng nằm đúng một chỗ, trò mới tự thành tab, xếp theo số', () => {
  assert.deepEqual(nhom('mango').tab.map((t) => t.label), ['2. Bắn ná', 'Trò 12', 'Phần truyện', 'Trang phục']); assert.deepEqual(nhom('mango').tab[2].muc.map((m) => m.label), ['Màn chờ', 'Bản đồ']); assert.deepEqual(nhom('mango').tab[0].muc.map((m) => m.label), ['Đá', 'Các màn']);
  const co = cay.flatMap((g) => g.tab.flatMap((t) => (t.muc ?? []).flatMap((m) => m.list.map((i) => `${m.kind}:${i.id}`)))).sort(); assert.deepEqual(co, Object.entries(K).flatMap(([k, q]) => q.list.map((i) => `${k}:${i.id}`)).sort());
  const id = cay.flatMap((g) => g.tab.map((t) => t.id)); assert.equal(new Set(id).size, id.length);
});
test('xưởng: nhóm cấu hình nào cũng có chỗ, không trùng', () => { assert.deepEqual(nhom('opt').tab.flatMap((t) => t.opt).sort(), OPTIONS.map((g) => g.group).sort()); });
test('xưởng: đếm hình chờ, bỏ hình đang tắt', () => {
  const kq = { 'da:b': { status: 'duyet', on: true }, 'da:c': { status: 'sua', on: true }, 'man2:d': { status: 'cho', on: false } }, rev = (k, i) => kq[`${k}:${i}`] ?? { status: 'cho', on: true };
  assert.equal(demCho(nhom('mango').tab[0], rev), 1); assert.equal(demCho(nhom('opt').tab[0], rev), 0); assert.equal(demCho({ id: 'nhac' }, rev, [h('sanh')]), 1); assert.ok(!conCho({ status: 'cho', on: false }));
});
test('xưởng: địa chỉ cũ vẫn mở đúng chỗ', () => {
  for (const [a, b] of [['#hero', ['chung', 'hero', undefined]], ['#mango', ['mango']], ['#vandong', ['dieukhien', 'vd', undefined]], ['#mango/tro2/man2', ['mango', 'tro2', 'man2']], ['#mango/tro9', ['mango']], ['#cho/mango', ['cho', 'mango', undefined]], ['#bay', null], ['', null]]) assert.deepEqual(docDiaChi(cay, a)?.slice(0, b?.length) ?? null, b, a);
});
