// Bạn mẫu làm động tác cho phần chơi bằng vận động (docs/14-van-dong.md): áo vàng, tay trái xanh chữ T, tay phải đỏ chữ P.
//
// SOI GƯƠNG: bạn mẫu quay mặt ra màn hình và đứng như bóng trong gương. Tay trái của người chơi nằm bên TRÁI màn hình,
// xoay sang phải là xoay về bên PHẢI màn hình. Người chơi cứ bắt chước y hệt là đúng, không phải đảo trong đầu.
import { THREE, Kit, Face, PI, ball, box, tube, ring, lathe, star, drawn } from './ve.js';
import { DANG as LUAT6, duongHinh, gocVe } from '../../games/em-be-xoai/tro/am-phu-luat.js';

export const MAU_T = '#2a7fe0', MAU_P = '#e63c30';
/** Cánh tay trên rồi cẳng tay, mỗi khúc là hướng [ra ngoài, lên, ra trước]. */
export const TAY = {
  xuong: [[0.22, -1, 0.05], [0.06, -1, 0.22]], len: [[0.32, 1, 0], [0.02, 1, 0.05]], thang: [[-0.05, 0.02, 1], [-0.12, 0.04, 1]],
  dam: [[1, 0.06, 0.62], [1, 0.1, 0.62]], gat: [[0.62, -0.75, 0.12], [-0.95, 0.3, 0.62]], hong: [[0.62, -0.72, -0.4], [-0.35, -0.12, 0.95]], chum: [[0.45, -0.85, 0.3], [-0.72, 0.62, 0.55]],
  // điều khiển menu (docs/15-dieu-khien-va-giong-doc.md): tay ở ngực, thu về vai, chỉ bốn hướng, để sau đầu
  nguc: [[0.42, -0.9, 0.25], [-0.86, 0.3, 0.5]], vai: [[0.62, -0.75, 0.1], [0.02, 0.96, 0.28]], raNgoai: [[1, 0.04, 0.12], [1, 0.05, 0.14]], vaoTrong: [[-0.3, 0.02, 0.95], [-0.96, 0.02, 0.3]], xuoi: [[0.34, -1, 0.16], [0.24, -1, 0.2]], sauDau: [[0.94, 0.42, -0.08], [-0.78, 0.6, -0.4]],
  chong: [[0.1, -1, 0.06], [0.02, -1, 0.1]], thu2: [[0.5, -0.8, 0.35], [-0.5, 0.35, 0.8]], cao: [[0.2, 1, 0.02], [0.04, 1, 0.02]], // trò 4: chống tay xuống sàn, tay trước ngực lúc squat, duỗi thẳng quá đầu
  vung: [[0.82, 0.3, 0.5], [0.72, 0.62, 0.42]], // trò 3: vung một tay từ dưới vai lên ngang mặt, chếch về phía sân muốn ném
};
/** Các thế dùng trong hướng dẫn. quay: độ, dương là sang phải. tan: 0 đứng, 1 xuống tấn, 1,6 ngồi xổm. khom: 0..1. ghe: ngồi ghế. sang: -1..1, squat sang bên trái, bên phải. buoc: -1..1, lunge chân trái, chân phải ra trước. di: [sang phải, về phía mình], bước thật rời chỗ đứng. nam: 0..1, chống tay nằm sấp. nhay: 0..1, bật khỏi sàn. ta: 1 là hai tay cầm tạ. sung: 1 tay phải làm súng, tay trái ngửa; 2 thì đổi bên. */
export const DANG = {
  dung: { tay: ['xuong', 'xuong'] }, haiTay: { tay: ['len', 'len'] }, motTay: { tay: ['xuong', 'len'] }, gioT: { tay: ['len', 'xuong'] },
  phai: { tay: ['len', 'len'], quay: 60 }, trai: { tay: ['len', 'len'], quay: -60 },
  chay: { tay: ['thang', 'thang'], tan: 1 }, camTrai: { tay: ['dam', 'gat'], tan: 1 }, camPhai: { tay: ['gat', 'dam'], tan: 1 }, hat: { tay: ['len', 'len'], tan: 1 }, thu: { tay: ['hong', 'hong'], tan: 1 },
  benTrai: { tay: ['thang', 'thang'], tan: 0.8, sang: -1 }, benPhai: { tay: ['thang', 'thang'], tan: 0.8, sang: 1 },
  lungeTrai: { tay: ['thang', 'thang'], tan: 0.9, buoc: -1 }, lungePhai: { tay: ['thang', 'thang'], tan: 0.9, buoc: 1 },
  co: { tay: ['chum', 'chum'], khom: 0.55 }, xom: { tay: ['chum', 'chum'], tan: 1.6, khom: 0.3 }, ghe: { tay: ['chum', 'chum'], ghe: 1, khom: 0.35 }, gheVuon: { tay: ['len', 'len'], ghe: 1 }, vuon: { tay: ['len', 'len'] },
  lai: { tay: ['nguc', 'vai'] }, chiPhai: { tay: ['nguc', 'raNgoai'] }, chiTrai: { tay: ['nguc', 'vaoTrong'] }, chiLen: { tay: ['nguc', 'len'] }, chiXuong: { tay: ['nguc', 'xuoi'] }, sauDau: { tay: ['sauDau', 'sauDau'] },
  vungTrai: { tay: ['vung', 'xuong'] }, vungPhai: { tay: ['xuong', 'vung'] },
  // trò 4: nâng tạ, squat, burpee
  taHa: { tay: ['xuong', 'xuong'], ta: 1 }, taLen: { tay: ['cao', 'cao'], ta: 1 }, squat: { tay: ['thu2', 'thu2'], tan: 1.55, khom: 0.42 }, chongTay: { tay: ['chong', 'chong'], tan: 1.6, khom: 1.35, quay: 45 }, nam: { tay: ['chong', 'chong'], nam: 1, quay: 58 }, nhay: { tay: ['cao', 'cao'], nhay: 1 },
  tach: { tay: [[[0.55, -0.8, 0.32], [0.1, 0.35, 1]], [[0.55, -0.8, 0.32], [0.1, 0.35, 1]]], tan: 0.35 }, // trò 6: vừa tách hai tay ra
  buocTrai: { tay: ['xuong', 'xuong'], tan: 0.3, di: [-0.5, 0] }, buocPhai: { tay: ['xuong', 'xuong'], tan: 0.3, di: [0.5, 0] }, buocLen: { tay: ['xuong', 'xuong'], di: [0, -0.62] }, buocLui: { tay: ['xuong', 'xuong'], di: [0, 0.5] },
};
/** Vóc người. Bạn mẫu đầu to chân ngắn kiểu hoạt hình, bóng trong gương thì theo vóc người thật. */
const VOC = {
  mau: { vai: 0.25, lung: 0.52, hong: 0.12, hongY: 0.68, dui: 0.36, ong: 0.36, bap: 0.31, cang: 0.33, dau: 0.36, nam: 0.1 },
  nguoi: { vai: 0.19, lung: 0.5, hong: 0.11, hongY: 0.86, dui: 0.45, ong: 0.45, bap: 0.28, cang: 0.26, dau: 0.25, nam: 0.07 },
};
/** Trò 5: hai tay nắm vào nhau ở điểm (x sang phải, y so với vai, z ra trước). Tự tính khuỷu, trả về hai cánh tay. */
export const noiTay = (x, y, z = 0.4) => haiTay([x - 0.07, y, z], [x + 0.07, y, z]);
/** Mỗi tay tới một điểm riêng: [bên trái, bên phải], mỗi điểm [x sang phải, y so với vai, z ra trước]. */
export function haiTay(...hai) {
  const S = VOC.mau, l1 = S.bap, l2 = S.cang + S.nam; return [-1, 1].map((d, i) => { const [x, y, z] = hai[i]; let v = [x * d - S.vai, y, z], L = Math.hypot(...v), m = (l1 + l2) * 0.985; if (L > m) { v = v.map((q) => q * m / L); L = m; } const k = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), u = v.map((q) => q / L); let r = [0.75, -1, -0.1]; const t = r[0] * u[0] + r[1] * u[1] + r[2] * u[2]; r = r.map((q, i) => q - u[i] * t); const n = Math.hypot(...r) || 1, a = u.map((q, i) => q * k + r[i] / n * h); return [a, v.map((q, i) => q - a[i])]; });
}
const NGUC = noiTay(0, -0.2, 0.42);
Object.assign(DANG, { nguc2: { tay: NGUC, tan: 0.35 } });
/** Vẽ một đường từ ngực theo hướng `goc` (độ, 0 lên, 90 phải). */
export const veDuong = (goc) => { const a = goc * PI / 180, x = Math.sin(a), y = Math.cos(a); return { tay: noiTay(x * 0.46, -0.2 + y * (y > 0 ? 0.62 : 0.4), 0.36), tan: 0.35 + Math.max(0, -y) * 0.25, quay: x * 12 }; };
/** Trò 7: tay phải làm súng ngắm ở (x, y), 0..1 như trên màn hình. l: 0 tay trái ở dưới, 1 vỗ tới nơi. doi: đổi hai tay cho bạn thuận tay trái. */
export const banTay = (x = 0.5, y = 0.5, l = 0, doi = false) => { const X = 0.05 + (x - 0.5) * 0.44, y0 = -0.1 - (y - 0.5) * 0.3 + (l > 0.9 ? 0.03 : 0), S = [X, y0, 0.46], V0 = [X - (doi ? -0.02 : 0.02), y0 - 0.36 + 0.17 * l, 0.44]; return { tay: doi ? haiTay(S, V0) : haiTay(V0, S), tan: 0.3, quay: doi ? 34 : -34, sung: doi ? 2 : 1 }; };
/** Khuấy vòng tròn trước ngực. */
export const khuay = (a) => ({ tay: noiTay(Math.sin(a) * 0.3, -0.08 + Math.cos(a) * 0.3, 0.44), tan: 0.35 });
/** Trò 6: xếp dáng theo tám góc nhìn từ màn hình (0 lên trời, 90 sang phải), thứ tự như `gocKhuc`. quay: xoay người mấy độ, dáng nhìn từ màn hình vẫn đúng tám góc ấy. */
export function dangGoc(goc, quay = 0) {
  const a = quay * PI / 180, v = (g, z = 0.1) => { const q = V(Math.sin(g * PI / 180), Math.cos(g * PI / 180), z).applyAxisAngle(Y, -a); return [q.x, q.y, q.z]; }; return { quay, chan8: goc.slice(4).flatMap((g) => v(g, 0.02)), tay: [0, 1].map((i) => [0, 1].map((k) => { const [x, y, z] = v(goc[i * 2 + k], k ? 0.14 : 0.06); return [i ? x : -x, y, z]; })) };
}
/** Một trong mười bốn dáng của trò 6. Lunge ngang thì xoay người. */
export const dangTen = (ten, lat = false) => dangGoc(gocVe(ten, lat), LUAT6[ten].xoay ? (lat ? -88 : 88) : 0);
/** Hai tay nắm đi theo hình cái lỗ, vẽ hết trong `giay` giây. Trả về hàm theo giây, để tờ hướng dẫn gọi. */
export const veHinhMau = (ten, giay = 1) => { const g = duongHinh(ten); return (u) => { const v = Math.min(g.length - 1 - 1e-6, Math.max(0, u / giay) * (g.length - 1)), i = Math.floor(v), f = v - i, k = f * f * (3 - 2 * f), x = g[i][0] + (g[i + 1][0] - g[i][0]) * k, y = g[i][1] + (g[i + 1][1] - g[i][1]) * k; return { tay: noiTay(x * 0.62, -0.12 - y * 0.56, 0.4), tan: 0.35, quay: x * 8 }; }; };
const DUNG8 = [0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0];
const dem = (p) => [p.quay ?? 0, p.tan ?? 0, p.khom ?? 0, p.ghe ?? 0, ...p.tay.flatMap((t) => (typeof t === 'string' ? TAY[t] : t).flat()), p.sang ?? 0, p.buoc ?? 0, ...(p.di ?? [0, 0]), p.nam ?? 0, p.nhay ?? 0, p.ta ?? 0, p.chan8 ? 1 : 0, ...(p.chan8 ?? DUNG8), p.sung ?? 0];
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Y = V(0, 1, 0), X = V(1, 0, 0);
/** Khớp giữa của hai khúc nối nhau: đầu gối. `ra` là hướng gối chìa ra. */
function gap(a, b, l1, l2, ra) { const d = b.clone().sub(a), L = Math.min(d.length(), (l1 + l2) * 0.999); d.normalize(); const k = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), q = ra.clone().addScaledVector(d, -ra.dot(d)).normalize(); return a.clone().addScaledVector(d, k).addScaledVector(q, h); }
/** Các con số của một thế thành vị trí các khớp, chưa xoay người. Mục [0] là bên trái của người chơi, cũng là bên trái màn hình. */
function khop(s, S, lech = null) {
  const [, tan, khom, ghe] = s, sang = s[16], buoc = s[17], nam = s[20] ?? 0, tr0 = (a, b) => a + (b - a) * nam, g8 = s[23] ?? 0, c8 = [0, 1].map((i) => { const u = [0, 1].map((k) => V(...s.slice(24 + i * 6 + k * 3, 27 + i * 6 + k * 3)).normalize()); return { goi: u[0].multiplyScalar(S.dui), chan: u[1].multiplyScalar(S.ong) }; }), sau8 = Math.max(...c8.map((q) => -(q.goi.y + q.chan.y))), hy = (1 - g8) * tr0((S.hongY * (1 - 0.3 * Math.min(1, tan) - 0.42 * Math.max(0, tan - 1))) * (1 - ghe) + S.hongY * 0.66 * ghe, S.hongY * 0.74) + g8 * (sau8 + 0.09), H = V(sang * 0.2, hy, tr0(-0.1 * khom - 0.12 * ghe, -0.05)), nga = tr0(khom * 0.62, 1.2), len = (p) => p.applyAxisAngle(X, nga).add(H), o = { hong: H, nga, co: [], khuyu: [], vai: [], nam: [], goc: [], goi: [], chan: [] };
  [-1, 1].forEach((d, i) => {
    const a = V(...s.slice(4 + i * 6, 7 + i * 6)).normalize(), b = V(...s.slice(7 + i * 6, 10 + i * 6)).normalize(); a.x *= d; b.x *= d; const v = len(V(S.vai * d, S.lung, 0)), k = v.clone().addScaledVector(a, S.bap), c = k.clone().addScaledVector(b, S.cang);
    o.vai.push(v); o.khuyu.push(k); o.co.push(c); o.nam.push(c.clone().addScaledVector(b, S.nam)); const g = V(H.x + S.hong * d, hy, H.z), x = Math.min(1.25, tan), ben = Math.abs(sang), f = V((S.hong + 0.03 + x * 0.27) * d * (1 - ben) + ben * d * S.dui * 1.32, 0.09, ghe * 0.3 + x * 0.04), bc = Math.abs(buoc), tr = Math.sign(buoc) === d; f.lerp(V((S.hong + 0.04) * d, tr ? 0.09 : 0.14, (tr ? 1.05 : -1.15) * S.dui), bc); if (nam) f.lerp(V((S.hong + 0.02) * d, 0.12, -1.66 * S.dui), nam); if (lech) f.add(lech[i]); if (g8) { const q = g.clone().add(c8[i].goi); f.lerp(q.clone().add(c8[i].chan), g8); o.goc.push(g); o.chan.push(f); o.goi.push(gap(g, f, S.dui, S.ong, V(d * 0.3, 0.1, 1)).lerp(q, g8)); return; } o.goc.push(g); o.chan.push(f); o.goi.push(gap(g, f, S.dui, S.ong, V(d * (0.25 + x * 0.9 * (1 - bc)), 0.1 + ghe - (tr ? 0 : 0.7 * bc), 1 - x * 0.25)));
  });
  o.co2 = len(V(0, S.lung + 0.04, 0)); o.dau = len(V(0, S.lung + S.dau, 0.02)); return o;
}
/** Bóng người trong gương, dùng vóc người thật. Trả về các khớp phẳng [x, y], y hướng lên, một đơn vị là một mét rưỡi. */
export function bongMau(p) { const s = dem(p); for (const i of [4, 10]) if (s[i + 1] < -0.9) s[i] = 0.36; const k = khop(s, VOC.nguoi), a = s[0] * PI / 180, f = (v) => { const q = v.clone().applyAxisAngle(Y, a); return [q.x, q.y]; }; return Object.fromEntries(['vai', 'khuyu', 'co', 'nam', 'goc', 'goi', 'chan'].map((n) => [n, k[n].map(f)]).concat([['dau', f(k.dau)], ['hong', f(k.hong)]])); }
/** Đi dần từ thế này sang thế kia. */
export function tron(a, b, k) { const A = dem(a), B = dem(b), s = A.map((v, i) => v + (B[i] - v) * k); return { quay: s[0], tan: s[1], khom: s[2], ghe: s[3], sang: s[16], buoc: s[17], di: [s[18], s[19]], nam: s[20], nhay: s[21], ta: s[22], sung: B[36], ...(s[23] > 0.01 ? { chan8: s.slice(24, 36) } : {}), tay: [0, 1].map((i) => [s.slice(4 + i * 6, 7 + i * 6), s.slice(7 + i * 6, 10 + i * 6)]) }; }

