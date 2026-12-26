// Mọi cấu hình bật tắt được của Xóm Quậy, khai báo một chỗ.
// live: true nghĩa là game đã đọc cấu hình này. false thì admin ghi rõ "chưa nối vào game".
const on = (key, label, live = false, def = true) => ({ key, label, type: 'bool', def, live });
const num = (key, label, def, min, max, live = false) => ({ key, label, type: 'num', def, min, max, live });
const sel = (key, label, def, list, live = false) => ({ key, label, type: 'sel', def, list, live });
export const OPTIONS = [
  { group: 'Game hiện ở sảnh', items: [on('game.non-bay', 'Nón Bay', true), on('game.xich-lo', 'Xích Lô Thần Tốc', true), on('game.em-be-xoai', 'Baby Mango: New World Adventure', true)] },
  { group: 'Thế giới', items: [on('world.lang', 'Làng quê (sân và đồ trong Nón Bay)', true), on('world.dochoi', 'Đồ chơi (sân và đồ trong Nón Bay)', true), on('world.vutru', 'Vũ trụ kẹo màu (sân và đồ trong Nón Bay)', true)] },
  { group: 'Sảnh', items: [sel('hub.v', 'Version hình sảnh', 'auto', { auto: 'Tự chọn theo sức máy', 1: 'Version 1, nhẹ nhất', 2: 'Version 2, vừa', 3: 'Version 3, đẹp nhất' }, true), sel('hub.season', 'Mùa', 'auto', { auto: 'Theo ngày thật', xuan: 'Xuân', ha: 'Hạ', thu: 'Thu', dong: 'Đông' }, true), sel('hub.weather', 'Thời tiết', 'auto', { auto: 'Tự động', sun: 'Nắng', cloud: 'Mây', rain: 'Mưa', storm: 'Giông', wind: 'Gió', snow: 'Tuyết', fog: 'Sương' }, true), sel('hub.phase', 'Buổi', 'auto', { auto: 'Theo giờ thật', dawn: 'Bình minh', day: 'Ngày', dusk: 'Hoàng hôn', night: 'Tối' }, true)] },
  { group: 'Xích Lô Thần Tốc', items: [sel('xl.v', 'Version hình xe, đường đua, món đồ', 'auto', { auto: 'Tự chọn theo sức máy', 1: 'Version 1, nhẹ nhất', 2: 'Version 2, vừa', 3: 'Version 3, đẹp nhất' }, true), sel('xl.assist', 'Hỗ trợ lái (kéo nhẹ xe về giữa đường)', 'auto', { auto: 'Chỉ ở mức Dễ', on: 'Luôn bật', off: 'Luôn tắt' }, true)] },
  { group: 'Baby Mango', items: [sel('bm.v', 'Version hình các trò', 'auto', { auto: 'Tự chọn theo sức máy', 1: 'Version 1, nhẹ nhất', 2: 'Version 2, vừa', 3: 'Version 3, đẹp nhất' }, true)] },
  { group: 'Âm thanh và hiệu ứng', items: [num('snd.music', 'Âm lượng nhạc (0 đến 10)', 7, 0, 10, true), num('snd.sfx', 'Âm lượng tiếng động (0 đến 10)', 7, 0, 10, true), num('snd.amb', 'Âm lượng tiếng nền (0 đến 10)', 7, 0, 10, true), on('snd.voice', 'Giọng nhân vật', true), on('snd.doc', 'Giọng đọc hướng dẫn', true), num('snd.docAm', 'Âm lượng giọng đọc (0 đến 10)', 8, 0, 10, true), sel('snd.docToc', 'Tốc độ giọng đọc', '3', { 1: 'Rất chậm', 2: 'Chậm', 3: 'Vừa', 4: 'Nhanh', 5: 'Rất nhanh' }, true), on('pad.sound', 'Tiếng trên điện thoại', true), on('pad.buzz', 'Rung điện thoại', true), on('fx.small', 'Hiệu ứng nhỏ (bụi chân, chữ bay, vòng sáng)', true)] },
  { group: 'Tay cầm và vận động', items: [on('motion.phone', 'Vận động bằng điện thoại', true), on('motion.webcam', 'Vận động bằng camera (nút Vận động ở sảnh và trong game)', true)] },
  { group: 'Nón Bay: chế độ', items: [on('nb.mode.tudo', 'Đấu tự do', true), on('nb.mode.phe', 'Hai phe', true), on('nb.mode.trong', 'Giữ Trống', true), num('nb.goal', 'Điểm để thắng đấu tự do', 8, 3, 20, true)] },
  { group: 'Nón Bay: bùa', items: [on('nb.charm.ba', 'Ba', true), on('nb.charm.to', 'Khổng lồ', true), on('nb.charm.lua', 'Lửa', true), on('nb.charm.giap', 'Giáp', true), on('nb.charm.gio', 'Gió', true), on('nb.charm.vi', 'Hoán vị', true)] },
];
export const FLAT = new Map(OPTIONS.flatMap((g) => g.items).map((o) => [o.key, o]));
export const defaults = () => Object.fromEntries([...FLAT.values()].map((o) => [o.key, o.def]));
export function valid(key, v) { const o = FLAT.get(key); if (!o) return false; return o.type === 'bool' ? typeof v === 'boolean' : o.type === 'num' ? Number.isInteger(v) && v >= o.min && v <= o.max : Object.hasOwn(o.list, v); }
