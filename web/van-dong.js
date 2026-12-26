// Trang thử vận động: camera → khung xương → động tác (docs/14-van-dong.md).
import { Mat } from '/shared/van-dong/mat.js';
import { Mau, LanTrung, LaiVo, CoVuon, GioTay, VungTay, BuocThat, TapTa, XepNguoi, latNguoc } from '/shared/van-dong/dong-tac.js';
import { TRO, HAI, kich, Cham } from '/shared/van-dong/bai-thu.js';
import { sucKeo, MUC as KHEN, CACH, SO as COT } from '/games/em-be-xoai/tro/nho-cot-luat.js';
import { veOt, veDa } from '/shared/art/hinh-cay.js';

const $ = (s) => document.querySelector(s), MAU = ['#2f9be6', '#ee4b33', '#43b649', '#f5b82e'], TRAI = '#2f7fd6', PHAI = '#e0453a', MUC = '#2b2118';
const st = { tro: 'trung', n: 1, cam: '', gia: null, lat: localStorage.getItem('vd.lat') === '1', nguoi: [], buoc: 'nghi', bai: null }, soi = $('#soi'), c = soi.getContext('2d'), nhay = matchMedia('(prefers-reduced-motion:reduce)').matches;
let ac; const keu = (f = 660, s = 0.12) => { ac ??= new AudioContext(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.18, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + s); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + s); };
const cho = (ms) => new Promise((r) => setTimeout(r, ms)), lenh = (b = '', s = '', k = 0) => { const l = $('#lenh'); l.classList.toggle('on', !!b); l.children[0].textContent = b; l.children[1].textContent = s; l.style.setProperty('--k', k); };
const may = (mau, ti) => ({ trung: () => new LanTrung(mau, ti), xichlo: () => new LaiVo(mau, ti), na: () => new CoVuon(mau, ti), nem: () => new VungTay(mau, ti), buoc: () => new BuocThat(mau, ti), xoay: () => new LanTrung(mau, ti), ta: () => new TapTa(mau, ti) })[st.tro]();

/* ---------- Nút chọn ---------- */
function nut(box, ds, dang, chon, khoa = () => false) { box.replaceChildren(...ds.map(([k, chu]) => { const b = Object.assign(document.createElement('button'), { className: 'gb light sm', textContent: chu, onclick: () => { chon(k); [...box.children].forEach((q) => q.setAttribute('aria-pressed', q === b)); } }); b.setAttribute('aria-pressed', k === dang); b.disabled = khoa(k); return b; })); }
const veNut = () => { nut($('#chon-tro'), Object.entries(TRO), st.tro, doiTro); nut($('#doi-tro'), Object.entries(TRO), st.tro, doiTro, (k) => HAI.has(k) && st.n > 2); nut($('#chon-nguoi'), [[1, '1 người'], [2, '2 người'], [4, '4 người']], st.n, (n) => { st.n = n; }, (n) => n > 2 && HAI.has(st.tro)); };
function doiTro(k) { if (st.bai) return; st.tro = k; if (HAI.has(k)) st.n = Math.min(2, st.n); if (!$('#san').hidden) dungThe(); veNut(); }
const cam = async () => { try { const ds = await Mat.danhSach(); if (ds.some((d) => d.id)) $('#cam').replaceChildren(new Option('Camera mặc định', ''), ...ds.map((d) => new Option(d.ten, d.id, false, d.id === st.cam))); } catch { /* chưa cho quyền thì để mặc định */ } };
$('#cam').onchange = (e) => { st.cam = e.target.value; };

