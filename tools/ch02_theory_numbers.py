# 2장 4절 (beam splitter를 두 번 지나는 빛)과 3절 convention 예제의 숫자를 모두 계산한다
# Compute every number of chapter 2 §4 (light passing the beam splitter twice) and the §3 convention example
# 실행 / run (ENEE493-Web 폴더에서 / from the ENEE493-Web folder): python3 tools/ch02_theory_numbers.py
import cmath, math

# 대칭 convention: t = √T (실수), r = i√R. 이 site 전체가 쓰는 것 (2장 3절, 9장)
# Symmetric convention: t = √T (real), r = i√R, used across this site (chapter 2 §3, chapter 9)
def coeffs(R, T):
    return math.sqrt(T), 1j * math.sqrt(R)


# Michelson: 입력 port 1, 팔 1 = 투과 쪽, 팔 2 = 반사 쪽. detector = port 2, 되돌아감 = port 1
# Michelson: input at port 1, arm 1 = transmitted side, arm 2 = reflected side. Detector = port 2, back = port 1
def michelson(R, T, delta, block2=False):
    t, r = coeffs(R, T)
    p1, p2 = 1.0, (0 if block2 else cmath.exp(1j * delta))     # 팔 1의 phase를 기준 0으로 / arm 1 is the phase reference
    det = t * r * p1 + r * t * p2                               # 팔 1: t 다음 r, 팔 2: r 다음 t / arm 1: t then r; arm 2: r then t
    back = t * t * p1 + r * r * p2                              # 팔 1: t, t; 팔 2: r, r
    return abs(det) ** 2, abs(back) ** 2


print("== 1. Michelson outputs for a lossless splitter (fractions of the input I0)")
for R in (0.5, 0.3):
    T = 1 - R
    for d in (0, math.pi / 2, math.pi):
        a, b = michelson(R, T, d)
        assert abs(a - 2 * R * T * (1 + math.cos(d))) < 1e-12 and abs(b - (R * R + T * T - 2 * R * T * math.cos(d))) < 1e-12
        print(f"  R = {R}: delta = {d / math.pi:.1f} pi -> detector {a:.3f}, back {b:.3f}, sum {a + b:.3f}")
    bl, _ = michelson(R, T, 0, block2=True)
    print(f"  R = {R}: detector max 4RT = {4 * R * T:.3f}, one arm blocked RT = {bl:.3f}, blocked/max = {bl / (4 * R * T):.3f}")
    print(f"  R = {R}: back-port min (T - R)^2 = {(T - R) ** 2:.3f}, back-port visibility = {(1 - (T - R) ** 2) / (1 + (T - R) ** 2):.3f}")

print("== 2. Mach-Zehnder with two equal 50:50 splitters")
t, r = coeffs(0.5, 0.5)
for D in (0, math.pi / 2, math.pi):
    E3 = t * r + r * t * cmath.exp(1j * D)      # 길 a: τ 다음 ρ, 길 b: ρ 다음 τ / path a: tau then rho, path b: rho then tau
    E4 = t * t + r * r * cmath.exp(1j * D)
    print(f"  Delta = {D / math.pi:.1f} pi: I3 = {abs(E3) ** 2:.3f}, I4 = {abs(E4) ** 2:.3f}")

print("== 3. Lab splitter calibration (lab part): 0.870 mW in, 0.417 and 0.404 mW out")
Pin, Pa, Pb = 0.870, 0.417, 0.404
R, T = Pa / Pin, Pb / Pin            # 어느 쪽이 반사인지는 사진으로 알 수 없다 / which one is the reflection cannot be told from the photos
print(f"  R, T = {R:.3f}, {T:.3f}; R + T = {R + T:.3f} -> lost {100 * (1 - R - T):.1f}%")
print(f"  detector max 4RT = {4 * R * T:.3f} of the input; one arm blocked RT = {R * T:.3f}; blocked/max = {R * T / (4 * R * T):.3f}")
print(f"  back-port min (T - R)^2 = {(T - R) ** 2:.1e}; round-trip (R + T)^2 = {(R + T) ** 2:.3f}; 4RT/(R + T)^2 = {4 * R * T / (R + T) ** 2:.4f}")
print(f"  -> the loss costs {100 * (1 - (R + T) ** 2):.0f}% of the maximum, the R/T imbalance only {100 * (1 - 4 * R * T / (R + T) ** 2):.2f}%")

print("== 4. What a blocked-arm ratio of 30% means (page question)")
q = 0.30
V = 1 / (2 * q) - 1                       # 두 팔이 같을 때 blocked/max = 1/(2(1 + γ)) / equal arms
s = math.sqrt(q) / (1 - math.sqrt(q))     # 겹침이 완전할 때 √(P_open/P_blocked) / perfect overlap
x = s * s
print(f"  equal arms: gamma = V = {V:.3f}")
print(f"  perfect overlap: P_open/P_blocked = {x:.3f} -> blocked arm returns {1 / x:.3f} of the open arm")
print(f"  ... then blocking the other arm gives {1 / (1 + s) ** 2:.3f}, and the visibility would be {2 * s / (1 + x):.3f}")

