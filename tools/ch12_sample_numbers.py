# 12장 2절 (sample로 error rate 재기, intercept-resend 오류, 경보와 sample size)의 숫자를 다시 계산한다
# Recompute the numbers of chapter 12 §2 (error rate from a sample, intercept-resend errors, alarm level and sample size)
# 실행 / run: python3 tools/ch12_sample_numbers.py
from fractions import Fraction as F
from math import comb, sqrt

P0, ALARM = 0.02, 0.13
# noise 2%와 Eve의 25% 뒤집기가 겹치면 다시 맞게 된다 / a noise flip and an Eve flip cancel
PE = P0 * 0.75 + (1 - P0) * 0.25
print(f"Eve (intercept-resend) error = 1/2 x 1/2 = 0.25; with 2% noise p = 0.02*0.75 + 0.98*0.25 = {PE:.3f}")


def tail_above(n, p, a):
    # P(p̂ > a): 분수로 정확히 (작은 값도 0이 되지 않게) / P(p̂ > a), exact with fractions (tiny values stay non-zero)
    p = F(p)
    return float(sum(comb(n, k) * p ** k * (1 - p) ** (n - k) for k in range(n + 1) if F(k, n) > F(a)))


def tail_at_or_below(n, p, a):
    # P(p̂ ≤ a): 1 − tail_above로 빼면 작은 값이 사라지니 직접 더한다 / summed directly, since 1 − tail loses tiny values
    p = F(p)
    return float(sum(comb(n, k) * p ** k * (1 - p) ** (n - k) for k in range(n + 1) if F(k, n) <= F(a)))


for n in (50, 1000):
    s0, sE = sqrt(P0 * (1 - P0) / n), sqrt(PE * (1 - PE) / n)
    print(f"n = {n}: no Eve sigma = {s0:.4f}, (0.13 - 0.02)/sigma = {(ALARM - P0) / s0:.1f};"
          f" Eve sigma = {sE:.4f}, (0.26 - 0.13)/sigma = {(PE - ALARM) / sE:.1f}")
    print(f"        false alarm P(p̂ > 13% | 2%) = {tail_above(n, '0.02', '0.13'):.3g},"
          f" missed Eve P(p̂ ≤ 13% | 26%) = {tail_at_or_below(n, '0.26', '0.13'):.3g}")
print(f"n = 50, alarm 5%: false alarm = {tail_above(50, '0.02', '0.05'):.3f}, missed Eve = {tail_at_or_below(50, '0.26', '0.05'):.2g}")
# 예제 2를 page와 같은 꼴로: 거리 = σ 몇 개 (거리 ÷ σ = 개수) / example 2 in the page's form: distance = how many σ (distance ÷ σ = count)
for n in (1000, 50):
    s0, sE = sqrt(P0 * (1 - P0) / n), sqrt(PE * (1 - PE) / n)
    print(f"example 2, n = {n}: sigma = {s0:.4f} -> 0.13 - 0.02 = 0.11 = {0.11 / s0:.1f} sigma;  sigma_E = {sE:.4f} -> 0.26 - 0.13 = 0.13 = {0.13 / sE:.1f} sigma_E")
print(f"example 1: 2.0% +/- 0.44% is +/-1 sigma (68%); 95%: +/- {1.96 * sqrt(0.02 * 0.98 / 1000) * 100:.2f}% -> {2 - 1.96 * sqrt(0.02 * 0.98 / 1000) * 100:.1f}% to {2 + 1.96 * sqrt(0.02 * 0.98 / 1000) * 100:.1f}%")
print(f"example 1: 20/1000 = {20 / 1000:.3f} +/- {sqrt(0.02 * 0.98 / 1000):.4f}; n = 50: +/- {sqrt(0.02 * 0.98 / 50):.4f}; sqrt(20) = {sqrt(20):.2f}")

# 3–5절의 숫자 / numbers of §3–§5
# 3절: E를 보내고 Bob의 마지막 key bit가 틀림 / §3: sending E with Bob's last key bit wrong
m, kA = 0b01000101, 0b10110010
kB = kA ^ 1
c = m ^ kA
print(f"§3: c = {c:08b}, Bob reads {c ^ kB:08b} = {chr(c ^ kB)}; 1 - 0.98^8 = {1 - 0.98 ** 8:.4f}, 8p = {8 * 0.02:.2f}")
# 4절: 짝 parity / §4: pair parities
for p in (0.02,):
    d = 2 * p * (1 - p); pa = p * p / (p * p + (1 - p) ** 2)
    print(f"§4: p = {p}: d = {d:.4f}, p_after = {pa:.6f} ({pa * 100:.3f}%), lowered {p / pa:.0f}x")
d = 0.30; p = (1 - sqrt(1 - 2 * d)) / 2; pa = p * p / (p * p + (1 - p) ** 2)
print(f"§4: d = 0.30: p = {p:.4f} (d/2 = {d / 2}), p_after = {pa:.4f}")
# 5절: 두 번 쓴 key byte / §5: one key byte used twice
T, N, k = ord("T"), ord("N"), 0x5A
print(f"§5: T={T:08b} {T:02X}, N={N:08b} {N:02X}, k={k:08b}; c1={T ^ k:08b} {T ^ k:02X}, c2={N ^ k:08b} {N ^ k:02X}, c1^c2={(T ^ k) ^ (N ^ k):02X} = T^N {T ^ N:02X}")

# 예제 3: n = 50, 경보 13%의 잘못된 경보를 항별로 / example 3: the n = 50 false alarm at 13%, term by term
from math import erfc
t = [comb(50, k) * 0.02 ** k * 0.98 ** (50 - k) for k in range(51)]
print(f"example 3: k >= 7 (6/50 = 12%, 7/50 = 14%); C(50,7) = {comb(50, 7):,}, 0.02^7 = {0.02 ** 7:.3g}, 0.98^43 = {0.98 ** 43:.3f}")
print(f"           P(7) = {t[7]:.3g}, P(8) = {t[8]:.2g}, P(9) = {t[9]:.2g}; P(k >= 7) = {sum(t[7:]):.3g} (1 in {1 / sum(t[7:]):,.0f})")
z = 0.11 / sqrt(0.02 * 0.98 / 50)
print(f"           normal tail at {z:.2f} sigma = {0.5 * erfc(z / sqrt(2)):.3g} -> binomial / normal = {sum(t[7:]) / (0.5 * erfc(z / sqrt(2))):,.0f}x; np = {50 * 0.02:.0f}")
