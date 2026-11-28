# 10장 Entanglement: 2025-10-24 편광 상관 data(ENEE493_Lab_2p4.m, scan1.mat)와 2025년 12월 D-D/A-D scan(S8.mat)으로 숫자를 확인하고 assets/data/ch10_data.js를 만든다
# Chapter 10 Entanglement: check the numbers with the 2025-10-24 polarization-correlation data (ENEE493_Lab_2p4.m, scan1.mat) and the December 2025 D-D/A-D scans (S8.mat), and write assets/data/ch10_data.js
# 실행 / run: python3 tools/ch10_data.py
import json, math, pathlib, sys
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import matv5

ROOT = pathlib.Path(__file__).resolve().parent.parent
MAT = ROOT.parents[2] / "UMD/ENEE493 - Quantum/2026/2 SPDC/MATLAB"

print("=== 1. 최적 CHSH 각 / optimal CHSH angles ===")
# 수업 slide의 CHSH 조합: S = E(θ,φ) + E(θ,φ') + E(θ',φ) − E(θ',φ')  (slide 17: XY + XY' + X'Y − X'Y')
# CHSH combination of the course slides: S = E(θ,φ) + E(θ,φ') + E(θ',φ) − E(θ',φ')
E = lambda a, b: -math.cos(2 * math.radians(a - b))   # ψ⁻의 상관 / correlation for ψ⁻
Sf = lambda t, t2, f, f2: abs(E(t, f) + E(t, f2) + E(t2, f) - E(t2, f2))
best = (0, None)
for t2 in np.arange(0, 180, 2.5):
    for f in np.arange(-90, 90, 2.5):
        for f2 in np.arange(-90, 90, 2.5):
            v = Sf(0, t2, f, f2)
            if v > best[0] + 1e-12: best = (v, (0, t2, f, f2))
print(f"max S = {best[0]:.4f} at θ, θ', φ, φ' = {best[1]} (2√2 = {2*math.sqrt(2):.4f})")
print(f"course angles θ=0, θ'=45, φ=22.5, φ'=−22.5: S = {Sf(0, 45, 22.5, -22.5):.4f}")
for V in (1, 0.787, 0.724):
    print(f"with visibility V in every basis: S = 2√2 V = {2*math.sqrt(2)*V:.3f}")
print(f"S > 2 needs V0 + V45 > √2 = {math.sqrt(2):.3f}; with V0 = 1: V45 > {math.sqrt(2)-1:.3f}")

print("\n=== 2. 2025-10-24 편광 상관 (ENEE493_Lab_2p4.m) / polarization correlation ===")
wp1a = [-22.5, -12, 0, 12, 23, 35, 45]; dataa = [420, 350, 220, 100, 50, 110, 225]   # θ = 45°
wp1b = [0, 12, 23, 35, 45, 57, 69]; datab = [0, 75, 250, 400, 480, 400, 210]        # θ = 0°
phia = [2 * w for w in wp1a]; phib = [2 * w for w in wp1b]
print("θ = 0: φ =", phib, "C =", datab)
print("θ = 45: φ =", phia, "C =", dataa)
V0 = (max(datab) - min(datab)) / (max(datab) + min(datab)); V45 = (max(dataa) - min(dataa)) / (max(dataa) + min(dataa))
print(f"V(H/V basis) = ({max(datab)} − {min(datab)})/({max(datab)} + {min(datab)}) = {V0:.3f}; V(D/A basis) = ({max(dataa)} − {min(dataa)})/({max(dataa)} + {min(dataa)}) = {V45:.3f}")
# 최소 제곱 맞춤: C = A/2 (1 − V cos 2(φ − φ0)) for θ = 0 (φ0 = 0) and θ = 45 (φ0 = 45)
def fitV(phi, C, phi0):
    best = None
    for A in np.linspace(300, 700, 401):
        for V in np.linspace(0.3, 1.05, 301):
            r = sum((A / 2 * (1 - V * math.cos(2 * math.radians(p - phi0))) - c) ** 2 for p, c in zip(phi, C))
            if best is None or r < best[0]: best = (r, A, V)
    return best[1], best[2]
