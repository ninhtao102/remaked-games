import test from 'node:test';
import assert from 'node:assert/strict';
import { SO, gocNguc, goc90, bu, nguoc, LanTrung, LaiVo, CoVuon, Mau, XepNguoi, GioTay, latNguoc, VungTay, BuocThat, TapTa, VeDuong, VeHinh, VoTay, gocKhuc } from '../shared/van-dong/dong-tac.js';

/** Người que đứng trước camera. quay: độ, dương là quay sang phải của mình. tay: [trái, phải], mỗi tay { v: hướng cánh tay trên, c: hướng cẳng tay } theo [ra trước, ra ngoài, lên]. */
const XUONG = { v: [0, 0.1, -1], c: [0, 0, -1] }, LEN = { v: [0, 0.2, 1], c: [0, 0, 1] }, THANG = { v: [1, 0, 0], c: [1, 0, 0] }, CHEO = { v: [0.6, 0.8, 0], c: [0.6, 0.8, 0] }, HONG = { v: [-0.5, 0.4, -0.8], c: [0.8, -0.2, 0.1] }, GAT = { v: [0.4, 0.3, -0.8], c: [0.4, -0.9, 0.3] }, CHUM = { v: [0.3, 0.2, -0.9], c: [0.5, -0.7, 0.6] };
function nguoi({ quay = 0, tay = [XUONG, XUONG], chan = 1, rong = 0.24, sang = 0, buoc = 0, x = 0.5, xa = 3, cao = 1, noi = null, dung = false } = {}) { // noi: hai tay nắm vào nhau ở [sang phải, cao hơn vai] mấy mét
  if (!dung) return { khop: nguoi({ quay: nguoc(quay), tay, chan, rong, sang, buoc, x, xa, cao, noi, dung: true }).khop, diem: nguoi({ quay, tay, chan, rong, sang, buoc, x, xa, cao, noi, dung: true }).diem }; // máy đọc chiều sâu nhỏ hơn thật
  const a = quay * Math.PI / 180, P = Array.from({ length: 33 }, () => [0, 0, 0]), don = (v) => { const l = Math.hypot(...v); return v.map((q) => q / l); };
  // hệ của người: truoc là phía ngực, trai là phía tay trái, len là lên trời → camera: x sang phải hình, y xuống, z ra xa camera
  const doi = (truoc, trai, len) => [trai * Math.cos(a) - truoc * Math.sin(a), -len, -truoc * Math.cos(a) - trai * Math.sin(a)];
  const dat = (i, tr, tl, l) => { P[i] = doi(tr * cao, tl * cao, l * cao); };
  dat(0, 0.1, 0, 0.72); dat(7, 0, 0.08, 0.72); dat(8, 0, -0.08, 0.72); dat(23, 0, 0.1, 0); dat(24, 0, -0.1, 0); dat(27, -buoc / 2, rong / 2 + sang, -0.85 * chan); dat(28, buoc / 2, -rong / 2 + sang, -0.85 * chan); // sang: hông dồn sang phải bao nhiêu mét, buoc: chân phải ra trước bao nhiêu mét
  [1, -1].forEach((d, i) => { const { v, c } = tay[i], V = don(v), C = don(c), S = [0, 0.18 * d, 0.5], E = [S[0] + V[0] * 0.28, S[1] + V[1] * d * 0.28, S[2] + V[2] * 0.28], W = [E[0] + C[0] * 0.25, E[1] + C[1] * d * 0.25, E[2] + C[2] * 0.25]; dat(11 + i, ...S); dat(13 + i, ...E); dat(15 + i, ...W); if (noi) dat(15 + i, 0.28, 0.035 * d - noi[0], 0.5 + noi[1]); });
  const f = 0.87; return { khop: P.map((q) => [...q, 1]), diem: P.map((q) => [x + q[0] * f / (xa + q[2]), 0.55 + (q[1] - 0.1) * f * 16 / 9 / (xa + q[2]), q[2], 1]) };
}
const mauCua = (o) => { const m = new Mau(); for (let i = 0; i < 20; i++) m.them(nguoi(o)); return m; };
const giu = (may, p, tu, bao = 0.6) => { let r; for (let t = tu; t < tu + bao; t += 1 / 30) r = may.xem(p, t); return r; };

test('vận động: trái phải tính theo người chơi, xoay thật 60 độ là đủ 90', () => {
  for (const g of [-90, -60, -30, 0, 30, 60, 90]) assert.ok(Math.abs(bu(gocNguc(nguoi({ quay: g }))) - g) < 1, `xoay ${g}`);
  // xoay về phía tay phải thì vai phải lùi xa camera, vai trái lại gần
  const p = nguoi({ quay: 60 }); assert.ok(p.khop[12][2] > p.khop[11][2]);
  assert.equal(goc90(60), 90); assert.equal(goc90(-60), -90); assert.equal(goc90(85), 90); assert.equal(Math.abs(goc90(5)), 0); assert.ok(goc90(34) > 40 && goc90(34) < 50);
});

test('trò 1: hai tay tiến, một tay lùi, đi được cả tám hướng', () => {
  const dau = (v) => (Math.abs(v) < 0.3 ? 0 : Math.sign(v)), hai = [LEN, LEN], T = [LEN, XUONG], P = [XUONG, LEN];
  for (const [quay, tay, x, y] of [[0, hai, 0, 1], [60, hai, 1, 0], [-60, hai, -1, 0], [34, hai, 1, 1], [-34, hai, -1, 1], [0, T, 0, -1], [0, P, 0, -1], [60, T, -1, 0], [60, P, -1, 0], [-60, P, 1, 0], [34, T, -1, -1], [-34, P, 1, -1], [30, [XUONG, XUONG], 0, 0]]) {
    const m = new LanTrung(mauCua({})); giu(m, nguoi({ tay }), 0); const r = giu(m, nguoi({ quay, tay }), 1); assert.deepEqual([dau(r.x), dau(r.y)], [x, y], `quay ${quay}, ${r.lam}`);
  }
});

