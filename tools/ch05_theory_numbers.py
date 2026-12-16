# 5장 새 이론 (분해능, 시간으로 본 mode, mode 번호 맞춤, D와 readout, group index)의 숫자를 다시 계산한다
# Recompute the numbers of the new theory in chapter 5 (resolution, the time picture, mode-number fit,
# D versus readout, group index)
# 근거 / sources: 2026/1-4 Spectrometer/Essential/Lab 1.4 Spectrometer V3.pptx slides 9, 19, 21, 22 ·
#   ENEE486 Lecture #7 slide 24 · ENEE 789Q Lecture 15 slide 13 · June _10/Spectrometer.m (peak list) ·
#   August 26 2026/Green5 000 T=20.csv, V8 000.csv, V9 808  24mA.csv, V10 808 30mA.csv · June _10/File4__532.csv
# csv는 읽기만 한다 / the csv files are only read
# 실행 / run: python3 tools/ch05_theory_numbers.py
import csv, os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "..", "..", "..", "UMD", "ENEE493 - Quantum", "2026", "1-4 Spectrometer")
C0 = 2.99792458e8
out = []


def P(k, v=None):
    # 결과 한 줄 저장 / store one result line
    out.append((k, v))


def load(rel):
    # "Type,Index,Value": 두 번째 열 = pixel, 세 번째 열 = 세기 (ch05_data.py와 같은 방법)
    # "Type,Index,Value": column 2 = pixel, column 3 = intensity (same reader as ch05_data.py)
    xs, ys = [], []
    with open(os.path.join(SRC, rel), encoding="latin-1") as f:
        for row in csv.reader(f):
            try:
                xs.append(int(float(row[1]))); ys.append(float(row[2]))
            except (ValueError, IndexError):
                pass
    return np.array(xs), np.array(ys)


def fwhm(x, y, i):
    # i번째 점의 peak에서 반 높이 폭 (선형 보간)
    # Full width at half maximum of the peak at index i (linear interpolation)
    h = y[i] / 2
    l = i
    while l > 0 and y[l] > h:
        l -= 1
    r = i
    while r < len(y) - 1 and y[r] > h:
        r += 1
    xl = x[l] + (h - y[l]) / (y[l + 1] - y[l]) * (x[l + 1] - x[l])
    xr = x[r - 1] + (y[r - 1] - h) / (y[r - 1] - y[r]) * (x[r] - x[r - 1])
    return xr - xl


# 1. 장치 함수 = zeroth order의 slit 상 (8월 26일) / instrument function = zeroth-order slit image (Aug 26)
x, y = load("August 26 2026/Green5 000 T=20.csv")
i0 = int(np.argmax(y))
w0 = fwhm(x, y, i0)
P("Green5 000 (Aug 26) zeroth order: peak pixel, FWHM px", (int(x[i0]), round(w0, 2)))
win = slice(i0 - 7, i0 + 7)
prof = y[win] / y[i0]
cen = float(np.sum(x[win] * y[win]) / np.sum(y[win]))
P("slit profile pixels", x[win].tolist())
P("slit profile (max = 1), for ch05.js SLIT", [round(v, 3) for v in prof])
P("profile centroid px (offset from peak)", (round(cen, 2), round(cen - x[i0], 2)))
x8, y8 = load("August 26 2026/V8 000.csv")
i8 = int(np.argmax(y8))
P("V8 000 (Aug 26, violet zeroth order): peak px, FWHM px", (int(x8[i8]), round(fwhm(x8, y8, i8), 2)))
x6, y6 = load("August 26 2026/Green6 001 T=20.csv")
i6 = int(np.argmax(y6))
P("Green6 001: peak px, FWHM px", (int(x6[i6]), round(fwhm(x6, y6, i6), 2)))
# 납작한 꼭대기 모양이라 높이에 따라 폭이 다르다 / a flat-topped shape: the width depends on the height where it is measured
def width_at(xx, yy, frac):
    # 최대의 frac 높이에서 잰 폭 / width at frac of the maximum
    i = int(np.argmax(yy)); h = frac * yy[i]
    l = i
    while l > 0 and yy[l] > h:
        l -= 1
    r = i
    while r < len(yy) - 1 and yy[r] > h:
        r += 1
    return (xx[r - 1] + (yy[r - 1] - h) / (yy[r - 1] - yy[r]) * (xx[r] - xx[r - 1])) - (xx[l] + (h - yy[l]) / (yy[l + 1] - yy[l]) * (xx[l + 1] - xx[l]))


