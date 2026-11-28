# 13장 NV Diamond: 2025-10-22 수업 ODMR scan을 NV 네 방향 spin 모형으로 맞추고 assets/data/ch13_data.js를 만든다
# Chapter 13 NV Diamond: fit the 2025-10-22 class ODMR scans with the four-orientation NV spin model and write assets/data/ch13_data.js
# 실행 / run: python3 -W ignore tools/ch13_data.py   (numpy만 쓴다 / numpy only)
import csv, json, math, pathlib
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
C = ROOT.parents[2] / "UMD/ENEE493 - Quantum/Student-report/ENEE493 - Quantum Hardware lab/Module 4/csv"
M26 = ROOT.parent.parent / "Programming/02-UMD/ENEE493/NVD/NVD_measure-1/NVD_measure/measurements"
G, D0, E0 = 28.024, 2870.55, 2.50        # MHz/mT, zero-field splitting D, strain E (MHz): 아래 0 A scan 맞춤 값 / from the 0 A fit below

# NV 네 축: NV1 = z = [111] (laser 축이라고 가정), 나머지는 109.47° / four NV axes: NV1 = z = [111] (assumed along the laser), the others at 109.47°
N = np.array([[0, 0, 1], [2 * math.sqrt(2) / 3, 0, -1 / 3], [-math.sqrt(2) / 3, math.sqrt(2 / 3), -1 / 3], [-math.sqrt(2) / 3, -math.sqrt(2 / 3), -1 / 3]])

def freqs(B, th, ph, D=D0, E=E0):
    # H/h = D Sz² + E(Sx² − Sy²) + γ(Bz Sz + B⊥ Sx), 기저 |+1⟩,|0⟩,|−1⟩; 축마다 3×3 고유값 / basis |+1>,|0>,|-1>; 3x3 eigenvalues per axis
    B, th, ph = np.broadcast_arrays(np.asarray(B, float), np.radians(th), np.radians(ph))
    b = np.stack([np.sin(th) * np.cos(ph), np.sin(th) * np.sin(ph), np.cos(th)], -1)
    pz = b @ N.T
    Bz = B[..., None] * pz; Bp = B[..., None] * np.sqrt(np.clip(1 - pz ** 2, 0, None))
    H = np.zeros(Bz.shape + (3, 3)); r = G * Bp / math.sqrt(2)
    H[..., 0, 0] = D + G * Bz; H[..., 2, 2] = D - G * Bz; H[..., 0, 1] = H[..., 1, 0] = r; H[..., 1, 2] = H[..., 2, 1] = r; H[..., 0, 2] = H[..., 2, 0] = E
    ev = np.linalg.eigvalsh(H)
    return np.concatenate([ev[..., 1] - ev[..., 0], ev[..., 2] - ev[..., 0]], -1)   # (…, 8): 낮은 4개, 높은 4개 / 4 lower, 4 upper

def famL(f, fr, w):
    L = 1 / (1 + ((f[None, :, None] - fr[:, None, :]) / (w / 2)) ** 2)
    return L[..., :4] + L[..., 4:]

def fit(f, y, Bs, ths, phs, ws):
    # 방향마다 깊이(a_i ≥ 0)를 따로 두는 최소 제곱 / least squares with a separate depth a_i ≥ 0 per orientation
    g = 1 - y; best = (np.inf,)
    BB, TT, PP = [a.ravel() for a in np.meshgrid(Bs, ths, phs, indexing="ij")]
    for w in ws:
        for k in range(0, len(BB), 2000):
            fr = freqs(BB[k:k + 2000], TT[k:k + 2000], PP[k:k + 2000]); L = famL(f, fr, w)
            A = np.einsum("nfi,nfj->nij", L, L) + 1e-6 * np.eye(4); bb = np.einsum("nfi,f->ni", L, g)
            a = np.clip(np.linalg.solve(A, bb[..., None])[..., 0], 0, None)
            r = ((g[None] - np.einsum("nfi,ni->nf", L, a)) ** 2).sum(1); i = int(np.nanargmin(r))
            if r[i] < best[0]: best = (r[i], BB[k + i], TT[k + i], PP[k + i], w, a[i])
    return best