/* ---------- Bật, tắt ---------- */
const mat = new Mat({ dang: nhan, loi: (e) => { ngung(); $('#bao').textContent = `${e}. Bấm Bật camera để mở lại.`; } });
async function bat(gia) {
  $('#bao').textContent = ''; $('#bat').disabled = $('#gia').disabled = true; $('#bat').textContent = 'Đang mở…';
  try {
    if (gia) { const { NguoiGia } = await import('/shared/van-dong/nguoi-gia.js'); const g = new NguoiGia(); st.gia = { g, the: {}, cu: {}, tu: 0 }; veGia(); st.gia.dem = setInterval(veGia, 33); }
    await mat.mo({ id: st.cam || undefined, canvas: st.gia?.g.canvas, nguoi: st.n, lan: true, may: 'CPU', moHinh: new URLSearchParams(location.search).get('bo') ?? (st.n > 2 ? 'lite' : 'full') });
    $('#mo').hidden = true; $('#san').hidden = false; $('#den').className = gia ? 'gia' : ''; $('#den span').textContent = gia ? 'Người giả, camera đang tắt' : 'Camera đang bật'; cam(); st.xep = new XepNguoi(st.n); dungThe(); veNut(); st.chay = true; requestAnimationFrame(ve); layMau();
  } catch (e) { ngung(); $('#bao').textContent = { NotAllowedError: 'Trình duyệt chưa được phép dùng camera. Bấm biểu tượng camera trên thanh địa chỉ để cho phép, rồi thử lại.', NotFoundError: 'Không tìm thấy camera nào.', NotReadableError: 'Camera đang bị ứng dụng khác dùng.', OverconstrainedError: 'Camera đã chọn không còn nối vào máy.' }[e.name] ?? `Chưa mở được: ${e.message ?? e}`; }
  $('#bat').disabled = $('#gia').disabled = false; $('#bat').textContent = 'Bật camera';
}
function ngung() { st.luot = (st.luot ?? 0) + 1; mat.dong(); clearInterval(st.gia?.dem); st.gia = null; st.chay = false; st.bai = null; st.buoc = 'nghi'; lenh(); $('#san').hidden = true; $('#mo').hidden = false; $('#bai').textContent = 'Bắt đầu bài thử'; }
$('#bat').onclick = () => { keu(); bat(false); }; $('#gia').onclick = () => { keu(); bat(true); }; $('#tat').onclick = ngung; $('#mau').onclick = () => { if (!st.bai) layMau(); }; $('#bai').onclick = () => (st.bai ? huyBai() : baiThu());
function dungThe() {
  const box = $('#nguoi'); box.className = st.n === 4 ? 'bon' : ''; st.nguoi = Array.from({ length: st.n }, (_, i) => { const cu = st.nguoi[i], q = { mau: cu?.mau?.du ? cu.mau : null, gio: new GioTay(), p: null, r: null, trung: { x: 0, y: 0, vx: 0, vy: 0 }, xe: { x: 0, d: 0, no: 0 }, na: { t: 5, luc: null }, cay: sanMoi() }; q.may = may(q.mau, mat.ti); return q; });
  box.replaceChildren(...st.nguoi.map((q, i) => { const e = document.createElement('article'); e.className = 'the'; e.style.setProperty('--m', MAU[i]); e.innerHTML = `<header>Bạn ${i + 1}</header><canvas width="360" height="300"></canvas><footer><strong></strong><small></small></footer>`; q.cv = e.querySelector('canvas'); q.ten = e.querySelector('strong'); q.phu = e.querySelector('small'); return e; }));
}

/* ---------- Mỗi hình camera ---------- */
function nhan(ds, t, ti) {
  if (!st.xep) return; const l = st.xep.xem(st.lat ? ds.map((p) => ({ ...latNguoc(p), lan: st.n - 1 - p.lan })) : ds, t);
  st.nguoi.forEach((q, i) => {
    q.p = l[i]; if (!q.p) { q.r = null; return; } q.thay = t; q.tay = q.gio.xem(q.p); if (st.buoc === 'mau' && q.moi) q.moi.them(q.p, ti); q.r = q.may.xem(q.p, t);
    if (st.bai && q.cham) { q.cham.ghi(q.r, performance.now() / 1000 - st.bai.tu); if (t - (q.ghiLuc ?? 0) > 0.095) { q.ghiLuc = t; st.bai.khop.push([i, st.bai.i, +(t - st.bai.goc).toFixed(3), GIU.flatMap((k) => [...q.p.diem[k], ...q.p.khop[k].slice(0, 3)].map((v) => Math.round(v * 1000) / 1000))]); } }
    if (st.tro === 'na' && q.r.vuon) q.na.luc = q.na.t;
  });
}
const GIU = [0, 7, 8, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];

