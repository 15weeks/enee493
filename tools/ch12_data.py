# 12장 QKD - II: 2025-10-27 sample 결과 file로 post-processing 1–13단계를 다시 계산해 확인하고 assets/data/ch12_data.js를 만든다
# Chapter 12 QKD - II: recompute post-processing steps 1–13 from the 2025-10-27 sample result files, check them, and write assets/data/ch12_data.js
# 실행 / run: python3 tools/ch12_data.py
import csv, json, math, pathlib
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
Q = ROOT.parents[2] / "UMD/ENEE493 - Quantum/2026/3-1,2 QKD/Module 3 QKD"
R = Q / "Sample results"
col = lambda f, k=0: np.array([int(float(r[k])) for r in list(csv.reader(open(R / f)))[1:]])

# Alice의 pattern과 Bob의 검출 / Alice's pattern and Bob's detections
rows = list(csv.reader(open(Q / "Alice Post Processing/512bitrandom.csv")))[1:]
seed = np.array([{17: 1, 18: 2, 20: 3, 24: 4}[int(r[1])] for i, r in enumerate(rows) if i % 2 == 0])
clk, bob = col("BobDetections.csv", 0), col("BobDetections.csv", 1)
alice = seed[clk % 512]

print("=== Step 2–4: sifting ===")
same = (alice - 1) // 2 == (bob - 1) // 2
keeper = col("ClockKeeper.csv")
print(f"ClockKeeper.csv {len(keeper)} clocks; equals my same-basis clocks: {np.array_equal(keeper, clk[same])}")
ak, bk = col("AliceKey.csv"), col("BobKey.csv")
bit = lambda p: np.isin(p, [1, 3]).astype(int)          # H, D → 1 (BobExtractKey.py)
print(f"AliceKey == my Alice bits: {np.array_equal(ak, bit(alice[same]))}; BobKey == my Bob bits: {np.array_equal(bk, bit(bob[same]))}")

print("\n=== Step 5–6: BER 표본 / BER sample ===")
ber = col("AliceBERKey.csv")
amod, bmod = col("AliceKeyMod.csv"), col("BobKeyMod.csv")
print(f"AliceBERKey = first 1000: {np.array_equal(ber, ak[:1000])}; AliceKeyMod = rest: {np.array_equal(amod, ak[1000:])}; BobKeyMod = rest: {np.array_equal(bmod, bk[1000:])}")
e1000 = int(np.sum(ak[:1000] != bk[:1000])); emod = int(np.sum(amod != bmod))
print(f"first 1000: {e1000} errors → {e1000/1000:.3f}; remaining {len(amod)} bits: {emod} errors → {emod/len(amod):.4f}")
p = e1000 / 1000; print(f"σ = √(p(1−p)/1000) = {math.sqrt(p*(1-p)/1000):.4f}")
# Eve(25%)와 정상(1.8%)을 n bit로 구별하기 / bits needed to tell 1.8% from 13%
for n in (50, 100, 200, 1000):
    s = math.sqrt(0.018 * 0.982 / n); print(f"n = {n}: σ at 1.8% = {s:.4f} → 13% is {(0.13-0.018)/s:.1f} σ away")

