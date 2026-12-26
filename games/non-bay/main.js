import { THREE, createStage, G, mesh, sky, put, rand, pick, clamp, damp, Puffs, Rings, toScreen, wrapAngle, dispose, glow } from '/shared/stage.js';
import { makeHat } from '/shared/cast.js';
import { makeHero } from '/shared/art/heroes.js';
import { Input } from '/shared/input.js';
import { UI, esc, lineup, rankBy, goHome, addStars } from '/shared/ui.js';
import { music, sfx, voice, ambient } from '/shared/audio.js';
import { CAU, CO_TEN, noi, trongTran } from '/shared/doc.js';
import { taoLaiSan } from '/shared/van-dong/lai-san.js';
import { SMALL, calm, floatText } from '/shared/fx.js';
import { ARENAS as OLD, NEW_ARENAS, W, D } from './arenas.js';
import { free } from '/shared/art/ve.js';
import { buildMap2, MAP_LOOK } from '/shared/art/maps2.js';
import { makeItem2 } from '/shared/art/items2.js';
import { ITEMS } from '/shared/art/items.js';
import { icon, people } from '/shared/icons.js';
import { OPT, ART, PCOLORS, versionOf } from '/shared/who.js';

const allow = (k) => OPT[k] !== false;
/* Hình đã duyệt ở admin. Sân mới chưa duyệt thì chưa hiện, sân cũ chưa duyệt thì dùng hình version 1. */
const open = (a) => allow('world.' + a.world) && !ART.off.includes('map:' + a.id), listed = [...OLD, ...NEW_ARENAS.filter((a) => ART.map[a.id])].filter(open), ARENAS = listed.length ? listed : OLD;
const itemV = (kind) => (ART.off.includes(`item:${arena.world}-${kind}`) ? 0 : ART.item[`${arena.world}-${kind}`] ?? 1);
const input = new Input(), stage = createStage({ fov: 36 }), { scene, camera, sun, hemi } = stage, ui = new UI(input, stage);
const dome = sky('#5fb0d8', '#fbe6c2'), puffs = new Puffs(700), rings = new Rings(20, SMALL); scene.add(dome, puffs, rings);
camera.position.set(0, 20.5, 14.5); camera.lookAt(0, 0, 0.6);

const PADS = { play: { kind: 'stick', a: 'NÉM', b: 'LƯỚT', motion: 'swing', hint: 'Giữ NÉM để ném xa. Nón đang bay thì bấm để gọi về' }, menu: { kind: 'stick', a: 'CHỌN', b: 'LẠI' } };
const CHARMS = {
  ba: { name: 'Ba Nón', color: '#f5b82e', icon: (g) => [-0.22, 0, 0.22].forEach((x) => g.add(mesh(G.cone(10), '#fff3d9', x, 0, 0, 0.17, 0.2, 0.17))) },
  to: { name: 'Nón Khổng Lồ', color: '#9a4fd0', icon: (g) => g.add(mesh(G.cone(12), '#fff3d9', 0, 0, 0, 0.38, 0.4, 0.38)) },
  lua: { name: 'Nón Lửa', color: '#ff5a1f', icon: (g) => g.add(mesh(G.cone(6), '#ffe27a', 0, 0.05, 0, 0.2, 0.5, 0.2)) },
  giap: { name: 'Giáp Tre', color: '#3f8a4b', icon: (g) => g.add(mesh(G.cyl(1, 10), '#dff0c8', 0, 0, 0, 0.12, 0.6, 0.12)) },
  gio: { name: 'Giày Gió', color: '#3aa8d8', icon: (g) => g.add(mesh(G.box(), '#ffffff', 0, 0, 0, 0.2, 0.18, 0.5)) },
  vi: { name: 'Hoán Vị', color: '#ff7ab0', icon: (g) => g.add(mesh(G.torus(0.12), '#ffffff', 0, 0, 0, 0.24)) },
};
const CHARM_IDS = Object.keys(CHARMS).filter((k) => allow('nb.charm.' + k));
const TEAMS = [{ name: 'Phe Đỏ', color: '#e23d28' }, { name: 'Phe Xanh', color: '#1f7fd1' }];
const BASE = { ground: hemi.groundColor.clone(), sun: sun.color.clone(), at: sun.position.clone() };
let arena = null, root = null, art = null, acts = [], hats = [], fires = [], charm = null, mode = 'tudo', phase = 'menu', time = 0, charmT = 4, zone = null, chips = null;
let slow = 0, lastX = null;
/* Tiếng của từng sân: bước chân, vũ khí chạm tường, tiếng nền, màu bụi dưới chân */
const SOUND = {
  dinh: { step: 'stepStone', knock: 'knockWood', amb: ['breeze', 'bird'], dust: ['#d9b98c', '#c9a676'] }, cho: { step: 'stepWood', knock: 'knockWood', amb: ['river', 'bird'], dust: ['#d9b98c', '#bfe9f2'] },
  hang: { step: 'stepStone', knock: 'knockStone', amb: ['cave', 'drip'], dust: ['#8f86b8', '#6f669c'] }, tuyet: { step: 'stepSnow', knock: 'knockIce', amb: ['wind'], dust: ['#ffffff', '#dfeef5'] },
  tham: { step: 'stepGrass', knock: 'knockToy', amb: ['toybox'], dust: ['#fff1d2', '#f7c9a8'] }, ray: { step: 'stepWood', knock: 'knockToy', amb: ['toybox', 'bird'], dust: ['#e9d3a6', '#cfe8a8'] },
  vanhdai: { step: 'stepStone', knock: 'knockToy', amb: ['space', 'spark'], dust: ['#ffe36b', '#ffb0e0'] }, tram: { step: 'stepWood', knock: 'knockToy', amb: ['space', 'spark'], dust: ['#d3c0ff', '#ffffff'] },
};
const sound = () => SOUND[arena.id] ?? SOUND.dinh, pan = (x) => x / 13;
const say3 = (x, y, z, text, color, big) => floatText(...toScreen(camera, x, y, z), text, color, big);
const sidesLeft = () => new Set(acts.filter((a) => a.alive).map((a) => a.team ?? a.i)).size;

