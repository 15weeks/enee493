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
print(f"calibration example: Pin 0.884 mW, Pout 0.0912 uW -> T {Pout / Pin:.3e}, OD {-math.log10(Pout / Pin):.2f}")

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
