# 12장 8–10절 (entropy, mutual information, intercept-resend 그래프, 최적 공격)의 숫자를 다시 계산한다
# Recompute the numbers of chapter 12 §8–10 (entropy, mutual information, the intercept-resend graph, optimal attacks)
# 근거 / source: 2026/3-1,2 QKD/Intoduction to QKD.pptx slides 23–51 (수식은 slide의 WMF 그림에서 읽음 / equations read from the slides' WMF pictures)
# 실행 / run: python3 tools/ch12_info_numbers.py   (numpy 있으면 random-U 시험도 / random-U test too if numpy is present)
import math


def h(p):
    # binary entropy (bit)
    # Binary entropy in bits
    return 0.0 if p <= 0 or p >= 1 else -p * math.log2(p) - (1 - p) * math.log2(1 - p)


def root(f, a, b, n=200):
    # 이분법 / bisection
    # Bisection
    fa = f(a)
    for _ in range(n):
        m = (a + b) / 2
        if (f(m) > 0) == (fa > 0):
            a, fa = m, f(m)
        else:
            b = m
    return (a + b) / 2


out = []
P = lambda k, v: out.append((k, v))

# 1. 정보량과 entropy (slides 29–35) / information and entropy
P("lottery win  -log2(1e-6) bits", -math.log2(1e-6))                       # 19.93
P("lottery lose -log2(1-1e-6) bits", -math.log2(1 - 1e-6))                  # 1.44e-6
P("lottery average h(1e-6) bits", h(1e-6))                                  # 2.14e-5
P("fair coin H bits", h(0.5))
P("4 equal symbols H bits", -4 * 0.25 * math.log2(0.25))
P("p=0.2 source H bits", h(0.2))                                            # 0.7219
P("8-bit ASCII letter, uniform 26 letters, log2(26)", math.log2(26))

# 2. BSC (slide 41): I(A;B) = 1 - h(q)
for q in (0.0, 0.0184, 0.05, 0.1, 0.11, 0.146, 0.17, 0.25, 0.47, 0.5):
    P(f"I_AB(q={q})", 1 - h(q))
# 2025-10-27 run (11장: 331/17,941)
q0 = 331 / 17941
P("QBER 2025-10-27 = 331/17941", q0)
P("h(QBER)", h(q0))
P("I_AB per sifted bit", 1 - h(q0))
P("shared bits 17,941 * I_AB", 17941 * (1 - h(q0)))
P("minimum EC leak h*17,941 bits", 17941 * h(q0))
# Step 9의 16,941-bit key (1000 sample bit를 뺀 뒤 313개 틀림) / the 16,941-bit key of Step 9 (313 errors)
q1 = 313 / 16941
P("key q = 313/16941", q1)
P("key h(q), I_AB", (h(q1), 1 - h(q1)))
P("key shared bits 16,941 * I_AB", 16941 * (1 - h(q1)))
P("key minimum EC leak h * 16,941 (Shannon)", 16941 * h(q1))
P("XOR step leak = pairs", 8470)
# 표의 칸마다 I에 보태는 몫, joint·conditional entropy (DP msg 701) / per-cell terms of I, joint and conditional entropy (DP msg 701)
p00, p01 = (1 - q1) / 2, q1 / 2
t00, t01 = p00 * math.log2(p00 / 0.25), p01 * math.log2(p01 / 0.25)
HAB = -2 * p00 * math.log2(p00) - 2 * p01 * math.log2(p01)
P("table p00=p11, p01=p10", (p00, p01))
P("cell terms t00=t11, t01=t10", (t00, t01))
P("I = 2 t00 + 2 t01", 2 * t00 + 2 * t01)
P("H(A,B)", HAB)
P("H(A|B) = H(A,B) - H(B)", HAB - 1)
P("I = H(A) - H(A|B)", 1 - (HAB - 1))
# Eve (I/R): 기저 공개 뒤 H(A|E) = 1 - f/2 / after the basis announcement H(A|E) = 1 - f/2
for f in (1.0, 0.5):
    P(f"I/R f={f}: H(A|E), I_AE = 1 - H(A|E)", (1 - f / 2, f / 2))
