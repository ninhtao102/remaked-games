import { createStage, rand, damp, Puffs, Rings, toScreen, wrapAngle } from '/shared/stage.js';
import { makeHero } from '/shared/art/heroes.js';
import { free } from '/shared/art/ve.js';
import { GATES, buildHub, lightHub, hubCamera, animateHub } from '/shared/art/hub.js';
import { OPT, ART, face, versionOf } from '/shared/who.js';
import { Input } from '/shared/input.js';
import { music, sfx, voice, ambient, toggleMute, isMuted, audioOn } from '/shared/audio.js';
import { SMALL, calm, iris } from '/shared/fx.js';
import { icon } from '/shared/icons.js';
import { juice, spark } from '/shared/juice.js';
import { esc, UI } from '/shared/ui.js';
import * as S from '/shared/season.js';
import { CAU, im, noi } from '/shared/doc.js';
import { taoLaiSan } from '/shared/van-dong/lai-san.js';
import { camDaChon, loiCamera } from '/shared/van-dong/van-dong.js';

const $ = (s) => document.querySelector(s);
const ALL_GAMES = [
  { id: 'em-be-xoai', name: 'Baby Mango', text: 'New World Adventure', num: '1–4 bạn' },
  { id: 'non-bay', name: 'Nón Bay', text: 'Ném nón vèo vèo, né cho khéo', num: '1–8 bạn' },
  { id: 'xich-lo', name: 'Xích Lô Thần Tốc', text: 'Đua xích lô, drift tóe lửa', num: '1–4 bạn' },
].map((g, i) => ({ ...GATES[i], ...g }));
const GAMES = ALL_GAMES.filter((g) => OPT['game.' + g.id] !== false);
const input = new Input(), stage = createStage({ fov: 38 }), { scene, camera, sun, hemi } = stage;
const now = () => new Date();
const pre = (k) => (OPT[k] && OPT[k] !== 'auto' ? OPT[k] : null);
const force = { phase: pre('hub.phase'), season: pre('hub.season'), weather: pre('hub.weather') };
let live = null, world = null, near = null, playing = false;

const puffs = new Puffs(400), rings = new Rings(14, SMALL); scene.add(puffs, rings);

/* ---------- Dựng cảnh ---------- */
/* Bản hình nào chạy: ?v= (để thử) > cấu hình ở admin > tự chọn theo sức máy. Chỉ lấy trong các bản đã duyệt. */
const OKV = ART.hub.dao?.length ? ART.hub.dao : [1], near3 = (v) => OKV.filter((k) => k <= v).at(-1) ?? OKV[0], AUTO = !OPT['hub.v'] || OPT['hub.v'] === 'auto';
const forced = Number(new URLSearchParams(location.search).get('v')), day = () => new Date().toDateString(); let autoV = near3(3);
try { const m = JSON.parse(localStorage.getItem('hub.may')); if (m?.day === day()) autoV = near3(m.v); } catch { /* chưa đo lần nào */ }
const hubV = () => ([1, 2, 3].includes(forced) ? forced : AUTO ? autoV : near3(Number(OPT['hub.v'])));
/** Đo khung hình thật: dưới 38 hình mỗi giây suốt 5 giây thì lùi một bản. Nhớ cho máy này tới hết ngày, hôm sau thử lại từ bản đẹp nhất. */
const gauge = { from: 0, n: 0, last: 0, fps: 0 };
function measure() {
  const t = performance.now(), g = gauge, gap = t - g.last; g.last = t; if (gap > 700 || document.hidden) { g.from = t + 2500; g.n = 0; return; } // vừa dựng cảnh hoặc tab bị che thì đo lại từ đầu
  if (t < g.from) return; g.n++; if (t - g.from < 5000) return; g.fps = g.n / (t - g.from) * 1000; g.from = t; g.n = 0;
  if (!AUTO || forced || g.fps >= 38) return; const low = OKV.filter((k) => k < autoV).at(-1); if (!low) return;
  autoV = low; try { localStorage.setItem('hub.may', JSON.stringify({ day: day(), v: low })); } catch { /* bộ nhớ đầy */ } g.from = t + 2500; shown = ''; refresh();
}
function build(cfg) {
  if (world) { free(world.root); } world = buildHub(hubV(), cfg, { games: GAMES, stars: Number(localStorage.getItem('stars') || 0) }); scene.add(world.root); lightHub(world, stage);
}

