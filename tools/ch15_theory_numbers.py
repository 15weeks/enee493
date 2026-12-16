# 15장 이론 절 (2절 flux 양자화, 5절 Josephson 관계)과 3·4·6·9·13절에 더한 글의 숫자를 모두 계산한다
# Every number in the chapter 15 theory additions (§2 flux quantization, §5 Josephson relations) and the added text in §3, §4, §6, §9, §13
# 2026-12-16: 이론 부분의 교과서 숫자 예 (1, 4, 5, 6, 8, 9, 10절)는 맨 끝 절에서 계산한다; 위의 수업 값 계산은 실험 부분 (3, 7, 13절)의 숫자다
# 2026-12-16: the textbook-number examples of the theory part (§1, 4, 5, 6, 8, 9, 10) are computed in the last block; the class-value blocks above are the lab-part numbers (§3, 7, 13)
# 실행 / run: python3 tools/ch15_theory_numbers.py   (numpy만 / numpy only; 수업 값은 assets/data/ch15_data.js에서 읽는다 / class values read from assets/data/ch15_data.js)
import json, math, pathlib
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
# 물리 상수 (SI 2019, 정확한 값) / physical constants (SI 2019, exact)
h, e, kB = 6.62607015e-34, 1.602176634e-19, 1.380649e-23
hbar = h / (2 * math.pi)
s = (ROOT / "assets/data/ch15_data.js").read_text(encoding="utf-8")
DAT = json.loads(s[s.index("{"):s.rstrip().rindex(";")])
SQ, VP = DAT["sq"], DAT["vphi"]

print("=== 2절: flux 양자화 / §2 flux quantization ===")
PHI0 = h / (2 * e)
print(f"Φ0 = h/2e = 2πħ/(2e) = {PHI0:.5e} Wb; with q = e it would be h/e = {h/e:.4e} Wb")
A = 1e-4                                            # 1 cm² 고리 / ring of 1 cm²
print(f"1 cm² ring: one Φ0 per {PHI0/A:.3e} T; Earth 3e-5 … 6e-5 T → {3e-5*A/PHI0:.3e} … {6e-5*A/PHI0:.3e} Φ0")

print("\n=== 3절: diode 온도계 (diode 식) / diode equation / §3 diode thermometer ===")
# I_f = α T^(5/2) exp[(qV − E_g)/(2 k_B T)] → V(T) = E_g/q − (2k_BT/q)[C + (5/2) ln T],  C = ln α − ln I_f
# 수업 두 점에 맞춘다 / fit to the two class calibration points (as in the lab report)
k = kB / e
T1, V1, T2, V2 = 294.45, 0.706, 77.0, 0.980
M = np.array([[1, -2 * k * T1], [1, -2 * k * T2]]); b = np.array([V1 + 2 * k * T1 * 2.5 * math.log(T1), V2 + 2 * k * T2 * 2.5 * math.log(T2)])
Eg, C = np.linalg.solve(M, b)
Vm = lambda T: Eg - 2 * k * T * (C + 2.5 * math.log(T))
dV = lambda T: -2 * k * (C + 2.5 * math.log(T) + 2.5)       # dV/dT
print(f"fit: E_g = {Eg:.4f} eV, C = ln α − ln I_f = {C:.3f}; check V(294.45) = {Vm(T1):.4f} V, V(77) = {Vm(T2):.4f} V")
print(f"slope dV/dT: model {1e3*dV(T1):.3f} mV/K at 294 K, {1e3*dV(T2):.3f} mV/K at 77 K; straight line {1e3*(V1-V2)/(T1-T2):.3f} mV/K ({(T2-T1)/(V2-V1):.1f} K/V)")
def Tmodel(v):
    lo, hi = 20.0, 400.0
    for _ in range(80):
        mid = 0.5 * (lo + hi)
        if Vm(mid) > v: lo = mid
        else: hi = mid
    return 0.5 * (lo + hi)
Tlin = lambda v: T1 + (v - V1) * (T2 - T1) / (V2 - V1)
big = (0, 0)
for st in DAT["vi"]:
    v = st["vd"]; tl, tm = Tlin(v), Tmodel(v)
    if tm - tl > big[0]: big = (tm - tl, v)
    print(f"  step {st['k']:4s} diode {v:.3f} V: line {tl:6.1f} K, model {tm:6.1f} K ({tm - tl:+.1f} K), R(0) {st['R0']:.2f} Ω")
