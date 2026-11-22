# 6장 Nonlinear Optics의 예제 숫자를 계산한다 (page의 숫자는 모두 여기서 나온다)
# Compute the worked-example numbers of chapter 6 Nonlinear Optics (every number on the page comes from here)
# 실행 / run: python3 tools/ch06_numbers.py
import math
import numpy as np

# BBO Sellmeier 식: 수업 자료 BBO_index.m과 같은 계수 (λ는 µm)
# BBO Sellmeier equations: same coefficients as the course file BBO_index.m (λ in µm)
def bbo(lam):
    no = math.sqrt(2.7359 + 0.01878 / (lam**2 - 0.01822) - 0.01354 * lam**2)
    ne = math.sqrt(2.3753 + 0.01224 / (lam**2 - 0.01667) - 0.01516 * lam**2)
    return no, ne

# 각도 θ에서 extraordinary 굴절률 (광축과 k가 이루는 각)
# Extraordinary index at angle θ between the optic axis and k
def ne_theta(no, ne, th):
    return 1 / math.sqrt(math.cos(th)**2 / no**2 + math.sin(th)**2 / ne**2)

# Type I 위상 정합 각: ne(θ, λ/2) = no(λ)
# Type I phase-matching angle: ne(θ, λ/2) = no(λ)
def theta_pm(lam):
    no1, _ = bbo(lam)
    no2, ne2 = bbo(lam / 2)
    s2 = (no1**-2 - no2**-2) / (ne2**-2 - no2**-2)
    return math.asin(math.sqrt(s2))

# 결정 안 각도 θ, 길이 L (mm)에서 Δk L / 2 (BBO_index.m의 DeltaK와 같은 정의)
# ΔkL/2 at internal angle θ and length L (mm) (same definition as DeltaK in Phase_Match_BBO.m)
def half_dkL(lam, th, L_mm):
    no1, _ = bbo(lam)
    no2, ne2 = bbo(lam / 2)
    kP = 1e3 * 2 * math.pi * L_mm * no1 / lam
    kS = 1e3 * 2 * math.pi * L_mm * ne_theta(no2, ne2, th) / (lam / 2)
    return 0.5 * (2 * kP - kS)

def sinc2(x):
    return 1.0 if abs(x) < 1e-12 else (math.sin(x) / x)**2

# sinc² 곡선의 반치폭 (FWHM)을 수치로 찾는다
# Find the FWHM of a sinc² curve numerically
def fwhm(xs, ys):
    ys = np.asarray(ys); i0 = int(np.argmax(ys)); half = ys[i0] / 2
    i = i0
    while i > 0 and ys[i] > half: i -= 1
    j = i0
    while j < len(ys) - 1 and ys[j] > half: j += 1
    return xs[j] - xs[i]

print("=== 1. BBO 굴절률 / BBO indices (course Sellmeier) ===")
for lam in (0.405, 0.810):
    no, ne = bbo(lam)
    print(f"λ = {lam*1e3:.0f} nm: no = {no:.4f}, ne = {ne:.4f}, Δn = no − ne = {no-ne:.4f}")
no1, ne1 = bbo(0.810); no2, ne2 = bbo(0.405)

print("\n=== 2. 위상 정합이 없을 때 coherence length / coherence length without phase matching ===")
# 둘 다 ordinary일 때 Δk = 2kω − k2ω = (4π/λ)(nω − n2ω), Lc = π/|Δk| = λ/(4|Δn|)
# Both ordinary: Δk = (4π/λ)(nω − n2ω), Lc = π/|Δk| = λ/(4|Δn|)
dn = no2 - no1
Lc = 0.810 / (4 * dn)
print(f"no(405) − no(810) = {dn:.4f} → Lc = λ/(4Δn) = {Lc:.2f} µm; 3 mm = {3000/Lc:.0f} Lc")

print("\n=== 3. 위상 정합 각 / phase-matching angle ===")
th = theta_pm(0.810)
print(f"θpm(810 nm) = {math.degrees(th):.3f}° (slide: ~29°, MATLAB note 28.815° for SPDC at 404 nm)")
print(f"check: ne(θpm, 405) = {ne_theta(no2, ne2, th):.5f}, no(810) = {no1:.5f}")
for lam in (0.800, 0.805, 0.810, 0.8124, 0.815, 0.820):
    print(f"  λ = {lam*1e3:.1f} nm → θpm = {math.degrees(theta_pm(lam)):.3f}°")

print("\n=== 4. 각도 허용 폭 (L = 3 mm) / angular acceptance ===")
ths = np.linspace(th - math.radians(0.5), th + math.radians(0.5), 200001)
for L in (1, 3, 10):
    y = [sinc2(half_dkL(0.810, t, L)) for t in ths]
    w = math.degrees(fwhm(ths, y))
    print(f"L = {L} mm: internal FWHM = {w:.4f}° → external ≈ no(810)×internal = {w*no1:.4f}°")

