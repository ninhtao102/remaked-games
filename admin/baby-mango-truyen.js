// Mục Baby Mango trong trang admin, phần truyện đợt 1: màn chờ, bản đồ chương 1, địa danh, bảng lời kể, bảng cộng kinh.
import { THREE } from '/shared/stage.js';
import { tronBo } from '/shared/art/trang-phuc.js';
import { WHO, versionMac, versionOf } from '/shared/who.js';
import * as TR from '/shared/art/bang-truyen.js';
import * as BANG from '/shared/art/bang-tay-du.js';
import { DIEM } from '/shared/art/ban-do.js';
import { chupChay } from '/shared/art/chay.js';
import { makePhim, phuDe } from '/shared/art/phim.js';
import { PHIM } from '/games/em-be-xoai/loi-phim.js';
import { AI, C, TEN, man } from '/admin/bm-mau.js';
import { TRO } from '/games/em-be-xoai/danh-sach.js';
import { CAU_VUI, LOI_KE } from '/games/em-be-xoai/truyen.js';

const TENTRO = Object.fromEntries(TRO.map((t) => [t.so, t.ten])), A = await TR.napTruyen(), mat = await Promise.all(AI.map(([id]) => { const i = new Image(); i.src = `/shared/mat/${id}-${versionOf(id)}.webp`; return i.decode().then(() => i, () => null); }));
const NOI = ['Trứng đá nứt trên đỉnh núi, cây đào', 'Thác nước, cầu vồng, cái ná', 'Đền học phép, chảo ớt bốc lửa', 'Cột vàng giữa cổng vỏ sò', 'Đống lửa, trống, nốt nhạc', 'Núi há miệng, trăng khuyết, dơi', 'Quyển sổ mở, vết mực bốn màu', 'Hai ngựa ló đầu, cuộn cỏ, trên mây', 'Tháp đào trên bàn tiệc', 'Đinh ba, cờ con mắt thứ ba', 'Bàn tay vàng chụp xuống ô đỏ'];
const TEN_CANH = { 'goc-cay': 'Quyển sách dưới gốc cây', 'khi-da': 'Khỉ đá ra đời', 'long-cung': 'Xin gậy vàng', 'dai-nao': 'Đại náo Thiên Cung', 'ngu-hanh': 'Dưới núi Ngũ Hành', 'thay-tro': 'Đủ bốn thầy trò', 'cau-treo': 'Đường tới Tây Thiên', 'hoc-cay': 'Hốc cây sáng lên', 'kho-kinh': 'Rơi trúng kho kinh', 'chuong-vang': 'Chuông vàng úp xuống', 'roi-xuong': 'Rơi khỏi Tây Thiên', 'roi-kinh': 'Chương 1: rơi giữa trời', 'hoa-than': 'Hóa thành thầy trò', 'nho-loi': 'Nhớ lời Phật Tổ', 'trung-da': 'Bốn quả trứng đá', ram: 'Rầm!' };
const CANH_PHIM = Object.values(PHIM).flatMap((p) => p.canh.map(([m, loi], i) => man(m, `${i + 1}. ${TEN_CANH[m]}`, loi || 'Không đọc, chỉ có tiếng động')));
export const KINDS = {
  trphim: { label: 'Truyện: Phim, kiểu A sách nổi', note: 'Mười một cảnh mở đầu, năm cảnh vào chương 1. Bấm vào hình để xem cử động.', cams: [''], wide: true, list: CANH_PHIM },
  trtranh: { label: 'Truyện: Phim, kiểu B tranh động', note: 'Cùng 16 cảnh, để dành. Đổi kiểu ở Cấu hình, nhóm Baby Mango.', cams: [''], wide: true, list: CANH_PHIM },
  trcho: { label: 'Truyện: Màn chờ', note: 'Bốn bạn chạy là đúng bốn bạn đang chơi, mặc đúng đồ đã phối. Nạp xong là vào trò luôn, câu vui chỉ hiện chữ.', cams: [''], wide: true, list: [man('cho-thuong', 'Màn chờ thường', 'Giấy cũ, núi vẽ nét đang trôi, thanh chờ sơn mài'), man('cho-trum', 'Màn chờ trận cuối chương', 'Mây sấm, sóng vảy cá, nơi đánh trùm ở giữa, bốn bạn chạy trên thanh chờ')] },
  trban: { label: 'Truyện: Bản đồ chương 1', note: 'Chơi rồi thì sáng và đóng dấu, chưa chơi thì hơi dịu, trò chưa làm thì mờ trong mây. Nơi nào cũng tới được, không khóa.', cams: [''], wide: true, list: [man('ban-xa', 'Nhìn cả chương', 'Mười một địa danh, đường chấm vàng, kinh của bốn bạn ở cột bên trái'), man('ban-gan', 'Nhìn gần', 'Đứng ở một nơi, chờ bấm chọn'), man('ban-di', 'Đang đi', 'Bốn bạn nối đuôi chạy sang nơi tiếp theo'), man('ban-tram', 'Sáu trạm giữa đường', 'Vẽ sẵn cho đợt 3: cuộn giấy là trạm chuyện, bánh xe là trạm chọn đường')] },
  trnoi: { label: 'Truyện: Mười một địa danh', note: 'Lớn là lúc đã chơi. Hai hình nhỏ là lúc chưa chơi và lúc trò chưa làm.', cams: [''], wide: true, list: NOI.map((s, i) => man(`noi-${i + 1}`, `${i + 1}. ${TENTRO[i + 1]}`, s)) },
  trbang: { label: 'Truyện: Lời kể và bảng kinh', note: 'Chữ sáng dần theo giọng Trúc Ly. Kinh bay vào từng bạn rồi mới đổi hạng.', cams: [''], wide: true, list: [man('loi-ke', 'Bảng lời kể', 'Mở khi tới một nơi, bấm một cái là qua'), man('loi-trum', 'Lời kể trận cuối chương', 'Khung đỏ có mây, dấu gấp đôi'), man('bang-kinh', 'Bảng cộng kinh', 'Hiện trên bản đồ sau mỗi trò')] },
};
const DOI = [[], []]; // ảnh chạy, chụp một lần
const chay = (R) => { if (!DOI[0].length) DOI[0] = AI.map(([id, b], i) => chupChay(R, { id, v: versionMac(id), color: C[i], bo: tronBo(b) })); return DOI[0]; };
const ds = (l) => l.map((kinh, i) => ({ kinh, mat: mat[i] }));
const LOI = Object.fromEntries(Object.values(PHIM).flatMap((p) => p.canh.map((c) => [c[0], c]))), nguoi = (id, bo, color) => ({ id, v: versionMac(id), color, bo });
function phim(kieu, ten, { cam }) {
  let may = null, T = 0, G = 5.2; const tu = { T: 0 }, lam = (R) => { if (may) return; may = makePhim(kieu, { R, ghe: AI.map(([q, b], i) => nguoi(q, tronBo(b), C[i])), doc: [nguoi('xoai', null, C[0]), nguoi('de', null, C[1])] }); may.dat(ten); may.tick(0.4, T, G, 9); }, root = new THREE.Group(); if (kieu === 'sach') lam();
  // ảnh nhỏ: cảnh đã diễn được 5 giây. Mở to thì diễn lại từ đầu, mỗi vòng 9 giây.
  return { w: 960, h: 540, root: may?.s ?? root, tick: (dt, t) => { if (t < T) tu.T = 0; T = t; tu.T += dt; G = tu.T < 0.5 ? 5.2 : (tu.T - 0.5) % 9; may?.tick(dt, t, G, 9 - G); }, aim: () => { cam.position.set(0, 0, 5); }, ve: (R, w, h) => { lam(R); may.ve(R, w, h); }, over: (c, w, h) => { c.save(); c.scale(w / 1280, h / 720); may.over(c); phuDe(c, LOI[ten][1], (G - 0.6) / 4.2); c.restore(); } };
}
export function studio(kind, { id }, v, { cam }) {
  if (kind === 'trphim' || kind === 'trtranh') return phim(kind === 'trphim' ? 'sach' : 'tranh', id, { cam });
  let T = 0, chayDi = false, t0 = 0, doi = []; const root = new THREE.Group(), xong = [1, 2, 3, 4];
  const VE = {
    'cho-thuong': (c) => TR.manCho(c, { t: T, p: (T % 5) / 4.4, cau: CAU_VUI[Math.floor(T / 5) % CAU_VUI.length], doi }), 'cho-trum': (c) => TR.manChoTrum(c, { t: T, p: ((T + 2.2) % 5) / 4.4, cau: 'Chạy theo chỗ sáng, đừng đứng dưới bàn tay!', doi, A, so: 11, ten: TENTRO[11] }),
    'ban-xa': (c) => TR.banDo(c, { t: T, A, gan: 0, vi: 6, xong, coi: 5, ten: TENTRO, doi, ds: ds([14, 9, 6, 7]) }), 'ban-gan': (c) => TR.banDo(c, { t: T, A, gan: 1, vi: 1, xong: [1], coi: 2, ten: TENTRO, doi, ds: ds([5, 3, 1, 0]) }), 'ban-di': (c) => TR.banDo(c, { t: T, A, gan: 1, vi: 5 + ((T * 0.22 + 0.3) % 1), xong, coi: null, ten: TENTRO, doi, ds: ds([14, 9, 6, 7]), di: 1, goiY: false }), 'ban-tram': (c) => TR.banDo(c, { t: T, A, gan: 0, vi: 9, xong: [1, 2, 3, 4, 5, 6, 7], coi: 7, ten: TENTRO, doi, ds: ds([25, 17, 14, 7]), tram: true }),
    'loi-ke': (c) => { TR.banDo(c, { t: T, A, gan: 1, vi: 1, xong: [1], ten: TENTRO, doi, ds: ds([5, 3, 1, 0]), goiY: false }); TR.bangLoi(c, { t: T, A, so: 2, ten: TENTRO[2], cau: LOI_KE[2], u: (T + 2.5) % 8 / 6 }); }, 'loi-trum': (c) => { TR.banDo(c, { t: T, A, gan: 1, vi: 16, xong: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], co: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], ten: TENTRO, doi, ds: ds([31, 26, 19, 14]), goiY: false }); TR.bangLoi(c, { t: T, A, so: 11, ten: TENTRO[11], cau: LOI_KE[11], u: (T + 2.5) % 8 / 6, trum: true }); },
    'bang-kinh': (c) => { const u = ((T + 1.6) % 6) / 4.2; TR.banDo(c, { t: T, A, gan: 1, vi: 6, xong: [1, 2, 3, 4, 5], ten: TENTRO, doi, ds: ds([14, 9, 6, 7]), goiY: false }); TR.bangKinh(c, { t: T, A, u: Math.min(1, u), ds: [[14, 1], [9, 0], [6, 5], [7, 3]].map(([cu, them], i) => ({ ten: TEN[i], mat: mat[i], cu, them })) }); },
  };
  const noi = (c) => { const n = Number(id.slice(4)), d = DIEM.find((q) => q.so === n), S = (x, y, s, a) => a && c.drawImage(a, x - s / 2, y - s * 0.714, s, s); const k = 1.25, w = 1185, h = 667, kep = (v, m) => Math.max(0, Math.min(m, v)); c.drawImage(A.nen, kep(d.x - w * 0.37, 2560 - w) * k, kep(d.y - h * 0.62, 1440 - h) * k, w * k, h * k, 0, 0, 1280, 720); BANG.mo(c, 0.35); const y = 468 + Math.sin(T * 1.6) * 5; S(470, y, 700, A.noi[n]); S(1030, 300, 330, A.diu[n]); S(1030, 580, 330, A.mo[n]); BANG.chu(c, 'Chưa chơi', 1030, 372, 25, { kem: false }); BANG.chu(c, 'Chưa làm', 1030, 654, 25, { kem: false }); BANG.ruyBang(c, 470, 648, 620, 74, `${n}. ${TENTRO[n]}`); };
  const f = VE[id] ?? noi; return { w: 960, h: 540, root, tick: (dt, t) => { T = t; }, aim: () => { cam.position.set(0, 0, 5); }, ve: (R, w, h) => { doi = chay(R); R.setViewport(0, 0, w, h); R.clear(); }, over: (c, w, h) => { c.save(); c.scale(w / 1280, h / 720); f(c); c.restore(); } };
}