print(f"largest shift {big[0]:+.1f} K at {big[1]:.3f} V")
Eg_si = 1.17                                         # 규소 band gap (0 K로 외삽, 교과서 값) / silicon band gap extrapolated to 0 K (textbook value)
C2 = (Eg_si - V1) / (2 * k * T1) - 2.5 * math.log(T1)
print(f"with E_g = {Eg_si} eV and the room-temperature point only: V(77 K) = {Eg_si - 2*k*77*(C2 + 2.5*math.log(77)):.3f} V (measured {V2})")

print("\n=== 5절: Josephson 관계 / §5 Josephson relations ===")
# 장벽 안 두 감쇠 파동의 확률 흐름 (단위 ħ = m = |A| = 1) / probability current of two decaying waves in the barrier (units ħ = m = |A| = 1)
al, aa = 1.0, 1.0
for ph in (0.0, math.pi / 6, math.pi / 2, math.pi):
    x = np.linspace(-aa, aa, 7)
    psi = np.exp(-al * (x + aa)) + np.exp(al * (x - aa)) * np.exp(1j * ph)
    dpsi = -al * np.exp(-al * (x + aa)) + al * np.exp(al * (x - aa)) * np.exp(1j * ph)
    J = np.imag(np.conj(psi) * dpsi)
    print(f"  φ = {math.degrees(ph):5.1f}°: J(x) min {J.min():.6f}, max {J.max():.6f}; formula 2α e^(−2αa) sin φ = {2*al*math.exp(-2*al*aa)*math.sin(ph):.6f}")
print(f"I_c ∝ e^(−2αa): one more decay length 1/α of thickness divides I_c by e = {math.e:.3f}; 2αa = 2 → e^(−2) = {math.exp(-2):.3f}, 2αa = 4 → {math.exp(-4):.4f}")
KJ = 2 * e / h
print(f"2e/h = {KJ/1e6*1e-6:.4f} MHz per µV; with q = e: {e/h/1e6*1e-6:.4f} MHz per µV")
for nm, V in (("I_cR_N", SQ["IcRN"]), ("V–Φ trace mean", VP["mean"]), ("V–Φ level, rounded (page and slider default)", 10.1)):
    print(f"  {nm} = {V} µV → f = 2eV/h = {KJ*V*1e-6/1e9:.2f} GHz (q = e: {e/h*V*1e-6/1e9:.2f} GHz)")
# RSJ: dφ/dτ = i − sin φ (τ = 2eR I_c t/ħ). 한 바퀴 시간과 평균 / time for one turn and the average
for i_ in (1.2, 1.5, 2.0):
    ph = np.linspace(0, 2 * math.pi, 200001); Tturn = np.trapezoid(1 / (i_ - np.sin(ph)), ph)
    print(f"  RSJ i = I/I_c = {i_}: turn time {Tturn:.5f} (2π/√(i²−1) = {2*math.pi/math.sqrt(i_*i_-1):.5f}) → ⟨v⟩ = 2π/T = {2*math.pi/Tturn:.4f} = √(i²−1) {math.sqrt(i_*i_-1):.4f}")

print("\n=== 6절: SQUID 임계 전류 / §6 SQUID critical current ===")
Ic = SQ["Icj"]
for f in (0, 0.25, 0.5, 1.0):
    pm = np.linspace(0, 2 * math.pi, 20001); d = 2 * math.pi * f
    Imax = float(np.max(np.sin(pm + d / 2) + np.sin(pm - d / 2)))
    print(f"  Φ/Φ0 = {f}: max over the mean phase of sin φ1 + sin φ2 = {Imax:.4f} (2|cos πΦ/Φ0| = {2*abs(math.cos(math.pi*f)):.4f}) → {Imax*Ic:.1f} µA; "
          f"circulating current at zero bias I_c sin(πΦ/Φ0) = {Ic*math.sin(math.pi*f):.1f} µA")
bL = SQ["b31"]
print(f"β_L = 2LI_c/Φ0 = {bL}: largest screening flux L·I_c = β_L Φ0/2 = {bL/2:.2f} Φ0 (L = 60 pH: {60e-12*Ic*1e-6/PHI0:.3f} Φ0)")

