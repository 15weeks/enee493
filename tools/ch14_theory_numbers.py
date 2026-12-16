# 14장 VNA 이론 절 (VNA 속, 1-port calibration, 사슬 matrix와 thru, 단순 model, λ/4 cavity 회로)과 2·3·9·13·14·16절 보탬의 숫자를 다시 계산한다
# Recompute the numbers of the chapter 14 theory sections (inside the VNA, one-port calibration, cascade matrices and the thru,
# the simple oscillator model, the λ/4 cavity as a circuit) and of the additions to §2, §3, §9, §13, §14, §16
# 근거 / sources: Module6-VNA/Vector Network Analyzer 2026fall.pptx slides 6–18, VNA/VNA.pptx slides 2–6,
#   course_files_ORIGINAL/Module 6 VNA/4GHz_cylindrical_cavity.pdf (Kollar lab, 6/23/2023), UVNA-63 datasheet and BOM,
#   VNA_DAQ_codes/vna_util.py, class data Student-report/…/Module 6/Data (3 December 2025), fits in assets/data/ch14_data.js
# 실행 / run: python3 tools/ch14_theory_numbers.py
import cmath, csv, json, math, pathlib
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
DD = ROOT.parents[2] / "UMD/ENEE493 - Quantum/Student-report/ENEE493 - Quantum Hardware lab/Module 6/Data"
C0 = 299792458.0
ETA0 = 376.730313


def pol(m, deg):
    # 크기와 각(도)으로 복소수
    # Complex number from magnitude and angle (degrees)
    return m * cmath.exp(1j * math.radians(deg))


def ang(z):
    # 복소수의 각(도)
    # Angle of a complex number in degrees
    return math.degrees(cmath.phase(z))


def show(z):
    return f"{abs(z):.3f}∠{ang(z):.1f}°"


def head(t):
    print("\n=== " + t + " ===")


# 맞춘 값 (tools/ch14_data.py가 만든 assets/data/ch14_data.js)
# Fitted values (assets/data/ch14_data.js made by tools/ch14_data.py)
js = (ROOT / "assets/data/ch14_data.js").read_text(encoding="utf-8")
DATA = json.loads(js[js.index("{"): js.rindex("}") + 1])
FIT = {s["k"]: s["fit"] for s in DATA["scans"]}


def load(name):
    d = DD / name
    f = next(d.glob("*sparams.csv"))
    rows = list(csv.DictReader(open(f)))
    return {k: np.array([float(r[k]) for r in rows]) for k in rows[0].keys()}


def cplx(d, key):
    # dB와 각도 열로 복소 S
    # Complex S from the dB and degree columns
    if key.endswith("uncal"):
        base = key[:-5]
        return 10 ** (d[base + "_Mag_uncal_dB"] / 20) * np.exp(1j * np.radians(d[base + "_Phase_uncal_deg"]))
    return 10 ** (d[key + "_Mag_dB"] / 20) * np.exp(1j * np.radians(d[key + "_Phase_deg"]))


# ───────── 2절 보탬: 동축선 Z0, 50 Ω / §2 addition: coax Z0 and why 50 Ω ─────────
head("§2  coax Z0, E/H versus V/I, why 50 ohm")
er_ptfe = 2.1
print(f"Z0 = (60/sqrt(er)) ln(b/a); 60 ohm check: eta0/(2 pi) = {ETA0 / (2 * math.pi):.2f} ohm")
ba_50 = math.exp(50 * math.sqrt(er_ptfe) / 60)
print(f"PTFE (er {er_ptfe}): b/a for 50 ohm = {ba_50:.2f}")
print(f"E/H free space = {ETA0:.1f} ohm; inside PTFE = {ETA0 / math.sqrt(er_ptfe):.1f} ohm  (but V/I = 50 ohm)")
# 공기 동축선: 바깥 반지름 b 고정 / air coax, fixed outer radius b
# 도체 loss ∝ (1/a + 1/b)/ln(b/a) → x = b/a에서 (1 + x)/ln x 최소 / conductor loss ∝ (1 + x)/ln x with x = b/a
xs = np.linspace(1.05, 10, 2000001)
x_loss = xs[np.argmin((1 + xs) / np.log(xs))]
# 절연 파괴 전에 보낼 수 있는 power ∝ ln x / x² 최대 / breakdown-limited power ∝ ln x / x²
x_pow = xs[np.argmax(np.log(xs) / xs ** 2)]
print(f"air coax: lowest conductor loss at b/a = {x_loss:.3f} -> Z0 = {60 * math.log(x_loss):.1f} ohm")
print(f"air coax: highest power before breakdown at b/a = {x_pow:.3f} -> Z0 = {60 * math.log(x_pow):.1f} ohm")
print(f"PTFE coax: lowest-loss Z0 = {60 * math.log(x_loss) / math.sqrt(er_ptfe):.1f} ohm")

# ───────── 3절 보탬: reciprocity를 수업 data로 / §3 addition: reciprocity on class data ─────────
head("§3  reciprocity S12 = S21, class data (calibrated)")
for name in ("NoScrewsNarrow_3700.0_4300.0", "ScrewOut_3700.0_4300.0", "NoScrews_1000.0_6000.0"):
    d = load(name)
    s21, s12 = cplx(d, "S21"), cplx(d, "S12")
    print(f"{name:32s}: max |S21 - S12| / max|S21| = {np.max(np.abs(s21 - s12)) / np.max(np.abs(s21)):.3f}")

# ───────── 4절: VNA 속 (coupler, ratio, I/Q) / §4 inside the VNA ─────────
head("§4  directional couplers (kit BOM: ZHDC-16-63-S+ and ZHDC-10-63-S+)")
cpl = {}
for C in (16, 10):
    pf, af = 10 ** (-C / 10), 10 ** (-C / 20)
    tp = 1 - pf
    cpl[C] = (af, math.sqrt(tp))
    print(f"{C} dB coupler: coupled power {100 * pf:.1f}% (amplitude {af:.3f}); main line keeps {100 * tp:.1f}% = {10 * math.log10(tp):.2f} dB (amplitude {math.sqrt(tp):.3f})")
