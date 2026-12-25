// Chụp sẵn ảnh nhỏ của món đồ và đường đua Xích Lô, để màn chọn đường hiện ngay, khỏi dựng cả chín đường.
// Chạy lại mỗi khi sửa hình: node tools/anh-dua.mjs rồi mở http://localhost:8098 và chờ chữ "Xong". Thêm ?id=sapa để chụp một ảnh. Ảnh nằm ở shared/anh/.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'shared/anh'), PORT = 8098;
const PAGE = `<!doctype html><meta charset="utf-8"><title>Ảnh đua</title><style>body{background:#7fb8d8;font:16px sans-serif}img{width:260px}</style><p id="t">Đang chụp…</p>
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>
<script type="module">
import { THREE } from '/shared/stage.js'; import { DO_DUA, makeDoDua } from '/shared/art/do-dua.js'; import { LOOK, buildDuong, lightDuong } from '/shared/art/duong.js'; import { DUONG } from '/games/xich-lo/duong.js'; import { free } from '/shared/art/ve.js';
const only = new URLSearchParams(location.search).get('id'); let n = 0, bad = 0; const c = document.createElement('canvas'), x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
const luu = async (R, w, h, name, q) => { c.width = w; c.height = h; x.drawImage(R.domElement, 0, 0, w, h); const blob = await new Promise((f) => c.toBlob(f, 'image/webp', q)), res = await fetch('/luu/' + name, { method: 'PUT', body: blob }); if (!res.ok) bad++; const i = new Image(); i.src = URL.createObjectURL(blob); document.body.append(i); n++; };
{ const N = 200, R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setSize(N * 2, N * 2, false);
  for (const d of DO_DUA) { if (only && only !== d.id) continue; const s = new THREE.Scene(), key = new THREE.DirectionalLight('#fff4de', 2.3); key.position.set(-3, 5, 6); s.add(new THREE.HemisphereLight('#ffffff', '#c9b09a', 1.9), key); const o = makeDoDua(d.id, { still: true, v: 3 }); s.add(o); o.updateWorldMatrix(true, true); const b = new THREE.Box3().setFromObject(o), m = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()), r = Math.max(z.x, z.y, z.z * 0.7) * 0.56, cam = new THREE.PerspectiveCamera(20, 1, 0.1, 50), k = r / Math.tan(Math.PI / 18), up = d.id === 'bun' ? 0.75 : 0.3; cam.position.set(m.x + k * 0.3, m.y + k * up, m.z + k * 0.9); cam.lookAt(m); R.render(s, cam); await luu(R, N, N, 'do-' + d.id, 0.88); free(o); } }
{ const W = 520, H = 292, R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(W * 2, H * 2, false); R.shadowMap.enabled = true; const SHOT = { pho: [0.965], phong: [0.27], keo: [0.945] };
  for (const d of DUONG) { if (only && only !== d.id) continue; const s = new THREE.Scene(), sun = new THREE.DirectionalLight(), hemi = new THREE.HemisphereLight(); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -118, right: 118, top: 118, bottom: -118, near: 1, far: 340 }); sun.shadow.normalBias = 0.12; s.add(sun, hemi); const w = buildDuong(d.id, s, 3), T = w.track; lightDuong(d.id, { scene: s, sun, hemi }); const q = (SHOT[d.id] ?? d.shot)[0] * T.len, p = T.point(q - 8, 0, 4.2), l = T.point(q + 9, 0, 1.3), cam = new THREE.PerspectiveCamera(56, W / H, 0.4, 1000); l.y = (l.y + p.y - 2.9) / 2; cam.position.set(p.x, p.y, p.z); cam.lookAt(l.x, l.y, l.z); R.render(s, cam); await luu(R, W, H, 'duong-' + d.id, 0.84); free(w.root); } }
document.querySelector('#t').textContent = 'Xong ' + n + ' ảnh, hỏng ' + bad;
</script>`;
http.createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (req.headers.host !== `localhost:${PORT}`) return res.writeHead(403).end();
  if (p === '/') return res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(PAGE);
  const m = /^\/luu\/((?:do|duong)-[a-z]{1,12})$/.exec(p);
  if (m && req.method === 'PUT') { const l = []; for await (const c of req) l.push(c); const b = Buffer.concat(l); if (b.length > 2e5 || b.toString('latin1', 8, 12) !== 'WEBP') return res.writeHead(400).end(); fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, m[1] + '.webp'), b); return res.writeHead(204).end(); }
  const f = path.join(ROOT, p); if (!/^\/(shared|games\/xich-lo|node_modules\/three)\//.test(p) || !f.startsWith(ROOT + path.sep) || !fs.existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': 'text/javascript' }); fs.createReadStream(f).pipe(res);
}).listen(PORT, '127.0.0.1', () => console.log(`Mở http://localhost:${PORT}`));