for lab, (xx, yy) in (("Green5 000", (x, y)), ("V8 000", (x8, y8)), ("Green6 001", (x6, y6))):
    P(f"{lab}: width at 50% / 25% / 10% of max (px)", tuple(round(width_at(xx.astype(float), yy, fr), 2) for fr in (0.5, 0.25, 0.1)))
D26 = 629.6 - 506.8
P("D (Aug 26) = 629.6 − 506.8 px/nm (page §3)", round(D26, 1))

# 2. 분해능 δλ = w/(mD) / resolution
for m in (1, 2):
    P(f"slit-image width {round(w0, 1)} px in order {m}: δλ = w/(mD) nm", round(w0 / (m * D26), 4))
# 실제 peak 폭 / real peak widths
xv, yv = load("August 26 2026/V9 808  24mA.csv")
from_px = [i for i in range(1, len(yv) - 1) if yv[i] >= 0.3 * yv.max() and yv[i] >= yv[i - 1] and yv[i] > yv[i + 1]]
wv = [fwhm(xv, yv, i) for i in from_px]
P("violet 24 mA (2nd order) peaks above 30%: count, FWHM px min–median–max", (len(wv), round(min(wv), 1), round(float(np.median(wv)), 1), round(max(wv), 1)))
P("  in nm (÷ 2D)", (round(min(wv) / (2 * D26), 3), round(float(np.median(wv)) / (2 * D26), 3), round(max(wv) / (2 * D26), 3)))
xg, yg = load("June _10/File4__532.csv")
gpk = [698, 709, 745, 756, 768]
wg = [fwhm(xg, yg, int(np.where(xg == p)[0][0])) for p in gpk]
P("green June 10 peaks FWHM px", [round(v, 1) for v in wg])
P("  in nm (÷ 81.5)", [round(v / 81.5, 3) for v in wg])

# 3. mode 빗을 풀 수 있나 / can the comb be resolved?
sp24 = 19  # ch05_data.py v24_spacing_px (autocorrelation)
dl_v = sp24 / (2 * D26)
P("violet comb spacing 19 px (2nd order) → Δλ nm", round(dl_v, 4))
P("same comb in 1st order px", sp24 / 2)
dl_g = 0.143
P("green Δλ 0.143 nm × 81.5 px/nm = px", round(dl_g * 81.5, 2))


def contrast_gauss(ratio):
    # 같은 높이의 무한 빗, Gaussian (FWHM 1) / infinite equal comb of Gaussians with FWHM 1, spacing = ratio
    sg = 1 / 2.3548
    xx = np.linspace(-ratio / 2, ratio / 2, 2001)
    yy = sum(np.exp(-(xx - k * ratio) ** 2 / (2 * sg ** 2)) for k in range(-40, 41))
    return (yy.max() - yy.min()) / (yy.max() + yy.min())


def contrast_real(spacing, width):
    # 실제 slit 상 (폭을 width로 늘이거나 줄임)으로 같은 높이 빗 / equal comb of the real slit profile scaled to FWHM = width
    xs = (x[win] - cen) * width / w0
    xx = np.linspace(-spacing / 2, spacing / 2, 801)
    yy = np.zeros_like(xx)
    for k in range(-40, 41):
        yy += np.interp(xx - k * spacing, xs, prof, left=0, right=0)
    return (yy.max() - yy.min()) / (yy.max() + yy.min())