k_ideal = cpl[10][0] / cpl[16][0] * cpl[16][1] * cpl[10][1]
print(f"test receiver gets {cpl[10][0]:.3f} x {cpl[16][1]:.3f} x {cpl[10][1]:.3f} = {cpl[10][0] * cpl[16][1] * cpl[10][1]:.3f} x S of the source wave; ref gets {cpl[16][0]:.3f}")
print(f"ideal couplers, no cables: test/ref = {cpl[10][0]:.3f}/{cpl[16][0]:.3f} x {cpl[16][1]:.3f} x {cpl[10][1]:.3f} = {k_ideal:.3f} x S ({20 * math.log10(k_ideal):+.1f} dB)")
o = FIT["open"]
d_open = load("NoScrewsNarrow_3700.0_4300.0")
i_pk = int(np.argmax(d_open["S21_Mag_dB"]))
print(f"real kit at the peak {d_open['Frequency (MHz)'][i_pk]:.1f} MHz: raw S21 {d_open['S21_Mag_uncal_dB'][i_pk]:.1f} dB, calibrated {d_open['S21_Mag_dB'][i_pk]:.1f} dB -> raw is {d_open['S21_Mag_dB'][i_pk] - d_open['S21_Mag_uncal_dB'][i_pk]:.1f} dB lower")
print("datasheet: isolation between ports 80 dB, port return loss -10 dB -> |Gamma| = %.3f" % 10 ** (-10 / 20))
# I/Q 검출: v = A cos(wt + phi) → X = <v cos wt> = A/2 cos phi, Y = <-v sin wt> = A/2 sin phi
# I/Q detection: v = A cos(ωt + φ) → X = ⟨v cos ωt⟩ = (A/2) cos φ, Y = ⟨−v sin ωt⟩ = (A/2) sin φ
t = np.linspace(0, 1, 200001)[:-1]
for A_, ph in ((1.0, 30.0), (0.4, -120.0)):
    v = A_ * np.cos(2 * np.pi * 5 * t + math.radians(ph))
    X, Y = np.mean(v * np.cos(2 * np.pi * 5 * t)), np.mean(-v * np.sin(2 * np.pi * 5 * t))
    print(f"I/Q check A={A_}, phi={ph}: X={X:.4f} (A/2 cos phi = {A_ / 2 * math.cos(math.radians(ph)):.4f}), Y={Y:.4f} (A/2 sin phi = {A_ / 2 * math.sin(math.radians(ph)):.4f})")
# 원 그림의 예: screw 없는 cavity model (κ1, κ2, κi)에서 S11, S21
# The figure's example: S11 and S21 of the no-screw cavity model (κ1, κ2, κi)
kap = o["f0"] / o["Q"]
k1, k2 = o["k1"] * kap, o["k2"] * kap


def cav(df, k1=k1, k2=k2, K=kap):
    den = complex(K / 2, df)
    return 1 - k1 / den, math.sqrt(k1 * k2) / den, 1 - k2 / den


for df in (0.0, kap / 2):
    s11, s21, s22 = cav(df)
    print(f"no-screw model at f0{'+FWHM/2' if df else ''}: S11 = {show(s11)}, S21 = {show(s21)}, S22 = {show(s22)}")

# ───────── 6절: 1-port 오류 상자와 SOL / §6 one-port error box and SOL ─────────
head("§6  one-port error model, solve with short, open, load (EXAMPLE VALUES)")
e00, e11, e1001 = pol(0.05, 30), pol(0.10, -60), pol(0.90, -120)


def meas1(G, e00=e00, e11=e11, t=e1001):
    return e00 + t * G / (1 - e11 * G)


GS, GO, GL = -1, 1, 0
MS, MO, ML = meas1(GS), meas1(GO), meas1(GL)
print(f"error terms: e00 = {show(e00)}, e11 = {show(e11)}, e10e01 = {show(e1001)}")
print(f"measured: short {show(MS)}, open {show(MO)}, load {show(ML)}")
# 기하급수 확인 / geometric series check
G = pol(0.5, 45)
series = e00 + e1001 * sum(G * (e11 * G) ** n for n in range(60))
print(f"geometric series (60 terms) vs closed form for DUT 0.5∠45°: difference {abs(series - meas1(G)):.1e}")
print(f"  first terms: e00 = {show(e00)}; + one pass e10*G*e01 = {show(e1001 * G)}; + one bounce = {show(e1001 * G * e11 * G)} (|e11 G| = {abs(e11 * G):.3f})")
Mx = np.array([[1, GS * MS, -GS], [1, GO * MO, -GO], [1, GL * ML, -GL]], dtype=complex)
sol = np.linalg.solve(Mx, np.array([MS, MO, ML]))
e00s, e11s, de = sol
t_s = e00s * e11s - de
print(f"3x3 solve: e00 = {show(e00s)}, e11 = {show(e11s)}, Δe = e00e11 - e10e01 = {show(de)} -> e10e01 = {show(t_s)}")
print(f"  load alone gives e00 = Γ_ML = {show(ML)};  e11 = (Γ_MS + Γ_MO - 2 e00)/(Γ_MO - Γ_MS) = {show((MS + MO - 2 * ML) / (MO - MS))}")
GM = meas1(G)
Gc = (GM - e00s) / (t_s + e11s * (GM - e00s))
print(f"DUT 0.5∠45°: measured {show(GM)} -> corrected {show(Gc)}")
# 무엇이 어떻게 원을 옮기나: 단위원의 상 / where the unit circle goes
th = np.linspace(0, 2 * np.pi, 3601)
img = np.array([meas1(cmath.exp(1j * x)) for x in th])
# 뫼비우스 변환은 원을 원으로: 지름 양 끝 = Γ가 e11 방향으로 ±1일 때 / a Möbius map sends circles to circles
u = cmath.exp(-1j * cmath.phase(e11))
p1, p2 = meas1(u), meas1(-u)
cen = (p1 + p2) / 2
rad_ = abs(p1 - p2) / 2
print(f"image of |Γ| = 1: circle centre {show(cen)}, radius {rad_:.3f} (spread of |z - c| = {np.ptp(np.abs(img - cen)):.1e})")
print(f"  radius check |e10e01|/(1 - |e11|^2) = {abs(e1001) / (1 - abs(e11) ** 2):.3f}")
# 실제 kit: 보정 전 |S11| / 보정 후 |S11| (resonance 밖) / real kit: raw |S11| over calibrated |S11| off resonance
f = d_open["Frequency (MHz)"]
off = (np.abs(f - o["f0"]) > 3 * kap)
ratio = np.abs(cplx(d_open, "S11uncal"))[off] / np.abs(cplx(d_open, "S11"))[off]
print(f"real kit, no-screw scan off resonance: raw|S11| / calibrated|S11| from {ratio.min():.2f} to {ratio.max():.2f} (median {np.median(ratio):.2f} = {20 * math.log10(np.median(ratio)):.1f} dB)")

