# 14장 VNA: 2025-12-03 수업 3D cavity S-parameter를 복소 Lorentzian으로 맞추고 assets/data/ch14_data.js를 만든다
# Chapter 14 VNA: fit the 2025-12-03 class 3D-cavity S-parameters with a complex Lorentzian and write assets/data/ch14_data.js
# 실행 / run: python3 tools/ch14_data.py
import csv, json, math, pathlib
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
DD = ROOT.parents[2] / "UMD/ENEE493 - Quantum/Student-report/ENEE493 - Quantum Hardware lab/Module 6/Data"

def load(name):
    d = DD / name; f = next(d.glob("*sparams.csv"))
    rows = list(csv.DictReader(open(f)))
    g = lambda k: np.array([float(r[k]) for r in rows])
    return {k: g(k) for k in rows[0].keys()}

def cplx(db, deg):
    return 10 ** (db / 20) * np.exp(1j * np.radians(deg))

def fit(fr, s, span=4.0):
    # S21 = c / (1 + 2iQ(f − f0)/f0) × exp(−2πi f τ): τ는 남은 전기 지연 / τ = residual electrical delay; c complex (linear)
    # 창은 |S21| 반값 폭으로 정한 봉우리 ± span·FWHM로 고정 / fixed window: peak ± span × FWHM from |S21|
    a = abs(s); i0 = int(np.argmax(a)); h = a[i0] / math.sqrt(2); lo = i0; hi = i0
    while lo > 0 and a[lo] > h: lo -= 1
    while hi < len(a) - 1 and a[hi] > h: hi += 1
    fw = max(fr[hi] - fr[lo], 2.0); m = abs(fr - fr[i0]) < span * fw; f = fr[m]; z0 = s[m]
    def scan(taus, f0s, Qs):
        best = None
        for tau in taus:
            z = z0 * np.exp(2j * np.pi * f * 1e-3 * tau)
            G = 1 / (1 + 2j * Qs[None, :, None] * (f[None, None, :] - f0s[:, None, None]) / f0s[:, None, None])
            c = (G.conj() * z).sum(-1) / (abs(G) ** 2).sum(-1)
            r = (abs(z[None, None, :] - c[..., None] * G) ** 2).sum(-1) / (abs(z) ** 2).sum()
            k = np.unravel_index(np.argmin(r), r.shape)
            if best is None or r[k] < best[0]: best = (float(r[k]), float(f0s[k[0]]), float(Qs[k[1]]), complex(c[k]), float(tau))
        return best
    Q0 = fr[i0] / fw
    r, f0, Q, c, tau = scan(np.arange(-1.0, 1.01, 0.05), np.arange(fr[i0] - 3, fr[i0] + 3.01, 0.1), np.geomspace(Q0 / 2, Q0 * 2, 80))
    r, f0, Q, c, tau = scan(np.arange(tau - 0.05, tau + 0.051, 0.005), np.arange(f0 - 0.15, f0 + 0.151, 0.005), np.linspace(Q * 0.97, Q * 1.03, 61))
    return {"f0": round(f0, 3), "Q": round(Q, 1), "A": round(abs(c), 4), "ph": round(float(np.degrees(np.angle(c))), 2), "tau": round(tau, 3), "res": round(r, 5)}

