// Toàn bộ âm thanh được tổng hợp tại chỗ, giai điệu tự sinh trên thang ngũ cung (docs/11-am-thanh-hieu-ung.md).
import { OPT, ART } from './who.js';
import { TRACKS } from './tracks.js';

let ctx, master, musicBus, sfxBus, ambBus, noiseBuf, out, rate = 1, timer = null, song = null, muted = localStorage.getItem('muted') === '1', ducked = false;
/* Nhạc chỉnh trong bảng Cài đặt, nhớ theo từng máy. Âm lượng nhớ kèm số trong admin lúc đó: admin đổi số thì theo admin. */
const saved = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* chế độ riêng tư */ } };
const BASE = OPT['snd.music'] ?? 7, readVol = () => { try { const m = JSON.parse(saved('nhac.am')); if (m?.goc === BASE && m.v >= 0 && m.v <= 10) return m.v; } catch { /* chưa chỉnh lần nào */ } return BASE; };
let mVol = readVol(), mOff = saved('nhac.tat') === '1';
const LEVEL = { music: 0.3, sfx: 0.55, amb: 0.5 }, level = (k) => LEVEL[k] * (k === 'music' ? (mOff ? 0 : mVol) : OPT['snd.' + k] ?? 7) / 7;

export function audioReady() {
  if (!ctx) {
    ctx = new AudioContext(); master = ctx.createGain(); master.gain.value = muted ? 0 : 0.8;
    const comp = ctx.createDynamicsCompressor(); master.connect(comp).connect(ctx.destination);
    const bus = (k) => { const g = ctx.createGain(); g.gain.value = level(k); g.connect(master); return g; }; musicBus = bus('music'); sfxBus = bus('sfx'); ambBus = bus('amb'); out = sfxBus;
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    document.addEventListener('visibilitychange', () => { if (document.hidden) song?.cur?.el.pause(); }); ctx.onstatechange = () => { dispatchEvent(new Event('muted')); startAmb(); }; startAmb();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx.state === 'running';
}
for (const ev of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(ev, audioReady, { capture: true }); // màn cảm ứng chỉ tính lúc nhấc ngón tay
// Game chạy trong iframe của sảnh: sảnh đã được chạm vào thì game phát tiếng luôn, không đòi chạm lại (cả nhà chỉ cầm điện thoại)
try { if (navigator.userActivation?.hasBeenActive || (parent !== window && parent.navigator.userActivation?.hasBeenActive)) audioReady(); } catch { /* chờ người chơi chạm vào */ }
addEventListener('keydown', (e) => { if (e.code === 'KeyM' && !e.repeat && !e.target?.matches?.('input')) toggleMute(); });
export function toggleMute() { muted = !muted; localStorage.setItem('muted', muted ? '1' : '0'); if (master) master.gain.value = muted ? 0 : 0.8; dispatchEvent(new Event('muted')); return muted; }
export const isMuted = () => muted;
/** Trình duyệt đã cho phát tiếng chưa. */
export const audioOn = () => ctx?.state === 'running';
/** Nhỏ nhạc và tiếng nền khi tạm dừng. */
export function duck(on) { ducked = on; blend(); }
/** Nhỏ nhạc, tiếng nền và tiếng động khi giọng đọc đang nói. */
let nhuongDoc = false, cuoi = 0, keuHet = 0; export function nhuong(on) { if (on === nhuongDoc) return; nhuongDoc = on; blend(); }
function blend() { if (!ctx) return; for (const [b, k] of [[musicBus, 'music'], [ambBus, 'amb']]) b.gain.setTargetAtTime(level(k) * (ducked ? 0.18 : nhuongDoc ? 0.38 : 1), ctx.currentTime, 0.12); sfxBus.gain.setTargetAtTime(level('sfx') * (nhuongDoc ? 0.6 : 1), ctx.currentTime, 0.08); }
/** Tiếng kêu của nhân vật còn mấy giây nữa thì dứt. */
export const conKeu = () => (ctx ? Math.max(0, keuHet - ctx.currentTime) : 0);
const changed = () => { blend(); dispatchEvent(new Event('nhac')); };
/** Bật tắt riêng nhạc nền. */
export const musicOn = () => !mOff;
export function setMusic(on) { mOff = !on; save('nhac.tat', on ? '0' : '1'); changed(); }
/** Âm lượng nhạc, 0 đến 10. */
export const musicVol = () => mVol;
export function setMusicVol(v) { mVol = Math.max(0, Math.min(10, Math.round(v))); save('nhac.am', JSON.stringify({ v: mVol, goc: BASE })); changed(); }
// Sảnh và game là hai trang: chỉnh ở trang này thì trang kia theo
addEventListener('storage', (e) => { if (e.key === 'nhac.am' || e.key === 'nhac.tat') { mVol = readVol(); mOff = saved('nhac.tat') === '1'; changed(); } else if (e.key === 'muted' && (e.newValue === '1') !== muted) { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.8; dispatchEvent(new Event('muted')); } });

/** Bài nhạc tự hòa âm của riêng một trò (trò nhảy): tắt nhạc nền rồi để `f(ctx, đường tiếng, chỉ gõ nhịp)` tự phát. Nhà tắt nhạc thì đi đường tiếng động, chỉ còn tiếng trống giữ nhịp. Chưa được phép phát tiếng thì null. */
export function baiRieng(f) { music(null); return audioReady() ? f(ctx, mOff ? sfxBus : musicBus, mOff) : null; }

/** Tải và giải nén một bài có file, làm trước lúc vào trận. Thiếu file thì null. */
export async function napBai(src) { try { const r = await fetch(src); if (!r.ok) return null; return await new OfflineAudioContext(2, 1, 44100).decodeAudioData(await r.arrayBuffer()); } catch { return null; } }
/** Đưa một bài về độ to chung. */
export const veDoTo = (t) => gain(t);

/** Một nốt. mid: tần số giữa chừng, vib: [nhịp, biên độ Hz], trem: nhịp rung to nhỏ, lp / bp: lọc trầm, lọc dải. */
function tone(f, t, len, { type = 'triangle', vol = 0.3, to, mid, vib, trem, lp, bp, bus = out, attack = 0.005 } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain(), k = bus === musicBus ? 1 : rate; o.type = type; o.frequency.setValueAtTime(f * k, t); if (mid) o.frequency.exponentialRampToValueAtTime(mid * k, t + len * 0.45); if (to) o.frequency.exponentialRampToValueAtTime(to * k, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len); let end = o;
  const wob = (r, depth, param) => { const l = ctx.createOscillator(), a = ctx.createGain(); l.frequency.value = r; a.gain.value = depth; l.connect(a).connect(param); l.start(t); l.stop(t + len + 0.02); };
  if (vib) wob(vib[0], vib[1] * k, o.frequency); if (trem) { const q = ctx.createGain(); q.gain.value = 0.55; wob(trem, 0.45, q.gain); end = end.connect(q); }
  if (lp || bp) { const q = ctx.createBiquadFilter(); q.type = lp ? 'lowpass' : 'bandpass'; q.frequency.value = lp ?? bp[0]; q.Q.value = lp ? 0.8 : bp[1]; end = end.connect(q); }
  end.connect(g).connect(bus); o.start(t); o.stop(t + len + 0.02); cuoi = Math.max(cuoi, t + len);
}
function noise(t, len, { f = 1200, to, q = 1, vol = 0.3, type = 'bandpass', bus = out, attack = 0 } = {}) {
  const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(), k = bus === musicBus ? 1 : rate; s.buffer = noiseBuf; s.loop = true; fl.type = type; fl.Q.value = q;
  fl.frequency.setValueAtTime(f * k, t); if (to) fl.frequency.exponentialRampToValueAtTime(to * k, t + len);
  if (attack) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); } else g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(fl).connect(g).connect(bus); s.start(t, Math.random() * 0.5); s.stop(t + len + 0.02); cuoi = Math.max(cuoi, t + len);
}
const seq = (l, gap, t, len, o) => l.forEach((f, i) => f && tone(f, t + i * gap, len, o));
const SFX = {
  /* nút, menu */
  hover: (t) => tone(880, t, 0.035, { vol: 0.05 }),
  tap: (t) => { tone(190, t, 0.07, { to: 120, vol: 0.35, type: 'sine' }); noise(t, 0.025, { f: 2600, vol: 0.18 }); },
  move: (t) => tone(520, t, 0.06, { vol: 0.12, type: 'square' }),
  edge: (t) => { tone(150, t, 0.07, { to: 105, vol: 0.3 }); noise(t, 0.03, { f: 700, vol: 0.2 }); },
  ok: (t) => seq([523, 784], 0.07, t, 0.15, { vol: 0.25 }),
  back: (t) => tone(420, t, 0.14, { to: 240, vol: 0.2 }),
  open: (t) => noise(t, 0.2, { f: 500, to: 2200, q: 1.4, vol: 0.13, attack: 0.06 }),
  whoosh: (t) => noise(t, 0.42, { f: 380, to: 2400, q: 1.6, vol: 0.34, attack: 0.16 }),
  whooshIn: (t) => noise(t, 0.4, { f: 2600, to: 360, q: 1.6, vol: 0.34, attack: 0.05 }),
  /* người chơi, di chuyển */
  join: (t) => seq([523, 659, 880], 0.07, t, 0.16, { vol: 0.25 }),
  leave: (t) => seq([660, 523, 392], 0.09, t, 0.16, { vol: 0.17 }),
  lost: (t) => seq([392, 294], 0.16, t, 0.22, { vol: 0.25, type: 'square', lp: 1400 }),
  found: (t) => seq([587, 880], 0.1, t, 0.18, { vol: 0.25 }),
  jump: (t) => tone(300, t, 0.18, { to: 720, vol: 0.2, type: 'square' }),
  land: (t) => { tone(130, t, 0.12, { to: 62, vol: 0.36, type: 'sine' }); noise(t, 0.09, { f: 520, vol: 0.2 }); },
  bump: (t) => tone(230, t, 0.24, { mid: 430, to: 250, vol: 0.3, type: 'sine', vib: [26, 45] }),
  gate: (t) => seq([784, 1175, 1568], 0.06, t, 0.4, { vol: 0.12, type: 'sine' }),
  stepGrass: (t) => { noise(t, 0.055, { f: 1500, q: 0.7, vol: 0.13 }); noise(t + 0.018, 0.04, { f: 3000, vol: 0.05 }); },
  stepSnow: (t) => { noise(t, 0.07, { f: 2300, q: 2.2, vol: 0.15 }); noise(t + 0.035, 0.06, { f: 1300, q: 2.2, vol: 0.12 }); },
  stepWater: (t) => { noise(t, 0.12, { f: 900, to: 2100, q: 1.4, vol: 0.2 }); tone(420, t + 0.02, 0.07, { to: 860, vol: 0.08, type: 'sine' }); },
  stepWood: (t) => { tone(175, t, 0.055, { to: 120, vol: 0.2, type: 'sine' }); noise(t, 0.022, { f: 950, vol: 0.13 }); },
  stepStone: (t) => { noise(t, 0.035, { f: 1900, q: 1.4, vol: 0.12 }); tone(125, t, 0.04, { to: 88, vol: 0.14, type: 'sine' }); },
  spawn: (t) => { tone(260, t, 0.13, { to: 780, vol: 0.24, type: 'sine' }); noise(t, 0.05, { f: 1200, vol: 0.12 }); },
  /* đấu */
  charge: (t) => tone(210, t, 0.1, { to: 235, vol: 0.075, type: 'square', lp: 1200 }),
  ready: (t) => { seq([1568, 2093], 0.045, t, 0.24, { vol: 0.13, type: 'sine' }); },
  throw: (t) => noise(t, 0.22, { f: 700, to: 2600, q: 2, vol: 0.4 }),
  fly: (t) => noise(t, 0.13, { f: 620, to: 1150, q: 3.2, vol: 0.15, attack: 0.05 }),
  recall: (t) => { noise(t, 0.24, { f: 2300, to: 620, q: 2.4, vol: 0.26, attack: 0.12 }); tone(330, t, 0.18, { to: 660, vol: 0.08, type: 'sine' }); },
  swipe: (t) => noise(t, 0.13, { f: 2600, to: 780, q: 1.4, vol: 0.42 }),
  dash: (t) => noise(t, 0.18, { f: 2200, to: 500, vol: 0.35 }),
  catch: (t) => { noise(t, 0.05, { f: 2500, vol: 0.3 }); tone(660, t, 0.07, { vol: 0.15 }); },
  clang: (t) => { tone(1300, t, 0.2, { vol: 0.15, type: 'square', to: 1100 }); tone(1950, t, 0.12, { vol: 0.1 }); },
  parry: (t) => { seq([1480, 2217, 2960], 0.012, t, 0.36, { vol: 0.12, type: 'square', lp: 5200 }); noise(t, 0.06, { f: 4200, vol: 0.32 }); },
  knockWood: (t) => { tone(420, t, 0.07, { to: 300, vol: 0.32 }); noise(t, 0.028, { f: 1300, vol: 0.22 }); },
  knockStone: (t) => { tone(260, t, 0.06, { to: 180, vol: 0.24 }); noise(t, 0.07, { f: 2400, q: 0.8, vol: 0.26 }); },
  knockIce: (t) => { tone(1750, t, 0.13, { to: 1500, vol: 0.12, type: 'sine' }); noise(t, 0.05, { f: 5200, vol: 0.22 }); },
  knockToy: (t) => { tone(680, t, 0.06, { to: 560, vol: 0.26 }); tone(1360, t, 0.035, { vol: 0.1 }); },
  jelly: (t) => tone(165, t, 0.34, { mid: 380, to: 190, vol: 0.34, type: 'sine', vib: [15, 40] }),
  iceBreak: (t) => { noise(t, 0.3, { f: 5200, to: 1500, vol: 0.45 }); seq([2093, 1760, 2637, 1397], 0.035, t, 0.16, { vol: 0.09, type: 'sine' }); },
  hit: (t) => { noise(t, 0.2, { f: 500, to: 120, vol: 0.7, type: 'lowpass' }); tone(220, t, 0.25, { to: 60, vol: 0.45 }); },
  last: (t) => { tone(98, t, 0.75, { to: 36, vol: 0.8, type: 'sine' }); noise(t, 0.35, { f: 420, to: 90, vol: 0.4, type: 'lowpass' }); },
  plus: (t) => seq([880, 1319], 0.05, t, 0.13, { vol: 0.13, type: 'square', lp: 3600 }),
  pop: (t) => { tone(500, t, 0.09, { to: 1400, vol: 0.3 }); noise(t + 0.05, 0.12, { f: 3000, vol: 0.25 }); },
  fall: (t) => tone(920, t, 0.36, { to: 170, vol: 0.2, type: 'sine', vib: [11, 26] }),
  splash: (t) => noise(t, 0.45, { f: 1500, to: 300, vol: 0.55 }),
  twinkle: (t) => seq([2093, 1760, 1397, 1175, 880], 0.055, t, 0.24, { vol: 0.1, type: 'sine' }),
  crown: (t) => seq([1047, 1319, 1760], 0.055, t, 0.26, { vol: 0.12 }),
  tick: (t) => { tone(1150, t, 0.035, { vol: 0.2, type: 'square', lp: 3000 }); noise(t, 0.015, { f: 4200, vol: 0.14 }); },
  /* bùa */
  charmDrop: (t) => tone(1400, t, 0.5, { to: 520, vol: 0.11, type: 'sine', vib: [9, 34] }),
  charmLand: (t) => { tone(330, t, 0.11, { to: 640, vol: 0.2, type: 'sine' }); tone(440, t + 0.12, 0.09, { to: 760, vol: 0.12, type: 'sine' }); },
  coin: (t) => { tone(988, t, 0.07, { vol: 0.2, type: 'square' }); tone(1319, t + 0.06, 0.18, { vol: 0.2, type: 'square' }); },
  charm_ba: (t) => seq([659, 784, 988], 0.075, t, 0.13, { vol: 0.24 }),
  charm_to: (t) => { tone(140, t, 0.45, { to: 340, vol: 0.32, type: 'sawtooth', lp: 1100 }); tone(70, t, 0.45, { to: 170, vol: 0.28, type: 'sine' }); },
  charm_lua: (t) => { noise(t, 0.5, { f: 420, to: 1900, q: 0.7, vol: 0.42, attack: 0.12 }); tone(180, t, 0.4, { to: 420, vol: 0.12, type: 'sawtooth', lp: 1300 }); },
  charm_giap: (t) => { for (let i = 0; i < 3; i++) { tone(480 + i * 70, t + i * 0.065, 0.06, { vol: 0.26 }); noise(t + i * 0.065, 0.025, { f: 1500, vol: 0.18 }); } },
  charm_gio: (t) => { noise(t, 0.4, { f: 900, to: 3800, q: 2.4, vol: 0.32, attack: 0.1 }); seq([1175, 1568], 0.12, t, 0.18, { vol: 0.09, type: 'sine' }); },
  charm_vi: (t) => { tone(440, t, 0.2, { to: 1320, vol: 0.17, type: 'sine' }); tone(1320, t + 0.17, 0.22, { to: 440, vol: 0.17, type: 'sine' }); },
  shieldBreak: (t) => { for (let i = 0; i < 5; i++) { noise(t + i * 0.026, 0.05, { f: 1100 + i * 420, q: 2, vol: 0.36 }); tone(540 - i * 55, t + i * 0.026, 0.05, { vol: 0.16 }); } },
  crackle: (t) => { for (let i = 0; i < 3; i++) noise(t + Math.random() * 0.12, 0.014, { f: 1600 + Math.random() * 3200, q: 2.5, vol: 0.2 }); },
  train: (t) => { for (const [d, l] of [[0, 0.22], [0.3, 0.5]]) for (const f of [440, 554, 659]) tone(f, t + d, l, { vol: 0.075, type: 'square', lp: 2100, attack: 0.03 }); },
  bad: (t) => tone(200, t, 0.3, { to: 90, vol: 0.3, type: 'sawtooth' }),
  drum: (t) => { tone(150, t, 0.28, { to: 55, vol: 0.7, type: 'sine' }); noise(t, 0.05, { f: 900, vol: 0.25 }); },
  rim: (t) => { tone(820, t, 0.06, { vol: 0.35, type: 'square' }); noise(t, 0.04, { f: 3200, vol: 0.3 }); },
  thunder: (t) => { noise(t, 1.1, { f: 900, to: 60, vol: 0.9, type: 'lowpass' }); noise(t, 0.08, { f: 5000, vol: 0.5 }); },
  boost: (t) => { noise(t, 0.6, { f: 400, to: 3000, vol: 0.4 }); tone(180, t, 0.5, { to: 640, vol: 0.18, type: 'sawtooth' }); },
  /* baby mango: trứng đá */
  daHuc: (t) => { tone(170, t, 0.13, { to: 82, vol: 0.55, type: 'sine' }); noise(t, 0.06, { f: 2100, q: 0.9, vol: 0.5 }); tone(620, t, 0.05, { to: 380, vol: 0.2, type: 'square', lp: 2200 }); },
  daLan: (t) => { noise(t, 0.12, { f: 330, to: 210, q: 1.6, vol: 0.2, attack: 0.03 }); },
  daNut: (t) => { for (let i = 0; i < 6; i++) { const d = i * 0.05 + Math.random() * 0.035; noise(t + d, 0.03, { f: 1500 + Math.random() * 2300, q: 1.2, vol: 0.42 }); tone(300 - i * 22, t + d, 0.05, { to: 130, vol: 0.2, type: 'square', lp: 1300 }); } },
  daSap: (t) => { noise(t, 1.5, { f: 520, to: 70, vol: 0.85, type: 'lowpass' }); tone(74, t, 1.1, { to: 34, vol: 0.6, type: 'sine' }); for (let i = 0; i < 9; i++) noise(t + 0.08 + Math.random() * 0.8, 0.07, { f: 700 + Math.random() * 1100, q: 0.9, vol: 0.32 }); },
  trungNo: (t) => { for (let i = 0; i < 7; i++) noise(t + i * 0.022, 0.06, { f: 1300 + i * 380, q: 1.3, vol: 0.45 }); tone(190, t, 0.3, { to: 660, vol: 0.32, type: 'sine' }); seq([1047, 1319, 1568, 2093], 0.06, t + 0.14, 0.3, { vol: 0.13 }); },
  thaXuong: (t) => tone(1500, t, 0.5, { to: 260, vol: 0.16, type: 'sine', vib: [8, 30] }),
  /* baby mango: bắn ná */
  keoNa: (t) => { for (let i = 0; i < 9; i++) { const d = i * 0.062 + Math.random() * 0.02; noise(t + d, 0.03, { f: 620 + i * 55, q: 5, vol: 0.34 }); tone(170 + i * 13, t + d, 0.045, { to: 205 + i * 13, vol: 0.13, type: 'sawtooth', lp: 1100 }); } },
  thutBat: (t) => { tone(190, t, 0.09, { to: 760, vol: 0.5, type: 'sine' }); noise(t + 0.05, 0.05, { f: 1500, q: 1.4, vol: 0.45 }); tone(1500, t + 0.06, 0.22, { to: 2300, vol: 0.1, type: 'sine' }); },
  naBat: (t) => { tone(150, t, 0.42, { to: 92, vol: 0.4, type: 'sawtooth', lp: 900, vib: [26, 30] }); noise(t, 0.05, { f: 2400, q: 1, vol: 0.4 }); noise(t + 0.03, 0.4, { f: 700, to: 3400, q: 1.6, vol: 0.34, attack: 0.05 }); },
  tom: (t) => { tone(210, t, 0.2, { to: 58, vol: 0.55, type: 'sine' }); noise(t, 0.5, { f: 1700, to: 340, q: 0.7, vol: 0.62 }); for (let i = 0; i < 4; i++) tone(520 + Math.random() * 620, t + 0.16 + i * 0.07, 0.06, { to: 1200 + Math.random() * 500, vol: 0.08, type: 'sine' }); },
  /* baby mango: không sợ cay */
  nhai: (t) => { tone(300, t, 0.07, { to: 150, vol: 0.34, type: 'sine' }); noise(t, 0.045, { f: 2900, q: 1.1, vol: 0.42 }); noise(t + 0.09, 0.05, { f: 2100, q: 1.3, vol: 0.32 }); tone(760, t + 0.06, 0.13, { to: 1180, vol: 0.13, type: 'sine' }); },
  otNat: (t) => { noise(t, 0.14, { f: 950, to: 240, q: 1.8, vol: 0.4 }); tone(170, t, 0.1, { to: 80, vol: 0.22, type: 'sine' }); },
  daVo: (t) => { tone(140, t, 0.16, { to: 52, vol: 0.42, type: 'sine' }); for (let i = 0; i < 4; i++) noise(t + i * 0.035, 0.05, { f: 1700 - i * 260, q: 1, vol: 0.3 - i * 0.05 }); },
  bocLua: (t) => { noise(t, 0.7, { f: 260, to: 1900, q: 0.8, vol: 0.55, attack: 0.09 }); tone(110, t, 0.5, { to: 330, vol: 0.2, type: 'sawtooth', lp: 900, attack: 0.05 }); for (let i = 0; i < 6; i++) noise(t + 0.2 + i * 0.07, 0.016, { f: 2200 + Math.random() * 2400, q: 2.5, vol: 0.22 }); },
  xiLua: (t) => { noise(t, 0.55, { f: 5200, to: 1500, q: 0.7, vol: 0.26, attack: 0.03 }); tone(420, t, 0.3, { to: 150, vol: 0.08, type: 'sine' }); },
  /* baby mango: nhổ cột vàng */
  namCot: (t) => { tone(240, t, 0.05, { to: 170, vol: 0.26, type: 'sine' }); tone(1480, t, 0.12, { to: 1420, vol: 0.05, type: 'sine' }); },
  keoCot: (t) => { noise(t, 0.3, { f: 300, to: 980, q: 2.2, vol: 0.5, attack: 0.02 }); tone(110, t, 0.32, { to: 245, vol: 0.3, type: 'sawtooth', lp: 760, trem: 30 }); tone(660, t + 0.2, 0.26, { to: 700, vol: 0.13, type: 'sine' }); tone(1330, t + 0.2, 0.18, { vol: 0.05, type: 'sine' }); },
  hutCot: (t) => { noise(t, 0.14, { f: 1500, to: 520, q: 3, vol: 0.3 }); tone(420, t, 0.2, { to: 190, vol: 0.2, type: 'sine' }); },
  nhoCot: (t) => { tone(130, t, 0.13, { to: 720, vol: 0.5, type: 'sine' }); noise(t + 0.08, 0.5, { f: 500, to: 2600, q: 0.8, vol: 0.5, attack: 0.04 }); for (let i = 0; i < 7; i++) tone(420 + i * 90 + Math.random() * 90, t + 0.14 + i * 0.055, 0.07, { to: 900 + i * 120, vol: 0.1, type: 'sine' }); },
  /* bắn sổ sinh tử */
  phunMuc: (t) => { noise(t, 0.1, { f: 900, to: 2600, q: 1.4, vol: 0.34 }); tone(520, t, 0.09, { to: 190, vol: 0.26, type: 'sine' }); },
  trungMuc: (t) => { noise(t, 0.12, { f: 1300, to: 320, q: 1.8, vol: 0.42 }); tone(300, t, 0.1, { to: 130, vol: 0.28, type: 'sine' }); },
  /* phim truyện: tiếng giấy và tiếng lớn trong truyện */
  moSach: (t) => { for (let i = 0; i < 7; i++) { const d = i * 0.13 + Math.random() * 0.04; tone(118 + i * 9, t + d, 0.09, { to: 150 + i * 8, vol: 0.13, type: 'sawtooth', lp: 620 }); noise(t + d, 0.05, { f: 700 + i * 60, q: 3, vol: 0.12 }); } noise(t + 0.35, 0.8, { f: 700, to: 2300, q: 0.8, vol: 0.14, attack: 0.4 }); tone(92, t + 1.42, 0.24, { to: 50, vol: 0.5, type: 'sine' }); noise(t + 1.42, 0.12, { f: 480, vol: 0.32 }); },
  latTrang: (t) => { noise(t, 0.3, { f: 2100, to: 4300, q: 0.7, vol: 0.24, attack: 0.12 }); for (let i = 0; i < 5; i++) noise(t + 0.05 + i * 0.05 + Math.random() * 0.02, 0.022, { f: 3000 + Math.random() * 2600, q: 1.6, vol: 0.13 }); noise(t + 0.44, 0.09, { f: 850, q: 0.8, vol: 0.3 }); },
  giayDung: (t) => { for (let i = 0; i < 6; i++) { const d = i * 0.055 + Math.random() * 0.03; noise(t + d, 0.04, { f: 1500 + i * 260, to: 2600 + i * 260, q: 1.8, vol: 0.2 }); tone(330 + i * 55, t + d, 0.045, { to: 460 + i * 60, vol: 0.05, type: 'sine' }); } },
  khiKeu: (t) => { [[0, 420, 560], [0.17, 430, 590], [0.34, 520, 900], [0.52, 760, 1180]].forEach(([d, a, b]) => tone(a, t + d, 0.13, { to: b, type: 'sawtooth', bp: [1150, 1.5], vol: 0.4, attack: 0.02 })); },
  hutGio: (t) => { noise(t, 2.3, { f: 260, to: 3000, q: 1.5, vol: 0.42, attack: 1.5 }); tone(110, t, 2.2, { to: 520, vol: 0.12, type: 'sine', vib: [7, 22], attack: 1.2 }); },
  chuongDong: (t) => { const f = 146.8; for (const [k, v, l] of [[1, 0.34, 3.4], [2.01, 0.2, 2.6], [2.42, 0.13, 1.9], [3.02, 0.1, 1.4], [4.2, 0.07, 0.8]]) tone(f * k, t, l, { vol: v, type: 'sine' }); noise(t, 0.05, { f: 1900, vol: 0.2 }); },
  /* xích lô */
  /* baby mango: hội bàn đào. Đĩa son rơi lộc cộc rồi nảy nhỏ dần; đặt cả chồng xuống bàn */
  diaRoi: (t) => { for (const [d, k] of [[0, 1], [0.12, 0.55], [0.2, 0.3], [0.25, 0.16]]) { tone(610 + d * 500, t + d, 0.055, { to: 400, vol: 0.3 * k, type: 'triangle' }); noise(t + d, 0.03, { f: 1900, q: 1.2, vol: 0.3 * k }); } },
  datDao: (t) => { tone(190, t, 0.13, { to: 92, vol: 0.4, type: 'sine' }); tone(560, t + 0.02, 0.06, { to: 420, vol: 0.16, type: 'triangle' }); noise(t, 0.05, { f: 1200, q: 0.9, vol: 0.25 }); },
  nguaHi: (t) => { tone(1150, t, 0.62, { type: 'sawtooth', mid: 1500, to: 520, trem: 17, vib: [15, 70], bp: [1700, 1.1], vol: 0.6, attack: 0.05 }); noise(t + 0.56, 0.22, { f: 900, to: 420, q: 1.4, vol: 0.2, attack: 0.03 }); },
  bell: (t) => { for (const d of [0, 0.13]) { tone(2100, t + d, 0.34, { vol: 0.13, type: 'sine' }); tone(3150, t + d, 0.2, { vol: 0.07, type: 'sine' }); noise(t + d, 0.012, { f: 5200, vol: 0.14 }); } },
  skid: (t) => { noise(t, 0.26, { f: 1500, to: 900, q: 5, vol: 0.3, attack: 0.03 }); tone(640, t, 0.2, { to: 520, vol: 0.05, type: 'sawtooth', lp: 1500 }); },
  squelch: (t) => { noise(t, 0.2, { f: 700, to: 190, q: 2.6, vol: 0.5 }); tone(210, t, 0.17, { to: 88, vol: 0.32, type: 'sine' }); tone(120, t + 0.13, 0.1, { to: 260, vol: 0.18, type: 'sine' }); },
  buzz: (t) => tone(185, t, 0.55, { mid: 250, to: 205, vol: 0.24, type: 'sawtooth', lp: 1500, trem: 27, vib: [24, 13], attack: 0.03 }),
  rain: (t) => { noise(t, 0.7, { f: 3400, to: 2000, q: 0.6, vol: 0.3, attack: 0.08 }); for (let i = 0; i < 5; i++) tone(1500 + (i % 3) * 420, t + i * 0.1, 0.04, { to: 900, vol: 0.06, type: 'sine' }); },
  lucLac: (t) => { for (const [f, d] of [[2637, 0], [3520, 0.018], [4186, 0.036]]) tone(f, t + d, 0.11, { type: 'sine', vol: 0.09 }); noise(t, 0.05, { f: 8200, q: 1.5, vol: 0.12 }); },
  spin: (t) => { for (let i = 0; i < 4; i++) tone(700 - i * 110, t + i * 0.09, 0.09, { vol: 0.22, type: 'square' }); },
  count: (t) => tone(440, t, 0.2, { vol: 0.35, type: 'square' }),
  go: (t) => tone(880, t, 0.5, { vol: 0.35, type: 'square' }),
  /* kết quả */
  row: (t) => { tone(440, t, 0.13, { vol: 0.2 }); noise(t, 0.04, { f: 1600, vol: 0.1 }); },
  tally: (t) => tone(1050, t, 0.028, { vol: 0.08, type: 'square', lp: 3000 }),
  stars: (t) => seq([1319, 1568, 2093], 0.09, t, 0.3, { vol: 0.13, type: 'sine' }),
  win: (t) => seq([523, 587, 784, 880, 1047, 1175, 1568], 0.09, t, 0.3, { vol: 0.24 }),
};
const HI = { type: 'sawtooth', attack: 0.012 };
/** Giọng của 25 nhân vật. */
const VOICE = {
  xoai: (t) => [0, 0.13, 0.26].forEach((d, i) => tone(620 + i * 60, t + d, 0.1, { ...HI, to: 780 + i * 60, bp: [1500, 1.6], vol: 0.6 })),
  de: (t) => tone(430, t, 0.44, { ...HI, to: 370, trem: 13, vib: [13, 22], bp: [1250, 1.4], vol: 0.85 }),
  nghe: (t) => tone(150, t, 0.48, { ...HI, mid: 215, to: 125, lp: 620, vol: 0.62, attack: 0.05 }),
  vay: (t) => [0, 0.11, 0.24].forEach((d) => { noise(t + d, 0.07, { f: 1700, to: 900, q: 3, vol: 0.6 }); tone(300, t + d, 0.06, { to: 380, vol: 0.12 }); }),
  voc: (t) => [0, 0.09, 0.18, 0.27].forEach((d, i) => tone(i % 2 ? 760 : 560, t + d, 0.075, { ...HI, to: i % 2 ? 540 : 800, bp: [1700, 1.8], vol: 0.65 })),
  muop: (t) => tone(520, t, 0.42, { ...HI, mid: 900, to: 480, bp: [1350, 1.3], vol: 0.75, attack: 0.04 }),
  lac: (t) => [0, 0.2].forEach((d) => tone(560, t + d, 0.16, { type: 'square', to: 400, trem: 34, bp: [1500, 1.8], vol: 0.6 })),
  mai: (t) => { tone(200, t, 0.3, { mid: 175, to: 210, vol: 0.34, attack: 0.05 }); tone(245, t + 0.27, 0.2, { to: 205, vol: 0.32, attack: 0.03 }); },
  tia: (t) => [[0, 520, 560, 0.13], [0.15, 700, 740, 0.13], [0.3, 900, 960, 0.2], [0.5, 760, 430, 0.42]].forEach(([d, a, b, l]) => tone(a, t + d, l, { ...HI, to: b, vib: [20, 16], bp: [1700, 1.4], vol: 0.75 })),
  luclac: (t) => [1175, 1568, 1319, 1760].forEach((f, i) => tone(f, t + i * 0.09, 0.24, { type: 'sine', vol: 0.15 })),
  cotket: (t) => { for (let i = 0; i < 6; i++) noise(t + i * 0.042, 0.018, { f: 2500 + i * 180, q: 4, vol: 0.5 }); tone(320, t + 0.27, 0.13, { type: 'square', to: 480, lp: 1600, vol: 0.18 }); },
  va: (t) => tone(300, t, 0.44, { ...HI, mid: 580, to: 400, vib: [24, 18], bp: [1000, 1], vol: 0.65, attack: 0.03 }),
  chip: (t) => [0, 0.17].forEach((d) => tone(390, t + d, 0.13, { type: 'square', to: 270, bp: [1100, 2.6], vol: 0.95 })),
  vu: (t) => tone(230, t, 0.45, { type: 'triangle', mid: 520, to: 260, trem: 19, vol: 0.42, attack: 0.05 }),
  coc: (t) => [[0, 520], [0.11, 520], [0.24, 690]].forEach(([d, f]) => { tone(f, t + d, 0.07, { to: f * 0.78, vol: 0.36 }); noise(t + d, 0.02, { f: 1500, vol: 0.2 }); }),
  len: (t) => tone(170, t, 0.46, { ...HI, to: 190, trem: 23, lp: 800, vol: 0.5, attack: 0.06 }),
  tutu: (t) => [[0, 0.14], [0.19, 0.27]].forEach(([d, l]) => [523, 659].forEach((f) => tone(f, t + d, l, { type: 'square', lp: 2000, vol: 0.12, attack: 0.02 }))),
  bip: (t) => [988, 1319, 1175].forEach((f, i) => tone(f, t + i * 0.1, 0.075, { type: 'square', lp: 3600, vol: 0.17 })),
  tam: (t) => [0, 0.09, 0.2, 0.28].forEach((d, i) => tone(300 + i * 70, t + d, 0.09, { type: 'sine', to: 760 + i * 90, vol: 0.32 })),
  vanh: (t) => [880, 1109, 1319].forEach((f, i) => tone(f, t + i * 0.05, 0.42, { type: 'sine', vib: [6, 12], vol: 0.13, attack: 0.03 })),
  trang: (t) => { tone(659, t, 0.24, { type: 'sine', vol: 0.26, attack: 0.04 }); tone(523, t + 0.22, 0.28, { type: 'sine', vib: [6, 7], vol: 0.26, attack: 0.04 }); },
  may: (t) => { noise(t, 0.12, { f: 900, to: 2200, q: 1.2, vol: 0.22, attack: 0.07 }); tone(740, t + 0.13, 0.17, { to: 440, type: 'sine', vol: 0.3 }); noise(t + 0.13, 0.12, { f: 3200, vol: 0.2 }); },
  thach: (t) => [2093, 2637, 3136, 2349].forEach((f, i) => tone(f, t + i * 0.07, 0.24, { type: 'sine', vol: 0.12 })),
  choi: (t) => { noise(t, 0.42, { f: 500, to: 3400, q: 2, vol: 0.36, attack: 0.2 }); tone(330, t, 0.4, { to: 1180, vol: 0.18, type: 'sine', attack: 0.08 }); },
  phi: (t) => { noise(t, 0.07, { f: 2600, q: 2.4, vol: 0.26 }); tone(1250, t + 0.08, 0.1, { type: 'sine', vol: 0.2 }); tone(760, t + 0.19, 0.12, { ...HI, to: 900, bp: [1800, 3], vol: 0.6 }); noise(t + 0.31, 0.06, { f: 2600, q: 2.4, vol: 0.2 }); },
};
/* Tiếng nào hay lặp thì mỗi lần lệch cao độ một chút; `gap` là khoảng cách tối thiểu giữa hai lần. */
const VARY = new Set(['stepGrass', 'stepSnow', 'stepWater', 'stepWood', 'stepStone', 'daHuc', 'daLan', 'keoNa', 'thutBat', 'naBat', 'tom', 'fly', 'throw', 'dash', 'catch', 'clang', 'hit', 'pop', 'land', 'bump', 'knockWood', 'knockStone', 'knockIce', 'knockToy', 'jelly', 'swipe', 'splash', 'crackle', 'nhai', 'otNat', 'daVo', 'namCot', 'hutCot', 'nhoCot', 'phunMuc', 'trungMuc', 'diaRoi', 'datDao']);
const GAP = { keoCot: 0.07, fly: 0.06, crackle: 0.1, stepGrass: 0.05, stepSnow: 0.05, stepWood: 0.05, stepStone: 0.05, stepWater: 0.07, crown: 1.5, train: 3, tally: 0.07, plus: 0.1 }, SOFT = new Set(['fly', 'crackle', 'stepGrass', 'stepSnow', 'stepWood', 'stepStone', 'stepWater', 'daLan', 'charge', 'tally', 'hover']);
/* Cân to nhỏ sau khi đo bằng measure(): tiếng nào nghe chìm thì nâng, giọng nào át bạn khác thì hạ. */
const EVEN = { latTrang: 1.7, giayDung: 1.8, open: 2, whoosh: 2.2, whooshIn: 1.6, throw: 1.7, fly: 1.5, recall: 1.5, swipe: 1.3, dash: 1.3, stepGrass: 1.5, stepSnow: 1.4, splash: 1.5, charm_gio: 1.4, crown: 1.4, vay: 2.4, thach: 1.6, cotket: 1.9, phi: 1.9, xoai: 1.4, voc: 1.4, lac: 1.4, bip: 1.4, luclac: 1.4, may: 1.3, nghe: 0.6 };
const lastPlayed = {}; let busy = [];
function play(key, make, t, { x = 0, vol = 1, rate: r = 1 } = {}, bus = sfxBus) {
  globalThis.__sfx?.push(key); // kiểm thử ghi lại tiếng nào đã phát
  const g = ctx.createGain(), p = ctx.createStereoPanner(); g.gain.value = vol * (EVEN[key] ?? 1); p.pan.value = Math.max(-0.8, Math.min(0.8, x)); g.connect(p).connect(bus); out = g; rate = r * (VARY.has(key) ? 0.93 + Math.random() * 0.14 : 1);
  try { make(t); } finally { out = sfxBus; rate = 1; }
}
/** Phát một tiếng. x: bên trái -1 tới bên phải 1, vol: to nhỏ, rate: cao thấp. */
export function sfx(name, o) {
  if (!SFX[name] || !ctx || ctx.state !== 'running' || muted) return;
  const t = ctx.currentTime; if (t - (lastPlayed[name] ?? -9) < (GAP[name] ?? 0.035)) return; busy = busy.filter((e) => e > t); if (busy.length > (nhuongDoc ? 6 : 12) && SOFT.has(name)) return; // đang rối tiếng thì bỏ tiếng nhỏ
  lastPlayed[name] = t; busy.push(t + 0.2); play(name, SFX[name], t, o);
}
/** Tiếng kêu của nhân vật. Mỗi lúc một bạn kêu, giọng đọc đang nói thì thôi. */
export function voice(id, o) {
  if (OPT['snd.voice'] === false || !VOICE[id] || !ctx || ctx.state !== 'running' || muted) return;
  const t = ctx.currentTime; if (nhuongDoc || t < keuHet) return; cuoi = 0; play(id, VOICE[id], t, o); keuHet = cuoi;
}

