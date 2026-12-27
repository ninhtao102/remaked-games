// Thử hai web trên máy này bằng bộ giả lập của Cloudflare: cổng passcode, vé QR, phòng chơi, kho duyệt, nhạc. Không đụng tới bản trên mạng.
//   npm run thu            chạy hết bài thử
//   npm run thu -- mo      thử xong thì để mở, vào bằng passcode 246810 mà xem
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import WebSocket from 'ws';

const MA = '246810', DAY = import.meta.dirname, KHO = fs.mkdtempSync(path.join(os.tmpdir(), 'xq-cf-'));
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
if (!fs.existsSync(path.join(DAY, '.dung/crazyon'))) { console.error('Chạy npm run dung trước.'); process.exit(1); }
const may = [];
const chay = (ten, cong) => {
  const p = spawn(path.join(DAY, 'node_modules/.bin/wrangler'), ['dev', '-c', `wrangler.${ten}.jsonc`, '--port', cong, '--ip', '127.0.0.1', '--inspector-port', cong + 100, '--persist-to', KHO, '--var', `PASSCODE:${MA}`, '--show-interactive-dev-session=false'], { cwd: DAY, detached: true, env: { ...process.env, WRANGLER_HIDE_BANNER: 'true', WRANGLER_REGISTRY_PATH: path.join(KHO, 'so') } });
  p.nk = ''; p.stdout.on('data', (d) => { p.nk += d; }); p.stderr.on('data', (d) => { p.nk += d; }); may.push(p); return p;
};
const tat = () => { for (const p of may) try { process.kill(-p.pid, 'SIGTERM'); } catch { /* đã tắt */ } };
process.on('exit', tat); process.on('SIGINT', () => process.exit());
const CONG = Number(process.env.CONG) || 8790, F = `http://127.0.0.1:${CONG + 1}`, C = `http://127.0.0.1:${CONG}`;
const doi = async (u) => { for (let i = 0; i < 120; i++) { try { await fetch(u + '/robots.txt'); return; } catch { await ngu(250); } } throw new Error(`${u} không mở được\n${may.map((p) => p.nk).join('\n')}`); };
let dat = 0; const thu = async (ten, f) => { try { await f(); dat++; console.log(`  ✓ ${ten}`); } catch (e) { process.exitCode = 1; console.log(`  ✗ ${ten}\n    ${e.stack?.split('\n').slice(0, 4).join('\n    ')}`); } };
const vao = (u, ma, ip) => fetch(u + '/vao', { method: 'POST', body: JSON.stringify({ ma }), headers: ip ? { 'CF-Connecting-IP': ip } : {} });
const the = (r) => /(xq=[^;]+)/.exec(r.headers.get('set-cookie') ?? '')?.[1];
const HTML = { Accept: 'text/html' };