print("== 5. The 2026-07-07 DC values (lab part: blocking one arm, table C): imbalance or overlap?")
mx, mn, bl, dk = 65.61, 4.44, 18.49, 2.24  # mV, csv files DC_max, DC_min, DC_min_blocked, laser blocked
Mx, Mn, Bl = mx - dk, mn - dk, bl - dk
P1 = Bl                                    # 열린 팔이 혼자 주는 값 / the open arm alone
P2 = (Mx + Mn) / 2 - P1                    # max + min = 2(P1 + P2)
g = (Mx - Mn) / (4 * math.sqrt(P1 * P2))   # max - min = 4γ√(P1 P2)
Vdc = (Mx - Mn) / (Mx + Mn)
print(f"  dark subtracted: max {Mx:.2f}, min {Mn:.2f}, blocked {Bl:.2f} mV")
print(f"  P_open = {P1:.2f} mV, P_blocked arm = {P2:.2f} mV (ratio {P1 / P2:.3f}), overlap gamma = {g:.3f}, V(DC) = {Vdc:.3f}")
print(f"  equal-arm prediction 1/(2(1 + V)) = {1 / (2 * (1 + Vdc)):.3f}; measured blocked/max = {Bl / Mx:.3f}")
print(f"  model check: P1 + P2 + 2 gamma sqrt(P1 P2) = {P1 + P2 + 2 * g * math.sqrt(P1 * P2):.2f} (max {Mx:.2f}), minus -> {P1 + P2 - 2 * g * math.sqrt(P1 * P2):.2f} (min {Mn:.2f})")

print("== 6. Two beam-splitter conventions: both unitary")
c = 1 / math.sqrt(2)
Us = [[c, 1j * c], [1j * c, c]]
Ur = [[c, c], [-c, c]]
for nm, U in (("symmetric", Us), ("real", Ur)):
    UU = [[sum(complex(U[i][k]) * complex(U[j][k]).conjugate() for k in range(2)) for j in range(2)] for i in range(2)]
    print(f"  {nm}: U U^dagger = {[[round(v.real, 12) + 0.0 for v in row] for row in UU]} (imaginary parts {max(abs(v.imag) for row in UU for v in row):.0e})")
# 두 convention의 출력 세기: E1 = 1, E2 = a e^{iφ}. real convention의 φ는 symmetric convention의 φ - 90°와 같다
# Output powers for E1 = 1, E2 = a e^{iφ}: the real convention at φ equals the symmetric one at φ - 90°
a = 1.0
for ph in (0, 90, 180):
    E2 = a * cmath.exp(1j * math.radians(ph))
    s3, s4 = abs(c + 1j * c * E2) ** 2, abs(1j * c + c * E2) ** 2
    E2r = a * cmath.exp(1j * math.radians(ph + 90))
    r3, r4 = abs(c + c * E2r) ** 2, abs(-c + c * E2r) ** 2
    print(f"  phase {ph:3d} deg: symmetric P3, P4 = {s3:.3f}, {s4:.3f}; real at {ph + 90} deg = {r3:.3f}, {r4:.3f}")
# Michelson detector port: symmetric → 2RT(1 + cos δ), real → 2RT(1 − cos δ) (δ = 0에서 밝음 / 어두움 / bright or dark at δ = 0)
t_, r_ = c, c
det_real = abs(t_ * r_ * 1 + (-r_) * t_ * 1) ** 2
print(f"  Michelson at delta = 0: symmetric detector = {michelson(0.5, 0.5, 0)[0]:.3f}, real convention detector = {det_real:.3f}")

# ───────────── restructure 2026-12-16: 이론 부분의 교과서 숫자 예 / textbook-number examples of the theory part ─────────────
# 이론 절은 실험 숫자 대신 둥근 숫자를 쓴다. 실험 숫자 예(위의 3, 5)는 실험 부분(실험 장치 절, 한 팔 막기 절)으로 옮겼다
# The theory sections use round numbers; the lab-number examples (blocks 3 and 5 above) moved to the lab part (setup, blocking one arm)
print("== 7. Theory example (splitter used twice): a lossy splitter with R = 0.45, T = 0.50")
R, T = 0.45, 0.50
print(f"  R + T = {R + T:.2f} -> lost {100 * (1 - R - T):.0f}%")
print(f"  detector max 4RT = {4 * R * T:.3f}; one arm blocked RT = {R * T:.3f} = {R * T / (4 * R * T):.3f} x max")
print(f"  back-port min (T - R)^2 = {(T - R) ** 2:.4f} = {(T - R) ** 2:.1e}")
print(f"  round trip (R + T)^2 = {(R + T) ** 2:.4f}; 4RT/(R + T)^2 = {4 * R * T / (R + T) ** 2:.4f}"
      f" -> R/T imbalance costs {100 * (1 - 4 * R * T / (R + T) ** 2):.2f}% of the maximum, the loss {100 * (1 - (R + T) ** 2):.2f}%")