# 고른 scan: 파일 이름의 L/T는 바뀌어 있다 (report: "We had our axes mistaken") → 맞춤이 보여 준 실제 coil로 이름 붙임
# chosen scans: L/T in the file names are swapped (report: "We had our axes mistaken") → labelled by the coil the fit shows
SC = [("z", "-A_-_0deg_20251022_142231", "0 A", 0, "none"),
      ("a1", "0.25A_T_0deg_20251022_153819", "axial 0.25 A", 0.25, "axial"), ("a2", "0.5A_T_0deg_20251022_153944", "axial 0.5 A", 0.5, "axial"),
      ("a3", "1A_T_0deg_20251022_154423", "axial 1 A", 1.0, "axial"),
      ("t1", "0.5A_L_-deg_20251022_144920", "transverse 0.5 A", 0.5, "transverse"), ("t2", "1A_L_30deg_20251022_151634", "transverse 1 A, 30°", 1.0, "transverse"),
      ("t3", "1A_L_90deg_20251022_152644", "transverse 1 A, 90°", 1.0, "transverse"), ("t4", "1.5A_L_-deg_20251022_150217", "transverse 1.5 A", 1.5, "transverse")]
scans = []
for key, fn, lab, I, coil in SC:
    d = np.loadtxt(C / (fn + ".csv"), delimiter=","); f = d[:, 0] / 1e3; raw = d[:, 1]; base = np.percentile(raw, 90); y = raw / base
    noise = float(np.std(np.diff(raw)) / math.sqrt(2) / base)
    if key == "z":
        # 0 A: 두 Lorentzian (D ± E) / two Lorentzians (D ± E)
        best = None
        for Dc in np.arange(2868, 2873.01, 0.05):
            for E in np.arange(0.5, 3.01, 0.05):
                for w in np.arange(2, 6.01, 0.25):
                    L = 1 / (1 + ((f - (Dc - E)) / (w / 2)) ** 2) + 1 / (1 + ((f - (Dc + E)) / (w / 2)) ** 2)
                    a = max(0, L @ (1 - y) / (L @ L)); r = ((1 - y - a * L) ** 2).sum()
                    if best is None or r < best[0]: best = (r, Dc, E, w, a)
        R2 = 1 - best[0] / (((1 - y) - (1 - y).mean()) ** 2).sum()
        ft = {"D": round(best[1], 2), "E": round(best[2], 2), "w": best[3], "a": round(best[4], 4), "R2": round(R2, 3)}
        print(f"{lab}: D {best[1]:.2f} MHz, E {best[2]:.2f} MHz (lines {best[1]-best[2]:.1f}, {best[1]+best[2]:.1f}), FWHM {best[3]:.2f} MHz, depth {100*best[4]:.2f}%, R² {R2:.3f}, noise {1e2*noise:.3f}% of baseline")
    else:
        if key in ("a2", "a3"):
            # 같은 axial coil → 방향은 0.25 A 맞춤과 같게 두고 |B|만 맞춘다 / same axial coil → keep the 0.25 A direction, fit |B| only
            b = fit(f, y, np.arange(0, 4.6, 0.02), np.array([adir[0]]), np.array([adir[1]]), (4, 5, 6, 7, 8))
        else:
            b = fit(f, y, np.arange(0, 4.51, 0.1), np.arange(0, 91, 3), np.arange(0, 61, 3), (4, 6, 8))
            b = fit(f, y, np.arange(max(0, b[1] - 0.15), b[1] + 0.151, 0.02), np.arange(max(0, b[2] - 4), min(90, b[2] + 4) + 0.1, 0.5),
                    np.arange(max(0, b[3] - 4), min(60, b[3] + 4) + 0.1, 0.5), (b[4] - 1, b[4], b[4] + 1))
            if key == "a1": adir = (b[2], b[3])
        R2 = 1 - b[0] / (((1 - y) - (1 - y).mean()) ** 2).sum()
        bv = np.array([math.sin(math.radians(b[2])) * math.cos(math.radians(b[3])), math.sin(math.radians(b[2])) * math.sin(math.radians(b[3])), math.cos(math.radians(b[2]))])
        ang = sorted(round(math.degrees(math.acos(min(1, abs(float(bv @ n))))), 1) for n in N)
        ft = {"B": round(b[1], 3), "th": float(b[2]), "ph": float(b[3]), "w": float(b[4]), "fixed": key in ("a2", "a3"), "a": [round(float(x), 5) for x in b[5]], "R2": round(R2, 3), "ang": ang}
        print(f"{lab}: |B| {b[1]:.2f} mT, θ {b[2]:.1f}°, φ {b[3]:.1f}°, FWHM {b[4]} MHz, R² {R2:.2f}, angles to the 4 NV axes {ang}, |B|/I = {b[1]/I:.2f} mT/A")
    scans.append({"k": key, "file": fn, "lab": lab, "I": I, "coil": coil, "f0": round(float(f[0]), 2), "df": round(float(f[1] - f[0]), 3),
                  "y": [round(float(v), 5) for v in y], "noise": round(noise, 6), "fit": ft})