test('giơ tay ngang mặt là đủ, tay ngang ngực hay buông thì không', () => {
  const p = (cao) => { const q = nguoi({}); q.diem[16] = [q.diem[16][0], q.diem[0][1] - cao * 0.2, 0, 1]; q.diem[11][1] = q.diem[12][1] = q.diem[0][1] + 0.08; q.diem[23][1] = q.diem[24][1] = q.diem[0][1] + 0.28; return q; };
  assert.deepEqual([...new GioTay().xem(p(-0.05))], [false, true]); assert.deepEqual([...new GioTay().xem(p(-0.5))], [false, false]); const g = new GioTay(); g.xem(p(0)); assert.equal(g.xem(p(-0.5))[1], true, 'tay hơi trễ xuống thì chưa tính là hạ'); assert.equal(g.xem(p(-0.8))[1], false);
});

test('trò 1: giơ hai tay lệch nhau một chút thì không bị giật lùi', () => {
  const m = new LanTrung(mauCua({})); giu(m, nguoi({}), 0); const lam = [];
  for (let t = 1; t < 1.25; t += 1 / 30) lam.push(m.xem(nguoi({ tay: [LEN, XUONG] }), t).lam);
  lam.push(m.xem(nguoi({ tay: [LEN, LEN] }), 1.27).lam); assert.ok(!lam.includes('lui')); assert.equal(lam.at(-1), 'tien');
});

test('trò 1: thân che mất một tay hoặc máy lẫn vai thì không đổi hướng bậy', () => {
  const m = new LanTrung(mauCua({})); giu(m, nguoi({ quay: 60, tay: [LEN, LEN] }), 0); const mo = nguoi({ quay: 60, tay: [LEN, XUONG] }); mo.diem[16][3] = 0.1; assert.equal(giu(m, mo, 1).lam, 'tien');
  assert.ok(m.xem(nguoi({ quay: -60, tay: [LEN, LEN] }), 1.7).x > 0.9);
});

test('xích lô: đấm trái cua trái, đấm phải cua phải, bé hay lớn, gần hay xa đều vậy', () => {
  for (const o of [{ cao: 0.62, xa: 2.6 }, { cao: 1.05, xa: 3.6 }]) {
    const the = (tay, chan = 0.7) => giu(new LaiVo(mauCua(o)), nguoi({ ...o, tay, chan }), 0);
    const chay = the([THANG, THANG]); assert.equal(chay.x, 0); assert.ok(chay.ga && chay.tan); assert.equal(chay.the, 'chay');
    assert.equal(the([CHEO, GAT]).x, -1); assert.equal(the([GAT, CHEO]).x, 1); assert.equal(the([CHEO, HONG]).x, -1);
    assert.equal(the([THANG, GAT]).x, -0.6); assert.equal(the([GAT, THANG]).x, 0.6);
    assert.equal(the([THANG, THANG], 1).ga, false); assert.equal(the([XUONG, XUONG]).ga, false);
  }
});

test('xích lô: squat hay lunge sang bên nào thì cua bên đó, đấm cùng bên thì gắt, ngược bên thì chân dồn hẳn mới thắng tay', () => {
  const the = (o) => giu(new LaiVo(mauCua({})), nguoi({ tay: [THANG, THANG], chan: 0.8, ...o }), 0), ben = (sang, o) => the({ chan: 0.89, rong: 0.84, sang, ...o });
  for (const [r, d] of [[ben(0.2), 1], [ben(-0.2), -1], [the({ buoc: 0.45 }), 1], [the({ buoc: -0.45 }), -1]]) { assert.equal(r.x, d); assert.ok(r.ga); }
  assert.ok(ben(0.1).x > 0.59 && ben(0.1).x < 0.9, 'nghiêng ít thì cua vừa'); assert.equal(ben(0.02).x, 0, 'xuống tấn hơi lệch thì vẫn thẳng'); assert.equal(the({ rong: 0.6, buoc: 0.2 }).x, 0, 'xuống tấn chân trước chân sau thì vẫn thẳng');
  assert.equal(ben(0.1, { tay: [GAT, THANG] }).x, 1); assert.equal(ben(0.1, { tay: [CHEO, GAT] }).x, -1, 'chân nghiêng ít thì theo tay'); assert.equal(ben(0.2, { tay: [CHEO, GAT] }).x, 1, 'chân dồn hẳn thì theo chân'); assert.ok(ben(0.2, { tay: [HONG, HONG] }).ga, 'tay để ở hông vẫn cua được'); assert.equal(ben(0.2, { tay: [XUONG, XUONG] }).x, 1, 'người thật hay buông tay lúc squat, vẫn phải cua'); assert.ok(ben(0.2, { tay: [XUONG, XUONG] }).ga); assert.equal(ben(0, { tay: [XUONG, XUONG] }).ga, false, 'xuống tấn mà buông tay thì xe vẫn dừng');
  assert.equal(the({ chan: 1, sang: 0.2, rong: 0.84 }).x, 0, 'đứng thẳng mà nghiêng thì không cua'); const m = new LaiVo(mauCua({})); giu(m, nguoi({ tay: [THANG, THANG], chan: 0.8, sang: 0.2 }), 0, 0.3); assert.equal(giu(m, nguoi({ tay: [THANG, THANG], chan: 0.8, sang: 0.2 }), 0.3, 0.5).drift, true); assert.equal(giu(m, nguoi({ tay: [THANG, THANG] }), 1, 1).ga, false);
  const g = latNguoc(nguoi({ tay: [THANG, THANG], chan: 0.8, buoc: 0.45 })), l = new LaiVo(mauCua({})); assert.equal(giu(l, g, 0).x, -1, 'camera lật gương thì phải đổi bên');
});

