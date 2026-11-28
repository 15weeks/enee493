# 7장 SPDC: 2025년 가을 Lab 2.2 coincidence 기록(csv)을 읽어 숫자를 확인하고 assets/data/ch07_data.js를 만든다
# Chapter 7 SPDC: read the Fall 2025 Lab 2.2 coincidence recordings (csv), check the numbers, and write assets/data/ch07_data.js
# 실행 / run: python3 tools/ch07_data.py
import csv, json, math, pathlib
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT.parents[2] / "UMD/ENEE493 - Quantum/Student-report/ENEE493 - Quantum Hardware lab/Module 2/2.2 Images and Data"
FILES = {"d0": "CC with 0 ns delay SPDC no atten.csv", "d14": "CC with 14 ns delay SPDC no atten.csv",
         "pow": "CC Varying Laser Power.csv", "hwp0": "CC Tuning half wave plate with 0 ns delay starting at 0 degrees.csv",
         "hwp45": "CC Tuning half wave plate with 0 ns delay starting at 45 degrees.csv", "bpf": "CC Misaligning the BPFs.csv"}

# csv 한 개: 머리말(설정)과 1초마다의 count / one csv: header (settings) and counts per 1 s
def read(name):
    head, rows = {}, []
    with open(SRC / name, newline="") as f:
        for r in csv.reader(f):
            if not r or not r[0].strip():
                continue
            if r[0].strip().isdigit() and len(r) >= 4:
                rows.append([int(r[1]), int(r[2]), int(r[3])])
            elif len(r) >= 2 and r[0].endswith(":"):
                head[r[0].rstrip(":")] = r[1]
    return head, np.array(rows)

D = {k: read(v) for k, v in FILES.items()}
for k, (h, a) in D.items():
    print(f"{k}: {h.get('Date and Time')}, window {h.get('Coincidence Window')}, dwell {h.get('Dwell Time')}, Ch1 delay {h.get('Ch1 Delay')}, {len(a)} rows")

print("\n=== 1. 0 ns와 14 ns delay 통계 / statistics at 0 and 14 ns delay ===")
tau = 1e-9
S = {}
for k in ("d0", "d14"):
    a = D[k][1].astype(float)
    m, s = a.mean(0), a.std(0, ddof=1)
    S[k] = m
    print(f"{k}: mean R1 {m[0]:.1f}, R2 {m[1]:.1f}, C {m[2]:.2f} | std {s[0]:.1f}, {s[1]:.1f}, {s[2]:.2f} | √mean {math.sqrt(m[0]):.1f}, {math.sqrt(m[1]):.1f}, {math.sqrt(m[2]):.2f}")
    print(f"   accidental 2τR1R2 = {2*tau*m[0]*m[1]:.2f}/s, τR1R2 = {tau*m[0]*m[1]:.2f}/s")
r1, r2, c0 = S["d0"]; c14 = S["d14"][2]
acc = 2 * tau * r1 * r2
print(f"CAR = C(0)/C(14) = {c0/c14:.0f}; g_si = C/(2τR1R2) = {c0/acc:.0f}; true = C − acc = {c0-acc:.1f}")
true = c0 - c14
print(f"Klyshko (with 50:50 BS, half the pairs split): η1 ≈ 2C/R2 = {2*true/r2*100:.2f}%, η2 ≈ 2C/R1 = {2*true/r1*100:.2f}%, pairs N ≈ R1R2/(2C) = {r1*r2/(2*true):.3e}/s")
print(f"(without the BS factor: C/R2 = {true/r2*100:.2f}%, C/R1 = {true/r1*100:.2f}%)")
print(f"a laser with the same singles would give C = 2τR1R2 = {acc:.2f}/s at 0 ns delay")

print("\n=== 2. pump 전류 계단 (50 → 25 mA, 5 mA씩) / pump-current steps ===")
a = D["pow"][1].astype(float)
steps = [(1, 12), (15, 21), (24, 30), (34, 41), (43, 50), (53, 56)]   # 학생 analyze.m의 구간 (1부터 셈) / segments from the student's analyze.m (1-based)
cur = [50, 45, 40, 35, 30, 25]
M = []
for (i0, i1), I in zip(steps, cur):
    seg = a[i0 - 1:i1]
    m = seg.mean(0); M.append([I, *m])
    print(f"I = {I} mA: R1 {m[0]:.0f}, R2 {m[1]:.0f}, C {m[2]:.1f} (n = {len(seg)}), accidental {2*tau*m[0]*m[1]:.2f}")
M = np.array(M)
for j, nm in ((1, "R1"), (2, "R2"), (3, "C")):
    use = M[:, 0] >= 30
    p = np.polyfit(M[use, 0], M[use, j], 1)
    print(f"{nm} vs I (30–50 mA): slope {p[0]:.1f}/mA, intercept at I = {-p[1]/p[0]:.1f} mA")
