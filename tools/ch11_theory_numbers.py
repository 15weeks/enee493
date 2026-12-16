# 11장 QKD - I 이론 추가 (3–4절, 5·7·8절 보충)의 숫자를 모두 계산한다. page의 새 글에 나오는 숫자는 여기 출력에서 온다
# Compute every number in the chapter 11 theory additions (§3–4, additions in §5, §7, §8). Numbers in the new text come from this output
# 실행 / run: python3 tools/ch11_theory_numbers.py   (표준 library만 씀 / standard library only)
import cmath, math, random

R2 = 1 / math.sqrt(2)
# Jones vector (4장과 같은 규칙: R = (1, −i)/√2, L = (1, i)/√2)
# Jones vectors (same convention as chapter 4: R = (1, −i)/√2, L = (1, i)/√2)
ST = {"H": (1, 0), "V": (0, 1), "D": (R2, R2), "A": (R2, -R2), "R": (R2, -1j * R2), "L": (R2, 1j * R2)}
# Stokes 단위 vector (Poincaré sphere 위의 점) / unit Stokes vectors (points on the Poincaré sphere)
SV = {"H": (1, 0, 0), "V": (-1, 0, 0), "D": (0, 1, 0), "A": (0, -1, 0), "R": (0, 0, 1), "L": (0, 0, -1)}


def braket(b, a):
    # ⟨b|a⟩: bra는 b의 켤레 복소수 행 / the bra is the complex-conjugated row of b
    return sum(complex(x).conjugate() * y for x, y in zip(b, a))


def kron(a, b):
    return [x * y for x in a for y in b]


def dot(u, v):
    return sum(x * y for x, y in zip(u, v))


print("=== §3 mutually unbiased bases (Intro slides 12, 13, 16, 17; Brief 12; Mark 24Sept26 S4–S5) ===")
for b, a in (("H", "H"), ("V", "H"), ("D", "H"), ("A", "H"), ("R", "H"), ("R", "D")):
    v = braket(ST[b], ST[a])
    print(f"  <{b}|{a}> = {v.real:+.4f}{v.imag:+.4f}i   |.|^2 = {abs(v) ** 2:.4f}")
names = "HVDARL"
print("  table P(Bob result | Alice sent), rows sent H V D A R L, columns result H V D A R L:")
for a in names:
    row = [abs(braket(ST[b], ST[a])) ** 2 for b in names]
    # 구 위의 식 (1 + a·b)/2와 같은지 / same as the sphere formula (1 + a·b)/2?
    assert all(abs(p - (1 + dot(SV[a], SV[b])) / 2) < 1e-12 for p, b in zip(row, names))
    print("   ", a, " ".join(f"{p:.2f}" for p in row))
print("  every cell equals (1 + a·b)/2 with the Stokes vectors a, b: checked")
for nb, kept in ((2, 1 / 2), (3, 1 / 3)):
    unsifted = (1 - kept) * 0.5          # 다른 basis일 때만 ½ 오류 / ½ error only when the bases differ
    eve_guess = (1 - 1 / nb) * 0.5       # Eve가 basis를 무작위로 고를 때 Alice와 다른 비율 / Eve's own error with a random basis
    ir = (1 - 1 / nb) * 0.5              # 모두 가로채 다시 보낼 때 sifting한 key의 QBER / QBER of the sifted key under full intercept-resend
    print(f"  {nb} bases: kept {kept:.4f}, error before sifting {unsifted:.4f}, Eve's guess error {eve_guess:.4f}, full I/R QBER {ir:.4f} ({100 * ir:.1f}%)")