test('xích lô: lunge khuất chân sau vẫn nhận, tay gạt xuống lưng chừng cũng là đấm', () => {
  const mo = (i, p) => { p.diem[i] = [...p.diem[i].slice(0, 3), 0.15]; return p; }, CHUC = { v: [0.72, 0, -0.69], c: [0.72, 0, -0.69] }, tan = (o) => nguoi({ tay: [THANG, THANG], chan: 0.8, ...o }), xem = (p) => giu(new LaiVo(mauCua({})), p, 0);
  assert.ok(xem(mo(27, tan({ buoc: 0.12 }))).x > 0.5, 'bước chân phải, chân trái khuất'); assert.ok(xem(mo(28, tan({ buoc: -0.12 }))).x < -0.5, 'bước chân trái, chân phải khuất');
  // anh đứng thử 26/12: tay gạt chỉ hạ lưng chừng, vẫn thẳng
  for (const [tay, d] of [[[THANG, CHUC], -1], [[CHUC, THANG], 1]]) assert.equal(Math.sign(xem(tan({ tay })).x), d);
  const r = xem(tan({ tay: [THANG, CHUC], buoc: 0.45 })); assert.equal(r.x, 1, 'lunge phải mà tay phải chúc xuống thì vẫn cua phải');
});

test('xích lô: giữ đấm chéo thì drift, hất tay dùng đồ một lần, đẩy tay từ hông là khởi hành', () => {
  const m = new LaiVo(mauCua({})), p = (tay) => nguoi({ tay, chan: 0.7 }); assert.equal(giu(m, p([HONG, HONG]), 0).the, 'thu'); assert.equal(giu(m, p([THANG, THANG]), 1).day, 1);
  assert.equal(giu(m, p([CHEO, GAT]), 2, 0.3).drift, false); assert.equal(giu(m, p([CHEO, GAT]), 2.3, 0.4).drift, true); assert.equal(m.xem(p([THANG, THANG]), 2.8).drift, false);
  const len = giu(m, p([LEN, LEN]), 3, 0.4); assert.equal(len.an, 1); assert.equal(len.ga, true); assert.equal(giu(m, p([LEN, LEN]), 3.4, 0.8).ga, true, 'giơ tay hơi lâu vẫn giữ đà'); assert.equal(giu(m, p([LEN, LEN]), 4.2, 1.5).ga, false, 'giơ mãi thì xe dừng');
});

test('trò 2: co rồi vươn mới tính, giờ vươn nội suy giữa hai hình', () => {
  const m = new CoVuon(mauCua({})); assert.equal(giu(m, nguoi({ tay: [LEN, LEN] }), 0).lan, 0); assert.equal(giu(m, nguoi({ tay: [CHUM, CHUM] }), 1).co, true);
  const r = m.xem(nguoi({ tay: [LEN, LEN] }), 2); assert.ok(r.vuon && r.luc < 2 && r.luc > 1.5); assert.equal(giu(m, nguoi({ tay: [LEN, LEN] }), 2.1).lan, 1);
  assert.equal(giu(m, nguoi({ chan: 0.6 }), 3).xom, true); const dung = m.xem(nguoi({}), 4); assert.equal(dung.lan, 1, 'đứng dậy mà chưa giơ tay thì chưa phải vươn'); assert.equal(dung.co, true); assert.equal(m.xem(nguoi({ tay: [LEN, LEN] }), 4.5).lan, 2);
});

test('xếp người: máy trả lộn thứ tự vẫn đúng người, bạn đứng bên trái màn hình là số 1', () => {
  const x = new XepNguoi(2), a = nguoi({ x: 0.7 }), b = nguoi({ x: 0.3 }); assert.deepEqual(x.xem([b, a], 0), [a, b]); assert.deepEqual(x.xem([a, b], 0.1), [a, b]); assert.deepEqual(x.xem([b], 0.2), [null, b]);
});

test('camera lật gương: lật lại thì trái ra trái, góc xoay đúng chiều', () => {
  const p = nguoi({ quay: 45, tay: [LEN, XUONG] }), guong = latNguoc(p); assert.deepEqual([...new GioTay().xem(p)], [true, false]); assert.deepEqual([...new GioTay().xem(guong)], [false, true]); assert.ok(gocNguc(guong) < 0);
  const lai = latNguoc(guong); assert.deepEqual([...new GioTay().xem(lai)], [true, false]); assert.ok(Math.abs(gocNguc(lai) - gocNguc(p)) < 1e-6);
});

test('ngồi xổm chụm tay rồi đứng dậy vươn: chỉ tính một lần, tính từ lúc sớm nhất', () => {
  // tay lên trời trong lúc chân còn đang duỗi: giơ tay là một mốc, chân thẳng lại là một mốc nữa
  const chay = (nghi) => { const cu = SO.nghi; SO.nghi = nghi; const m = new CoVuon(mauCua({})); let t = 0; for (; t < 1; t += 1 / 30) m.xem(nguoi({ chan: 0.6, tay: [CHUM, CHUM] }), t); for (; t < 2; t += 1 / 30) m.xem(nguoi({ chan: Math.min(1, 0.6 + (t - 1) * 1.33), tay: [LEN, LEN] }), t); SO.nghi = cu; if (nghi) assert.ok(m.luc < 1.05); return m.lan; };
  assert.ok(chay(0) > 1, 'không có quãng nghỉ thì bị tính nhiều lần'); assert.equal(chay(SO.nghi), 1);
});

