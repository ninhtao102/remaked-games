// Tiếng động và tiếng nền của phim truyện (docs/games/em-be-xoai-phim.md). Giây tính theo cảnh lúc hình bắt đầu diễn, khớp với canh-phim.js.
const lap = (n, tu, cach, ten, vol, them = 0) => Array.from({ length: n }, (_, i) => [+(tu + i * cach).toFixed(2), ten, vol, (i % 2 ? 0.25 : -0.25) + them, i % 2 ? 0.9 : 1.05]);
/** nen: tiếng nền. dong: [giây, tên tiếng, to nhỏ, trái phải, cao thấp]. Có giọng đọc thì tiếng động tự nhỏ lại. */
export const TIENG = {
  'goc-cay': { nen: ['breeze', 'bird'] },
  'khi-da': { nen: ['breeze'], dong: [[1.5, 'daNut', 0.8], [2.4, 'trungNo', 0.8], [3.3, 'khiKeu', 0.5, 0], [4.9, 'khiKeu', 0.3, -0.6, 1.15], [5.8, 'khiKeu', 0.3, 0.6, 1.25]] },
  'long-cung': { nen: ['bien', 'bong'], dong: [[0.1, 'tom', 0.7], [2.4, 'clang', 0.45, 0.1, 0.7]] },
  'dai-nao': { nen: [], dong: [[0.5, 'swipe', 0.7], [1.1, 'clang', 0.4, -0.5], [1.9, 'bump', 0.5, 0.5], [2.7, 'clang', 0.4, 0.5, 1.1], [3.5, 'swipe', 0.6, -0.2], [3.9, 'bump', 0.5, -0.5]] },
  'ngu-hanh': { nen: ['wind'], dong: [[1.05, 'whooshIn', 0.9], [1.5, 'daSap', 0.9]] },
  'thay-tro': { nen: ['breeze', 'bird'], dong: lap(14, 0.5, 0.39, 'stepWood', 0.5) },
  'cau-treo': { nen: ['lua', 'river'], dong: [[1.2, 'keoNa', 0.25, -0.4, 0.7], [3.6, 'keoNa', 0.25, 0.4, 0.75]] },
  'hoc-cay': { nen: ['wind'], dong: [[0.8, 'spawn', 0.7], [1.7, 'hutGio', 1], ...lap(4, 3.7, 0.24, 'thaXuong', 0.45)] },
  'kho-kinh': { nen: [], dong: [...lap(6, 0.55, 0.16, 'bump', 0.4), [1.35, 'latTrang', 0.8, -0.5, 1.2], [1.75, 'latTrang', 0.7, 0.5, 1.3], [2.2, 'latTrang', 0.6, 0, 1.4]] },
  'chuong-vang': { nen: [], dong: [[0.6, 'whooshIn', 0.6], [1.5, 'chuongDong', 1]] },
  'roi-xuong': { nen: ['wind'], dong: [[0.1, 'thaXuong', 0.8]] },
  'roi-kinh': { nen: ['wind'], dong: [[3.2, 'latTrang', 0.4, -0.4, 1.3], [5.1, 'latTrang', 0.4, 0.4, 1.4]] },
  'hoa-than': { nen: ['wind'], dong: [0, 1, 2, 3].flatMap((i) => [[0.9 + i * 0.75, 'pop', 0.9, i * 0.4 - 0.6, 1 + i * 0.08], [0.98 + i * 0.75, 'twinkle', 0.7, i * 0.4 - 0.6, 1 + i * 0.08]]) },
  'nho-loi': { nen: ['wind'], dong: [[0.4, 'charmLand', 0.8]] },
  'trung-da': { nen: ['wind', 'bien'], dong: [...lap(6, 2.3, 0.35, 'daLan', 0.9), [4.3, 'fall', 0.7]] },
  ram: { nen: [], dong: [[0, 'hit', 1], [0.03, 'daSap', 1], [0.45, 'trungNo', 0.9]] },
};
