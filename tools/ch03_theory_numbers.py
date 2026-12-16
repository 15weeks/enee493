# 3장에 새로 넣은 이론 (1절 3 cm, 5절 photon 수 상태와 coherent state, 6절 slide 35 실제 기록, 7절 beam splitter operator,
# 8절 측정 simulation, 9절 slide 33 visibility)의 숫자를 모두 계산한다. numpy 없이 Python만 쓴다.
# Compute every number of the theory added to chapter 3 (§1 3 cm, §5 photon-number and coherent states, §6 the slide-35
# record, §7 the beam-splitter operator, §8 the measurement simulation, §9 the slide-33 visibility). Plain Python, no numpy.
# 실행 / run (ENEE493-Web 폴더에서 / from the ENEE493-Web folder): python3 tools/ch03_theory_numbers.py [--from-deck]
#   --from-deck: slide 35의 숫자를 원래 deck의 EMF 그림에서 다시 꺼내 아래 표와 비교한다
#                re-extract the slide-35 values from the EMF chart in the original deck and compare with the table below
import math, os, re, struct, sys, zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
h, c, e = 6.62607015e-34, 2.99792458e8, 1.602176634e-19
E532 = h * c / 532e-9

print("== §1: photons inside the 3 cm interferometer (Labs 1.1 & 1.2 slide 29)")
L = 0.03
for rate in (1e5, 1e6):
    print(f"  {rate:.0e}/s: spacing c/N = {c / rate:.0f} m, mean photons in {L * 100:.0f} cm = {rate * L / c:.2e}")

print("== §5: photon-number states and the coherent state")
print(f"  hbar*omega(532 nm) = {E532 / e:.3f} eV; ladder E_n = (n + 1/2) hbar omega: E0 = {0.5 * E532 / e:.3f} eV, E1 = {1.5 * E532 / e:.3f} eV")
print(f"  a^dag|3> = sqrt(4)|4> = {math.sqrt(4):.0f}|4>;  a|3> = sqrt(3)|2> = {math.sqrt(3):.3f}|2>")
P = lambda nb, n: math.exp(-nb) * nb ** n / math.factorial(n)
for a in (0.5, 1.0, 3.0):
    nb = a * a
    ps = [P(nb, n) for n in range(20)]
    k = max(range(20), key=lambda n: ps[n])
    print(f"  |alpha| = {a}: nbar = {nb:.2f}, P(0) = {ps[0]:.3f}, P(1) = {ps[1]:.3f}, P(2) = {ps[2]:.4f}, most likely n = {k} (P = {ps[k]:.3f})"
          + (f", P(8) = {ps[8]:.4f}, P(9) = {ps[9]:.4f}" if a == 3.0 else ""))
nb = 1e6 * L / c
P0, P1, P2 = P(nb, 0), P(nb, 1), P(nb, 2)
cond = (1 - P0 - P1) / (1 - P0)             # 정확한 값: 딸깍(n ≥ 1) 조건에서 n ≥ 2일 확률 / exact P(n >= 2 | n >= 1)
print(f"  our interferometer: nbar = {nb:.2e}: P(0) = {P0:.4f}, P(1) = {P1:.2e}, P(2) = {P2:.2e}, P(2)/P(1) = {P2 / P1:.2e}")
print(f"  ... exact P(n>=2 | n>=1) = {cond:.2e}; approximation nbar/2 = {nb / 2:.2e}; one two-photon click in {1 / (nb / 2):,.0f}")
print(f"  nbar = 0.01: P(2)/P(1) = {P(0.01, 2) / P(0.01, 1):.3f}")
a = 0.1
print(f"  |alpha| = {a}: |0> coefficient exact e^(-|a|^2/2) = {math.exp(-a * a / 2):.5f}, first-order 1 - |a|^2/2 = {1 - a * a / 2:.5f}")