print("\n=== 5. 파장 허용 폭 (각도 고정) / spectral acceptance at fixed angle ===")
lams = np.linspace(0.800, 0.820, 200001)
for L in (1, 3, 10):
    y = [sinc2(half_dkL(l, th, L)) for l in lams]
    print(f"L = {L} mm: FWHM = {fwhm(lams, y)*1e3:.3f} nm (pump wavelength)")

print("\n=== 6. 온도 20 → 30 °C: 810 nm laser가 2.4 nm 길어질 때 / laser 2.4 nm longer at 30 °C ===")
d_int = math.degrees(theta_pm(0.8124) - theta_pm(0.810))
print(f"Δθpm internal = {d_int:.4f}°, external ≈ {d_int*no1:.4f}°")
ticks = 32; deg_per_rev = 0.3; ticks_per_rev = 50
meas = ticks / ticks_per_rev * deg_per_rev
print(f"2025 measured: {ticks} ticks × {deg_per_rev}°/{ticks_per_rev} = {meas:.3f}°")
# 측정 각을 내부각으로 바꿔 같은 |Δθ|를 주는 Δλ를 찾는다 (θpm은 λ가 길어지면 작아진다)
# Turn the measured angle into an internal angle and find the Δλ giving the same |Δθ| (θpm falls as λ grows)
def dlam_for(dth_int):
    lo, hi = 0.810, 0.880
    for _ in range(80):
        mid = (lo + hi) / 2
        if th - theta_pm(mid) < dth_int: lo = mid
        else: hi = mid
    return (lo - 0.810) * 1e3
print(f"wavelength shift the measured tilt implies: {dlam_for(math.radians(meas / no1)):.2f} nm (scale = external tilt)"
      f" or {dlam_for(math.radians(meas)):.2f} nm (if it were internal)")
print(f"external FWHM 0.1018° in knob ticks: {0.1018 / (deg_per_rev / ticks_per_rev):.0f} ticks; 2.4 nm shift = {abs(d_int*no1) / (deg_per_rev / ticks_per_rev):.0f} ticks")
print(f"dθpm/dλ internal = {math.degrees(theta_pm(0.811)-theta_pm(0.809))/2:.4f} °/nm")

print("\n=== 7. walk-off 각 / walk-off angle of the 405 nm e-ray ===")
n_t = ne_theta(no2, ne2, th)
rho = math.atan(n_t**2 / 2 * (1 / ne2**2 - 1 / no2**2) * math.sin(2 * th))
print(f"ρ = {math.degrees(abs(rho)):.2f}° ; over 3 mm the 405 beam shifts {3e3*math.tan(abs(rho)):.0f} µm")

print("\n=== 8. 변환 효율 추정 (평면파, 약한 변환) / conversion estimate (plane wave, undepleted) ===")
# P2ω = 2 ω² d² L² Pω² / (ε0 c³ n³ π w²)  (Gaussian beam, L ≪ Rayleigh length)
eps0, c, h = 8.8541878128e-12, 2.99792458e8, 6.62607015e-34
lam = 810e-9; om = 2 * math.pi * c / lam; d = 2.0e-12; L = 3e-3; n = no1
K = 2 * om**2 * d**2 * L**2 / (eps0 * c**3 * n**3)
E405 = h * c / 405e-9
print(f"K = 2ω²d²L²/(ε0c³n³) = {K:.3e} m²/W  (d_eff = 2.0 pm/V, L = 3 mm, n = {n:.3f})")
for P in (0.005, 0.010, 0.020):
    for w in (50e-6, 100e-6, 300e-6, 1e-3):
        P2 = K * P**2 / (math.pi * w**2)
        print(f"  P = {P*1e3:.0f} mW, w = {w*1e6:.0f} µm: P2ω = {P2:.2e} W = {P2/E405:.2e} photons/s, η = {P2/P:.2e}")
zR = math.pi * (100e-6)**2 * n / lam
print(f"Rayleigh length for w = 100 µm in BBO: {zR*1e3:.1f} mm (≫ 3 mm, so the near-field formula holds)")
print(f"405 nm photon energy = {E405:.3e} J; 810 nm = {h*c/lam:.3e} J (ratio {E405/(h*c/lam):.3f})")

print("\n=== 9. 2025 실제 data / Fall 2025 student data (2025-09-24) ===")
P = np.array([5, 10, 20.0]); N = np.array([12e3, 45e3, 173e3]); bg = 400
slope, icpt = np.polyfit(np.log10(P), np.log10(N - bg), 1)
print(f"counts − background vs P: log-log slope = {slope:.3f}, N = {10**icpt:.1f} × P^{slope:.2f}")
k2 = np.sum((N - bg) * P**2) / np.sum(P**4)
print(f"fit N = a P² (through 0): a = {k2:.1f} counts/s/mW² → 5/10/20 mW: {[round(k2*p*p) for p in P]}")
print(f"ratios: 10/5 mW = {N[1]/N[0]:.2f}, 20/10 mW = {N[2]/N[1]:.2f} (P² predicts 4)")
I = np.array([55.5, 64.7, 68.5, 73.7, 84.3]); Pw = np.array([0.98, 1.99, 5.03, 10, 20])
m, b0 = np.polyfit(I[1:], Pw[1:], 1)
print(f"L–I above threshold (4 points from 64.7 mA): slope {m:.3f} mW/mA, I_th = {-b0/m:.1f} mA")
m2, b2 = np.polyfit(I[2:], Pw[2:], 1)
print(f"L–I (3 points from 68.5 mA): slope {m2:.3f} mW/mA, I_th = {-b2/m2:.1f} mA")
print(f"SHG at 20 mW as power: {173e3*E405:.2e} W of 405 nm counted (before detector efficiency)")

