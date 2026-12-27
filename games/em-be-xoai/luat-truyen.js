// Luật của hành trình Phiêu lưu: đi đâu, kinh của ai, nhớ chỗ đang chơi. Chỉ tính toán, không vẽ (docs/games/em-be-xoai-cot-truyen.md).
import { DIEM } from '../../shared/art/ban-do.js';

const NOI = DIEM.filter((d) => d.loai === 'tro'), HUONG = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
/** Từ trò `so`, gạt hướng nào thì tới trò nào. 0 là hướng đó không có đường. Chỉ đi sang nơi liền trước hoặc liền sau. */
export function huongDi(so) {
  const i = NOI.findIndex((d) => d.so === so), a = NOI[i], ra = {};
  for (const [h, [x, y]] of Object.entries(HUONG)) { let m = 0.25; ra[h] = 0; for (const b of [NOI[i + 1], NOI[i - 1]]) if (b) { const c = ((b.x - a.x) * x + (b.y - a.y) * y) / Math.hypot(b.x - a.x, b.y - a.y); if (c > m) { m = c; ra[h] = b.so; } } } return ra;
}

/* ---------- Bản lưu ---------- */
/** so: đang đứng ở trò nào. ai: bốn ghế [{ id, may, bo }]. xong: { [trò]: [kinh của từng ghế] }. phim: đã chiếu phim mở đầu cho chuyến này. */
export const banMoi = () => ({ v: 1, so: 1, ai: null, xong: {} });
/** Đọc bản lưu, hỏng chỗ nào thì coi như chơi mới. */
export function docLuu(s) {
  let q; try { q = JSON.parse(s); } catch { return banMoi(); } if (q?.v !== 1) return banMoi(); const bon = (l) => Array.isArray(l) && l.length === 4;
  const xong = {}; for (const [k, l] of Object.entries(q.xong ?? {})) if (NOI.some((d) => d.so === Number(k)) && bon(l) && l.every((n) => Number.isInteger(n) && n >= 0 && n <= 10)) xong[k] = l;
  return { v: 1, so: NOI.some((d) => d.so === q.so) ? q.so : 1, ai: bon(q.ai) && q.ai.every((g) => typeof g?.id === 'string') ? q.ai.map((g) => ({ id: g.id, may: !!g.may, bo: g.bo ?? null })) : null, xong, ...(q.phim ? { phim: 1 } : {}) };
}
export const daXong = (luu) => Object.keys(luu.xong).map(Number).sort((a, b) => a - b);
/** Kinh của từng ghế, cộng mọi trò đã chơi. */
export const tongKinh = (luu) => [0, 1, 2, 3].map((i) => Object.values(luu.xong).reduce((s, l) => s + l[i], 0));
/**
 * Bốn bạn đang ngồi khác lúc lưu thì xếp kinh theo người: đúng nhân vật thì giữ phần của mình, người thật nhận phần của người thật,
 * có thêm người thì máy nhường ghế. Trả về thứ tự cũ của từng ghế mới.
 */
export function xepAi(luu, ghe) {
  const moi = ghe.map((g) => ({ id: g.id, may: !!g.may, bo: g.bo ?? null })), cu = luu.ai, tu = [null, null, null, null]; if (!cu) { luu.ai = moi; return [0, 1, 2, 3]; }
  const con = new Set([0, 1, 2, 3]), lay = (hop) => moi.forEach((g, i) => { if (tu[i] == null) for (const k of con) if (hop(g, cu[k])) { tu[i] = k; con.delete(k); break; } });
  lay((g, c) => g.id === c.id && g.may === c.may); lay((g, c) => !g.may && !c.may); lay((g, c) => g.may && c.may); lay(() => true);
  for (const k of Object.keys(luu.xong)) luu.xong[k] = tu.map((i) => luu.xong[k][i]); luu.ai = moi; return tu;
}
/** Ghi kinh của một trò. Chơi lại thì mỗi bạn lấy lần được nhiều nhất. `hang`: [{ i, thuong }]. */
export function ghiKinh(luu, so, hang) { const l = [...(luu.xong[so] ?? [0, 0, 0, 0])]; for (const h of hang) l[h.i] = Math.max(l[h.i], h.thuong); luu.xong[so] = l; }
/** Nơi nên tới tiếp: trò chưa chơi gần nhất ở phía trước, hết thì quay về trò còn sót. `co`: các trò đã làm. null là đã chơi hết. */
export function keTiep(luu, co) { const l = NOI.map((d) => d.so).filter((n) => co.includes(n) && !luu.xong[n]); return l.find((n) => n > luu.so) ?? l[0] ?? null; }
