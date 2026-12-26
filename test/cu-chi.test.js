import test from 'node:test';
import assert from 'node:assert/strict';
import { CuChi, NhomLai, CC, doc1 } from '../shared/van-dong/cu-chi.js';

/** Người que nhìn thẳng camera. Mỗi tay là [khuỷu, cổ tay] tính từ vai theo [ra ngoài, lên, ra trước], đơn vị mét. */
const TAY = {
  xuong: [[0.05, -0.28, 0], [0.08, -0.53, 0.04]], len: [[0.06, 0.27, 0], [0.06, 0.52, 0.02]], nguc: [[0.1, -0.24, 0.06], [-0.13, -0.18, 0.2]], vai: [[0.12, -0.24, 0.02], [0.1, 0, 0.08]],
  ngoai: [[0.28, 0, 0.02], [0.53, 0.01, 0.04]], trong: [[-0.08, -0.02, 0.26], [-0.31, -0.03, 0.32]], xeo: [[0.2, -0.19, 0], [0.38, -0.37, 0.02]], sauDau: [[0.24, 0.1, -0.05], [0.09, 0.26, -0.14]], ngangTai: [[0.06, -0.1, 0.24], [-0.06, 0.14, 0.2]], chao: [[0.05, -0.27, 0.05], [0.08, 0.02, 0.1]], thang: [[0, 0.02, 0.28], [-0.02, 0.02, 0.53]],
};
function dang(trai, phai, { chan = 0.85, x = 0.5, xa = 3, cao = 1 } = {}) {
  const P = Array.from({ length: 33 }, () => [0, 0, 0]), dat = (i, a, b, c) => { P[i] = [a * cao, -b * cao, -c * cao]; }; // hình gốc: tay trái của người ở bên phải hình
  dat(0, 0, 0.72, 0.1); dat(7, 0.08, 0.73, 0); dat(8, -0.08, 0.73, 0); dat(23, 0.1, 0, 0); dat(24, -0.1, 0, 0); dat(27, 0.12, -chan, 0); dat(28, -0.12, -chan, 0);
  [trai, phai].forEach((t, i) => { const s = i ? -1 : 1, [e, w] = TAY[t]; dat(11 + i, 0.18 * s, 0.5, 0); dat(13 + i, (0.18 + e[0]) * s, 0.5 + e[1], e[2]); dat(15 + i, (0.18 + w[0]) * s, 0.5 + w[1], w[2]); });
  const f = 0.87; return { khop: P.map((q) => [...q, 1]), diem: P.map((q) => [x + q[0] * f / (xa + q[2]), 0.55 + q[1] * f * 16 / 9 / (xa + q[2]), q[2], 1]) };
}
/** Làm lần lượt từng thế, 15 hình mỗi giây, trả về các cử chỉ máy nhận được. */
function lam(may, ds, tu = 0) { let t = tu; const ra = []; for (const [trai, phai, giay, o] of ds) for (let k = 0; k < giay * 15; k++, t += 1 / 15) { const r = may.xem(dang(trai, phai, o), t); if (r.bam) ra.push(r.bam); } return ra; }
const BUONG = ['xuong', 'xuong', 0.6];

