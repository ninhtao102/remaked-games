// Trò 7, Bắn sổ sinh tử: luật bắn, lịch trang, sách khổng lồ, máy, và phép nhận cú vỗ tay.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BanSo, TapBan, CHE, CHO, DIEM, LUC, SACH, SO, TRANG, cho, coSach, conBay, lichTrang, trongChe } from '../games/em-be-xoai/tro/ban-so-luat.js';

const R = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647), gan = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
const tran = (o = {}, s = 7) => new BanSo({ ban: [{}, {}, {}, {}], rnd: R(s), ...o }), toi = (g, t) => { for (let x = g.t; x < t; x += 1 / 60) g.toi(Math.min(t, x + 1 / 60)); };
const nganTrang = (g, vang) => g.trang.find((p) => conBay(p, g.t) && p.vang === vang && cho(p, g.t).x > 0.1 && cho(p, g.t).x < 0.9), ngamVao = (g, i, p) => { const q = cho(p, g.t); g.dat(i, q.x, q.y); };

test('trang xanh 150, trang vàng 300, ai bắn trước thì được, trượt không mất điểm', () => {
  const g = tran(); g.trang = [{ id: 0, t: 0, x: 0.5, y: 0.5, vx: 0, vy: 0, cong: 0, dai: 9, s: [1, 1], vang: false, trung: null }, { id: 1, t: 0, x: 0.8, y: 0.5, vx: 0, vy: 0, cong: 0, dai: 9, s: [1, 1], vang: true, trung: null }]; g.toi(0.5);
  ngamVao(g, 0, g.trang[0]); ngamVao(g, 1, g.trang[0]); assert.equal(g.bam(0), true); assert.equal(g.bam(1), true); assert.equal(g.ban[0].diem, 150); assert.equal(g.ban[1].diem, 0, 'trang đã có chủ'); g.dat(2, 0.8, 0.5); g.bam(2); assert.equal(g.ban[2].diem, 300); g.dat(3, 0.1, 0.9); g.bam(3); assert.equal(g.ban[3].diem, 0);
  const l = g.lay().filter((e) => e.t === 'ban'); assert.deepEqual(l.map((e) => e.vao), ['trang', null, 'trang', null]); assert.ok(gan(l[0].den - l[0].luc, SO.bay)); assert.equal(g.hien.length, 2, 'mực chưa tới thì trang còn trên màn'); g.toi(0.58); g.toi(0.66); g.toi(0.74); g.toi(0.8); assert.equal(g.hien.length, 0);
});
test('trúng hay trượt tính lúc bóp cò: trang trôi đi rồi vẫn trúng, mực đuổi theo trang', () => {
  const g = tran(); toi(g, 5); const p = nganTrang(g, false), q = cho(p, g.t); g.dat(0, q.x, q.y); g.bam(0); const e = g.lay().find((x) => x.t === 'ban' && x.i === 0); assert.equal(e.vao, 'trang'); const r = cho(g.trang.find((x) => x.id === e.id), e.den); assert.ok(gan(e.x, r.x) && gan(e.y, r.y));
});
test('nạp mực: bấm nút 0,25 giây một phát, có bạn vận động thì cả bàn 0,4 giây', () => {
  for (const [vd, nap] of [[false, 0.25], [true, 0.4]]) { const g = tran({ ban: [{ vd }, {}, {}, {}] }); toi(g, 1); let n = 0; const het = g.t + 4; while (g.t < het) { if (g.bam(1)) n++; g.toi(g.t + 1 / 60); } n = g.ban[1].phat; assert.ok(Math.abs(n - 4 / nap) <= 2, `${n} phát`); }
  const g = tran({ ban: [{ vd: true, may: true }, {}, {}, {}] }); assert.equal(g.nap, 0.25, 'chỗ vận động mà máy ngồi thì không tính');
});
test('giữ nút: tự bắn 3 phát một giây. Bấm sớm chút xíu thì vẫn nhận', () => {
  const g = tran(); g.giu(0, true); toi(g, 5); assert.ok(Math.abs(g.ban[0].phat - 15) <= 1, `${g.ban[0].phat}`); g.giu(0, false); const n = g.ban[0].phat; toi(g, 6); assert.equal(g.ban[0].phat, n); g.bam(0); toi(g, 6.17); assert.equal(g.bam(0), false); toi(g, 6.3); assert.equal(g.ban[0].phat, n + 2); toi(g, 7); g.bam(0); toi(g, 7.05); g.bam(0); toi(g, 7.6); assert.equal(g.ban[0].phat, n + 3, 'bấm quá sớm thì thôi');
});
test('tâm ngắm: hết cỡ 0,6 bề ngang một giây, thả cần thì đứng yên, không ra khỏi màn', () => {
  const g = tran(); g.dat(0, 0.1, 0.5); for (let i = 0; i < 60; i++) g.gat(0, 1, 0, 1 / 60); assert.ok(gan(g.ban[0].x, 0.7, 1e-6)); g.gat(0, 0.05, 0.05, 1); assert.ok(gan(g.ban[0].x, 0.7, 1e-6)); for (let i = 0; i < 200; i++) g.gat(0, 1, 1, 1 / 60); assert.ok(g.ban[0].x <= 0.98 && g.ban[0].y >= 0.04, 'gạt lên thì đi lên'); const a = tran(), b = tran(); a.dat(0, 0.5, 0.5); b.dat(0, 0.5, 0.5); a.gat(0, 1, 0, 0.1); b.gat(0, 1, 1, 0.1); const d = Math.hypot(b.ban[0].x - 0.5, (b.ban[0].y - 0.5) * 9 / 16); assert.ok(gan(d, a.ban[0].x - 0.5, 1e-6), 'chéo không nhanh hơn');
});
test('lịch trang: đầu trận 6 tới 9 trang, ba hàng hơn 20 trang, một phần tư là vàng', () => {
  const dau = [], hang = [], vangHang = []; for (let s = 1; s < 30; s++) { const l = lichTrang(R(s * 991)); for (const t of [6, 12, 20]) dau.push(l.filter((p) => conBay(p, t)).length); hang.push(l.filter((p) => conBay(p, 43.5)).length); const h = l.filter((p) => p.hang != null); vangHang.push(h.filter((p) => p.vang).length / h.length); const d = l.filter((p) => p.t < 30); assert.ok(d.filter((p) => p.vang).length / d.length < 0.2); }
  const tb = (l) => l.reduce((a, b) => a + b, 0) / l.length; assert.ok(tb(dau) > 6 && tb(dau) < 9, tb(dau)); assert.ok(tb(hang) > 20, tb(hang)); assert.ok(Math.abs(tb(vangHang) - 0.25) < 0.03);
  const l = lichTrang(R(5)); for (const p of l) { assert.ok(p.dai > 1.4 && p.dai < 4.5, `${p.dai}`); const a = cho(p, p.t), b = cho(p, p.t + p.dai); assert.ok(b.s >= a.s); assert.ok(b.x < 0 || b.x > 1, 'bay hẳn ra khỏi màn'); for (let u = 0; u < 1; u += 0.1) { const q = cho(p, p.t + p.dai * u); assert.ok(q.y > 0.08 && q.y < 0.86, `${q.y}`); } }
});
test('bị che màn: bắn vào chỉ dính mực, không có điểm. Bắn ra ngoài vẫn tính', () => {
  const g = tran(); toi(g, LUC.che[0] + 1); assert.ok(g.che); g.dat(0, CHE.x, CHE.y); g.bam(0); assert.equal(g.ban[0].diem, 0); assert.equal(g.ban[0].muc, 1); assert.equal(g.lay().filter((e) => e.t === 'ban').at(-1).vao, 'mat'); assert.equal(trongChe(0.05, 0.3, g.t), false); toi(g, LUC.che[1] + 0.1); assert.equal(g.che, false); assert.equal(trongChe(CHE.x, CHE.y, g.t), false);
});
test('sách khổng lồ: 100 một phát, đúng 30 phát thì vỡ, phát cuối 250, hơn 20 trang vàng văng ra', () => {
  const g = tran(); toi(g, LUC.sach + 0.05); assert.ok(g.sach); let n = 0; while (g.sach.no == null) { const i = n++ % 4; g.ban[i].sau = 0; g.dat(i, SACH.x, SACH.y); assert.ok(g.bam(i)); g.toi(g.t + 1 / 60); assert.ok(n < 40); } assert.equal(n, 30); assert.equal(g.ban.reduce((a, b) => a + b.diem, 0), 29 * DIEM.sach + DIEM.cuoi); assert.ok(coSach(29) > coSach(0)); toi(g, g.t + 0.6); assert.ok(g.hien.filter((p) => p.vang && p.no).length > 20); assert.equal(g.lay().filter((e) => e.t === 'no').length, 1);
  const p = g.trang.find((q) => q.no && conBay(q, g.t)), d = g.ban[0].diem; g.ban[0].sau = 0; ngamVao(g, 0, p); g.bam(0); assert.equal(g.ban[0].diem, d + 300, 'trang văng ra bắn được');
});
test('không đủ 30 phát thì sau 5 giây sách tự vỡ', () => { const g = tran(); toi(g, LUC.sach + SACH.tu - 0.1); assert.equal(g.sach.no, null); toi(g, LUC.sach + SACH.tu + 0.1); assert.ok(g.sach.no); assert.equal(g.lay().find((e) => e.t === 'no').ban, false); toi(g, 60.2); assert.ok(g.xong); assert.equal(g.bam(0), false); });
test('vỗ tay: tính theo chỗ trang lúc camera chụp, và được hút rộng hơn', () => {
  const g = tran({ ban: [{ vd: true }, {}, {}, {}] }); g.trang = [{ id: 0, t: 0, x: 0.2, y: 0.5, vx: 0.3, vy: 0, cong: 0, dai: 9, s: [1, 1], vang: false, trung: null }]; toi(g, 1); const cu = cho(g.trang[0], g.t - 0.2); assert.equal(g.vo(0, cu.x, cu.y, g.t - 0.2), true); assert.equal(g.ban[0].diem, 150);
  const lech = TRANG.w / 2 + 0.03, dung = (vd) => { const h = tran({ ban: [{ vd }, {}, {}, {}] }); h.trang = [{ id: 0, t: 0, x: 0.5, y: 0.5, vx: 0, vy: 0, cong: 0, dai: 9, s: [1, 1], vang: false, trung: null }]; toi(h, 1); h.dat(0, 0.5 + lech, 0.5); return !!h.nham(h.ban[0]); }; assert.equal(dung(true), true); assert.equal(dung(false), false); assert.equal(g.vo(0, 0.5, 0.5), false, 'chưa nạp xong');
});
test('máy: ba mức cách nhau rõ, Thường ngang ba máy trong video', () => {
  const tb = (muc) => { const d = []; for (let s = 1; s <= 12; s++) { const g = tran({ ban: Array(4).fill({ may: true }), muc }, s * 7919); toi(g, 60.1); d.push(...g.ban.map((b) => b.diem)); } return d.reduce((a, b) => a + b, 0) / d.length; }; const [a, b, c] = ['de', 'thuong', 'ac'].map(tb); assert.ok(a > 1500 && a < 2600, a); assert.ok(b > 3300 && b < 4600, b); assert.ok(c > 7000 && c < 9500, c);
});
test('máy Dễ nhường trang vàng bạn đang ngắm', () => { const g = tran({ ban: [{}, { may: true }, { may: true }, { may: true }], muc: 'de' }); g.trang = [{ id: 0, t: 0, x: 0.5, y: 0.5, vx: 0, vy: 0, cong: 0, dai: 60, s: [1, 1], vang: true, trung: null }]; g.dat(0, 0.52, 0.5); toi(g, 20); assert.equal(g.trang[0].trung, null); g.dat(0, 0.05, 0.05); toi(g, 34); assert.ok(g.trang[0].trung > 0); });
test('đứng yên 6 giây thì nhắc, rớt mạng thì máy chơi hộ, xếp hạng và thưởng', () => {
  const g = tran(); toi(g, 13); assert.equal(g.lay().filter((e) => e.t === 'nhac' && e.i === 0).length, 2); g.thay(0, true); toi(g, 25); assert.ok(g.ban[0].phat > 0); g.thay(0, false); assert.equal(g.bam(0), true); g.ban.forEach((b, i) => { b.diem = [300, 900, 300, 0][i]; }); assert.deepEqual(g.hang().map((e) => [e.i, e.hang, e.thuong]), [[1, 1, 5], [0, 2, 3], [2, 2, 3], [3, 4, 0]]); assert.deepEqual(g.dan, [1]); assert.equal(CHO.length, 4);
});

