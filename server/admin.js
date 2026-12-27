import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { defaults, valid } from '../shared/options.js';

const STATUS = new Set(['cho', 'duyet', 'sua']);
/** Những loại duyệt được nhiều version cùng lúc, bản nào chạy là theo cấu hình hoặc sức máy. Trò mới của Baby Mango thì thêm mã hình vào đây. */
const MANY = new Set(['hub', 'xe', 'duong', 'do', 'phuc', 'trung', 'vach', 'canh', 'man', 'na', 'ho', 'man2', 'ot', 'dang', 'san3', 'man3', 'cot4', 'dang4', 'canh4', 'man4', 'san5', 'dang5', 'canh5', 'man5', 'tuong6', 'dang6', 'canh6', 'man6', 'sach7', 'vua7', 'canh7', 'man7', 'trcho', 'trban', 'trnoi', 'trbang', 'vd']), LOAI = ['hero', 'map', 'item', ...MANY];
const MA = new RegExp(`^(?:(${LOAI.join('|')}):[a-z][a-z0-9-]{0,29}|(nhac):(?:sanh|choi|ketqua|nhay5))$`);
/** Kho cấu hình và kết quả duyệt, lưu ở data/admin.json. */
export class Store {
  constructor(file) {
    this.file = file; this.data = { options: {}, review: {} }; this.luc = 0; this.doc();
  }
  /** Có server khác vừa ghi vào cùng file thì đọc lại, không thì lần lưu sau sẽ xóa mất phần duyệt đó. */
  doc() { const t = fs.existsSync(this.file) ? fs.statSync(this.file).mtimeMs : 0; if (t === this.luc) return; if (t) this.data = { options: {}, review: {}, ...JSON.parse(fs.readFileSync(this.file, 'utf8')) }; this.luc = t; }
  options() { this.doc(); return { ...defaults(), ...Object.fromEntries(Object.entries(this.data.options).filter(([k, v]) => valid(k, v))) }; }
  /** Hình và nhạc đã duyệt, theo loại: { map: { dinh: 3 }, hub: { dao: [1, 2, 3] }, music: { sanh: [1, 4] }, … }. `off` là những thứ đã tắt ở admin. */
  art() {
    this.doc(); const o = { ...Object.fromEntries(LOAI.map((k) => [k, {}])), music: {}, off: [] };
    for (const [id, r] of Object.entries(this.data.review)) { const [k, n] = id.split(':'); if (k === 'nhac') { const l = (r.vs ?? [r.v]).filter((v) => v > 0 || n === 'nhay5'); /* trò nhảy: 0 là bài em soạn, cũng là một bài */ if (r.status === 'duyet' && l.length) o.music[n] = l; continue; } if (!o[k]) continue; if (r.on === false) o.off.push(id); else if (r.status === 'duyet') o[k][n] = MANY.has(k) ? r.vs ?? [r.v ?? 1] : r.v ?? 1; }
    return o;
  }
  save() { fs.mkdirSync(path.dirname(this.file), { recursive: true }); fs.writeFileSync(this.file + '.tmp', JSON.stringify(this.data, null, 2)); fs.renameSync(this.file + '.tmp', this.file); this.luc = fs.statSync(this.file).mtimeMs; }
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

/** Web riêng, chỉ nghe trên chính máy này. */
export function startAdmin({ port, store, serveStatic, onError }) {
  const srv = http.createServer(async (req, res) => {
    const json = (o, code = 200) => res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(o));
    try {
      // Chặn trang lạ mượn trình duyệt để gọi vào máy này.
      const host = req.headers.host ?? '';
      if (![`localhost:${port}`, `127.0.0.1:${port}`].includes(host) || (req.headers.origin && req.headers.origin !== `http://${host}`)) { res.writeHead(403).end(); return; }
      const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p === '/api/admin' && req.method === 'GET') return json({ options: store.options(), review: store.data.review });
      if (p === '/api/options') return json({ ...store.options(), art: store.art() }); // nghe thử nhạc cũ đúng âm lượng đang đặt
      if (p === '/api/admin' && req.method === 'PUT') {
        let body = ''; for await (const c of req) { body += c; if (body.length > 4096) return json({ ok: false }, 413); }
        const m = JSON.parse(body), ok = m.key ? store.setOption(m.key, m.value) : store.setReview(m.id, m);
        return json({ ok }, ok ? 200 : 400);
      }
      serveStatic(p === '/' ? '/admin/index.html' : p, res);
    } catch { if (!res.headersSent) json({ ok: false }, 400); }
  });
  srv.on('error', onError).listen(port, '127.0.0.1');
}