# 몬테카를로 확인 / Monte Carlo check
rng = random.Random(311)
for nb in (2, 3):
    kept = err = errun = 0
    N = 300000
    for _ in range(N):
        aB, aBit, eB, bB = rng.randrange(nb), rng.randrange(2), rng.randrange(nb), rng.randrange(nb)
        eBit = aBit if eB == aB else rng.randrange(2)
        bBit = eBit if bB == eB else rng.randrange(2)
        errun += (bB != aB and rng.randrange(2))  # Eve 없이 sifting 전 / without Eve, before sifting
        if bB == aB:
            kept += 1
            err += bBit != aBit
    print(f"  Monte Carlo {nb} bases, {N} photons: kept {kept / N:.4f}, I/R QBER {err / kept:.4f}, no-Eve error before sifting {errun / N:.4f}")

print("\n=== §4 no-cloning (Intro slides 2, 4–9; ENEE 789Q Lecture 20 slides 2–5) ===")
H, V, D, A = ST["H"], ST["V"], ST["D"], ST["A"]


def hv_copier(psi):
    # H, V를 완벽히 복사하는 선형 기계: |H,e> → |HH>, |V,e> → |VV> (slide 6), 선형이므로 나머지는 저절로 정해진다 (slide 7)
    # Linear machine that copies H and V perfectly (slide 6); linearity fixes everything else (slide 7)
    return [psi[0] * x + psi[1] * y for x, y in zip(kron(H, H), kron(V, V))]


r, s = 0.6, 0.8  # 아무 blank / any blank (r, s)
print("  H⊗e =", kron(H, (r, s)), "  V⊗e =", kron(V, (r, s)), " (r, s) = (0.6, 0.8)")
out = hv_copier(D)
print("  U(D⊗e) =", [round(x.real if isinstance(x, complex) else x, 4) for x in out], "  D⊗D =", [round(x, 4) for x in kron(D, D)])
print(f"  |<DD|U(De)>|^2 = {abs(sum(x * y for x, y in zip(kron(D, D), out))) ** 2:.4f}")
outA = hv_copier(A)
print("  U(A⊗e) =", [round(x, 4) for x in outA], "  A⊗A =", [round(x, 4) for x in kron(A, A)], f"  |<AA|U(Ae)>|^2 = {abs(sum(x * y for x, y in zip(kron(A, A), outA))) ** 2:.4f}")
# D/A basis로 다시 쓰기: 성분 ⟨XY|out⟩ / rewrite in the D/A basis: components ⟨XY|out⟩
for nm, o in (("D", out), ("A", outA)):
    comp = {x + y: sum(p * q for p, q in zip(kron(ST[x], ST[y]), o)) for x in "DA" for y in "DA"}
    print(f"  input {nm}: output in D/A basis", {k: round(v.real, 4) for k, v in comp.items()})


def fid(th_deg):
    t = math.radians(th_deg)
    psi = (math.cos(t), math.sin(t))
    o = hv_copier(psi)
    joint = abs(dot(kron(psi, psi), o)) ** 2                 # 두 photon 함께 / both photons together
    single = math.cos(t) ** 4 + math.sin(t) ** 4             # photon 하나만: ⟨ψ|ρ|ψ⟩, ρ = cos²|H⟩⟨H| + sin²|V⟩⟨V| / one photon alone
    assert abs(joint - (math.cos(t) ** 3 + math.sin(t) ** 3) ** 2) < 1e-12
    return joint, single


for th in (0, 22.5, 30, 45, 90, 135):
    j, s1 = fid(th)
    print(f"  input at {th:5.1f}°: joint fidelity (cos^3+sin^3)^2 = {j:.4f}, each photon alone cos^4+sin^4 = {s1:.4f}")
# 일반 증명: x = ⟨ψ|φ⟩는 x = x²를 만족해야 한다 / general proof: x = x^2
print("  x = x^2 → x(1 − x) = 0 → x = 0 or 1")
for dlt in (0, 30, 45, 60, 90):
    x = math.cos(math.radians(dlt))
    print(f"  two states {dlt:2d}° apart: overlap before x = {x:.4f} (angle {dlt}°), two copies x^2 = {x * x:.4f} (angle {math.degrees(math.acos(min(1, x * x))):.1f}°)")
