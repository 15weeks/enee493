# 10장에 더한 이론 (회전한 basis의 ψ⁻, E = −cos 2(θ − φ), 조건부 상태, 4성분 vector, classical model과 미리 정한 polarization, 섞인 상태 model)의 숫자를 다시 계산한다
# Recompute the numbers of the theory added to chapter 10 (ψ⁻ in a rotated basis, E = −cos 2(θ − φ), conditional states,
# 4-component vectors, classical models and pre-set polarizations, the mixed-state model)
# 근거 / source: 2026/2 SPDC/Quantum Optics_Lecture 3 (1).pptx slides 11–19, 22–26, 31–32; Lecture 2 slide 61;
#   Essential/Lab 2.4 Entangled photon pairs - Bell inequality.pptx slides 2–9, 25–29; 2025-10-24 data in tools/ch10_data.py
# 실행 / run: python3 tools/ch10_theory_numbers.py   (numpy 필요 / needs numpy)
import math
import numpy as np

# macOS Accelerate BLAS가 matmul에서 가짜 부동소수점 경고를 낸다 (값은 아래에서 정확한 값과 대조한다)
# macOS Accelerate BLAS raises spurious floating-point warnings in matmul (values are checked against exact ones below)
np.seterr(all="ignore")
out = []
P = lambda k, v: out.append((k, v))
d2r = math.radians
H, V = np.array([1.0, 0.0]), np.array([0.0, 1.0])
pol = lambda t: np.array([math.cos(d2r(t)), math.sin(d2r(t))])          # |θ⟩
perp = lambda t: np.array([-math.sin(d2r(t)), math.cos(d2r(t))])        # |θ⊥⟩
kron = np.kron
PSIM = (kron(H, V) - kron(V, H)) / math.sqrt(2)
PSIP = (kron(H, V) + kron(V, H)) / math.sqrt(2)
PHIP = (kron(H, H) + kron(V, V)) / math.sqrt(2)
PHIM = (kron(H, H) - kron(V, V)) / math.sqrt(2)


def coeffs(psi, t, f):
    # 회전한 basis (|θ⟩, |θ⊥⟩) ⊗ (|φ⟩, |φ⊥⟩)의 네 계수 / the four coefficients in the rotated basis
    return [float(kron(a, b) @ psi) for a, b in ((pol(t), pol(f)), (pol(t), perp(f)), (perp(t), pol(f)), (perp(t), perp(f)))]


def E_of(psi, t, f):
    c = coeffs(psi, t, f)
    return c[0] ** 2 + c[3] ** 2 - c[1] ** 2 - c[2] ** 2


# 1. 회전한 basis의 ψ⁻ (Lecture 3 slides 22–26): 계수 = (sin(φ−θ), cos(θ−φ), −cos(θ−φ), sin(φ−θ))/√2
# ψ⁻ in a rotated basis: coefficients = (sin(φ−θ), cos(θ−φ), −cos(θ−φ), sin(φ−θ))/√2
worst = 0
for t in np.linspace(-90, 180, 31):
    for f in np.linspace(-90, 180, 31):
        c = coeffs(PSIM, t, f); s, k = math.sin(d2r(f - t)), math.cos(d2r(t - f))
        worst = max(worst, max(abs(np.array(c) - np.array([s, k, -k, s]) / math.sqrt(2))))
P("psi- rotated-basis formula: max error over a 31x31 grid", worst)
for t, f in ((0, 0), (0, 22.5), (30, 50), (10, 55), (30, 120), (45, -22.5), (45, 45), (45, 22.5)):
    c = coeffs(PSIM, t, f)
    P(f"psi- (theta,phi)=({t},{f}): coefficients", tuple(round(x, 4) for x in c))
    P(f"psi- (theta,phi)=({t},{f}): P(th,ph), P(th,ph_perp), E, -cos2(th-ph)", (round(c[0] ** 2, 4), round(c[1] ** 2, 4), round(E_of(PSIM, t, f), 4), round(-math.cos(2 * d2r(t - f)), 4)))
