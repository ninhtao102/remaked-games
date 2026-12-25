// Sảnh: bảng màu, version 1, thời tiết và ánh sáng dùng chung. Version 2 và 3 ở hub2.js (docs/03-sanh.md).
import { THREE, G, mesh, bake, put, glow, sky, rand, pick, damp, seeded } from '../stage.js';
import { makeHat } from '../cast.js';
import { RIM } from './ve.js';
import { buildHub2, SKY2 } from './hub2.js';

/** Ba cổng game trên đảo. Vị trí giống nhau ở mọi version. */
export const GATES = [
  { id: 'em-be-xoai', name: 'Baby Mango', x: -9.6, z: -1.6, c: '#3f8a4b' },
  { id: 'non-bay', name: 'Nón Bay', x: 0, z: -4.2, c: '#c8321f' },
  { id: 'xich-lo', name: 'Xích Lô Thần Tốc', x: 9.6, z: -1.6, c: '#1d5c84' },
];

/* ---------- Mùa và bảng màu ---------- */
const LOOK = {
  xuan: { grass: '#8fc24f', grass2: '#74a93c', leaf: ['#f49ab5', '#f7b7c8', '#ec7f9f'], hill: '#7fae6a', fall: ['#f7b7c8', '#ffd9e3'] },
  ha: { grass: '#63ad45', grass2: '#4c9237', leaf: ['#e8452c', '#3d8f3c', '#f0633a'], hill: '#4f9a57', fall: ['#f0633a'] },
  thu: { grass: '#c3ac4c', grass2: '#a98f38', leaf: ['#e79a24', '#d8702a', '#f2bd3e'], hill: '#b5924a', fall: ['#e79a24', '#d8702a', '#f2bd3e'] },
  dong: { grass: '#dfe9ea', grass2: '#c5d6da', leaf: ['#f3f8fa', '#dbe8ec', '#b9ccd2'], hill: '#c3d5dc', fall: ['#ffffff'] },
};
const PHASE = {
  dawn: { top: '#6f8fc4', bot: '#ffd3a8', sun: '#ffc48f', si: 1.7, hi: 1.25, at: [-24, 10, 12] },
  day: { top: '#3f9fd6', bot: '#d9f1f3', sun: '#fff2d8', si: 2.4, hi: 1.7, at: [12, 24, 12] },
  dusk: { top: '#4b4a8c', bot: '#ff9a62', sun: '#ff9b57', si: 1.9, hi: 1.25, at: [24, 9, 10] },
  night: { top: '#0b1536', bot: '#2e4a7c', sun: '#9db8ff', si: 1.25, hi: 1.05, at: [-10, 22, 12] },
};
const GREY = { cloud: 0.3, rain: 0.6, storm: 0.78, fog: 0.5, snow: 0.3, sun: 0, wind: 0.1 };

