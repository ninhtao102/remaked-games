// Ba cấp tab của Xưởng: nhóm › tab › mục (docs/06-admin.md). Chỉ có phép tính, không đụng tới trang, nên test bằng node được.
// Mục: { id, kind, label, note, list }. Trò mới của Baby Mango chỉ cần đặt nhãn "Trò N: …" trong KINDS là tự có tab, nhãn "Truyện: …" thì vào tab Phần truyện.

/** Chia mọi loại hình thành cây tab. K: các loại hình, WORLDS: các thế giới, OPTIONS: cấu hình. */
export function chiaNhom(K, { WORLDS = {}, OPTIONS = [], xichlo = [], mango = [], vandong = [], tenTro = {} } = {}) {
  const theoTheGioi = (k) => Object.entries(WORLDS).map(([w, label]) => ({ id: w, kind: k, label, list: K[k].list.filter((i) => i.world === w) })).filter((m) => m.list.length);
  const theoLoai = (k, label = K[k].label) => (K[k].sets ? K[k].sets.map((s) => ({ id: s.set, kind: k, label: s.label, note: s.note, list: K[k].list.filter((i) => i.set === s.set) })) : [{ id: k, kind: k, label, note: K[k].note, list: K[k].list }]).filter((m) => m.list.length);
  const the = (id, icon, muc = theoLoai(id), label = K[id].label) => ({ id, label, icon, muc });
  const tro = new Map(), khac = [], truyen = []; for (const k of mango) { const q = /^Truyện: (.+)$/.exec(K[k].label); if (q) { truyen.push(...theoLoai(k, q[1])); continue; } const m = /^Trò (\d+): (.+)$/.exec(K[k].label); if (!m) khac.push(the(k, 'ao')); else { if (!tro.has(+m[1])) tro.set(+m[1], []); tro.get(+m[1]).push(...theoLoai(k, m[2])); } }
  const troTab = [...tro].sort((a, b) => a[0] - b[0]).map(([n, muc]) => ({ id: `tro${n}`, label: tenTro[n] ? `${n}. ${tenTro[n]}` : `Trò ${n}`, icon: 'trung', muc }));
  const XL = { xe: ['Xe', 'flag'], duong: ['Đường đua', 'map'], do: ['Món đồ', 'gift'] }, CH = [['chchung', 'Chung', 'home', /^(Game|Thế giới|Sảnh|Âm)/], ['chnonbay', 'Nón Bay', 'throw', /^Nón Bay/], ['chxichlo', 'Xích Lô', 'flag', /^Xích Lô/], ['chmango', 'Baby Mango', 'trung', /^Baby/], ['chdieukhien', 'Điều khiển', 'pad', /^Tay cầm/]];
  const ch = CH.map(([id, label, icon, r]) => ({ id, label, icon, opt: OPTIONS.filter((g) => r.test(g.group)).map((g) => g.group) })), con = OPTIONS.map((g) => g.group).filter((g) => !ch.some((t) => t.opt.includes(g))); ch[0].opt.push(...con); // nhóm cấu hình lạ thì vào Chung, không để mất
  return [
    { id: 'chung', label: 'Dùng chung', icon: 'home', tab: [the('hub', 'home'), the('hero', 'users', theoTheGioi('hero')), { id: 'nhac', label: 'Nhạc nền', icon: 'trong' }] },
    { id: 'nonbay', label: 'Nón Bay', icon: 'throw', tab: [the('map', 'map', theoTheGioi('map')), the('item', 'throw', theoTheGioi('item'))] },
    { id: 'xichlo', label: 'Xích Lô', icon: 'flag', tab: xichlo.map((k) => the(k, XL[k]?.[1] ?? 'flag', undefined, XL[k]?.[0])) },
    { id: 'mango', label: 'Baby Mango', icon: 'trung', tab: [...troTab, ...(truyen.length ? [{ id: 'truyen', label: 'Phần truyện', icon: 'map', muc: truyen }] : []), ...khac] },
    { id: 'dieukhien', label: 'Điều khiển', icon: 'pad', tab: [...vandong.map((k) => the(k, 'vandong', undefined, 'Vận động')), { id: 'taycam', label: 'Tay cầm', icon: 'pad' }] },
    { id: 'opt', label: 'Cấu hình', icon: 'fix', tab: ch.filter((t) => t.opt.length) },
  ];
}
/** Hình đang tắt thì thôi, không tính là chờ. */
export const conCho = (r) => r.on !== false && r.status !== 'duyet';
/** Tab này còn mấy hình chờ: rev(kind, id) là kết quả duyệt. */
export const demCho = (tab, rev, nhac = []) => (tab.id === 'nhac' ? nhac.filter((s) => conCho(rev('nhac', s.id))).length : (tab.muc ?? []).reduce((n, m) => n + m.list.filter((i) => conCho(rev(m.kind, i.id))).length, 0));

const CU = { vandong: 'vd' }; // địa chỉ cũ
/** Địa chỉ #nhóm/tab/mục, nhận cả kiểu cũ #hero, #mango. Trả về [nhóm, tab, mục], thiếu cấp nào thì cấp đó là undefined; không hiểu thì null. */
export function docDiaChi(cay, hash) {
  const p = hash.replace(/^#/, '').split('/').filter(Boolean).map((x) => CU[x] ?? x); if (!p.length) return null; if (p[0] === 'cho') return ['cho', p[1], undefined];
  const thu = (g, t, m) => { const T = g.tab.find((q) => q.id === t); return T ? [g.id, T.id, T.muc?.some((q) => q.id === m) ? m : undefined] : [g.id]; };
  const g = cay.find((q) => q.id === p[0]); if (g) return thu(g, p[1], p[2]); const c = cay.find((q) => q.tab.some((t) => t.id === p[0])); return c ? thu(c, p[0], p[1]) : null;
}