/** Đứng thẳng lấy mẫu, rồi giơ tay trái để chắc chắn camera không lật gương. */
async function layMau() {
  const l = (st.luot = (st.luot ?? 0) + 1), con = () => l === st.luot; st.buoc = 'mau'; if (st.gia) dong({}); st.nguoi.forEach((q) => { q.moi = new Mau(); });
  for (let k = 3; k > 0; k--) { lenh('Đứng thẳng, buông hai tay', `nhìn màn hình, còn ${k} giây`, 0); keu(440); await cho(1000); if (!con()) return; } st.nguoi.forEach((q) => { q.moi = new Mau(); });
  for (let k = 0; k < 40 && !st.nguoi.every((q) => q.moi.n >= 30); k++) { lenh('Đứng yên', 'đang lấy mẫu', Math.min(...st.nguoi.map((q) => q.moi.n)) / 30); await cho(100); if (!con()) return; }
  st.nguoi.forEach((q) => { if (q.moi.du) q.mau = q.moi; q.moi = null; q.may = may(q.mau, mat.ti); }); st.buoc = 'nghi'; if (!st.nguoi.some((q) => q.mau)) { lenh('Chưa thấy ai', 'lùi lại cho thấy cả người rồi bấm Lấy mẫu lại'); return; }
  keu(880); if (st.gia) dong({ tay: ['len', 'xuong'] }); const ra = []; let lat = false;
  for (const [chu, dung] of [['TRÁI', 0], ['PHẢI', 1]]) { if (st.gia && dung) dong({ tay: ['xuong', 'len'] }); let thay = null, tu = 0; /* chờ hạ tay cũ xuống đã, không thì tay trái còn giơ lại tính nhầm là tay phải */ for (let k = 0; k < 60 && st.nguoi.some((x) => x.p && x.tay?.some(Boolean)); k++) { lenh('Hạ tay xuống', '', 0); await cho(100); if (!con()) return; } for (let k = 0; k < 120 && thay == null; k++) { lenh(`Giơ TAY ${chu} lên`, 'để kiểm trái phải có bị lật không', 0); await cho(100); if (!con()) return; const q = st.nguoi.find((x) => x.p && x.tay && x.tay[0] !== x.tay[1]); if (!q || k < 8) { tu = 0; continue; } if (++tu >= 5) thay = q.tay[0] ? 0 : 1; } if (thay == null) break; ra.push(thay === dung); keu(thay === dung ? 990 : 300); }
  if (ra.length === 2) { if (!ra[0] && !ra[1]) { st.lat = !st.lat; localStorage.setItem('vd.lat', st.lat ? '1' : '0'); lat = true; lenh('Camera này bị lật, đã lật lại', 'giờ lấy mẫu lại một lần cho đúng'); } else { if (ra[0] && ra[1]) localStorage.setItem('vd.lat', st.lat ? '1' : '0'); lenh(ra[0] && ra[1] ? 'Trái phải đúng rồi' : 'Trái phải chưa rõ', ra[0] && ra[1] ? 'giờ cứ cử động thử' : 'bấm Lấy mẫu lại để kiểm lần nữa'); } } else lenh('Bỏ qua kiểm trái phải', 'giờ cứ cử động thử');
  if (st.gia) dong({}); await cho(2200); if (!con()) return; if (lat) { st.nguoi.forEach((q) => { q.mau = null; }); layMau(); } else lenh();
}

/* ---------- Bài thử ---------- */
async function baiThu() {
  if (!st.nguoi.some((q) => q.mau)) { lenh('Lấy mẫu trước đã', 'bấm Lấy mẫu lại'); return; } const l = (st.luot = (st.luot ?? 0) + 1), con = () => l === st.luot; $('#bai').textContent = 'Dừng bài thử';
  st.nguoi.forEach((q) => { q.cham = new Cham(); q.may = may(q.mau, mat.ti); }); const bs = kich(st.tro, Math.random, !st.gia); st.bai = { i: -1, tu: 0, goc: performance.now() / 1000, khop: [] }; const fps = [];
  for (let k = st.gia ? 2 : 6; k > 0; k--) { lenh(`Vào chỗ, còn ${k}`, 'làm theo chữ hiện trên màn hình'); keu(440); await cho(1000); if (!con()) return; }
  for (const b of bs) {
    st.bai.i++; st.bai.tu = performance.now() / 1000; st.nguoi.forEach((q) => q.cham.buoc(b)); if (st.gia) dong(b.gia); keu(b.muc ? 760 : 520);
    for (;;) { const s = performance.now() / 1000 - st.bai.tu; if (s >= b.giay) break; lenh(b.noi, b.nho, s / b.giay); await cho(40); if (!con()) return; } fps.push(mat.so.fps);
  }
  st.nguoi.forEach((q) => q.cham.xong()); const kq = { tro: st.tro, lenh: bs.map((b) => b.noi), nguoi: st.n, gia: !!st.gia, lat: st.lat, bo: mat.cau.moHinh, luc: new Date().toISOString(), fps: Math.round(fps.reduce((a, b) => a + b, 0) / fps.length), tre: Math.round(mat.so.tre), rong: mat.so.rong, cao: mat.so.cao, mau: st.nguoi.map((q) => q.mau), diem: st.nguoi.map((q) => q.cham.muc) }, khop = st.bai.khop; st.bai = null; lenh(); $('#bai').textContent = 'Bắt đầu bài thử'; keu(990, 0.4); if (st.gia) dong({});
  let luu = false; try { luu = (await fetch('/api/van-dong', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...kq, giu: GIU, khop }) })).ok; } catch { /* không lưu được thì vẫn xem được trên màn hình */ } window.kqThu = kq; hienKq(kq, luu);
}
function huyBai() { st.luot++; st.bai = null; lenh(); $('#bai').textContent = 'Bắt đầu bài thử'; if (st.gia) dong({}); }
function hienKq(k, luu) {
  const o = $('#kq div'), dong1 = (m, v) => { const tb = v.cham.length ? v.cham.reduce((a, b) => a + b, 0) / v.cham.length : null, dat = v.dung / v.tong >= 0.95; return `<tr><td>${m}</td><td class="${dat ? 'dat' : 'hong'}">${v.dung}/${v.tong} ${dat ? 'đạt' : 'chưa đạt'}</td><td>${tb != null ? `nhận sau ${tb.toFixed(2).replace('.', ',')} giây` : ''}${v.sai ? `${tb != null ? '. ' : ''}Sai: ${[...new Set(v.sai)].join(', ')}` : ''}${v.so.length ? `<br>Góc đo được: ${v.so.map((q) => q[1] + '°').join(', ')}` : ''}</td></tr>`; };
  o.innerHTML = `<p>${TRO[k.tro]}, ${k.fps} hình một giây, máy chậm hơn người ${k.tre} phần nghìn giây.</p>` + k.diem.map((d, i) => (Object.keys(d).length ? `<h3>Bạn ${i + 1}</h3><table>${Object.entries(d).map(([m, v]) => dong1(m, v)).join('')}</table>` : '')).join('');
  $('#kq .nho').textContent = luu ? 'Đã lưu số đo khớp xương vào thư mục data/van-dong trên máy này để chỉnh ngưỡng. Không lưu hình.' : 'Chưa lưu được số đo vào máy, kết quả chỉ có ở đây.'; $('#kq').showModal();
}
$('#kq button').onclick = () => $('#kq').close();