# ───────── 7절: 사슬 (ABCD, T), thru / §7 cascades (ABCD, T) and the thru ─────────
head("§7  ABCD and T matrices multiply, S matrices do not")
Z0 = 50.0


def abcd2s(M, Z0=Z0):
    A, B, C, D = M[0, 0], M[0, 1], M[1, 0], M[1, 1]
    dd = A + B / Z0 + C * Z0 + D
    return np.array([[(A + B / Z0 - C * Z0 - D) / dd, 2 * (A * D - B * C) / dd], [2 / dd, (-A + B / Z0 - C * Z0 + D) / dd]])


def s2t(S):
    # [b1; a1] = T [a2; b2]
    dS = S[0, 0] * S[1, 1] - S[0, 1] * S[1, 0]
    return np.array([[-dS, S[0, 0]], [-S[1, 1], 1]]) / S[1, 0]


def t2s(T):
    return np.array([[T[0, 1] / T[1, 1], np.linalg.det(T) / T[1, 1]], [1 / T[1, 1], -T[1, 0] / T[1, 1]]])


def flow(SA, SB):
    # 신호 흐름 (튀김 합)으로 두 상자를 잇기 / connect two boxes by the signal-flow (bounce) sum
    den = 1 - SA[1, 1] * SB[0, 0]
    S11 = SA[0, 0] + SA[0, 1] * SA[1, 0] * SB[0, 0] / den
    S21 = SA[1, 0] * SB[1, 0] / den
    S12 = SA[0, 1] * SB[0, 1] / den
    S22 = SB[1, 1] + SB[1, 0] * SB[0, 1] * SA[1, 1] / den
    return np.array([[S11, S12], [S21, S22]])


ser = np.array([[1, 50.0], [0, 1]], dtype=complex)
sh = np.array([[1, 0], [1 / 50.0, 1]], dtype=complex)
Ss, Ssh = abcd2s(ser), abcd2s(sh)
print(f"series 50 ohm: S11 = {Ss[0, 0].real:.4f}, S21 = {Ss[1, 0].real:.4f}, |S11|^2 + |S21|^2 = {abs(Ss[0, 0]) ** 2 + abs(Ss[1, 0]) ** 2:.3f} (absorbed {100 * (1 - abs(Ss[0, 0]) ** 2 - abs(Ss[1, 0]) ** 2):.0f}%)")
print(f"shunt 50 ohm: S11 = {Ssh[0, 0].real:.4f}, S21 = {Ssh[1, 0].real:.4f}")
s3 = 10 ** (-3 / 20)
pad = np.array([[0, s3], [s3, 0]], dtype=complex)
true_ = flow(pad, pad)
wrong = pad @ pad
print(f"3 dB pad: s = {s3:.4f}; true cascade S21 = {true_[1, 0].real:.4f} ({20 * math.log10(abs(true_[1, 0])):.2f} dB), S11 = {abs(true_[0, 0]):.3f}")
print(f"  S_A S_B = [[{wrong[0, 0].real:.3f}, {wrong[0, 1].real:.3f}], [{wrong[1, 0].real:.3f}, {wrong[1, 1].real:.3f}]] -> 'S11' {wrong[0, 0].real:.3f}, 'S21' {wrong[1, 0].real:.3f}  (wrong)")
print(f"  T product -> S21 = {t2s(s2t(pad) @ s2t(pad))[1, 0].real:.4f}")
two = flow(Ss, Ss)
abcd_two = abcd2s(ser @ ser)
print(f"two series 50 ohm: bounce sum S21 = {two[1, 0].real:.4f}, S11 = {two[0, 0].real:.4f}; ABCD product -> S21 = {abcd_two[1, 0].real:.4f}, S11 = {abcd_two[0, 0].real:.4f}")
wr2 = Ss @ Ss
print(f"  S_A S_B = [[{wr2[0, 0].real:.4f}, {wr2[0, 1].real:.4f}], [{wr2[1, 0].real:.4f}, {wr2[1, 1].real:.4f}]] (wrong)")
direct = Ss[1, 0] * Ss[1, 0]
loopg = Ss[1, 1] * Ss[0, 0]
ps, acc = [], 0
for n in range(6):
    acc += direct * loopg ** n
    ps.append(acc.real)
print(f"  bounce series: direct {direct.real:.4f}, loop gain S22A*S11B = {loopg.real:.4f}, partial sums " + ", ".join(f"{v:.4f}" for v in ps))
thru = np.array([[0, 1], [1, 0]], dtype=complex)
print(f"thru: T = {s2t(thru).real.tolist()}")
rng = np.random.default_rng(14)
mx = 0
for _ in range(2000):
    A_ = rng.normal(size=(2, 2)) * 0.4 + 1j * rng.normal(size=(2, 2)) * 0.4
    B_ = rng.normal(size=(2, 2)) * 0.4 + 1j * rng.normal(size=(2, 2)) * 0.4
    mx = max(mx, np.max(np.abs(t2s(s2t(A_) @ s2t(B_)) - flow(A_, B_))))
