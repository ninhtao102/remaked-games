import { THREE, G, mesh, bake, put, glow, rand, seeded } from '/shared/stage.js';

/* Mỗi sân trả về: solids (tường tròn hoặc hộp), floors (vùng đứng được, rỗng = cả sân), spawns, slip, update */
const box = (x, z, w, d, o = {}) => ({ x, z, w: w / 2, d: d / 2, ...o });
const round = (x, z, r, o = {}) => ({ x, z, r, ...o });
const SPAWNS = [[-8, -4.5], [8, 4.5], [8, -4.5], [-8, 4.5], [0, -5.4], [0, 5.4], [-9.3, 0], [9.3, 0]];
const lantern = (x, y, z, c = '#ff6a3c', s = 0.34) => put(new THREE.Group(), mesh(G.sphere(12), glow(c), x, y, z, s, s * 0.85, s), mesh(G.cyl(1, 8), '#5a3b2e', x, y + s * 0.85, z, s * 0.5, 0.08, s * 0.5));

export const ARENAS = [
  { id: 'dinh', name: 'Sân Đình', text: 'Cột gỗ, sân gạch, dễ làm quen', color: '#a8432e', art: '⛩', sky: ['#5fb0d8', '#fbe6c2'],
    build(root) {
      const g = new THREE.Group(); g.add(mesh(G.box(), '#7fae52', 0, -0.62, 0, 60, 1, 44), mesh(G.box(), '#8d5a3c', 0, -0.32, 0, 23.4, 0.6, 15.4));
      for (let i = 0; i < 11; i++) for (let j = 0; j < 7; j++) g.add(mesh(G.box(), (i + j) % 2 ? '#d88a5f' : '#cf7c52', (i - 5) * 2.06, -0.05, (j - 3) * 2.06, 2, 0.1, 2));
      const solids = [];
      for (const [x, z] of [[-4.6, -2.8], [4.6, -2.8], [-4.6, 2.8], [4.6, 2.8]]) { solids.push(round(x, z, 0.62)); g.add(mesh(G.cyl(1, 14), '#a8321f', x, 1.1, z, 0.52, 2.2, 0.52), mesh(G.cyl(1.2, 14), '#d9d2c0', x, 0.16, z, 0.7, 0.32, 0.7), mesh(G.cyl(1, 14), '#f5b82e', x, 2.2, z, 0.6, 0.14, 0.6)); }
      for (const d of [-1, 1]) { solids.push(box(0, d * 4.6, 3.4, 0.7)); g.add(mesh(G.box(), '#e9d9b4', 0, 0.45, d * 4.6, 3.4, 0.9, 0.7), mesh(G.box(), '#a8432e', 0, 0.98, d * 4.6, 3.7, 0.2, 0.95)); }
      for (let i = 0; i < 14; i++) g.add(mesh(G.ico(1), ['#4c9237', '#5fa644', '#3d7f30'][i % 3], (i - 6.5) * 2.4, 0.5, -10.5 - (i % 2), 1.6), mesh(G.ico(1), '#4c9237', (i - 6.5) * 2.6, 0, 11.6, 1.2));
      root.add(bake(g)); return { solids };
    } },
  { id: 'cho', name: 'Chợ Nổi', text: 'Rơi xuống sông là ướt nhẹp, coi chừng thuyền', color: '#1d5c84', art: '🛶', sky: ['#4aa3c9', '#ffe7bd'],
    build(root) {
      const water = mesh(G.box(), new THREE.MeshLambertMaterial({ color: '#2f8fa3' }), 0, -1.2, 0, 80, 1, 60); root.add(water);
      const floors = [box(-7.6, 0, 6.6, 14), box(7.6, 0, 6.6, 14), box(0, -4.9, 9.4, 3.4), box(0, 4.9, 9.4, 3.4)], g = new THREE.Group();
      for (const f of floors) { const n = Math.round(f.w * 2 / 0.7); for (let i = 0; i < n; i++) g.add(mesh(G.box(), ['#b98552', '#c49060', '#ad7946'][i % 3], f.x - f.w + (i + 0.5) * f.w * 2 / n, -0.1, f.z, f.w * 2 / n - 0.05, 0.2, f.d * 2)); for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(mesh(G.cyl(1, 8), '#6d4a33', f.x + a * (f.w - 0.2), -0.7, f.z + b * (f.d - 0.2), 0.2, 1.5, 0.2)); }
      const solids = []; for (const [x, z, c] of [[-7.6, -2.4, '#e8792a'], [-7.6, 2.4, '#3f8a4b'], [7.6, -2.4, '#f5b82e'], [7.6, 2.4, '#c8321f']]) { solids.push(box(x, z, 1.7, 1.2)); g.add(mesh(G.box(), '#8d5a3c', x, 0.3, z, 1.7, 0.6, 1.2)); for (let i = 0; i < 8; i++) g.add(mesh(G.sphere(10), c, x - 0.6 + (i % 4) * 0.4, 0.68 + Math.floor(i / 4) * 0.04, z - 0.25 + Math.floor(i / 4) * 0.5, 0.25)); }
      root.add(bake(g));
      const boats = [-1, 1].map((d) => { const b = new THREE.Group(); b.add(mesh(G.sphere(16), '#6d4a33', 0, -0.35, 0, 0.95, 0.5, 2.1), mesh(G.sphere(16), '#8d5a3c', 0, -0.15, 0, 0.75, 0.4, 1.8)); for (let i = 0; i < 5; i++) b.add(mesh(G.sphere(10), ['#e8792a', '#5fa644', '#f5b82e'][i % 3], (i % 2) * 0.4 - 0.2, 0.3, i * 0.42 - 0.85, 0.32)); const m = bake(b); root.add(m); return { m, d, s: round(0, 0, 1) }; });
      return { solids: [...solids, ...boats.map((b) => b.s)], floors, splash: true, update(dt, t) { boats.forEach((b, i) => { const x = b.d * 2.1, z = Math.sin(t * 0.7 + i * 2.2) * 2.6; b.m.position.set(x, -0.15 + Math.sin(t * 2 + i) * 0.06, z); b.s.x = x; b.s.z = z; b.s.r = 1; }); water.position.y = -1.2 + Math.sin(t) * 0.05; } };
    } },
  { id: 'hang', name: 'Hang Đèn', text: 'Tối om, nón nảy tứ tung', color: '#5b3f8c', art: '🏮', sky: ['#0d0a20', '#241a44'], dark: true,
    build(root) {
      const g = new THREE.Group(), r = seeded(5), solids = []; g.add(mesh(G.box(), '#6b5f86', 0, -0.55, 0, 60, 1, 44));
      for (let i = 0; i < 46; i++) g.add(mesh(G.cyl(1, 7), r() > 0.5 ? '#75698f' : '#62567d', (r() - 0.5) * 21, -0.045, (r() - 0.5) * 13, 0.5 + r() * 0.8, 0.02, 0.5 + r() * 0.6));
      for (const [x, z, w, d] of [[-3.4, 0, 0.9, 5], [3.4, 0, 0.9, 5], [-7.4, -2.6, 2.6, 0.9], [7.4, 2.6, 2.6, 0.9]]) { solids.push(box(x, z, w, d)); g.add(mesh(G.box(), '#483d63', x, 0.6, z, w, 1.3, d)); for (let i = 0; i < 4; i++) g.add(mesh(G.ico(0), '#574a75', x + (r() - 0.5) * w, 1.2, z + (r() - 0.5) * d, 0.5)); }
      for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; g.add(mesh(G.ico(0), i % 2 ? '#3a3152' : '#483d63', Math.cos(a) * 14.4, 0.8, Math.sin(a) * 10.4, 1.7 + r(), 2 + r() * 2.4, 1.7)); }
      for (const [x, z] of [[-9.6, -6], [9.6, 6], [9.6, -6], [-9.6, 6], [0, -3], [0, 3]]) { solids.push(round(x, z, 0.4)); g.add(mesh(G.cyl(1, 8), '#8d5a3c', x, 0.7, z, 0.12, 1.4, 0.12), lantern(x, 1.6, z)); const l = new THREE.PointLight('#ff9d52', 38, 9, 1.6); l.position.set(x, 2.2, z); root.add(l); }
      root.add(bake(g)); return { solids };
    } },
  { id: 'tuyet', name: 'Đỉnh Tuyết', text: 'Trơn tuột, tảng băng vỡ được', color: '#4d8fb3', art: '❄', sky: ['#5c93c4', '#f3dfe6'], slip: true,
    build(root) {
      const g = new THREE.Group(), solids = []; g.add(mesh(G.box(), '#b9cbd8', 0, -0.62, 0, 60, 1, 44), mesh(G.box(), '#dbe6ec', 0, -0.1, 0, 23.6, 0.16, 15.6), mesh(G.box(), '#6fb2cf', 0, -0.06, 0, 22, 0.14, 14)); for (let i = 0; i < 14; i++) { const q = mesh(G.box(), '#a4d6e6', -10 + i * 1.5, 0.014, Math.sin(i * 2.1) * 4.6, 1.9, 0.01, 0.09); q.rotation.y = i; g.add(q); }
      for (let i = 0; i < 18; i++) for (const d of [-1, 1]) { const x = (i - 8.5) * 2; g.add(mesh(G.cone(8), '#2f6f5a', x, 1.3, d * 9.8 + (i % 2) * d, 1, 2.6, 1), mesh(G.cone(8), '#ffffff', x, 2.05, d * 9.8 + (i % 2) * d, 0.62, 1.3, 0.62)); }
      root.add(bake(g));
      for (const [x, z] of [[-5, 0], [5, 0], [0, 0], [-2.6, -4], [2.6, 4], [2.6, -4], [-2.6, 4]]) { const m = mesh(G.box(), new THREE.MeshLambertMaterial({ color: '#d5f3fc', transparent: true, opacity: 0.88 }), x, 0.6, z, 1.5, 1.2, 1.5); m.castShadow = true; root.add(m); solids.push(box(x, z, 1.5, 1.5, { hp: 3, mesh: m })); }
      return { solids };
    } },
].map((a) => ({ world: 'lang', spawns: SPAWNS, ...a }));
export const W = 10.6, D = 6.7;