test('cử chỉ: giơ thẳng hai tay là chọn, đủ lâu mới nhận, giữ mãi cũng chỉ một lần', () => {
  assert.deepEqual(lam(new CuChi(), [BUONG, ['len', 'len', 0.4], BUONG]), []);
  assert.deepEqual(lam(new CuChi(), [BUONG, ['len', 'len', 3], BUONG, ['len', 'len', 1]]), ['chon', 'chon']);
  assert.deepEqual(lam(new CuChi(), [BUONG, ['len', 'xuong', 2], ['xuong', 'len', 2]]), []);
});
test('cử chỉ: màn mới hiện ra mà tay còn giơ thì phải hạ xuống trước', () => {
  assert.deepEqual(lam(new CuChi(), [['len', 'len', 4]]), []); assert.deepEqual(lam(new CuChi(), [['len', 'len', 2], BUONG, ['len', 'len', 1]]), ['chon']);
});
test('cử chỉ: tay trái ở ngực, tay phải chỉ đâu dời một ô về đó, thu về vai mới nhận tiếp', () => {
  const V = ['nguc', 'vai', 0.5];
  assert.deepEqual(lam(new CuChi(), [BUONG, V, ['nguc', 'ngoai', 1.5], V, ['nguc', 'ngoai', 0.4], V, ['nguc', 'trong', 0.4], V, ['nguc', 'len', 0.4], V, ['nguc', 'xuong', 0.4]]), ['right', 'right', 'left', 'up', 'down']);
  // gập khuỷu cũng là về mặc định
  assert.deepEqual(lam(new CuChi(), [BUONG, V, ['nguc', 'ngoai', 0.4], ['nguc', 'chao', 0.4], ['nguc', 'ngoai', 0.4]]), ['right', 'right']);
});
test('cử chỉ: tay phải buông thõng lúc mới đặt tay trái lên ngực thì không phải là chỉ xuống', () => {
  assert.deepEqual(lam(new CuChi(), [BUONG, ['nguc', 'xuong', 3]]), []); assert.deepEqual(lam(new CuChi(), [BUONG, ['xuong', 'ngoai', 2]]), [], 'không có tay trái ở ngực thì không điều hướng');
});
test('cử chỉ: đang dời ô mà giơ cả hai tay lên thì là chọn, không dời thêm ô nào', () => {
  assert.deepEqual(lam(new CuChi(), [BUONG, ['nguc', 'vai', 0.5], ['nguc', 'ngoai', 0.4], ['nguc', 'vai', 0.3], ['len', 'len', 1]]), ['right', 'chon']);
});
test('cử chỉ: đứng thẳng hai tay sau đầu là quay về, ngồi xổm hay đưa tay ngang mặt thì không', () => {
  assert.deepEqual(lam(new CuChi(), [BUONG, ['sauDau', 'sauDau', 1.2]]), ['ve']); assert.deepEqual(lam(new CuChi(), [BUONG, ['sauDau', 'sauDau', 0.6], BUONG]), []);
  assert.deepEqual(lam(new CuChi(), [BUONG, ['sauDau', 'xuong', 2], ['xuong', 'sauDau', 2]]), [], 'một tay thì không tính'); assert.deepEqual(lam(new CuChi(), [BUONG, ['ngangTai', 'ngangTai', 2]]), []);
  assert.deepEqual(lam(new CuChi(), [BUONG, ['sauDau', 'sauDau', 2, { chan: 0.6 }]]), [], 'đang xuống tấn'); assert.deepEqual(lam(new CuChi(), [['xuong', 'xuong', 0.6, { cao: 0.65 }], ['sauDau', 'sauDau', 1.2, { cao: 0.65 }]]), ['ve'], 'trẻ nhỏ');
});
test('cử chỉ: máy lỡ mất dấu một hai hình thì không phải giữ lại từ đầu', () => {
  const m = new CuChi(); let t = 0, ra = []; const di = (a, b, n) => { for (; n > 0; n--, t += 1 / 15) { const r = m.xem(dang(a, b), t); if (r.bam) ra.push(r.bam); } }; di('xuong', 'xuong', 8); di('len', 'len', 6); di('len', 'xuong', 1); di('len', 'len', 6); assert.deepEqual(ra, ['chon']);
});

const nhom = (kieu, n = 2) => { const g = new NhomLai(n, 16 / 9); g.dat(kieu); let t = 0; return { g, di(giay, ...ds) { const ra = []; for (let k = 0; k < giay * 15; k++, t += 1 / 15) { ds.forEach((d, i) => { if (d) g.xem(i, dang(...d), t, 16 / 9); }); ra.push(...g.lay(t).map((e) => e.i + e.bam)); } return ra; } }; };
const B = ['xuong', 'xuong'], H = ['len', 'len'], L = ['nguc', 'vai'], P = ['nguc', 'ngoai'], S = ['sauDau', 'sauDau'];
test('nhóm: ai co tay trái trước thì cầm lái, buông đủ lâu bạn khác mới cầm được', () => {
  const q = nhom('menu'); q.di(0.5, B, B); assert.deepEqual(q.di(0.6, L, B), []); assert.equal(q.g.hien, 0);
  assert.deepEqual(q.di(0.5, L, P), [], 'bạn thứ hai chỉ hướng thì chưa ăn'); assert.deepEqual(q.di(1, L, H), [], 'bạn thứ hai giơ tay cũng chưa ăn'); assert.deepEqual(q.di(0.5, P, B), ['0right']);
  q.di(CC.buong + 0.3, B, B); assert.equal(q.g.hien, null); assert.deepEqual(q.di(1, B, H), ['1chon'], 'không ai cầm lái thì ai cũng chọn được'); q.di(0.6, B, L); assert.equal(q.g.hien, 1);
});
test('nhóm: bạn cầm lái đi khỏi khung hình thì nhường lái', () => { const q = nhom('menu'); q.di(0.5, B, B); q.di(0.6, L, B); q.di(CC.buong + 0.5, null, B); assert.deepEqual(q.di(1, null, H), ['1chon']); });
test('nhóm: giữa trận chỉ nhận tạm dừng và phải giữ lâu hơn', () => {
  const q = nhom('tran'); q.di(0.5, B, B); assert.deepEqual(q.di(2, H, H), []); q.di(0.5, B, B); assert.deepEqual(q.di(1.2, S, B), []); assert.deepEqual(q.di(0.6, S, B), ['0ve']);
});
test('nhóm: phối đồ thì mỗi bạn tự điều khiển phần của mình', () => { const q = nhom('rieng'); q.di(0.5, B, B); q.di(0.6, L, L); assert.deepEqual(q.di(0.5, P, ['nguc', 'len']).sort(), ['0right', '1up']); });
test('nhóm: thế chạy, thế đấm của Xích Lô không trùng dáng quay về', () => { for (const t of [['thang', 'thang'], ['ngoai', 'nguc'], ['nguc', 'ngoai'], ['chao', 'chao'], ['len', 'len']]) assert.equal(doc1(dang(...t), 16 / 9).ve, false, t.join()); });