test('Hình hướng dẫn đứng như soi gương: tay trái ở bên trái màn hình, bước nào đúng tay bước đó', async () => {
  const { DANG, bongMau } = await import('../shared/art/nguoi-mau.js'), { HD } = await import('../shared/art/bang-van-dong.js'), b = (p) => bongMau(p), cao = (k, i) => k.nam[i][1] > k.dau[1], xa = (k, i) => Math.abs(k.nam[i][0]);
  const t = b(DANG.gioT); assert.ok(t.nam[0][0] < 0 && t.nam[1][0] > 0); assert.ok(cao(t, 0) && !cao(t, 1));
  const buoc = (hd, viec) => b(HD[hd].buoc.find((q) => q.viec === viec).d); assert.ok(cao(buoc('trung', 'toi'), 0) && cao(buoc('trung', 'toi'), 1)); assert.equal([0, 1].filter((i) => cao(buoc('trung', 'lui'), i)).length, 1);
  const trai = buoc('xe', 'trai'), phai = buoc('xe', 'phai'); assert.ok(trai.nam[0][0] < -0.5 && xa(trai, 1) < 0.2); assert.ok(phai.nam[1][0] > 0.5 && xa(phai, 0) < 0.2);
  assert.equal(HD.trung.buoc.find((q) => q.viec === 'phai').d.quay, 60); assert.equal(HD.trung.buoc.find((q) => q.viec === 'trai').d.quay, -60);
});
test('trò 3, ném: vung tay nào ném bên đó, phải hạ tay mới ném tiếp, hai tay cùng lúc thì bỏ', () => {
  const m = mauCua({}), k = new VungTay(m); let t = 0; const lam = (tay, bao = 0.4) => { const r = giu(k, nguoi({ tay }), t, bao); t += bao; return r; };
  lam([XUONG, XUONG]); let r = lam([LEN, XUONG]); assert.deepEqual([r.lan, r.ben], [1, -1]); r = lam([LEN, XUONG], 1); assert.equal(r.lan, 1); r = lam([LEN, LEN]); assert.equal(r.lan, 1);
  lam([XUONG, XUONG]); r = lam([XUONG, LEN]); assert.deepEqual([r.lan, r.ben], [2, 1]); lam([XUONG, XUONG]); r = lam([LEN, LEN]); assert.equal(r.lan, 2);
  lam([XUONG, XUONG]); lam([LEN, XUONG], 0.07); r = lam([XUONG, XUONG]); assert.deepEqual([r.lan, r.ben], [3, -1]);
});
test('trò 3, ăn: bước thật bốn phía, bé hay lớn, gần hay xa, đứng lệch đều đúng; giơ tay hay xoay người thì không tự chạy', () => {
  for (const goc of [{}, { cao: 0.7, xa: 2.6 }, { cao: 1.1, xa: 3.6, x: 0.32 }]) {
    const xa = goc.xa ?? 3, x0 = goc.x ?? 0.5, m = mauCua(goc), dung = (sang, toi, o = {}) => giu(new BuocThat(m), nguoi({ ...goc, ...o, xa: xa - toi, x: 0.5 + ((x0 - 0.5) * xa / 0.87 - sang) * 0.87 / (xa - toi) }), 0);
    const gan = (a, b, s) => assert.ok(Math.abs(a - b) < 0.12, `${s}: ${a.toFixed(2)} thay vì ${b}`);
    for (const [s, l] of [[0.35, 0], [-0.35, 0], [0, 0.3], [0, -0.3], [0.2, 0.2], [0, 0]]) { const r = dung(s, l); gan(r.met[0], s, `ngang ${JSON.stringify(goc)} ${s} ${l}`); gan(r.met[1], l, `dọc ${JSON.stringify(goc)} ${s} ${l}`); assert.equal(Math.sign(r.x), Math.sign(s)); assert.equal(Math.sign(r.y), Math.sign(l)); }
    for (const o of [{ tay: [LEN, LEN] }, { quay: 25 }]) { const r = dung(0, 0, o); assert.ok(Math.hypot(r.x, r.y) < 0.15, JSON.stringify([o, r])); }
  }
});
test('trò 3, ăn: làm thử ghi sải bước riêng, bé bước ngắn vẫn tới mép sân', () => {
  const m = mauCua({}), k = new BuocThat(m), dung = (sang, toi, t) => giu(k, nguoi({ xa: 3 - toi, x: 0.5 - sang * 0.87 / (3 - toi) }), t); k.hoc(); let t = 0; for (const [s, l] of [[-0.25, 0], [0.27, 0], [0, 0.24], [0, -0.26], [0, 0]]) { dung(s, l, t); t += 1; }
  const truoc = new BuocThat({ ...m, sai: undefined }), r0 = giu(truoc, nguoi({ xa: 3, x: 0.5 - 0.25 * 0.87 / 3 }), 0); const [ngang, doc] = k.chot(); assert.ok(ngang < 0.3 && ngang >= SO.sai[0], String(ngang)); assert.ok(doc < 0.3 && doc >= SO.sai[0], String(doc)); const r = dung(0.25, 0, t); assert.ok(r.x > 0.9 && r.x > r0.x, `${r.x} so với ${r0.x}`);
  const q = new BuocThat(mauCua({})); q.hoc(); assert.deepEqual(q.chot(), [SO.ngang, SO.doc], 'chưa bước thì giữ mức chung');
});

