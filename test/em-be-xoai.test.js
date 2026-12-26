import test from 'node:test';
import assert from 'node:assert/strict';
import { TrungDa, SO, MUC, CHO, seeded } from '../games/em-be-xoai/tro/trung-da-luat.js';
import { BanNa, diem, MUC as MUC_NA } from '../games/em-be-xoai/tro/ban-na-luat.js';
import { chiaDoi, chonLuot, CanNem, KhongCay, ThuNem, ThuAn, SO as CAY } from '../games/em-be-xoai/tro/khong-cay-luat.js';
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

/* ---------- Trò 2: Bắn ná lên ngôi vua ---------- */
const chayNa = (g, s, f) => { const l = []; for (let t = 0; t < s - 1e-9 && !g.xong; t += DT) { f?.(g); g.buoc(DT); l.push(...g.lay()); } return l; };
test('bắn ná: điểm khớp đủ các lần bắn đọc được trong video bản gốc', () => {
  for (const [ms, d] of [[93, 4113], [274, 2090], [486, 1564], [1043, 894], [0, 4125], [5000, 400]]) assert.equal(diem(ms), d, String(ms)); assert.equal(diem(null), 0); let cu = Infinity; for (let ms = 0; ms <= 5000; ms++) { assert.ok(diem(ms) <= cu, 'càng xa số 0 càng ít điểm: ' + ms); cu = diem(ms); }
});
test('bắn ná: bấm trước khi đồng hồ chạy thì không tính, bấm lại được; bấm rồi thì không đổi được', () => {
  const g = new BanNa(); chayNa(g, 1); assert.equal(g.bam(0), false); chayNa(g, 3.5); assert.equal(g.bam(0), true); const ms = g.nguoi[0].ms; assert.ok(Math.abs(ms - 2000) < 20, String(ms)); chayNa(g, 0.5); assert.equal(g.bam(0), false); assert.equal(g.nguoi[0].ms, ms);
});
test('bắn ná: bù độ trễ đường truyền, tới muộn trong 0,12 giây vẫn nhận nếu ngón tay chạm kịp giờ', () => {
  const g = new BanNa(); while (g.t < 0.05) g.buoc(DT); assert.equal(g.bam(0, 0.01), false, 'chạm sau số 0 là muộn'); assert.equal(g.bam(0, -0.03), true); assert.equal(g.nguoi[0].ms, 30); g.lay(); const l = chayNa(g, 0.2); assert.deepEqual(l.filter((e) => e.t === 'muon').map((e) => e.i), [1, 2, 3]); assert.equal(g.bam(1, -0.01), false, 'hết giờ chờ');
});
test('bắn ná: đủ năm lượt, mỗi lượt đủ mốc, cộng điểm rồi xếp hạng 5 3 1 0', () => {
  const g = new BanNa(), dat = [-0.093, -0.274, null, -1.043], l = chayNa(g, 80, (q) => dat.forEach((t, i) => { if (t != null && q.t >= t) q.bam(i, t); })), dem = (t) => l.filter((e) => e.t === t).length;
  assert.ok(g.xong); assert.equal(g.n, 5); assert.deepEqual(['chay', 'khong', 'gio', 'diem', 'xong'].map(dem), [5, 5, 5, 5, 1]); assert.equal(dem('luot'), 5); assert.equal(dem('giay'), 25); assert.equal(dem('roi'), 15); assert.equal(dem('tom'), 15); assert.equal(dem('muon'), 5);
  assert.deepEqual(g.hang().map((h) => [h.i, h.tong, h.hang, h.thuong]), [[0, 4113 * 5, 1, 5], [1, 2090 * 5, 2, 3], [3, 894 * 5, 3, 1], [2, 0, 4, 0]]); assert.deepEqual(g.nhat, [0]);
  const h = new BanNa(); h.nguoi.forEach((e, i) => { e.tong = [500, 900, 900, 100][i]; }); assert.deepEqual(h.hang().map((q) => [q.i, q.hang, q.thuong]), [[1, 1, 5], [2, 1, 5], [0, 3, 1], [3, 4, 0]]);
});
test('bắn ná: máy bấm đúng khoảng của từng mức, mức càng khó càng sát số 0', () => {
  const tb = {}; for (const m of ['de', 'thuong', 'ac']) { const g = new BanNa({ ban: [1, 1, 1, 1].map(() => ({ may: true })), muc: m, rnd: seeded(5) }), ds = []; for (let k = 0; k < 40; k++) { g.n = 0; g.moLuot(); chayNa(g, 7); ds.push(...g.nguoi.map((e) => e.ms)); } const l = ds.filter((v) => v != null), [a, b] = MUC_NA[m].lech; assert.ok(l.every((v) => v >= a * 1000 - 1 && v <= b * 1000 + 1), m); assert.equal(l.length < ds.length, m === 'de', 'chỉ mức Dễ mới quên bấm'); tb[m] = l.reduce((s, v) => s + v, 0) / l.length; } assert.ok(tb.de > tb.thuong && tb.thuong > tb.ac);
});
test('bắn ná: rớt mạng thì máy bấm hộ, nối lại kịp thì tự bấm', () => {
  const g = new BanNa({ rnd: seeded(2) }); chayNa(g, 3); g.thay(0, true); assert.ok(g.nguoi[0].dinh > g.t); g.thay(1, true); g.thay(1, false); assert.equal(g.nguoi[1].dinh, null); chayNa(g, 4); assert.ok(g.nguoi[0].ms != null); assert.equal(g.nguoi[1].o, 'muon');
  const h = new BanNa({ rnd: seeded(2) }); while (h.t < -0.1) h.buoc(DT); h.thay(0, true); chayNa(h, 0.4); assert.ok(['bay', 'muon'].includes(h.nguoi[0].o));
});

