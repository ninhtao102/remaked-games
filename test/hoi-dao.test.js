// Trò 9, Hội bàn đào: chồng đĩa, điểm, đường đi, bờ đá biến mất, đụng nhau, máy, tờ hướng dẫn.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BAN, BON, Chong, DAU, DUONG, HoiDao, SO, TAP, TapDao, diemDia, lai, nguong, soDia } from '../games/em-be-xoai/tro/hoi-dao-luat.js';

const R = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647), BON4 = [1, 1, 1, 1];
const tran = (o = {}, s = 7) => new HoiDao({ nguoi: BON4, rnd: R(s), ...o }), dat = (g, i, x, z) => Object.assign(g.ban[i], { x, z, vx: 0, vz: 0, ax: 0, az: 0 });
/** Một bạn đi một mình cả trận, gạt mạnh `f`. Trả về điểm và số đĩa đặt được mỗi chuyến. */
const motMinh = (f, o) => { const g = tran({ rnd: () => 0.5 }), b = g.ban[1], l = []; g.ban.forEach((q) => { if (q !== b) q.o = 'an'; }); while (!g.xong) { if (b.o === 'di') g.gat(1, ...lai(b, f, o)); g.buoc(1 / 60); l.push(...g.lay().filter((e) => e.t === 'dat').map((e) => e.k)); } return { diem: b.diem, l }; };
const tb = (l) => l.reduce((a, b) => a + b, 0) / l.length;

