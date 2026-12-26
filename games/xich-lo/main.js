import { THREE, createStage, clamp } from '/shared/stage.js';
import { Input } from '/shared/input.js';
import { UI, esc, lineup, goHome, addStars } from '/shared/ui.js';
import { sfx, voice, music, ambient } from '/shared/audio.js';
import { OPT, ART, PCOLORS } from '/shared/who.js';
import { icon } from '/shared/icons.js';
import { SMALL, calm } from '/shared/fx.js';
import { buildDuong, lightDuong, LOOK } from '/shared/art/duong.js';
import { DO_DUA } from '/shared/art/do-dua.js';
import { free } from '/shared/art/ve.js';
import { makeHero } from '/shared/art/heroes.js';
import { CHO_NGOI } from '/shared/art/trung-da.js';
import { makeToMau } from '/shared/art/nguoi-mau.js';
import { makeXeMau } from '/shared/art/xe-mau.js';
import { HD, O_CHOI, O_MAU, buocNao, giayVanDong, oThe } from '/shared/art/bang-van-dong.js';
import { HERO } from '/shared/roster.js';
import { Khung } from '/shared/khung.js';
import { CAU, CO_TEN, docHuongDan, noi, trongTran } from '/shared/doc.js';
import { taoVanDong } from '/shared/van-dong/man.js';
import { DUONG } from './duong.js';
import { Race, LEVELS, LAPS, ITEMS, CUP, clockText, addCup, cupOrder } from './luat.js';
import { Show, Eye, Thin, split, SPARK, KIND } from './hinh.js';
import { Hud, pic, shot } from './hud.js';

document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: '/games/xich-lo/dua.css' }));
const input = new Input(), stage = createStage({ fov: 60, far: 1000 }), { scene, renderer, sun, hemi } = stage, ui = new UI(input, stage);
renderer.shadowMap.autoUpdate = false; // bóng của đường đua đứng yên nên vẽ một lần; xe có bóng tròn riêng
Object.assign(sun.shadow.camera, { left: -118, right: 118, top: 118, bottom: -118, near: 1, far: 340 }); sun.shadow.normalBias = 0.12; sun.shadow.radius = 2;

const off = (k) => ART.off.includes(k), TRACKS = DUONG.filter((d) => ART.duong[d.id] && !off('duong:' + d.id)), ROADS = TRACKS.length ? TRACKS : [DUONG[0]], THINGS = ITEMS.filter((k) => !off('do:' + k)), NAME = Object.fromEntries(DO_DUA.map((d) => [d.id, d.name]));
const CUPS = [{ name: 'Cúp Ba Thế Giới', text: 'Phố Đèn Lồng, Phòng Ngủ Khổng Lồ, Dải Kẹo Ngân Hà', ids: ['pho', 'phong', 'keo'], color: '#9a5be0' }, { name: 'Cúp Phố Núi', text: 'Phố Cổ Hà Nội, Tam Đảo, Sa Pa', ids: ['hanoi', 'tamdao', 'sapa'], color: '#43b649' }, { name: 'Cúp Biển và Hoa', text: 'Quy Nhơn, Nha Trang, Đà Lạt', ids: ['quynhon', 'nhatrang', 'dalat'], color: '#2f9be6' }].filter((c) => c.ids.every((id) => ROADS.some((d) => d.id === id)));
const AIR = { pho: ['breeze', 'bird'], phong: ['toybox'], keo: ['space', 'spark'], hanoi: ['bird', 'breeze'], tamdao: ['wind', 'bird'], sapa: ['wind', 'bird'], quynhon: ['wind', 'river'], nhatrang: ['river', 'breeze'], dalat: ['breeze', 'bird'] };
const PADS = { race: { kind: 'stick', a: 'DÙNG ĐỒ', b: 'DRIFT', motion: 'steer', hint: 'Giữ DRIFT khi vào cua, tia lửa đổi màu thì thả ra' }, menu: { kind: 'stick', a: 'CHỌN', b: 'LẠI' }, tap: { kind: 'stick', a: 'ĐUA LUÔN', b: '', hint: 'Các bạn đang tập lái kiểu võ' } };
const TIPS = [['gio', 'Chạy qua giỏ tre để nhặt đồ, bấm A để dùng'], ['ot', 'Bấm A đúng lúc hiện chữ ĐI! là được phóng trước'], ['non', 'Nón Chắn đỡ được một đòn'], ['dieu', 'Chạy cuối cùng mới hay gặp Diều Kéo'], ['ong', 'Giữ B khi vào cua, tia lửa đổi màu thì thả ra'], ['bun', 'Thấy vũng bùn thì né ra nhé'], ['mit', 'Đang tăng tốc thì cắt cua qua lề không bị chậm']].filter(([k]) => k === 'gio' || THINGS.includes(k));

