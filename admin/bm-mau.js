// Bốn bạn mẫu cho mọi hình Baby Mango trong admin. Chỉ lấy nhân vật đang bật và đúng version trong cấu hình.
import { CHO_NGOI } from '/shared/art/trung-da.js';
import { WHO, nameOf } from '/shared/who.js';
export const C = CHO_NGOI.map((n) => n.color), chon = (l) => l.find((id) => WHO.includes(id)) ?? WHO[0];
export const AI = [[['xoai', 'nghe'], 'nk'], [['de', 'mai'], 'dt'], [['nghe', 'va'], 'bg'], [['muop', 'vay'], 'st']].map(([l, b]) => [chon(l), b]), TEN = AI.map(([a]) => nameOf(a));
export const it = (id, name, note, o = {}) => ({ id, name, note, world: 'chung', one: true, ...o }), man = (id, name, note) => it(id, name, note, { mot: true, from: 3 });
