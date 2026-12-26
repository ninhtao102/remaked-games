// Bài thử vận động: đọc lệnh, chấm xem máy hiểu đúng không (docs/14-van-dong.md). Mỗi bước: { noi, nho, giay, dau, cham(r), gia }.
// `dau`: bỏ qua bấy nhiêu giây đầu cho người ta kịp đổi thế. `gia`: thế của người giả khi chạy thử không cần camera.
const X = ['xuong', 'xuong'], L = ['len', 'len'], T = ['len', 'xuong'], P = ['xuong', 'len'];
export const TRO = { trung: 'Trò 1, trứng đá', xichlo: 'Xích Lô kiểu võ', na: 'Trò 2, bắn ná' };
const goc = [['Nhìn thẳng màn hình', '', 0, (h) => Math.abs(h) < 20], ['Xoay PHẢI một nửa', 'mắt vẫn nhìn màn hình', 32, (h) => h > 15 && h < 80], ['Xoay PHẢI hết cỡ', 'khoảng 60 độ là đủ', 60, (h) => h > 60], ['Nhìn thẳng màn hình', '', 0, (h) => Math.abs(h) < 20], ['Xoay TRÁI một nửa', 'mắt vẫn nhìn màn hình', -32, (h) => h < -15 && h > -80], ['Xoay TRÁI hết cỡ', 'khoảng 60 độ là đủ', -60, (h) => h < -60]];

/** that: người thật cần thời gian đọc lệnh rồi mới đổi thế (anh đổi thế sau khi chữ hiện 0,7 tới 1,5 giây, tivi nối AirPlay), và xuống tấn lâu thì mỏi, nên lệnh chậm hơn, ít lượt hơn. */
export function kich(tro, rnd = Math.random, that = false) {
  const ra = [], cham = that ? 1.5 : 0, sau = (l) => (that ? l.slice(0, 4) : l);
  if (tro === 'trung') {
    for (const [noi, nho, q, dung] of goc) ra.push({ muc: 'Hướng ngực', noi, nho, giay: 2.6, dau: 1.5, cham: (r) => dung(r.huong), so: (r) => r.goc, gia: { quay: q, tay: X } });
    let truoc = -1; for (let i = 0; i < 20; i++) { const quay = i < 8 ? 0 : i < 14 ? 60 : -60; if (i === 8 || i === 14) ra.push({ noi: quay > 0 ? 'Xoay PHẢI hết cỡ' : 'Xoay TRÁI hết cỡ', nho: 'rồi giữ nguyên hướng đó', giay: 2.2, gia: { quay, tay: X } }); let k; do k = Math.floor(rnd() * 3); while (k === truoc); truoc = k; ra.push({ muc: 'Hai tay, một tay, buông', noi: ['BUÔNG TAY', 'MỘT TAY', 'HAI TAY'][k], nho: ['đứng yên', 'lùi', 'tiến'][k], giay: 1.7, dau: 1, cham: (r) => r.tay === k, gia: { quay, tay: [X, i % 2 ? T : P, L][k] } }); }
  } else if (tro === 'xichlo') {
    const chay = { tan: 0.8, tay: ['thang', 'thang'] }; ra.push({ noi: 'Xuống tấn, hai tay thẳng trước ngực', nho: 'giữ thế chạy', giay: 3, gia: chay }, { muc: 'Giữ thế chạy 15 giây, không tự cua', noi: 'GIỮ THẾ CHẠY', nho: '15 giây', giay: 15, dau: 0, het: true, cham: (r) => r.ga && r.x === 0, gia: chay });
    for (const d of sau([-1, 1, 1, -1, 1, -1])) ra.push({ muc: 'Squat sang bên, cua bên đó', noi: d < 0 ? 'SQUAT SANG TRÁI' : 'SQUAT SANG PHẢI', nho: 'hai tay vẫn thẳng trước ngực', giay: 2, dau: 1.1, cham: (r) => r.ga && Math.sign(r.x) === d, gia: { sang: d, tan: 0.7, tay: ['thang', 'thang'] } }, { muc: 'Xuống tấn lại thì chạy thẳng', noi: 'XUỐNG TẤN GIỮA', nho: '', giay: 1.6, dau: 1, cham: (r) => r.ga && r.x === 0, gia: chay });
    for (const d of sau([1, -1, -1, 1, -1, 1])) ra.push({ muc: 'Lunge, cua bên chân bước', noi: d < 0 ? 'LUNGE CHÂN TRÁI' : 'LUNGE CHÂN PHẢI', nho: 'bước chân đó ra trước, gập gối', giay: 2, dau: 1.1, cham: (r) => r.ga && Math.sign(r.x) === d, gia: { buoc: d, tan: 0.8, tay: ['thang', 'thang'] } }, { muc: 'Xuống tấn lại thì chạy thẳng', noi: 'XUỐNG TẤN GIỮA', nho: '', giay: 1.6, dau: 1, cham: (r) => r.ga && r.x === 0, gia: chay });
    for (let i = 0; i < (that ? 2 : 3); i++) ra.push({ noi: 'ĐỨNG THẲNG DẬY', nho: 'hai tay vẫn thẳng', giay: 1.6, dau: 1, muc: 'Đứng dậy thì xe dừng', cham: (r) => !r.ga, gia: { tay: ['thang', 'thang'] } }, { noi: 'XUỐNG TẤN', nho: '', giay: 1.4, gia: chay });
    const l = [-1, 1].flatMap((d) => Array(that ? 5 : 10).fill(d)); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    for (const d of l) ra.push({ muc: d < 0 ? 'Đấm TRÁI, cua trái' : 'Đấm PHẢI, cua phải', noi: d < 0 ? 'ĐẤM TRÁI' : 'ĐẤM PHẢI', nho: d < 0 ? 'tay phải gạt' : 'tay trái gạt', giay: 1.6, dau: 0.9, cham: (r) => Math.sign(r.x) === d, gia: { tan: 0.8, tay: d < 0 ? ['cheo', 'gat'] : ['gat', 'cheo'] } }, { noi: 'HAI TAY THẲNG', nho: '', giay: 1.1, gia: chay });
  } else for (let i = 0; i < 10; i++) ra.push({ muc: 'Co người', noi: 'CO LẠI', nho: 'chụm hai tay trước ngực', giay: 1.8 + rnd() * 0.8, dau: 1.2, cham: (r) => r.co, gia: { tan: i % 2 ? 0.9 : 0, tay: ['chum', 'chum'] } }, { muc: 'Vươn', noi: 'VƯƠN!', nho: 'hai tay lên trời', giay: 1.4, dem: true, gia: { tay: L } });
  return ra.map((b) => (b.het ? { ...b, dau: b.dau + cham } : { ...b, giay: b.giay + cham, ...(b.dau != null ? { dau: b.dau + cham * 0.9 } : {}) }));
}

