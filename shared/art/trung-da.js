// Trò 1 của Baby Mango: trứng đá, mảnh vỡ, bong bóng che chở, cột sáng hồi sinh, con vật bay ngang.
// Trứng to bán kính 1, tâm ở giữa trứng để lăn được. Bốn màu theo bốn chỗ ngồi.
import { THREE, Kit, PI, TAU, noise, detail, ball, tube, cone, ring, gem, petal, plate, horn, lathe, star, toon, inkMat, inkOf, drawn, halo } from './ve.js';
import { makeHero } from './heroes.js';

/** Bốn chỗ ngồi của Baby Mango: màu, hình huy hiệu, số. */
export const CHO_NGOI = [{ so: 1, color: '#2a86d8', hinh: 'khien' }, { so: 2, color: '#e0372c', hinh: 'tron' }, { so: 3, color: '#35a146', hinh: 'luc' }, { so: 4, color: '#f2b21c', hinh: 'hoa' }];
const DOC = 0.4, A = [0, Math.sin(DOC), Math.cos(DOC)], V = [0, Math.cos(DOC), -Math.sin(DOC)]; // trục lỗ thủng, chếch lên trên
const RANG = 15, rang = (f) => { const q = ((f / TAU) % 1 + 1) % 1 * RANG, i = Math.floor(q), u = q - i, k = (n) => (n % 2 ? 1 : -1) * (0.012 + noise((n % RANG) + 5) * 0.045); return k(i) + (k(i + 1 === RANG ? 0 : i + 1) - k(i)) * u; };
/** Mép lỗ thủng theo góc quay quanh trục. */
const mieng = (f) => 0.5 + 0.03 * Math.sin(f) ** 2 + rang(f);
const huong = (f, th) => { const s = Math.sin(th), x = Math.cos(f) * s, v = Math.sin(f) * s, a = Math.cos(th); return [x, A[1] * a + V[1] * v, A[2] * a + V[2] * v]; };
/** Từ hướng ra điểm trên vỏ: hơi thuôn đầu như quả trứng. */
const vo = (f, th, r = 1) => { const [x, y, z] = huong(f, th), k = (1 - 0.025 * y) * r; return [x * k, y * 1.025 * r, z * k]; };

