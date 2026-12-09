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
