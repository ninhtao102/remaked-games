// Trang thử tay cầm, dùng chung cho sảnh và web admin (docs/13-thu-tay-cam.md).
import { icon } from './icons.js';
import { BUTTONS, IDS, JoyCon, NINTENDO, PLAIN, gamePad, kindOf, splitPad } from './joycon.js';

const TEN = { L: 'Bên trái', R: 'Bên phải' };
const NHAN = { up: 'Lên', down: 'Xuống', left: 'Trái', right: 'Phải', l: 'L', zl: 'ZL', r: 'R', zr: 'ZR', minus: 'Trừ', plus: 'Cộng', stick: 'Ấn cần', capture: 'Chụp', home: 'Home', sl: 'SL', sr: 'SR', a: 'A', b: 'B', x: 'X', y: 'Y' };
const KHAC = ['A', 'B', 'X', 'Y', 'L1', 'R1', 'L2', 'R2', 'Chọn', 'Start', 'Cần trái', 'Cần phải', 'Lên', 'Xuống', 'Trái', 'Phải'];
/** Máy Mac có thể giữ riêng hai nút này, nên không bấm được cũng không tính là hỏng. */
const FREE = new Set(['home', 'capture']);
const need = (side) => (BUTTONS[side] ?? Object.keys(PLAIN)).filter((b) => !FREE.has(b));
const PRO = { 0: 'B', 1: 'A', 2: 'Y', 3: 'X' }; // Nintendo đặt A, B và X, Y ngược với Xbox
const label = (side, b, pro) => (side ? NHAN[b] : (pro && PRO[b]) || KHAC[b]);
export const MOC = { yen: 0.12, troi: 0.18, het: 0.75, ket: 15000, vung: 2.5, nghieng: 45, gapOk: 100, gapBad: 250, linkMs: 60000, moto: 15000 };

