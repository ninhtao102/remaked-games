// Kiểu vận động "nghiêng": nghiêng điện thoại về hướng nào thì cần gạt về hướng đó. Chỉ có phép tính, để test bằng node.
/** Trọng lực (g.x, g.y, g.z) đổi ra trục của màn hình đang xoay `goc` độ. iPhone báo dấu ngược với Android nên lật lại. */
export function truc({ x, y, z }, goc = 0, ios = false) { const s = ios ? -1 : 1, a = goc * Math.PI / 180, l = Math.hypot(x, y, z) || 1, gx = x * s / l, gy = y * s / l; return { x: gx * Math.cos(a) - gy * Math.sin(a), y: gx * Math.sin(a) + gy * Math.cos(a) }; }
/** Lệch so với tư thế cầm lúc bắt đầu, nghiêng khoảng 22 độ là hết cần. Nghiêng rất ít thì coi như đứng yên. */
export function nghieng(q, goc0) { let x = (goc0.x - q.x) / 0.38, y = (goc0.y - q.y) / 0.38; const l = Math.hypot(x, y); if (l < 0.16) return { x: 0, y: 0 }; if (l > 1) { x /= l; y /= l; } return { x, y }; }