/* ---------- Tiếng nền ---------- */
const bed = (f, type, q, vol, lfo) => () => {
  const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(), all = [s]; s.buffer = noiseBuf; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.linearRampToValueAtTime(vol, ctx.currentTime + 1.2);
  if (lfo) for (const [r, d, p] of [[lfo[0], lfo[1], fl.frequency], [lfo[0] * 0.63, vol * 0.4, g.gain]]) { const l = ctx.createOscillator(), a = ctx.createGain(); l.frequency.value = r; a.gain.value = d; l.connect(a).connect(p); l.start(); all.push(l); }
  s.connect(fl).connect(g).connect(ambBus); s.start(); return () => { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0, ctx.currentTime, 0.25); all.forEach((n) => n.stop(ctx.currentTime + 1.5)); };
};
const BED = {
  rain: bed(2600, 'bandpass', 0.35, 0.2), pour: bed(1500, 'bandpass', 0.3, 0.3), wind: bed(420, 'bandpass', 1.5, 0.42, [0.13, 190]), breeze: bed(380, 'bandpass', 1.3, 0.12, [0.09, 130]),
  bien: bed(260, 'lowpass', 0.7, 0.24, [0.11, 90]), river: bed(520, 'lowpass', 0.6, 0.2, [0.31, 150]), lua: bed(900, 'bandpass', 0.7, 0.1, [7.3, 420]), cave: bed(190, 'lowpass', 1, 0.3, [0.07, 50]), space: bed(720, 'bandpass', 7, 0.16, [0.06, 280]),
};
/** Tiếng lẻ thỉnh thoảng mới có: [nghỉ ít nhất, nghỉ nhiều nhất, cách kêu]. */
const CALL = {
  bird: [2.5, 8, (t) => { const f = 2300 + Math.random() * 1200, n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) tone(f, t + i * 0.11, 0.075, { type: 'sine', mid: f * 1.25, to: f * 0.9, vol: 0.075 }); }],
  cricket: [0.8, 2.2, (t) => { const f = 4200 + Math.random() * 350; for (let i = 0; i < 5; i++) tone(f, t + i * 0.055, 0.035, { type: 'sine', vol: 0.03 }); }],
  owl: [14, 30, (t) => { tone(370, t, 0.22, { type: 'sine', to: 350, vol: 0.12, attack: 0.05 }); tone(340, t + 0.34, 0.45, { type: 'sine', to: 310, vol: 0.12, attack: 0.06 }); }],
  frog: [1.6, 5, (t) => { for (let i = 0; i < 2 + Math.random() * 2; i++) tone(230, t + i * 0.24, 0.17, { type: 'square', to: 280, trem: 32, bp: [700, 2.2], vol: 0.22 }); }],
  cock: [14, 34, (t) => { out.gain.value *= 0.3; rate = 0.92; VOICE.tia(t); }],
  bong: [1.2, 4, (t) => { const n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) { const f = 380 + Math.random() * 420; tone(f, t + i * 0.09, 0.07, { type: 'sine', to: f * 2.1, vol: 0.05 }); } }],
  bells: [4, 9, (t) => { for (let i = 0; i < 8; i++) tone(3136 + (i % 2) * 380, t + i * 0.14, 0.12, { type: 'sine', vol: 0.045 }); }],
  drums: [7, 14, (t) => [0, 0.3, 0.45, 0.6, 0.9].forEach((d) => tone(130, t + d, 0.2, { type: 'sine', to: 58, vol: 0.24 }))],
  cracker: [8, 18, (t) => { for (let i = 0; i < 16; i++) noise(t + i * 0.06 + Math.random() * 0.04, 0.035, { f: 800 + Math.random() * 1700, vol: 0.12 }); }],
  spooky: [9, 20, (t) => tone(420, t, 1.3, { type: 'sine', mid: 620, to: 330, vib: [5, 14], vol: 0.08, attack: 0.3 })],
  drip: [1.1, 4, (t) => { const f = 900 + Math.random() * 900; [1, 0.4, 0.16].forEach((v, i) => tone(f, t + i * 0.19, 0.08, { type: 'sine', to: f * 1.6, vol: 0.13 * v })); }],
  toybox: [3, 7, (t) => { const s = [1047, 1175, 1319, 1568, 1760]; for (let i = 0; i < 4; i++) tone(s[Math.floor(Math.random() * 5)], t + i * 0.2, 0.35, { type: 'sine', vol: 0.055 }); }],
  spark: [2.2, 6, (t) => { for (let i = 0; i < 3; i++) tone(1760 + Math.random() * 1900, t + i * 0.09, 0.32, { type: 'sine', vol: 0.045 }); }],
};
let wanted = [], beds = [], calls = [], ambTimer = null;
function startAmb() {
  if (!ctx || ctx.state !== 'running') return; beds.forEach((s) => s()); beds = wanted.filter((k) => BED[k]).map((k) => BED[k]()); calls = wanted.filter((k) => CALL[k]).map((k) => ({ k, at: ctx.currentTime + 0.8 + Math.random() * CALL[k][0] })); clearInterval(ambTimer); ambTimer = null;
  if (calls.length) ambTimer = setInterval(() => { if (ctx.state !== 'running' || muted || document.hidden) return; const t = ctx.currentTime; for (const c of calls) if (t >= c.at) { const [a, b, f] = CALL[c.k]; c.at = t + a + Math.random() * (b - a); play('nền ' + c.k, f, t + 0.02, { x: Math.random() * 1.4 - 0.7, vol: 0.6 + Math.random() * 0.4 }, ambBus); } }, 200);
}
/** Chọn tiếng nền: danh sách tên trong BED và CALL. Gọi lại với danh sách mới thì chuyển êm. */
export function ambient(list = []) { list = [...new Set((list ?? []).filter((k) => BED[k] || CALL[k]))]; if (list.join() === wanted.join()) return; wanted = list; startAmb(); }