print("== §6: the shot-noise record of slide 35 (100 bins of 0.5 s, one arm blocked)")
# slide 35 그림은 vector (EMF)라 점의 좌표를 그대로 읽을 수 있다: x 0…100 = 틀 2336…16224, y 0…2200 = 11968…1008 (EMF 단위)
# The slide-35 chart is a vector EMF, so the plotted points can be read exactly: x 0…100 = frame 2336…16224, y 0…2200 = 11968…1008
SN35 = [1876, 1937, 1963, 1912, 1948, 1936, 1988, 1959, 1962, 1926, 1944, 1961, 1950, 1975, 1917, 1885, 1931, 1989, 1953, 1915,
        1974, 2041, 2018, 1884, 1940, 1942, 1992, 1993, 1993, 1984, 1964, 1952, 1931, 1969, 1925, 1915, 2009, 1994, 1963, 1898,
        2001, 1975, 1945, 2001, 1917, 1974, 1909, 1974, 1979, 2002, 2011, 1888, 1984, 1953, 1993, 1909, 2037, 1937, 1968, 1909,
        1918, 1997, 1971, 1907, 1984, 1925, 1903, 1936, 1933, 1999, 1954, 2022, 1927, 1874, 1813, 1885, 1905, 1951, 1923, 1998,
        1935, 2011, 1983, 1979, 2032, 1932, 1952, 1909, 1925, 1897, 1950, 1834, 1912, 1875, 1881, 1995, 1877, 1908, 1897, 1922]


def from_deck():
    deck = os.path.join(HERE, "..", "..", "..", "..", "UMD", "ENEE493 - Quantum", "2026", "1-1,2 Michelson interferometer",
                        "Essential", "ENEE493_Michelson interferometer_V2.pptx")
    z = zipfile.ZipFile(deck)
    rel = z.read("ppt/slides/_rels/slide35.xml.rels").decode()
    emf = [t for t in re.findall(r'Target="\.\./media/([^"]+)"', rel) if t.endswith(".emf")][0]
    d, off, best = z.read("ppt/media/" + emf), 0, []
    while off + 8 <= len(d):
        typ, size = struct.unpack_from("<II", d, off)
        if size < 8:
            break
        if typ == 87:  # EMR_POLYLINE16
            n = struct.unpack_from("<I", d, off + 24)[0]
            pts = [struct.unpack_from("<hh", d, off + 28 + 4 * i) for i in range(n)]
            if len(pts) > len(best):
                best = pts
        off += size
    vals = [(11968 - y) / (11968 - 1008) * 2200 for x, y in best]
    xs = [(x - 2336) / (16224 - 2336) * 100 for x, y in best]
    keep = [round(v) for x, v in zip(xs, vals)][:100]          # 마지막 점은 끝을 닫는 중복 / the last point repeats the end
    assert abs(xs[0] - 1) < 0.05 and abs(xs[99] - 100) < 0.05, (xs[0], xs[99])
    return keep


if "--from-deck" in sys.argv:
    got = from_deck()
    print("  re-extracted from the deck:", "identical" if got == SN35 else f"DIFFERENT ({sum(a != b for a, b in zip(got, SN35))} values)")
# ch03.js의 표가 이 표와 같은지 / the table in ch03.js must equal this one
# 2026-12-16부터 이 그림은 page에서 빠지고 보관본에만 있다 / since 2026-12-16 the figure is off the page and lives in the archive only
for name in ("ch03.js", os.path.join("notes", "lab-drafts", "2026-12-16-snapshot", "ch03.js")):
    js = open(os.path.join(HERE, "..", name), encoding="utf8").read()
    m = re.search(r"const SN35 = \[([^\]]*)\]", js)
    if m:
        print(f"  {name} SN35:", "identical" if [int(v) for v in m.group(1).split(",")] == SN35 else "DIFFERENT")
        break
else:
    print("  SN35 table not found in ch03.js or the archive")
N = len(SN35)
mean = sum(SN35) / N
var = sum((v - mean) ** 2 for v in SN35) / (N - 1)
xs = list(range(1, N + 1))
xm = sum(xs) / N
slope = sum((x - xm) * (v - mean) for x, v in zip(xs, SN35)) / sum((x - xm) ** 2 for x in xs)
res = [v - mean - slope * (x - xm) for x, v in zip(xs, SN35)]
var_d = sum(r * r for r in res) / (N - 2)
se = math.sqrt(2 / (N - 1))
print(f"  N = {N}, mean = {mean:.1f} counts per bin ({mean / 0.5:.0f} counts/s), variance = {var:.1f}, variance/mean = {var / mean:.2f} +/- {se:.2f}")
print(f"  slow drift {slope:+.2f} counts per bin; after removing it variance = {var_d:.1f}, variance/mean = {var_d / mean:.2f}")
print(f"  S/N = sqrt(mean) = {math.sqrt(mean):.1f} -> noise {100 / math.sqrt(mean):.1f}% of the signal; min {min(SN35)}, max {max(SN35)}")
within = sum(abs(v - mean) <= math.sqrt(mean) for v in SN35)
print(f"  bins within mean +/- sqrt(mean): {within} of {N} (Gaussian 68%)")
nb2 = 2 / 0.05 ** 2 + 1
print(f"  bins needed so that a 10% excess noise is 2 standard errors: N - 1 = 2/0.05^2 -> N = {nb2:.0f}")

