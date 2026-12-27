// Phần không cần Cloudflare vẫn thử được: thẻ và vé, đếm lần sai, cắt khúc nhạc. Thử cả web thì chạy cloudflare/thu.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HAN_VE, dai, dung, lam, the } from '../cloudflare/ve.js';
import { CHO, SAI_CA_NGAY, moi, sai, xet } from '../cloudflare/dem-sai.js';
import { khuc } from '../cloudflare/tep.js';

test('cloudflare: vé hết hạn, sai khóa, sửa ngày, dùng lẫn loại đều bị từ chối', () => {
  const t = 1.8e12, v = lam('k', 've', HAN_VE, t); assert.ok(dung('k', 've', v, t + HAN_VE - 1)); assert.ok(!dung('k', 've', v, t + HAN_VE + 1));
  assert.ok(!dung('k2', 've', v, t)); assert.ok(!dung('k', 'the', v, t)); assert.ok(!dung(null, 've', v, t)); assert.ok(!dung('k', 've', v.replace(/^[^.]+/, 'zzzzzzzzz'), t));
  for (const x of [undefined, null, '', '.', 'a.b', v + 'x']) assert.ok(!dung('k', 've', x, t)); assert.equal(the('a=1; xq=abc; b=2'), 'abc'); assert.equal(the('axq=abc'), null);
});
test('cloudflare: sai năm lần chờ 15 phút, hết giờ thì được thử lại', () => {
  const s = moi(), t = 1.8e12; assert.deepEqual([1, 2, 3, 4, 5].map(() => { assert.equal(xet(s, 'a', t), null); return sai(s, 'a', t); }), [4, 3, 2, 1, 0]);
  assert.equal(xet(s, 'a', t).cho, CHO / 1000); assert.equal(xet(s, 'b', t), null); assert.equal(xet(s, 'a', t + CHO), null); assert.deepEqual(s.dia, {}, 'hết hạn thì dọn đi');
});
test('cloudflare: cả web sai quá nhiều thì nghỉ tới hôm sau, tính theo giờ Việt Nam', () => {
  const s = moi(), t = Date.UTC(2026, 11, 27, 16, 59); xet(s, 'x', t); for (let i = 0; i < SAI_CA_NGAY; i++) sai(s, 'may' + i, t);
  assert.deepEqual(xet(s, 'moi', t), { het: true }); assert.equal(xet(s, 'moi', t + 2 * 60e3), null, '0 giờ 1 phút ở Việt Nam');
});
test('cloudflare: đếm địa chỉ IPv6 theo cả dải của một nhà', () => {
  assert.equal(dai('2001:db8:1:2:aaaa::1'), dai('2001:0db8:1:2:bbbb:1:2:3')); assert.notEqual(dai('2001:db8:1:2::1'), dai('2001:db8:1:3::1')); assert.equal(dai('2001:db8::1'), '2001:db8:0:0'); assert.equal(dai('203.0.113.9'), '203.0.113.9'); assert.equal(dai(null), 'khong-ro');
});
test('cloudflare: cắt khúc nhạc', () => {
  assert.deepEqual(khuc('bytes=0-', 100), [0, 99]); assert.deepEqual(khuc('bytes=10-19', 100), [10, 19]); assert.deepEqual(khuc('bytes=-30', 100), [70, 99]); assert.deepEqual(khuc('bytes=90-500', 100), [90, 99]);
  assert.equal(khuc('bytes=100-', 100), false); assert.equal(khuc(null, 100), null); assert.equal(khuc('bytes=-', 100), null); assert.equal(khuc('bytes=0-1,5-6', 100), null);
});
