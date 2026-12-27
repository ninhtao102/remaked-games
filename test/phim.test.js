// Phim truyện Baby Mango: cảnh nào cũng có đoạn nhạc riêng, nốt nhạc viết đúng cách, câu nào cũng đã thu giọng.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DOAN, lichNhac } from '../shared/nhac-phim.js';
import { PHIM } from '../games/em-be-xoai/loi-phim.js';
import { TIENG } from '../games/em-be-xoai/tieng-phim.js';
import { banMoi, docLuu } from '../games/em-be-xoai/luat-truyen.js';

const canh = Object.values(PHIM).flatMap((p) => p.canh);
test('phim: cảnh nào cũng có đoạn nhạc, nốt chỉ nằm trong năm bậc', () => {
  for (const [ten] of canh) assert.ok(DOAN[ten], ten);
  for (const [ten, d] of Object.entries(DOAN)) for (const s of d.ca.split(' ')) assert.match(s, /^([.-]|\^?[DEFAB][4-6]|[DEFAB][4-6]\/[DEFAB][4-6])$/, `${ten}: ${s}`);
});
test('phim: phách co giãn vừa cảnh, không lệch quá 15 phần trăm', () => {
  for (const p of Object.values(PHIM)) { let t = 2.4; const l = p.canh.map(([ten, , dai]) => { const o = { ten, tu: t, dai }; t += dai; return o; }), n = lichNhac(l); assert.equal(n[0].ten, 'bia'); for (const c of n) assert.ok(Math.abs(c.dai / c.n / 0.789 - 1) < 0.15, `${c.ten} ${c.dai / c.n}`); }
});
test('phim: câu nào cũng có tiếng đọc', () => {
  const { cau } = JSON.parse(fs.readFileSync(new URL('../shared/giong/muc-luc.json', import.meta.url)));
  for (const [, loi] of canh) if (loi) assert.ok(fs.existsSync(new URL(`../shared/giong/${cau[loi]?.[0]}.mp3`, import.meta.url)), loi);
});
test('phim: tiếng động có thật, xếp theo giờ và kêu trước lúc cảnh hết', () => {
  const am = fs.readFileSync(new URL('../shared/audio.js', import.meta.url), 'utf8'), co = (k) => new RegExp(`^ {2}${k}: `, 'm').test(am);
  for (const [ten, , dai] of canh) { const T = TIENG[ten]; assert.ok(T, ten); let cu = -1; for (const [s, k] of T.dong ?? []) { assert.ok(co(k), `${ten}: ${k}`); assert.ok(s >= cu, `${ten}: ${k} lộn giờ`); assert.ok(s < dai - 0.5, `${ten}: ${k} kêu sau khi cảnh hết`); cu = s; } for (const k of T.nen) assert.match(am, new RegExp(`\\b${k}: (bed\\(|\\[)`), k); }
});
test('phim: chuyến đi nhớ là đã chiếu phim, đi lại từ đầu thì chiếu lại', () => {
  assert.equal(docLuu(JSON.stringify({ ...banMoi(), phim: 1 })).phim, 1); assert.equal(docLuu(JSON.stringify(banMoi())).phim, undefined); assert.equal(banMoi().phim, undefined);
});
