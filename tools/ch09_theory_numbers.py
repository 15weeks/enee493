# 9장 2–3절 (두 photon 출력 상태, 결합된 두 mode로 본 beam splitter)의 숫자를 다시 계산한다
# Recompute the numbers of chapter 9 §2–3 (the two-photon output state, the beam splitter as two coupled modes)
# 근거 / source: 2026/2 SPDC/Quantum Optics_Lecture 2.pptx slides 23–39, Essential/Lab 2.3 HOM interferometer.pptx slides 2–8
# (slide의 오류는 따르지 않는다: 급수는 (−iφ)ⁿ/n!, ρ = −i sin φ 하나로 통일 / slide errors not copied: the series is (−iφ)ⁿ/n!, one sign ρ = −i sin φ)
# 실행 / run: python3 tools/ch09_theory_numbers.py   (numpy 필요 / needs numpy)
import math
import numpy as np

# macOS Accelerate BLAS가 matmul에서 가짜 부동소수점 경고를 낸다 (값은 아래에서 정확한 값과 대조한다)
# macOS Accelerate BLAS raises spurious floating-point warnings in matmul (the values are checked against exact ones below)
np.seterr(all="ignore")

NMAX = 3  # mode마다 photon 0–2 / photons 0–2 per mode
out = []
P = lambda k, v: out.append((k, v))


def ops():
    # 한 mode의 소멸 operator (photon 0–2), 두 mode로 넓힘
    # Annihilation operator of one mode (0–2 photons), extended to two modes
    a = np.diag(np.sqrt(np.arange(1, NMAX)), 1).astype(complex)
    I = np.eye(NMAX)
    return np.kron(a, I), np.kron(I, a)


A, B = ops()                      # 첫째, 둘째 mode / first and second mode
Ad, Bd = A.conj().T, B.conj().T
vac = np.zeros(NMAX * NMAX, complex); vac[0] = 1
ket = lambda n1, n2: np.eye(NMAX * NMAX)[n1 * NMAX + n2].astype(complex)
amp = lambda psi, n1, n2: complex(ket(n1, n2) @ psi)


def two_photon_out(t, r, real_conv=False):
    # |1,1⟩ = a1† a2† |0⟩에서 a1† → t a3† + r a4† (real 규약이면 t a3† − r a4†), a2† → r a3† + t a4†
    # From |1,1⟩ = a1† a2† |0⟩ with a1† → t a3† + r a4† (real convention: t a3† − r a4†), a2† → r a3† + t a4†
    s = -1 if real_conv else 1
    c1 = t * Ad + s * r * Bd          # 출구 3 = 첫 mode, 출구 4 = 둘째 mode / output 3 = first mode, 4 = second
    c2 = r * Ad + t * Bd
    psi = c1 @ (c2 @ vac)
    return {k: amp(psi, *k) for k in ((2, 0), (1, 1), (0, 2))}


# 1. bosonic √2: (a†)²|0⟩ = √2|2⟩ / the bosonic √2
P("(a+)^2|0> amplitude of |2> (should be sqrt2)", amp(Ad @ Ad @ vac, 2, 0).real)

# 2. 50:50 대칭 규약 t = 1/√2, r = i/√2 (Lab 2.3 slide 7) / symmetric 50:50
t, r = 1 / math.sqrt(2), 1j / math.sqrt(2)
o = two_photon_out(t, r)
P("50:50 symmetric: amplitudes (2,0), (1,1), (0,2)", tuple(np.round([o[(2, 0)], o[(1, 1)], o[(0, 2)]], 4)))
P("sqrt2 * t * r", math.sqrt(2) * t * r)
P("t^2 + r^2", t * t + r * r)
P("probabilities (2,0), (1,1), (0,2)", tuple(round(abs(o[k]) ** 2, 4) for k in ((2, 0), (1, 1), (0, 2))))
P("mean photons in output 3 per pair = 2 P(2,0) + P(1,1)", 2 * abs(o[(2, 0)]) ** 2 + abs(o[(1, 1)]) ** 2)