print(f"  maximum below the input by {100 * (1 - 4 * R * T):.0f}%")

print("== 8. Theory example (splitter used twice): three readings max 100, min 4, one arm blocked 30 (dark level subtracted, any unit)")
mx, mn, bl = 100.0, 4.0, 30.0
P1 = bl
P2 = (mx + mn) / 2 - P1
g = (mx - mn) / (4 * math.sqrt(P1 * P2))
V = (mx - mn) / (mx + mn)
print(f"  P1 = {P1:.0f}, P1 + P2 = {(mx + mn) / 2:.0f} -> P2 = {P2:.0f} (P2/P1 = {P2 / P1:.3f}); sqrt(P1 P2) = {math.sqrt(P1 * P2):.2f}")
print(f"  gamma = (max - min)/(4 sqrt(P1 P2)) = {mx - mn:.0f}/{4 * math.sqrt(P1 * P2):.2f} = {g:.3f}; visibility V = {V:.3f}")
print(f"  blocked/max = {bl / mx:.2f}; blocking the other arm instead gives {P2 / mx:.2f}")
print(f"  model check: P1 + P2 +/- 2 gamma sqrt(P1 P2) = {P1 + P2 + 2 * g * math.sqrt(P1 * P2):.2f}, {P1 + P2 - 2 * g * math.sqrt(P1 * P2):.2f}")

print("== 9. Theory examples (tilted-beam fringes, several laser modes)")
lam, w = 532e-9, 1e-3
th = 4 * lam / (2 * w)
print(f"  4 fringes across a 2 mm beam: theta = {th * 1e3:.2f} mrad, mirror tilt {th / 2 * 1e3:.2f} mrad")
dl = 0.2e-9
print(f"  modes 0.2 nm apart at 532 nm: revival dz = lambda^2/(2 dlambda) = {lam ** 2 / (2 * dl) * 1e3:.3f} mm, dnu = c dlambda/lambda^2 = {2.998e8 * dl / lam ** 2 / 1e9:.0f} GHz")
n, L = 2.5, 0.5e-3
print(f"  violet diode n = 2.5, L = 0.5 mm: dz = nL = {n * L * 1e3:.2f} mm, dnu = c/(2nL) = {2.998e8 / (2 * n * L) / 1e9:.0f} GHz")

# ── labs 2026-12-16: 실험 부분을 지우며 이론으로 옮긴 숫자 (DP Teaching msgs 743, 745) ──
# ── labs 2026-12-16: numbers moved into theory when the lab part was removed (DP Teaching msgs 743, 745) ──
print("== 10. §2 visibility with a dark level: top 60, bottom 4, dark 2 (mV)")
hi, lo, dk = 60.0, 4.0, 2.0
print(f"  V = ({hi:.0f} - {lo:.0f})/({hi:.0f} + {lo:.0f} - 2x{dk:.0f}) = {hi - lo:.0f}/{hi + lo - 2 * dk:.0f} = {(hi - lo) / (hi + lo - 2 * dk):.3f};"
      f" without the dark level {hi - lo:.0f}/{hi + lo:.0f} = {(hi - lo) / (hi + lo):.3f}")


def besselJ(n, x, terms=40):
    # Bessel function J_n(x) by its power series
    return sum((-1) ** k / (math.factorial(k) * math.factorial(k + n)) * (x / 2) ** (2 * k + n) for k in range(terms))


print("== 11. §10 PZT phase modulation at 532 nm, phi0 = 90 deg (odd harmonics only)")
for d0 in (10, 100):
    b = 4 * math.pi * d0 / 532
    print(f"  d0 = {d0} nm: beta = {b:.4f} rad -> {b:.3f}; 2 beta = {2 * b:.2f} rad (pi = {math.pi:.2f});"
          f" J1 = {besselJ(1, b):.4f}, J3 = {besselJ(3, b):.4f}, J3/J1 = {besselJ(3, b) / besselJ(1, b):.4f}")
print(f"  folding starts at 2 beta = pi -> d0 = lambda/8 = {532 / 8:.1f} nm")
b = 2.8
print(f"  question 2: beta = {b}: J3/J1 = {besselJ(3, b) / besselJ(1, b):.3f} (about two thirds); at phi0 = 90 deg the even harmonics carry cos(phi0) = 0")
print(f"  question 3: doubling the voltage: beta = {2 * 2.3621:.2f} rad, J1..J5 = " + ", ".join(f"{besselJ(n, 2 * 2.3621):.3f}" for n in range(1, 6)))
