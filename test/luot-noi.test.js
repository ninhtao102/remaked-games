// Trong trận mỗi lúc chỉ một giọng: anh dặn 26/12/2026.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LN, xetNoi } from '../shared/luot-noi.js';

test('ngoài trận: câu mới cắt câu cũ, câu nhắc thì nhường', () => {
  assert.equal(xetNoi({ dang: false }), 'noi'); assert.equal(xetNoi({ dang: true }), 'cat'); assert.equal(xetNoi({ dang: true }, { nhe: true }), 'bo');
});
test('trong trận: không câu thường nào cắt hay nối đuôi câu khác', () => {
  assert.equal(xetNoi({ tran: true, dang: true }), 'bo'); assert.equal(xetNoi({ tran: true, nghi: 2 }), 'bo'); assert.equal(xetNoi({ tran: true, nghi: 2 }, { nhe: true }), 'bo'); assert.equal(xetNoi({ tran: true, nghi: LN.gian }), 'noi');
});
test('câu không được mất thì chờ, chỉ menu và kết thúc trận mới cắt', () => {
  assert.equal(xetNoi({ tran: true, dang: true }, { can: true }), 'cho'); assert.equal(xetNoi({ tran: true, nghi: 0.5 }, { can: true }), 'noi'); assert.equal(xetNoi({ tran: true, dang: true }, { ngay: true }), 'cat');
});
test('game nào có trận cũng bật và tắt chế độ trong trận', () => {
  for (const f of ['em-be-xoai/tro/trung-da.js', 'em-be-xoai/tro/ban-na.js', 'xich-lo/main.js', 'non-bay/main.js']) { const s = fs.readFileSync(new URL('../games/' + f, import.meta.url), 'utf8'); assert.match(s, /trongTran\(true\)/, f); assert.match(s, /trongTran\(false\)/, f); }
});
