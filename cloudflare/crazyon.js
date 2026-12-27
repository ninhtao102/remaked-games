// Kênh crazyon: sảnh, ba game và tay cầm điện thoại.
import QRCode from 'qrcode';
import { cong, cungNha, json, nha, veQR } from './cong.js';
import { tep } from './tep.js';
export { Phong } from './phong.js';

const TRANG = { '/': '/web/index.html', '/pad': '/controller/index.html', '/van-dong': '/web/van-dong.html', '/favicon.ico': '/web/icon.svg' };

export default cong('Xóm Quậy', async (req, env, url) => {
  const p = url.pathname;
  if (p === '/ws') return req.headers.get('Upgrade') === 'websocket' && cungNha(req, url) ? nha(env.PHONG).fetch(req) : json({}, 403);
  if (p === '/' && /iPhone|Android.*Mobile/.test(req.headers.get('User-Agent') ?? '')) return new Response(null, { status: 302, headers: { Location: '/pad' } });
  // `mang`: trang đang chạy qua Cloudflare, để tay cầm gửi thưa hơn và nối lại từ tốn hơn.
  if (p === '/api/options') return json({ ...await nha(env.KHO).tuyChon(), mang: true });
  if (p === '/api/info') return json({ http: `${url.origin}/pad`, https: null });
  if (p === '/api/weather') return json({ live: false });
  if (p === '/api/qr') return new Response(await QRCode.toString(`${url.origin}/pad?ve=${await veQR(env)}`, { type: 'svg', margin: 1, color: { dark: '#2b2118', light: '#fff8e7' } }), { headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'no-store' } });
  if (p.startsWith('/api/')) return json({ ok: false }, 404);
  return tep(req, env, url, TRANG[p] ?? p);
});