/** Sổ ghi kết quả của một bên. side: 'L', 'R', hoặc null với tay cầm loại khác. */
export const blank = (side) => ({ side, seen: new Set(), held: new Map(), stuck: null, broken: false, dirs: [new Set(), new Set()], rest: null, rumble: null, swing: 0, tilt: 0, ref: null, moved: 0, last: '', hidAt: 0 });
/** Ghi thêm một lần đọc. sticks: [[x, y], …] */
export function feed(r, pressed, sticks, t) {
  for (const b of pressed) { r.seen.add(b); if (!r.held.has(b)) r.held.set(b, t); } r.stuck = null;
  for (const [b, at] of r.held) if (!pressed.has(b)) r.held.delete(b); else if (t - at > MOC.ket) r.stuck = b;
  sticks.forEach(([x, y], i) => { if (Math.hypot(x, y) >= MOC.het) r.dirs[i].add((Math.round(Math.atan2(y, x) / (Math.PI / 4)) + 8) % 8); });
}
/** Ghi cảm biến: vung là lực vượt xa sức nặng, nghiêng là góc so với lúc bắt đầu. */
export function feedMotion(r, list) {
  for (const { acc, gyro } of list) {
    const k = acc.concat(gyro).join(); if (k !== r.last) { r.last = k; r.moved++; } const g = Math.hypot(...acc); if (g > r.swing) r.swing = g; if (g < 0.85 || g > 1.15 || Math.hypot(...gyro) > 60) continue;
    const v = acc.map((n) => n / g); r.ref ??= v; r.tilt = Math.max(r.tilt, Math.acos(Math.max(-1, Math.min(1, v[0] * r.ref[0] + v[1] * r.ref[1] + v[2] * r.ref[2]))) * 180 / Math.PI);
  }
}
/** Chấm từng mục. s: dat, tam, loi, cho (chưa thử xong), khong (cách đọc này không có). info: { name, pro, hid, link, now, on, count } */
export function grade(r, info) {
  const { side } = r, l = need(side), miss = l.filter((b) => !r.seen.has(b)), sticks = info.count ?? 1, dirs = r.dirs.slice(0, sticks).reduce((n, d) => n + d.size, 0), pc = (v) => `${Math.round(v * 100)}%`, out = [];
  const add = (k, name, s, text) => out.push({ k, name, s, text });
  if (side) add('ten', 'Nhận đúng tên', info.name ? 'dat' : 'cho', info.name || 'Chưa thấy tay cầm'); else add('ten', 'Tên máy báo', info.pro ? 'loi' : 'dat', info.pro ? 'Pro Controller, không phải Joy-Con' : info.name);
  add('nut', 'Đủ nút', r.broken || r.stuck ? 'loi' : miss.length ? 'cho' : 'dat', r.stuck ? `Nút ${label(side, r.stuck, info.pro)} bị kẹt` : r.broken ? `Không ăn: ${miss.map((b) => label(side, b, info.pro)).join(', ') || 'anh báo hỏng'}` : miss.length ? `Còn ${miss.length}: ${miss.map((b) => label(side, b, info.pro)).join(', ')}` : `Đủ ${l.length} nút`);
  add('yen', 'Cần đứng yên', !r.rest ? 'cho' : r.rest.dev >= MOC.troi ? 'loi' : r.rest.dev >= MOC.yen ? 'tam' : 'dat', !r.rest ? 'Bấm Đo rồi buông tay khỏi cần 3 giây' : r.rest.dev >= MOC.troi ? `Trôi ${pc(r.rest.dev)}, nhân vật sẽ tự đi` : `Lệch ${pc(r.rest.dev)}${r.rest.dev >= MOC.yen ? ', hơi nhiều nhưng dùng được' : ''}`);
  add('huong', 'Cần đủ hướng', dirs >= 8 * sticks ? 'dat' : 'cho', dirs >= 8 * sticks ? 'Đủ 8 hướng' : `Xoay cần hết cỡ một vòng, được ${dirs}/${8 * sticks}`);
  add('rung', 'Rung', r.rumble === true ? 'dat' : r.rumble === false ? 'loi' : 'cho', r.rumble === true ? 'Có rung' : r.rumble === false ? 'Không rung' : 'Bấm Rung thử rồi trả lời');
  if (!side) return out;
  if (!info.hid) { add('cam', 'Cảm biến', 'khong', 'Cần đọc riêng bên này'); add('noi', 'Kết nối đều', 'khong', 'Cần đọc riêng bên này'); return out; }
  const vung = r.swing >= MOC.vung, ng = r.tilt >= MOC.nghieng, dead = r.moved < 5 && info.on && info.now - r.hidAt > MOC.moto;
  add('cam', 'Cảm biến', vung && ng ? 'dat' : dead ? 'loi' : 'cho', dead ? 'Không có số nào gửi về' : vung && ng ? 'Biết vung và nghiêng' : [!vung && 'vung mạnh một cái', !ng && 'nghiêng hẳn tay cầm'].filter(Boolean).join(', ').replace(/^./, (c) => c.toUpperCase()));
  const { ms, gap } = info.link; add('noi', 'Kết nối đều', gap > MOC.gapBad ? 'loi' : ms < MOC.linkMs ? 'cho' : gap >= MOC.gapOk ? 'tam' : 'dat', gap > MOC.gapBad ? `Có lúc khựng ${Math.round(gap)} ms` : ms < MOC.linkMs ? `Đang theo dõi, ${Math.floor(ms / 1000)}/60 giây` : `Khựng lâu nhất ${Math.round(gap)} ms`);
  return out;
}
/** Dòng kết luận của một bên. */
export function verdict(list) {
  const bad = list.filter((i) => i.s === 'loi'), left = list.filter((i) => i.s === 'cho' || i.s === 'khong').length;
  if (bad.length) return { s: 'loi', text: `Nên đổi trả: ${bad.map((i) => i.name.toLowerCase()).join(', ')}` };
  return left ? { s: 'cho', text: `Còn ${left} mục chưa thử` } : { s: 'dat', text: list.some((i) => i.s === 'tam') ? 'Giữ được, có mục hơi yếu' : 'Giữ được' };
}

