// Tải hai mô hình nhận dáng người của Google (Apache 2.0) về shared/van-dong/mo-hinh. Chạy một lần: node tools/tai-van-dong.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const DICH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../shared/van-dong/mo-hinh');
const MO_HINH = { lite: 'BKdd33yBGsehpFIyZt19iA==', full: 'g4eWidNz0UO+CUyXI1Xkjg==' };
const md5 = (b) => createHash('md5').update(b).digest('base64');
fs.mkdirSync(DICH, { recursive: true });
for (const [ten, ma] of Object.entries(MO_HINH)) {
  const file = path.join(DICH, `pose_landmarker_${ten}.task`);
  if (fs.existsSync(file) && md5(fs.readFileSync(file)) === ma) { console.log(`${ten}: đã có`); continue; }
  const r = await fetch(`https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_${ten}/float16/1/pose_landmarker_${ten}.task`);
  if (!r.ok) throw new Error(`${ten}: máy chủ trả ${r.status}`);
  const b = Buffer.from(await r.arrayBuffer()); if (md5(b) !== ma) throw new Error(`${ten}: file tải về không khớp, bỏ`);
  fs.writeFileSync(file, b); console.log(`${ten}: xong, ${(b.length / 1e6).toFixed(1)} MB`);
}
