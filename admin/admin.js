import { THREE, sky, dispose } from '/shared/stage.js';
import { free } from '/shared/art/ve.js';
import { makeItem2 } from '/shared/art/items2.js';
import { buildMap2, MAP_LOOK } from '/shared/art/maps2.js';
import { HEROES, WORLDS, makeHero } from '/shared/art/heroes.js';
import { ITEMS, makeItem } from '/shared/art/items.js';
import { ARENAS, NEW_ARENAS } from '/games/non-bay/arenas.js';
import { OPTIONS } from '/shared/options.js';
import { GATES, buildHub, lightHub, hubCamera, animateHub } from '/shared/art/hub.js';
import { icon } from '/shared/icons.js';
import { juice } from '/shared/juice.js';
import { KINDS as KXL, studio as studioXL } from '/admin/xich-lo.js';
import { KINDS as KBM, studio as studioBM } from '/admin/baby-mango.js';
import { KINDS as KVD, studio as studioVD } from '/admin/van-dong.js';
import { SLOTS, drawMusic, stop } from '/admin/nhac.js';
import { PHASES, SEASONS, WEATHERS, EVENTS } from '/shared/season.js';

const $ = (s) => document.querySelector(s);
const MAPS = [...ARENAS, ...NEW_ARENAS].map((a) => ({ id: a.id, world: a.world, name: a.name, note: a.text, def: a }));
const HUB = [{ id: 'dao', world: 'lang', name: 'Đảo sảnh', note: 'Cả ba version dùng chung chỗ đặt cổng, nhà, ao. Bấm vào hình để đổi mùa, giờ, thời tiết, lễ hội.' }];
const HUB_CFG = { phase: 'day', season: 'ha', weather: 'sun', event: null };
/** Các nhóm hình theo từng game, mỗi nhóm một tab. */
const NHOM = { xichlo: { label: 'Xích Lô', kinds: KXL, studio: studioXL }, mango: { label: 'Baby Mango', kinds: KBM, studio: studioBM }, vandong: { label: 'Vận động', kinds: KVD, studio: studioVD } }, XL = { ...KXL, ...KBM, ...KVD };
const KINDS = { hub: { label: 'Sảnh', list: HUB }, hero: { label: 'Nhân vật', list: HEROES }, map: { label: 'Bản đồ', list: MAPS }, item: { label: 'Vật phẩm', list: ITEMS }, ...XL };
const BG = { lang: '#cfe3b8', dochoi: '#ffd9a8', vutru: '#5a3f9e', chung: '#ffdca6' };
const STATUS = { cho: 'Chờ duyệt', duyet: 'Đã duyệt', sua: 'Cần sửa' };
const wide = (k) => k === 'map' || k === 'hub' || !!KINDS[k].wide;
const VN = { 1: 'V1', 2: 'V2', 3: 'V3', 4: 'Quân cờ' };
const vers = (it) => (HEROES.includes(it) ? [1, 2, 3, 4] : [1, 2, 3]).filter((v) => v >= (it.from ?? 1));
let data = { options: {}, review: {} }, tab = 'hero', world = 'all', status = 'all', ver = 0; // ver 0: so sánh cả ba

