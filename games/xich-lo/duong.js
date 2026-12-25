// Các đường đua: tim đường, bề rộng, chỗ đặt đồ. Hình (shared/art/duong.js) và luật đua cùng đọc file này nên không lệch nhau.
// Không dùng three để chạy thử được bằng node. Trục y hướng lên, một đơn vị khoảng nửa mét.

export const DUONG = [
  { id: 'pho', world: 'lang', name: 'Phố Đèn Lồng', level: 'Dễ', note: 'Phố cổ lúc hoàng hôn, cầu ngói bắc qua sông, đường tre, ruộng lúa', w: 13, floor: 0, bank: 0, start: 0.045,
    pts: [[-45, 0, 46], [-15, 0, 46], [18, 0, 44], [46, 0, 47], [62, 0, 43], [69, 0, 31], [64, 0.3, 18], [56.5, 1.9, 6], [53.6, 2, -7], [50.5, 0, -25], [34, 0, -41], [12, 0, -36], [-6, 0, -23], [-24, 0, -26], [-40, 0, -42], [-62, 0, -45], [-77, 0, -32], [-71, 0.2, -16], [-65, 2, 0], [-71, 0.3, 14], [-79, 0, 28], [-68, 0, 43]],
    gifts: [0.17, 0.42, 0.66, 0.9], boosts: [[0.245, 0], [0.52, 3], [0.73, 0]], ramps: [] },
  { id: 'phong', world: 'dochoi', name: 'Phòng Ngủ Khổng Lồ', level: 'Vừa', note: 'Đường đồ chơi trên sàn phòng, cầu vượt kê bằng khối gỗ, chui gầm giường, dốc nhảy', w: 11.5, floor: 0, bank: 0.1, start: 0.05,
    pts: [[-30, 0, 50], [0, 0, 51], [34, 0, 50], [61, 0, 42], [69, 0, 22], [55, 0.6, 5], [30, 4, -2], [0, 7.4, -4], [-30, 7.2, -5], [-57, 5, -9], [-71, 2.4, -26], [-60, 0.2, -44], [-36, 0, -49], [-14, 0, -38], [-3, 0, -18], [2, 0, 4], [-6, 0, 21], [-28, 0, 27], [-54, 0, 21], [-73, 0, 32], [-58, 0, 48]],
    gifts: [0.16, 0.38, 0.6, 0.85], boosts: [[0.235, 0], [0.56, 2.5], [0.93, -2]], ramps: [0.745] },
  { id: 'keo', world: 'vutru', name: 'Dải Kẹo Ngân Hà', level: 'Khó', note: 'Đường kẹo lơ lửng giữa các vì sao, lên cao xuống thấp, chui qua bánh vòng khổng lồ', w: 10.5, bank: 0.34, start: 0.04,
    pts: [[-22, 0, 54], [10, 0, 56], [43, 2, 50], [67, 7, 32], [70, 12, 6], [56, 16, -20], [30, 17.5, -38], [4, 15.5, -34], [-5, 12, -14], [10, 9, 3], [22, 7, 19], [8, 6, 32], [-16, 5, 29], [-33, 4, 12], [-29, 3.4, -11], [-41, 3, -34], [-64, 2, -42], [-81, 0, -23], [-77, -2, 5], [-68, -2.4, 31], [-49, -1, 48]],
    gifts: [0.13, 0.35, 0.57, 0.82], boosts: [[0.215, 0], [0.44, 0], [0.9, 2]], ramps: [0.3] },
  // Sáu đường khắp Việt Nam
  { id: 'hanoi', set: 'vn', world: 'lang', name: 'Phố Cổ Hà Nội', level: 'Dễ', note: 'Mùa thu quanh Hồ Gươm: Tháp Rùa, cầu Thê Húc đỏ, nhà ống, Nhà Thờ Lớn, tháp nước Hàng Đậu', w: 12.5, floor: 0, bank: 0, start: 0.03,
    pts: [[-36, 0, 50], [-6, 0, 51], [28, 0, 50], [58, 0, 45], [74, 0, 28], [68, 0, 8], [52, 0, -6], [47, 0, -23], [54, 0, -41], [42, 0, -57], [18, 0, -57], [2, 0, -43], [-8, 0.2, -24], [-24, 1.4, -10], [-42, 1.8, -6], [-60, 0.8, -12], [-78, 0, -22], [-95, 0, -10], [-95, 0, 14], [-80, 0, 34], [-60, 0, 46]],
    gifts: [0.17, 0.4, 0.62, 0.88], boosts: [[0.13, 0], [0.55, 0], [0.75, 0]], ramps: [], shot: [0.33, 0.9] },
  { id: 'tamdao', set: 'vn', world: 'lang', name: 'Tam Đảo', level: 'Vừa', note: 'Leo đèo vượt dốc trong mây: qua cầu thác Bạc, bò lên đỉnh đèo rồi lao xuống thị trấn, nhà thờ đá, biệt thự cổ', w: 11.5, bank: 0.1, start: 0.02,
    pts: [[-20, 14, 48], [10, 14.4, 50], [38, 19, 47], [60, 21.5, 34], [66, 16.5, 12], [52, 10, -6], [31, 12, -12], [20, 7.6, -28], [22, 3, -48], [6, 2.4, -62], [-18, 7, -60], [-36, 14, -46], [-36, 21, -25], [-26, 26.8, -6], [-36, 31.4, 12], [-58, 33, 14], [-78, 28, 24], [-74, 22, 42], [-50, 16, 49]],
    gifts: [0.14, 0.36, 0.6, 0.84], boosts: [[0.24, 0], [0.45, 2], [0.76, 0]], ramps: [], shot: [0.49, 0.72] },
  { id: 'sapa', set: 'vn', world: 'lang', name: 'Sa Pa', level: 'Khó', note: 'Ruộng bậc thang mùa lúa chín, cầu mây qua thung lũng, cáp treo lên đỉnh Phan Xi Păng', w: 11, bank: 0.1, start: 0.02,
    pts: [[34, 3, 52], [4, 3, 54], [-28, 4, 50], [-56, 7, 42], [-76, 11, 24], [-78, 15, 0], [-60, 18, -17], [-34, 20, -15], [-12, 20.6, -4], [12, 20.6, 2], [34, 19.2, -7], [42, 17, -27], [48, 14.6, -48], [68, 12, -58], [86, 9.5, -44], [86, 7, -20], [72, 5.4, -2], [72, 4, 18], [78, 3.2, 36], [60, 3, 51]],
    gifts: [0.15, 0.36, 0.57, 0.86], boosts: [[0.23, 0], [0.4, 0], [0.69, -2]], ramps: [0.63], shot: [0.25, 0.36] },
  { id: 'quynhon', set: 'vn', world: 'lang', name: 'Quy Nhơn', level: 'Vừa', note: 'Eo Gió lộng gió, Tháp Đôi gạch đỏ, cầu vượt biển, thuyền thúng, cối xay gió', w: 12, bank: 0.08, start: 0.02,
    pts: [[-30, 4, 55], [0, 6, 56], [30, 6, 54], [58, 6.6, 44], [75, 8, 22], [72, 11, -4], [54, 12, -22], [31, 9.6, -26], [10, 6, -36], [-12, 3, -48], [-38, 2, -54], [-62, 2, -44], [-72, 2, -22], [-58, 1.8, -4], [-46, 1.8, 12], [-60, 2, 26], [-70, 2.2, 42], [-54, 2.8, 54]],
    gifts: [0.13, 0.36, 0.58, 0.8], boosts: [[0.08, 0], [0.45, 0], [0.7, 2]], ramps: [], shot: [0.98, 0.26] },
  { id: 'nhatrang', set: 'vn', world: 'lang', name: 'Nha Trang', level: 'Vừa', note: 'Đại lộ dừa sát biển, Tháp Trầm Hương, VinWonders trên đảo giữa vịnh, cáp treo vượt biển, hầm kính dưới đáy biển', w: 12.5, bank: 0.08, start: 0.03,
    pts: [[-26, 1.5, -36.5], [-6, 1.5, -36.5], [16, 1.5, -35], [44, 1.5, -38], [68, 1.5, -30], [77, 1.5, -10], [70, 0.6, 10], [75, -2, 30], [63, -6.6, 48], [40, -10.4, 56], [16, -10.6, 51], [-8, -10.6, 49], [-31, -9, 56], [-54, -4.4, 54], [-75, 0.4, 40], [-82, 2.2, 24], [-76, 2.6, 9], [-62, 2.6, 3], [-51.5, 2.4, -7], [-51, 2, -21], [-41, 1.6, -33.5]],
    gifts: [0.11, 0.31, 0.55, 0.78], boosts: [[0.17, 0], [0.42, 0], [0.72, 0]], ramps: [], shot: [0.812, 0.5] },
  { id: 'dalat', set: 'vn', world: 'lang', name: 'Đà Lạt', level: 'Dễ', note: 'Thành phố hoa lúc sớm mai: hồ Xuân Hương, ga cổ, nhà thờ Con Gà, đồi thông, nhà kính dâu tây', w: 12, bank: 0.08, start: 0.03,
    pts: [[-34, 2, 50], [-4, 2, 52], [26, 2.5, 50], [54, 4, 48], [74, 6, 34], [73, 8, 11], [57, 9.5, -5], [53, 10, -24], [56, 9.5, -44], [40, 8.5, -58], [18, 7, -51], [5, 5.6, -34], [-14, 4.6, -27], [-32, 4, -40], [-56, 3.4, -50], [-77, 3, -35], [-75, 2.4, -13], [-64, 2, 4], [-68, 2, 24], [-72, 2, 40], [-56, 2, 50]],
    gifts: [0.14, 0.38, 0.6, 0.85], boosts: [[0.1, 0], [0.45, 0], [0.7, 0]], ramps: [], shot: [0.97, 0.62] },
];

