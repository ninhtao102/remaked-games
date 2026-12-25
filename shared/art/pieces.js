// Nhân vật quân cờ (docs/08-quan-co.md): đế tròn màu người chơi, thân áo xòe, đầu khối bo, hai tay là hai quả cầu lơ lửng.
// Đầu, mặt, áo choàng và đồ riêng lấy từ bộ version 3; dáng quân cờ học từ Xuyên Việt.
import { THREE, Kit, Face, Cape, PI, TAU, ball, box, tube, ring, lathe, patch, halo, warpGeo } from './ve.js';
import { H, BODY, headExtras } from './heroes2.js';
import { damp, textSprite } from '../stage.js';
import { mac, doDau } from './trang-phuc.js';
import { ROBE } from './ao.js';

const CREAM = '#fff3d6';
export { ROBE };
const at = (l, y) => { for (let i = 1; i < l.length; i++) if (y <= l[i][1] && l[i][1] > l[i - 1][1]) return l[i - 1][0] + (l[i][0] - l[i - 1][0]) * Math.max(0, (y - l[i - 1][1]) / (l[i][1] - l[i - 1][1])); return 0.2; };
const TRUNK = BODY();
/** Đồ mặc trên thân cũ được đẩy ra vừa khít thân áo xòe. */
const toRobe = (p) => { const y = Math.min(0.86, Math.max(0.14, p.y)), k = Math.min(1.35, at(ROBE, y) / (y < 0.4 ? 0.4 : at(TRUNK, y))) * (p.y < 0.5 ? 1.03 : 1.012); p.x *= k; p.z *= k; };
/** Nắn đầu tròn thành khối trụ bo như quân cờ, phần cao hơn đầu (sừng, mũ) trở lại cỡ cũ dần dần. */
const toBlock = ([, ry], cy = 0, cz = 0) => (p) => {
  const q = Math.abs(p.y - cy) / (ry * 1.1), s = Math.min(q, 0.8), f = (1 - s ** 4) ** 0.25 / Math.sqrt(1 - s * s), u = Math.min(1, Math.max(0, (q - 0.62) / 0.75)), k = 1 + (Math.min(f, 1.36) - 1) * (1 - u * u * (3 - 2 * u));
  p.x *= k; p.z = cz + (p.z - cz) * k; p.y = cy + (p.y - cy) * 0.97;
};

/** Tay là một quả cầu tròn, không ngón, không cổ găng. */
const HAND = 0.19;

