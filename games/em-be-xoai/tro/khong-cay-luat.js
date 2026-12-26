// Luật trò 3, Không sợ cay (docs/games/em-be-xoai-03-khong-so-cay.md). Chỉ có số, không có hình, nên test bằng node được.
// Mặt sân là x (phải) và z (về phía người xem). Đội 0 là Rồng, sân bên trái; đội 1 là Hổ, sân bên phải. Vai 0 là ném, 1 là ăn.
export const SO = {
  nhip: 0.45, nhipVd: 0.9, // giây giữa hai món; trận có bạn vận động thì cả hai đội dùng nhịp chậm
  gat: 0.5, chay: 4, // gạt quá mức này mới ném, mới tính là chạy; chạy mấy mét một giây
  giu: 0.15, // phần làm thử: giữ một hướng bao lâu thì tính là đã chạy về phía đó
  gio: 60, bay: 4.5, bao: 3, // một trận; từ lúc ném tới lúc chạm đất; vệt báo hiện trước bao lâu
  x: 4.4, z: 1.7, rong: 6.4, sau: 4.4, le: 0.35, // giữa mỗi sân, ngang, sâu; nhân vật cách viền ít nhất
  mep: 0.6, cach: 1.2, ot: 0.7, da: 1.3, khung: 0.4, // chỗ rơi cách viền, cách món vừa ném trước; vệt ớt, vệt đá; trúng đá thì khựng
  nac: 5, lua: 5, luaNhieu: 10, dau: 0.1, cuoi: 0.4, lien: 3, // thanh lửa; phần đá lúc đầu, lúc cuối; nhiều nhất mấy tảng liền nhau
  nhieuDa: 35, muoi: 50,
};
export const NEM = 0, AN = 1;

/**
 * Chia đội, chia vai. `nguoi`: bốn chỗ ngồi, chỗ nào có người thật. `luot`: chơi liền lượt thứ mấy, đếm từ 0.
 * Có một hoặc hai người thì luôn cùng Đội Rồng. Chơi lại thì đổi vai, từ ba người thì cứ hai lượt đổi bạn cùng đội.
 * Trả về { doi: [[ném, ăn], [ném, ăn]] theo chỗ ngồi, cua: mỗi chỗ ngồi { doi, vai } }.
 */
export function chiaDoi(nguoi, luot = 0) {
  const ds = [0, 1, 2, 3].sort((a, b) => !!nguoi[b] - !!nguoi[a] || a - b), n = nguoi.filter(Boolean).length, vong = n < 3 ? 0 : Math.floor(luot / 2) % 3;
  // ba người thì máy là số 3, và hai người chung một đội luôn ở Đội Rồng
  const cap = [[0, 1, 2, 3], [0, 2, 1, 3], n === 3 ? [1, 2, 0, 3] : [0, 3, 1, 2]][vong].map((k) => ds[k]), doi = [cap.slice(0, 2), cap.slice(2)].map((l) => {
    const [a, b] = l, mot = !!nguoi[a] !== !!nguoi[b], xuoi = mot ? [nguoi[a] ? b : a, nguoi[a] ? a : b] : [a, b]; // một mình một đội thì lượt đầu được ăn
    return luot % 2 ? [xuoi[1], xuoi[0]] : xuoi;
  });
  const cua = Array(4); doi.forEach((l, d) => l.forEach((i, vai) => { cua[i] = { doi: d, vai }; })); return { doi, cua };
}

/** Cần của bạn ném: gạt quá nửa là ném, đang giữ thì hết một nhịp lại ném món kế. Trả về -1 (sang trái), 1 (sang phải) hoặc 0. */
export class CanNem {
  constructor(nhip = SO.nhip) { this.nhip = nhip; this.con = 0; }
  buoc(dt, x) { this.con = Math.max(0, this.con - dt); const ben = Math.abs(x) > SO.gat ? Math.sign(x) : 0; if (!ben || this.con > 1e-9) return 0; this.con = this.nhip; return ben; }
}