const chuTay = (s, mau) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: drawn(128, 128, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 56, 0, 7); c.fill(); c.lineWidth = 8; c.strokeStyle = '#2b1a22'; c.stroke(); c.fillStyle = mau; c.font = '800 88px Baloo,system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 64, 72); }), transparent: true, depthWrite: false })); m.scale.setScalar(0.23); m.renderOrder = 6; return m; };

/** Bạn mẫu 3D. `pose(dt, thế)` đi dần tới thế đó, `dat(thế)` vào thế ngay. */
export function makeNguoiMau() {
  const S = VOC.mau, root = new THREE.Group(), g = new THREE.Group(), kit = (f, o) => { const k = new Kit(3, { gloss: 0.25, ink: 0.016, ...o }); f(k); return k.done(); }, them = (o) => { g.add(o); return o; }; root.add(g);
  const AO = '#ffc23d', QUAN = '#6a55a8', DA = '#ffdcb6', TOC = '#3b2430', DO = '#e63c30', khuc = (r1, r2, l, c) => kit((k) => k.add(lathe([[0, -r1 * 0.9], [r1 * 0.72, -r1 * 0.62], [r1, 0], [(r1 + r2) / 2, l / 2], [r2, l], [r2 * 0.72, l + r2 * 0.62], [0, l + r2 * 0.9]], 22), c));
  const than = them(kit((k) => { k.add(lathe([[0, -0.1], [0.17, -0.09], [0.235, 0], [0.225, 0.14], [0.235, 0.32], [0.225, 0.46], [0.13, 0.56], [0, 0.58]], 34), AO, 0, 0, 0, { sz: 0.8 }).add(lathe([[0, -0.13], [0.16, -0.12], [0.228, -0.02], [0.226, 0.04], [0, 0.05]], 34), QUAN, 0, 0, 0, { sz: 0.82 }).add(tube(0.237, 0.24, 0.07, 34), '#fff6e2', 0, 0.075, 0, { sz: 0.82, ink: 0.01 }).add(box(0.1, 0.09, 0.05, 0.02), '#fff6e2', 0, 0.075, 0.2).add(box(0.045, 0.17, 0.03, 0.012), '#fff6e2', -0.045, -0.03, 0.205, { rz: -0.25 }).add(box(0.045, 0.15, 0.03, 0.012), '#fff6e2', 0.05, -0.02, 0.205, { rz: 0.3 }).add(star(0.085, 0.04, 5, 0.03), DO, 0, 0.32, 0.19).add(ring(0.13, 0.028, 26), '#fff6e2', 0, 0.535, 0, { rx: PI / 2, sy: 0.85 }); }));
  const dau = them(new THREE.Group()), R = [0.3, 0.29, 0.28], mat = new Face({ iris: '#7a4a28', iris2: '#e0a860', line: '#2b1a22', brow: TOC, blush: 'rgba(255,120,100,.42)' }, { r: R });
  dau.add(kit((k) => { k.add(ball(1, 32), DA, 0, 0, 0, { sx: R[0], sy: R[1], sz: R[2], even: 1 }).two((d) => k.add(ball(0.065, 14), DA, 0.29 * d, -0.02, 0, { sx: 0.6 })); k.add(new THREE.SphereGeometry(1, 34, 20, 0, PI * 2, 0, PI * 0.5), TOC, 0, 0.035, -0.022, { sx: 0.318, sy: 0.305, sz: 0.3, rx: -0.42 }).add(ball(1, 26), TOC, 0, -0.01, -0.085, { sx: 0.295, sy: 0.27, sz: 0.235 }); for (const [x, y, z, r, a] of [[-0.13, 0.225, 0.17, 0.09, 0.5], [0, 0.25, 0.19, 0.095, 0], [0.13, 0.225, 0.17, 0.09, -0.5]]) k.add(ball(1, 16), TOC, x, y, z, { sx: r * 1.15, sy: r * 0.72, sz: r * 0.8, rz: a, ink: 0 }); k.add(ball(0.06, 12), TOC, 0.03, 0.36, -0.03, { sy: 1.5, rz: -0.5 }).add(ball(0.045, 12), TOC, -0.04, 0.355, -0.03, { sy: 1.4, rz: 0.5 }).add(ring(0.302, 0.032, 44), DO, 0, 0.13, 0, { rx: PI / 2 - 0.1, sy: 0.96, sz: 1.35 }).add(star(0.062, 0.028, 5, 0.025), '#ffd84a', 0, 0.118, 0.305, { rx: -0.2, glow: 1 }).add(box(0.2, 0.05, 0.022, 0.01), DO, -0.34, 0.07, -0.13, { rz: 0.55, ry: 0.5 }).add(box(0.16, 0.05, 0.022, 0.01), DO, -0.31, 0.0, -0.15, { rz: 1.05, ry: 0.5 }); }), mat.mesh);
  const tay = [MAU_T, MAU_P].map((c, i) => { const bap = them(khuc(0.082, 0.068, S.bap, c)), cang = them(khuc(0.068, 0.062, S.cang - 0.02, c)), nam = them(kit((k) => k.add(ball(0.128, 26), c, 0, 0, 0).add(tube(0.082, 0.088, 0.06, 20), '#fff6e2', 0, -0.115, 0), { gloss: 0.6 })), chu = them(chuTay('TP'[i], c)); return { bap, cang, nam, chu }; });
  const chan = [0, 1].map(() => ({ dui: them(khuc(0.105, 0.085, S.dui, QUAN)), ong: them(khuc(0.085, 0.072, S.ong - 0.03, QUAN)), giay: them(kit((k) => k.add(ball(1, 22), '#ffffff', 0, -0.012, 0.055, { sx: 0.092, sy: 0.07, sz: 0.155 }).add(box(0.17, 0.035, 0.29, 0.015), DO, 0, -0.066, 0.055))) }));
  const ghe = kit((k) => { k.add(tube(0.33, 0.33, 0.08, 34), '#e08a3c', 0, 0.33, -0.16); for (const [x, z] of [[-0.24, -0.3], [0.24, -0.3], [-0.24, -0.02], [0.24, -0.02]]) k.add(tube(0.028, 0.034, 0.3, 10), '#b9642a', x, 0.15, z); }); g.add(ghe); ghe.visible = false;
  const ta = [0, 1].map(() => { const o = kit((k) => { k.add(tube(0.03, 0.03, 0.34, 12), '#d5dbe2', 0, 0, 0, { rz: PI / 2 }); k.two((d) => k.add(tube(0.1, 0.1, 0.075, 20), '#38a596', d * 0.165, 0, 0, { rz: PI / 2 }).add(tube(0.075, 0.075, 0.05, 20), '#2b7f73', d * 0.225, 0, 0, { rz: PI / 2 })); }, { gloss: 0.7 }); g.add(o); o.visible = false; return o; });
  // trò 7: nắm tay chìa ngón trỏ làm súng, và bàn tay ngửa. Vẽ thẳng theo người, không xoay theo cẳng tay, để nhìn là nhận ra
  const sung = [MAU_T, MAU_P].map((c, i) => { const d = i ? 1 : -1, s = kit((k) => k.add(ball(0.115, 24), c, 0, 0, 0, { sx: 1.0, sy: 0.95 }).add(tube(0.045, 0.05, 0.24, 16), c, 0, 0.035, 0.19, { rx: PI / 2 }).add(ball(0.046, 14), c, 0, 0.035, 0.315).add(tube(0.036, 0.045, 0.16, 14), c, -d * 0.03, 0.15, 0.01, { rz: d * 0.12 }).add(ball(0.038, 12), c, -d * 0.04, 0.235, 0.01).add(tube(0.08, 0.086, 0.06, 20), '#fff6e2', 0, -0.03, -0.1, { rx: PI / 2 }), { gloss: 0.6 }), n = kit((k) => { k.add(ball(1, 22), c, 0, 0, 0, { sx: 0.125, sy: 0.05, sz: 0.13 }); for (let j = 0; j < 4; j++) k.add(ball(1, 14), c, (j - 1.5) * 0.058, 0.012, 0.15 - Math.abs(j - 1.5) * 0.018, { sx: 0.031, sy: 0.031, sz: 0.085, rx: -0.2 }); k.add(ball(1, 14), c, -d * 0.13, 0.02, 0.03, { sx: 0.034, sy: 0.034, sz: 0.075, ry: -d * 0.7 }); }, { gloss: 0.6 }); g.add(s, n); return { s, n }; });
  const noi = (o, a, b) => { o.position.copy(a); o.quaternion.setFromUnitVectors(Y, b.clone().sub(a).normalize()); }; let s = dem(DANG.dung), t = 0, lung = 1; const chanDi = [[0, 0], [0, 0]], lech = [V(), V()]; // chanDi: hai bàn chân đi sau người nửa nhịp nên thấy rõ từng bước
  const ve = () => {
    chanDi.forEach((q, i) => { const x = q[0] - s[18], z = q[1] - s[19]; lech[i].set(x, Math.min(0.15, Math.hypot(q[2] ?? 0, q[3] ?? 0) * 0.55), z * lung); }); const k = khop(s, S, lech), a = s[0] * PI / 180; g.rotation.y = a; g.position.set(s[18], s[21] * 0.24, s[19]); than.position.copy(k.hong); than.rotation.x = k.nga; dau.position.copy(k.dau); dau.rotation.set(k.nga * 0.3, -a * 0.8, 0); ghe.visible = s[3] > 0.5;
    tay.forEach((q, i) => { noi(q.bap, k.vai[i], k.khuyu[i]); noi(q.cang, k.khuyu[i], k.co[i]); q.nam.position.copy(k.nam[i]); q.nam.quaternion.copy(q.cang.quaternion); q.chu.position.copy(k.nam[i]).add(V(0, 0, 0.145 * lung).applyAxisAngle(Y, -a)); }); sung.forEach((o, i) => { const u = Math.round(s[36]), la = u && (u === 1) === !!i, ngua = u && !la; o.s.visible = !!la; o.n.visible = !!ngua; tay[i].nam.visible = !u; for (const m of [o.s, o.n]) m.position.copy(k.nam[i]); if (u) tay[i].chu.position.copy(la ? k.khuyu[i] : k.co[i]).add(V((i ? 1 : -1) * 0.1, la ? 0.05 : -0.15, 0.14).applyAxisAngle(Y, -a)); }); ta.forEach((o, i) => { o.visible = s[22] > 0.5; o.position.copy(k.nam[i]); }); chan.forEach((q, i) => { noi(q.dui, k.goc[i], k.goi[i]); noi(q.ong, k.goi[i], k.chan[i]); q.giay.position.copy(k.chan[i]); q.giay.position.y = Math.max(0.09, k.chan[i].y); q.giay.rotation.x = Math.min(s[23] > 0.5 ? 0.9 : 9, Math.max(0, k.chan[i].y - 0.09) * 11); q.giay.rotation.y = (i ? 1 : -1) * (0.2 + Math.min(1, s[1]) * 0.55); });
  };
  const dung = () => chanDi.forEach((q) => { q[0] = s[18]; q[1] = s[19]; q[2] = q[3] = 0; });
  /** Quay lưng lại: trái vẫn là trái, bước lên là đi xa ra. Dùng khi dạy bước thật. */
  root.quayLung = (on) => { lung = on ? -1 : 1; g.scale.z = lung; ve(); };
  root.dat = (p) => { s = dem(p); dung(); ve(); }; root.luu = () => [s, chanDi.map((q) => [...q])]; root.tra = ([l, c]) => { s = l; c.forEach((q, i) => { chanDi[i].splice(0, 4, ...q); }); ve(); };
  root.pose = (dt, p, { nhanh = 11, mood = 'thuong' } = {}) => { t += dt; const d = dem(p), k = 1 - Math.exp(-nhanh * dt); s = s.map((v, i) => v + (d[i] - v) * (i === 18 || i === 19 ? 1 - Math.exp(-6 * dt) : i === 22 || i === 36 ? 1 : i > 23 && s[23] < 0.02 ? 1 : k)); chanDi.forEach((q, i) => { const huong = d[18] - q[0], truoc = Math.abs(huong) > 0.03 ? (huong > 0) === !!i : !!i, f = 1 - Math.exp(-(truoc ? 11 : 5) * dt); q[2] = d[18] - q[0]; q[3] = d[19] - q[1]; if (!truoc && Math.hypot(q[2], q[3]) > 0.3) { q[2] *= 0.4; q[3] *= 0.4; } q[0] += (d[18] - q[0]) * f; q[1] += (d[19] - q[1]) * f; }); const b = t % 3.2; mat.set(mood, b < 0.13 ? 1 - Math.abs(b - 0.065) / 0.065 : 0); ve(); g.scale.set(1, 1 + Math.sin(t * 3) * 0.006, lung); };
  root.mood = (m) => mat.set(m, 0); ve(); return root;
}

