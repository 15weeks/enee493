# 13장 이론 절 (2절 spin 1, 5절 optical pumping, 9절 dip 깊이)과 1·3·7절에 더한 글의 숫자를 모두 계산한다
# Every number in the chapter 13 theory additions (§2 spin 1, §5 optical pumping, §9 dip depths) and the added text in §1, §3, §7
# 실행 / run: python3 tools/ch13_theory_numbers.py   (numpy만 / numpy only; 수업 맞춤 값은 assets/data/ch13_data.js에서 읽는다 / class fits read from assets/data/ch13_data.js)
import json, math, pathlib
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
# 물리 상수 (SI 2019, 정확한 값) / physical constants (SI 2019, exact)
h, e, kB, c = 6.62607015e-34, 1.602176634e-19, 1.380649e-23, 2.99792458e8
s = (ROOT / "assets/data/ch13_data.js").read_text(encoding="utf-8")
DAT = json.loads(s[s.index("{"):s.rstrip().rindex(";")])
G, D, E = DAT["G"], DAT["D"], DAT["E"]          # 28.024 MHz/mT, 2870.55 MHz, 2.50 MHz (tools/ch13_data.py)
SC = {x["k"]: x for x in DAT["scans"]}
Z = SC["z"]["fit"]
S2, r23 = math.sqrt(2), math.sqrt(2 / 3)
# NV 네 축: NV1 = [111] = beam 축 (ch13.js, ch13_data.py와 같다) / four NV axes: NV1 = [111] = beam axis (as in ch13.js, ch13_data.py)
N = np.array([[0, 0, 1], [2 * S2 / 3, 0, -1 / 3], [-S2 / 3, r23, -1 / 3], [-S2 / 3, -r23, -1 / 3]])

print("=== 1절: 격자와 네 NV 방향 / §1 lattice and the four NV directions ===")
# diamond의 탄소 하나는 정사면체 꼭짓점 쪽으로 넷과 결합한다 / each carbon bonds to four neighbours toward the corners of a tetrahedron
T4 = np.array([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]) / math.sqrt(3)
dots = sorted({round(float(T4[i] @ T4[j]), 6) for i in range(4) for j in range(4) if i < j})
ang = math.degrees(math.acos(-1 / 3))
print(f"tetrahedral bond directions: dot products {dots} → angle {ang:.2f}°, acute angle between axis lines {180 - ang:.2f}°")
print(f"projection of a unit field along one axis on another: |cos| = {1/3:.4f}; perpendicular part sin = {math.sqrt(8)/3:.4f} (√8/3)")
a0 = 0.357e-9                                     # Lab 4 Introduction slide 2: a0 = 0.357 nm
nC = 8 / a0 ** 3                                  # 정육면체 cell 하나에 원자 8개 / 8 atoms per cubic cell
print(f"bond length √3 a0/4 = {math.sqrt(3)/4*a0*1e9:.3f} nm; carbon density 8/a0³ = {nC*1e-6:.3e} cm⁻³ = {nC*1e-18:.3e} µm⁻³")
Vex = math.pi * (5e-6) ** 2 * 100e-6              # 예시 부피: 폭 10 µm, 깊이 100 µm 원기둥 (측정값 아님) / example volume, not measured
for ppm in (1, 4):
    nNV = nC * ppm * 1e-6
    print(f"  {ppm} ppm: {nNV*1e-6:.2e} NV/cm³ = {nNV*1e-18:.2e} NV per µm³; in a 10 µm × 100 µm cylinder ({Vex*1e18:.0f} µm³): {nNV*Vex:.2e} NV")

print("\n=== 2절: 전자 둘의 spin / §2 spin of two electrons ===")
print("product states 2 × 2 = 4; projections m_s = m1 + m2 = +1, 0, 0, −1 → triplet (S = 1, 3 states) + singlet (S = 0, 1 state)")
for S in (1, 0):
    print(f"  S = {S}: 2S + 1 = {2*S+1} projections, |S| = √(S(S+1)) ħ = {math.sqrt(S*(S+1)):.3f} ħ")