/* ---------- Dựng đảo ---------- */
const lamp = (x, y, z, c = '#ff5a3c', s = 0.3) => { const g = new THREE.Group(); g.position.set(x, y, z); put(g, mesh(G.sphere(12), glow(c), 0, 0, 0, s, s * 0.85, s), mesh(G.cyl(1, 10), '#5a3b2e', 0, s * 0.82, 0, s * 0.45, s * 0.2, s * 0.45), mesh(G.cyl(1, 10), '#5a3b2e', 0, -s * 0.82, 0, s * 0.45, s * 0.2, s * 0.45)); return g; };
function house(w = 2.4, col = '#f0d9a6', roof = '#a8432e') {
  const g = new THREE.Group(), shape = new THREE.Shape(); shape.moveTo(-w * 0.72, 0); shape.quadraticCurveTo(-w * 0.3, 0.25, 0, 1.25); shape.quadraticCurveTo(w * 0.3, 0.25, w * 0.72, 0); shape.closePath();
  const r = new THREE.ExtrudeGeometry(shape, { depth: w * 1.05, bevelEnabled: false }); r.translate(0, 0, -w * 0.525);
  return put(g, mesh(G.box(), col, 0, 0.7, 0, w, 1.4, w * 0.8), mesh(r, roof, 0, 1.35, 0), mesh(G.box(), '#5a3b2e', 0, 0.5, w * 0.4, 0.6, 1, 0.08), mesh(G.box(), glow('#ffd98a'), -w * 0.32, 0.8, w * 0.405, 0.42, 0.42, 0.05), mesh(G.box(), glow('#ffd98a'), w * 0.32, 0.8, w * 0.405, 0.42, 0.42, 0.05));
}
function tree(r, look, s = 1, trunk = '#6d4a33') {
  const g = new THREE.Group(); g.add(mesh(G.cyl(0.6, 8), trunk, 0, 0.9, 0, 0.22, 1.8, 0.22));
  for (let i = 0; i < 6; i++) g.add(mesh(G.ico(1), look.leaf[Math.floor(r() * 3)], (r() - 0.5) * 1.5, 2 + r() * 1.1, (r() - 0.5) * 1.5, 0.6 + r() * 0.4)); g.scale.setScalar(s); return g;
}
function pine(xmas, snow) { const g = new THREE.Group(); g.add(mesh(G.cyl(1, 8), '#6d4a33', 0, 0.4, 0, 0.2, 0.8, 0.2)); for (let i = 0; i < 4; i++) { g.add(mesh(G.cone(12), '#2f7a4d', 0, 1.3 + i * 0.75, 0, 1.25 - i * 0.27, 1.25, 1.25 - i * 0.27)); if (snow) g.add(mesh(G.cone(12), '#ffffff', 0, 1.62 + i * 0.75, 0, 0.72 - i * 0.15, 0.66, 0.72 - i * 0.15)); } if (xmas) { for (let i = 0; i < 26; i++) { const t = i / 26, a = i * 1.3, q = 1.2 * (1 - t) + 0.12; g.add(mesh(G.sphere(8), glow(pick(['#ffdf5e', '#ff5a5a', '#6ad7ff', '#ff9ff0'])), Math.cos(a) * q, 0.95 + t * 3.1, Math.sin(a) * q, 0.09)); } g.add(mesh(G.ico(0), glow('#ffe27a'), 0, 4.55, 0, 0.3)); } return g; }

