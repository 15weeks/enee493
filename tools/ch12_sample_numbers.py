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
print(f"example 1: 20/1000 = {20 / 1000:.3f} +/- {sqrt(0.02 * 0.98 / 1000):.4f}; n = 50: +/- {sqrt(0.02 * 0.98 / 50):.4f}; sqrt(20) = {sqrt(20):.2f}")