# 확인: 두 spin-½의 S² matrix를 대각화 / check: diagonalize S² for two spin-1/2
sx = np.array([[0, 1], [1, 0]]) / 2; sy = np.array([[0, -1j], [1j, 0]]) / 2; sz = np.array([[1, 0], [0, -1]]) / 2; I2 = np.eye(2)
Sx, Sy, Sz = (np.kron(a, I2) + np.kron(I2, a) for a in (sx, sy, sz))
S2op = Sx @ Sx + Sy @ Sy + Sz @ Sz
for nm, v in (("(|ud> + |du>)/√2", np.array([0, 1, 1, 0]) / S2), ("(|ud> − |du>)/√2", np.array([0, 1, -1, 0]) / S2), ("|uu>", np.array([1, 0, 0, 0]))):
    print(f"  ⟨S²⟩ of {nm} = {float(np.real(v.conj() @ S2op @ v)):.3f} (S(S+1)), ⟨Sz⟩ = {float(np.real(v.conj() @ Sz @ v)):.3f}")

print("\n=== 5절: 빛과 optical pumping / §5 light and optical pumping ===")
eV = lambda nm: h * c / (nm * 1e-9) / e
for nm in (520, 532, 637, 650, 800, 1042):
    print(f"  {nm} nm photon = {eV(nm):.3f} eV")
print(f"  520 nm photon above the 637 nm zero-phonon line by {eV(520) - eV(637):.3f} eV (goes into lattice vibrations)")
T = 295.0                                          # 상온 예시 / room temperature (example)
hD, kT = h * D * 1e6, kB * T
x = hD / kT
P0th = 1 / (1 + 2 * math.exp(-x))
print(f"thermal: hD = {hD/e*1e6:.1f} µeV, k_BT({T:.0f} K) = {kT/e*1e3:.1f} meV, hD/k_BT = {x:.2e}; Boltzmann P0 = {P0th:.5f} (1/3 = {1/3:.5f}, excess {100*(P0th-1/3):.3f} percentage points)")

def pump(q, p, n, mw=False, r=0.5, P=(1 / 3, 1 / 3, 1 / 3)):
    # 한 주기 toy model (MODEL, EXAMPLE VALUES): [m_s=0, −1, +1] / one-cycle toy model
    # microwave (켜면): 0 ↔ −1을 r/2 확률로 서로 바꿈 → 초록 빛: ±1의 q는 ISC로 0, 0의 p는 ±1로
    # microwaves (if on): swap 0 ↔ −1 with probability r/2 → green light: a fraction q of ±1 goes to 0 (ISC), a fraction p of 0 leaks to ±1
    P0, Pm, Pp = P; hist = []
    for _ in range(n):
        if mw:
            x_ = r * (P0 - Pm) / 2; P0 -= x_; Pm += x_
        PL = P0 + (1 - q) * (Pm + Pp)              # 이 주기의 빨간 photon (NV당) / red photons this cycle (per NV)
        P0, Pm, Pp = P0 * (1 - p) + q * (Pm + Pp), Pm * (1 - q) + p * P0 / 2, Pp * (1 - q) + p * P0 / 2
        hist.append((P0, PL))
    return hist, (P0, Pm, Pp)

for q, p in ((0.3, 0.03), (0.3, 0.0), (0.0, 0.03)):
    hh, _ = pump(q, p, 20)
    print(f"toy q = {q}, p = {p}: P0 after 1, 3, 5, 10, 20 cycles = {[round(hh[i-1][0], 3) for i in (1, 3, 5, 10, 20)]}; "
          f"steady q/(q+p) = {(q/(q+p) if q + p > 0 else float('nan')):.3f}; red photons per NV in cycle 1 and 20: {hh[0][1]:.3f}, {hh[19][1]:.3f}")