p = np.polyfit(M[:, 1], M[:, 3], 1)
print(f"C vs R1 (all): slope {p[0]*1e3:.2f} per 1000, intercept {p[1]:.1f}")
print(f"C/R1 per step: {[round(x, 5) for x in (M[:,3]/M[:,1])]}")
print(f"C/(R1 R2) ×1e6 per step: {[round(x*1e6, 3) for x in (M[:,3]/(M[:,1]*M[:,2]))]}")

print("\n=== 3. λ/2 판 돌리기, BPF 기울이기 (손으로, 시간 축) / HWP rotation and BPF tilt (by hand, time axis) ===")
for k in ("hwp0", "hwp45", "bpf"):
    a = D[k][1]
    print(f"{k}: R1 {a[:,0].min()}–{a[:,0].max()}, R2 {a[:,1].min()}–{a[:,1].max()}, C {a[:,2].min()}–{a[:,2].max()}; first {a[0].tolist()}, last {a[-1].tolist()}")

# JS 파일로 / write the JS data file
out = {"source": "Fall 2025 Lab 2.2, 2025-10-15, Qubitekk CC, window 1 ns, dwell 1 s",
       "sets": {k: D[k][1].tolist() for k in D}, "powSteps": steps, "powCur": cur,
       "powMeans": [[round(x, 2) for x in r] for r in M.tolist()]}
js = ("/* 7장 실제 data: tools/ch07_data.py가 2025년 가을 Lab 2.2 csv에서 만든다. 손으로 고치지 않는다\n"
      "   Chapter 7 real data: made by tools/ch07_data.py from the Fall 2025 Lab 2.2 csv files. Do not edit by hand */\n"
      "const CH07_DATA = " + json.dumps(out, separators=(",", ":")) + ";\n")
(ROOT / "assets/data/ch07_data.js").write_text(js, encoding="utf-8")
print(f"\nwrote assets/data/ch07_data.js ({len(js)/1024:.1f} kB)")

print("\n=== 4. 배경을 뺀 singles와 coincidence의 비 / coincidences vs background-subtracted singles ===")
b1, b2 = M[-1, 1], M[-1, 2]   # 25 mA (threshold 아래) 값을 배경으로 / the 25 mA (below threshold) values as background
for r in M[:-1]:
    print(f"I = {r[0]:.0f} mA: C/(R1−bg) = {r[3]/(r[1]-b1)*100:.2f}%, C/(R2−bg) = {r[3]/(r[2]-b2)*100:.2f}%")

print("\n=== 5. collinear Type I SPDC spectrum (BBO_index.m Sellmeier, L = 3 mm) ===")
def bbo(lam):
    no = math.sqrt(2.7359 + 0.01878 / (lam**2 - 0.01822) - 0.01354 * lam**2)
    ne = math.sqrt(2.3753 + 0.01224 / (lam**2 - 0.01667) - 0.01516 * lam**2)
    return no, ne
def ne_t(no, ne, th): return 1 / math.sqrt(math.cos(th)**2 / no**2 + math.sin(th)**2 / ne**2)
def thpm(lp):
    no1, _ = bbo(2 * lp); no2, ne2 = bbo(lp)
    return math.asin(math.sqrt((no1**-2 - no2**-2) / (ne2**-2 - no2**-2)))
def spdc(ls, lp, th, L=3.0):
    li = 1 / (1 / lp - 1 / ls)
    nop, nep = bbo(lp)
    dk = 2 * math.pi * 1e3 * (ne_t(nop, nep, th) / lp - bbo(ls)[0] / ls - bbo(li)[0] / li)   # rad/mm
    x = dk * L / 2
    return 1.0 if abs(x) < 1e-12 else (math.sin(x) / x)**2
def filt(l, c, fw):   # 평평한 윗면의 bandpass 모형 (super-Gaussian) / flat-top bandpass model (super-Gaussian)
    return math.exp(-((l - c) / (fw / 2))**8 * math.log(2))
lp = 0.405; th0 = thpm(lp)
ls = np.linspace(0.700, 0.950, 25001)
S0 = np.array([spdc(x, lp, th0) for x in ls])
half = ls[S0 >= 0.5]
print(f"θpm(collinear degenerate, 405) = {math.degrees(th0):.3f}°; spectrum FWHM at θpm: {(half.max()-half.min())*1e3:.1f} nm ({half.min()*1e3:.1f}–{half.max()*1e3:.1f})")
no810 = bbo(0.810)[0]
def counts(dth_int, lp=0.405, c=0.810, fw=0.010):
    th = th0 + math.radians(dth_int)
    sing = sum(spdc(x, lp, th) * filt(x, c, fw) for x in ls[::10])
    return sing
ref = counts(0)
for d in (-0.4, -0.2, -0.1, -0.05, 0, 0.05, 0.1, 0.2, 0.3, 0.4, 0.6):
    print(f"Δθ inside {d:+.2f}° (outside {d*no810:+.2f}°): singles through 810/10 filter {counts(d)/ref*100:.0f}%")
