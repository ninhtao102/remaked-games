// Sân chơi trò 7: ghép điện, Diêm Vương, trang sách, sách khổng lồ, bốn khẩu súng mực theo đúng trạng thái của luật (BanSo). Màn chơi, tờ hướng dẫn và trang duyệt dùng chung.
import { THREE, noise } from './ve.js';
import { NHIN, cho3, makeDien, ngangO, suong } from './dien-diem-vuong.js';
import { makeDiemVuong } from './diem-vuong.js';
import { khuonTrang, makeSachTo, makeTrang } from './sach-bay.js';
import { makeMuc, makeSung } from './sung-muc.js';
import { CHO_NGOI } from './cho-ngoi.js';
import { makeHero } from './heroes.js';
import { tronBo } from './trang-phuc.js';
import { versionMac } from '../who.js';
import { CHO, LUC, SACH, cho, coSach } from '../../games/em-be-xoai/tro/ban-so-luat.js';

/** Trang cỡ 1 đứng cách ống kính bấy nhiêu thì vừa đúng ô bắn trong luật. */
const XA = 9.6, XA_SACH = 7.6, XA_SUNG = 6.2, XA_CHE = 6.1, kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), C = CHO_NGOI.map((n) => n.color);
const muot = (u) => u * u * (3 - 2 * u);