q, p = 0.3, 0.03
_, Poff = pump(q, p, 400); _, Pon = pump(q, p, 400, mw=True)
PLoff = Poff[0] + (1 - q) * (Poff[1] + Poff[2])
hon, _ = pump(q, p, 1, mw=True, P=Pon); PLon = hon[0][1]
print(f"toy steady state, q = 0.3, p = 0.03, microwaves r = 0.5 on 0 ↔ −1: P0 {Poff[0]:.3f} → {Pon[0]:.3f}, P(−1) {Poff[1]:.3f} → {Pon[1]:.3f}; "
      f"red per cycle {PLoff:.3f} → {PLon:.3f}: dip {100*(1-PLon/PLoff):.1f}% (class ensemble: {100*Z['a']:.1f}%)")
print(f"formula check: red per cycle = 1 − q(1 − P0) at steady state = {1 - q*(1 - q/(q+p)):.3f}")

print("\n=== 3절: 가로 magnetic field의 2차 이동 / §3 second-order shift from a transverse field ===")
Sx3 = np.array([[0, 1, 0], [1, 0, 1], [0, 1, 0]]) / S2; Sz3 = np.diag([1.0, 0, -1])
def lines(B, th, Dv=2870.0, Ev=0.0):
    # B (mT), NV 축에서 th (°) / B (mT) at th degrees from the NV axis: the two transitions (MHz), E = 0
    Bz, Bx = B * math.cos(math.radians(th)), B * math.sin(math.radians(th))
    H = Dv * Sz3 @ Sz3 + G * (Bz * Sz3 + Bx * Sx3)
    w, v = np.linalg.eigh(H); return w[1] - w[0], w[2] - w[0], v
th_in = math.degrees(math.acos(1 / 3))
fm, fp, _ = lines(1.0, th_in)
Bpar, Bper = 1 / 3, math.sqrt(8) / 3
print(f"1 mT along NV1, inner orientations (70.53°): exact {fm:.3f} / {fp:.3f} MHz vs D ± γB/3 = {2870 - G/3:.3f} / {2870 + G/3:.3f}; "
      f"shift +{fm - (2870 - G/3):.3f} / +{fp - (2870 + G/3):.3f} MHz; 3(γB⊥)²/2D = {1.5*(G*Bper)**2/2870:.3f} MHz; split {fp - fm:.3f} MHz")
for B in (1.0, 1.82):
    a_, b_, v = lines(B, 90.0)
    x_ = (G * B) ** 2 / 2870
    print(f"B = {B} mT across one NV: lines +{a_ - 2870:.3f} and +{b_ - 2870:.3f} MHz above D (approx (γB)²/D = {x_:.3f}, 2(γB)²/D = {2*x_:.3f})")
# 1.81 mT 가로일 때 m_s=0 상태에 섞인 ±1의 몫 / weight of ±1 in the m_s = 0-like state for 1.81 mT across the axis
_, _, v = lines(1.81, 90.0); w0 = v[:, 0]
print(f"B = 1.81 mT across one NV: the m_s = 0-like state holds {100*(abs(w0[0])**2 + abs(w0[2])**2):.3f}% of ±1 (approx (γB/D)² = {100*(G*1.81/2870)**2:.3f}%)")
bvec = lambda th, ph: np.array([math.sin(math.radians(th)) * math.cos(math.radians(ph)), math.sin(math.radians(th)) * math.sin(math.radians(ph)), math.cos(math.radians(th))])
def pair(B, cosA):
    # ch13.js nvPair와 같은 3×3 (D, E 포함) / same 3×3 as nvPair in ch13.js (with D, E)
    Bz, rr = B * cosA, G * B * math.sqrt(max(0, 1 - cosA * cosA)) / S2
    w = np.sort(np.linalg.eigvalsh(np.array([[D + G * Bz, rr, E], [rr, 0, rr], [E, rr, D - G * Bz]])))
    return w[1] - w[0], w[2] - w[0]
