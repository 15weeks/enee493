# 6장 이론 보충 (4절 Maxwell → coupled-amplitude 식, 10절 parametric amplifier, 1·6·8절 추가 예제)의 숫자
# Numbers for the chapter 6 theory additions (§4 Maxwell → coupled-amplitude equation, §10 parametric amplifier,
# extra examples in §1, §6 and §8)
# 실행 / run: python3 tools/ch06_theory_numbers.py
import math

# 물리 상수 / physical constants
C0 = 2.99792458e8          # m/s
EPS0 = 8.8541878128e-12    # F/m
H = 6.62607015e-34         # J s

# BBO_index.m과 같은 Sellmeier (λ는 µm) / same Sellmeier equations as BBO_index.m (λ in µm)
def bbo(lam):
    no = math.sqrt(2.7359 + 0.01878 / (lam**2 - 0.01822) - 0.01354 * lam**2)
    ne = math.sqrt(2.3753 + 0.01224 / (lam**2 - 0.01667) - 0.01516 * lam**2)
    return no, ne

def ne_theta(no, ne, th):
    return 1 / math.sqrt(math.cos(th)**2 / no**2 + math.sin(th)**2 / ne**2)

no810, ne810 = bbo(0.810)
no405, ne405 = bbo(0.405)
th_pm = math.asin(math.sqrt((no810**-2 - no405**-2) / (ne405**-2 - no405**-2)))
n = no810                        # phase matching이면 n(810, o) = n(405, e, θpm) / at phase matching both waves see this index
lam = 810e-9
w_om = 2 * math.pi * C0 / lam    # 810 nm의 각진동수 / angular frequency at 810 nm
k_om = n * w_om / C0             # 810 nm의 wavenumber (crystal 안) / wavenumber of 810 nm in the crystal
k_2om = 2 * k_om                 # phase matching이면 k(405) = 2k(810) / at phase matching k(405) = 2k(810)
d_eff = 2e-12                    # m/V (page 3·8절의 값 / the value used in §3 and §8)
L = 3e-3                         # m
P = 20e-3                        # W
w = 0.3e-3                       # m (beam 반지름, 8절과 같은 가정 / beam radius, same assumption as §8)
I = P / (math.pi * w**2)         # 평평한 beam 가정 / flat-top beam

print("=== 0. 기본 값 / basics ===")
print(f"no(810) {no810:.4f}, no(405) {no405:.4f}, ne(405) {ne405:.4f}, θpm {math.degrees(th_pm):.3f}°")
print(f"ω(810) = {w_om:.4e} rad/s; k(810) = {k_om:.4e} /m; k(405, matched) = {k_2om:.4e} /m")
lam_in_405 = 405e-9 / n
print(f"405 nm wavelength inside the crystal λ/n = {lam_in_405*1e9:.1f} nm; carrier cycles in 3 mm = {L/lam_in_405:,.0f}")

print("\n=== 1. 1절: 다시 내보내는 dipole의 phase (ε = 0.1) / §1 phase of the re-radiated wave (ε = 0.1) ===")
eps = 0.1
for phi in (90, 180, 0):
    z = 1 + eps * complex(math.cos(math.radians(phi)), math.sin(math.radians(phi)))
    print(f"φ = {phi:3d}°: |E_out|/E0 = {abs(z):.4f}, phase {math.degrees(math.atan2(z.imag, z.real)):.2f}°")

print("\n=== 2. 4절: source의 크기 / §4 size of the source ===")
E_om = math.sqrt(I / (2 * n * EPS0 * C0))   # E = E_ω e^{i(kz−ωt)} + c.c. 꼴의 amplitude / amplitude in the form E_ω e^{i(kz−ωt)} + c.c.
chi2 = 2 * d_eff
ratio_src = chi2 * E_om / (n**2 - 1)          # |P_NL(2ω)| / |P_lin(ω)| = χ(2)|E|² / (χ(1)|E|)
print(f"I = {I:.4e} W/m², |E_ω| = {E_om:.0f} V/m (peak field 2|E_ω| = {2*E_om:.0f} V/m)")
print(f"|P_NL(2ω)| / |P_lin(ω)| = χ(2)|E_ω| / (n² − 1) = {ratio_src:.2e}")

