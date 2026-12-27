#!/usr/bin/env python3
"""Đọc sẵn các câu hướng dẫn bằng giọng Trúc Ly (lời phim: Thiền Tâm Đức) của VieNeu (bản mở v3 Turbo, Apache 2.0), chạy trên máy này, không gửi câu nào ra ngoài.

Cài một lần (Python 3.12, chừng 600 MB mô hình tải về lần đầu):
    python3.12 -m venv .giong && .giong/bin/pip install vieneu soundfile
Đọc các câu còn thiếu:
    node tools/cau-doc.mjs --thieu | .giong/bin/python tools/doc-giong.py
Chia hai máy đọc song song: thêm `0/2` và `1/2`. Đọc lại một câu cho hay hơn: xóa dòng đó trong shared/giong/muc-luc.json rồi chạy lại.
"""
import fcntl, hashlib, json, os, pathlib, subprocess, sys
import numpy as np
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
GOC = pathlib.Path(__file__).resolve().parent.parent / "shared/giong"; GOC.mkdir(exist_ok=True); MUC = GOC / "muc-luc.json"
GIONG, SR = "Trúc Ly", 48000
# Chữ trên màn hình đọc lên nghe chưa thuận tai thì viết lại ở đây
DOC_LA = {"ĐI! Đẩy thẳng hai tay ra": "Đi! Đẩy thẳng hai tay ra!", "Phi": "Phi."}

def cau_noi(s):
    s = DOC_LA.get(s, s)
    s = s.replace("Squat", "Sờ quát").replace("squat", "sờ quát").replace("Burpee", "Bơ pi").replace("burpee", "bơ pi")  # tên bài tập tiếng Anh, viết theo cách người Việt đọc
    if s.startswith("Máy: "): s = s.replace(": ", " ")
    return s if s[-1] in ".!?" else s + "."

def got(a):
    """Cắt chỗ im ở hai đầu, chỉnh cho mọi câu to bằng nhau."""
    k = 480; n = len(a) // k; r = np.sqrt((a[: n * k].reshape(n, k) ** 2).mean(1)); nghe = np.where(r > max(0.006, r.max() * 0.03))[0]
    if not len(nghe): return a[:0]
    a = a[max(0, nghe[0] * k - 1440): min(len(a), nghe[-1] * k + k + 4800)].copy(); r = np.sqrt((a ** 2)[np.abs(a) > 0.01].mean()); a *= 0.16 / r
    d = np.abs(a).max(); a = np.tanh(a / 0.89) * 0.89 if d > 0.89 else a; f = np.linspace(0, 1, 240); a[:240] *= f; a[-960:] *= np.linspace(1, 0, 960); return a

def ghi(cau, ma, giay):
    with open(GOC / ".khoa", "w") as k:
        fcntl.flock(k, fcntl.LOCK_EX); m = json.loads(MUC.read_text()) if MUC.exists() else {"giong": GIONG, "cau": {}}
        m["cau"][cau] = [ma, giay]; m["cau"] = dict(sorted(m["cau"].items())); MUC.write_text(json.dumps(m, ensure_ascii=False, indent=0) + "\n")

if __name__ == "__main__":
    from vieneu import Vieneu
    phan = [int(x) for x in sys.argv[1].split("/")] if len(sys.argv) > 1 else [0, 1]; ds = json.load(sys.stdin)[phan[0]::phan[1]]; may = Vieneu(); xau = []
    for i, c in enumerate(ds):
        c, giong = c if isinstance(c, list) else (c, GIONG)  # câu của phim đi kèm tên giọng riêng
        t = cau_noi(c); chu = len(t); it, nhieu = chu / 24, chu / 8 + 0.75; ban = []
        for lan in range(6):
            a = got(np.asarray(may.infer(t, voice=giong, temperature=0.9)).ravel().astype(np.float32)); g = len(a) / SR
            if it <= g <= nhieu: ban.append(a)
            if len(ban) == 3: break
        if not ban: xau.append(c); print("CHƯA ĐƯỢC", c, round(g, 2), flush=True); continue
        a = sorted(ban, key=len)[len(ban) // 2]; ma = hashlib.sha1((giong + c).encode()).hexdigest()[:12]
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-ar", "44100", "-b:a", "80k", "-map_metadata", "-1", str(GOC / f"{ma}.mp3")], input=a.tobytes(), check=True)
        ghi(c, ma, round(len(a) / SR, 2)); print(f"{i + 1}/{len(ds)} {len(a) / SR:.2f}s {c}", flush=True)
    print("xong", len(ds) - len(xau), "chưa được", xau, flush=True)
