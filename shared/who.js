// Cấu hình và bộ nhân vật đang dùng, lấy một lần khi mở trang. Mọi trang chơi đều qua đây.
import { HERO, playable, heroV } from './roster.js';

export const OPT = await fetch('/api/options').then((r) => r.json()).catch(() => ({}));
export const ART = { hero: {}, map: {}, item: {}, hub: {}, music: {}, xe: {}, duong: {}, do: {}, off: [], ...OPT.art };
/** Mã các nhân vật được chọn khi chơi. */
export const WHO = playable(ART);
export const nameOf = (id) => HERO[id]?.name ?? 'Bạn nhỏ';
export const versionOf = (id) => heroV(ART, id);
/** Version để mặc đồ trong Baby Mango. Version 1 không có chỗ mặc đồ nên dùng Version 2. */
export const versionMac = (id) => Math.max(2, versionOf(id));
/** Chân dung nhỏ, chụp sẵn bằng tools/chan-dung.mjs. */
export const face = (id) => `<img class="mat" src="/shared/mat/${id}-${versionOf(id)}.webp" alt="" draggable="false">`;
export const PCOLORS = ['#e23d28', '#1f7fd1', '#f0a800', '#2f9e44', '#9a4fd0', '#ff7ab0', '#00a7a7', '#8a5a2b'];