print("\n=== 3. 4절: 두 길이의 비, SVEA 항 크기 / §4 two length scales and the SVEA terms ===")
dn_ooo = no405 - no810
dk_ooo = 4 * math.pi * dn_ooo / lam
Lc = math.pi / dk_ooo
k405_o = 2 * math.pi * no405 / 405e-9
print(f"no matching (ooo): Δn = {dn_ooo:.4f}, Δk = {dk_ooo:.3e} /m, Lc = π/Δk = {Lc*1e6:.2f} µm = {Lc/(405e-9/no405):.1f} wavelengths of 405 nm in the crystal")
print(f"   k(405, o) = {k405_o:.4e} /m; dropped/kept = |E''|/(2k|E'|) = Δk/(2k) = {dk_ooo/(2*k405_o):.4f}")
print(f"   relative to k²|E| at the envelope maximum: kept 2k|E'|/(k²|E|) = Δk/k = {dk_ooo/k405_o:.3e}, dropped |E''|/(k²|E|) = Δk²/(2k²) = {dk_ooo**2/(2*k405_o**2):.3e}")
print(f"matched, straight-line growth E ∝ z: E'' = 0; kept 2k|E'|/(k²|E|) at z = L = 2/(kL) = {2/(k_2om*L):.3e}")

print("\n=== 4. 4절: 뒤로 가는 파동 / §4 the backward wave ===")
dk_b = 2 * k_om + k_2om                       # 뒤로 가는 405 nm: −k(405) / a backward 405 nm wave has −k(405)
print(f"Δk_back = 2k(810) + k(405) = {dk_b:.4e} /m → coherence length π/Δk_back = {math.pi/dk_b*1e9:.1f} nm")
r_b = (2 / (dk_b * L))**2
print(f"backward / forward power ≤ (2/(Δk_back L))² = {r_b:.2e} (L = 3 mm, forward matched)")

print("\n=== 5. 4절: coupled-amplitude 식의 숫자 / §4 numbers of the coupled-amplitude equation ===")
kappa = 2 * w_om * d_eff / (n * C0)          # |κ| = ω χ(2) / (n c) = 2ω d / (n c)
rate = kappa * E_om**2
E2_L = rate * L
GL = kappa * E_om * L
eta = GL**2
P2 = eta * P
Eph405 = H * C0 / 405e-9
print(f"|κ| = 2ωd/(nc) = {kappa:.3e} 1/V; growth |κ||E_ω|² = {rate:.1f} V/m per m")
print(f"|E_2ω(3 mm)| = {E2_L:.3f} V/m vs |E_ω| = {E_om:.0f} V/m; ratio = |κ||E_ω|L = ΓL = {GL:.4e}")
print(f"η = (ΓL)² = {eta:.4e}; P_2ω = {P2:.3e} W = {P2/Eph405:.3e} photons/s")
P2_formula = 2 * w_om**2 * d_eff**2 * L**2 * P**2 / (EPS0 * C0**3 * n**3 * math.pi * w**2)
print(f"8절 식 / §8 formula 2ω²d²L²P²/(ε0 c³ n³ π w²) = {P2_formula:.3e} W (same)")
# 가우스 beam이어도 같은 식인지 / check that a Gaussian beam of radius w gives the same formula
I0 = 2 * P / (math.pi * w**2)
P2_gauss = (2 * w_om**2 * d_eff**2 * L**2 / (EPS0 * C0**3 * n**3)) * I0**2 * math.pi * w**2 / 4
print(f"Gaussian beam (I0 = 2P/πw², ∫I² dA = I0² πw²/4): P_2ω = {P2_gauss:.3e} W (same)")
dk_back_unm = None
E2_unm_max = 2 * rate / dk_ooo
print(f"no matching: |E_2ω| never exceeds 2|κ||E_ω|²/Δk = {E2_unm_max:.2e} V/m (reached at Lc, 3, 5 … Lc)")
print(f"   = {E2_unm_max/E2_L:.2e} of the matched 3 mm value; power ratio {(E2_unm_max/E2_L)**2:.2e}")