/* ---------- Trò 3, Không sợ cay ---------- */
const DOI3 = (n, luot) => chiaDoi([0, 1, 2, 3].map((i) => i < n), luot).doi;
test('không sợ cay: chia đội và vai theo số người, lượt đầu', () => {
  assert.deepEqual(DOI3(1, 0), [[1, 0], [2, 3]], 'một mình thì được ăn'); assert.deepEqual(DOI3(2, 0), [[0, 1], [2, 3]], 'hai người cùng đội'); assert.deepEqual(DOI3(3, 0), [[0, 1], [3, 2]], 'bạn thứ ba ăn, máy ném'); assert.deepEqual(DOI3(4, 0), [[0, 1], [2, 3]]);
});
test('không sợ cay: chơi lại thì đổi vai, từ ba người thì cứ hai lượt đổi bạn cùng đội', () => {
  for (const n of [1, 2, 3, 4]) for (let l = 0; l < 6; l += 2) { const [a, b] = [DOI3(n, l), DOI3(n, l + 1)]; assert.deepEqual(b, a.map((q) => [...q].reverse()), `${n} người, lượt ${l}`); }
  for (const n of [1, 2]) for (let l = 0; l < 8; l++) assert.ok([0, n - 1].every((i) => DOI3(n, l)[0].includes(i)), 'ít người thì luôn chung Đội Rồng');
  for (const n of [3, 4]) { const ban = new Set([0, 2, 4].map((l) => DOI3(n, l).flatMap((q) => [...q].sort().join('')).find((q) => q.includes('0')))); assert.equal(ban.size, 3, 'ba cặp khác nhau rồi mới lặp lại'); }
  for (let l = 0; l < 6; l++) assert.ok(!DOI3(3, l)[0].includes(3), 'ba người thì Đội Rồng luôn là hai người thật');
});
test('không sợ cay: người ngồi chỗ nào cũng xếp đúng, chỗ nào cũng có đội và vai', () => {
  const { doi, cua } = chiaDoi([false, true, false, true], 0); assert.deepEqual(doi, [[1, 3], [0, 2]]); assert.deepEqual(cua.map((c) => `${c.doi}${c.vai}`), ['10', '00', '11', '01']);
  for (let k = 0; k < 16; k++) for (let l = 0; l < 6; l++) assert.equal(new Set(chiaDoi([0, 1, 2, 3].map((i) => !!(k >> i & 1)), l).doi.flat()).size, 4);
});
test('không sợ cay: giữ cần một phía thì đúng nhịp mới ném tiếp, gạt nhẹ thì không ném', () => {
  const dem = (nhip, x, s = 6) => { const c = new CanNem(nhip); let n = 0; for (let t = 0; t < s - 1e-9; t += DT) n += Math.abs(c.buoc(DT, x)); return n; }; assert.ok(Math.abs(dem(CAY.nhip, 1) - 6 / CAY.nhip) <= 1); assert.ok(Math.abs(dem(CAY.nhipVd, -1) - 6 / CAY.nhipVd) <= 1); assert.equal(dem(CAY.nhip, 0.4), 0);
  const c = new CanNem(); assert.equal(c.buoc(DT, -0.8), -1); assert.equal(c.buoc(DT, 0.8), 0, 'chưa hết nhịp'); let r = 0; for (let t = 0; t < 0.5 && !r; t += DT) r = c.buoc(DT, 0.8); assert.equal(r, 1);
});
test('không sợ cay: làm thử xong khi ném đủ hai bên, chạy đủ bốn phía', () => {
  const n = new ThuNem(); assert.ok(n.nem(-1)); assert.ok(!n.nem(-1), 'ném lại một bên không tính thêm'); assert.ok(!n.xong); assert.ok(n.nem(1)); assert.ok(n.xong);
  const a = new ThuAn(), giu = (x, y, s) => { let r = null; for (let t = 0; t < s; t += DT) r = a.buoc(DT, x, y) ?? r; return r; }; assert.equal(giu(1, 0, 0.08), null, 'lướt qua thì chưa tính'); assert.equal(giu(0.3, 0.2, 1), null, 'gạt nhẹ thì chưa tính'); assert.equal(giu(-1, 0.2, 0.3), 'trai'); assert.equal(giu(0.9, 0, 0.3), 'phai'); assert.equal(giu(0.1, 0.9, 0.3), 'len'); assert.ok(!a.xong); assert.equal(giu(0, -1, 0.3), 'xuong'); assert.ok(a.xong);
});