for lab, spc, wid in (("violet 2nd order", 19, w0), ("violet as if 1st order", 9.5, w0), ("green 1st order (peak width 6.3 px)", dl_g * 81.5, 6.3)):
    P(f"contrast {lab}: spacing/FWHM, Gaussian, real slit profile", (round(spc / wid, 2), round(contrast_gauss(spc / wid), 3), round(contrast_real(spc, wid), 3)))

for ratio in (1.0, 1.25, 1.5, 1.75, 2.0, 2.5):
    P(f"contrast vs spacing/FWHM = {ratio}: Gaussian, real slit profile", (round(contrast_gauss(ratio), 3), round(contrast_real(ratio * w0, w0), 3)))

# 그림(ch05.js)과 같은 조건: 반올림한 profile, Δλ = 0.0774 nm → 1차 간격 122.8 × 0.0774 = 9.505 px, w = 7.62 px
# Same case as the figure (ch05.js): rounded profile, Δλ = 0.0774 nm → first-order spacing 9.505 px, w = 7.62 px
prof_js = np.array([0, 0.02, 0.235, 0.54, 0.568, 0.583, 0.768, 1, 0.977, 0.827, 0.612, 0.382, 0.179, 0.001])
def contrast_js(spacing, width=7.62):
    xx = np.linspace(0, spacing, 4001); yy = np.zeros_like(xx)
    for k in range(-40, 41):
        yy += np.interp(xx - k * spacing, np.arange(-7, 7) * width / 7.62, prof_js, left=0, right=0)
    return (yy.max() - yy.min()) / (yy.max() + yy.min())
P("figure case: violet first order spacing px, contrast (real profile), Gaussian", (round(122.8 * 0.0774, 3), round(contrast_js(122.8 * 0.0774), 3), round(contrast_gauss(122.8 * 0.0774 / 7.62), 3)))
P("figure case: violet second order spacing px, contrast", (round(2 * 122.8 * 0.0774, 2), round(contrast_js(2 * 122.8 * 0.0774), 3)))

# 4. grating 한계 R = mN / grating limit
for Wmm in (10, 25):
    N = Wmm * 1200
    P(f"lit width {Wmm} mm × 1200/mm: N, δλ(532, m=1), δλ(404.4, m=2) nm", (N, round(532 / N, 4), round(404.4 / (2 * N), 4)))
    P(f"  path difference N m λ (mm) and τ (ps), δν = 1/τ (GHz) at 532, m=1", (round(N * 532e-9 * 1e3, 2), round(N * 532e-9 / C0 * 1e12, 1), round(C0 / (N * 532e-9) / 1e9, 1)))
P("lit width at which grating limit = slit limit (532 nm, m=1), mm", round(532 / (w0 / D26) / 1200, 2))

# 5. 시간으로 본 mode: T = 1/Δν = λ²/(cΔλ) / the time picture
for lab, lam, dl in (("green June 10", 531.5, 0.143), ("violet slide 22", 400, 0.065), ("violet Aug 26", 404.4, dl_v)):
    dnu = C0 * dl * 1e-9 / (lam * 1e-9) ** 2
    T = 1 / dnu
    P(f"{lab}: Δν GHz, T ps, cT mm, mirror cT/2 mm, λ²/(2Δλ) mm", (round(dnu / 1e9, 1), round(T * 1e12, 2), round(C0 * T * 1e3, 2), round(C0 * T / 2 * 1e3, 3), round((lam * 1e-9) ** 2 / (2 * dl * 1e-9) * 1e3, 3)))