export function buildHub1(cfg, { games: GAMES, stars }) {
  const r = seeded(7), look = LOOK[cfg.season], root = new THREE.Group(), stat = new THREE.Group(), w = { root, spin: [], bob: [], ups: [], cfg, v: 1 };
  const winter = cfg.season === 'dong', night = cfg.phase === 'night' || cfg.phase === 'dusk';
  // đảo đất
  stat.add(mesh(G.cyl(1, 40), look.grass, 0, -0.5, 0, 17, 1, 11.5), mesh(G.cyl(1, 40), look.grass2, 0, -1.2, 0, 16.6, 0.6, 11.2));
  const rock = mesh(G.cone(9), '#8a6748', 0, -6.2, 0, 15.6, 9.6, 10.4); rock.rotation.x = Math.PI; stat.add(rock);
  for (let i = 0; i < 26; i++) { const a = r() * 6.28; stat.add(mesh(G.ico(0), i % 2 ? '#7a5a3e' : '#9c7a56', Math.cos(a) * 15, -1.8 - r() * 1.6, Math.sin(a) * 10, 1 + r())); }
  // đường đất tới ba cổng
  for (const g of GAMES) for (let i = 0; i <= 9; i++) { const t = i / 9; stat.add(mesh(G.cyl(1, 12), winter ? '#b9a88c' : '#e3c68b', g.x * t, 0.015, 4.6 + (g.z + 1.6 - 4.6) * t, 0.95, 0.05, 0.75)); }
  // ao
  stat.add(mesh(G.cyl(1, 28), '#8a6748', -5.4, 0.03, 6.2, 3, 0.08, 1.85)); root.add(mesh(G.cyl(1, 28), new THREE.MeshLambertMaterial({ color: winter ? '#bfe3ee' : '#3f9fb5' }), -5.4, 0.07, 6.2, 2.7, 0.08, 1.6));
  for (let i = 0; i < 6; i++) stat.add(mesh(G.cyl(1, 12), '#3f8a4b', -6.8 + r() * 3, 0.13, 5.4 + r() * 1.5, 0.3, 0.03, 0.3)); if (cfg.season === 'ha') for (let i = 0; i < 4; i++) stat.add(mesh(G.cone(6), '#f28bb0', -6.6 + i * 0.8, 0.35, 5.7 + (i % 2) * 0.8, 0.17, 0.4, 0.17));
  // nhà và cây
  for (const [x, z, q, s] of [[-13, 3.6, 0.7, 1], [13, 3.8, -0.7, 1.05], [-5.2, -7.4, 0.2, 1.1], [5.4, -7.5, -0.2, 1.1]]) { const h = house(2.5, pick(['#f0d9a6', '#f4c98d', '#e9e0c6']), winter ? '#eef5f7' : '#a8432e'); h.position.set(x, 0, z); h.rotation.y = q; h.scale.setScalar(s); stat.add(h); }
  for (const [x, z, s] of [[-14.6, -1.2, 1.1], [14.7, -1.4, 1.1], [-8.8, -7.2, 1.2], [9, -7.3, 1.2], [-10.6, 6.6, 0.85], [11, 6.8, 0.85], [-2.9, -9, 1], [2.9, -9.2, 1]]) { const t = tree(r, look, s); t.position.set(x, 0, z); stat.add(t); }
  for (let i = 0; i < 50; i++) { const a = r() * 6.28, q = 0.72 + r() * 0.22; stat.add(mesh(G.cone(5), winter ? '#ffffff' : look.grass2, Math.cos(a) * 17 * q, 0.14, Math.sin(a) * 11.5 * q, 0.1, 0.36, 0.1)); }
  // cây đa treo đèn sao
  const da = new THREE.Group(); da.position.set(0, 0, -8.4); da.scale.setScalar(1.5);
  da.add(mesh(G.cyl(0.55, 9), '#6d4a33', 0, 1.6, 0, 0.62, 3.2, 0.62)); for (let i = 0; i < 6; i++) { const a = i * 1.05, q = mesh(G.cyl(0.7, 6), '#7d583d', Math.cos(a) * 0.75, 0.7, Math.sin(a) * 0.6, 0.12, 1.9, 0.12); q.rotation.z = Math.cos(a) * 0.4; da.add(q); }
  for (let i = 0; i < 13; i++) { const a = i * 2.4, q = Math.sqrt(i / 13) * 2.5; da.add(mesh(G.ico(1), winter ? look.leaf[i % 3] : cfg.season === 'thu' ? look.leaf[i % 3] : ['#3d8f3c', '#4ea449', '#2f7a35'][i % 3], Math.cos(a) * q, 3.7 + r() * 1.1, Math.sin(a) * q * 0.6, 1.05)); }
  for (let i = 0; i < Math.min(30, Math.ceil(stars / 3)); i++) { const a = i * 2.4, q = 0.6 + Math.sqrt(i / 30) * 2.2; da.add(mesh(G.ico(0), glow('#ffe27a'), Math.cos(a) * q, 2.75 - (i % 3) * 0.28, Math.abs(Math.sin(a)) * q * 0.5 + 0.5, 0.13)); }
  stat.add(da);
  // ba cổng game
  const [g1, g2, g3] = GATES;
  { const g = new THREE.Group(); g.position.set(g1.x, 0, g1.z); for (let i = 0; i < 4; i++) g.add(mesh(G.cyl(1, 24), i % 2 ? '#e9eef5' : '#ffffff', 0, 0.16 + i * 0.3, -1.4 - i * 0.35, 2.5 - i * 0.42, 0.32, 1.5 - i * 0.24)); for (const d of [-1, 1]) g.add(mesh(G.cyl(1, 12), '#c8321f', d * 1.25, 2.6, -2.5, 0.17, 3, 0.17)); const rf = house(2.3, '#f0d9a6', '#2f7a4d').children[1]; rf.position.set(0, 4, -2.5); g.add(rf); stat.add(g);
    const dr = put(new THREE.Group(), mesh(G.cyl(1, 24), '#a8432e', 0, 0, 0, 0.8, 1, 0.8), mesh(G.cyl(1, 24), '#f4e2b8', 0, 0, 0, 0.72, 1.06, 0.72), mesh(G.torus(0.06), '#f5b82e', 0, 0.42, 0, 0.8)); dr.children[2].rotation.x = 1.57; const d = bake(dr); d.position.set(g1.x, 2.5, g1.z - 2.4); d.rotation.x = 1.57; root.add(d); w.bob.push([d, 2.5, 0.12]); }
  { const g = new THREE.Group(); g.position.set(g2.x, 0, g2.z); g.add(mesh(G.cyl(1, 8), '#c9a26a', 0, 0.2, -1, 2.7, 0.4, 1.7), mesh(G.cyl(1, 8), '#a8432e', 0, 0.42, -1, 2.4, 0.08, 1.45)); for (const d of [-1, 1]) g.add(mesh(G.cyl(1, 10), '#7d583d', d * 2, 1.5, -1.4, 0.14, 2.5, 0.14)); stat.add(g); const h = makeHat('#c8321f', 0.62); h.scale.setScalar(2.9); h.position.set(g2.x, 2.5, g2.z - 0.9); root.add(h); w.spin.push([h, 1.6]); w.bob.push([h, 2.6, 0.22]); }
  { const g = new THREE.Group(); g.position.set(g3.x, 0, g3.z); for (const d of [-1, 1]) g.add(mesh(G.cyl(1, 12), '#1d5c84', d * 2, 2, -2, 0.17, 4, 0.17)); for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) g.add(mesh(G.box(), (i + j) % 2 ? '#2b2118' : '#ffffff', -1.8 + i * 0.4, 3.4 + j * 0.4, -2, 0.4, 0.4, 0.12)); stat.add(g);
    const x = put(new THREE.Group(), mesh(G.box(), '#c8321f', 0, 0.75, 0.55, 1.2, 0.3, 0.9), mesh(G.box(), '#c8321f', 0, 1.15, 0.05, 1.2, 0.8, 0.14), mesh(G.sphere(14), '#f5b82e', 0, 1.75, 0.35, 0.85, 0.28, 0.75), mesh(G.box(), '#2b2118', 0, 0.75, -0.55, 0.1, 0.1, 1.2), mesh(G.box(), '#2b2118', 0, 1.15, -0.85, 0.34, 0.1, 0.4)); for (const [a, b] of [[-0.68, 0.5], [0.68, 0.5], [0, -1.05]]) { const q = mesh(G.torus(0.14), '#2b2118', a, 0.45, b, 0.42); q.rotation.y = 1.57; x.add(q, mesh(G.sphere(8), '#d9d2c0', a, 0.45, b, 0.12)); } const c = bake(x); c.position.set(g3.x, 0.05, g3.z - 1.7); c.rotation.y = 0.6; c.scale.setScalar(1.25); root.add(c); w.bob.push([c, 0.05, 0.06]); }
  for (const g of GAMES) { const ring = mesh(G.ring(0.84), new THREE.MeshBasicMaterial({ color: g.c, transparent: true, opacity: 0.85 }), g.x, 0.1, g.z + 1.6, 1.45, 1, 1.15); root.add(ring); g.ring = ring; }
  // lễ hội
  if (cfg.event === 'noel') { const p = pine(true, true); p.position.set(5, 0, 6.4); p.scale.setScalar(1.05); stat.add(p); ['#c8321f', '#3f8a4b', '#f5b82e', '#1d5c84'].forEach((c, i) => stat.add(mesh(G.box(), c, 3.6 + i * 0.75, 0.28, 7.6 - (i % 2) * 0.4, 0.55), mesh(G.box(), '#fff3d9', 3.6 + i * 0.75, 0.28, 7.6 - (i % 2) * 0.4, 0.57, 0.56, 0.12))); }
  else if (winter) { const p = pine(false, true); p.position.set(5.2, 0, 6.4); stat.add(p); }
  if (winter) { put(stat, mesh(G.sphere(16), '#ffffff', 7.6, 0.55, 6.1, 0.62), mesh(G.sphere(16), '#ffffff', 7.6, 1.4, 6.1, 0.43), mesh(G.cone(8), '#f2a33a', 7.6, 1.4, 6.65, 0.07, 0.36, 0.07)); stat.children.at(-1).rotation.x = 1.57; const h = makeHat('#c8321f', 0.55); h.position.set(7.6, 1.7, 6.1); stat.add(h); }
  if (cfg.event === 'halloween') for (let i = 0; i < 6; i++) { const x = 3.4 + (i % 3) * 1.3, z = 6 + Math.floor(i / 3) * 1.1; stat.add(mesh(G.sphere(12), '#e8792a', x, 0.35, z, 0.48, 0.4, 0.46), mesh(G.cone(3), glow('#ffd34d'), x - 0.15, 0.42, z + 0.43, 0.08), mesh(G.cone(3), glow('#ffd34d'), x + 0.15, 0.42, z + 0.43, 0.08)); }
  if (cfg.event === 'tet') { const t = tree(r, { leaf: ['#ffd23f', '#ffdf6b', '#f5b82e'] }, 1.15); t.position.set(5.2, 0, 6.2); stat.add(t); for (let i = 0; i < 4; i++) stat.add(mesh(G.box(), '#3f8a4b', 6.9 + (i % 2) * 0.75, 0.2 + Math.floor(i / 2) * 0.38, 7.2, 0.66, 0.36, 0.66), mesh(G.box(), '#f4e2b8', 6.9 + (i % 2) * 0.75, 0.2 + Math.floor(i / 2) * 0.38, 7.2, 0.68, 0.37, 0.08)); }
  if (cfg.event === 'trungthu') for (let i = 0; i < 5; i++) { const s = new THREE.Group(); s.position.set(3.4 + i * 1.15, 1.7 + (i % 2) * 0.35, 6.5); for (let k = 0; k < 5; k++) { const q = mesh(G.cone(3), glow(pick(['#ff5a3c', '#ffd34d', '#5cc26a'])), Math.sin(k * 1.257) * 0.3, Math.cos(k * 1.257) * 0.3, 0, 0.17, 0.42, 0.06); q.rotation.z = -k * 1.257; s.add(q); } stat.add(s, mesh(G.cyl(1, 6), '#7d583d', s.position.x, s.position.y / 2 - 0.2, 6.5, 0.04, s.position.y - 0.4, 0.04)); }
  // dây đèn
  if (night || cfg.event) for (let k = 0; k < 2; k++) for (let i = 0; i <= 12; i++) { const t = i / 12, x = k ? 1.9 + t * 7.6 : -1.9 - t * 7.6, y = 4 - Math.sin(t * Math.PI) * 1.1; stat.add(lamp(x, y, -4.2 + Math.sin(t * 3) * 0.6, cfg.event === 'noel' ? ['#ff5a3c', '#7ddf6e', '#ffdf5e'][i % 3] : i % 2 ? '#ff5a3c' : '#ffc24a', 0.22)); }
  if (night) for (const [x, y, z, k] of [[-9.6, 3.2, 0.6, 60], [0, 3.4, -1.6, 60], [9.6, 3.2, 0.6, 60], [5, 3, 8.6, 45], [-13, 2.4, 5.6, 30]]) { const l = new THREE.PointLight('#ffb463', k, 13, 1.7); l.position.set(x, y, z); root.add(l); }
  const base = bake(stat); root.add(base);
  // núi xa
  const far = new THREE.Group(); for (let i = 0; i < 26; i++) { const a = -2.9 + (i / 25) * 2.7, d = 62 + r() * 26; far.add(mesh(G.ico(1), look.hill, Math.cos(a) * d, -13, Math.sin(a) * d, 6 + r() * 6, 12 + r() * 17, 6 + r() * 5)); } root.add(bake(far, { shadow: false, flat: true }));
  // mây trôi
  w.clouds = []; const grey = GREY[cfg.weather]; const cm = new THREE.MeshLambertMaterial({ color: new THREE.Color('#ffffff').lerp(new THREE.Color('#6b7487'), grey) }); for (let i = 0; i < (cfg.weather === 'sun' ? 6 : 13); i++) { const g = new THREE.Group(); for (let k = 0; k < 5; k++) g.add(mesh(G.sphere(12), cm, (k - 2) * 1.5, r() * 0.6, r(), 1.5 + r() * 0.7, 1 + r() * 0.4, 1.2)); g.position.set(-45 + r() * 90, i % 3 ? 9 + r() * 9 : -9 - r() * 4, -18 - r() * 28); g.scale.setScalar(0.8 + r() * 0.8); root.add(g); w.clouds.push(g); }
  if (cfg.phase === 'night') { const pos = []; for (let i = 0; i < 500; i++) { const a = r() * 6.28, h = 0.06 + r() * 0.9; pos.push(Math.cos(a) * 300, h * 230, Math.sin(a) * 300); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const st = new THREE.Points(g, new THREE.PointsMaterial({ color: '#fff6d8', size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 1 - grey })); root.add(st, mesh(G.sphere(20), new THREE.MeshBasicMaterial({ color: '#fff3c4', fog: false }), -52, 47, -140, cfg.event === 'trungthu' ? 13 : 7)); }
  weatherFX(w, look.fall); return w;
}

