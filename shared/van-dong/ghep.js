// Lái menu bằng người trên màn thật (docs/15-dieu-khien-va-giong-doc.md): đưa cử chỉ vào menu đang mở, vẽ bảng cầm lái, vòng giữ tay, đèn báo camera, nhắc bằng giọng đọc.
// Dùng chung cho sảnh và cả ba game. Luật cử chỉ nằm ở cu-chi.js, hình nằm ở shared/art/bang-cam-lai.js.
import { bangCamLai, giuTamDung, goiY } from '../art/bang-cam-lai.js';
import { denCamera } from '../art/bang-van-dong.js';
import { versionOf } from '../who.js';
import { sfx } from '../audio.js';
import { CAU, dangNoi, noi } from '../doc.js';

const W = 1280, H = 720, anh = new Map(), mat = (id) => { if (!id) return null; if (!anh.has(id)) { const i = new Image(); i.src = `/shared/mat/${id}-${versionOf(id)}.webp`; anh.set(id, i); } const i = anh.get(id); return i.complete && i.naturalWidth ? i : null; };
const tam = (w, h, z) => { const c = Object.assign(document.createElement('canvas'), { width: w * 2, height: h * 2, hidden: true }); c.style.cssText = `position:fixed;z-index:${z};pointer-events:none`; c.x = c.getContext('2d'); document.body.append(c); return c; };
/** Dòng nhắc cuối menu, bằng hình thay cho "A đồng ý, B quay lại". */
export function dongNhac(back = true) { const c = Object.assign(document.createElement('canvas'), { width: 1240, height: 152, className: 'cuchi' }); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Tay phải chỉ để dời ô, giơ hai tay để chọn${back ? ', hai tay sau đầu để quay lại' : ''}`); const x = c.getContext('2d'); x.scale(2, 2); goiY(x, 310, 38, { ds: back ? ['doi', 'chon', 've'] : ['doi', 'chon'], r: 27, size: 25 }); return c; }

export class BangLai {
  /** den: chỗ đặt đèn báo camera trong khung 1280 x 720 khi không mở menu. */
  constructor() { this.bang = tam(290, 320, 70); this.den = tam(240, 52, 71); this.lon = tam(W, H, 69); this.chuot = 0; addEventListener('pointermove', (e) => { if (e.movementX || e.movementY) this.chuot = performance.now(); }); this.den.setAttribute('role', 'img'); this.den.setAttribute('aria-label', 'Camera đang bật'); this.cho = { x: 1032, y: 8, s: 1 }; this.t = 0; this.cu = 0; this.menu = null; this.kieu = null; this.yen = 0; this.cham = []; this.hit = []; this.vong = null; this.vang = 0; }
  dongNhac(back) { return dongNhac(back); }
  dat(c, x, y, w, k = this.k) { c.hidden = false; c.style.left = `${this.x0 + x * k}px`; c.style.top = `${this.y0 + y * k}px`; c.style.width = `${w * k}px`; }
  /**
   * Mỗi khung hình gọi một lần. vd: phiên camera, null là tắt. menu: bảng chọn đang mở. kieu: cách nhận cử chỉ, xem NhomLai. den: chỗ đặt đèn.
   * tam: gọi khi có bạn xin tạm dừng. Trả về các cử chỉ còn lại cho màn đang mở tự xử lý.
   */
  nhip(dt, { vd, menu = null, kieu = null, den = this.cho, tam: tamDung = null, goc = false, o = null }) {
    const on = !!vd?.song; this.on = on; document.documentElement.classList.toggle('anchuot', on && performance.now() - this.chuot > 3000); if (!on) { document.body.classList.remove('lai'); this.bang.hidden = this.den.hidden = this.lon.hidden = true; this.vongGiu(null, 0); this.kieu = null; this.vd = null; return []; }
    this.t += dt; this.k = Math.min(innerWidth / W, innerHeight / H); this.x0 = (innerWidth - W * this.k) / 2; this.y0 = (innerHeight - H * this.k) / 2; const now = performance.now() / 1000, L = vd.lai;
    if (kieu !== this.kieu || menu !== this.menu || vd !== this.vd) { L.dat(kieu); this.kieu = kieu; this.menu = menu; this.vd = vd; this.yen = 0; this.cham = []; this.nhacLan = 0; this.doiNhac(menu); }
    if (kieu) vd.bong(dt); const ds = L.lay(now), ra = [];
    for (const e of ds) { this.yen = 0; if (kieu === 'menu' && menu) this.vaoMenu(menu, e, now); else if (kieu === 'tran') { if (e.bam === 've') tamDung?.(e.i); } else ra.push(e); }
    // cử chỉ chọn tới lúc màn còn đang hiện dần thì đợi một chút, khỏi phải giơ lại
    if (this.cham.length && menu && performance.now() > menu.ready) { this.cham = []; menu.choose(menu.i); }
    const i = L.hien, b = i == null ? null : L.ban[i], r = b?.r; this.vongGiu(kieu === 'menu' && r?.viec === 'chon' ? menu?.el?.() : null, r?.giu ?? 0); if (kieu === 'menu') this.nhac(dt, vd, r);
    if (r?.lai && !this.daLai) sfx('swipe', { vol: 0.5 }); this.daLai = !!r?.lai;
    if (this.t - this.cu < 0.045) return ra; this.cu = this.t; this.ve(vd, { kieu, i, r, den, menu, goc, cho: o ?? { x: 995, y: 430 } }); return ra;
  }
  /** Menu mở trước khi camera chạy thì dòng nhắc còn là A, B: thay bằng hình động tác. */
  doiNhac(menu) { const e = menu?.el?.(), k = e?.closest('.screen')?.querySelector('.keys'); if (k && !k.querySelector('.cuchi')) k.replaceChildren(dongNhac(menu.back !== false)); document.body.classList.toggle('lai', !!e?.closest('.screen')); }
  vaoMenu(m, e) {
    if (e.bam === 'chon') { if (performance.now() > m.ready) m.choose(m.i); else this.cham.push(e); } else if (e.bam === 've') { if (m.back) { sfx('back'); m.choose(-1); } else sfx('edge'); } else { m.stuck = false; m.move(e.bam); m.stuck = false; }
  }
  /** Vòng xanh đầy dần quanh ô đang chọn. */
  vongGiu(el, giu) { if (el !== this.vong) { this.vong?.querySelector(':scope>.vonggiu')?.remove(); this.vong = el; if (el) el.append(Object.assign(document.createElement('i'), { className: 'vonggiu' })); } if (el) el.style.setProperty('--giu', giu.toFixed(3)); }
  /** Đứng yên mãi ở menu thì nhắc, mỗi màn hai lần. */
  nhac(dt, vd, r) {
    const co = vd.lan.some((l) => l.p); this.vang = co ? 0 : this.vang + dt; this.yen = r?.lai && r.san ? 0 : this.yen + dt; if (dangNoi()) { this.yen = Math.min(this.yen, 6); return; }
    if (this.nhacLan < 2 && this.yen > (this.nhacLan ? 24 : 8)) { this.yen = 0; this.nhacLan++; noi(!co ? CAU.nhacKhung : r?.lai && !r.san ? CAU.nhacThu : CAU.nhac, { nhe: true }); }
  }
  ve(vd, { kieu, i, r, den, menu, goc, cho }) {
    /* màn kết quả kín cả phần dưới nên dời lên góc trên bên trái */ const kq = !!menu?.el?.()?.closest?.('.ketqua'); if (kq) cho = { x: 12, y: 62, w: 196 }; const D = this.den, o = kq ? { x: 14, y: 12, s: 0.8 } : menu && !goc ? { x: 14, y: 662, s: 1 } : den; this.dat(D, o.x, o.y, 240 * o.s); D.x.setTransform(2, 0, 0, 2, 0, 0); D.x.clearRect(0, 0, 240, 52); denCamera(D.x, { x: 230, y: 26, t: this.t });
    const lon = kieu === 'tran' && r?.viec === 've'; this.lon.hidden = !lon; if (lon) { this.dat(this.lon, 0, 0, W); this.lon.style.boxShadow = `0 0 0 100vmax rgba(30,16,34,${(0.42 * Math.min(1, r.giu * 6)).toFixed(3)})`; const c = this.lon.x; c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, W, H); giuTamDung(c, { k: this.xuong(vd, i), giu: r.giu, t: this.t, so: vd.ban[i].cho ?? i }); }
    const hien = kieu === 'menu' || kieu === 'cho' && r?.viec; this.bang.hidden = !hien; if (!hien) return; this.dat(this.bang, cho.x, cho.y, cho.w ?? 290); const c = this.bang.x; c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 290, 320);
    const ban = i == null ? null : vd.ban[i], co = vd.lan.some((l) => l.p); bangCamLai(c, { k: i == null ? undefined : this.xuong(vd, i), so: i == null ? null : ban.cho ?? i, mat: mat(ban?.animal), lai: !!r?.lai, san: !!r?.san, huong: r?.huong ?? null, viec: r?.viec ?? null, giu: r?.giu ?? 0, sau: !!r?.sau, t: this.t, x: 145, y: 130, nhac: co ? null : 'Bước vào trước camera' });
  }
  xuong(vd, i) { return vd.lan[i].bong?.k ?? vd.lan[i].dich?.k; }
}