/* ---------- Bản hình nào chạy: ?v= để thử > cấu hình admin > tự chọn theo sức máy ---------- */
const forced = Number(new URLSearchParams(location.search).get('v')), AUTO = !OPT['xl.v'] || OPT['xl.v'] === 'auto', day = () => new Date().toDateString(); let autoV = 3;
try { const m = JSON.parse(localStorage.getItem('xl.may')); if (m?.day === day()) autoV = m.v; } catch { /* chưa đo lần nào */ }
const near = (list, v) => { const l = list?.length ? list : [3]; return l.filter((k) => k <= v).at(-1) ?? l[0]; };
const want = () => (forced >= 1 && forced <= 3 ? forced : AUTO ? autoV : Number(OPT['xl.v']));
/** Máy yếu dần thì bớt điểm ảnh trước, vẫn chậm thì đường sau dùng bản nhẹ hơn. Nhớ tới hết ngày. */
const gauge = { t: 0, n: 0, last: 0, ratio: Math.min(devicePixelRatio, 1.6), fps: 0 };
function measure() {
  const now = performance.now(), g = gauge, gap = now - g.last; g.last = now; if (gap > 500 || document.hidden || phase !== 'race') { g.t = now + 1500; g.n = 0; return; } if (now < g.t) return; g.n++; if (now - g.t < 3000) return; g.fps = g.n / (now - g.t) * 1000; g.t = now; g.n = 0;
  if (g.fps >= 45) return; if (g.ratio > 0.8) { g.ratio = Math.max(0.75, g.ratio * 0.8); renderer.setPixelRatio(g.ratio); renderer.setSize(innerWidth, innerHeight, false); g.t = now + 600; return; }
  if (AUTO && !forced && g.fps < 38 && autoV > 1 && !g.low) { g.low = true; autoV--; try { localStorage.setItem('xl.may', JSON.stringify({ day: day(), v: autoV })); } catch { /* bộ nhớ đầy */ } }
}