A0, V0f = fitV(phib, datab, 0); A45, V45f = fitV(phia, dataa, 45)
print(f"fit θ = 0: A = {A0:.0f}, V = {V0f:.3f}; θ = 45: A = {A45:.0f}, V = {V45f:.3f} (course m-file used 480 and V = 0.8)")
for v0, v45, tag in ((V0, V45, "max/min"), (V0f, V45f, "fit"), (1.0, 0.724, "scan1.mat V")):
    print(f"S = √2 (V0 + V45) = √2 ({v0:.3f} + {v45:.3f}) = {math.sqrt(2)*(v0+v45):.3f}  [{tag}]")
sc = matv5.load(str(MAT / "scan1.mat"))
print(f"scan1.mat: S = {sc['S'].item():.4f}, V = {sc['V'].item():.4f}, A0 = {sc['A0'].item():.0f}, A1 = {sc['A1'].item():.0f} → (A0 − A1)/(A0 + A1) = {(sc['A0'].item()-sc['A1'].item())/(sc['A0'].item()+sc['A1'].item()):.4f}")

print("\n=== 3. 2025년 12월 delay scan: D-D dip, A-D 봉우리 / December 2025 delay scans ===")
m = matv5.load(str(MAT / "S8.mat"))
def clean(a):
    a = a[~np.isnan(a).any(1)]; keep = [0]
    for i in range(1, len(a)):
        if a[i, 0] == a[keep[-1], 0] + 1 and a[i, 3] > 0: keep.append(i)
        else: break
    a = a[keep]; ok = (a[:, 1] < 1.5 * np.median(a[:, 1])) & (a[:, 2] < 1.5 * np.median(a[:, 2])); return a[ok]
S = {k: clean(m[k]) for k in ("S2", "S3", "S4", "S6", "S7", "S8")}
def fit(x, y):
    best = None
    for x0 in np.linspace(x.min(), x.max(), 300):
        for w in np.linspace(5, 50, 181):
            g = np.exp(-4 * math.log(2) * (x - x0) ** 2 / w ** 2); A = np.c_[np.ones_like(x), g]
            coef, *_ = np.linalg.lstsq(A, y, rcond=None); r = ((A @ coef - y) ** 2).sum()
            if best is None or r < best[0]: best = (r, x0, w, coef[0], coef[1])
    return dict(x0=best[1], w=best[2], B=best[3], amp=best[4])
F = {}
for k in S:
    a = S[k]; F[k] = fit(2 * a[:, 0], a[:, 3]); f = F[k]
    print(f"{k}: B {f['B']:.0f}, centre {f['B']+f['amp']:.0f} ({(f['amp']/f['B'])*100:+.1f}%), x0 {f['x0']:.1f} µm, FWHM {f['w']:.1f} µm")
for dd, ad, hom in (("S3", "S4", "S2"), ("S7", "S8", "S6")):
    cDD = F[dd]["B"] + F[dd]["amp"]; cAD = F[ad]["B"] + F[ad]["amp"]
    print(f"{dd}/{ad} at the dip centre: D-D {cDD:.0f}, A-D {cAD:.0f} → V(D/A) = {(cAD-cDD)/(cAD+cDD):.3f}; far from the dip: D-D {F[dd]['B']:.0f}, A-D {F[ad]['B']:.0f} → V = {(F[ad]['B']-F[dd]['B'])/(F[ad]['B']+F[dd]['B']):.3f}")
    print(f"    HOM {hom} far {F[hom]['B']:.0f} → /4 = {F[hom]['B']/4:.0f} (slide 22: diagonal polarizers cut the rate by 4)")

out = {"oct24": {"phiA": phia, "Ca": dataa, "phiB": phib, "Cb": datab, "V0": V0, "V45": V45, "V0fit": V0f, "V45fit": V45f, "A0": A0, "A45": A45},
       "scan1": {"S": sc["S"].item(), "V": sc["V"].item(), "A0": sc["A0"].item(), "A1": sc["A1"].item()},
       "dec": {k: S[k][:, :4].astype(int).tolist() for k in S}, "fits": {k: {kk: round(float(v), 3) for kk, v in F[k].items()} for k in F}}
js = ("/* 10장 실제 data: tools/ch10_data.py가 만든다. 손으로 고치지 않는다\n   Chapter 10 real data: made by tools/ch10_data.py. Do not edit by hand */\n"
      "const CH10_DATA = " + json.dumps(out, separators=(",", ":")) + ";\n")
(ROOT / "assets/data/ch10_data.js").write_text(js, encoding="utf-8")
print(f"wrote assets/data/ch10_data.js ({len(js)/1024:.1f} kB)")