/* ---------- Mưa, tuyết, lá: chung cho cả ba version ---------- */
export function weatherFX(w, fall) {
  const { root, cfg } = w, k = w.v > 2 ? 2 : 1;
  const wet = cfg.weather === 'rain' || cfg.weather === 'storm';
  if (wet) { const n = cfg.weather === 'storm' ? 1500 : 800, a = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = rand(-26, 26), y = rand(0, 22), z = rand(-14, 16); a.set([x, y, z, x + 0.08, y + 0.75, z], i * 6); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); w.drops = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#cfe6f5', transparent: true, opacity: 0.6 })); w.drops.frustumCulled = false; root.add(w.drops); }
  const flakes = cfg.weather === 'snow' ? 420 * k : cfg.weather === 'wind' ? 130 * k : cfg.season === 'thu' || cfg.season === 'xuan' ? 60 * k : 0;
  if (flakes) { const snow = cfg.weather === 'snow', im = new THREE.InstancedMesh(snow ? new THREE.IcosahedronGeometry(0.075, 0) : new THREE.CircleGeometry(0.17, 5), new THREE[snow && w.v > 1 ? 'MeshBasicMaterial' : 'MeshLambertMaterial']({ side: THREE.DoubleSide, color: '#fff' }), flakes); im.frustumCulled = false; const list = snow ? ['#ffffff'] : fall; w.flakes = { im, snow, p: Array.from({ length: flakes }, (_, i) => { im.setColorAt(i, new THREE.Color(pick(list))); return { x: rand(-22, 22), y: rand(0, 18), z: rand(-12, 13), s: rand(0.7, 1.5), r: rand(6) }; }) }; root.add(im); }
}