/* ---------- Lái kiểu võ qua camera (docs/14-van-dong.md) ---------- */
const khung = new Khung(), M = { ui, input, khung, stage, ghe: [], man: null }, box = document.querySelector('#ui'), SO_MAU = [1, 0, 3, 2]; let giuTen = [], daTap = null; // SO_MAU: màu của bốn chỗ ngồi ứng với màu nào trong PCOLORS, để máy không trùng màu
function veMan() { const s = renderer.shadowMap; s.autoUpdate = true; M.man?.ve3d?.(); s.autoUpdate = false; khung.ve(); }
const khep = async (f) => { await f(); const on = !!M.man; box.classList.toggle('xl-vd', on); stage.render = on ? veMan : null; }, dongMan = () => khep(() => { M.man = null; khung.dat(null); });
/** Bốn nhân vật để gọi: ai đang có xe trong cúp thì giữ, rồi tới nhân vật của các điện thoại, thiếu thì bốc thêm. */
function xepGhe() { const pad = input.players.filter((p) => p.online && !p.key.startsWith('kb')).map((p) => p.animal), co = [...new Set([...giuTen, ...pad])].slice(0, 4), ids = lineup({ players: co.map((animal, idx) => ({ online: true, animal, idx })) }, 4).map((p) => p.animal); M.ghe.forEach((g) => { g.h.removeFromParent(); free(g.h); }); M.ghe = ids.map((id, i) => ({ i, id, p: {}, color: CHO_NGOI[i].color, h: makeHero(id, { v: 4, color: CHO_NGOI[i].color }) })); }
const VD = taoVanDong({ M, khep, xepGhe, xe: true, cau: 'Đứng trước camera, lái kiểu võ' });
/** Người đua lấy nhân vật và màu của chỗ đã nhận, còn lại đọc thẳng từ camera hoặc điện thoại. */
const taiXe = (g) => Object.create(g.p, { animal: { value: g.id }, color: { value: g.color }, name: { value: g.ten }, idx: { value: SO_MAU[g.i] } });
/** Trước mỗi đường: camera bị ngắt thì hỏi mở lại, bạn nào chưa đứng vào chỗ thì đợi một chút. `who`: đang giữa cúp thì nối các xe cũ với người vừa nhận lại. */
async function sanSang(who = null) {
  giuTen = who?.filter((p) => p.vd).map((p) => p.animal) ?? []; if (VD.hong) { await VD.moLai(); const moi = VD.on ? VD.cho.filter((c) => c.p?.vd) : []; const cu = who?.filter((q) => q.vd) ?? [], noi = (p, k) => { const [c] = moi.splice(k, 1); if (c) Object.setPrototypeOf(p, c.p); return !!c; };
    // ai nhận đúng nhân vật cũ thì lấy lại xe đó trước, còn dư mới ghép người với xe còn trống
    cu.filter((p) => { const k = moi.findIndex((c) => c.id === p.animal); return k < 0 || !noi(p, k); }).forEach((p) => noi(p, 0)); if (daTap && VD.on) daTap = VD.cho; }
  if (VD.on && VD.thieu()) await VD.vaoCho({ nhanh: true }); giuTen = []; if (M.man) await dongMan();
}
/** Tờ hướng dẫn trước cuộc đua đầu tiên: xe mẫu chạy ngay trên đường sắp đua. Mỗi bạn cua thử một cái mỗi bên là xong. */
async function tapLai(v) {
  const l = people.filter((p) => p.vd), ai = l.map((p) => CHO_NGOI.findIndex((c) => c.color === p.color)), xe = makeXeMau({ duong: world.track, loai: KIND[HERO[l[0].animal].world], nguoi: l[0].animal, color: l[0].color, v }), to = makeToMau(HD.xe, { buocNao, oThe, O_MAU }), cam = new THREE.PerspectiveCamera(72, 16 / 9, 0.4, 1000), thu = l.map(() => new Set()), xong = l.map(() => 0); let t = 0, cho = 1.4, het; const ket = new Promise((r) => { het = r; }), R = renderer, full = () => R.setViewport(0, 0, innerWidth, innerHeight);
  scene.add(xe.root); xe.tick(0.01, 0, buocNao(HD.xe, 0)); input.layout(PADS.tap); VD.vd.dung('xe'); sfx('open'); const dh = docHuongDan(HD.xe, 'xe'); let lui = false; VD.kieu = 'cho';
  await khep(() => {
    M.man = { tick(dt) {
      t += dt; xe.tick(dt, t, to.tick(dt, t)); world.update(dt, stage.time); if (t > 0.3) dh.buoc(buocNao(HD.xe, t).i); if (!ui.menu && VD.hit.some((e) => e.bam === 've')) { sfx('back'); lui = true; het(); return; } if (!VD.on || t > 60 || (t > 1.5 && !ui.menu && input.players.some((p) => p.aHit))) { het(); return; }
      l.forEach((p, i) => { if (p.online && p.ga && p.x) thu[i].add(Math.sign(p.x)); if (thu[i].size === 2 || (p.online === false && t > 20)) { if (!xong[i]) sfx('ok', { x: i ? 0.4 : -0.4 }); xong[i] = Math.min(1, xong[i] + dt * 5 + 0.01); } }); if (xong.every((k) => k >= 1) && (cho -= dt) < 0) het();
    }, ve3d() { R.shadowMap.autoUpdate = false; full(); xe.cam(cam); khung.ong(cam, 640 - O_CHOI.x - O_CHOI.w / 2, 360 - O_CHOI.y - O_CHOI.h / 2); R.render(scene, cam); R.shadowMap.autoUpdate = true; to.ve(R, (o) => khung.o(o)); full(); } };
    khung.dat((c) => { giayVanDong(c, HD.xe, { t, xong, ai, den: false }); xe.over(c, O_CHOI); });
  });
  await ket; VD.kieu = null; if (!lui) noi(CAU.duoc); VD.vd?.dung(null); await dongMan(); xe.root.removeFromParent(); free(xe.root); free(to.scene); renderer.shadowMap.needsUpdate = true; return !lui;
}
/** Đèn báo camera tránh bảng nhỏ của từng kiểu chia màn. */
const DEN = [{ x: 1032, y: 8, s: 1 }, { x: 520, y: 662, s: 1 }, { x: 556, y: 92, s: 0.7 }, { x: 556, y: 250, s: 0.7 }, { x: 556, y: 236, s: 0.7 }];

/* ---------- Trạng thái ---------- */
let phase = 'menu', world = null, race = null, show = null, hud = null, eyes = [], rects = [], people = [], lead = null, thin = null, turnNo = 0; const played = new Map(), size = new THREE.Vector2();

/** Tiếng của một xe: nghe từ xe người chơi gần nhất, càng xa càng nhỏ. Chia màn thì lệch loa theo màn. */
function hear(c, name, vol = 1, rate = 1) { let best = 0, x = 0; eyes.forEach((w, k) => { const near = w.car === c ? 1 : 0.55 * clamp(1 - Math.abs(race.gap(c.d, w.car.d)) / 32); if (near > best) { best = near; x = eyes.length > 1 ? (rects[k][0] ? 0.45 : -0.45) : clamp((c.off - w.car.off) / 8, -0.6, 0.6); } }); if (best > 0.04) sfx(name, { x, vol: vol * best, rate }); }
const mine = (i) => (people[i].bot || people[i].online === false ? null : people[i]), eye = (i) => eyes.find((w) => w.car.i === i), kick = (i, k) => { const w = eye(i); if (w && !calm()) w.kick = Math.max(w.kick, k); };

