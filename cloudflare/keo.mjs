// Kéo kết quả duyệt trên mạng về data/admin.json ở máy này. Bản cũ được giữ lại trong data/admin-cu/.
//   node cloudflare/keo.mjs https://factory.<tài khoản>.workers.dev     lần đầu: hỏi passcode, nhớ thiết bị này 90 ngày
//   node cloudflare/keo.mjs                                             những lần sau
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';

const DATA = path.join(import.meta.dirname, '../data'), NHO = path.join(DATA, 'cloudflare.json'), FILE = path.join(DATA, 'admin.json');
const het = (t) => { console.error(`\n  ${t}\n`); process.exit(1); };
fs.mkdirSync(DATA, { recursive: true });
let nho = fs.existsSync(NHO) ? JSON.parse(fs.readFileSync(NHO, 'utf8')) : {};
if (process.argv[2]) { const web = new URL(process.argv[2]).origin; if (web !== nho.web) nho = { web }; }
if (!nho.web) het('Lần đầu cần địa chỉ Xưởng: node cloudflare/keo.mjs https://factory.<tài khoản>.workers.dev');

/** Gõ passcode mà không hiện lên màn hình. */
const hoi = () => new Promise((xong) => {
  if (!process.stdin.isTTY) het('Chưa vào được. Mở Terminal, tự chạy lệnh này một lần để gõ passcode.');
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true }); rl.question('  Passcode: ', (a) => { rl.close(); console.log(); xong(a.trim()); }); rl._writeToOutput = () => {};
});
const lay = () => fetch(nho.web + '/api/kho', { headers: { Cookie: `xq=${nho.the ?? ''}` } });
let r = await lay();
if (r.status === 401) {
  const v = await fetch(nho.web + '/vao', { method: 'POST', body: JSON.stringify({ ma: await hoi() }) }), k = await v.json();
  if (!k.ok) het(k.cho ? `Sai nhiều quá, chờ ${Math.ceil(k.cho / 60)} phút.` : k.con ? `Chưa đúng, còn ${k.con} lần.` : k.chua ? 'Web chưa đặt passcode.' : 'Hôm nay sai nhiều quá, mai thử lại.');
  nho.the = /xq=([^;]+)/.exec(v.headers.get('set-cookie'))[1]; r = await lay();
}
if (!r.ok) het(`Web trả về lỗi ${r.status}.`);
const moi = await r.json(), so = Object.keys(moi.review ?? {}).length;
if (!so) het('Kho trên mạng đang trống, không ghi đè lên máy này.');
fs.writeFileSync(NHO, JSON.stringify(nho), { mode: 0o600 });
const cu = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : null, chu = JSON.stringify(moi, null, 2);
if (cu && JSON.stringify(JSON.parse(cu)) === JSON.stringify(moi)) { console.log(`\n  Đã giống nhau, ${so} mục.\n`); process.exit(); }
if (cu) {
  const o = path.join(DATA, 'admin-cu'); fs.mkdirSync(o, { recursive: true }); fs.writeFileSync(path.join(o, `${new Date().toISOString().replace(/[:.]/g, '-')}.json`), cu);
  const a = JSON.parse(cu).review ?? {}, khac = (x, y) => Object.keys(x).filter((k) => JSON.stringify(x[k]) !== JSON.stringify(y[k]));
  console.log(`\n  Mới hoặc đổi: ${khac(moi.review, a).join(', ') || 'không'}\n  Chỉ có ở máy này, sẽ mất: ${Object.keys(a).filter((k) => !moi.review[k]).join(', ') || 'không'}`);
}
fs.writeFileSync(FILE + '.tmp', chu); fs.renameSync(FILE + '.tmp', FILE);
console.log(`\n  Đã kéo về ${so} mục.\n`);
