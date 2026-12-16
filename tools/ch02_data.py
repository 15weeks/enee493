# 2장 그림의 실제 자료: Michelson 실험의 Digilent 기록과 위상 변조 모형 맞춤
# Real data for chapter 2: Digilent recordings from the Michelson lab and a phase-modulation fit
#  2026-12-16부터 이 자료는 3장 LAB절 (1주차 실제 결과)이 쓴다; 2장에는 실험 그림이 없다 (DP Teaching msgs 743, 745)
#  Since 2026-12-16 the data is used by chapter 3 §LAB (week-1 real result); chapter 2 has no lab figures (DP Teaching msgs 743, 745)
#  channel 1 = PZT 구동 전압 감시, channel 2 = detector
#  channel 1 = PZT drive monitor, channel 2 = detector
# 실행 / run: /opt/anaconda3/envs/cellpose-marsnet/bin/python tools/ch02_data.py
import json, os
import numpy as np
from scipy.optimize import curve_fit

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "assets", "data", "ch02_data.js")
SRC = os.path.join(HERE, "..", "..", "..", "..", "UMD", "ENEE493 - Quantum", "2026", "1-1,2 Michelson interferometer")


def load(rel):
    # WaveForms csv를 읽는다 (머리말은 '#', 다음 줄은 열 이름)
    # Read a WaveForms csv (header lines start with '#', then the column names)
    rows = []
    with open(os.path.join(SRC, rel), encoding="latin-1") as f:
        for ln in f:
            if not ln.strip() or ln[0] in "#T":
                continue
            rows.append([float(v) for v in ln.split(",")])
    return np.array(rows)


def fit_pm(t, y, f0):
    # 위상 변조 모형 y = a + b cos(phi0 + beta sin(2 pi f0 t + psi))
    # Phase-modulation model y = a + b cos(phi0 + beta sin(2 pi f0 t + psi))
    def model(t, a, b, phi0, beta, psi):
        return a + b * np.cos(phi0 + beta * np.sin(2 * np.pi * f0 * t + psi))
    best = None
    a0, b0 = (y.max() + y.min()) / 2, (y.max() - y.min()) / 2
    for beta in (1.0, 2.0, 3.0, 4.0, 5.0):
        for phi0 in np.linspace(-3, 3, 7):
            for psi in np.linspace(-3, 3, 7):
                try:
                    p, _ = curve_fit(model, t, y, p0=[a0, b0, phi0, beta, psi], maxfev=4000)
                except Exception:
                    continue
                r = np.sqrt(np.mean((model(t, *p) - y) ** 2))
                if best is None or r < best[1]:
                    best = (p, r)
    p, r = best
    a, b, phi0, beta, psi = p
    if b < 0:  # b > 0으로 맞춘다 / make b positive
        b, phi0 = -b, phi0 + np.pi
    if beta < 0:
        beta, psi = -beta, psi + np.pi
    phi0 = (phi0 + np.pi) % (2 * np.pi) - np.pi
    psi = (psi + np.pi) % (2 * np.pi) - np.pi
    return {"a": round(a, 3), "b": round(b, 3), "phi0": round(phi0, 3), "beta": round(beta, 3), "psi": round(psi, 3), "rms": round(r, 3)}


def pack(rel, f0, step, base_rel=None):
    d = load(rel)
    t, c1, c2 = d[:, 0], d[:, 1] * 1e3, d[:, 2] * 1e3
    base = float(load(base_rel)[:, 2].mean() * 1e3) if base_rel else None
    hi, lo = np.percentile(c2, 99.5), np.percentile(c2, 0.5)
    V = (hi - lo) / (hi + lo - 2 * base) if base is not None else None
    fit = fit_pm(t, c2, f0)
    return {"file": rel, "f0": f0, "dt_ms": round((t[1] - t[0]) * step * 1e3, 6), "t0_ms": round(t[0] * 1e3, 4),
            "drive": [round(v, 1) for v in c1[::step]], "det": [round(v, 2) for v in c2[::step]],
            "hi": round(hi, 2), "lo": round(lo, 2), "base": round(base, 2) if base is not None else None,
            "V": round(V, 3) if V is not None else None, "fit": fit}


if __name__ == "__main__":
    sets = {
        "jul_good": pack("July7_2026/modulation_well_alignerd.csv", 100, 8, "July7_2026/laser blocked.csv"),
        "jul_poor": pack("July7_2026/modulation_not_well_aligned.csv", 100, 8, "July7_2026/laser blocked.csv"),
        "jun_good": pack("June25_2026/modulation.csv", 50, 8, "June25_2026/modulation_2_blocked.csv"),
        "jun_poor": pack("June25_2026/modulation_2.csv", 50, 8, "June25_2026/modulation_2_blocked.csv"),
    }
    dc = {k: round(float(load("July7_2026/" + f)[:, 2].mean() * 1e3), 2) for k, f in
          (("max", "DC_max.csv"), ("min", "DC_min.csv"), ("min_blocked", "DC_min_blocked.csv"), ("dark", "laser blocked.csv"))}
    data = {"sets": sets, "dc": dc}
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("/* tools/ch02_data.py가 만든 file. 고치지 말 것 / Made by tools/ch02_data.py. Do not edit */\n")
        f.write("const CH02_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n")
    for k, s in sets.items():
        print(k, "hi", s["hi"], "lo", s["lo"], "base", s["base"], "V", s["V"], "fit", s["fit"])
    print("dc", dc, "blocked fraction", round((dc["min_blocked"] - dc["dark"]) / (dc["max"] - dc["dark"]), 3))
    print("wrote", os.path.getsize(OUT), "bytes")
