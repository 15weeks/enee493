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
