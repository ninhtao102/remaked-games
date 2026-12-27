/** Số giả ngẫu nhiên 0..1 theo thứ tự, lần nào cũng ra như nhau. Cùng công thức với ve.js, tách riêng để hình phẳng không phải nạp three. */
export const noise = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