print(f"T product vs signal-flow cascade, 2000 random boxes: max difference {mx:.1e}")
# 무손실 line (l = λ/8): S21 = e^{-jβl}, 크기 그대로 / lossless line: only phase
line = lambda bl: np.array([[math.cos(bl), 1j * 50 * math.sin(bl)], [1j / 50 * math.sin(bl), math.cos(bl)]])
Sl = abcd2s(line(math.pi / 4))
print(f"50 ohm line, beta l = 45 deg: S21 = {show(Sl[1, 0])}, S11 = {abs(Sl[0, 0]):.3f}")
Sx = abcd2s(line(math.pi / 4) @ ser)
print(f"line(45 deg) then series 50 ohm: S21 = {show(Sx[1, 0])}, S11 = {show(Sx[0, 0])}")
# 8-term 사슬과 thru 예: T_M = T_A T_DUT T_C (EXAMPLE VALUES)
# 8-term chain and thru example (EXAMPLE VALUES)
e10, e01 = pol(0.95, -60), pol(0.95, -60)          # e10 e01 = 0.9025∠−120°
e22, e33, e32, e23 = pol(0.08, 120), pol(0.04, -45), pol(0.93, -75), pol(0.93, -75)
SA = np.array([[e00, e01], [e10, e11]])
SC = np.array([[e22, e23], [e32, e33]])
s11d, s21d, s22d = cav(0.0)
SD = np.array([[s11d, s21d], [s21d, s22d]])
TM = s2t(SA) @ s2t(SD) @ s2t(SC)
SM = t2s(TM)
TMthru = s2t(SA) @ s2t(SC)
SMthru = t2s(TMthru)
print(f"example chain: DUT S21 {show(s21d)} -> measured S21 {show(SM[1, 0])}, thru measured S21 {show(SMthru[1, 0])}")
# 한쪽 port의 SOL은 e10e01만 준다: T_A ∝ (1/e10)·known, T_C ∝ (1/e32)·known → 남은 것은 e10 e32 하나
# SOL at each port gives only products: T_A = (1/e10)·known, T_C = (1/e32)·known → one unknown, e10 e32
TA_k = np.array([[e10 * e01 - e00 * e11, e00], [-e11, 1]])
TC_k = np.array([[e23 * e32 - e22 * e33, e22], [-e33, 1]])
kk = (TMthru @ np.linalg.inv(TA_k @ TC_k))
print(f"thru gives 1/(e10 e32) = {show(kk[0, 0])} (true {show(1 / (e10 * e32))}); off-diagonal {abs(kk[0, 1]):.1e}")
TD = np.linalg.inv(TA_k / (e10)) @ TM @ np.linalg.inv(TC_k / e32)
print(f"corrected DUT S21 = {show(t2s(TD)[1, 0])}, S11 = {show(t2s(TD)[0, 0])}")
# 실제 data: 보정 전후 S21과 S12 / real data: raw and calibrated S21 versus S12
head("§5/§7  real data: raw and calibrated S21 versus S12 (no-screw cavity)")
s21u, s12u = cplx(d_open, "S21uncal"), cplx(d_open, "S12uncal")
s21c, s12c = cplx(d_open, "S21"), cplx(d_open, "S12")
i0 = int(np.argmin(np.abs(f - o["f0"])))
print(f"at {f[i0]:.1f} MHz: raw S21 {20 * math.log10(abs(s21u[i0])):.1f} dB, raw S12 {20 * math.log10(abs(s12u[i0])):.1f} dB, phase difference {abs(ang(s21u[i0] / s12u[i0])):.1f} deg")
print(f"   calibrated |S21| {abs(s21c[i0]):.3f}, |S12| {abs(s12c[i0]):.3f}, phase difference {abs(ang(s21c[i0] / s12c[i0])):.1f} deg")
dphi = np.degrees(np.angle(s21u / s12u))
print(f"raw phase difference over the scan: {dphi.min():.1f} to {dphi.max():.1f} deg; raw |S21|-|S12| in dB: {np.min(20 * np.log10(np.abs(s21u) / np.abs(s12u))):.1f} to {np.max(20 * np.log10(np.abs(s21u) / np.abs(s12u))):.1f}")
w = load("NoScrews_1000.0_6000.0")
print(f"wide scan: weakest calibrated S21 = {w['S21_Mag_dB'].min():.1f} dB; isolation 80 dB is {w['S21_Mag_dB'].min() + 80:.0f} dB below it")

# ───────── 8절: 단순 model / §8 the simple model ─────────
head("§8  simple model x'' + gamma x' + w0^2 x = F e^{iwt} (slide plot values w0 = 100, gamma = 10)")
w0, g = 100.0, 10.0
A = lambda w, w0=w0, g=g: 1 / (w0 ** 2 - w ** 2 + 1j * g * w)
print(f"|A|(0) = {abs(A(0)):.2e}, |A|(w0) = {abs(A(w0)):.2e}, |A|(200) = {abs(A(200)):.2e}; Q = w0/gamma = {w0 / g:.0f}")
print(f"phase: A(w0) = {show(A(w0) * 1e3)} x 1e-3; phase at 0, w0 -/+ gamma/2, 200: {ang(A(1e-9)):.1f}, {ang(A(w0 - g / 2)):.1f}, {ang(A(w0)):.1f}, {ang(A(w0 + g / 2)):.1f}, {ang(A(200)):.1f} deg")
ws = np.linspace(0.001, 300, 3000001)
a2 = np.abs(A(ws)) ** 2
hm = ws[a2 >= a2.max() / 2]
print(f"displacement: |A|^2 peak at w = {ws[np.argmax(a2)]:.2f}, FWHM = {hm.max() - hm.min():.2f}")
v = 1j * ws * A(ws)
v2 = np.abs(v) ** 2
hv = ws[v2 >= v2.max() / 2]
print(f"velocity iwA: peak at w = {ws[np.argmax(v2)]:.2f}, |v|max = {np.abs(v).max():.4f} (= 1/gamma), FWHM = {hv.max() - hv.min():.3f}")
cv_ = 1 / (2 * g)
print(f"velocity circle: centre {cv_:.3f}, radius {cv_:.3f}; max ||v - c| - r| = {np.max(np.abs(np.abs(v - cv_) - cv_)):.1e}")
cd = A(w0) / 2
rr = np.abs(A(ws) - cd)
print(f"displacement: distance from centre A(w0)/2 = {show(cd)}: {rr.min():.2e} to {rr.max():.2e} (circle radius {abs(cd):.2e})")
for Q in (10, 109.4, 909.4):
    gq = w0 / Q
    wq = np.linspace(w0 - 6 * gq, w0 + 6 * gq, 200001)
    aq = A(wq, w0, gq)
    cq = A(w0, w0, gq) / 2
    print(f"Q = {Q}: displacement within w0 ± 6 gamma: max relative deviation from the circle {np.max(np.abs(np.abs(aq - cq) / abs(cq) - 1)):.3f}")
