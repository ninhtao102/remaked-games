// Mục Baby Mango trong trang admin, phần truyện đợt 1: màn chờ, bản đồ chương 1, địa danh, bảng lời kể, bảng cộng kinh.
import { THREE } from '/shared/stage.js';
import { tronBo } from '/shared/art/trang-phuc.js';
import { WHO, versionMac, versionOf } from '/shared/who.js';
import * as TR from '/shared/art/bang-truyen.js';
import * as BANG from '/shared/art/bang-tay-du.js';
import { DIEM } from '/shared/art/ban-do.js';
import { chupChay } from '/shared/art/chay.js';
import { AI, C, TEN, man } from '/admin/bm-mau.js';
import { TRO } from '/games/em-be-xoai/danh-sach.js';
import { CAU_VUI, LOI_KE } from '/games/em-be-xoai/truyen.js';

const TENTRO = Object.fromEntries(TRO.map((t) => [t.so, t.ten])), A = await TR.napTruyen(), mat = await Promise.all(AI.map(([id]) => { const i = new Image(); i.src = `/shared/mat/${id}-${versionOf(id)}.webp`; return i.decode().then(() => i, () => null); }));
const NOI = ['Trứng đá nứt trên đỉnh núi, cây đào', 'Thác nước, cầu vồng, cái ná', 'Đền học phép, chảo ớt bốc lửa', 'Cột vàng giữa cổng vỏ sò', 'Đống lửa, trống, nốt nhạc', 'Núi há miệng, trăng khuyết, dơi', 'Quyển sổ mở, vết mực bốn màu', 'Hai ngựa ló đầu, cuộn cỏ, trên mây', 'Tháp đào trên bàn tiệc', 'Đinh ba, cờ con mắt thứ ba', 'Bàn tay vàng chụp xuống ô đỏ'];
export const KINDS = {
  trcho: { label: 'Truyện: Màn chờ', note: 'Bốn bạn chạy là đúng bốn bạn đang chơi, mặc đúng đồ đã phối. Nạp xong là vào trò luôn, câu vui chỉ hiện chữ.', cams: [''], wide: true, list: [man('cho-thuong', 'Màn chờ thường', 'Giấy cũ, núi vẽ nét đang trôi, thanh chờ sơn mài'), man('cho-trum', 'Màn chờ trận cuối chương', 'Mây sấm, sóng vảy cá, nơi đánh trùm ở giữa, bốn bạn chạy trên thanh chờ')] },
  trban: { label: 'Truyện: Bản đồ chương 1', note: 'Chơi rồi thì sáng và đóng dấu, chưa chơi thì hơi dịu, trò chưa làm thì mờ trong mây. Nơi nào cũng tới được, không khóa.', cams: [''], wide: true, list: [man('ban-xa', 'Nhìn cả chương', 'Mười một địa danh, đường chấm vàng, kinh của bốn bạn ở cột bên trái'), man('ban-gan', 'Nhìn gần', 'Đứng ở một nơi, chờ bấm chọn'), man('ban-di', 'Đang đi', 'Bốn bạn nối đuôi chạy sang nơi tiếp theo'), man('ban-tram', 'Sáu trạm giữa đường', 'Vẽ sẵn cho đợt 3: cuộn giấy là trạm chuyện, bánh xe là trạm chọn đường')] },
  trnoi: { label: 'Truyện: Mười một địa danh', note: 'Lớn là lúc đã chơi. Hai hình nhỏ là lúc chưa chơi và lúc trò chưa làm.', cams: [''], wide: true, list: NOI.map((s, i) => man(`noi-${i + 1}`, `${i + 1}. ${TENTRO[i + 1]}`, s)) },
  trbang: { label: 'Truyện: Lời kể và bảng kinh', note: 'Chữ sáng dần theo giọng Trúc Ly. Kinh bay vào từng bạn rồi mới đổi hạng.', cams: [''], wide: true, list: [man('loi-ke', 'Bảng lời kể', 'Mở khi tới một nơi, bấm một cái là qua'), man('loi-trum', 'Lời kể trận cuối chương', 'Khung đỏ có mây, dấu gấp đôi'), man('bang-kinh', 'Bảng cộng kinh', 'Hiện trên bản đồ sau mỗi trò')] },
};
const DOI = [[], []]; // ảnh chạy, chụp một lần
const chay = (R) => { if (!DOI[0].length) DOI[0] = AI.map(([id, b], i) => chupChay(R, { id, v: versionMac(id), color: C[i], bo: tronBo(b) })); return DOI[0]; };
const ds = (l) => l.map((kinh, i) => ({ kinh, mat: mat[i] }));
export function studio(kind, { id }, v, { cam }) {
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
