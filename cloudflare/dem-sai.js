// Đếm lần nhập sai passcode. Sáu số thì máy dò được nếu cho thử thoải mái.
export const SAI_TOI_DA = 5, CHO = 15 * 60e3, SAI_CA_NGAY = 100;
const ngay = (luc) => new Date(luc + 7 * 36e5).toISOString().slice(0, 10);   // tính ngày theo giờ Việt Nam

export const moi = () => ({ ngay: '', tong: 0, dia: {} });
/** Trả về null nếu được thử, hoặc { cho: số giây } nếu địa chỉ này phải chờ, hoặc { het: true } nếu cả web đã sai quá nhiều hôm nay. */
export function xet(so, dia, luc) {
  if (so.ngay !== ngay(luc)) { so.ngay = ngay(luc); so.tong = 0; }
  for (const [k, d] of Object.entries(so.dia)) if (d.luc + CHO <= luc) delete so.dia[k];
  const d = so.dia[dia]; if (d && d.n >= SAI_TOI_DA) return { cho: Math.ceil((d.luc + CHO - luc) / 1000) };
  return so.tong >= SAI_CA_NGAY ? { het: true } : null;
}
/** Ghi một lần sai, trả về số lần còn được thử. */
export function sai(so, dia, luc) { so.tong++; const d = so.dia[dia] ??= { n: 0, luc }; d.n++; d.luc = luc; return SAI_TOI_DA - d.n; }