# 근사: ω0² − ω² ≈ 2ω0(ω0 − ω) / near resonance
for dw in (g / 2, 2 * g):
    ex = A(w0 + dw)
    ap = (1 / (1j * g * w0)) / (1 + 2j * (dw) / g)
    print(f"near-resonance form at w0 + {dw}: exact {show(ex * 1e3)}e-3, approximate {show(ap * 1e3)}e-3")
# notch (hanger) 형: S21 = 1 − (Q_L/Q_e)/(1 + 2iQ_L δ) / notch (hanger) type
Qi_ = 1590
for Qe in (Qi_ / 3, Qi_, 3 * Qi_):
    QL_ = 1 / (1 / Qi_ + 1 / Qe)
    dip = 1 - QL_ / Qe
    print(f"notch, Q_i {Qi_}: Q_e {Qe:.0f} -> Q_L {QL_:.0f}, S21(f0) = {dip:.3f} ({20 * math.log10(dip):.1f} dB); circle centre {1 - QL_ / (2 * Qe):.3f}, radius {QL_ / (2 * Qe):.3f}")
# 직렬 RLC = 같은 식 / series RLC is the same equation
print("series RLC: L q'' + R q' + q/C = V -> gamma = R/L, w0^2 = 1/(LC), F = V/L; current I = q' = i w q")
# 실제 data와 비교: 정규화한 맞춤 잔차 / data versus model: fit residual
print(f"no-screw fit residual {100 * o['res']:.3f}% of the signal power; screw-out {100 * FIT['sout']['res']:.3f}%; Q_L {o['Q']}, {FIT['sout']['Q']}")
print(f"no-screw: gamma in the model units (w0 = 100): {100 / o['Q']:.3f}; screw-out: {100 / FIT['sout']['Q']:.3f}")

# ───────── 11절: λ/4 cavity 회로 / §11 the λ/4 cavity as a circuit ─────────
head("§11  lambda/4 cavity as LC (drawing 4GHz_cylindrical_cavity: post 4 x 16.5 mm in a 10 mm bore 28 mm deep)")
a_, b_, l_, depth = 2.0e-3, 5.0e-3, 16.5e-3, 28.0e-3
f0 = o["f0"] * 1e6
w0c = 2 * math.pi * f0
Zc = 60 * math.log(b_ / a_)
bl = w0c * l_ / C0
Ct = 1 / (w0c * Zc * math.tan(bl))
dB_dw = Ct + (l_ / C0) / (Zc * math.sin(bl) ** 2)
Ceq = dB_dw / 2
Leq = 1 / (w0c ** 2 * Ceq)
print(f"Z0 = 60 ln(5/2) = {Zc:.2f} ohm; c/4f0 = {C0 / (4 * f0) * 1e3:.2f} mm; bare post resonance c/4l = {C0 / (4 * l_) / 1e6:.0f} MHz; lambda/8 at {C0 / (8 * l_) / 1e6:.0f} MHz")
print(f"beta l = {math.degrees(bl):.2f} deg, tan = {math.tan(bl):.3f}, line reactance Z0 tan(beta l) = {Zc * math.tan(bl):.1f} ohm")
print(f"C_tip = 1/(w0 Z0 tan beta l) = {Ct * 1e12:.4f} pF (reactance {1 / (w0c * Ct):.1f} ohm)")
print(f"C_eq = (1/2) dB/dw = (1/2)[{Ct * 1e12:.4f} + {(l_ / C0) / (Zc * math.sin(bl) ** 2) * 1e12:.4f}] pF = {Ceq * 1e12:.4f} pF; L_eq = {Leq * 1e9:.3f} nH")
print(f"ideal lambda/4 line: C = pi/(4 w0 Z0) = {math.pi / (4 * w0c * Zc) * 1e12:.4f} pF")
print(f"E at the tip relative to a full lambda/4: sin(beta l) = {math.sin(bl):.3f}; H at the base: cos 0 = 1")
# 그림 확인: line 반응 = 끝 capacitance 반응 (교점) / graphical check: line reactance meets the tip reactance
fs = np.linspace(2e9, 6e9, 400001)
Xl = Zc * np.tan(2 * np.pi * fs * l_ / C0)
Xc = 1 / (2 * np.pi * fs * Ct)
ok = (fs < C0 / (4 * l_))
fx = fs[ok][np.argmin(np.abs(Xl[ok] - Xc[ok]))]
print(f"graphical resonance (Z0 tan(beta l) = 1/(w C_tip)) at {fx / 1e6:.1f} MHz")


def f_with(dC):
    # 끝에 dC를 더했을 때의 resonance (정확한 끝-부하 line) / resonance with dC added at the tip (exact tip-loaded line)
    lo, hi = 1e9, C0 / (4 * l_)
    for _ in range(200):
        m = (lo + hi) / 2
        val = 2 * math.pi * m * (Ct + dC) * Zc * math.tan(2 * math.pi * m * l_ / C0) - 1
        lo, hi = (m, hi) if val < 0 else (lo, m)
    return (lo + hi) / 2