/** Làm thử của bạn ném: mỗi bên một món. `da` là những bên đã ném. */
export class ThuNem {
  constructor() { this.da = new Set(); }
  /** Trả về true nếu bên này vừa ném lần đầu. */
  nem(ben) { if (!ben || this.da.has(ben < 0 ? 'trai' : 'phai')) return false; this.da.add(ben < 0 ? 'trai' : 'phai'); return true; }
  get xong() { return this.da.size === 2; }
}
/** Làm thử của bạn ăn: chạy đủ bốn phía. x phải, y lên, -1..1, dù là cần gạt hay chỗ đứng thật. */
export class ThuAn {
  constructor() { this.da = new Set(); this.phia = null; this.lau = 0; }
  /** Trả về phía vừa xong lần đầu, hoặc null. */
  buoc(dt, x, y) {
    const phia = Math.hypot(x, y) < SO.gat ? null : Math.abs(x) >= Math.abs(y) ? (x < 0 ? 'trai' : 'phai') : y > 0 ? 'len' : 'xuong';
    this.lau = phia === this.phia ? this.lau + dt : dt; this.phia = phia; if (!phia || this.lau < SO.giu || this.da.has(phia)) return null; this.da.add(phia); return phia;
  }
  get xong() { return this.da.size === 4; }
}

/**
 * Hơn hai bạn đứng trước camera thì mỗi lượt hai bạn chơi, các bạn kia nghỉ. ds: [{ key, lan }], dem: Map key → đã chơi mấy lượt, n: mấy làn.
 * Ai chơi ít hơn được vào trước. Chọn hai bạn đứng cách nhau chừng nửa khung hình để bạn ăn có chỗ bước. Trả về hai key.
 */
export function chonLuot(ds, dem, n = ds.length) {
  const d = (q) => dem.get(q.key) ?? 0, l = [...ds].sort((a, b) => d(a) - d(b) || a.lan - b.lan); if (l.length <= 2) return l.map((q) => q.key);
  const a = l[0], xa = (q) => Math.abs(q.lan - a.lan), b = l.slice(1).sort((p, q) => d(p) - d(q) || Math.abs(xa(p) - n / 2) - Math.abs(xa(q) - n / 2) || xa(q) - xa(p))[0]; return [a, b].sort((p, q) => p.lan - q.lan).map((q) => q.key);
}

/** Bốn bậc máy: ném nhầm, nghỉ thêm giữa hai lần ném, thấy vệt bao lâu mới chạy, không để ý đá, bỏ lỡ ớt, chạy nhanh bằng mấy phần. */
export const BAC = [{ nham: 0.22, nghi: 0.5, tre: 0.9, quen: 0.35, lo: 0.42, nhanh: 0.7 }, { nham: 0.12, nghi: 0.25, tre: 0.5, quen: 0.18, lo: 0.24, nhanh: 0.85 }, { nham: 0.06, nghi: 0.1, tre: 0.3, quen: 0.08, lo: 0.1, nhanh: 0.95 }, { nham: 0.02, nghi: 0.03, tre: 0.15, quen: 0.02, lo: 0, nhanh: 1 }];
const MUC = { de: 0, thuong: 1, ac: 3 }, kep = (v, a, b) => Math.max(a, Math.min(b, v));

