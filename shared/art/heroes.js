// Nhân vật của ba thế giới. Thiết kế gốc của dự án, dựng hoàn toàn bằng khối hình cơ bản.
import { THREE, G, mesh, put, glow } from '../stage.js';
import { CAST } from '../faces.js';
import { makeHero2 } from './heroes2.js';
import { makePiece } from './pieces.js';
import { makeAnimal, figure, eyes, smile, scarf } from '../cast.js';

const INK = '#2b2118', S = () => G.sphere(18), group = (...k) => put(new THREE.Group(), ...k);
const turn = (m, x = 0, y = 0, z = 0) => { m.rotation.set(x, y, z); return m; };
const clear = (color, opacity) => new THREE.MeshLambertMaterial({ color, transparent: true, opacity, depthWrite: false });
const ringX = (r, color, y, k, z = 0) => turn(mesh(G.torus(r), color, 0, y, z, k), Math.PI / 2);

const BUILD = {
  /* ---------- Đồ chơi ---------- */
  luclac: (o) => { // lật đật: đáy tròn nặng, không chân, lúc nào cũng tự đứng dậy
    const b = group(mesh(S(), '#d9432f', 0, 0, 0, 0.58, 0.54, 0.56), mesh(S(), '#fff1d2', 0, 0.02, 0.17, 0.4, 0.4, 0.42), ringX(0.07, '#f5b82e', -0.18, 0.555)); for (let i = 0; i < 3; i++) b.add(mesh(S(), '#f5b82e', 0, 0.2 - i * 0.16, 0.575 - Math.abs(i - 1) * 0.02, 0.045)); if (o.color) scarf(b, o.color, 0.44, 0.27, 0.36);
    const h = group(mesh(S(), '#ffe3c2', 0, 0, 0, 0.41, 0.39, 0.38), turn(mesh(new THREE.SphereGeometry(1, 18, 10, 0, 6.3, 0, 1.45), '#d9432f', 0, 0.03, -0.03, 0.45, 0.43, 0.43), -0.3), mesh(S(), '#f5b82e', 0, 0.45, -0.12, 0.09)); for (const d of [-1, 1]) h.add(mesh(S(), '#f58f7c', 0.25 * d, -0.1, 0.29, 0.07, 0.05, 0.04)); eyes(h, 0.14, 0.03, 0.35, 0.95); smile(h, -0.12, 0.37, 0.09);
    return { bodyG: b, headG: h, bodyY: 0.53, headY: 1.24, legs: false, arm: '#d9432f', armX: 0.5, armY: 0.76, gloss: true }; },
  cotket: (o) => { // rô bốt thiếc lên dây cót
    const b = group(mesh(G.box(), '#3aa0a0', 0, 0, 0, 0.72, 0.62, 0.52), mesh(G.box(), '#f4e2b8', 0, 0.02, 0.27, 0.46, 0.36, 0.03), turn(mesh(G.cyl(1, 20), '#e8792a', -0.09, 0.04, 0.29, 0.11, 0.04, 0.11), 1.57), mesh(S(), '#d9432f', 0.13, 0.1, 0.29, 0.045), mesh(S(), '#f5b82e', 0.13, -0.05, 0.29, 0.045), turn(mesh(G.cyl(1, 10), '#c9b37a', 0, 0.02, -0.36, 0.045, 0.24, 0.045), 1.57)); for (const d of [-1, 1]) b.add(mesh(G.torus(0.3), '#f5b82e', 0.13 * d, 0.02, -0.5, 0.1)); if (o.color) scarf(b, o.color, 0.33, 0.27, 0.31);
    const h = group(mesh(G.box(), '#57bcb8', 0, 0, 0, 0.74, 0.54, 0.54), mesh(G.box(), '#f4e2b8', 0, 0, 0.28, 0.6, 0.38, 0.03), mesh(G.cyl(1, 8), '#c9b37a', 0, 0.38, 0, 0.03, 0.26, 0.03), mesh(S(), glow('#ff6a4d'), 0, 0.54, 0, 0.085), mesh(G.box(), INK, 0, -0.11, 0.3, 0.24, 0.035, 0.02)); for (const d of [-1, 1]) h.add(turn(mesh(G.cyl(1, 14), '#e8792a', 0.41 * d, 0, 0, 0.13, 0.09, 0.13), 0, 0, 1.57)); eyes(h, 0.16, 0.06, 0.3, 1.05);
    return { bodyG: b, headG: h, headY: 1.17, arm: '#c9b37a', foot: '#2c6f78', armX: 0.46, gloss: true }; },
  va: (o) => { // voi vải khâu từ nhiều mảnh
    const b = group(mesh(S(), '#8aa9d6', 0, 0, 0, 0.45, 0.42, 0.4), mesh(S(), '#f6d6a8', 0, -0.03, 0.12, 0.33, 0.33, 0.31), turn(mesh(G.box(), '#e2725b', 0.26, 0.1, 0.29, 0.2, 0.2, 0.03), 0, 0.7, 0.2)); for (let i = 0; i < 4; i++) b.add(mesh(G.box(), '#fff8e7', 0, 0.16 - i * 0.12, 0.435 - Math.abs(i - 1.4) * 0.025, 0.09, 0.02, 0.02)); if (o.color) scarf(b, o.color);
    const h = group(mesh(S(), '#8aa9d6', 0, 0, 0, 0.44, 0.42, 0.4)); for (const d of [-1, 1]) h.add(turn(mesh(S(), d < 0 ? '#e2725b' : '#f5b82e', 0.52 * d, 0.05, -0.06, 0.29, 0.33, 0.07), 0, -0.35 * d), turn(mesh(S(), '#fff1d2', 0.52 * d, 0.05, 0, 0.19, 0.22, 0.05), 0, -0.35 * d)); for (let i = 0; i < 6; i++) h.add(mesh(S(), i % 2 ? '#a9c2e6' : '#8aa9d6', 0, -0.09 - i * 0.075, 0.42 + Math.sin(i * 0.55) * 0.13, 0.125 - i * 0.009)); eyes(h, 0.18, 0.09, 0.35);
    return { bodyG: b, headG: h, arm: '#e2725b', foot: '#6d8cbd' }; },
  chip: (o) => { // vịt nhựa thả bồn tắm
    const b = group(mesh(S(), '#ffd23f', 0, 0, 0, 0.5, 0.38, 0.52), turn(mesh(G.cone(12), '#ffd23f', 0, 0.2, -0.5, 0.2, 0.4, 0.13), -0.9), turn(mesh(G.torus(0.13), '#4cb3e0', 0, -0.12, 0, 0.55, 0.57, 0.8), 1.57)); for (const d of [-1, 1]) b.add(turn(mesh(S(), '#f5b82e', 0.45 * d, 0.06, -0.06, 0.11, 0.2, 0.3), 0.4)); if (o.color) scarf(b, o.color, 0.32, 0.25, 0.34);
    const h = group(mesh(S(), '#ffd23f', 0, 0, 0, 0.42, 0.4, 0.4), mesh(S(), '#f07b2a', 0, -0.07, 0.44, 0.19, 0.05, 0.17), mesh(S(), '#d9621c', 0, -0.13, 0.41, 0.14, 0.035, 0.13)); for (let i = 0; i < 3; i++) h.add(turn(mesh(G.cone(8), '#f5b82e', (i - 1) * 0.08, 0.44, -0.04, 0.045, 0.2, 0.045), 0, 0, (1 - i) * 0.5)); eyes(h, 0.17, 0.09, 0.35, 1.05);
    return { bodyG: b, headG: h, headY: 1.08, arms: false, foot: '#f07b2a', gloss: true }; },
  vu: (o) => { // con quay gỗ, đứng bằng mũi nhọn
    const b = group(turn(mesh(G.cone(24), '#c98a4b', 0, -0.2, 0, 0.5, 0.6, 0.5), Math.PI), mesh(G.cyl(0.92, 24), '#7a4fb8', 0, 0.17, 0, 0.53, 0.16, 0.53), ringX(0.06, '#f5b82e', 0.02, 0.44), ringX(0.06, '#2fa36b', -0.14, 0.31), mesh(S(), '#d9d2c0', 0, -0.48, 0, 0.06, 0.09, 0.06)); if (o.color) scarf(b, o.color, 0.3, 0.29, 0.4);
    const h = group(mesh(S(), '#e6b377', 0, 0, 0, 0.44, 0.38, 0.41), mesh(G.cyl(0.9, 24), '#7a4fb8', 0, 0.29, 0, 0.33, 0.12, 0.33), mesh(G.cyl(0.7, 12), '#c98a4b', 0, 0.5, 0, 0.075, 0.34, 0.075), mesh(S(), '#d9432f', 0, 0.68, 0, 0.1)); eyes(h, 0.16, 0.02, 0.37, 1.1); smile(h, -0.15, 0.38, 0.09);
    return { bodyG: b, headG: h, bodyY: 0.55, headY: 1.13, legs: false, arm: '#e6b377', armX: 0.55, armY: 0.76, float: true, gloss: true }; },
  coc: (o) => { // chồng khối gỗ xếp lệch
    const b = group(turn(mesh(G.box(), '#3f8fd0', 0, -0.06, 0, 0.72, 0.52, 0.6), 0, 0.14), turn(mesh(G.box(), '#fff1d2', 0.045, -0.05, 0.3, 0.38, 0.34, 0.03), 0, 0.14), turn(mesh(G.cone(3), '#d9432f', 0.05, -0.07, 0.32, 0.12, 0.2, 0.03), 0, 0.14)); if (o.color) scarf(b, o.color, 0.27, 0.27, 0.36);
    const h = group(turn(mesh(G.box(), '#ffcf4a', 0, 0, 0, 0.66, 0.56, 0.58), 0, -0.1), turn(mesh(G.cone(4), '#d9432f', 0, 0.47, 0, 0.5, 0.38, 0.5), 0, 0.68), mesh(G.box(), '#a8321f', 0.17, 0.53, -0.08, 0.1, 0.26, 0.1)); eyes(h, 0.15, 0.03, 0.31, 1.1); smile(h, -0.13, 0.31, 0.1);
    return { bodyG: b, headG: h, headY: 1.09, arm: '#5fae57', foot: '#d9432f', armX: 0.46 }; },
  len: (o) => { // cuộn len cắm hai que đan
    const wrap = (g, r, c) => { for (let i = 0; i < 6; i++) g.add(turn(mesh(G.torus(0.07), c[i % c.length], 0, 0, 0, r), i * 0.9, i * 1.3, i * 0.4)); };
    const b = group(mesh(S(), '#ef7f9d', 0, 0, 0, 0.41, 0.38, 0.38)); wrap(b, 0.385, ['#f6a3b8', '#d9607f']); if (o.color) scarf(b, o.color);
    const h = group(mesh(S(), '#ef7f9d', 0, 0, 0, 0.45, 0.43, 0.42)); wrap(h, 0.425, ['#f6a3b8', '#d9607f', '#ffc4d2']); h.add(mesh(S(), '#fff1ea', 0, -0.03, 0.2, 0.32, 0.28, 0.27)); for (const d of [-1, 1]) h.add(turn(mesh(G.cyl(1, 8), '#c98a4b', 0.27 * d, 0.5, -0.12, 0.03, 0.72, 0.03), 0, 0, -0.45 * d), mesh(S(), '#4cb3e0', 0.43 * d, 0.84, -0.12, 0.075)); eyes(h, 0.14, 0.01, 0.44); smile(h, -0.13, 0.45, 0.08);
    return { bodyG: b, headG: h, arm: '#d9607f', foot: '#d9607f' }; },
  tutu: (o) => { // đầu tàu gỗ kéo dây
    const b = group(mesh(G.box(), '#2fa36b', 0, 0.02, -0.08, 0.66, 0.46, 0.72), mesh(G.box(), '#d9432f', 0, -0.2, 0.3, 0.72, 0.12, 0.2)); for (const x of [-1, 1]) for (const z of [-0.28, 0.2]) b.add(turn(mesh(G.cyl(1, 18), '#f5b82e', 0.37 * x, -0.28, z, 0.2, 0.1, 0.2), 0, 0, 1.57), turn(mesh(G.cyl(1, 12), '#a8321f', 0.41 * x, -0.28, z, 0.08, 0.08, 0.08), 0, 0, 1.57)); if (o.color) scarf(b, o.color, 0.28, 0.27, 0.36);
    const h = group(turn(mesh(G.cyl(1, 24), '#3cbf80', 0, 0, 0, 0.41, 0.68, 0.41), 1.57), turn(mesh(G.cyl(1, 24), '#fff1d2', 0, 0, 0.35, 0.34, 0.04, 0.34), 1.57), mesh(G.cyl(1.35, 16), '#d9432f', 0, 0.53, 0.12, 0.11, 0.3, 0.11), mesh(S(), '#ffffff', 0.05, 0.8, 0.06, 0.12), mesh(S(), '#ffffff', 0.17, 0.95, -0.04, 0.09), mesh(S(), '#f5b82e', 0, 0.42, -0.2, 0.1)); eyes(h, 0.14, 0.05, 0.37, 1.05); smile(h, -0.11, 0.38, 0.1);
    return { bodyG: b, headG: h, headY: 1.13, legs: false, arm: '#c98a4b', armX: 0.42 }; },

  /* ---------- Vũ trụ kẹo màu ---------- */
  bip: (o) => { // một mắt, râu phát tín hiệu
    const b = group(mesh(S(), '#58d6b4', 0, 0, 0, 0.44, 0.42, 0.4), mesh(S(), '#c9fff0', 0, -0.04, 0.13, 0.3, 0.3, 0.3)); if (o.color) scarf(b, o.color);
    const h = group(mesh(S(), '#58d6b4', 0, 0, 0, 0.45, 0.42, 0.41), turn(mesh(G.cyl(1, 8), '#2f9f86', 0.05, 0.52, -0.05, 0.028, 0.34, 0.028), 0, 0, -0.25), mesh(S(), glow('#ffe36b'), 0.1, 0.72, -0.05, 0.1)); for (const [x, y] of [[-0.3, 0.24], [0.33, 0.18], [-0.36, -0.06]]) h.add(mesh(S(), '#2f9f86', x, y, 0.2, 0.05)); eyes(h, 0, 0.05, 0.34, 2); smile(h, -0.22, 0.37, 0.1);
    return { bodyG: b, headG: h, arm: '#3fbd9d', foot: '#2f9f86', gloss: true }; },
  tam: (o) => { // sứa không gian nhiều xúc tu
    const b = group(mesh(S(), '#a86be0', 0, 0.12, 0, 0.35, 0.26, 0.33)); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; for (let k = 0; k < 4; k++) b.add(mesh(S(), k === 3 ? '#ffb3ec' : '#9355d1', Math.sin(a) * (0.23 + k * 0.05), -0.04 - k * 0.105, Math.cos(a) * (0.23 + k * 0.05), 0.095 - k * 0.013)); } if (o.color) scarf(b, o.color, 0.3, 0.27, 0.34);
    const h = group(mesh(S(), '#b97cf0', 0, 0.03, 0, 0.52, 0.46, 0.5), ringX(0.12, '#ffb3ec', -0.15, 0.46)); for (const [x, y, z] of [[-0.24, 0.37, 0.18], [0.12, 0.44, 0.1], [0.34, 0.25, 0.2], [-0.05, 0.4, -0.25]]) h.add(mesh(S(), '#ffe0f8', x, y, z, 0.07, 0.05, 0.07)); eyes(h, 0.18, 0.02, 0.46, 1.1); smile(h, -0.09, 0.485, 0.06);
    return { bodyG: b, headG: h, headY: 1.17, legs: false, arm: '#9355d1', float: true, gloss: true }; },
  vanh: (o) => { // hành tinh nhỏ đeo vành đai
    const b = group(mesh(S(), '#ff9d6b', 0, 0, 0, 0.35, 0.34, 0.32), mesh(S(), '#ffe0c4', 0, -0.03, 0.1, 0.26, 0.27, 0.25)); if (o.color) scarf(b, o.color);
    const h = group(mesh(S(), '#ffb380', 0, 0, 0, 0.47, 0.46, 0.45)); for (const [y, r, c] of [[-0.3, 0.36, '#ffd0a3']]) h.add(ringX(0.1, c, y, r)); h.add(turn(mesh(G.torus(0.09), '#6fd0ff', 0, 0.27, -0.04, 0.64, 0.64, 0.5), 1.66, 0.12), turn(mesh(G.torus(0.05), '#ffe36b', 0, 0.27, -0.04, 0.77, 0.77, 0.5), 1.66, 0.12)); eyes(h, 0.16, -0.05, 0.42, 1); smile(h, -0.23, 0.4, 0.08);
    return { bodyG: b, headG: h, headY: 1.17, arm: '#ff8d5c', foot: '#6fd0ff', gloss: true }; },
  trang: (o) => { // trăng khuyết đội mũ ngủ
    const b = group(mesh(S(), '#4b62c9', 0, 0, 0, 0.4, 0.38, 0.36)); for (const [x, y, z] of [[0.2, 0.12, 0.29], [-0.18, 0, 0.32], [0.08, -0.16, 0.34]]) b.add(mesh(G.ico(0), '#ffe36b', x, y, z, 0.055)); if (o.color) scarf(b, o.color);
    const sh = new THREE.Shape(); sh.absarc(0, 0, 0.5, 0.95, 5.33, false); sh.absarc(0.27, 0, 0.42, 4.5, 1.78, true); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.1, bevelSegments: 5, curveSegments: 26 }); g.translate(0, 0, -0.1);
    const h = group(mesh(g, '#ffe27a', 0.08, 0.02, 0), turn(mesh(G.cone(14), '#ff7fa8', 0.02, 0.56, -0.02, 0.27, 0.5, 0.25), 0, 0, 0.5), turn(mesh(G.torus(0.2), '#fff1f6', 0.1, 0.37, 0, 0.23), 1.57, 0.45), mesh(S(), '#fff1f6', -0.14, 0.79, -0.02, 0.085), mesh(S(), '#ffb3a0', -0.32, -0.12, 0.2, 0.06, 0.05, 0.03)); eyes(h, 0, 0.06, 0.2, 1.15); h.children.slice(-2).forEach((m) => { m.position.x -= 0.24; }); h.add(turn(mesh(new THREE.TorusGeometry(0.075, 0.022, 6, 12, Math.PI), INK, -0.2, -0.13, 0.21), 0, 0, Math.PI));
    return { bodyG: b, headG: h, headY: 1.2, arm: '#6d82e0', foot: '#2f3f94' }; },
  may: (o) => { // tinh vân bông xốp
    const puff = (g, l) => l.forEach(([x, y, z, r, c]) => g.add(mesh(S(), c, x, y, z, r))); const b = group(); puff(b, [[0, 0, 0, 0.35, '#ff9fd0'], [-0.24, -0.06, 0.05, 0.22, '#8fd6ff'], [0.25, -0.04, 0.04, 0.22, '#c6a4ff'], [0, -0.12, 0.2, 0.22, '#ffc6e4']]); if (o.color) scarf(b, o.color);
    const h = group(); puff(h, [[0, 0, 0.03, 0.4, '#ffb3dc'], [-0.33, 0.1, -0.04, 0.24, '#8fd6ff'], [0.34, 0.08, -0.04, 0.24, '#c6a4ff'], [-0.17, 0.34, -0.03, 0.24, '#c6a4ff'], [0.19, 0.34, -0.03, 0.25, '#8fd6ff'], [0, 0.45, -0.1, 0.2, '#ffd9ee'], [0.05, 0, -0.3, 0.3, '#8fd6ff']]); for (const [x, y] of [[-0.38, 0.42], [0.45, 0.4], [0.5, -0.12]]) h.add(mesh(G.ico(0), glow('#fff6b0'), x, y, 0.12, 0.05)); for (const d of [-1, 1]) h.add(mesh(S(), '#ff7fb5', 0.25 * d, -0.13, 0.33, 0.06, 0.04, 0.03)); eyes(h, 0.15, 0.02, 0.4, 1.05); smile(h, -0.13, 0.41, 0.07);
    return { bodyG: b, headG: h, arm: '#8fd6ff', foot: '#a884f0' }; },
  thach: (o) => { // tinh thể mọc gai
    const b = group(mesh(G.ico(1), '#35b8e8', 0, 0, 0, 0.42, 0.42, 0.38), mesh(G.ico(0), '#a6ecff', 0, -0.02, 0.24, 0.2, 0.24, 0.16)); if (o.color) scarf(b, o.color);
    const h = group(mesh(G.ico(1), '#4fcbf5', 0, 0, 0, 0.46, 0.43, 0.42)); for (const [x, z, a, l, c] of [[0, -0.02, 0, 0.62, '#a6ecff'], [-0.24, -0.04, 0.45, 0.46, '#35b8e8'], [0.24, -0.04, -0.45, 0.46, '#35b8e8'], [-0.38, -0.08, 1, 0.34, '#7fe0ff'], [0.38, -0.08, -1, 0.34, '#7fe0ff']]) h.add(turn(mesh(G.cone(5), c, x, 0.42 - Math.abs(x) * 0.5, z, 0.13, l, 0.13), 0, 0, a)); eyes(h, 0.16, 0.02, 0.38, 1.1); smile(h, -0.15, 0.38, 0.08);
    return { bodyG: b, headG: h, arm: '#7fe0ff', foot: '#1f86b5', gloss: true }; },
  choi: (o) => { // sao chổi, tóc là đuôi lửa
    const b = group(mesh(S(), '#ff6f59', 0, 0, 0, 0.36, 0.36, 0.33), mesh(S(), '#ffd9a0', 0, -0.02, 0.1, 0.26, 0.28, 0.26), turn(mesh(G.cone(12), '#ffb347', 0, -0.36, -0.12, 0.24, 0.42, 0.22), 2.8)); if (o.color) scarf(b, o.color);
    const h = group(mesh(S(), '#ff7d5e', 0, 0, 0, 0.44, 0.42, 0.41)); [['#ffd84d', 0, 0.28, 0.95, 0.3], ['#ff9d3c', -0.23, 0.2, 0.74, 0.24], ['#ff9d3c', 0.23, 0.2, 0.74, 0.24], ['#ff5f6d', 0, 0.02, 0.8, 0.27]].forEach(([c, x, y, l, r]) => h.add(turn(mesh(G.cone(12), c, x, y + 0.13, -0.42 - l * 0.13, r, l, r * 0.8), -1.05, 0, -x * 0.7))); eyes(h, 0.17, 0.05, 0.37, 1.1); smile(h, -0.14, 0.4, 0.1);
    return { bodyG: b, headG: h, legs: false, arm: '#ff9d3c', armX: 0.4, float: true }; },
  phi: (o) => { // nhà du hành tí hon trong bầu kính
    const b = group(mesh(S(), '#f4f1ff', 0, 0, 0, 0.42, 0.4, 0.37), mesh(G.box(), '#7a6ff0', 0, 0.02, -0.38, 0.46, 0.46, 0.2), mesh(G.box(), '#d5cfff', 0, -0.03, 0.35, 0.32, 0.22, 0.06), mesh(S(), '#ff7fa8', -0.08, -0.02, 0.39, 0.035), mesh(S(), '#ffe36b', 0.02, -0.02, 0.39, 0.035), mesh(S(), '#58d6b4', 0.11, -0.02, 0.385, 0.035)); if (o.color) scarf(b, o.color);
    const h = group(mesh(S(), '#ff9ac0', 0, -0.06, 0, 0.31, 0.29, 0.28), ringX(0.14, '#7a6ff0', -0.34, 0.3), mesh(S(), clear('#cfeaff', 0.32), 0, 0, 0, 0.5, 0.48, 0.48), mesh(S(), clear('#ffffff', 0.75), -0.22, 0.24, 0.32, 0.09, 0.06, 0.04)); for (const d of [-1, 1]) h.add(turn(mesh(G.cone(10), '#ff7fa8', 0.15 * d, 0.24, 0, 0.075, 0.2, 0.06), 0, 0, -0.3 * d)); eyes(h, 0.12, -0.03, 0.25, 0.9); smile(h, -0.16, 0.265, 0.07);
    return { bodyG: b, headG: h, headY: 1.2, arm: '#d5cfff', foot: '#7a6ff0', gloss: true }; },
};

export { WORLDS, HEROES } from '../roster.js';
/** Tạo nhân vật bất kỳ, cùng bộ khung xương nên game nào cũng dùng được. `o.v` là version hình 1, 2, 3; 4 là bộ quân cờ. */
export function makeHero(id, o = {}) { return o.v === 4 ? makePiece(id, o) : o.v > 1 ? makeHero2(id, o) : CAST[id] ? makeAnimal(id, o) : figure({ ...BUILD[id](o), color: o.color, label: o.label }); }
