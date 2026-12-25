// Phần nhìn của cuộc đua: xe và người đạp, đồ ném ra đường, tia lửa, bụi, máy quay của từng màn (docs/games/xich-lo.md). Luật nằm ở luat.js.
import { THREE, clamp, damp, rand, pick, bake, Puffs, Rings, textSprite, dispose } from '/shared/stage.js';
import { makeXe } from '/shared/art/xe.js';
import { makeDoDua } from '/shared/art/do-dua.js';
import { makeHero } from '/shared/art/heroes.js';
import { atDetail, free, glass } from '/shared/art/ve.js';
import { HERO } from '/shared/roster.js';
import { SMALL } from '/shared/fx.js';
import { DRIFT } from './luat.js';

export const SPARK = ['#ffd23f', '#ff5fa8', '#4fb8ff'], KIND = { lang: 'tre', dochoi: 'cot', vutru: 'keo' };
const LIE = -Math.PI / 2, KID = 1.02;
let blob = null;
/** Bóng tròn dưới gầm: bóng thật của đường đua chỉ vẽ một lần lúc vào, xe chạy thì dùng bóng này cho nhẹ. */
function shadowMat() { if (blob) return blob; const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, 'rgba(30,16,30,.62)'); g.addColorStop(0.6, 'rgba(30,16,30,.42)'); g.addColorStop(1, 'rgba(30,16,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); blob = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); blob.map.userData.shared = true; return blob; }
const flat = new THREE.PlaneGeometry(1, 1).rotateX(LIE);

/** Gộp cả xe và người thành một khối sơn thường. Vải vẽ tay thì thay bằng màu của người chơi, mặt vẽ giữ riêng. */
function lump(o, color) {
  const tmp = []; o.traverse((m) => { if (!m.isMesh) return; const q = [].concat(m.material)[0]; if (q.isMeshBasicMaterial || (q.transparent && q.map && !m.isSkinnedMesh)) return; if (Array.isArray(m.material) || !q.color || q.map) { m.material = new THREE.MeshLambertMaterial({ color }); tmp.push(m.material); } });
  const out = bake(o, { shadow: false }); for (const m of out.children) { m.geometry = m.geometry.clone(); if (!m.material.userData.shared) m.material = m.material.clone(); } free(o); tmp.forEach((m) => m.dispose()); return out;
}

export class Show {
  constructor({ scene, race, people, v, vd = v, far = 24 }) {
    this.root = new THREE.Group(); scene.add(this.root); this.race = race; this.T = race.track; this.vd = vd; this.far = far; this.t = 0; this.pool = new Map(); this.live = new Map(); this.root.rotation.order = 'YXZ';
    this.dust = new Puffs(420); this.fire = new Puffs(520); this.fire.material = new THREE.MeshBasicMaterial({ color: '#fff' }); this.rings = new Rings(12, SMALL); this.root.add(this.dust, this.fire, this.rings);
    this.cars = race.cars.map((c, i) => {
      const p = people[i], sh = new THREE.Mesh(flat, shadowMat()), rig = (q) => { const o = makeXe(KIND[HERO[p.animal].world], { color: p.color, v: q }), h = atDetail(q, () => makeHero(p.animal, { color: p.color, v: 4 }), [0, 0.06, 0.02, 0]); h.pose(0.01, { sit: true }); h.scale.setScalar(KID); o.seat.add(h); o.traverse((m) => { m.castShadow = false; m.receiveShadow = false; }); return { o, h }; };
      // xe ở xa vẽ bằng bản nhẹ gộp thành một khối, ngồi yên một dáng: nhìn không ra mà bớt hẳn việc cho máy
      const { o, h } = rig(v), low = rig(1), lo = lump(low.o, p.color); sh.scale.set(2.9, 1, 4.1); sh.renderOrder = 1; this.root.add(o, sh); lo.rotation.order = 'YXZ'; this.root.add(lo); let tag = null; if (!p.bot) { tag = textSprite(p.name, '#fff', { size: 0.6, bg: p.color }); tag.lift = 3.3; this.root.add(tag); }
      return { c, p, o, h, lo, sh, tag, item: null, held: null, over: null, yaw: 0, spin: 0, mood: '', dust: 0, seen: true };
    });
  }
  /** Lấy một món từ kho, thiếu thì dựng thêm. Dựng xong không vứt, trả lại kho để dùng tiếp. */
  take(kind) { const l = this.pool.get(kind) ?? []; this.pool.set(kind, l); const m = l.pop() ?? Object.assign(makeDoDua(kind, { still: true, v: this.vd }), { kind }); m.traverse((o) => { o.castShadow = false; }); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.setScalar(1); m.visible = true; return m; }
  give(m) { m.removeFromParent(); this.pool.get(m.kind).push(m); }
  /** Dựng sẵn mỗi món vài cái để lúc đang đua không khựng. */
  warm(items) { for (const k of items) { const l = Array.from({ length: k === 'may' ? 4 : 2 }, () => this.take(k)); l.forEach((m) => { this.root.add(m); m.position.y = -500; }); (this.warmed ??= []).push(...l); } }
  cool() { this.warmed?.forEach((m) => this.give(m)); this.warmed = null; }
  world(d, off, h = 0) { return this.T.point(d, off, h); }

  update(dt) {
    this.t += dt; const r = this.race, L = r.L;
    for (const a of this.cars) {
      const c = a.c, p = this.T.point(c.d, c.off, c.h), boosting = c.boost > 0 || c.kite > 0, run = c.v / L.v; a.at = p; a.yaw = damp(a.yaw, c.ang + c.slide, 14, dt); a.spin = c.spin > 0 ? a.spin + dt * 13 : a.spin ? (a.spin % (Math.PI * 2)) * Math.exp(-8 * dt) : 0; if (a.spin < 0.02) a.spin = 0;
      a.o.position.set(p.x, p.y, p.z); a.o.rotation.set(-Math.atan(p.up) - (c.air ? clamp(c.vh * 0.03, -0.25, 0.25) : 0), p.ry - a.yaw - a.spin, p.bank); const back = c.done != null;
      a.o.pose(dt, { speed: clamp(run, 0, 1.6), steer: c.steer, drift: c.drift, boost: boosting ? 1 : 0 }); a.h.pose(dt, { sit: true, cheer: back && c.place <= 3 }); const mood = c.spin > 0 || c.wet > 0 ? 'ngac' : boosting || back ? 'vui' : 'thuong'; if (mood !== a.mood) { a.mood = mood; a.h.mood?.(mood); }
      const g = this.T.point(c.d, c.off, 0.07); a.sh.position.set(g.x, g.y, g.z); a.sh.rotation.set(-Math.atan(g.up), g.ry - a.yaw - a.spin, g.bank, 'YXZ'); const f = 1 - clamp(c.h / 7) * 0.5; a.sh.scale.set(2.9 * f, 1, 4.1 * f);
      if (a.item !== c.item) { if (a.held) this.give(a.held); a.held = null; a.item = c.item; if (c.item) { a.held = this.take(c.item); a.held.scale.setScalar(0.01); a.o.gio.add(a.held); } } if (a.held) { a.held.scale.setScalar(damp(a.held.scale.x, 0.62, 10, dt)); a.held.tick(this.t + a.c.i); }
      const over = c.kite > 0 ? 'dieu' : c.shield > 0 ? 'non' : c.wet > 0 ? 'may' : null; if ((a.over?.kind ?? null) !== over) { if (a.over) this.give(a.over); a.over = over ? this.take(over) : null; if (a.over) { a.o.add(a.over); a.over.scale.setScalar(0.01); } }
      if (a.over) { const m = a.over, q = { dieu: 1.7, non: 1.35, may: 1.25 }[over]; m.scale.setScalar(damp(m.scale.x, q, 9, dt)); m.tick(this.t); if (over === 'dieu') { m.position.set(Math.sin(this.t * 2) * 0.3, 4 + Math.sin(this.t * 3) * 0.2, 2.2); m.rotation.y = Math.PI; } else if (over === 'non') { const w = c.shield < 2 ? 0.35 : 0.08; m.position.set(0, 3 + Math.sin(this.t * 3) * w, -0.3); m.rotation.y += dt * 3; } else m.position.set(0, 3.7, 0.2); }
      if (a.tag) { a.tag.lift = damp(a.tag.lift, a.over ? 5.2 : 3.3, 8, dt); a.tag.position.set(p.x, p.y + a.tag.lift, p.z); }
      this.trail(a, p, dt, boosting, run);
    }
    this.toss(dt); this.dust.update(dt); this.fire.update(dt); this.rings.update(dt);
  }
  /** Điểm quanh xe: sx sang phải, sz về trước, tính theo hướng mũi xe. */
  spot(a, sx, sz) { const y = a.at.ry - a.yaw, s = Math.sin(y), k = Math.cos(y); return [a.at.x - k * sx + s * sz, a.at.z + s * sx + k * sz]; }
  trail(a, p, dt, boosting, run) {
    const c = a.c; if (!SMALL && !c.drift && !boosting) return; a.dust += dt; if (a.dust < 0.03) return; a.dust = 0; const vx = Math.sin(p.ry) * c.v, vz = Math.cos(p.ry) * c.v;
    if (c.drift && !c.air) { const col = c.lv ? SPARK[c.lv - 1] : '#fff3d9', n = 1 + c.lv; for (let i = 0; i < n; i++) { const [x, z] = this.spot(a, (i % 2 ? 0.35 : -0.35), -1.35); this.fire.one(x, p.y + 0.16, z, vx * 0.55 + rand(-3, 3) - Math.cos(p.ry) * -c.drift * 2, rand(1.5, 4.6), vz * 0.55 + rand(-3, 3), i % 3 === 2 ? '#ffffff' : col, c.lv ? 0.13 : 0.08, 0.34, 13); } }
    if (boosting) for (let i = 0; i < 3; i++) { const [x, z] = this.spot(a, rand(-0.45, 0.45), -1.7); this.fire.one(x, p.y + 0.5 + rand(-0.15, 0.25), z, vx * 0.35 + rand(-1, 1), rand(0, 1.4), vz * 0.35 + rand(-1, 1), pick(c.kite > 0 ? ['#ff6a5a', '#ffd23f', '#5fc6c0', '#ffffff'] : ['#ffde59', '#ff9a2e', '#ff5a2a', '#ffffff']), rand(0.12, 0.24), 0.34, -1); }
    if (c.wet > 0) { const [x, z] = this.spot(a, rand(-0.9, 0.9), rand(-0.7, 1)); this.fire.one(x, p.y + 3.3, z, vx * 0.95, -9, vz * 0.95, '#a8dcff', 0.07, 0.36, 6); }
    if (c.grass && run > 0.3) { const [x, z] = this.spot(a, rand(-0.7, 0.7), -1.1); this.dust.one(x, p.y + 0.1, z, vx * 0.3 + rand(-1.5, 1.5), rand(1, 3), vz * 0.3 + rand(-1.5, 1.5), pick(['#8cc152', '#d9b98c', '#c9a676']), 0.17, 0.5, 8); }
  }
  toss(dt) {
    const seen = new Set(); for (const q of this.race.things) {
      seen.add(q.id); let m = this.live.get(q.id); if (!m) { m = this.take(q.kind); m.rotation.order = 'YXZ'; this.root.add(m); this.live.set(q.id, m); m.roll = 0; }
      const p = this.T.point(q.d, q.off, q.kind === 'ong' ? 1.2 + Math.sin(q.t * 7) * 0.15 : q.kind === 'bun' ? 0.05 : 0.02), grow = clamp(q.t * 5, 0.1, 1); m.position.set(p.x, p.y, p.z); m.tick(this.t + q.id);
      if (q.kind === 'mit') { m.roll += dt * 16; m.scale.setScalar(1.15 * grow); m.position.y += Math.abs(Math.sin(q.t * 9)) * 0.35; m.rotation.set(m.roll, p.ry, 0); m.position.y += 0.72 - Math.cos(m.roll) * 0.72; } else if (q.kind === 'bun') { m.scale.setScalar(1.55 * grow); m.rotation.set(-Math.atan(p.up), p.ry, p.bank); } else { m.scale.setScalar(1.1 * grow); m.rotation.set(0, p.ry, 0); if (Math.random() < 0.5) this.fire.one(p.x, p.y + 0.4, p.z, 0, 0.6, 0, '#ffe36b', 0.09, 0.4, 0); }
    }
    for (const [id, m] of this.live) if (!seen.has(id)) { this.live.delete(id); this.give(m); }
  }
  burst(d, off, colors, n = 20, pow = 6, size = 0.18, h = 0.8) { const p = this.T.point(d, off, h); this.dust.burst(p.x, p.y, p.z, colors, n, pow, size); return p; }
  ring(d, off, color, size = 2.4) { const p = this.T.point(d, off, 0); this.rings.go(p.x, p.y + 0.05, p.z, color, size); }
  /** Chuẩn bị cho màn của một xe: giấu tên của chính mình, giấu xe đang chen giữa máy quay và xe mình cho khỏi che đường, xe ở xa đổi sang bản nhẹ. */
  viewOf(car, cam) {
    const me = this.cars[car.i].o.position, C = cam.position, L = Math.max(0.1, Math.hypot(me.x - C.x, me.z - C.z)), ux = (me.x - C.x) / L, uz = (me.z - C.z) / L;
    for (const a of this.cars) {
      const p = a.o.position, x = p.x - C.x, z = p.z - C.z, along = x * ux + z * uz, side = Math.abs(x * uz - z * ux), mine = a.c === car, on = mine || !(along < 3 && Math.hypot(x, z) < 3.4 || along > 0 && along < L - 1.2 && side < 1.9), lo = !mine && C.distanceTo(p) > this.far;
      if (a.tag) a.tag.visible = !mine && on && (car.done == null); if (lo) { a.lo.position.copy(p); a.lo.rotation.copy(a.o.rotation); } a.lo.visible = on && lo; a.o.visible = on && !lo;
    }
  }
  close() { this.cool(); for (const a of this.cars) if (a.tag) dispose(a.tag); for (const [, m] of this.live) free(m); for (const l of this.pool.values()) l.forEach(free); free(this.root); }
}

/** Máy quay đi theo một xe. Bám theo tim đường nên không bao giờ chui vào nhà hay vách đá. */
export class Eye {
  constructor(car, T) { this.car = car; this.T = T; this.cam = new THREE.PerspectiveCamera(60, 1, 0.4, 1000); this.off = car.off; this.h = 0; this.fov = 60; this.look = 0; this.end = 0; this.kick = 0; this.y = null; }
  update(dt, aspect) {
    const c = this.car, T = this.T, cam = this.cam; this.off = damp(this.off, c.off, 5.5, dt); this.h = damp(this.h, c.h, 5, dt); this.look = damp(this.look, c.ang * 2.6 + c.slide * 2, 4, dt); this.kick *= Math.exp(-7 * dt); let p, l;
    if (c.done != null) { this.end += dt; const a = Math.min(1, this.end / 0.9), e = a * a * (3 - 2 * a), dd = -7.6 + 15.8 * e; p = T.point(c.d + dd, this.off * 0.5 + Math.sin(e * Math.PI) * 2.6, 3.6 - 1.1 * e); l = T.point(c.d, c.off, 1.5); }
    else { p = T.point(c.d - 7.6, this.off * 0.84, 3.75 + this.h * 0.55); l = T.point(c.d + 7.5, this.off * 0.62 + this.look, 1.25 + this.h * 0.7); l.y = (l.y + p.y - 2.5) / 2; }
    const wide = c.kite > 0 ? 13 : c.boost > 0 ? 10 : 0; this.fov = damp(this.fov, 58 + wide + (aspect < 1.2 ? 9 : 0), 5, dt); cam.fov = this.fov; cam.aspect = aspect; cam.updateProjectionMatrix();
    cam.position.set(p.x, p.y, p.z); if (this.kick > 0.01) { cam.position.x += rand(-1, 1) * this.kick; cam.position.y += rand(-1, 1) * this.kick; } cam.lookAt(l.x, l.y, l.z);
  }
}
/** Bớt việc cho máy theo từng màn: viền mực của đồ ở xa mắt không thấy, đồ nhỏ ở rất xa cũng vậy. Dùng layers nên không đụng tới `visible` của hình đang chuyển động. */
export class Thin {
  constructor(root, { ink, small }) { this.ink = ink; this.small = small; this.l = []; root.updateMatrixWorld(true); root.traverse((m) => { if (!m.isInstancedMesh || !m.frustumCulled) return; if (!m.boundingSphere) m.computeBoundingSphere(); const b = m.boundingSphere, p = b.center.clone().applyMatrix4(m.matrixWorld); m.geometry.boundingSphere ?? m.geometry.computeBoundingSphere(); this.l.push({ m, p, r: b.radius, lim: m.material.side === THREE.BackSide ? ink : m.geometry.boundingSphere.radius < 2.2 ? small : 1e9 }); }); }
  view(cam) { for (const q of this.l) q.m.layers.mask = q.p.distanceTo(cam.position) - q.r < q.lim ? 1 : 0; }
  all() { for (const q of this.l) q.m.layers.mask = 1; }
}
/** Chia màn: 1, 2 cạnh nhau, 3 và 4 chia bốn góc (ba người thì ô cuối dành cho bản đồ). Tính theo tỉ lệ khung. */
export const split = (n) => (n < 2 ? [[0, 0, 1, 1]] : n === 2 ? [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]] : [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]].slice(0, n));