# Eve가 H/V copier를 BB84에 쓸 때 / Eve uses the H/V copier on BB84
for nm in "HVDA":
    o = hv_copier(ST[nm])
    # Bob의 photon (첫째)만 본 density matrix: 둘째를 trace / Bob's photon alone: trace out the second photon
    rho = [[sum(o[2 * i + k] * complex(o[2 * j + k]).conjugate() for k in range(2)) for j in range(2)] for i in range(2)]
    # Alice의 basis로 잰 오류 = ⟨orthogonal|ρ|orthogonal⟩ / error in Alice's basis
    orth = {"H": V, "V": H, "D": A, "A": D}[nm]
    perr = sum(complex(orth[i]).conjugate() * rho[i][j] * orth[j] for i in range(2) for j in range(2)).real
    print(f"  Eve's H/V copier, Alice sends {nm}: Bob's photon rho = [[{rho[0][0].real:.2f}, {rho[0][1].real:.2f}], [{rho[1][0].real:.2f}, {rho[1][1].real:.2f}]] → error in Alice's basis {perr:.2f}")
print("  QBER = ½·0 (H/V half) + ½·½ (D/A half) = 0.25;  Eve: H/V bits exact (1 bit), D/A bits nothing (0) → I_AE = 0.5 bit per sifted bit")

print("\n=== §5 polarizer Eve per basis, count rate (Intro slide 51) ===")


def pol(alpha_deg, psi_deg):
    al, ps = math.radians(alpha_deg), math.radians(psi_deg)
    e = (math.cos(ps) * math.cos(2 * al), math.cos(ps) * math.sin(2 * al), math.sin(ps))
    res, T_all = {}, 0
    for nm, pair in (("HV", ("H", "V")), ("DA", ("D", "A"))):
        w = er = 0
        for st in pair:
            ae = dot(SV[st], e)
            T = (1 + ae) / 2          # polarizer 통과 확률 / transmission
            w += T; er += T * (1 - ae) / 2; T_all += T
        res[nm] = er / w
    hv_f = (1 - math.cos(ps) ** 2 * math.cos(2 * al) ** 2) / 2
    da_f = (1 - math.cos(ps) ** 2 * math.sin(2 * al) ** 2) / 2
    assert abs(res["HV"] - hv_f) < 1e-12 and abs(res["DA"] - da_f) < 1e-12
    return res["HV"], res["DA"], T_all / 4


psi_cls = math.degrees(math.acos(math.sqrt(4 * (0.5 - 0.47))))
for al, ps in ((0, 0), (22.5, 0), (45, 0), (0, psi_cls), (22.5, psi_cls)):
    hv, da, T = pol(al, ps)
    print(f"  alpha {al:5.1f}°, psi {ps:5.1f}°: QBER H/V {hv:.3f}, D/A {da:.3f}, mean {(hv + da) / 2:.3f} (formula ½ − cos²ψ/4 = {0.5 - math.cos(math.radians(ps)) ** 2 / 4:.3f}), mean transmission {T:.3f}")
print(f"  class 47% → psi = {psi_cls:.1f}°")
c1, n1, cp, npz = 107270, 38052, 123176, 109439   # Step 1 출력 (2025년 가을) / Step 1 printouts (Fall 2025), tools/ch11_data.py
mu1, mup = -math.log(n1 / c1), -math.log(npz / cp)
print(f"  empty clocks run 1 {n1 / c1:.3f} ({100 * n1 / c1:.1f}%), polarizer run {npz / cp:.3f} ({100 * npz / cp:.1f}%)")
print(f"  mu run 1 {mu1:.3f}, polarizer run {mup:.3f}, ratio {mup / mu1:.3f} (ideal polarizer 0.5), extra loss {10 * math.log10(0.5 / (mup / mu1)):.1f} dB")
print(f"  ND 0.3 = factor {10 ** 0.3:.2f}")

