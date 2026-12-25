// Bục trao giải 3D cho màn kết quả (docs/10-bang-xep-hang.md). Mượn renderer của game, có cảnh và máy quay riêng.
import { THREE, rand, pick, clamp, damp } from './stage.js';
import { Kit, ball, box, tube, cone, ring, lathe, star, curve, drawn, halo, free, PI, TAU } from './art/ve.js';
import { makeHero } from './art/heroes.js';
import { versionOf } from './who.js';
import { sfx, voice } from './audio.js';

const GOLD = '#ffc93a', CREAM = '#fff3d9';
/** Bảng màu theo thế giới của sân vừa đấu. */
const LOOK = {
  lang: { ray: ['#ffb84d', '#ff9a3d'], mid: '#fff0b8', edge: '#c5472a', floor: '#c8452f', floor2: '#8f2b22', trim: GOLD, step: '#e2563a', cloth: ['#ee4b33', '#ffc425', '#43b649', '#2f9be6'] },
  dochoi: { ray: ['#59c4f5', '#38aeea'], mid: '#e2fbff', edge: '#1f6fc0', floor: '#ffc425', floor2: '#e8862a', trim: '#ffffff', step: '#2f9be6', cloth: ['#ee4b33', '#ffc425', '#43b649', '#ff8fc0'] },
  vutru: { ray: ['#a565ec', '#8c49d8'], mid: '#ffd3f4', edge: '#3d1c86', floor: '#ff8fc8', floor2: '#b84bb0', trim: '#a8f4ff', step: '#7a4fe0', cloth: ['#ff7ab0', '#6fd0ff', '#ffe36b', '#8ff0c8'] },
};
const METAL = { 1: ['#ffd23f', '#fff0a8', '#a8660a'], 2: ['#d3dfea', '#ffffff', '#5c7086'], 3: ['#e8965a', '#ffd3ae', '#83401a'] };
const HIGH = { 1: 1.55, 2: 1.0, 3: 0.62 };

