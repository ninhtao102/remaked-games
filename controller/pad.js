import { WHO, OPT, face, nameOf } from '/shared/who.js';
import { sfx, voice, audioReady } from '/shared/audio.js';
import { SMALL, calm, floatText, paper, shake } from '/shared/fx.js';
import { HERO, WORLDS } from '/shared/roster.js';
import { icon } from '/shared/icons.js';
import { juice, boing } from '/shared/juice.js';
import { truc, nghieng } from './nghieng.js';
import { taoVuot } from './vuot.js';
import { taoBangVe } from './ve.js';
const $ = (s) => document.querySelector(s);
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* chế độ riêng tư */ } } };
const uid = () => [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('');
let id = store.get('padId'); if (!id) { id = uid(); store.set('padId', id); }
let animal = WHO.includes(store.get('animal')) ? store.get('animal') : WHO[Math.floor(Math.random() * WHO.length)];
let layout = { kind: 'stick', a: 'CHỌN', b: 'NHẢY' };
let motionOn = false, joined = false;
const st = { x: 0, y: 0, a: false, b: false, an: 0, bn: 0 };

/* Điện thoại chỉ kêu ở màn chọn, lúc vào phòng, mất và có lại kết nối. Đang chơi thì im, để màn hình lớn kêu. */
const say = (f) => { if (OPT['pad.sound'] === false) return; audioReady() ? f() : setTimeout(f, 130); }, rung = (ms) => { if (OPT['pad.buzz'] !== false) navigator.vibrate?.(ms); };

/* ---------- Chọn con vật ---------- */
$('#name').value = store.get('name') ?? '';
const POD = ['#7ccf5a', '#ffb52e', '#4db4ff', '#ff8fb0', '#5fd0c4', '#ff7a5a', '#ffd640', '#a98af0'];
function drawAnimals() {
  let i = 0; $('#animals').innerHTML = Object.entries(WORLDS).map(([w, l]) => { const list = WHO.filter((a) => HERO[a].world === w); return list.length ? `<h2>${l}</h2>${list.map((a) => `<button class="gb light" role="radio" aria-checked="${a === animal}" data-a="${a}" style="--k:${POD[i++ % 8]}"><span class="hop">${face(a)}</span>${nameOf(a)}<span class="tick">${icon('check')}</span></button>`).join('')}` : ''; }).join('');
}
$('#animals').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; animal = b.dataset.a; for (const q of $('#animals').querySelectorAll('button')) q.setAttribute('aria-checked', q === b); say(() => voice(animal)); rung(15); const h = b.querySelector('.mat'); if (SMALL && !calm()) h.animate([{ translate: '0 0' }, { translate: '0 -22%', scale: '.94 1.08' }, { translate: '0 0', scale: '1.1 .88' }, { translate: '0 0', scale: '1' }], { duration: 420, easing: 'ease-out' }); };
drawAnimals(); juice({ sfx: (n) => { if (!joined || !$('#join').hidden) say(() => sfx(n)); } });
$('#go').innerHTML = `${icon('play')}<span class="t">Vào chơi</span>`; $('#menu').innerHTML = icon('pause'); $('#motion').innerHTML = `${icon('motion')}Vận động`; $('#center').innerHTML = `${icon('center')}Cân lại`;
$('#base').insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 166 166" aria-hidden="true">${[0, 90, 180, 270].map((d) => `<path transform="rotate(${d} 83 83)" d="M83 9 L94 23 H72Z" fill="#fff" stroke="#2b2118" stroke-width="3" stroke-linejoin="round"/>`).join('')}<circle class="manh" cx="83" cy="83" r="78" pathLength="100"/></svg>`);
$('#go').onclick = () => {
  store.set('name', $('#name').value.trim()); store.set('animal', animal);
  say(() => sfx('join')); joined = true; $('#join').hidden = true; $('#pad').hidden = false;
  navigator.wakeLock?.request('screen').catch(() => {});
  connect();
};
$('#me').onclick = () => { $('#pad').hidden = true; $('#join').hidden = false; };

/* ---------- Đường truyền: WebSocket, hỏng thì chuyển POST + SSE ----------
   MANG: đang chơi qua Cloudflare (docs/16-dua-len-cloudflare.md). Tin gửi lên bị đếm theo ngày nên gửi 30 lần một giây thay vì 60, đứng yên thì chỉ gửi nhịp. */