print("\n=== §7 photon budget (apparatus slides 18, 19, 31, 35) ===")
h, c, lam, f = 6.62607015e-34, 2.99792458e8, 800e-9, 25e3
Eph = h * c / lam
P = 1e-3 * 10 ** (-20 / 10)        # −20 dBm
N = P / f / Eph
print(f"  h nu = {Eph:.3e} J; -20 dBm = {P * 1e6:.1f} uW; energy per pulse {P / f:.2e} J; N = {N:.3e} photons per pulse")
for mu_meas, nm in ((0.418, "2025-10-27"), (mu1, "Fall 2025 run 1")):
    Tn = mu_meas / N
    print(f"  needed total transmission for mu {mu_meas:.3f} ({nm}): {Tn:.2e} ({10 * math.log10(Tn):.1f} dB)")
nd, eta_det = 2.5, 0.6
print(f"  ND {nd}: {-10 * nd:.1f} dB; detector efficiency {eta_det} (assumed): {10 * math.log10(eta_det):.1f} dB")
need_gap = 10 * math.log10(0.418 / N) + 10 * nd - 10 * math.log10(eta_det)
print(f"  → the air gap must give about {need_gap:.1f} dB (for mu 0.418)")
d = 0.100
for mfd in (4.6, 5.0, 5.3):
    w0 = mfd / 2 * 1e-6
    zR = math.pi * w0 ** 2 / lam
    eta = 1 / (1 + (d / (2 * zR)) ** 2)
    mu = N * eta * 10 ** -nd * eta_det
    wd = w0 * math.sqrt(1 + (d / zR) ** 2)
    print(f"  MFD {mfd} um: w0 {w0 * 1e6:.2f} um, zR {zR * 1e6:.1f} um, beam radius at {d * 1e3:.0f} mm {wd * 1e3:.1f} mm, gap coupling {eta:.2e} ({10 * math.log10(eta):.1f} dB) → mu {mu:.2f}")
w0 = 2.5e-6; k = 2 * math.pi / lam
tilt = math.sqrt(2 * math.log(2)) / (k * w0)
wd = w0 * math.sqrt(1 + (d / (math.pi * w0 ** 2 / lam)) ** 2)
offs = wd * math.sqrt(math.log(2) / 2)
print(f"  alignment (MFD 5.0 um): a tilt of {math.degrees(tilt):.1f}° of one fiber end halves the coupling; so does a sideways offset of {offs * 1e3:.1f} mm")
print(f"  ND 2 instead of 2.5: x{10 ** 0.5:.2f}; 4:1 single-mode combiner ideal loss 10 log10(4) = {10 * math.log10(4):.2f} dB")

print("\n=== §8 D/A analyzer: λ/2 plate + PBS (Brief slide 7, Mark 24Sept26 S4) ===")


def hwp(th_deg):
    t = math.radians(th_deg)
    return ((math.cos(2 * t), math.sin(2 * t)), (math.sin(2 * t), -math.cos(2 * t)))


M = hwp(22.5)
print("  W(22.5°) =", [[round(x, 4) for x in row] for row in M])
for nm in "DAHV":
    v = ST[nm]
    o = [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]]
    print(f"  {nm} → ({o[0]:+.4f}, {o[1]:+.4f}) → PBS: H port {abs(o[0]) ** 2:.3f}, V port {abs(o[1]) ** 2:.3f}")
# 거울 규칙: 각 φ의 linear polarization → 2θ − φ / mirror rule: linear at φ → 2θ − φ
for th, phi in ((22.5, 45), (22.5, -45), (0, 45), (25, 45), (24, 45)):
    out = 2 * th - phi
    print(f"  plate {th}°, input {phi}° → output {out}° → P(H port) {math.cos(math.radians(out)) ** 2:.4f}, P(V port) {math.sin(math.radians(out)) ** 2:.4f}")