function rays(L) {
  return drawn(1024, 1024, (c) => {
    c.translate(512, 512); const n = 18; for (let i = 0; i < n * 2; i++) { c.fillStyle = L.ray[i % 2]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 760, i * PI / n, (i + 1.02) * PI / n); c.fill(); }
    const g = c.createRadialGradient(0, 0, 20, 0, 0, 520); g.addColorStop(0, L.mid); g.addColorStop(0.2, L.mid + 'cc'); g.addColorStop(0.5, L.mid + '00'); c.fillStyle = g; c.fillRect(-512, -512, 1024, 1024);
  });
}
const plaque = (n, [face, hi, dark]) => drawn(256, 256, (c) => {
  c.fillStyle = dark; c.beginPath(); c.arc(128, 134, 116, 0, 7); c.fill(); const g = c.createLinearGradient(0, 10, 0, 240); g.addColorStop(0, hi); g.addColorStop(0.45, face); g.addColorStop(1, face); c.fillStyle = g; c.beginPath(); c.arc(128, 124, 112, 0, 7); c.fill();
  c.lineWidth = 9; c.strokeStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.arc(128, 124, 92, 0, 7); c.stroke(); c.font = '800 168px Baloo'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 24; c.strokeStyle = '#2b2118'; c.strokeText(n, 128, 140); c.fillStyle = '#fff'; c.fillText(n, 128, 140);
});
/** Một bậc bục: khối bo góc, viền kim loại, huy hiệu số. */
function step(place, w, L) {
  const h = HIGH[place], d = 1.9, k = new Kit(3, { gloss: 0.5, ink: 0.028 }), m = METAL[place];
  k.add(box(w, h, d, 0.1), L.step, 0, h / 2, 0).add(box(w + 0.16, 0.16, d + 0.16, 0.07), m[0], 0, h - 0.02, 0).add(box(w + 0.12, 0.14, d + 0.12, 0.06), m[0], 0, 0.08, 0);
  k.two((s) => k.add(tube(0.07, 0.07, h - 0.1, 14), m[1], s * (w / 2 - 0.02), h / 2, d / 2 - 0.02)); const g = k.done(), r = Math.min(h * 0.72, 0.92);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(r, r), new THREE.MeshBasicMaterial({ map: plaque(place, m), transparent: true })); p.position.set(0, h / 2 + 0.02, d / 2 + 0.03); g.add(p); return g;
}
function crown() {
  const k = new Kit(3, { gloss: 0.9, ink: 0.018 }); k.add(lathe([[0.3, 0], [0.33, 0.02], [0.33, 0.12], [0.3, 0.14], [0.27, 0.14], [0.27, 0]], 32), GOLD);
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6; k.add(cone(0.1, 0.27, 14), GOLD, Math.sin(a) * 0.3, 0.25, Math.cos(a) * 0.3, { ry: a, rx: 0.16, sz: 0.45 }).add(ball(0.045, 12), '#fff3b0', Math.sin(a) * 0.325, 0.4, Math.cos(a) * 0.325); k.add(ball(0.043, 12), ['#ee4b33', '#2f9be6', '#43b649'][i % 3], Math.sin(a + TAU / 12) * 0.325, 0.07, Math.cos(a + TAU / 12) * 0.325, { ink: 0.008 }); }
  return k.done();
}
/** Đồ bày hai bên bục, mỗi thế giới một kiểu. */
function props(world, L) {
  const g = new THREE.Group(), float = [], k = new Kit(3, { gloss: 0.45, ink: 0.026 });
  const up = (o, x, y, z, s = 1) => { o.position.set(x, y, z); o.scale.setScalar(s); g.add(o); float.push({ o, y, p: rand(TAU) }); return o; };
  if (world === 'lang') {
    k.two((s) => { // cột tre treo đèn lồng, trống đình
      for (let i = 0; i < 6; i++) k.add(tube(0.13, 0.14, 0.92, 14), i % 2 ? '#7fb548' : '#8fc456', s * 4.7, 0.5 + i * 0.95, -1.6).add(ring(0.145, 0.03, 18), '#5a8a34', s * 4.7, 0.96 + i * 0.95, -1.6, { rx: PI / 2 });
      k.add(tube(0.62, 0.62, 0.95, 26), '#c8321f', s * 3.75, 0.72, 0.5, { rx: PI / 2, rz: 0 }).add(tube(0.55, 0.55, 1.0, 26), '#fbe3b5', s * 3.75, 0.72, 0.5, { rx: PI / 2 }).add(ring(0.62, 0.05, 30), GOLD, s * 3.75, 0.72, 0.96).add(star(0.22, 0.1, 5, 0.04), GOLD, s * 3.75, 0.72, 1.02);
      k.add(box(0.14, 0.5, 0.9, 0.04), '#6b3d20', s * 3.75 - 0.42, 0.25, 0.5, { rz: 0.25 }).add(box(0.14, 0.5, 0.9, 0.04), '#6b3d20', s * 3.75 + 0.42, 0.25, 0.5, { rz: -0.25 });
    });
    for (const [x, y, c, s] of [[-4.0, 4.5, '#ee4b33', 1], [4.0, 4.5, '#ee4b33', 1], [-2.9, 5.5, '#ffb020', 0.75], [2.9, 5.5, '#ffb020', 0.75]]) { const q = new Kit(3, { gloss: 0.3, ink: 0.024 }); q.add(ball(0.5, 24), c, 0, 0, 0, { sy: 0.8 }); for (let i = 0; i < 8; i++) q.add(ring(0.5, 0.014, 26, PI), GOLD, 0, 0, 0, { ry: i * PI / 4, rz: PI / 2, sx: 0.8, ink: 0 }); q.add(tube(0.2, 0.2, 0.1, 16), GOLD, 0, 0.41, 0).add(tube(0.2, 0.2, 0.1, 16), GOLD, 0, -0.41, 0).add(cone(0.1, 0.5, 10), '#ee4b33', 0, -0.68, 0, { rx: PI }); const o = q.done({ shadow: false }); o.add(halo('#ffb45a', 2.4, 0.4)); up(o, x, y, -1.4, s); }
  } else if (world === 'dochoi') {
    k.two((s) => { [['#ee4b33', 0, 0], ['#43b649', 0.12, 1], ['#ffc425', -0.06, 2]].forEach(([c, r, i]) => k.add(box(1.05, 1.05, 1.05, 0.12), c, s * (4.1 + r), 0.55 + i * 1.06, -0.5, { ry: 0.3 * s + r * 3 }).add(star(0.3, 0.14, 5, 0.05), CREAM, s * (4.1 + r) + Math.sin(0.3 * s + r * 3) * 0.55, 0.55 + i * 1.06, -0.5 + Math.cos(0.3 * s + r * 3) * 0.55, { ry: 0.3 * s + r * 3 })); k.add(ball(0.42, 26), '#ff8fc0', s * 3.3, 0.42, 1.3).add(ring(0.42, 0.05, 30), CREAM, s * 3.3, 0.42, 1.3, { rx: PI / 2 + 0.4 }); });
    for (const [x, y, c, s] of [[-3.9, 5.1, '#ee4b33', 1], [-3.1, 5.7, '#ffc425', 0.85], [-4.7, 5.8, '#43b649', 0.8], [3.9, 5.1, '#ff8fc0', 1], [3.1, 5.7, '#7fd3ff', 0.85], [4.7, 5.8, '#ffc425', 0.8]]) { const q = new Kit(3, { gloss: 0.9, ink: 0.024 }); q.add(ball(0.52, 26), c, 0, 0, 0, { sy: 1.15 }).add(cone(0.1, 0.13, 12), c, 0, -0.64, 0).add(curve([[0, -0.7, 0], [0.08, -1.2, 0], [-0.06, -1.7, 0], [0, -2.3, 0]], 0.012), CREAM, 0, 0, 0, { ink: 0 }); up(q.done({ shadow: false }), x, y, -1.8, s); }
  } else {
    k.two((s) => { k.add(tube(0.08, 0.08, 2.6, 14), CREAM, s * 4.1, 1.3, -0.5).add(ball(0.85, 30), '#ff7ab0', s * 4.1, 3, -0.5, { sz: 0.35 }); for (let i = 0; i < 3; i++) k.add(ring(0.25 + i * 0.22, 0.055, 36, TAU * 0.82), CREAM, s * 4.1, 3, -0.2, { rz: i * 1.3, ink: 0 }); [['#6fd0ff', 3.4, 0.36, 1.1], ['#ffe36b', 4.3, 0.28, 1.2], ['#8ff0c8', 3.8, 0.3, 0.4]].forEach(([c, x, r, z]) => k.add(ball(r, 24), c, s * x, r * 0.8, z, { sy: 0.8 })); });
    for (const [x, y, c, s, rg] of [[-3.7, 5.3, '#ffb06b', 1, 1], [3.8, 5.4, '#6fd0ff', 0.9, 1], [-5, 4.4, '#ffe36b', 0.5, 0], [5.1, 4.3, '#ff8fd0', 0.55, 0]]) { const q = new Kit(3, { gloss: 0.6, ink: 0.026 }); q.add(ball(0.6, 30), c); if (rg) q.add(ring(0.95, 0.06, 40), '#fff0b8', 0, 0, 0, { rx: PI / 2 - 0.35, ry: 0.2 }); up(q.done({ shadow: false }), x, y, -2, s); }
  }
  // dây cờ đuôi nheo
  for (const [a, b, dip, z] of [[-7, 0, 1.0, -2.6], [0, 7, 1.0, -2.6]]) { const at = (t) => [a + (b - a) * t, 6.3 - Math.sin(t * PI) * dip, z]; k.add(curve(Array.from({ length: 9 }, (_, i) => at(i / 8)), 0.025), CREAM, 0, 0, 0, { ink: 0 }); for (let i = 0; i < 9; i++) { const [x, y] = at((i + 0.5) / 9); k.add(cone(0.24, 0.5, 3), L.cloth[i % 4], x, y - 0.27, z, { rx: PI, sz: 0.2, ink: 0.02 }); } }
  g.add(k.done()); return { g, tick: (t) => float.forEach((f) => { f.o.position.y = f.y + Math.sin(t * 1.3 + f.p) * 0.12; f.o.rotation.z = Math.sin(t * 0.9 + f.p) * 0.07; }) };
}

