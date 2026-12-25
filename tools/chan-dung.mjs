// Chụp chân dung mọi nhân vật, mọi version, thành ảnh nhỏ cho tay cầm và bảng xếp hạng.
// Chạy: node tools/chan-dung.mjs rồi mở http://localhost:8099 và chờ chữ "Xong". Ảnh nằm ở shared/mat/.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'shared/mat'), PORT = 8099;
const PAGE = `<!doctype html><meta charset="utf-8"><title>Chân dung</title><style>body{background:#7fb8d8;font:16px sans-serif}img{width:96px}</style><p id="t">Đang chụp…</p>
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>
<script type="module">
import { THREE } from '/shared/stage.js'; import { HEROES } from '/shared/roster.js'; import { makeHero } from '/shared/art/heroes.js'; import { free } from '/shared/art/ve.js';
const N = 176, R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setSize(N * 2, N * 2, false); const c = Object.assign(document.createElement('canvas'), { width: N, height: N }), x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
let n = 0, bad = 0; for (const h of HEROES) for (const v of [1, 2, 3, 4]) { if (v < (h.from ?? 1)) continue;
  const s = new THREE.Scene(), hemi = new THREE.HemisphereLight('#ffffff', '#c9b09a', 1.9), key = new THREE.DirectionalLight('#fff4de', 2.3), rim = new THREE.DirectionalLight('#cfe4ff', 1); key.position.set(-3, 5, 6); rim.position.set(4, 3, -5); s.add(hemi, key, rim);
  const o = makeHero(h.id, { v }); s.add(o); for (const k of o.children) if (k !== o.rig) k.visible = false; o.pose(0.001); if (v === 4) o.parts.armL.visible = o.parts.armR.visible = false;
  const q = o.parts.head; q.updateWorldMatrix(true, true); const b = new THREE.Box3().setFromObject(q), m = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()), r = Math.min(0.92, Math.max(z.x, z.y) * 0.53);
  const cam = new THREE.PerspectiveCamera(20, 1, 0.1, 50), d = r / Math.tan(Math.PI / 18), y = Math.max(b.min.y + r * 0.94, m.y - 0.12); cam.position.set(d * 0.2, y + d * 0.04, d * 0.98); cam.lookAt(0, y, 0);
  R.render(s, cam); x.clearRect(0, 0, N, N); x.drawImage(R.domElement, 0, 0, N, N); const blob = await new Promise((f) => c.toBlob(f, 'image/webp', 0.88)); const res = await fetch('/luu/' + h.id + '-' + v, { method: 'PUT', body: blob }); if (!res.ok) bad++;
  const i = new Image(); i.src = URL.createObjectURL(blob); document.body.append(i); free(o); n++; }
document.querySelector('#t').textContent = 'Xong ' + n + ' ảnh, hỏng ' + bad;
</script>`;
http.createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (req.headers.host !== `localhost:${PORT}`) return res.writeHead(403).end();
  if (p === '/') return res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(PAGE);
  const m = /^\/luu\/([a-z]{1,20}-[1-4])$/.exec(p);
  if (m && req.method === 'PUT') { const l = []; for await (const c of req) l.push(c); const b = Buffer.concat(l); if (b.length > 2e5 || b.toString('latin1', 8, 12) !== 'WEBP') return res.writeHead(400).end(); fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, m[1] + '.webp'), b); return res.writeHead(204).end(); }
  const f = path.join(ROOT, p); if (!/^\/(shared|node_modules\/three)\//.test(p) || !f.startsWith(ROOT + path.sep) || !fs.existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': 'text/javascript' }); fs.createReadStream(f).pipe(res);
}).listen(PORT, '127.0.0.1', () => console.log(`Mở http://localhost:${PORT}`));
