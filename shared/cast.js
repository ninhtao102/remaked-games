import { THREE, G, mesh, bake, put, damp, textSprite } from './stage.js';
import { CAST } from './faces.js';

const INK = '#2b2118';
function features(id, c) {
  const h = new THREE.Group(), b = new THREE.Group(), s = G.sphere(12), k = G.cone(10);
  switch (id) {
    case 'de': for (const d of [-1, 1]) { for (let i = 0; i < 16; i++) { const q = i / 15, a = q * 2.5; h.add(mesh(s, i % 4 === 3 ? '#93683d' : '#b98a5a', (0.17 + q * 0.2) * d, 0.36 + Math.sin(a) * 0.3, 0.06 - (1 - Math.cos(a)) * 0.24, 0.1 - q * 0.062)); } const ear = mesh(s, c.dark, 0.53 * d, 0.06, 0, 0.2, 0.09, 0.12); ear.rotation.z = -0.45 * d; h.add(ear); } { const beard = mesh(k, c.dark, 0, -0.44, 0.33, 0.1, 0.32, 0.09); beard.rotation.x = Math.PI; h.add(beard, mesh(s, '#f0c9b0', 0, -0.17, 0.35, 0.21, 0.15, 0.19), mesh(s, INK, -0.07, -0.14, 0.53, 0.028), mesh(s, INK, 0.07, -0.14, 0.53, 0.028), mesh(s, c.dark, 0, 0.36, 0.2, 0.17, 0.13, 0.17)); const t = mesh(s, c.body, 0, 0.12, -0.42, 0.11, 0.15, 0.13); t.rotation.x = -0.6; b.add(t); } break;
    case 'nghe': for (const d of [-1, 1]) { const a = mesh(k, '#efe2c4', 0.44 * d, 0.36, 0, 0.11, 0.42, 0.11); a.rotation.z = -0.75 * d; const e = mesh(s, c.dark, 0.5 * d, 0.08, -0.02, 0.17, 0.08, 0.1); h.add(a, e); } h.add(mesh(s, c.belly, 0, -0.16, 0.36, 0.27, 0.18, 0.2), mesh(s, INK, -0.09, -0.13, 0.55, 0.035), mesh(s, INK, 0.09, -0.13, 0.55, 0.035)); break;
    case 'vay': for (let r = 0; r < 4; r++) for (let i = -2; i <= 2; i++) { const q = mesh(k, r % 2 ? c.dark : '#a96d2c', i * (0.12 + r * 0.022), 0.4 - r * 0.16 - Math.abs(i) * 0.035, -0.1 - r * 0.1 + Math.abs(i) * 0.03, 0.14, 0.26, 0.06); q.rotation.x = -2.35 - r * 0.2; h.add(q); } { const t = mesh(k, c.dark, 0, -0.1, -0.62, 0.22, 0.85, 0.18); t.rotation.x = -1.9; b.add(t); } h.add(mesh(s, c.belly, 0, -0.13, 0.4, 0.14, 0.11, 0.2), mesh(s, INK, 0, -0.09, 0.59, 0.05)); break;
    case 'voc': for (const d of [-1, 1]) h.add(mesh(s, c.belly, 0.45 * d, 0.02, -0.02, 0.15, 0.17, 0.08)); h.add(mesh(s, '#f6cf9e', 0, -0.05, 0.2, 0.35, 0.31, 0.27), mesh(s, c.dark, 0, 0.24, -0.02, 0.42, 0.24, 0.4)); { const t = mesh(G.torus(0.14), '#f7f4ec', 0, 0.15, -0.62, 0.3); t.rotation.y = 1.57; b.add(t); } break;
    case 'muop': for (const d of [-1, 1]) { const e = mesh(k, c.body, 0.27 * d, 0.42, 0, 0.17, 0.34, 0.1); e.rotation.z = -0.25 * d; h.add(e, mesh(s, c.dark, 0.38 * d, 0.12, 0.1, 0.08, 0.05, 0.22)); } h.add(mesh(s, c.dark, 0, 0.37, 0.12, 0.05, 0.08, 0.2), mesh(s, '#e2725b', 0, -0.08, 0.45, 0.05, 0.04, 0.04)); { const t = mesh(G.cyl(0.7), c.dark, 0, 0.12, -0.5, 0.08, 0.6, 0.08); t.rotation.x = -0.6; b.add(t); } break;
    case 'lac': { const beak = mesh(k, '#f2a33a', 0, -0.06, 0.66, 0.1, 0.65, 0.1); beak.rotation.x = 1.57; const c1 = mesh(k, c.dark, 0, 0.42, -0.24, 0.05, 0.5, 0.05); c1.rotation.x = -1; const w = (d) => { const q = mesh(s, c.dark, 0.42 * d, 0.02, -0.16, 0.1, 0.24, 0.34); q.rotation.x = 0.4; return q; }; h.add(beak, c1); b.add(w(-1), w(1)); break; }
    case 'mai': { const sh = mesh(G.ico(1), c.dark, 0, 0.1, -0.24, 0.6, 0.62, 0.44); b.add(sh, mesh(G.torus(0.14), '#e2c46b', 0, 0.1, -0.1, 0.5, 0.54, 0.5)); break; }
    case 'tia': for (let i = 0; i < 4; i++) h.add(mesh(s, '#ff5a3c', 0, 0.44 - i * 0.045, 0.24 - i * 0.16, 0.05, 0.16, 0.11)); { const beak = mesh(k, c.belly, 0, -0.05, 0.5, 0.11, 0.24, 0.11); beak.rotation.x = 1.57; h.add(beak, mesh(s, '#ff5a3c', 0, -0.23, 0.42, 0.07, 0.12, 0.06)); ['#1d5c84', '#2f8f4e', '#f0a800'].forEach((q, i) => { const t = mesh(s, q, (i - 1) * 0.13, 0.32, -0.55, 0.07, 0.38, 0.13); t.rotation.x = -0.7; b.add(t); }); } break;
  }
  return { h, b };
}