/** ban: những khẩu súng hiện ra. `tick(dt, t, g)`: vẽ theo ván `g`. `tin(e, g)`: báo sự kiện `ban` của luật. */
export function makeSanBan(v = 3, { ban = [0, 1, 2, 3], canh = true, vua = true } = {}) {
  const root = new THREE.Group(), dien = canh ? makeDien(v) : null, bu = vua ? makeDiemVuong(v) : null, k = khuonTrang(), muc = makeMuc(v), sach = makeSachTo(v); if (dien) root.add(dien); if (bu) root.add(bu); sach.visible = false; root.add(muc, sach); const DV = 1.5, ngoi = dien?.ngoi ?? new THREE.Vector3(0, 1.98, -6.35);
  const sung = [0, 1, 2, 3].map((i) => { if (!ban.includes(i)) return null; const s = makeSung(v, i); cho3(CHO[i][0], 0.965, XA_SUNG, s.position); s.rotation.y = Math.PI; s.scale.setScalar(0.92); root.add(s); return s; });
  const bay = new Map(), kho = [], roi = [], A = new THREE.Vector3(), B = new THREE.Vector3(); let sao = 0, luc = 0;
  const lay = (p) => { let o = kho.pop(); if (!o) { o = makeTrang(k, 'xanh', sao++); root.add(o); } o.visible = true; o.scale.setScalar(1); o.than.rotation.set(0, 0, 0); o.doi(p.vang ? 'vang' : 'xanh'); return o; }, cat = (o) => { o.visible = false; kho.push(o); };
  const dat = (o, p, t) => { const q = cho(p, t), d = p.no ? XA_SACH - 0.4 : XA / q.s, s = p.no ? q.s * (XA_SACH - 0.4) / XA : 1; cho3(q.x, q.y, d, o.position); o.scale.setScalar(s); o.lookAt(NHIN.pos[0] * 0.3 + o.position.x * 0.7, NHIN.pos[1] * 0.3 + o.position.y * 0.7, NHIN.pos[2]); o.vo(t, p.hang != null ? 0.45 : 1); o.than.rotation.z = p.hang != null ? Math.sin(t * 5 + p.id) * 0.06 : Math.sin(t * 2.6 + p.id * 2) * 0.16; };
  const dich = (e, o) => cho3(e.x, e.y, e.vao === 'trang' ? XA : e.vao === 'sach' ? XA_SACH - 0.5 : e.vao === 'mat' ? XA_CHE - 1.7 : 15.5, o);
  root.sung = sung; root.vua = bu; root.muc = muc; root.sach = sach; root.dien = dien;
  /** Nòng của súng `i` quay theo tâm ngắm. */
  root.nham = (i, x, y, ngay) => { const s = sung[i]; if (!s) return; cho3(x, y, 12, A).sub(B.copy(s.position).setY(s.position.y + 0.57)); s.nham(kep(Math.atan2(-A.x, -A.z), -0.95, 0.95), kep(Math.atan2(A.y, Math.hypot(A.x, A.z)), -0.05, 0.75), ngay); };
  root.tin = (e) => { if (e.t !== 'ban') return; const s = sung[e.i], den = dich(e, new THREE.Vector3()), m = C[e.i]; if (s) { s.ban(); root.updateMatrixWorld(); s.mieng(B); } else cho3(e.x, 1.05, 5, B); muc.ban(B, den, m, 0.25, (p) => { muc.toe(p, m, e.vao === 'trang' ? 1 : e.vao ? 0.8 : 0.45); if (e.vao === 'mat' && bu) { root.updateMatrixWorld(); const l = bu.worldToLocal(A.copy(p)); bu.dinh(kep(l.x, -1, 1), kep(l.y, 0.5, 2.75), m, 0.55); bu.giat(); } if (e.vao === 'sach') luc = 1; }); if (e.vao === 'trang') { const o = bay.get(e.id); if (o) o.trung = { mau: m, vang: e.vang, den: e.den }; } };
  root.don = () => { for (const o of bay.values()) cat(o); bay.clear(); for (const r of roi) cat(r.o); roi.length = 0; bu?.rua(); };
  root.tick = (dt, t, g) => {
    dien?.tick(dt, t); muc.tick(dt); const now = g?.t ?? 0, co = new Set(); luc = Math.max(0, luc - dt * 7);
    for (const p of g?.hien ?? []) { let o = bay.get(p.id); if (!o) { o = lay(p); o.trung = null; bay.set(p.id, o); } co.add(p.id); dat(o, p, now); }
    for (const [id, o] of bay) if (!co.has(id)) { bay.delete(id); if (o.trung) { o.doi(o.trung.vang ? 'vang' : 'xanh', o.trung.mau); roi.push({ o, s: 0, x: (noise(id) - 0.5) * 3, q: noise(id + 3) > 0.5 ? 9 : -9 }); o.trung = null; } else cat(o); }
    for (let i = roi.length - 1; i >= 0; i--) { const r = roi[i]; r.s += dt; r.o.position.x += r.x * dt; r.o.position.y += (2.2 - r.s * 13) * dt; r.o.than.rotation.z += r.q * dt; r.o.scale.setScalar(Math.max(0.01, 1.12 - r.s * 0.9)); if (r.s > 0.85) { cat(r.o); roi.splice(i, 1); } }
    // sách khổng lồ: đốm sáng từ 51 giây, hiện ở 53, phồng dần rồi vỡ
    const S = g?.sach, sang = kep((now - LUC.sang) / (LUC.sach - LUC.sang)); sach.visible = now >= LUC.sang && !(S?.no != null && now - S.no > 0.75); if (sach.visible) { cho3(SACH.x, SACH.y, XA_SACH, sach.position); sach.scale.setScalar(coSach(S?.phat ?? 0) * ngangO(XA_SACH)); sach.dat({ sang: S ? 1 : sang * 0.98, phat: (S?.phat ?? 0) / SACH.phat, no: S?.no != null ? now - S.no : null, t, nay: luc }); }
    // Diêm Vương: ngồi ghế, nửa trận giật mình đứng dậy bỏ đi, rồi chui lên che màn
    if (bu) { const [a, b] = LUC.che, n = LUC.nua; bu.visible = true; bu.rotation.y = 0; let viec = 'ngoi'; if (now < n) { bu.scale.setScalar(1); bu.position.copy(ngoi); } else if (now < n + 1.1) { viec = 'ngac'; bu.scale.setScalar(1); const u = kep((now - n) / 0.5); bu.position.set(ngoi.x, ngoi.y + Math.sin(u * Math.PI) * 0.6 - u * 0.7, ngoi.z + u * 1.9); } else if (now < a - 0.9) { viec = 'di'; const u = (now - n - 1.1) / (a - 2 - n); bu.scale.setScalar(1); bu.rotation.y = 1.15; bu.position.set(ngoi.x + u * 9.5, ngoi.y - 0.7 - Math.min(1.25, u * 6), ngoi.z + 1.9 + u * 1.2); } else if (now < b + 0.7) { viec = now < b ? 'troi' : 'choang'; const u = now < a ? muot(kep((now - a + 0.6) / 0.6)) : now < b ? 1 : 1 - muot(kep((now - b) / 0.6)); bu.scale.setScalar(DV); cho3(0.5, 1, XA_CHE, bu.position); bu.position.y = -0.55 - (1 - u) * 5.4; } else bu.visible = false; bu.dien(dt || 0.03, t, { viec }); }
    sung.forEach((s, i) => { if (!s) return; if (g?.ban[i]) root.nham(i, g.ban[i].x, g.ban[i].y); s.tick(dt, t); });
  };
  return root;
}

