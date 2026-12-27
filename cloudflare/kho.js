// Kho của cả nhà trên Cloudflare: kết quả duyệt, cấu hình, passcode. Nằm ở kênh factory, kênh crazyon gọi sang.
import { DurableObject } from 'cloudflare:workers';
import { createHmac, randomBytes } from 'node:crypto';
import { KhoDuyet, boSung } from '../server/kho.js';
import * as dem from './dem-sai.js';
import { NHO, lam, giong } from './ve.js';
import gieo from './.dung/gieo.json';

export class Kho extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); const kv = ctx.storage.kv;
    // Lần đầu tiên chạy thì chép kết quả duyệt đang có ở máy nhà. Những lần đưa code lên sau chỉ thêm mục còn thiếu, mục đã có trên mạng thì giữ nguyên.
    if (!kv.get('duyet')) kv.put('duyet', JSON.stringify(gieo));
    this.duyet = new KhoDuyet(); this.duyet.data = JSON.parse(kv.get('duyet')); this.duyet.save = () => kv.put('duyet', JSON.stringify(this.duyet.data));
    if (boSung(this.duyet.data, gieo)) this.duyet.save();
    let muoi = kv.get('muoi'); if (!muoi) kv.put('muoi', muoi = randomBytes(32).toString('hex'));
    // Đổi passcode thì khóa đổi theo: mọi thiết bị đã nhớ đều phải nhập lại.
    this.khoaKy = env.PASSCODE ? createHmac('sha256', muoi).update(env.PASSCODE).digest('hex') : null;
  }
  khoa() { return this.khoaKy; }
  tuyChon() { return { ...this.duyet.options(), art: this.duyet.art() }; }
  tatCa() { return { options: this.duyet.options(), review: this.duyet.data.review }; }
  /** Nguyên văn những gì đang cất, để máy ở nhà kéo về. */
  goc() { return this.duyet.data; }
  ghi(m) { return m?.key ? this.duyet.setOption(m.key, m.value) : this.duyet.setReview(String(m?.id), m); }
  /** Thử passcode. Đếm trước rồi mới so, để gửi dồn dập cũng không lọt thêm lần nào. */
  vao(dia, ma) {
    if (!this.khoaKy) return { chua: true };
    const kv = this.ctx.storage.kv, so = kv.get('sai') ?? dem.moi(), luc = Date.now(), chan = dem.xet(so, dia, luc);
    if (chan) return chan;
    if (giong(ma, this.env.PASSCODE)) { delete so.dia[dia]; kv.put('sai', so); return { the: lam(this.khoaKy, 'the', NHO, luc) }; }
    const con = dem.sai(so, dia, luc); kv.put('sai', so); return con > 0 ? { con } : dem.xet(so, dia, luc);
  }
}