/* ---------- Va chạm ---------- */
function pushOut(x, z, r) {
  for (const s of arena.solids) {
    if (s.gone) continue;
    if (s.r) { const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz) || 1e-4, m = r + s.r; if (d < m) return { x: s.x + dx / d * m, z: s.z + dz / d * m, nx: dx / d, nz: dz / d, s }; } else {
      const cx = clamp(x, s.x - s.w, s.x + s.w), cz = clamp(z, s.z - s.d, s.z + s.d); let dx = x - cx, dz = z - cz; const d = Math.hypot(dx, dz);
      if (d >= r) continue;
      if (d > 1e-4) return { x: cx + dx / d * r, z: cz + dz / d * r, nx: dx / d, nz: dz / d, s };
      const px = s.w + r - Math.abs(x - s.x), pz = s.d + r - Math.abs(z - s.z), sx = Math.sign(x - s.x) || 1, sz = Math.sign(z - s.z) || 1;
      return px < pz ? { x: x + sx * px, z, nx: sx, nz: 0, s } : { x, z: z + sz * pz, nx: 0, nz: sz, s };
    }
  }
  return null;
}
const onFloor = (x, z) => !arena.floors || arena.floors.some((f) => f.r ? Math.hypot(x - f.x, z - f.z) < f.r + 0.15 : Math.abs(x - f.x) < f.w + 0.15 && Math.abs(z - f.z) < f.d + 0.15);
function openSpot() { for (let i = 0; i < 60; i++) { const x = rand(-W + 1.5, W - 1.5), z = rand(-D + 1.2, D - 1.2); if (onFloor(x, z) && !pushOut(x, z, 0.9)) return [x, z]; } return [arena.spawns[0][0], arena.spawns[0][1]]; }

/* ---------- Dựng sân ---------- */
function loadArena(def) {
  if (art) { free(art); art = null; } for (const a of acts) free(a.mesh); acts = []; hats = []; if (root) dispose(root);
  root = new THREE.Group(); scene.add(root); const v = ART.map[def.id] ?? 1, base = new THREE.Group(), old = def.build(base); root.add(base); arena = { ...def, ...old }; dome.set(...def.sky);
  hemi.color.set(def.dark ? '#a9a0ff' : '#ffffff'); hemi.groundColor.set(BASE.ground); sun.color.set(BASE.sun); sun.position.copy(BASE.at); hemi.intensity = def.dark ? 0.62 : 1.7; sun.intensity = def.dark ? 0.3 : 2.3;
  if (v > 1) { // Khối va chạm vẫn lấy từ version 1 (ẩn đi), phần nhìn thấy là bản đã duyệt
    base.visible = false; art = new THREE.Group(); scene.add(art); const m = buildMap2(def.id, art, v), L = (v > 2 && MAP_LOOK[def.id + 3]) || MAP_LOOK[def.id];
    if (m.blocks) arena.solids.filter((s) => s.mesh).forEach((s, i) => { s.mesh = m.blocks[i]; }); arena.update = (dt, t) => { old.update?.(dt, t); m.update(dt, t); };
    hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2]; sun.color.set(L.sun[0]); sun.intensity = L.sun[1]; sun.position.set(...L.sun[2]);
  }
  zone = null;
}

/** Băng còn mấy máu: version 1 mờ dần, version 2 và 3 nhỏ dần. */
const iceLook = (s) => { s.mesh.isGroup ? s.mesh.scale.setScalar(0.76 + s.hp * 0.08) : (s.mesh.material.opacity = 0.4 + s.hp * 0.16); };
const moulds = new Map();
/** Vũ khí ném của thế giới đang chơi, có vòng màu của chủ để khỏi nhầm. */
function weapon(color) {
  const v = itemV('nem'); if (v < 2) return makeHat(color); const w = arena.world, key = w + v;
  if (!moulds.has(key)) { const g = makeItem2(w + '-nem', v).children[0]; g.removeFromParent(); g.position.set(0, w === 'lang' ? 0 : 0.12, 0); g.rotation.set(w === 'dochoi' ? -Math.PI / 2 : 0, 0, 0); g.scale.setScalar({ lang: 0.8, dochoi: 0.78, vutru: 0.76 }[w]); moulds.set(key, g); }
  const o = new THREE.Group(), r = mesh(G.torus(0.1), new THREE.MeshBasicMaterial({ color }), 0, w === 'lang' ? 0.03 : 0.12, 0, w === 'lang' ? 0.64 : w === 'dochoi' ? 0.72 : 0.44); r.rotation.x = Math.PI / 2; o.add(moulds.get(key).clone(), r); if (w === 'vutru') { const d = mesh(G.cyl(1, 24), r.material, 0, 0.12, 0, 0.4, 0.05, 0.4); d.castShadow = false; o.add(d); } return o;
}

