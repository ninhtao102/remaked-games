// Giọng đọc hướng dẫn (docs/15-dieu-khien-va-giong-doc.md): câu nào có tiếng ghi sẵn thì phát, chưa có thì giọng tiếng Việt của máy đọc thay.
// Mỗi lúc chỉ một giọng, trong trận thì nói ít (shared/luot-noi.js). Lúc đọc thì nhạc và tiếng động nhỏ lại, nhân vật thôi kêu.
import { OPT } from './who.js';
import { conKeu, isMuted, nhuong } from './audio.js';
import { LN, xetNoi } from './luot-noi.js';
import { CAU, CO_TEN, chuan } from './cau-doc.js';
export { CAU, CO_TEN };

/** Năm mức tốc độ. Mức Vừa đã chậm hơn giọng gốc một chút theo lời anh. */
export const TOC = [['Rất chậm', 0.76], ['Chậm', 0.84], ['Vừa', 0.92], ['Nhanh', 1], ['Rất nhanh', 1.12]];
const doc1 = (k) => { try { return JSON.parse(localStorage.getItem('doc.' + k)); } catch { return null; } }, ghi = (k, v, goc) => { try { localStorage.setItem('doc.' + k, JSON.stringify({ v, goc })); } catch { /* chế độ riêng tư */ } dispatchEvent(new Event('giong')); };
/* Nhớ theo từng máy, kèm số trong admin lúc đó: admin đổi thì theo admin, giống âm lượng nhạc. */
const lay = (k, goc, ok) => { const m = doc1(k); return m && m.goc === goc && ok(m.v) ? m.v : goc; };
const G = { bat: OPT['snd.doc'] !== false, am: OPT['snd.docAm'] ?? 8, toc: Number(OPT['snd.docToc'] ?? 3) - 1 };
let bat = lay('bat', G.bat, (v) => typeof v === 'boolean'), am = lay('am', G.am, (v) => v >= 0 && v <= 10), toc = lay('toc', G.toc, (v) => !!TOC[v]);
/* game chạy trong khung con: chỉnh ở đâu thì chỗ kia cũng theo */
addEventListener('storage', (e) => { if (!e.key?.startsWith('doc.')) return; bat = lay('bat', G.bat, (v) => typeof v === 'boolean'); am = lay('am', G.am, (v) => v >= 0 && v <= 10); toc = lay('toc', G.toc, (v) => !!TOC[v]); });
export const docOn = () => bat, docAm = () => am, docToc = () => toc;
export function setDoc(v) { bat = !!v; ghi('bat', bat, G.bat); if (!bat) im(); }
export function setDocAm(v) { am = Math.max(0, Math.min(10, Math.round(v))); ghi('am', am, G.am); if (el) el.volume = am / 10; }
export function setDocToc(v) { toc = Math.max(0, Math.min(TOC.length - 1, v)); ghi('toc', toc, G.toc); }

let muc = null, luot = 0, el = null; const nap = fetch('/shared/giong/muc-luc.json').then((r) => r.json()).then((j) => { muc = j.cau; }).catch(() => { muc = {}; });
/** Câu chưa có tiếng ghi sẵn, để biết mà đọc thêm. */
export const thieu = new Set(); if (typeof window !== 'undefined') window.__thieuCau = thieu;
/** Câu này đọc mất mấy giây ở tốc độ đang chọn, 0 là chưa biết. */
export const giayDoc = (s) => { const m = muc?.[chuan(s)]; return bat && !isMuted() && m ? m[1] / TOC[toc][1] : 0; };
export const sanSangDoc = nap;
/** Đang đọc dở câu nào. */
let dangDoc = null; export const dangNoi = () => dangDoc;