# 12% 질문 / the 12% question
d12 = 0.12
P("12%: I_AB, I/R 2q, opt I_AE, coll h", (1 - h(d12), 2 * d12, 1 - h(0.5 - math.sqrt(d12 * (1 - d12))), h(d12)))
# 빈도 표 (slide 41) / joint table
P("p_AB(0,0)=p_AB(1,1)=(1-q)/2", (1 - q0) / 2)
P("p_AB(0,1)=p_AB(1,0)=q/2", q0 / 2)

# 3. intercept-resend (slides 42–44)
for f in (0.0, 0.25, 0.5, 0.75, 1.0):
    q = f / 4
    P(f"I/R f={f}: q, I_AB, I_AE", (q, 1 - h(q), f / 2))
P("Eve's info if she did NOT know her good bits (BSC with 25%)", 1 - h(0.25))
qx = root(lambda q: (1 - h(q)) - 2 * q, 0.01, 0.25)
P("I/R crossing q* (1-h = 2q)", qx)
P("I/R crossing f* = 4q*", 4 * qx)
P("I/R crossing I value", 2 * qx)
P("our run as if all errors were I/R: f = 4q", 4 * q0)
P("our run I/R: I_AE = 2q", 2 * q0)
P("our run I/R: I_AB - I_AE", 1 - h(q0) - 2 * q0)

# 4. 최적 개별 공격 (slides 45–48): (PeB-1/2)^2 + (PeE-1/2)^2 <= 1/4, PeE = 1/2 - sqrt(PeB(1-PeB))
pe = lambda d: 0.5 - math.sqrt(d * (1 - d))
iae_opt = lambda d: 1 - h(pe(d))
d146 = (2 - math.sqrt(2)) / 4
P("optimal-attack crossing (2-sqrt2)/4", d146)
P("check numeric crossing", root(lambda d: (1 - h(d)) - iae_opt(d), 0.05, 0.3))
P("I at 14.6%", 1 - h(d146))
for d in (q0, 0.05, 0.1, 0.13, 0.25):
    P(f"optimal: PeB={d:.4f} -> PeE, I_AE, I_AB", (pe(d), iae_opt(d), 1 - h(d)))
P("I/R in the error plane at f=1: (PeB, PeE)", (0.25, 0.25))

# 5. coherent/collective (slides 49–50): I_AE + I_AB <= 1 -> I_AE <= h(q), r = 1 - 2h(q)
q11 = root(lambda q: 1 - 2 * h(q), 0.01, 0.3)
P("collective limit h(q)=1/2", q11)
P("our run secret fraction 1-2h(q)", 1 - 2 * h(q0))
P("ch12 old §8 value q=0.0187: 1-2h", 1 - 2 * h(0.0187))
P("secret bits 16,941 * r(0.0184)", 16941 * (1 - 2 * h(q0)))
# 수업 경보 13% / the course alarm 13%
P("13%: I_AB, I_AE(I/R)=2q, I_AE(opt), I_AE(coll)=h", (1 - h(0.13), 0.26, iae_opt(0.13), h(0.13)))
P("polarizer run 0.47: I_AB", 1 - h(0.47))

# 7. 이론 절의 교과서 예 (2026-12-16 정리: 실험 숫자 예는 1절·7절 실험 부분으로 옮김)
# Textbook examples of the theory sections (2026-12-16 restructure: the lab-number examples moved to the lab part, §1 and §7)
qt = 0.02
P("§3 sample: p=20/1000, sigma, (13%-p)/sigma; n=50 sigma, (13%-p)/sigma",
  (qt, math.sqrt(qt * (1 - qt) / 1000), (0.13 - qt) / math.sqrt(qt * (1 - qt) / 1000), math.sqrt(qt * (1 - qt) / 50), (0.13 - qt) / math.sqrt(qt * (1 - qt) / 50)))
P("§4 OTP: 'E' 0x45 with last key bit wrong -> 0x44 'D'; 1-(1-p)^8 at p=2%", (0x45 ^ 1, 1 - (1 - qt) ** 8))
pf = lambda d: (1 - math.sqrt(1 - 2 * d)) / 2
res = lambda p: p * p / (p * p + (1 - p) ** 2)
P("§5 p=2%: d=2p(1-p), kept 1-d, p_after", (2 * qt * (1 - qt), 1 - 2 * qt * (1 - qt), res(qt)))
P("§5 d=0.30: p exact, d/2, p_after", (pf(0.30), 0.15, res(pf(0.30))))
A8, B8 = "1001101011001001", "1001000011000101"   # §5 표의 짝 여덟 개 / the eight pairs of the §5 table
pairs = [(A8[2 * i:2 * i + 2], B8[2 * i:2 * i + 2]) for i in range(8)]
kept = [(a, b) for a, b in pairs if (int(a[0]) ^ int(a[1])) == (int(b[0]) ^ int(b[1]))]
P("§5 table: wrong bits before, kept pairs, wrong bits kept",
  (sum(x != y for x, y in zip(A8, B8)), len(kept), sum(x != y for a, b in kept for x, y in zip(a, b))))
