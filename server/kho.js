import { defaults, valid } from '../shared/options.js';

const STATUS = new Set(['cho', 'duyet', 'sua']);
/** Những loại duyệt được nhiều version cùng lúc, bản nào chạy là theo cấu hình hoặc sức máy. Trò mới của Baby Mango thì thêm mã hình vào đây. */
const MANY = new Set(['hub', 'xe', 'duong', 'do', 'phuc', 'trung', 'vach', 'canh', 'man', 'na', 'ho', 'man2', 'ot', 'dang', 'san3', 'man3', 'cot4', 'dang4', 'canh4', 'man4', 'san5', 'dang5', 'canh5', 'man5', 'tuong6', 'dang6', 'canh6', 'man6', 'sach7', 'vua7', 'canh7', 'man7', 'ngua8', 'dang8', 'canh8', 'man8', 'dao9', 'dang9', 'canh9', 'man9', 'trphim', 'trtranh', 'trcho', 'trban', 'trnoi', 'trbang', 'vd']), LOAI = ['hero', 'map', 'item', ...MANY];
const MA = new RegExp(`^(?:(${LOAI.join('|')}):[a-z][a-z0-9-]{0,29}|(nhac):(?:sanh|choi|ketqua|nhay5))$`);
/** Thêm vào kho những mục duyệt chỉ có ở `nha`. Mục nào kho đã có thì giữ nguyên. Trả về số mục vừa thêm. */
export function boSung(kho, nha) { let n = 0; for (const [id, r] of Object.entries(nha.review ?? {})) if (!Object.hasOwn(kho.review, id)) { kho.review[id] = r; n++; } return n; }
/** Luật của kho duyệt, không biết dữ liệu cất ở đâu. Bản trong nhà cất ra file (admin.js), bản Cloudflare cất trong kho của Cloudflare (cloudflare/kho.js). */
export class KhoDuyet {
  constructor() { this.data = { options: {}, review: {} }; }
  /** Đọc lại nếu nơi cất vừa bị chỗ khác ghi vào. */
  doc() {}
  save() {}
  options() { this.doc(); return { ...defaults(), ...Object.fromEntries(Object.entries(this.data.options).filter(([k, v]) => valid(k, v))) }; }
  /** Hình và nhạc đã duyệt, theo loại: { map: { dinh: 3 }, hub: { dao: [1, 2, 3] }, music: { sanh: [1, 4] }, … }. `off` là những thứ đã tắt ở admin. */
  art() {
    this.doc(); const o = { ...Object.fromEntries(LOAI.map((k) => [k, {}])), music: {}, off: [] };
    for (const [id, r] of Object.entries(this.data.review)) { const [k, n] = id.split(':'); if (k === 'nhac') { const l = (r.vs ?? [r.v]).filter((v) => v > 0 || n === 'nhay5'); /* trò nhảy: 0 là bài em soạn, cũng là một bài */ if (r.status === 'duyet' && l.length) o.music[n] = l; continue; } if (!o[k]) continue; if (r.on === false) o.off.push(id); else if (r.status === 'duyet') o[k][n] = MANY.has(k) ? r.vs ?? [r.v ?? 1] : r.v ?? 1; }
    return o;
  }
  setOption(k, v) { if (!valid(k, v)) return false; this.doc(); this.data.options[k] = v; this.save(); return true; }
  setReview(id, r) {
    // Hình: version 1 đến 3, riêng nhân vật có 4 là bộ quân cờ. Nhạc: số thứ tự bài trong admin/nhac.js, 0 là giữ nhạc cũ.
    const kind = MA.exec(id), V = { hero: [1, 2, 3, 4], nhac: [0, 1, 2, 3, 4] }[kind?.[1] ?? kind?.[2]] ?? [1, 2, 3];
    if (!kind || !STATUS.has(r?.status) || typeof r.on !== 'boolean' || !V.includes(r.v)) return false;
    // Sảnh và hình Xích Lô duyệt được nhiều version, nhạc duyệt được nhiều bài. Nhạc cũ (0) thì đứng một mình.
    let vs = (MANY.has(id.split(':')[0]) || id.startsWith('nhac:')) && Array.isArray(r.vs) ? V.filter((v) => r.vs.includes(v)) : null; if (vs?.includes(0) && vs.length > 1 && id !== 'nhac:nhay5') vs = vs.filter(Boolean); if (vs && !vs.length && r.status === 'duyet') return false;
    this.doc(); this.data.review[id] = { status: r.status, note: String(r.note ?? '').slice(0, 500), on: r.on, v: r.v, ...(vs?.length ? { vs } : {}), at: new Date().toISOString() }; this.save(); return true;
  }
}