chay('factory', CONG + 1); await doi(F); chay('crazyon', CONG); await doi(C);
let cc, cf;
await thu('chưa có thẻ: trang nào cũng ra màn nhập số, file nào cũng bị chặn', async () => {
  for (const u of [C, F]) { const r = await fetch(u + '/', { headers: HTML }); assert.equal(r.status, 401); assert.match(await r.text(), /Bấm sáu số/); assert.match(r.headers.get('x-robots-tag'), /noindex/); }
  for (const p of ['/shared/ui.css', '/shared/music/win-and-win.mp3', '/api/options', '/api/qr', '/web/index.html', '/.dung/gieo.json']) assert.equal((await fetch(C + p)).status, 401, p);
  for (const p of ['/api/admin', '/api/kho', '/admin/admin.js']) assert.equal((await fetch(F + p)).status, 401, p);
  assert.equal((await fetch(F + '/api/admin', { method: 'PUT', body: '{}' })).status, 401);
  assert.equal((await fetch(C + '/', { headers: { ...HTML, Cookie: 'xq=zzzzzzzz.' + 'A'.repeat(43) } })).status, 401, 'thẻ tự chế');
});
await thu('đúng passcode thì vào, thẻ chỉ trang web đó đọc được', async () => {
  const r = await vao(C, MA); assert.equal(r.status, 200); cc = the(r); assert.match(r.headers.get('set-cookie'), /HttpOnly; Secure; SameSite=Lax/); cf = the(await vao(F, MA));
  for (const [u, c] of [[C, cc], [F, cf]]) assert.equal((await fetch(u + '/', { headers: { ...HTML, Cookie: c } })).status, 200);
  assert.equal((await fetch(C + '/vao', { method: 'POST', body: JSON.stringify({ ma: MA }), headers: { Origin: 'https://la.example' } })).status, 403, 'trang lạ gửi hộ');
});
await thu('sai năm lần thì phải chờ, nhà khác vẫn vào được', async () => {
  const l = []; for (let i = 0; i < 6; i++) l.push(await (await vao(C, '000000', '203.0.113.9')).json());
  assert.deepEqual(l.slice(0, 4).map((x) => x.con), [4, 3, 2, 1]); assert.ok(l[4].cho > 800 && l[5].cho > 800);
  assert.ok((await (await vao(C, MA, '203.0.113.9')).json()).cho, 'đang chờ thì đúng cũng chưa cho'); assert.equal((await vao(F, MA, '203.0.113.10')).status, 200);
});
await thu('mã QR kèm vé, quét là vào thẳng, vé không dùng làm thẻ được', async () => {
  const q = await fetch(C + '/api/qr', { headers: { Cookie: cc } }); assert.equal(q.status, 200); assert.match(await q.text(), /^<svg/);
  const { lam, NHO } = await import('./ve.js'); assert.equal((await fetch(C + '/pad?ve=' + lam('sai khoa', 've', NHO), { headers: HTML })).status, 401);
  assert.equal((await fetch(C + '/pad?ve=' + cc.slice(3), { headers: HTML, redirect: 'manual' })).status, 401, 'thẻ không dùng làm vé được');
});
await thu('file, bộ nhớ trình duyệt, tua nhạc', async () => {
  const lay = (p, h = {}) => fetch(C + p, { headers: { Cookie: cc, ...h } });
  for (const [p, t] of [['/', 'text/html'], ['/pad', 'text/html'], ['/van-dong', 'text/html'], ['/games/em-be-xoai/', 'text/html'], ['/shared/ui.css', 'text/css'], ['/web/hub.js', 'text/javascript'], ['/vendor/three/build/three.module.js', 'text/javascript'], ['/vendor/mediapipe/vision_bundle.mjs', 'text/javascript'], ['/vendor/mediapipe/wasm/vision_wasm_module_internal.wasm', 'application/wasm'], ['/favicon.ico', 'image/svg'], ['/shared/giong/muc-luc.json', 'application/json']]) { const r = await lay(p); assert.equal(r.status, 200, p); assert.ok(r.headers.get('content-type')?.includes(t), `${p} ${r.headers.get('content-type')}`); await r.arrayBuffer(); }
  for (const p of ['/khong-co', '/data/admin.json', '/server/index.js', '/admin/admin.js', '/games/', '/api/admin', '/shared/../../package.json']) assert.equal((await lay(p)).status, 404, p);
  const r = await lay('/web/hub.js'), tag = r.headers.get('etag'); await r.arrayBuffer(); assert.ok(tag); assert.equal((await lay('/web/hub.js', { 'If-None-Match': tag })).status, 304);
  const nhac = path.join(DAY, '.dung/crazyon/shared/music'), f = fs.existsSync(nhac) && fs.readdirSync(nhac).find((x) => x.endsWith('.mp3'));
  if (f) { const goc = fs.readFileSync(path.join(nhac, f)), k = await lay('/shared/music/' + f, { Range: 'bytes=1000-1999' }); assert.equal(k.status, 206); assert.equal(k.headers.get('content-range'), `bytes 1000-1999/${goc.length}`); assert.ok(goc.subarray(1000, 2000).equals(Buffer.from(await k.arrayBuffer()))); assert.equal((await lay('/shared/music/' + f, { Range: `bytes=${goc.length}-` })).status, 416); }
  assert.equal((await fetch(C + '/', { headers: { Cookie: cc, 'User-Agent': 'iPhone' }, redirect: 'manual' })).status, 302);
});
await thu('Xưởng: 296 mục chép sẵn, duyệt xong game thấy ngay, sai thì từ chối', async () => {
  const goc = JSON.parse(fs.readFileSync(path.join(DAY, '.dung/gieo.json'))), a = await (await fetch(F + '/api/admin', { headers: { Cookie: cf } })).json(); assert.equal(Object.keys(a.review).length, Object.keys(goc.review).length);
  const ghi = (o, h = {}) => fetch(F + '/api/admin', { method: 'PUT', body: JSON.stringify(o), headers: { Cookie: cf, ...h } });
  assert.equal((await ghi({ key: 'nb.goal', value: 5 })).status, 200); assert.equal((await ghi({ key: 'nb.goal', value: 999 })).status, 400); assert.equal((await ghi({ id: 'hero:de', status: 'duyet', on: true, v: 2 })).status, 200); assert.equal((await ghi({ key: 'nb.goal', value: 6 }, { Origin: 'https://la.example' })).status, 403);
  const o = await (await fetch(C + '/api/options', { headers: { Cookie: cc } })).json(); assert.equal(o['nb.goal'], 5); assert.equal(o.art.hero.de, 2); assert.equal(o.mang, true);
});