/* Sảnh và game là hai trang chồng nhau: trang này nói thì trang kia im. */
let tran = false, ban = false, hetLuc = -1e9, cho1 = 0, henXa = 0; const nay = () => performance.now() / 1000, kenh = typeof BroadcastChannel === 'function' ? new BroadcastChannel('giong-doc') : null;
if (kenh) kenh.onmessage = ({ data }) => { clearTimeout(henXa); if (data === 'noi') { if (ban) tat(); nhuong(true); henXa = setTimeout(() => { if (!ban) nhuong(false); }, 15000); } else if (!ban) nhuong(false); };
/** Vào trận thì bật, hết trận thì tắt. Trong trận: không câu nào cắt câu nào, hai câu thường cách nhau ít nhất 6 giây. */
export function trongTran(on) { tran = !!on; if (!on) cho1++; }
function tat() { luot++; if (ban) hetLuc = nay(); ban = false; dangDoc = null; if (el) { const a = el, v = a.volume; el = null; a.volume = v * 0.35; setTimeout(() => a.pause(), 45); } try { speechSynthesis.cancel(); } catch { /* máy không có giọng */ } }
export function im() { const co = ban; tat(); nhuong(false); if (co) kenh?.postMessage('thoi'); }
/** Giọng của máy đọc nhanh gấp mấy để kịp giọng ghi sẵn. Linh (macOS, iPad, iPhone) vốn chậm hơn Trúc Ly khoảng một nửa, đo 26/12 trên cùng câu. */
const NHIP_MAY = (ten) => (/^Linh\b/.test(ten) ? 1.6 : 1.05);
function giongMay(s, l) {
  return new Promise((xong) => {
    const S = window.speechSynthesis, v = S?.getVoices().filter((q) => q.lang.replace('_', '-').startsWith('vi')).sort((a, b) => b.localService - a.localService)[0]; if (!v) { xong(); return; }
    const u = new SpeechSynthesisUtterance(s); u.voice = v; u.lang = 'vi-VN'; u.rate = TOC[toc][1] * NHIP_MAY(v.name); u.volume = am / 10; const het = setTimeout(xong, 12000); u.onend = u.onerror = () => { clearTimeout(het); xong(); }; if (l === luot) S.speak(u); else xong();
  });
}
function mot(s, l) {
  const m = muc[s]; if (!m) { thieu.add(s); return giongMay(s, l); }
  return new Promise((xong) => { const a = el = new Audio(`/shared/giong/${m[0]}.mp3`); a.preservesPitch = true; a.playbackRate = a.defaultPlaybackRate = TOC[toc][1]; a.volume = am / 10; const het = setTimeout(xong, 15000), ra = () => { clearTimeout(het); xong(); }; a.onended = a.onerror = a.onpause = ra; a.play().catch(ra); });
}
const nghi = (s) => new Promise((r) => setTimeout(r, s * 1000));
/**
 * Đọc một câu hoặc nhiều câu liền nhau. cho: đợi mấy giây rồi mới đọc, trong lúc đó có câu khác thì thôi.
 * nhe: câu nhắc, đang đọc câu khác thì thôi. can: câu không được mất trong trận, chờ câu trước xong rồi nói. ngay: phải nói liền, cắt câu cũ (menu, kết thúc trận).
 */
export async function noi(ds, { cho = 0, nhe = false, can = false, ngay = false } = {}) {
  if (!bat || am === 0 || isMuted()) return false; const cau = [].concat(ds).map(chuan).filter(Boolean); if (!cau.length) return false;
  const xet = () => xetNoi({ tran, dang: ban, nghi: nay() - hetLuc }, { nhe, can, ngay }); let k = xet(); if (k === 'bo') return false;
  if (k === 'cho') { const m = ++cho1, tu = nay(); while (ban && nay() - tu < LN.cho) { await nghi(0.05); if (m !== cho1) return false; } await nghi(LN.nghi); if (m !== cho1) return false; k = ban ? 'cat' : 'noi'; } else cho1++;
  if (k === 'cat') tat(); const l = ++luot; ban = true; const thoi = () => { if (l === luot) im(); return false; };
  if (cho || k === 'cat') await nghi(Math.max(cho, k === 'cat' ? 0.06 : 0)); if (l !== luot) return false; nhuong(true); const keu = conKeu(); if (keu > 0) await nghi(Math.min(0.7, keu)); await nap; if (l !== luot) return false; if (document.hidden) return thoi();
  kenh?.postMessage('noi'); for (const s of cau) { dangDoc = s; await mot(s, l); if (l !== luot) return false; } im(); return true;
}
addEventListener('muted', () => { if (isMuted()) im(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) im(); }); addEventListener('pagehide', im);

/** Đọc tờ hướng dẫn khớp với hình đang chạy: sang bước nào đọc câu bước đó. Lần sau trong buổi chỉ đọc tên động tác. */
export function docHuongDan(hd, khoa) {
  const da = new Set(); let cu = -1, roi = false; try { roi = !!sessionStorage.getItem('doc.hd.' + khoa); } catch { /* chế độ riêng tư */ }
  // tờ chạy theo nhạc (trò nhảy) thì hình không đợi giọng: đọc một lượt ở đầu, tới bước có `noi` thì đọc thêm
  if (hd.doc) return { buoc(i) { if (i === cu) return; const dau = cu < 0, b = hd.buoc[i]; cu = i; if (dau) noi(roi ? hd.doc.slice(-1) : hd.doc, { cho: 0.3 }); else if (b.noi && !da.has(i)) { da.add(i); noi(b.chu, { nhe: true }); try { sessionStorage.setItem('doc.hd.' + khoa, '1'); } catch { /* chế độ riêng tư */ } } } };
  // câu dài hơn hình thì kéo dài bước đó ra cho kịp nghe
  if (!roi) for (const b of hd.buoc) { b.giay0 ??= b.s; const g = giayDoc(b.chu); b.s = g ? Math.max(b.giay0, g + 0.35) : b.giay0; }
  return { buoc(i) { if (i === cu) return; cu = i; const b = hd.buoc[i], s = roi ? hd.the[b.the].a : b.chu; if (da.has(s)) return; da.add(s); noi(s); if (i === hd.buoc.length - 1) { try { sessionStorage.setItem('doc.hd.' + khoa, '1'); } catch { /* chế độ riêng tư */ } } } };
}
