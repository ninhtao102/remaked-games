// Mục Nhạc nền: nghe thử và duyệt nhạc cho sảnh, lúc chơi, kết quả (docs/12-nhac-nen.md).
import { icon } from '/shared/icons.js';
import { TRACKS } from '/shared/tracks.js';

export const SLOTS = [
  { id: 'sanh', name: 'Sảnh', note: 'Phát ở đảo và trong menu của game. Vào menu hay về lại sảnh thì hát tiếp chỗ đang dở.', old: 'hub' },
  { id: 'choi', name: 'Khi chơi', note: 'Phát trong trận Nón Bay. Mỗi trận một bài, trận sau sang bài kế.', old: 'arena' },
  { id: 'ketqua', name: 'Kết quả', note: 'Phát lúc lên bục trao giải, tới khi chọn đấu lại hoặc về sảnh. Mỗi lần một bài.', old: 'win' },
].map((s) => ({ ...s, list: TRACKS[s.id] }));
const FADE = 1.5;
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

let now = null; // { el, c, a, b, timer }
const synth = () => import('/shared/audio.js');
export function stop() {
  if (!now) return; const n = now; now = null; clearInterval(n.timer); for (const x of [n.a, n.b]) if (x) { x.pause(); x.removeAttribute('src'); x.load(); }
  if (!n.c) synth().then((m) => { if (!now || now.c) m.music(null); }); paint(n.el, false);
}
const paint = (el, on) => { el.classList.toggle('playing', on); const b = el.querySelector('.play'); b.innerHTML = `${icon(on ? 'pause' : 'play')}<span>${on ? 'Dừng' : 'Nghe'}</span>`; if (!on) { el.querySelector('.bar i').style.width = '0'; el.querySelector('.at').textContent = ''; } };
/** Nghe một bài. at: giây bắt đầu. Hết bài thì gối đầu 1,5 giây rồi quay lại, đúng như sẽ lặp trong game. */
async function play(el, c, old, at) {
  stop(); const me = now = { el, c }; paint(el, true); el.querySelector('.err').textContent = '';
  if (!c) { const m = await synth(); if (now !== me) return; m.audioReady(); m.music(null); m.music(old, true); return; }
  const v = (await synth()).songVol(c); if (now !== me) return; const make = () => { const x = new Audio(c.src); x.preload = 'auto'; return x; };
  me.a = make(); me.b = make(); me.a.volume = v; me.a.currentTime = at ?? c.from;
  me.timer = setInterval(() => {
    const { a, b } = me, q = a.currentTime - (c.to - FADE);
    if (q >= 0 && b.paused) { b.currentTime = c.from; b.volume = 0; b.play().catch(() => {}); }
    if (q >= 0) { const k = Math.min(1, q / FADE); a.volume = v * Math.cos(k * Math.PI / 2); b.volume = v * Math.sin(k * Math.PI / 2); if (k >= 1 || a.ended) { a.pause(); b.volume = v; me.a = b; me.b = a; } }
    el.querySelector('.bar i').style.width = `${Math.min(100, (me.a.currentTime - c.from) / (c.to - c.from) * 100)}%`; el.querySelector('.at').textContent = `${mmss(Math.max(0, me.a.currentTime - c.from))} / ${mmss(c.to - c.from)}`;
  }, 40);
  try { await me.a.play(); } catch { if (now !== me) return; stop(); el.querySelector('.err').textContent = 'Không phát được bài này. Kiểm tra file trong shared/music.'; }
}

const picked = (r) => (r.status !== 'duyet' ? [] : r.vs ?? [r.v]);
/** rev(id), set(id, phần đổi): đọc và ghi kết quả duyệt ở data/admin.json. */
export function drawMusic(m, rev, set) {
  m.innerHTML = `<p class="lead">Mỗi chỗ duyệt được nhiều bài, game phát lần lượt các bài đã duyệt. Bấm lại để bỏ. Đổi xong thì tải lại trang game. <b>Chỗ lặp</b> phát vài giây cuối để nghe lúc bài quay vòng.</p>`;
  for (const s of SLOTS) {
    const box = document.createElement('section'); box.className = 'slot'; box.innerHTML = `<h2 class="world">${s.name}</h2><p>${s.note}</p><div class="tracks"></div><div class="slotend"><button class="gb sm light fix">${icon('fix')}<span>Chưa ưng bài nào</span></button><textarea aria-label="Ghi chú nhạc ${s.name}" placeholder="Anh muốn nhạc thế nào? Ví dụ: chậm hơn, nhiều trống, giống bài gì" maxlength="500"></textarea></div>`; m.append(box);
    const ta = box.querySelector('textarea'), id = `nhac:${s.id}`, cards = [];
    const show = () => { const r = rev(s.id); cards.forEach((el, v) => { const on = picked(r).includes(v); el.classList.toggle('sel', on); el.querySelector('.ok').classList.toggle('sel', on); el.querySelector('.ok span').textContent = on ? (v ? 'Đã duyệt' : 'Đang dùng nhạc cũ') : v ? 'Duyệt bài này' : 'Dùng nhạc cũ'; }); box.classList.toggle('sua', r.status === 'sua'); ta.hidden = r.status !== 'sua'; if (document.activeElement !== ta) ta.value = r.note; };
    const put = (p) => { set(s.id, p); show(); };
    [null, ...s.list].forEach((c, v) => {
      const el = document.createElement('article'); el.className = 'track'; el.dataset.v = v;
      el.innerHTML = `<h3>${c ? `<b>${v}</b>${c.name}` : 'Nhạc cũ'}</h3><p>${c ? c.note : 'Nhạc máy tự tổng hợp, không cần file.'}</p><small>${c ? `${c.by} · Pixabay ${c.id} · ${mmss(c.to - c.from)}${c.claim ? '<br>Quay video đăng YouTube có thể bị báo bản quyền.' : ''}` : 'Em viết bằng code'}</small><div class="bar"${c ? '' : ' hidden'}><i></i></div><span class="at"></span><span class="err" role="alert"></span><div class="acts"><button class="gb sm yel play"></button>${c ? `<button class="gb sm light seam">${icon('retry')}<span>Chỗ lặp</span></button>` : ''}</div><button class="gb sm light ok">${icon('check')}<span></span></button>`;
      paint(el, false); el.querySelector('.play').onclick = () => (now?.el === el ? stop() : play(el, c, s.old));
      if (c) { el.querySelector('.seam').onclick = () => play(el, c, s.old, c.to - 6); el.querySelector('.bar').onclick = (e) => { const r = e.currentTarget.getBoundingClientRect(); play(el, c, s.old, c.from + (e.clientX - r.left) / r.width * (c.to - c.from)); }; }
      el.querySelector('.ok').onclick = () => { const l = picked(rev(s.id)), vs = l.includes(v) ? l.filter((k) => k !== v) : v ? [...l.filter(Boolean), v].sort() : [0]; put(vs.length ? { status: 'duyet', vs, v: vs.at(-1) } : { status: 'cho', vs: undefined }); }; cards.push(el); box.querySelector('.tracks').append(el);
    });
    box.querySelector('.fix').onclick = () => { put({ status: rev(s.id).status === 'sua' ? 'cho' : 'sua' }); if (!ta.hidden) ta.focus(); }; ta.onchange = () => put({ note: ta.value }); show();
  }
}