/** Chạy một chuỗi động tác: [[giây, tư thế], …], đổi thế từ từ trong `doi` giây. */
const tap = (chuoi, { mau = mauCua({}), hz = 15, doi = 0.3 } = {}) => {
  const m = new TapTa(mau), ra = []; let t = 0, tay = 1, chan = 1, nam = 0; for (const [giay, o] of chuoi) { const d = [tay, chan, nam], c = [o.tay ?? 0, o.chan ?? 1, o.nam ?? 0]; for (const het = t + giay, bd = t; t < het; t += 1 / hz) { if (o.vang) continue; const k = Math.min(1, (t - bd + 1 / hz) / doi); [tay, chan, nam] = c.map((v, i) => d[i] + (v - d[i]) * k); const a = Math.PI * tay, T = { v: [Math.sin(a), 0.15, -Math.cos(a)], c: [Math.sin(a), 0.05, -Math.cos(a)] }, p = nguoi({ tay: [T, T], chan }); if (nam) { const y0 = p.diem[27][1]; for (const q of p.diem) q[1] = y0 - (y0 - q[1]) * (1 - nam * 0.85); } const r = m.xem(p, t); if (r.keo) ra.push(r.keo); } } return ra;
};
const LEN_TAY = { tay: 1 }, HA = { tay: 0 }, lap = (n, ...l) => Array.from({ length: n }, () => l).flat(), dem = (l) => l.map((r) => (r.giay == null ? 'hut' : r.bai)).join();

test('trò 4: nâng tạ từ hông hay từ vai đều tính, mỗi cái một lần', () => {
  for (const hz of [10, 15, 30]) { assert.equal(dem(tap([[1, HA], ...lap(4, [0.5, LEN_TAY], [0.5, HA])], { hz })), 'ta,ta,ta,ta', `${hz} hình một giây`); assert.equal(dem(tap([[1, HA], [0.5, LEN_TAY], ...lap(3, [0.5, { tay: 0.42 }], [0.5, LEN_TAY])], { hz })), 'ta,ta,ta,ta', `từ vai, ${hz}`); }
  assert.equal(dem(tap([[1, HA], [4, LEN_TAY]])), 'ta', 'giơ rồi giữ yên thì chỉ một cái'); assert.equal(dem(tap([[1, HA], [3, { tay: 0.12 }], [1, HA]])), '', 'đung đưa tay không tính');
  const nhanh = tap([[1, HA], [0.6, LEN_TAY]], { doi: 0.25, hz: 30 })[0].giay, cham = tap([[1, HA], [1.6, LEN_TAY]], { doi: 1.2, hz: 30 })[0].giay; assert.ok(nhanh < 0.16 && cham > nhanh * 4, `${nhanh} ${cham}`);
});
test('trò 4: squat thường, squat sâu, nhún nhẹ, squat kèm giơ tay', () => {
  for (const hz of [10, 15, 30]) assert.equal(dem(tap([[1, HA], ...lap(3, [0.5, { chan: 0.74 }], [0.5, HA]), ...lap(2, [0.6, { chan: 0.5 }], [0.6, HA])], { hz })), 'squat,squat,squat,sau,sau', `${hz} hình một giây`);
  assert.equal(dem(tap([[1, HA], [0.5, { chan: 0.94 }], [0.5, HA]])), '', 'đung đưa không tính'); assert.equal(dem(tap([[1, HA], [0.5, { chan: 0.82 }], [0.5, HA]])), 'hut'); assert.equal(dem(tap([[1, HA], [0.6, { chan: 0.6 }], [0.6, { tay: 1 }], [0.6, HA], [0.6, { chan: 0.6 }], [0.6, HA]])), 'sau,sau', 'đứng lên kèm giơ tay thì tính một cái squat');
});
test('trò 4: burpee tính một cái, nằm khuất khỏi khung hình cũng tính', () => {
  assert.equal(dem(tap([[1, HA], [0.5, { chan: 0.55 }], [0.8, { nam: 1 }], [0.6, HA], [0.4, LEN_TAY], [0.8, HA], [0.5, LEN_TAY], [0.4, HA]])), 'burpee,ta', 'đứng dậy rồi mới nhảy giơ tay vẫn là một cái, lần giơ tay sau mới là nâng tạ');
  const b = [[0.5, { chan: 0.55 }], [0.7, { chan: 0.9, nam: 1 }], [0.5, { chan: 0.6, nam: 0.3 }], [0.4, LEN_TAY], [0.5, HA]]; for (const hz of [10, 15, 30]) assert.equal(dem(tap([[1, HA], ...b, ...b], { hz })), 'burpee,burpee', `${hz} hình một giây`);
  assert.equal(dem(tap([[1, HA], [0.5, { chan: 0.55 }], [1.4, { vang: true }], [0.4, { chan: 0.6 }], [0.4, LEN_TAY], [0.5, HA]])), 'burpee'); assert.equal(dem(tap([[1, HA], [1.4, { vang: true }], [1, HA]])), '', 'chỉ đi khuất rồi quay lại thì không tính');
});