# 3. 실수 규약 (Lecture 2 slide 28): E4 = −rE1 + tE2, t = r = 1/√2 / real (phase-free) convention
o = two_photon_out(1 / math.sqrt(2), 1 / math.sqrt(2), real_conv=True)
P("real convention 50:50: amplitudes (2,0), (1,1), (0,2)", tuple(np.round([o[(2, 0)], o[(1, 1)], o[(0, 2)]], 4)))
P("real convention t^2 - r^2", 0.5 - 0.5)

# 4. 같은 photon vs 구별되는 photon: R마다 / identical vs distinguishable photons for several R
for R in (0.5, 0.45, 0.3, 0.2):
    T = 1 - R
    o = two_photon_out(math.sqrt(T), 1j * math.sqrt(R))
    p11, p20 = abs(o[(1, 1)]) ** 2, abs(o[(2, 0)]) ** 2
    P(f"R={R}: identical P(1,1)=(T-R)^2, P(2,0)=2RT", (round(p11, 4), round(p20, 4), round((T - R) ** 2, 4), round(2 * R * T, 4)))
    P(f"R={R}: distinguishable P(1,1)=T^2+R^2, P(2,0)=RT", (round(T * T + R * R, 4), round(R * T, 4)))
    P(f"R={R}: sum check identical", round(p11 + 2 * p20, 6))

# 5. 에너지 보존 (Lecture 2 slide 25, Lab 2.3 slide 3): 교차항 2Re(τ*ρ)·2Re(E1*E2)
# Energy conservation: the cross term 2Re(τ*ρ)·2Re(E1*E2)
def energy(tau, rho, E1, E2):
    E3, E4 = tau * E1 + rho * E2, rho * E1 + tau * E2
    return abs(E3) ** 2 + abs(E4) ** 2, abs(E1) ** 2 + abs(E2) ** 2
P("50:50, rho real (= +1/sqrt2), E1 = E2 = 1: out, in", energy(1 / math.sqrt(2), 1 / math.sqrt(2), 1, 1))
P("50:50, rho = i/sqrt2, E1 = E2 = 1: out, in", energy(1 / math.sqrt(2), 1j / math.sqrt(2), 1, 1))
P("50:50, rho = i/sqrt2, E1 = 1, E2 = i: out, in", energy(1 / math.sqrt(2), 1j / math.sqrt(2), 1, 1j))
worst = max(abs(np.subtract(*energy(math.cos(f), -1j * math.sin(f), np.exp(1j * a), b))) for f in np.linspace(0, math.pi, 37) for a in np.linspace(0, 2 * math.pi, 25) for b in (0.3, 1, 2))
P("tau = cos phi, rho = -i sin phi: max |out - in| over phi, input phases", worst)

