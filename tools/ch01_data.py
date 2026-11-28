# 1장 그림에 쓰는 실제 자료를 assets/data/ch01_data.js로 만든다
# Build assets/data/ch01_data.js with the real data used by the chapter 1 figures
#  1) PDA36A2 responsivity 곡선: Lecture 1 slide 17의 Thorlabs 그림(image24.png)에서 25 nm 간격으로 읽은 값
#     PDA36A2 responsivity curve: values read every 25 nm from the Thorlabs plot on Lecture 1 slide 17 (image24.png)
#  2) Digilent WaveForms 기록 (2026-07-07, Michelson 실험): laser를 막았을 때와 빛이 들어올 때의 detector 신호
#     Digilent WaveForms recordings (2026-07-07, Michelson lab): detector signal with the laser blocked and with light
# 실행 / run: python3 tools/ch01_data.py
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "assets", "data", "ch01_data.js")
SRC = os.path.join(HERE, "..", "..", "..", "..", "UMD", "ENEE493 - Quantum", "2026", "1-1,2 Michelson interferometer", "July7_2026")

# 그림에서 읽은 값 (nm, A/W). 350 nm는 그림의 시작점 0.045로 둔다
# Values read from the plot (nm, A/W). 350 nm uses the curve start, 0.045
RESP = [(350, 0.045), (375, 0.047), (400, 0.062), (425, 0.085), (450, 0.115), (475, 0.142), (500, 0.165), (525, 0.195),
        (550, 0.22), (575, 0.247), (600, 0.275), (625, 0.304), (650, 0.335), (675, 0.362), (700, 0.389), (725, 0.42),
        (750, 0.447), (775, 0.473), (800, 0.5), (825, 0.525), (850, 0.547), (875, 0.569), (900, 0.589), (925, 0.607),
        (950, 0.624), (975, 0.636), (1000, 0.62), (1025, 0.549), (1050, 0.4), (1075, 0.24), (1100, 0.149)]


def load(name):
    # WaveForms csv: '#'로 시작하는 머리말, 그다음 "Time (s),Channel 1 (V),Channel 2 (V)"
    # WaveForms csv: header lines start with '#', then "Time (s),Channel 1 (V),Channel 2 (V)"
    rows = []
    with open(os.path.join(SRC, name), encoding="latin-1") as f:
        for ln in f:
            if not ln.strip() or ln[0] in "#T":
                continue
            rows.append([float(v) for v in ln.split(",")])
    return rows


def trace(name, step=4):
    # channel 2 = detector. 시간은 ms, 전압은 mV. step개마다 하나씩
    # channel 2 = detector. Time in ms, voltage in mV. Keep every step-th sample
    r = load(name)
    t0 = r[0][0]
    ch2 = [x[2] * 1e3 for x in r]
    mean = sum(ch2) / len(ch2)
    sd = (sum((v - mean) ** 2 for v in ch2) / len(ch2)) ** 0.5
    return {"dt_ms": round((r[1][0] - r[0][0]) * step * 1e3, 6), "t0_ms": round(t0 * 1e3, 4),
            "mV": [round(v, 2) for v in ch2[::step]], "mean": round(mean, 2), "sd": round(sd, 2), "n": len(ch2)}


if __name__ == "__main__":
    data = {"resp": RESP, "blocked": trace("laser blocked.csv"), "light": trace("DC_max.csv")}
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("/* tools/ch01_data.py가 만든 file. 고치지 말 것 / Made by tools/ch01_data.py. Do not edit */\n")
        f.write("const CH01_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n")
    for k in ("blocked", "light"):
        d = data[k]
        print(k, "samples", d["n"], "kept", len(d["mV"]), "mean", d["mean"], "mV sd", d["sd"], "mV")
    print("wrote", os.path.relpath(OUT), os.path.getsize(OUT), "bytes")
