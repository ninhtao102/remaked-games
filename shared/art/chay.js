// Bốn nhân vật chạy, chụp sẵn thành các nhịp ảnh rời để vẽ lên lớp phẳng: màn chờ và bản đồ của Baby Mango.
// Chụp từ đúng mô hình 3D đang chơi nên đổi nhân vật hay đổi đồ là ảnh đổi theo.
import { THREE, free } from './ve.js';
import { makeHero } from './heroes.js';
import { dan } from './dia-danh.js';

const PI = Math.PI;
export const NHIP = 12; // số ảnh của một vòng chạy
/** Tâm bàn chân trong ảnh, tính theo cạnh ảnh. */
export const CHAN = [0.5, 0.915];
/** Chụp một nhân vật: `chay` là NHIP ảnh chạy sang phải, `dung` là ảnh đứng nhìn ra. R phải có alpha. */
export function chupChay(R, { id, v = 3, color = '#2a86d8', bo, N = 272 }) {
  const s = new THREE.Scene(), hemi = new THREE.HemisphereLight('#ffffff', '#c4ab98', 1.85), key = new THREE.DirectionalLight('#fff2d8', 2.3), rim = new THREE.DirectionalLight('#cfe4ff', 0.9); key.position.set(-1, 5, 6); rim.position.set(-4, 3, -5); const h = makeHero(id, { v, color, bo }), g = new THREE.Group(); g.add(h); s.add(hemi, key, rim, g);
  const nua = 1.8 /* đủ chỗ cho hai sợi lông mũ dài */, cam = new THREE.PerspectiveCamera(16, 1, 0.1, 60), d = nua / Math.tan(PI / 22.5), y = 1.518; cam.position.set(0, y + d * 0.1, d); cam.lookAt(0, y, 0); const cu = new THREE.Vector2(); R.getSize(cu); const pr = R.getPixelRatio(), bong = R.shadowMap.enabled; R.shadowMap.enabled = false; R.setPixelRatio(1); R.setSize(N * 2, N * 2, false);
  const chup = () => { R.setViewport(0, 0, N * 2, N * 2); R.render(s, cam); const o = Object.assign(document.createElement('canvas'), { width: N, height: N }), c = o.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(R.domElement, 0, 0, N, N); return dan(o, { day: 5, bong: 0 }); };
  for (let i = 0; i < 20; i++) h.pose(0.05, {}); g.rotation.y = 0.18; const dung = chup(); g.rotation.y = 1.02; for (let i = 0; i < 40; i++) h.pose(0.05, { speed: 1 }); const vong = PI * 2 / (v === 4 ? 13.1 : 16), chay = []; for (let i = 0; i < NHIP; i++) { h.pose(vong / NHIP, { speed: 1 }); chay.push(chup()); }
  R.shadowMap.enabled = bong; R.setPixelRatio(pr); R.setSize(cu.x, cu.y, false); free(g); return { chay, dung };
}
/** Vẽ một bạn: chân đứng tại (x, y), cao `cao`. `t` là giờ, `d` = -1 là quay sang trái, `yen` là đứng yên. */
export function veBan(c, b, x, y, cao, t, { d = 1, yen = false, lech = 0 } = {}) { const n = NHIP, i = ((Math.floor((t / 0.42 + lech) * n) % n) + n) % n, a = yen ? b.dung : b.chay[i], S = cao * 1.563; c.save(); c.translate(x, y); if (!yen) c.scale(d, 1); c.drawImage(a, -S * CHAN[0], -S * CHAN[1], S, S); c.restore(); }