/** Người giả nắm hai tay vẽ các hướng, mỗi `nhip` giây một vạch dài `dai` mét, ra rồi thu về. nghi: chỗ để tay lúc nghỉ. */
const veThu = (huong, { nhip = 0.92, dai = 0.24, ra = 0.17, ve = 0.24, hz = 24, nghi = [0, -0.22], rung = 0.006, o = {}, mau = mauCua({}), ho = 0 } = {}) => {
  const m = new VeDuong(mau), l = []; let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5; for (let t = 0; t < 1 + huong.length * nhip; t += 1 / hz) { const k = Math.floor((t - 1) / nhip), u = t - 1 - k * nhip, g = huong[k] * Math.PI / 180, d = k < 0 ? 0 : u < ra ? Math.sin(u / ra * Math.PI / 2) : u < ra + ve ? 1 - Math.sin((u - ra) / ve * Math.PI / 2) : 0, p = nguoi({ ...o, noi: [nghi[0] + (Math.sin(g) * d * dai || 0) + rnd() * rung, nghi[1] + (Math.cos(g) * d * dai || 0) + rnd() * rung] }); if (ho) { p.diem[15][0] += ho; p.diem[16][0] -= ho; } const r = m.xem(p, t); if (r.ve) l.push({ ...r.ve, k, tre: r.ve.luc - 1 - k * nhip }); } return l;
};
const TAM = [0, 45, 90, 135, 180, 225, 270, 315], lech = (a, b) => Math.abs(((a - b + 540) % 360) - 180), dungHuong = (l, h, n = 35) => l.length === h.length && l.every((e, i) => e.k === i && lech(e.goc, h[i]) < n);
test('trò 5: nắm tay vẽ đủ tám hướng, mỗi vạch một lần, thu tay về không tính', () => {
  const h = [...TAM, 0, 180, 90, 270, 45, 225, 315, 135], l = veThu(h); assert.ok(dungHuong(l, h, 12), JSON.stringify(l.map((e) => [e.k, Math.round(e.goc)]))); assert.ok(l.every((e) => e.tre > 0 && e.tre < 0.12), 'tính nhịp lúc tay ra khỏi ngực');
  for (const o of [{ dai: 0.17 }, { dai: 0.42, ra: 0.24 }, { hz: 15 }, { nghi: [0.03, -0.32] }, { nghi: [0, -0.12] }, { o: { x: 0.2, xa: 4 } }, { o: { quay: 12 } }, { ho: 0.02 }]) assert.ok(dungHuong(veThu(h, o), h, 25), JSON.stringify(o) + JSON.stringify(veThu(h, o).map((e) => [e.k, Math.round(e.goc)])));
});
test('trò 5: trẻ con vẽ nhỏ hơn vẫn nhận, nhịp nhanh 0,46 giây thu tay chưa hết vẫn nhận', () => {
  const be = mauCua({ cao: 0.62 }), h = [...TAM]; assert.ok(dungHuong(veThu(h, { o: { cao: 0.62 }, mau: be, nghi: [0, -0.14 / 0.62 * 1], dai: 0.24 }), h, 20)); const n = [45, 315, 45, 315, 0, 45, 315, 45, 315]; assert.ok(dungHuong(veThu(n, { nhip: 0.46, ra: 0.15, ve: 0.24, hz: 24 }), n, 30));
});
test('trò 5: giữ yên, dời tay chậm, hai tay buông thì không ra vạch nào', () => {
  assert.equal(veThu([0, 0, 0], { dai: 0.05 }).length, 0); assert.equal(veThu([90], { nhip: 5, ra: 3, ve: 1.5 }).length, 0, 'dời tay thật chậm'); const m = new VeDuong(mauCua({})); let n = 0; for (let t = 0; t < 2; t += 1 / 24) n += !!m.xem(nguoi({ tay: Math.sin(t * 6) > 0 ? [LEN, XUONG] : [XUONG, LEN] }), t).ve; assert.equal(n, 0);
  const a = new VeDuong(mauCua({})); let r; for (let t = 0; t < 1; t += 1 / 24) r = a.xem(nguoi({ noi: [0, -0.22] }), t); for (let t = 1; t < 3; t += 1 / 24) r = a.xem(nguoi({ noi: [0, 0.1] }), t); assert.equal(r.lan, 1, 'vẽ rồi giữ đó thì chỉ một vạch');
});
test('trò 5: xoay thì đếm vòng, chiều nào cũng được, lắc qua lắc lại không tính', () => {
  const chay = (f) => { const m = new VeDuong(mauCua({})); m.xoay(true); let r; for (let t = 0; t < 6; t += 1 / 24) r = m.xem(nguoi({ noi: f(t) }), t); return r.vong; }; for (const c of [1, -1]) for (const R of [0.12, 0.25]) { const v = chay((t) => [Math.cos(t * 1.4 * Math.PI * 2) * R * c, -0.2 + Math.sin(t * 1.4 * Math.PI * 2) * R]); assert.ok(v > 7 && v < 8.8, `${c} ${R}: ${v}`); } assert.ok(chay((t) => [Math.sin(t * 9) * 0.2, -0.2]) < 0.6 * 6);
});