/** Phòng tập nhỏ của bạn mẫu: nền, sàn, đèn, ống kính riêng, vẽ chồng vào một ô trên màn hình. */
export function makeSanMau() {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 60), hemi = new THREE.HemisphereLight('#ffffff', '#c9b08a', 1.8), key = new THREE.DirectionalLight('#fff4de', 2.2), mau = makeNguoiMau(); key.position.set(-2.5, 6, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.normalBias = 0.03; key.shadow.radius = 4; Object.assign(key.shadow.camera, { left: -1.8, right: 1.8, top: 2.6, bottom: -1.2, far: 14 });
  const nen = new THREE.Mesh(new THREE.PlaneGeometry(26, 13), new THREE.MeshBasicMaterial({ map: drawn(1024, 512, (c, w, h) => { const q = c.createRadialGradient(w / 2, h * 0.52, 10, w / 2, h * 0.52, w * 0.36); q.addColorStop(0, '#f4fbe9'); q.addColorStop(0.5, '#bfe6d2'); q.addColorStop(1, '#6fbcb0'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.translate(w / 2, h * 0.52); c.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 16; i++) { c.rotate(PI / 8); c.beginPath(); c.moveTo(0, 0); c.lineTo(900, -64); c.lineTo(900, 64); c.fill(); } }) })); nen.position.set(0, 1, -5);
  const san = new THREE.Mesh(new THREE.CircleGeometry(1.25, 56).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ map: drawn(256, 256, (c) => { c.fillStyle = '#f3cf86'; c.fillRect(0, 0, 256, 256); for (const [r, k] of [[124, '#e2a94f'], [108, '#fbe2a8'], [60, '#f3cf86']]) { c.fillStyle = k; c.beginPath(); c.arc(128, 128, r, 0, 7); c.fill(); } }) })); san.receiveShadow = true; san.position.y = 0.01; scene.add(hemi, key, nen, san, mau);
  /** Vẽ vào ô o = [x, y, rộng, cao] tính bằng điểm màn hình, gốc ở góc dưới bên trái. `cao` là chiều cao cảnh lọt trong ô. */
  const ve = (R, o, { cao = 2.35, giua = 1.02, lech = 0, cam: caoCam = 0.62 } = {}) => { const [x, y, w, h] = o, D = 7.4; R.setScissorTest(true); R.setViewport(x, y, w, h); R.setScissor(x, y, w, h); cam.fov = 2 * Math.atan(cao / 2 / D) * 180 / PI; cam.aspect = w / h; cam.position.set(lech, giua + caoCam, D); cam.lookAt(0, giua, 0); cam.updateProjectionMatrix(); R.render(scene, cam); R.setScissorTest(false); };
  return { scene, cam, mau, ve };
}

