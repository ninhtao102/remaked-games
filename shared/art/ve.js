// Nền vẽ của hình version 2 và 3 (docs/07-hinh-ba-version.md). Cách sơn, viền mực, vẽ mặt và áo choàng học từ Xuyên Việt.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };
export const PI = Math.PI, TAU = PI * 2;
export const noise = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ---------- Mức chi tiết ---------- */
/** 3: đủ. 2: vừa. 1: nhẹ, cho máy yếu. Chỉ đổi trong lúc chạy `atDetail`, dựng xong là trả về 3. `cut` là cỡ nhỏ nhất còn giữ của các chi tiết phụ (ink: 0). */
let LV = 3, CUT = 0;
export const detail = () => LV;
export function atDetail(v, f, cut = [0, 0.34, 0.12, 0]) { const a = LV, b = CUT; LV = v; CUT = cut[v]; try { return f(); } finally { LV = a; CUT = b; } }
/** Số cạnh theo mức chi tiết, không bao giờ nhiều hơn số gốc. */
const sg = (n, min = 6) => (LV > 2 ? n : Math.max(Math.min(n, min), Math.round(n * (LV > 1 ? 0.7 : 0.45))));

/* ---------- Khối ---------- */
export const ball = (r = 1, n = 20) => (LV > 2 ? new THREE.SphereGeometry(r, n, Math.max(8, Math.round(n * 0.7))) : new THREE.SphereGeometry(r, sg(n), Math.max(4, Math.round(sg(n) * 0.62))));
export const dome = (r, end = PI / 2, n = 22) => new THREE.SphereGeometry(r, sg(n), sg(12, 4), 0, TAU, 0, end);
export const box = (w, h, d, r = 0.05) => (LV < 2 || (LV < 3 && r < 0.12) ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, LV > 2 ? 2 : 1, Math.min(r, w / 2.01, h / 2.01, d / 2.01)));
export const slab = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const tube = (top, bot, h, n = 20) => new THREE.CylinderGeometry(top, bot, h, sg(n));
export const cone = (r, h, n = 18) => new THREE.ConeGeometry(r, h, sg(n));
export const ring = (r, t, n = 28, arc = TAU) => new THREE.TorusGeometry(r, t, sg(8, 4), sg(n, 8), arc);
export const gem = (r, d = 0) => new THREE.IcosahedronGeometry(r, LV > 1 ? d : Math.min(d, 1));
/** Khối tròn xoay từ đường viền [bán kính, cao]. Viết từ trên xuống cũng được, tự đảo cho mặt quay ra ngoài. */
export const lathe = (pts, n = 28) => new THREE.LatheGeometry((pts[0][1] > pts.at(-1)[1] ? [...pts].reverse() : pts).map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y)), sg(n));
export const curve = (pts, r = 0.05, n = 24, m = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), sg(n, 4), r, sg(m, 3));
/** Ống thuôn: sừng, đuôi, vòi. `r` là hàm bán kính theo 0..1. */
export function horn(pts, r, n = 26, m = 10) {
  n = sg(n, 3); m = sg(m, 4);
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, n, 1, m), a = g.attributes.position, q = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { c.getPointAt(i / n, q); const k = Math.max(0.002, r(i / n)); for (let j = 0; j <= m; j++) { const o = i * (m + 1) + j; a.setXYZ(o, q.x + (a.getX(o) - q.x) * k, q.y + (a.getY(o) - q.y) * k, q.z + (a.getZ(o) - q.z) * k); } }
  const caps = new THREE.BufferGeometry(), p = [], id = [];
  for (const [i, f] of [[0, 1], [n, -1]]) { const b = p.length / 3; c.getPointAt(i / n, q); p.push(q.x, q.y, q.z); for (let j = 0; j <= m; j++) { const o = i * (m + 1) + j; p.push(a.getX(o), a.getY(o), a.getZ(o)); if (j < m) f > 0 ? id.push(b, b + j + 2, b + j + 1) : id.push(b, b + j + 1, b + j + 2); } }
  caps.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); caps.setIndex(id); g.computeVertexNormals(); caps.computeVertexNormals();
  g.deleteAttribute('uv'); return mergeGeometries([g.toNonIndexed(), caps.toNonIndexed()]);
}
/** Tấm phẳng vẽ trong mặt xy, dày về hai phía z. */
export function plate(draw, d = 0.04, bevel = 0.012, seg = 10) {
  if (LV < 2) bevel = 0; seg = sg(seg, 3);
  const s = new THREE.Shape(); draw(s);
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: LV > 2 ? 2 : 1, curveSegments: seg }).translate(0, 0, -d / 2);
}
export const star = (R, r = R * 0.48, n = 5, d = 0.05) => plate((s) => { for (let i = 0; i <= n * 2; i++) { const a = PI / 2 + i * PI / n, b = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * b, Math.sin(a) * b); } }, d, d * 0.35);
export const heart = (r, d = 0.05) => plate((s) => { s.moveTo(0, -r); s.bezierCurveTo(-r * 1.6, r * 0.1, -r * 0.8, r * 1.2, 0, r * 0.45); s.bezierCurveTo(r * 0.8, r * 1.2, r * 1.6, r * 0.1, 0, -r); }, d, d * 0.35);
export const gear = (R, n = 9, d = 0.06) => plate((s) => { for (let i = 0; i <= n * 4; i++) { const a = i / (n * 4) * TAU, q = i % 4 < 2 ? R : R * 0.76; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } const h = new THREE.Path(); h.absarc(0, 0, R * 0.3, 0, TAU, true); s.holes.push(h); }, d, 0.008);
export const moon = (R, d = 0.07) => plate((s) => { s.absarc(0, 0, R, PI * 0.32, PI * 1.68, false); s.absarc(R * 0.42, 0, R * 0.79, PI * 1.56, PI * 0.44, true); }, d, d * 0.3, 24);
/** Cánh uốn: lá, cánh hoa, lông chim, vảy. Gốc ở 0, ngọn hướng +y, `bend` > 0 ngả về +z, `cup` khum hai mép. */
export function petal(len, wide, bend = 0, cup = 0, d = 0.026, NU = 6, NV = 8) {
  if (LV < 3) { NU = Math.max(LV > 1 ? Math.min(NU, 2) : 1, Math.round(NU * (LV > 1 ? 0.7 : 0.4))); NV = Math.max(LV > 1 ? Math.min(NV, 3) : 2, Math.round(NV * (LV > 1 ? 0.7 : 0.45))); }
  const p = [], id = [], row = NU + 1, one = row * (NV + 1);
  for (let l = 0; l < 2; l++) for (let j = 0; j <= NV; j++) { const v = j / NV, be = wide * 0.5 * Math.sin(PI * (0.06 + v * 0.94) ** 0.82) ** 0.72; for (let i = 0; i <= NU; i++) { const u = i / NU * 2 - 1, e = Math.max(0, 1 - Math.abs(u) ** 3); p.push(u * be, v * len, bend * v * v * len + cup * u * u * be + (l ? -1 : 1) * d * 0.5 * (0.25 + 0.75 * e)); } }
  const o = (l, i, j) => l * one + j * row + i, q4 = (a, b, c, e) => id.push(a, b, e, a, e, c);
  for (let j = 0; j < NV; j++) { for (let i = 0; i < NU; i++) { q4(o(0, i, j), o(0, i + 1, j), o(0, i, j + 1), o(0, i + 1, j + 1)); q4(o(1, i + 1, j), o(1, i, j), o(1, i + 1, j + 1), o(1, i, j + 1)); } q4(o(1, 0, j), o(0, 0, j), o(1, 0, j + 1), o(0, 0, j + 1)); q4(o(0, NU, j), o(1, NU, j), o(0, NU, j + 1), o(1, NU, j + 1)); }
  for (let i = 0; i < NU; i++) { q4(o(1, i, 0), o(1, i + 1, 0), o(0, i, 0), o(0, i + 1, 0)); q4(o(0, i, NV), o(0, i + 1, NV), o(1, i, NV), o(1, i + 1, NV)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g;
}
/** Mái cong: mặt mái lõm, bốn góc hếch. `ridge` là chiều dài nóc theo x. */
export function roof(w, d, h, ridge = 0, lift = 0.16) {
  const N = LV > 1 ? 6 : 4, T = LV > 1 ? 5 : 3, p = [], id = [], rim = [];
  for (let i = 0; i < N; i++) rim.push([-1 + 2 * i / N, 1]); for (let i = 0; i < N; i++) rim.push([1, 1 - 2 * i / N]); for (let i = 0; i < N; i++) rim.push([1 - 2 * i / N, -1]); for (let i = 0; i < N; i++) rim.push([-1, -1 + 2 * i / N]);
  const M = rim.length;
  for (let j = 0; j <= T; j++) { const t = j / T; for (const [a, b] of rim) { const c = Math.abs(a * b) ** 3 * lift * (1 - t) ** 2; p.push(a * (w / 2 + (ridge / 2 - w / 2) * t) * (1 + c * 0.25), h * t ** 1.45 + c, b * (d / 2) * (1 - t * 0.97) * (1 + c * 0.25)); } }
  for (let j = 0; j < T; j++) for (let i = 0; i < M; i++) { const a = j * M + i, b = j * M + (i + 1) % M; id.push(a, b, b + M, a, b + M, a + M); }
  const c = p.length / 3; p.push(0, 0.02, 0); for (let i = 0; i < M; i++) id.push((i + 1) % M, i, c);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g;
}
/** Tảng đá, núi, đáy ở y = 0. */
export function rock(r, h, seed = 1, n = 9, lv = 5, sharp = 0.5) {
  const pts = []; for (let j = 0; j <= lv; j++) { const t = j / lv; pts.push([r * (1 - t) ** sharp * (j === lv ? 0 : 1), h * t]); }
  const g = lathe(pts, n), a = g.attributes.position, row = lv + 1;
  for (let i = 0; i <= n; i++) for (let j = 1; j < row - 1; j++) { const k = i * row + j, q = (i % n) * 13 + j * 7 + seed * 31, m = 0.78 + noise(q) * 0.44; a.setXYZ(k, a.getX(k) * m, a.getY(k) + (noise(q + 91) - 0.5) * (h / lv) * 0.7, a.getZ(k) * m); }
  g.computeVertexNormals(); return g;
}

/** Miếng dán ôm khít lên khối tròn xoay (bụng, yếm): tâm cao `cy`, nửa cao `h`, nửa rộng `a` rad. */
export function patch(pts, cy, h, a, off = 0.01) {
  const l = pts[0][1] > pts.at(-1)[1] ? [...pts].reverse() : pts, R = (y) => { for (let i = 1; i < l.length; i++) if (y <= l[i][1] && l[i][1] > l[i - 1][1]) return l[i - 1][0] + (l[i][0] - l[i - 1][0]) * (y - l[i - 1][1]) / (l[i][1] - l[i - 1][1]); return l.at(-1)[0]; }, p = [], id = [], N = 7, M = 40;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const q = i / N, t = j / M * TAU, u = Math.sin(t) * q * a, y = cy + Math.cos(t) * q * h * (Math.cos(t) < 0 ? 0.92 : 1), r = R(y) + off * (i === N ? 0.2 : 1); p.push(Math.sin(u) * r, y, Math.cos(u) * r); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const o = i * (M + 1) + j; id.push(o, o + M + 2, o + M + 1, o, o + 1, o + M + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g;
}

/* ---------- Sơn ---------- */
export const RIM = { color: { value: new THREE.Color('#fff2cf') }, power: { value: 0.5 } };
const ramps = {};
const ramp = (l) => ramps[l] ??= (() => { const t = new THREE.DataTexture(new Uint8Array(l), l.length, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const shared = new Map(), keep = (k, f) => { if (!shared.has(k)) shared.set(k, f()); return shared.get(k); };
const isShared = (m) => m.userData.shared;
/** `v` là version, `gloss` 0..1 là độ bóng. */
export function toon({ v = 2, gloss = 0, map = null, color = '#ffffff', vertex = false, opacity } = {}) {
  v = Math.min(v, LV); if (LV < 3) gloss *= 0.6; if (v < 2 && LV < 2) return new THREE.MeshLambertMaterial({ color, map, vertexColors: vertex, transparent: opacity !== undefined, opacity: opacity ?? 1, depthWrite: opacity === undefined }); // máy yếu: sơn mềm một lớp, không ánh viền
  const m = new THREE.MeshToonMaterial({ color, map, vertexColors: vertex, gradientMap: ramp(v > 2 ? [104, 150, 196, 232, 255] : [118, 176, 226, 255]), transparent: opacity !== undefined, opacity: opacity ?? 1, depthWrite: opacity === undefined });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uRim = RIM.color; sh.uniforms.uRimP = RIM.power;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRim;uniform float uRimP;').replace('#include <opaque_fragment>', `
      vec3 vd = normalize(vViewPosition); float rm = 1.0 - saturate(dot(normal, vd));
      float side = saturate(0.45 + normal.y * 0.35 + normal.x * 0.45);
      outgoingLight += uRim * uRimP * side * (smoothstep(0.66, 0.72, rm) * 0.5 + smoothstep(0.4, 0.75, rm) * 0.2);
      #if NUM_DIR_LIGHTS > 0
        float sp = pow(saturate(dot(normal, normalize(directionalLights[0].direction + vd))), 70.0);
        outgoingLight += vec3(1.0, 0.98, 0.92) * ${gloss.toFixed(2)} * (smoothstep(0.42, 0.5, sp) * 0.55 + smoothstep(0.05, 0.4, sp) * 0.12);
      #endif
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'xq-toon-' + gloss.toFixed(2); return m;
}
const share = (k, f) => keep(k, () => { const m = f(); m.userData.shared = true; return m; });
export function inkMat(t, color) {
  const m = new THREE.MeshBasicMaterial({ color: color ?? '#ffffff', vertexColors: !color, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${t.toFixed(4)};`); };
  m.customProgramCacheKey = () => 'xq-ink-' + t.toFixed(4); return m;
}
export const inkOf = (c, k = 0.2) => new THREE.Color(c).multiplyScalar(k).lerp(new THREE.Color('#1b1230'), 0.5);
const E = new THREE.Euler(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), SC = new THREE.Vector3(), WARM = new THREE.Color('#fff3d6'), COOL = new THREE.Color('#3a2466');
const smoothNormals = (g) => { const t = new THREE.BufferGeometry(); t.setAttribute('position', g.attributes.position.clone()); if (g.index) t.setIndex(g.index.clone()); const r = mergeVertices(t, 1e-3); r.computeVertexNormals(); return r.toNonIndexed(); };
const paint = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const paintFade = (g, c) => { // chuyển màu trên từng khối: đỉnh ngả ấm, đáy ngả lạnh
  g.computeBoundingBox(); const { min, max } = g.boundingBox, h = Math.max(1e-4, max.y - min.y), p = g.attributes.position, n = p.count, a = new Float32Array(n * 3), hi = c.clone().lerp(WARM, 0.16), lo = c.clone().multiplyScalar(0.78).lerp(COOL, 0.1), q = new THREE.Color();
  for (let i = 0; i < n; i++) { const t = (p.getY(i) - min.y) / h; t > 0.5 ? q.copy(c).lerp(hi, (t - 0.5) * 2) : q.copy(lo).lerp(c, t * 2); a.set([q.r, q.g, q.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
};

const W0 = new THREE.Vector3(), W1 = new THREE.Vector3(), W2 = new THREE.Vector3(), WN = new THREE.Vector3(), WA = new THREE.Vector3(), WB = new THREE.Vector3();
/** Nắn một hình khối tại chỗ bằng hàm `f(Vector3)`. */
export function warpGeo(g, f) {
  const p = g.attributes.position, n = g.attributes.normal, e = 1e-3;
  for (let i = 0; i < p.count; i++) {
    W0.fromBufferAttribute(p, i); if (n) { WN.fromBufferAttribute(n, i).normalize(); WA.set(Math.abs(WN.y) < 0.9 ? 0 : 1, Math.abs(WN.y) < 0.9 ? 1 : 0, 0).cross(WN).normalize(); WB.crossVectors(WN, WA); f(W1.copy(W0).addScaledVector(WA, e)); f(W2.copy(W0).addScaledVector(WB, e)); }
    f(W0); p.setXYZ(i, W0.x, W0.y, W0.z); if (n) { WN.crossVectors(W1.sub(W0), W2.sub(W0)).normalize(); n.setXYZ(i, WN.x, WN.y, WN.z); }
  }
  p.needsUpdate = true; return g;
}

/** Gom nhiều khối thành một vật: thân, viền mực, phần phát sáng. Mỗi vật chỉ tốn ba lần vẽ. */
export class Kit {
  constructor(v = 2, { gloss = v > 2 ? 0.55 : 0.2, ink = 0.018, fade = v > 2 } = {}) { v = Math.min(v, LV); if (v < 3 && LV < 3) fade = false; if (LV < 2) ink = 0; this.v = v; this.o = { gloss, ink, fade }; this.b = []; this.i = []; this.g = []; }
  /** o: rx ry rz (xoay YXZ), s sx sy sz, flat, ink: 0 bỏ viền, glow */
  add(geo, color, x = 0, y = 0, z = 0, o = {}) {
    if (CUT && o.ink === 0 && !o.glow) { geo.computeBoundingSphere(); if (geo.boundingSphere.radius * Math.max(o.sx ?? o.s ?? 1, o.sy ?? o.s ?? 1, o.sz ?? o.s ?? 1) < CUT) { geo.dispose(); return this; } }
    const m = new THREE.Matrix4().compose(P.set(x, y, z), Q.setFromEuler(E.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0, 'YXZ')), SC.set(o.sx ?? o.s ?? 1, o.sy ?? o.s ?? 1, o.sz ?? o.s ?? 1)), c = new THREE.Color(color);
    let t = geo.index ? geo.toNonIndexed() : geo.clone(); for (const n of Object.keys(t.attributes)) if (n !== 'position' && n !== 'normal') t.deleteAttribute(n);
    if (o.flat || !t.attributes.normal) t.computeVertexNormals(); t.applyMatrix4(m);
    if (o.glow) { this.g.push(paint(t, c)); } else {
      this.b.push(this.o.fade && !o.even ? paintFade(t, c) : paint(t, c));
      if (o.ink !== 0 && this.o.ink) this.i.push(paint(smoothNormals(geo).applyMatrix4(m), inkOf(c)));
    }
    geo.dispose(); return this;
  }
  /** Nắn mọi khối đã thêm: `f(v)` sửa thẳng Vector3. Pháp tuyến tính lại theo phép nắn nên bóng vẫn mịn. */
  warp(f) { for (const g of [...this.b, ...this.i, ...this.g]) warpGeo(g, f); return this; }
  /** Thêm một cặp đối xứng qua mặt x = 0. Hàm `f(d)` nhận -1 hoặc 1. */
  two(f) { f(-1); f(1); return this; }
  done({ shadow = true } = {}) {
    const g = new THREE.Group(), one = (l, m) => { if (!l.length) return null; const o = new THREE.Mesh(mergeGeometries(l), m); l.forEach((x) => x.dispose()); g.add(o); return o; };
    const { gloss, ink } = this.o, b = one(this.b, share(`t${this.v}_${gloss}`, () => toon({ v: this.v, gloss, vertex: true }))); if (b) b.castShadow = b.receiveShadow = shadow;
    if (ink) one(this.i, share('i' + ink, () => inkMat(ink))); one(this.g, share('g', () => new THREE.MeshBasicMaterial({ vertexColors: true }))); return g;
  }
}
export const glass = (color, opacity) => new THREE.MeshPhongMaterial({ color, transparent: true, opacity, shininess: 120, specular: '#ffffff', depthWrite: false });

/* ---------- Ảnh vẽ, quầng sáng ---------- */
export function drawn(w, h, f) { const c = document.createElement('canvas'), q = LV > 2 ? 1 : LV > 1 ? 0.75 : 0.5, x = c.getContext('2d'); c.width = Math.round(w * q); c.height = Math.round(h * q); if (q < 1) x.scale(q, q); f(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
let haloMap;
export function halo(color, size, a = 0.6) {
  haloMap ??= drawn(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(0.6, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }); haloMap.userData = { shared: true };
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloMap, color, transparent: true, opacity: a, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(size); s.visible = LV > 1; return s;
}

/* ---------- Mặt vẽ ---------- */
const FW = 512, FH = 384;
/** f: iris, line, brow, blush, lash, one (một mắt), mouth: smile | cat | none, eye: cỡ mắt, my: miệng cao thấp */
export function drawFace(c, f, mood = 'thuong', shut = 0) {
  c.clearRect(0, 0, FW, FH); c.lineCap = c.lineJoin = 'round'; const g = FW / 2, ey = 172, gap = f.gap ?? 96, line = f.line ?? '#2b1a22', K = f.eye ?? 1;
  if (f.blush) { c.fillStyle = f.blush; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(g + s * (gap + 56), 246, 38, 22, 0, 0, 7); c.fill(); } }
  for (const s of f.one ? [1] : [-1, 1]) {
    c.save(); c.translate(f.one ? g : g + s * gap, ey); c.scale(s * K * (f.one ? 1.75 : 1), K * (f.one ? 1.6 : 1));
    const open = Math.max(0.04, ({ ngac: 1.16, ha: 1.16, quyet: 0.74, buon: 0.84 }[mood] ?? 1) * (1 - shut));
    if (mood === 'vui' || shut > 0.85) { c.strokeStyle = line; c.lineWidth = 15; c.beginPath(); mood === 'vui' ? c.arc(0, 18, 38, PI * 1.12, PI * 1.88) : c.arc(0, -16, 42, PI * 0.17, PI * 0.83); c.stroke(); } else {
      c.save(); c.beginPath(); c.ellipse(0, 0, 45, 56 * open, 0, 0, 7); c.clip(); c.fillStyle = '#fffdf6'; c.fillRect(-60, -80, 120, 160); c.fillStyle = 'rgba(70,40,110,.16)'; c.fillRect(-60, -80, 120, 80 - 38 * open);
      const q = c.createLinearGradient(0, -40, 0, 46); q.addColorStop(0, line); q.addColorStop(0.5, f.iris); q.addColorStop(1, f.iris2 ?? '#ffffff'); c.fillStyle = q; c.beginPath(); c.ellipse(-4, 4, 34, 44, 0, 0, 7); c.fill(); c.strokeStyle = line; c.lineWidth = 4; c.stroke();
      c.fillStyle = line; c.beginPath(); c.ellipse(-4, 2, 17, 24, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-4 - s * 12, -16, 12, 0, 7); c.fill(); c.beginPath(); c.arc(-4 + s * 12, 18, 6.5, 0, 7); c.fill(); c.restore();
      c.strokeStyle = line; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 46, 57 * open, 0, 0, 7); c.stroke(); c.lineWidth = 14; c.beginPath(); c.ellipse(0, 0, 46, 57 * open, 0, PI * 1.05, PI * 1.95); c.stroke();
      if (f.lash) { c.lineWidth = 9; c.beginPath(); c.moveTo(41, -20 * open); c.lineTo(62, -36 * open); c.moveTo(45, -5); c.lineTo(66, -13); c.stroke(); }
    }
    if (f.brow !== null && !f.one) { const [a, b] = { quyet: [-60, -94], buon: [-104, -76], ngac: [-106, -110], ha: [-104, -108], vui: [-82, -88] }[mood] ?? [-80, -86]; c.strokeStyle = f.brow ?? line; c.lineWidth = 15; c.beginPath(); c.moveTo(-28, a); c.quadraticCurveTo(6, Math.min(a, b) - 12, 38, b); c.stroke(); }
    c.restore();
  }
  if (f.mouth === 'none') return; const y = f.my ?? 278; c.strokeStyle = line; c.lineWidth = 11; c.beginPath();
  if (mood === 'ha') { c.fillStyle = '#7c2231'; c.ellipse(g, y + 12, 50, 54, 0, 0, 7); c.fill(); c.save(); c.clip(); c.fillStyle = '#f07d86'; c.beginPath(); c.ellipse(g, y + 56, 38, 30, 0, 0, 7); c.fill(); c.fillStyle = '#fffdf6'; c.fillRect(g - 34, y - 46, 68, 20); c.restore(); c.beginPath(); c.ellipse(g, y + 12, 50, 54, 0, 0, 7); c.stroke(); return; } // há miệng đớp
  if (f.mouth === 'cat') { c.moveTo(g - 36, y - 10); c.quadraticCurveTo(g - 18, y + 16, g, y - 10); c.quadraticCurveTo(g + 18, y + 16, g + 36, y - 10); c.stroke(); return; }
  if (mood === 'buon') { c.arc(g, y + 32, 34, PI * 1.22, PI * 1.78); c.stroke(); return; }
  if (mood === 'ngac') { c.fillStyle = '#7c2231'; c.ellipse(g, y + 6, 17, 23, 0, 0, 7); c.fill(); c.stroke(); return; }
  if (mood === 'thuong' && f.mouth !== 'grin') { c.arc(g, y - 26, 36, PI * 0.2, PI * 0.8); c.stroke(); return; }
  c.fillStyle = '#7c2231'; c.moveTo(g - 42, y - 14); c.quadraticCurveTo(g, y - 4, g + 42, y - 14); c.quadraticCurveTo(g + 30, y + 38, g, y + 38); c.quadraticCurveTo(g - 30, y + 38, g - 42, y - 14); c.fill(); c.stroke(); c.fillStyle = '#f07d86'; c.beginPath(); c.ellipse(g, y + 26, 18, 9, 0, 0, 7); c.fill();
}
/** Dán mặt lên đầu. on: { r:[x,y,z] } mặt cầu, { flat: rộng, z } mặt phẳng, { cyl: bán kính, h } mặt trụ. */
export class Face {
  constructor(f, on) {
    this.f = f; this.mood = 'thuong'; this.shut = 0; this.tex = drawn(FW, FH, (c) => drawFace(c, f));
    let g; if (on.flat) g = new THREE.PlaneGeometry(on.flat, on.flat * 0.75).translate(on.x ?? 0, on.y ?? 0, on.z); else if (on.cyl) { const a = on.h * (FW / FH) / on.cyl; g = new THREE.CylinderGeometry(on.cyl, on.cyl, on.h, 20, 1, true, -a / 2, a).translate(0, on.y ?? 0, on.z ?? 0); } else { const a = on.a ?? 0.88, b = on.b ?? 0.7; g = new THREE.SphereGeometry(1.012, 28, 20, PI / 2 - a, a * 2, PI / 2 - b + (on.tilt ?? 0), b * 2).scale(...on.r).translate(0, on.y ?? 0, on.z ?? 0); }
    this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); this.mesh.renderOrder = 2;
  }
  set(mood, shut = 0) { const s = Math.round(shut * 4) / 4; if (mood === this.mood && s === this.shut) return; this.mood = mood; this.shut = s; drawFace(this.tex.image.getContext('2d'), this.f, mood, s); this.tex.needsUpdate = true; }
}

/* ---------- Vải hoa văn và áo choàng ---------- */
const PAT = {
  song: (c, w, h, m) => { c.strokeStyle = m; c.lineWidth = 5; for (let y = h - 70, k = 0; y > h - 230; y -= 40, k++) for (let x = k % 2 ? -32 : 0; x < w + 64; x += 64) for (const r of [30, 19, 8]) { c.beginPath(); c.arc(x, y, r, PI, 0); c.stroke(); } },
  may: (c, w, h, m) => { c.strokeStyle = m; c.lineWidth = 6; for (let i = 0; i < 14; i++) { const x = (i * 157) % w, y = 110 + (i * 97) % (h - 220); c.beginPath(); c.arc(x, y, 20, PI, 0); c.arc(x + 38, y, 18, PI, 0.4); c.moveTo(x - 34, y); c.lineTo(x + 76, y); c.stroke(); c.beginPath(); c.arc(x + 6, y - 3, 9, 0, 5); c.stroke(); } },
  sao: (c, w, h, m) => { c.fillStyle = m; for (let i = 0; i < 60; i++) { const x = (i * 397) % w, y = (i * 211) % h, r = 3 + (i % 4) * 2.4; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * PI / 4, q = k % 2 ? r * 0.4 : r * 1.9; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); } },
  hoa: (c, w, h, m, n) => { for (let i = 0; i < 26; i++) { const x = (i * 173) % w, y = 70 + (i * 131) % (h - 130), r = 11 + (i % 3) * 4; c.fillStyle = m; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.257) * r, y + Math.sin(k * 1.257) * r, r * 0.72, 0, 7); c.fill(); } c.fillStyle = n; c.beginPath(); c.arc(x, y, r * 0.5, 0, 7); c.fill(); } },
  tho: (c, w, h, m, n) => { for (const y0 of [h - 150, h - 270]) { c.fillStyle = m; c.fillRect(0, y0, w, 90); for (let x = 0; x < w; x += 64) { c.fillStyle = n; c.beginPath(); c.moveTo(x, y0 + 45); c.lineTo(x + 32, y0 + 10); c.lineTo(x + 64, y0 + 45); c.lineTo(x + 32, y0 + 80); c.fill(); c.fillStyle = m; c.beginPath(); c.moveTo(x + 16, y0 + 45); c.lineTo(x + 32, y0 + 28); c.lineTo(x + 48, y0 + 45); c.lineTo(x + 32, y0 + 62); c.fill(); } } },
  vay: (c, w, h, m) => { c.strokeStyle = m; c.lineWidth = 6; for (let y = 40, k = 0; y < h; y += 34, k++) for (let x = k % 2 ? 0 : 30; x < w + 60; x += 60) { c.beginPath(); c.arc(x, y, 30, 0, PI); c.stroke(); } },
  la: (c, w, h, m) => { for (let i = 0; i < 40; i++) { c.save(); c.translate((i * 149) % w, (i * 83) % h); c.rotate(i * 1.3); c.fillStyle = m; c.beginPath(); c.moveTo(0, -26); c.quadraticCurveTo(18, 0, 0, 26); c.quadraticCurveTo(-18, 0, 0, -26); c.fill(); c.restore(); } },
  cham: (c, w, h, m, n) => { for (let y = 40, k = 0; y < h; y += 56, k++) for (let x = k % 2 ? 0 : 32; x < w; x += 64) { c.fillStyle = (k + x / 32) % 4 < 2 ? m : n; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); } },
  soc: (c, w, h, m) => { c.fillStyle = m; for (let x = 0; x < w; x += 128) c.fillRect(x, 0, 64, h); },
  lua: (c, w, h, m, n) => { for (const [k, q, s] of [[m, 230, 64], [n, 140, 64]]) { c.fillStyle = k; for (let x = -32; x < w + 64; x += s) { const t = q + ((x / s) % 3) * 26; c.beginPath(); c.moveTo(x - s * 0.62, h); c.quadraticCurveTo(x - s * 0.5, h - t * 0.5, x + 8, h - t); c.quadraticCurveTo(x + s * 0.6, h - t * 0.45, x + s * 0.62, h); c.fill(); } } },
  bang: (c, w, h, m) => { c.strokeStyle = m; c.lineWidth = 5; for (let i = 0; i < 18; i++) { const x = (i * 211) % w, y = 60 + (i * 127) % (h - 130), r = 20 + (i % 3) * 8; for (let k = 0; k < 6; k++) { const a = k * PI / 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.moveTo(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6); c.lineTo(x + Math.cos(a + 0.35) * r * 0.9, y + Math.sin(a + 0.35) * r * 0.9); c.stroke(); } } },
  casa: (c, w, h, m, n) => { for (let y = 0, k = 0; y < h; y += 86, k++) for (let x = k % 2 ? -64 : 0; x < w; x += 128) { if ((x / 64 + k) % 3 === 0) { c.fillStyle = n; c.fillRect(x, y, 128, 86); } c.strokeStyle = m; c.lineWidth = 9; c.strokeRect(x, y, 128, 86); c.fillStyle = m; c.beginPath(); c.arc(x + 64, y + 43, 9, 0, 7); c.fill(); } },
  banh: (c, w, h, m) => { c.strokeStyle = m; for (let i = 0; i < 14; i++) { const x = (i * 191) % w, y = 70 + (i * 113) % (h - 140), r = 18 + (i % 3) * 9; c.lineWidth = 7; c.setLineDash([r * 0.5, r * 0.29]); c.beginPath(); c.arc(x, y, r + 5, 0, 7); c.stroke(); c.setLineDash([]); c.lineWidth = 6; c.beginPath(); c.arc(x, y, r * 0.62, 0, 7); c.stroke(); } },
};
/** Vải: nền, nẹp viền, tên hoa văn, hai màu hoa văn. */
export const cloth = (bg, edge, pat, m = edge, n = bg) => drawn(1024, 512, (c, w, h) => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h); PAT[pat]?.(c, w, h, m, n); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(20,0,40,.2)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = edge; c.fillRect(0, h - 34, w, 22); c.fillRect(8, 0, 16, h); c.fillRect(w - 24, 0, 16, h);
});
const NU = 36, NV = 9, THICK = 0.024;
/** Áo choàng có độ dày, khoác từ vai, bay theo `wind`. */
export class Cape {
  constructor({ bg, edge, pat, m, n, inner, arc = PI * 1.12, top = 0.27, hem = 0.6, yTop = 0.84, yHem = 0.2, folds = 6 }) {
    this.k = { arc, top, hem, yTop, yHem, folds }; const row = NU + 1, one = row * (NV + 1), uv = new Float32Array(one * 4), out = [], inn = [], id = (l, i, j) => l * one + j * row + i, g = this.g = new THREE.BufferGeometry(); this.p = new Float32Array(one * 6);
    for (let l = 0; l < 2; l++) for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) uv.set([i / NU, j / NV], id(l, i, j) * 2);
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { out.push(id(0, i, j), id(0, i + 1, j), id(0, i + 1, j + 1), id(0, i, j), id(0, i + 1, j + 1), id(0, i, j + 1)); inn.push(id(1, i + 1, j), id(1, i, j), id(1, i + 1, j + 1), id(1, i + 1, j + 1), id(1, i, j), id(1, i, j + 1)); }
    const sew = (a, b, c, d) => inn.push(a, c, b, b, c, d); for (let i = 0; i < NU; i++) { sew(id(0, i, 0), id(0, i + 1, 0), id(1, i, 0), id(1, i + 1, 0)); sew(id(0, i + 1, NV), id(0, i, NV), id(1, i + 1, NV), id(1, i, NV)); } for (let j = 0; j < NV; j++) { sew(id(0, 0, j + 1), id(0, 0, j), id(1, 0, j + 1), id(1, 0, j)); sew(id(0, NU, j), id(0, NU, j + 1), id(1, NU, j), id(1, NU, j + 1)); }
    g.setIndex([...out, ...inn]); g.addGroup(0, out.length, 0); g.addGroup(out.length, inn.length, 1);
    const body = new THREE.Mesh(g, [toon({ v: 3, map: cloth(bg, edge, pat, m, n) }), toon({ v: 3, color: inner ?? edge })]), ink = new THREE.Mesh(g, inkMat(0.018, '#' + inkOf(bg).getHexString())); body.castShadow = body.receiveShadow = true; body.frustumCulled = ink.frustumCulled = false;
    this.group = new THREE.Group(); this.group.add(body, ink); this.draw(0, 0);
  }
  /** `wind` 0..1: chạy càng nhanh áo càng tung ra sau. */
  draw(t, wind = 0) {
    const { arc, top, hem, yTop, yHem, folds } = this.k, row = NU + 1, one = row * (NV + 1), a = this.p;
    for (let j = 0; j <= NV; j++) { const v = j / NV, f = 1 - v, wide = f ** 0.8; for (let i = 0; i <= NU; i++) { const u = i / NU, an = -arc / 2 + u * arc + PI, w = Math.sin(u * folds * TAU + t * 1.3) * 0.028 + Math.sin(u * 5 + t * 2.1) * 0.016, r = top + (hem - top) * wide + w * f * (1 + wind), s = Math.sin(an), c = Math.cos(an), bl = f * f * (0.9 + 0.25 * Math.sin(t * 9 + u * 9 + f * 4)) * wind, x = s * r, z = c * r - 0.5 * bl, y = yTop + (yHem - yTop) * f + 0.34 * bl + Math.sin(u * folds * TAU) * 0.012 * f, o = j * row + i; a.set([x, y, z], o * 3); a.set([x - s * THICK, y, z - c * THICK], (one + o) * 3); } }
    this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals();
  }
}

/* ---------- Trời ---------- */
export function skyDome({ top, mid, low, under, sun, stars = 0 }, r = 300) {
  const c = (m) => ({ value: new THREE.Color(m) });
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { a: c(top), b: c(mid), c: c(low), d: c(under ?? low), sc: c(sun?.color ?? '#000'), sd: { value: new THREE.Vector3(...(sun?.dir ?? [0, 1, 0])).normalize() }, sz: { value: sun?.size ?? 0 }, st: { value: stars }, t: { value: 0 } },
    vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 p;uniform vec3 a,b,c,d,sc,sd;uniform float sz,st,t;float h(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}
      void main(){vec3 n=normalize(p);float y=n.y;vec3 k=mix(c,b,smoothstep(0.,.26,y));k=mix(k,a,smoothstep(.2,.85,y));k=mix(k,d,smoothstep(0.,-.35,y));
      float g=acos(min(1.,max(0.,dot(n,sd))));if(sz>0.)k+=sc*(smoothstep(sz*1.06,sz*.94,g)*1.1+exp(-g*g*26.)*.5+exp(-g*3.4)*.3);
      if(st>0.){vec3 q=n*58.,o=floor(q),f=fract(q)-.5;float s=h(o);if(s>.93)k+=vec3(1.,.96,.86)*smoothstep(.34,.0,length(f-(vec3(h(o+1.),h(o+2.),h(o+3.))-.5)*.4))*st*(.5+.5*sin(t*3.+s*900.));}
      gl_FragColor=linearToOutputTexel(vec4(k,1.));}` }));
  m.renderOrder = -10; m.frustumCulled = false; return m;
}

/** Dọn hẳn một hình version 2, 3: hình khối, ảnh và vật liệu riêng. Vật liệu dùng chung giữ lại. */
export function free(root) {
  root.removeFromParent(); root.traverse((o) => { if (o.isInstancedMesh) o.dispose(); if (!o.isMesh && !o.isSprite) return; if (o.isMesh) o.geometry.dispose(); for (const m of [].concat(o.material)) { if (isShared(m)) continue; if (m.map && !m.map.userData?.shared) m.map.dispose(); m.dispose(); } });
}