P("sin 22.5, 0.5 sin^2 22.5, 0.5 cos^2 22.5", (round(math.sin(d2r(22.5)), 4), round(0.5 * math.sin(d2r(22.5)) ** 2, 4), round(0.5 * math.cos(d2r(22.5)) ** 2, 4)))
# 회전 불변: θ = φ이면 계수 (0, 1/√2, −1/√2, 0) / rotational invariance
P("psi-, theta = phi for 0..180 step 15: max |c_same|", max(abs(coeffs(PSIM, t, t)[0]) + abs(coeffs(PSIM, t, t)[3]) for t in range(0, 181, 15)))
# ψ⁺는 θ + φ에 의존 / ψ⁺ depends on θ + φ
for t, f in ((0, 0), (45, 45), (30, 30)):
    P(f"psi+ (theta,phi)=({t},{f}): coefficients, E", (tuple(round(x, 4) for x in coeffs(PSIP, t, f)), round(E_of(PSIP, t, f), 4)))
P("psi+ E formula -cos2(theta+phi) at (30,30)", round(-math.cos(2 * d2r(60)), 4))

# 2. D/A basis로 쓴 Bell state (12절 질문 1) / Bell states in the D/A basis (question 1)
D, A = pol(45), pol(-45)          # |D⟩ = (|H⟩+|V⟩)/√2, |A⟩ = (|H⟩−|V⟩)/√2
DA = {"DD": kron(D, D), "DA": kron(D, A), "AD": kron(A, D), "AA": kron(A, A)}
for nm, psi in (("psi-", PSIM), ("psi+", PSIP), ("phi+", PHIP), ("phi-", PHIM)):
    P(f"{nm} in D/A basis: amplitudes DD, DA, AD, AA", tuple(round(float(v @ psi), 4) for v in DA.values()))
P("|45 perp> = -|A>: components", tuple(round(x, 4) for x in perp(45)))

# 3. 조건부 상태 ₁⟨m|ψ⁻⟩ (Lab 2.4 slides 8–9; Lecture 3 slides 16–17) / conditional states
for nm, m in (("H", H), ("V", V), ("D", D), ("A", A)):
    rest = kron(m, np.eye(2)) @ PSIM            # photon 2에 남는 (정규화 전) 상태 / photon 2's unnormalised state
    P(f"<{nm}|_1 psi- = (H, V components), norm^2", (tuple(round(x, 4) for x in rest), round(float(rest @ rest), 4)))
P("A and D components for reference: |A>, |D>", (tuple(round(x, 4) for x in A), tuple(round(x, 4) for x in D)))
# 섞인 상태 HV/VH에서 photon 1이 D일 때 photon 2가 A일 확률 / HV/VH mixture: P(photon 2 = A | photon 1 = D)
rho_mix = 0.5 * (np.outer(kron(H, V), kron(H, V)) + np.outer(kron(V, H), kron(V, H)))
pDA = float(kron(D, A) @ rho_mix @ kron(D, A)); pD = float(sum(kron(D, b) @ rho_mix @ kron(D, b) for b in (D, A)))
P("HV/VH mixture: P(A on 2 | D on 1)", round(pDA / pD, 4))

# 4. 4성분 vector와 곱 상태 시험 c1c4 − c2c3 (Lab 2.4 slides 2–4) / 4-component vectors and the product test
P("|H>x|V> as a vector", tuple(kron(H, V)))
P("psi- as a vector", tuple(round(x, 4) for x in PSIM))
c = PSIM; P("psi-: c1 c4 - c2 c3", round(c[0] * c[3] - c[1] * c[2], 4))
c = kron(D, H); P("|D>x|H>: vector and c1 c4 - c2 c3", (tuple(round(x, 4) for x in c), round(c[0] * c[3] - c[1] * c[2], 4)))

