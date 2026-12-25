// Đường mép của vách núi trong trò trứng đá. Không dính tới hình nên luật và test dùng thẳng được.
const TAU = Math.PI * 2, noise = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const RONG = [4.3, 6.4, 8.7], GOC = (x) => (x % TAU + TAU) % TAU;
const gay = (a, n, k) => { const q = GOC(a) / TAU * n, i = Math.floor(q), u = q - i, v = (j) => noise((j % n) * 3 + k * 17) - 0.5; return v(i) + (v(i + 1) - v(i)) * u; };
/** Bán kính mép theo góc: lớp 0 lõi, 1 vành trong, 2 vành ngoài. Trứng bán kính 1. */
export const mep = (a, lop) => RONG[lop] * (1 + 0.05 * Math.sin(2 * a + 1.1) + 0.04 * Math.sin(3 * a + 0.4) + 0.018 * Math.sin(7 * a + 2) + gay(a, [23, 31, 41][lop], lop) * [0.1, 0.09, 0.05][lop]) * (1 + 0.1 * Math.sin(a) ** 2);
/** Điểm (x, z) còn đứng được không, khi còn `lop` lớp ngoài cùng. */
export const conDung = (x, z, lop = 2) => Math.hypot(x, z) < mep(Math.atan2(x, z), lop);