print("sample          f (MHz)  shift   dC LC (pF)  dC line (pF)  % of C_eq")
rows = []
for k in ("cov", "r6", "pet", "r4", "r1", "r3", "r5", "r2"):
    fk = FIT[k]["f0"] * 1e6
    dlc = Ceq * ((f0 / fk) ** 2 - 1)
    wk = 2 * math.pi * fk
    dln = 1 / (wk * Zc * math.tan(wk * l_ / C0)) - Ct
    rows.append((k, fk, dlc, dln))
    print(f"{k:5s} {FIT[k]['f0']:12.2f} {FIT[k]['f0'] - o['f0']:8.1f} {dlc * 1e12:10.4f} {dln * 1e12:12.4f} {100 * dlc / Ceq:9.2f}   (2 C_eq |df|/f0 = {2 * Ceq * (f0 - fk) / f0 * 1e12:.4f})")
print(f"check f_with(dC of rod 2, line model) = {f_with(rows[-1][3]) / 1e6:.1f} MHz")
print(f"largest LC vs line difference: {max(abs(r[2] / r[3] - 1) for r in rows if abs(r[3]) > 1e-15) * 100:.2f}%")
# 기둥 끝 위: 차단 아래의 원형 도파관 / above the tip: circular waveguide below cutoff
rw = 5e-3
gap = depth - l_
for name, xmn in (("TM01", 2.404826), ("TE11", 1.841184)):
    fc = xmn * C0 / (2 * math.pi * rw)
    alpha = 2 * math.pi / C0 * math.sqrt(fc ** 2 - f0 ** 2)
    print(f"{name}: cutoff {fc / 1e9:.2f} GHz; 1/alpha = {1e3 / alpha:.2f} mm; energy halves every {1e3 * math.log(2) / (2 * alpha):.2f} mm; at the lid ({gap * 1e3:.1f} mm above the tip) field {20 * math.log10(math.exp(-alpha * gap)):.0f} dB")
    if name == "TM01":
        aTM = alpha
# 실제 data 확인: 위를 덮어도 거의 그대로 / real-data check: covering the top changes almost nothing
print(f"open top vs covered: f0 {o['f0']:.2f} vs {FIT['cov']['f0']:.2f} MHz (shift {FIT['cov']['f0'] - o['f0']:+.3f} MHz), Q_L {o['Q']} vs {FIT['cov']['Q']}")
for z in (0.5e-3, 1e-3, 2e-3, 3e-3, 5e-3):
    print(f"  rod end {z * 1e3:.1f} mm above the tip: energy density {100 * math.exp(-2 * aTM * z):.1f}% of the tip value (TM01)")
# 길이 표준 (2026 slide 18): open/short λ/8, λ/4
print(f"open lambda/8, 50 ohm line: Zin = -j50 ohm = {1 / (2 * math.pi * 4e9 * 50) * 1e12:.2f} pF at 4 GHz; shorted lambda/8: +j50 ohm = {50 / (2 * math.pi * 4e9) * 1e9:.2f} nH")

# ───────── 13절 보탬: phase 이동 / §13 addition: phase shift θ0 ─────────
head("§13  dispersive phase theta0 = arctan(2 chi / kappa)")
for key in ("sout", "open"):
    K = FIT[key]["f0"] / FIT[key]["Q"]
    print(f"{key}: kappa = {K:.2f} MHz; chi = 1 MHz -> theta0 = {math.degrees(math.atan(2 / K)):.1f} deg (small-angle {math.degrees(2 / K):.1f})")
print(f"chi = kappa/2: theta0 = {math.degrees(math.atan(1)):.1f} deg; small-angle 2chi/kappa = 1 rad = {math.degrees(1):.1f} deg")

# ───────── 14절 보탬: RBW, 점, 평균 / §14 addition: RBW, points, averaging ─────────
head("§14  points per linewidth, sweep time, averaging")
for span, n in (((1000, 6000), 1001), ((3700, 4300), 1001)):
    step = (span[1] - span[0]) / (n - 1)
    print(f"{span[0]}-{span[1]} MHz, {n} points: step {step:.2f} MHz; points per FWHM: no-screw {kap / step:.1f}, screw-out {FIT['sout']['f0'] / FIT['sout']['Q'] / step:.1f}")
for rbw in (50e3, 25e3, 2e3):
    print(f"1001 points / {rbw / 1e3:.0f} kHz = {1001 / rbw * 1e3:.0f} ms (lower bound)")
print(f"50 -> 25 kHz: noise power x{25 / 50:.1f} = {10 * math.log10(25 / 50):.1f} dB; 16 averages: noise amplitude / {math.sqrt(16):.0f}")

# ───────── 16절 보탬: D행 / §16 addition: row D ─────────
head("§16  row D: shift -> added capacitance (rod 2 starting values)")
fa, fb = 3985.6, 3844.1
print(f"dC = C_eq((f0/f)^2 - 1) = {Ceq * 1e12:.3f} x {(fa / fb) ** 2 - 1:.4f} = {Ceq * ((fa / fb) ** 2 - 1) * 1e12:.4f} pF")

# ───────── 이론 절의 교과서 예 (2026-12-16 정리: 실험 숫자 대신 둥근 숫자) ─────────
# ───────── Textbook examples of the theory sections (2026-12-16 restructure: round numbers instead of lab numbers) ─────────
head("textbook examples for the theory part (2026-12-16)")

# 3절: |S21| = 0.80, |S11| = 0.50인 2-port에서 잃는 power
# §3: power lost in a two-port with |S21| = 0.80 and |S11| = 0.50
t21, t11 = 0.80, 0.50
print(f"§3: |S21| = {t21:.2f} ({20 * math.log10(t21):.1f} dB), |S11| = {t11:.2f} ({20 * math.log10(t11):.1f} dB) "
      f"-> loss = 1 - {t11 ** 2:.2f} - {t21 ** 2:.2f} = {1 - t11 ** 2 - t21 ** 2:.2f}")