/** Một mảng vỏ dày: nhóm 0 mặt ngoài có hoa văn, nhóm 1 mép và lòng trong. `kin` là nối kín vòng quanh. */
function mang(f0, f1, t0, t1, nu, nv, kin = false, day = 0.1) {
  const p = [], uv = [], c = [], id = [[], []], row = nu + 1, C1 = new THREE.Color('#f0e4cb'), C2 = new THREE.Color('#94715a');
  const them = (q, th, f, col) => { p.push(...q); uv.push(0.5 + 0.5 * th / PI * Math.cos(f), 0.5 + 0.5 * th / PI * Math.sin(f)); c.push(col.r, col.g, col.b); return p.length / 3 - 1; }, W = new THREE.Color('#ffffff');
  const luoi = (r, col) => { const o = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const f = f0 + (f1 - f0) * i / nu, a = t0(f), th = a + (t1(f) - a) * j / nv; o.push(them(vo(f, th, r), th, f, col)); } return o; };
  const ng = luoi(1, W), tr = luoi(1 - day, C2), at = (l, i, j) => l[j * row + i];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = (l, k, d) => { const a = at(l, i, j), b = at(l, i + 1, j), e = at(l, i, j + 1), g = at(l, i + 1, j + 1); d ? id[k].push(a, b, g, a, g, e) : id[k].push(a, g, b, a, e, g); }; q(ng, 0, false); q(tr, 1, true); }
  const vien = (list, dao) => { const a = [], b = []; for (const [f, th] of list) { a.push(them(vo(f, th, 1), th, f, C1)); b.push(them(vo(f, th, 1 - day), th, f, C1)); } for (let i = 0; i < list.length - 1; i++) dao ? id[1].push(a[i], b[i + 1], b[i], a[i], a[i + 1], b[i + 1]) : id[1].push(a[i], b[i], b[i + 1], a[i], b[i + 1], a[i + 1]); };
  const canh = (g, n) => Array.from({ length: n + 1 }, (_, i) => g(i / n)), F = (u) => f0 + (f1 - f0) * u; vien(canh((u) => [F(u), t0(F(u))], nu), true); if (!kin) { vien(canh((u) => [F(u), t1(F(u))], nu), false); vien(canh((u) => [f0, t0(f0) + (t1(f0) - t0(f0)) * u], nv), false); vien(canh((u) => [f1, t0(f1) + (t1(f1) - t0(f1)) * u], nv), true); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex([...id[0], ...id[1]]); g.addGroup(0, id[0].length, 0); g.addGroup(id[0].length, id[1].length, 1); g.computeVertexNormals();
  if (kin) { const n = g.attributes.normal, q = new THREE.Vector3(), w = new THREE.Vector3(); for (const l of [ng, tr]) for (let j = 0; j <= nv; j++) { const a = at(l, 0, j), b = at(l, nu, j); q.fromBufferAttribute(n, a).add(w.fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, q.x, q.y, q.z); n.setXYZ(b, q.x, q.y, q.z); } }
  return g;
}
/** Hoa văn mây vàng trên nền đá màu, vẽ theo lưới tròn quanh lỗ thủng nên không có đường nối. */
const HV = new Map(), hoaVan = (color) => { const k = color + detail(); if (!HV.has(k)) { const t = drawn(1536, 1536, (c, W) => {
  const H = W / 2, B = new THREE.Color(color), mix = (a, u) => '#' + B.clone().lerp(new THREE.Color(a), u).getHexString(); c.fillStyle = mix('#5b5048', 0.12); c.fillRect(0, 0, W, W); c.translate(H, H); c.lineCap = c.lineJoin = 'round';
  for (let i = 0; i < 260; i++) { const a = noise(i) * TAU, r = Math.sqrt(noise(i + 300)) * H, s = 14 + noise(i + 600) * 46; c.globalAlpha = 0.1 + noise(i + 900) * 0.14; c.fillStyle = i % 2 ? mix('#fff3d8', 0.55) : mix('#2a2030', 0.45); c.beginPath(); c.ellipse(Math.cos(a) * r, Math.sin(a) * r, s, s * 0.6, a, 0, 7); c.fill(); }
  c.globalAlpha = 0.5; for (let i = 0; i < 900; i++) { const a = noise(i + 40) * TAU, r = Math.sqrt(noise(i + 340)) * H; c.fillStyle = i % 3 ? mix('#221828', 0.5) : mix('#ffffff', 0.5); c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 1.5 + noise(i) * 2.5, 0, 7); c.fill(); } c.globalAlpha = 1;
  const cho = (f, th, s, m, g) => { const r = th / PI * H; c.save(); c.translate(Math.cos(f) * r, -Math.sin(f) * r); c.rotate(-f + PI / 2); c.scale(th / Math.sin(Math.min(th, 2.75)) * s * m, s); g(); c.restore(); };
  const net = (w, g) => { for (const [k, l, dy] of [[mix('#1d1424', 0.62), w + 9, 3], ['#e9a52c', w, 0], ['#ffe08a', w * 0.36, -w * 0.2]]) { c.save(); c.translate(0, dy); c.strokeStyle = k; c.lineWidth = l; c.beginPath(); g(); c.stroke(); c.restore(); } };
  const cuon = (x, y, r, d) => { for (let i = 0; i <= 26; i++) { const u = i / 26, a = -PI / 2 + u * TAU * 1.35, q = r * (1 - u * 0.78); c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q * d, y + Math.sin(a) * q); } };
  const may = () => net(15, () => { cuon(-44, 0, 44, -1); cuon(44, 0, 44, 1); c.moveTo(-44, -44); c.quadraticCurveTo(0, -92, 44, -44); c.moveTo(-86, 14); c.quadraticCurveTo(-140, 40, -176, 4); c.moveTo(86, 14); c.quadraticCurveTo(140, 40, 176, 4); }), nho = () => net(12, () => { cuon(0, 0, 36, 1); c.moveTo(0, -36); c.quadraticCurveTo(-46, -40, -74, 6); });
  for (const [n, o, th, s, m, g] of [[5, 0.3, 1.0, 0.84, 0.68, may], [7, 0.1, 1.42, 0.95, 0.6, nho], [6, 0.5, 1.8, 0.92, 0.62, may], [6, 0, 2.2, 0.95, 0.6, nho], [4, 0.4, 2.6, 0.85, 0.55, may]]) for (let i = 0; i < n; i++) cho(i / n * TAU + o, th, s, m, g);
  c.strokeStyle = mix('#ffe9b8', 0.75); c.lineWidth = 16; c.beginPath(); for (let i = 0; i <= 200; i++) { const f = i / 200 * TAU, r = (mieng(f) + 0.055) / PI * H; c[i ? 'lineTo' : 'moveTo'](Math.cos(f) * r, -Math.sin(f) * r); } c.stroke();
  c.strokeStyle = mix('#170f1c', 0.7); c.lineWidth = 5; for (let i = 0; i < 9; i++) { let f = i / 9 * TAU + noise(i) * 0.3, r = mieng(f) / PI * H; c.beginPath(); c.moveTo(Math.cos(f) * r, -Math.sin(f) * r); for (let j = 0; j < 4; j++) { f += (noise(i * 7 + j) - 0.5) * 0.17; r += 16 + noise(i * 5 + j) * 20; c.lineTo(Math.cos(f) * r, -Math.sin(f) * r); } c.stroke(); }
}); t.userData = { shared: true }; HV.set(k, t); } return HV.get(k); };
const son = (v, color) => [toon({ v, gloss: 0.5, map: hoaVan(color) }), toon({ v, gloss: 0.1, vertex: true })];
/** Hai lớp vỏ quanh trục: số ô theo mức chi tiết. */
const O = () => [[0, 0, 0], [48, 9], [84, 14], [136, 20]][detail()];