# 6. 결합된 두 mode: H1 T/ħ = φ G, G = a1†a2 + a2†a1, |Ψ(T)⟩ = e^{−iφG}|Ψ(0)⟩ (Lecture 2 slides 31–38)
# Two coupled modes: H1 T/ħ = φ G, G = a1†a2 + a2†a1, |Ψ(T)⟩ = e^{−iφG}|Ψ(0)⟩
G = Ad @ B + Bd @ A
H0 = Ad @ A + Bd @ B                          # ħω = 1 단위 / in units of ħω
P("[H0, G] max element (should be 0)", float(np.abs(H0 @ G - G @ H0).max()))
w, V = np.linalg.eigh(G)
U = lambda phi: V @ np.diag(np.exp(-1j * phi * w)) @ V.conj().T
P("G|1,0> = |0,1>: amplitude", amp(G @ ket(1, 0), 0, 1).real)
P("G|1,1>: amplitudes of |2,0>, |0,2> (sqrt2 each)", (amp(G @ ket(1, 1), 2, 0).real, amp(G @ ket(1, 1), 0, 2).real))
P("G^2|1,1>: amplitude of |1,1> (should be 4)", amp(G @ G @ ket(1, 1), 1, 1).real)
P("G|2,0>: amplitude of |1,1> (sqrt2)", amp(G @ ket(2, 0), 1, 1).real)
for deg in (22.5, 30, 45, 67.5, 90):
    f = math.radians(deg)
    one = U(f) @ ket(1, 0)
    two = U(f) @ ket(1, 1)
    tau, rho = amp(one, 1, 0), amp(one, 0, 1)
    P(f"phi={deg}: tau, rho (one photon)", (np.round(tau, 4), np.round(rho, 4)))
    P(f"phi={deg}: T=cos^2, R=sin^2", (round(abs(tau) ** 2, 4), round(abs(rho) ** 2, 4)))
    P(f"phi={deg}: P(1,1), P(2,0), P(0,2) (two photons)", tuple(round(abs(amp(two, *k)) ** 2, 4) for k in ((1, 1), (2, 0), (0, 2))))
    P(f"phi={deg}: cos^2 2phi, 0.5 sin^2 2phi", (round(math.cos(2 * f) ** 2, 4), round(0.5 * math.sin(2 * f) ** 2, 4)))
    P(f"phi={deg}: amplitude of |2,0>, and sqrt2*tau*rho", (np.round(amp(two, 2, 0), 4), np.round(math.sqrt(2) * tau * rho, 4)))
    P(f"phi={deg}: (T-R)^2 and 2RT from the one-photon T, R", (round((abs(tau) ** 2 - abs(rho) ** 2) ** 2, 4), round(2 * abs(tau) ** 2 * abs(rho) ** 2, 4)))
# φ = 22.5° coupler (85:15): 구별되는 photon과 비교한 dip 가시도 / dip visibility compared with distinguishable photons
f = math.radians(22.5); T, R = math.cos(f) ** 2, math.sin(f) ** 2
P("phi=22.5: distinguishable P(1,1) = T^2 + R^2", round(T * T + R * R, 4))
P("phi=22.5: visibility 1 - P11_id/P11_dis", round(1 - math.cos(2 * f) ** 2 / (T * T + R * R), 4))
P("phi for 50:50 (deg)", math.degrees(math.acos(math.sqrt(0.5))))
# 14절 질문: T = 0.7인 coupler / §14 question: a coupler with T = 0.7
fq = math.acos(math.sqrt(0.7))
P("T=0.7: phi (deg), (T-R)^2, cos^2 2phi", (round(math.degrees(fq), 2), round((0.7 - 0.3) ** 2, 4), round(math.cos(2 * fq) ** 2, 4)))
# 급수 확인: Σ (−iφ)ⁿ/n! Gⁿ 를 n = 40까지 / series check: Σ (−iφ)ⁿ/n! Gⁿ up to n = 40
f = math.radians(22.5); S = np.zeros_like(G); Gn = np.eye(G.shape[0], dtype=complex)
for n in range(41):
    S = S + (-1j * f) ** n / math.factorial(n) * Gn; Gn = Gn @ G
P("series (-i phi)^n/n! G^n vs exp: max difference", float(np.abs(S - U(f)).max()))
# 잘못 쓴 급수 ((−iφ)/n!)ⁿ는 다른 값을 준다 / the misprinted series ((−iφ)/n!)ⁿ gives something else
S2 = np.zeros_like(G); Gn = np.eye(G.shape[0], dtype=complex)
for n in range(41):
    S2 = S2 + ((-1j * f) / math.factorial(n)) ** n * Gn; Gn = Gn @ G
P("misprinted series ((-i phi)/n!)^n: |<1,0|..|1,0>| (cos phi would be 0.9239)", abs(amp(S2 @ ket(1, 0), 1, 0)))