const ON = {
  boost(e, c) { hear(c, 'boost', e.why === 'pad' || e.why === 'land' ? 0.5 : 0.75, 1 + e.secs * 0.08); if (e.why === 'start') hud.say(c, 'Xuất phát đẹp!'); if (e.why.startsWith('drift')) { show.ring(c.d, c.off, SPARK[e.why[5] - 1], 2.6); input.buzz(mine(e.i), 40 + e.why[5] * 25); } if (e.why === 'pad') { input.buzz(mine(e.i), 45); show.ring(c.d, c.off, '#ffe36b', 2.2); } },
  drift(e, c) { hear(c, 'skid', 0.6); }, spark(e, c) { hear(c, 'ready', 0.5 + e.lv * 0.15, 0.8 + e.lv * 0.2); input.buzz(mine(e.i), 20 + e.lv * 12); },
  jump(e, c) { hear(c, 'jump', 0.8); }, land(e, c) { hear(c, 'land', 0.8); show.burst(c.d, c.off, ['#fff3d9', '#e9d3a6'], 10, 3.5, 0.14, 0.1); input.buzz(mine(e.i), 40); },
  wall(e, c) { hear(c, 'knockWood', 0.5 + e.hard * 0.5); show.burst(c.d, c.off, ['#fff3d9', '#ffd97a'], 6, 3, 0.1, 0.5); if (e.hard > 0.3) { input.buzz(mine(e.i), 50); kick(e.i, 0.12); } },
  bump(e, c) { hear(c, 'bump', 0.35 + e.hard * 0.4); for (const i of [e.i, e.j]) input.buzz(mine(i), 35); },
  gift(e, c) { const g = race.gifts[e.g]; world.gifts[e.g].on = false; show.burst(g.d, g.off, ['#ffd23f', '#ff5a4a', '#8ff0c8', '#ffffff'], 14, 5, 0.14, 1); hear(c, 'coin', 0.8); }, giftback(e) { world.gifts[e.g].on = true; },
  got(e, c) { if (!e.item) return; hear(c, 'charmLand', 0.8); input.buzz(mine(e.i), 45, { fx: 'charm', text: NAME[e.item] }); },
  use(e, c) { const s = { ot: ['charm_lua', 0.9], mit: ['throw', 1], bun: ['squelch', 1], ong: ['buzz', 1], non: ['charm_giap', 0.9], may: ['thunder', 0.5], dieu: ['charm_gio', 1] }[e.item]; hear(c, s[0], s[1]); if (e.item === 'dieu' || e.item === 'ot') { const p = people[e.i]; if (!p.bot) voice(p.animal, { vol: 0.6 }); } },
  hit(e, c) { hear(c, { bun: 'squelch', mit: 'hit', ong: 'buzz' }[e.kind] ?? 'hit', 0.9); hear(c, 'spin', 0.8); show.burst(c.d, c.off, { mit: ['#b8d84a', '#8cc152', '#ffe36b'], bun: ['#94603a', '#6f4426', '#b8875a'], ong: ['#ffd23f', '#2b2118', '#ffffff'] }[e.kind], 26, 6.5); input.buzz(mine(e.i), 260, { fx: 'hit' }); kick(e.i, 0.35); hud.say(c, { mit: 'Trúng mít!', bun: 'Trượt bùn!', ong: 'Ong đốt!' }[e.kind], { color: '#ffffff' }); if (e.by !== e.i && race.cars[e.by]) { hud.say(race.cars[e.by], 'Trúng rồi!'); input.buzz(mine(e.by), 60, { fx: 'point', text: 'Trúng!' }); } },
  wet(e, c) { hear(c, 'rain', 0.8); hud.say(c, 'Mưa rồi!', { color: '#a8dcff' }); input.buzz(mine(e.i), 120); }, block(e, c) { hear(c, 'shieldBreak', 0.9); show.burst(c.d, c.off, ['#f1dca0', '#e8d5a8', '#ffffff'], 20, 6, 0.16, 2.4); hud.say(c, 'Chắn được!', { color: '#8ff0c8' }); input.buzz(mine(e.i), 90); },
  off(e, c) { hear(c, 'whooshIn', 0.4); }, knock(e) { const near = race.cars.reduce((a, b) => (Math.abs(race.gap(b.d, e.d)) < Math.abs(race.gap(a.d, e.d)) ? b : a)); hear(near, 'knockWood', 0.7); show.burst(e.d, e.off, '#b8d84a', 5, 3, 0.1); }, gone(e) { if (e.kind === 'mit') show.burst(e.d, e.off, ['#b8d84a', '#ffe36b'], 14, 5); },
  lap(e, c) { if (!eye(e.i)) return; if (e.lap === race.laps && !race.daNoi) { race.daNoi = true; noi(CAU.vongCuoi, { can: true }); } hear(c, 'bell', 1); hud.say(c, e.lap === race.laps ? 'Vòng cuối!' : `Vòng ${e.lap}`, { big: e.lap === race.laps }); input.buzz(mine(e.i), 70, { fx: 'point', text: e.lap === race.laps ? 'Vòng cuối!' : `Vòng ${e.lap}` }); },
  finish(e, c) { if (!eye(e.i)) return; hud.finish(c); sfx(e.place === 1 ? 'win' : 'stars', { vol: 0.9 }); voice(people[e.i].animal, { vol: 0.8 }); show.burst(c.d + 1, c.off, PCOLORS, 46, 8, 0.2, 1.5); input.buzz(mine(e.i), 300, { fx: e.place <= 3 ? 'win' : 'point', text: 'Hạng ' + e.place }); },
  place(e, c) { if (!eye(e.i) || race.t < 2) return; if (e.to < e.from && (c.saidAt ?? -9) < race.t - 1.2) { c.saidAt = race.t; hear(c, 'plus', 0.7); } if (e.to === 1) { hear(c, 'crown', 0.8); hud.say(c, 'Dẫn đầu!'); } },
};