print("\n=== 9절: FLL 보정과 대역폭 / §9 FLL calibration and bandwidth ===")
RFB, Mext, G, tau = 10e3, 35e-12, 1e4, 10e-6          # MS-FLL 기본값 / MS-FLL defaults
print(f"V/Φ0 = R_FB Φ0/M_ext = {RFB*PHI0/Mext:.3f} V/Φ0 (manual: M_ext ≈ 35 pH); measured 0.62 V/Φ0 → M_ext = {RFB*PHI0/0.62*1e12:.1f} pH, I_fb = {0.62/RFB*1e6:.1f} µA per Φ0")
print(f"R_FB = 100 kΩ: {100e3*PHI0/Mext:.2f} V/Φ0 (manual: 'roughly 6 V/Φ0')")
VPhi = 2 * math.pi * VP["amp"] * 1e-6 / PHI0          # §7(옛 5)의 V_Φ max = π ΔV/Φ0 / V_Φ max of the V–Φ section
print(f"V_Φ = π ΔV/Φ0 = {2*math.pi*VP['amp']:.1f} µV/Φ0 → f_-3dB = V_Φ G M_ext/(2π τ R_FB) = {VPhi*G*Mext/(2*math.pi*tau*RFB):.0f} Hz")
print(f"  with a 10 µV p-p curve (V_Φ = {math.pi*10:.1f} µV/Φ0): {math.pi*10e-6/PHI0*G*Mext/(2*math.pi*tau*RFB):.0f} Hz (manual spec '~10 kHz for ~10 µVpp')")

print("\n=== 이론 부분의 교과서 숫자 예 (2026-12-16) / textbook-number examples of the theory part ===")
# 1절: 지구 magnetic field 50 µT가 20 µm × 20 µm 구멍을 지날 때 / §1: Earth's field 50 µT through a 20 µm square hole
print(f"§1: 50 µT × (20 µm)² = {50e-6*(20e-6)**2:.3e} Wb = {50e-6*(20e-6)**2/PHI0:.2f} Φ0")
# 4절: junction I_c = 20 µA, R_N = 2 Ω인 SQUID / §4: a SQUID with junctions of I_c = 20 µA, R_N = 2 Ω
Ict, RNt = 20.0, 2.0                                   # µA, Ω (교과서 값 / textbook values)
print(f"§4: SQUID flat part ±{2*Ict:.0f} µA (width {4*Ict:.0f} µA = 4 I_c), slope R_N/2 = {RNt/2:.1f} Ω, I_cR_N = {Ict*RNt:.0f} µV")
print(f"    Φ = 0, bias 60 µA: V = (R_N/2) √(I² − (2I_c)²) = {RNt/2*math.sqrt(60**2-(2*Ict)**2):.1f} µV")
# 5절: 2e/h로 진동 frequency / §5: oscillation frequency from 2e/h
for V in (Ict * RNt, 10.0):
    print(f"§5: V = {V:.0f} µV → f = {KJ*V*1e-6/1e9:.3f} GHz (q = e: {e/h*V*1e-6/1e9:.3f} GHz)")
# 6절: I_c = 20 µA로 SQUID 임계 전류, 순환 전류, β_L, V_Φ / §6: SQUID critical current, circulating current, β_L, V_Φ with I_c = 20 µA
for f in (0, 0.25, 0.5):
    print(f"§6: Φ/Φ0 = {f}: 2I_c|cos πΦ/Φ0| = {2*Ict*abs(math.cos(math.pi*f)):.1f} µA, I_cir (φ̄ = 0) = {Ict*math.sin(math.pi*f):.1f} µA")