for k in ("t2", "t3"):
    ft = SC[k]["fit"]; b = bvec(ft["th"], ft["ph"]); cs = [float(b @ n) for n in N]; i90 = int(np.argmin(np.abs(cs)))
    lo, hi = pair(ft["B"], cs[i90])
    print(f"{k} fit ({ft['B']} mT): NV{i90+1} at {math.degrees(math.acos(abs(cs[i90]))):.1f}° → lines {lo:.2f} / {hi:.2f}, midpoint {0.5*(lo+hi):.2f} MHz = D + {0.5*(lo+hi) - D:.2f} "
          f"(1.5(γB)²/D = {1.5*(G*ft['B'])**2/D:.2f})")

print("\n=== 9절: dip 깊이 / §9 dip depths ===")
print(f"zero-field fit: each of the two lines (D ± E) {100*Z['a']:.2f}% deep, w = {Z['w']} MHz; equal share per orientation {100*Z['a']/4:.3f}%")
a1 = SC["a1"]["fit"]["a"]
print(f"axial 0.25 A fit depths NV1..NV4 = {[round(100*x, 3) for x in a1]}%; sum {100*sum(a1):.3f}% (w = {SC['a1']['fit']['w']} MHz)")
print(f"  outer pair (NV1) {100*a1[0]:.3f}%, inner pair (NV2+3+4) {100*sum(a1[1:]):.3f}% → inner/outer = {sum(a1[1:])/a1[0]:.1f} (equal depths: 3); NV1/mean(others) = {a1[0]/np.mean(a1[1:]):.2f}")
for k in ("a1", "t2", "t3"):
    ft = SC[k]["fit"]; b = bvec(ft["th"], ft["ph"])
    angs = [math.degrees(math.acos(min(1, abs(float(b @ n))))) for n in N]
    print(f"  {k} ({SC[k]['lab']}): angles to NV1..4 {[round(x, 1) for x in angs]}°, depths {[round(100*x, 3) for x in ft['a']]}%, R² {ft['R2']}")
print("  geometry: for a field across the beam axis, one NV is at 90° and the others at |cos| = 0.943|cos(φ − φi)|")
# 마이크로파 구동: f_R = γ B_mw,⊥/√2 / microwave drive
fR = 10.0; B1 = fR * S2 / G
print(f"drive: f_R = γB_mw,⊥/√2 → B_mw,⊥ for f_R = 10 MHz: {B1:.3f} mT; π pulse 1/(2f_R) = {1e3/(2*fR):.0f} ns, π/2 pulse 1/(4f_R) = {1e3/(4*fR):.0f} ns (EXAMPLE VALUES)")
sb = math.sqrt(8) / 3
print(f"B_mw along the beam (NV1): sin β = 0, {sb:.3f}, {sb:.3f}, {sb:.3f}; sin² = {sb**2:.3f}")
s0 = 2.0                                          # 3절(옛)/4절 그림의 포화 기본값 / saturation default of the §4 figure
share = np.array([s0 * x / (1 + s0 * x) for x in (0, sb ** 2, sb ** 2, sb ** 2)])
share = share / share.sum() * Z["a"]
print(f"drive model (s0 = {s0}, depths scaled so that the zero-field dip stays {100*Z['a']:.2f}%): NV1..4 = {[round(100*float(x), 3) for x in share]}%")
# 좋은 맞춤 (R² ≥ 0.93)의 선: D에서의 거리와 깊이 / lines of the good fits (R² ≥ 0.93): distance from D versus depth
pts = []
for k in ("a1", "t1", "t2", "t3"):
    sc = SC[k]; ft = sc["fit"]; b = bvec(ft["th"], ft["ph"]); f0 = sc["f0"]; f1 = f0 + sc["df"] * (len(sc["y"]) - 1)
    for i, n in enumerate(N):
        lo, hi = pair(ft["B"], float(b @ n))
        if lo >= f0 and hi <= f1: pts.append((k, i + 1, (hi - lo) / 2, 100 * ft["a"][i]))