/* ---------- Nón ---------- */
class Hat {
  constructor(owner, main = true) { this.o = owner; this.main = main; this.state = 'hand'; this.mesh = weapon(owner.color); this.x = this.z = 0; this.y = 1; this.r = 0.42; root.add(this.mesh); hats.push(this); }
  launch(ang, power) {
    const a = this.o; this.state = 'out'; this.x = a.x + Math.sin(ang) * 0.75; this.z = a.z + Math.cos(ang) * 0.75; const v = 14 + power * 8; this.vx = Math.sin(ang) * v; this.vz = Math.cos(ang) * v; this.left = 5 + power * 8.5; this.bounce = arena.bouncy ? 6 : 2; this.big = a.has('to'); this.r = this.big ? 0.95 : 0.42; this.fire = a.has('lua'); this.t = 0; this.fT = 0;
    if (pushOut(this.x, this.z, 0.2)) { this.x = a.x; this.z = a.z; }
  }
  recall() { if (this.state === 'out' || this.state === 'ground') { this.state = 'back'; this.t = 0; if (this.main) this.o.snd('recall', 0.9); } }
  update(dt) {
    const a = this.o, m = this.mesh, sc = this.big && this.state !== 'hand' ? 2.2 : 1; m.scale.setScalar(damp(m.scale.x, sc, 14, dt));
    if (this.state === 'hand') { m.visible = this.main && a.alive && a.pop > 0.3; if (a.hold) { a.mesh.parts.armR.getWorldPosition(m.position); m.position.y += 0.2; } else m.position.set(a.x, a.y + 1.52 + a.mesh.rig.position.y, a.z); // quân cờ cầm trên tay, hình version 1 thì đội đầu
      m.rotation.set(0, m.rotation.y + dt * (a.charge ? 5 + a.charge * 25 : 0), 0); return; }
    m.visible = true; this.t += dt;
    if (this.state === 'out') {
      const sp = Math.hypot(this.vx, this.vz); this.x += this.vx * dt; this.z += this.vz * dt; this.left -= sp * dt; let hit = pushOut(this.x, this.z, 0.3);
      if (Math.abs(this.x) > W + 0.4) hit = { x: Math.sign(this.x) * (W + 0.4), z: this.z, nx: -Math.sign(this.x), nz: 0 }; else if (Math.abs(this.z) > D + 0.4) hit = { x: this.x, z: Math.sign(this.z) * (D + 0.4), nx: 0, nz: -Math.sign(this.z) };
      if (hit) {
        this.x = hit.x; this.z = hit.z; const dot = this.vx * hit.nx + this.vz * hit.nz; if (dot < 0) { this.vx -= 2 * dot * hit.nx; this.vz -= 2 * dot * hit.nz; } if (arena.bouncy && hit.s) { sfx('jelly', { x: pan(this.x) }); const p = art?.userData.pads?.find((g) => Math.hypot(g.position.x - hit.s.x, g.position.z - hit.s.z) < 0.2); if (p) p.userData.hit = stage.time; } else sfx(sound().knock, { x: pan(this.x) }); puffs.burst(this.x, 0.9, this.z, '#ffe9b0', 6, 3, 0.09);
        if (hit.s?.hp) { hit.s.hp--; iceLook(hit.s); if (!hit.s.hp) { hit.s.gone = true; hit.s.mesh.visible = false; puffs.burst(hit.s.x, 0.6, hit.s.z, ['#8fd3ec', '#ffffff'], 26, 6); sfx('iceBreak', { x: pan(hit.s.x) }); } }
        if (arena.bouncy && hit.s) { const q = Math.min(1.15, 26 / (Math.hypot(this.vx, this.vz) || 1)); this.vx *= q; this.vz *= q; this.left = Math.min(this.left + 3, 14); }
        if (--this.bounce < 0) { this.state = 'ground'; }
      }
      if (this.left <= 0 && this.state === 'out') this.state = 'back';
    } else if (this.state === 'back') {
      if (!a.alive) { this.state = 'ground'; if (!this.main) this.kill(); return; }
      const dx = a.x - this.x, dz = a.z - this.z, d = Math.hypot(dx, dz) || 1, v = 13 + this.t * 16; this.vx = damp(this.vx, dx / d * v, 9, dt); this.vz = damp(this.vz, dz / d * v, 9, dt);
      if (this.t > 0.5) { this.vx = dx / d * v; this.vz = dz / d * v; } this.x += this.vx * dt; this.z += this.vz * dt;
      if (d < 0.95) this.caught();
    } else { this.vx = this.vz = 0; if (a.alive && Math.hypot(a.x - this.x, a.z - this.z) < 1) this.caught(); if (!onFloor(this.x, this.z) && a.alive && this.t > 0.6) this.recall(); }
    if (this.state === 'dead') return;
    const flying = this.state === 'out' || this.state === 'back';
    this.y = damp(this.y, this.state === 'ground' ? 0.12 : 0.95, 10, dt); m.position.set(this.x, this.y, this.z); if (flying) { m.rotation.y += dt * 24; m.rotation.x = 0.2; if ((this.whir = (this.whir ?? 0) - dt) < 0) { this.whir = 0.13; sfx('fly', { x: pan(this.x), vol: this.big ? 1.3 : 0.85, rate: this.big ? 0.6 : 1 }); } if (Math.random() < 0.6) puffs.one(this.x, this.y, this.z, 0, 0.3, 0, a.color, 0.1, 0.28, 0); } else m.rotation.x = 0;
    if (flying && this.fire && (this.fT -= dt) < 0) { this.fT = 0.075; if (onFloor(this.x, this.z)) fires.push({ x: this.x, z: this.z, t: 1.5, o: a }); }
    if (flying) for (const b of acts) if (b.alive && b !== a && !(a.team != null && a.team === b.team) && Math.hypot(b.x - this.x, b.z - this.z) < this.r + 0.5) {
      if (b.dash > 0) continue;
      if (b.slash > 0) { this.state = 'out'; const ang = Math.atan2(this.x - b.x, this.z - b.z); this.vx = Math.sin(ang) * 18; this.vz = Math.cos(ang) * 18; this.left = 5; this.bounce = 1; sfx('parry', { x: pan(this.x) }); rings.go(this.x, 0.8, this.z, '#ffe36b', 1.7, 0.35); if (SMALL) puffs.burst(this.x, 1, this.z, ['#ffe36b', '#ffffff'], 12, 6, 0.11); continue; }
      b.hurt(a);
    }
  }
  caught() { if (!this.main) { this.kill(); return; } this.state = 'hand'; this.big = false; this.o.snd('catch'); }
  kill() { this.state = 'dead'; this.mesh.removeFromParent(); hats = hats.filter((h) => h !== this); }
}

