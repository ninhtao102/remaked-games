// Gom mọi câu mà giọng đọc có thể nói, để đọc sẵn thành file (docs/15-dieu-khien-va-giong-doc.md).
//   node tools/cau-doc.mjs          in cả danh sách
//   node tools/cau-doc.mjs --thieu  chỉ in câu chưa có tiếng, dạng JSON cho tools/doc-giong.py
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CAU, CO_TEN, chuan } from '../shared/cau-doc.js';
import { HEROES } from '../shared/roster.js';
import { TRO, CHUONG } from '../games/em-be-xoai/danh-sach.js';
import { LOI_KE } from '../games/em-be-xoai/truyen.js';
import { GIONG_PHIM, LOI_PHIM, PHIM } from '../games/em-be-xoai/loi-phim.js';
import { HD } from '../shared/art/bang-van-dong.js';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), doc = (f) => fs.readFileSync(path.join(GOC, f), 'utf8');
/** Tên màn và tên ô viết thẳng trong code. Chuỗi có ${…} thì khai báo ở phần `DONG` bên dưới. */
const FILE = ['games/xich-lo/main.js', 'games/xich-lo/duong.js', 'games/xich-lo/luat.js', 'games/em-be-xoai/main.js', 'games/em-be-xoai/hanh-trinh.js', 'games/non-bay/main.js', 'games/non-bay/arenas.js', 'shared/van-dong/man.js', 'shared/ui.js', 'web/hub.js'];
export function tinh(nguon) { const ra = []; for (const m of nguon.matchAll(/\b(?:title|name|doc): (?:'((?:[^'\\]|\\.)+)'|`([^`$]+)`)/g)) { const s = chuan(m[1] ?? m[2]); if (/\p{Lu}|\p{L}{2}/u.test(s) && !/^[a-z-]+$/.test(s)) ra.push(s); } return ra; }
/** Câu ghép từ số. */
const so = (a, b, f) => Array.from({ length: b - a + 1 }, (_, i) => f(a + i));
const DONG = ['Xong', 'Tắt tiếng', ...Object.values(PHIM).map((p) => p.ten), ...so(1, 8, (n) => `${n} bạn`), ...[5, 10, 15, 30].map((n) => `${n} phút`), ...so(1, 20, (n) => `Chơi ${n} trò`), ...so(1, 20, (n) => `Hết trò ${n}!`), ...so(1, 3, (n) => `Hết đường ${n}!`), ...so(1, 9, (n) => `Lượt ${n}!`), ...['Phe Đỏ', 'Phe Xanh'].flatMap((t) => [`${t} vô địch!`, `${t} thắng hiệp!`]), ...['Dễ', 'Thường', 'Ác mộng'].flatMap((t) => [t, `Máy: ${t}`]), ...CHUONG.map((q) => `Chương ${q.so}: ${q.ten}`)];
export function tatCa() {
  const l = [...LOI_PHIM, ...Object.values(CAU), ...FILE.flatMap((f) => tinh(doc(f))), ...DONG, ...TRO.map((t) => t.ten), ...CHUONG.map((q) => q.ten), ...TRO.filter((t) => t.nap || t.thu).flatMap((t) => [t.cau + '!', LOI_KE[t.so]]), ...HEROES.flatMap((h) => Object.values(CO_TEN).map((f) => f(h.name))), ...Object.values(HD).flatMap((h) => [...h.buoc.map((b) => b.chu), ...h.the.map((q) => q.a), h.thu + '!', h.nho + '!'])];
  const cd = doc('shared/caidat.js'); for (const m of cd.matchAll(/<strong>([^<$]+)<\/strong>/g)) l.push(m[1]); for (const m of cd.matchAll(/doc: '([^']+)'/g)) l.push(m[1]);
  return [...new Set(l.map(chuan).filter(Boolean))];
}
/** Câu của phim có người dẫn riêng, đi kèm tên giọng: [câu, giọng]. */
const PHIM_DOC = new Set(LOI_PHIM.map(chuan));
export const mucLuc = () => { try { return JSON.parse(doc('shared/giong/muc-luc.json')); } catch { return { giong: '', cau: {} }; } };
if (process.argv[1] === fileURLToPath(import.meta.url)) { const co = mucLuc().cau, l = tatCa(); if (process.argv.includes('--thieu')) console.log(JSON.stringify(l.filter((s) => !co[s]).map((s) => (PHIM_DOC.has(s) ? [s, GIONG_PHIM] : s)))); else console.log(l.join('\n') + `\n\n${l.length} câu, ${l.filter((s) => !co[s]).length} câu chưa có tiếng, ${l.reduce((a, s) => a + s.length, 0)} chữ cái`); }
