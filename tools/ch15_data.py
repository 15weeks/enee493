# 15장 SQUID: 2025-10-29 V–I(냉각 중)와 2025-11-12 V–Φ 수업 data로 숫자를 확인하고 assets/data/ch15_data.js를 만든다
# Chapter 15 SQUID: check the numbers with the class V–I (while cooling, 2025-10-29) and V–Φ (2025-11-12) data and write assets/data/ch15_data.js
# 실행 / run: python3 tools/ch15_data.py   (단위: software가 이미 µA, µV로 바꿔 저장 / units: the software already saved µA and µV)
import csv, json, math, pathlib
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
M = ROOT.parents[2] / "UMD/ENEE493 - Quantum/Student-report/ENEE493 - Quantum Hardware lab/Module 5"
PHI0, KB = 2.067833848e-15, 1.380649e-23

def load(path):
    rows = [[float(x) for x in r] for r in list(csv.reader(open(path)))[1:]]
    tr = [np.array([[r[0], r[1]] for r in rows])]
    if len(rows[0]) >= 4: tr.append(np.array([[r[2], r[3]] for r in rows]))
    return tr

# 다이오드 두 점 보정 (report와 같다) / two-point diode calibration (as in the report)
V1, T1, V2, T2 = 0.706, 294.45, 0.980, 77.0
Tof = lambda v: T1 + (v - V1) * (T2 - T1) / (V2 - V1)
VI = [("M0", "Slide45V706M0", 0.706), ("M1", "Side45V765M1", 0.765), ("M2", "Slide45V805M2", 0.805), ("M2b", "Slide45V909M2", 0.909),
      ("M3", "Slide45V939M3", 0.939), ("M4", "Slide45V951M4", 0.951), ("M4b", "Slide45V959M4", 0.959), ("M5", "Slide45V969M5", 0.969),
      ("M6", "Slide45V977M6SlopeCurving", 0.977), ("M7", "Slide45V980M7SlightCurve", 0.980), ("M8", "Slide45V980M8MoreCurving", 0.980),
      ("M9", "Slide45V980M9MoreCurving", 0.980), ("M10", "Slide45V980M10MoreCurving", 0.980)]