/** Một bạn đứng sau súng mực, trang sách bay quanh. Dùng cho ảnh đại diện. */
export function makeAnhBan(v, [a, bo], i = 0) {
  const g = new THREE.Group(), h = makeHero(a, { v: versionMac(a), color: C[i % 4], bo: tronBo(bo) }), s = makeSung(v, i % 4), k = khuonTrang(), muc = makeMuc(v), la = [[-1.12, 0.78, -0.7, 0.78, 'vang'], [0.98, 0.92, -0.8, 0.78, 'xanh'], [-1.32, -0.3, -0.5, 0.66, 'xanh'], [1.32, 0.12, -1.0, 0.66, 'vang']].map(([x, y, z, c, l], j) => { const o = makeTrang(k, l, j); o.position.set(x, y, z); o.scale.setScalar(c); o.than.rotation.z = (j % 2 ? 1 : -1) * 0.25; g.add(o); return o; }), nen = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ fog: false, map: nenTia() })); nen.position.z = -3; h.position.set(-0.4, -1.02, -0.45); h.rotation.y = 0.18; h.scale.setScalar(0.98); s.position.set(0.52, -1.52, 0.5); s.scale.setScalar(1.12); s.rotation.y = -0.4; g.add(nen, h, s, muc); let cho = 0.4; const A = new THREE.Vector3(), B = new THREE.Vector3();
  g.dien = (dt, t) => { h.pose(dt || 0.03, { cheer: (t + i) % 3 < 1.2 }); s.nham(Math.sin(t * 1.3 + i) * 0.12, 0.12 + Math.sin(t * 1.7 + i) * 0.08, !dt); s.tick(dt || 0.03, t); la.forEach((o) => o.vo(t)); if (dt && (cho -= dt) < 0) { cho = 0.9; s.ban(); g.updateMatrixWorld(); s.mieng(A); B.copy(A).add(new THREE.Vector3(0.9, 0.5, 1.4)); muc.ban(g.worldToLocal(A), g.worldToLocal(B), C[i % 4], 0.25, (p) => muc.toe(p, C[i % 4], 0.6)); } muc.tick(dt); }; return g;
}
function nenTia() { const c = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }), q = c.getContext('2d'), g = q.createRadialGradient(256, 256, 20, 256, 256, 250); g.addColorStop(0, '#ffd884'); g.addColorStop(0.4, '#f08a4a'); g.addColorStop(1, '#8a3a6a'); q.fillStyle = g; q.fillRect(0, 0, 512, 512); q.translate(256, 256); q.fillStyle = 'rgba(255,240,190,.2)'; for (let i = 0; i < 14; i++) { q.rotate(Math.PI / 7); q.beginPath(); q.moveTo(0, 0); q.lineTo(400, -46); q.lineTo(400, 46); q.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export { NHIN, suong };
