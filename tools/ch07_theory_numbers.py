# 7장 이론 보충 (2절 SPDC의 quantum model, 8절 Hanbury Brown–Twiss와 g(2))의 숫자
# Numbers for the chapter 7 theory additions (§2 quantum model of SPDC, §8 Hanbury Brown–Twiss and g(2))
# 실행 / run: python3 tools/ch07_theory_numbers.py
import math

C0, EPS0, H = 2.99792458e8, 8.8541878128e-12, 6.62607015e-34

# BBO_index.m Sellmeier (λ µm)
def bbo(lam):
    no = math.sqrt(2.7359 + 0.01878 / (lam**2 - 0.01822) - 0.01354 * lam**2)
    ne = math.sqrt(2.3753 + 0.01224 / (lam**2 - 0.01667) - 0.01516 * lam**2)
    return no, ne

n = bbo(0.810)[0]

print("=== 1. 이득 r = ΓL (6장 10절과 같은 가정: 405 nm pump 20 mW, w = 0.3 mm, d_eff 2 pm/V, L 3 mm) ===")
print("=== 1. gain r = ΓL (same assumptions as chapter 6 §10: 20 mW at 405 nm, w = 0.3 mm, d_eff 2 pm/V, L 3 mm) ===")
w_s = 2 * math.pi * C0 / 810e-9
d, L, P, w = 2e-12, 3e-3, 20e-3, 0.3e-3
Ip = P / (math.pi * w**2)
Gam = math.sqrt(2 * w_s * w_s * d**2 * Ip / (n**3 * EPS0 * C0**3))
r = Gam * L
print(f"Γ = {Gam:.4f} /m, r = ΓL = {r:.4e}")
Eph405 = H * C0 / 405e-9
print(f"20 mW at 405 nm = {P/Eph405:.3e} pump photons/s (assumed power: the power at 50 mA is not on record)")

print("\n=== 2. 두 mode 상태 P(n, n) = tanh^(2n) r / cosh² r / two-mode state ===")
def pnn(r, k):
    return math.tanh(r)**(2 * k) / math.cosh(r)**2
for rr in (r, 0.1, 0.5, 1.0):
    ps = [pnn(rr, k) for k in range(4)]
    print(f"r = {rr:.4g}: P(0,0) {ps[0]:.6g}, P(1,1) {ps[1]:.4g}, P(2,2) {ps[2]:.4g}, P(3,3) {ps[3]:.4g}; <n> = sinh² r = {math.sinh(rr)**2:.4g}")
print(f"course r: P(1,1) ≈ r² = {r**2:.4e}; P(2,2) ≈ r⁴ = {r**4:.3e}; ratio P(2,2)/P(1,1) ≈ r² = {pnn(r,2)/pnn(r,1):.3e}")
print(f"1 − P(0,0) = {1 - pnn(r, 0):.4e}")
print("pump power × 2 → r² × 2 (pairs × 2), r⁴ × 4 (double pairs × 4)")

print("\n=== 3. 1차 근사의 amplitude / first-order amplitude ===")
print("|Ψ(T)> ≈ |0,0> − i g* A_p T |1,1>  →  P(1,1) = |g A_p T|² = r² for small r (r = |g A_p| T)")

print("\n=== 4. Hanbury Brown–Twiss: g(2)(0) ===")
# 고전 빛: g2 = <I²>/<I>² ≥ 1; 열빛: 세기가 지수 분포 → <I²> = 2<I>²; 깜빡이는 빛: 시간의 f 동안 I0/f → g2 = 1/f
# classical light: g2 = <I²>/<I>² ≥ 1; thermal light: exponential intensity distribution → <I²> = 2<I>²;
# flashing light: intensity I0/f during a fraction f of the time → g2 = 1/f
import random
random.seed(7)
xs = [random.expovariate(1.0) for _ in range(200000)]
m1 = sum(xs) / len(xs); m2 = sum(x * x for x in xs) / len(xs)
print(f"thermal (exponential intensities, 200,000 samples): <I²>/<I>² = {m2/m1**2:.3f} (theory 2)")
g_meas = 482.8 / (2 * 1e-9 * 82428 * 24603)
print(f"page: 2τR1R2 = {2e-9*82428*24603:.3f} /s; g2 = 482.8 / that = {g_meas:.1f}")
f = 1 / g_meas
print(f"a classical beam that is bright only a fraction f = 1/g2 = {f*100:.2f}% of the time gives the same g2 = {1/f:.0f}")

print("\n=== 5. 이론 부분의 교과서 숫자 예 (2026-12-16 정리: 수업 data는 실험 부분으로) ===")
print("=== 5. textbook-number examples for the theory part (2026-12-16 restructure: class data moved to the lab part) ===")
# 1절: pump가 402 nm일 때 810 nm signal의 짝 / §1: partner of an 810 nm signal for a 402 nm pump
lp, ls = 402.0, 810.0
print(f"§1: pump {lp} nm → degenerate {2*lp:.0f} nm; signal {ls} nm → idler {1/(1/lp - 1/ls):.1f} nm")
# 4절: λ/2 각 φ에서 pair 비율 = 1000 cos²(2φ) / §4: pair rate 1000 cos²(2φ) at plate angle φ
for phi in (0, 10, 22.5, 30, 45):
    print(f"§4: φ = {phi}° → 1000 cos²(2φ) = {1000*math.cos(math.radians(2*phi))**2:.1f} pairs/s")