out = {"vi": [], "cal": [V1, T1, V2, T2]}
print("=== R(T): 원점 근처 기울기 (|I| < 10 µA) / slope near the origin ===")
for key, fn, vd in VI:
    t = load(M / "Part 1 Data" / (fn + ".csv"))[0]; I, V = t[:, 0], t[:, 1]
    m0 = abs(I) < 10; R0 = float(np.polyfit(I[m0], V[m0], 1)[0])
    mR = abs(I) > 120; mR &= abs(V) < 990; RN2 = float(np.polyfit(I[mR], V[mR], 1)[0]) if mR.sum() > 10 else float("nan")
    o = np.argsort(I); keep = o[:: max(1, len(o) // 250)]
    out["vi"].append({"k": key, "file": fn, "vd": vd, "T": round(Tof(vd), 1), "R0": round(R0, 3), "Rhi": round(RN2, 3),
                      "I": [round(float(x), 2) for x in I[keep]], "V": [round(float(x), 2) for x in V[keep]]})
    print(f"{key:4s} diode {vd:.3f} V → T {Tof(vd):6.1f} K: R(0) = {R0:7.3f} Ω, slope at |I|>120 µA = {RN2:6.3f} Ω")
air = load(M / "Part 1 Data" / "RoomTempProbeSide35.csv")[0]; mA = abs(air[:, 0]) < 10
out["air"] = round(float(np.polyfit(air[mA, 0], air[mA, 1], 1)[0]), 2); print(f"probe in air (slide 35): {out['air']} Ω")

print("\n=== 임계 전류와 R_N (M10) / critical current and R_N ===")
t = load(M / "Part 1 Data" / "Slide45V980M10MoreCurving.csv")[0]; o = np.argsort(t[:, 0]); I, V = t[o, 0], t[o, 1]
bins = np.arange(I.min(), I.max(), 2.0); Ib = np.array([I[(I >= b) & (I < b + 2)].mean() for b in bins if ((I >= b) & (I < b + 2)).any()])
Vb = np.array([V[(I >= b) & (I < b + 2)].mean() for b in bins if ((I >= b) & (I < b + 2)).any()])
i0 = int(np.argmin(abs(Ib))); v0 = Vb[i0]; flat = abs(Vb - v0) < 3; lo = hi = i0
while lo > 0 and flat[lo - 1]: lo -= 1
while hi < len(Ib) - 1 and flat[hi + 1]: hi += 1
IcS = (Ib[hi] - Ib[lo]) / 2; Rhalf = float(np.mean([np.polyfit(Ib[Ib > 120], Vb[Ib > 120], 1)[0], np.polyfit(Ib[Ib < -120], Vb[Ib < -120], 1)[0]]))
Icj, RN = IcS / 2, 2 * Rhalf; IcRN = Icj * RN
print(f"flat from {Ib[lo]:.1f} to {Ib[hi]:.1f} µA → SQUID I_c = {IcS:.1f} µA, junction I_c = {Icj:.1f} µA; slope {Rhalf:.3f} Ω = R_N/2 → R_N = {RN:.2f} Ω; I_c R_N = {IcRN:.1f} µV; V offset {v0:.1f} µV")

print("\n=== V–Φ (2025-11-12) ===")
tr = load(M / "part 2 data" / "11_12_2025-13_43_26_slide14 .csv"); best = None
x = np.r_[tr[0][:, 0], tr[1][:, 0]]; y = np.r_[tr[0][:, 1], tr[1][:, 1]]
for P in np.arange(60, 250, 0.05):
    A = np.c_[np.ones_like(x), np.cos(2 * np.pi * x / P), np.sin(2 * np.pi * x / P)]; c, *_ = np.linalg.lstsq(A, y, rcond=None); r = ((A @ c - y) ** 2).sum()
    if best is None or r < best[0]: best = (r, P, c)
r, P, c = best; amp = math.hypot(c[1], c[2]); ph = math.atan2(-c[2], c[1]); R2 = 1 - r / ((y - y.mean()) ** 2).sum()
Mcoil = PHI0 / (P * 1e-6); dV = 2 * amp; dVraw = float(y.max() - y.min())
print(f"period ΔI = {P:.2f} µA per Φ0 → M = Φ0/ΔI = {Mcoil*1e12:.1f} pH (nominal 37 pH); sine p-p {dV:.2f} µV (raw p-p {dVraw:.2f}); R² {R2:.3f}; V_Φ max = π ΔV/Φ0 = {math.pi*dV:.1f} µV/Φ0")
L, T = 60e-12, 77.0
b31 = 2 * L * Icj * 1e-6 / PHI0; b32 = 4 * IcRN / (math.pi * dV) - 1; fac = 1 - 3.57 * math.sqrt(KB * T * L) / PHI0; b35 = 4 * IcRN / (math.pi * dV) * fac - 1
print(f"β_L: Eq 3-1 (2LI_c/Φ0, L = 60 pH) = {b31:.2f}; Eq 3-2 (4I_cR_N/πΔV − 1) = {b32:.2f}; Eq 3-5 (thermal, factor {fac:.3f}) = {b35:.2f}")
print(f"(with raw p-p {dVraw:.2f} µV: Eq 3-2 {4*IcRN/(math.pi*dVraw)-1:.2f}, Eq 3-5 {4*IcRN/(math.pi*dVraw)*fac-1:.2f})")
print(f"thermal: k_B T L / Φ0² = {KB*T*L/PHI0**2:.4f}; Φ0²/2L = {PHI0**2/(2*L)/KB:.0f} K·k_B")
o = np.argsort(x); keep = o[:: max(1, len(o) // 400)]
out["vphi"] = {"x": [round(float(v), 2) for v in x[keep]], "y": [round(float(v), 3) for v in y[keep]], "P": round(P, 2), "amp": round(amp, 3), "mean": round(float(c[0]), 3), "ph": round(ph, 4), "R2": round(R2, 3)}
out["sq"] = {"IcS": round(IcS, 2), "Icj": round(Icj, 2), "Rhalf": round(Rhalf, 3), "RN": round(RN, 3), "IcRN": round(IcRN, 2), "voff": round(float(v0), 2), "M": round(Mcoil * 1e12, 2), "dV": round(dV, 3), "dVraw": round(dVraw, 3),
             "b31": round(b31, 3), "b32": round(b32, 3), "b35": round(b35, 3), "fac": round(fac, 4)}

print("\n=== FLL 예 (MS-FLL manual) / FLL example ===")
cal, Bphi, mains = 0.62, 0.5, 0.28
print(f"calibration {cal} V/Φ0, field sensitivity {Bphi} µT/Φ0 → {Bphi/cal:.3f} µT/V; mains {mains} V p-p → {mains*Bphi/cal*1e3:.0f} nT p-p")
print(f"Earth's field 50 µT through the SQUID = {50/Bphi:.0f} Φ0 (with 0.5 µT/Φ0); hole 24 µm square alone: {PHI0/(24e-6)**2*1e6:.2f} µT/Φ0")

js = ("/* 15장 실제 data: tools/ch15_data.py가 만든다. 손으로 고치지 않는다\n   Chapter 15 real data: made by tools/ch15_data.py. Do not edit by hand */\n"
      "const CH15_DATA = " + json.dumps(out, separators=(",", ":")) + ";\n")
(ROOT / "assets/data/ch15_data.js").write_text(js, encoding="utf-8")
print(f"wrote assets/data/ch15_data.js ({len(js)/1024:.1f} kB)")