/* ---------- Xưởng chụp: một renderer cho mọi hình ---------- */
const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
function studio(kind, it, v = 1) {
  const scene = new THREE.Scene(), hemi = new THREE.HemisphereLight('#ffffff', '#b79c7a', 1.75), key = new THREE.DirectionalLight('#fff4de', 2.3), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 900); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = 0.03; key.shadow.radius = 5; scene.add(hemi, key, key.target);
  if (kind === 'hub') {
    const w = buildHub(v, { ...HUB_CFG }, { games: GATES.map((g) => ({ ...g })), stars: 40 }); scene.add(w.root); Object.assign(key.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, far: 90 }); lightHub(w, { scene, sun: key, hemi }); cam.fov = 38;
    return { hub: true, scene, cam, w: 960, h: 540, root: w.root, tick: (dt, t) => { animateHub(w, dt, t, w.cfg.weather === 'storm' && t % 7 < 0.25 ? 1 : 0); key.intensity = w.sun; }, aim: (a) => { hubCamera(w, cam, 0); const p = cam.position, y = p.y, q = Math.hypot(p.x, p.z); cam.position.set(Math.sin(a) * q, y, Math.cos(a) * q); cam.lookAt(0, v > 1 ? 2.1 : -0.6, 0); } };
  }
  const small = () => { key.position.set(-3, 6, 5); Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, far: 16 }); const rim = new THREE.DirectionalLight('#cfe4ff', 1.1); rim.position.set(4, 3, -5); const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.24 })); floor.receiveShadow = true; scene.add(rim, floor); };
  if (it.one) return { scene, cam, one: true, ...(KBM[kind] ? studioBM : KVD[kind] ? studioVD : studioXL)(kind, it, v, { scene, hemi, key, cam, small }) };
  if (kind === 'map') {
    const root = new THREE.Group(); scene.add(root);
    if (v > 1) { const L = (v > 2 && MAP_LOOK[it.id + v]) || MAP_LOOK[it.id], w = buildMap2(it.id, root, v); hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2]; key.color.set(L.sun[0]); key.intensity = L.sun[1]; key.position.set(...L.sun[2]); Object.assign(key.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, far: 90 }); key.shadow.radius = 3; cam.fov = 36; return { scene, cam, w: 960, h: 540, root, tick: (dt, t) => w.update?.(dt, t), aim: (a) => { cam.position.set(Math.sin(a) * 18.5, 17, Math.cos(a) * 18.5); cam.lookAt(0, 0, -0.6 * Math.cos(a)); } }; }
    scene.add(sky(...it.def.sky)); const w = it.def.build(root); key.position.set(-12, 24, 10); Object.assign(key.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, far: 80 }); if (it.def.dark) { hemi.intensity = 0.62; key.intensity = 0.3; hemi.color.set('#a9a0ff'); } else if (it.world === 'vutru') { hemi.intensity = 1.5; key.intensity = 2; }
    cam.fov = 36; return { scene, cam, w: 960, h: 540, tick: (dt, t) => w.update?.(dt, t), aim: (a) => { cam.position.set(Math.sin(a) * 14.5, 20.5, Math.cos(a) * 14.5); cam.lookAt(0, 0, 0.6 * Math.cos(a)); }, root };
  }
  key.position.set(-3, 6, 5); Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2.5, bottom: -2, far: 16 }); const rim = new THREE.DirectionalLight('#cfe4ff', 1.1); rim.position.set(4, 3, -5); scene.add(rim);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.24 })); floor.receiveShadow = true; scene.add(floor);
  const o = kind === 'hero' ? makeHero(it.id, { color: '#e23d28', v }) : v > 1 ? makeItem2(it.id, v) : makeItem(it.id); scene.add(o); let cy = v > 1 ? 1.02 : 1, d = v === 4 ? 5.3 : v > 2 ? 4.9 : v > 1 ? 4.6 : 4.35;
  if (kind === 'item') { const b = new THREE.Box3().setFromObject(v > 1 ? o.children[0] : o), c = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).length() / 2; o.position.set(-c.x, -b.min.y + 0.08, -c.z); cy = c.y - b.min.y + 0.05; d = r * (v > 2 ? 3.7 : 3.9); }
  return { scene, cam, w: 600, h: 540, root: o, tick: (dt, t, run) => { if (kind === 'hero') o.pose(dt, { speed: run ? 1 : 0 }); else o.tick?.(t); }, aim: (a) => { cam.position.set(Math.sin(a) * d, cy + d * (kind === 'item' ? 0.34 : 0.13), Math.cos(a) * d); cam.lookAt(0, cy, 0); } };
}
function shoot(s, canvas) { const w = canvas.width, h = canvas.height; R.setSize(w, h, false); s.cam.aspect = w / h; s.cam.updateProjectionMatrix(); s.ve ? s.ve(R, w, h) : R.render(s.scene, s.cam); const x = canvas.getContext('2d'); x.clearRect(0, 0, w, h); x.drawImage(R.domElement, 0, 0); s.over?.(x, w, h); }
const drop = (s, v) => { v > 1 || s.hub || s.one ? free(s.root) : dispose(s.root); s.scene.traverse((o) => { if (o.isLight) o.dispose(); else if (o.isMesh) o.geometry.dispose(); }); };
const queue = []; let busy = false;
function pump() { if (busy) return; busy = true; const step = () => { const j = queue.shift(); if (!j) { busy = false; return; } if (j.c[0].isConnected) { const s = studio(j.kind, j.it, j.v); for (let i = 0; i < 3; i++) s.tick(0.03, 1.2); j.c.forEach((c, i) => { s.aim(wide(j.kind) ? 0 : 0.42, s.one ? (j.shot?.[i] ?? i) : undefined); shoot(s, c); c.dataset.done = '1'; }); drop(s, j.v); } setTimeout(step, 0); }; step(); }

