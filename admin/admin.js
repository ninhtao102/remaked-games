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
import { mountPadTest } from '/shared/thu-tay-cam.js';
import { TRO } from '/games/em-be-xoai/danh-sach.js';
import { chiaNhom, conCho, demCho, docDiaChi } from '/admin/nhom.js';
import { PHASES, SEASONS, WEATHERS, EVENTS } from '/shared/season.js';

const $ = (s) => document.querySelector(s);
const MAPS = [...ARENAS, ...NEW_ARENAS].map((a) => ({ id: a.id, world: a.world, name: a.name, note: a.text, def: a }));
const HUB = [{ id: 'dao', world: 'lang', name: 'Đảo sảnh', note: 'Cả ba version dùng chung chỗ đặt cổng, nhà, ao. Bấm vào hình để đổi mùa, giờ, thời tiết, lễ hội.' }];
const HUB_CFG = { phase: 'day', season: 'ha', weather: 'sun', event: null };
const XL = { ...KXL, ...KBM, ...KVD };
const KINDS = { hub: { label: 'Sảnh', list: HUB }, hero: { label: 'Nhân vật', list: HEROES }, map: { label: 'Bản đồ', list: MAPS }, item: { label: 'Vật phẩm', list: ITEMS }, ...XL };
/** Ba cấp tab: nhóm › tab › mục. */
const CAY = chiaNhom(KINDS, { WORLDS, OPTIONS, xichlo: Object.keys(KXL), mango: Object.keys(KBM), vandong: Object.keys(KVD), tenTro: Object.fromEntries(TRO.map((t) => [t.so, t.ten])) });
const BG = { lang: '#cfe3b8', dochoi: '#ffd9a8', vutru: '#5a3f9e', chung: '#ffdca6' };
const STATUS = { cho: 'Chờ duyệt', duyet: 'Đã duyệt', sua: 'Cần sửa' };
const wide = (k) => k === 'map' || k === 'hub' || !!KINDS[k].wide;
const VN = { 1: 'V1', 2: 'V2', 3: 'V3', 4: 'Quân cờ' };
const vers = (it) => (HEROES.includes(it) ? [1, 2, 3, 4] : [1, 2, 3]).filter((v) => v >= (it.from ?? 1));
let data = { options: {}, review: {} }, nhom = 'cho', tab = 'tatca', muc = 'all', status = 'all', ver = 0; // ver 0: so sánh cả ba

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
  try { const r = await fetch('/api/admin', { method: 'PUT', body: JSON.stringify(body) }); if (!r.ok) throw 0; if (body.id) { const k = await (await fetch('/api/admin')).json(); data.review[body.id] = k.review[body.id]; } $('#saved').textContent = 'Đã lưu ' + new Date().toLocaleTimeString('vi-VN'); } catch {
    $('#saved').textContent = 'Chưa lưu được'; const b = $('#bao-duyet'); clearTimeout(hoan); b.innerHTML = '<span>Chưa lưu được, em đã trả hình về như cũ. Server có thể đang chạy bản cũ hoặc đã tắt, khởi động lại rồi thử lại.</span>'; b.hidden = false; hoan = setTimeout(() => { b.hidden = true; }, 12000);
    // Server không nhận thì trả hình về đúng như server đang giữ, không để trang báo xanh mà thật ra chưa lưu
    if (body.id) { try { const k = await (await fetch('/api/admin')).json(); if (k.review[body.id]) data.review[body.id] = k.review[body.id]; else delete data.review[body.id]; veLai(); } catch { /* server tắt hẳn */ } }
  }
}
const rev = (kind, id) => data.review[`${kind}:${id}`] ?? { status: 'cho', note: '', on: true, v: 3 };
function setRev(kind, id, part, ve = true) { const r = { ...rev(kind, id), ...part }; data.review[`${kind}:${id}`] = r; put({ id: `${kind}:${id}`, status: r.status, note: r.note, on: r.on, v: r.v ?? 1, ...(r.vs ? { vs: r.vs } : {}) }); if (ve) { drawTabs(); demMuc(); } }
/** Sảnh và hình Xích Lô duyệt được nhiều bản cùng lúc. */
const many = (kind) => kind === 'hub' || !!XL[kind];
/** Các version đã duyệt của một hình. */
const okV = (r) => (r.status !== 'duyet' ? [] : r.vs ?? [r.v ?? 1]);