# 6절: 우연한 coincidence 2τR1R2 / §6: accidental coincidences 2τR1R2
R1, R2, tau, true = 1.0e5, 5.0e4, 1e-9, 1000.0
acc = 2 * tau * R1 * R2
print(f"§6: R1 = {R1:.0f}, R2 = {R2:.0f}, τ = 1 ns → 2τR1R2 = {acc:.2f}/s; with a ±0.5 ns window: {tau*R1*R2:.2f}/s")
C0 = true + acc
print(f"§6: C(0) = true {true:.0f} + acc {acc:.0f} = {C0:.0f}/s → C(0)/acc = {C0/acc:.0f}")
# 8절: g(2), Klyshko 효율, pair 수 / §8: g(2), Klyshko efficiencies, number of pairs
print(f"§8: g2 = {C0:.0f}/{acc:.0f} = {C0/acc:.0f}; η1 ≈ 2C/R2 = {2*true/R2*100:.1f}%, η2 ≈ 2C/R1 = {2*true/R1*100:.1f}%, N ≈ R1R2/(2C) = {R1*R2/(2*true):.3e} pairs/s, C/N = 1/{R1*R2/(2*true)/true:.0f}")
for x in (10, 1, 0.1):
    t, a = true * x, acc * x * x
    print(f"§8 figure: pump × {x}: true {t:.1f}/s, accidental {a:.3g}/s, CAR = (t + a)/a = {(t + a)/a:.1f}, C = {t + a:.1f}/s")
g = 100
print(f"§8: g2 = {g} from a beam bright only a fraction f = 1/g = {100/g:.2f}% of the time (dark {100 - 100/g:.2f}%)")

print("\n=== 6. 실험 절에만 있던 일반 이론을 이론 절로 (2026-12-16, DP Teaching msgs 743/745): 교과서 숫자 ===")
print("=== 6. general theory that lived only in the lab sections, moved into theory (2026-12-16): textbook numbers ===")
# 4절: pump polarization이 1% 남으면 / §4: 1% of the pump left in the extraordinary direction
print(f"§4: 1% of the pump left extraordinary at φ = 45° → {1000*0.01:.0f} pairs/s of 1000 → extinction ≤ {1000/(1000*0.01):.0f}")
# 6절: 약한 laser, 세 power / §6: attenuated laser at three powers
for r1, r2 in ((1.0e5, 5.0e4), (2.0e5, 1.0e5), (4.0e5, 2.0e5)):
    c = 2e-9 * r1 * r2
    print(f"§6 laser: R1 = {r1:.1e}, R2 = {r2:.1e}, R1R2 = {r1*r2:.1e} → C = 2τR1R2 = {c:.0f}/s, g2 = 1 (Poisson ±√C = ±{math.sqrt(c):.1f})")
print("§6 laser: slope of C against R1R2 = 2τ = 2 ns")
# 6절: 1초에 센 우연의 흔들림, 100초 평균 / §6: Poisson scatter of the accidentals in 1 s, and over 100 s
print(f"§6: 10/s counted for 1 s → ±√10 = ±{math.sqrt(10):.2f}; over 100 s: {10*100} ± {math.sqrt(1000):.1f} counts → {10:.1f} ± {math.sqrt(1000)/100:.2f} /s")
# 7절: 배경이 있는 singles로 C ∝ P 확인 / §7: testing C ∝ P when the singles carry background
bg, R2pair, C1 = 5000, 45000, 900
for x in (1, 0.5):
    R2 = R2pair * x + bg; C = C1 * x
    print(f"§7: pump × {x}: R2 = {R2:.0f} (bg {bg}), C = {C:.0f}; C/R2 = {C/R2*100:.2f}%, C/(R2 − bg) = {C/(R2-bg)*100:.2f}%")

print("\n=== 7. 13절 문제의 답 / answers to the §13 questions ===")
for p in (5e9, 2e10, 8e10):
    print(f"Q1: R1R2 = {p:.0e} → C = 2τR1R2 = {2e-9*p:.0f}/s")
r1, r2 = 8.0e4, 2.5e4
print(f"Q2: R1 = {r1:.1e}, R2 = {r2:.1e}: τR1R2 = {1e-9*r1*r2:.1f}, 2τR1R2 = {2e-9*r1*r2:.1f} /s → 4.0 measured means ±1 ns (2 ns in total)")
# Q7: §7 예에서 pump × x: true 1000x, acc 10x² → CAR = 1 + 100/x / §7 example at pump × x
x = 100 / 999
print(f"Q7: CAR = 1 + 100/x ≥ 1000 → x ≤ {x:.4f} (about 10× lower pump); C = {1000*x + 10*x*x:.1f}/s (was 1010)")