print("\n=== Step 7–8: one-time pad (원래 key) / with the raw keys ===")
def to_bytes(bits):
    b = bits[: len(bits) // 8 * 8].reshape(-1, 8); return bytes(int("".join(map(str, r)), 2) for r in b)
m7 = "The woods are lovely dark and deep. But I have promisses to keep, and miles to go before I sleep."
ka, kb = to_bytes(amod), to_bytes(bmod)
c7 = bytes(x ^ y for x, y in zip(m7.encode(), ka))
enc = (R / "AliceEncrypted.bin").read_bytes()
print(f"my ciphertext == AliceEncrypted.bin: {c7 == enc}")
d7 = bytes(x ^ y for x, y in zip(enc, kb))
print("Bob reads:", repr(d7.decode("latin-1")))
bad = sum(a != b for a, b in zip(m7.encode(), d7)); n7 = len(m7)
pe = emod / len(amod)
print(f"wrong characters {bad} of {n7} = {bad/n7:.3f}; key bits used {8*n7}, wrong among them {int(np.sum(amod[:8*n7] != bmod[:8*n7]))}; predicted 1 − (1−p)^8 = {1-(1-pe)**8:.3f}")

print("\n=== Step 9–11: XOR 짝 오류 정정 / pairwise XOR error correction ===")
n2 = len(amod) // 2
xa = amod[0:2 * n2:2] ^ amod[1:2 * n2:2]; xb = bmod[0:2 * n2:2] ^ bmod[1:2 * n2:2]
print(f"AliceKeyXOR == my XOR: {np.array_equal(col('AliceKeyXOR.csv'), xa)} ({n2} pairs)")
agree = np.where(xa == xb)[0]
kx = col("KeeperXOR.csv"); print(f"KeeperXOR.csv {len(kx)}: equals my agreeing pair indices: {np.array_equal(kx, agree)}")
aec = np.ravel(np.c_[amod[2 * agree], amod[2 * agree + 1]]); bec = np.ravel(np.c_[bmod[2 * agree], bmod[2 * agree + 1]])
print(f"AliceKeyEC == mine: {np.array_equal(col('AliceKeyEC.csv'), aec)}; BobKeyEC == mine: {np.array_equal(col('BobKeyEC.csv'), bec)}")
ea = (amod[: 2 * n2] != bmod[: 2 * n2]).reshape(-1, 2).sum(1)
print(f"pairs with 0/1/2 errors: {np.sum(ea==0)}/{np.sum(ea==1)}/{np.sum(ea==2)}")
eec = int(np.sum(aec != bec)); print(f"errors left after correction: {eec} of {len(aec)} = {eec/len(aec):.5f}")
d = 1 - len(agree) / n2; pinv = (1 - math.sqrt(1 - 2 * d)) / 2
print(f"disagree fraction d = {d:.4f} → p = (1 − √(1−2d))/2 = {pinv:.4f}; linear estimate d/2 = {d/2:.4f}")
print(f"model: kept 1 − 2p(1−p) = {1-2*pe*(1-pe):.4f}, residual p²/(p²+(1−p)²) = {pe**2/(pe**2+(1-pe)**2):.5f}")

print("\n=== Step 12–13: 고친 key / corrected key ===")
m12 = "The woods are lovely, dark and deep. But I have promisses to keep, and miles to go before I sleep."
c12 = (R / "AliceEncryptedEC.bin").read_bytes()
print(f"my EC ciphertext == AliceEncryptedEC.bin: {bytes(x ^ y for x, y in zip(m12.encode(), to_bytes(aec))) == c12}")
print("Bob reads:", repr(bytes(x ^ y for x, y in zip(c12, to_bytes(bec))).decode("latin-1")))
same_prefix = next(i for i, (x, y) in enumerate(zip(enc, c12)) if x != y)
print(f"key reuse: the two ciphertexts share their first {same_prefix} bytes ({enc[:same_prefix]!r}); key bytes equal for {next(i for i,(x,y) in enumerate(zip(ka, to_bytes(aec))) if x!=y)} bytes")

print("\n=== 다른 run: XOR 수에서 p 되찾기 / other runs: p from the XOR counts ===")
runs = [  # 이름, clock, 단일, keeper, 처음 1000 BER, XOR 짝, 같은 XOR, 새 key / name, clocks, singles, keepers, BER1000, pairs, common, new key
    ["2025-10-27", 135245, 35505, 17941, 0.018, 8470, 8159, 16318],
    ["2025-09-22", 128565, 29163, 14427, 0.034, 6713, 6267, 12534],
    ["Fall 2025 run 1", 107270, 34771, 17805, 0.009, 8402, 8212, 16424],
    ["Fall 2025 run 2", 127287, 41196, 20981, 0.013, 9990, 9762, 19524],
    ["Fall 2025 polarizer", 123176, 12810, 6366, 0.47, 2683, 1361, 2722],
    ["Fall 2025 run 5", 126504, 40934, 20735, 0.009, 9867, 9733, 19466]]
h = lambda q: 0 if q <= 0 or q >= 1 else -q * math.log2(q) - (1 - q) * math.log2(1 - q)
for r in runs:
    dd = 1 - r[6] / r[5]; pp = (1 - math.sqrt(max(0, 1 - 2 * dd))) / 2
    print(f"{r[0]}: sifted {r[3]/r[2]:.3f}, BER1000 {r[4]}, d {dd:.4f} → p {pp:.4f}, residual {pp**2/(pp**2+(1-pp)**2):.5f}, 1−2h(p) {max(0, 1-2*h(pp)):.3f}")

# 2025-09-22 예: 같은 메시지를 원래 key와 고친 key로 암호화한 출력 (docx에 인쇄된 bytes)
# 2025-09-22 example: the same message encrypted with the raw and the corrected key (bytes printed in the docx)
import ast, re, subprocess
doc = subprocess.run(["textutil", "-convert", "txt", "-stdout", str(Q.parent / "Example of QKD post processing output.docx")], capture_output=True, text=True).stdout
cs = [ast.literal_eval(x) for x in re.findall(r"Encrypted message \(bytes\): (b'.*')", doc)]
m09 = "Now is the time for all good men to come to the aid of their country."
print(f"2025-09-22: {len(cs)} ciphertexts, lengths {[len(c) for c in cs]}, message {len(m09)} chars; shared first bytes: {next(i for i,(x,y) in enumerate(zip(*cs)) if x!=y)}")

out = {"amod": "".join(map(str, amod)), "bmod": "".join(map(str, bmod)), "e1000": e1000, "emod": emod, "eec": eec, "pairs": [int(np.sum(ea == k)) for k in (0, 1, 2)],
       "det": [[int(c), int(a), int(b)] for c, a, b in zip(clk[:400], alice[:400], bob[:400])], "m7": m7, "m12": m12,
       "c7": enc.hex(), "c12": c12.hex(), "m09": m09, "c09": [c.hex() for c in cs], "runs": runs}
js = ("/* 12장 실제 data: tools/ch12_data.py가 만든다. 손으로 고치지 않는다\n   Chapter 12 real data: made by tools/ch12_data.py. Do not edit by hand */\n"
      "const CH12_DATA = " + json.dumps(out, separators=(",", ":")) + ";\n")
(ROOT / "assets/data/ch12_data.js").write_text(js, encoding="utf-8")
print(f"\nwrote assets/data/ch12_data.js ({len(js)/1024:.1f} kB)")