const MANG = OPT.mang === true, CACH = MANG ? 33 : 15;
let link = null, fails = 0, linkNo = 0, cut = false;
const bar = (c) => { const h = $('#pad header'); h.classList.toggle('mat-noi', c === 'mat-noi'); h.classList.toggle('noi-lai', c === 'noi-lai'); };
const hello = () => ({ t: 'hello', id, name: $('#name').value || nameOf(animal), animal });
function connect() {
  const no = ++linkNo; link?.close(); link = null;
  $('#state').textContent = 'Đang nối…';
  fails >= 2 && !MANG ? viaSSE(no) : viaWS(no);
}
function lost(no) { if (no !== linkNo) return; link = null; $('#state').textContent = 'Mất kết nối, đang nối lại…'; if (!cut) { cut = true; bar('mat-noi'); say(() => sfx('lost')); } setTimeout(() => { if (no === linkNo) connect(); }, MANG ? Math.min(20000, 900 * 2 ** fails) : 900); if (MANG && fails === 2) fetch('/api/info').then((r) => { if (r.status === 401) location.reload(); }).catch(() => {}); /* hết hạn thẻ thì về màn nhập passcode */ }
function viaWS(no) {
  const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
  let opened = false;
  const giveUp = setTimeout(() => { if (!opened) ws.close(); }, 3000);
  ws.onopen = () => { if (no !== linkNo) { ws.close(); return; } opened = true; fails = 0; clearTimeout(giveUp); link = { send: (o) => ws.readyState === 1 && ws.send(JSON.stringify(o)), close: () => ws.close() }; link.send(hello()); };
  ws.onmessage = (e) => onMessage(JSON.parse(e.data));
  ws.onclose = () => { clearTimeout(giveUp); if (!opened) fails++; lost(no); };
}
function viaSSE(no) {
  const es = new EventSource('/api/events');
  let token = null, busy = false, queued = null;
  const post = async (o) => {
    if (busy && o.t === 'in') { queued = o; return; }
    if (o.t === 'in') busy = true;
    try { const r = await fetch('/api/in?token=' + token, { method: 'POST', body: JSON.stringify(o) }); if (r.status === 410) { es.close(); lost(no); } } catch { /* EventSource sẽ báo mất kết nối */ }
    if (o.t === 'in') { busy = false; if (queued) { const q = queued; queued = null; post(q); } }
  };
  es.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.t === 'token') { token = m.token; link = { send: post, close: () => es.close() }; post(hello()); } else onMessage(m);
  };
  es.onerror = () => { es.close(); fails = 0; lost(no); };
}
function onMessage(m) {
  if (m.t === 'welcome') {
    animal = m.animal; $('#me').innerHTML = face(animal); $('#me').append(m.name);
    if (cut) { cut = false; bar('noi-lai'); say(() => sfx('found')); setTimeout(() => cut || bar(''), 1100); }
    $('#state').textContent = ''; setLayout(m.layout); push(true);
  } else if (m.t === 'layout') setLayout(m.layout);
  else if (m.t === 'color') { $('#pad').style.setProperty('--me', `color-mix(in srgb,${m.color},#1c1020 14%)`); $('#pad').style.setProperty('--mau', m.color); }
  else if (m.t === 'ping') link?.send({ t: 'pong', k: m.k });
  else if (m.t === 'tim') layout.dao ? veDao(m) : layout.ban ? veBan(m) : layout.ve ? veBang(m) : layout.vuot ? veVuot(m) : layout.keo ? veKeo(m) : layout.nut ? veNut(m) : layout.vai ? veVai(m) : veTim(m);
  else if (m.t === 'buzz') { rung(m.ms); react(m); }
  else if (m.t === 'full') $('#state').textContent = 'Phòng đã đủ 8 bạn';
}
/** Màn hình lớn báo chuyện vừa xảy ra với bạn này. */
function react({ fx, text }) {
  if (!fx || !SMALL || $('#pad').hidden) return; const p = $('#pad'), x = innerWidth / 2, y = innerHeight * 0.52;
  if (fx === 'hit') { shake(p, 11); p.classList.remove('ha'); void p.offsetWidth; p.classList.add('ha'); setTimeout(() => p.classList.remove('ha'), 700); }
  else if (fx === 'point' && layout.ban) { floatText(innerWidth * 0.75, innerHeight * 0.3, text || '+1', '#ffd640', 1.7); nhayMuc(); }
  else if (fx === 'point') floatText(x, y, text || '+1', '#ffd640', 2.4);
  else if (fx === 'charm') floatText(x, y, text, '#8ff0c8', 1.5);
  else if (fx === 'win') { paper(); boing($('#me')); }
}
/** Trò nào có tim thì tay cầm hiện số chỗ ngồi và số tim còn lại (Baby Mango). */
const TIM = '<svg viewBox="0 0 48 46" aria-hidden="true"><path d="M24 43C2 28 3 5 15 4c5 0 8 4 9 8 1-4 4-8 9-8 12 1 13 24-9 39Z" stroke="#2b2118" stroke-width="4" stroke-linejoin="round"/></svg>';
let timCu = null;
function veTim({ so, con, loai }) {
  const e = $('#tim'); if (!layout.tim) return; if (!so) { $('#hint').textContent = 'Lượt sau tới bạn nhé'; return; } e.hidden = false; const mat = timCu != null && con < timCu; timCu = con; $('#so').textContent = so; e.dataset.so = so;
  const l = $('#mang'); if (l.children.length !== layout.tim) l.innerHTML = Array.from({ length: layout.tim }, () => `<i>${TIM}</i>`).join(''); [...l.children].forEach((q, i) => q.classList.toggle('het', i >= con)); e.classList.toggle('loai', loai);
  if (mat && !calm()) l.children[con]?.animate([{ scale: '1' }, { scale: '1.7', rotate: '14deg' }, { scale: '1' }], { duration: 420, easing: 'ease-out' }); $('#hint').textContent = loai ? 'Hết tim rồi! Gạt trái, phải để thả con vật bay ra trêu các bạn' : motionOn && layout.motion ? MOVES[layout.motion] : layout.hint ?? '';
}
/** Trò chỉ có một nút (bắn ná): nút tròn lớn vẽ cây thụt đúng màu mình, bấm xong thì xám tới lượt sau. */
const THUT = '<svg class="ico" viewBox="-46 -62 92 124" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="M0-52V14" stroke="#2b2118" stroke-width="17"/><path d="M0-52V14" stroke="#c4ced5" stroke-width="9"/><path d="M-2-52V12" stroke="#fff" stroke-width="2.5"/><path d="M-8 6Q-9 18-18 22-36 30-37 50 0 60 37 50 36 30 18 22 9 18 8 6Z" fill="var(--mau,#2a86d8)" stroke="#2b2118" stroke-width="6"/><path d="M-22 32Q-28 38-29 45" stroke="#fff" stroke-opacity=".75" stroke-width="5"/></g></svg>';
let khoa = false;
function veNut({ so, con }) {
  khoa = !con; $('#pad').classList.toggle('khoa', khoa); $('#tim').hidden = !so; if (so) { $('#so').textContent = so; $('#tim').dataset.so = so; }
  $('#hint').textContent = !so ? 'Lượt sau tới bạn nhé' : khoa ? 'Bấm rồi! Nhìn lên màn hình lớn nhé' : layout.hint ?? '';
}
/** Trò chia đội (Không sợ cay): đầu màn ghi vai của bạn này trên nền màu đội. con: vai nào trong `layout.vai`, loai: đội Hổ. */
function veVai({ so, con, loai }) {
  const e = $('#tim'), v = layout.vai[con]; e.hidden = !so || !v; if (e.hidden) { $('#hint').textContent = so ? '' : 'Lượt sau tới bạn nhé'; return; } $('#so').textContent = so; e.dataset.so = so; e.dataset.doi = loai ? 'ho' : 'rong'; $('#pad').classList.toggle('ngang', !!v.ngang);
  if ($('#mang').textContent !== v.ten) { $('#mang').innerHTML = '<span></span>'; $('#mang span').textContent = v.ten; } if ($('#hint').textContent !== v.hint) $('#hint').textContent = v.hint;
}
/** Trò hai ngón (Nhổ cột vàng): trái đẩy cần lên, phải giữ NẮM. con: 1 là còn đang kéo, 0 là nhổ được rồi. */
function veKeo({ so, con }) { $('#tim').hidden = !so; if (so) { $('#so').textContent = so; $('#tim').dataset.so = so; } const h = !so ? 'Lượt sau tới bạn nhé' : con ? layout.hint ?? '' : 'Nhổ được rồi! Cổ vũ các bạn nào'; if ($('#hint').textContent !== h) $('#hint').textContent = h; }
/** Trò có cần bên trái, một nút thật to bên phải (bắn sổ, giữ ngựa), giữa là số chỗ ngồi và điểm. con: 1 là đang trong trận, có `diem`. Bố cục có `lao` giây thì con 2 là vừa lao xong, nút tối đi rồi sáng dần lại. */
function veBan({ so, con, diem, loai }) { const e = $('#tim'); e.hidden = !so; $('#hint').textContent = so ? layout.hint ?? '' : 'Lượt sau tới bạn nhé'; if (!so) return; $('#so').textContent = so; e.dataset.so = so; $('#mang').textContent = con && diem != null ? diem.toLocaleString('vi-VN') : ''; if (layout.lao) { e.dataset.doi = loai ? 'ho' : 'rong'; if (con === 2) nguoi(layout.lao); } }
/** Trò bưng đào (Hội bàn đào): cần to bên trái, khay bên phải vẽ chồng đĩa đang bưng. con: 1 đang bưng, 2 đang tự chạy về, 0 chưa vào; diem: còn mấy đĩa. Đĩa rơi thì mờ đi, số nảy lên đỏ. */
const DIA = `<g stroke-linejoin="round"><path d="M-30 0H30Q24 13 12 14H-12Q-24 13-30 0Z" fill="#c0542a" stroke="#2b1a22" stroke-width="6"/><g fill="#ff9a7a" stroke="#2b1a22" stroke-width="5"><circle cx="-15" cy="-7" r="9"/><circle cx="15" cy="-7" r="9"/><circle cx="0" cy="-10" r="10.5"/></g><rect x="-31" y="-3" width="62" height="6" rx="3" fill="#f6bf3a"/></g>`;
let kCu = 0, caoCu = 0;
function veDao({ so, con, diem: k = 0 }) {
  const e = $('#khay'); $('#tim').hidden = e.hidden = !so; $('#hint').textContent = so ? layout.hint ?? '' : 'Lượt sau tới bạn nhé'; if (!so) return; $('#so').textContent = so; $('#tim').dataset.so = so;
  if (!e.firstChild) e.innerHTML = `<svg viewBox="-36 -230 72 248" aria-hidden="true">${Array.from({ length: layout.dao }, (_, i) => `<g transform="translate(0 ${-i * 18})">${DIA}</g>`).join('')}</svg><p><b></b><span>đĩa</span></p><em>Đang<br>quay về</em>`;
  e.classList.toggle('ve', con !== 1); if (con !== 1) { kCu = caoCu = 0; return; } const rot = k < kCu; if (k > kCu) caoCu = k; kCu = k; e.querySelector('b').textContent = k; e.querySelectorAll('svg>g').forEach((q, i) => { q.style.display = i < caoCu ? '' : 'none'; q.classList.toggle('mat', i >= k); });
  if (rot) { const b = e.querySelector('b'); b.animate([{ color: '#ff5a3a', scale: '1.45' }, { color: '#ff5a3a', scale: '1', offset: 0.6 }, { color: '#ffe27a' }], { duration: 420, easing: 'ease-out' }); if (!calm()) e.animate([{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '6px 0' }, { translate: '0 0' }], { duration: 200 }); }
}
/** Nút đang chờ: miếng tối quét hết một vòng đúng `giay` giây rồi nút nảy lên. */
function nguoi(giay) { const c = $('#a .cho circle'); c?.getAnimations().forEach((q) => q.cancel()); const q = c?.animate([{ strokeDashoffset: 0, opacity: 1 }, { strokeDashoffset: -100, opacity: 1 }], { duration: giay * 1000 }); if (q) q.onfinish = () => { if (!calm()) $('#a').animate([{ scale: '1' }, { scale: '1.07' }, { scale: '1' }], { duration: 220, easing: 'ease-out' }); }; }
/** Bắn trúng thì mực nháy quanh nút, vì iPhone không cho trang web rung. */
const VET = `<path d="M${Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2, r = i % 2 ? 60 : 70 + (i * 37 % 20); return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join('L')}Z" stroke-linejoin="round" stroke-width="24"/><circle cx="88" cy="-58" r="8"/><circle cx="-90" cy="50" r="10"/><circle cx="66" cy="84" r="6"/>`;
$('#vet').innerHTML = VET; function nhayMuc() { $('#vet').animate([{ opacity: 1, scale: '.86' }, { opacity: 1, scale: '1.08', offset: 0.35 }, { opacity: 0, scale: '1.12' }], { duration: 420, easing: 'ease-out' }); }
/** Trò nhảy (Nhảy bên bờ biển): hai ô, mỗi ngón cái vuốt một ô. Đầu màn ghi số chỗ ngồi và đội. */
function veVuot({ so, loai }) { const e = $('#tim'); e.hidden = !so; if (!so) { $('#hint').textContent = 'Lượt sau tới bạn nhé'; return; } $('#so').textContent = so; e.dataset.so = so; e.dataset.doi = loai ? 'ho' : 'rong'; const t = loai ? 'Đội Hổ' : 'Đội Rồng'; if ($('#mang').textContent !== t) { $('#mang').innerHTML = '<span></span>'; $('#mang span').textContent = t; } if (!nhacNgon) $('#hint').textContent = layout.hint ?? ''; }
let nhacNgon = 0; const vuot = taoVuot($('#vuot'), {
  gat: (goc, cach) => { st.v = (st.v ?? 0) + 1; st.g = Math.round(goc) % 360; st.vt = Math.round(cach); rung(12); push(true); },
  xoay: (vong) => { st.q = +vong.toFixed(2); push(false); },
  mot: () => { clearTimeout(nhacNgon); $('#hint').textContent = 'Vuốt cả hai ngón cùng lúc nhé'; nhacNgon = setTimeout(() => { nhacNgon = 0; if (layout.vuot) $('#hint').textContent = layout.hint ?? ''; }, 1800); },
});
/** Trò âm phủ: một ngón vẽ lên cả màn. con: 0 vẽ được, 1 đúng rồi, 2 chưa đúng. */
function veBang({ so, con }) { bang.bao(so, con); $('#hint').textContent = so ? '' : 'Lượt sau tới bạn nhé'; }
const bang = taoBangVe($('#ve'), { gui: (p, het, moi) => { if (moi) { st.n = (st.n ?? 0) + 1; rung(10); } st.p = p; st.h = het; push(het || !!moi); } });
let lastSent = '', lastAt = 0;
function push(force) {
  if (!link) return;
  const s = JSON.stringify([+st.x.toFixed(2), +st.y.toFixed(2), st.a, st.b, st.an, st.bn, st.v, st.q, st.n, st.h, st.p?.length]);
  const now = performance.now();
  if (!force && (s === lastSent ? now - lastAt < (MANG ? 5000 : 1000) : now - lastAt < CACH)) return;
  if (MANG && !force && s === lastSent) { lastAt = now; link.send({ t: 'nhip' }); return; }
  lastSent = s; lastAt = now; link.send({ t: 'in', ...st });
}
setInterval(() => joined && push(false), 16);