# 이론 절의 교과서 예 (2026-12-16 정리): 8절 가시도 예산, 9절 이상적 dip
# Textbook examples of the theory sections (2026-12-16 restructure): §8 visibility budget, §9 ideal dip
R8, pol8, m8, a8 = 0.45, 5.0, 0.90, 0.02
f_bs = 2 * R8 * (1 - R8) / (R8 ** 2 + (1 - R8) ** 2)
f_pol = math.cos(math.radians(pol8)) ** 2
f_acc = 1 / (1 + a8)
P("§8 budget: splitter 2RT/(R²+T²), cos²5°, overlap, 1/(1+A/B), product V",
  (round(f_bs, 4), round(f_pol, 4), m8, round(f_acc, 4), round(f_bs * f_pol * m8 * f_acc, 4)))
P("§6 lab budget for S1: cos²10° × 0.82", round(math.cos(math.radians(10)) ** 2 * 0.82, 4))
dnu20 = 2.99792458e8 * 20e-9 / 810e-9 ** 2
P("§9 ideal dip: 20 nm → Δν (THz), FWHM (fs); M at φ = 22.5°", (round(dnu20 / 1e12, 3), round(0.441 / dnu20 * 1e15, 1), round(math.cos(math.radians(45)) ** 2, 3)))

# 11절 (실험에서 이론으로, 2026-12-16 오후): dip 폭 → bandwidth, 깊이의 Poisson 오차 (교과서 숫자)
# §11 (lab → theory, 2026-12-16 afternoon): dip width → bandwidth, Poisson error of the depth (textbook numbers)
c0, lam11, w11 = 2.99792458e8, 810e-9, 20e-6
for k11 in (1, 2):
    dt = k11 * w11 / c0; dnu = 0.441 / dt
    P(f"§11 w = 20 µm stage, k = {k11}: delay FWHM (fs), Δν_eff (THz), Δλ_eff (nm)", (round(dt * 1e15, 1), round(dnu / 1e12, 2), round(lam11 ** 2 * dnu / c0 * 1e9, 2)))
P("§11 20 nm filter: delay FWHM (fs), path (µm)", (round(0.441 / dnu20 * 1e15, 1), round(c0 * 0.441 / dnu20 * 1e6, 2)))
Cf, Cd = 1000, 200
V11 = 1 - Cd / Cf
sV = (Cd / Cf) * math.sqrt(1 / Cd + 1 / Cf)                 # V = 1 − C_dip/C_far 의 오차 전파 / error propagation of V = 1 − C_dip/C_far
sV_old = V11 * math.sqrt(Cf + Cd) / (Cf - Cd)               # 옛 실험 절의 근사 (분모의 C_far 상관을 무시) / old lab approximation (ignores C_far in the denominator)
P("§11 C_far = 1000, C_dip = 200: V, σ_V exact, σ_V old approx, (V − 0.5)/σ_V", (V11, round(sV, 4), round(sV_old, 4), round((V11 - 0.5) / sV, 1)))
# 몬테카를로 확인 / Monte Carlo check
rng = np.random.default_rng(1)
vs = 1 - rng.poisson(Cd, 200000) / rng.poisson(Cf, 200000)
P("§11 Monte Carlo σ_V (200k draws)", round(float(vs.std()), 4))
P("§11 scan time: 50 points × 1 s (s)", 50 * 1)
# 14절 새 문제 (11절 연습): 폭 30 µm, k = 2, 900과 150 / §14 new question (practice for §11): width 30 µm, k = 2, 900 and 150
dtq = 2 * 30e-6 / c0; dnuq = 0.441 / dtq
Vq = 1 - 150 / 900; sVq = (150 / 900) * math.sqrt(1 / 150 + 1 / 900)
P("§14 question: delay FWHM (fs), Δν (THz), Δλ (nm); V, σ_V", (round(dtq * 1e15, 1), round(dnuq / 1e12, 2), round(lam11 ** 2 * dnuq / c0 * 1e9, 2), round(Vq, 3), round(sVq, 4)))

for k, v in out:
    print(f"{k:70s} {v}")