SC = [("open", "NoScrewsNarrow_3700.0_4300.0", "no-screw cavity, empty", "none", 0),
      ("cov", "NoScrewsNarrowCovered_3700.0_4300.0", "no-screw cavity, covered", "cover", 0),
      ("pet", "NoScrewPETPlastic_3700.0_4300.0", "no-screw cavity + PET 0.2 mm", "PET", 0),
      ("r1", "NoScrewsRod1_3700.0_4300.0", "no-screw + rod 1 (PLA)", "PLA", 1), ("r2", "NoScrewsRod2_3700.0_4300.0", "no-screw + rod 2 (PLA)", "PLA", 2),
      ("r3", "NoScrewsRod3_3700.0_4300.0", "no-screw + rod 3 (PLA)", "PLA", 3), ("r4", "NoScrewsRod4_3700.0_4300.0", "no-screw + rod 4 (PLA)", "PLA", 4),
      ("r5", "NoScrewsRod5_3700.0_4300.0", "no-screw + rod 5 (PLA)", "PLA", 5), ("r6", "NoScrewsRod6ABS_3700.0_4300.0", "no-screw + rod 6 (ABS)", "ABS", 6),
      ("sout", "ScrewOut_3700.0_4300.0", "screw cavity, screw out", "screw out", 0), ("shalf", "ScrewHalfway_3700.0_4300.0", "screw cavity, screw halfway", "screw half", 0),
      ("sin", "Screw_3700.0_4300.0", "screw cavity, screw in", "screw in", 0), ("spet", "ScrewPETPlastic_3700.0_4300.0", "screw cavity + PET", "PET", 0),
      ("s1", "ScrewRod1_3700.0_4300.0", "screw cavity + rod 1", "PLA", 1), ("s2", "ScrewRod2_3700.0_4300.0", "screw cavity + rod 2", "PLA", 2),
      ("s3", "ScrewRod3_3700.0_4300.0", "screw cavity + rod 3", "PLA", 3), ("s4", "ScrewRod4_3700.0_4300.0", "screw cavity + rod 4", "PLA", 4),
      ("s5", "ScrewRod5V2_3700.0_4300.0", "screw cavity + rod 5", "PLA", 5)]
out = {"scans": []}
for key, fn, lab, kind, rod in SC:
    d = load(fn); fr = d["Frequency (MHz)"]; s21 = cplx(d["S21_Mag_dB"], d["S21_Phase_deg"])
    ft = fit(fr, s21)
    # 공명에서 |S11|, |S22|, |S21|로 κ1, κ2, κi를 나눈다 (κ 합 = 1): |1 − 2κ1| = |S11|, |1 − 2κ2| = |S22|, 2√(κ1κ2) = |S21|
    # split κ1, κ2, κi with |S11|, |S22|, |S21| at resonance (total κ = 1)
    i = int(np.argmin(abs(fr - ft["f0"]))); av = lambda k: float(np.mean(10 ** (d[k][i - 1:i + 2] / 20)))
    s11, s22, s21m = av("S11_Mag_dB"), av("S22_Mag_dB"), av("S21_Mag_dB"); best = None
    for k1 in (0.5 * (1 - s11), 0.5 * (1 + s11)):
        for k2 in (0.5 * (1 - s22), 0.5 * (1 + s22)):
            ki = 1 - k1 - k2
            if ki < 0: continue
            err = abs(2 * math.sqrt(k1 * k2) - s21m)
            if best is None or err < best[0]: best = (err, k1, k2, ki)
    _, k1, k2, ki = best; Q = ft["Q"]
    ft.update({"s11": round(s11, 4), "s22": round(s22, 4), "k1": round(k1, 4), "k2": round(k2, 4), "ki": round(ki, 4), "Qi": round(Q / ki), "Qe1": round(Q / k1), "Qe2": round(Q / k2), "chk": round(best[0], 4)})
    print(f"{lab:34s} f0 {ft['f0']:8.2f} MHz  Q_L {Q:6.1f}  |S21| {ft['A']:.3f} |S11| {s11:.3f} |S22| {s22:.3f}  τ {ft['tau']:+.2f} ns  resid {ft['res']:.4f}  → κ1 {k1:.2f} κ2 {k2:.2f} κi {ki:.2f}: Q_i {Q/ki:5.0f}, Q_e1 {Q/k1:5.0f}, Q_e2 {Q/k2:5.0f} (check {best[0]:.3f})")
    e = {"k": key, "file": fn, "lab": lab, "kind": kind, "rod": rod, "fit": ft}
    if key in ("open", "sout", "sin", "r2", "r6", "pet", "s4", "shalf", "r1", "r3", "r4", "r5", "s5"):
        st = 1 if key in ("sout", "sin", "shalf", "s4", "s5") else 2      # 좁은 공명은 모든 점 / every point for the narrow resonances
        e["db"] = [round(float(v), 3) for v in d["S21_Mag_dB"][::st]]; e["deg"] = [round(float(v), 2) for v in d["S21_Phase_deg"][::st]]
        e["f0s"] = float(fr[0]); e["dfs"] = float(fr[st] - fr[0])
    if key in ("open", "sout"):
        st = 2 if key == "open" else 1
        e["s11"] = [round(float(v), 3) for v in d["S11_Mag_dB"][::st]]; e["s22"] = [round(float(v), 3) for v in d["S22_Mag_dB"][::st]]
    if key == "open":
        # S12 (보정 전후)는 reciprocity 비교용 (5절 그림의 S12 button, 2026-12-09)
        # S12 raw and calibrated for the reciprocity comparison (S12 button of the §5 figure, 2026-12-09)
        for k, kk in (("S11_Mag_dB", "s11db"), ("S11_Phase_deg", "s11deg"), ("S21_Mag_uncal_dB", "udb"), ("S21_Phase_uncal_deg", "udeg"), ("S11_Mag_uncal_dB", "us11db"), ("S11_Phase_uncal_deg", "us11deg"),
                      ("S12_Mag_dB", "s12db"), ("S12_Phase_deg", "s12deg"), ("S12_Mag_uncal_dB", "us12db"), ("S12_Phase_uncal_deg", "us12deg")):
            e[kk] = [round(float(v), 3) for v in d[k][::2]]
    out["scans"].append(e)