/* ---------- Nút và cần ---------- */
const LOOK = { 'NÉM': 'throw', 'LƯỚT': 'dash', 'CHỌN': 'check', 'LẠI': 'back', 'VÀO': 'enter', 'NHẢY': 'jump', 'DÙNG ĐỒ': 'gift', 'DRIFT': 'drift', 'XONG': 'check', 'BỪA': 'xucxac', 'TIẾP': 'play' }; // chữ lạ thì nút chỉ có chữ
const wave = (el) => { if (!matchMedia('(prefers-reduced-motion:reduce)').matches) el.querySelector('.wave')?.animate([{ scale: '.9', opacity: 0.9 }, { scale: '1.35', opacity: 0 }], { duration: 320, easing: 'ease-out' }); };
function setLayout(l) {
  layout = l;
  const pad = $('#pad');
  pad.classList.toggle('tap', l.kind === 'tap'); pad.classList.toggle('solo', l.kind === 'tap' && !l.b);
  for (const k of ['a', 'b']) { const e = $('#' + k), t = l[k] ?? ''; e.innerHTML = `${icon(LOOK[t])}<span class="t"></span><i class="wave"></i>`; e.querySelector('.t').textContent = t; e.hidden = !t; }
  if (l.lao) $('#a').insertAdjacentHTML('beforeend', '<svg class="cho" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="25" pathLength="100"/></svg>'); pad.classList.toggle('lao', !!l.lao); delete $('#tim').dataset.doi;
  khoa = false; pad.classList.remove('khoa'); pad.classList.toggle('nut', !!l.nut); if (l.nut) { $('#a').innerHTML = `${THUT}<i class="wave"></i>`; $('#a').setAttribute('aria-label', l.a); } else $('#a').removeAttribute('aria-label');
  pad.classList.toggle('mot', !!l.tim || !!l.vai); pad.classList.toggle('vai', !!l.vai); pad.classList.toggle('keo', !!l.keo); pad.classList.toggle('vuot', !!l.vuot); vuot.bat(!!l.vuot); if (l.vuot) { st.v ??= 0; st.g ??= 0; st.vt ??= 0; st.q ??= 0; } pad.classList.toggle('ve', !!l.ve); pad.classList.toggle('ban', !!l.ban); $('#vet').toggleAttribute('hidden', !l.ban); bang.bat(!!l.ve); if (l.ve) { st.n ??= 0; st.p = []; st.h = true; } else delete st.p; pad.classList.remove('ngang'); $('#mang').textContent = ''; $('#tim').hidden = true; timCu = null; pad.classList.toggle('dao', !!l.dao); $('#khay').hidden = true; $('#khay').innerHTML = ''; kCu = caoCu = 0; if (l.motion === 'tilt' || typeof neutral === 'object') neutral = null;
  release(); hint();
}
const MOVES = { tilt: 'Nghiêng máy về hướng nào thì lăn về hướng đó', steer: 'Nghiêng máy như vô lăng', swing: 'Vung tay để đánh', shake: 'Lắc thật nhanh', jump: 'Nhún người để nhảy' };
function hint() { $('#hint').textContent = motionOn && layout.motion ? `${MOVES[layout.motion]}. Cầm chắc máy nhé!` : layout.hint ?? ''; }
function release() { vuot.tha(); bang.tha(); st.a = st.b = false; st.x = st.y = 0; stickId = null; $('#a').classList.remove('on'); $('#b').classList.remove('on'); $('#knob').style.transform = ''; aim(0, 0); push(true); }
/** Mũi tên quanh cần gạt sáng theo hướng đang đẩy. */
function aim(x, y) { const k = Math.hypot(x, y) < 0.35 ? -1 : ((Math.round(Math.atan2(x, y) / (Math.PI / 2)) % 4) + 4) % 4; if (k !== aim.k) { aim.k = k; document.querySelectorAll('#base path').forEach((e, i) => e.classList.toggle('sang', i === k)); } if (layout.dao) { const r = Math.min(1, Math.hypot(x, y)), c = $('#base .manh'); c.style.strokeDashoffset = 102 - r * 102; c.style.opacity = r > 0.06 ? 1 : 0; c.classList.toggle('het', r > 0.8); } }
function press(k, on) {
  if (st[k] === on || (on && khoa)) return;
  st[k] = on; if (on) { st[k + 'n']++; rung(12); wave($('#' + k)); }
  $('#' + k).classList.toggle('on', on); push(true);
}
for (const k of ['a', 'b']) {
  const el = $('#' + k);
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.setPointerCapture(e.pointerId); press(k, true); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(ev, () => press(k, false));
}
let stickId = null, ox = 0, oy = 0;
const zone = $('#stick'), base = $('#base'), knob = $('#knob');
zone.addEventListener('pointerdown', (e) => {
  e.preventDefault(); if (stickId != null) return;
  stickId = e.pointerId; zone.setPointerCapture(stickId);
  const r = zone.getBoundingClientRect(); ox = e.clientX; oy = e.clientY;
  base.style.left = ox - r.left + 'px'; base.style.top = oy - r.top + 'px';
});
zone.addEventListener('pointermove', (e) => {
  if (e.pointerId !== stickId) return;
  let dx = e.clientX - ox, dy = e.clientY - oy; const d = Math.hypot(dx, dy), R = layout.dao ? 78 : 56; // trò bưng đào cần gạt nhẹ được nên cần đi xa hơn
  if (d > R) { dx *= R / d; dy *= R / d; }
  knob.style.transform = `translate(${dx / R * 56}px,${dy / R * 56}px)`; st.x = dx / R; st.y = -dy / R; aim(st.x, st.y); push(false);
});
const end = (e) => { if (e.pointerId !== stickId) return; stickId = null; st.x = st.y = 0; knob.style.transform = ''; base.style.left = base.style.top = ''; aim(0, 0); push(true); };
zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
$('#menu').onclick = () => link?.send({ t: 'menu' });
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) release(); else if (joined) { navigator.wakeLock?.request('screen').catch(() => {}); if (!link) connect(); } });