Lt = 50e-12                                            # 고리 inductance 50 pH / loop inductance 50 pH
bLt = 2 * Lt * Ict * 1e-6 / PHI0
print(f"§6: β_L = 2LI_c/Φ0 = 2 × 50 pH × 20 µA / Φ0 = {bLt:.4f}; L·I_c = {Lt*Ict*1e-6/PHI0:.3f} Φ0")
dVt = 15.0                                             # µV peak–골 / peak to peak
print(f"§6: ΔV = {dVt:.0f} µV → V_Φ = π ΔV/Φ0 = {math.pi*dVt:.1f} µV/Φ0; 0.001 Φ0 → {math.pi*dVt*1e-3*1e3:.0f} nV")
# 8절: 세 가지 β_L, 77 K와 4 K / §8: β_L three ways at 77 K and 4 K
fac = lambda T, L: 1 - 3.57 * math.sqrt(kB * T * L) / PHI0
r = 4 * Ict * RNt / (math.pi * dVt)
print(f"§8: (i) {bLt:.3f}; (ii) 4 × 40/(π × 15) − 1 = {r:.3f} − 1 = {r-1:.3f}; thermal factor 77 K = {fac(77, Lt):.4f}; (iii) {r:.3f} × {fac(77, Lt):.3f} − 1 = {r*fac(77, Lt)-1:.3f}")
print(f"    4 K: factor {fac(4, Lt):.4f} (4.2 K: {fac(4.2, Lt):.4f}); k_BTL/Φ0²: 77 K {kB*77*Lt/PHI0**2:.4f}, 4 K {kB*4*Lt/PHI0**2:.5f}")
print(f"    ΔV from (iii) with β_L = (i): 4 I_cR_N × factor/(π(1 + β_L)) = {4*Ict*RNt*fac(77, Lt)/(math.pi*(1+bLt)):.1f} µV; without noise {4*Ict*RNt/(math.pi*(1+bLt)):.1f} µV")
# 9절: FLL 보정과 대역폭 (R_FB = 10 kΩ, M_f = 50 pH, G = 10⁴, τ = 10 µs, V_Φ = 6절 값) / §9 FLL calibration and bandwidth
RFt, Mft, Gt, taut = 10e3, 50e-12, 1e4, 10e-6
VPt = math.pi * dVt * 1e-6 / PHI0                      # V/Wb
cal = RFt * PHI0 / Mft
print(f"§9: V/Φ0 = R_FB Φ0/M_f = {cal:.4f} V/Φ0; f_-3dB = V_Φ G M_f/(2π τ R_FB) = {VPt*Gt*Mft/(2*math.pi*taut*RFt):.0f} Hz")
print(f"§9: B_Φ = Φ0/A_eff: 1 µT/Φ0 ↔ A_eff = {PHI0/1e-6*1e12:.0f} µm² (45 µm square = {45**2} µm²)")
print(f"§9: B_Φ = 1 µT/Φ0, {cal:.3f} V/Φ0 → {1/cal:.3f} µT/V; 0.1 V_pp → {0.1/cal*1e3:.0f} nT_pp")
# 10절: L_J와 전류 비 / §10: L_J and the current ratio
print(f"§10: I_c = 20 µA: L_J = Φ0/(2π I_c) = {PHI0/(2*math.pi*Ict*1e-6)*1e12:.2f} pH; 20 µA / 30 nA = {20e-6/30e-9:.0f}")

print("\n=== 실험 절에서 이론으로 옮긴 숫자 (2026-12-16 오후) / numbers moved from the lab into theory (2026-12-16 afternoon) ===")
# 1절: 규소 diode 온도계, diode 식 (E_g = 1.17 eV, 300 K에서 0.52 V, 일정 전류; 예시 값) / §1: silicon diode thermometer, diode equation (example values)
Egt, Tr, Vr = 1.17, 300.0, 0.52
Ct = (Egt - Vr) / (2 * k * Tr) - 2.5 * math.log(Tr)     # C = ln α − ln I_f
Vt = lambda T: Egt - 2 * k * T * (Ct + 2.5 * math.log(T))
dVt_ = lambda T: -2 * k * (Ct + 2.5 * math.log(T) + 2.5)
V77 = Vt(77.0)
print(f"§1 diode: E_g = {Egt} eV, V(300 K) = {Vr} V → C = {Ct:.3f}; V(77 K) = {V77:.4f} V; dV/dT = {1e3*dVt_(300):.3f} mV/K (300 K), {1e3*dVt_(77):.3f} mV/K (77 K); line {1e3*(V77 - Vr)/(77 - 300):.3f} mV/K")
Tline = lambda v: Tr + (v - Vr) * (77.0 - Tr) / (V77 - Vr)
for Ttrue in (90.0, 150.0, 200.0):
    v = Vt(Ttrue)
    print(f"    true {Ttrue:.0f} K: V = {v:.4f} V → two-point line reads {Tline(v):.1f} K ({Tline(v) - Ttrue:+.1f} K)")
# 5절: modulation coil의 M과 V–Φ 주기 (M = 30 pH, 예시 값) / §5: modulation-coil M and the V–Φ period (example value)
Mt = 30e-12
print(f"§5: M = 30 pH → one V–Φ period ΔI = Φ0/M = {PHI0/Mt*1e6:.2f} µA; Φ0/2 → {PHI0/Mt/2*1e6:.2f} µA; {Mt/PHI0*1e-6:.4f} Φ0 per µA")
# 14절 질문: 지구 magnetic field 50 µT, B_Φ = 1 µT/Φ0 / §14 question: Earth's 50 µT with B_Φ = 1 µT/Φ0
print(f"Q: 50 µT / (1 µT/Φ0) = {50/1:.0f} Φ0")