function update(dt) {
  world.update(dt, stage.time); if (!race || phase === 'intro') { show?.update(dt); return; }
  if (phase !== 'end' || dt) { for (const w of eyes) { const p = people[w.car.i], away = p.online === false; if (w.car.bot !== away && w.car.done == null) hud.say(w.car, away ? 'Máy lái giùm' : 'Lái tiếp nào!', { secs: 2 }); w.car.bot = away; if (away) continue; race.input(w.car.i, { x: p.x, y: p.y, a: p.aHit || (p.dayHit && race.t < 1), b: p.b, ga: p.vd ? p.ga : true }); if (p.vd && phase === 'race' && w.car.done == null) { w.yen = p.ga ? 0 : (w.yen ?? 0) + dt; if (w.yen > 1.6) { w.yen = -1.6; hud.say(w.car, p.tan ? 'Đưa hai tay ra trước!' : 'Xuống tấn nào!', { secs: 1.6, color: '#a8dcff' }); } } } }
  const n = Math.max(1, Math.ceil(dt * 60 - 0.01)); for (let i = 0; i < n; i++) race.step(dt / n); for (const e of race.drain()) ON[e.t]?.(e, race.cars[e.i]);
  show.update(dt); eyes.forEach((w, k) => w.update(dt, (rects[k][2] * innerWidth) / (rects[k][3] * innerHeight))); hud.update(dt);
}
/** Vẽ từng màn. Ở màn giới thiệu thì vẽ một khung lớn nhìn từ trên. */
function draw() {
  renderer.getSize(size); const W = size.x, H = size.y; if (phase === 'intro' || !race) { thin?.all(); renderer.setViewport(0, 0, W, H); lead.aspect = W / H; lead.updateProjectionMatrix(); renderer.render(scene, lead); return; }
  if (eyes.length === 1) { show.viewOf(eyes[0].car, eyes[0].cam); thin.view(eyes[0].cam); renderer.render(scene, eyes[0].cam); return; }
  renderer.setScissorTest(true); eyes.forEach((w, k) => { const [x, y, a, b] = rects[k], X = Math.round(x * W), Y = Math.round((1 - y - b) * H), A = Math.round(a * W), B = Math.round(b * H); renderer.setViewport(X, Y, A, B); renderer.setScissor(X, Y, A, B); show.viewOf(w.car, w.cam); thin.view(w.cam); renderer.render(scene, w.cam); }); renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H);
}

