import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE };

export const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const pick = (l) => l[Math.floor(Math.random() * l.length)];
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function seeded(s) { return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const mats = new Map();
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!mats.has(k)) mats.set(k, new THREE.MeshLambertMaterial({ color, ...o }));
  return mats.get(k);
}
export function glow(color) {
  const k = 'g' + color; if (!mats.has(k)) mats.set(k, new THREE.MeshBasicMaterial({ color })); return mats.get(k);
}
const vertexMat = new THREE.MeshLambertMaterial({ vertexColors: true });
const vertexGloss = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: '#5a5a5a' });
const vertexFlat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });

export function mesh(geo, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) {
  const o = new THREE.Mesh(geo, typeof m === 'object' && m.isMaterial ? m : mat(m)); o.position.set(x, y, z); o.scale.set(sx, sy, sz); return o;
}
const geos = new Map(), geo = (k, f) => { if (!geos.has(k)) geos.set(k, f()); return geos.get(k); };
export const G = {
  sphere: (d = 16) => geo('s' + d, () => new THREE.SphereGeometry(1, d, Math.ceil(d * 0.7))),
  box: () => geo('b', () => new THREE.BoxGeometry(1, 1, 1)),
  cyl: (t = 1, n = 14) => geo(`c${t}_${n}`, () => new THREE.CylinderGeometry(t, 1, 1, n)),
  cone: (n = 14) => geo('k' + n, () => new THREE.ConeGeometry(1, 1, n)),
  torus: (r = 0.12) => geo('t' + r, () => new THREE.TorusGeometry(1, r, 8, 32)),
  ico: (d = 0) => geo('i' + d, () => new THREE.IcosahedronGeometry(1, d)),
  ring: (r = 0.85) => geo('r' + r, () => new THREE.RingGeometry(r, 1, 40).rotateX(-Math.PI / 2)),
  disc: () => geo('d', () => new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2)),
};
export const put = (parent, ...kids) => { if (kids.length) parent.add(...kids); return parent; };

/** Gộp cả nhóm thành một mesh có màu đỉnh, giảm số lệnh vẽ. Mesh phát sáng hoặc trong suốt giữ riêng. */
export function bake(root, { flat = false, shadow = true, gloss = false } = {}) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), list = [], keep = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    const m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    if (o.material.isMeshBasicMaterial || o.material.transparent) { keep.push([o, m]); return; }
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    const own = o.material.vertexColors && g.attributes.color ? g.attributes.color.array : null; // nhóm đã gộp trước đó thì giữ màu cũ
    for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n);
    g.applyMatrix4(m);
    const n = g.attributes.position.count, c = o.material.color, col = own ?? new Float32Array(n * 3);
    if (!own) for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); list.push(g);
  });
  const out = list.length ? new THREE.Mesh(mergeGeometries(list), flat ? vertexFlat : gloss ? vertexGloss : vertexMat) : new THREE.Group();
  out.castShadow = shadow; out.receiveShadow = shadow;
  for (const [o, m] of keep) { const c = new THREE.Mesh(o.geometry, o.material); m.decompose(c.position, c.quaternion, c.scale); out.add(c); }
  return out;
}

export function sky(top, bottom) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: new THREE.Color(top) }, b: { value: new THREE.Color(bottom) } },
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;uniform vec3 t,b;void main(){gl_FragColor=vec4(mix(b,t,smoothstep(-.05,.55,p.y)),1.);\n#include <colorspace_fragment>\n}' });
  const s = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), m); s.frustumCulled = false; s.renderOrder = -10;
  s.set = (a, c) => { m.uniforms.t.value.set(a); m.uniforms.b.value.set(c); };
  return s;
}

/** Khung cảnh chung: renderer, ánh sáng, vòng lặp. __tick giúp kiểm thử chạy nhanh. */
export function createStage({ shadows = true, fov = 45, far = 600, exposure = 1 } = {}) {
  const canvas = document.querySelector('#view');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.shadowMap.enabled = shadows; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(fov, 1, 0.1, far);
  const hemi = new THREE.HemisphereLight('#ffffff', '#8a7a5a', 1.7 * exposure), sun = new THREE.DirectionalLight('#fff2d8', 2.3 * exposure);
  sun.position.set(12, 24, 10);
  if (shadows) {
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
    Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 80 });
  }
  scene.add(hemi, sun, sun.target);
  const st = { renderer, scene, camera, hemi, sun, shake: 0, onResize: null, render: null, time: 0, paused: false, thua: false };
  const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); st.onResize?.(); };
  addEventListener('resize', resize); resize();
  st.loop = (update) => {
    const step = (dt) => { st.time += dt; update(dt); };
    let last = performance.now(), chan = false;
    renderer.setAnimationLoop((now) => {
      const dt = clamp((now - last) / 1000, 0, 0.05); last = now; step(dt); if (st.thua && (chan = !chan)) return; // thua: vẽ một nửa số hình, nhường máy cho việc đọc động tác
      const px = camera.position.x, py = camera.position.y;
      if (st.shake > 0.001) { camera.position.x += rand(-1, 1) * st.shake; camera.position.y += rand(-1, 1) * st.shake; st.shake *= Math.exp(-7 * dt); }
      st.render ? st.render() : renderer.render(scene, camera);
      camera.position.x = px; camera.position.y = py;
    });
    window.__tick = (secs, dt = 1 / 60) => { for (let t = 0; t < secs; t += dt) step(dt); last = performance.now(); };
  };
  return st;
}

