# 11장 QKD - I: 2025-10-27 sample 결과(BobDetections.csv, 512bitrandom.csv)로 BB84 숫자를 확인하고 assets/data/ch11_data.js를 만든다
# Chapter 11 QKD - I: check BB84 numbers with the 2025-10-27 sample results (BobDetections.csv, 512bitrandom.csv) and write assets/data/ch11_data.js
# 실행 / run: python3 tools/ch11_data.py
import csv, json, math, pathlib
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
Q = ROOT.parents[2] / "UMD/ENEE493 - Quantum/2026/3-1,2 QKD/Module 3 QKD"
POL = {1: "H", 2: "V", 3: "D", 4: "A"}

# Alice의 512 pattern: 짝수 줄 값 17/18/20/24 → H/V/D/A (Step3_AliceBasisCompare.py와 같다)
# Alice's 512 pattern: even rows 17/18/20/24 → H/V/D/A (same as Step3_AliceBasisCompare.py)
rows = list(csv.reader(open(Q / "Alice Post Processing/512bitrandom.csv")))[1:]
code = {17: 1, 18: 2, 20: 3, 24: 4}
seed = np.array([code[int(r[1])] for i, r in enumerate(rows) if i % 2 == 0])
print(f"seed length {len(seed)}; H {np.sum(seed==1)}, V {np.sum(seed==2)}, D {np.sum(seed==3)}, A {np.sum(seed==4)}")

det = np.array([[int(a), int(b)] for a, b in list(csv.reader(open(Q / "Sample results/BobDetections.csv")))[1:]])
clk, bob = det[:, 0], det[:, 1]
alice = seed[clk % 512]
print(f"detections {len(det)}; per detector H {np.sum(bob==1)}, V {np.sum(bob==2)}, D {np.sum(bob==3)}, A {np.sum(bob==4)}")