class Confetti extends THREE.InstancedMesh {
  constructor(n, colors) {
    super(new THREE.PlaneGeometry(0.13, 0.2), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n); this.frustumCulled = false; this.l = Array.from({ length: n }, () => ({ y: -99 })); this.k = 0; this.o = new THREE.Object3D(); const c = new THREE.Color(); for (let i = 0; i < n; i++) this.setColorAt(i, c.set(pick(colors)));
  }
  fire(x, y, z, n, pow) { for (let i = 0; i < n; i++) { const a = rand(TAU), f = rand(0.2, 1) * pow; Object.assign(this.l[this.k = (this.k + 1) % this.count], { x, y, z, vx: Math.cos(a) * f * 0.7, vy: rand(0.5, 1.25) * pow, vz: Math.sin(a) * f * 0.4, r: rand(TAU), w: rand(-7, 7) }); } }
  rain(dt) { if (Math.random() < dt * 26) Object.assign(this.l[this.k = (this.k + 1) % this.count], { x: rand(-6, 8), y: 7.5, z: rand(-2, 3), vx: 0, vy: 0, vz: 0, r: rand(TAU), w: rand(-6, 6) }); }
  tick(dt) { this.l.forEach((p, i) => { if (p.y > -2) { p.vy = Math.max(-1.9, p.vy - 9 * dt); p.vx *= 1 - dt * 1.6; p.vz *= 1 - dt * 1.6; p.x += (p.vx + Math.sin(p.r) * 0.5) * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.w * dt; } this.o.position.set(p.x ?? 0, p.y, p.z ?? 0); this.o.rotation.set(p.r ?? 0, (p.r ?? 0) * 0.7, (p.r ?? 0) * 0.4); this.o.updateMatrix(); this.setMatrixAt(i, this.o.matrix); }); this.instanceMatrix.needsUpdate = true; }
}