/* ---------- Nhãn trời đất ---------- */
function config() {
  const d = now(), event = force.season ? null : S.eventOf(d);
  return { phase: force.phase ?? S.phaseOf(d), season: force.season ?? S.seasonOf(d), weather: force.weather ?? (live?.live ? live.kind : S.simulatedWeather(d)), event };
}
let shown = '';
function refresh() {
  const c = config(), k = JSON.stringify(c) + localStorage.getItem('stars'); if (k === shown) return; shown = k; build(c); ambience();
  const tag = (id, i, t) => { $(id).innerHTML = `${icon(i)}<span class="t">${esc(t)}</span>`; };
  tag('#t-phase', c.phase, S.PHASES[c.phase]); tag('#t-season', c.event ?? c.season, c.event ? S.EVENTS[c.event] : 'Mùa ' + S.SEASONS[c.season]); tag('#t-weather', c.weather, S.WEATHERS[c.weather] + (live?.live && !force.weather ? ` ${live.temp}°` : ''));
  const hi = { noel: 'Giáng sinh an lành! Vào xóm trang trí cây thông nào.', tet: 'Chúc mừng năm mới! Ăn bánh chưng rồi chơi tiếp nha.', trungthu: 'Trăng rằm sáng quá, rước đèn đi các bạn ơi!', halloween: 'Bí ngô đang cười kìa, bạn có sợ không?' }[c.event]
    ?? { sun: 'Trời đẹp quá, ra sân chơi thôi!', cloud: 'Trời mát mẻ, chơi gì đây?', rain: 'Mưa rồi, ở nhà quậy tưng bừng!', storm: 'Sấm ì ùng, nắm tay nhau chơi nhé!', wind: 'Gió to quá, giữ chặt nón nha!', snow: 'Tuyết rơi trắng xóm rồi!', fog: 'Sương mù dày, ai trốn ở đâu thế?' }[c.weather];
  $('#greet').textContent = hi;
}
/** Tiếng nền theo trời, giờ và lễ. Vào game thì tắt, game có tiếng nền riêng. */
function ambience() {
  if (playing || !world) { ambient([]); return; } const { phase, season, weather, event } = world.cfg, wet = weather === 'rain' || weather === 'storm', l = [{ rain: 'rain', storm: 'pour', wind: 'wind' }[weather] ?? 'breeze']; if (weather === 'storm') l.push('wind');
  if (wet && season !== 'dong') l.push('frog'); if (!wet && weather !== 'snow') { if (phase === 'day' || phase === 'dawn') l.push('bird'); if (phase === 'dusk' || phase === 'night') l.push(season === 'dong' ? 'owl' : 'cricket'); } if (phase === 'dawn') l.push('cock');
  const e = { noel: 'bells', trungthu: 'drums', tet: 'cracker', halloween: 'spooky' }[event]; if (e) l.push(e); ambient(l);
}
function blink() { sfx('whoosh'); if (!SMALL || calm()) return; const e = document.createElement('i'); e.className = 'chop'; document.body.append(e); setTimeout(() => e.remove(), 420); }
const cycle = (key, list, cur) => { const k = Object.keys(list); force[key] = k[(k.indexOf(cur) + 1) % k.length]; blink(); refresh(); };
$('#t-phase').onclick = () => cycle('phase', S.PHASES, config().phase);
$('#t-season').onclick = () => cycle('season', S.SEASONS, config().season);
$('#t-weather').onclick = () => cycle('weather', S.WEATHERS, config().weather);
const drawMute = () => { $('#mute').innerHTML = icon(isMuted() ? 'soundOff' : 'soundOn'); $('#mute').setAttribute('aria-pressed', isMuted()); $('#mute').classList.toggle('xin', !audioOn() && !isMuted()); }, drawFull = () => { $('#full').innerHTML = icon(document.fullscreenElement ? 'shrink' : 'full'); };
let asleep = false; for (const ev of ['pointerdown', 'keydown']) $('#mute').addEventListener(ev, () => { asleep = !audioOn() && !isMuted(); }); // lần bấm đầu là để bật tiếng, không phải để tắt
$('#mute').onclick = () => { if (asleep) { asleep = false; return; } toggleMute(); }; addEventListener('muted', drawMute); document.addEventListener('fullscreenchange', drawFull); drawMute(); drawFull(); juice({ sfx });
/* ---------- Cài đặt: nút bánh răng, ☰ trên điện thoại, Start, Esc ---------- */
const ui = new UI(input, stage);
async function settings() { if (playing) return; if (ui.menu) { ui.settings(); return; } document.activeElement?.blur?.(); $('#ui').hidden = false; await ui.settings(); $('#ui').hidden = true; }
/* ---------- Thử tay cầm: phủ lên sảnh, nút trên tay cầm đang thử không đóng trang ---------- */
async function padTest() {
  if (playing || ui.menu) return; document.activeElement?.blur?.(); const { mountPadTest } = await import('/shared/thu-tay-cam.js'); if (playing || ui.menu) return;
  const s = document.createElement('div'); s.className = 'thulop'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', 'Thử tay cầm');
  s.innerHTML = `<section><div class="dau0"><h1>Thử tay cầm</h1><button class="gb">${icon('back')}<span class="t">Đóng</span></button></div></section>`; document.body.append(s); sfx('open');
  const end = mountPadTest(s.firstElementChild), layout = input.lastLayout, join = input.join; input.join = false; input.layout({ kind: 'stick', a: '', b: '', hint: 'Đang thử tay cầm trên màn hình lớn. Bấm ☰ để đóng' });
  const close = () => { if (!s.isConnected) return; sfx('back'); end(); s.remove(); ui.menu = null; input.join = join; if (layout) input.layout(layout); };
  ui.menu = { i: 0, ready: 0, thu: true, move() {}, choose() {}, close }; s.querySelector('.gb').onclick = close;
}
/* ---------- Điều khiển bằng người: bấm nút Vận động một lần, rồi chọn game, chơi, về sảnh đều bằng động tác (docs/15-dieu-khien-va-giong-doc.md) ---------- */
const nutTren = () => ['#cai', '#vd', '#mute'].map($).filter((e) => !e.hidden), TEN_NUT = { cai: 'Cài đặt', vd: 'Tắt camera', mute: 'Tắt tiếng' };
/** Sảnh như một bảng chọn hai hàng: các game ở dưới, ba nút ở trên. */
const SANH = {
  i: 0, back: false, ready: 0, stuck: false, el: () => SANH.muc()[SANH.i], muc: () => [...cards, ...nutTren()],
  move(d) { const l = SANH.muc(), n = cards.length, tren = SANH.i >= n; let i = SANH.i; if (d === 'left') i = Math.max(tren ? n : 0, i - 1); if (d === 'right') i = Math.min(tren ? l.length - 1 : n - 1, i + 1); if (d === 'up' && !tren) i = n; /* lên là vào Cài đặt trước, không rơi ngay vào nút tắt camera */ if (d === 'down' && tren) i = Math.min(n - 1, 1); if (i === SANH.i) { sfx('edge'); return; } SANH.i = i; sfx('move'); SANH.paint(); noi(i < n ? GAMES[i].name : TEN_NUT[l[i].id], { cho: 0.18 }); },
  choose() { const e = SANH.el(); SANH.ready = performance.now() + 600; spark(e, 16); sfx('ok'); e.click(); }, paint() { nutTren().forEach((e, k) => e.classList.toggle('chon', LAI.mo && SANH.i === cards.length + k)); },
};
const LAI = taoLaiSan({ ui, menu: () => (playing ? null : ui.menu ?? SANH), goc: true, den: { x: 838, y: 84, s: 1 }, o: { x: 6, y: 248 }, loi: (e) => { if (playing) return; sfx('lost'); noi(e?.vang ? CAU.vangCam : CAU.ngatCam); } }); let dangMo = false;
const veVd = () => { const on = LAI.cam.on, b = $('#vd'); b.innerHTML = icon('vandong'); b.setAttribute('aria-pressed', on); b.classList.toggle('bat', on); b.classList.toggle('doi', dangMo); b.title = on ? 'Tắt camera' : 'Vận động bằng camera'; SANH.paint(); }; LAI.cam.doi = veVd; $('#vd').hidden = OPT['motion.webcam'] === false; veVd();
async function vanDong() {
  if (playing || ui.menu || dangMo) return; if (LAI.cam.on) { LAI.tha(); LAI.cam.dong(); sfx('back'); noi(CAU.tatCam); return; }
  dangMo = true; veVd(); noi(CAU.moCam); const hoi = setTimeout(() => { if (!LAI.cam.on) noi(CAU.hoiCam); }, 5000); let hong = null; try { await LAI.bat(); } catch (e) { hong = e; } clearTimeout(hoi); dangMo = false; veVd();
  if (!hong) { if (playing) return; SANH.i = Math.min(1, cards.length - 1); SANH.paint(); sfx('found'); noi(CAU.camMo); return; }
  $('#ui').hidden = false; noi(CAU.hongCam); const k = await ui.choose({ title: 'Chưa mở được camera', doc: CAU.hongCam, sub: loiCamera(hong), options: [{ icon: 'retry', title: 'Thử lại', color: 'var(--la)' }, { icon: 'back', title: 'Thôi', color: 'var(--lam)' }] }); $('#ui').hidden = true; if (k === 0) { camDaChon(''); vanDong(); }
}
$('#vd').onclick = vanDong;
/* tiếng vừa được phép phát thì chào một câu, mỗi buổi một lần */
const chaoNha = () => { if (!audioOn() || playing || sessionStorage.getItem('doc.chao')) return; sessionStorage.setItem('doc.chao', '1'); removeEventListener('muted', chaoNha); setTimeout(() => { if (!LAI.cam.on && !dangMo && !playing) noi(CAU.chao, { nhe: true }); }, 700); }; addEventListener('muted', chaoNha);
input.onMenu = (p) => { if (!ui.menu?.thu) settings(); else if (!p?.key.startsWith('gp:')) ui.menu.close(); }; $('#thu').innerHTML = icon('pad'); $('#thu').onclick = padTest;
$('#cai').innerHTML = icon('cog'); $('#cai').onclick = settings;
$('#full').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}));
document.addEventListener('keydown', (e) => { if (playing || ui.menu) return; const i = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code); if (GAMES[i]) play(GAMES[i]); if (e.code === 'KeyF') $('#full').click(); });

