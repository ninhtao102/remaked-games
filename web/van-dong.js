// Trang thử vận động: camera → khung xương → động tác (docs/14-van-dong.md).
import { Mat } from '/shared/van-dong/mat.js';
import { Mau, LanTrung, LaiVo, CoVuon, GioTay, VungTay, BuocThat, TapTa, VeDuong, VoTay, XepNguoi, latNguoc } from '/shared/van-dong/dong-tac.js';
import { TRO, HAI, HUONG8, lechGoc, kich, Cham, NetThu, TaoDang, mucNet } from '/shared/van-dong/bai-thu.js';
import { sucKeo, MUC as KHEN, CACH, SO as COT } from '/games/em-be-xoai/tro/nho-cot-luat.js';
import { mucLech, MUC as NHIP } from '/games/em-be-xoai/tro/nhay-bien-luat.js';
import { DANG, HINH as HINH6, TEN_HINH, TEN_KHUC, chamDang, duongHinh, gocVe } from '/games/em-be-xoai/tro/am-phu-luat.js';
import { BanSo, CHE, SACH, SO as BAN, TRANG, cho as choTrang, coSach } from '/games/em-be-xoai/tro/ban-so-luat.js';
import { veOt, veDa } from '/shared/art/hinh-cay.js';

const $ = (s) => document.querySelector(s), MAU = ['#2f9be6', '#ee4b33', '#43b649', '#f5b82e'], TRAI = '#2f7fd6', PHAI = '#e0453a', MUC = '#2b2118';
const st = { tro: 'trung', n: 1, cam: '', gia: null, lat: localStorage.getItem('vd.lat') === '1', nguoi: [], buoc: 'nghi', bai: null }, soi = $('#soi'), c = soi.getContext('2d'), nhay = matchMedia('(prefers-reduced-motion:reduce)').matches;
let ac; const keu = (f = 660, s = 0.12) => { ac ??= new AudioContext(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.18, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + s); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + s); };
const cho = (ms) => new Promise((r) => setTimeout(r, ms)), lenh = (b = '', s = '', k = 0) => { const l = $('#lenh'); l.classList.toggle('on', !!b); l.children[0].textContent = b; l.children[1].textContent = s; l.style.setProperty('--k', k); };
const may = (mau, ti) => ({ trung: () => new LanTrung(mau, ti), xichlo: () => new LaiVo(mau, ti), na: () => new CoVuon(mau, ti), nem: () => new VungTay(mau, ti), buoc: () => new BuocThat(mau, ti), xoay: () => new LanTrung(mau, ti), ta: () => new TapTa(mau, ti), ve: () => new VeDuong(mau, ti), hinh: () => new NetThu(ti), dang: () => new TaoDang(ti), vo: () => new VoTay(mau, ti) })[st.tro]();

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
    if (gia) { const { NguoiGia, tayVo } = await import('/shared/van-dong/nguoi-gia.js'); const g = new NguoiGia(); st.gia = { g, tayVo, the: {}, cu: {}, tu: 0 }; veGia(); st.gia.dem = setInterval(veGia, 33); }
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
    if (st.bai && q.cham) { const L = st.bai.lich; while (L && L[q.toi]?.tu <= t) { const b = L[q.toi++]; q.cham.buoc(b); q.may.xoay(!!b.xoay); } /* bài theo nhịp: tính bước theo giờ camera chụp */ q.cham.ghi(q.r, L ? t - (L[q.toi - 1]?.tu ?? t) : performance.now() / 1000 - st.bai.tu); if (t - (q.ghiLuc ?? 0) > 0.095) { q.ghiLuc = t; st.bai.khop.push([i, st.bai.i, +(t - st.bai.goc).toFixed(3), GIU.flatMap((k) => [...q.p.diem[k], ...q.p.khop[k].slice(0, 3)].map((v) => Math.round(v * 1000) / 1000))]); } }
    if (st.tro === 'na' && q.r.vuon) q.na.luc = q.na.t; if (st.tro === 've' && q.r.ve) (q.ve ??= []).push(q.r.ve);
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
  if (bs[0].phach) { let t = performance.now() / 1000 + 0.05; for (const b of bs) { b.tu = t; t += b.giay; } st.bai.lich = bs; st.nguoi.forEach((q) => { q.toi = 0; }); }
  for (const b of bs) {
    st.bai.i++; st.bai.b = b; st.bai.tu = b.tu ?? performance.now() / 1000; if (!b.phach) { st.nguoi.forEach((q) => q.cham.buoc(b)); keu(b.muc ? 760 : 520); } if (st.gia) dong(b.gia, b.tu); let go = b.moc == null;
    for (;;) { const s = performance.now() / 1000 - st.bai.tu; if (s >= b.giay) break; if (!go && s >= b.moc) { go = true; keu(880, 0.08); } b.huong == null ? lenh(b.noi, b.nho, Math.max(0, s / b.giay)) : lenh(); /* đang chạy mũi tên thì nhìn mũi tên, không che chữ */ await cho(b.phach ? 12 : 40); if (!con()) return; } fps.push(mat.so.fps);
  }
  if (st.bai.lich) await cho(300); // hình cuối từ camera còn đang trên đường tới
  st.nguoi.forEach((q) => q.cham.xong()); const kq = { tro: st.tro, lenh: bs.map((b) => b.noi), ...(st.bai.lich ? { lich: bs.map((b) => +(b.tu - st.bai.goc).toFixed(3)) } : {}), nguoi: st.n, gia: !!st.gia, lat: st.lat, bo: mat.cau.moHinh, luc: new Date().toISOString(), fps: Math.round(fps.reduce((a, b) => a + b, 0) / fps.length), tre: Math.round(mat.so.tre), rong: mat.so.rong, cao: mat.so.cao, mau: st.nguoi.map((q) => q.mau), diem: st.nguoi.map((q) => q.cham.muc) }, khop = st.bai.khop; st.bai = null; lenh(); $('#bai').textContent = 'Bắt đầu bài thử'; keu(990, 0.4); if (st.gia) dong({});
  let luu = false; try { luu = (await fetch('/api/van-dong', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...kq, giu: GIU, khop }) })).ok; } catch { /* không lưu được thì vẫn xem được trên màn hình */ } window.kqThu = kq; hienKq(kq, luu);
}
const doLech = (l) => { const m = l.reduce((a, b) => a + b, 0) / l.length; return Math.sqrt(l.reduce((a, b) => a + (b - m) ** 2, 0) / l.length); };
function huyBai() { st.luot++; st.bai = null; lenh(); $('#bai').textContent = 'Bắt đầu bài thử'; if (st.gia) dong({}); }
function hienKq(k, luu) {
  const o = $('#kq div'), dong1 = (m, v) => { const tb = v.cham.length ? v.cham.reduce((a, b) => a + b, 0) / v.cham.length : null, dat = v.dung / v.tong >= 0.95; return `<tr><td>${m}</td><td class="${dat ? 'dat' : 'hong'}">${v.dung}/${v.tong} ${dat ? 'đạt' : 'chưa đạt'}</td><td>${tb != null ? `${k.tro !== 've' ? 'nhận sau' : m === 'Xoay vòng' ? 'bắt đầu xoay sau' : tb < 0 ? 'sớm hơn nhịp' : 'trễ hơn nhịp'} ${Math.abs(tb).toFixed(2).replace('.', ',')} giây${k.tro === 've' && v.cham.length > 2 && m !== 'Xoay vòng' ? `, dao động ${doLech(v.cham).toFixed(2).replace('.', ',')}` : ''}` : ''}${v.sai ? `${tb != null ? '. ' : ''}Sai: ${[...new Set(v.sai)].join(', ')}` : ''}${v.so.length && k.tro === 've' ? `<br>${v.so.map((q) => `${q[2] + 1} vòng trong 4,5 giây cuối`).join(', ')}` : m.startsWith('Vỗ liên tục') ? `<br>${v.so.map((q) => `${q[2]} phát, ${(q[2] / 15).toFixed(1).replace('.', ',')} phát một giây`).join(', ')}` : v.so.length ? `<br>Góc đo được: ${v.so.map((q) => q[1] + '°').join(', ')}` : ''}</td></tr>`; };
  o.innerHTML = `<p>${TRO[k.tro]}, ${k.fps} hình một giây, máy chậm hơn người ${k.tre} phần nghìn giây.</p>` + k.diem.map((d, i) => (Object.keys(d).length ? `<h3>Bạn ${i + 1}</h3><table>${Object.entries(d).map(([m, v]) => dong1(m, v)).join('')}</table>` : '')).join('');
  $('#kq .nho').textContent = luu ? 'Đã lưu số đo khớp xương vào thư mục data/van-dong trên máy này để chỉnh ngưỡng. Không lưu hình.' : 'Chưa lưu được số đo vào máy, kết quả chỉ có ở đây.'; $('#kq').showModal();
}
$('#kq button').onclick = () => $('#kq').close();

