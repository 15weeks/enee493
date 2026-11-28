# 5장 그림의 실제 spectrum 자료: Lab 1.4 digital microscope로 저장한 csv (pixel마다 세기)
# Real spectra for chapter 5: csv files saved from the Lab 1.4 digital microscope (intensity per pixel)
# 실행 / run: /opt/anaconda3/envs/cellpose-marsnet/bin/python tools/ch05_data.py
import csv, json, os
import numpy as np
from scipy.signal import find_peaks

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "assets", "data", "ch05_data.js")
SRC = os.path.join(HERE, "..", "..", "..", "..", "UMD", "ENEE493 - Quantum", "2026", "1-4 Spectrometer")


def load(rel):
    # "Type,Index,Value" 형식: 두 번째 열 = pixel, 세 번째 열 = 세기
    # Format "Type,Index,Value": column 2 = pixel, column 3 = intensity
    xs, ys = [], []
    with open(os.path.join(SRC, rel), encoding="latin-1") as f:
        for row in csv.reader(f):
            try:
                xs.append(int(float(row[1]))); ys.append(float(row[2]))
            except (ValueError, IndexError):
                pass
    return np.array(xs), np.array(ys)


def peaks(y, prom, dist):
    p, _ = find_peaks(y, prominence=prom, distance=dist)
    return [int(i) for i in p]


def spacing_fft(y):
    # 등간격 peak의 간격을 autocorrelation의 첫 봉우리로 / spacing of an evenly spaced comb from the first autocorrelation peak
    z = y - y.mean(); ac = np.correlate(z, z, mode="full")[len(z) - 1:]
    p, _ = find_peaks(ac, distance=5)
    return int(p[0]) if len(p) else None


if __name__ == "__main__":
    sets = {}
    for key, rel in (("g_jun10", "June _10/File4__532.csv"), ("g_aug13", "August 13 2026/2_532.csv"), ("g_aug26", "August 26 2026/Green4 533 T=20.csv"),
                     ("v_24", "August 26 2026/V9 808  24mA.csv"), ("v_30", "August 26 2026/V10 808 30mA.csv"), ("v_jun8", "June_8/405nm_1.csv")):
        x, y = load(rel)
        sets[key] = {"file": rel, "y": [round(v, 1) for v in y]}
    # 6월 10일 green: Spectrometer.m의 보정 λ = 531.2 − (X − 755)/81.5 / June 10 green: calibration from Spectrometer.m
    yg = np.array(sets["g_jun10"]["y"]); pg = peaks(yg, 30, 5)
    lam = [round(531.2 - (p - 755) / 81.5, 4) for p in pg]
    sets["g_jun10"]["peaks"] = pg
    mfile = [531.0466, 531.1816, 531.3276, 531.7626, 531.9077, 532.4806]
    d = np.diff(mfile); dc = d.copy(); dc[2] /= 3; dc[4] /= 4
    yv = np.array(sets["v_24"]["y"]); sp = spacing_fft(yv[200:1200])
    sets["v_24"]["peaks"] = peaks(yv, 3, 8); sets["v_30"]["peaks"] = peaks(np.array(sets["v_30"]["y"]), 15, 5)
    data = {"sets": sets, "cal": {"px_per_nm": 81.5, "ref_px": 755, "ref_nm": 531.2}, "mfile_peaks": mfile, "mfile_spacing": round(float(dc.mean()), 4), "v24_spacing_px": sp}
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("/* tools/ch05_data.py가 만든 file. 고치지 말 것 / Made by tools/ch05_data.py. Do not edit */\n")
        f.write("const CH05_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n")
    print("green June 10 peaks (px):", pg, "->", lam)
    print("m-file peaks:", mfile, "spacings", [round(v, 4) for v in dc], "mean", round(dc.mean(), 4), "nm")
    print("revival dz = lambda^2/(2 dlam) =", round((531.5e-9) ** 2 / (2 * dc.mean() * 1e-9) * 1e3, 3), "mm")
    print("violet 24 mA comb spacing:", sp, "px; peaks", len(sets["v_24"]["peaks"]), "; 30 mA peaks", sets["v_30"]["peaks"][:12])
    print("wrote", os.path.getsize(OUT), "bytes")