/** Mắt tròn dùng chung để mọi nhân vật nhìn như cùng một nhà. */
export function eyes(g, x, y, z, k = 1) { const s = G.sphere(12); for (const d of x ? [-1, 1] : [0]) g.add(mesh(s, '#ffffff', x * d, y, z, 0.105 * k, 0.125 * k, 0.07 * k), mesh(s, INK, x * d * 0.95, y, z + 0.055 * k, 0.055 * k, 0.07 * k, 0.035 * k)); }
export function smile(g, y, z, r = 0.13) { const m = mesh(new THREE.TorusGeometry(r, 0.022, 6, 12, Math.PI), INK, 0, y, z); m.rotation.z = Math.PI; g.add(m); }
export function scarf(g, color, y = 0.29, r = 0.27, z = 0.37) { const a = mesh(G.torus(0.24), color, 0, y, 0, r); a.rotation.x = 1.57; const t = mesh(G.box(), color, 0.17, y - 0.17, z, 0.14, 0.34, 0.06); t.rotation.z = 0.2; g.add(a, t); }

/** Khung xương chung: thân, đầu, hai tay, hai chân. Nhân vật không chân (float) thì lơ lửng và nghiêng khi chạy. */
export function figure({ bodyG, headG, bodyY = 0.52, headY = 1.15, arm = '#fff', foot = '#2b2118', arms = true, legs = true, armX = 0.42, armY = 0.66, legX = 0.18, float = false, gloss = false, color, label }) {
  const root = new THREE.Group(), rig = new THREE.Group(), s = G.sphere(16); root.add(rig);
  const body = bake(bodyG, { gloss }), head = bake(headG, { gloss }); body.position.y = bodyY; head.position.y = headY;
  const limb = (x, y, col, sx, sy, sz, off) => { const p = new THREE.Group(); p.position.set(x, y, 0); const m = mesh(s, col, 0, off, 0.05, sx, sy, sz); m.castShadow = true; p.add(m); return p; };
  const armL = limb(-armX, armY, arm, 0.12, 0.2, 0.12, -0.14), armR = limb(armX, armY, arm, 0.12, 0.2, 0.12, -0.14);
  const legL = limb(-legX, 0.2, foot, 0.15, 0.11, 0.21, -0.1), legR = limb(legX, 0.2, foot, 0.15, 0.11, 0.21, -0.1);
  armL.visible = armR.visible = arms; legL.visible = legR.visible = legs;
  rig.add(body, head, armL, armR, legL, legR);
  if (label) { const t = textSprite(label, '#fff', { size: 0.62, bg: color }); t.position.y = 2.15; root.add(t); root.label = t; }
  let ph = Math.random() * 6, spd = 0, lift = 0;
  root.rig = rig; root.parts = { body, head, armL, armR, legL, legR };
  /** speed 0..1, air: đang nhảy, cheer: ăn mừng, swing 0..1: vung tay, sit: ngồi xe */
  root.pose = (dt, { speed = 0, air = false, cheer = false, swing = 0, sit = false } = {}) => {
    spd = damp(spd, speed, 12, dt); lift = damp(lift, air || cheer ? 1 : 0, 14, dt); ph += dt * (3 + spd * 13);
    const w = Math.sin(ph), a = spd * 0.9;
    legL.rotation.x = sit ? -1.2 : w * a; legR.rotation.x = sit ? -1.2 : -w * a;
    armL.rotation.set(sit ? -1.2 : -w * a, 0, -0.25 - lift * 2.1); armR.rotation.set(sit ? -1.2 : w * a - swing * 2.6, 0, 0.25 + lift * 2.1);
    const hover = float && !sit ? 0.1 + Math.sin(ph * 0.7) * 0.05 : 0;
    const bob = sit ? 0 : hover + Math.abs(w) * 0.09 * spd + (cheer ? Math.abs(Math.sin(ph * 2.4)) * 0.35 : 0), br = Math.sin(ph * 0.8) * 0.015 * (1 - spd);
    rig.position.y = bob; body.scale.set(1 + br, 1 - br, 1 + br); head.position.y = headY - br * 1.5; head.rotation.z = Math.sin(ph) * 0.05 * spd; rig.rotation.x = spd * (float ? 0.26 : 0.14);
  };
  return root;
}

