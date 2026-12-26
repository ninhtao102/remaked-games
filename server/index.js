import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import QRCode from 'qrcode';
import { Room } from './room.js';
import { Store, startAdmin } from './admin.js';
import { playable } from '../shared/roster.js';
import { TRO } from '../shared/van-dong/bai-thu.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));
const HTTP_PORT = Number(process.env.PORT) || config.httpPort;
const HTTPS_PORT = Number(process.env.HTTPS_PORT) || config.httpsPort;

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.mjs': 'text/javascript; charset=utf-8', '.wasm': 'application/wasm' };

// Chỉ những thư mục này được phục vụ ra mạng nhà.
const MOUNTS = {
  '/web/': 'web', '/controller/': 'controller', '/shared/': 'shared', '/games/': 'games',
  '/vendor/three/': 'node_modules/three', '/vendor/mediapipe/': 'node_modules/@mediapipe/tasks-vision',
  '/vendor/baloo/': 'node_modules/@fontsource/baloo-2/files',
  '/vendor/vietnam/': 'node_modules/@fontsource/be-vietnam-pro/files',
};

function lanIP() {
  const all = Object.entries(os.networkInterfaces()).flatMap(([name, list]) => list.map((i) => ({ name, ...i })))
    .filter((i) => i.family === 'IPv4' && !i.internal && !i.address.startsWith('169.254.'));
  const score = (i) => (/^(en|eth|wl)/.test(i.name) ? 0 : 5) + (/^(192\.168|10\.|172\.(1[6-9]|2\d|3[01]))/.test(i.address) ? 0 : 2);
  return all.sort((a, b) => score(a) - score(b))[0]?.address ?? '127.0.0.1';
}

const store = new Store(path.join(ROOT, 'data/admin.json'));
const room = new Room(() => playable(store.art()));

// Thư viện nhận dáng của Google tự gửi số liệu sử dụng về Google. Luồng nhận dáng nằm trong thư mục này nên chỉ được nối về máy nhà.
const VAN_DONG = path.join(ROOT, 'shared/van-dong') + path.sep;

function serveFile(res, file) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404).end('Không tìm thấy'); return; }
    const type = MIME[path.extname(file)] ?? 'application/octet-stream', song = type === 'audio/mpeg';
    const head = { 'Content-Type': type, 'Content-Length': st.size, 'Cache-Control': song || file.includes('node_modules') ? 'max-age=86400' : 'no-store', ...(song ? { 'Accept-Ranges': 'bytes' } : {}), ...(file.startsWith(VAN_DONG) ? { 'Content-Security-Policy': "connect-src 'self'" } : {}) };
    // Trình duyệt chỉ tua được nhạc khi server trả đúng từng khúc file.
    const m = song && /^bytes=(\d*)-(\d*)$/.exec(res.req.headers.range ?? '');
    if (m && (m[1] || m[2])) {
      const from = m[1] ? +m[1] : Math.max(0, st.size - +m[2]), to = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1;
      if (from > to) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }).end(); return; }
      res.writeHead(206, { ...head, 'Content-Length': to - from + 1, 'Content-Range': `bytes ${from}-${to}/${st.size}` });
      fs.createReadStream(file, { start: from, end: to }).on('error', () => res.destroy()).pipe(res); return;
    }
    res.writeHead(200, head); fs.createReadStream(file).pipe(res);
  });
}

function urls() {
  const ip = lanIP();
  return { ip, http: `http://${ip}:${HTTP_PORT}/pad`, https: secureReady ? `https://${ip}:${HTTPS_PORT}/pad` : null };
}