/* ---------- Lưu ---------- */
async function put(body) {
  $('#saved').textContent = 'Đang lưu…';
  try { const r = await fetch('/api/admin', { method: 'PUT', body: JSON.stringify(body) }); if (!r.ok) throw 0; if (body.id) { const k = await (await fetch('/api/admin')).json(); data.review[body.id] = k.review[body.id]; } $('#saved').textContent = 'Đã lưu ' + new Date().toLocaleTimeString('vi-VN'); } catch { $('#saved').textContent = 'Chưa lưu được. Kiểm tra server rồi thử lại'; }
}
const rev = (kind, id) => data.review[`${kind}:${id}`] ?? { status: 'cho', note: '', on: true, v: 3 };
function setRev(kind, id, part) { const r = { ...rev(kind, id), ...part }; data.review[`${kind}:${id}`] = r; put({ id: `${kind}:${id}`, status: r.status, note: r.note, on: r.on, v: r.v ?? 1, ...(r.vs ? { vs: r.vs } : {}) }); drawTabs(); }
/** Sảnh và hình Xích Lô duyệt được nhiều bản cùng lúc. */
const many = (kind) => kind === 'hub' || !!XL[kind];
/** Các version đã duyệt của một hình. */
const okV = (r) => (r.status !== 'duyet' ? [] : r.vs ?? [r.v ?? 1]);