test('điểm theo số đĩa đúng sáu mức trong video, điểm lúc nào cũng là số nguyên', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(diemDia), [51, 133, 246, 390, 565, 771]); assert.equal(diemDia(12), 2658); for (let k = 1; k <= 12; k++) assert.ok(Number.isInteger(diemDia(k)));
  assert.equal([1, 2, 4, 1, 4, 6, 5, 6, 5, 4, 3, 4].map(diemDia).reduce((a, b) => a + b), 4713, 'đúng tổng điểm của bạn nhất trong video');
});
test('mỗi chuyến thêm hai đĩa, tới 12 thì thôi', () => assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 12].map(soDia), [2, 4, 6, 8, 10, 12, 12, 12]));
test('chồng đứng yên thì không rơi. Bị giật mạnh thì rơi đĩa trên cùng, còn một đĩa thì không rơi nữa', () => {
  const c = new Chong(12); for (let i = 0; i < 600; i++) assert.equal(c.buoc(1 / 60, 0, 0), 0); assert.equal(c.k, 12); let roi = 0; for (let n = 0; n < 40; n++) { c.giat(n % 2 ? 1 : -1, 0, 9); for (let i = 0; i < 30; i++) roi += c.buoc(1 / 60, 0, 0); } assert.equal(c.k, 1); assert.equal(roi, 11); assert.ok(c.nghieng <= 1.06);
  for (let k = 2; k <= 12; k++) assert.ok(nguong(k) < nguong(k - 1), 'chồng càng cao càng dễ đổ');
});
test('đổi hướng thì chồng nghiêng ngược lại, đi êm thì đứng lại', () => {
  const c = new Chong(6); for (let i = 0; i < 8; i++) c.buoc(1 / 60, 6, 0); assert.ok(c.x < -0.05, 'tăng tốc sang phải thì ngả sang trái'); for (let i = 0; i < 240; i++) c.buoc(1 / 60, 0, 0); assert.ok(c.nghieng < 0.02);
});
test('gạt nhẹ giữ được nhiều đĩa hơn, gạt hết đi được nhiều chuyến hơn', () => {
  const voi = motMinh(1, { R: 0.4 }), kheo = motMinh(0.75), cham = motMinh(0.4), sau = (q) => tb(q.l.slice(4)); assert.ok(sau(voi) <= 2.2, `vội còn ${sau(voi)}`); assert.ok(sau(kheo) >= 4 && sau(kheo) <= 7.5, `khéo còn ${sau(kheo)}`); assert.ok(sau(cham) >= 8.5, `chậm còn ${sau(cham)}`);
  assert.ok(voi.l.length > kheo.l.length && kheo.l.length > cham.l.length); assert.ok(voi.l.length >= 11 && voi.l.length <= 12, 'chạy hết ga khoảng 12 chuyến như video'); assert.ok(kheo.diem > voi.diem * 3);
});
test('tới bàn tự đặt: có điểm, chạy tay không về, ba giây sau hiện lại ở cửa trái với chồng cao hơn', () => {
  const g = tran(); dat(g, 0, BAN.x, BAN.dat + 0.05); g.gat(0, 0, 1); g.toiGiay(0.3); const b = g.ban[0]; assert.equal(b.o, 've'); assert.equal(b.chong.k, 0); assert.equal(b.diem, diemDia(g.lay().find((e) => e.t === 'dat').k)); const t = g.t; g.gat(0, 0, 0); g.toiGiay(t + SO.ve + 0.05); assert.equal(b.o, 'di'); assert.equal(b.chong.k, 4); assert.ok(b.x < DUONG.cua + 0.5); assert.ok(Math.abs(b.z - DAU[0]) < 0.3);
});
test('còn bờ đá thì không ai ra khỏi thảm, không ai giẫm lên bồn hoa', () => {
  const g = tran({}, 5), r = R(9); while (g.t < SO.dai * SO.mat - 0.1) { if (r() < 0.05) g.gat(Math.floor(r() * 4), r() * 2 - 1, r() * 2 - 1); g.buoc(1 / 60); for (const b of g.ban) if (b.o === 'di') { assert.ok(b.x <= DUONG.phai && b.z <= DUONG.duoi && b.x >= DUONG.cua); assert.ok(!(b.x > BON.x0 && b.x < BON.x1 && b.z < BON.z1), `đứng trên bồn hoa ${b.x} ${b.z}`); } } assert.equal(g.lay().filter((e) => e.t === 'nga').length, 0);
});
test('giây 54 bờ đá nháy vàng, giây 59,5 thì mất. Sau đó bước hụt là ngã ao, hai giây sau hiện lại với chồng y như cũ', () => {
  const g = tran(); g.toiGiay(53.9); assert.equal(g.sapMat, null); g.toiGiay(54.1); assert.ok(g.sapMat > 5 && g.sapMat < 5.5); g.toiGiay(59.6); assert.equal(g.bo, 0); assert.deepEqual(g.lay().filter((e) => e.t === 'sang' || e.t === 'mat').map((e) => e.t), ['sang', 'mat']);
  const b = g.ban[2]; b.chuyen = 5; b.chong.nap(10); dat(g, 2, 0, DUONG.duoi - 0.3); g.gat(2, 0, -1); g.toiGiay(g.t + 0.6); assert.equal(b.o, 'nga'); assert.equal(b.diem, 0); assert.ok(b.y < 0); g.gat(2, 0, 0); g.toiGiay(g.t + SO.nga); assert.equal(b.o, 'di'); assert.equal(b.chong.k, 10); assert.equal(b.chuyen, 5);
  dat(g, 1, 0, DUONG.tren + 0.2); g.gat(1, 0, 1); g.toiGiay(g.t + 0.6); assert.equal(g.ban[1].o, 'nga', 'bồn hoa thành ao thì cũng ngã');
});
test('đụng nhau: cả hai chồng cùng lắc, người đứng yên lắc ít hơn, không đứng lồng nhau', () => {
  const g = tran(); g.ban.forEach((b, i) => { b.chong.nap(8); dat(g, i, -6 + i * 0.01, DAU[i]); }); dat(g, 0, -2, 2.6); dat(g, 1, -1, 2.6); dat(g, 2, 4, 3.4); dat(g, 3, 4, 1.5); g.gat(0, 1, 0); let a = 0, b = 0; for (let i = 0; i < 40; i++) { const n = g.ban[0].chong.vx, m = g.ban[1].chong.vx; g.buoc(1 / 60); a = Math.max(a, Math.abs(g.ban[0].chong.vx - n)); b = Math.max(b, Math.abs(g.ban[1].chong.vx - m)); assert.ok(Math.hypot(g.ban[0].x - g.ban[1].x, g.ban[0].z - g.ban[1].z) > 0.6); }
  assert.ok(g.lay().some((e) => e.t === 'va')); assert.ok(a > b && b > 0);
});
test('hết 100 giây: xếp hạng theo điểm, thưởng 5, 3, 1, 0 quyển, bằng nhau thì cùng hạng', () => {
  const g = tran({ nguoi: [] }); while (!g.xong) g.buoc(1 / 30); assert.equal(g.t, 100); const l = g.lay(), dem = (t) => l.filter((e) => e.t === t).length; assert.deepEqual([dem('muoi'), dem('giay'), dem('xong')], [1, 9, 1]); const h = g.hang(); assert.deepEqual(h.map((q) => q.tong), [...h.map((q) => q.tong)].sort((a, b) => b - a));
  g.ban.forEach((b, i) => { b.diem = [500, 900, 900, 100][i]; b.dat = [3, 6, 6, 1][i]; }); assert.deepEqual(g.hang().map((q) => [q.i, q.hang, q.thuong]), [[1, 1, 5], [2, 1, 5], [0, 3, 1], [3, 4, 0]]); assert.equal(g.dan, null); g.ban[2].dat = 7; assert.equal(g.hang()[0].i, 2);
});
test('máy: ba bậc khác nhau rõ, chỗ ngồi nào cũng ngang sức, sau khi mất bờ vẫn ít khi ngã', () => {
  const N = 16, kq = ['de', 'thuong', 'ac'].map((muc) => { let d = 0, nga = 0; const cho = [0, 0, 0, 0]; for (let s = 0; s < N; s++) { const g = new HoiDao({ muc, rnd: R(s * 7919 + 13) }); while (!g.xong) g.buoc(1 / 60); g.ban.forEach((b, i) => { d += b.diem / N / 4; cho[i] += b.diem / N; }); nga += g.lay().filter((e) => e.t === 'nga').length; } return { d, cho, nga: nga / N }; });
  assert.ok(kq[0].d < 1000 && kq[1].d > 1200 && kq[1].d < 2200 && kq[2].d > 3500 && kq[2].d < 5600, JSON.stringify(kq)); for (const q of kq) { assert.ok(q.nga < 1); for (const c of q.cho) assert.ok(Math.abs(c / q.d - 1) < 0.18, JSON.stringify(q)); }
});
test('rớt mạng thì máy chơi hộ, trở lại thì trả. Đứng im sáu giây thì nhắc', () => {
  const g = tran(); g.toiGiay(6.3); assert.equal(g.lay().filter((e) => e.t === 'nhac').length, 4); g.thay(0, true); g.toiGiay(20); assert.ok(g.ban[0].diem > 0); g.thay(0, false); assert.equal(g.ban[0].gx, 0); assert.equal(g.ban[1].diem, 0);
});
test('bàn đào, tờ hướng dẫn: bạn mẫu đi êm một chuyến còn nhiều đĩa, chạy vội một chuyến thì đổ gần hết, rồi diễn lại', () => {
  const p = new TapDao(), l = []; for (let t = 0; t < 50; t += 1 / 60) { const r = p.buoc(1 / 60); for (const e of r.tin) if (e.t === 'dat') l.push([r.voi, e.k]); for (const b of r.g.ban) if (b.o === 'di') assert.ok(b.chong.k <= TAP.dia); } assert.ok(l.length >= 5); for (const [voi, k] of l) assert.ok(voi ? k <= 2 : k >= 5, JSON.stringify(l)); assert.deepEqual(p.dem, [0, 0, 0, 0]);
  const q = new TapDao({ hien: [0, 1, 2, 3] }); for (let t = 0; t < 14 && !q.dem[2]; t += 1 / 60) { q.gat(2, ...lai(q.g.ban[2], 0.8)); q.buoc(1 / 60); } assert.equal(q.dem[2], 1, 'tự tay đặt thì được tính');
});