/* ---------- Gọi chung ---------- */
export const buildHub = (v, cfg, o) => { const w = v > 1 ? buildHub2(cfg, v, o) : buildHub1(cfg, o); if (v > 1) weatherFX(w, LOOK[cfg.season].fall); else { w.dome = sky('#6db7d8', '#dff0ee'); w.root.add(w.dome); } return w; };
/** Chỉnh nắng, trời, sương theo giờ và thời tiết. */
export function lightHub(w, { scene, sun, hemi }) {
  const { cfg } = w, p = PHASE[cfg.phase], grey = GREY[cfg.weather], g = new THREE.Color('#78828f'), dim = 1 - grey * 0.5, mix = (c, k) => new THREE.Color(c).lerp(g, k), fog = cfg.weather === 'fog'; scene.fog ??= new THREE.Fog('#fff', 45, 130);
  if (w.v > 1) { const s = SKY2[cfg.phase]; scene.fog.color.copy(mix(s.low, grey * 0.6)); scene.fog.near = fog ? 24 : 58; scene.fog.far = fog ? 70 : 230; hemi.color.set(s.hemi[0]); hemi.groundColor.set(s.hemi[1]); hemi.intensity = s.hemi[2] * (1 - grey * 0.12); w.sun = s.si; sun.color.set(s.sun); sun.position.set(...s.at); RIM.color.value.set(s.rim); } else {
    w.dome.set('#' + mix(p.top, grey).getHexString(), '#' + mix(p.bot, grey * 0.7).getHexString()); scene.fog.color.copy(mix(p.bot, grey * 0.7)); scene.fog.near = fog ? 22 : 55; scene.fog.far = fog ? 62 : 150; hemi.intensity = p.hi * (1 - grey * 0.2); hemi.color.set(cfg.phase === 'night' ? '#9db4ff' : '#ffffff'); hemi.groundColor.set('#8a7a5a'); w.sun = p.si; sun.color.set(p.sun); sun.position.set(...p.at); RIM.color.value.set('#fff2cf'); }
  w.sun *= dim; sun.intensity = w.sun;
}
export function hubCamera(w, camera, t) { if (w.v > 1) { camera.position.set(Math.sin(t * 0.12) * 2.2, 11.4 + Math.sin(t * 0.17) * 0.25, 31); camera.lookAt(0, 2.1, 0); } else { camera.position.set(Math.sin(t * 0.12) * 1.5, 12.2, 27.5); camera.lookAt(0, -0.6, 0); } }
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E3 = new THREE.Euler(), V = new THREE.Vector3(), SC = new THREE.Vector3();
/** Mọi chuyển động của cảnh. `flash` 0..1 là chớp sét. */
export function animateHub(w, dt, t, flash = 0) {
  for (const [o, s] of w.spin) o.rotation.y += s * dt; for (const [o, y, a] of w.bob) o.position.y = y + Math.sin(t * 2 + y) * a; for (const f of w.ups) f(t, dt, flash);
  const wind = w.cfg.weather === 'wind' ? 7 : w.cfg.weather === 'storm' ? 4 : 0.7;
  for (const c of w.clouds) { c.position.x += (0.35 + wind * 0.25) * dt; if (c.position.x > 55) c.position.x = -55; }
  if (w.drops) { const a = w.drops.geometry.attributes.position; for (let i = 0; i < a.count; i += 2) { let y = a.getY(i) - 24 * dt, x = a.getX(i) - wind * dt * 0.6; if (y < 0) { y += 22; x = rand(-24, 28); } a.setXY(i, x, y); a.setXY(i + 1, x + 0.02 * wind + 0.05, y + 0.75); } a.needsUpdate = true; }
  if (w.flakes) { const { im, p, snow } = w.flakes; for (let i = 0; i < p.length; i++) { const f = p[i]; f.y -= (snow ? 1.5 : 1.1) * f.s * dt; f.x += (wind * (snow ? 0.5 : 0.9) + Math.sin(t * 1.4 + f.r) * 0.7) * dt; if (f.y < 0) f.y += 18; if (f.x > 23) f.x -= 46; im.setMatrixAt(i, M4.compose(V.set(f.x, f.y, f.z), Q.setFromEuler(E3.set(t * f.s + f.r, f.r, t * f.s * 0.7)), SC.setScalar(f.s))); } im.instanceMatrix.needsUpdate = true; }
}