/* ---------- Người giả ---------- */
function dong(the) { const g = st.gia; g.cu = g.the; g.the = the; g.tu = performance.now(); }
function veGia() { const g = st.gia, k = Math.min(1, (performance.now() - g.tu) / 300), so = (n) => (g.cu[n] ?? 0) + ((g.the[n] ?? 0) - (g.cu[n] ?? 0)) * k; g.g.ve(Array.from({ length: st.n }, (_, i) => ({ x: (i - (st.n - 1) / 2) * (st.n === 2 ? 1.6 : 0.82) + so('di'), xa: (st.n > 1 || HAI.has(st.tro) ? 3.4 : 3) - so('toi'), cao: [1.2, 1.32, 1.08, 1.4][i], ao: ['#3d6fb0', '#c8443a', '#3f9a55', '#e0a030'][i], quay: so('quay'), tan: so('tan'), sang: so('sang'), buoc: so('buoc'), nam: so('nam'), nhay: so('nhay'), tay: g.the.tay }))); }

/* ---------- Vẽ ---------- */
const XUONG = [[11, 12], [11, 23], [12, 24], [23, 24], [11, 13], [13, 15], [12, 14], [14, 16], [23, 25], [25, 27], [24, 26], [26, 28]];
function ve(now) {
  if (!st.chay) return; requestAnimationFrame(ve); const v = mat.video, W = soi.width = mat.so.rong || 1280, H = soi.height = mat.so.cao || 720; const dt = Math.min(0.05, (now - (ve.cu ?? now)) / 1000); ve.cu = now;
  // soi gương lúc vẽ thôi: khớp xương vẫn tính theo hình gốc. Camera tự lật rồi thì không lật nữa.
  c.save(); if (!st.lat) { c.translate(W, 0); c.scale(-1, 1); } c.drawImage(v, 0, 0, W, H); c.restore(); if (st.n > 1) { c.fillStyle = 'rgb(255 255 255/.35)'; for (let i = 1; i < st.n; i++) c.fillRect(W * i / st.n - 2, 0, 4, H); }
  st.nguoi.forEach((q, i) => {
    if (q.p) { const P = q.p.diem.map((d) => [(1 - d[0]) * W, d[1] * H, d[3]]), d = W / 1280; for (const vien of [true, false]) for (const [a, b] of XUONG) { if (Math.min(P[a][2], P[b][2]) < 0.35) continue; c.strokeStyle = vien ? MUC : a % 2 && b % 2 && a !== 23 && b < 23 ? TRAI : !(a % 2) && !(b % 2) && b < 23 ? PHAI : MAU[i]; c.lineWidth = (vien ? 15 : 8) * d; c.lineCap = 'round'; c.beginPath(); c.moveTo(P[a][0], P[a][1]); c.lineTo(P[b][0], P[b][1]); c.stroke(); } for (const [k, m, chu] of [[15, TRAI, 'T'], [16, PHAI, 'P']]) { if (P[k][2] < 0.35) continue; c.fillStyle = m; c.strokeStyle = MUC; c.lineWidth = 5 * d; c.beginPath(); c.arc(P[k][0], P[k][1], 23 * d, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.font = `800 ${28 * d}px Baloo`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(chu, P[k][0], P[k][1] + 2 * d); } }
    HINH[st.tro](q, q.cv.getContext('2d'), dt, i);
  });
  $('#so').textContent = `${Math.round(mat.so.fps)} hình một giây, chậm ${Math.round(mat.so.tre)} phần nghìn giây`;
}
const chu = (q, a, b = '') => { if (q.ten.textContent !== a) q.ten.textContent = a; if (q.phu.textContent !== b) q.phu.textContent = b; }, tron = (g, x, y, r, m, w = 4) => { g.fillStyle = m; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (w) { g.strokeStyle = MUC; g.lineWidth = w; g.stroke(); } };
const mui = (g, x, y, a, l, m) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = m; g.strokeStyle = MUC; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -l); g.lineTo(15, -l + 24); g.lineTo(6, -l + 24); g.lineTo(6, -24); g.lineTo(-6, -24); g.lineTo(-6, -l + 24); g.lineTo(-15, -l + 24); g.closePath(); g.stroke(); g.fill(); g.restore(); };
/* Trò 3, đúng số trong luật: sân 6,4 x 4,4, chạy 4 mét một giây, vệt hiện trước 3 giây, ớt rộng 0,7, đá rộng 1,3, mỗi 0,9 giây một món */
const sanMoi = () => ({ x: 0, y: 0, mon: [], cho: 0.6, ot: 0, hut: 0, da: 0, dau: 0, no: null, bay: [], lien: 0, dem: 0, nham: 0, cam: 'ot', lanCu: null });
const no = (e, chu, mau) => { e.no = { chu, mau, t: 0.8 }; }, chuTo = (g, s, x, y, m, co = 34) => { g.fillStyle = m; g.strokeStyle = MUC; g.lineWidth = co / 4; g.lineJoin = 'round'; g.font = `800 ${co}px Baloo`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.strokeText(s, x, y); g.fillText(s, x, y); };
function sanAn(q, g, dt, i, buoc) {
  const r = q.r, e = q.cay, K = 50, X = (x) => 180 + x * K, Y = (y) => 170 - y * K, dx = buoc ? (r?.x ?? 0) * 3.2 - e.x : (r?.x ?? 0), dy = buoc ? (r?.y ?? 0) * 2.2 - e.y : (r?.y ?? 0), l = Math.hypot(dx, dy); e.dau = Math.max(0, e.dau - dt);
  if (r && !e.dau && l > 0.02) { const v = Math.min(4 * dt * (buoc ? 1 : Math.min(1, l)), buoc ? l : 9); e.x = Math.max(-3.2, Math.min(3.2, e.x + dx / l * v)); e.y = Math.max(-2.2, Math.min(2.2, e.y + dy / l * v)); }
  if (st.bai || st.buoc !== 'nghi') Object.assign(e, { mon: [], cho: 0.6, ot: 0, hut: 0, da: 0, dau: 0, no: null }); else if (!r) e.mon = []; else if ((e.cho -= dt) < 0) { e.cho = 0.9; const c = e.mon.at(-1); let x, y; do { x = Math.random() * 5.2 - 2.6; y = Math.random() * 3.2 - 1.6; } while (c && Math.hypot(x - c.x, y - c.y) < 1.2); e.mon.push({ x, y, t: 3, da: Math.random() < 0.25 }); }
  g.clearRect(0, 0, 360, 300); g.fillStyle = MAU[i]; g.fillRect(6, 46, 348, 248); g.fillStyle = '#8fbf5e'; g.fillRect(X(-3.2), Y(2.2), 6.4 * K, 4.4 * K); g.strokeStyle = MUC; g.lineWidth = 4; g.strokeRect(6, 46, 348, 248); g.strokeRect(X(-3.2), Y(2.2), 6.4 * K, 4.4 * K);
  for (const m of e.mon) { m.t -= dt; const k = 1 - m.t / 3; g.globalAlpha = 0.85; tron(g, X(m.x), Y(m.y), (m.da ? 1.3 : 0.25 + 0.45 * k) * K, m.da ? '#e8563b' : '#ffd23a', 3); g.globalAlpha = 1; if (m.da) { g.strokeStyle = '#fff6e2'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); for (const d of [1, -1]) { g.moveTo(X(m.x) - 26, Y(m.y) - 26 * d); g.lineTo(X(m.x) + 26, Y(m.y) + 26 * d); } g.stroke(); } }
  if (buoc && r) { g.strokeStyle = '#fff'; g.lineWidth = 5; g.setLineDash([9, 8]); g.beginPath(); g.arc(X(r.x * 3.2), Y(r.y * 2.2), 17, 0, 7); g.stroke(); g.setLineDash([]); } else if (r) mui(g, X(e.x), Y(e.y), r.huong / 57.3, 58, '#fff6e2');
  tron(g, X(e.x), Y(e.y), 19, e.dau ? '#8b857d' : MAU[i]); for (const m of e.mon) if (m.t < 1.1) (m.da ? veDa : veOt)(g, X(m.x), Y(m.y) - m.t * 190, m.da ? 0.7 : 0.5);
  e.mon = e.mon.filter((m) => { if (m.t > 0) return true; const trong = Math.hypot(m.x - e.x, m.y - e.y) < (m.da ? 1.3 : 0.7); if (!m.da) { trong ? e.ot++ : e.hut++; no(e, trong ? 'Đớp!' : 'Hụt', trong ? '#ffcf3a' : '#fff'); } else if (trong) { e.da++; e.dau = 0.4; no(e, 'Trúng đá!', '#ff7a5c'); } return false; });
  if (e.no && (e.no.t -= dt) > 0) chuTo(g, e.no.chu, 180, 36, e.no.mau);
  const kx = Math.abs(r?.x ?? 0) > 0.3, ky = Math.abs(r?.y ?? 0) > 0.3; if (st.bai) return chu(q, !r ? 'Không thấy' : [ky && (r.y > 0 ? 'Lên' : 'Xuống'), kx && (r.x > 0 ? 'Phải' : 'Trái')].filter(Boolean).join(', ') || (buoc ? 'Đứng giữa' : 'Đứng yên'), ''); chu(q, !r ? 'Không thấy' : `Đớp ${e.ot}/${e.ot + e.hut}`, !r ? 'đứng vào khung hình' : e.da ? `trúng đá ${e.da} lần` : 'chưa trúng đá');
}
const HINH = {
  // trò 4: cột lên đúng luật thật; đủ 1280 thì bắt đầu cột mới
  ta(q, g, dt) {
    const r = q.r, e = (q.cot ??= { cao: 0, hien: 0, lan: 0, xong: 0, cu: null, no: null, dem: {} }); if (r?.keo && r.luc !== e.cu) { const k = r.keo.giay == null ? { muc: 0, len: 3 } : sucKeo(r.keo.bai, r.keo.giay); e.cu = r.luc; e.cao += k.len; e.ten = `${CACH[r.keo.bai].ten}${r.keo.giay == null ? ', chưa hết động tác' : `, ${r.keo.giay.toFixed(2).replace('.', ',')} giây, cột lên ${k.len}`}`; if (r.keo.giay != null) e.dem[r.keo.bai] = (e.dem[r.keo.bai] ?? 0) + 1; no(e, KHEN[k.muc].ten, ['#ff9a8a', '#d9b3ff', '#8fd0ff', '#8fe07a', '#ffcf3a'][k.muc]); }
    e.hien += (e.cao - e.hien) * (1 - Math.exp(-9 * dt)); if (e.hien > COT.cao - 4) { e.xong++; e.cao = e.hien = 0; no(e, 'Nhổ được cột!', '#ffcf3a'); }
    g.clearRect(0, 0, 360, 300); g.fillStyle = '#bfe3ef'; g.fillRect(0, 0, 360, 300); const h = 30 + e.hien / COT.cao * 210; g.lineWidth = 4; g.strokeStyle = MUC; g.fillStyle = '#d8402f'; g.fillRect(152, 262 - h, 56, h); g.strokeRect(152, 262 - h, 56, h); g.fillStyle = '#ffcf3a'; g.fillRect(146, 262 - h, 68, 18); g.strokeRect(146, 262 - h, 68, 18); for (let y = 44; y < h - 8; y += 34) { g.fillStyle = '#ffcf3a'; g.fillRect(170, 262 - h + y - 14, 20, 12); } g.fillStyle = '#e6cf98'; g.beginPath(); g.ellipse(180, 268, 118, 24, 0, 0, 7); g.fill(); g.stroke();
    if (e.no && (e.no.t -= dt) > 0) chuTo(g, e.no.chu, 180, 36, e.no.mau); const d = e.dem, tong = [d.ta && `tạ ${d.ta}`, d.squat && `squat ${d.squat}`, d.sau && `squat sâu ${d.sau}`, d.burpee && `burpee ${d.burpee}`].filter(Boolean).join(', '); chu(q, !r ? 'Không thấy' : r.xuong ? 'ĐANG HẠ' : e.ten ?? 'Nâng tạ, squat hay burpee', !r ? 'đứng vào khung hình' : tong || 'làm bài nào cũng được');
  },
  buoc: (q, g, dt, i) => sanAn(q, g, dt, i, true),
  xoay: (q, g, dt, i) => sanAn(q, g, dt, i, false),
  nem(q, g, dt) {
    const r = q.r, e = q.cay; g.clearRect(0, 0, 360, 300); for (const [x, m] of [[0, '#e8563b'], [186, '#3f86dc']]) { g.fillStyle = m; g.fillRect(x + 6, 206, 162, 88); g.fillStyle = '#8fbf5e'; g.fillRect(x + 16, 216, 142, 68); g.strokeStyle = MUC; g.lineWidth = 4; g.strokeRect(x + 6, 206, 162, 88); }
    if (r && e.lanCu != null && r.lan > e.lanCu) { const dung = (e.cam === 'ot') === (r.ben < 0); dung ? e.lien++ : ((e.lien = 0), e.nham++); e.dem++; e.bay.push({ mon: e.cam, ben: r.ben, t: 0 }); no(e, dung ? (e.lien % 5 ? 'Đúng!' : 'Bốc lửa!') : 'Nhầm sân', dung ? '#ffcf3a' : '#fff'); e.cam = Math.random() < 0.3 ? 'da' : 'ot'; } e.lanCu = r?.lan ?? null;
    g.fillStyle = '#c9b48f'; g.strokeStyle = MUC; g.beginPath(); g.ellipse(180, 168, 62, 20, 0, 0, 7); g.fill(); g.stroke(); (e.cam === 'ot' ? veOt : veDa)(g, 180, 122, 1.15); for (const [d, x, s] of [[0, 62, 'T'], [1, 298, 'P']]) { const len = r?.tay[d]; tron(g, x, len ? 78 : 156, 24, d ? PHAI : TRAI); g.fillStyle = '#fff'; g.font = '800 26px Baloo'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, len ? 80 : 158); }
    e.bay = e.bay.filter((b) => (b.t += dt * 1.7) < 1); for (const b of e.bay) (b.mon === 'ot' ? veOt : veDa)(g, 180 + b.ben * 93 * b.t, 122 + 128 * b.t - 260 * b.t * (1 - b.t), 0.8, b.t * 6);
    if (e.no && (e.no.t -= dt) > 0) chuTo(g, e.no.chu, 180, 36, e.no.mau); chu(q, !r ? 'Không thấy' : r.tay[0] || r.tay[1] ? 'Hạ tay xuống' : e.cam === 'ot' ? 'Ớt: tay TRÁI' : 'Đá: tay PHẢI', !r ? 'đứng vào khung hình' : `đã ném ${e.dem}, nhầm ${e.nham}`);
  },
  trung(q, g, dt, i) {
    const r = q.r, e = q.trung; g.clearRect(0, 0, 360, 300); tron(g, 180, 150, 140, '#b9d39a', 5); const kx = (r?.x ?? 0) * 260, ky = -(r?.y ?? 0) * 260, k = 1 - Math.exp(-(r?.tay ? 2.6 : 1.7) * dt); e.vx += (kx - e.vx) * k; e.vy += (ky - e.vy) * k; e.x += e.vx * dt; e.y += e.vy * dt; const l = Math.hypot(e.x, e.y); if (l > 116) { e.x *= 116 / l; e.y *= 116 / l; e.vx *= 0.5; e.vy *= 0.5; }
    if (r) mui(g, 180 + e.x, 150 + e.y, r.huong / 57.3, 74, '#fff6e2'); tron(g, 180 + e.x, 150 + e.y, 22, MAU[i]); chu(q, r ? ['Đứng yên', 'LÙI', 'TIẾN'][r.tay] : 'Không thấy', r ? `ngực quay ${Math.abs(r.goc) < 8 ? 'thẳng' : `${r.goc > 0 ? 'phải' : 'trái'} ${Math.round(Math.abs(r.goc))}°`}` : 'đứng vào khung hình');
  },
  xichlo(q, g, dt, i) {
    const r = q.r, e = q.xe; e.v = (e.v ?? 0) + ((r?.ga ? 1 : 0) - (e.v ?? 0)) * (1 - Math.exp(-2 * dt)); e.x += ((r?.x ?? 0) * (r?.drift ? 1.3 : 1) - e.x) * (1 - Math.exp(-7 * dt)); if (!nhay) e.d += e.v * dt * 260; e.no = Math.max(0, e.no - dt); if (r && r.an > (e.an ?? r.an)) e.no = 0.8; e.an = r?.an; g.clearRect(0, 0, 360, 300);
    g.fillStyle = '#b9d39a'; g.fillRect(0, 0, 360, 300); const uon = (y) => 180 + e.x * 0.0021 * (260 - y) ** 2; for (const [w, m] of [[124, MUC], [116, '#8d8377']]) { g.fillStyle = m; g.beginPath(); for (let y = 0; y <= 300; y += 10) g.lineTo(uon(y) - w / 2, y); for (let y = 300; y >= 0; y -= 10) g.lineTo(uon(y) + w / 2, y); g.fill(); } g.fillStyle = '#fff6e2'; for (let k = -1; k < 6; k++) { const y = k * 60 + (e.d % 60); g.fillRect(uon(y) - 4, y, 8, 28); }
    g.save(); g.translate(180, 235); g.rotate(e.x * 0.42); g.lineWidth = 4; g.strokeStyle = MUC; for (const [x, y, w, h, m] of [[-26, -30, 10, 26, '#3a3029'], [16, -30, 10, 26, '#3a3029'], [-20, -40, 40, 44, MAU[i]], [-5, 10, 10, 30, '#3a3029']]) { g.fillStyle = m; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h); } g.restore(); if (r?.drift) for (const m of ['#ffcf3a', '#ff7ab8', '#4cc3f0']) tron(g, 180 - r.x * 30 + Math.random() * 30 - 15, 268 + Math.random() * 20, 6, m, 0); if (e.no) { g.fillStyle = '#ffcf3a'; g.strokeStyle = MUC; g.lineWidth = 7; g.font = '800 34px Baloo'; g.textAlign = 'center'; g.strokeText('Dùng đồ!', 180, 60); g.fillText('Dùng đồ!', 180, 60); }
    chu(q, !r ? 'Không thấy' : r.x ? `CUA ${r.x < 0 ? 'TRÁI' : 'PHẢI'}${r.drift ? ', drift' : ''}` : r.ga ? 'CHẠY' : 'Dừng', !r ? 'đứng vào khung hình' : r.ga ? (Math.abs(r.x) === 1 ? 'cua gắt' : r.x ? 'cua vừa' : 'đấm, squat hay lunge để cua') : !r.tan ? 'xuống tấn' : 'duỗi thẳng hai tay ra trước');
  },
  na(q, g, dt, i) {
    const r = q.r, e = q.na; if (st.bai) { e.t = 0; if (r?.co) e.luc = null; } else e.t -= dt; if (e.t < -2.5) { e.t = 5; e.luc = null; } g.clearRect(0, 0, 360, 300); g.fillStyle = '#bfe3ef'; g.fillRect(0, 0, 360, 300); g.fillStyle = '#b9d39a'; g.fillRect(0, 236, 360, 64); g.fillStyle = '#fff'; g.strokeStyle = MUC; g.lineWidth = 9; g.lineJoin = 'round'; g.textAlign = 'center'; g.font = '800 56px Baloo'; const s = st.bai ? '' : Math.max(0, e.t).toFixed(3).replace('.', ','); g.strokeText(s, 180, 62); g.fillText(s, 180, 62);
    const bay = e.luc != null ? (st.bai ? 0.5 : Math.min(1, (e.luc - e.t) * 1.6)) : 0, y = 224 - bay * 260; g.lineWidth = 12; g.strokeStyle = MUC; g.beginPath(); g.moveTo(180, y - 60); g.lineTo(180, y); g.stroke(); g.fillStyle = MAU[i]; g.lineWidth = 4; g.beginPath(); g.ellipse(180, y, 34, 16, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); tron(g, 180, y - 74 + (r?.co ? 16 : 0), 24, '#ffd9b0');
    chu(q, !r ? 'Không thấy' : e.luc != null ? (st.bai ? 'ĐÃ VƯƠN' : e.luc > 0 ? `Còn ${e.luc.toFixed(3).replace('.', ',')}` : 'Muộn') : r.co ? 'ĐÃ CO' : 'Co người lại', !r ? 'đứng vào khung hình' : r.co ? 'vươn hai tay lên đúng lúc số 0' : e.luc != null ? 'co lại cho lần sau' : 'chụm hai tay trước ngực');
  },
};
veNut(); cam(); addEventListener('pagehide', () => mat.dong()); window.__vd = { st, mat, bat, baiThu };