/* ---------- QR ---------- */
let secure = false, info = null;
async function drawQR() {
  try { info = await (await fetch('/api/info')).json(); } catch { return; }
  const u = secure && info.https ? info.https : info.http; $('#qr').src = `/api/qr?v=${Date.now()}${secure ? '&secure=1' : ''}`; $('#url').textContent = u.replace(/^https?:\/\//, secure ? 'https://' : ''); $('#secure').hidden = !info.https || OPT['motion.phone'] === false; $('#secure').setAttribute('aria-pressed', secure); $('#secure').innerHTML = `${icon(secure ? 'check' : 'motion')}<span class="${secure ? 't' : ''}">Có vận động</span>`;
}
$('#secure').onclick = () => { secure = !secure; drawQR(); };

/* ---------- Thẻ game ---------- */
const CANDY = { 'em-be-xoai': 'var(--la)', 'non-bay': 'var(--do)', 'xich-lo': 'var(--lam)' };
$('#cards').innerHTML = GAMES.map((g, i) => `<button class="gb card" style="--c:${CANDY[g.id]}"><span class="emb">${icon(g.id)}</span><span class="txt"><strong>${g.name}</strong><span class="say">${g.text}</span></span><span class="go">${icon('play')}</span><span class="num">${icon('users')}${g.num}</span></button>`).join('');
const cards = [...document.querySelectorAll('.card')]; cards.forEach((c, i) => { c.onclick = () => play(GAMES[i]); });
function play(g) {
  if (playing) return; playing = true; im(); LAI.tha(); LAI.cam.nho = null; sfx('whoosh'); music(null); ambience(); input.join = false; const r = cards[GAMES.indexOf(g)].getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  iris(false, x, y).then(() => { const f = $('#game'); let done = false; const show = () => { if (!done) { done = true; iris(true); } }; f.onload = () => { f.contentWindow?.focus(); show(); }; f.src = `/games/${g.id}/`; f.hidden = false; $('#hub').hidden = true; setTimeout(show, 6000); });
}
let leaving = false;
addEventListener('message', async (e) => {
  if (e.origin !== location.origin || e.data?.t !== 'home' || leaving) return;
  leaving = true; sfx('whooshIn'); await iris(false); leaving = false;
  const f = $('#game'); f.onload = null; f.src = 'about:blank'; f.hidden = true; $('#hub').hidden = false; window.focus();
  // người mới vào giữa game đã được ghi trong sessionStorage
  for (const r of JSON.parse(sessionStorage.getItem('roster') || '[]')) if (!input.find(r.key)) input.add(r.key, r.name, r.animal, true);
  playing = false; LAI.cam.nho = null; if (LAI.cam.on) LAI.bat().catch(() => {}); SANH.ready = performance.now() + 700; input.join = true; input.layout(LAYOUT); for (const p of input.players) if (p.key.startsWith('pad:')) input.send({ t: 'color', id: p.key.slice(4), color: p.color }); // game có thể đã đổi màu tay cầm theo chỗ ngồi
  music('hub'); refresh(); ambience(); iris(true);
});

/* ---------- Người chơi trên đảo ---------- */
const LAYOUT = { kind: 'stick', a: 'VÀO', b: 'NHẢY', motion: 'swing', hint: 'Đi tới cổng game rồi bấm VÀO' };
const actors = new Map(); let whoKey = null; const seen = new Set(), PAPER = ['#ffd640', '#ff7ab0', '#6fd0ff', '#8fe06a', '#fff3d9'];
function syncActors() {
  for (const p of [...input.players]) if (!p.online && p.offAt && performance.now() - p.offAt > 8000) input.remove(p);
  for (const [k, a] of actors) { const p = input.find(k); if (!p || p.animal !== a.animal || p.color !== a.color || p.name !== a.name) { free(a.mesh); actors.delete(k); } }
  for (const p of input.players) if (!actors.has(p.key)) { const m = makeHero(p.animal, { v: versionOf(p.animal), color: p.color, label: p.name }), x = -3 + (p.idx % 4) * 2 + (p.idx > 3 ? 1 : 0), z = 4.3 + Math.floor(p.idx / 4) * 1.6; m.position.set(x, 0, z); scene.add(m); actors.set(p.key, { mesh: m, animal: p.animal, color: p.color, name: p.name, y: 0, vy: 0, face: 0, kx: 0, kz: 0, foot: 0, on: p.online, gate: null }); puffs.burst(x, 1.4, z, [p.color, ...PAPER], 34, 6, 0.13); rings.go(x, 0, z, p.color, 1.8); }
  for (const p of input.players) { const a = actors.get(p.key); if (a && a.on !== p.online) { a.on = p.online; const { x, z } = a.mesh.position; sfx(p.online ? 'found' : 'leave', { x: x / 16 }); if (!p.online) puffs.burst(x, 0.8, z, ['#ffffff', '#d9d2c4'], 16, 2.5, 0.2, 1); } }
  const k = input.players.map((p) => p.key + p.name + p.animal + p.online + p.color).join(); if (k !== whoKey) { whoKey = k; $('#who').innerHTML = input.players.map((p) => `<div class="${p.online ? '' : 'off'} ${seen.has(p.key) ? '' : 'moi'}" style="--c:${p.color}">${face(p.animal)}${esc(p.name)}</div>`).join('') || '<div style="--c:#c8321f">&nbsp;Chưa có điện thoại? Bấm Space</div>'; seen.clear(); for (const p of input.players) seen.add(p.key); }
}
input.onJoin = (p) => { sfx('join'); setTimeout(() => voice(p.animal), 260); };
/* Mặt đất dưới chân: ao, tuyết hoặc cỏ */
const winter = () => world.cfg.season === 'dong' || world.cfg.weather === 'snow';
function ground(x, z) { if (Math.hypot((x + 5.4) / 2.7, (z - 6.2) / 1.62) < 1 && !winter()) return ['stepWater', ['#bfe9f2', '#ffffff']]; return winter() ? ['stepSnow', ['#ffffff', '#dfeef5']] : ['stepGrass', ['#cdb98a', '#a9c977']]; }
function footfall(a, sp, dt) { const m = a.mesh.position; a.foot += sp * dt; if (a.foot < 0.27) return; a.foot = 0; const [s, c] = ground(m.x, m.z); sfx(s, { x: m.x / 16, vol: 0.8 }); if (SMALL) for (let i = 0; i < 2; i++) puffs.one(m.x + rand(-0.2, 0.2), 0.08, m.z + rand(-0.2, 0.2), rand(-0.6, 0.6), rand(0.7, 1.6), rand(-0.6, 0.6), c[i], 0.1, 0.4, 3); }
/** Hai bạn chạm nhau thì bật nhẹ ra. */
function bumps() {
  const l = input.players.map((p) => actors.get(p.key)).filter(Boolean);
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
    const a = l[i], b = l[j], p = a.mesh.position, q = b.mesh.position; let dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz); if (d > 1.05 || Math.abs(a.y - b.y) > 1) continue; if (d < 0.01) { dx = 1; dz = 0; d = 1; }
    dx /= d; dz /= d; a.kx = -dx * 5; a.kz = -dz * 5; b.kx = dx * 5; b.kz = dz * 5; const x = (p.x + q.x) / 2; sfx('bump', { x: x / 16 }); if (SMALL) puffs.burst(x, 1, (p.z + q.z) / 2, ['#ffd640', '#ffffff'], 7, 3, 0.1);
  }
}
/* Bấm chuột vào nhân vật thì nó kêu và nhảy */
$('#view').addEventListener('pointerdown', (e) => { let best = null, d = innerHeight * 0.075; for (const a of actors.values()) { const p = a.mesh.position, [x, y] = toScreen(camera, p.x, p.y + 0.9, p.z), k = Math.hypot(x - e.clientX, y - e.clientY); if (k < d) { d = k; best = a; } } if (best && best.y === 0) { best.vy = 6; setTimeout(() => voice(best.animal), 40); } });