print(f"  plate 2.5° off (25°): D leaves 5° from H → wrong detector sin^2(5°) = {math.sin(math.radians(5)) ** 2:.4f} (§9: δ = 5° → 0.8%)")
print(f"  plate at 24°: D leaves 3° from H → wrong detector sin^2(3°) = {math.sin(math.radians(3)) ** 2:.4f}")

# ── 2026-12-16 (DP msg 736): 이론 절의 새 계산 예 / new worked examples in the theory sections ──
import numpy as _np
# 2절: sifting으로 남는 수의 binomial 폭 / §2: binomial spread of the kept count
_N = 1000
print("§2 N=1000: sigma =", round((_N / 4) ** 0.5, 1), "→ ±", round(100 * (_N / 4) ** 0.5 / _N, 1), "%; 470/530 is", round(30 / (_N / 4) ** 0.5, 2), "sigma")
print("§13 35,505 detections: sigma% =", round(100 * (35505 / 4) ** 0.5 / 35505, 2), "; 17,941 is", round((17941 - 35505 / 2) / (35505 / 4) ** 0.5, 2), "sigma high")
# 4절: 복사기의 fidelity를 component로 / §4: copier fidelity entry by entry
_H, _V = _np.array([1, 0]), _np.array([0, 1]); _D, _A = (_H + _V) / 2 ** 0.5, (_H - _V) / 2 ** 0.5
_HH, _VV = _np.kron(_H, _H), _np.kron(_V, _V)
for _nm, _s, _out in (("D", _D, (_HH + _VV) / 2 ** 0.5), ("A", _A, (_HH - _VV) / 2 ** 0.5)):
    _amp = _np.conj(_np.kron(_s, _s)) @ _out
    print(f"§4 copier on {_nm}: <{_nm}{_nm}|out> = {_amp:.3f}, F = {abs(_amp) ** 2:.3f}")
for _th in (0, 45, 90, 135):
    _t = _np.radians(_th); _s = _np.array([_np.cos(_t), _np.sin(_t)]); _out = _np.cos(_t) * _HH + _np.sin(_t) * _VV
    print(f"§4 theta={_th}: F = {abs(_np.kron(_s, _s) @ _out) ** 2:.3f} = (cos^3+sin^3)^2 = {(_np.cos(_t) ** 3 + _np.sin(_t) ** 3) ** 2:.3f}")
# 5절: polarizer Eve, psi = 60° / §5: polarizer Eve at psi = 60°
_c2 = _np.cos(_np.radians(60)) ** 2
print(f"§5 psi=60: QBER = {0.5 - _c2 / 4:.4f}; alpha=0 split H/V {(1 - _c2) / 2:.3f}, D/A {0.5:.3f}; ND 0.3 factor {10 ** 0.3:.3f}")
_c2 = _np.cos(_np.radians(69.7)) ** 2
print(f"§13 psi=69.7: QBER = {0.5 - _c2 / 4:.4f}, H/V {(1 - _c2) / 2:.3f}; mu 1.036 → 0.118: factor {0.118 / 1.036:.3f}, vs ideal {10 * _np.log10(0.118 / 1.036 / 0.5):.2f} dB")
# 6절: Poisson μ = 0.1과 1 / §6: Poisson at mu = 0.1 and 1
for _mu in (0.1, 1.0):
    _p0 = _np.exp(-_mu); _p1 = _mu * _p0; _p2 = 1 - _p0 - _p1
    print(f"§6 mu={_mu}: P0={_p0:.3f} P1={_p1:.4f} P>=2={_p2:.4f} multiples among non-empty={100 * _p2 / (1 - _p0):.1f}%")
print("§6 non-empty ratio mu=1 / mu=0.1:", round((1 - _np.exp(-1)) / (1 - _np.exp(-0.1)), 2))