/** Bể hạt dùng chung cho bụi, lá, tia lửa. */
export class Puffs extends THREE.InstancedMesh {
  constructor(n = 500, g = new THREE.IcosahedronGeometry(1, 0)) {
    super(g, new THREE.MeshLambertMaterial({ color: '#fff' }), n);
    this.frustumCulled = false; this.i = 0; this.n = n; this.p = Array.from({ length: n }, () => ({ life: 0 })); this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.s = new THREE.Vector3(); this.v = new THREE.Vector3();
    for (let k = 0; k < n; k++) { this.setMatrixAt(k, this.m.makeScale(0, 0, 0)); this.setColorAt(k, new THREE.Color('#fff')); }
  }
  one(x, y, z, vx, vy, vz, color, size = 0.15, life = 0.7, grav = 9) {
    const k = this.i = (this.i + 1) % this.n; Object.assign(this.p[k], { x, y, z, vx, vy, vz, size, life, max: life, grav, r: rand(6) });
    this.setColorAt(k, (this.c ??= new THREE.Color()).set(color)); this.instanceColor.needsUpdate = true;
  }
  burst(x, y, z, colors, n = 18, power = 5, size = 0.16, grav = 9) {
    const l = [].concat(colors);
    for (let k = 0; k < n; k++) { const a = rand(Math.PI * 2), f = rand(0.3, 1) * power; this.one(x, y, z, Math.cos(a) * f, rand(0.3, 1.1) * power, Math.sin(a) * f, pick(l), size * rand(0.6, 1.4), rand(0.4, 0.9), grav); }
  }
  update(dt) {
    for (let k = 0; k < this.n; k++) {
      const p = this.p[k]; if (p.life <= 0) { if (!p.dead) { p.dead = true; this.setMatrixAt(k, this.m.makeScale(0, 0, 0)); } continue; }
      p.dead = false; p.life -= dt; p.vy -= p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const s = p.size * clamp(p.life / p.max * 1.6);
      this.m.compose(this.v.set(p.x, p.y, p.z), this.q.setFromEuler(this.e.set(p.r + p.life * 5, p.r, p.life * 4)), this.s.set(s, s, s)); this.setMatrixAt(k, this.m);
    }
    this.instanceMatrix.needsUpdate = true;
  }
}

/** Vòng sáng lan trên mặt đất: đáp xuống, lấy đủ đà, bùa chạm sân, đứng vào cổng. */
export class Rings extends THREE.Group {
  constructor(n = 14, on = true) { super(); this.on = on; const g = new THREE.RingGeometry(0.8, 1, 36).rotateX(-Math.PI / 2); for (let i = 0; i < n; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.visible = false; m.renderOrder = 3; this.add(m); } this.k = 0; }
  go(x, y, z, color = '#ffffff', size = 1.4, life = 0.45) { if (!this.on) return; const m = this.children[this.k = (this.k + 1) % this.children.length]; m.position.set(x, y + 0.05, z); m.material.color.set(color); m.scale.setScalar(0.1); m.visible = true; Object.assign(m.userData, { t: 0, size, life }); }
  update(dt) { for (const m of this.children) if (m.visible) { const u = m.userData; u.t += dt; const k = u.t / u.life; if (k >= 1) { m.visible = false; continue; } m.scale.setScalar(u.size * (1 - (1 - k) ** 3)); m.material.opacity = 0.85 * (1 - k); } }
}
/** Điểm 3D đang nằm chỗ nào trên màn hình. */
export function toScreen(camera, x, y, z) { const v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }
export function textSprite(text, color = '#fff', { size = 0.9, bg = '#2b2118' } = {}) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), font = '800 52px Baloo, system-ui, sans-serif';
  x.font = font; c.width = Math.ceil(x.measureText(text).width) + 44; c.height = 72;
  x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, c.width, 72, 24); x.fill();
  x.fillStyle = color; x.fillText(text, c.width / 2, 41);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(size * c.width / 72, size, 1); s.renderOrder = 20;
  return s;
}
export function dispose(root) { root.removeFromParent(); root.traverse((o) => { if (o.isSprite) { o.material.map?.dispose(); o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); }); }