/** Ghi kết quả của một người qua các bước. */
export class Cham {
  constructor() { this.muc = {}; this.b = null; }
  buoc(b) { this.xong(); this.b = b; this.lay = []; this.lan0 = null; this.luc = null; }
  /** r: kết quả động tác ở hình này, s: giây từ đầu bước. */
  ghi(r, s) { const b = this.b; if (!b?.muc) return; if (b.dem) { this.lan0 ??= r.lan - (r.vuon ? 1 : 0); if (r.lan > this.lan0) { this.luc ??= s; this.lan1 = r.lan - this.lan0; } return; } const ok = b.cham(r); if (ok) this.luc ??= s; else if (!b.het) this.luc = null; if (s >= b.dau) this.lay.push([ok, b.so?.(r)]); }
  xong() {
    const b = this.b; this.b = null; if (!b?.muc) return; const m = (this.muc[b.muc] ??= { dung: 0, tong: 0, cham: [], so: [] }); m.tong++;
    const n = this.lay.length, dung = b.dem ? this.luc != null && this.lan1 === 1 : n > 0 && this.lay.filter((q) => q[0]).length / n >= (b.het ? 0.98 : 0.6); if (dung) { m.dung++; if (this.luc != null && !b.het) m.cham.push(this.luc); } else (m.sai ??= []).push(b.noi);
    if (b.so && n) { const v = this.lay.map((q) => q[1]), tb = v.reduce((a, c) => a + c, 0) / n; m.so.push([b.noi, Math.round(tb), Math.round(Math.max(...v) - Math.min(...v))]); }
  }
}
