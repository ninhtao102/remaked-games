// Kênh factory: Xưởng xem hình, duyệt, bật tắt cấu hình.
import { cong, cungNha, json, nha } from './cong.js';
import { tep } from './tep.js';
export { Kho } from './kho.js';

export default cong('Xưởng Xóm Quậy', async (req, env, url) => {
  const p = url.pathname, kho = nha(env.KHO);
  if (p === '/api/options') return json({ ...await kho.tuyChon(), mang: true });
  if (p === '/api/kho') return json(await kho.goc());
  if (p === '/api/admin' && req.method === 'GET') return json(await kho.tatCa());
  if (p === '/api/admin' && req.method === 'PUT') {
    if (!cungNha(req, url) || +(req.headers.get('Content-Length') ?? 9999) > 4096) return json({ ok: false }, 403);
    let m; try { m = await req.json(); } catch { return json({ ok: false }, 400); }
    const ok = await kho.ghi(m); return json({ ok }, ok ? 200 : 400);
  }
  if (p.startsWith('/api/')) return json({ ok: false }, 404);
  return tep(req, env, url, p === '/' ? '/admin/index.html' : p === '/favicon.ico' ? '/web/icon.svg' : p);
});