const noi = (c = cc, h = {}) => new Promise((xong, hong) => { const ws = new WebSocket(C.replace('http', 'ws') + '/ws', { headers: { Cookie: c, ...h } }); ws.tin = []; ws.on('message', (d) => ws.tin.push(JSON.parse(d))); ws.on('open', () => xong(ws)); ws.on('error', hong); });
const gui = (ws, o) => ws.send(JSON.stringify(o)), cuoi = (ws, t) => ws.tin.filter((m) => m.t === t).at(-1);
let tv, dt = [];
await thu('phòng chơi: bốn điện thoại vào, bấm thì TV nhận, TV gửi lại đúng điện thoại', async () => {
  await assert.rejects(noi('xq=la')); await assert.rejects(noi(cc, { Origin: 'https://la.example' }));
  tv = await noi(); gui(tv, { t: 'host' }); gui(tv, { t: 'layout', layout: { kind: 'stick', a: 'NÉM', b: 'NÉ' } }); await ngu(200);
  for (let i = 0; i < 4; i++) { const p = await noi(); gui(p, { t: 'hello', id: 'may' + i, name: 'Bé ' + i, animal: 'de' }); dt.push(p); } await ngu(400);
  assert.equal(cuoi(tv, 'pads').pads.length, 4); assert.equal(new Set(cuoi(tv, 'pads').pads.map((p) => p.animal)).size, 4, 'không trùng nhân vật'); assert.equal(cuoi(dt[0], 'welcome').layout.a, 'NÉM');
  gui(dt[2], { t: 'in', x: 0.5, y: -1, a: true, b: false, an: 3, bn: 0 }); gui(tv, { t: 'color', id: 'may1', color: '#ff8800' }); gui(dt[1], { t: 'nhip' }); await ngu(300);
  assert.deepEqual([cuoi(tv, 'in').id, cuoi(tv, 'in').x, cuoi(tv, 'in').an], ['may2', 0.5, 3]); assert.equal(cuoi(dt[1], 'color').color, '#ff8800'); assert.ok(!cuoi(dt[0], 'color')); assert.ok(cuoi(dt[1], 'nhip'));
});
if (!process.argv.includes('nhanh')) await thu('im lặng thì bị bỏ ra, còn lại phòng ngủ rồi thức vẫn nhớ ai ngồi đâu (85 giây)', async () => {
  for (const w of [tv, ...dt]) w.tin = []; const nhip = setInterval(() => { for (const w of [dt[0], dt[2], dt[3]]) gui(w, { t: 'nhip' }); }, 5000); await ngu(85e3); // máy số 1 không gửi nhịp, như điện thoại vừa tắt màn hình
  assert.equal(dt[1].readyState, 3, 'máy im lặng phải bị ngắt'); assert.equal(cuoi(tv, 'pads').pads.find((p) => p.id === 'may1').online, false);
  gui(dt[3], { t: 'in', x: 1, y: 0, a: false, b: true, an: 0, bn: 9 }); await ngu(700); clearInterval(nhip); assert.deepEqual([cuoi(tv, 'in')?.id, cuoi(tv, 'in')?.bn], ['may3', 9]);
  gui(tv, { t: 'buzz', id: 'may0', ms: 50 }); await ngu(300); assert.equal(cuoi(dt[0], 'buzz')?.ms, 50); assert.ok([tv, dt[0], dt[2], dt[3]].every((w) => w.readyState === 1), 'không ai khác bị ngắt');
});
await thu('điện thoại rời đi thì TV biết, vào lại đúng tên cũ', async () => {
  dt[0].close(); await ngu(500); assert.equal(cuoi(tv, 'pads').pads.find((p) => p.id === 'may0').online, false);
  const p = await noi(); gui(p, { t: 'hello', id: 'may0', name: 'Bé 0', animal: 'de' }); await ngu(300); assert.equal(cuoi(tv, 'pads').pads.find((q) => q.id === 'may0').online, true); assert.equal(cuoi(tv, 'pads').pads.length, 4); dt[0] = p;
});
for (const w of [tv, ...dt]) w?.close();
const loi = may.map((p) => p.nk).join('').split('\n').filter((d) => /error|Error|✘|"loi"/.test(d)); if (loi.length) { console.log('\n  Có lỗi trong nhật ký:\n    ' + loi.slice(0, 12).join('\n    ')); process.exitCode = 1; }
console.log(`\n  Đạt ${dat} bài.`);
if (process.argv.includes('mo')) { console.log(`  Đang mở: ${C} và ${F}, passcode thử ${MA}. Ctrl + C để tắt.`); setInterval(() => {}, 1e9); } else process.exit();