print(f"good fits a1, t1, t2, t3 (R² {SC['a1']['fit']['R2']}, {SC['t1']['fit']['R2']}, {SC['t2']['fit']['R2']}, {SC['t3']['fit']['R2']}): {len(pts)} orientations, all lines inside the scan windows")
for k, i, off, dep in pts:
    print(f"  {k} NV{i}: half-splitting {off:5.1f} MHz, depth {dep:.3f}%")
near = [d for _, _, o, d in pts if o < 8]; mid = [d for _, _, o, d in pts if 8 <= o <= 25]; far = [d for _, _, o, d in pts if o > 25]
print(f"  within 8 MHz of D: {len(near)} orientations, mean depth {np.mean(near):.2f}%; 8–25 MHz: {len(mid)}, {np.mean(mid):.2f}%; beyond 25 MHz: {len(far)}, {np.mean(far):.2f}%")
# scan마다: 25 MHz보다 먼 선의 가장 깊은 값 < 더 가까운 선의 가장 얕은 값? / per scan: deepest line beyond 25 MHz below the shallowest closer line?
for k in ("a1", "t1", "t2", "t3"):
    o = [d for kk, _, off, d in pts if kk == k and off > 25]; i_ = [d for kk, _, off, d in pts if kk == k and off <= 25]
    print(f"  {k}: beyond 25 MHz max {max(o):.3f}% vs closer min {min(i_):.3f}% → {'shallower' if max(o) < min(i_) else 'NOT shallower'}")
print("  window check: axial 0.5 A and 1 A put NV1's lines outside the 2820–2920 and 2760–2980 MHz windows (their NV1 depth is not measured)")
for k in ("a2", "a3"):
    ft = SC[k]["fit"]; b = bvec(ft["th"], ft["ph"]); lo, hi = pair(ft["B"], float(b @ N[0])); f0 = SC[k]["f0"]; f1 = f0 + SC[k]["df"] * (len(SC[k]["y"]) - 1)
    print(f"  {k}: NV1 lines {lo:.1f} / {hi:.1f} MHz, window {f0:.0f}–{f1:.0f} MHz")

print("\n=== 2026-12-16: 이론 절의 교과서 숫자 예 / textbook-number examples in the theory sections ===")
# 이론 절은 수업 data 대신 둥근 숫자를 쓴다: D = 2870 MHz, E = 0 (4절과 9절 그림은 E = 3 MHz) / theory uses round numbers instead of class data
DT, ET = 2870.0, 3.0
# 3절: 축 방향 1 mT와 가로 2 mT / §3: 1 mT along the axis and 2 mT across it
a_, b_, _ = lines(1.0, 0.0)
print(f"§3 1 mT along the axis (D = {DT:.0f}): f± = {a_:.1f} / {b_:.1f} MHz, Δf = {b_ - a_:.1f} MHz (linear D ± γB = {DT - G:.1f} / {DT + G:.1f})")
a_, b_, _ = lines(2.0, 90.0); x_ = (G * 2.0) ** 2 / DT
print(f"§3 2 mT across one NV: exact +{a_ - DT:.3f} / +{b_ - DT:.3f} MHz above D; (γB)²/D = {x_:.3f}, 2(γB)²/D = {2*x_:.3f} MHz")
# 4절: magnetic field 0의 dip 짝과 출력 넓어짐 (예시 값 C∞ = 3%, w0 = 2 MHz) / §4: zero-field pair and power broadening (EXAMPLE VALUES)
print(f"§4 zero field, D = {DT:.1f}, E = {ET:.1f}: dips at {DT - ET:.1f} and {DT + ET:.1f} MHz ({2*ET:.1f} MHz apart)")
Ci, w0 = 3.0, 2.0
for sv in (0.5, 2.0, 8.0):
    Cs, ws = Ci * sv / (1 + sv), w0 * math.sqrt(1 + sv)
    print(f"  s = {sv}: C = {Cs:.2f}%, w = {ws:.2f} MHz, w/C = {ws/Cs:.3f} MHz per %")