/* ---------- Trò 3: cả trận ---------- */
const HAT = (n = 7) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; }, TRAN = (o = {}) => { const nguoi = o.nguoi ?? [0, 0, 0, 0]; return new KhongCay({ ...chiaDoi(nguoi, 0), nguoi, rnd: HAT(o.hat), ...o }); };
const NGOI = [1, 1, 0, 0];

test('trò 3: hơn hai bạn vận động thì thay nhau, ai cũng được chơi đều', () => {
  for (const n of [3, 4]) {
    const ds = Array.from({ length: n }, (_, i) => ({ key: 'vd:' + i, lan: i })), dem = new Map(), cap = []; for (let k = 0; k < n * 2; k++) { const l = chonLuot(ds, dem, n); assert.equal(new Set(l).size, 2); cap.push(l.join()); for (const q of l) dem.set(q, (dem.get(q) ?? 0) + 1); }
    assert.ok(Math.max(...dem.values()) - Math.min(...dem.values()) <= 1); if (n === 4) assert.deepEqual(cap.slice(0, 3), ['vd:0,vd:2', 'vd:1,vd:3', 'vd:0,vd:2']); // đứng cách nhau một làn cho đủ chỗ bước
  }
  assert.deepEqual(chonLuot([{ key: 'b', lan: 1 }], new Map()), ['b']);
});