P("slide 22 T = 2nL/c with n = 2.4, L = 513 µm (ps)", round(2 * 2.4 * 513e-6 / C0 * 1e12, 2))
P("green carrier ν0 = c/531.5 nm (THz), period (fs)", (round(C0 / 531.5e-9 / 1e12, 0), round(531.5e-9 / C0 * 1e15, 2)))
# envelope F(t)가 T마다 되풀이됨 (무작위 phase) / the envelope repeats every T (random phases)
rng = np.random.default_rng(1)
q = np.arange(7); ph = rng.uniform(0, 2 * np.pi, 7); amp = np.exp(-(q - 3) ** 2 / 8)
F = lambda t: np.sum(amp * np.exp(-2j * np.pi * q * t + 1j * ph))
P("|F(0.37T)|² vs |F(1.37T)|² (random phases)", (round(abs(F(0.37)) ** 2, 6), round(abs(F(1.37)) ** 2, 6)))
V = lambda tau: abs(np.sum(amp ** 2 * np.exp(-2j * np.pi * q * tau))) / np.sum(amp ** 2)
P("V(τ) at 0, T/2, T, 2T for 7 modes", [round(V(t), 4) for t in (0, 0.5, 1, 2)])

# 6. mode 번호 맞춤 (June 10, Spectrometer.m의 peak) / mode-number fit (June 10 peaks from Spectrometer.m)
lam = np.array([531.0466, 531.1816, 531.3276, 531.7626, 531.9077, 532.4806])
P("gaps nm", np.round(np.diff(lam), 4).tolist())
for lab, qq in (("q = 0,1,2,5,6,10 (missing modes)", [0, 1, 2, 5, 6, 10]), ("q = 0,1,2,3,4,5 (no gaps)", [0, 1, 2, 3, 4, 5])):
    qq = np.array(qq, float)
    A = np.vstack([qq, np.ones_like(qq)]).T
    (sl, ic), res_ss, *_ = np.linalg.lstsq(A, lam, rcond=None)
    r = lam - (sl * qq + ic)
    se = np.sqrt(np.sum(r ** 2) / (len(qq) - 2) / np.sum((qq - qq.mean()) ** 2))
    P(f"fit {lab}: slope nm/mode, ± std error, intercept, max |residual| nm", (round(sl, 4), round(se, 4), round(ic, 4), round(float(np.max(np.abs(r))), 4)))
    P("  residuals pm", np.round(r * 1e3, 1).tolist())
P("Spectrometer.m mean of corrected gaps (0.1350, 0.1460, 0.4350/3, 0.1451, 0.5729/4)", round(float(np.mean([0.1350, 0.1460, 0.4350 / 3, 0.1451, (532.4806 - 531.9077) / 4])), 4))
# page 그림의 peak (ch05_data.py) / the page figure's peaks
pk = np.array([650, 698, 709, 745, 756, 768])
lam_pg = 531.2 - (pk - 755) / 81.5
P("page peaks (ch05_data.py) → λ nm", np.round(np.sort(lam_pg), 4).tolist())
qq = np.array([0, 1, 2, 5, 6, 10], float)
lp = np.sort(lam_pg)
A = np.vstack([qq, np.ones_like(qq)]).T
(sl, ic), *_ = np.linalg.lstsq(A, lp, rcond=None)
P("page peaks fit (q with gaps): slope, max |res| nm", (round(sl, 4), round(float(np.max(np.abs(lp - sl * qq - ic))), 4)))

# 7. D가 readout에 따라 바뀜: D(808)/D(000) = cos φ / cos(θ − φ) / D changes with the readout
d = 1e-3 / 1200
for phi in (0, 5, 10):
    p = np.radians(phi)
    th = np.arcsin(808e-9 / (2 * d * np.cos(p)))
    P(f"half-angle φ = {phi}°: grating angle at readout 808 (deg), D(808)/D(000)", (round(np.degrees(th), 1), round(np.cos(p) / np.cos(th - p), 3)))
P("readout 808 in second order = λ (nm)", 808 / 2)
P("violet spacing if D at 808 were 1.143 × 122.8 (nm)", round(19 / (2 * D26 * 1.143), 4))