# w/C ∝ (1+s)^1.5/s 가 가장 작은 s (가장 가파른 옆면) / s that minimizes w/C (steepest side)
ss = np.linspace(0.05, 20, 200000); best = ss[np.argmin((1 + ss) ** 1.5 / ss)]
print(f"  steepest side C/w is largest at s = {best:.3f} (analytic: d/ds[(1+s)^1.5/s] = 0 → s = 2)")
# 6절: 두 dip 2814.0, 2926.0 MHz / §6: two dips at 2814.0 and 2926.0 MHz
lo6, hi6 = 2814.0, 2926.0
print(f"§6 Δf = {hi6 - lo6:.1f} MHz → B∥ = Δf/2γ = {(hi6 - lo6)/(2*G):.3f} mT (2γ = {2*G:.2f} MHz/mT), midpoint {(lo6 + hi6)/2:.1f} MHz")
# 7절: NV1 방향 1 mT, D = 2870, E = 0 / §7: 1 mT along NV1
fo1, fo2, _ = lines(1.0, 0.0); fi1, fi2, _ = lines(1.0, th_in)
print(f"§7 outer {fo1:.1f} / {fo2:.1f} (±{G:.1f}); inner linear ±{G/3:.2f} → {DT - G/3:.1f} / {DT + G/3:.1f}, exact {fi1:.1f} / {fi2:.1f} MHz")
# 9절: 구동 각 (s0 = 2, 합 C0 = 2.0%) / §9 drive angle (s0 = 2, total C0 = 2.0%)
C0 = 2.0
for name, bm in (("B_mw ∥ NV1", N[0]), ("B_mw ∥ NV2", N[1])):
    sbv = [math.sqrt(max(0.0, 1 - float(bm @ n) ** 2)) for n in N]
    shv = np.array([2.0 * x * x / (1 + 2.0 * x * x) for x in sbv])
    av = shv / shv.sum() * C0
    r = (av[1] + av[2] + av[3]) / av[0] if av[0] > 1e-12 else float("inf")
    print(f"§9 {name}: sin β = {[round(x, 3) for x in sbv]}, s/(1+s) = {[round(float(x), 3) for x in shv]}, depths (total {C0}%) = {[round(float(x), 3) for x in av]}% → inner/outer = {r:.2f}")
print(f"§9 equal shares: {C0/4:.2f}% each → inner/outer = 3; s = 2·0.943² = {2*8/9:.3f} → s/(1+s) = {(16/9)/(1+16/9):.3f}")
# 9절 그림 (E = 3 MHz)의 선 위치 / line positions of the §9 figure (E = 3 MHz)
pr9 = lambda B, cosA: (lambda w: (w[1] - w[0], w[2] - w[0]))(np.sort(np.linalg.eigvalsh(np.array([[DT + G*B*cosA, G*B*math.sqrt(max(0,1-cosA**2))/S2, ET], [G*B*math.sqrt(max(0,1-cosA**2))/S2, 0, G*B*math.sqrt(max(0,1-cosA**2))/S2], [ET, G*B*math.sqrt(max(0,1-cosA**2))/S2, DT - G*B*cosA]]))))
print(f"  §9 figure (E = {ET} MHz, 1 mT along NV1): NV1 {pr9(1.0, 1.0)[0]:.1f} / {pr9(1.0, 1.0)[1]:.1f}, NV2–4 {pr9(1.0, -1/3)[0]:.1f} / {pr9(1.0, -1/3)[1]:.1f} MHz")
# 11절: 감도 (예시 값 σ = 0.1%, w = 4 MHz, C = 2%) / §11 sensitivity (EXAMPLE VALUES)
k = 3 * math.sqrt(3) / 4
print(f"§11 1.3 = 3√3/4 = {k:.4f} (largest |dL/dx| of a Lorentzian of FWHM w is {k:.4f}/w)")
sg, ww, CC = 0.1e-2, 4.0, 2.0e-2
df = sg * ww / (k * CC)
print(f"  σ = 0.1%, w = 4 MHz, C = 2%: δf = {df*1e3:.0f} kHz → δB = {df/G*1e3:.2f} µT per point = 1/{50/(df/G*1e3):.1f} of 50 µT")
# 13절 (2026-12-16, 실험 절에서 이론으로): solenoid 공식과 그 magnetic field가 만드는 dip (예시 coil: 100회, 길이 20 mm, 반지름 10 mm, 0.5 A)
# §13 (2026-12-16, moved from the lab into theory): the solenoid formula and the dips its field makes (example coil: 100 turns, 20 mm long, radius 10 mm, 0.5 A)
mu0 = 4e-7 * math.pi
def coilB(N, a, L, r, I):
    # 짧은 solenoid 축 위의 B (T): 중심에서 거리 r / on-axis field of a short solenoid at distance r from its centre
    n, l = N / L, L / 2
    return mu0 * n * I / 2 * ((r + l) / math.hypot(r + l, a) - (r - l) / math.hypot(r - l, a))