best = max((counts(d), d) for d in np.arange(-0.3, 0.6, 0.01))
print(f"best detuning inside {best[1]:+.2f}°, gain {best[0]/ref:.2f}×")
for lpp in (0.4015, 0.403):
    print(f"pump {lpp*1e3:.1f} nm: degenerate at {2*lpp*1e3:.1f} nm; θpm {math.degrees(thpm(lpp)):.3f}°")
# 필터 기울이기: λ(θ) = λ0 √(1 − (sin θ / n*)²), n* = 2.0 (가정)
# Filter tilt: λ(θ) = λ0 √(1 − (sin θ / n*)²), n* = 2.0 (assumed)
for t in (0, 5, 10, 15, 20):
    print(f"filter tilt {t}°: centre {810*math.sqrt(1-(math.sin(math.radians(t))/2.0)**2):.1f} nm")

print("\n=== 6. FBH800-10 필터 기울기 (수업 노트의 Thorlabs 그림을 눈으로 읽음) / FBH800-10 tilt (read by eye from the Thorlabs plot in the course notes) ===")
read_by_eye = {0: 802.0, 10: 798.5, 15: 794.5, 20: 789.0, 25: 781.0, 30: 773.0}
for nstar in (1.8, 1.9, 2.0):
    err = [abs(802 * math.sqrt(1 - (math.sin(math.radians(t)) / nstar)**2) - v) for t, v in read_by_eye.items()]
    print(f"n* = {nstar}: max |model − read| = {max(err):.1f} nm")

print("\n=== 7. 약한 laser 예시 값 (모의, Poisson) / attenuated-laser example values (simulated, Poisson) ===")
rng = np.random.default_rng(7)
for R in (100e3, 300e3, 600e3):
    r1, r2 = rng.poisson(R), rng.poisson(0.9 * R); c = rng.poisson(2e-9 * r1 * r2)
    print(f"R1 {r1}, R2 {r2}, C {c} | 2τR1R2 = {2e-9*r1*r2:.1f}, g = {c/(2e-9*r1*r2):.2f}")

print("\n=== 8. 두 필터 + 에너지 보존 (pump 405, 402) / two filters + energy conservation ===")
def T(l, c, fw=0.010): return 0.95 * filt(l, c, fw)
def cen(lam0, tilt, ns=1.9): return lam0 * math.sqrt(1 - (math.sin(math.radians(tilt)) / ns)**2)
def rates(lp, c1, c2):
    th = thpm(lp); xs = np.linspace(0.720, 0.920, 2001); dx = xs[1] - xs[0]
    S1 = S2 = C = 0.0
    for x in xs:
        s = spdc(x, lp, th); li = 1 / (1 / lp - 1 / x)
        S1 += s * T(x, c1) * dx; S2 += s * T(x, c2) * dx; C += s * T(x, c1) * T(li, c2) * dx
    return S1, S2, C
base = rates(0.405, 0.810, 0.810)
for lp, t1, t2 in ((0.405, 0, 0), (0.402, 0, 0), (0.402, 0, 13), (0.402, 13, 13), (0.4015, 0, 0)):
    r = rates(lp, cen(0.810, t1), cen(0.810, t2))
    print(f"pump {lp*1e3:.1f}, 810/10 tilts {t1}°, {t2}°: singles {r[0]/base[0]*100:.0f}%, {r[1]/base[1]*100:.0f}%, coincidences {r[2]/base[2]*100:.0f}%")

print("\n=== 9. 실제 약한 laser 기록 (MATLAB/Att_LSR.mat, 2025-12-04) / real attenuated-laser recording ===")
import sys as _sys
_sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import matv5
A = matv5.load(str(ROOT.parents[2] / "UMD/ENEE493 - Quantum/2026/2 SPDC/MATLAB/Att_LSR.mat"))["M"]
# 세기가 같은 구간 (R1이 3% 안) 을 묶고 첫 줄(바뀌는 중)은 뺀다 / group rows of equal intensity (R1 within 3%), dropping each group's first (transition) row
groups, cur = [], [A[0]]
for r in A[1:]:
    if abs(r[1] - cur[-1][1]) <= 0.03 * max(cur[-1][1], 1): cur.append(r)
    else: groups.append(cur); cur = [r]
groups.append(cur)
plats = []
for g in groups:
    g = np.array(g[1:] if len(g) > 3 else g)
    m = g[:, 1:].mean(0); plats.append(m)
    print(f"n={len(g)}: R1 {m[0]:.0f}, R2 {m[1]:.0f}, C {m[2]:.2f} | 2τR1R2 {2e-9*m[0]*m[1]:.2f} | g2 {m[2]/(2e-9*m[0]*m[1]) if m[0] > 5000 else float('nan'):.2f}")