/* ---------- Hình ---------- */
const INK = '#2b2118', W = `stroke="${INK}" stroke-width="4" stroke-linejoin="round"`;
const nut = (b, body, x, y, t = '', size = 15) => `<g class="n${FREE.has(b) ? ' tudo' : ''}" data-b="${b}">${body}${t ? `<text x="${x}" y="${y + size * 0.36}" font-size="${size}">${t}</text>` : ''}</g>`;
const tron = (b, x, y, r, t, size) => nut(b, `<circle cx="${x}" cy="${y}" r="${r}"/>`, x, y, t, size);
const hop = (b, x, y, w, h, r, t, size, dx = 0, dy = 0) => nut(b, `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`, x + w / 2 + dx, y + h / 2 + dy, t, size); // dx, dy: dời chữ ra khỏi phần bị thân che
const mui = (b, x, y, a) => nut(b, `<circle cx="${x}" cy="${y}" r="16"/><path class="mui" transform="rotate(${a} ${x} ${y})" d="M${x} ${y - 8} L${x + 7} ${y + 5} H${x - 7}Z"/>`, x, y);
const can = (i, b, x, y) => `<circle cx="${x}" cy="${y}" r="37" class="o"/><g class="can" data-s="${i}">${nut(b, `<circle cx="${x}" cy="${y}" r="24"/>`, x, y)}</g>`;
function hinh(side, pro) {
  if (side === 'L') return `<svg viewBox="0 -8 190 394" role="img" aria-label="Hình tay cầm bên trái">${hop('zl', 34, -4, 104, 34, 12, 'ZL', 17, 0, -3)}${hop('l', 24, 26, 126, 40, 13, 'L', 17, 0, -7)}${hop('sl', 144, 106, 38, 62, 9, 'SL', 14, 5)}${hop('sr', 144, 252, 38, 62, 9, 'SR', 14, 5)}<path class="than" d="M152 52 H78 Q16 52 16 118 V314 Q16 380 78 380 H152Z" ${W}/>${hop('minus', 110, 66, 32, 17, 5, '')}<path d="M118 74.500 H134" stroke="#fff" stroke-width="4"/>${can(0, 'stick', 84, 132)}${mui('up', 84, 208, 0)}${mui('right', 117, 241, 90)}${mui('down', 84, 274, 180)}${mui('left', 51, 241, 270)}${hop('capture', 100, 318, 26, 26, 5, '')}</svg>`;
  if (side === 'R') return `<svg viewBox="0 -8 190 394" role="img" aria-label="Hình tay cầm bên phải">${hop('zr', 52, -4, 104, 34, 12, 'ZR', 17, 0, -3)}${hop('r', 40, 26, 126, 40, 13, 'R', 17, 0, -7)}${hop('sr', 8, 106, 38, 62, 9, 'SR', 14, -5)}${hop('sl', 8, 252, 38, 62, 9, 'SL', 14, -5)}<path class="than" d="M38 52 H112 Q174 52 174 118 V314 Q174 380 112 380 H38Z" ${W}/>${hop('plus', 48, 62, 28, 28, 8, '')}<path d="M55 76 H69 M62 69 V83" stroke="#fff" stroke-width="4"/>${tron('x', 106, 99, 16, 'X')}${tron('a', 139, 132, 16, 'A')}${tron('b', 106, 165, 16, 'B')}${tron('y', 73, 132, 16, 'Y')}${can(0, 'stick', 106, 241)}${tron('home', 77, 331, 15, 'H')}</svg>`;
  const t = (i, x, y, r = 17) => tron(i, x, y, r, label(null, i, pro), 12);
  return `<svg viewBox="0 -8 440 304" role="img" aria-label="Hình tay cầm">${hop(6, 62, -4, 92, 34, 11, 'L2', 15, 0, -2)}${hop(4, 50, 26, 116, 38, 12, 'L1', 15, 0, -6)}${hop(7, 286, -4, 92, 34, 11, 'R2', 15, 0, -2)}${hop(5, 274, 26, 116, 38, 12, 'R1', 15, 0, -6)}<path class="than" d="M110 50 H330 Q414 50 424 170 Q434 286 372 288 Q340 288 306 236 H134 Q100 288 68 288 Q6 286 16 170 Q26 50 110 50Z" ${W}/>${hop(8, 168, 76, 46, 22, 8, 'Chọn', 12)}${hop(9, 226, 76, 46, 22, 8, 'Start', 12)}${can(0, 10, 98, 118)}${can(1, 11, 270, 186)}${mui(12, 168, 152, 0)}${mui(15, 198, 182, 90)}${mui(13, 168, 212, 180)}${mui(14, 138, 182, 270)}${t(3, 342, 88)}${t(1, 376, 122)}${t(0, 342, 156)}${t(2, 308, 122)}</svg>`;
}
const DAU = { dat: 'check', tam: 'check', loi: 'fix', cho: '', khong: '' }, NOI = { dat: 'Đạt', tam: 'Tạm được', loi: 'Lỗi', cho: 'Chưa thử', khong: 'Chưa đọc được' };
const set = (e, k, v) => { if (e[k] !== v) e[k] = v; };

