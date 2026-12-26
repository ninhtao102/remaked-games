// Luật "mỗi lúc một giọng" (docs/15-dieu-khien-va-giong-doc.md): câu mới tới thì nói, chờ, cắt hay bỏ. Chỉ có phép tính, để kiểm thử bằng node.
/** gian: trong trận hai câu thường cách nhau mấy giây. cho: câu cần nói chờ câu đang đọc lâu nhất mấy giây. nghi: lặng một chút giữa hai câu. */
export const LN = { gian: 6, cho: 3, nghi: 0.12 };
/**
 * tran: đang trong trận. dang: đang có câu đọc dở. nghi: câu trước xong được mấy giây.
 * ngay: menu, đếm ngược, kết thúc trận, phải nói liền. can: câu không được mất trong trận. nhe: câu nhắc, bận thì thôi.
 * Trả về 'noi' | 'cat' (cắt câu cũ) | 'cho' (đợi câu cũ xong) | 'bo'.
 */
export function xetNoi({ tran = false, dang = false, nghi = 99 }, { ngay = false, can = false, nhe = false } = {}) {
  if (!dang && (!tran || ngay || can)) return 'noi';
  if (ngay) return 'cat';
  if (nhe) return dang || nghi < LN.gian ? 'bo' : 'noi';
  if (!tran) return 'cat';
  if (can) return 'cho';
  return dang || nghi < LN.gian ? 'bo' : 'noi';
}