print("\n=== 6. 6절: d_eff (Shoji et al. 1999 값, Bache et al. 2013 App. C) / §6 d_eff ===")
d22, d31 = 2.3, 0.04             # pm/V: |d22| at 852 nm, |d31| at 1064 nm; signs opposite (d31·d22 < 0)
th = th_pm
tan_rho = 0.5 * ne_theta(no405, ne405, th)**2 * (1 / ne405**2 - 1 / no405**2) * math.sin(2 * th)
rho = math.atan(tan_rho)
rho2 = math.atan(math.tan(th) * no405**2 / ne405**2) - th
for lab, ang in (("θ", th), ("θ + ρ", th + rho)):
    deff = d31 * math.sin(ang) + d22 * math.cos(ang)   # 부호가 반대라 크기가 더해진다 (sin3φ = ±1) / opposite signs: magnitudes add
    print(f"|d_eff(ooe)| with {lab} = {math.degrees(ang):.2f}°: {d31*math.sin(ang):.4f} + {d22*math.cos(ang):.4f} = {deff:.3f} pm/V")
print(f"oo → o: d_eff = −d22 cos3φ = 0 at φ = ±90° (the cut that maximises oo → e)")

print("\n=== 7. 6절: walk-off / §6 walk-off ===")
print(f"ρ = {math.degrees(rho):.3f}° (= {math.degrees(rho2):.3f}° from arctan(tanθ no²/ne²) − θ) = {rho:.4f} rad")
print(f"sideways shift over 3 mm = L tanρ = {L*math.tan(rho)*1e3:.3f} mm")
for ww in (0.3e-3, 0.1e-3, 0.05e-3):
    print(f"aperture length √π w/ρ, w = {ww*1e3:.2f} mm: {math.sqrt(math.pi)*ww/rho*1e3:.2f} mm")

print("\n=== 8. 8절: pump depletion, tanh² / §8 pump depletion ===")
print(f"course ΓL = {GL:.4e}: tanh²(ΓL) = {math.tanh(GL)**2:.4e} (vs (ΓL)² = {GL**2:.4e})")
x50 = math.atanh(math.sqrt(0.5))
print(f"50% conversion: ΓL = atanh(√0.5) = {x50:.4f} → intensity × {(x50/GL)**2:.3e}")
for x in (0.5, 1.0, 2.0):
    print(f"ΓL = {x}: η = tanh² = {math.tanh(x)**2:.3f}, fundamental left sech² = {1/math.cosh(x)**2:.3f}")

print("\n=== 9. 10절: parametric amplifier / §10 parametric amplifier ===")
# Γ² = 2 ω_s ω_i d² I_p / (n_p n_s n_i ε0 c³), degenerate 810 nm, pump 405 nm (가정: 20 mW, w = 0.3 mm)
# Γ² = 2 ω_s ω_i d² I_p / (n_p n_s n_i ε0 c³), degenerate 810 nm, pump 405 nm (assumed 20 mW, w = 0.3 mm)
Ip = I
Gam = math.sqrt(2 * w_om * w_om * d_eff**2 * Ip / (n * n * n * EPS0 * C0**3))
GLp = Gam * L
print(f"Γ = {Gam:.4f} /m, ΓL = {GLp:.4e}; sinh²ΓL = G − 1 = {math.sinh(GLp)**2:.4e} (SHG η above {eta:.4e}: same)")
print(f"ΓL = 1 needs the pump intensity × {(1/GLp)**2:.3e}")
for x in (0.5, 1, 1.5, 2, 3):
    print(f"ΓL = {x}: G = cosh² = {math.cosh(x)**2:.3f}, idler/seed = sinh² = {math.sinh(x)**2:.3f}")
seed = 1e-3
gain_W = seed * math.sinh(GLp)**2
Eph810 = H * C0 / 810e-9
print(f"1 mW seed at 810 nm: gain adds {gain_W*1e12:.1f} pW = {gain_W/Eph810:.2e} photons/s; the same power appears as idler")
print(f"20 mW at 405 nm = {20e-3/Eph405:.3e} pump photons/s")

