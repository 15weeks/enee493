# 1장 본문의 예제 숫자를 다시 계산한다
# Recompute the worked-example numbers in chapter 1
# 실행 / run: python3 tools/ch01_numbers.py
import math

h, c, q = 6.62607015e-34, 2.99792458e8, 1.602176634e-19


def photon(lam_nm):
    # photon 하나의 에너지 (J, eV)
    # Energy of one photon (J, eV)
    E = h * c / (lam_nm * 1e-9)
    return E, E / q


print("== photon energy (§4)")
for lam in (405, 520, 532, 650, 800, 810, 1064):
    E, eV = photon(lam)
    print(f"{lam} nm: {E:.3e} J = {eV:.3f} eV, 1 mW -> {1e-3 / E:.3e} photons/s")

print("== ladder (§1): 1 mW at 532 nm through OD 8")
E, _ = photon(532)
N0 = 1e-3 / E
N8 = N0 * 1e-8
print(f"N0 = {N0:.4e}/s, OD 8 -> {N8:.4e}/s, spacing {1 / N8 * 1e9:.1f} ns = {c / N8:.2f} m")
print(f"OD needed for 1e6/s: {math.log10(N0 / 1e6):.2f}; for 3e6/s: {math.log10(N0 / 3e6):.2f}")
print(f"photons inside a 0.2 m path at OD 8: {0.2 / (c / N8):.4f}")

print("== retina (§3): 1 mW, 2 mm beam vs 20 um spot")
A_beam = math.pi * (0.1) ** 2          # cm^2, 2 mm diameter
A_spot = math.pi * (10e-4) ** 2        # cm^2, 20 um diameter
print(f"beam {1e-3 / A_beam:.4f} W/cm2, spot {1e-3 / A_spot:.0f} W/cm2, gain {A_beam / A_spot:.0f}; sunlight 0.1 W/cm2")

print("== responsivity (§5), PDA36A2 values read from the plot")
for lam, R in ((405, 0.062 + (0.085 - 0.062) * 5 / 25), (532, 0.195 + (0.22 - 0.195) * 7 / 25), (810, 0.5 + 0.025 * 10 / 25)):
    eta = R * h * c / (q * lam * 1e-9)
    print(f"{lam} nm: R = {R:.3f} A/W, eta = {eta:.2f}, 1 mW -> {R * 1e-3 * 1e3:.3f} mA")
R405, R532 = 0.062 + (0.085 - 0.062) * 5 / 25, 0.195 + (0.22 - 0.195) * 7 / 25
print(f"405 nm light read with the 532 nm setting: {R405 / R532 * 100:.0f} % of the true power")
print(f"ideal R (eta = 1) at 532 nm: {q * 532e-9 / (h * c):.3f} A/W")

print("== ND filters (§6)")
for od in (0.5, 1, 2, 3, 4, 8):
    print(f"OD {od}: T = {10 ** -od:.3g}, {10 * od:.0f} dB")
Pin, Pout = 0.884e-3, 0.0912e-6
print(f"lab example (now in §11, table A row 1): Pin 0.884 mW, Pout 0.0912 uW -> T {Pout / Pin:.3e}, OD {-math.log10(Pout / Pin):.2f}")
od_b = -math.log10(0.0827 / 884)
print(f"lab: ND4 #2 OD {od_b:.3f}; 0.884 mW through OD ~8 -> {0.884e-3 * 1e-8 * 1e12:.2f} pW")

print("== thin lens (§7)")
f, s = 50.0, 75.0
si = 1 / (1 / f - 1 / s)
print(f"f 50 mm, object 75 mm -> image {si:.0f} mm, M = {-si / s:.1f}")
# 평행광을 f로 모을 때 spot 지름 (Gaussian): 2w0 = 4 lambda f / (pi D)
# Spot diameter when a collimated Gaussian beam is focused by f: 2w0 = 4 lambda f / (pi D)
for lam, f, D in ((532e-9, 25e-3, 2e-3), (532e-9, 17e-3, 7e-3)):
    print(f"lambda {lam * 1e9:.0f} nm, f {f * 1e3:.0f} mm, D {D * 1e3:.0f} mm -> spot {4 * lam * f / (math.pi * D) * 1e6:.1f} um")