/** Phần 3D của tờ hướng dẫn: bạn mẫu làm từng bước ở ô lớn, và một thế trong mỗi thẻ nhỏ. `o(ô)` đổi ô trong khung 1280 x 720 ra điểm màn hình. */
export function makeToMau(hd, { buocNao, oThe, O_MAU }) {
  const s = makeSanMau(), nho = hd.the.length > 4, dangCua = (q) => (typeof q.b.d === 'function' ? q.b.d(q.u) : q.b.d), cheo = (d) => (d === DANG.chay || d === DANG.thu ? 2.6 : d.buoc ? -5.2 * d.buoc : 0); let lech = 0, q = buocNao(hd, 0); s.mau.quayLung(!!hd.lung); s.mau.dat(dangCua(q)); const cao = hd.cao ?? (hd.lung ? 2.75 : 2.42);
  return { scene: s.scene, tick(dt, t) { q = buocNao(hd, t); s.mau.pose(dt, dangCua(q), { mood: q.b.vui ? 'vui' : 'thuong', nhanh: hd.nhanh ?? 12 }); lech += (cheo(dangCua(q)) - lech) * (1 - Math.exp(-7 * dt)); return q; },
    ve(R, o) { s.ve(R, o(O_MAU), { cao, giua: hd.giua ?? (hd.lung ? 0.98 : 1.03), lech, cam: hd.lung ? 1.5 : 0.62 }); const l = s.mau.luu(); hd.the.forEach((e, i) => { if (e.hinh) return; s.mau.dat(e.d); s.ve(R, o(oThe(hd, i)), { cao: hd.caoNho ?? 2.3, giua: hd.caoNho ? 1.07 : nho ? 0.97 : 1.0, lech: cheo(e.d) }); }); s.mau.tra(l); } };
}
