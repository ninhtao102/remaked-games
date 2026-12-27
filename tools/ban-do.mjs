// Vẽ nền bản đồ và mười một địa danh của chương 1 (Baby Mango) thành ảnh, để game khỏi phải vẽ lại mỗi lần mở.
// Chạy: node tools/ban-do.mjs rồi mở http://localhost:8098 và chờ chữ "Xong". Ảnh nằm ở shared/truyen/.
// Sửa shared/art/ban-do.js hoặc shared/art/dia-danh.js thì chạy lại.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'shared/truyen'), PORT = 8098;
const PAGE = `<!doctype html><meta charset="utf-8"><title>Bản đồ</title><style>body{background:#4c9fc4;font:16px sans-serif}img{width:200px}</style><p id="t">Đang vẽ…</p>
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>
<script type="module">
import { THREE } from '/shared/stage.js'; import { free } from '/shared/art/ve.js'; import { chupNoi, dan, makeDiaDanh, SO_NOI } from '/shared/art/dia-danh.js'; import { veBanDo } from '/shared/art/ban-do.js';
let n = 0, bad = 0; const luu = async (ten, c, q) => { const b = await new Promise((f) => c.toBlob(f, 'image/webp', q)), r = await fetch('/luu/' + ten, { method: 'PUT', body: b }); r.ok ? n++ : bad++; const i = new Image(); i.src = URL.createObjectURL(b); document.body.append(i); };
const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.shadowMap.enabled = true;
for (const so of SO_NOI) { const g = makeDiaDanh(so); await luu('noi-' + so, dan(chupNoi(R, g, { N: 484 }), { day: 9 }), 0.9); free(g); }
await luu('chuong-1', veBanDo(3200, 2000), 0.86); document.querySelector('#t').textContent = 'Xong ' + n + ' ảnh, hỏng ' + bad;
</script>`;
http.createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (req.headers.host !== `localhost:${PORT}`) return res.writeHead(403).end();
  if (p === '/') return res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(PAGE);
  const m = /^\/luu\/((?:noi|chuong)-\d{1,2})$/.exec(p);
  if (m && req.method === 'PUT') { const l = []; for await (const c of req) l.push(c); const b = Buffer.concat(l); if (b.length > 5e6 || b.toString('latin1', 8, 12) !== 'WEBP') return res.writeHead(400).end(); fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, m[1] + '.webp'), b); return res.writeHead(204).end(); }
  const f = path.join(ROOT, p); if (!/^\/(shared|node_modules\/three)\//.test(p) || !f.startsWith(ROOT + path.sep) || !fs.existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': 'text/javascript' }); fs.createReadStream(f).pipe(res);
}).listen(PORT, '127.0.0.1', () => console.log(`Mở http://localhost:${PORT}`));
