// Thẻ vào cửa và vé QR: chuỗi "hết hạn lúc nào" kèm chữ ký, không có khóa thì không tự làm ra được.
import { createHmac, createHash, timingSafeEqual } from 'node:crypto';

export const NHO = 90 * 864e5;        // thiết bị nhập đúng thì nhớ 90 ngày
export const HAN_VE = 10 * 60e3;      // vé trong mã QR dùng được 10 phút

const ky = (khoa, loai, het) => createHmac('sha256', khoa).update(`${loai}.${het}`).digest('base64url');
/** loai: 'the' là thẻ nằm trong thiết bị, 've' là vé trong mã QR. Hai loại không dùng lẫn được. */
export const lam = (khoa, loai, song, luc = Date.now()) => { const het = (luc + song).toString(36); return `${het}.${ky(khoa, loai, het)}`; };
export const giong = (a, b) => { const h = (x) => createHash('sha256').update(String(x)).digest(); return timingSafeEqual(h(a), h(b)); };
export function dung(khoa, loai, chuoi, luc = Date.now()) {
  const m = /^([0-9a-z]{1,12})\.([\w-]{43})$/.exec(chuoi ?? ''); if (!khoa || !m) return false;
  return parseInt(m[1], 36) > luc && giong(m[2], ky(khoa, loai, m[1]));
}
export const the = (cookie) => /(?:^|;\s*)xq=([^;]+)/.exec(cookie ?? '')?.[1] ?? null;
/** Nhà mạng cấp cho mỗi nhà cả một dải IPv6, đổi số cuối là ra địa chỉ mới, nên đếm lần sai theo dải /64. */
export function dai(ip) {
  if (!ip?.includes(':')) return ip || 'khong-ro';
  const [dau, cuoi] = ip.split('::'), a = dau ? dau.split(':') : [], b = cuoi ? cuoi.split(':') : [];
  return [...a, ...(cuoi == null ? [] : Array(Math.max(0, 8 - a.length - b.length)).fill('0')), ...b].slice(0, 4).map((x) => parseInt(x, 16).toString(16)).join(':');
}