w = load("NoScrews_1000.0_6000.0")
out["wide"] = {"f0": float(w["Frequency (MHz)"][0]), "df": float(w["Frequency (MHz)"][1] - w["Frequency (MHz)"][0]),
               "s21": [round(float(v), 2) for v in w["S21_Mag_dB"]], "s11": [round(float(v), 2) for v in w["S11_Mag_dB"]], "u21": [round(float(v), 2) for v in w["S21_Mag_uncal_dB"]]}
i = int(np.argmax(w["S21_Mag_dB"])); print(f"wide scan: S21 peak {w['S21_Mag_dB'][i]:.1f} dB at {w['Frequency (MHz)'][i]:.0f} MHz; cal−uncal at peak {w['S21_Mag_dB'][i]-w['S21_Mag_uncal_dB'][i]:.1f} dB")

print("\n=== 이동 / shifts ===")
F = {e["k"]: e["fit"] for e in out["scans"]}
for k in ("cov", "pet", "r1", "r2", "r3", "r4", "r5", "r6"):
    print(f"{k}: Δf = {F[k]['f0'] - F['open']['f0']:+.1f} MHz ({1e2*(F[k]['f0']/F['open']['f0']-1):+.2f}%), Q_L {F[k]['Q']:.0f}")
for k in ("shalf", "sin", "spet", "s1", "s2", "s3", "s4", "s5"):
    print(f"{k}: Δf = {F[k]['f0'] - F['sout']['f0']:+.1f} MHz vs screw out, Q_L {F[k]['Q']:.0f}")
print(f"λ/4 length for f0 {F['open']['f0']:.0f} MHz: {299792.458/(4*F['open']['f0']):.2f} mm (c/4f)")

js = ("/* 14장 실제 data: tools/ch14_data.py가 만든다. 손으로 고치지 않는다\n   Chapter 14 real data: made by tools/ch14_data.py. Do not edit by hand */\n"
      "const CH14_DATA = " + json.dumps(out, separators=(",", ":")) + ";\n")
(ROOT / "assets/data/ch14_data.js").write_text(js, encoding="utf-8")
print(f"wrote assets/data/ch14_data.js ({len(js)/1024:.1f} kB)")