/* ---------- Giao diện ---------- */
let endPad = null; // dọn trang thử tay cầm khi rời tab
const nho = (() => { try { return JSON.parse(localStorage.getItem('xuong.tab')) ?? {}; } catch { return {}; } })(); // nhóm nào lần trước đang xem tab nào
const cho = (t) => demCho(t, rev, SLOTS), choNhom = (g) => g.tab.reduce((n, t) => n + cho(t), 0), so = (n) => (n ? `<small aria-label="${n} hình chờ duyệt">${n}</small>` : '');
const mucCho = (m) => m.list.filter((i) => conCho(rev(m.kind, i.id))).length, coHinh = (t) => !!t.muc || t.id === 'nhac';
/** Hộp Chờ duyệt gom mọi hình còn chờ ở mọi nhóm; tab của nó là các nhóm còn việc, và nhóm đang xem dù vừa duyệt xong. */
const hopCho = () => ({ id: 'cho', label: 'Chờ duyệt', icon: 'check', tab: [{ id: 'tatca', label: 'Tất cả', icon: 'check' }, ...CAY.filter((g) => choNhom(g) || (nhom === 'cho' && tab === g.id))] });
const cacNhom = () => [hopCho(), ...CAY], dangNhom = () => cacNhom().find((g) => g.id === nhom), dangTab = () => dangNhom().tab.find((t) => t.id === tab) ?? dangNhom().tab[0];
function drawTabs() {
  const tong = CAY.reduce((n, g) => n + choNhom(g), 0), nut = (cap, q, chon, n, xong) => `<button class="gb sm" role="tab" data-cap="${cap}" data-k="${q.id}" aria-selected="${chon}">${icon(q.icon)}${q.label}${n ? so(n) : xong ? `<small class="xong" aria-label="đã duyệt hết">✓</small>` : ''}</button>`;
  $('#tabs').innerHTML = cacNhom().map((g) => nut('nhom', g, g.id === nhom, g.id === 'cho' ? tong : choNhom(g), g.id !== 'opt')).join('');
  $('#tabs2').innerHTML = dangNhom().tab.map((t) => (nhom === 'cho' ? nut('tab', t, t.id === tab, t.id === 'tatca' ? tong : choNhom(t), true) : nut('tab', t, t.id === tab, cho(t), coHinh(t)))).join('');
}
function toi(g, t, m = 'all', luu = true) {
  nhom = g; const G = dangNhom(); tab = (G.tab.find((q) => q.id === t) ?? G.tab.find((q) => q.id === nho[g]) ?? (g === 'cho' ? null : G.tab.find((q) => cho(q))) ?? G.tab[0]).id; muc = m ?? 'all'; if (g !== 'cho') nho[g] = tab; try { localStorage.setItem('xuong.tab', JSON.stringify(nho)); } catch { /* chế độ riêng tư */ }
  const h = `#${g}/${tab}${muc === 'all' ? '' : '/' + muc}`; if (luu && location.hash !== h) history.pushState(null, '', h); draw(); scrollTo(0, 0); for (const b of document.querySelectorAll('#tabs [aria-selected=true],#tabs2 [aria-selected=true],#filters [data-g=m][aria-pressed=true]')) { const h = b.parentElement; h.scrollLeft = b.offsetLeft - h.offsetLeft - 60; }
}
$('#tabs').onclick = $('#tabs2').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.cap === 'nhom') toi(b.dataset.k); else toi(nhom, b.dataset.k); $(b.dataset.cap === 'nhom' ? '#tabs' : '#tabs2').querySelector('[aria-selected=true]')?.focus({ preventScroll: true }); };
/** Các mục đang phải bày ra: [{ m, list, ten }]. */
function mucBay() {
  const loc = (m) => m.list.filter((i) => status === 'all' || rev(m.kind, i.id).status === status);
  if (nhom === 'cho') return CAY.filter((g) => tab === 'tatca' || g.id === tab).flatMap((g) => g.tab.flatMap((t) => (t.muc ?? []).map((m) => ({ m, list: m.list.filter((i) => conCho(rev(m.kind, i.id))), ten: [g.label, t.label, m.label].filter((x, i, l) => l.indexOf(x) === i).join(' › ') })))).filter((q) => q.list.length);
  return (dangTab().muc ?? []).filter((m) => muc === 'all' || m.id === muc).map((m) => ({ m, list: loc(m), ten: m.label })).filter((q) => q.list.length);
}
let bay = [];
function draw() {
  queue.length = 0; stop(); endPad = endPad?.(); drawTabs(); const f = $('#filters'), m = $('#list'), t = dangTab(); f.innerHTML = ''; m.innerHTML = ''; bay = [];
  if (t.id === 'taycam') { endPad = mountPadTest(m); return; }
  if (t.opt) return drawOptions(m, t.opt);
  if (t.id === 'nhac') return drawMusic(m, (id) => rev('nhac', id), (id, p) => setRev('nhac', id, p));
  const chip = (g, k, l, cur) => `<button class="gb sm light" data-g="${g}" data-k="${k}" aria-pressed="${cur === k}">${l}</button>`, hang = (ten, l) => (l.length > 1 ? `<div class="loc" role="group" aria-label="${ten}"><b>${ten}</b>${l.join('')}</div>` : '');
  if (ver === 4 && tab !== 'hero') ver = 0; bay = mucBay(); const coBan = (nhom === 'cho' ? bay.map((q) => q.m) : t.muc).some((q) => q.list.some((i) => !i.mot));
  f.innerHTML = (nhom !== 'cho' && t.muc.length > 1 ? hang('Mục', [chip('m', 'all', 'Tất cả', muc), ...t.muc.map((q) => chip('m', q.id, `${q.label}<span class="dem"></span>`, muc))]) : '')
    + (coBan ? hang('Bản', ['So sánh', 'V1', 'V2', 'V3', ...(tab === 'hero' ? ['Quân cờ'] : [])].map((l, i) => chip('v', i, l, ver))) : '') + (nhom === 'cho' ? '' : hang('Trạng thái', [chip('s', 'all', 'Tất cả', status), ...Object.entries(STATUS).map(([k, l]) => chip('s', k, l, status))]));
  for (const { m: q, list, ten } of bay) {
    const k = q.kind, s = document.createElement('section'), g = document.createElement('div'); s.className = 'muc-hinh'; s.innerHTML = `<div class="dau"><h2 class="world">${ten}</h2><button class="gb sm yel ca" hidden></button></div>${q.note ? `<p class="lead">${q.note}</p>` : ''}`; g.className = `grid ${k} ${ver ? 'mot' : 'ba'}${!ver && k === 'hero' ? ' bon' : ''}`; for (const it of list) if (it.mot || !ver || vers(it).includes(ver)) g.append(card(k, it)); s.append(g); m.append(s); s.querySelector('.ca').onclick = () => duyetCa(q, list);
  }
  if (nhom === 'cho' && tab === 'tatca' && cho({ id: 'nhac' })) m.insertAdjacentHTML('beforeend', '<p class="lead">Nhạc nền còn chỗ chờ duyệt, mở ở Dùng chung › Nhạc nền.</p>');
  if (!bay.length) m.innerHTML = `<p class="trong">${nhom === 'cho' ? 'Không còn hình nào chờ anh duyệt.' : 'Không có hình nào khớp bộ lọc này.'}</p>`; demMuc(); pump();
}
/** Số chờ trên từng mục, và nút duyệt cả mục. Chỉ sửa chữ, không vẽ lại hình, để đang duyệt thì trang không nhảy. */
function demMuc() {
  const t = dangTab(); if (t?.muc) document.querySelectorAll('#filters [data-g=m]').forEach((b) => { const q = t.muc.find((x) => x.id === b.dataset.k), d = b.querySelector('.dem'); if (q && d) d.innerHTML = so(mucCho(q)); });
  document.querySelectorAll('.muc-hinh').forEach((s, i) => { const b = s.querySelector('.ca'), q = bay[i]; if (!q) return; const n = canDuyet(q.m, q.list).length; b.hidden = n < 2; b.textContent = `Duyệt cả ${n} hình${q.list.every((x) => x.mot) ? '' : ver ? `, bản ${VN[ver]}` : many(q.m.kind) ? ', đủ các bản' : ', bản V3'}`; });
}
/** Hình bấm "Cần sửa" hay đang tắt thì nút duyệt cả mục không đụng tới. */
const canDuyet = (m, list) => list.filter((i) => (i.mot || !ver || vers(i).includes(ver)) && rev(m.kind, i.id).on !== false && rev(m.kind, i.id).status === 'cho');
let hoan = null;
function duyetCa(m, list) {
  const l = canDuyet(m, list).map((i) => [i, { ...rev(m.kind, i.id) }]); for (const [i] of l) { const vs = i.mot ? [3] : ver ? [ver] : many(m.kind) ? vers(i) : [3]; setRev(m.kind, i.id, { status: 'duyet', v: vs.at(-1), ...(many(m.kind) ? { vs } : {}) }, false); }
  veLai(); clearTimeout(hoan); const b = $('#bao-duyet'); b.innerHTML = `<span>Đã duyệt ${l.length} hình trong "${m.label}".</span><button class="gb sm yel">Hoàn tác</button>`; b.hidden = false; hoan = setTimeout(() => { b.hidden = true; }, 12000);
  b.querySelector('button').onclick = () => { for (const [i, cu] of l) setRev(m.kind, i.id, { vs: undefined, ...cu }, false); b.hidden = true; veLai(); };
}
const veLai = () => { document.querySelectorAll('.card').forEach((c) => c.paint?.()); drawTabs(); demMuc(); };
$('#filters').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.g === 'm') return toi(nhom, tab, b.dataset.k); b.dataset.g === 'v' ? (ver = +b.dataset.k) : (status = b.dataset.k); draw(); };
function card(kind, it) {
  const el = document.createElement('article'), vs = it.mot ? [3] : ver ? [ver] : vers(it), ten = (v) => (it.mot ? '' : VN[v]), cams = KINDS[kind].cams, cmp = KINDS[kind].so ?? [0], pics = !it.one ? vs.map((v) => [v, VN[v]]) : it.mot ? cams.map((l, i) => [3, l, i]) : ver ? cams.map((l, i) => [ver, l, i]) : cmp.flatMap((i) => vs.map((v) => [v, cams[i] && cmp.length > 1 ? `${VN[v]} · ${cams[i]}` : VN[v], i])), size = wide(kind) ? [960, 540] : [600, 540]; el.style.setProperty('--bg', BG[it.world]);
  el.innerHTML = `<div class="pics">${!ver && it.from > 1 && !it.mot ? `<div class="pic none">Nhân vật mới, chỉ có từ V2</div>` : ''}${pics.map(([v, l]) => `<button class="pic" data-v="${v}" aria-label="Xoay xem ${it.name} ${l}"><canvas width="${size[0]}" height="${size[1]}"></canvas>${l ? `<b>${l}</b>` : ''}</button>`).join('')}</div><div class="info"><h3><span>${it.name}</span><input class="sw" type="checkbox" role="switch" aria-label="Bật ${it.name}"></h3><p>${it.type ? `<b>${it.type}.</b> ` : ''}${it.note}</p><div class="acts">${vs.map((v) => `<button class="gb sm light ok" data-v="${v}">${icon('check')}<span>${`Duyệt ${ten(v)}`.trim()}</span></button>`).join('')}<button class="gb sm light fix">${icon('fix')}<span>Cần sửa</span></button></div><textarea aria-label="Ghi chú sửa cho ${it.name}" placeholder="Anh muốn sửa gì? Ghi rõ version nếu cần" maxlength="500"></textarea></div>`;
  const ta = el.querySelector('textarea'), sw = el.querySelector('.sw');
  const paint = () => { const r = rev(kind, it.id); el.className = `card ${r.status} ${r.on ? '' : 'off'}`; sw.checked = r.on; ta.hidden = r.status !== 'sua'; if (document.activeElement !== ta) ta.value = r.note; el.querySelectorAll('[data-v]').forEach((b) => b.classList.toggle('sel', okV(r).includes(+b.dataset.v))); };
  const set = (p) => { setRev(kind, it.id, p); paint(); }, now = () => rev(kind, it.id);
  el.querySelectorAll('.ok').forEach((b) => { b.onclick = () => { const v = +b.dataset.v, r = now(); if (many(kind)) { const l = okV(r), vs = l.includes(v) ? l.filter((k) => k !== v) : [...l, v].sort(); set(vs.length ? { status: 'duyet', vs, v: vs.at(-1) } : { status: 'cho', vs: undefined }); return; } set({ status: r.status === 'duyet' && r.v === v ? 'cho' : 'duyet', v }); }; }); el.querySelector('.fix').onclick = () => { set({ status: now().status === 'sua' ? 'cho' : 'sua', ...(ver ? { v: ver } : {}) }); if (!ta.hidden) ta.focus(); };
  sw.onchange = () => set({ on: sw.checked }); ta.onchange = () => set({ note: ta.value }); el.querySelectorAll('button.pic').forEach((b) => { b.onclick = () => open(kind, it, +b.dataset.v); });
  el.paint = paint; paint(); const cs = [...el.querySelectorAll('button.pic canvas')]; if (it.one) for (const v of vs) { const at = pics.flatMap((p, i) => (p[0] === v ? [i] : [])); queue.push({ c: at.map((i) => cs[i]), shot: at.map((i) => pics[i][2]), kind, it, v }); } else cs.forEach((c, i) => queue.push({ c: [c], kind, it, v: pics[i][0] })); return el;
}
function drawOptions(m, nhomCh) {
  const d = document.createElement('div'); d.className = 'opts'; m.append(d);
  for (const g of OPTIONS) if (nhomCh.includes(g.group)) {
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
/** Mở theo địa chỉ. Không ghi gì thì vào hộp Chờ duyệt nếu còn việc. */
function theoDiaChi() { const d = docDiaChi(CAY, location.hash) ?? (CAY.some((g) => choNhom(g)) ? ['cho'] : ['chung']); toi(d[0], d[1], d[2], false); history.replaceState(null, '', `#${nhom}/${tab}${muc === 'all' ? '' : '/' + muc}`); }
theoDiaChi(); juice(); window.__admin = { queue, studio, drop, R };
addEventListener('popstate', () => { theoDiaChi(); fresh(); });