/* ---------- Giao diện ---------- */
const TAB = { hero: 'users', map: 'map', item: 'throw', hub: 'home', xichlo: 'flag', mango: 'trung', vandong: 'vandong', nhac: 'trong', opt: 'fix' };
function drawTabs() {
  const done = (k) => KINDS[k].list.filter((i) => rev(k, i.id).status === 'duyet').length, sum = (g, f) => Object.keys(g).reduce((n, k) => n + f(k), 0);
  $('#tabs').innerHTML = [...Object.entries(KINDS).filter(([k]) => !XL[k]).map(([k, v]) => [k, v.label, `${done(k)}/${v.list.length}`]), ...Object.entries(NHOM).map(([k, q]) => [k, q.label, `${sum(q.kinds, done)}/${sum(q.kinds, (n) => q.kinds[n].list.length)}`]), ['nhac', 'Nhạc nền', `${SLOTS.filter((i) => rev('nhac', i.id).status === 'duyet').length}/${SLOTS.length}`], ['opt', 'Cấu hình', '']].map(([k, l, n]) => `<button class="gb sm" role="tab" data-k="${k}" aria-selected="${k === tab}">${icon(TAB[k])}${l}${n ? `<small>${n}</small>` : ''}</button>`).join('');
}
$('#tabs').onclick = (e) => { const b = e.target.closest('button'); if (b) { tab = b.dataset.k; location.hash = tab; draw(); } };
function draw() {
  queue.length = 0; stop(); drawTabs(); const f = $('#filters'), m = $('#list'); f.innerHTML = ''; m.innerHTML = '';
  if (tab === 'opt') return drawOptions(m);
  if (tab === 'nhac') return drawMusic(m, (id) => rev('nhac', id), (id, p) => setRev('nhac', id, p));
  const xl = NHOM[tab]?.kinds, chip = (g, k, l, cur) => `<button class="gb sm light" data-g="${g}" data-k="${k}" aria-pressed="${cur === k}">${l}</button>`;
  if (ver === 4 && tab !== 'hero') ver = 0; f.innerHTML = (['So sánh các version', 'Version 1', 'Version 2', 'Version 3', ...(tab === 'hero' ? ['Quân cờ'] : [])].map((l, i) => chip('v', i, l, ver)).join('') + '<i></i>') + (tab === 'hub' || xl ? '' : chip('w', 'all', 'Cả ba thế giới', world) + Object.entries(WORLDS).map(([k, l]) => chip('w', k, l, world)).join('') + '<i></i>') + chip('s', 'all', 'Mọi trạng thái', status) + Object.entries(STATUS).map(([k, l]) => chip('s', k, l, status)).join('');
  let any = false; if (xl) for (const [k, q] of Object.entries(xl)) { const list = q.list.filter((i) => status === 'all' || rev(k, i.id).status === status); for (const { label, note, set } of q.sets ?? [q]) { const l = set ? list.filter((i) => i.set === set) : list; if (!l.length) continue; any = true; m.insertAdjacentHTML('beforeend', `<h2 class="world">${label}</h2><p class="lead">${note}</p>`); const g = document.createElement('div'); g.className = `grid ${ver ? 'mot' : 'ba'} ${k}`; m.append(g); for (const it of l) g.append(card(k, it)); } } else
  for (const [w, wl] of Object.entries(WORLDS)) {
    const list = KINDS[tab].list.filter((i) => i.world === w && (tab === 'hub' || world === 'all' || world === w) && (status === 'all' || rev(tab, i.id).status === status)); if (!list.length) continue; any = true;
    m.insertAdjacentHTML('beforeend', tab === 'hub' ? '' : `<h2 class="world">${wl}</h2>`); const g = document.createElement('div'); g.className = `grid ${tab}${ver ? '' : ' ba'}${!ver && tab === 'hero' ? ' bon' : ''}`; m.append(g); for (const it of list) if (!ver || vers(it).includes(ver)) g.append(card(tab, it));
  }
  if (!any) m.textContent = 'Không có hình nào khớp bộ lọc này.'; pump();
}
$('#filters').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; b.dataset.g === 'v' ? (ver = +b.dataset.k) : b.dataset.g === 'w' ? (world = b.dataset.k) : (status = b.dataset.k); draw(); };
function card(kind, it) {
  const el = document.createElement('article'), vs = it.mot ? [3] : ver ? [ver] : vers(it), ten = (v) => (it.mot ? '' : VN[v]), cams = KINDS[kind].cams, cmp = KINDS[kind].so ?? [0], pics = !it.one ? vs.map((v) => [v, VN[v]]) : it.mot ? cams.map((l, i) => [3, l, i]) : ver ? cams.map((l, i) => [ver, l, i]) : cmp.flatMap((i) => vs.map((v) => [v, cams[i] && cmp.length > 1 ? `${VN[v]} · ${cams[i]}` : VN[v], i])), size = wide(kind) ? [960, 540] : [600, 540]; el.style.setProperty('--bg', BG[it.world]);
  el.innerHTML = `<div class="pics">${!ver && it.from > 1 && !it.mot ? `<div class="pic none">Nhân vật mới, chỉ có từ V2</div>` : ''}${pics.map(([v, l]) => `<button class="pic" data-v="${v}" aria-label="Xoay xem ${it.name} ${l}"><canvas width="${size[0]}" height="${size[1]}"></canvas>${l ? `<b>${l}</b>` : ''}</button>`).join('')}</div><div class="info"><h3><span>${it.name}</span><input class="sw" type="checkbox" role="switch" aria-label="Bật ${it.name}"></h3><p>${it.type ? `<b>${it.type}.</b> ` : ''}${it.note}</p><div class="acts">${vs.map((v) => `<button class="gb sm light ok" data-v="${v}">${icon('check')}<span>${`Duyệt ${ten(v)}`.trim()}</span></button>`).join('')}<button class="gb sm light fix">${icon('fix')}<span>Cần sửa</span></button></div><textarea aria-label="Ghi chú sửa cho ${it.name}" placeholder="Anh muốn sửa gì? Ghi rõ version nếu cần" maxlength="500"></textarea></div>`;
  const ta = el.querySelector('textarea'), sw = el.querySelector('.sw');
  const paint = () => { const r = rev(kind, it.id); el.className = `card ${r.status} ${r.on ? '' : 'off'}`; sw.checked = r.on; ta.hidden = r.status !== 'sua'; if (document.activeElement !== ta) ta.value = r.note; el.querySelectorAll('[data-v]').forEach((b) => b.classList.toggle('sel', okV(r).includes(+b.dataset.v))); };
  const set = (p) => { setRev(kind, it.id, p); paint(); }, now = () => rev(kind, it.id);
  el.querySelectorAll('.ok').forEach((b) => { b.onclick = () => { const v = +b.dataset.v, r = now(); if (many(kind)) { const l = okV(r), vs = l.includes(v) ? l.filter((k) => k !== v) : [...l, v].sort(); set(vs.length ? { status: 'duyet', vs, v: vs.at(-1) } : { status: 'cho', vs: undefined }); return; } set({ status: r.status === 'duyet' && r.v === v ? 'cho' : 'duyet', v }); }; }); el.querySelector('.fix').onclick = () => { set({ status: now().status === 'sua' ? 'cho' : 'sua', ...(ver ? { v: ver } : {}) }); if (!ta.hidden) ta.focus(); };
  sw.onchange = () => set({ on: sw.checked }); ta.onchange = () => set({ note: ta.value }); el.querySelectorAll('button.pic').forEach((b) => { b.onclick = () => open(kind, it, +b.dataset.v); });
  paint(); const cs = [...el.querySelectorAll('button.pic canvas')]; if (it.one) for (const v of vs) { const at = pics.flatMap((p, i) => (p[0] === v ? [i] : [])); queue.push({ c: at.map((i) => cs[i]), shot: at.map((i) => pics[i][2]), kind, it, v }); } else cs.forEach((c, i) => queue.push({ c: [c], kind, it, v: pics[i][0] })); return el;
}
function drawOptions(m) {
  const d = document.createElement('div'); d.className = 'opts'; m.append(d);
  for (const g of OPTIONS) {
    const f = document.createElement('fieldset'); f.innerHTML = `<legend>${g.group}</legend>`; d.append(f);
    for (const o of g.items) {
      const row = document.createElement('label'); row.className = 'row'; const v = data.options[o.key];
      row.innerHTML = `<span>${o.label}${o.live ? '' : '<small>chưa nối vào game</small>'}</span>` + (o.type === 'bool' ? `<input class="sw" type="checkbox" role="switch" ${v ? 'checked' : ''}>` : o.type === 'num' ? `<input type="number" min="${o.min}" max="${o.max}" value="${v}">` : `<select>${Object.entries(o.list).sort((a, b) => (b[0] === 'auto') - (a[0] === 'auto')).map(([k, l]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`);
      const c = row.querySelector('input,select'); c.onchange = () => { let q = o.type === 'bool' ? c.checked : c.value; if (o.type === 'num') { q = Math.max(o.min, Math.min(o.max, Math.round(Number(c.value) || o.def))); c.value = q; } data.options[o.key] = q; put({ key: o.key, value: q }); }; f.append(row);
    }
  }
}

