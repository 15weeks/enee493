# 작은 MAT v5 reader (숫자 행렬만) / minimal MAT v5 reader (numeric matrices only)
import struct, zlib, sys
import numpy as np
TYPES = {1: 'i1', 2: 'u1', 3: 'i2', 4: 'u2', 5: 'i4', 6: 'u4', 7: 'f4', 9: 'f8', 12: 'i8', 13: 'u8'}
def elements(buf, e):
    i = 0
    while i + 8 <= len(buf):
        t, n = struct.unpack(e + 'II', buf[i:i + 8])
        if t >> 16:  # small data element
            n, t = t >> 16, t & 0xFFFF; yield t, buf[i + 4:i + 4 + n]; i += 8; continue
        yield t, buf[i + 8:i + 8 + n]; i += 8 + n + (0 if t == 15 else (8 - n % 8) % 8)  # 압축 요소는 채움 없음 / compressed elements are not padded
def matrix(b, e):
    parts = list(elements(b, e))
    dims = np.frombuffer(parts[1][1], dtype=e + 'i4'); name = parts[2][1].decode()
    if len(parts) < 4: return name, None
    t, d = parts[3]; arr = np.frombuffer(d, dtype=e + TYPES.get(t, 'f8')).astype(float)
    return name, arr.reshape(tuple(dims[::-1])).T if arr.size == np.prod(dims) else arr
def load(path):
    raw = open(path, 'rb').read(); e = '<' if raw[126:128] == b'IM' else '>'
    out = {}
    for t, d in elements(raw[128:], e):
        if t == 15: d = zlib.decompress(d); t, d = next(elements(d, e))
        if t == 14:
            nm, a = matrix(d, e); out[nm] = a
    return out
if __name__ == "__main__":
    for p in sys.argv[1:]:
        m = load(p)
        for k, v in m.items(): print(p.split('/')[-1], k, None if v is None else v.shape)