/** Kiểm thử: dựng một tiếng ra bộ đệm rồi đo, không cần loa. Trả về đỉnh, độ to, độ dài nghe được (giây). */
export const NAMES = { sfx: Object.keys(SFX), voice: Object.keys(VOICE), call: Object.keys(CALL) };
export async function measure(kind, name) {
  audioReady(); const back = [ctx, sfxBus, ambBus, out], off = new OfflineAudioContext(1, 44100 * 2, 44100); ctx = off; const b = off.createGain(); b.gain.value = level(kind === 'call' ? 'amb' : 'sfx') * 0.8; b.connect(off.destination); sfxBus = ambBus = out = b;
  try { play(kind === 'call' ? '' : name, kind === 'sfx' ? SFX[name] : kind === 'voice' ? VOICE[name] : CALL[name][2], 0.01, {}, b); } finally { [ctx, sfxBus, ambBus, out] = back; }
  const d = (await off.startRendering()).getChannelData(0); let peak = 0, end = 0, sum = 0, n = 0; for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > peak) peak = v; if (v > 0.004) end = i; } for (let i = 0; i <= end; i++) { sum += d[i] * d[i]; n++; }
  return { peak: +peak.toFixed(3), rms: +Math.sqrt(sum / Math.max(1, n)).toFixed(3), len: +(end / 44100).toFixed(2) };
}

