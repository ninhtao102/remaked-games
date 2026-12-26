import test from 'node:test';
import assert from 'node:assert/strict';
import { CHO, xemCho, boTrung, oRong, lechLan, cachXa, bongThat, GoiNhanVat } from '../shared/van-dong/cho-dung.js';

/** Khớp trong hình gốc của camera. `x`: chỗ đứng trên MÀN HÌNH, 0 là mép trái. T: thân dài mấy phần chiều cao hình. */
const ti = 16 / 9, nguoi = ({ x = 0.5, T = 0.2, dau = 0.25, gio = null } = {}) => {
  const d = Array.from({ length: 33 }, () => [1 - x, dau, 0, 1]), dat = (i, ngang, xuong) => { d[i] = [1 - x + ngang * T / ti, dau + xuong * T, 0, 1]; };
  // trong hình gốc, tay trái của người nhìn vào camera nằm bên phải hình, tức ngang dương
  [[11, 12, 0.36, 0.5], [13, 14, 0.42, 1], [15, 16, 0.42, 1.5], [23, 24, 0.22, 1.5], [25, 26, 0.22, 2.4], [27, 28, 0.22, 3.2], [7, 8, 0.12, 0]].forEach(([a, b, n, y]) => { dat(a, n, y); dat(b, -n, y); }); if (gio != null) { dat(gio ? 14 : 13, gio ? -0.45 : 0.45, -0.1); dat(gio ? 16 : 15, gio ? -0.4 : 0.4, -0.7); } return { diem: d };
};
test('vào chỗ: làn 1 ở bên trái màn hình, nhắc đúng chuyện cần sửa', () => {
  assert.equal(xemCho(nguoi({ x: 0.125 }), 0, 4, ti), 'duoc'); assert.equal(xemCho(nguoi({ x: 0.875 }), 3, 4, ti), 'duoc'); assert.ok(lechLan(nguoi({ x: 0.2 }), 0, 4) > 0, 'đứng lệch phải thì số dương');
  assert.equal(xemCho(null, 0, 4, ti), 'trong'); assert.equal(xemCho(nguoi({ x: 0.22 }), 0, 4, ti), 'lech'); assert.equal(xemCho(nguoi({ T: 0.06 }), 0, 1, ti), 'xa'); assert.equal(xemCho(nguoi({ T: 0.36, dau: 0.1 }), 0, 1, ti), 'gan');
  const sat = nguoi({ x: 0.125 + 0.33 / 4 }); assert.equal(xemCho(sat, 0, 4, ti), 'lech'); assert.equal(xemCho(sat, 0, 4, ti, { roi: true }), 'duoc', 'vào chỗ rồi thì xê dịch chút không sao');
});
test('một người bị hai làn cùng thấy thì chỉ tính ở làn gần hơn', () => {
  const a = nguoi({ x: 0.27 }), b = nguoi({ x: 0.265 }), c = nguoi({ x: 0.62 }); assert.deepEqual(boTrung([b, a, c, null]).map(Boolean), [false, true, true, false]);
});
test('Xích Lô: hai bạn phải cách nhau đủ xa', () => {
  assert.ok(cachXa(nguoi({ x: 0.4 }), nguoi({ x: 0.6 }), ti) < 1); assert.equal(cachXa(nguoi({ x: 0.22 }), nguoi({ x: 0.78 }), ti), 1);
});
test('bóng trong gương: tay trái nằm bên trái màn hình, chân chạm đất', () => {
  const b = bongThat(nguoi({ gio: 0 }), ti); assert.ok(b.k.nam[0][0] < 0 && b.k.nam[1][0] > 0); assert.ok(b.k.nam[0][1] > b.k.dau[1] && b.k.nam[1][1] < b.k.dau[1]); assert.ok(Math.abs(b.k.chan[0][1]) < 1e-6); assert.ok(b.k.dau[1] > 1.2 && b.k.dau[1] < 2.2);
});

const chay = (g, giay, tay = [], bam = []) => { const ra = []; for (let t = 0; t < giay && !g.xong; t += 0.05) { const r = g.buoc(0.05, tay, t === 0 ? bam : []); if (r) ra.push([r.nhan, r.so]); } return ra; }, T = [true, false], P = [false, true], X = [false, false], HAI = [true, true];
test('giơ tay nhận nhân vật: ai giữ đủ lâu trước thì nhận, mỗi bạn một nhân vật', () => {
  const g = new GoiNhanVat({ lan: [true, true, false, false] }); assert.deepEqual(chay(g, 0.6, [X, P]), [], 'vẫy một cái chưa tính'); assert.deepEqual(chay(g, 1.5, [X, P]), [[1, 0]]);
  assert.equal(g.dang, 1); assert.deepEqual(chay(g, 2, [X, P]), [], 'bạn nhận rồi thì không nhận nữa'); assert.deepEqual(chay(g, 2, [HAI, X]), [], 'giơ hai tay không tính'); assert.deepEqual(chay(g, 3, [T, X]), [[0, 1]]); assert.ok(g.xong); assert.deepEqual(g.cua, [1, 0, null, null]);
});
test('không ai nhận thì gọi bạn khác, hai vòng vẫn im thì thôi', () => {
  const g = new GoiNhanVat({ lan: [true] }); chay(g, CHO.cho + 0.2); assert.equal(g.dang, 1); chay(g, CHO.cho * 8); assert.ok(g.xong); assert.deepEqual(g.cua, [null, null, null, null]);
});
test('bạn cầm điện thoại bấm A để nhận, và máy đợi đủ mọi điện thoại', () => {
  const g = new GoiNhanVat({ lan: [true], pad: ['pad:a'] }); assert.deepEqual(chay(g, 1.3, [X], ['pad:a']), [['pad:a', 0]]); assert.ok(!g.xong); assert.deepEqual(chay(g, 0.5, [X], ['pad:a']), []); assert.deepEqual(chay(g, 3, [P]), [[0, 1]]); assert.ok(g.xong);
});

test('có bạn nghỉ: chỉ đọc làn đang chơi, ô nhìn nới về phía trống mà không lấn sang giữa làn bên cạnh', () => {
  const giua = (i, n) => 1 - (i + 0.5) / n; for (const [n, chon] of [[3, [0, 2]], [3, [0, 1]], [3, [1, 2]], [4, [0, 2]], [4, [1, 3]], [4, [0, 1]], [4, [2]]]) for (const i of chon) {
    const [x, w] = oRong(i, n, chon), g = giua(i, n); assert.ok(x >= 0 && x + w <= 1 + 1e-9 && x < g && x + w > g); assert.ok(w >= 1 / n, 'không hẹp hơn lúc cả nhà cùng chơi'); for (const k of chon) if (k !== i) assert.ok(giua(k, n) < x + 1e-9 || giua(k, n) > x + w - 1e-9);
  }
});