print("== §7: the beam-splitter series B = exp[-i phi (a1^dag a2 + a2^dag a1)] on |1,0>")
phi = math.pi / 4
terms = [(-1j * phi) ** n / math.factorial(n) for n in range(8)]
for n, tm in enumerate(terms[:6]):
    print(f"  n = {n}: (-i phi)^n/n! = {tm.real:+.4f}{tm.imag:+.4f}i")
ev, od = 0, 0
for n, tm in enumerate(terms):
    if n % 2 == 0:
        ev += tm
    else:
        od += tm
    if n in (3, 5, 7):
        print(f"  terms 0..{n}: |1,0> amplitude {ev.real:.4f}, |0,1> amplitude {od.imag:+.4f}i")
print(f"  exact: cos(pi/4) = {math.cos(phi):.4f}, -i sin(pi/4) = {-math.sin(phi):+.4f}i -> probabilities {math.cos(phi) ** 2:.3f} and {math.sin(phi) ** 2:.3f}")


# 잘린 Fock 공간에서 operator를 직접 곱해 확인 / check by applying the operator in a truncated Fock space
def G(state):  # (a1^dag a2 + a2^dag a1) on {(n1, n2): amp}
    out = {}
    for (n1, n2), amp in state.items():
        if n2 > 0:
            k = (n1 + 1, n2 - 1); out[k] = out.get(k, 0) + amp * math.sqrt(n2) * math.sqrt(n1 + 1)
        if n1 > 0:
            k = (n1 - 1, n2 + 1); out[k] = out.get(k, 0) + amp * math.sqrt(n1) * math.sqrt(n2 + 1)
    return out


def B(state, ph, kmax=40):
    tot, cur = dict(state), dict(state)
    for k in range(1, kmax):
        cur = {key: v * (-1j * ph) / k for key, v in G(cur).items()}
        for key, v in cur.items():
            tot[key] = tot.get(key, 0) + v
    return tot


o = B({(1, 0): 1}, phi)
print(f"  operator check: |1,0> -> {o[(1, 0)].real:.4f}|1,0> {o[(0, 1)].imag:+.4f}i|0,1>")
o = B({(1, 0): 1}, math.pi / 2)
print(f"  two 50:50 splitters in a row = phi pi/2: |1,0> -> {abs(o.get((1, 0), 0)):.4f}|1,0> {o[(0, 1)].imag:+.4f}i|0,1>")
# coherent state |alpha>|0> → |t alpha>|r alpha>: 평균 photon 수가 |t|², |r|²로 나뉜다 / mean numbers split as |t|², |r|²
al = 1.0
st = {(n, 0): math.exp(-al * al / 2) * al ** n / math.sqrt(math.factorial(n)) for n in range(14)}
o = B(st, phi)
n3 = sum(abs(v) ** 2 * k[0] for k, v in o.items())
n4 = sum(abs(v) ** 2 * k[1] for k, v in o.items())
p00 = abs(o.get((0, 0), 0)) ** 2
p3 = sum(abs(v) ** 2 for k, v in o.items() if k[0] > 0)
p4 = sum(abs(v) ** 2 for k, v in o.items() if k[1] > 0)
p34 = sum(abs(v) ** 2 for k, v in o.items() if k[0] > 0 and k[1] > 0)
print(f"  |alpha=1>|0> -> mean photons {n3:.3f} and {n4:.3f}; P(click 3) = {p3:.3f}, P(click 4) = {p4:.3f}, P(both) = {p34:.3f}, P3*P4 = {p3 * p4:.3f}")

print("== §8: one photon versus a laser pulse at a 50:50 splitter (ideal detectors)")
for nbar in (0.1, 1.0):
    q = 1 - math.exp(-nbar / 2)
    print(f"  laser nbar = {nbar}: P3 = P4 = {q:.3f}, P(both) = {q * q:.3f}, P(both)/(P3 P4) = 1")
print("  one photon: P3 = P4 = 0.500, P(both) = 0, P(both)/(P3 P4) = 0")

