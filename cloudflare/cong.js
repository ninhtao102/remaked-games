// Cổng của cả hai web: chưa có thẻ thì chỉ thấy màn nhập passcode, không tải được file nào.
import { HAN_VE, NHO, dai, dung, lam, the } from './ve.js';
import trangVao from './.dung/vao.html';

/** Đặt kho và phòng chơi ở Singapore cho gần Việt Nam. Chỉ lần tạo đầu tiên mới có tác dụng. */
const O_DAU = { locationHint: 'apac-se' };
export const nha = (ns) => ns.getByName('nha', O_DAU);
const CHUNG = { 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'same-origin', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN' };
export const json = (o, status = 200, them = {}) => Response.json(o, { status, headers: { 'Cache-Control': 'no-store', ...them } });
const banh = (t) => `xq=${t}; Path=/; Max-Age=${NHO / 1000}; HttpOnly; Secure; SameSite=Lax`;
export const cungNha = (req, url) => (req.headers.get('Origin') ?? url.origin) === url.origin;

// Khóa ký giống nhau cho mọi lượt gọi, giữ lại trong bộ nhớ để khỏi hỏi kho mỗi file một lần.
let khoa = { gt: null, luc: 0 };
async function layKhoa(env, cu) { if (Date.now() - khoa.luc > cu) { const gt = await nha(env.KHO).khoa(); khoa = { gt, luc: Date.now() }; } return khoa.gt; }

/** Vé để dán vào mã QR, điện thoại quét là vào thẳng. */
export const veQR = async (env) => lam(await layKhoa(env, 600e3), 've', HAN_VE);

async function mo(req, env, ten, trong) {
  const url = new URL(req.url);
  if (url.pathname === '/robots.txt') return new Response('User-agent: *\nDisallow: /\n');
  if (url.pathname === '/vao' && req.method === 'POST') {
    if (!cungNha(req, url) || +(req.headers.get('Content-Length') ?? 999) > 200) return json({}, 403);
    let ma; try { ma = (await req.json()).ma; } catch { return json({}, 400); }
    const { the: moi, ...r } = await nha(env.KHO).vao(dai(req.headers.get('CF-Connecting-IP')), String(ma).slice(0, 40));
    return moi ? json({ ok: true }, 200, { 'Set-Cookie': banh(moi) }) : json(r, 401);
  }
  const co = the(req.headers.get('Cookie')); let k = await layKhoa(env, 600e3), duoc = dung(k, 'the', co);
  // Vừa đổi passcode thì khóa trong bộ nhớ là khóa cũ. Hỏi lại kho, nhiều nhất năm giây một lần.
  if (co && !duoc) { k = await layKhoa(env, 5e3); duoc = dung(k, 'the', co); }
  if (duoc) return trong(req, env, url);
  if (req.method === 'GET' && dung(k, 've', url.searchParams.get('ve'))) return new Response(null, { status: 302, headers: { Location: url.pathname, 'Set-Cookie': banh(lam(k, 'the', NHO)), 'Cache-Control': 'no-store' } });
  if (req.method !== 'GET' || !req.headers.get('Accept')?.includes('text/html')) return json({ vao: false }, 401);
  return new Response(trangVao.replace('/*TEN*/', ten), { status: 401, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export const cong = (ten, trong) => ({
  async fetch(req, env) {
    let r;
    try { r = await mo(req, env, ten, trong); } catch (e) { console.error(JSON.stringify({ loi: e.message, cho: new URL(req.url).pathname, dau: e.stack?.split('\n')[1]?.trim() })); r = new Response('Web đang trục trặc, thử lại sau một phút nhé.', { status: 500, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); }
    if (r.status === 101) return r;
    r = new Response(r.body, r); for (const [k, v] of Object.entries(CHUNG)) r.headers.set(k, v); return r;
  },
});