let flash = 0, nextFlash = 5;
stage.loop((dt) => {
  input.poll(); if (playing && !$('#game').hidden) return;
  if (!world) return; const busy = !!ui.menu; LAI.nhip(dt); ui.update(dt); measure(); const t = stage.time, w = world; syncActors(); near = null;
  for (const p of input.players) {
    const a = actors.get(p.key); if (!a) continue; const m = a.mesh, px = busy ? 0 : p.x, py = busy ? 0 : p.y, sp = Math.hypot(px, py); // đang mở Cài đặt thì nhân vật đứng yên
    m.position.x += (px * 6 + a.kx) * dt; m.position.z += (a.kz - py * 6) * dt; a.kx = damp(a.kx, 0, 7, dt); a.kz = damp(a.kz, 0, 7, dt); const q = Math.hypot(m.position.x / 15.8, m.position.z / 10.2); if (q > 1) { m.position.x /= q; m.position.z /= q; } m.position.z = Math.max(m.position.z, -3.4);
    if (sp > 0.1) a.face += wrapAngle(Math.atan2(px, -py) - a.face) * Math.min(1, dt * 12); m.rotation.y = a.face;
    if (p.bHit && !busy && a.y === 0) { a.vy = 7.5; sfx('jump', { x: m.position.x / 16, vol: 0.5 }); voice(a.animal, { x: m.position.x / 16, vol: 0.8 }); }
    if (a.y > 0 || a.vy > 0) { a.vy -= 22 * dt; a.y = Math.max(0, a.y + a.vy * dt); if (a.y === 0) { a.vy = 0; const { x, z } = m.position, [s, c] = ground(x, z); sfx('land', { x: x / 16 }); sfx(s, { x: x / 16 }); rings.go(x, 0, z, '#ffffff', 1.5, 0.4); if (SMALL) puffs.burst(x, 0.1, z, c, 9, 2.6, 0.12, 5); } } else if (sp > 0.25) footfall(a, sp, dt); m.position.y = a.y; m.pose(dt, { speed: sp, air: a.y > 0.05 });
    const g = GAMES.find((g) => Math.hypot(m.position.x - g.x, m.position.z - g.z - 1.6) < 1.9) ?? null; if (g !== a.gate) { a.gate = g; if (g) { sfx('gate', { x: g.x / 16 }); rings.go(g.x, 0.05, g.z + 1.6, '#ffd640', 3, 0.7); } } if (g) { near = g; if (p.aHit && !busy && !playing) { spark(cards[GAMES.indexOf(g)], 18); play(g); } }
  }
  bumps(); GAMES.forEach((g, i) => { cards[i].classList.toggle('near', near === g || (LAI.mo && !ui.menu && SANH.i === i)); if (g.ring) g.ring.material.opacity = near === g ? 1 : 0.55 + Math.sin(t * 3 + i) * 0.2; });
  if (w.cfg.weather === 'storm') { nextFlash -= dt; if (nextFlash < 0) { nextFlash = rand(5, 12); flash = 1; sfx('thunder'); } } flash = damp(flash, 0, 5, dt); sun.intensity = w.sun + flash * 3; animateHub(w, dt, t, flash);
  puffs.update(dt); rings.update(dt);
  hubCamera(w, camera, t);
});
const pullWeather = async () => { try { live = await (await fetch('/api/weather')).json(); } catch { live = null; } };
(async () => { drawQR(); await Promise.race([document.fonts.load('800 40px Baloo', 'Xóm Quậy'), new Promise((r) => setTimeout(r, 1500))]).catch(() => {}); refresh(); await pullWeather(); refresh(); })();
setInterval(() => { if (!playing) refresh(); }, 30e3); setInterval(pullWeather, 15 * 60e3); setInterval(drawQR, OPT.mang ? 5 * 60e3 : 60e3); /* qua Cloudflare: vé trong mã QR sống 10 phút */
input.layout(LAYOUT); music('hub'); window.__hub = { LAI, SANH, ui, actors, gauge, get v() { return hubV(); }, input, stage, GAMES, play, force, refresh };