const SCALES = { bac: [0, 2, 5, 7, 9], nam: [0, 3, 5, 7, 10], vui: [0, 2, 4, 7, 9] };
const SONGS = {
  hub: { bpm: 92, scale: 'vui', root: 60, seed: 11, lead: 'triangle', drums: 0.3, dens: 0.5 },
  party: { bpm: 128, scale: 'vui', root: 62, seed: 27, lead: 'square', drums: 0.8, dens: 0.62 },
  arena: { bpm: 138, scale: 'nam', root: 57, seed: 42, lead: 'square', drums: 1, dens: 0.55 },
  win: { bpm: 92, scale: 'vui', root: 60, seed: 11, lead: 'triangle', drums: 0.3, dens: 0.5 },
  race: { bpm: 156, scale: 'bac', root: 60, seed: 73, lead: 'sawtooth', drums: 1, dens: 0.66 },
  last: { bpm: 176, scale: 'bac', root: 62, seed: 73, lead: 'sawtooth', drums: 1, dens: 0.66 },
};
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
function compose(s) {
  let r = s.seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; const sc = SCALES[s.scale];
  const note = (d) => s.root + 12 * Math.floor(d / 5) + sc[((d % 5) + 5) % 5];
  const phrase = () => { let d = 5 + Math.floor(rnd() * 3); return Array.from({ length: 16 }, (_, i) => { if (i % 4 && rnd() > s.dens) return null; d = Math.max(2, Math.min(11, d + Math.floor(rnd() * 5) - 2)); return d; }); };
  const A = phrase(), B = phrase(), C = phrase(), end = [...A.slice(0, 12), 7, null, 5, null];
  return { lead: [A, B, A, C, A, B, C, end].flat().map((d) => (d == null ? null : note(d))), bass: [0, 3, 0, 4, 0, 3, 4, 0].map((d) => note(d) - 24) };
}
/** Chơi một phần mười sáu nhịp của bản nhạc tự tổng hợp. */
function beat(s, c, i, t, len) {
  const k = i % 16, n = c.lead[i], b = c.bass[i >> 4];
  if (n) tone(hz(n), t, len * 2.4, { type: s.lead, vol: s.lead === 'triangle' ? 0.34 : 0.13, bus: musicBus });
  if (k % 4 === 0) tone(hz(b), t, len * 3, { type: 'triangle', vol: 0.5, bus: musicBus });
  if (k % 4 === 2) for (const o of [12, 19]) tone(hz(b + o), t, len, { type: 'triangle', vol: 0.14, bus: musicBus });
  if (s.drums) { if (k === 0 || k === 8 || (k === 11 && s.drums > 0.9)) tone(130, t, 0.16, { to: 48, vol: 0.8 * s.drums, type: 'sine', bus: musicBus }); if (k === 4 || k === 12) noise(t, 0.1, { f: 1800, vol: 0.35 * s.drums, bus: musicBus }); if (k % 2 === 0) noise(t, 0.03, { f: 7000, vol: 0.12 * s.drums, bus: musicBus }); }
}
function synth(name) {
  const s = SONGS[name], c = compose(s), me = song = { name, step: 0, next: 0 };
  timer = setInterval(() => {
    if (!ctx || ctx.state !== 'running' || document.hidden || song !== me) return;
    const len = 60 / s.bpm / 4; if (me.next < ctx.currentTime) me.next = ctx.currentTime + 0.05;
    while (me.next < ctx.currentTime + 0.2) { beat(s, c, me.step % 128, me.next, len); me.step++; me.next += len; }
  }, 50);
}