/** Đường khép kín, chia đều theo quãng. `d` là quãng tính từ vạch xuất phát, `off` là lệch sang phải so với tim đường. */
export class Track {
  constructor(def, step = 1) {
    this.def = def; this.w = def.w; const P = def.pts, n = P.length, raw = [], M = 24;
    for (let i = 0; i < n; i++) { const [a, b, c, e] = [-1, 0, 1, 2].map((k) => P[(i + k + n) % n]); for (let j = 0; j < M; j++) { const t = j / M; raw.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * t * t * t))); if (def.floor !== undefined) raw.at(-1)[1] = Math.max(def.floor, raw.at(-1)[1]); } }
    const D = [0]; for (let i = 1; i <= raw.length; i++) D.push(D[i - 1] + Math.hypot(...raw[i % raw.length].map((v, q) => v - raw[i - 1][q])));
    this.len = D.at(-1); const N = this.n = Math.round(this.len / step), p0 = (def.start ?? 0) * this.len; this.step = this.len / N; this.s = []; let k = 0; const at = (d) => { d = ((d % this.len) + this.len) % this.len; if (d < D[k]) k = 0; while (D[k + 1] <= d) k++; const f = (d - D[k]) / (D[k + 1] - D[k]), a = raw[k], b = raw[(k + 1) % raw.length]; return a.map((v, q) => v + (b[q] - v) * f); };
    for (let i = 0; i < N; i++) { const [x, y, z] = at(p0 + i * this.step); this.s.push({ x, y, z, d: i * this.step }); }
    this.s.forEach((s, i) => { const a = this.s[(i - 1 + N) % N], b = this.s[(i + 1) % N], l = Math.hypot(b.x - a.x, b.z - a.z); s.tx = (b.x - a.x) / l; s.tz = (b.z - a.z) / l; s.rx = -s.tz; s.rz = s.tx; s.up = (b.y - a.y) / l; s.ry = Math.atan2(s.tx, s.tz); });
    this.s.forEach((s, i) => { const R = 5, a = this.s[(i - R + N) % N], b = this.s[(i + R) % N]; s.k = (a.tx * b.tz - a.tz * b.tx) / (2 * R * this.step); }); // > 0 là cua sang phải
    this.s.forEach((s, i) => { let q = 0; for (let j = -9; j <= 9; j++) q += this.s[(i + j + N) % N].k; s.bank = Math.max(-1, Math.min(1, q / 19 * 22)) * (def.bank ?? 0) * (def.floor === undefined ? 1 : Math.min(1, Math.max(0, s.y - def.floor) / 2)); }); // sát sàn thì để phẳng, khỏi chìm một bên
    const pick = (f, off = 0) => ({ d: ((f * this.len - p0) % this.len + this.len) % this.len, off }); // f tính theo vòng gốc của pts
    this.boosts = def.boosts.map(([f, o]) => pick(f, o)); this.ramps = def.ramps.map((f) => pick(f)); this.gifts = def.gifts.map((f) => pick(f));
  }
  at(d) { d = ((d % this.len) + this.len) % this.len; const f = d / this.step, i = Math.floor(f) % this.n, a = this.s[i], b = this.s[(i + 1) % this.n], t = f - Math.floor(f), o = {}; for (const k of ['x', 'y', 'z', 'tx', 'tz', 'rx', 'rz', 'up', 'bank', 'k']) o[k] = a[k] + (b[k] - a[k]) * t; o.ry = Math.atan2(o.tx, o.tz); return o; }
  /** Điểm trên mặt đường. Cua phải thì mép phải hạ xuống. */
  point(d, off = 0, h = 0) { const s = this.at(d); return { ...s, x: s.x + s.rx * off, y: s.y - Math.tan(s.bank) * off + h, z: s.z + s.rz * off }; }
  /** Chỗ gần nhất trên đường. `hint` là chỉ số lần trước để không nhảy sang nhánh cầu vượt. */
  near(x, z, hint = -1, y = null) {
    let best = -1, bd = Infinity; const go = (i) => { const s = this.s[(i + this.n) % this.n], q = (s.x - x) ** 2 + (s.z - z) ** 2 + (y === null ? 0 : ((s.y - y) * 2) ** 2); if (q < bd) { bd = q; best = (i + this.n) % this.n; } };
    if (hint >= 0) for (let i = hint - 14; i <= hint + 14; i++) go(i); else for (let i = 0; i < this.n; i++) go(i);
    const s = this.s[best], dx = x - s.x, dz = z - s.z; return { i: best, d: (s.d + dx * s.tx + dz * s.tz + this.len) % this.len, off: dx * s.rx + dz * s.rz, dist: Math.sqrt(bd) };
  }
}