/* ---------- Một cuộc đua ---------- */
function clear() { stage.render = null; VD.den = DEN[0]; hud?.close(); show?.close(); hud = show = null; if (world) free(world.root); world = race = null; eyes = []; }
const frames = (n = 2) => new Promise((r) => { const f = () => (n-- > 0 ? setTimeout(f, 16) : r()); f(); });
/** Nhiều hơn bốn bạn thì thay phiên: ai đua ít hơn được vào trước. */
function crew() { if (VD.on && VD.cho.length) { const l = VD.ghe().filter((g) => !g.may); for (const g of l) if (g.p.key.startsWith('pad:')) input.send({ t: 'color', id: g.p.key.slice(4), color: g.color }); return { racers: l.map(taiXe), wait: VD.doi() }; } const on = input.players.filter((p) => p.online), l = [...on].sort((a, b) => (played.get(a.key) ?? 0) - (played.get(b.key) ?? 0) || a.idx - b.idx).slice(0, 4).sort((a, b) => a.idx - b.idx); if (l.length) l.forEach((p) => played.set(p.key, ++turnNo)); return { racers: l, wait: on.filter((p) => !l.includes(p)) }; }
/** Đủ tám người: người thật và máy. Người thật xuất phát ở giữa để có xe mà vượt. */
function grid(racers) { const bots = lineup({ players: racers.map((p) => ({ online: true, animal: p.animal, idx: p.idx })) }, 8).filter((p) => p.bot); return [...bots.slice(0, 2), ...racers, ...bots.slice(2)]; }

async function run(def, level, who, tag = '', wait = []) {
  phase = 'load'; const tip = TIPS[Math.floor(Math.random() * TIPS.length)], cover = document.createElement('div'); cover.className = 'xl-cho'; cover.style.backgroundImage = `url(${shot(def.id)})`; cover.innerHTML = `<h1>${def.name}</h1><p><img alt="" src="${pic(tip[0])}">${tip[1]}</p>`; document.querySelector('#ui').append(cover); await frames(4);
  clear(); people = who; const lan = (i) => (who[i].vd ? who[i].lan : 9), humans = who.map((p, i) => (p.bot ? -1 : i)).filter((i) => i >= 0).sort((a, b) => lan(a) - lan(b) || a - b), views = humans.length ? humans : [0], base = want(), v = near(ART.duong[def.id], views.length > 2 && AUTO && !forced ? Math.min(base, 2) : base), vx = near(ART.xe.tre, views.length > 1 && AUTO && !forced ? Math.min(base, 2) : base), vd = near(ART.do.ot, base);
  world = buildDuong(def.id, scene, v); lightDuong(def.id, { scene, sun, hemi }); world.root.traverse((o) => { if (o.isInstancedMesh && o.count === world.gifts.length) o.castShadow = false; }); // giỏ bị nhặt mất thì bóng không được ở lại
  sun.shadow.mapSize.setScalar(v > 1 ? 4096 : 2048); sun.shadow.map?.dispose(); sun.shadow.map = null; renderer.shadowMap.needsUpdate = true;
  if (VD.on && daTap !== VD.cho && who.some((p) => p.vd)) { daTap = VD.cho; await renderer.compileAsync?.(scene, lead ??= new THREE.PerspectiveCamera(60, 1.7, 0.4, 1000)).catch(() => {}); if (!await tapLai(vx)) { daTap = null; cover.remove(); clear(); phase = 'menu'; return null; } await frames(4); }
  const as = OPT['xl.assist'], assist = as === 'on' ? Math.max(0.75, LEVELS[level].assist) : as === 'off' ? 0 : null; race = new Race(world.track, { level, assist, items: THINGS, cars: who.map((p) => ({ bot: !!p.bot, tre: p.vd ? 0.25 : 0 })) });
  show = new Show({ scene, race, people, v: vx, vd: views.length > 1 ? Math.min(vd, 2) : vd, far: [26, 17, 12, 12][views.length - 1] }); thin = new Thin(world.root, views.length > 2 ? { ink: 26, small: 60 } : views.length > 1 ? { ink: 45, small: 95 } : { ink: 80, small: 170 }); rects = split(views.length); eyes = views.map((i) => new Eye(race.cars[i], world.track)); hud = new Hud({ race, people, rects, eyes }); hud.root.hidden = true; show.warm(THINGS); window.__game.v = [v, vx, vd];
  gauge.ratio = Math.min(gauge.ratio, views.length > 2 ? 1.25 : 1.6); gauge.t = performance.now() + 6000; renderer.setPixelRatio(gauge.ratio); renderer.setSize(innerWidth, innerHeight, false);
  phase = 'intro'; lead = new THREE.PerspectiveCamera(40, 1, 0.4, 1000); const L = LOOK[def.id].cam, aim = (k) => { const a = L[5] ? (k - 0.5) * L[5] : 0.5 + k * 1.1, q = L[0] * (1 - k * 0.22); lead.position.set(L[2] + Math.sin(a) * q, L[1] * (1 - k * 0.2), L[4] + Math.cos(a) * q); lead.lookAt(L[2], L[3], L[4]); }; aim(0); show.update(0.016); eyes.forEach((w) => w.update(1, 1.7));
  await renderer.compileAsync?.(scene, lead).catch(() => {}); stage.render = draw; await frames(3); show.cool(); cover.remove();
  music('arena'); ambient(AIR[def.id] ?? []); sfx('whoosh'); noi(def.name, { cho: 0.4 }); const card = document.createElement('div'); card.className = 'xl-gt'; card.innerHTML = `${tag ? `<small>${tag}</small>` : ''}<h1>${def.name}</h1>${wait.length ? `<p>Lượt sau: ${wait.map((p) => esc(p.name)).join(', ')}</p>` : ''}`; document.querySelector('#ui').append(card);
  let skip = false; const watch = setInterval(() => { skip ||= input.players.some((p) => p.aHit); }, 8); for (let t = 0; t < 3.4 && !skip; t += 0.016) { aim(t / 3.4); await ui.sleep(0.016); } clearInterval(watch); card.remove();
  phase = 'grid'; hud.root.hidden = false; VD.vd?.dung('xe'); VD.den = DEN[views.length]; input.layout(PADS.race); ui.canPause = true; eyes.forEach((w) => { w.y = null; }); for (const w of eyes) hud.say(w.car, esc(people[w.car.i].name), { secs: 1.6, color: people[w.car.i].color }); await ui.sleep(1.1); race.t = -2.25; await ui.countdown(); race.go(); phase = 'race'; trongTran(true); sfx('bell');
  // chờ người thật về hết; bạn cuối còn ở quá xa thì đợi tối đa 40 giây kể từ khi bạn đầu về
  for (let left = 40; !race.humansDone && left > 0;) { await ui.sleep(0.1); if (eyes.some((w) => w.car.done != null)) left -= 0.1; if (left < 10.05 && left > 9.9) { ui.banner('Còn 10 giây', 1, true); noi(CAU.muoiGiay, { can: true }); } } const late = race.cars.filter((c) => eye(c.i) && c.done == null).map((c) => c.i);
  await ui.sleep(late.length ? 0.6 : 2.6); phase = 'end'; trongTran(false); ui.canPause = false; for (const i of late) race.cars[i].bot = true; race.settle(); VD.vd?.dung(null); return { race, late, order: race.order.map((c) => c.i) };
}
const line = (i, place, value) => { const p = people[i]; return { p: { name: p.name, animal: p.animal, color: p.color, bot: p.bot }, place, value }; };
async function done(o) { hud.root.hidden = true; VD.den = DEN[0]; music('win'); ambient([]); input.layout(PADS.menu); const keep = stage.render, i = await ui.results({ world: ROADS.find((d) => d.id === world.id)?.world, ...o }); stage.render = i === 0 && o.hold ? keep : null; return i; }