# 5. classical 파동 model (Lecture 3 slides 11–14): E3,4 = E0(x ± y e^{iδ})/√2, δ 무작위
# classical-wave model: E3,4 = E0(x ± y e^{iδ})/√2 with a random phase δ
rng = np.random.default_rng(7)
dl = rng.uniform(0, 2 * np.pi, 200000)
def I34(t, f):
    a3 = (math.cos(d2r(t)) + math.sin(d2r(t)) * np.exp(1j * dl)) / math.sqrt(2)      # E0 = 1
    a4 = (math.cos(d2r(f)) - math.sin(d2r(f)) * np.exp(1j * dl)) / math.sqrt(2)
    return float(np.mean(np.abs(a3) ** 2 * np.abs(a4) ** 2))
fs = np.arange(-90, 181, 7.5)
c0 = [I34(0, f) for f in fs]; c45 = [I34(45, f) for f in fs]
P("classical, theta=0: <I3 I4>/E0^4 min, max (flat at 0.25)", (round(min(c0), 4), round(max(c0), 4)))
P("classical, theta=45: <I3 I4>/E0^4 min, max", (round(min(c45), 4), round(max(c45), 4)))
P("classical, theta=45: visibility (max-min)/(max+min)", round((max(c45) - min(c45)) / (max(c45) + min(c45)), 4))
P("classical formula (1 - 0.5 sin2th sin2ph)/4 at (45,45), (45,-45)", (0.25 * (1 - 0.5), 0.25 * (1 + 0.5)))
P("classical, theta=45: angle of the minimum (deg)", float(fs[int(np.argmin(c45))]))

# 6. 미리 정한 polarization (separable): −E(0,0) − E(45,45) ≤ 1 / pre-set polarizations
def bloch(theta2, chi2):
    # 타원 polarization의 Bloch vector (z = H/V, x = D/A, y = 원) / Bloch vector of an elliptical polarization
    return np.array([math.cos(chi2) * math.cos(theta2), math.cos(chi2) * math.sin(theta2), math.sin(chi2)])   # (z, x, y)
best_lin = max(-(math.cos(2 * d2r(a)) * math.cos(2 * d2r(b)) + math.sin(2 * d2r(a)) * math.sin(2 * d2r(b))) for a in range(0, 180, 3) for b in range(0, 180, 3))
P("linear pre-set pairs: max of V0 + V45 = -cos2(l1 - l2)", round(best_lin, 4))
best_ell = 0
for _ in range(20000):
    u = bloch(rng.uniform(0, 2 * np.pi), rng.uniform(-np.pi / 2, np.pi / 2)); v = bloch(rng.uniform(0, 2 * np.pi), rng.uniform(-np.pi / 2, np.pi / 2))
    best_ell = max(best_ell, -(u[0] * v[0] + u[1] * v[1]))
P("random elliptical product states (20,000): max of -E(0,0) - E(45,45)", round(best_ell, 4))
# HV/VH 섞임: (V0, V45) = (1, 0); 공통 축 무작위 (β = α + 90°): (½, ½) / HV/VH mixture and a random common axis
Emix = lambda t, f: 0.5 * (math.cos(2 * d2r(t)) * math.cos(2 * d2r(f - 90)) + math.cos(2 * d2r(t - 90)) * math.cos(2 * d2r(f)))
P("HV/VH mixture: V0 = -E(0,0), V45 = -E(45,45)", (round(-Emix(0, 0), 4), round(-Emix(45, 45), 4)))
al = np.linspace(0, 180, 3601)[:-1]
Eiso = lambda t, f: float(np.mean(np.cos(2 * np.radians(t - al)) * np.cos(2 * np.radians(f - al - 90))))
P("random common axis: V at Alice 0, 45, 90, -45", tuple(round(-Eiso(t, t), 4) for t in (0, 45, 90, -45)))