P("§6 key byte 0x5A: c1 = 'T'^k, c2 = 'N'^k, c1^c2, 'T'^'N'", (0x54 ^ 0x5A, 0x4E ^ 0x5A, (0x54 ^ 0x5A) ^ (0x4E ^ 0x5A), 0x54 ^ 0x4E))
P("§8 q=2%: h, I_AB, shared bits of 10,000, minimum EC leak", (h(qt), 1 - h(qt), 10000 * (1 - h(qt)), 10000 * h(qt)))
p00, p01 = (1 - qt) / 2, qt / 2
P("§8 q=2% cells: t00, t01, I, H(A,B), H(A|B)", (p00 * math.log2(p00 / 0.25), p01 * math.log2(p01 / 0.25),
  2 * p00 * math.log2(p00 / 0.25) + 2 * p01 * math.log2(p01 / 0.25), -2 * p00 * math.log2(p00) - 2 * p01 * math.log2(p01), -2 * p00 * math.log2(p00) - 2 * p01 * math.log2(p01) - 1))
P("§9 step 6: q=2% I_AB, f=4q, I_AE=2q, margin; q=20% I_AB, I_AE", (1 - h(qt), 4 * qt, 2 * qt, 1 - h(qt) - 2 * qt, 1 - h(0.2), 0.4))
P("§10/§11 q=2%: r = 1-2h, secret bits of 10,000; Q=10%: r", (1 - 2 * h(qt), 10000 * (1 - 2 * h(qt)), 1 - 2 * h(0.10)))
# 8. 문제 절 (2026-12-16: 실제 run 대신 교과서 숫자) / the questions (2026-12-16: textbook numbers instead of real runs)
q3 = 0.03
P("Q3 p=3%: d, p_after, character error 1-(1-p)^8", (2 * q3 * (1 - q3), res(q3), 1 - (1 - q3) ** 8))
P("Q3 4,700 of 5,000 XORs agree: d, p exact, d/2", (1 - 4700 / 5000, pf(1 - 4700 / 5000), (1 - 4700 / 5000) / 2))
P("Q5 d=0.49: p exact, p_after", (pf(0.49), res(pf(0.49))))
P("Q7 q=3%: h, I_AB, f=4q, I_AE=2q, margin", (h(q3), 1 - h(q3), 4 * q3, 2 * q3, 1 - h(q3) - 2 * q3))
# 9. 실험 절 (LAB) 그림 설명의 숫자 / numbers in the captions of the lab section (LAB)
#    11장 data (assets/data/ch11_data.js, 2025-10-27): 보낸 × 측정 표 / sent × detected table
conf = [[2031, 24, 2395, 683], [209, 4851, 3206, 4394], [2967, 1113, 6465, 46], [821, 1985, 52, 4263]]
hv_ok, hv_bad = conf[0][0] + conf[1][1], conf[0][1] + conf[1][0]
da_ok, da_bad = conf[2][2] + conf[3][3], conf[2][3] + conf[3][2]
P("LAB wk1: all detections, same-basis detections", (sum(map(sum, conf)), hv_ok + hv_bad + da_ok + da_bad))
for nm, ok, bad in (("H/V", hv_ok, hv_bad), ("D/A", da_ok, da_bad)):
    e = bad / (ok + bad)
    P(f"LAB wk1 {nm}: error, delta = asin(sqrt(error)) deg", (e, math.degrees(math.asin(math.sqrt(e)))))
P("LAB wk1 QBER 331/17,941", 331 / 17941)
#    12장 data (assets/data/ch12_data.js runs): bit 깔때기 / bit funnel
P("LAB wk2 2025-10-27: sifted/single, BER1000, key/clocks", (17941 / 35505, 18 / 1000, 16318 / 135245))
P("LAB wk2 polarizer: BER1000 (Step 6), p from XOR pairs", (0.47, pf(1 - 1361 / 2683)))