/** Cả một trận. Toạ độ là mét, giữa hai sân là x = 0. */
export class KhongCay {
  /** doi, cua: từ chiaDoi. nguoi: chỗ ngồi nào có người thật đang chơi. vd: có bạn vận động thì ném chậm lại. */
  constructor({ doi, cua, nguoi, muc = 'thuong', vd = false, rnd = Math.random }) {
    Object.assign(this, { doi, cua, rnd, t: 0, xong: false, tin: [], day: [], bay: [], so: 0, nhip: vd ? SO.nhipVd : SO.nhip, da: new Set(), giay: 10 });
    const goc = MUC[muc] ?? 1; this.dsDoi = doi.map((l, d) => ({ d, i: 0, con: 0, cho: 0, giu: 0, tuNem: 9, diem: 0, nac: 0, chay: 0, sai: 0, truoc: [null, null] }));
    // cùng đội với người thật thì máy chơi hơn một bậc, để bé không bị kéo xuống
    this.ban = cua.map((c, i) => ({ i, ...c, may: !nguoi[i], bac: BAC[Math.min(3, goc + (doi[c.doi].some((k) => k !== i && nguoi[k]) ? 1 : 0))], x: SO.x * (c.doi ? 1 : -1), z: SO.z, gx: 0, gz: 0, dich: null, khung: 0, di: 0, dop: 9, trung: 9, yen: 0, nghi: 0.6 + rnd() * 0.5 }));
    for (let k = 0; k < 3; k++) this.mon(k);
  }
  nho(t, o = {}) { this.tin.push({ t, ...o }); }
  lay() { const l = this.tin; this.tin = []; return l; }
  /** Món thứ k. Hai đội rút cùng một dãy, đá nhiều dần theo giờ. */
  mon(k) { while (this.day.length <= k) { const n = this.day.length, p = SO.dau + (SO.cuoi - SO.dau) * Math.min(1, this.t / SO.gio), lien = n >= SO.lien && this.day.slice(-SO.lien).every((m) => m === 'da'); this.day.push(!lien && this.rnd() < p ? 'da' : 'ot'); } return this.day[k]; }
  /** Ba món đội d sắp ném, món đang cầm đứng đầu. */
  ba(d) { const { i } = this.dsDoi[d]; return [0, 1, 2].map((k) => this.mon(i + k)); }
  banNem(d) { return this.ban[this.doi[d][NEM]]; }
  banAn(d) { return this.ban[this.doi[d][AN]]; }
  /** Bạn thật rớt mạng hay ra khỏi khung hình thì máy chơi hộ, quay lại thì trả. */
  thay(i, may) { const b = this.ban[i]; if (b.may === may) return; b.may = may; b.dich = null; b.gx = b.gz = 0; const D = this.dsDoi[b.doi]; if (b.vai === NEM) { D.cho = D.giu = 0; b.nghi = 0.4; } }

  /** Cần gạt của bạn ngồi chỗ i. Bạn ném: gạt là ném, giữ thì cứ hết nhịp lại ném. Bạn ăn: chạy. y dương là lên phía trên màn hình. */
  gat(i, x, y) {
    const b = this.ban[i]; if (b.vai === AN) { const r = Math.hypot(x, y); b.dich = null; b.gx = r > 0.18 ? x / Math.max(1, r) : 0; b.gz = r > 0.18 ? -y / Math.max(1, r) : 0; return; }
    const D = this.dsDoi[b.doi], ben = Math.abs(x) > SO.gat ? Math.sign(x) : 0; if (ben && ben !== D.giu) D.cho = ben; D.giu = ben;
  }
  /** Vận động: bạn ném vừa vung một cái. Vung sớm hơn nhịp thì món đó bay ngay khi hết nhịp. */
  vung(i, ben) { if (ben) this.dsDoi[this.ban[i].doi].cho = ben; }
  /** Vận động: bạn ăn đang đứng ở đâu trong ô thật, x, y từ -1 tới 1. Nhân vật chạy tới đúng chỗ đó. */
  dung(i, x, y) { const b = this.ban[i]; b.dich = [this.giua(b.doi) + x * (SO.rong / 2 - SO.le), SO.z - y * (SO.sau / 2 - SO.le)]; }
  giua(d) { return SO.x * (d ? 1 : -1); }

  cong(d, diem) { const D = this.dsDoi[d], cu = D.diem; D.diem = Math.max(0, D.diem + diem); return D.diem - cu; }
  len(d) { const D = this.dsDoi[d]; if (++D.nac < SO.nac) return; D.nac = 0; const moi = D.chay <= 0; D.chay = Math.min(SO.luaNhieu, D.chay + SO.lua); this.nho('lua', { d, moi }); }
  tut(d) { const D = this.dsDoi[d]; D.nac = Math.max(0, D.nac - 1); }