# 7. 2025-10-24 data와 비교 / against the 2025-10-24 data
V0, V45 = (480 - 0) / (480 + 0), (420 - 50) / (420 + 50)
sV45 = 2 * math.sqrt(420 * 50 * 470) / 470 ** 2
P("data: V0, V45, V0 + V45", (round(V0, 3), round(V45, 4), round(V0 + V45, 4)))
P("data: excess over the pre-set bound 1", round(V0 + V45 - 1, 4))
P("data: Poisson error of V45 (counts 420, 50)", round(sV45, 4))
P("data: (V0 + V45 - 1)/sigma", round((V0 + V45 - 1) / sV45, 1))
P("sqrt2 and sqrt2*(V0 + V45)", (round(math.sqrt(2), 4), round(math.sqrt(2) * (V0 + V45), 4)))

# 8. 섞인 상태 model (Lecture 3 slide 19 "about 80% of the time"): ρ = p ψ⁻ + (1 − p) ½(HV + VH)
# mixed-state model: ρ = p |ψ⁻⟩⟨ψ⁻| + (1 − p) ½ (|HV⟩⟨HV| + |VH⟩⟨VH|)
def rho_p(p):
    return p * np.outer(PSIM, PSIM) + (1 - p) * rho_mix
def E_rho(rho, t, f):
    Aop = lambda x: np.outer(pol(x), pol(x)) - np.outer(perp(x), perp(x))
    return float(np.trace(rho @ kron(Aop(t), Aop(f))))
for p in (1, 0.8, 0.787, 0.724, 0):
    r = rho_p(p)
    S = abs(E_rho(r, 0, 22.5) + E_rho(r, 0, -22.5) + E_rho(r, 45, 22.5) - E_rho(r, 45, -22.5))
    P(f"rho(p={p}): V0, V45, S (course angles), sqrt2(1+p)", (round(-E_rho(r, 0, 0), 4), round(-E_rho(r, 45, 45), 4), round(S, 4), round(math.sqrt(2) * (1 + p), 4)))
P("rho(p): HV-VH off-diagonal element for p = 0.787", round(float(rho_p(0.787)[1, 2]), 4))
for v, nm in ((0.795, "S1"), (0.761, "S2"), (0.681, "S5"), (0.730, "S6")):
    P(f"S with V45 = HOM visibility {nm} = {v}", round(math.sqrt(2) * (1 + v), 3))
# Werner (ψ⁻ + white noise): V0 = V45 = p, S = 2√2 p / the Werner state
W = lambda p: p * np.outer(PSIM, PSIM) + (1 - p) * np.eye(4) / 4
r = W(0.787)
P("Werner p = 0.787: V0, V45, S", (round(-E_rho(r, 0, 0), 4), round(-E_rho(r, 45, 45), 4), round(abs(E_rho(r, 0, 22.5) + E_rho(r, 0, -22.5) + E_rho(r, 45, 22.5) - E_rho(r, 45, -22.5)), 4)))


# 9. 이론 절의 교과서 숫자 (2026-12-16 정리: 실험 숫자는 6절로, 이론 절은 둥근 숫자)
# Textbook numbers of the theory sections (2026-12-16 restructure: lab numbers moved to §6, theory uses round numbers)
V0t, V45t = (500 - 0) / (500 + 0), (450 - 50) / (450 + 50)
P("§4 example: V0 = 500/500, V45 = 400/500", (V0t, V45t))
P("§4 figure (C_max = 500): D/A max, min at V45 = 0.8", (250 * (1 + V45t), 250 * (1 - V45t)))
P("§5 example: V0 + V45, sqrt2*(V0 + V45)", (round(V0t + V45t, 3), round(math.sqrt(2) * (V0t + V45t), 4)))
Es = -0.8 * math.sin(math.radians(45))
cs, cd = 250 * (1 + Es), 250 * (1 - Es)
P("§8 example: E(45, 22.5) model, C_same, C_diff (C_max = 500)", (round(Es, 4), round(cs, 2), round(cd, 2)))
P("§8 example: E from rounded counts 109, 109, 391, 391", round((109 + 109 - 391 - 391) / (109 + 109 + 391 + 391), 4))
for v0, v45 in ((1.0, 0.8), (0.95, 0.6), (1.0, 0.4)):
    P(f"§9 example: S = sqrt2*(V0 + V45) for ({v0}, {v45})", round(math.sqrt(2) * (v0 + v45), 4))