/* ---------- Xoay xem lớn ---------- */
let live = null, run = false;
const moveLabel = () => (KINDS[live.kind].move ?? ['Cho chạy', 'Đứng yên'])[+run];
function open(kind, it, v = 1) {
  if (live) drop(live.s, live.v); const s = studio(kind, it, v); live = { kind, it, v, s, a: wide(kind) ? 0 : 0.42, t: 0, spin: !wide(kind), last: performance.now() }; run = false; $('#big').style.background = BG[it.world]; $('#vname').textContent = it.name; $('#vers').innerHTML = (it.mot ? [] : vers(it)).map((k) => `<button class="gb sm light" data-v="${k}" aria-pressed="${k === v}">${VN[k]}</button>`).join(''); $('#vnote').textContent = it.note; $('#move').hidden = kind !== 'hero' && !KINDS[kind].move; drawSky(kind === 'hub'); $('#move').textContent = moveLabel(); if (!$('#view').open) { $('#view').showModal(); requestAnimationFrame(frame); }
}
const SKY = { phase: ['Giờ', PHASES], season: ['Mùa', SEASONS], weather: ['Thời tiết', WEATHERS], event: ['Lễ hội', { '': 'Không', ...EVENTS }] };
function drawSky(show) {
  const b = $('#sky'); b.hidden = !show; if (!show) return;
  b.innerHTML = Object.entries(SKY).map(([k, [l, o]]) => `<label>${l}<select data-k="${k}">${Object.entries(o).map(([q, t]) => `<option value="${q}" ${q === (HUB_CFG[k] ?? '') ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`).join('');
}
$('#sky').onchange = (e) => { HUB_CFG[e.target.dataset.k] = e.target.value || null; if (live) open(live.kind, live.it, live.v); };
function frame(now) { if (!live) return; const dt = Math.min(0.05, (now - live.last) / 1000); live.last = now; live.t += dt; if (live.spin) live.a += dt * 0.6; live.s.tick(dt, live.t, run); live.s.aim(live.a); shoot(live.s, $('#big')); requestAnimationFrame(frame); }
$('#view').onclose = () => { if (live) { drop(live.s, live.v); live = null; } pump(); }; $('#vers').onclick = (e) => { const b = e.target.closest('button'); if (b && live) open(live.kind, live.it, +b.dataset.v); }; $('#close').onclick = () => $('#view').close(); $('#move').onclick = () => { run = !run; $('#move').textContent = moveLabel(); };
$('#big').onpointerdown = (e) => { if (!live) return; live.spin = false; live.x = e.clientX; $('#big').setPointerCapture(e.pointerId); }; $('#big').onpointermove = (e) => { if (live?.x == null) return; live.a -= (e.clientX - live.x) * 0.008; live.x = e.clientX; }; $('#big').onpointerup = () => { if (live) live.x = null; };

/** Mở lại tab thì lấy dữ liệu mới: chỗ khác có thể đã duyệt trong lúc tab này nằm chờ, bấm trên dữ liệu cũ sẽ ghi đè mất. */
async function fresh() { try { const d = await (await fetch('/api/admin')).json(); if (JSON.stringify(d) === JSON.stringify(data)) return; const typing = document.activeElement?.matches?.('textarea,input[type=number]'); data = d; if (!typing) draw(); } catch { /* server tắt thì giữ nguyên */ } }
addEventListener('focus', fresh); document.addEventListener('visibilitychange', () => { if (!document.hidden) fresh(); });
try { data = await (await fetch('/api/admin')).json(); } catch { $('#saved').textContent = 'Không đọc được dữ liệu từ server'; }
const isTab = (h) => (KINDS[h] && !XL[h]) || ['opt', 'nhac', ...Object.keys(NHOM)].includes(h); if (isTab(location.hash.slice(1))) tab = location.hash.slice(1); draw(); juice(); window.__admin = { queue, studio, drop, R };

addEventListener("hashchange", () => { const h = location.hash.slice(1); if (h !== tab && isTab(h)) { tab = h; draw(); } fresh(); });