/* ---------- Trò 6: vẽ hình và tạo dáng ---------- */
const AP = await import('../games/em-be-xoai/tro/am-phu-luat.js');
/** Người giả vẽ hình: tay buông, đưa lên ngực và nắm lại, vẽ từng đoạn dài `dai` mét, tách tay. Trả về mức lúc tách tay và mức lúc dừng tay. */
const veHinhThu = (ten, { dai = 0.22, moi = 0.4, hz = 24, rung = 0.008, nghi = 0.1, dung = 0, xeo = 0, chap = 0, o = {} } = {}) => {
  const m = new VeHinh(), g = [[0, 0]]; for (const [x, y] of AP.HINH[ten]) { const a = xeo * Math.PI / 180; g.push([g.at(-1)[0] + (x * Math.cos(a) - y * Math.sin(a)) * dai, g.at(-1)[1] + (x * Math.sin(a) + y * Math.cos(a)) * dai]); } let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5, em = (u) => u * u * (3 - 2 * u);
  const T0 = 0.5, T1 = T0 + 0.35, T2 = T1 + nghi, T3 = T2 + (g.length - 1) * moi, T4 = T3 + dung; let ra = { xong: null, dung: null, but: 0 }; const cham = (r) => Math.max(0, ...r.cac.map((p) => AP.chamNet(p, ten, 'hinh') ?? 0));
  for (let t = 0; t < T4 + 0.5; t += 1 / hz) {
    const u = Math.max(0, Math.min(1, (t - T0) / 0.35)), v = Math.max(0, Math.min(g.length - 1.0001, (t - T2) / moi)), k = Math.floor(v), f = em(v - k), q = t < T2 ? [0, -0.22 - (1 - em(u)) * 0.3] : [g[k][0] + (g[k + 1][0] - g[k][0]) * f, -0.22 - (g[k][1] + (g[k + 1][1] - g[k][1]) * f)], xa = t < T1 ? (1 - em(u)) * 0.09 : t > T4 ? Math.min(1, (t - T4) / 0.25) * 0.12 : 0;
    const p = nguoi({ ...o, noi: [q[0] + rnd() * rung, q[1] + rnd() * rung] }); p.diem[15][0] += xa; p.diem[16][0] -= xa; if (chap && t >= T1) { const c = (rnd() + 0.5) * chap; p.diem[15][0] += c; p.diem[16][0] -= c; } const r = m.xem(p, t); if (r.but) ra.but++; if (r.but && r.dung > 0.3 && cham(r)) ra.dung ??= cham(r); if (r.xong) ra.xong = cham(r);
  } return ra;
};
test('trò 6: nắm tay vẽ đủ tám hình, tách tay là xong, đoạn đưa tay lên ngực không dính vào nét', () => {
  for (const h of Object.keys(AP.HINH)) for (const o of [{}, { hz: 15 }, { nghi: 0.35 }, { dai: 0.14, moi: 0.3 }, { dai: 0.34, moi: 0.6 }, { o: { x: 0.2, xa: 4 } }]) { const r = veHinhThu(h, o); assert.ok(r.xong >= 2, `${h} ${JSON.stringify(o)}: ${r.xong}`); }
  for (const h of Object.keys(AP.HINH)) { const r = veHinhThu(h, { chap: 0.014 }); assert.ok(r.xong >= 2, `cổ tay chập chờn, ${h}: ${r.xong}`); } // máy hay đọc hai cổ tay đang nắm lúc gần lúc xa
  for (const h of ['L', 'bacT']) { const r = veHinhThu(h, { dung: 0.8 }); assert.ok(r.dung >= 2, 'dừng tay thì tự chốt được: ' + r.dung); }
});
test('trò 6: hai tay buông, hai tay dang thì không phải đặt bút; vừa chốt mà còn nắm thì đợi tay đứng lại', () => {
  for (const tay of [[XUONG, XUONG], [LEN, LEN], [CHEO, CHEO]]) { const m = new VeHinh(); let n = 0; for (let t = 0; t < 1; t += 1 / 24) n += m.xem(nguoi({ tay }), t).but; if (tay[0] !== LEN) assert.equal(n, 0); }
  const m = new VeHinh(); let r; for (let t = 0; t < 0.6; t += 1 / 24) r = m.xem(nguoi({ noi: [t * 0.4, -0.2] }), t); assert.ok(r.but && r.p.length > 4); m.moi(); r = m.xem(nguoi({ noi: [0.26, -0.2] }), 0.65); assert.equal(r.but, false); for (let t = 0.7; t < 0.9; t += 1 / 24) r = m.xem(nguoi({ noi: [0.26 - (t - 0.7), -0.2] }), t); assert.equal(r.but, false); for (let t = 0.9; t < 1.4; t += 1 / 24) r = m.xem(nguoi({ noi: [0.06, -0.2] }), t); assert.equal(r.but, true);
});
test('trò 6: tám khúc tay chân ra đúng góc, trái phải tính theo người chơi, khuất hoặc chĩa về camera thì bỏ', () => {
  const T = [[270, 180, 90, 0, 180, 270, 90, 180], AP.gocVe('sideSquat'), AP.gocVe('coChan', true)]; for (const g of T) {
    const P = Array.from({ length: 33 }, () => [0.5, 0.5, 0, 1]), dat = (i, a, goc, L) => { const r = goc * Math.PI / 180; P[i] = [P[a][0] - Math.sin(r) * L * 9 / 16, P[a][1] - Math.cos(r) * L, 0, 1]; }; P[11] = [0.53, 0.3, 0, 1]; P[12] = [0.47, 0.3, 0, 1]; P[23] = [0.52, 0.55, 0, 1]; P[24] = [0.48, 0.55, 0, 1]; dat(13, 11, g[0], 0.13); dat(15, 13, g[1], 0.12); dat(14, 12, g[2], 0.13); dat(16, 14, g[3], 0.12); dat(25, 23, g[4], 0.2); dat(27, 25, g[5], 0.2); dat(26, 24, g[6], 0.2); dat(28, 26, g[7], 0.2);
    const r = gocKhuc({ diem: P }); r.forEach((v, i) => assert.ok(lech(v, g[i]) < 0.5, `khúc ${i}: ${v} so với ${g[i]}`)); P[15][3] = 0.1; assert.equal(gocKhuc({ diem: P })[1], null); P[14] = [P[12][0], P[12][1] + 0.01, 0, 1]; assert.equal(gocKhuc({ diem: P })[2], null);
  }
});