  /** Đội d ném món đang cầm về phía ben (-1 trái, 1 phải). Tính điểm ngay. */
  nem(d, ben) {
    const D = this.dsDoi[d]; if (this.xong || D.con > 1e-9) return false; const loai = this.mon(D.i), san = ben < 0 ? 0 : 1, dung = (loai === 'ot') === (san === d), lua = D.chay > 0, diem = dung ? (lua ? 75 : 50) : -50;
    const hx = SO.rong / 2 - SO.mep, hz = SO.sau / 2 - SO.mep, cu = D.truoc[san]; let x, z, k = 0; do { x = this.giua(san) + (this.rnd() * 2 - 1) * hx; z = SO.z + (this.rnd() * 2 - 1) * hz; } while (cu && Math.hypot(x - cu[0], z - cu[1]) < SO.cach && ++k < 30); D.truoc[san] = [x, z];
    const m = { id: this.so++, d, san, loai, x, z, con: SO.bay, quen: null }; this.bay.push(m); D.i++; D.con = this.nhip; D.cho = 0; D.tuNem = 0; this.mon(D.i + 2); this.cong(d, diem); if (dung) { D.sai = 0; this.len(d); } else { D.sai++; this.tut(d); }
    this.nho('nem', { d, i: this.doi[d][NEM], san, loai, dung, diem, m }); if (D.sai === 3) { D.sai = 0; this.nho('nham', { d, i: this.doi[d][NEM] }); } return true;
  }
  /** Món chạm đất: ai đứng trong vệt thì đớp được hoặc bị trúng. */
  cham(m) {
    const b = this.banAn(m.san), da = m.loai === 'da', trong = Math.hypot(b.x - m.x, b.z - m.z) <= (da ? SO.da : SO.ot); if (!trong || this.xong) { this.nho(da ? 'vo' : 'nat', { m }); return; }
    const l = this.dsDoi[m.san].chay > 0 ? 150 : 100, diem = da ? -l : l; this.cong(m.san, diem); if (da) { this.tut(m.san); b.trung = 0; b.khung = SO.khung; } else { b.dop = 0; this.len(m.san); } this.nho(da ? 'trung' : 'dop', { d: m.san, i: b.i, m, diem });
  }

  /* ---------- Máy ---------- */
  mayNem(b, dt) { const D = this.dsDoi[b.doi]; if (D.con > 0) return; if ((b.nghi -= dt) > 0) return; b.nghi = b.bac.nghi * (0.5 + this.rnd()); const dung = this.mon(D.i) === 'ot' ? b.doi : 1 - b.doi, san = this.rnd() < b.bac.nham ? 1 - dung : dung; this.nem(b.doi, san ? 1 : -1); }
  mayAn(b) {
    const thay = this.bay.filter((m) => m.san === b.doi && m.con < SO.bao - b.bac.tre), da = thay.filter((m) => m.loai === 'da' && !(m.quen ??= this.rnd() < b.bac.quen)), xa = (m, x = b.x, z = b.z) => Math.hypot(m.x - x, m.z - z);
    // trái nào kịp tới và không nằm trong vệt đá rơi cùng lúc thì chạy tới, trái rơi trước lấy trước
    const kip = thay.filter((m) => m.loai === 'ot' && !(m.quen ??= this.rnd() < b.bac.lo) && xa(m) - SO.ot * 0.6 <= m.con * SO.chay * b.bac.nhanh && !da.some((q) => Math.abs(q.con - m.con) < 0.35 && xa(q, m.x, m.z) < SO.da + 0.1)).sort((p, q) => p.con - q.con)[0]; let gx = 0, gz = 0; if (kip && xa(kip) > 0.22) { gx = (kip.x - b.x) / xa(kip); gz = (kip.z - b.z) / xa(kip); }
    // đá sắp rơi ngay chỗ mình thì tránh ra trước đã. Bí góc thì vòng về phía giữa sân
    const sat = da.filter((m) => m.con < 0.75 && xa(m) < SO.da + 0.25).sort((p, q) => p.con - q.con)[0]; if (sat) { const r = xa(sat) || 1, X = this.giua(b.doi); let nx = (b.x - sat.x) / r, nz = (b.z - sat.z) / r; if (r < 0.05) { nx = 1; nz = 0; } if (Math.abs(b.x + nx - X) > SO.rong / 2 - SO.le) { nx = 0; nz = b.z > SO.z ? -1 : 1; } if (Math.abs(b.z + nz - SO.z) > SO.sau / 2 - SO.le) { nz = 0; nx = nx || (b.x > X ? -1 : 1); } gx = nx; gz = nz; }
    const l = Math.hypot(gx, gz) || 1; b.gx = gx / Math.max(1, l) * b.bac.nhanh; b.gz = gz / Math.max(1, l) * b.bac.nhanh;
  }

