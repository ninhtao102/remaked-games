import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Store } from '../server/admin.js';
import { CAO, DIEM, RONG, doan } from '../shared/art/ban-do.js';
import { LAM_ROI, TRO } from '../games/em-be-xoai/danh-sach.js';
import { banMoi, daXong, docLuu, ghiKinh, huongDi, keTiep, tongKinh, xepAi } from '../games/em-be-xoai/luat-truyen.js';
import { mucLuc } from '../tools/cau-doc.mjs';
import { CAU_VUI, LOI_KE } from '../games/em-be-xoai/truyen.js';

test('truyện: bản đồ chương 1 đủ 11 trò, 6 trạm, đúng thứ tự', () => {
  assert.deepEqual(DIEM.filter((d) => d.loai === 'tro').map((d) => d.so), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]); let n = 0; const tram = []; for (const d of DIEM) if (d.loai === 'tro') n = d.so; else tram.push([n, d.loai]);
  assert.deepEqual(tram, [[2, 'chuyen'], [3, 're'], [6, 're'], [7, 'chuyen'], [8, 'chuyen'], [9, 're']]);
});
test('truyện: đường đi liền mạch từ nơi này tới nơi kia, không ra khỏi tờ giấy', () => {
  for (let i = 0; i < DIEM.length - 1; i++) { const l = doan(i, 13), a = l[0], b = l.at(-1); assert.ok(Math.hypot(a[0] - DIEM[i].x, a[1] - DIEM[i].y) < 1, `đầu đoạn ${i}`); assert.ok(Math.hypot(b[0] - DIEM[i + 1].x, b[1] - DIEM[i + 1].y) < 14, `cuối đoạn ${i}`); for (const [x, y] of l) assert.ok(x > 60 && x < RONG - 60 && y > 150 && y < CAO - 60, `đoạn ${i} ra mép`); }
});
test('truyện: địa danh đứng cách nhau đủ xa để không che tên nhau', () => { const l = DIEM.filter((d) => d.loai === 'tro'); for (const a of l) for (const b of l) if (a.so < b.so) assert.ok(Math.abs(a.x - b.x) > 275 || Math.abs(a.y - b.y) > 330, `${a.so} và ${b.so}`); });
test('truyện: lời kể và câu vui đủ, ngắn, không trùng', () => {
  for (const t of TRO.slice(0, 11)) { assert.ok(LOI_KE[t.so]?.length > 20 && LOI_KE[t.so].length < 95, `lời kể trò ${t.so}`); } assert.equal(CAU_VUI.length, 40); assert.equal(new Set(CAU_VUI).size, 40); for (const s of CAU_VUI) assert.ok(s.length <= 56, s);
});
test('truyện: ảnh vẽ sẵn có đủ', () => { for (const f of ['chuong-1', ...Array.from({ length: 11 }, (_, i) => `noi-${i + 1}`)]) assert.ok(fs.statSync(new URL(`../shared/truyen/${f}.webp`, import.meta.url)).size > 5000, f); });

