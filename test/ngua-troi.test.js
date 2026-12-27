// Trò 8, Người giữ ngựa trời: máng cỏ, bó cỏ hao dần, cho ngựa ăn, cú lao, sân băng, máy.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HO, MANG, NGUA, NguaTroi, SAN, SO, TAP, TapNgua, VONG, cao, lichMang } from '../games/em-be-xoai/tro/ngua-troi-luat.js';
import { chiaDoi } from '../games/em-be-xoai/tro/khong-cay-luat.js';

const R = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647), BON = [1, 1, 1, 1];
const tran = (o = {}, s = 7) => new NguaTroi({ ...chiaDoi(BON), nguoi: BON, rnd: R(s), ...o }), dat = (g, i, x, z) => Object.assign(g.ban[i], { x, z, vx: 0, vz: 0 });
const xaNhau = (g) => g.ban.forEach((b, i) => dat(g, i, [-1, 5.8, 3.5, 2][i], [3.4, 1.8, 2.6, -2.6][i]));

test('máng sáng: sáu lượt, mỗi máng hai lần, không lặp máng vừa xong, 15 giây đổi một lần', () => {
  for (let s = 1; s < 300; s++) { const l = lichMang(R(s * 7919)); assert.equal(l.length, 6); for (const m of [0, 1, 2]) assert.equal(l.filter((x) => x === m).length, 2); l.slice(1).forEach((m, i) => assert.notEqual(m, l[i])); }
  const g = tran(); xaNhau(g); g.toiGiay(14.9); assert.equal(g.luot, 0); g.toiGiay(15.1); assert.equal(g.luot, 1); assert.equal(g.lay().filter((e) => e.t === 'doi').length, 1); const v = tran({ dai: 70 }); assert.ok(Math.abs(v.moiLuot * 6 - 70) < 1e-9, 'bàn vận động vẫn đủ sáu lượt');
});
test('nhặt cỏ ở máng sáng, máng tối thì không có, đang ôm thì không nhặt thêm', () => {
  const g = tran(); xaNhau(g); const M = MANG[g.mang], T = MANG[(g.mang + 1) % 3]; dat(g, 0, T.x, T.z); g.buoc(1 / 60); assert.equal(g.ban[0].co, 0); dat(g, 0, M.x, M.z); g.buoc(1 / 60); assert.equal(g.ban[0].co, SO.gia); g.toiGiay(3); assert.ok(g.ban[0].co < SO.gia - 300, 'đứng trong vòng sáng cũng không được bó mới'); assert.equal(g.lay().filter((e) => e.t === 'nhat').length, 1);
});
test('bó cỏ mỗi giây rơi mất 120, thấp nhất còn 100, giao cho ngựa thì cả đội có điểm', () => {
  const g = tran(); xaNhau(g); g.ban[0].co = SO.gia; g.toiGiay(5); assert.ok(Math.abs(g.ban[0].co - (SO.gia - 600)) < 3); g.toiGiay(30); assert.equal(g.ban[0].co, SO.it); g.ban[0].co = 1500; dat(g, 0, NGUA.x + 1.9, NGUA.z); g.buoc(1 / 60); assert.equal(g.ban[0].co, 0); const d = g.ban[0].doi; assert.equal(g.dsDoi[d].diem, 1498); assert.equal(g.dsDoi[1 - d].diem, 0); assert.equal(g.dan, d); assert.equal(g.lay().find((e) => e.t === 'an').diem, 1498);
});
test('lao trúng bạn đội kia: văng ra, khựng, rơi 200 điểm cỏ nhưng vẫn giữ bó. Vừa bị đụng xong thì được yên một lúc', () => {
  const g = tran(), a = g.ban.find((b) => b.doi === 0), b = g.ban.find((q) => q.doi === 1); xaNhau(g); dat(g, a.i, 3, 2.6); dat(g, b.i, 4.4, 2.6); b.co = 2000; g.gat(a.i, 1, 0); assert.equal(g.bam(a.i), true); assert.equal(g.bam(a.i), false, 'chưa lao tiếp được'); for (let k = 0; k < 20; k++) g.buoc(1 / 60);
  const e = g.lay().find((x) => x.t === 'dung'); assert.deepEqual([e.i, e.bi, e.hao], [a.i, b.i, 200]); assert.ok(b.khung > 0 && b.co > 1700 && b.co < 1800); assert.ok(b.x > 4.8); a.sau = 0; dat(g, a.i, b.x - 1.1, b.z); g.bam(a.i); for (let k = 0; k < 20; k++) g.buoc(1 / 60); assert.equal(g.lay().filter((x) => x.t === 'dung').length, 0);
});
test('lao vào bạn cùng đội thì không sao. Ôm cỏ thì lao ngắn bằng nửa', () => {
  const g = tran(), [a, b] = g.ban.filter((q) => q.doi === 0); xaNhau(g); dat(g, a.i, -2, 3.2); dat(g, b.i, -0.9, 3.2); g.gat(a.i, 1, 0); g.bam(a.i); for (let k = 0; k < 20; k++) g.buoc(1 / 60); assert.equal(g.lay().filter((x) => x.t === 'dung').length, 0);
  const di = (co) => { const q = tran(); xaNhau(q); dat(q, 0, -1, 3.0); q.ban[0].co = co; q.gat(0, 1, 0); q.bam(0); q.gat(0, 0, 0); let n = 0; while (q.ban[0].lao > 0) { q.buoc(1 / 120); n++; } return n; }; assert.ok(Math.abs(di(1000) * 2 - di(0)) <= 2);
});
test('sân băng: đổi hướng thì còn trượt. Ôm cỏ chạy chậm hơn. Vận tốc không vượt mức', () => {
  const g = tran(); xaNhau(g); dat(g, 0, -1, 3.4); g.gat(0, 1, 0); for (let k = 0; k < 50; k++) g.buoc(1 / 60); const v = g.ban[0].vx; assert.ok(v > SO.chay * 0.9 && v <= SO.chay + 0.01); g.gat(0, -1, 0); g.buoc(1 / 60); g.buoc(1 / 60); assert.ok(g.ban[0].vx > 0.5, 'còn trượt'); assert.ok(SO.om < SO.chay && SO.om > SO.chay * 0.8);
});
test('hố trũng: ở giữa thấp hơn mặt sân, bị kéo nhẹ nhưng vẫn chạy qua được', () => {
  assert.equal(cao(6, 3), 0); for (const h of HO) { assert.ok(Math.abs(cao(h.x, h.z) + h.sau) < 1e-9); const g = tran(); xaNhau(g); dat(g, 0, h.x + h.rx * 0.5, h.z); g.toiGiay(1); assert.ok(g.ban[0].x < h.x + h.rx * 0.5 - 0.05, 'đứng yên thì tuột xuống'); dat(g, 0, h.x - h.rx, h.z); g.gat(0, 1, 0); g.toiGiay(1 + h.rx * 2 / SO.chay + 1.2); assert.ok(g.ban[0].x > h.x + h.rx * 0.9, 'chạy qua được'); }
});
test('không ai ra khỏi sân, không ai chui vào chuồng ngựa, không đứng lồng nhau', () => {
  const g = tran({}, 21), r = R(5); g.ban.forEach((b, i) => g.gat(i, r() * 2 - 1, r() * 2 - 1)); while (!g.xong) { g.buoc(1 / 60); if (r() < 0.05) { const i = Math.floor(r() * 4); g.gat(i, r() * 2 - 1, r() * 2 - 1); g.bam(i); } for (const b of g.ban) { assert.ok(Math.hypot(b.x / SAN.rx, b.z / SAN.rz) < 1); assert.ok(Math.hypot(b.x - NGUA.x, b.z - NGUA.z) > NGUA.r, `chui vào chuồng ${b.x} ${b.z}`); } }
  for (const m of MANG) assert.ok(Math.hypot(m.x / (SAN.rx - SAN.le), m.z / (SAN.rz - SAN.le)) < 1.02 && Math.hypot(m.x - NGUA.x, m.z - NGUA.z) > NGUA.an + VONG, 'vòng sáng nằm trong sân, xa chuồng');
});
test('hết 90 giây: đội nhiều điểm hơn mỗi bạn 3 quyển kinh, đội kia 0, hòa thì ai cũng 3', () => {
  const g = tran({ nguoi: [] }); while (!g.xong) g.buoc(1 / 30); assert.equal(g.t, 90); const l = g.lay(), dem = (t) => l.filter((e) => e.t === t).length; assert.deepEqual([dem('nua'), dem('muoi'), dem('doi'), dem('xong')], [1, 1, 5, 1]); assert.equal(dem('giay'), 9); const h = g.hang(), w = g.dan; for (const q of h) assert.equal(q.thuong, g.ban[q.i].doi === w ? 3 : 0); g.dsDoi[0].diem = g.dsDoi[1].diem = 5; assert.ok(g.hang().every((q) => q.thuong === 3 && q.hang === 1));
});
test('máy: ba bậc khác nhau rõ, hai đội máy ngang sức, mức Dễ hiếm khi lao', () => {
  const kq = ['de', 'thuong', 'ac'].map((muc) => { let diem = 0, lao = 0, t0 = 0; for (let s = 0; s < 24; s++) { const g = new NguaTroi({ ...chiaDoi([], s), muc, rnd: R(s * 7919 + 13) }); while (!g.xong) g.buoc(1 / 60); diem += g.dsDoi[0].diem + g.dsDoi[1].diem; t0 += g.dsDoi[0].diem; lao += g.lay().filter((e) => e.t === 'lao').length; } return { diem: diem / 24, lao: lao / 24, ben: t0 / diem }; });
  assert.ok(kq[0].diem < kq[1].diem * 0.9 && kq[1].diem < kq[2].diem * 0.9, JSON.stringify(kq)); assert.ok(kq[0].lao < 20); for (const k of kq) assert.ok(Math.abs(k.ben - 0.5) < 0.06, 'chỗ đứng đầu trận không lợi cho đội nào');
});
test('rớt mạng thì máy chơi hộ, trở lại thì trả. Lâu chưa nhặt được cỏ thì nhắc', () => {
  const g = tran(); xaNhau(g); g.toiGiay(8.5); assert.equal(g.lay().filter((e) => e.t === 'nhac').length, 4); g.thay(0, true); g.toiGiay(30); assert.ok(g.ban[0].giao > 0); g.thay(0, false); assert.equal(g.ban[0].gx, 0); g.ban[0].sau = g.ban[0].khung = 0; assert.equal(g.bam(0), true);
});

