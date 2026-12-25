import test from 'node:test';
import assert from 'node:assert/strict';
import { TrungDa, SO, MUC, CHO, seeded } from '../games/em-be-xoai/tro/trung-da-luat.js';
import { mep, conDung } from '../shared/art/mep.js';
import { TRO, CHUONG, LAM_ROI, cong, xep, tuiTro } from '../games/em-be-xoai/danh-sach.js';

const DT = 1 / 60, nguoi = (o = {}) => new TrungDa({ rnd: seeded(3), ...o }), chay = (g, s, f) => { const l = []; for (let t = 0; t < s - 1e-9 && !g.xong; t += DT) { f?.(g); g.buoc(DT); l.push(...g.lay()); } return l; };
/** Chỉ còn quả `i` trên sân, ba quả kia đậu yên ở xa nhau trong lõi. */
const dat = (g, i, x, z, vx = 0, vz = 0) => Object.assign(g.trung[i], { x, z, vx, vz, o: 'lan', che: 0, khung: 0 });

test('trứng đá: từ đứng yên tới gần nhanh nhất mất khoảng 0,9 giây, thả cần thì trôi thêm rồi chậm lại', () => {
  const g = nguoi(); dat(g, 0, -7, 0.2); dat(g, 1, 0, -5); dat(g, 2, 0, 4); dat(g, 3, 2, 5); g.gat(0, 1, 0); chay(g, 0.9); const e = g.trung[0]; assert.ok(e.vx > SO.nhanh * 0.85 && e.vx <= SO.nhanh, String(e.vx)); const x = e.x; g.gat(0, 0, 0); chay(g, 0.3); assert.ok(e.x - x > 1, 'còn đà'); assert.ok(e.vx < SO.nhanh * 0.7);
});
test('trứng đá: đẩy cần lên là đi về phía xa người xem', () => { const g = nguoi(); g.gat(2, 0, 1); chay(g, 0.3); assert.ok(g.trung[2].z < CHO[2][1]); });
test('trứng đá: ai lao vào nhanh hơn thì đẩy mạnh hơn và ít bị bật lại hơn', () => {
  const g = nguoi(); dat(g, 2, -6, 4); dat(g, 3, 5, 4); dat(g, 0, -1.02, 0, 8, 0); dat(g, 1, 1, 0, -2, 0); g.buoc(DT); const [a, b] = g.trung, h = g.lay().find((q) => q.t === 'huc'); assert.ok(h?.manh); assert.ok(b.vx > 8, 'bạn chậm bị văng'); assert.ok(a.vx > -2 && Math.abs(a.vx - 8) < Math.abs(b.vx + 2)); assert.ok(a.khung > 0 && b.khung > 0);
  const k = nguoi(); dat(k, 2, -6, 4); dat(k, 3, 5, 4); dat(k, 0, -1.01, 0, 1.4, 0); dat(k, 1, 1, 0); k.buoc(DT); const n = k.lay().find((q) => q.t === 'huc'); assert.equal(n?.manh, false); assert.equal(k.trung[1].khung, 0);
});
test('trứng đá: tâm ra khỏi mép thì mất tim ngay, 2 giây sau có cột sáng, rơi xuống có bong bóng 1,5 giây', () => {
  const g = nguoi(); dat(g, 0, 0, -mep(Math.PI, 2) - 0.05); g.buoc(DT); assert.equal(g.trung[0].tim, 4); assert.equal(g.lay().filter((q) => q.t === 'roi').length, 1);
  const l = chay(g, 2.1); assert.ok(l.some((q) => q.t === 'cot')); const m = chay(g, SO.cot + SO.roi + 0.05); assert.ok(m.some((q) => q.t === 'dap')); const e = g.trung[0]; assert.equal(e.o, 'lan'); assert.ok(e.che > 1.3); assert.ok(conDung(e.x, e.z, 0), 'rơi vào giữa sân');
  // có bong bóng: không ai đẩy được mình, mình vẫn đẩy được bạn khác
  Object.assign(e, { x: 0, z: 0, vx: 0, vz: 0, che: 1 }); dat(g, 1, 1.98, 0, -8, 0); dat(g, 2, -5, 3); dat(g, 3, 5, 3); g.buoc(DT); assert.equal(e.vx, 0); assert.ok(g.trung[1].vx > 0); chay(g, 1.2); assert.equal(e.che, 0);
});
test('trứng đá: vành ngoài nứt giây 20, rơi giây 24; vành trong 45 và 49; đứng trên vành thì rơi theo', () => {
  const g = nguoi(), at = {}; const giu = () => { g.trung.forEach((e, i) => Object.assign(e, { x: [0, 2.2, -2.2, 0][i], z: [-2, 0, 0, 2.2][i], vx: 0, vz: 0, tim: Math.max(e.tim, 1) })); if (g.t > 23 && g.t < 24.2) Object.assign(g.trung[3], { x: 0, z: 7.6 }); }; let roi = 0;
  for (let k = 0; k < 60 * 52; k++) { if (g.trung[3].o === 'lan') giu(); g.buoc(DT); for (const q of g.lay()) { if (q.t === 'nut' || q.t === 'sap') at[q.t + q.lop] = g.t; if (q.t === 'roi') { roi++; assert.equal(q.i, 3); assert.ok(g.t >= 24 && g.t < 24.1); } } } assert.equal(roi, 1);
  for (const [k, s] of [['nut2', 20], ['sap2', 24], ['nut1', 45], ['sap1', 49]]) assert.ok(Math.abs(at[k] - s) < 0.05, k); assert.equal(g.lop, 0);
});
test('trứng đá: giây 75 mọi người còn 1 tim, giây 100 hết giờ thì xếp theo tim', () => {
  const g = nguoi(), giu = () => g.trung.forEach((e, i) => Object.assign(e, { x: [0, 2.2, -2.2, 0][i], z: [-2, 0, 0, 2.2][i], vx: 0, vz: 0 })); g.trung[1].tim = 3; const l = chay(g, 101, giu); assert.ok(l.some((q) => q.t === 'mot-tim')); assert.ok(g.xong && Math.abs(g.t - 100) < 0.05); assert.deepEqual(g.trung.map((e) => e.tim), [1, 1, 1, 1]); assert.deepEqual(g.hang().map((h) => h.hang), [1, 1, 1, 1]);
});
test('trứng đá: trụ lâu hơn thì hạng cao hơn, cùng lúc thì cùng hạng, thưởng 5 3 1 0', () => {
  const g = nguoi(); g.trung.forEach((e) => { e.tim = 1; }); const day = (l) => { l.forEach((i) => dat(g, i, 0, 12)); l.slice(1).forEach((i) => { g.trung[i].z = -12; }); g.buoc(DT); }; dat(g, 0, 0, 0); dat(g, 1, 2.5, 0); dat(g, 2, -2.5, 0); dat(g, 3, 0, 2.6); day([2]); assert.equal(g.xong, false); day([1, 3]); assert.ok(g.xong);
  assert.deepEqual(g.hang().map((h) => [h.i, h.hang, h.thuong]), [[0, 1, 5], [1, 2, 3], [3, 2, 3], [2, 4, 0]]);
});
test('trứng đá: bị loại rồi vẫn gạt cần thả được con vật bay ngang, có thời gian chờ', () => {
  const g = nguoi(); g.trung[0].tim = 1; dat(g, 0, 0, 13); g.buoc(DT); g.lay(); g.gat(0, 1, 0); const l = chay(g, 3).filter((q) => q.t === 'treu'); assert.equal(l.length, 1); assert.deepEqual([l[0].loai, l[0].huong], ['chim', 1]);
});
test('trứng đá: ba mức máy đều đánh xong trước giờ, đa số trận dài 35 tới 70 giây', () => {
  for (const muc of Object.keys(MUC)) { const T = []; for (let s = 0; s < 40; s++) { const g = new TrungDa({ ban: Array.from({ length: 4 }, () => ({ may: true })), muc, rnd: seeded(s + 50) }); while (!g.xong) { g.buoc(DT); for (const e of g.trung) assert.ok(Number.isFinite(e.x + e.z + e.vx + e.vz)); } T.push(g.t); } T.sort((a, b) => a - b); assert.ok(T[20] > 35 && T[20] < 70, `${muc} ${T[20]}`); assert.ok(T[36] < 85, `${muc} ${T[36]}`); }
});
test('baby mango: đủ 43 trò, bốn chương khép bằng trùm, trò 1 đã có màn chơi', () => {
  assert.equal(TRO.length, 43); assert.equal(CHUONG.flatMap((c) => c.tro).length, 36); for (const c of CHUONG) assert.ok(c.tro.at(-1).trum, c.ten); assert.ok(LAM_ROI.some((t) => t.so === 1)); assert.equal(new Set(TRO.map((t) => t.ten)).size, 43);
});
test('baby mango: cộng kinh thư, bằng điểm thì cùng hạng, bốc trò không lặp liền nhau', () => {
  let b = cong(null, [{ i: 2, thuong: 5 }, { i: 0, thuong: 3 }, { i: 1, thuong: 1 }, { i: 3, thuong: 0 }]); b = cong(b, [{ i: 0, thuong: 5 }, { i: 2, thuong: 3 }, { i: 1, thuong: 1 }, { i: 3, thuong: 0 }]); assert.deepEqual(b, [8, 2, 8, 0]); assert.deepEqual(xep(b).map((r) => [r.i, r.hang]), [[0, 1], [2, 1], [1, 3], [3, 4]]);
  const boc = tuiTro([1, 2, 3], seeded(5)); let cu = null; const dem = {}; for (let i = 0; i < 30; i++) { const t = boc(); assert.notEqual(t, cu); cu = t; dem[t] = (dem[t] ?? 0) + 1; } assert.deepEqual(dem, { 1: 10, 2: 10, 3: 10 }); const mot = tuiTro([7]); assert.deepEqual([mot(), mot()], [7, 7]);
});
test('tay cầm nghiêng: Android và iPhone cùng chiều, cầm dọc hay ngang đều đúng, cầm sao thì lấy đó làm mốc', async () => {
  const { truc, nghieng } = await import('../controller/nghieng.js'), G = 9.8, r = (d) => d * Math.PI / 180;
  // Android, cầm dọc: để ngửa thì z = +g; nghiêng phải thì x âm; chúi đầu máy ra trước thì y âm. iPhone ngược dấu cả ba.
  const may = (phai, truoc) => ({ x: -G * Math.sin(r(phai)), y: -G * Math.sin(r(truoc)), z: G * Math.cos(r(phai)) * Math.cos(r(truoc)) }), dao = (g) => ({ x: -g.x, y: -g.y, z: -g.z });
  for (const [p, t, x, y] of [[25, 0, 1, 0], [-25, 0, -1, 0], [0, 25, 0, 1], [0, -25, 0, -1]]) for (const ios of [false, true]) { const f = (g) => truc(ios ? dao(g) : g, 0, ios), q = nghieng(f(may(p, t - 30)), f(may(0, -30))); assert.ok(Math.abs(q.x - x) < 0.2 && Math.abs(q.y - y) < 0.35, `${p} ${t} ${ios} ${JSON.stringify(q)}`); }
  // cầm ngang, đầu máy quay sang trái (góc 90): bên phải màn hình là trục -y của máy
  const n = truc({ x: 0, y: 4, z: 9 }, 90), m = truc({ x: 0, y: 0, z: G }, 90), q = nghieng(n, m); assert.ok(q.x > 0.9 && Math.abs(q.y) < 0.1); assert.deepEqual(nghieng(m, m), { x: 0, y: 0 });
});
test('phòng: số tim gửi riêng cho đúng tay cầm, chỉ màn hình lớn mới gửi được', async () => {
  const { Room } = await import('../server/room.js'), room = new Room(), hop = {}, noi = (n) => { hop[n] = []; return room.connect((o) => hop[n].push(o)); }, tv = noi('tv'), a = noi('a'), b = noi('b'); room.message(tv, { t: 'host' }); room.message(a, { t: 'hello', id: 'A1' }); room.message(b, { t: 'hello', id: 'B1' });
  room.message(tv, { t: 'tim', id: 'A1', so: 2, con: 4, loai: false }); assert.deepEqual(hop.a.at(-1), { t: 'tim', so: 2, con: 4, loai: false }); assert.ok(!hop.b.some((m) => m.t === 'tim')); room.message(b, { t: 'tim', id: 'A1', con: 0 }); assert.equal(hop.a.filter((m) => m.t === 'tim').length, 1);
});