/* ---------- Người chơi ---------- */
class Actor {
  constructor(p, i) { this.p = p; this.i = i; this.team = mode === 'phe' ? i % 2 : null; this.color = this.team == null ? p.color : TEAMS[this.team].color; this.name = p.name; this.score = 0; this.mesh = makeHero(p.animal, { v: versionOf(p.animal), color: this.color, label: p.name }); root.add(this.mesh); this.hold = versionOf(p.animal) === 4; if (this.mesh.held) this.mesh.held.visible = false; this.aim = mesh(new THREE.PlaneGeometry(0.32, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ color: this.color, transparent: true, opacity: 0.6 })); root.add(this.aim); this.ring = mesh(G.ring(0.78), new THREE.MeshBasicMaterial({ color: this.color }), 0, 0.03, 0, 0.62); root.add(this.ring); this.shell = mesh(G.sphere(12), new THREE.MeshBasicMaterial({ color: '#8fe08a', transparent: true, opacity: 0.28 }), 0, 0.9, 0, 1.05); this.mesh.add(this.shell); this.arc = mesh(new THREE.RingGeometry(0.75, 1.65, 18, 1, -Math.PI / 2 - 1, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff6d8', transparent: true, depthWrite: false, side: THREE.DoubleSide })); this.arc.visible = false; root.add(this.arc);
    this.fill = mesh(G.disc(), new THREE.MeshBasicMaterial({ color: this.color, transparent: true, opacity: 0.5, depthWrite: false }), 0, 0.028, 0, 0.62); this.fill.visible = false; root.add(this.fill); this.pop = 0; this.foot = 0; this.hat = new Hat(this); this.think = 0; this.ai = { x: 0, y: 0, a: false, b: false }; }
  has(c) { return this.charms.includes(c); }
  /** Tiếng của người này: đúng bên loa, máy thì nhỏ hơn người thật. */
  snd(name, vol = 1, rate = 1) { sfx(name, { x: pan(this.x), vol: vol * (this.p.bot ? 0.6 : 1), rate }); }
  /** `delay`: đầu hiệp thì từng bạn phồng lên lần lượt. */
  spawn(k, delay = 0) { this.pop = -delay; this.full = false; this.beat = 0; const [x, z] = arena.spawns[k % 8]; Object.assign(this, { x, z, y: 0, vx: 0, vz: 0, face: Math.atan2(-x, -z), alive: true, charge: 0, charging: false, dash: 0, dashCd: 0, slash: 0, swing: 0, fall: 0, charms: [], safe: 1, dead: 0 }); this.hat.state = 'hand'; this.hat.big = false; this.mesh.visible = true; this.mesh.scale.setScalar(1); }
  hurt(by, wet = false) {
    if (!this.alive || this.safe > 0 || phase !== 'play') return;
    if (this.has('giap') && !wet) { this.charms = this.charms.filter((c) => c !== 'giap'); this.safe = 0.9; sfx('shieldBreak', { x: pan(this.x) }); puffs.burst(this.x, 1, this.z, ['#8fe08a', '#5fa644', '#dff0c8'], 26, 6.5, 0.17); rings.go(this.x, 0, this.z, '#8fe08a', 1.9); input.buzz(this.p, 120); return; }
    this.alive = false; this.dead = 0; this.mesh.visible = false; this.hat.state = this.hat.state === 'hand' ? 'hand' : 'ground'; stage.shake = 0.22; input.buzz(this.p, 260, { fx: 'hit' }); this.fill.visible = this.arc.visible = false; const x = pan(this.x); if (mode !== 'trong' && sidesLeft() <= 1) { sfx('last'); if (SMALL && !calm()) slow = 0.5; }
    if (wet) { const sky = arena.world === 'vutru'; sfx('fall', { x }); ui.sleep(0.22).then(() => sfx(sky ? 'twinkle' : 'splash', { x })); puffs.burst(this.x, -0.4, this.z, sky ? ['#ffe36b', '#ffffff', '#ffb0e0'] : ['#bfe9f2', '#ffffff', '#5fb8cc'], 34, 8, 0.17); } else { sfx('hit', { x }); sfx('pop', { x }); puffs.burst(this.x, 0.9, this.z, [this.color, '#5fa644', '#8cc152', '#f1dca0'], 42, 8, 0.2); }
    if (by && by !== this) { by.score += mode === 'trong' ? 0 : 1; const t = mode === 'tudo' ? '+1' : 'Trúng!'; input.buzz(by.p, 60, { fx: 'point', text: t }); say3(this.x, 1.5, this.z, t, by.color, mode === 'tudo' ? 1.5 : 1.1); by.snd('plus'); }
  }
  throwHat() {
    const pw = clamp(this.charge / 0.7), n = this.has('ba') ? [-0.32, 0.32] : []; this.hat.launch(this.face, pw); for (const d of n) { const h = new Hat(this, false); h.launch(this.face + d, pw); } this.swing = 1; this.charging = false; this.charge = 0; this.full = false; this.snd('throw', 0.8 + pw * 0.3, 1.12 - pw * 0.2);
  }
  update(dt) {
    if (this.alive) { if (this.pop <= 0 && this.pop + dt > 0) { this.snd('spawn'); if (SMALL) puffs.burst(this.x, 0.2, this.z, sound().dust, 10, 3, 0.13, 4); if (mode === 'trong' && phase === 'play') voice(this.p.animal, { x: pan(this.x), vol: this.p.bot ? 0.4 : 0.8 }); } this.pop += dt; }
    this.ring.visible = this.alive && this.pop > 0; this.aim.visible = this.alive && this.charging;
    if (!this.alive) { this.dead += dt; if (mode === 'trong' && this.dead > 2 && phase === 'play') { const far = arena.spawns.map((s, i) => [Math.min(...acts.filter((o) => o.alive).map((o) => Math.hypot(o.x - s[0], o.z - s[1])), 99), i]).sort((a, b) => b[0] - a[0])[0][1]; this.spawn(far); } return; }
    const c = this.p.bot ? this.brain(dt) : this.p, on = phase === 'play'; this.safe -= dt; this.dashCd -= dt; this.slash -= dt; this.swing = Math.max(0, this.swing - dt * 4);
    const mx = on ? c.x : 0, mz = on ? -c.y : 0, len = Math.hypot(mx, mz);
    if (len > 0.15) this.face += wrapAngle(Math.atan2(mx, mz) - this.face) * Math.min(1, dt * 16);
    if (on && c.bHit && this.dashCd <= 0) { const a = len > 0.15 ? Math.atan2(mx, mz) : this.face; this.dash = 0.17; this.dashCd = this.has('gio') ? 0.32 : 0.85; this.dx = Math.sin(a) * 19; this.dz = Math.cos(a) * 19; this.face = a; this.snd('dash'); puffs.burst(this.x, 0.3, this.z, '#fff3d9', 8, 2.5, 0.13, 2); }
    if (on && c.aHit) {
      if (this.hat.state === 'hand') { this.charging = true; this.charge = 0; const e = acts.find((o) => o.alive && o !== this && !(this.team != null && o.team === this.team) && Math.hypot(o.x - this.x, o.z - this.z) < 1.75 && Math.abs(wrapAngle(Math.atan2(o.x - this.x, o.z - this.z) - this.face)) < 1.1); if (e) { this.charging = false; this.slash = 0.22; this.swing = 1; this.snd('swipe'); if (e.dash <= 0) e.hurt(this); } } else if (this.hat.state === 'ground' || (this.hat.state === 'out' && this.hat.t > 0.12)) {
        if (this.has('vi') && onFloor(this.hat.x, this.hat.z) && !pushOut(this.hat.x, this.hat.z, 0.4)) { puffs.burst(this.x, 1, this.z, '#ff7ab0', 16, 4); this.x = clamp(this.hat.x, -W, W); this.z = clamp(this.hat.z, -D, D); this.vx = this.vz = 0; puffs.burst(this.x, 1, this.z, '#ff7ab0', 16, 4); this.hat.caught(); } else this.hat.recall();
      }
    }
    if (this.charging) { this.charge += dt; if (!this.p.bot && this.charge < 0.7 && (this.beat -= dt) < 0) { this.beat = 0.085; this.snd('charge', 1, 1 + this.charge * 1.5); } if (!this.full && this.charge >= 0.7) { this.full = true; if (!this.p.bot) this.snd('ready'); rings.go(this.x, 0.02, this.z, '#ffffff', 1.5, 0.35); } if (c.aUp || !c.a) this.throwHat(); }
    const sp = (this.has('gio') ? 7.4 : 5.7) * (this.charging ? 0.55 : 1), k = arena.slip ? 3.2 : 14;
    if (this.dash > 0) { this.dash -= dt; this.x += this.dx * dt; this.z += this.dz * dt; this.vx = this.dx * 0.25; this.vz = this.dz * 0.25; } else { this.vx = damp(this.vx, mx * sp, k, dt); this.vz = damp(this.vz, mz * sp, k, dt); this.x += this.vx * dt; this.z += this.vz * dt; }
    for (let i = 0; i < 2; i++) { const h = pushOut(this.x, this.z, 0.45); if (h) { this.x = h.x; this.z = h.z; } } this.x = clamp(this.x, -W, W); this.z = clamp(this.z, -D, D);
    for (const o of acts) if (o !== this && o.alive) { const dx = this.x - o.x, dz = this.z - o.z, d = Math.hypot(dx, dz) || 0.01; if (d < 0.9) { this.x += dx / d * (0.9 - d) * 0.5; this.z += dz / d * (0.9 - d) * 0.5; } }
    if (arena.floors && this.dash <= 0 && !onFloor(this.x, this.z)) { this.fall += dt; this.y = -this.fall * 9; if (this.fall > 0.13) { this.safe = 0; this.hurt(null, true); return; } } else { this.fall = 0; this.y = 0; }
    for (const f of fires) if (f.o !== this && !(this.team != null && f.o.team === this.team) && this.dash <= 0 && Math.hypot(f.x - this.x, f.z - this.z) < 0.62) { this.hurt(f.o); if (!this.alive) return; }
    if (charm && Math.hypot(charm.x - this.x, charm.z - this.z) < 1) { const h = CHARMS[charm.id]; this.charms = [...this.charms.filter((q) => q !== charm.id), charm.id].slice(-2); sfx('coin', { x: pan(charm.x), vol: 0.7 }); sfx('charm_' + charm.id, { x: pan(charm.x) }); puffs.burst(charm.x, 1, charm.z, h.color, 22, 5); rings.go(charm.x, 0, charm.z, h.color, 2.2); input.buzz(this.p, 45, { fx: 'charm', text: charm.name }); if (SMALL && !calm()) say3(charm.x, 2, charm.z, charm.name, '#ffffff', 0.95); else ui.banner(charm.name, 0.8, true); clearCharm(); charmT = rand(5, 9); }
    const run = Math.hypot(this.vx, this.vz); if (on && this.dash <= 0 && run > 1.6 && (this.foot += run * dt) > 1.55) { this.foot = 0; const { step, dust } = sound(); if (!this.p.bot) this.snd(step, 0.8); if (SMALL) puffs.one(this.x, 0.08, this.z, -this.vx * 0.12 + rand(-0.4, 0.4), rand(0.6, 1.3), -this.vz * 0.12 + rand(-0.4, 0.4), pick(dust), 0.13, 0.42, 2.5); }
    this.fill.visible = this.charging && SMALL; if (this.charging) { this.fill.position.set(this.x, 0.028, this.z); this.fill.scale.setScalar(0.62 * clamp(this.charge / 0.7)); this.fill.material.opacity = this.full ? 0.65 + Math.sin(stage.time * 20) * 0.2 : 0.45; }
    this.arc.visible = this.slash > 0 && SMALL; if (this.slash > 0) { const q = 1 - this.slash / 0.22; this.arc.position.set(this.x, 0.75, this.z); this.arc.rotation.y = this.face; this.arc.scale.setScalar(0.75 + q * 0.4); this.arc.material.opacity = 0.85 * (1 - q); }
    const m = this.mesh, pp = clamp(this.pop / 0.42); m.scale.setScalar(this.pop <= 0 ? 0.001 : pp >= 1 ? 1 : 1 - Math.exp(-5 * pp) * Math.cos(pp * 9)); m.position.set(this.x, this.y, this.z); m.rotation.y = this.face; m.visible = this.safe <= 0 || phase !== 'play' || Math.floor(this.safe * 14) % 2 === 0; m.pose(dt, { speed: clamp(Math.hypot(this.vx, this.vz) / 5.7), swing: this.swing, cheer: phase === 'cheer' }); this.shell.visible = this.has('giap'); this.ring.position.set(this.x, 0.03, this.z); this.aim.position.set(this.x, 0.05, this.z); this.aim.rotation.y = this.face; this.aim.scale.z = 1.2 + clamp(this.charge / 0.7) * 5;
  }
  /** Máy: né nón, giữ khoảng cách, thỉnh thoảng ném trượt cho vui. */
  brain(dt) {
    const a = this.ai; a.bHit = a.aHit = a.aUp = false; if (phase !== 'play') { a.x = a.y = 0; return a; } this.think -= dt;
    const foes = acts.filter((o) => o.alive && o !== this && !(this.team != null && o.team === this.team)), foe = foes.sort((p, q) => Math.hypot(p.x - this.x, p.z - this.z) - Math.hypot(q.x - this.x, q.z - this.z))[0]; let gx = 0, gz = 0;
    if (this.think <= 0) { this.think = rand(0.25, 0.6); this.drift = rand(-1, 1); this.dodge = Math.random() < 0.5; if (this.hat.state === 'ground' && Math.random() < 0.6) a.aHit = true; }
    if (foe) { const dx = foe.x - this.x, dz = foe.z - this.z, d = Math.hypot(dx, dz) || 1, want = this.hat.state === 'hand' ? 4.5 : 8; const s = clamp((d - want) / 2, -1, 1); gx = dx / d * s - dz / d * this.drift; gz = dz / d * s + dx / d * this.drift; if (this.hat.state === 'hand' && !this.charging && d < 9 && Math.random() < dt * 1.6) { a.aHit = true; this.hold = rand(0.12, 0.6); } if (this.charging) { gx = dx / d + rand(-0.25, 0.25); gz = dz / d + rand(-0.25, 0.25); } }
    if (charm) { const dx = charm.x - this.x, dz = charm.z - this.z, d = Math.hypot(dx, dz); if (d < 6 && !this.charging) { gx = dx / d; gz = dz / d; } } if (zone && !this.charging) { const dx = zone.x - this.x, dz = zone.z - this.z, d = Math.hypot(dx, dz); if (d > 1.4) { gx = gx * 0.5 + dx / d; gz = gz * 0.5 + dz / d; } }
    for (const h of hats) if (h.o !== this && (h.state === 'out' || h.state === 'back')) { const dx = this.x - h.x, dz = this.z - h.z, d = Math.hypot(dx, dz); if (d < 3 && dx * h.vx + dz * h.vz > 0) { gx = -h.vz; gz = h.vx; if (d < 2 && this.dodge && this.dashCd <= 0) { a.bHit = true; this.dodge = false; } } }
    let n = Math.hypot(gx, gz) || 1; if (n < 0.2 && !this.charging) gx = gz = 0; else { gx /= n; gz /= n; }
    if (arena.floors) { const ok = (x, z) => onFloor(this.x + x * 1.1, this.z + z * 1.1); if (!ok(gx, gz)) { a.bHit = false; const t = [0.6, -0.6, 1.2, -1.2, 1.9, -1.9, 2.7, 3.14].map((q) => [gx * Math.cos(q) - gz * Math.sin(q), gx * Math.sin(q) + gz * Math.cos(q)]).find(([x, z]) => ok(x, z)); [gx, gz] = t ?? [0, 0]; } else if (!onFloor(this.x + gx * 3.6, this.z + gz * 3.6)) a.bHit = false; }
    a.a = this.charging || a.aHit; if (this.charging && this.charge > this.hold) { a.a = false; a.aUp = true; } a.x = gx; a.y = -gz; return a;
  }
}

/* ---------- Một hiệp ---------- */
const fireGeo = new THREE.InstancedMesh(new THREE.ConeGeometry(0.3, 0.75, 6).translate(0, 0.37, 0), new THREE.MeshBasicMaterial({ color: '#ff7a1f' }), 200); fireGeo.frustumCulled = false; scene.add(fireGeo); const FM = new THREE.Matrix4();
function dropCharm() { const ids = CHARM_IDS.filter((k) => itemV(k)); if (!ids.length) { charmT = 9; return; } const [x, z] = openSpot(), id = pick(ids), h = CHARMS[id], v = itemV(id), g = new THREE.Group();
  if (v > 1) { const m = makeItem2(`${arena.world}-${id}`, v); m.scale.setScalar(0.78); m.rotation.x = -0.35; g.add(m, mesh(G.ring(0.8), new THREE.MeshBasicMaterial({ color: h.color }), 0, -0.85, 0, 0.8)); g.tick = m.tick; } else g.add(mesh(G.sphere(14), new THREE.MeshBasicMaterial({ color: h.color, transparent: true, opacity: 0.5 }), 0, 0, 0, 0.6), mesh(G.cyl(1, 10), '#5a3b2e', 0, 0.56, 0, 0.26, 0.12, 0.26)); if (v < 2) h.icon(g); g.position.set(x, 6, z); root.add(g); sfx('charmDrop', { x: pan(x) }); charm = { x, z, id, mesh: g, v, name: v > 1 ? ITEMS.find((q) => q.id === `${arena.world}-${id}`).name : h.name }; }
function clearCharm() { if (!charm) return; charm.v > 1 ? free(charm.mesh) : dispose(charm.mesh); charm = null; }
function startRound(order) {
  for (const h of [...hats]) if (!h.main) h.kill(); fires = []; clearCharm(); charmT = rand(3, 6); time = 0;
  for (const s of arena.solids) if (s.mesh) { s.hp = 3; s.gone = false; s.mesh.visible = true; iceLook(s); } acts.forEach((a, i) => a.spawn(order + i, 0.12 + i * 0.16));
}
function update(dt) {
  if (!arena) return; time += dt; arena.update?.(dt, stage.time); rings.update(dt);
  if (arena.id === 'ray') { const x = arena.solids.at(-2).x; if (lastX != null && x < lastX - 5 && phase !== 'menu') sfx('train', { x: -0.7 }); lastX = x; }
  if (fires.length && Math.random() < dt * 7) sfx('crackle', { x: pan(pick(fires).x) });
  for (const a of acts) a.update(dt); for (const h of [...hats]) h.update(dt);
  fires = fires.filter((f) => (f.t -= dt) > 0).slice(-200); for (let i = 0; i < 200; i++) { const f = fires[i], s = f ? clamp(f.t * 2) * (0.8 + Math.sin(stage.time * 22 + i) * 0.25) : 0; FM.makeScale(s, s, s); if (f) FM.setPosition(f.x, 0, f.z); fireGeo.setMatrixAt(i, FM); } fireGeo.instanceMatrix.needsUpdate = true;
  if (phase === 'play' && !charm && CHARM_IDS.length && (charmT -= dt) < 0) dropCharm(); if (charm) { charm.mesh.position.y = damp(charm.mesh.position.y, 0.95 + Math.sin(stage.time * 3) * 0.12, 5, dt); if (!charm.down && charm.mesh.position.y < 1.25) { charm.down = true; sfx('charmLand', { x: pan(charm.x) }); rings.go(charm.x, 0, charm.z, CHARMS[charm.id].color, 2, 0.6); } charm.mesh.rotation.y += dt * (charm.v > 1 ? 0.9 : 1.8); charm.mesh.tick?.(stage.time); }
  if (zone && phase === 'play') { const inside = acts.filter((a) => a.alive && Math.hypot(a.x - zone.x, a.z - zone.z) < 2.1); if (inside.length === 1) { inside[0].score += dt; if ((zone.tick -= dt) < 0) { zone.tick = 1; sfx('drum'); } } zone.ring.material.color.set(inside.length === 1 ? inside[0].color : '#fff3d9'); if ((zone.move -= dt) < 0) { zone.move = 14; const o = arena.floors ? pick([[-7.6, 0], [7.6, 0]]) : openSpot(); zone.x = o[0]; zone.z = o[1]; sfx('go'); } zone.ring.position.x = damp(zone.ring.position.x, zone.x, 6, dt); zone.ring.position.z = damp(zone.ring.position.z, zone.z, 6, dt); }
  chips && acts.forEach((a, i) => chips.set(i, mode === 'phe' ? teamScore[a.team] : Math.floor(a.score), !a.alive));
}
let teamScore = [0, 0];
const until = async (f) => { while (!f()) await ui.sleep(0.05); };

async function match(def, total) {
  loadArena(def); hats = []; teamScore = [0, 0]; acts = lineup(input, total).map((p, i) => new Actor(p, i)); const goal = mode === 'trong' ? 20 : mode === 'phe' ? 5 : OPT['nb.goal'] ?? 8;
  chips = ui.chips(acts.map((a) => ({ ...a.p, color: a.color, team: a.team })), { goal, teams: mode === 'phe' ? TEAMS : null }); input.layout(PADS.play); ui.canPause = true; music('arena'); ambient(sound().amb); let clock = null, sec = 11; const clockOff = () => { clock?.remove(); clock = null; sec = 11; };
  let winner = null;
  if (mode === 'trong') { const ring = mesh(G.ring(0.86), new THREE.MeshBasicMaterial({ color: '#fff3d9' }), 0, 0.05, 0, 2.1); root.add(ring); zone = { x: arena.floors ? -7.6 : 0, z: 0, ring, tick: 1, move: 16 }; }
  for (let r = 0; winner == null; r++) {
    phase = 'ready'; startRound(r); await ui.countdown(); phase = 'play'; trongTran(true);
    if (mode === 'trong') { await until(() => acts.some((a) => a.score >= goal)); winner = acts.find((a) => a.score >= goal); trongTran(false); break; }
    const sides = sidesLeft; await until(() => { const s = Math.ceil(75 - time); if (s <= 10 && s >= 0 && s < sec && sides() > 1) { sec = s; clock ??= ui.clock(); clock.set(s); sfx('tick', { rate: s <= 3 ? 1.4 : 1 }); } return sides() <= 1 || time > 75; }); clockOff();
    await ui.sleep(0.5); phase = 'cheer'; trongTran(false); const left = acts.filter((a) => a.alive);
    if (sides() !== 1) { ui.banner('Hòa!', 1.2, true); noi(CAU.hoa); } else if (mode === 'phe') { teamScore[left[0].team]++; noi(TEAMS[left[0].team].name + ' thắng hiệp!'); ui.banner(TEAMS[left[0].team].name + ' thắng hiệp!', 1.4, true); } else { left[0].score++; ui.banner(left[0].name + ' trụ cuối!', 1.4, true); noi(CO_TEN.tru(left[0].name)); say3(left[0].x, 2.4, left[0].z, '+1', left[0].color, 1.4); input.buzz(left[0].p, 60, { fx: 'point', text: '+1' }); }
    if (sides() === 1) voice(left[0].p.animal, { x: pan(left[0].x) });
    sfx('win', { vol: 0.8 }); await ui.sleep(1.7);
    if (mode === 'phe') { const t = teamScore.findIndex((s) => s >= goal); if (t >= 0) winner = acts.find((a) => a.team === t); } else { const top = rankBy(acts, (a) => a.score); if (top[0].v >= goal && top[1]?.v !== top[0].v) winner = top[0].p; }
  }
  phase = 'cheer'; ui.canPause = false; sfx('win'); music('win'); ambient([]); chips.remove(); chips = null; input.layout(PADS.menu);
  const phe = mode === 'phe', rows = rankBy(acts, (a) => (phe ? teamScore[a.team] : Math.floor(a.score))).map((r) => ({ p: { name: r.p.name, animal: r.p.p.animal, color: r.p.color, bot: r.p.p.bot, team: r.p.team }, place: phe ? (r.p.team === winner.team ? 1 : 2) : r.place, value: r.v })); addStars(3); ui.sleep(1.9).then(() => acts.forEach((a) => { if (phe ? a.team === winner.team : a === winner) input.buzz(a.p, 420, { fx: 'win' }); }));
  const i = await ui.results({ title: (phe ? TEAMS[winner.team].name : esc(winner.name)) + ' vô địch!', rows, unit: mode === 'trong' ? 'giây' : phe ? 'hiệp' : 'điểm', teams: phe ? TEAMS.map((t, k) => ({ ...t, value: teamScore[k] })) : null, world: arena.world, stars: 3, options: [{ icon: 'retry', title: 'Đấu lại', color: 'var(--la)' }, { icon: 'map', title: 'Đổi sân, chế độ', color: 'var(--lam)' }, { icon: 'home', title: 'Về sảnh', color: 'var(--do)' }] });
  phase = 'menu'; for (const a of acts) { a.alive = false; a.mesh.visible = a.fill.visible = a.arc.visible = false; } if (i === 0) return match(def, total); if (i === 2) { goHome(); return; }
}
/** Ảnh chụp nhỏ của từng sân để làm nút chọn sân. Chụp bằng đúng bản hình đang dùng trong game. */
const SHOTS = {};
function shoot(def) {
  loadArena(def); arena.update?.(0.02, 1); const w = 420, h = 236, c = Object.assign(document.createElement('canvas'), { width: w, height: h }), r = stage.renderer.domElement, y = camera.fov; camera.fov = 30; camera.updateProjectionMatrix(); stage.renderer.render(scene, camera); camera.fov = y; camera.updateProjectionMatrix();
  const k = Math.max(w / r.width, h / r.height), sw = w / k, sh = h / k; c.getContext('2d').drawImage(r, (r.width - sw) / 2, (r.height - sh) / 2, sw, sh, 0, 0, w, h); SHOTS[def.id] = `<img alt="" src="${c.toDataURL('image/webp', 0.86)}">`;
}
/** Camera bật từ sảnh thì menu vẫn lái bằng người, còn chơi thì phải có điện thoại hoặc bàn phím. */
const LAI = taoLaiSan({ ui, tamDung: () => ui.pause(), loi: () => { noi(CAU.ngatCam); sfx('lost'); } }); let moiVao = true;
async function main() {
  if (LAI.cam.on) LAI.bat().catch(() => {});
  await document.fonts.load('800 40px Baloo', 'Nón').catch(() => {}); // Chụp hết khoảng 2 giây nên chỉ chụp một lần cho mỗi phiên, về sảnh rồi vào lại thì dùng ảnh cũ
  const key = 'nb.shots', sign = ARENAS.map((a) => a.id + (ART.map[a.id] ?? 1)).join(); try { const c = JSON.parse(sessionStorage.getItem(key)); if (c?.sign === sign) Object.assign(SHOTS, c.shots); } catch { /* chụp lại */ }
  if (!SHOTS[ARENAS[0].id]) { await new Promise((r) => setTimeout(r, 60)); for (const a of ARENAS) shoot(a); try { sessionStorage.setItem(key, JSON.stringify({ sign, shots: SHOTS })); } catch { /* đầy bộ nhớ thì lần sau chụp lại */ } }
  loadArena(ARENAS[0]); document.querySelector('#load')?.remove(); input.layout(PADS.menu); music('hub');
  for (;;) {
    music('hub'); input.layout(PADS.menu); const modes = ['tudo', 'phe', 'trong'].map((id, i) => ({ id, i })).filter((q) => allow('nb.mode.' + q.id)), live = modes.length ? modes : [{ id: 'tudo', i: 0 }]; const cam = LAI.cam.on && !input.players.some((p) => p.online), m = await ui.choose({ title: 'Nón Bay', doc: cam ? ['Nón Bay', CAU.dienThoai] : moiVao ? ['Nón Bay', CAU.hdNon] : 'Nón Bay', sub: cam ? 'Trò này chơi bằng điện thoại. Quét mã ở sảnh để vào chơi' : 'Giữ nút để lấy đà, thả ra để ném. Nón sẽ tự bay về với bạn.', options: [{ art: icon('tudo'), title: 'Đấu tự do', text: `Hạ bạn khác và trụ tới cuối, ${OPT['nb.goal'] ?? 8} điểm là thắng`, color: '#ee4b33' }, { art: icon('phe'), title: 'Hai phe', text: 'Cùng phe không trúng nhau, thắng 5 hiệp', color: '#2f9be6' }, { art: icon('trong'), title: 'Giữ Trống', text: 'Một mình đứng trong vòng 20 giây', color: '#43b649' }].filter((_, i) => live.some((q) => q.i === i)) });
    moiVao = false; if (m < 0) { goHome(); return; } mode = live[m].id;
    const a = await ui.choose({ title: 'Chọn sân', dense: ARENAS.length > 5, options: ARENAS.map((q) => ({ art: SHOTS[q.id], title: q.name, text: q.text, color: q.color })) }); if (a < 0) continue;
    const n = input.players.filter((p) => p.online).length, base = Math.max(n, 1), sizes = [...new Set([Math.max(base, 2), Math.max(base, 4), Math.max(base, 6)])]; let total = sizes[0];
    if (sizes.length > 1) { const k = await ui.choose({ title: 'Mấy bạn cùng đấu?', sub: `Đang có ${n} bạn. Máy sẽ chơi thêm cho đủ.`, options: sizes.map((s) => ({ art: people(s, PCOLORS, Math.max(0, s - n)), title: `${s} bạn`, text: s > n ? `thêm ${s - n} máy` : 'không cần máy', color: '#ff9f1c' })), start: Math.min(1, sizes.length - 1) }); if (k < 0) continue; total = sizes[k]; }
    await match(ARENAS[a], total);
  }
}
stage.loop((dt) => { input.poll(); LAI.nhip(dt); ui.update(dt); if (!ui.paused) { const d = slow > 0 ? dt * 0.3 : dt; slow -= dt; if (!stage.render) { update(d); puffs.update(d); } } /* đang hiện bục trao giải thì sân phía sau đứng yên, không lọt tiếng */ });
window.__game = { get acts() { return acts; }, get phase() { return phase; }, get hats() { return hats; }, ui, input, stage, match, ARENAS, setMode: (m) => { mode = m; }, dropCharm };
main();