print("\n=== 10. 비대칭 potential 진동자의 배음 / harmonics of the anharmonic oscillator (§1) ===")
# ẍ = −x − a x² (V = x²/2 + a x³/3), x(0) = x0, ẋ(0) = 0. RK4로 풀고 한 주기를 Fourier 분해
# ẍ = −x − a x², start at rest at x0. Solve with RK4 and Fourier-analyse one period
def osc(a, x0, dt=1e-3):
    def f(s): return np.array([s[1], -s[0] - a * s[0]**2])
    s = np.array([x0, 0.0]); t = 0.0; xs = [x0]; ts = [0.0]; crossed = 0; prev_v = 0.0
    while True:
        k1 = f(s); k2 = f(s + dt / 2 * k1); k3 = f(s + dt / 2 * k2); k4 = f(s + dt * k3)
        s = s + dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4); t += dt; xs.append(s[0]); ts.append(t)
        if prev_v < 0 and s[1] >= 0: crossed += 1
        if crossed == 1 and prev_v > 0 and s[1] <= 0: break   # 다시 x0로 돌아옴 / back at x0
        prev_v = s[1]
    T = ts[-1]; xs = np.array(xs); ts = np.array(ts)
    cf = [np.trapezoid(xs * np.cos(2 * np.pi * n * ts / T), ts) * (1 if n == 0 else 2) / T for n in range(4)]
    return T, cf
for a, x0 in ((0.49, 0.9), (0.49, 0.45), (0.3, 0.2), (0.3, 0.4), (0.0, 0.9)):
    T, cf = osc(a, x0)
    print(f"a = {a}, x0 = {x0}: period {T:.3f} (2π = 6.283), DC {cf[0]:+.4f}, 1ω {cf[1]:.4f}, 2ω {cf[2]:+.4f}, 3ω {cf[3]:+.5f}, 2ω/1ω {cf[2]/cf[1]:.4f}"
          f" | small-a theory: DC −a x0²/2 = {-a*x0**2/2:+.4f}, 2ω a x0²/6 = {a*x0**2/6:+.4f}")

print("\n=== 11. 위상 정합 각 예제의 중간 숫자 / intermediate numbers for the θpm example (§5) ===")
A = no1**-2; B = no2**-2; C = ne2**-2
print(f"1/no(810)² = {A:.5f}, 1/no(405)² = {B:.5f}, 1/ne(405)² = {C:.5f}")
print(f"sin²θ = ({A:.5f} − {B:.5f}) / ({C:.5f} − {B:.5f}) = {A-B:.5f}/{C-B:.5f} = {(A-B)/(C-B):.5f} → θ = {math.degrees(math.asin(math.sqrt((A-B)/(C-B)))):.2f}°")

print("\n=== 12. 다시 기울이지 않으면 남는 신호 / signal left without re-tilting (§6, Q4) ===")
for dl in (0.5, 1.0, 2.4, 3.27):
    print(f"λ +{dl} nm at the 810 nm angle (L = 3 mm): {sinc2(half_dkL(0.810 + dl * 1e-3, th, 3)) * 100:.1f}%")

print("\n=== 13. photon 수 / photon numbers (§3, §7, Q6, Q7) ===")
Eir = h * c / 810e-9
print(f"810 nm photon {Eir/1.602176634e-19:.3f} eV; 405 nm {E405/1.602176634e-19:.3f} eV")
print(f"20 mW at 810 nm = {0.02/Eir:.3e} photons/s; counted SHG 1.73e5/s → ratio {1.73e5/(0.02/Eir):.2e}")
print(f"counted / PDE(405) 0.08 = {1.73e5/0.08:.2e} photons/s reaching the SPD")
P2_300 = K * 0.02**2 / (math.pi * (300e-6)**2)
print(f"w = 0.3 mm estimate {P2_300/E405:.2e}/s → counted/made = {1.73e5/(P2_300/E405):.2e}")
print(f"pump/SH photon ratio at w = 0.3 mm: {(0.02/Eir)/(P2_300/E405):.2e} → OD needed at 810 to bring the pump below the SH: {math.log10((0.02/Eir)/(P2_300/E405)):.1f}")

print("\n=== 14. photon 통계 예제 값 (Poisson, 평균 1730 = 173 kcounts/s × 10 ms) / Poisson example values ===")
rng = np.random.default_rng(6)
v = rng.poisson(1730, 10)
print("values:", list(map(int, v)), f"mean {v.mean():.1f}, variance (n−1) {v.var(ddof=1):.1f}, Fano {v.var(ddof=1)/v.mean():.2f}")