print("\n=== 10. 3절: 교과서 예 (3 mm BBO, 20 mW, w = 0.3 mm) / §3 textbook example ===")
# 2026-12-16 정리: 3절의 수업 data 문장을 이론 예로 바꿈 (수업 data는 8절로)
# 2026-12-16 restructure: §3 now uses this theory example instead of the class count (class data moved to §8)
Eph810 = H * C0 / 810e-9
n_pump = P / Eph810
n_sh = P2 / Eph405
print(f"pump photons at 20 mW: {n_pump:.3e} /s; 405 nm photons made (η = {eta:.2e}): {n_sh:.3e} /s")
print(f"one 405 nm photon per {n_pump/n_sh:.2e} pump photons; pump photons used = 2 × {n_sh:.2e} = {2*n_sh:.2e} /s = {2*n_sh/n_pump:.2e} of the pump (= η)")
for PmW in (5, 10, 20, 30):
    Pp = PmW * 1e-3
    print(f"  P = {PmW:2d} mW: 405 nm made = {2*w_om**2*d_eff**2*L**2*Pp**2/(EPS0*C0**3*n**3*math.pi*w**2)/Eph405:.3e} /s")

print("\n=== 11. 7절: 교과서 예, 파장이 2.0 nm 움직일 때 (L = 3 mm) / §7 textbook example, a 2.0 nm wavelength drift ===")
# 2026-12-16 정리: 수업 data(2.4 nm, 32 tick)는 8절(실험)로 옮기고 이론에는 둥근 값 2.0 nm를 쓴다
# 2026-12-16 restructure: the class values (2.4 nm, 32 ticks) moved to §8 (lab); the theory example uses a round 2.0 nm
def th_pm_of(lam_um):
    a, _ = bbo(lam_um); b, c = bbo(lam_um / 2)
    return math.asin(math.sqrt((a**-2 - b**-2) / (c**-2 - b**-2)))
def half_dkL(lam_um, th, Lmm):
    a, _ = bbo(lam_um); b, c = bbo(lam_um / 2)
    return 0.5 * (2 * 1e3 * 2 * math.pi * Lmm * a / lam_um - 1e3 * 2 * math.pi * Lmm * ne_theta(b, c, th) / (lam_um / 2))
def sinc2(x):
    return 1.0 if abs(x) < 1e-12 else (math.sin(x) / x) ** 2
th0 = th_pm_of(0.810)
# 각도 FWHM (안) / internal angular FWHM
def fwhm_scan(fun, step):
    a = 0.0
    while fun(a) > 0.5: a -= step
    b = 0.0
    while fun(b) > 0.5: b += step
    return b - a
fw_int = fwhm_scan(lambda d: sinc2(half_dkL(0.810, th0 + math.radians(d), 3)), 1e-5)
fw_lam = fwhm_scan(lambda d: sinc2(half_dkL(0.810 + d * 1e-3, th0, 3)), 1e-4)
print(f"angular FWHM inside {fw_int:.4f}° → outside ×no(810) {fw_int*no810:.4f}°; spectral acceptance {fw_lam:.3f} nm")
dthdl = (math.degrees(th_pm_of(0.8105)) - math.degrees(th_pm_of(0.8095))) / 1.0
print(f"dθpm/dλ = {dthdl:.4f}°/nm (inside)")
for dl in (1.0, 2.0):
    dth = math.degrees(th_pm_of(0.810 + dl * 1e-3) - th0)
    left = sinc2(half_dkL(0.810 + dl * 1e-3, th0, 3))
    print(f"Δλ = +{dl} nm: Δθpm = {dth:.4f}° inside = {abs(dth)*no810:.4f}° outside; signal left without re-tilt {left*100:.1f}%")
# sinc²의 첫 0 (ΔkL/2 = π)이 되는 파장 이동 / wavelength shift at the first zero of sinc² (ΔkL/2 = π)
lo_, hi_ = 0.0, 3.0
for _ in range(60):
    mid_ = (lo_ + hi_) / 2
    if half_dkL(0.810 + mid_ * 1e-3, th0, 3) < math.pi: lo_ = mid_
    else: hi_ = mid_