# 5절: 1.0 m cable (0.70c)이 보정 전 phase에 주는 지연, 그리고 −6 dB error box 둘
# §5: the delay of 1.0 m of cable (0.70c) in the raw phase, and two −6 dB error boxes
tau5 = 1.0 / (0.70 * C0)
print(f"§5: 1.0 m at 0.70c: tau = {tau5 * 1e9:.2f} ns; phase slope {360 * tau5 * 1e6:.2f} deg/MHz; "
      f"one full turn every {1e-6 / tau5:.0f} MHz; error boxes -6 dB each -> raw |S21| {-6 - 6} dB below the true value")

# 9절: f0 = 4000 MHz, Q_L = 400인 resonance
# §9: a resonance with f0 = 4000 MHz and Q_L = 400
f9, Q9 = 4000.0, 400.0
fw9 = f9 / Q9
z9 = 1 / (1 + 2j * Q9 * (fw9 / 2) / f9)
print(f"§9: FWHM = {fw9:.1f} MHz; at f0 + FWHM/2: |S21|/A = {abs(z9):.3f}, phase {ang(z9):.1f} deg; "
      f"energy lost per cycle 2pi/Q_L = {100 * 2 * math.pi / Q9:.2f}%; c/4f at 4 GHz = {C0 / (4 * 4e9) * 1e3:.2f} mm")

# 10절: Q_i = 2000에 port Q_e가 1000 (overcoupled)과 10000 (undercoupled)
# §10: Q_i = 2000 with port Q_e = 1000 (overcoupled) and 10000 (undercoupled)
for Qi, Qe in ((2000.0, 1000.0), (2000.0, 10000.0)):
    G = 1 / Qi + 2 / Qe
    ki, k1 = (1 / Qi) / G, (1 / Qe) / G
    s21, s11 = 2 * math.sqrt(k1 * k1), abs(1 - 2 * k1)
    print(f"§10: Q_i {Qi:.0f}, Q_e1 = Q_e2 = {Qe:.0f}: Q_L = {1 / G:.0f}; k1 : k2 : ki = {k1:.3f} : {k1:.3f} : {ki:.3f}; "
          f"|S21| = {s21:.3f} ({20 * math.log10(s21):.1f} dB), |S11| = |S22| = {s11:.3f} ({20 * math.log10(s11):.1f} dB); "
          f"lost in the walls 1 - S21^2 - S11^2 = {1 - s21 ** 2 - s11 ** 2:.3f}")

# 11절: 50 Ω 공기 coax, 기둥 15.0 mm, f0 = 4.00 GHz인 끝 capacitance cavity
# §11: a tip-loaded cavity: 50 Ω air coax, 15.0 mm post, f0 = 4.00 GHz
Z11, l11, f11 = 50.0, 15.0e-3, 4.00e9
w11 = 2 * math.pi * f11
bl = w11 * l11 / C0
Ct = 1 / (w11 * Z11 * math.tan(bl))
Ceq11 = 0.5 * (Ct + (l11 / C0) / (Z11 * math.sin(bl) ** 2))
Leq11 = 1 / (w11 ** 2 * Ceq11)
print(f"§11: 50 ohm air coax: b/a = exp(50/60) = {math.exp(50 / 60):.2f}; post 15.0 mm bare lambda/4 at c/4l = {C0 / (4 * l11) / 1e6:.0f} MHz")
print(f"§11: f0 = 4.00 GHz: beta l = {math.degrees(bl):.1f} deg, Z0 tan(beta l) = {Z11 * math.tan(bl):.1f} ohm -> C_tip = {Ct * 1e12:.3f} pF; "
      f"C_eq = {Ceq11 * 1e12:.3f} pF, L_eq = {Leq11 * 1e9:.2f} nH (ideal lambda/4 line pi/(4 w0 Z0) = {math.pi / (4 * w11 * Z11) * 1e12:.3f} pF)")
f11b = 3950.0
r11 = (4000.0 / f11b) ** 2 - 1
er11 = 2.5
print(f"§11: a sample moves f0 by -50 MHz: (f0/f)^2 - 1 = {r11:.4f} -> dC = {Ceq11 * r11 * 1e15:.1f} fF = {100 * r11:.2f}% of C_eq; "
      f"small-shift form 2 C_eq |df|/f0 = {2 * Ceq11 * 50 / 4000 * 1e15:.1f} fF; with er = {er11}: eta = 2|df/f0|/(er - 1) = {100 * 2 * 50 / 4000 / (er11 - 1):.2f}%")
# 끝 위의 빈 구멍 (반지름 4 mm)은 cutoff 아래의 둥근 waveguide / the empty bore above the tip (radius 4 mm) is a round waveguide below cutoff
R11, gap11 = 4.0e-3, 10.0e-3
k11 = w11 / C0
for name, xmn in (("TE11", 1.841184), ("TM01", 2.404826)):
    kc = xmn / R11
    alpha = math.sqrt(kc ** 2 - k11 ** 2)
    print(f"§11: bore radius 4 mm, {name}: cutoff {kc * C0 / (2 * math.pi) / 1e9:.1f} GHz; at 4 GHz 1/alpha = {1e3 / alpha:.2f} mm, "
          f"energy halves every {1e3 * math.log(2) / (2 * alpha):.2f} mm, 10 mm up: field {20 * math.log10(math.exp(-alpha * gap11)):.0f} dB")

# 13절: 좁은 선 (Q_L 1000, κ 4 MHz, A 0.4)과 넓은 선 (Q_L 100, κ 40 MHz, A 0.8)
# §13: a narrow line (Q_L 1000, κ 4 MHz, A 0.4) and a wide line (Q_L 100, κ 40 MHz, A 0.8)
for nm, kap13, A13 in (("narrow", 4.0, 0.4), ("wide", 40.0, 0.8)):
    for chi in (2.0, 1.0):
        x = 2 * chi / kap13
        d = 2 * A13 * x / (1 + x * x)
        print(f"§13 {nm}: kappa {kap13:.0f} MHz, A {A13}, chi {chi:.0f} MHz: theta0 = {math.degrees(math.atan(x)):.2f} deg; "
              f"|S_e - S_g| at f0 = {d:.3f} = {d / A13:.3f} A")

