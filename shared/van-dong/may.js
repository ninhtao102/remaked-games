// Luồng nhận dáng người, chạy riêng để game không khựng (docs/14-van-dong.md). Nhận từng hình, trả lại khớp xương. Không giữ, không gửi hình đi đâu.
// Thư viện của Google có gửi số liệu sử dụng về Google; server chặn việc đó bằng Content-Security-Policy cho file này, và ở đây chặn thêm một lớp.
import { FilesetResolver, PoseLandmarker } from '/vendor/mediapipe/vision_bundle.mjs';

const lay = self.fetch.bind(self); self.fetch = (u, o) => (new URL(u?.url ?? u, location.href).origin === location.origin ? lay(u, o) : Promise.reject(new Error('không nối ra ngoài')));
let dang = null;
const goc = (l) => l.map((p) => [p.x, p.y, p.z, p.visibility ?? 1]);

onmessage = async ({ data: d }) => {
  try {
    if (d.k === 'mo') {
      dang = await PoseLandmarker.createFromOptions(await FilesetResolver.forVisionTasks('/vendor/mediapipe/wasm', true), { baseOptions: { modelAssetPath: `/shared/van-dong/mo-hinh/pose_landmarker_${d.moHinh}.task`, delegate: d.may }, runningMode: 'VIDEO', numPoses: d.nguoi, minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5 });
      postMessage({ k: 'xong' });
    }
    if (d.k === 'hinh') {
      const k = dang.detectForVideo(d.anh, d.t), [x0, w] = d.lan ?? [0, 1]; d.anh.close();
      postMessage({ k: 'dang', l: d.l, nguoi: k.landmarks.map((l, j) => ({ lan: d.lan ? d.so : null, diem: goc(l).map((p) => [x0 + p[0] * w, p[1], p[2], p[3]]), khop: goc(k.worldLandmarks[j]) })) });
    }
  } catch (e) { d.anh?.close(); postMessage({ k: 'loi', l: d.l, loi: String(e?.message ?? e) }); }
};