# 8. group index 주의: 공진기 길이 식 / group index caveat
P("violet λ²/(2Δλ) with slide 19's 0.065 nm at 405 nm (mm) = n_g L", round((405e-9) ** 2 / (2 * 0.065e-9) * 1e3, 3))
P("page §4 L = λ²/(2 n Δλ), n = 2.53 (µm)", round((405e-9) ** 2 / (2 * 2.53 * 0.065e-9) * 1e6, 0))


# 9. 이론 부분의 교과서 숫자 예 (2026-12-16 정리: 이론에는 실험 숫자를 쓰지 않는다)
# Textbook-number examples of the theory part (2026-12-16 restructure: no lab numbers in theory)
P("— textbook examples (theory part) —")
# §3 보정: D = 100 px/nm, 기준 532.00 nm = pixel 750 / calibration example
Dt, Xr, Lr = 100.0, 750, 532.00
for X in (736, 764):
    P(f"§3 λ(X = {X}) = 532.00 − (X − 750)/100 nm", round(Lr - (X - Xr) / Dt, 2))
P("§3 14-px gap → nm", round(14 / Dt, 3))
# §3 mode 번호 맞춤 교과서 예: q = 0,1,2,4,5,8 (빈 mode 3, 6, 7) / mode-number fit, textbook peaks
lam_t = np.array([531.303, 531.438, 531.581, 531.856, 532.002, 532.420])
P("§3 textbook peaks nm", lam_t.tolist())
P("§3 textbook gaps nm", np.round(np.diff(lam_t), 3).tolist())
for lab, qq in (("q = 0,1,2,4,5,8 (missing 3, 6, 7)", [0, 1, 2, 4, 5, 8]), ("q = 0..5 (no gaps)", [0, 1, 2, 3, 4, 5])):
    qq = np.array(qq, float)
    A = np.vstack([qq, np.ones_like(qq)]).T
    (sl, ic), *_ = np.linalg.lstsq(A, lam_t, rcond=None)
    r = lam_t - (sl * qq + ic)
    se = np.sqrt(np.sum(r ** 2) / (len(qq) - 2) / np.sum((qq - qq.mean()) ** 2))
    P(f"§3 textbook fit {lab}: slope nm/mode, ± se, max |residual| pm", (round(sl, 4), round(se, 4), round(float(np.max(np.abs(r))) * 1e3, 1)))
# §3 D와 readout: readout 800 nm, 1200/mm / D versus readout at 800 nm
for phi in (0, 10):
    p = np.radians(phi)
    th = np.arcsin(800e-9 / (2 * d * np.cos(p)))
    P(f"§3 φ = {phi}°: grating angle at readout 800 (deg), D(800)/D(000)", (round(np.degrees(th), 1), round(np.cos(p) / np.cos(th - p), 3)))
# §4 GaN diode: 405 nm, n = 2.5, L = 0.50 mm / textbook diode
lt, nt, Lt = 405e-9, 2.5, 0.50e-3
dlt = lt ** 2 / (2 * nt * Lt)
P("§4 diode 405 nm, n = 2.5, L = 0.50 mm: Δλ nm, Δν GHz, nL mm", (round(dlt * 1e9, 4), round(C0 / (2 * nt * Lt) / 1e9, 1), round(nt * Lt * 1e3, 3)))
P("§4 λ²/(2Δλ) mm (= nL)", round(lt ** 2 / (2 * dlt) * 1e3, 3))
# §6 분해능: w = 8 px, D = 100 px/nm / resolution with textbook numbers
wt = 8.0
for m in (1, 2):
    P(f"§6 δλ = w/(mD), w = 8 px, D = 100, m = {m} (nm)", round(wt / (m * Dt), 3))
for lab, dl, m in (("diode 0.0656 nm, m = 1", dlt * 1e9, 1), ("diode 0.0656 nm, m = 2", dlt * 1e9, 2), ("green 0.14 nm, m = 1", 0.14, 1)):
    spc = m * Dt * dl
    P(f"§6 {lab}: ΔX px, ΔX/w, Gaussian contrast", (round(spc, 1), round(spc / wt, 2), round(contrast_gauss(spc / wt), 2)))