P("§9 thresholds sqrt2 - V0 for V0 = 1, 0.95, 0.9", tuple(round(math.sqrt(2) - v, 4) for v in (1, 0.95, 0.9)))
for p in (0.8, 0.7):
    r = rho_p(p)
    P(f"§9 rho(p={p}): V0, V45, S (standard angles)", (round(-E_rho(r, 0, 0), 4), round(-E_rho(r, 45, 45), 4), round(abs(E_rho(r, 0, 22.5) + E_rho(r, 0, -22.5) + E_rho(r, 45, 22.5) - E_rho(r, 45, -22.5)), 4)))
r = W(0.8)
P("§9 Werner p = 0.8: V0, V45, S", (round(-E_rho(r, 0, 0), 4), round(-E_rho(r, 45, 45), 4), round(abs(E_rho(r, 0, 22.5) + E_rho(r, 0, -22.5) + E_rho(r, 45, 22.5) - E_rho(r, 45, -22.5)), 4)))

# 10. 3절 예제: beam splitter 뒤 대각 분석기, delay 0에서 먼 곳과 delay 0 (pair 하나당)
# §3 example: diagonal analyzers behind the beam splitter, far from zero delay and at zero delay (per pair)
# 출구 3, 4에 하나씩일 확률 ½; 그 안에서 먼 곳은 HV/VH 섞임, delay 0은 ψ⁻ / one photon per output with probability ½; far = HV/VH mixture, zero delay = ψ⁻
Dv, Av = pol(45), pol(-45)
Pj = lambda rho, a, b: float(np.trace(rho @ np.outer(kron(a, b), kron(a, b))))
P("§3 far: P(D,D), P(A,D) per pair = ½ × mixture", (round(0.5 * Pj(rho_mix, Dv, Dv), 4), round(0.5 * Pj(rho_mix, Av, Dv), 4)))
P("§3 zero delay: P(D,D), P(A,D) per pair = ½ × ψ⁻", (round(0.5 * Pj(np.outer(PSIM, PSIM), Dv, Dv), 4), round(0.5 * Pj(np.outer(PSIM, PSIM), Av, Dv), 4)))
P("§3 HOM far level without analyzers (distinguishable photons): P(one per output)", 0.5)
P("§3 D-D far level / HOM far level", round(0.5 * Pj(rho_mix, Dv, Dv) / 0.5, 4))

# 11. 실험 절을 지운 뒤 (2026-12-16 오후) 바꾼 문제의 답 / answers of the questions rewritten after the lab sections were removed
# 문제 5: 4절의 fringe (500/0, 450/50)에서 Poisson 오차 / question 5: Poisson errors from the §4 fringes
vis_err = lambda x, n: 2 * math.sqrt(x * n * (x + n)) / (x + n) ** 2
sV0q, sV45q = vis_err(500, 0), vis_err(450, 50)
Sq = math.sqrt(2) * (1.0 + 0.8)
sSq = math.sqrt(2) * math.hypot(sV0q, sV45q)
P("Q5: sigma(V0) at 500/0, sigma(V45) at 450/50", (round(sV0q, 4), round(sV45q, 4)))
P("Q5: S, sigma(S), (S - 2)/sigma(S)", (round(Sq, 3), round(sSq, 4), round((Sq - 2) / sSq, 1)))
# 문제 6: HOM 가시도 0.75 → V45 = 0.75, S = √2(1 + 0.75) / question 6
P("Q6: V45 = V_HOM = 0.75 with V0 = 1: S", round(math.sqrt(2) * 1.75, 3))

for k, v in out:
    print(f"{k:74s} {v}")