/* ---------- Bài đứng thử ở /van-dong ---------- */
import { TRO, HAI, kich, Cham } from '../shared/van-dong/bai-thu.js';
test('bài đứng thử vỗ tay: đủ bốn phần, chấm đúng chỗ ngắm', () => {
  assert.ok(TRO.vo); assert.equal(HAI.has('vo'), false, 'mở tới bốn bạn'); for (const that of [true, false]) { const l = kich('vo', Math.random, that), m = new Set(l.map((b) => b.muc).filter(Boolean)); assert.equal(m.size, 4); assert.ok(l.reduce((a, b) => a + b.giay, 0) < 100); assert.equal(l.filter((b) => b.noi === 'VỖ!').length, that ? 10 : 12); }
  const b = kich('vo').find((q) => q.noi === 'VỖ!'), thu = (x, y, n = 1) => { const c = new Cham(); c.buoc(b); c.ghi({ lan: 0, phat: null }, 0.05); for (let k = 1; k <= n; k++) c.ghi({ lan: k, phat: { x, y } }, 0.2 + k * 0.1); c.xong(); return c.muc[b.muc].dung; }; assert.equal(thu(0.5, 0.55), 1); assert.equal(thu(0.9, 0.5), 0, 'bắn lệch'); assert.equal(thu(0.5, 0.5, 2), 0, 'đếm dư'); assert.equal(thu(0.5, 0.5, 0), 0, 'vỗ mà máy không thấy');
});

test('bãi bắn thử trong màn hướng dẫn: bắn trúng thì nửa giây sau hiện trang mới, không có sách hay lúc che màn', () => {
  const g = new TapBan({ ban: [{}, { may: true }], dich: [[0.3, 0.4, 0], [0.7, 0.4, 1]], rnd: R(3) }), cu = g.trang[0].id;
  assert.equal(g.trang.length, 2); assert.equal(g.ban[1].may, false, 'ở đây không ai là máy, chờ từng bạn bắn');
  g.dat(0, 0.3, 0.4); assert.equal(g.bam(0), true); assert.equal(g.ban[0].diem, 150); toi(g, g.t + 0.3); assert.ok(g.trang.some((p) => p.id === cu), 'chưa tới lúc thay');
  toi(g, g.t + 1); assert.equal(g.trang.length, 2); assert.ok(!g.trang.some((p) => p.id === cu)); assert.equal(g.bam(0), true); assert.equal(g.ban[0].diem, 300, 'trang mới lại bắn được');
  toi(g, g.t + 70); assert.equal(g.trang.length, 2); assert.ok(!g.xong); assert.ok(!g.sach || g.sach.no == null);
});
