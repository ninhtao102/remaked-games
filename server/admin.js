import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { KhoDuyet } from './kho.js';

/** Kho cấu hình và kết quả duyệt, lưu ở data/admin.json. */
export class Store extends KhoDuyet {
  constructor(file) {
    super(); this.file = file; this.data = { options: {}, review: {} }; this.luc = 0; this.doc();
  }
  /** Có server khác vừa ghi vào cùng file thì đọc lại, không thì lần lưu sau sẽ xóa mất phần duyệt đó. */
  doc() { const t = fs.existsSync(this.file) ? fs.statSync(this.file).mtimeMs : 0; if (t === this.luc) return; if (t) this.data = { options: {}, review: {}, ...JSON.parse(fs.readFileSync(this.file, 'utf8')) }; this.luc = t; }
  save() { fs.mkdirSync(path.dirname(this.file), { recursive: true }); fs.writeFileSync(this.file + '.tmp', JSON.stringify(this.data, null, 2)); fs.renameSync(this.file + '.tmp', this.file); this.luc = fs.statSync(this.file).mtimeMs; }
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