print("== transimpedance (§8): f3dB = 1/(2 pi Rf Cf), Cf = 10 pF")
for Rf in (1e3, 1e4, 1e5, 1e6):
    print(f"Rf {Rf:.0e} ohm -> f3dB {1 / (2 * math.pi * Rf * 10e-12) / 1e3:.1f} kHz, rise 10-90 {0.35 / (1 / (2 * math.pi * Rf * 10e-12)) * 1e6:.3f} us")
print(f"0.2 mA through 10 kOhm -> {0.2e-3 * 1e4:.1f} V")
print(f"real trace: light 65.61 mV, blocked 2.24 mV, noise sd 0.25 mV -> signal {65.61 - 2.24:.2f} mV, S/N {(65.61 - 2.24) / 0.25:.0f}")

# ---- restructure 2026-12-16: 이론 절의 교과서 숫자 예 (실험 숫자 예는 실험 부분으로 옮김)
# ---- restructure 2026-12-16: textbook-number examples in the theory sections (lab-number examples moved to the lab part)
print("== restructure 2026-12-16: theory examples")
# §2 L–I 예시 model (I_th = 30 mA, eta_s = 1 mW/mA): threshold 바로 위
# §2 illustrative L–I model (I_th = 30 mA, eta_s = 1 mW/mA): just above threshold
for I in (31, 50):
    print(f"§2 model: I = {I} mA -> P = {1.0 * (I - 30):.0f} mW")
# §2 IR 검사 그림 (ch01.js): 초록 1.0 mW, 새는 IR 1.6 mW, 532 nm filter 투과 97%
# §2 IR-check figure (ch01.js): green 1.0 mW, leaking IR 1.6 mW, 532 nm filter transmission 97%
G, L, Tbp = 1.0, 1.6, 0.97
print(f"§2 IR check: IR filter in -> change {(G - G * Tbp) / G * 100:.0f} %; IR filter out -> {G + L:.2f} mW vs {G * Tbp:.2f} mW, change {(G + L - G * Tbp) / (G + L) * 100:.0f} %")
# §6 ND4라고 적힌 filter 두 장: 1.00 mW 넣고 0.120 uW, 둘째 filter OD 4.05
# §6 two filters labelled ND4: 1.00 mW in, 0.120 uW out; second filter OD 4.05
T1 = 0.120e-6 / 1.00e-3
od1 = -math.log10(T1)
tot = round(od1, 2) + 4.05
print(f"§6 filter 1: T = {T1:.3e}, OD = {od1:.4f} -> {od1:.2f}; stack OD = {tot:.2f}; 1.00 mW -> {1.00e-3 * 10 ** -tot * 1e12:.2f} pW")

# ---- labs 2026-12-16: 실험 절을 장 끝 한 절로 줄이며 이론으로 옮긴 숫자 (DP Teaching msgs 743, 745)
# ---- labs 2026-12-16: numbers moved into theory when the lab became one last section (DP Teaching msgs 743, 745)
print("== labs 2026-12-16: §5 OD error, each power known to 1%")
dod = math.sqrt(0.01 ** 2 + 0.01 ** 2) / math.log(10)
print(f"§5 1/ln10 = {1 / math.log(10):.4f}; dOD = {dod:.5f} -> {dod:.3f}; two stacked filters: {dod * math.sqrt(2):.4f} -> {dod * math.sqrt(2):.3f}")
print("== labs 2026-12-16: §6 eye (moved from old §8): see 'retina' above; class limits Class 2 <= 1 mW, 3R <= 5 mW, 3B <= 0.5 W")