/* ---------- Vận động ---------- */
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let neutral = null, angle = 0, gAvg = 9.8, quiet = 0, flip = false;
$('#motion').onclick = async () => {
  if (motionOn) { motionOn = false; removeEventListener('devicemotion', onMotion); $('#motion').classList.remove('on'); $('#center').hidden = true; st.x = st.y = 0; hint(); push(true); return; }
  if (!window.isSecureContext) {
    const info = await (await fetch('/api/info')).json();
    if (info.https && confirm('Chế độ vận động cần mở trang bảo mật. Điện thoại sẽ cảnh báo một lần, bạn chọn "Tiếp tục" nhé.')) location.href = info.https;
    return;
  }
  if (typeof DeviceMotionEvent === 'undefined') { $('#state').textContent = 'Máy này không có cảm biến'; return; }
  if (DeviceMotionEvent.requestPermission && await DeviceMotionEvent.requestPermission().catch(() => 'denied') !== 'granted') { $('#state').textContent = 'Chưa được phép dùng cảm biến'; return; }
  motionOn = true; neutral = null; addEventListener('devicemotion', onMotion);
  $('#motion').classList.add('on'); $('#center').hidden = false; hint();
};
$('#center').onclick = () => { neutral = null; };
function onMotion(e) {
  const g = e.accelerationIncludingGravity; if (!g || g.x == null) return;
  const total = Math.hypot(g.x, g.y, g.z);
  gAvg += (total - gAvg) * 0.05;
  const l = e.acceleration, force = l && l.x != null ? Math.hypot(l.x, l.y, l.z) : Math.abs(total - gAvg);
  const now = performance.now();
  if (layout.motion === 'steer' && Math.hypot(g.x, g.y) > 3) {
    // Góc của trọng lực trong mặt phẳng màn hình. Dùng hiệu số nên iPhone và Android cho cùng chiều.
    const raw = Math.atan2(g.y, g.x); if (neutral == null) { neutral = raw; angle = 0; }
    let d = raw - neutral; d = Math.atan2(Math.sin(d), Math.cos(d)); angle += (d - angle) * 0.35;
    if (stickId == null) st.x = Math.max(-1, Math.min(1, angle / 0.6));
  }
  if (layout.motion === 'tilt') { const q = truc(g, screen.orientation?.angle ?? window.orientation ?? 0, IOS); neutral ??= q; if (stickId == null && typeof neutral === 'object') { const s = nghieng(q, neutral); st.x += (s.x - st.x) * 0.4; st.y += (s.y - st.y) * 0.4; } }
  const pulse = (k) => { st[k] = true; st[k + 'n']++; push(true); setTimeout(() => { st[k] = false; push(true); }, 70); };
  if (layout.motion === 'swing' && force > 15 && now > quiet) { quiet = now + 380; pulse('a'); }
  if (layout.motion === 'jump' && force > 10 && now > quiet) { quiet = now + 500; pulse('a'); }
  if (layout.motion === 'shake' && force > 9 && now > quiet) { quiet = now + 120; flip = !flip; pulse(flip || !layout.b ? 'a' : 'b'); }
}