for k, v in out:
    if isinstance(v, tuple):
        print(f"{k:60s}", ", ".join(f"{x:.5g}" for x in v))
    else:
        print(f"{k:60s} {v:.6g}")

# 6. random U 시험 (slide 46 숙제): Haar random 4×4 U, photon ⊗ probe(|0>)
#    PeB = Alice Z 상태를 보낼 때 Bob(Z)의 오류, PeE = Alice X 상태를 보낼 때 Eve 최선 추측(Helstrom)의 오류
# Random-U test (homework of slide 46): PeB = Bob's Z error for Z states, PeE = Eve's best-guess (Helstrom) error for X states
try:
    import numpy as np
    rng = np.random.default_rng(493)
    worst = -1.0
    n_in = 0
    N = 20000
    for _ in range(N):
        z = (rng.normal(size=(4, 4)) + 1j * rng.normal(size=(4, 4))) / math.sqrt(2)
        qm, r = np.linalg.qr(z)
        U = qm * (np.diag(r) / abs(np.diag(r)))
        # 기저 순서 |b e> = 2b + e / basis order |b e> = 2b + e
        col = lambda v: U @ np.kron(v, np.array([1, 0]))
        s0, s1 = col(np.array([1, 0])), col(np.array([0, 1]))
        peb = 0.5 * (abs(s0[2]) ** 2 + abs(s0[3]) ** 2 + abs(s1[0]) ** 2 + abs(s1[1]) ** 2)
        peb = min(peb, 1 - peb)  # Bob은 bit를 뒤집어 쓸 수 있다 (page와 같게) / Bob may flip his bits (as on the page)
        sp, sm = col(np.array([1, 1]) / math.sqrt(2)), col(np.array([1, -1]) / math.sqrt(2))
        rho = lambda s: sum(np.outer(s[2 * b:2 * b + 2], s[2 * b:2 * b + 2].conj()) for b in (0, 1))  # Eve의 축소 상태 / Eve's reduced state
        ev = np.linalg.eigvalsh(rho(sp) - rho(sm))
        pee = 0.5 - 0.25 * abs(ev).sum()
        val = (peb - 0.5) ** 2 + (pee - 0.5) ** 2
        worst = max(worst, val)
        n_in += val <= 0.25 + 1e-12
    print(f"random U: {n_in}/{N} inside the circle, max (PeB-1/2)^2+(PeE-1/2)^2 = {worst:.6f} (bound 0.25)")
except ImportError:
    print("numpy not found: random-U test skipped")