print("== §9: the slide-33 OPM screen (0.5 s bins, read from the photo of the screen, +/- 5 k)")
mx, mn, dark_rate, tau = 160e3, 60e3, 1500, 28e-9
V = (mx - mn) / (mx + mn)
Vd = (mx - mn) / (mx + mn - 2 * dark_rate * 0.5)
print(f"  V = {V:.3f}; with the largest dark count ({dark_rate}/s = {dark_rate * 0.5:.0f} per bin) removed: {Vd:.3f}")
print(f"  rates {mx / 0.5 / 1e3:.0f} and {mn / 0.5 / 1e3:.0f} kc/s; shot noise at the minimum sqrt({mn:.0f}) = {math.sqrt(mn):.0f} ({100 * math.sqrt(mn) / mn:.1f}%)")
print(f"  dead-time loss at the maximum: R tau = {mx / 0.5 * tau * 100:.1f}%")
V0 = 0.938  # 2장 5절 07-07 잘 정렬한 기록 / chapter 2 §5, 07-07 well aligned
sig = math.sqrt(2 * math.log(V0 / V))
print(f"  phase-jitter model V = V0 exp(-sigma^2/2) with V0 = {V0}: sigma = {sig:.2f} rad = mirror {sig * 532 / (4 * math.pi):.0f} nm RMS")

# ── restructure 2026-12-16: 이론 절의 교과서 숫자 예와, 실험 부분으로 옮긴 실험 숫자 예 ──
# ── restructure 2026-12-16: textbook-number examples in the theory sections, and the lab-number examples moved to the lab part ──
print("== restructure 2026-12-16: §2 attenuation budget, textbook numbers (1 mW, a 0.1, OD 8, T_BP 0.9, coupling 0.5, PDE 0.5)")
N0 = 1e-3 / E532
fib = N0 * 0.1 * 1e-8 * 0.9 * 0.5
print(f"  1 mW at 532 nm = {N0:.3e} photons/s; at the fiber end {fib:.3e} photons/s -> counts {fib * 0.5:.2e}/s")
print(f"  OD 8 alone: {N0 * 1e-8:.2e}/s; total attenuation laser -> fiber end = {N0 / fib:.2e}")
print("== restructure 2026-12-16: §2 example moved to the lab part (§11): 884 uW, same stages")
N0l = 884e-6 / E532
fibl = N0l * 0.1 * 1e-8 * 0.9 * 0.5
print(f"  884 uW = {N0l:.3e} photons/s; at the fiber end {fibl:.3e} photons/s -> counts {fibl * 0.5:.2e}/s")
print("== restructure 2026-12-16: §4 rate from pulses, textbook numbers (20 pulses in 500 us)")
for Np, T in ((20, 500e-6), (14, 500e-6)):
    print(f"  N = {Np} in {T * 1e6:.0f} us: R = {Np / T / 1e3:.1f} kc/s +/- {math.sqrt(Np) / T / 1e3:.2f} kc/s ({100 / math.sqrt(Np):.1f}%)"
          f"; counting 1 s at that rate: N = {Np / T:.0f}, error {100 / math.sqrt(Np / T):.2f}%")
print(f"  20 pulses expected: +/- 1 standard deviation = {20 - math.sqrt(20):.1f} ... {20 + math.sqrt(20):.1f}")

# ── labs 2026-12-16: 실험 절을 장 끝 한 절로 줄이며 이론으로 옮긴 숫자 (DP Teaching msgs 743, 745) ──
# ── labs 2026-12-16: numbers moved into theory when the lab became one last section (DP Teaching msgs 743, 745) ──
print("== labs 2026-12-16: §1 visibility of counted fringes (50 000/s top, 2 500/s bottom, 500/s dark) and phase jitter")
mx, mn, dk = 50000.0, 2500.0, 500.0
print(f"  V = {mx - mn:.0f}/{mx + mn - 2 * dk:.0f} = {(mx - mn) / (mx + mn - 2 * dk):.4f}; without the dark count {mx - mn:.0f}/{mx + mn:.0f} = {(mx - mn) / (mx + mn):.4f}")
sg = 0.5
print(f"  jitter sigma = {sg} rad: exp(-sigma^2/2) = {math.exp(-sg * sg / 2):.4f} (loss {100 * (1 - math.exp(-sg * sg / 2)):.1f}%), mirror RMS = sigma lambda/(4 pi) = {sg * 532 / (4 * math.pi):.1f} nm")
print("== labs 2026-12-16: §6 standard error of a variance from N bins, sqrt(2/(N-1))")
print(f"  N = 100: {math.sqrt(2 / 99):.4f}")
for x in (0.10, 0.05):
    print(f"  {100 * x:.0f}% excess at two standard errors: N - 1 = 2/({x / 2})^2 = {2 / (x / 2) ** 2:.0f} -> N = {2 / (x / 2) ** 2 + 1:.0f}")
