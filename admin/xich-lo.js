// Mục Xích Lô trong trang admin: xe, đường đua, món đồ. Mỗi thứ ba version, chụp nhiều góc. `so` là các góc hiện khi so sánh ba version.
import { THREE } from '/shared/stage.js';
import { XE, makeXe } from '/shared/art/xe.js';
import { DO_DUA, makeDoDua } from '/shared/art/do-dua.js';
import { LOOK, buildDuong, lightDuong } from '/shared/art/duong.js';
import { DUONG } from '/games/xich-lo/duong.js';
import { makeHero } from '/shared/art/heroes.js';
import { atDetail } from '/shared/art/ve.js';

const COL = { tre: '#e23d28', cot: '#1f7fd1', keo: '#9a4fd0' }, SHOT = { pho: [0.965, 0.225], phong: [0.27, 0.66], keo: [0.945, 0.36] };
export const KINDS = {
  xe: { label: 'Ba kiểu xích lô', note: 'Chạy như nhau, chỉ khác hình. Màu xe là màu người chơi. Thùng trước chở món đồ vừa nhặt.', cams: ['Trước', 'Sau'], move: ['Cho chạy', 'Đứng yên'], list: XE.map((x) => ({ ...x, one: true })) },
  duong: { label: 'Đường đua', sets: [{ set: 'vn', label: 'Đường đua khắp Việt Nam', note: 'Bấm vào hình để xem lớn, rồi bấm "Chạy thử một vòng" để ngồi sau xe.' }, { set: 'goc', label: 'Ba đường của ba thế giới', note: 'Ba đường làm đợt đầu.' }], cams: ['Toàn cảnh', 'Trên đường', 'Trên đường'], so: [0, 1], wide: true, move: ['Chạy thử một vòng', 'Nhìn từ trên'], list: DUONG.map((d) => ({ ...d, one: true, set: d.set ?? 'goc', type: `Mức ${d.level.toLowerCase()}` })) },
  do: { label: 'Giỏ quà và bảy món đồ', note: 'Dùng chung cho mọi đường đua.', cams: [''], list: DO_DUA.map((d) => ({ ...d, one: true })) },
};
/** Xe kèm người đạp và một món đồ trong thùng. */
export function rig(x, color, v, item = x.item) { const o = makeXe(x.id, { color, v }), h = atDetail(v, () => makeHero(x.rider, { color, v: 4 }), [0, 0.06, 0.02, 0]), d = makeDoDua(item, { still: true, v }); h.pose(0.01, { sit: true }); o.seat.add(h); d.scale.setScalar(0.6); o.gio.add(d); return { o, pose(dt, t, p) { o.pose(dt, p); h.pose(dt, { sit: true }); d.tick(t); } }; }

/** Cảnh chụp. aim(a, i): i là số thứ tự góc chụp, bỏ trống khi xoay xem. */
export function studio(kind, it, v, { scene, hemi, key, cam, small }) {
  if (kind === 'xe') { small(); const r = rig(it, COL[it.id], v); scene.add(r.o); return { w: 600, h: 540, root: r.o, tick: (dt, t, run) => r.pose(dt, t, { speed: run ? 1 : 0, steer: run ? Math.sin(t * 1.1) * 0.8 : 0, boost: run && t % 6 > 4.4 ? 1 : 0 }), aim: (a, i) => { const q = i === undefined ? a + 0.3 : [0.68, 3.75][i]; cam.position.set(Math.sin(q) * 7.6, 3.5, Math.cos(q) * 7.6); cam.lookAt(0, 1.15, 0); } }; }
  if (kind === 'do') { small(); const o = makeDoDua(it.id, { v }); scene.add(o); const cy = it.id === 'bun' ? 0.25 : it.id === 'dieu' ? 0.62 : 0.72, d = { bun: 5, non: 5.4, dieu: 6 }[it.id] ?? 4.5; o.position.y = it.id === 'dieu' ? 0.75 : 0.08; return { w: 600, h: 540, root: o, tick: (dt, t) => o.tick(t), aim: (a, i) => { const q = i === undefined ? a : 0.3; cam.position.set(Math.sin(q) * d, cy + d * 0.3, Math.cos(q) * d); cam.lookAt(0, cy + (it.id === 'dieu' ? 0.5 : 0), 0); } }; }
  key.shadow.mapSize.set(4096, 4096); Object.assign(key.shadow.camera, { left: -118, right: 118, top: 118, bottom: -118, near: 1, far: 340 }); key.shadow.normalBias = 0.12; key.shadow.radius = 2;
  const w = buildDuong(it.id, scene, v), T = w.track, L = LOOK[it.id].cam; lightDuong(it.id, { scene, sun: key, hemi }); let ride = null, on = false, d = 0;
  const place = (r, dd, off, dt, t) => { const p = T.point(dd, off), s = Math.max(-1, Math.min(1, p.k * 13)); r.o.position.set(p.x, p.y, p.z); r.o.rotation.set(-Math.atan(p.up), p.ry, p.bank); r.pose(dt, t, { speed: 1, steer: s }); };
  return { w: 960, h: 540, root: w.root, tick: (dt, t, run) => { w.update(dt, t); on = run; if (!run) { ride?.forEach((r) => { r.o.visible = false; }); d = 0; return; } ride ??= [0, 1, 2].map((i) => { const me = XE.findIndex((x) => x.world === it.world), r = rig(XE[(me + i) % 3], ['#e23d28', '#1f7fd1', '#f0a800'][i], v); w.root.add(r.o); return r; }); d += dt * 21; ride.forEach((r, i) => { r.o.visible = true; place(r, d + [0, 9, 16][i] + Math.sin(t * 0.4 + i * 2) * [0, 3, 4][i], [0, -2.6, 2.4][i] + Math.sin(t * 0.7 + i) * 0.9, dt, t); }); },
    aim: (a, i) => { cam.near = 0.4; cam.far = 1000; if (i || on) { const q = i ? (SHOT[it.id] ?? it.shot)[i - 1] * T.len : d, p = T.point(q - 8, 0, 4.2), l = T.point(q + 9, 0, 1.3); l.y = (l.y + p.y - 2.9) / 2; cam.fov = 60; cam.position.set(p.x, p.y, p.z); cam.lookAt(l.x, l.y, l.z); } else { const q = L[5] ? Math.sin(a) * L[5] : a; cam.fov = 38; cam.position.set(L[2] + Math.sin(q) * L[0], L[1], L[4] + Math.cos(q) * L[0]); cam.lookAt(L[2], L[3], L[4]); } } };
}