# ── 6–9절 다시 쓰기 (2026-12-16)의 숫자 / numbers of the §6–§9 rewrite (2026-12-16) ──
print("== §6–§9 rewrite (2026-12-16)")
hq = h(0.02)
print(f"§6: h(0.2) = {h(0.2):.3f}; lottery {math.log2(1e6):.2f} bit / {math.log2(1 / (1 - 1e-6)):.3g} bit / H = {(1 - 1e-6) * math.log2(1 / (1 - 1e-6)) + 1e-6 * math.log2(1e6):.3g}")
print(f"§6: h(0.02) = {hq:.4f}, I = {1 - hq:.4f}, shared 10,000 x I = {10000 * (1 - hq):.0f}, minimum revealed 10,000 x h = {10000 * hq:.0f}, XOR 5,000 / that = {5000 / (10000 * hq):.2f}")
print(f"§6: cells +{0.49 * math.log2(0.49 / 0.25):.4f} / {0.01 * math.log2(0.01 / 0.25):.4f}; 1 - h(0.05) = {1 - h(0.05):.3f} (loss {h(0.05):.2f}), 1 - h(0.11) = {1 - h(0.11):.3f}")
qir = root(lambda q: 1 - h(q) - 2 * q, 0.01, 0.3)
print(f"§7: 1 - h(q) = 2q at q = {qir:.5f}, f = 4q = {4 * qir:.3f}, I = {2 * qir:.3f}; 1 - h(0.25) = {1 - h(0.25):.3f}; f = 0.3 -> q = 7.5%, I_AE = 0.15")
print(f"§7 step 6: q = 2%: f = 8%, I_AE = 0.04, margin {1 - hq - 0.04:.3f}; q = 20%: I_AB = {1 - h(0.2):.3f} vs I_AE = 0.4")
# 8절: 원의 경계와 교점 / §8: the circle's edge and the crossing
a_, b_, c_ = 2.0, -2.0, 0.25
qopt = (-b_ - math.sqrt(b_ * b_ - 4 * a_ * c_)) / (2 * a_)
print(f"§8: 2q^2 - 2q + 1/4 = 0 -> smaller root {qopt:.5f} = (2 - sqrt2)/4 = {(2 - math.sqrt(2)) / 4:.5f}; check 1/2 - sqrt(q(1-q)) = {0.5 - math.sqrt(qopt * (1 - qopt)):.5f}")
qcoh = root(lambda q: 0.5 - h(q), 0.01, 0.3)
pe13 = 0.5 - math.sqrt(0.13 * 0.87)
print(f"§8: h(q) = 1/2 at q = {qcoh:.5f}; at 13%: I_AB = {1 - h(0.13):.3f}, I/R {0.26:.2f} (margin {1 - h(0.13) - 0.26:.2f}), opt {1 - h(pe13):.3f} (margin {1 - h(0.13) - (1 - h(pe13)):.2f}), coh {h(0.13):.3f}")
print(f"§8 number line: x(q) = 40 + q/0.30*700 -> 2%: {40 + 0.02 / 0.3 * 700:.1f}, 11%: {40 + 0.11 / 0.3 * 700:.1f}, 13%: {40 + 0.13 / 0.3 * 700:.1f}, 14.64%: {40 + qopt / 0.3 * 700:.1f}, 17.05%: {40 + qir / 0.3 * 700:.1f}, 25%: {40 + 0.25 / 0.3 * 700:.1f}, 26%: {40 + 0.26 / 0.3 * 700:.1f}")
r2 = 1 - 2 * hq
print(f"§9: q = 2%: {hq:.4f} + {hq:.4f} + {r2:.4f} = {2 * hq + r2:.4f}; 10,000 x r = {10000 * r2:.0f}; r(10%) = {1 - 2 * h(0.1):.3f}")
print(f"§9: kappa = 0.1 -> {0.1 ** 2:.2g} -> {0.01 ** 2:.2g}; f = 20%: Eve knows f/2 = 10%, q = f/4 = 5%")


# 6절 ③-1…③-7 (Teaching msg 801, 2026-12-18): q = 2%에서 H(A), H(A,B), H(A|B), I(A;B)를 한 단계씩
# §6 ③-1…③-7 (Teaching msg 801, 2026-12-18): H(A), H(A,B), H(A|B), I(A;B) step by step at q = 2%
q = 0.02
same, diff = (1 - q) / 2, q / 2
print(f"§6 ③-1: p(0,0) = p(1,1) = {same:.2f}, p(0,1) = p(1,0) = {diff:.2f}, row/column sums = {same + diff:.1f}")
HAB = -2 * same * math.log2(same) - 2 * diff * math.log2(diff)
print(f"§6 ③-3: log2(1/0.49) = {math.log2(1 / same):.5f}, log2(1/0.01) = {math.log2(1 / diff):.5f};"
      f" terms {2 * same * math.log2(1 / same):.5f} + {2 * diff * math.log2(1 / diff):.5f} = H(A,B) {HAB:.5f}")
c0, c1 = same / 0.5, diff / 0.5
print(f"§6 ③-4: p(a|b=0) = {c0:.2f}, {c1:.2f}; terms {c1 * math.log2(1 / c1):.5f} + {c0 * math.log2(1 / c0):.5f} = h(0.02) {h(q):.5f};"
      f" H(A,B) - H(B) = {HAB - 1:.5f}")
cells = (2 * same * math.log2(same / 0.25), 2 * diff * math.log2(diff / 0.25))
print(f"§6 ③-5/6: I = 1 - h = {1 - h(q):.5f} = 2 - H(A,B) = {2 - HAB:.5f}; cells {same * math.log2(same / 0.25):.5f}, {diff * math.log2(diff / 0.25):.5f}"
      f" -> {cells[0]:.5f} + ({cells[1]:.5f}) = {sum(cells):.5f}")
print(f"§6 ③-7: 1 + h(q) = {1 + h(q):.5f}; 1 + q log2 q + (1-q) log2(1-q) = {1 + q * math.log2(q) + (1 - q) * math.log2(1 - q):.5f}; h(0.05) = {h(0.05):.4f}, h(0.11) = {h(0.11):.4f}")