test('trò 3: ném đúng sân được điểm, ném nhầm bị trừ, không xuống dưới 0', () => {
  const g = TRAN({ nguoi: NGOI }), D = g.dsDoi[0]; g.day = Array(400).fill('ot'); assert.ok(g.nem(0, -1)); assert.equal(D.diem, 50); assert.ok(!g.nem(0, -1), 'chưa hết nhịp'); g.buoc(0.45); g.nem(0, 1); assert.equal(D.diem, 0); g.buoc(0.45); g.nem(0, 1); assert.equal(D.diem, 0); assert.equal(D.nac, 0);
  g.day[D.i] = 'da'; g.buoc(0.45); g.nem(0, 1); assert.equal(D.diem, 50);
});

test('trò 3: đủ năm nấc thì bốc lửa năm giây, điểm nhân một rưỡi, cháy nhiều nhất mười giây', () => {
  const g = TRAN({ nguoi: NGOI }), D = g.dsDoi[0]; g.day = Array(400).fill('ot'); for (let k = 0; k < 5; k++) { D.con = 0; g.nem(0, -1); } assert.equal(D.chay, 5); assert.equal(D.nac, 0); assert.equal(D.diem, 250); D.con = 0; g.nem(0, -1); assert.equal(D.diem, 325);
  for (let k = 0; k < 14; k++) { D.con = 0; g.nem(0, -1); } assert.equal(D.chay, 10); assert.equal(g.lay().filter((e) => e.t === 'lua' && e.moi).length, 1);
});

test('trò 3: đứng trong vệt thì đớp được, đứng gần đá thì trúng và khựng', () => {
  const g = TRAN({ nguoi: NGOI }), b = g.banAn(0), mon = (loai, dx) => ({ id: 1, d: 0, san: 0, loai, x: b.x + dx, z: b.z, con: 0 }); g.cham(mon('ot', 0.69)); assert.equal(g.dsDoi[0].diem, 100); g.cham(mon('ot', 0.72)); assert.equal(g.dsDoi[0].diem, 100); g.cham(mon('da', 1.35)); assert.equal(b.khung, 0); g.cham(mon('da', 1.2)); assert.equal(g.dsDoi[0].diem, 0); assert.equal(b.khung, CAY.khung);
  const x = b.x; g.gat(1, 1, 0); g.buoc(0.1); assert.equal(b.x, x); g.buoc(0.35); g.buoc(0.1); assert.ok(b.x > x); for (let k = 0; k < 90; k++) g.buoc(1 / 60); assert.ok(Math.abs(b.x - (-CAY.x + CAY.rong / 2 - CAY.le)) < 1e-6, 'không ra khỏi viền đá');
});

test('trò 3: giữ cần thì ném đều theo nhịp, gạt một cái chỉ ném một món, vung sớm thì chờ hết nhịp', () => {
  const dem = (g) => g.lay().filter((e) => e.t === 'nem' && e.d === 0).length, chay = (g, s, f) => { for (let k = 0; k < Math.round(s * 60); k++) { f?.(k); g.buoc(1 / 60); } return dem(g); };
  let g = TRAN({ nguoi: NGOI }); assert.equal(chay(g, 1.8, () => g.gat(0, -1, 0)), 4); g.gat(0, 0, 0); assert.equal(chay(g, 1), 0);
  g = TRAN({ nguoi: NGOI }); g.gat(0, 1, 0); g.buoc(1 / 60); g.gat(0, 0, 0); assert.equal(chay(g, 1.5), 1);
  g = TRAN({ nguoi: NGOI, vd: true }); g.vung(0, -1); g.buoc(1 / 60); g.vung(0, 1); assert.equal(chay(g, 0.5), 1); assert.equal(chay(g, 0.6), 1);
});

