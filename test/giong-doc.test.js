// Mọi câu game có thể đọc đều phải có sẵn tiếng, kẻo đang chơi lại nghe giọng máy xen vào.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { HD } from '../shared/art/bang-van-dong.js';

const goc = new URL('..', import.meta.url).pathname, muc = JSON.parse(fs.readFileSync(goc + 'shared/giong/muc-luc.json', 'utf8'));
test('mọi câu đều có file tiếng', () => {
  const thieu = JSON.parse(execFileSync('node', ['tools/cau-doc.mjs', '--thieu'], { cwd: goc, encoding: 'utf8' })); assert.deepEqual(thieu, []);
  for (const [cau, [ma]] of Object.entries(muc.cau)) { const f = `${goc}shared/giong/${ma}.mp3`; assert.ok(fs.existsSync(f) && fs.statSync(f).size > 1500, `${cau}: file hỏng hoặc thiếu`); }
});
test('độ dài đọc hợp với số chữ', () => {
  for (const [cau, [, giay]] of Object.entries(muc.cau)) { const tieng = cau.split(/\s+/).length; assert.ok(giay > 0.12 * tieng && giay < 0.75 * tieng + 1.2, `${cau}: ${giay} giây cho ${tieng} tiếng`); }
});
test('từng bước trong tờ hướng dẫn đều có câu đọc', () => {
  for (const [k, hd] of Object.entries(HD)) for (const b of hd.buoc) { assert.ok(muc.cau[b.chu], `${k}: ${b.chu}`); assert.ok(muc.cau[hd.the[b.the].a], `${k}: ${hd.the[b.the].a}`); }
});