# ── 2026-12-16 오후 (DP msgs 743, 745): 실험 절 (7–13절)을 지우고 일반 이론을 2, 3, 6절로 옮긴 계산 예와 바꾼 문제
# ── 2026-12-16 afternoon (DP msgs 743, 745): lab §7–13 removed; worked examples moved into §2, §3, §6 and the rewritten questions
print("\n=== moved into theory (2026-12-16 afternoon) ===")
_s2 = lambda d: math.sin(math.radians(d)) ** 2
# 3절: 돌아간 reference frame / §3: a turned reference frame
print(f"§3 frame: sin^2(5°) = {100 * _s2(5):.2f}%, sin^2(10°) = {100 * _s2(10):.2f}%, sin^2 δ = 11% at δ = {math.degrees(math.asin(math.sqrt(0.11))):.1f}°")
for _d in (5, 10):
    _c = math.sin(math.radians(2 * _d))
    print(f"§3 frame δ={_d}°: H in the D/A arm → D {100 * (1 - _c) / 2:.1f}%, A {100 * (1 + _c) / 2:.1f}%; table cells (×½): same-basis wrong {100 * _s2(_d) / 2:.2f}%, right {100 * (1 - _s2(_d)) / 2:.2f}%, cross {100 * (1 - _c) / 4:.1f}% / {100 * (1 + _c) / 4:.1f}%")
# 질문 5: 3.0%와 0.76%에서 δ / question 5: δ from 3.0% and 0.76%
print(f"Q5: δ(3.0%) = {math.degrees(math.asin(math.sqrt(0.030))):.1f}°, δ(0.76%) = {math.degrees(math.asin(math.sqrt(0.0076))):.1f}°")
# 2절 그림, 질문 10: plate 25°, 24° / §2 figure, question 10
print(f"§2 plate 25°: D → 5° off → sin^2 = {100 * _s2(5):.2f}%; Q10 plate 24°: 3° off → {100 * _s2(3):.2f}%")
# 6절: photon budget / §6: photon budget
_h, _c0 = 6.62607015e-34, 2.99792458e8
_hv = _h * _c0 / 800e-9
for _P, _f, _mu in ((1e-6, 1e6, 0.1), (2e-6, 1e6, 0.5)):
    _N = _P / (_f * _hv); _eta = _mu / _N
    print(f"§6 budget: P = {_P * 1e6:.0f} uW, f = {_f / 1e6:.0f} MHz, hν = {_hv:.3e} J → N = {_N:.3e} photons/pulse; μ = {_mu} → η = {_eta:.3e} ({10 * math.log10(_eta):.1f} dB)")
# 6절: Poisson 그림 / §6 figure
print(f"§6 figure: P(1) peaks at μ = 1: {100 * math.exp(-1):.1f}%; μ = 0.1: P0 = {100 * math.exp(-0.1):.1f}%")
# 질문 4: μ = 0.5 / question 4
_p0 = math.exp(-0.5)
print(f"Q4 μ = 0.5: P(>=2) = {100 * (1 - _p0 * 1.5):.1f}% of clocks, {100 * (1 - _p0 * 1.5) / (1 - _p0):.1f}% of non-empty clocks")
# 6절: dark count와 window, 질문 11 / §6: dark counts and the window, question 11
def _dark(Rd, tau, mu):
    d = 4 * Rd * tau
    return d, d / (2 * (mu + d)), d / (mu + d)
for _lab, _Rd, _tau in (("§6 no window", 500, 1 / 100e3), ("§6 5 ns", 500, 5e-9), ("Q11 no window", 200, 1 / 100e3), ("Q11 10 ns", 200, 10e-9)):
    _d, _q, _sh = _dark(_Rd, _tau, 0.1)
    print(f"{_lab}: R_d = {_Rd}/s, τ = {_tau:.1e} s → d = {_d:.2e}, dark share of detections {_sh:.3f}, QBER ≈ {100 * _q:.4f}%")
print(f"§6 window ratio 10 µs / 5 ns = {1e-5 / 5e-9:.0f}")
