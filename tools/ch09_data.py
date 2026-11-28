# 9장 HOM - II: 2025년 12월 HOM scan(MATLAB/S8.mat)을 읽어 dip을 맞추고 assets/data/ch09_data.js를 만든다
# Chapter 9 HOM - II: read the December 2025 HOM scans (MATLAB/S8.mat), fit the dips, and write assets/data/ch09_data.js
# 실행 / run: python3 tools/ch09_data.py
import json, math, pathlib, sys
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import matv5

ROOT = pathlib.Path(__file__).resolve().parent.parent
MAT = ROOT.parents[2] / "UMD/ENEE493 - Quantum/2026/2 SPDC/MATLAB"
m = matv5.load(str(MAT / "S8.mat"))   # S1–S8 모두 들어 있다 (2026-01-04 저장) / holds S1–S8 (saved 2026-01-04)

# 열: step, Ch1, Ch2, CC. step 하나 = stage 2 µm (EP_Dec1_2025_data.m이 2*step을 µm로 그린다)
# Columns: step, Ch1, Ch2, CC. One step = 2 µm of stage (EP_Dec1_2025_data.m plots 2*step as micrometres)
def clean(a):
    a = a[~np.isnan(a).any(1)]
    keep = [0]
    for i in range(1, len(a)):                       # step이 1씩 늘어나는 앞부분만 / keep the leading run where step increases by 1
        if a[i, 0] == a[keep[-1], 0] + 1 and a[i, 3] > 0: keep.append(i)
        else: break
    a = a[keep]
    # singles가 중앙값의 1.5배를 넘는 줄(기록 끝의 튐)은 뺀다 / drop rows whose singles exceed 1.5 × median (spikes at the end of a record)
    ok = (a[:, 1] < 1.5 * np.median(a[:, 1])) & (a[:, 2] < 1.5 * np.median(a[:, 2]))
    return a[ok]

S = {k: clean(m[k]) for k in ("S1", "S2", "S5", "S6", "S3", "S4", "S7", "S8")}

# 가우스 dip 맞추기: C = B (1 − V exp(−4 ln2 (x − x0)² / w²)), 격자 탐색 + B와 BV는 선형 최소제곱
# Gaussian dip fit: C = B (1 − V exp(−4 ln2 (x − x0)²/w²)); grid search over x0, w with B and B·V by linear least squares
def fit(x, y):
    best = None
    for x0 in np.linspace(x.min(), x.max(), 400):
        for w in np.linspace(2, 60, 300):
            g = np.exp(-4 * math.log(2) * (x - x0) ** 2 / w ** 2)
            A = np.c_[np.ones_like(x), -g]
            coef, *_ = np.linalg.lstsq(A, y, rcond=None)
            r = ((A @ coef - y) ** 2).sum()
            if best is None or r < best[0]: best = (r, x0, w, coef[0], coef[1] / coef[0])
    return dict(x0=best[1], w=best[2], B=best[3], V=best[4])

print("=== HOM scans, December 2025 (stage x = 2 µm × step) ===")
F = {}
for k in ("S1", "S2", "S5", "S6", "S3", "S7", "S4", "S8"):
    a = S[k]; x = 2 * a[:, 0]; y = a[:, 3]
    f = fit(x, y); F[k] = f
    r1, r2 = a[:, 1].mean(), a[:, 2].mean()
    print(f"{k}: n={len(a)}, x 0–{x.max():.0f} µm | R1 {r1:.0f} R2 {r2:.0f} | fit B {f['B']:.0f}, V {f['V']*100:.1f}%, x0 {f['x0']:.1f} µm, FWHM {f['w']:.1f} µm (stage) | raw min {y.min():.0f}")
    print(f"    accidentals if dwell = 1 s: 2τR1R2 = {2e-9*r1*r2:.0f} per sample; corrected V = {(f['V']*f['B'])/(f['B']-2e-9*r1*r2)*100:.1f}%")

c = 2.99792458e8
for k in ("S1", "S6"):
    w = F[k]["w"] * 1e-6
    print(f"{k}: FWHM {F[k]['w']:.1f} µm stage → path {2*F[k]['w']:.1f} µm (if path = 2 × stage) → {2*w/c*1e15:.0f} fs")
for bw in (10, 20):
    lc = 0.810 ** 2 / (bw * 1e-3)
    print(f"20 nm filter check: λ²/Δλ for Δλ = {bw} nm = {lc:.1f} µm = {lc*1e-6/c*1e15:.0f} fs")
# 고전 상한 / classical bound
for r in (1, 0.5, 0.25):
    print(f"classical, I2/I1 = {r}: V = 2 I1 I2/(I1 + I2)² = {2*r/(1+r)**2*100:.1f}%")
for R in (0.5, 0.45, 0.4):
    T = 1 - R
    print(f"BS R = {R}: identical P11 = (T − R)² = {(T-R)**2:.3f}, distinguishable P11 = T² + R² = {T*T+R*R:.3f}, V = {1-(T-R)**2/(T*T+R*R):.3f}")

out = {"source": "MATLAB/S8.mat (EP_Dec1_2025_data.m), December 2025; columns step, Ch1, Ch2, CC; x = 2 µm per step",
       "scans": {k: S[k][:, :4].astype(int).tolist() for k in S}, "fits": {k: {kk: round(float(v), 4) for kk, v in F[k].items()} for k in F}}
js = ("/* 9장 실제 data: tools/ch09_data.py가 MATLAB/S8.mat에서 만든다. 손으로 고치지 않는다\n"
      "   Chapter 9 real data: made by tools/ch09_data.py from MATLAB/S8.mat. Do not edit by hand */\n"
      "const CH09_DATA = " + json.dumps(out, separators=(",", ":")) + ";\n")
(ROOT / "assets/data/ch09_data.js").write_text(js, encoding="utf-8")
print(f"wrote assets/data/ch09_data.js ({len(js)/1024:.1f} kB)")

print("\n=== HOM dip 폭 이론 (가우스 spectrum) / dip width theory (Gaussian spectrum) ===")
# C(τ) ∝ 1 − ∫ S(Ω) cos(2Ωτ) dΩ / ∫ S(Ω) dΩ  (signal +Ω, idler −Ω)
for dl in (20, 14.4, 10, 7.2):
    dnu = c * dl * 1e-9 / (810e-9) ** 2
    nu = np.linspace(-3 * dnu, 3 * dnu, 4001); Sn = np.exp(-4 * math.log(2) * nu ** 2 / dnu ** 2)
    taus = np.linspace(0, 400e-15, 2001)
    dip = np.array([np.trapezoid(Sn * np.cos(2 * 2 * math.pi * nu * t), nu) for t in taus]) / np.trapezoid(Sn, nu)
    t_half = taus[np.argmin(abs(dip - 0.5))]
    print(f"Δλ = {dl} nm (Δν = {dnu/1e12:.2f} THz): dip FWHM = {2*t_half*1e15:.0f} fs (0.441/Δν = {0.441/dnu*1e15:.0f} fs) = {2*t_half*c*1e6:.1f} µm of path")
