// Chạy trước `npm start`: xem đúng Node chưa, thiếu thư viện thì tự cài, để chỉ cần một lệnh là chơi được.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const goc = new URL('../', import.meta.url), doc = (f) => { try { return JSON.parse(readFileSync(new URL(f, goc), 'utf8')); } catch { return null; } };
if (Number(process.versions.node.split('.')[0]) < 20) {
  console.error(`\n  Đang dùng Node ${process.versions.node}, cần Node 20 trở lên.\n  Có nvm thì chạy: nvm install 20 && npm start\n`);
  process.exit(1);
}
// So với đúng bản ghi trong package-lock, để lần sau kéo code về có thư viện mới thì cũng tự cài.
const khoa = doc('package-lock.json').packages, thieu = Object.keys(doc('package.json').dependencies).filter((t) => doc(`node_modules/${t}/package.json`)?.version !== khoa[`node_modules/${t}`].version);
if (thieu.length) {
  console.log(`\n  Đang cài thư viện (${thieu.join(', ')}), chỉ lâu lần đầu…\n`);
  try { execSync('npm install --no-audit --no-fund', { cwd: goc, stdio: 'inherit' }); } catch { console.error('\n  Cài chưa được. Lần đầu cần có mạng Internet, kiểm lại rồi chạy lại nhé.\n'); process.exit(1); }
}
