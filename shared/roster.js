// Hai mươi lăm nhân vật của ba thế giới. Chỉ có dữ liệu, server cũng đọc file này.
export const WORLDS = { lang: 'Làng quê', dochoi: 'Đồ chơi', vutru: 'Vũ trụ kẹo màu' };
/** from: version hình thấp nhất nhân vật này có. */
export const HEROES = [
  { id: 'xoai', world: 'lang', name: 'Xoài', note: 'Em bé đội mũ quả xoài, nhân vật chính của Baby Mango', from: 2 },
  { id: 'de', world: 'lang', name: 'Be', note: 'Dê con sừng cong, râu nâu. Nhân vật của năm Đinh Mùi 2027' },
  { id: 'nghe', world: 'lang', name: 'Nghé', note: 'Trâu con sừng ngà, mũi to' },
  { id: 'vay', world: 'lang', name: 'Vảy', note: 'Tê tê nhiều lớp vảy, đuôi dài' },
  { id: 'voc', world: 'lang', name: 'Vọc', note: 'Voọc mặt sáng, đuôi trắng cuộn tròn' },
  { id: 'muop', world: 'lang', name: 'Mướp', note: 'Mèo mướp tai nhọn, má vằn' },
  { id: 'lac', world: 'lang', name: 'Lặc', note: 'Cò trắng cánh sẫm, mỏ dài' },
  { id: 'mai', world: 'lang', name: 'Mai', note: 'Rùa mai xanh viền vàng' },
  { id: 'tia', world: 'lang', name: 'Tía', note: 'Gà trống mào đỏ, đuôi ba màu' },
  { id: 'luclac', world: 'dochoi', name: 'Lúc Lắc', note: 'Lật đật đáy tròn, đẩy ngã lại tự đứng' }, { id: 'cotket', world: 'dochoi', name: 'Cót Két', note: 'Rô bốt thiếc có chìa vặn dây cót sau lưng' },
  { id: 'va', world: 'dochoi', name: 'Vá', note: 'Voi vải khâu nhiều mảnh, hai tai hai màu' }, { id: 'chip', world: 'dochoi', name: 'Chíp', note: 'Vịt nhựa đeo phao, thích nước' },
  { id: 'vu', world: 'dochoi', name: 'Vù', note: 'Con quay gỗ, lơ lửng trên mũi nhọn' }, { id: 'coc', world: 'dochoi', name: 'Cộc', note: 'Khối gỗ xếp lệch, mái nhà làm mũ' },
  { id: 'len', world: 'dochoi', name: 'Len', note: 'Cuộn len cắm hai que đan' }, { id: 'tutu', world: 'dochoi', name: 'Tu Tu', note: 'Đầu tàu gỗ phun khói' },
  { id: 'bip', world: 'vutru', name: 'Bíp', note: 'Một mắt to, râu phát tín hiệu' }, { id: 'tam', world: 'vutru', name: 'Tám', note: 'Sứa không gian bảy xúc tu, vẫn nhận là tám' },
  { id: 'vanh', world: 'vutru', name: 'Vành', note: 'Hành tinh nhỏ đeo hai vành đai' }, { id: 'trang', world: 'vutru', name: 'Trăng', note: 'Trăng khuyết đội mũ ngủ' },
  { id: 'may', world: 'vutru', name: 'Mây', note: 'Tinh vân bông xốp ba màu' }, { id: 'thach', world: 'vutru', name: 'Thạch', note: 'Tinh thể mọc gai trên đầu' },
  { id: 'choi', world: 'vutru', name: 'Chổi', note: 'Sao chổi, tóc là đuôi lửa' }, { id: 'phi', world: 'vutru', name: 'Phi', note: 'Nhà du hành tí hon trong bầu kính' },
];
export const HERO = Object.fromEntries(HEROES.map((h) => [h.id, h]));
/** Nhân vật được chọn khi chơi: đang bật, và đã duyệt hình. Tám con vật làng quê có sẵn hình version 1 nên luôn chơi được. */
const OLD = new Set(['de', 'nghe', 'vay', 'voc', 'muop', 'lac', 'mai', 'tia']);
export function playable(art) {
  const l = HEROES.filter((h) => !art?.off?.includes('hero:' + h.id) && (art?.hero?.[h.id] || OLD.has(h.id))).map((h) => h.id); return l.length >= 8 ? l : [...new Set([...l, ...OLD])];
}
export const heroV = (art, id) => art?.hero?.[id] ?? 1;