/* ---------- Người giả ---------- */
function dong(the, tu) { const g = st.gia; g.cu = g.the; g.the = the; g.tu = tu ? tu * 1000 : performance.now(); }
/** Trò 5: hai tay nắm nhau đang ở đâu so với vai. Vẽ ra 0,17 giây, thu về 0,24 giây. */
function tayNoi(g, i) { const e = g.the, s = (performance.now() - g.tu) / 1000; if (e.ngam || st.tro === 'vo') return tayBan(g, e, s, i); if (e.xoay) { const a = s * e.xoay * Math.PI * 2; return [Math.sin(a) * 0.2, -0.2 - Math.cos(a) * 0.16]; } if (e.hinh) { /* trò 6: chụm tay 0,45 giây, vẽ 1,1 giây, dừng một chút rồi tách */ const D = duongHinh(e.hinh), n = D.length - 1, u = Math.max(0, Math.min(n - 1e-4, (s - 0.45) / 1.1 * n)), k = Math.floor(u), f = u - k; return s > 1.9 ? null : [(D[k][0] + (D[k + 1][0] - D[k][0]) * f) * 0.3, -0.13 - (D[k][1] + (D[k + 1][1] - D[k][1]) * f) * 0.3]; } if (e.ve == null) return e.noi || st.tro === 've' ? [0, -0.22] : null; const u = s - e.moc + 0.07, d = u < 0 ? 0 : u < 0.17 ? Math.sin(u / 0.17 * Math.PI / 2) : u < 0.41 ? 1 - Math.sin((u - 0.17) / 0.24 * Math.PI / 2) : 0, a = e.ve * Math.PI / 180; return [Math.sin(a) * d * 0.26, -0.22 + Math.cos(a) * d * 0.26]; }
/** Trò 7: tay phải ngắm, tay trái vỗ lên rồi hạ, một cái mất 0,45 giây. Lúc chơi tự do thì ngắm trang sách gần nhất của mình rồi vỗ. */
const kep7 = (v) => Math.max(-0.3, Math.min(0.3, v));
function tayBan(g, e, s, i) {
  const q = st.nguoi[i], a = (g.ngam ??= [])[i] ??= { x: 0.5, y: 0.5, tu: -9 }, now = performance.now() / 1000; let x = 0.5, y = 0.5, vo = false; if (e.ngam) { [x, y] = e.ngam; vo = e.vo === 2 ? true : e.vo === 1 && s < 0.1; } else if (q?.ban && st.buoc === 'nghi') { const L = q.ban, p = L.sach && L.sach.no == null ? { x: SACH.x, y: SACH.y } : L.hien.map((k) => ({ ...choTrang(k, L.t + 0.1), k })).filter((k) => k.k.trung == null && k.x > 0.1 && k.x < 0.9).sort((m, n) => Math.hypot(m.x - a.x, m.y - a.y) - Math.hypot(n.x - a.x, n.y - a.y))[0]; if (p) { x = p.x; y = p.y; vo = !!q.r?.cam && Math.hypot(q.r.x - x, q.r.y - y) < 0.06; } }
  const k = 1 - Math.exp(-0.033 * 11), r = q?.r; a.x += (x - a.x) * k; a.y += (y - a.y) * k; /* người thật nhìn tâm ngắm mà chỉnh tay, người giả cũng vậy */ if (r?.cam && s > 0.4 && !vo) { a.bx = kep7((a.bx ?? 0) + (a.x - r.x) * 0.06); a.by = kep7((a.by ?? 0) + (a.y - r.y) * 0.06); } if (vo && now - a.tu > 0.5) a.tu = now; const u = (now - a.tu) / 0.45, l = u < 0 || u > 1 ? 0 : u < 0.4 ? Math.sin(u / 0.4 * Math.PI / 2) : 1 - Math.sin((u - 0.4) / 0.6 * Math.PI / 2); return g.tayVo(a.x + (a.bx ?? 0), a.y + (a.by ?? 0), l, l > 0.9 ? 1 : 0);
}
function veGia() { const g = st.gia, k = Math.min(1, (performance.now() - g.tu) / 300), so = (n) => (g.cu[n] ?? 0) + ((g.the[n] ?? 0) - (g.cu[n] ?? 0)) * k; g.g.ve(Array.from({ length: st.n }, (_, i) => ({ x: (i - (st.n - 1) / 2) * (st.n === 2 ? 1.6 : 0.82) + so('di'), xa: (st.n > 1 || HAI.has(st.tro) ? 3.4 : 3) - so('toi'), cao: [1.2, 1.32, 1.08, 1.4][i], ao: ['#3d6fb0', '#c8443a', '#3f9a55', '#e0a030'][i], quay: so('quay'), tan: so('tan'), sang: so('sang'), buoc: so('buoc'), nam: so('nam'), nhay: so('nhay'), tay: g.the.tay, noi: g.the.tay ? null : tayNoi(g, i), goc: g.the.dang ? gocVe(g.the.dang, g.the.lat) : null }))); }

