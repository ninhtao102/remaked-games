// Cảnh lúc rơi của trò 6: lòng hố, bốn bạn, bức tường lao tới, chui lọt hay vỡ tung. Trang duyệt và màn chơi dùng chung.
import { THREE, halo } from './ve.js';
import { makeLongHo } from './ham-lua.js';
import { CO, viecDang } from './nguoi-roi.js';
import { CHO, makeTam, makeVo, makeVongSao } from './tuong-lo.js';
import { SO } from '../../games/em-be-xoai/tro/am-phu-luat.js';

/** Tường hiện ra ở xa chừng này. */
export const XA = 36;
const kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** ban: bốn nhân vật bọc trong makeBanRoi (chỗ nào trống thì null). kieu[i]: 'hinh' là lỗ hình nét, 'dang' là lỗ hình người. */
export function makeSanRoi(v, { ban = [], kieu = [], canh = true } = {}) {
  const root = new THREE.Group(), hang = new THREE.Group(), ho = canh ? makeLongHo(v) : null, tam = new Map(), cu = []; if (ho) root.add(ho); root.add(hang); const cho = ban.map((b, i) => { const o = { b, viec: 'roi', tu: -9, muc: 0, lo: null, dem: null }; if (b) { b.position.set(CHO[i], 0, 0); b.scale.setScalar(CO); root.add(b); } const vo = makeVo(v, i), sao = makeVongSao(v), sang = halo('#ffd76a', 3.2, 0); for (const e of [vo, sao, sang]) { e.position.set(CHO[i], 0, 0.25); root.add(e); } return Object.assign(o, { vo, sao, sang }); });
  const loCua = (w, i) => (kieu[i] === 'dang' ? { dang: w.dang, lat: w.lat } : { hinh: w.hinh }), lay = (lo, i) => { const k = `${lo.hinh ?? lo.dang}${lo.lat ? 1 : 0}${i}`; let l = tam.get(k); if (!l) tam.set(k, l = []); let t = l.find((q) => !q.dung); if (!t) { t = makeTam(v, lo, i); t.position.x = CHO[i]; t.visible = false; hang.add(t); l.push(t); } t.dung = true; return t; };
  const ds = []; let toc = 9, T = 0; const bo = (t) => { t.dung = false; t.visible = false; }, cua = (k) => (k == null ? ds.at(-1) : ds.find((w) => w.k === k));
  root.cho = cho; root.ho = ho;
  /** Dựng sẵn tường để lúc chơi không khựng. */
  root.san = (l) => l.forEach((w) => ban.forEach((_, i) => kieu[i] !== 'an' && bo(lay(loCua(w, i), i))));
  /** Một bức tường bắt đầu lao tới. w: { k, hinh, dang, lat, t, cach }, t là giờ nó tới nơi. */
  root.tuong = (w) => { ds.push({ ...w, tam: ban.map((_, i) => (kieu[i] === 'an' ? null : lay(loCua(w, i), i))) }); if (ds.length > 2) ds.shift().tam.forEach((e) => e && bo(e)); };
  root.dep = () => { while (ds.length) ds.pop().tam.forEach((e) => e && bo(e)); };
  /** Bạn i đã đúng hình: uốn người chờ sẵn. */
  root.chot = (i, muc, k) => { const o = cho[i], w = cua(k); if (!w) return; Object.assign(o, { muc, lo: loCua(w, i), viec: 'uon', tu: T, xong: false }); };
  const roi = (i, k) => { const w = cua(k), t = w?.tam[i]; if (!t) return null; w.tam[i] = null; return t; };
  root.qua = (i, muc, k) => { const o = cho[i], w = cua(k), t = roi(i, k); if (o.viec !== 'uon' && w) { o.lo = loCua(w, i); o.viec = 'uon'; } o.tu = T; o.xong = true; o.sao.no(muc); if (t) cu.push({ t, i, z: Math.max(0, t.position.z), u: 0 }); };
  root.dam = (i, k) => { const o = cho[i], t = roi(i, k); o.viec = 'dap'; o.tu = T; o.vo.no(); if (t) bo(t); };
  /** Tua cảnh. now: giờ của trận. goc[i]: tám góc của người chơi thật, khi tạo dáng. */
  root.tick = (dt, t, { now = 0, goc = [], xoay = [], sang = [] } = {}) => {
    T = t; const w1 = ds.at(-1), laub = (w) => Math.min(w.cach, SO.thay), dich = w1 && now < w1.t ? XA / laub(w1) : 24; toc += (dich - toc) * (1 - Math.exp(-4 * dt)); ho?.tick(dt, t, toc); for (const w of ds) { const lau = laub(w), con = w.t - now; for (const e of w.tam) if (e) { e.visible = con < lau; e.position.z = con > 0 ? -con * XA / lau : 0.1; e.position.y = 0; e.scale.setScalar(kep((lau - con) * 4, 0.01)); e.tick(t); } }
    for (let j = cu.length - 1; j >= 0; j--) { const e = cu[j], d = CHO[e.i]; e.u += dt; e.z += dt * Math.max(16, toc); const k = kep(e.u / 0.22); e.t.position.set(d + Math.sign(d) * k * k * 5, k * k * (Math.abs(d) < 2 ? 4.4 : 1.4), e.z); e.t.rotation.z = -Math.sign(d) * k * 0.7; e.t.scale.setScalar(1 - k * 0.45); if (k >= 1) { e.t.position.set(d, 0, -XA); e.t.rotation.z = 0; e.t.scale.setScalar(1); bo(e.t); cu.splice(j, 1); } }
    cho.forEach((o, i) => { o.vo.tick(dt); o.sao.tick(dt); const s = t - o.tu; if (o.viec === 'uon' && o.xong && s > 0.32) { o.viec = 'roi'; o.xong = false; o.muc = 0; } if (o.viec === 'dap' && s > 0.3) { o.viec = 'chay'; o.tu = t; } else if (o.viec === 'chay' && s > 0.85) { o.viec = 'tinh'; o.tu = t; } else if (o.viec === 'tinh' && s > 0.7) o.viec = 'roi'; o.sang.material.opacity += ((o.viec === 'uon' ? [0, 0.35, 0.5, 0.75][o.muc] : sang[i] ?? 0) - o.sang.material.opacity) * (1 - Math.exp(-12 * dt)); o.sang.position.z = -0.7; const b = o.b; if (!b) return; const day = o.viec === 'dap' ? 0.4 : 0; b.position.z += (day - b.position.z) * (1 - Math.exp(-14 * dt)); b.position.y = o.viec === 'roi' ? Math.sin(t * 2 + i * 1.3) * 0.1 : 0;
      if (goc[i] && (o.viec === 'roi' || o.viec === 'uon')) b.dien(dt, { viec: 'dang', goc: goc[i], xoay: xoay[i] ?? 0, nhanh: 22 }); else if (o.viec === 'uon') b.dien(dt, o.lo.dang ? viecDang(o.lo.dang, o.lo.lat) : { viec: 'hinh', hinh: o.lo.hinh }); else b.dien(dt, { viec: o.viec, u: kep(s / { dap: 0.3, chay: 0.85, tinh: 0.7, roi: 1 }[o.viec]) }); });
  };
  root.tocDo = () => toc; return root;
}