/** Con vật của Làng quê, cao khoảng 1,7 đơn vị, mặt hướng +Z. */
export function makeAnimal(id, { color, label } = {}) {
  const c = CAST[id], s = G.sphere(16), f = features(id, c);
  const bodyG = put(f.b, mesh(s, c.body, 0, 0, 0, 0.42, 0.4, 0.38), mesh(s, c.belly, 0, -0.03, 0.1, 0.33, 0.33, 0.31));
  if (color) scarf(bodyG, color);
  const headG = put(f.h, id === 'de' ? mesh(s, c.body, 0, 0, 0, 0.44, 0.47, 0.42) : mesh(s, c.body, 0, 0, 0, 0.48, 0.44, 0.43));
  eyes(headG, 0.17, 0.07, id === 'voc' ? 0.43 : 0.38);
  if (id === 'mai' || id === 'voc') smile(headG, -0.1, id === 'voc' ? 0.45 : 0.42);
  return figure({ bodyG, headG, color, label, arm: id === 'lac' ? c.dark : c.body, foot: id === 'lac' || id === 'tia' ? '#f2a33a' : c.dark });
}

/** Nón lá: chóp dừa có vành và quai màu người chơi. */
export function makeHat(color = '#c8321f', r = 0.62) {
  const g = new THREE.Group();
  g.add(mesh(G.cone(20), '#f1dca0', 0, 0.2, 0, r, 0.42, r), mesh(G.torus(0.05), '#b98d3f', 0, 0, 0, r * 0.99), mesh(G.torus(0.09), color, 0, 0.15, 0, r * 0.64), mesh(G.sphere(8), color, 0, 0.42, 0, 0.07));
  g.children[1].rotation.x = g.children[2].rotation.x = Math.PI / 2;
  return bake(g);
}