/* ---------- Vẽ ---------- */
const XUONG = [[11, 12], [11, 23], [12, 24], [23, 24], [11, 13], [13, 15], [12, 14], [14, 16], [23, 25], [25, 27], [24, 26], [26, 28]];
function ve(now) {
  if (!st.chay) return; requestAnimationFrame(ve); const v = mat.video, W = soi.width = mat.so.rong || 1280, H = soi.height = mat.so.cao || 720; const dt = Math.min(0.05, (now - (ve.cu ?? now)) / 1000); ve.cu = now;
  // soi gương lúc vẽ thôi: khớp xương vẫn tính theo hình gốc. Camera tự lật rồi thì không lật nữa.
  c.save(); if (!st.lat) { c.translate(W, 0); c.scale(-1, 1); } c.drawImage(v, 0, 0, W, H); c.restore(); if (st.n > 1) { c.fillStyle = 'rgb(255 255 255/.35)'; for (let i = 1; i < st.n; i++) c.fillRect(W * i / st.n - 2, 0, 4, H); }
  if (st.tro === 've') bangMui(W, H); if (st.tro === 'vo' && st.n === 1) bangBan(W, H, dt); if (st.tro === 'hinh' || st.tro === 'dang') bangLo(W, H);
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
/** Trò 5: hàng mũi tên đang trôi tới. Trong bài thử thì lấy lịch của bài, lúc tập tự do thì cứ 0,92 giây một mũi tên. */
function hangMui(now) {
  if (st.bai) return (st.bai.lich ?? []).flatMap((b, k) => (b.huong == null ? [] : [{ k, t: b.tu + b.moc, goc: b.huong }])); if (st.buoc !== 'nghi') { st.hang = null; return []; }
  st.hang ??= { l: [], k: 0, keu: 0 }; const h = st.hang; while (!h.l.length || h.l.at(-1).t < now + 2) h.l.push({ k: h.k++, t: (h.l.at(-1)?.t ?? now + 2) + 0.923, goc: HUONG8[Math.floor(Math.random() * 8)][0] }); while (h.l[0].t < now - 1.5) h.l.shift(); const m = h.l.find((q) => q.t > now - 0.1 && q.t <= now && q.k >= h.keu); if (m) { h.keu = m.k + 1; keu(880, 0.08); } const s = h.l.find((q) => q.t > now); if (st.gia && s && s.t - now < 0.35 && st.giaK !== s.k) { st.giaK = s.k; dong({ ve: s.goc, moc: 0.35 }, s.t - 0.35); } return h.l;
}
/** Đường mũi tên trên khung 360 x 300, vòng tròn ở (180, 214). */
function duongMui(g, l, now, { da = {}, nay = 0, mau = '#5b6fd0' } = {}) {
  g.fillStyle = '#35427c'; g.beginPath(); g.moveTo(160, 0); g.lineTo(200, 0); g.lineTo(262, 300); g.lineTo(98, 300); g.fill(); g.lineWidth = 7; g.strokeStyle = '#fff'; g.fillStyle = mau; g.beginPath(); g.ellipse(180, 214, 62 + nay * 10, 52 + nay * 9, 0, 0, 7); g.globalAlpha = 0.55 + nay * 0.45; g.fill(); g.globalAlpha = 1; g.stroke();
  for (const m of [...l].reverse()) { const u = 1 - (m.t - now) / 1.8; if (u < 0 || u > 1.12 || (da[m.k] != null && u > 0.9)) continue; const k = 0.22 + 0.78 * u ** 1.6; g.save(); g.translate(180, 12 + 202 * u ** 1.6); g.scale(k, k); g.rotate(m.goc * Math.PI / 180); g.beginPath(); for (const [x, y] of [[0, -46], [38, -4], [16, -4], [16, 42], [-16, 42], [-16, -4], [-38, -4]]) g.lineTo(x, y); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = u > 0.96 && u < 1.05 ? '#ffd23a' : '#ff5a3c'; g.fill(); g.restore(); }
}
/** Bản to bên trái hình camera, đứng xa ba mét vẫn thấy. */
function bangMui(W, H) { const k = H / 300, now = performance.now() / 1000; c.save(); c.scale(k, k); c.translate(-110, 0); c.beginPath(); c.rect(110, 0, 140, 300); c.clip(); c.fillStyle = 'rgb(38 48 94/.92)'; c.fillRect(110, 0, 140, 300); duongMui(c, hangMui(now), now, { nay: st.nguoi[0]?.nhay?.nay ?? 0 }); c.restore(); }
/* Trò 6: hình đang phải làm. Trong bài thử thì theo bài, lúc tập tự do thì 4 giây đổi một hình. */
const LO = Object.keys(HINH6), LOD = Object.entries(DANG).flatMap(([d, o]) => (o.lat ? [[d, false], [d, true]] : [[d, false]]));
function loDang() { const b = st.bai ? st.bai.b : null; if (st.bai) return b?.hinh ? { hinh: b.hinh } : b?.dang ? { dang: b.dang, lat: b.lat } : null; if (st.buoc !== 'nghi') return null; const k = Math.floor(performance.now() / 4000), d = LOD[k % LOD.length], lo = st.tro === 'hinh' ? { hinh: LO[k % LO.length] } : { dang: d[0], lat: d[1] }; if (st.gia && st.giaK !== k) { st.giaK = k; dong(lo); } return lo; }
const netLo = (g, p, x, y, s, m, w) => { g.lineCap = g.lineJoin = 'round'; for (const [mau, r] of [[MUC, w + 9], [m, w]]) { g.strokeStyle = mau; g.lineWidth = r; g.beginPath(); p.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a * s, y + b * s)); g.stroke(); } };
/** Người que theo tám góc, đứng như soi gương: tay trái ở bên trái hình. */
function nguoiQue(g, goc, x, y, s, m, w) { const D = (a, l) => [Math.sin(a * Math.PI / 180) * l, -Math.cos(a * Math.PI / 180) * l], noi = (S, a, b, l) => { if (a == null) return [S]; const [p, q] = D(a, l), E = [S[0] + p, S[1] + q]; if (b == null) return [S, E]; const [u, v] = D(b, l); return [S, E, [E[0] + u, E[1] + v]]; }, chi = [noi([-0.13, -0.3], goc[0], goc[1], 0.28), noi([0.13, -0.3], goc[2], goc[3], 0.28), noi([-0.08, 0.2], goc[4], goc[5], 0.32), noi([0.08, 0.2], goc[6], goc[7], 0.32)].filter((l) => l.length > 1), than = [[0, -0.3], [0, 0.2]]; for (const [mau, r] of [[MUC, w + 9], [m, w]]) { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = mau; for (const [l, k] of [[than, r * 1.9], ...chi.map((l) => [l, r])]) { g.lineWidth = k; g.beginPath(); l.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a * s, y + b * s)); g.stroke(); } g.beginPath(); g.arc(x, y - 0.55 * s, 0.13 * s + (r - w) / 2, 0, 7); g.fill(); } }
/** Bảng hình: một người thì ở bên trái, hai người thì ở giữa, bốn người thì nhỏ lại và nằm trên cao, để không che ai. */
function bangLo(W, H) { const lo = loDang(); if (!lo) return; const s = H * [0, 0.42, 0.36, 0, 0.24][st.n], x = st.n > 1 ? W / 2 : s * 0.62, y = st.n > 2 ? s * 0.68 : H * 0.52; c.fillStyle = 'rgb(52 28 84/.9)'; c.fillRect(x - s * 0.62, y - s * 0.68, s * 1.24, s * 1.36); if (lo.hinh) netLo(c, duongHinh(lo.hinh), x, y, s * 0.68, '#ffd23a', s * 0.1); else nguoiQue(c, gocVe(lo.dang, lo.lat), x, y - s * 0.05, s * 0.68, '#ffd23a', s * 0.055); }
/* Trò 7: mỗi người một màn bắn sách nhỏ, đúng luật thật, 60 giây một trận. Trong bài thử thì chỉ có tâm ngắm và dấu cộng phải ngắm tới. */
function chayBan(q, dt) {
  if (st.bai || st.buoc !== 'nghi') { q.ban = null; q.vet7 = (q.vet7 ?? []).filter((v) => (v.t -= dt) > 0); if (q.r?.vuon && q.r.lan !== q.lan7) { q.lan7 = q.r.lan; q.vet7.push({ ...q.r.phat, t: 0.5 }); } return null; }
  if (!q.ban || (q.ban.xong && (q.het7 -= dt) < 0)) { q.ban = new BanSo({ ban: [{ vd: true }] }); q.vet7 = []; q.het7 = 5; q.lan7 = q.r?.lan ?? 0; } const L = q.ban, r = q.r; q.vet7 = q.vet7.filter((v) => (v.t -= dt) > 0); if (L.xong) return L; if (r) L.toi(L.t + dt); if (r?.cam) L.dat(0, r.x, r.y);
  if (r && r.lan !== q.lan7) { q.lan7 = r.lan; L.vo(0, r.phat.x, r.phat.y, L.t - (performance.now() / 1000 - r.phat.luc)); } for (const e of L.lay()) if (e.t === 'ban') { q.vet7.push({ x: e.x, y: e.y, t: 0.5, diem: e.diem }); keu(e.vao ? 880 : 240, 0.07); } return L;
}
function vePhongBan(g, q, i, w, h) {
  const L = q.ban, r = q.r, d = w / 360; g.fillStyle = '#1f3f46'; g.fillRect(0, 0, w, h); for (const x of [0.27, 0.73]) { g.fillStyle = '#7a4a2a'; g.fillRect((x - 0.05) * w, h * 0.1, 0.1 * w, h * 0.9); }
  if (L) { for (const p of L.hien) { const e = choTrang(p, L.t), a = TRANG.w * e.s * w, b = TRANG.h * e.s * h; g.fillStyle = p.vang ? '#ffd23a' : '#9fd8ff'; g.strokeStyle = MUC; g.lineWidth = 2 * d; g.fillRect(e.x * w - a / 2, e.y * h - b / 2, a, b); g.strokeRect(e.x * w - a / 2, e.y * h - b / 2, a, b); } if (L.sach && L.sach.no == null) { const R = coSach(L.sach.phat) * w; tron(g, SACH.x * w, SACH.y * h, R, '#ffd23a', 3 * d); } if (L.che) { g.fillStyle = '#d8402f'; g.beginPath(); g.ellipse(CHE.x * w, CHE.y * h, CHE.rx * w, CHE.ry * h, 0, 0, 7); g.fill(); } }
  const D = st.bai?.b?.dich; if (D) { g.strokeStyle = '#fff'; g.lineWidth = 5 * d; g.beginPath(); g.moveTo(D[0] * w - 15 * d, D[1] * h); g.lineTo(D[0] * w + 15 * d, D[1] * h); g.moveTo(D[0] * w, D[1] * h - 15 * d); g.lineTo(D[0] * w, D[1] * h + 15 * d); g.stroke(); }
  for (const v of q.vet7 ?? []) { tron(g, v.x * w, v.y * h, 13 * d, MAU[i], 0); if (v.diem) chuTo(g, String(v.diem), v.x * w, v.y * h - 18 * d, '#fff', 20 * d); }
  if (r?.cam) { const X = r.x * w, Y = r.y * h; for (const [m, k] of [[MUC, 8], [MAU[i], 4]]) { g.strokeStyle = m; g.lineWidth = k * d; g.beginPath(); g.arc(X, Y, 14 * d, 0, 7); g.moveTo(X - 22 * d, Y); g.lineTo(X - 8 * d, Y); g.moveTo(X + 8 * d, Y); g.lineTo(X + 22 * d, Y); g.stroke(); } }
  if (L) chuTo(g, L.xong ? `Hết giờ: ${L.ban[0].diem}` : `${Math.ceil(L.con)}`, w / 2, 26 * d, '#fff', 22 * d);
}
/** Một người thì vẽ thêm bản to bên trái hình camera, đứng xa vẫn thấy. */
function bangBan(W, H) { const w = W * 0.36, h = w * 9 / 16; c.save(); c.translate(W * 0.012, H * 0.115); c.beginPath(); c.rect(0, 0, w, h); c.clip(); vePhongBan(c, st.nguoi[0], 0, w, h); c.restore(); }
const HINH = {
  vo(q, g, dt, i) {
    const r = q.r, L = chayBan(q, dt); g.clearRect(0, 0, 360, 300); g.save(); g.translate(0, 48); g.beginPath(); g.rect(0, 0, 360, 202); g.clip(); vePhongBan(g, q, i, 360, 202); g.restore(); const b = L?.ban[0];
    chu(q, !r ? 'Không thấy' : !r.cam ? `Giơ tay ${r.sung ? 'PHẢI' : 'TRÁI'} trước ngực` : L ? `${b.diem} điểm` : `Đã vỗ ${r.lan} cái`, !r ? 'đứng vào khung hình' : L ? `${b.trang + b.vang} trang, bắn ${b.phat} phát. Súng là tay ${r.sung ? 'phải' : 'trái'}` : `súng là tay ${r.sung ? 'phải' : 'trái'}`);
  },
  hinh(q, g, dt, i) {
    const r = q.r, lo = loDang()?.hinh; g.clearRect(0, 0, 360, 300); g.fillStyle = MAU[i]; g.fillRect(6, 6, 348, 288); g.fillStyle = 'rgb(30 20 50/.6)'; g.fillRect(6, 6, 348, 288); if (r?.vuon) q.net6 = { p: r.net[0], muc: lo ? mucNet(r.net, lo) : null, t: 1.2, ten: lo }; const n = q.net6; if (n) n.t -= dt; const song = r?.but && r.p.length > 1, p = song ? r.p : n && n.t > 0 ? n.p : null;
    if (p?.length > 1) { const X = p.map((k) => k[0]), Y = p.map((k) => k[1]), [a, b, d, e] = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)], s = 200 / Math.max(0.35, b - a, e - d); netLo(g, p.map(([u, v]) => [u - (a + b) / 2, v - (d + e) / 2]), 180, 150, s, song ? '#fff6e2' : n.muc ? '#ffd23a' : '#b9aabb', 16); } if (!song && n?.t > 0 && n.muc != null) chuTo(g, ['Chưa đúng', 'Tốt', 'Rất tốt', 'Tuyệt vời'][n.muc], 180, 50, n.muc ? '#ffd23a' : '#fff'); chu(q, !r ? 'Không thấy' : r.nam ? 'Đang nắm tay' : 'Hai tay rời nhau', !r ? 'đứng vào khung hình' : lo ? `vẽ ${TEN_HINH[lo]}` : '');
  },
  dang(q, g, dt, i) {
    const r = q.r, lo = loDang(); g.clearRect(0, 0, 360, 300); g.fillStyle = MAU[i]; g.fillRect(6, 6, 348, 288); g.fillStyle = 'rgb(30 20 50/.6)'; g.fillRect(6, 6, 348, 288); const k = r?.goc && lo?.dang ? chamDang(r.goc, lo.dang, { lat: lo.lat }) : null; if (r?.goc) nguoiQue(g, r.goc, 180, 158, 190, k?.muc ? '#ffd23a' : '#fff6e2', 13); if (k) chuTo(g, ['Chưa đúng', 'Tốt', 'Rất tốt', 'Tuyệt vời'][k.muc], 180, 40, k.muc ? '#ffd23a' : '#fff', 30); chu(q, !r ? 'Không thấy' : lo?.dang ? `${DANG[lo.dang].ten}${lo.lat ? ', đổi bên' : ''}` : 'Đang nhìn', !r ? 'đứng vào khung hình' : k && !k.muc && k.te != null ? `lệch nhất: ${TEN_KHUC[k.te]}` : '');
  },
  ve(q, g, dt, i) {
    const r = q.r, now = performance.now() / 1000, e = (q.nhay ??= { da: {}, no: null, dem: [0, 0, 0, 0], lien: 0, vet: [] }), l = hangMui(now), bai = st.bai; if (e.bai !== bai) Object.assign(e, { bai, da: {}, dem: [0, 0, 0, 0], lien: 0 });
    const ra = (m, muc) => { e.da[m.k] = muc; e.dem[muc]++; e.lien = muc === 3 ? e.lien + 1 : 0; no(e, NHIP[muc].ten, ['#ff9a8a', '#d9b3ff', '#8fd0ff', '#ffcf3a'][muc]); if (muc) e.nay = 1; };
    for (const v of (q.ve ?? []).splice(0)) { const m = l.filter((k) => e.da[k.k] == null).sort((a, b) => Math.abs(a.t - v.luc) - Math.abs(b.t - v.luc))[0]; e.chi = { goc: v.goc, t: 0.5 }; if (m && Math.abs(v.luc - m.t) <= NHIP[1].lech.vd) ra(m, lechGoc(v.goc, m.goc) <= 35 ? mucLech(v.luc - m.t, 'vd') : 0); } for (const m of l) if (e.da[m.k] == null && now > m.t + 0.6) ra(m, 0);
    e.nay = Math.max(0, (e.nay ?? 0) - dt * 4); g.clearRect(0, 0, 360, 300); g.fillStyle = '#26305e'; g.fillRect(0, 0, 360, 300); duongMui(g, l, now, { da: e.da, nay: e.nay, mau: MAU[i] });
    if (r?.nam) { e.vet.push([180 + r.x * 120, 214 - r.y * 120]); if (e.vet.length > 14) e.vet.shift(); g.lineCap = 'round'; e.vet.forEach(([x, y], k) => { if (!k) return; g.strokeStyle = `rgb(255 236 150/${k / 14})`; g.lineWidth = 3 + k * 0.8; g.beginPath(); g.moveTo(...e.vet[k - 1]); g.lineTo(x, y); g.stroke(); }); tron(g, ...e.vet.at(-1), 12, '#ffe58a'); } else e.vet = [];
    if (e.no && (e.no.t -= dt) > 0) chuTo(g, e.no.chu, 180, 44, e.no.mau); if (st.bai && r?.vong > 0.2) chuTo(g, `${Math.floor(r.vong)} vòng`, 180, 120, '#ffd23a', 44); const d = e.dem; chu(q, !r ? 'Không thấy' : !r.nam ? 'NẮM HAI TAY LẠI' : e.lien > 1 ? `Đúng liền ${e.lien} lần` : 'Vẽ theo mũi tên', !r ? 'đứng vào khung hình' : `tuyệt vời ${d[3]}, rất tốt ${d[2]}, tốt ${d[1]}, trượt ${d[0]}`);
  },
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