/** Trứng có người bên trong. `hv` là version của nhân vật, theo cấu hình trong admin. `bo` là trang phục, `label` là số trên đầu. */
export function makeTrung(v = 3, { id = 'xoai', hv = 4, bo, color = CHO_NGOI[0].color, label } = {}) {
  const root = new THREE.Group(), lan = new THREE.Group(), [nu, nv] = O(); root.add(lan); const g = mang(0, TAU, mieng, () => PI, nu, nv, true), shell = new THREE.Mesh(g, son(v, color)); shell.castShadow = shell.receiveShadow = true; lan.add(shell); if (detail() > 1) { const k = new THREE.Mesh(g, inkMat(0.022, '#' + inkOf(color).getHexString())); lan.add(k); }
  const h = makeHero(id, { v: hv, color, bo }), { head } = h.parts; head.removeFromParent(); head.position.set(0, A[1] * 0.52 - V[1] * 0.05, A[2] * 0.52 - V[2] * 0.05); head.rotation.set(-DOC, 0, 0, 'YXZ'); head.scale.setScalar(0.77);
  // lót kín sau đầu, không để hở khoảng đen
  const lot = new THREE.Mesh(new THREE.SphereGeometry(0.6, 26, 14, 0, TAU, 0, PI / 2).scale(1, 0.5, 1).rotateX(-PI / 2), toon({ v, color: '#' + new THREE.Color(color).lerp(new THREE.Color('#5a2f2a'), 0.42).getHexString() })); lot.material.side = THREE.DoubleSide; lot.position.set(0, A[1] * 0.72, A[2] * 0.72); lot.rotation.x = -DOC; lan.add(lot); lan.add(head);
  const tay = [-1, 1].map((d) => { const o = new Kit(v, { gloss: 0.35, ink: 0.018 }).add(ball(0.175, 28), h.mau.hand).done(); lan.add(o); return { o, d }; });
  const k = new Kit(v, { gloss: 0.35, ink: 0.018 }), chan = [-1, 1].map((d) => { const f = new Kit(v, { gloss: 0.35, ink: 0.018 }); f.add(ball(0.18, 22), h.mau.foot, 0, 0, 0, { sx: 0.92, sy: 0.8, sz: 1.2 }); const o = f.done(); lan.add(o); return { o, d }; });
  // vành đá nứt quanh lỗ tay, lỗ chân
  const lo = (n, r) => { const q = new THREE.Vector3(...n).normalize(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), q), 'YXZ'), m = Math.abs(q.y) * 0.05 + 0.985, s = Math.round(n[0] * 40), O = { rx: e.x, ry: e.y, rz: e.z }; k.add(plate((c) => { for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU, w = r * ((i % 2 ? 1.22 : 1.46) + (noise((i % 16) + s) - 0.5) * 0.28); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * w, Math.sin(a) * w); } }, 0.05, 0.012, 2), '#f0e4cb', q.x * m, q.y * m, q.z * m, { ...O }).add(tube(r * 1.02, r * 1.02, 0.09, 18), '#3a2c36', q.x * m, q.y * m, q.z * m, { rx: e.x + PI / 2, ry: e.y, ink: 0 }); };
  for (const d of [-1, 1]) { lo([0.96 * d, -0.12, 0.3], 0.16); lo([0.42 * d, -0.86, 0.36], 0.17); } lan.add(k.done());
  const loe = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); loe.scale.setScalar(1.012); loe.visible = false; lan.add(loe);
  if (label) { const s = huyHieu(label); s.position.y = 1.78; root.add(s); root.label = s; }
  let t = 0, sang = 0, age = 0, nhip = 0, lacDau = 0, cuong = 0; root.lan = lan; root.hero = h; root.loe = () => { sang = 1; }; root.mood = 'thuong';
  /** `quay` là góc lăn, `run` 0..1 là độ cuống của tay chân. */
  root.tick = (dt, { run = 0 } = {}) => {
    t += dt; age += dt; sang = Math.max(0, sang - dt * 4); loe.visible = sang > 0.01; loe.material.opacity = sang * 0.85; cuong += (run - cuong) * (1 - Math.exp(-9 * dt)); run = cuong; nhip += dt * (5 + run * 9); lacDau += dt * (1.6 + run * 5); // cộng dồn nhịp: nhân thẳng t với tốc độ thì đổi tốc độ là tay chân nhảy cóc
    for (const { o, d } of tay) { o.position.set(d * (1.0 + Math.sin(t * 2.1 + d) * 0.02), -0.12 + Math.sin(nhip + d * 1.6) * (0.03 + run * 0.13), 0.33 + Math.cos(nhip + d) * (0.02 + run * 0.09)); o.rotation.set(0, 0, 0); }
    for (const { o, d } of chan) { o.position.set(d * 0.43, -0.95 + Math.max(0, Math.sin(nhip + d * 1.57)) * run * 0.1, 0.4 + Math.sin(nhip + d * 1.57) * (0.02 + run * 0.12)); o.rotation.set(0.35, d * 0.25, 0); }
    head.rotation.z = Math.sin(lacDau) * (0.03 + run * 0.05); const b = t % 3.1; h.face.set(root.mood, age > 0.5 && b < 0.14 ? 1 - Math.abs(b - 0.07) / 0.07 : 0);
  }; root.tick(0.01); return root;
}
/** Huy hiệu số trên đầu: mỗi chỗ ngồi một hình một màu, nhìn hình cũng biết ai. */
export function huyHieu(so, size = 0.78) {
  const n = CHO_NGOI[so - 1], s = new THREE.Sprite(new THREE.SpriteMaterial({ map: drawn(256, 300, (c) => veHuyHieu(c, 128, 142, 100, n)), transparent: true, depthWrite: false })); s.scale.set(size * 256 / 300, size, 1); s.renderOrder = 5; return s;
}
export function veHuyHieu(c, x, y, r, { so, color, hinh }) {
  const P = (q) => { c.beginPath(); if (hinh === 'tron') { for (let i = 0; i <= 80; i++) { const a = i / 80 * TAU, w = q * (1 + 0.045 * Math.cos(a * 8)); c.lineTo(Math.cos(a) * w, Math.sin(a) * w); } } else if (hinh === 'luc') { for (let i = 0; i < 6; i++) c.lineTo(Math.cos(i * PI / 3 + PI / 6) * q * 1.04, Math.sin(i * PI / 3 + PI / 6) * q * 1.04); } else if (hinh === 'hoa') { for (let i = 0; i <= 100; i++) { const a = i / 100 * TAU, w = q * (0.94 + 0.12 * Math.cos(a * 5 + PI / 2)); c.lineTo(Math.cos(a) * w, Math.sin(a) * w); } } else { c.moveTo(-q * 0.82, -q * 0.86); c.quadraticCurveTo(0, -q * 1.12, q * 0.82, -q * 0.86); c.lineTo(q * 0.8, q * 0.22); c.quadraticCurveTo(q * 0.55, q * 0.82, 0, q * 1.12); c.quadraticCurveTo(-q * 0.55, q * 0.82, -q * 0.8, q * 0.22); } c.closePath(); };
  c.save(); c.translate(x, y); c.lineJoin = 'round'; c.fillStyle = 'rgba(25,14,8,.35)'; c.translate(0, r * 0.07); P(r * 1.16); c.fill(); c.translate(0, -r * 0.07); c.fillStyle = '#2b1a22'; P(r * 1.15); c.fill(); c.fillStyle = '#fff6df'; P(r * 1.04); c.fill(); c.fillStyle = color; P(r * 0.88); c.fill();
  c.save(); P(r * 0.88); c.clip(); c.fillStyle = 'rgba(255,255,255,.26)'; c.beginPath(); c.ellipse(-r * 0.1, -r * 0.72, r * 1.1, r * 0.62, 0, 0, 7); c.fill(); c.restore();
  c.font = `800 ${r * 1.36}px Baloo,system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = r * 0.24; c.strokeStyle = '#2b1a22'; c.strokeText(so, 0, r * 0.1); c.fillStyle = '#fff'; c.fillText(so, 0, r * 0.1); c.restore();
}

/** Vỏ trứng lúc nở: `no(t)` với t 0..1, 0 là còn nguyên, 1 là văng hết. */
export function makeManh(v = 3, { color = CHO_NGOI[0].color } = {}) {
  const root = new THREE.Group(), T = son(v, color), D = detail(), ln = (k) => (f) => k + 0.12 * Math.sin(f * 5 + k * 9) + 0.06 * Math.sin(f * 11 + k), L = [mieng, ln(1.55), ln(2.2), () => PI], S = [6, 6, 4], ps = [];
  S.forEach((n, j) => { for (let i = 0; i < n; i++) { const o = j * 0.4, f0 = i / n * TAU + o, f1 = (i + 1) / n * TAU + o, g = mang(f0, f1, L[j], L[j + 1], [0, 5, 8, 14][D], [0, 3, 4, 6][D]), c = new THREE.Vector3(...vo((f0 + f1) / 2, (L[j]((f0 + f1) / 2) + L[j + 1]((f0 + f1) / 2)) / 2, 0.95)); if (j === 2) c.multiplyScalar(0.9); g.translate(-c.x, -c.y, -c.z); const m = new THREE.Mesh(g, T); m.castShadow = true; const w = new THREE.Group(); w.add(m); if (D > 1) w.add(new THREE.Mesh(g, inkMat(0.02, '#' + inkOf(color).getHexString()))); w.position.copy(c); root.add(w); ps.push({ w, c, k: noise(i + j * 9) }); } });
  root.no = (t) => { for (const { w, c, k } of ps) { const q = Math.max(0, t) * (1 + k * 0.4), s = q * 2.6; w.position.set(c.x * (1 + s), c.y * (1 + s * 0.6) + q * (2.4 + k) - q * q * 4.6, c.z * (1 + s)); w.rotation.set(q * (3 + k * 5), q * (2 - k * 6), q * 3 * (k - 0.5)); w.scale.setScalar(t < 0.75 ? 1 : Math.max(0.001, 1 - (t - 0.75) * 4)); } }; root.no(0); return root;
}

/** Bong bóng che chở lúc mới hồi sinh, màu của bạn chơi. */
export function makeBong(v = 3, { color = CHO_NGOI[0].color } = {}) {
  const root = new THREE.Group(), D = detail(), u = { c: { value: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.08) }, t: { value: 0 }, a: { value: 1 } }, m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u,
    vertexShader: 'varying vec3 n,p,w;void main(){n=normalize(normalMatrix*normal);w=normal;vec4 q=modelViewMatrix*vec4(position,1.);p=-q.xyz;gl_Position=projectionMatrix*q;}',
    fragmentShader: `varying vec3 n,p,w;uniform vec3 c;uniform float t,a;void main(){vec3 N=normalize(n);float r=1.-max(0.,dot(N,normalize(p)));float s=smoothstep(.972,.985,dot(N,normalize(vec3(-.55,.62,.56))))*.8+smoothstep(.985,.995,dot(N,normalize(vec3(.42,-.5,.75))))*.7;
      vec3 k=mix(c,vec3(1.),smoothstep(.75,1.,r)*.4);k=mix(k,.5+.5*cos(6.28*(vec3(0.,.33,.67)+r*1.4+w.y*.6+t*.15)),.12);gl_FragColor=linearToOutputTexel(vec4(k+s,(.16+pow(r,1.7)*.8+s*.7)*a));}` });
  const b = new THREE.Mesh(new THREE.SphereGeometry(1.42, D > 1 ? 48 : 22, D > 1 ? 32 : 14), m); b.renderOrder = 4; root.add(b); const sao = [];
  if (D > 1) for (let i = 0; i < (D > 2 ? 9 : 5); i++) { const k = new Kit(v, { ink: 0 }); k.add(star(0.1 + noise(i) * 0.05), '#fff3b8', 0, 0, 0, { glow: 1 }); const o = k.done({ shadow: false }); root.add(o); sao.push(o); }
  root.mo = (a) => { u.a.value = a; }; root.tick = (dt, t) => { u.t.value = t; b.scale.set(1 + Math.sin(t * 3.1) * 0.018, 1 + Math.sin(t * 3.1 + 2) * 0.022, 1 + Math.sin(t * 3.1 + 1) * 0.018); sao.forEach((o, i) => { const a = i / sao.length * TAU + t * 0.8, y = Math.sin(t * 0.9 + i * 1.9); o.position.set(Math.sin(a) * 1.5 * Math.sqrt(1 - y * y * 0.6), y * 1.05, Math.cos(a) * 1.5 * Math.sqrt(1 - y * y * 0.6)); o.rotation.set(0, t * 2 + i, t + i); }); }; root.tick(0, 0.6); return root;
}

/** Cột sáng báo chỗ trứng rơi xuống. Gốc ở mặt đất. */
export function makeCot(v = 3, { color = '#ffd34d' } = {}) {
  const root = new THREE.Group(), D = detail() , gm = drawn(64, 512, (c, w, h) => { const g = c.createLinearGradient(0, h, 0, 0); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.25, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }), soc = drawn(512, 256, (c, w, h) => { for (let i = 0; i < 26; i++) { const x = noise(i) * w, q = 5 + noise(i + 50) * 20, g = c.createLinearGradient(0, h, 0, 0); g.addColorStop(0, `rgba(255,255,255,${0.25 + noise(i + 9) * 0.6})`); g.addColorStop(0.5 + noise(i + 20) * 0.5, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x, 0, q, h); } }); soc.wrapS = THREE.RepeatWrapping;
  const ong = (r, h, map, col, a) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.06, r, h, 40, 1, true).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ map, color: col, transparent: true, opacity: a, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 3; root.add(m); return m; };
  const a = ong(1.5, 13, gm, color, 0.2), b = ong(0.95, 13, gm, '#fff0b0', 0.12), s = D > 1 ? ong(1.56, 9, soc, '#ffcf5a', 0.3) : null;
  const san = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color, map: drawn(512, 512, (c) => { c.translate(256, 256); const g = c.createRadialGradient(0, 0, 10, 0, 0, 250); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.55, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-256, -256, 512, 512); c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 172, 0, 7); c.stroke(); c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 196, 0, 7); c.stroke(); c.lineWidth = 7; for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * PI / 4); c.translate(0, -134); c.beginPath(); for (let j = 0; j <= 20; j++) { const u = j / 20, w = u * TAU * 1.2, q = 20 * (1 - u * 0.7); c.lineTo(Math.cos(w) * q, Math.sin(w) * q); } c.stroke(); c.restore(); } }) })); san.position.y = 0.05; san.material.opacity = 0.7; root.add(san);
  const hat = []; if (D > 1) { root.add(halo(color, 6, 0.22)); for (let i = 0; i < (D > 2 ? 22 : 12); i++) { const k = new Kit(v, { ink: 0 }); k.add(i % 3 ? gem(0.07) : star(0.12), i % 2 ? '#fff6c8' : '#ffc93a', 0, 0, 0, { glow: 1 }); const o = k.done({ shadow: false }); root.add(o); hat.push(o); } }
  root.mo = (k) => { a.material.opacity = 0.2 * k; b.material.opacity = 0.12 * k; if (s) s.material.opacity = 0.3 * k; san.material.opacity = 0.7 * k; }; root.tick = (dt, t) => { if (s) { s.rotation.y = t * 0.5; } san.rotation.y = -t * 0.7; hat.forEach((o, i) => { const q = (t * (0.22 + noise(i) * 0.2) + noise(i + 30)) % 1, w = i * 2.4 + t * 1.5; o.position.set(Math.sin(w) * 1.35, q * 8, Math.cos(w) * 1.35); o.rotation.set(t * 2 + i, t * 3, 0); o.scale.setScalar(Math.sin(q * PI)); }); }; root.tick(0, 1); return root;
}

/** Con vật bay ngang ống kính: chim sẻ mập, dưa hấu có cánh. */
export function makeBay(loai, v = 3) {
  const root = new THREE.Group(), k = new Kit(v, { gloss: 0.4, ink: 0.018 }), canh = [];
  const wing = (c, c2, x, y, z, s) => [-1, 1].forEach((d) => { const w = new Kit(v, { gloss: 0.3, ink: 0.014 }); for (let i = 0; i < 4; i++) w.add(petal((0.75 - i * 0.12) * s, 0.26 * s, 0.25, 0.2, 0.04), i % 2 ? c2 : c, 0, 0, -i * 0.13 * s, { rz: -1.45 * d, ry: i * 0.28 * d }); const o = w.done(); o.position.set(x * d, y, z); root.add(o); canh.push({ o, d }); });
  if (loai === 'chim') {
    k.add(ball(1, 30), '#c98a52', 0, 0, 0, { sx: 0.72, sy: 0.66, sz: 0.78 }).add(ball(1, 24), '#fff0d4', 0, -0.13, 0.13, { sx: 0.6, sy: 0.52, sz: 0.68, ink: 0 }).add(ball(1, 24), '#8a5230', 0, 0.36, -0.02, { sx: 0.56, sy: 0.34, sz: 0.6 }).add(cone(0.12, 0.26, 12), '#ffb02e', 0, 0.05, 0.86, { rx: PI / 2 }); for (let i = 0; i < 3; i++) k.add(petal(0.34, 0.13, 0.5, 0.2), '#6f3f24', (i - 1) * 0.07, 0.64, 0.05, { rz: (1 - i) * 0.45, rx: -0.5 });
    k.two((d) => { k.add(ball(0.15, 18), '#ffffff', 0.27 * d, 0.2, 0.62).add(ball(0.09, 14), '#2b1a22', 0.24 * d, 0.2, 0.735, { glow: 1 }).add(ball(0.032, 8), '#ffffff', 0.21 * d, 0.25, 0.81, { ink: 0, glow: 1 }).add(ball(0.09, 12), '#ff9f8a', 0.45 * d, 0, 0.6, { ink: 0, sz: 0.5 }); k.add(horn([[0.18 * d, -0.55, 0.1], [0.2 * d, -0.78, 0.05], [0.24 * d, -0.84, 0.25]], () => 0.035, 8, 6), '#ff9a2e'); }); for (let i = -1; i <= 1; i++) k.add(petal(0.6, 0.2, 0.2, 0.1), i ? '#8a5230' : '#6f3f24', i * 0.1, 0.02, -0.66, { rx: -1.35, rz: 0, ry: -i * 0.3 }); wing('#a8693a', '#8a5230', 0.6, 0.08, 0.1, 1);
  } else {
    k.add(ball(1, 34), '#3f9e46', 0, 0, 0, { sx: 0.78, sy: 0.72, sz: 0.78 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, q = []; for (let j = 0; j <= 8; j++) { const y = -PI / 2 + 0.25 + (PI - 0.5) * j / 8, w = a + Math.sin(j * 2.2 + i) * 0.09; q.push([Math.cos(y) * Math.sin(w) * 0.785, Math.sin(y) * 0.725, Math.cos(y) * Math.cos(w) * 0.785]); } k.add(horn(q, (t) => 0.05 * Math.sin(t * PI) + 0.012, 18, 6), '#1f6b34', 0, 0, 0, { ink: 0 }); }
    k.add(horn([[0, 0.68, 0], [0.05, 0.86, 0], [0.2, 0.95, 0.05]], (t) => 0.06 - t * 0.03, 10, 7), '#7a5a2c').add(petal(0.34, 0.24, 0.4, 0.2), '#6fc04a', 0.05, 0.78, 0, { rz: 1.1 }); k.two((d) => k.add(ball(0.13, 16), '#ffffff', 0.24 * d, 0.14, 0.7).add(ball(0.08, 12), '#2b1a22', 0.22 * d, 0.14, 0.8, { glow: 1 }).add(ball(0.028, 8), '#ffffff', 0.19 * d, 0.18, 0.87, { glow: 1 })); k.add(ball(0.1, 14), '#c22f3a', 0, -0.12, 0.74, { sy: 0.8, sz: 0.6 }); wing('#ffffff', '#dff0ff', 0.68, 0.12, 0, 1.05);
  }
  root.add(k.done()); root.tick = (dt, t) => { for (const { o, d } of canh) o.rotation.z = d * (Math.sin(t * 11) * 0.65 + 0.1); root.position.y = -Math.sin(t * 11) * 0.06; }; root.tick(0, 0.45); return root;
}