/** `bo`: trang phục Tây Du { dau, than, deo, cam }, mỗi chỗ là dt | nk | bg | st, bỏ trống thì giữ đồ gốc. */
export function makePiece(id, { color = '#e23d28', label, bo } = {}) {
  const M = mac(bo), dressed = !!(M.dau || M.than || M.deo || M.cam);
  const b = new Kit(3), h = new Kit(3), p = H[id](3, Object.assign(b, { piece: {} }), h), gloss = Math.round((p.gloss ?? 0.25) * 70) / 100;
  const own = p.cape ?? { bg: color, edge: '#ffd873', pat: 'may', inner: CREAM }, r = M.deo?.cape ?? M.than?.cape ?? own, trim = M.than ? '#ffd873' : own.edge, robe = M.than?.robe ?? b.piece.c ?? p.arm, belly = M.than ? null : b.piece.belly ?? (!b.piece.c ? p.hand : null);
  if (M.than) for (const l of [b.b, b.i, b.g]) { const keep = l.filter((x) => { x.computeBoundingBox(); return x.boundingBox.max.z < 0 && x.boundingBox.min.z < -0.42; }); l.filter((x) => !keep.includes(x)).forEach((x) => x.dispose()); l.length = 0; l.push(...keep); } // thay áo thì chỉ giữ đuôi, mai, vật đeo sau lưng
  const plain = !b.piece.c; // thân lạ (cuộn len, đầu tàu, khối gỗ) thì mặc áo quân cờ thay cho thân cũ
  const root = new THREE.Group(), rig = new THREE.Group(), up = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(), headY = (p.headY ?? 1.21) + 0.03; root.add(rig); rig.add(up); up.add(body, head);

  // đế hai tầng màu người chơi
  const de = new Kit(3, { gloss: 0.5, ink: 0.02 }); de.add(lathe([[0, 0], [0.6, 0], [0.625, 0.03], [0.6, 0.075], [0.53, 0.09], [0.52, 0.125], [0, 0.13]], 40), color).add(ring(0.572, 0.018, 44), CREAM, 0, 0.088, 0, { rx: PI / 2, glow: 1 }); rig.add(de.done());

  // thân áo: đồ riêng của nhân vật được nắn theo, nhân vật có thân lạ thì thay hẳn bằng áo
  const g = new Kit(3, { gloss, ink: 0.018 }); g.add(lathe(ROBE, 44), robe); if (!plain) { b.warp(toRobe); g.b.push(...b.b); g.i.push(...b.i); g.g.push(...b.g); } else for (const l of [b.b, b.i, b.g]) l.forEach((x) => x.dispose());
  if (belly) g.add(patch(ROBE, 0.53, 0.25, 0.68), belly, 0, 0, 0, { ink: 0, even: 1 });
  g.add(tube(0.482, 0.505, 0.075, 44), trim, 0, 0.17, 0, { ink: 0.012 }); for (let i = 0; i < 16; i++) { const a = i * TAU / 16; g.add(ball(0.024, 8), i % 2 ? CREAM : r.bg, Math.sin(a) * 0.502, 0.172, Math.cos(a) * 0.502, { ink: 0 }); }
  if (plain && !M.than) { g.add(tube(at(ROBE, 0.5) + 0.012, at(ROBE, 0.44) + 0.014, 0.07, 36), r.bg, 0, 0.47, 0).add(ball(0.07, 16), trim, 0, 0.47, 0.42, { sz: 0.5 }); }
  g.add(ring(0.235, 0.062, 30), color, 0, 0.87, 0, { rx: PI / 2, sz: 1.1 }).add(ball(0.07, 14), color, 0, 0.84, 0.29); M.than?.ve(g, ROBE, body); M.deo?.ve(g, ROBE, body); body.add(g.done());

  // đầu
  h.o.gloss = gloss; const flat = !p.on.r, f = flat ? null : toBlock(p.on.r, p.on.y ?? 0, 0), face = new Face(p.face, p.on); if (f) { h.warp(f); warpGeo(face.mesh.geometry, f); } if (M.dau) M.dau(h, doDau([...h.b], p.on));
  head.add(h.done(), face.mesh); head.position.y = headY; if (p.noShade) head.traverse((o) => { o.receiveShadow = false; }); headExtras(head, p, true);

  // tay
  const hand = () => { const o = new THREE.Group(), k = new Kit(3, { gloss: Math.max(0.35, gloss), ink: 0.018 }); k.add(ball(HAND, 30), p.hand); o.add(k.done()); rig.add(o); return o; }, armL = hand(), armR = hand(); let held = null;
  const hold = M.cam ?? p.hold; if (hold) { const q = new Kit(3, { gloss: M.cam ? 0.55 : gloss, ink: 0.012 }); hold(q); held = q.done(); if (p.holdGlow && !M.cam) { const [c, s, a, y = 0.3, z = 0.1, x = 0] = p.holdGlow, l = halo(c, s, a); l.position.set(x, y, z); held.add(l); } held.position.set(0, 0, 0.02); armR.add(held); }

  const cape = new Cape({ ...r, top: 0.31, hem: 0.665, yTop: 0.87, yHem: 0.15, arc: PI * 1.06 }); up.add(cape.group); cape.group.visible = !M.than || !!(M.deo?.cape ?? M.than.cape); const bay = p.fly && !dressed ? p.fly() : []; bay.forEach((q) => root.add(q.o));
  if (label) { const t = textSprite(label, '#fff', { size: 0.62, bg: color }); t.position.y = 2.3; root.add(t); root.label = t; }
  const none = () => { const o = new THREE.Group(); rig.add(o); return o; }; root.rig = rig; root.mau = { hand: p.hand, foot: p.foot ?? p.hand }; root.face = face; root.parts = { body, head, armL, armR, legL: none(), legR: none() }; let mood = 'thuong'; root.mood = (m) => { mood = m; };

  let ph = Math.random() * 6, t = Math.random() * 9, spd = 0, lift = 0, first = true; const goal = new THREE.Vector3();
  const move = (o, x, y, z, k, dt, sharp = 16) => { goal.set(x, y, z); if (first) o.position.copy(goal); else o.position.lerp(goal, 1 - Math.exp(-sharp * dt)); o.scale.setScalar(damp(o.scale.x, k, 20, first ? 9 : dt)); };
  root.pose = (dt, { speed = 0, air = false, cheer = false, swing = 0, sit = false } = {}) => {
    t += dt; spd = damp(spd, sit ? 0 : speed, 12, dt); lift = damp(lift, air || cheer ? 1 : 0, 14, dt); ph += dt * (2.6 + spd * 10.5); const w = Math.sin(ph), hop = Math.abs(w), land = (1 - hop) ** 3, e = swing > 0 ? Math.min(1, swing * 1.5) ** 0.7 : 0, yay = cheer ? Math.abs(Math.sin(ph * 2.2)) : 0;
    rig.position.y = sit ? 0 : hop * 0.17 * spd + yay * 0.38; rig.rotation.set(spd * 0.13 + e * 0.22, -e * 0.3, sit ? 0 : Math.cos(ph) * 0.1 * spd + (1 - spd) * Math.sin(t * 1.1) * 0.012);
    const s = 1 + Math.sin(t * 1.9) * 0.011 - land * 0.15 * spd + hop * 0.05 * spd + lift * 0.05 - (sit ? 0.12 : 0), q = 1 / Math.sqrt(s); up.scale.set(q, s, q);
    head.position.y = headY; head.rotation.set(Math.sin(t * 0.8) * 0.02 + land * 0.1 * spd, Math.sin(t * 0.55) * 0.07 * (1 - spd), Math.sin(t * 1.05) * 0.025 - Math.cos(ph) * 0.06 * spd);
    const bob = Math.sin(t * 2.1) * 0.035, bo2 = Math.sin(t * 2.1 + 1.9) * 0.035, sw = w * spd;
    if (sit) { move(armL, -0.33, 0.66, 0.6, 1, dt); move(armR, 0.33, 0.66, 0.6, 1, dt); } else {
      move(armL, -0.7 + lift * 0.1, 0.56 + bob + lift * (0.95 + yay * 0.2) + Math.max(0, sw) * 0.16, 0.2 + sw * 0.42 - lift * 0.1 - e * 0.25, 1, dt);
      move(armR, 0.7 - lift * 0.1 - e * 0.36, 0.56 + bo2 + lift * (0.95 + (1 - yay) * 0.2) + Math.max(0, -sw) * 0.16 + e * 0.16, 0.2 - sw * 0.42 - lift * 0.1 + e * 0.95, 1 + e * 0.4, dt, e > 0.3 ? 40 : 16);
    }
    armL.rotation.set(-lift * 1.2 - sw * 0.35, 0.25 * (1 - lift), 0.12); armR.rotation.set(-lift * 1.2 + sw * 0.35, -0.25 * (1 - lift) * (1 - e), -0.12); if (held) held.rotation.x = -armR.rotation.x;
    const bl = t % 3.4; face.age = (face.age ?? 0) + dt; face.set(cheer ? 'vui' : e > 0.2 && mood === 'thuong' ? 'quyet' : mood, face.age > 0.5 && bl < 0.14 ? 1 - Math.abs(bl - 0.07) / 0.07 : 0); cape.draw(t, 0.05 + spd * 0.8 + lift * 0.35);
    bay.forEach((f, i) => { const a = f.a + t * f.w, R = f.r + 0.2; f.o.position.set(Math.sin(a) * R, (f.w ? f.y - Math.max(0, Math.cos(a)) * (f.y - 0.3) : f.y + 0.1) + Math.sin(t * 1.6 + i * 2) * 0.05 + rig.position.y * 0.6, Math.cos(a) * R * (f.w ? 1 : 0.4) - (f.w ? 0 : 0.1)); if (f.spin) f.o.rotation.y = Math.sin(t * f.spin + i) * 0.7; if (f.roll) f.o.rotation.z = t * f.roll; });
    first = false;
  };
  root.held = held; root.pose(0.001); return root;
}