/* ---------- Nhạc đã duyệt trong admin (docs/12-nhac-nen.md). Chỗ nào không có bài thì dùng nhạc tự tổng hợp ở trên. ---------- */
const PLACE = { hub: 'sanh', arena: 'choi', win: 'ketqua' }, FADE = 1.5, LOUD = -19, broken = new Set(); // LOUD: độ to chung. Nhạc tự tổng hợp đo được -19,5 ở sảnh và -18,5 trong trận
const gain = (t) => 10 ** ((LOUD - t.lufs) / 20);
/** Âm lượng của một bài khi nghe thử ở admin, đúng bằng trong game. */
export const songVol = (t) => Math.min(1, gain(t) * level('music') * 0.8);
/** Âm lượng nhạc đang đặt, cho bài tự hòa âm riêng của một trò. */
export const mucNhac = () => level('music') * 0.8;
const listOf = (name) => (ART.music?.[PLACE[name]] ?? []).map((v) => TRACKS[PLACE[name]][v - 1]).filter((t) => t && !broken.has(t.src));
const recall = (k) => { try { return JSON.parse(localStorage.getItem('nhac.' + k)); } catch { return null; } }, keep = (k, v) => { try { localStorage.setItem('nhac.' + k, JSON.stringify(v)); } catch { /* bộ nhớ đầy thì lần sau hát từ bài đầu */ } };
/** Bài kế tiếp. Nhớ bài vừa phát qua các trận và các lần mở trang, nên bài nào cũng tới lượt. */
function after(name, src) { const l = listOf(name), i = l.findIndex((t) => t.src === src); return l[(i + 1) % l.length]; }
function load(me, t, at, fade) {
  const el = new Audio(t.src), g = ctx.createGain(), d = { t, el, g }; el.preload = 'auto'; el.currentTime = at; g.gain.value = 0; ctx.createMediaElementSource(el).connect(g).connect(musicBus);
  const bad = () => { if (d.dead) return; broken.add(t.src); unload(d, 0); if (song !== me || me.cur !== d) return; me.cur = null; if (!listOf(me.name).length) { clearInterval(timer); synth(me.name); } };
  el.onplaying = () => { if (!d.dead) g.gain.setTargetAtTime(gain(t), ctx.currentTime, fade / 3); }; el.onerror = bad; el.play().catch((e) => { if (e.name !== 'AbortError' && e.name !== 'NotAllowedError') bad(); });
  return d;
}
/** Nhỏ dần rồi bỏ hẳn một bài. */
function unload(d, fade) { if (!d || d.dead) return; d.dead = true; d.g.gain.cancelScheduledValues(ctx.currentTime); d.g.gain.setTargetAtTime(0, ctx.currentTime, fade / 4 + 0.001); setTimeout(() => { d.el.pause(); d.el.removeAttribute('src'); d.el.load(); d.g.disconnect(); }, fade * 1000 + 60); }
/** Bài sẽ phát khi chưa có bài nào chạy: bài vừa chọn tay, rồi tới bài kế; riêng sảnh thì hát tiếp bài đang dở. */
function pick(me) { const l = listOf(me.name); return l.find((t) => t.src === me.want) || (me.name === 'hub' && !me.fresh && l.find((t) => t.src === me.last?.src)) || after(me.name, me.fresh ?? me.last?.src); }
function start(me, t, at, fade) { me.cur = load(me, t, at, fade); me.fresh = t.src; me.want = null; dispatchEvent(new Event('nhac')); }
/** Bài đang phát ở chỗ này: tên, tác giả, thứ tự, tổng số bài đã duyệt. null là đang dùng nhạc máy. */
export function track() { if (!song?.files) return null; const t = song.cur?.t ?? pick(song), l = listOf(song.name); return t ? { name: t.name, by: t.by, i: l.indexOf(t), n: l.length } : null; }
/** Sang bài sau (1) hoặc bài trước (-1). false: không có bài khác; null: vừa đổi xong, chờ một chút. */
let skipAt = -999;
export function skip(d) {
  const me = song, l = me?.files ? listOf(me.name) : []; if (l.length < 2) return false; const now = performance.now(); if (now - skipAt < 300) return null; skipAt = now;
  const t = l[(l.indexOf(me.cur?.t ?? pick(me)) + d + l.length) % l.length];
  if (me.cur) { unload(me.cur, 0.5); start(me, t, t.from, 0.4); keep(PLACE[me.name], { src: t.src, at: t.from }); } else { me.want = t.src; dispatchEvent(new Event('nhac')); }
  return true;
}
function files(name) {
  const me = song = { name, cur: null, last: recall(PLACE[name]), files: true };
  const step = () => {
    if (song !== me || !ctx || ctx.state !== 'running') return; const d = me.cur;
    if (document.hidden) { d?.el.pause(); return; }
    if (!d) { // Sảnh thì hát tiếp bài đang dở, trận và kết quả thì sang bài mới
      const t = pick(me), at = !me.want && !me.fresh && name === 'hub' && me.last?.src === t.src && me.last.at < t.to - FADE - 1 ? Math.max(t.from, me.last.at) : t.from; start(me, t, at, me.fresh ? FADE : 0.5);
    } else if (d.el.ended || d.el.currentTime >= d.t.to - FADE) { const t = after(name, d.t.src); unload(d, FADE); start(me, t, t.from, FADE); } else if (d.el.paused) d.el.play().catch(() => {});
    keep(PLACE[name], { src: me.cur.t.src, at: +me.cur.el.currentTime.toFixed(1) });
  };
  timer = setInterval(step, 250); step();
}
/** Đổi nhạc nền: 'hub' ở sảnh và menu, 'arena' trong trận, 'win' ở màn kết quả, null là tắt dần. old: ép dùng nhạc tự tổng hợp. */
export function music(name, old = false) {
  if ((song?.name ?? null) === name) return; clearInterval(timer); if (song?.cur) unload(song.cur, 0.6); song = null; if (!name) return;
  if (!old && listOf(name).length) files(name); else synth(name);
}
/** Đang chơi mà sắp hết giờ thì bài đang phát nhanh lên một chút, không đổi cao độ. Sang bài khác thì tự về như cũ. */
export function nhipNhac(k = 1) { if (song?.cur) song.cur.el.playbackRate = k; }
/** Đang phát bài nào, để chạy thử. */
export const playing = () => song && { name: song.name, src: song.cur?.t.src ?? null, at: song.cur?.el.currentTime, vol: song.cur?.g.gain.value };