/* Kết quả và tay cầm đã cho phép giữ tới khi tải lại trang. */
const book = new Map(), cons = new Map();
const rec = (id, side) => { if (!book.has(id)) book.set(id, blank(side)); return book.get(id); };
let live = false, note = '';
async function attach(device) {
  const side = IDS[device.productId]; if (!side || device.vendorId !== NINTENDO) return; const old = cons.get(side); if (old?.online && old.device !== device) return;
  const j = old?.device === device ? old : new JoyCon(device); cons.set(side, j);
  j.onState = (s) => { const r = rec(side, side), t = performance.now(); feed(r, s.pressed, [[s.x, s.y]], t); feedMotion(r, s.motion); if (r.meas) r.meas.dev = Math.max(r.meas.dev, Math.hypot(s.x, s.y)); };
  try { await j.open(); rec(side, side).hidAt = performance.now(); note = ''; if (!live) await j.close(); } catch { j.lost(); note = `Không mở được ${TEN[side].toLowerCase()}. Tắt tay cầm, bật lại rồi bấm Đọc riêng lần nữa.`; }
}

/** Vẽ trang thử vào một ô. Trả về hàm dọn dẹp. */
export function mountPadTest(root) {
  live = true; const hid = navigator.hid, box = document.createElement('div'); box.className = 'thu'; root.append(box);
  box.innerHTML = `<div class="buoc"><ol><li>Giữ nút tròn nhỏ giữa <b>SL</b> và <b>SR</b> tới khi dãy đèn chạy.</li><li>Máy Mac: Cài đặt hệ thống, Bluetooth, nối <b>Joy-Con (L)</b> rồi <b>Joy-Con (R)</b>.</li><li>Về trang này, bấm một nút bất kỳ trên mỗi bên.</li></ol></div><p class="game" role="status"></p><p class="bao" role="alert"></p><div class="ben"></div>`;
  const $ = (q) => box.querySelector(q), cards = new Map(); let raf = 0;
  const actuator = (g) => g?.vibrationActuator;
  /** Gom mọi nguồn thành danh sách các bên đang có. */
  function sources() {
    const l = new Map([['L', { side: 'L' }], ['R', { side: 'R' }]]), other = []; let pairs = 0;
    for (const g of navigator.getGamepads?.() ?? []) {
      if (!g?.connected) continue; const k = kindOf(g.id); if (k === 'LR') pairs++;
      for (const p of splitPad(g)) { if (p.side) { const s = l.get(p.side); if (!s.gp) { s.gp = g; s.read = p; s.name = `Joy-Con (${p.side})`; } } else other.push([`gp:${g.index}`, { side: null, gp: g, read: p, name: g.id.replace(/\s*\((STANDARD GAMEPAD|Vendor).*$/i, '') || 'Tay cầm', pro: p.pro, count: 2 }]); }
    }
    for (const [side, j] of cons) if (j.online) { const s = l.get(side); s.con = j; s.name = j.name; }
    if (other.length && !pairs && !l.get('L').name && !l.get('R').name) l.clear(); for (const [k, v] of other) l.set(k, v); return { l, pairs };
  }
  function card(id, side, pro) {
    const e = document.createElement('section'); e.className = `mot ${side ?? 'khac'}`; e.innerHTML = `<header><h2>${side ? TEN[side] : 'Tay cầm khác'}</h2><span class="pin"></span><button class="gb sm light" data-act="lai">${icon('retry')}<span>Làm lại</span></button></header><div class="than2"><div class="hinh">${hinh(side, pro)}</div><ul></ul></div><footer><p class="ket"></p>${side ? `<button class="gb sm" data-act="hid" style="--c:var(--lam)">${icon('check')}<span>Đọc riêng ${TEN[side].toLowerCase()}</span></button>` : ''}</footer>`;
    const c = { e, id, side, rows: new Map(), ul: e.querySelector('ul'), n: new Map([...e.querySelectorAll('.n')].map((g) => [g.dataset.b, g])), can: [...e.querySelectorAll('.can')] };
    e.onclick = (ev) => { const b = ev.target.closest('[data-act]'); if (b) act(c, b.dataset.act); }; $('.ben').append(e); cards.set(id, c); return c;
  }
  const NUT = { nut: '<button class="gb sm light" data-act="hong">Có nút hỏng</button>', yen: '<button class="gb sm yel" data-act="do">Đo</button>', rung: '<button class="gb sm yel" data-act="rung">Rung thử</button><span class="hoi" hidden><button class="gb sm" style="--c:var(--la)" data-act="co">Có rung</button><button class="gb sm" data-act="ko">Không</button></span>', noi: '<button class="gb sm light" data-act="noi">Đo lại</button>' };
  function row(c, i) {
    let r = c.rows.get(i.k); if (!r) { const li = document.createElement('li'); li.innerHTML = `<i class="dau"></i><div><strong>${i.name}</strong><span class="chu"></span></div><div class="viec">${NUT[i.k] ?? ''}</div>`; c.ul.append(li); r = { li, dau: li.querySelector('.dau'), chu: li.querySelector('.chu') }; c.rows.set(i.k, r); }
    if (r.s !== i.s) { r.s = i.s; r.li.className = i.s; r.dau.innerHTML = DAU[i.s] ? icon(DAU[i.s]) : ''; r.dau.setAttribute('aria-label', NOI[i.s]); r.dau.setAttribute('role', 'img'); } set(r.chu, 'textContent', i.text);
  }
  async function act(c, what) {
    note = '';
    const r = rec(c.id, c.side), src = sources().l.get(c.id), j = src?.con;
    if (what === 'lai') { book.set(c.id, { ...blank(c.side), hidAt: performance.now() }); j?.resetLink(); c.asked = false; }
    if (what === 'hong') r.broken = !r.broken;
    if (what === 'noi') j?.resetLink();
    if (what === 'do' && src?.name) { r.rest = null; r.meas = { t: performance.now(), dev: 0 }; }
    if (what === 'co' || what === 'ko') { r.rumble = what === 'co'; c.asked = false; }
    if (what === 'rung' && src?.name) { r.rumble = null; c.asked = true; try { if (j) await j.rumble(700, 0.7); else if (actuator(src.gp)) await actuator(src.gp).playEffect('dual-rumble', { duration: 700, strongMagnitude: 0.8, weakMagnitude: 0.8 }); else r.rumble = false; } catch { note = 'Chưa gửi được lệnh rung. Bấm một nút trên tay cầm rồi thử lại.'; } }
    if (what === 'hid') { try { const id = Number(Object.keys(IDS).find((k) => IDS[k] === c.side)), [d] = await hid.requestDevice({ filters: [{ vendorId: NINTENDO, productId: id }] }); if (d) await attach(d); else note = `Chưa chọn tay cầm nào. Nếu bảng của Chrome trống thì ${TEN[c.side].toLowerCase()} chưa nối Bluetooth.`; } catch { note = 'Chrome chưa cho đọc tay cầm. Bấm lại rồi chọn tay cầm trong bảng.'; } }
  }
  function frame() {
    raf = requestAnimationFrame(frame); const t = performance.now(), { l, pairs } = sources();
    for (const [id, c] of cards) if (!l.has(id)) { c.e.remove(); cards.delete(id); }
    for (const [id, s] of l) {
      const c = cards.get(id) ?? card(id, s.side, s.pro), r = rec(id, s.side), st = s.con?.state, now = s.con ? st : s.read, pressed = now?.pressed ?? new Set(), sticks = now ? [[now.x, now.y], ...(s.count === 2 ? [[now.x2, now.y2]] : [])] : [];
      if (now && !s.con) { feed(r, pressed, sticks, t); if (r.meas) r.meas.dev = Math.max(r.meas.dev, ...sticks.map((v) => Math.hypot(...v))); }
      if (r.meas && !now) r.meas = null; if (r.meas && t - r.meas.t > 4000) { r.rest = { dev: r.meas.dev }; r.meas = null; } else if (r.meas && t - r.meas.t < 1000) r.meas.dev = 0; // giây đầu để kịp buông tay
      for (const [b, g] of c.n) { g.classList.toggle('an', pressed.has(b)); g.classList.toggle('roi', r.seen.has(b)); }
      c.can.forEach((g, i) => { const [x, y] = sticks[i] ?? [0, 0], k = Math.max(1, Math.hypot(x, y)); g.setAttribute('transform', `translate(${(x / k * 15).toFixed(1)} ${(-y / k * 15).toFixed(1)})`); });
      const g = grade(r, { name: s.name, pro: s.pro, hid: !!s.con, link: s.con?.link, now: t, on: !!s.con, count: s.count }); if (r.meas) g.find((i) => i.k === 'yen').text = t - r.meas.t < 1000 ? 'Buông tay khỏi cần' : `Đang đo, còn ${Math.ceil((4000 - t + r.meas.t) / 1000)} giây`;
      g.forEach((i) => row(c, i)); for (const [k, o] of c.rows) if (!g.some((i) => i.k === k)) { o.li.remove(); c.rows.delete(k); }
      const v = verdict(g), kq = c.e.querySelector('.ket'); set(kq, 'textContent', s.name ? v.text : r.seen.size ? 'Mất kết nối' : 'Chưa nối'); set(kq, 'className', `ket ${s.name ? v.s : 'cho'}`); c.e.classList.toggle('vang', !s.name);
      const off = !s.name; for (const b of c.e.querySelectorAll('.viec button')) b.disabled = off || (b.dataset.act === 'noi' && !s.con); c.e.querySelector('.hoi').hidden = !c.asked;
      const hong = c.e.querySelector('[data-act=hong]'); hong.hidden = !r.broken && g.find((i) => i.k === 'nut').s === 'dat'; set(hong, 'textContent', r.broken ? 'Bỏ báo hỏng' : 'Có nút hỏng');
      const h = c.e.querySelector('[data-act=hid]'); if (h) { h.hidden = !!s.con; h.disabled = !hid; } set(c.e.querySelector('.pin'), 'textContent', st ? `Pin ${['cạn', 'yếu', 'vừa', 'khá', 'đầy'][st.battery]}${st.charging ? ', đang sạc' : ''}` : '');
    }
    const pads = [...(navigator.getGamepads?.() ?? [])].filter((g) => g?.connected), one = (g) => { const q = gamePad(g), w = [Math.abs(q.x) > 0.55 && (q.x > 0 ? 'phải' : 'trái'), Math.abs(q.y) > 0.55 && (q.y > 0 ? 'lên' : 'xuống'), q.a && 'A', q.b && 'B', q.start && 'Dừng'].filter(Boolean); return w.join(' + ') || 'đang đứng yên'; };
    set($('.game'), 'textContent', pads.length ? `Game đang thấy ${pads.length} người chơi từ tay cầm. ${pads.map((g, i) => `Người ${i + 1}: ${one(g)}`).join('. ')}.` : 'Game chưa thấy tay cầm nào. Bấm một nút trên tay cầm.');
    $('.buoc').hidden = [...l.values()].some((s) => s.name);
    set($('.bao'), 'textContent', note || (!isSecureContext ? 'Muốn thử tay cầm thì mở trang bằng localhost trên máy đang nối tay cầm.' : !hid ? 'Trình duyệt này chỉ đọc được nút, cần và rung. Muốn kiểm cảm biến và kết nối thì mở bằng Chrome.' : pairs > 1 ? `Đang nối ${pairs} cặp. Trang này thử cặp đầu tiên, muốn thử cặp khác thì tắt cặp này.` : ''));
  }
  const plug = (e) => attach(e.device), unplug = (e) => { for (const j of cons.values()) if (j.device === e.device) j.lost(); };
  hid?.addEventListener('connect', plug); hid?.addEventListener('disconnect', unplug); hid?.getDevices().then((l) => { if (live) l.forEach(attach); }).catch(() => {}); frame();
  return () => { live = false; note = ''; cancelAnimationFrame(raf); hid?.removeEventListener('connect', plug); hid?.removeEventListener('disconnect', unplug); for (const j of cons.values()) j.close(); for (const r of book.values()) r.meas = null; box.remove(); };
}