const WMO = (c) => c >= 95 ? 'storm' : c >= 71 && c <= 77 ? 'snow' : c === 45 || c === 48 ? 'fog' : c >= 51 ? 'rain' : c >= 2 ? 'cloud' : 'sun';
let weatherCache = { at: 0, data: null };
async function weather() {
  const w = config.weather;
  if (!w.live || w.lat == null || w.lon == null) return { live: false };
  if (Date.now() - weatherCache.at < 15 * 60e3) return weatherCache.data;
  try {
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${Number(w.lat).toFixed(1)}&longitude=${Number(w.lon).toFixed(1)}&current=temperature_2m,weather_code,wind_speed_10m`;
    const j = await (await fetch(u, { signal: AbortSignal.timeout(5000) })).json();
    const kind = WMO(j.current.weather_code);
    weatherCache = { at: Date.now(), data: { live: true, temp: Math.round(j.current.temperature_2m), kind: kind === 'sun' && j.current.wind_speed_10m > 28 ? 'wind' : kind } };
    return weatherCache.data;
  } catch { return { live: false }; }
}

const sameOrigin = (req) => !req.headers.origin || new URL(req.headers.origin).host === req.headers.host;

async function handler(req, res) {
  let url;
  try { url = new URL(req.url, 'http://x'); } catch { res.writeHead(400).end(); return; }
  let p;
  try { p = decodeURIComponent(url.pathname); } catch { res.writeHead(400).end(); return; }
  const json = (o) => res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(o));

  if (p === '/') {
    if (/iPhone|Android.*Mobile/.test(req.headers['user-agent'] ?? '')) { res.writeHead(302, { Location: '/pad' }).end(); return; }
    return serveFile(res, path.join(ROOT, 'web/index.html'));
  }
  if (p === '/pad') return serveFile(res, path.join(ROOT, 'controller/index.html'));
  if (p === '/van-dong') return serveFile(res, path.join(ROOT, 'web/van-dong.html'));
  if (p === '/favicon.ico') return serveFile(res, path.join(ROOT, 'web/icon.svg'));
  if (p === '/api/info') return json(urls());
  if (p === '/api/options') return json({ ...store.options(), art: store.art() });
  if (p === '/api/weather') return json(await weather());
  if (p === '/api/qr') {
    const u = urls();
    const svg = await QRCode.toString(url.searchParams.get('secure') && u.https ? u.https : u.http, { type: 'svg', margin: 1, color: { dark: '#2b2118', light: '#fff8e7' } });
    res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'no-store' }).end(svg);
    return;
  }
  // Đường dự phòng khi điện thoại không mở được WebSocket (iPhone + chứng chỉ tự ký).
  if (p === '/api/events') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    res.write(': ok\n\n');
    const conn = room.connect((o) => res.write(`data: ${JSON.stringify(o)}\n\n`));
    sse.set(conn.token, conn);
    conn.send({ t: 'token', token: conn.token });
    req.on('close', () => { sse.delete(conn.token); room.disconnect(conn); });
    return;
  }
  if (p === '/api/in' && req.method === 'POST') {
    if (!sameOrigin(req)) { res.writeHead(403).end(); return; }
    let body = '';
    for await (const c of req) { body += c; if (body.length > 4096) { res.writeHead(413).end(); return; } }
    const conn = sse.get(url.searchParams.get('token'));
    if (!conn) { res.writeHead(410).end(); return; }
    try { room.message(conn, JSON.parse(body)); } catch { /* gói hỏng thì bỏ qua */ }
    res.writeHead(204).end();
    return;
  }
  // Số đo khớp xương của trang thử vận động, chỉ nhận từ chính máy đang chạy. Không có hình.
  if (p === '/api/van-dong' && req.method === 'POST') {
    if (!sameOrigin(req) || !/^(::1|(::ffff:)?127\.)/.test(req.socket.remoteAddress ?? '')) { res.writeHead(403).end(); return; }
    const l = []; let n = 0; for await (const c of req) { l.push(c); n += c.length; if (n > 8e6) { res.writeHead(413).end(); return; } }
    let d; try { d = JSON.parse(Buffer.concat(l)); } catch { res.writeHead(400).end(); return; } if (!Object.hasOwn(TRO, String(d?.tro))) { res.writeHead(400).end(); return; }
    const dir = path.join(ROOT, 'data/van-dong'); await fs.promises.mkdir(dir, { recursive: true }); await fs.promises.writeFile(path.join(dir, `${new Date().toISOString().replace(/[:.]/g, '-')}-${d.tro}${d.gia ? '-gia' : ''}.json`), JSON.stringify(d));
    for (const f of (await fs.promises.readdir(dir)).sort().slice(0, -40)) await fs.promises.rm(path.join(dir, f)); json({ ok: true }); return;
  }
  serveStatic(p, res);
}
function serveStatic(p, res, mounts = MOUNTS) {
  for (const [prefix, dir] of Object.entries(mounts)) {
    if (!p.startsWith(prefix)) continue;
    const base = path.join(ROOT, dir);
    let file = path.join(base, p.slice(prefix.length));
    if (file !== base && !file.startsWith(base + path.sep)) break;
    if (p.endsWith('/')) file = path.join(file, 'index.html');
    return serveFile(res, file);
  }
  res.writeHead(404).end('Không tìm thấy');
}
const sse = new Map();

function attachWS(server) {
  const wss = new WebSocketServer({ server, maxPayload: 8192, verifyClient: ({ req }) => sameOrigin(req) });
  wss.on('connection', (ws) => {
    const conn = room.connect((o) => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); });
    ws.alive = true;
    ws.on('pong', () => { ws.alive = true; });
    ws.on('message', (d) => { try { room.message(conn, JSON.parse(d)); } catch { /* gói hỏng thì bỏ qua */ } });
    ws.on('close', () => room.disconnect(conn));
    ws.on('error', () => {});
  });
  wss.on('error', () => {});
  setInterval(() => { for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); } }, 5000).unref();
}

function certificate() {
  const dir = path.join(ROOT, '.certs'), key = path.join(dir, 'key.pem'), cert = path.join(dir, 'cert.pem'), stamp = path.join(dir, 'ip.txt');
  const ip = lanIP();
  const fresh = fs.existsSync(cert) && fs.existsSync(stamp) && fs.readFileSync(stamp, 'utf8') === ip && Date.now() - fs.statSync(cert).mtimeMs < 300 * 864e5;
  if (!fresh) {
    fs.mkdirSync(dir, { recursive: true });
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', key, '-out', cert, '-days', '365',
      '-subj', '/CN=Xom Quay', '-addext', `subjectAltName=IP:${ip},IP:127.0.0.1,DNS:localhost`], { stdio: 'ignore' });
    fs.chmodSync(key, 0o600);
    fs.writeFileSync(stamp, ip);
  }
  return { key: fs.readFileSync(key), cert: fs.readFileSync(cert) };
}

const onErr = (port) => (e) => {
  console.error(e.code === 'EADDRINUSE' ? `Cổng ${port} đang bận. Đổi cổng trong config.json rồi chạy lại.` : e);
  process.exit(1);
};
const safe = (req, res) => handler(req, res).catch((e) => { console.error(e); if (!res.headersSent) res.writeHead(500); res.end(); });

let secureReady = false;
try {
  const s = https.createServer(certificate(), safe);
  attachWS(s);
  s.on('error', onErr(HTTPS_PORT)).listen(HTTPS_PORT);
  secureReady = true;
} catch (e) { console.warn('Không tạo được HTTPS, chế độ vận động sẽ tắt:', e.message); }

const ADMIN_PORT = Number(process.env.ADMIN_PORT) || config.adminPort;
startAdmin({ port: ADMIN_PORT, store, serveStatic: (p, res) => serveStatic(p, res, { ...MOUNTS, '/admin/': 'admin' }), onError: onErr(ADMIN_PORT) });

const server = http.createServer(safe);
attachWS(server);
server.on('error', onErr(HTTP_PORT)).listen(HTTP_PORT, () => {
  const u = urls();
  console.log(`\n  XÓM QUẬY đã mở cửa!\n\n  Màn hình lớn : http://localhost:${HTTP_PORT}\n  Tay cầm      : ${u.http}\n  Có vận động  : ${u.https ?? 'không có'}\n  Admin        : http://localhost:${ADMIN_PORT} (chỉ trên máy này)\n`);
});
