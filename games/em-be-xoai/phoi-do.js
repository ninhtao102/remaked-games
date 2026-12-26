// Màn phối đồ của Baby Mango: mỗi bạn tự chọn mũ, áo, đồ đeo, đồ cầm của thầy trò Đường Tăng.
import { THREE } from '../../shared/stage.js';
import { DO } from '../../shared/art/trang-phuc.js';
import { manPhoiDo } from '../../shared/art/bang-tay-du.js';
import { ART } from '../../shared/who.js';
import { sfx, voice } from '../../shared/audio.js';
import { CAU, noi } from '../../shared/doc.js';

const O = ['dau', 'than', 'deo', 'cam'], KEY = 'bm.do', con = (k) => DO.filter((d) => d.cho === k && !ART.off.includes('phuc:' + d.id));
/** Các món chọn được ở từng chỗ, null là đồ gốc. Món tắt trong admin thì không có. */
export const MON = Object.fromEntries(O.map((k) => [k, [null, ...con(k).map((d) => d.bo)]]));
const TEN = Object.fromEntries(DO.map((d) => [d.id, d.name])), loc = (bo) => Object.fromEntries(O.map((k) => [k, MON[k].includes(bo?.[k] ?? null) ? bo?.[k] ?? null : null]));
export const boBua = (rnd = Math.random) => Object.fromEntries(O.map((k) => { const l = MON[k].length > 1 ? MON[k].slice(1) : MON[k]; return [k, l[Math.floor(rnd() * l.length)]]; }));
/** Nguyên bộ theo chỗ ngồi, dùng khi bạn đó chưa phối lần nào. */
export const boDau = (i) => { const b = ['nk', 'dt', 'bg', 'st'][i]; return loc({ dau: b, than: b, deo: b, cam: b }); };
const nho = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };
export const boCu = (key) => { const b = nho()[key]; return b ? loc(b) : null; };
function ghi(key, bo) { const l = Object.entries({ ...nho(), [key]: undefined }).filter(([, b]) => b).slice(-11); l.push([key, bo]); try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(l))); } catch { /* bộ nhớ đầy thì thôi */ } }

/** Mở màn phối đồ. `M.veGhe(i)` dựng lại nhân vật của ghế i theo `bo` mới. Xong hết thì trả về. */
export function phoiDo(M) {
  const { stage, khung, nen, ghe, input } = M, { scene, camera: cam } = stage, hop = new THREE.Group(), den = new THREE.DirectionalLight('#fff4de', 0.7); den.position.set(-4, 5, 12); hop.position.z = 3; scene.add(hop, den); M.sang('dung');
  const S = ghe.map((g) => ({ o: 0, xong: g.may ? 0.6 + Math.random() * 1.2 : 0, da: false, nay: 0, vui: 0 })), dat = (i) => { const h = ghe[i].h; h.position.set((i - 1.5) * 2.56, 0, 0); h.rotation.set(0, 0, 0); hop.add(h); }; ghe.forEach((_, i) => dat(i));
  const doi = (i, bo) => { ghe[i].bo = bo; M.veGhe(i); dat(i); S[i].nay = 1; }, ten = (bo) => O.map((k) => (bo[k] ? TEN[`${k}-${bo[k]}`] : 'Đồ gốc')); let t = 0, het = 0, xongHet; noi(ghe.some((g) => g.p.vd) ? CAU.phoiVd : CAU.phoi, { cho: 0.6 });
  const chot = (i) => { const s = S[i], g = ghe[i]; s.da = true; s.vui = 1.6; s.nay = 1; const x = (i - 1.5) * 0.5; sfx('ok', { x }); voice(g.id, { x, vol: 0.7 }); if (!g.may && !g.p.vd) { ghi(g.p.key, g.bo); input.buzz(g.p, 60, { fx: 'point', text: 'Đẹp quá!' }); } };
  khung.dat((c) => manPhoiDo(c, { t, nguoi: ghe.some((g) => g.p.vd), ds: ghe.map((g, i) => ({ ten: g.ten, mon: ten(g.bo), o: S[i].o, xong: S[i].da })) }));
  M.man = {
    tick(dt) {
      t += dt; nen.tick(dt, t); ghe.forEach((g, i) => {
        const s = S[i], p = g.p, x = (i - 1.5) * 0.5; s.nay = Math.max(0, s.nay - dt * 3.2); s.vui = Math.max(0, s.vui - dt); const q = 1 - Math.sin(s.nay * Math.PI) * 0.12; g.h.scale.set(2 - q, q, 2 - q); g.h.pose(dt, { cheer: s.vui > 0 });
        /* bạn chơi bằng vận động cũng tự phối được; đứng yên 14 giây thì máy chốt luôn bộ đang mặc */ if (p.vd && p.online) { s.yen = p.nav || p.aHit ? 0 : (s.yen ?? 0) + dt; if (!s.da && s.yen > 14) { chot(i); return; } }
        if (g.may || p.online === false) { if (!s.da && (s.xong = (s.xong || 2) - dt) <= 0) chot(i); return; }
        if (s.da) { if (p.bHit && !het) { s.da = false; sfx('back', { x }); } return; }
        if (p.nav === 'up' || p.nav === 'down') { s.o = (s.o + (p.nav === 'up' ? 3 : 1)) % 4; sfx('move', { x }); }
        if (p.nav === 'left' || p.nav === 'right') { const k = O[s.o], l = MON[k], n = (l.indexOf(g.bo[k] ?? null) + (p.nav === 'left' ? l.length - 1 : 1)) % l.length; doi(i, { ...g.bo, [k]: l[n] }); sfx('pop', { x, vol: 0.6 }); }
        if (p.bHit && !p.vd) { doi(i, boBua()); sfx('choi', { x, vol: 0.8 }); } if (p.aHit && t > 0.4) chot(i);
      });
      if (S.every((s) => s.da)) { if (!het) noi(CAU.dep); het += dt; if (het > 1.1) xongHet?.(); } else het = 0;
    },
    cam() { cam.fov = 14; cam.position.set(0, 5.4, 27); cam.lookAt(0, 0.42, 3); khung.ong(cam); },
  };
  return new Promise((r) => { xongHet = () => { xongHet = null; scene.remove(hop, den); den.dispose(); ghe.forEach((g) => { g.h.scale.setScalar(1); g.h.removeFromParent(); }); r(); }; });
}