print(f"first zero of sinc² at Δλ = {lo_:.2f} nm (signal at +2.0 nm: {sinc2(half_dkL(0.812, th0, 3))*100:.2f}%)")

print("\n=== 12. 3절: log-log 축의 P² 법칙과 배경 (교과서 예) / §3 the P² law on log-log axes and a background (textbook example) ===")
# 2026-12-16 실험 절을 지우며 실험 절 (실제 data)에만 있던 일반 이론을 3절로 옮김 (DP Teaching msgs 743/745)
# 2026-12-16 the lab sections were removed; the general theory that lived only in the real-data section moved to §3
def slope_fit(xs, ys):
    lx = [math.log10(x) for x in xs]; ly = [math.log10(y) for y in ys]
    mx = sum(lx) / len(lx); my = sum(ly) / len(ly)
    return sum((a - mx) * (b - my) for a, b in zip(lx, ly)) / sum((a - mx) ** 2 for a in lx)
Ps = [5, 10, 20]
N_true = [1.0e4, 4.0e4, 1.6e5]
print(f"true counts {N_true} at {Ps} mW: ratios {N_true[1]/N_true[0]:.2f}, {N_true[2]/N_true[1]:.2f}; log-log slope {slope_fit(Ps, N_true):.3f}")
for B in (2000,):
    raw = [n + B for n in N_true]
    print(f"background {B}/s left in: raw {raw}; ratios {raw[1]/raw[0]:.3f}, {raw[2]/raw[1]:.3f}; fitted slope {slope_fit(Ps, raw):.3f}")

print("\n=== 13. 3절: photon 예산 (교과서 숫자: 분리 광학 50%, fiber 2%, SPD 10%) / §3 photon budget (textbook numbers) ===")
made = P2_formula / Eph405
T_sep, T_fib, eta_det = 0.5, 0.02, 0.10
cnt = made * T_sep * T_fib * eta_det
print(f"made at 20 mW, w = 0.3 mm: {made:.3e} /s; × {T_sep} × {T_fib} × {eta_det} = {T_sep*T_fib*eta_det:.1e} → counted {cnt:.3e} /s")
print(f"counts per pump photon: {cnt/n_pump:.2e} (1 per {n_pump/cnt:.2e})")
print(f"w = 0.1 mm instead of 0.3 mm: × {(0.3/0.1)**2:.0f} → made {made*9:.2e} /s")
print("random losses thin a Poisson stream into a Poisson stream: variance = mean (Fano factor 1)")

print("\n=== 14. 14절 문제의 답 (교과서 숫자) / answers to the §14 questions (textbook numbers) ===")
print(f"Q1: pump turned 45° → o-component power cos²45° = {math.cos(math.radians(45))**2:.2f} → SHG × {math.cos(math.radians(45))**4:.2f}")
for dl in (0.5, 1.5, 2.0):
    print(f"Q4: Δλ = +{dl} nm, no re-tilt: signal left {sinc2(half_dkL(0.810 + dl*1e-3, th0, 3))*100:.2f}%")
tick = 0.3 / 50
print(f"Q5: tick = 0.3°/50 = {tick:.3f}°; 0.10° peak = {0.10/tick:.1f} ticks; 1 nm drift (0.059° outside) = {0.059/tick:.1f} ticks")
ratio = n_pump / made
print(f"Q6: pump/SH photons = {n_pump:.2e}/{made:.2e} = {ratio:.2e} → OD {math.log10(ratio):.1f} just to equal them; OD {math.log10(ratio*100):.1f} for leaked pump 100× below the SH")
c_q7, eta_q7 = 2.0e5, 0.10
reach = c_q7 / eta_q7
print(f"Q7: {c_q7:.1e} counts/s at {eta_q7:.0%} → {reach:.1e} photons/s reach the SPD; of {made:.2e} made that is {reach/made:.1e} (lost before it: {100*(1-reach/made):.1f}%)")