# 보낸 편광 × 잰 편광 / sent × detected
M = np.zeros((4, 4), int)
for a, b in zip(alice, bob): M[a - 1, b - 1] += 1
print("confusion (rows sent H V D A, cols detected H V D A):"); print(M)
same = (alice - 1) // 2 == (bob - 1) // 2
print(f"basis match {same.sum()} of {len(det)} = {same.mean():.3f}")
abit = np.isin(alice, [1, 3]).astype(int); bbit = np.isin(bob, [1, 3]).astype(int)
err = (abit != bbit) & same
print(f"sifted {same.sum()}, errors {err.sum()}, QBER (all sifted) = {err.sum()/same.sum():.4f}")
for basis, nm in ((0, "H/V"), (1, "D/A")):
    m = same & ((alice - 1) // 2 == basis)
    print(f"  {nm}: sifted {m.sum()}, errors {(err & m).sum()}, QBER {(err & m).sum()/m.sum():.4f}")
for p in (1, 2, 3, 4):
    m = same & (alice == p)
    print(f"  sent {POL[p]}: QBER {(err & m).sum()/m.sum():.4f}")
# 파일과 맞는지 / check against the course files
ak = np.array([int(r[0]) for r in list(csv.reader(open(Q / "Sample results/AliceKey.csv")))[1:]])
bk = np.array([int(r[0]) for r in list(csv.reader(open(Q / "Sample results/BobKey.csv")))[1:]])
print(f"AliceKey.csv {len(ak)} bits, BobKey.csv {len(bk)} bits; my sifted Alice bits equal AliceKey: {np.array_equal(abit[same], ak)}")
n = min(len(ak), len(bk))
print(f"file QBER all {np.mean(ak[:n] != bk[:n]):.4f}; first 1000 {np.mean(ak[:1000] != bk[:1000]):.4f} (Step6 printed 0.018)")
# 1000 bit 표본의 통계 오차 / statistical error of a 1000-bit sample
p = 0.018
print(f"σ of a 1000-bit BER estimate at {p}: {math.sqrt(p*(1-p)/1000):.4f}")
# 블록마다 BER / BER per 1000-bit block
blocks = [np.mean(ak[i:i+1000] != bk[i:i+1000]) for i in range(0, n - 999, 1000)]
print(f"BER per 1000-bit block: min {min(blocks):.3f}, max {max(blocks):.3f}, mean {np.mean(blocks):.4f}, sd {np.std(blocks):.4f}")

print("\n=== Poisson 확인 (Step1 출력) / Poisson check from the Step1 printouts ===")
runs = [("2025-10-27", 135245, 89043, 35505, 10697), ("2025-09-22", 128565, 91963, 29163, 7439),
        ("Fall 2025 run 1", 107270, 38052, 34771, 34447), ("Fall 2025 polarizer", 123176, 109439, 12810, 927)]
for nm, clocks, null, single, mult in runs:
    p0 = null / clocks; mu = -math.log(p0)
    print(f"{nm}: null {p0:.3f}, single {single/clocks:.3f}, multiple {mult/clocks:.3f} | μ = −ln P0 = {mu:.3f} → Poisson single {mu*math.exp(-mu):.3f}, ≥2 {1-math.exp(-mu)*(1+mu):.3f}")

print("\n=== Eve ===")
# 가로채 다시 보내기: 맞는 기저 ½ → 오류 0, 틀린 기저 ½ → Bob 오류 ½ → QBER 1/4 × (가로챈 비율)
# Intercept-resend: right basis ½ → no error; wrong basis ½ → Bob wrong ½ → QBER = 1/4 × fraction intercepted
for f in (0.25, 0.5, 1.0): print(f"intercept fraction {f}: QBER {f/4:.3f}")
# 편광자 Eve: 통과한 빛은 Bob의 구에서 고정된 점 e. ψ = e가 H-D-V-A 원에서 벗어난 위도
# Polarizer Eve: the light that passes is a fixed point e on Bob's sphere; ψ = latitude of e off the H-D-V-A circle
# QBER = Σ T_a (1 − a·e)/2 / Σ T_a,  T_a = (1 + a·e)/2  →  ½ − cos²ψ / 4 (α와 무관 / independent of α)
def pol_eve(alpha, psi):
    e = (math.cos(math.radians(psi)) * math.cos(math.radians(2 * alpha)), math.cos(math.radians(psi)) * math.sin(math.radians(2 * alpha)), math.sin(math.radians(psi)))
    w = er = 0.0
    for a in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0)):   # H, V, D, A
        ae = sum(x * y for x, y in zip(a, e)); T = (1 + ae) / 2; w += T; er += T * (1 - ae) / 2
    return er / w
for al, ps in ((0, 0), (30, 0), (0, 45), (30, 70), (0, 90)): print(f"polarizer α = {al}°, ψ = {ps}°: QBER {pol_eve(al, ps):.3f} (formula {0.5 - math.cos(math.radians(ps))**2/4:.3f})")
print(f"class polarizer run 47% → ψ = {math.degrees(math.acos(math.sqrt((0.5 - 0.47) * 4))):.1f}°")

out = {"seedCounts": [int(np.sum(seed == k)) for k in (1, 2, 3, 4)], "conf": M.tolist(), "det": [int(np.sum(bob == k)) for k in (1, 2, 3, 4)],
       "sifted": int(same.sum()), "errors": int(err.sum()), "qberAll": float(err.sum() / same.sum()), "blocks": [round(float(b), 4) for b in blocks],
       "runs": [[nm, c, n0, s, m] for nm, c, n0, s, m in runs]}
js = ("/* 11장 실제 data: tools/ch11_data.py가 만든다. 손으로 고치지 않는다\n   Chapter 11 real data: made by tools/ch11_data.py. Do not edit by hand */\n"
      "const CH11_DATA = " + json.dumps(out, separators=(",", ":")) + ";\n")
(ROOT / "assets/data/ch11_data.js").write_text(js, encoding="utf-8")
print(f"wrote assets/data/ch11_data.js ({len(js)/1024:.1f} kB)")
