// Gom file cho hai web vào cloudflare/.dung. Chỉ lấy thứ trình duyệt thật sự tải, không lấy tài liệu hay phần duyệt.
import fs from 'node:fs';
import path from 'node:path';

const GOC = path.resolve(import.meta.dirname, '..'), RA = path.join(import.meta.dirname, '.dung'), NM = path.join(GOC, 'node_modules');
const doc = (f) => fs.readFileSync(path.join(GOC, f), 'utf8');
const sach = (s) => !path.basename(s).startsWith('.');
fs.rmSync(RA, { recursive: true, force: true });

const thieu = [];
if (!fs.existsSync(path.join(GOC, 'shared/music')) || !fs.readdirSync(path.join(GOC, 'shared/music')).some((f) => f.endsWith('.mp3'))) thieu.push('nhạc nền (shared/music)');
if (!fs.existsSync(path.join(GOC, 'shared/van-dong/mo-hinh'))) thieu.push('mô hình nhận dáng (node tools/tai-van-dong.mjs)');
if (!fs.existsSync(path.join(GOC, 'data/admin.json'))) thieu.push('kết quả duyệt (data/admin.json)');
if (thieu.length && !process.argv.includes('--thieu')) { console.error(`\n  Máy này thiếu ${thieu.join(', ')}.\n  Đưa lên thì web trên mạng cũng thiếu theo. Vẫn muốn làm: thêm --thieu\n`); process.exit(1); }

const chung = ['shared', 'games'], web = { crazyon: [...chung, 'web', 'controller'], factory: [...chung, 'admin'] };
const tai = new Set(); // những file thư viện mà code có nhắc tới
for (const d of ['shared', 'games', 'web', 'controller', 'admin']) for (const f of fs.readdirSync(path.join(GOC, d), { recursive: true })) {
  if (!/\.(js|css|html)$/.test(f)) continue; const t = doc(path.join(d, f));
  for (const [, m] of t.matchAll(/'three\/addons\/([^']+)'/g)) tai.add(`three/examples/jsm/${m}`);
  for (const [, m] of t.matchAll(/\/vendor\/baloo\/([\w.-]+)/g)) tai.add(`@fontsource/baloo-2/files/${m}`);
  for (const [, m] of t.matchAll(/\/vendor\/vietnam\/([\w.-]+)/g)) tai.add(`@fontsource/be-vietnam-pro/files/${m}`);
}
for (const f of tai) if (f.startsWith('three/') && /from '\.{1,2}\//.test(fs.readFileSync(path.join(NM, f), 'utf8'))) throw new Error(`${f} còn gọi thêm file khác, phải thêm vào danh sách`);
for (const f of ['three/build/three.module.js', 'three/build/three.core.js', '@mediapipe/tasks-vision/vision_bundle.mjs', ...['', '_module'].flatMap((m) => ['js', 'wasm'].map((d) => `@mediapipe/tasks-vision/wasm/vision_wasm${m}_internal.${d}`))]) tai.add(f);
const VE = [['three/', 'three/'], ['@mediapipe/tasks-vision/', 'mediapipe/'], ['@fontsource/baloo-2/files/', 'baloo/'], ['@fontsource/be-vietnam-pro/files/', 'vietnam/']];

for (const [ten, l] of Object.entries(web)) {
  const ra = path.join(RA, ten);
  for (const d of l) fs.cpSync(path.join(GOC, d), path.join(ra, d), { recursive: true, filter: sach });
  if (ten === 'factory') { fs.mkdirSync(path.join(ra, 'web')); fs.copyFileSync(path.join(GOC, 'web/icon.svg'), path.join(ra, 'web/icon.svg')); }
  for (const f of tai) { const [a, b] = VE.find(([x]) => f.startsWith(x)); const den = path.join(ra, 'vendor', b, f.slice(a.length)); fs.mkdirSync(path.dirname(den), { recursive: true }); fs.copyFileSync(path.join(NM, f), den); }
  const tep = fs.readdirSync(ra, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => fs.statSync(path.join(f.parentPath, f.name)).size);
  console.log(`  ${ten}: ${tep.length} file, ${(tep.reduce((a, b) => a + b, 0) / 1e6).toFixed(0)} MB, to nhất ${(Math.max(...tep) / 1048576).toFixed(1)} MB`);
  if (tep.length > 20000 || Math.max(...tep) > 25 * 1048576) throw new Error('Vượt giới hạn của Cloudflare');
}
// Màn nhập passcode mang theo chữ và nút trong mình, vì lúc đó chưa tải được file nào.
const css = doc('shared/ui.css'), chu = css.split('\n').filter((d) => d.startsWith('@font-face{font-family:Baloo')).join('\n').replace(/\/vendor\/baloo\/([\w.-]+)/g, (_, f) => `data:font/woff2;base64,${fs.readFileSync(path.join(NM, '@fontsource/baloo-2/files', f)).toString('base64')}`);
const nut = css.slice(css.indexOf(':root{'), css.indexOf('.gb.sm{'));
fs.writeFileSync(path.join(RA, 'vao.html'), fs.readFileSync(path.join(import.meta.dirname, 'trang-vao.html'), 'utf8').replace('/*GB*/', () => `${chu}\n${nut}`));
fs.writeFileSync(path.join(RA, 'gieo.json'), fs.existsSync(path.join(GOC, 'data/admin.json')) ? doc('data/admin.json') : '{"options":{},"review":{}}');