  chayAn(b, dt) {
    const x0 = b.x, z0 = b.z, X = this.giua(b.doi); b.khung = Math.max(0, b.khung - dt); if (!b.khung) { let { gx, gz } = b, d = SO.chay * dt; if (b.dich) { const dx = b.dich[0] - b.x, dz = b.dich[1] - b.z, r = Math.hypot(dx, dz); gx = r > 1e-3 ? dx / r : 0; gz = r > 1e-3 ? dz / r : 0; d = Math.min(d, r); } b.x += gx * d; b.z += gz * d; }
    b.x = kep(b.x, X - SO.rong / 2 + SO.le, X + SO.rong / 2 - SO.le); b.z = kep(b.z, SO.z - SO.sau / 2 + SO.le, SO.z + SO.sau / 2 - SO.le); b.vx = (b.x - x0) / (dt || 1); b.vz = (b.z - z0) / (dt || 1); b.di = Math.min(1, Math.hypot(b.vx, b.vz) / SO.chay); b.yen = b.di > 0.12 ? 0 : b.yen + dt;
  }
  buoc(dt) {
    if (!this.xong) this.t += dt;
    for (const D of this.dsDoi) { D.con = Math.max(0, D.con - dt); D.tuNem += dt; if (D.chay > 0 && (D.chay = Math.max(0, D.chay - dt)) === 0) this.nho('tat', { d: D.d }); const b = this.banNem(D.d); if (this.xong) continue; if (b.may) this.mayNem(b, dt); else if (!D.con && (D.cho || D.giu)) this.nem(D.d, D.cho || D.giu); }
    for (const d of [0, 1]) { const b = this.banAn(d); b.dop += dt; b.trung += dt; if (this.xong) { b.gx = b.gz = 0; b.dich = null; } else if (b.may) this.mayAn(b); this.chayAn(b, dt); }
    for (const m of this.bay) if ((m.con -= dt) <= 0) this.cham(m); this.bay = this.bay.filter((m) => m.con > 0); if (this.xong) return;
    const moc = (s, ten) => { if (this.t >= s && !this.da.has(ten)) { this.da.add(ten); this.nho(ten); } }; moc(SO.nhieuDa, 'nhieu'); moc(SO.muoi, 'muoi'); const con = Math.ceil(SO.gio - this.t - 1e-6); if (con < this.giay && con > 0) { this.giay = con; this.nho('giay', { con }); }
    if (this.t >= SO.gio - 1e-6) { this.t = SO.gio; this.xong = true; for (const D of this.dsDoi) D.chay = 0; this.nho('xong'); }
  }
  /** Đội thắng, null là hòa. */
  get thang() { const [a, b] = this.dsDoi; return a.diem === b.diem ? null : a.diem > b.diem ? 0 : 1; }
  /** Hai bạn cùng đội cùng hạng. Đội thắng mỗi bạn 3 kinh thư, hòa thì ai cũng 3. */
  hang() { const w = this.thang; return this.ban.map((b) => { const nhat = w === null || b.doi === w; return { i: b.i, hang: nhat ? 1 : 2, tong: this.dsDoi[b.doi].diem, thuong: nhat ? 3 : 0 }; }).sort((p, q) => p.hang - q.hang || p.i - q.i); }
}
