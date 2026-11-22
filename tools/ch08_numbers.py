# 8장 HOM - I (정렬)의 예제 숫자 / worked-example numbers for chapter 8 HOM - I (alignment)
# 실행 / run: python3 tools/ch08_numbers.py
import math

def bbo(lam):
    no = math.sqrt(2.7359 + 0.01878 / (lam**2 - 0.01822) - 0.01354 * lam**2)
    ne = math.sqrt(2.3753 + 0.01224 / (lam**2 - 0.01667) - 0.01516 * lam**2)
    return no, ne
def ne_t(no, ne, th): return 1 / math.sqrt(math.cos(th)**2 / no**2 + math.sin(th)**2 / ne**2)

print("=== 1. Ronchi grating 40 lines/mm ===")
d = 1 / 40 * 1e3   # µm
for lam in (0.405, 0.810):
    for n in (1, 2, 3):
        s = n * lam / d
        print(f"λ = {lam*1e3:.0f} nm, order {n}: sin θ = {s:.4f} → θ = {math.degrees(math.asin(s)):.3f}°")
# 50% duty on-off grating: I_n ∝ sinc²(n/2) (n ≠ 0), I_0 ∝ 1/4 ... relative to zero order
for n in range(0, 5):
    rel = 1.0 if n == 0 else (math.sin(n * math.pi / 2) / (n * math.pi / 2))**2
    print(f"order ±{n}: intensity / zero order = {rel:.3f}")
for z in (0.5, 1.0):
    print(f"at {z} m the ±3 spots are {2*z*math.tan(math.asin(3*0.405/d))*100:.1f} cm apart")

print("\n=== 2. 비공선 SPDC 원뿔 / non-collinear SPDC cone (degenerate, 405 → 810 + 810) ===")
lp, ls = 0.405, 0.810
nop, nep = bbo(lp); nos = bbo(ls)[0]
th0 = math.asin(math.sqrt((nos**-2 - nop**-2) / (nep**-2 - nop**-2)))
print(f"collinear θ = {math.degrees(th0):.4f}°")
# 운동량 보존: n_e(θ)/λp = 2 n_o/λs cos α  → cos α = n_e(θ)/n_o(810)
# momentum conservation: n_e(θ)/λp = 2 n_o/λs cos α → cos α = n_e(θ)/n_o(810)
def cone(dth_deg):
    th = th0 + math.radians(dth_deg)
    c = ne_t(nop, nep, th) / nos
    if c > 1: return None
    a_int = math.acos(c); return math.degrees(a_int), math.degrees(math.asin(nos * math.sin(a_int)))
for dth in (0.0, 0.05, 0.1, 0.2, 0.3, 0.5, 1.0, -0.1):
    r = cone(dth)
    print(f"Δθ (inside) {dth:+.2f}°: " + ("no degenerate cone" if r is None else f"α inside {r[0]:.3f}°, outside {r[1]:.3f}°"))
lo, hi = 0.0, 2.0
for _ in range(60):
    m = (lo + hi) / 2
    if cone(m)[1] < 2.785: lo = m
    else: hi = m
print(f"α outside 2.785° needs Δθ inside = {lo:.3f}° (outside tilt ≈ {lo*bbo(0.405)[0]:.3f}° if set through the pump face)")

print("\n=== 3. 두 beam의 무늬 간격 / fringe spacing of two beams at angle θ ===")
for lam in (0.405, 0.810):
    for mrad in (0.1, 0.5, 1.0, 2.0):
        print(f"λ {lam*1e3:.0f} nm, angle {mrad} mrad: spacing Λ = λ/θ = {lam/(mrad*1e-3)/1e3:.2f} mm")

print("\n=== 4. 경로 길이 맞추기 / path-length matching ===")
nL = 1.2e6   # nm (5장: 보라 diode nL ≈ 1.06–1.27 mm) / ch5: violet diode nL ≈ 1.06–1.27 mm
dl = 405**2 / (2 * nL)
print(f"405 nm mode spacing for nL = 1.2 mm: Δλ = λ²/(2nL) = {dl:.4f} nm → path revival 2nL = 2.4 mm = stage 1.2 mm (path = 2 × stage)")
for lam, bw in ((405, 2.0), (405, 3.4), (810, 20.0), (810, 10.0)):
    print(f"λ {lam} nm, width {bw} nm: coherence length λ²/Δλ = {lam**2/bw/1e3:.1f} µm")
print(f"jog step 0.002 mm = 2 µm stage → 4 µm path; points across a 33 µm-wide feature: {33/4:.0f}")

print("\n=== 5. 2025 fiber 결합 / Fall 2025 fiber coupling (Lab 2.3 report, table 1) ===")
amb_in, amb_out = 4.0, (1.3, 0.6)
for name, pin, pout, ao in (("right", 30, 6.8, 1.3), ("left", 48, 10.5, 0.6)):
    print(f"{name}: raw {pout/pin*100:.2f}% ; ambient-subtracted ({pout}-{ao})/({pin}-{amb_in}) = {(pout-ao)/(pin-amb_in)*100:.1f}%")