async function single(def, level) {
  for (;;) {
    await sanSang(); const { racers, wait } = crew(), r = await run(def, level, grid(racers), LEVELS[level].name, wait); if (!r) return 1; const win = people[r.order[0]]; addStars(3);
    const rows = r.order.map((i, k) => line(i, k + 1, r.late.includes(i) ? 'chưa về' : clockText(race.cars[i].done ?? 0)));
    const k = await done({ title: esc(win.name) + ' về nhất!', doc: [CO_TEN.nhat(win.name), CAU.voTay], rows, stars: 3, options: [{ icon: 'retry', title: wait.length ? 'Đổi lượt, đua tiếp' : 'Đua lại', color: 'var(--la)' }, { icon: 'map', title: 'Đổi đường', color: 'var(--lam)' }, { icon: 'home', title: 'Về sảnh', color: 'var(--do)' }] }); if (k === 0) continue; clear(); if (k === 2) goHome(); return k;
  }
}
async function cup(c, level) {
  for (;;) {
    await sanSang(); const { racers, wait } = crew(), who = grid(racers); let table = [];
    for (let n = 0; n < c.ids.length; n++) {
      if (n) await sanSang(who); const r = await run(ROADS.find((d) => d.id === c.ids[n]), level, who, `${c.name}, đường ${n + 1}/${c.ids.length}`, wait); if (!r) return 1; addCup(table, r.race); const last = n === c.ids.length - 1, o = cupOrder(table), rows = o.map((q, k) => line(q.i, k + 1, q.total)); if (last) addStars(6);
      const k = await done({ doc: last ? [CO_TEN.cup(people[o[0].i].name), CAU.voTay] : `Hết đường ${n + 1}!`, title: last ? `${esc(people[o[0].i].name)} đoạt cúp!` : `Sau đường ${n + 1}/${c.ids.length}`, rows, stars: last ? 6 : 0, options: last ? [{ icon: 'retry', title: 'Đua lại cúp', color: 'var(--la)' }, { icon: 'map', title: 'Chọn lại', color: 'var(--lam)' }, { icon: 'home', title: 'Về sảnh', color: 'var(--do)' }] : [{ icon: 'play', title: 'Đường tiếp theo', color: 'var(--la)' }, { icon: 'home', title: 'Về sảnh', color: 'var(--do)' }] });
      if (last) { if (k === 0) break; clear(); if (k === 2) goHome(); return k; } if (k === 1) { clear(); goHome(); return 2; }
    }
  }
}