print("\n=== coil 공식 / coil formula: B = μ0 n I a²/2 ∫ dx/[(r−x)²+a²]^{3/2} ===")
mu0 = 4e-7 * math.pi
def solenoid(turns, a, length, r):
    n = turns / length; l = length / 2
    return mu0 * n / 2 * ((r + l) / math.hypot(r + l, a) - (r - l) / math.hypot(r - l, a))   # T/A
ax1, ax2 = solenoid(100, 12e-3, 12e-3, 0), solenoid(92, 12e-3, 12e-3, 0)
tr1, tr6 = solenoid(150, 8e-3, 15e-3, 13.75e-3), solenoid(150, 8e-3, 15e-3, 6e-3)
print(f"axial coil, setup 1 (100 turns): {1e3*ax1:.3f} mT/A (pdf 4.683); setup 2 (92 turns): {1e3*ax2:.3f} (pdf 4.308)")
print(f"one transverse coil at 13.75 mm: {1e3*tr1:.3f} mT/A (pdf 2.013), pair {2e3*tr1:.3f} (pdf 4.026); at 6 mm (setup 2 list): one {1e3*tr6:.3f}, pair {2e3*tr6:.3f}")
for co in ("axial", "transverse"):
    pts = [(s["I"], s["fit"]["B"]) for s in scans if s["coil"] == co]
    I = np.array([p[0] for p in pts]); B = np.array([p[1] for p in pts]); k = float(I @ B / (I @ I))
    print(f"{co}: fitted |B| vs I {pts} → slope through 0: {k:.2f} mT/A")

print("\n=== 감도 어림 / sensitivity estimate ===")
z = scans[0]["fit"]; sig = scans[0]["noise"]; C0 = z["a"]; w = z["w"]
slope = 1.299 * C0 / w                                        # 최대 기울기 / max slope of a Lorentzian dip (per MHz)
print(f"0 A scan: depth {100*C0:.2f}%, FWHM {w} MHz, point noise {100*sig:.3f}% → δf = σ/slope = {sig/slope*1e3:.0f} kHz → δB = {sig/slope/G*1e3:.1f} µT per point")

# 2026-08-14 자동 측정 (high sensitivity, 3 dBm) / 2026-08-14 automated sweep
hs = None
p = M26 / "20260814_162440_high_sensitivity_3dbm_software_v0_4_processed.csv"
if p.exists():
    rows = list(csv.DictReader(open(p)))
    fz = np.array([float(r["frequency_hz"]) / 1e6 for r in rows]); pl = np.array([float(r["pl_mean_v"]) for r in rows]); y = pl / np.percentile(pl, 95)
    i = int(np.argmin(y)); print(f"2026-08-14 high-sensitivity sweep: {len(fz)} points {fz[0]:.0f}–{fz[-1]:.0f} MHz, min at {fz[i]:.0f} MHz, depth {100*(1-y[i]):.2f}%")
    hs = {"f0": float(fz[0]), "df": float(fz[1] - fz[0]), "y": [round(float(v), 5) for v in y]}

out = {"G": G, "D": D0, "E": E0, "scans": scans, "coil": {"ax1": 1e3 * ax1, "ax2": 1e3 * ax2, "tr1": 1e3 * tr1, "tr2": 2e3 * tr1, "tr6": 2e3 * tr6}, "hs": hs}
js = ("/* 13장 실제 data: tools/ch13_data.py가 만든다. 손으로 고치지 않는다\n   Chapter 13 real data: made by tools/ch13_data.py. Do not edit by hand */\n"
      "const CH13_DATA = " + json.dumps(out, separators=(",", ":")) + ";\n")
(ROOT / "assets/data/ch13_data.js").write_text(js, encoding="utf-8")
print(f"wrote assets/data/ch13_data.js ({len(js)/1024:.1f} kB)")