/** Dựng bục và chiếm khung hình của `stage` tới khi gọi `close()`. `who`: [{ animal, color, place, bo }], `bo` là trang phục nếu có. `team`: cả phe đứng chung bậc nhất. */
export function openPodium(stage, { who, team = false, world = 'lang' }) {
  const L = LOOK[world] ?? LOOK.lang, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 80), root = new THREE.Group(); scene.add(root); scene.background = new THREE.Color(L.edge);
  const hemi = new THREE.HemisphereLight('#ffffff', '#dcaea0', 1.55), key = new THREE.DirectionalLight('#fff3dc', 1.75); key.position.set(-4, 9, 8); key.castShadow = stage.renderer.shadowMap.enabled; key.shadow.mapSize.set(1024, 1024); key.shadow.normalBias = 0.03; Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -4, far: 26 }); scene.add(hemi, key);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), new THREE.MeshBasicMaterial({ map: rays(L) })); back.position.set(0, 2.6, -9); root.add(back);
  const fl = new Kit(3, { gloss: 0.35, ink: 0.03 }); fl.add(tube(5.6, 5.7, 0.3, 72), L.floor, 0, -0.15, 0).add(ring(5.62, 0.07, 80), L.trim, 0, 0, 0, { rx: PI / 2 }).add(tube(6.6, 6.8, 0.5, 72), L.floor2, 0, -0.55, 0).add(ring(6.62, 0.07, 80), L.trim, 0, -0.3, 0, { rx: PI / 2 }).add(tube(4.4, 4.4, 0.02, 64), L.trim, 0, 0.0, 0, { ink: 0 }).add(tube(4.25, 4.25, 0.02, 64), L.floor, 0, 0.012, 0, { ink: 0 });
  const floor = fl.done(); floor.children.forEach((o) => { o.castShadow = false; }); root.add(floor);
  const bulbs = Array.from({ length: 22 }, (_, i) => { const a = -PI / 2 + (i / 21) * PI, h = halo('#fff2a8', 0.55, 0.9); h.position.set(Math.sin(a) * 6.65, -0.5, Math.cos(a) * 6.65); root.add(h); return h; });
  const deco = props(world, L), paper = new Confetti(260, [...L.cloth, '#ffffff', GOLD]); root.add(deco.g, paper);

  const seats = []; // chỗ đứng: { x, y, z, at: giây thả xuống }
  if (team) {
    const n = Math.min(who.length, 4), gap = n > 3 ? 1.52 : 1.75, b = step(1, Math.max(2.2, n * gap + 0.1), L); root.add(b);
    for (let i = 0; i < n; i++) seats.push({ x: (i - (n - 1) / 2) * gap, y: HIGH[1], z: 0, k: n > 3 ? 0.86 : 1, at: 0.5 + (n - 1 - i) * 0.35 });
  } else {
    const n = Math.min(who.length, 3), xs = n > 2 ? [0, -2.05, 2.05] : n > 1 ? [-1.02, 1.02] : [0];
    for (let i = 0; i < n; i++) { const p = Math.min(who[i].place, 3), b = step(p, 1.9, L); b.position.x = xs[i]; root.add(b); seats.push({ x: xs[i], y: HIGH[p], z: 0, at: 0.35 + (n - 1 - i) * 0.6 }); }
  }
  const stars = seats.map((s, i) => { const m = makeHero(who[i].animal, { v: versionOf(who[i].animal), color: who[i].color, bo: who[i].bo }); m.position.set(s.x, 99, s.z); m.visible = false; m.rotation.y = -s.x * 0.05; root.add(m); return { m, s, y: 6.5, vy: 0, down: false, sq: 0, first: team || i === 0 }; });
  const hat = crown(), glow = halo('#ffe9a0', 5.2, 0.55), last = Math.max(...seats.map((s) => s.at)); hat.visible = glow.visible = false; root.add(hat, glow);
  let top = 2.2; if (!team) { const q = stars[0].m; q.position.y = 0; q.updateMatrixWorld(true); top = new THREE.Box3().setFromObject(q.parts.head).max.y; }

  let cry = 0, t = 0, prev = stage.time, next = 3.4;
  function tick(dt) {
    t += dt; back.rotation.z = t * 0.05; deco.tick(t); bulbs.forEach((b, i) => { b.material.opacity = 0.45 + 0.5 * Math.max(0, Math.sin(t * 5 - i * 0.7)); });
    for (const a of stars) {
      if (t < a.s.at) continue; const m = a.m, x = a.s.x / 9; if (!m.visible) sfx('fall', { x, vol: 0.7 }); m.visible = true;
      if (!a.down) { a.vy -= 34 * dt; a.y += a.vy * dt; if (a.y <= a.s.y) { a.y = a.s.y; a.down = true; a.sq = 1; sfx(a.first ? 'hit' : 'drum', { x }); if (a.s.at !== last) voice(who[stars.indexOf(a)].animal, { x, vol: 0.5 }); paper.fire(a.s.x, a.s.y + 0.4, a.s.z + 0.6, a.first ? 60 : 22, a.first ? 6 : 3.6); if (a.s.at === last && a === stars[0]) { sfx('win'); if (!team) hat.visible = true; glow.visible = true; cry = t + 0.75; } } }
      a.sq = damp(a.sq, 0, 7, dt); const q = 1 - a.sq * 0.38 * Math.cos((1 - a.sq) * 7); m.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q)).multiplyScalar(a.s.k ?? 1); m.position.y = a.y; m.pose(dt, { cheer: a.down && (a.first || Math.sin(t * 1.4 + a.s.x) > 0.1), air: !a.down }); m.mood?.(a.down ? 'vui' : 'ngac');
    }
    if (cry && t > cry) { cry = 0; if (!team) sfx('crown', { vol: 1.2 }); voice(who[0].animal, { vol: 1.1 }); }
    const w = stars[0]; if (hat.visible) { hat.position.set(w.s.x, w.y + top + 0.2 + w.m.rig.position.y + Math.sin(t * 2.4) * 0.05 + 2.2 * Math.exp(-(t - w.s.at) * 3.2), 0); hat.rotation.y = t * 1.2; } if (glow.visible) { glow.position.set(team ? 0 : w.s.x, w.s.y + 1.1, -1); glow.material.opacity = 0.4 + Math.sin(t * 3) * 0.12; }
    if (t > last + 0.8) paper.rain(dt); if (t > next) { next = t + rand(1.8, 3.2); paper.fire(rand(-3.6, 3.6), rand(3.6, 5), -1, 34, 4.4); if (t < 12) sfx('pop'); } paper.tick(dt);
  }
  stage.render = () => {
    let left = clamp(stage.time - prev, 0, 6); prev = stage.time; do { const dt = Math.min(left, 0.05); tick(dt); left -= dt; } while (left > 1e-4); const w = innerWidth, h = innerHeight, a = w / h, side = a > 1.15; cam.aspect = a; // chừa bên phải cho bảng
    const dist = 12.9 * Math.max(1, (side ? 1.62 : 1) / a); cam.position.set(Math.sin(t * 0.25) * 0.5, 2.5 + 1.6 * Math.exp(-t * 1.6), dist); cam.lookAt(0, 1.72, 0); if (side) cam.setViewOffset(w, h, w * 0.215, 0, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); stage.renderer.render(scene, cam);
  };
  return { get t() { return t; }, scene, close() { stage.render = null; free(root); scene.traverse((o) => { if (o.isLight) o.dispose(); }); } };
}