async function main() {
  await document.fonts.load('800 40px Baloo', 'Xích').catch(() => {}); const bg = new Image(); bg.src = shot(ROADS[0].id); scene.background = new THREE.Color('#2f7fa6'); let moiVao = true; if (await VD.tuSanh() || VD.mo) { await dongMan(); input.layout(PADS.menu); }
  for (;;) {
    phase = 'menu'; music('hub'); ambient([]); input.layout(PADS.menu); const back = document.createElement('div'); back.className = 'xl-cho'; back.style.cssText = `background-image:url(${shot(ROADS[Math.floor(Math.random() * ROADS.length)].id)});z-index:0`; document.querySelector('#ui').append(back); let mode, level, pickAt = -1;
    try {
      for (;;) {
        mode = await ui.choose({ title: 'Xích Lô Thần Tốc', doc: moiVao && !VD.on ? ['Xích Lô Thần Tốc', CAU.hdXe] : 'Xích Lô Thần Tốc', sub: VD.on ? 'Xe tự chạy, bạn chỉ cần lái kiểu võ' : 'Xe tự chạy, bạn chỉ cần lái. Giữ B khi vào cua để lấy đà, bấm A để dùng đồ.', options: [{ art: `<img alt="" src="${shot(ROADS[0].id)}">`, title: 'Đua một đường', text: `${LAPS} vòng, 8 xe`, color: '#ee4b33' }, { art: icon('cup'), title: 'Cúp Làng', text: `Ba đường, cộng điểm ${CUP.slice(0, 4).join('-')}…`, color: '#ff9f1c', off: !CUPS.length }, ...(VD.co ? [VD.the()] : [])] }); moiVao = false; if (mode < 0) { goHome(); return; } if (mode === 2) { await VD.menu(); await dongMan(); input.layout(PADS.menu); continue; }
        const hot = (n) => `<span class="xl-ot">${`<img alt="" src="${pic('ot')}">`.repeat(n)}</span>`; const l = await ui.choose({ title: 'Chạy nhanh cỡ nào?', options: [{ art: hot(1), title: 'Dễ', text: OPT['xl.assist'] === 'off' ? 'Chạy từ từ, hợp với bé nhỏ' : 'Có hỗ trợ lái, hợp với bé nhỏ', color: '#43b649' }, { art: hot(2), title: 'Vừa', text: 'Tự lái hoàn toàn, máy đua khá', color: '#ff9f1c' }, { art: hot(3), title: 'Nhanh', text: 'Rất nhanh, máy đua giỏi', color: '#ee4b33' }] }); if (l < 0) continue; level = ['de', 'vua', 'nhanh'][l];
        pickAt = mode === 0 ? await ui.choose({ title: 'Chọn đường đua', dense: true, options: ROADS.map((d) => ({ art: `<img alt="" src="${shot(d.id)}">`, title: d.name, text: 'Mức ' + d.level.toLowerCase(), color: { 'Dễ': '#43b649', 'Vừa': '#ff9f1c', 'Khó': '#ee4b33' }[d.level] })) }) : await ui.choose({ title: 'Chọn cúp', options: CUPS.map((c) => ({ art: `<span class="xl-ba">${c.ids.map((id) => `<img alt="" src="${shot(id)}">`).join('')}</span>`, title: c.name, text: c.text, color: c.color })) }); if (pickAt >= 0) break;
      }
    } finally { back.remove(); }
    if ((mode === 0 ? await single(ROADS[pickAt], level) : await cup(CUPS[pickAt], level)) === 2) return;
  }
}
stage.loop((dt) => { input.poll(); VD.nhip(dt); ui.update(dt); if (ui.paused) return; if (stage.render === draw && world) { update(dt); measure(); } else if (stage.render === veMan) M.man?.tick(dt); });
window.__game = { get race() { return race; }, get phase() { return phase; }, get show() { return show; }, get eyes() { return eyes; }, get hud() { return hud; }, get people() { return people; }, get world() { return world; }, ui, input, stage, gauge, VD, M, single, cup, run, CUPS, ROADS, draw, clear };
main();