/* ---------- Tờ hướng dẫn: luật thật, bạn mẫu diễn, ai cầm cần thì chơi được ngay ---------- */
const chayTap = (p, s, f) => { const l = []; for (let t = 0; t < s; t += 1 / 60) { f?.(p, t); l.push(...p.buoc(1 / 60).tin); } return l; };
test('ngựa trời, làm thử: bạn mẫu diễn đủ ba bước rồi diễn lại, không ai ra khỏi khung', () => {
  const p = new TapNgua(), b = new Set(); let xa = -9; const l = chayTap(p, 45, () => { b.add(Math.min(2, p.pha)); xa = Math.max(xa, ...p.hien.map((i) => p.g.ban[i].x)); }); assert.deepEqual([...b].sort(), [0, 1, 2]);
  for (const t of ['nhat', 'an', 'lao', 'dung']) assert.ok(l.filter((e) => e.t === t && e.i === 0).length >= 2, t); assert.ok(xa <= TAP.x + 0.01); assert.deepEqual(p.dem, [0, 0, 0, 0], 'bạn mẫu giao thì không tính cho ai');
});
test('ngựa trời, làm thử: tự tay giao một bó thì được tính, buông cần bốn giây thì bạn mẫu diễn tiếp', () => {
  for (const i of [0, 1, 2, 3]) {
    const p = new TapNgua({ hien: [0, 1, 2, 3] }); let xong = 0; chayTap(p, 25, (q, t) => { if (q.dem[i]) { xong ||= t; return; } const e = q.g.ban[i], [x, z] = e.co ? [NGUA.x + 1, NGUA.z] : [MANG[0].x, MANG[0].z], r = Math.hypot(x - e.x, z - e.z); q.gat(i, (x - e.x) / r, -(z - e.z) / r); });
    assert.ok(xong > 1 && xong < 14, `chỗ ${i}: ${xong}`); assert.equal(p.dem[i], 1); assert.ok(p.mau(i));
  }
});
test('ngựa trời, làm thử: bấm LAO là lướt ngay, tính là đang tự chơi', () => { const p = new TapNgua(); chayTap(p, 0.2); p.gat(0, 1, 0); assert.ok(p.bam(0)); assert.ok(!p.mau(0)); const d = p.buoc(1 / 60); assert.equal(d.tin[0].t, 'lao'); assert.ok(d.tin[0].that && d.nhan > 0 && d.cho < 0.1); });
