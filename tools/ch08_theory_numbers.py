# 8장 보충 (1절 crystal 자른 각 29.2°, 5절 threshold 아래 fringe의 되살아남)의 숫자
# Numbers for the chapter 8 additions (§1 crystal cut at 29.2°, §5 fringe revivals below threshold)
# 실행 / run: python3 tools/ch08_theory_numbers.py
import math

# BBO_index.m Sellmeier (λ µm)
def bbo(lam):
    no = math.sqrt(2.7359 + 0.01878 / (lam**2 - 0.01822) - 0.01354 * lam**2)
    ne = math.sqrt(2.3753 + 0.01224 / (lam**2 - 0.01667) - 0.01516 * lam**2)
    return no, ne
def ne_t(no, ne, th):
    return 1 / math.sqrt(math.cos(th)**2 / no**2 + math.sin(th)**2 / ne**2)

nop, nep = bbo(0.405); nos = bbo(0.810)[0]
th0 = math.asin(math.sqrt((nos**-2 - nop**-2) / (nep**-2 - nop**-2)))

def cone(th):
    c = ne_t(nop, nep, th) / nos
    if c > 1:
        return None
    a = math.acos(c)
    return math.degrees(a), math.degrees(math.asin(nos * math.sin(a)))

print("=== 1. 자른 각 29.2° (Lab 2.3 slide 13), 수직 입사 / cut angle 29.2° (Lab 2.3 slide 13), normal incidence ===")
cut = math.radians(29.2)
print(f"collinear θpm = {math.degrees(th0):.3f}°; Δθ = cut − θpm = {29.2 - math.degrees(th0):+.3f}°")
a_in, a_out = cone(cut)
print(f"normal incidence: α inside {a_in:.3f}°, outside {a_out:.3f}°; n_e(29.2°, 405) = {ne_t(nop, nep, cut):.5f}, n_o(810) = {nos:.5f}")
ex = math.radians(math.degrees(th0) + 0.363)
b_in, b_out = cone(ex)
print(f"page example Δθ = +0.363°: α inside {b_in:.3f}°, outside {b_out:.3f}°")
d_int = 0.363 - (29.2 - math.degrees(th0))
n_pump = ne_t(nop, nep, cut)
print(f"from normal incidence to the 2.79° geometry: {d_int:+.3f}° inside ≈ {d_int*n_pump:+.3f}° outside (δ_ext ≈ n δ_int, n = {n_pump:.3f})")
print(f"cos α: inside {a_in:.2f}° → {math.cos(math.radians(a_in)):.5f}; 3° (slide 16) → {math.cos(math.radians(3)):.5f}")

print("\n=== 2. threshold 아래 fringe의 되살아남 (예시 선폭) / revivals below threshold (example line width) ===")
lam = 405.0                         # nm
nL = 1.2e6                          # nm (5장과 같은 cavity / the same cavity as chapter 5)
dlam_mode = lam**2 / (2 * nL)
D_rev = 2 * nL                      # path, nm
print(f"mode spacing λ²/(2nL) = {dlam_mode:.4f} nm; revival every 2nL = {D_rev/1e6:.1f} mm of path = {D_rev/2e6:.1f} mm of stage")
for dl in (0.01, 0.026, 0.05):
    v1 = math.exp(-math.pi * dl * D_rev / lam**2)
    print(f"line width δλ = {dl} nm (Lorentzian): revival visibility exp(−π δλ 2nL/λ²) = {v1:.3f} at ±1.2 mm stage, {v1**2:.3f} at ±2.4 mm")
print(f"one line alone stays coherent over λ²/(π δλ) = {lam**2/(math.pi*0.026)/1e6:.2f} mm of path (δλ = 0.026 nm)")
print(f"broad envelope 2 nm: l_c = λ²/Δλ = {lam**2/2.0/1e3:.0f} µm of path = {lam**2/2.0/2e3:.0f} µm of stage")
print(f"modes inside a 2 nm envelope: about {2.0/dlam_mode:.0f}")
print("slide 32: frames 20 µm apart (the slide text shows 'mm' because µ is in the Symbol font); paths equal to about 10 µm")

print("\n=== 3. 이론 절의 교과서 예 (2026-12-16 정리) / textbook examples in the theory sections (2026-12-16 restructure) ===")
# 5절: 실험 기록에 맞춘 0.026 nm 대신 둥근 선폭 0.03 nm (0.026 nm 예는 7절 실험 기록으로 옮김)
# §5: a round line width of 0.03 nm instead of the 0.026 nm fitted by eye to the lab frames (that example moved to the §7 lab record)
dl = 0.03
v1 = math.exp(-math.pi * dl * D_rev / lam**2)
print(f"δλ = {dl} nm: revival visibility {v1:.3f} at ±1.2 mm stage, {v1**2:.3f} at ±2.4 mm; one line coherent over λ²/(π δλ) = {lam**2/(math.pi*dl)/1e6:.2f} mm of path")
# 3절: polarization이 θ만큼 어긋난 두 photon의 겹침 cos²θ / §3: overlap cos²θ of two photons whose polarizations differ by θ
for th in (5, 10, 45, 90):
    print(f"polarization mismatch {th}°: M_pol = cos²θ = {math.cos(math.radians(th))**2:.4f}")

print("\n=== 4. 실험 절에서 옮긴 일반 이론 (2026-12-16 오후, 실험 → 9장 LAB절) / general theory moved out of the lab part (2026-12-16 afternoon, lab → chapter 9 §LAB) ===")
# 4절: 두 camera가 보는 것 (405 nm, beam 반지름 1 mm, far field lens f = 200 mm)
# §4: what the two cameras see (405 nm, beam radius 1 mm, far-field lens f = 200 mm)
lam_m, w_m, f_m = 405e-9, 1e-3, 0.200
th, off = 0.2e-3, 0.5e-3
shift = f_m * th
wf = lam_m * f_m / (math.pi * w_m)
print(f"tilt {th*1e3:.1f} mrad: far-field shift fθ = {shift*1e6:.1f} µm; focused spot radius λf/(πw) = {wf*1e6:.1f} µm; shift/radius = {shift/wf:.2f}")
print(f"same tilt: fringe spacing λ/θ = {lam_m/th*1e3:.2f} mm across a 2 mm spot; offset {off*1e3:.1f} mm moves the near-field spot only")
# 5절: stage 간격 (SPDC, 20 nm filter, 810 nm; 경로 = 2 × stage)
# §5: stage step size (SPDC, 20 nm filter, 810 nm; path = 2 × stage)
lc = 810.0**2 / 20.0 / 1e3          # µm
dip = 0.441 * lc                    # µm of path (= c × 0.441/Δν)
print(f"l_c = λ²/Δλ = {lc:.2f} µm of path; HOM dip FWHM 0.441 l_c = {dip:.2f} µm of path = {dip/2:.2f} µm of stage")
for s in (1, 2, 10):
    print(f"stage step {s} µm → path step {2*s} µm: {lc/(2*s):.1f} points across l_c, {dip/(2*s):.1f} across the dip FWHM")
