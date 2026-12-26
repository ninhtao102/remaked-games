// Lái menu bằng người ở chỗ không chơi bằng vận động: sảnh và Nón Bay (docs/15-dieu-khien-va-giong-doc.md). Camera là của chung, xem cam.js.
import { VanDong } from './van-dong.js';
import { BangLai } from './ghep.js';
import { layCam, muonCam } from './cam.js';

/** menu: bảng chọn đang mở, mặc định là của ui. tamDung: gọi khi có bạn xin tạm dừng giữa trận. loi: camera vừa tắt. den, o: chỗ đặt đèn camera và bảng cầm lái trong khung 1280 x 720. */
export function taoLaiSan({ ui, menu = () => ui.menu, tamDung = null, loi = () => {}, den, goc = false, o = null }) {
  const cam = layCam(), lai = new BangLai(), S = {
    cam, lai, vd: null, get mo() { return !!S.vd?.song; },
    /** Mở camera, hoặc nghe tiếp camera đang chạy. */
    async bat() { S.vd?.tha(); S.vd = new VanDong({ n: 2, loi }); await S.vd.mo(); },
    tha() { S.vd?.tha(); S.vd = null; lai.nhip(0, { vd: null }); },
    nhip(dt) { S.vd?.poll(); const m = menu(); return lai.nhip(dt, { vd: S.vd, menu: m, kieu: m ? 'menu' : tamDung && ui.canPause && !ui.paused ? 'tran' : null, den, goc: goc && m !== ui.menu, o: m === ui.menu ? null : o, tam: tamDung }); },
  };
  ui.lai = lai; addEventListener('pagehide', () => { if (muonCam()) S.vd?.tha(); }); return S;
}