# ───────── 실험 절을 줄이며 이론으로 옮긴 숫자 (2026-12-16 오후, DP msgs 743/745) ─────────
# ───────── numbers moved into theory when the lab part was cut to one section (2026-12-16 afternoon, DP msgs 743/745) ─────────
head("lab sections removed: textbook numbers now in §10, §11 and the questions")


def two_port(Qi, Qe1, Qe2):
    # 내부 Q와 port Q 둘 → Q_L, 몫, resonance에서 S11 (부호 포함), S21
    # Internal Q and two port Qs → Q_L, shares, S11 at f0 (with sign), S21
    G = 1 / Qi + 1 / Qe1 + 1 / Qe2
    k1, k2, ki = (1 / Qe1) / G, (1 / Qe2) / G, (1 / Qi) / G
    return 1 / G, k1, k2, ki, 1 - 2 * k1, 2 * math.sqrt(k1 * k2)


# 10절: S11 원과 coupling (Q_i 2000, Q_e2 6000 → port 1이 보는 loss Q = 1500)
# §10: the S11 circle and the coupling (Q_i 2000, Q_e2 6000 → the loss seen from port 1 has Q = 1500)
print(f"§10: Q_i 2000, Q_e2 6000 -> 1/(1/2000 + 1/6000) = {1 / (1 / 2000 + 1 / 6000):.0f} (what port 1 sees as loss)")
for nm, Qe1 in (("under", 4500.0), ("critical", 1500.0), ("over", 500.0)):
    QL, k1, k2, ki, s11, s21 = two_port(2000.0, Qe1, 6000.0)
    # S11 원: 중심 1 − κ1/κ, 반지름 κ1/κ; 원점을 품는가 / S11 circle: centre 1 − κ1/κ, radius κ1/κ; does it enclose the origin
    ph = [ang(1 - 2 * k1 / (1 + 1j * y)) for y in np.linspace(-200, 200, 40001)]
    span = max(ph) - min(ph)
    print(f"§10 {nm}: Q_e1 {Qe1:.0f}: Q_L = {QL:.0f} (FWHM at 4000 MHz {4000 / QL:.2f} MHz); k1 : k2 : ki = {k1:.3f} : {k2:.3f} : {ki:.3f}; "
          f"S11(f0) = {s11:+.3f}, |S21(f0)| = {s21:.3f}; S11 circle centre {1 - k1:.3f}, radius {k1:.3f}, "
          f"encloses 0: {k1 > 0.5}; S11 phase range over the sweep {span:.0f} deg")

# 11절: 같은 sample (η = 1.67%)의 loss와 이동 → tan δ (η가 빠진다)
# §11: loss and shift of the same sample (η = 1.67%) → tan δ (η cancels)
eta11 = 2 * 50 / 4000 / (er11 - 1)
for td in (0.001, 0.01):
    dinv = eta11 * er11 * td
    print(f"§11: er {er11}, eta {100 * eta11:.2f}%, tan d {td}: d(1/Q_i) = {dinv:.3e}; Q_i 2000 -> {1 / (1 / 2000 + dinv):.0f}; "
          f"ratio d(1/Q_i)/(|df|/f0) = {dinv / (50 / 4000):.4f} = 2 er tan d/(er - 1) = {2 * er11 * td / (er11 - 1):.4f}")
# 11절: 끝 위 rod 끝의 에너지 밀도 (TM01, 반지름 4 mm) / §11: energy density at a rod end above the tip (TM01, radius 4 mm)
a01 = math.sqrt((2.404826 / R11) ** 2 - k11 ** 2)
for z in (2.0, 3.0, 5.0):
    print(f"§11: TM01, R 4 mm: energy density {z:.0f} mm above the tip = {100 * math.exp(-2 * a01 * z * 1e-3):.2f}% of the tip value")
# 11절 그림: 50 Ω 공기 coax, 바깥 반지름 4 mm → 기둥 반지름 / §11 figure: 50 Ω air coax with outer radius 4 mm → post radius
print(f"§11 figure: post radius = 4 mm / exp(50/60) = {4 / math.exp(50 / 60):.3f} mm")
# 11절 그림의 sample 단추: 끝-부하 line을 정확히 풀어 −50, −100 MHz가 되는 ΔC
# §11 figure sample buttons: ΔC that gives −50 and −100 MHz from the exact tip-loaded line
for fs in (3950.0, 3900.0):
    ws = 2 * math.pi * fs * 1e6
    dC = 1 / (ws * Z11 * math.tan(ws * l11 / C0)) - Ct
    print(f"§11 figure: f = {fs:.0f} MHz: exact dC = {dC * 1e15:.2f} fF; LC form C_eq((f0/f)^2 - 1) = {Ceq11 * ((4000 / fs) ** 2 - 1) * 1e15:.2f} fF")

# 문제 / questions
print(f"Q2: 720 deg over 400 MHz -> tau = {720 / 360 / 400e6 * 1e9:.2f} ns -> at 0.70c {720 / 360 / 400e6 * 0.70 * C0:.2f} m")
print(f"Q3: f0 4000 MHz, Q_L 400 (FWHM 10 MHz), 1.0 ns left: extra phase across the FWHM = {360 * 1e-9 * 10e6:.1f} deg; across +-3.5 FWHM = {360 * 1e-9 * 70e6:.1f} deg")
print(f"Q5: er 2.7, -60 MHz at 4000 MHz: eta = 2 x {60 / 4000:.4f} / 1.7 = {100 * 2 * 60 / 4000 / 1.7:.2f}%")
print(f"Q6: chi 1 MHz, kappa 10 MHz: theta0 = {math.degrees(math.atan(2 * 1 / 10)):.1f} deg; 45 deg needs chi = kappa/2 = 5 MHz")
print(f"Q10: -100 MHz from 4000 MHz with C_eq {Ceq11 * 1e12:.3f} pF: dC = {Ceq11 * ((4000 / 3900) ** 2 - 1) * 1e12:.4f} pF; "
      f"TM01 energy 3 mm above the tip: {100 * math.exp(-2 * a01 * 3e-3):.1f}%")