N = 25 * 1200
P("§6 grating 25 mm × 1200/mm: N, δλ(532, m = 1) nm, ratio to slit limit 0.080 nm", (N, round(532 / N, 4), round(532 / N / 0.08, 2)))
P("§6 lit width where the grating limit equals 0.080 nm (532 nm, m = 1), mm", round(532 / 0.08 / 1200, 1))
# §7, §8 초록 DPSS Δλ = 0.14 nm at 532 nm, 보라 = §4 diode / green comb and the §4 diode
for lab, lam_, dl in (("green 0.14 nm at 532", 532.0, 0.14), ("violet §4 diode at 405", 405.0, dlt * 1e9)):
    dnu = C0 * dl * 1e-9 / (lam_ * 1e-9) ** 2
    T = 1 / dnu
    P(f"§7–8 {lab}: Δν GHz, T ps, cT mm, Δz_rev mm", (round(dnu / 1e9, 1), round(T * 1e12, 2), round(C0 * T * 1e3, 2), round((lam_ * 1e-9) ** 2 / (2 * dl * 1e-9) * 1e3, 3)))
P("§8 carrier c/532 nm THz, period fs", (round(C0 / 532e-9 / 1e12, 1), round(532e-9 / C0 * 1e15, 3)))

# 10. 실험 절 정리 (2026-12-16 오후): 새 11절 threshold 이론과 14절 질문 3–6 (교과서 숫자)
# Lab restructure (2026-12-16 afternoon): new §11 threshold theory and §14 questions 3–6 (textbook numbers)
P("— §11 threshold and §14 questions (textbook) —")
(I1, P1), (I2, P2) = (32.0, 2.0), (36.0, 6.0)
eta = (P2 - P1) / (I2 - I1); Ith = I1 - P1 / eta
hnu = 6.62607015e-34 * C0 / 405e-9 / 1.602176634e-19
P("§11 two points: η_s mW/mA, I_th mA, hν(405) eV, η_d", (eta, Ith, round(hnu, 3), round(eta / hnu, 3)))
Pm = lambda I: 0.0005 * min(I, 30) + 1.0 * max(0, I - 30)
P("§11 model: P(24) µW, P(29) µW, P(31) mW, P(33) mW, I/I_th at 24", (round(Pm(24) * 1e3, 1), round(Pm(29) * 1e3, 1), round(Pm(31), 3), round(Pm(33), 3), round(24 / 30, 2)))
P("§14 Q4: η_s (33 − 30) mW", 1.0 * (33 - 30))
lam_q3 = np.array([655.000, 655.122, 655.359, 655.478, 655.841])
P("§14 Q3 gaps nm", np.round(np.diff(lam_q3), 3).tolist())
for lab, qq in (("q = 0,1,3,4,7", [0, 1, 3, 4, 7]), ("q = 0..4 (no gaps)", [0, 1, 2, 3, 4])):
    qq = np.array(qq, float)
    A = np.vstack([qq, np.ones_like(qq)]).T
    (sl, ic), *_ = np.linalg.lstsq(A, lam_q3, rcond=None)
    r = lam_q3 - (sl * qq + ic)
    P(f"§14 Q3 fit {lab}: slope nm/mode, max |residual| pm", (round(sl, 4), round(float(np.max(np.abs(r))) * 1e3, 1)))
P("§14 Q5: nL = λ²/(2Δλ), 532 nm, 0.14 nm (mm)", round(532e-9 ** 2 / (2 * 0.14e-9) * 1e3, 3))
dlq6 = 532e-9 ** 2 / (2 * 1.0e-3) * 1e9
P("§14 Q6: Δλ from 1.0 mm revivals (nm), D = 12 px / Δλ (px/nm)", (round(dlq6, 4), round(12 / dlq6, 1)))

for k, v in out:
    print(f"{k}: {v}" if v is not None else k)
