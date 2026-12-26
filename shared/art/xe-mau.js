// Xe mẫu trong tờ hướng dẫn lái kiểu võ (docs/14-van-dong.md): chạy theo từng bước của bạn mẫu, cua đúng khúc cua có thật của đường. Trang duyệt và game dùng chung.
import { THREE, Puffs } from '../stage.js';
import { makeXe } from './xe.js';
import { makeHero } from './heroes.js';
import { makeDoDua } from './do-dua.js';
import { atDetail } from './ve.js';
import { chuLon } from './bang-tay-du.js';

const em = (u) => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };
/** duong: đường đua (có at, point, len). loai: kiểu xích lô, nguoi: nhân vật ngồi lái. */
export function makeXeMau({ duong: P, loai, nguoi, color, v }) {
  const root = new THREE.Group(), xe = makeXe(loai, { color, v }), h = atDetail(v, () => makeHero(nguoi, { color, v: 4 }), [0, 0.06, 0.02, 0]), gio = makeDoDua('mit', { still: true, v }), fire = new Puffs(260), mit = makeDoDua('mit', { v }); h.pose(0.01, { sit: true }); xe.seat.add(h); gio.scale.setScalar(0.6); xe.gio.add(gio);
  fire.material = new THREE.MeshBasicMaterial({ color: '#fff' }); mit.visible = false; root.add(xe, fire, mit);
  // tìm khúc cua trái và cua phải rõ nhất, dài đủ một bước
  const DAI = 30, tim = (dau) => { let best = 0, at = 0; for (let d = 0; d < P.len; d += 2) { let q = 0; for (let i = 0; i <= DAI; i += 2) q += P.at(d + i).k * dau; if (q > best) { best = q; at = d; } } return at; }, trai = tim(-1), phai = tim(1); let d = 0, off = 0, yaw = 0, ch = '', V = 0;
  return { root,
    cam(c) { c.near = 0.4; c.far = 1000; const p = P.point(d - 8.2, off * 0.9, 4.1), l = P.point(d + 0.6, off * 0.9, 1.0); c.fov = 72; c.position.set(p.x, p.y, p.z); c.lookAt(l.x, l.y, l.z); },
    over(c, o) { if (ch) chuLon(c, ch, { x: o.x + o.w / 2, y: o.y + 66, size: ch.length > 1 ? 62 : 74, loai: ch.length > 1 ? 'dau' : 'dem' }); },
    /** q: { b: bước đang làm, u: giây trong bước }. */
    tick(dt, t, { b, u }) {
      const K = b.viec, steer = K === 'trai' ? -1 : K === 'phai' || K === 'drift' ? 1 : 0; ch = K === 'cho' ? String(3 - Math.min(2, Math.floor(u / 0.8))) : K === 'di' && u < 0.9 ? 'ĐI!' : ''; V = K === 'cho' ? 0 : K === 'di' ? 15 * em(u / 0.7) : 12.5; const q = { cho: 2, di: 2, trai, phai, drift: phai, do: 24 }[K]; d = K === 'di' ? q + 15 * Math.max(0, u - 0.35) : q + V * u; off = steer * 1.9 * em(u / 1.4); yaw += ((K === 'drift' ? 0.5 : steer * 0.16) - yaw) * (1 - Math.exp(-7 * dt));
      const p = P.point(d, off); xe.position.set(p.x, p.y, p.z); xe.rotation.set(-Math.atan(p.up), p.ry - yaw, p.bank); xe.pose(dt, { speed: V / 15, steer, drift: K === 'drift' ? 1 : 0, boost: K === 'di' && u > 0.3 ? 1 : 0 }); h.pose(dt, { sit: true }); gio.tick(t); xe.gio.visible = !(K === 'do' && u > 0.45);
      if (K === 'drift' || (K === 'di' && u > 0.3)) for (let i = 0; i < 2; i++) { const s = i ? 0.5 : -0.5, y = p.ry - yaw, bx = p.x - Math.sin(y) * 1.4 - Math.cos(y) * s, bz = p.z - Math.cos(y) * 1.4 + Math.sin(y) * s, vx = Math.sin(p.ry) * V * 0.5, vz = Math.cos(p.ry) * V * 0.5, R = () => Math.random() * 5 - 2.5; fire.one(bx, p.y + 0.2, bz, vx + R(), 1.5 + Math.random() * 3, vz + R(), K === 'di' ? ['#ffde59', '#ff9a2e'][i] : ['#ffd23f', '#4fb8ff', '#ff5fa8'][Math.floor(u * 1.4) % 3], 0.13, 0.4, 12); } fire.update(dt);
      mit.visible = K === 'do' && u > 0.45; if (mit.visible) { const g = u - 0.45, z = P.point(d + 1.6 + g * 11, off, 0.6 + Math.abs(Math.sin(g * 7)) * 0.5); mit.position.set(z.x, z.y, z.z); mit.rotation.set(g * 12, z.ry, 0, 'YXZ'); }
    } };
}