test('truyện: hình nào hiện trong Xưởng thì bấm Duyệt cũng ghi được', () => {
  const s = new Store(path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'duyet-')), 'admin.json')), thu = fs.readdirSync(new URL('../admin/', import.meta.url)).filter((f) => /^baby-mango.*\.js$/.test(f)).flatMap((f) => [...fs.readFileSync(new URL(`../admin/${f}`, import.meta.url), 'utf8').matchAll(/^  (\w+): \{ label:/gm)].map((m) => m[1]));
  assert.ok(thu.length > 25 && thu.includes('trban'), String(thu)); for (const k of new Set(thu)) assert.ok(s.setReview(`${k}:thu-1`, { status: 'duyet', on: true, v: 3, vs: [3] }), k);
});
test('hành trình: từ nơi nào cũng gạt được sang nơi trước và nơi sau, không nhảy cóc', () => {
  for (let so = 1; so <= 11; so++) { const di = new Set(Object.values(huongDi(so)).filter(Boolean)), can = [so - 1, so + 1].filter((n) => n > 0 && n < 12); assert.deepEqual([...di].sort((a, b) => a - b), can, `trò ${so}`); }
});
test('hành trình: chơi lại thì lấy lần nhiều kinh nhất, không cộng chồng', () => {
  const l = banMoi(); ghiKinh(l, 1, [{ i: 0, thuong: 5 }, { i: 1, thuong: 3 }, { i: 2, thuong: 1 }, { i: 3, thuong: 0 }]); ghiKinh(l, 1, [{ i: 3, thuong: 5 }, { i: 0, thuong: 3 }]); assert.deepEqual(tongKinh(l), [5, 3, 1, 5]); ghiKinh(l, 2, [{ i: 2, thuong: 5 }]); assert.deepEqual(tongKinh(l), [5, 3, 6, 5]); assert.deepEqual(daXong(l), [1, 2]);
});
test('hành trình: kinh đi theo người khi đổi ghế, thêm bạn thì máy nhường', () => {
  const g = (id, may = false) => ({ id, may, bo: null }), l = banMoi(); xepAi(l, [g('xoai'), g('chip', true), g('tutu', true), g('mai', true)]); ghiKinh(l, 1, [0, 1, 2, 3].map((i) => ({ i, thuong: [3, 5, 0, 1][i] })));
  xepAi(l, [g('xoai'), g('de'), g('chip', true), g('tutu', true)]); assert.deepEqual(tongKinh(l), [3, 1, 5, 0]); // Be vào thay Mai, Chíp vẫn giữ phần của mình
  xepAi(l, [g('de'), g('xoai'), g('chip', true), g('tutu', true)]); assert.deepEqual(tongKinh(l), [1, 3, 5, 0]); xepAi(l, [g('phi'), g('xoai'), g('chip', true), g('tutu', true)]); assert.deepEqual(tongKinh(l), [1, 3, 5, 0], 'đổi nhân vật vẫn giữ kinh');
});
test('hành trình: tự chỉ nơi tiếp theo, hết phía trước thì quay về trò còn sót', () => {
  const co = [1, 2, 3, 4, 5, 6, 7], l = banMoi(); assert.equal(keTiep(l, co), 2); l.so = 3; l.xong = { 3: [5, 3, 1, 0] }; assert.equal(keTiep(l, co), 4); l.so = 7; l.xong = Object.fromEntries([3, 4, 5, 6, 7].map((n) => [n, [0, 0, 0, 0]])); assert.equal(keTiep(l, co), 1); for (const n of co) l.xong[n] = [0, 0, 0, 0]; assert.equal(keTiep(l, co), null);
});
test('hành trình: bản lưu hỏng thì chơi mới, bản lưu tốt thì đọc lại y nguyên', () => {
  for (const s of [null, '', '{', '{"v":9}', '[]']) assert.deepEqual(docLuu(s), banMoi()); const l = banMoi(); xepAi(l, ['xoai', 'de', 'chip', 'mai'].map((id, i) => ({ id, may: i > 1, bo: { dau: 'nk' } }))); ghiKinh(l, 4, [{ i: 1, thuong: 5 }]); l.so = 5; assert.deepEqual(docLuu(JSON.stringify(l)), l);
  assert.deepEqual(docLuu(JSON.stringify({ ...l, so: 99, xong: { 4: [1, 2], 50: [0, 0, 0, 0], 2: [0, -1, 0, 0] } })), { ...l, so: 1, xong: {} });
});
test('hành trình: lời kể của các trò đã làm đều có tiếng Trúc Ly', () => { const co = mucLuc().cau; for (const t of LAM_ROI.filter((q) => q.so <= 11)) assert.ok(co[LOI_KE[t.so]], `trò ${t.so}`); });
