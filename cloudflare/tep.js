// Trả file của web. Cloudflare không tự trả từng khúc file, mà thiếu cái đó thì trình duyệt không tua được nhạc.
const NGAY = 86400;
/** Giọng đọc đặt tên theo nội dung, thư viện và mô hình nặng ít khi đổi: giữ lại trong máy để khỏi gọi lại. Còn lại phải hỏi lại mỗi lần, để đưa code mới lên là thấy ngay. */
const giu = (p) => (p.startsWith('/shared/giong/') && p.endsWith('.mp3') ? 30 * NGAY : /\.(mp3|task|woff2)$/.test(p) || p.startsWith('/vendor/') ? NGAY : 0);

/** "bytes=0-99" thành [0, 99]. null: không xin khúc nào, false: xin sai. */
export function khuc(range, dai) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(range ?? ''); if (!m || (!m[1] && !m[2])) return null;
  const tu = m[1] ? +m[1] : Math.max(0, dai - +m[2]), den = m[1] && m[2] ? Math.min(+m[2], dai - 1) : dai - 1;
  return tu > den ? false : [tu, den];
}
export async function tep(req, env, url, p) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response(null, { status: 405 });
  if (p.endsWith('/')) p += 'index.html';
  const hoi = req.headers.get('If-None-Match'), nhac = p.endsWith('.mp3');
  const r = await env.ASSETS.fetch(new Request(new URL(p, url.origin), { method: req.method, headers: hoi && !req.headers.has('Range') ? { 'If-None-Match': hoi } : {} }));
  if (r.status !== 200 && r.status !== 304) return new Response('Không tìm thấy', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  const h = new Headers(r.headers), s = giu(p); h.set('Cache-Control', s ? `private, max-age=${s}` : 'private, no-cache');
  if (nhac) h.set('Accept-Ranges', 'bytes');
  if (p.endsWith('.mjs')) h.set('Content-Type', 'text/javascript; charset=utf-8');
  // Luồng nhận dáng của Google tự gửi số liệu về Google, nên chỉ được nối về chính web này.
  if (p.startsWith('/shared/van-dong/')) h.set('Content-Security-Policy', "connect-src 'self'");
  if (nhac && r.status === 200 && req.method === 'GET' && req.headers.has('Range')) {
    const b = await r.arrayBuffer(), k = khuc(req.headers.get('Range'), b.byteLength); h.delete('Content-Length');
    if (k === false) { h.set('Content-Range', `bytes */${b.byteLength}`); return new Response(null, { status: 416, headers: h }); }
    if (k) { h.set('Content-Range', `bytes ${k[0]}-${k[1]}/${b.byteLength}`); return new Response(b.slice(k[0], k[1] + 1), { status: 206, headers: h }); }
    return new Response(b, { headers: h });
  }
  return new Response(r.body, { status: r.status, headers: h });
}