/* ---------- Trò 7: tay phải làm súng, tay trái vỗ lên ---------- */
/** Hai tay của người vỗ: `a` là chỗ ngắm 0..1, `l` là tay trái đã lên tới đâu, 1 là chạm. */
const nguoiVo = (a, l, o = {}, trai = false) => { const p = nguoi({ ...o, tay: [XUONG, XUONG] }), k = o.cao ?? 1, dat = (i, sang, len) => { const s = [11, 12].map((j) => p.diem[j]), T = Math.hypot(((s[0][0] + s[1][0]) / 2 - (p.diem[23][0] + p.diem[24][0]) / 2) * 16 / 9, (s[0][1] + s[1][1]) / 2 - (p.diem[23][1] + p.diem[24][1]) / 2); p.diem[i] = [(s[0][0] + s[1][0]) / 2 - sang * T * 9 / 16, (s[0][1] + s[1][1]) / 2 - len * T, 0, 1]; }, x = (a[0] - 0.5) * 0.8, y = -0.16 - (a[1] - 0.5) * 0.52; dat(trai ? 15 : 16, x, y); dat(trai ? 16 : 15, x - 0.03, y - 0.66 + 0.48 * l); return p; };
/** Vỗ `n` cái, mỗi cái `P` giây. Trả về số phát máy đếm, độ lệch chỗ ngắm lớn nhất. */
const voThu = ({ n = 10, P = 0.5, hz = 24, rung = 0.012, che = 0, a = () => [0.5, 0.5], o = {}, trai = false, mau = null } = {}) => { const m = new VoTay(mau ?? mauCua(o)); let s = 5, lech = 0; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5, D = 0.6 + (trai ? 1 : 0); for (let t = 0; t < D + n * P + 0.3; t += 1 / hz) { const u = ((t - D) % P) / P, l = t < D || t > D + n * P ? 0 : Math.max(0, Math.sin(u * Math.PI * 2 - Math.PI / 2)) * 1, q = a(t), p = trai && t < 1 ? (() => { const z = nguoiVo(q, 0, o, true); z.diem[16] = nguoi(o).diem[16]; return z; })() : nguoiVo(q, l, o, trai); for (const i of [15, 16]) { p.diem[i][0] += rnd() * rung * 0.3; p.diem[i][1] += rnd() * rung * 0.3 + (l > 0.6 && i === (trai ? 15 : 16) ? che * 0.05 : 0); } const r = m.xem(p, t); if (r.vuon) { const c = a(r.phat.luc); lech = Math.max(lech, Math.hypot(r.phat.x - c[0], r.phat.y - c[1])); } } return { lan: m.lan, lech, m }; };
test('trò 7: vỗ một cái là một phát, chậm nhanh, to bé, gần xa đều đếm đủ', () => {
  for (const o of [{}, { P: 0.34 }, { P: 0.9 }, { hz: 15 }, { o: { cao: 0.65 } }, { o: { x: 0.2, xa: 4 } }, { a: () => [0.05, 0.1] }, { a: () => [0.95, 0.9] }, { trai: true }]) { const r = voThu(o); assert.equal(r.lan, 10, JSON.stringify(o)); assert.equal(r.m.sung, o.trai ? 0 : 1); }
});
test('trò 7: chỗ ngắm chốt trước lúc vỗ, tay che nhau hay nảy lên cũng không lệch', () => {
  assert.ok(voThu({ che: 1 }).lech < 0.08, `${voThu({ che: 1 }).lech}`); const di = (t) => [0.5 + Math.sin(t * 1.5) * 0.35, 0.5]; const r = voThu({ a: di, che: 1, n: 14 }); assert.equal(r.lan, 14); assert.ok(r.lech < 0.1, `${r.lech}`); // tay đang đưa theo trang sách: `luc` là đúng giờ của chỗ ngắm đó
});
test('trò 7: đưa phải là sang phải, đưa lên là lên. Hai tay dính nhau, buông tay hay ngắm yên đều không bắn', () => {
  const giuVo = (a, l) => { const m = new VoTay(mauCua({})); let r; for (let t = 0; t < 1.5; t += 1 / 24) r = m.xem(nguoiVo(a, l), t); return r; }; for (const [x, y] of [[0.5, 0.5], [0.1, 0.5], [0.9, 0.5], [0.5, 0.1], [0.5, 0.9]]) { const r = giuVo([x, y], 0); assert.ok(r.cam && Math.hypot(r.x - x, r.y - y) < 0.02, `${x} ${y}: ${r.x} ${r.y}`); assert.equal(r.lan, 0); } assert.equal(giuVo([0.5, 0.5], 1).lan, 0, 'dính nhau từ đầu');
  const m = new VoTay(mauCua({})); let r = giu(m, nguoi({}), 0, 1); assert.equal(r.cam, false); for (let t = 1; t < 4; t += 1 / 24) r = m.xem(nguoi({ tay: Math.floor(t * 3) % 2 ? [LEN, XUONG] : [XUONG, LEN] }), t); assert.equal(m.lan, 0); const q = voThu({ n: 1 }); for (let t = 3; t < 5; t += 1 / 24) q.m.xem(nguoiVo([0.5, 0.5], 1), t); assert.equal(q.lan, 1);
});
test('trò 7: tay ra khỏi khung ngắm thì khung trượt theo, quay lại là ăn ngay', () => {
  const m = new VoTay(mauCua({})); let r, t = 0; const di = (x, s) => { for (const e = t + s; t < e; t += 1 / 24) r = m.xem(nguoiVo([x, 0.5], 0), t); }; di(0.5, 0.5); di(1.2, 0.6); assert.ok(r.x > 0.98); di(0.9, 0.6); assert.ok(r.x < 0.75, `${r.x}`);
});