Nc, ac, Lc, Ic = 100, 10e-3, 20e-3, 0.5
Binf = mu0 * Nc / Lc * Ic
B0c, B20 = coilB(Nc, ac, Lc, 0.0, Ic), coilB(Nc, ac, Lc, 20e-3, Ic)
print(f"§13 n = N/2l = {Nc/Lc:.0f} turns/m; long coil μ0 n I = {Binf*1e3:.4f} mT; centre factor l/√(l²+a²) = {(Lc/2)/math.hypot(Lc/2, ac):.4f} → B(0) = {B0c*1e3:.4f} mT ({B0c/Ic*1e3:.3f} mT/A)")
print(f"    20 mm from the centre on the axis: factor {B20/Binf:.4f} → {B20*1e3:.4f} mT = {100*B20/B0c:.1f}% of the centre field")
Bm = B0c * 1e3
fo1, fo2, _ = lines(Bm, 0.0); fi1, fi2, _ = lines(Bm, th_in)
print(f"    {Bm:.3f} mT along NV1: outer {fo1:.1f} / {fo2:.1f} (Δf {fo2 - fo1:.1f} MHz, linear 2γB = {2*G*Bm:.1f}); inner exact {fi1:.1f} / {fi2:.1f} (Δf {fi2 - fi1:.1f} MHz, linear 2γB/3 = {2*G*Bm/3:.1f})")
print(f"    read back: Δf/2γ = {(fo2 - fo1)/(2*G):.3f} mT (outer), 3 × Δf_inner/2γ = {3*(fi2 - fi1)/(2*G):.3f} mT (inner, linear rule)")
print(f"    per ampere: {B0c/Ic*1e3:.3f} mT/A → outer splitting {2*G*B0c/Ic*1e3:.0f} MHz per A")
print(f"    inner exact vs linear D ± γB/3: {fi1:.3f} / {fi2:.3f} vs {2870 - G*Bm/3:.3f} / {2870 + G*Bm/3:.3f} → +{fi1 - (2870 - G*Bm/3):.3f} / +{fi2 - (2870 + G*Bm/3):.3f} MHz; midpoint {(fi1 + fi2)/2:.3f}")
# 실험 절 caption: 이 장치 axial coil (92회, 반지름 12 mm, 길이 12 mm)의 0.25 A / lab caption: the setup's axial coil at 0.25 A
print(f"LAB caption: axial coil 92 turns, a = 12 mm, 2l = 12 mm: {coilB(92, 12e-3, 12e-3, 0, 1)*1e3:.3f} mT/A → 0.25 A: {coilB(92, 12e-3, 12e-3, 0, 0.25)*1e3:.3f} mT; cursor pair 2839.5/2899.0 → {59.5/(2*G):.3f} mT")