test('trò 3: vận động thì nhân vật chạy tới đúng chỗ bạn đang đứng', () => { const g = TRAN({ nguoi: NGOI, vd: true }), b = g.banAn(0); for (let k = 0; k < 90; k++) { g.dung(1, 1, 1); g.buoc(1 / 60); } assert.ok(Math.abs(b.x - (-CAY.x + 2.85)) < 1e-6 && Math.abs(b.z - (CAY.z - 1.85)) < 1e-6); });

test('trò 3: máy đấu máy trọn trận, đủ 60 giây, đá nhiều dần, không quá ba tảng liền, mức cao thì điểm cao', () => {
  const tb = {}; for (const muc of ['de', 'thuong', 'ac']) { let s = 0; for (let h = 1; h <= 12; h++) { const g = TRAN({ muc, hat: h * 991 }); let n = 0; const giay = [], ten = []; while (!g.xong && n++ < 4000) { g.buoc(1 / 60); for (const e of g.lay()) { ten.push(e.t); if (e.t === 'giay') giay.push(e.con); if (e.t === 'nem') { assert.ok(Math.abs(e.m.x - g.giua(e.san)) <= CAY.rong / 2 - CAY.mep && Math.abs(e.m.z - CAY.z) <= CAY.sau / 2 - CAY.mep); } } }
    assert.equal(n, 3600); assert.deepEqual(giay, [9, 8, 7, 6, 5, 4, 3, 2, 1]); for (const k of ['nhieu', 'muoi', 'xong']) assert.equal(ten.filter((q) => q === k).length, 1); assert.ok(!/(da,){4}/.test(g.day.join() + ',')); const nua = g.day.length >> 1, da = (l) => l.filter((q) => q === 'da').length / l.length; if (h === 1) assert.ok(da(g.day.slice(nua)) > da(g.day.slice(0, nua)) - 0.05);
    const d = g.dsDoi.map((D) => D.diem); g.buoc(5); assert.deepEqual(g.dsDoi.map((D) => D.diem), d, 'hết giờ thì thôi tính điểm'); s += d[0] + d[1]; const l = g.hang(); assert.equal(l.length, 4); assert.equal(l.reduce((a, q) => a + q.thuong, 0), g.thang === null ? 12 : 6); } tb[muc] = s; }
  assert.ok(tb.de < tb.thuong && tb.thuong < tb.ac);
});

test('trò 3: rớt mạng thì máy chơi hộ ngay, quay lại thì trả', () => { const g = TRAN({ nguoi: NGOI }); g.thay(0, true); g.thay(1, true); for (let k = 0; k < 600; k++) g.buoc(1 / 60); assert.ok(g.lay().some((e) => e.t === 'nem' && e.d === 0)); g.thay(0, false); for (let k = 0; k < 600; k++) g.buoc(1 / 60); assert.ok(!g.lay().some((e) => e.t === 'nem' && e.d === 0)); });

/* ---------- Trò 4, Nhổ cột vàng ---------- */
const { NhoCot, SO: COT, CACH, sucKeo, MUC: KHEN } = await import('../games/em-be-xoai/tro/nho-cot-luat.js');
/** Một bạn đẩy cần đều: nắm, chờ, đẩy hết trong `day` giây, thả, nghỉ. Trả về giây nhổ xong. */
const keoDeu = (day, nghi = 0.1) => { const g = new NhoCot({ ban: [{}] }); let pha = 0; while (!g.xong) { const p = (g.t - pha); if (p < COT.nam + 0.02) g.tay(0, true, 0); else if (p < COT.nam + 0.02 + day) g.tay(0, true, (p - COT.nam) / day * 0.8); else if (p < COT.nam + 0.02 + day + 0.12) g.tay(0, true, 1); else { g.tay(0, false, 0); if (p > COT.nam + day + COT.len + nghi) pha = g.t; } g.buoc(1 / 60); } return g; };