/* ---------- Bốn sân mới: vào game khi đã được duyệt ở trang admin ---------- */
const star = (r, inner) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + 1.57, q = i % 2 ? inner : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }).rotateX(-Math.PI / 2); };
const wheel = (x, y, z, r, c) => { const m = mesh(G.cyl(1, 18), c, x, y, z, r, 0.16, r); m.rotation.x = 1.57; return m; };
export const NEW_ARENAS = [
  { id: 'tham', world: 'dochoi', name: 'Thảm Phòng Ngủ', color: '#2f7f9f', art: '🧸', text: 'Sách, khối gỗ và bút sáp làm tường chắn', sky: ['#f7c9a8', '#ffe9d2'],
    build(root) {
      const g = new THREE.Group(), solids = []; for (let i = 0; i < 26; i++) g.add(mesh(G.box(), ['#c98f5c', '#d39b68', '#bf8451'][i % 3], (i - 12.5) * 2.2, -0.62, 0, 2.14, 1, 50));
      g.add(mesh(G.box(), '#2f7f9f', 0, -0.09, 0, 23.6, 0.14, 15.6), mesh(G.box(), '#f7edd6', 0, -0.06, 0, 22.8, 0.12, 14.8), mesh(G.box(), '#6cc3c9', 0, -0.045, 0, 22, 0.11, 14)); for (let i = 0; i < 27; i++) for (const d of [-1, 1]) g.add(mesh(G.box(), '#f7edd6', (i - 13) * 0.88, -0.1, d * 8.05, 0.2, 0.06, 0.6));
      g.add(mesh(G.cyl(1, 44), '#ffd873', 0, 0.005, 0, 3, 0.02, 3), mesh(star(2.3, 1.1), '#f08a5d', 0, 0.0, 0)); for (const [x, z, c] of [[-7.6, -4, '#f08a5d'], [7.6, 4, '#f08a5d'], [-7.6, 4, '#ffd873'], [7.6, -4, '#ffd873']]) g.add(mesh(G.cyl(1, 30), c, x, 0.005, z, 1.35, 0.02, 1.35), mesh(G.cyl(1, 30), '#6cc3c9', x, 0.01, z, 0.85, 0.02, 0.85));
      const cube = (x, z, w, c, d, a = 0) => { solids.push(box(x, z, w, w)); const q = put(new THREE.Group(), mesh(G.box(), c, 0, w / 2, 0, w, w, w), mesh(G.box(), '#fff1d2', 0, w / 2, w / 2 + 0.005, w * 0.66, w * 0.66, 0.02), mesh(G.cyl(1, 20), d, 0, w + 0.01, 0, w * 0.3, 0.03, w * 0.3)); q.position.set(x, 0, z); q.rotation.y = a; g.add(q); };
      cube(-4.4, 0, 1.4, '#d9432f', '#ffd873'); cube(4.4, 0, 1.4, '#3f8fd0', '#ffd873'); g.add(mesh(G.box(), '#2fa36b', 4.4, 1.9, 0, 0.95, 0.95, 0.95));
      const book = (x, z, w, d, c) => { solids.push(box(x, z, w, d)); g.add(mesh(G.box(), c, x, 0.3, z, w, 0.6, d), mesh(G.box(), '#fff8e7', x + 0.05, 0.3, z + 0.05, w - 0.08, 0.46, d), mesh(G.box(), c, x, 0.6, z, w, 0.07, d), mesh(G.box(), '#ffd873', x - w * 0.12, 0.65, z, w * 0.4, 0.02, d * 0.3)); }; book(0, -4.7, 3.4, 1.3, '#7a4fb8'); book(0, 4.7, 3.4, 1.3, '#d9607f');
      for (const [x, z, c, a] of [[-12.6, -4, '#d9432f', 1.4], [-12.9, -2.8, '#ffd23f', 1.7], [12.8, 3.4, '#2fa36b', 1.5], [12.9, 5, '#3f8fd0', 1.85]]) { const q = put(new THREE.Group(), mesh(G.cyl(1, 14), c, 0, 0, 0, 0.36, 3.4, 0.36), mesh(G.cyl(0.35, 14), c, 0, 1.95, 0, 0.3, 0.55, 0.3), mesh(G.cyl(1, 14), '#fff1d2', 0, 0.2, 0, 0.37, 1.5, 0.37)); q.position.set(x, 0.25, z); q.rotation.set(1.57, 0, a); g.add(q); }
      for (let i = 0; i < 12; i++) g.add(mesh(G.sphere(16), ['#d9432f', '#3f8fd0', '#ffd23f', '#2fa36b'][i % 4], (i - 5.5) * 2.5, 0.5 + (i % 3) * 0.2, -10.6 - (i % 2) * 1.2, 0.75 + (i % 3) * 0.25));
      root.add(bake(g, { gloss: true })); return { solids };
    } },
  { id: 'ray', world: 'dochoi', name: 'Đường Ray Gỗ', color: '#8a5a2c', art: '🚂', text: 'Tàu gỗ chạy vòng ngang sân, nhớ nhường đường', sky: ['#8fc7c0', '#f3ead0'],
    build(root) {
      const g = new THREE.Group(), solids = []; g.add(mesh(G.box(), '#8fbf6a', 0, -0.62, 0, 60, 1, 44), mesh(G.box(), '#e6c48f', 0, -0.09, 0, 23, 0.16, 15), mesh(G.box(), '#f1d7a8', 0, -0.04, 0, 22, 0.1, 14)); for (let i = 0; i < 9; i++) g.add(mesh(G.box(), '#e2bf88', 0, 0.012, (i - 4) * 1.55, 22, 0.01, 0.05));
      for (let i = 0; i < 25; i++) g.add(mesh(G.box(), '#a8683c', (i - 12) * 0.95, 0.03, 0, 0.32, 0.07, 1.9)); for (const d of [-1, 1]) g.add(mesh(G.box(), '#c98a4b', 0, 0.1, d * 0.58, 24, 0.1, 0.14));
      const home = (x, z, c, r) => { solids.push(box(x, z, 1.9, 1.5)); const rf = mesh(G.cone(4), r, x, 1.6, z, 1.55, 0.9, 1.3); rf.rotation.y = 0.785; g.add(mesh(G.box(), c, x, 0.6, z, 1.9, 1.2, 1.5), rf, mesh(G.box(), '#8a4b2a', x, 0.35, z + 0.76, 0.42, 0.7, 0.03), mesh(G.box(), '#ffe9a8', x + 0.6, 0.7, z + 0.76, 0.32, 0.32, 0.03)); }; home(-4.8, -3.8, '#f08a5d', '#a8321f'); home(4.8, 3.8, '#6fb3dd', '#2c5f8a');
      const tree = (x, z) => { solids.push(round(x, z, 0.55)); g.add(mesh(G.cyl(1, 10), '#a8683c', x, 0.3, z, 0.17, 0.6, 0.17), mesh(G.cone(16), '#2fa36b', x, 1.1, z, 0.75, 1.1, 0.75), mesh(G.cone(16), '#3cbf80', x, 1.7, z, 0.55, 0.9, 0.55)); }; tree(4.8, -3.8); tree(-4.8, 3.8); tree(0, -4.4); tree(0, 4.4);
      for (let i = 0; i < 12; i++) for (const d of [-1, 1]) g.add(mesh(G.cone(12), i % 2 ? '#2fa36b' : '#3cbf80', (i - 5.5) * 2.5, 0.9, d * 9.8 + (i % 2) * d * 0.8, 1, 2.2, 1)); root.add(bake(g, { gloss: true }));
      const t = put(new THREE.Group(), mesh(G.box(), '#d9432f', 0, 0.55, 0, 1.5, 0.5, 1), mesh(G.box(), '#3f8fd0', -0.5, 1.05, 0, 0.55, 0.7, 0.95), mesh(G.box(), '#ffd23f', -0.5, 1.45, 0, 0.75, 0.12, 1.1), mesh(G.cyl(1.4, 14), '#ffd23f', 0.45, 1.05, 0, 0.14, 0.5, 0.14), mesh(G.box(), '#2fa36b', -1.7, 0.5, 0, 1.3, 0.45, 0.95)); for (const [x, c] of [[0.45, '#ffd23f'], [-0.45, '#ffd23f'], [-1.3, '#a8321f'], [-2.1, '#a8321f']]) for (const d of [-1, 1]) t.add(wheel(x, 0.28, d * 0.55, 0.26, c)); for (let i = 0; i < 4; i++) t.add(mesh(G.sphere(12), ['#f08a5d', '#7a4fb8', '#6cc3c9'][i % 3], -2.05 + (i % 2) * 0.65, 0.85, i < 2 ? -0.2 : 0.22, 0.25));
      const train = bake(t, { gloss: true }); root.add(train); const s1 = box(0, 0, 1.6, 1.2), s2 = box(0, 0, 1.4, 1.1); return { solids: [...solids, s1, s2], update(dt, tm) { const x = -15 + ((tm * 3.2 + 11) % 30); train.position.x = x; s1.x = x; s2.x = x - 1.7; } };
    } },
  { id: 'vanhdai', world: 'vutru', name: 'Vành Đai Kẹo', color: '#6a3fa8', art: '🪐', spawns: [[-9.3, 0], [9.3, 0], [0, -5.2], [0, 5.2], [-5.2, -1.6], [5.2, 1.6], [-5.2, 1.6], [5.2, -1.6]], text: 'Đĩa bay lơ lửng nối cầu, hụt chân là trôi vào vũ trụ', sky: ['#1a1147', '#6a3fa8'],
    build(root) {
      const g = new THREE.Group(), r = seeded(9), floors = [round(-7, 0, 3.7), round(7, 0, 3.7), round(0, -3.6, 2.9), round(0, 3.6, 2.9), box(-3.4, 0, 3.4, 1.5), box(3.4, 0, 3.4, 1.5), box(0, 0, 1.7, 3)], solids = [];
      floors.forEach((f, i) => { if (f.r) { const c = ['#ff9ac0', '#6fd0ff', '#ffd873', '#8fe3b8'][i]; g.add(mesh(G.cyl(1, 44), '#fff6fb', f.x, -0.1, f.z, f.r, 0.2, f.r), mesh(G.cyl(1, 44), c, f.x, -0.02, f.z, f.r * 0.88, 0.08, f.r * 0.88), mesh(G.cyl(0.55, 36), c, f.x, -0.75, f.z, f.r * 0.94, -1.1, f.r * 0.94)); for (let k = 0; k < 5; k++) { const a = k * 1.257; g.add(mesh(G.cyl(1, 14), '#fff6fb', f.x + Math.cos(a) * f.r * 0.55, 0.025, f.z + Math.sin(a) * f.r * 0.55, 0.3, 0.02, 0.3)); } } else { const n = Math.round((f.w > f.d ? f.w : f.d) * 2 / 0.5), h = f.w > f.d; for (let k = 0; k < n; k++) g.add(mesh(G.box(), k % 2 ? '#ffffff' : '#ff7fa8', h ? f.x - f.w + (k + 0.5) * f.w * 2 / n : f.x, -0.1, h ? f.z : f.z - f.d + (k + 0.5) * f.d * 2 / n, h ? f.w * 2 / n : f.w * 2, 0.2, h ? f.d * 2 : f.d * 2 / n)); } });
      for (const [x, z, c] of [[-7, -1.7, '#58d6b4'], [-7, 1.7, '#58d6b4'], [7, -1.7, '#a86be0'], [7, 1.7, '#a86be0']]) { solids.push(round(x, z, 0.55)); g.add(mesh(G.cone(6), c, x, 0.75, z, 0.5, 1.6, 0.5), mesh(G.cone(6), '#ffffff', x + 0.33, 0.4, z + 0.2, 0.22, 0.8, 0.22)); }
      for (let i = 0; i < 70; i++) g.add(mesh(G.ico(0), glow(['#ffffff', '#ffe36b', '#9fe8ff'][i % 3]), (r() - 0.5) * 46, -9 - r() * 6, (r() - 0.5) * 34, 0.05 + r() * 0.09)); for (const [x, y, z, s, c, q] of [[-15, -5, -10, 2.6, '#ff9d6b', '#ffe36b'], [15.5, -6, -9, 2, '#58d6b4', '#ff9ac0'], [14.5, -5, 9, 1.4, '#ffd873', '#6fd0ff']]) { const ring = mesh(G.torus(0.07), q, x, y, z, s * 1.6, s * 1.6, s); ring.rotation.set(1.3, 0.3, 0); g.add(mesh(G.sphere(24), c, x, y, z, s), ring); }
      root.add(bake(g, { gloss: true })); return { solids, floors, splash: true };
    } },
  { id: 'tram', world: 'vutru', name: 'Trạm Bóng Nảy', color: '#c2447a', art: '🍄', text: 'Nấm thạch đàn hồi khắp sân, vũ khí nảy loạn xạ', sky: ['#2a1a5e', '#ff9ac0'], bouncy: true,
    build(root) {
      const g = new THREE.Group(), solids = []; g.add(mesh(G.box(), '#3a2a78', 0, -0.75, 0, 60, 1, 44), mesh(G.box(), '#fff1fa', 0, -0.13, 0, 23.4, 0.24, 15.4), mesh(G.box(), '#c9b3ff', 0, -0.06, 0, 22, 0.13, 14)); for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) g.add(mesh(G.cyl(1, 6), '#bba0fa', (i - 5.5) * 1.8, 0.004, (j - 3.5) * 1.72, 0.85, 0.015, 0.85));
      for (const [x, z, s, c] of [[-5.4, -3, 0.95, '#ff7fa8'], [5.4, 3, 0.95, '#ff7fa8'], [5.4, -3, 0.75, '#58d6b4'], [-5.4, 3, 0.75, '#58d6b4'], [0, 0, 1.25, '#ffd873'], [0, -5, 0.65, '#6fd0ff'], [0, 5, 0.65, '#6fd0ff']]) { solids.push(round(x, z, s)); g.add(mesh(G.cyl(0.8, 20), '#fff1fa', x, 0.3, z, s * 0.6, 0.65, s * 0.6), mesh(G.sphere(24), c, x, 0.72, z, s, s * 0.62, s)); for (let k = 0; k < 5; k++) { const a = k * 1.257; g.add(mesh(G.sphere(10), '#ffffff', x + Math.cos(a) * s * 0.55, 0.72 + s * 0.5, z + Math.sin(a) * s * 0.55, s * 0.13, s * 0.07, s * 0.13)); } }
      for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(mesh(G.cyl(0.7, 14), '#7a6ff0', x * 12.2, 1.1, z * 8, 0.4, 2.6, 0.4), mesh(G.sphere(14), glow('#ffe36b'), x * 12.2, 2.7, z * 8, 0.42)); for (let i = 0; i < 13; i++) g.add(mesh(G.sphere(16), ['#7a5fe0', '#9a7cf0', '#6a4fd0'][i % 3], (i - 6) * 2.6, 0, -10.8 - (i % 2), 1.6, 1.3 + (i % 3) * 0.4, 1.3));
      root.add(bake(g, { gloss: true })); return { solids };
    } },
].map((a) => ({ spawns: SPAWNS, ...a }));