test('trò 4: đẩy cần càng nhanh càng khen to, cột càng lên nhiều', () => {
  assert.deepEqual([0.05, 0.12, 0.2, 0.35, 0.7, 3].map((s) => sucKeo('can', s).muc), [4, 4, 3, 2, 1, 1]); for (const c of Object.keys(CACH)) { let cu = Infinity; for (let s = 0.02; s < 10; s += 0.02) { const { muc, len } = sucKeo(c, s), [a, b] = KHEN[muc].len; assert.ok(len <= cu && len >= Math.round(a * CACH[c].he) && len <= Math.round(b * CACH[c].he), `${c} ${s}`); cu = len; } }
});
test('trò 4: hai ngón phải nắm rồi mới đẩy, thả cả hai mới kéo tiếp được, giữ lì không lên thêm', () => {
  const g = new NhoCot({ ban: [{}] }), chay = (s, giu, y) => { for (let k = 0; k < Math.round(s * 60); k++) { g.tay(0, giu, y); g.buoc(1 / 60); } return g.lay().filter((e) => e.t === 'keo'); };
  assert.equal(chay(1, false, 1).length, 0, 'đẩy cần mà không nắm'); assert.equal(chay(0.5, true, 1).length, 0, 'cần đang đẩy sẵn thì chưa nắm được'); chay(0.3, false, 0); assert.equal(chay(0.4, true, 0).length, 0); const l = chay(2, true, 1); assert.equal(l.length, 1); assert.ok(l[0].len >= 24); assert.equal(chay(1, true, 0).length, 0, 'chưa thả nút'); chay(0.1, false, 0); chay(0.2, true, 0); assert.equal(chay(0.1, true, 1)[0].muc, 4); chay(0.6, false, 0);
  chay(0.2, true, 0); chay(0.1, true, 0.6); const h = chay(0.1, false, 0.6); assert.equal(h[0].muc, 0); assert.equal(h[0].len, 3, 'thả tay giữa chừng'); chay(0.6, false, 0); chay(0.04, true, 0); assert.equal(chay(0.1, true, 1)[0].muc, 1, 'đẩy khi tay chưa nắm chắc');
});
test('trò 4: nhổ xong được thưởng theo giây còn lại, lệch video bản gốc chưa tới 60 điểm', () => {
  for (const [t, thuong] of [[25.1, 6827], [53, 401], [54.45, 101]]) assert.ok(Math.abs((COT.gio - t) * COT.thuong - thuong) < 60); const a = keoDeu(0.1), b = keoDeu(0.3); assert.ok(a.nguoi[0].xong > 14 && a.nguoi[0].xong < 26, `kéo giỏi xong ở giây ${a.nguoi[0].xong}`); assert.ok(b.nguoi[0].xong > a.nguoi[0].xong + 8 && b.nguoi[0].xong < 50, `kéo vừa ${b.nguoi[0].xong}`); assert.equal(a.hang()[0].tong, 1280 + a.nguoi[0].thuong);
});
test('trò 4: ba bài tập làm đều tay thì xong gần như nhau', () => {
  // nhịp thật của trẻ: nâng tạ 1,2 giây một cái, squat 1,7, squat sâu 2,1, burpee 4 giây
  const xong = {}; for (const [bai, nhip, giay] of [['ta', 1.2, 0.18], ['squat', 1.7, 1.15], ['sau', 2.1, 1.45], ['burpee', 4, 3.2]]) { const g = new NhoCot({ ban: [{}] }); let k = 1; while (!g.xong) { if (g.t >= k * nhip) { k++; g.tap(0, bai, giay); } g.buoc(1 / 60); } xong[bai] = g.nguoi[0].xong; } const l = Object.values(xong); assert.ok(l.every((v) => v > 22 && v < 40), JSON.stringify(xong)); assert.ok(Math.max(...l) - Math.min(...l) < 9, JSON.stringify(xong));
});
test('trò 4: máy ba mức, hết giờ, chuyện báo một lần, hạng và kinh', () => {
  const tb = {}; for (const muc of ['de', 'thuong', 'ac']) { let tong = 0, xong = 0; for (let h = 0; h < 20; h++) { let s = h * 7919 + 3; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), g = new NhoCot({ ban: Array(4).fill({ may: true }), muc, rnd }), ten = []; let n = 0; while (!g.xong && n++ < 5000) { g.buoc(1 / 60); ten.push(...g.lay()); } assert.ok(g.t <= COT.gio + 0.02); for (const e of g.nguoi) { assert.ok(e.cao <= COT.cao); if (e.xong != null) { xong++; tong += e.xong; } else tong += 60; } assert.equal(ten.filter((e) => e.t === 'xong').length, 1); assert.ok(ten.filter((e) => e.t === 'nho').length <= 4 && ten.filter((e) => e.t === 'nho' && e.nhat).length <= 1); const l = g.hang(); assert.ok(l.every((e, k) => !k || e.tong <= l[k - 1].tong)); assert.equal(l[0].thuong, 5); } tb[muc] = [tong / 80, xong / 80]; }
  assert.ok(tb.de[1] < 0.2 && tb.thuong[1] > 0.4 && tb.ac[1] === 1, JSON.stringify(tb)); assert.ok(tb.ac[0] > 26 && tb.ac[0] < 36, JSON.stringify(tb));
});
test('trò 4: rớt mạng máy kéo hộ, bốn giây chưa kéo thì nhắc', () => { const g = new NhoCot({ ban: [{}, {}] }); let ten = []; g.thay(1, true); for (let k = 0; k < 540; k++) { g.buoc(1 / 60); ten.push(...g.lay()); } assert.equal(ten.filter((e) => e.t === 'nhac' && e.i === 0).length, 2); assert.ok(ten.some((e) => e.t === 'keo' && e.i === 1)); g.thay(1, false); g.buoc(1); g.lay(); ten = []; for (let k = 0; k < 180; k++) { g.buoc(1 / 60); ten.push(...g.lay()); } assert.ok(!ten.some((e) => e.t === 'keo')); });
test('trò 4: các bạn thật nhổ xong hết thì dừng, không đợi máy; bạn rớt mạng thì nán lại một lúc', () => {
  const chay = (g, s) => { for (let k = 0; k < s * 60 && !g.xong; k++) g.buoc(1 / 60); }, len = (g, i) => { g.nguoi[i].cao = g.nguoi[i].tu = g.nguoi[i].toi = COT.cao; }, moi = (n) => new NhoCot({ ban: [0, 1, 2, 3].map((i) => ({ may: i >= n })), muc: 'de' });
  let g = moi(2); chay(g, 10); len(g, 0); chay(g, 5); assert.ok(!g.xong, 'còn một bạn thật đang kéo'); len(g, 1); chay(g, 1.5); assert.ok(!g.xong, 'nán lại cho thấy cột bật ra'); chay(g, 1); assert.ok(g.xong && g.t < 18, `dừng ở ${g.t}`); assert.ok(g.nguoi[2].xong == null && g.nguoi[2].o === 'met'); assert.deepEqual(g.hang().slice(0, 2).map((h) => h.i), [0, 1]);
  g = moi(2); chay(g, 10); g.thay(1, true); len(g, 0); chay(g, 4); assert.ok(!g.xong); g.thay(1, false); chay(g, 8); assert.ok(!g.xong, 'vào lại kịp thì đợi tiếp'); g.thay(1, true); chay(g, 6.5); assert.ok(g.xong, 'không vào lại thì thôi đợi');
  g = moi(1); g.thay(0, true); chay(g, 20); assert.ok(!g.xong, 'chưa ai xong thì chưa dừng'); g = moi(0); len(g, 0); chay(g, 10); assert.ok(!g.xong, 'trận toàn máy đợi cả bốn');
});
