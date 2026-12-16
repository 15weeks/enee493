# 4장 새 이론 절 (돌리고-작용하고-되돌리기, Jones → Stokes, 부분 polarization)과 고친 곳의 숫자를 다시 계산한다
# Recompute the numbers of the new theory sections of chapter 4 (rotate-act-rotate back, Jones → Stokes,
# partially polarized light) and of the corrected lines (§8 polarimeter sign, §11 Pauli form)
# 근거 / source: 2026/1-3 Polarimeter/Essential/Lab 1.3- Polarization of light-V2.pptx slides 9–25
# page 약속 / page convention: R = (1, −i)/√2, S1 = |a|² − |b|², S2 = 2Re(a*b), S3 = 2Im(a b*) (ch04.js 4번째 줄 / line 4)
# 실행 / run: python3 tools/ch04_theory_numbers.py
import numpy as np

c, s = np.cos, np.sin
deg = np.pi / 180
out = []


def P(k, v):
    # 결과 한 줄 저장 / store one result line
    out.append((k, v))


def R(t):
    # slide 11의 회전 matrix: 실험실 성분 → 소자 축 성분
    # Rotation matrix of slide 11: lab components → element-axis components
    return np.array([[c(t), s(t)], [-s(t), c(t)]])


PH = np.array([[1, 0], [0, 0]])


def Pol(t):
    # slide 12: P_θ = R(−θ) P_H R(θ)
    # Slide 12: P_θ = R(−θ) P_H R(θ)
    return R(-t) @ PH @ R(t)


def W0(G):
    # slide 15: 소자 축에서의 waveplate (공통 phase 뺌)
    # Slide 15: the waveplate in its own axes (common phase dropped)
    return np.diag([np.exp(-1j * G / 2), np.exp(1j * G / 2)])


def Wpage(G, t):
    # page 3절의 W(Γ, θ) / page §3 W(Γ, θ)
    return c(G / 2) * np.eye(2) - 1j * s(G / 2) * np.array([[c(2 * t), s(2 * t)], [s(2 * t), -c(2 * t)]])


def stokes(v):
    # page 약속의 Stokes (S0, S1, S2, S3)
    # Stokes in the page convention
    a, b = v
    return np.array([abs(a) ** 2 + abs(b) ** 2, abs(a) ** 2 - abs(b) ** 2, 2 * np.real(np.conj(a) * b), 2 * np.imag(a * np.conj(b))])


H = np.array([1, 0], complex); V = np.array([0, 1], complex)
D = np.array([1, 1], complex) / np.sqrt(2); A = np.array([1, -1], complex) / np.sqrt(2)
Rc = np.array([1, -1j]) / np.sqrt(2); Lc = np.array([1, 1j]) / np.sqrt(2)
pw = lambda v: float(np.real(np.vdot(v, v)))

# 1. 회전 matrix (slide 11) / rotation matrix
t30 = 30 * deg
P("R(30°)", np.round(R(t30), 4).tolist())
P("R R† = 1 (any θ)", all(np.allclose(R(t) @ R(t).T, np.eye(2)) for t in np.linspace(0, np.pi, 7)))
P("R(θ)^-1 = R(−θ)", all(np.allclose(np.linalg.inv(R(t)), R(-t)) for t in np.linspace(0, np.pi, 7)))

# 2. polarizer (slides 12–13)
P("P_30", np.round(Pol(t30), 4).tolist())
for ang in (0, 90, 45, -45):
    P(f"P_{ang}", np.round(Pol(ang * deg), 4).tolist())
P("page P_θ = [[cos²,sc],[sc,sin²]] equals R(−θ)P_H R(θ)", all(np.allclose(Pol(t), [[c(t) ** 2, s(t) * c(t)], [s(t) * c(t), s(t) ** 2]]) for t in np.linspace(0, np.pi, 9)))
P("H through P_45 → (a', b')", np.round(Pol(45 * deg) @ H, 4).tolist())
P("  power |a'|²+|b'|²", pw(Pol(45 * deg) @ H))
P("D through P_-45 →", np.round(Pol(-45 * deg) @ D, 4).tolist())
# 그림 기본값: H, polarizer 30° / figure default: H, polarizer at 30°
Jp = R(t30) @ H
P("step 2  J' = R(30°)H", np.round(Jp, 4).tolist())
Jpp = PH @ Jp
P("step 3  J'' = P_H J'", np.round(Jpp, 4).tolist())
Jo = R(-t30) @ Jpp
P("step 4  J_out = R(−30°)J''", np.round(Jo, 4).tolist())
P("  T = |J_out|² (= cos²30°)", (pw(Jo), c(t30) ** 2))
# 원 편광은 어떤 polarizer에서나 ½ / circular light passes half at every polarizer angle
P("R through P_θ, θ = 0, 30, 45, 77, 120°", [round(pw(Pol(a * deg) @ Rc), 4) for a in (0, 30, 45, 77, 120)])
P("T = |a cosθ + b sinθ|² for R at 30°", abs(Rc[0] * c(t30) + Rc[1] * s(t30)) ** 2)

# 3. waveplate (slides 14–16)
P("W(Γ,θ) page == R(−θ) W0 R(θ)", all(np.allclose(R(-t) @ W0(G) @ R(t), Wpage(G, t)) for t in np.linspace(0, np.pi, 9) for G in (np.pi / 2, np.pi, 1.0)))
P("R(−θ) σz R(θ) = [[cos2θ, sin2θ],[sin2θ, −cos2θ]]", all(np.allclose(R(-t) @ np.diag([1, -1]) @ R(t), [[c(2 * t), s(2 * t)], [s(2 * t), -c(2 * t)]]) for t in np.linspace(0, np.pi, 9)))
# diag(e^{ik_f L}, e^{ik_s L}) = e^{iΦ} diag(e^{−iΓ/2}, e^{iΓ/2}),  Φ = (k_s+k_f)L/2, Γ = (k_s−k_f)L
kf, ks, L = 1.3, 2.1, 0.7
G = (ks - kf) * L; Ph = (ks + kf) * L / 2
P("diag(e^{ik_f L}, e^{ik_s L}) = e^{iΦ} W0(Γ)", np.allclose(np.diag([np.exp(1j * kf * L), np.exp(1j * ks * L)]), np.exp(1j * Ph) * W0(G)))
P("W(π/2,45°) H (= R)", np.round(Wpage(np.pi / 2, 45 * deg) @ H, 4).tolist())
P("W(π/2,30°) H", np.round(Wpage(np.pi / 2, t30) @ H, 4).tolist())
P("  power after a waveplate", pw(Wpage(np.pi / 2, t30) @ H))
# 설계 wavelength가 532 nm인 λ/4 판 (Δn L = λ/4 = 133 nm, Δn의 dispersion은 무시)
# A λ/4 plate designed for 532 nm (Δn L = λ/4 = 133 nm; dispersion of Δn ignored)
P("Δn L of a λ/4 plate at 532 nm (nm)", 532 / 4)
for lam in (405, 532, 633, 810):
    P(f"  Γ at {lam} nm (deg)", 90 * 532 / lam)

# 4. Jones → Stokes (slides 23–25)
psi, phi = 30 * deg, 60 * deg
J = np.array([c(psi), np.exp(1j * phi) * s(psi)])
a, b = J
I = dict(H=abs(a) ** 2, V=abs(b) ** 2, D=abs(a + b) ** 2 / 2, A=abs(a - b) ** 2 / 2, R=abs(a + 1j * b) ** 2 / 2, L=abs(a - 1j * b) ** 2 / 2)
P("example J = (cos30°, e^{i60°} sin30°)", np.round(J, 4).tolist())
P("analyzer powers I_H, I_V, I_D, I_A, I_R, I_L", {k: round(v, 4) for k, v in I.items()})
P("projections: I_R = |<R|J>|², <R| = (1, i)/√2", round(abs(np.vdot(Rc, J)) ** 2, 4))
P("S1, S2, S3 from differences", (round(I["H"] - I["V"], 4), round(I["D"] - I["A"], 4), round(I["R"] - I["L"], 4)))
P("S from formulas |a|²−|b|², 2Re(a*b), 2Im(ab*)", np.round(stokes(J)[1:], 4).tolist())
P("(cos2ψ, sin2ψ cosφ, −sin2ψ sinφ)", np.round([c(2 * psi), s(2 * psi) * c(phi), -s(2 * psi) * s(phi)], 4).tolist())
P("slide formula 2Im(a*b) gives the opposite S3", round(2 * np.imag(np.conj(a) * b), 4))
# 선형 θ → 적도 위 2θ / linear θ → 2θ on the equator
for th in (0, 22.5, 45, 67.5, 90, 135):
    P(f"linear {th}° → s", np.round(stokes(np.array([c(th * deg), s(th * deg)]))[1:], 4).tolist())
# 겹침 확률 = (1 + s1·s2)/2 (Malus를 구 위에서) / overlap probability = (1 + s1·s2)/2 (Malus on the sphere)
rng = np.random.default_rng(4)
ok = True
for _ in range(200):
    u = rng.normal(size=2) + 1j * rng.normal(size=2); u /= np.linalg.norm(u)
    v = rng.normal(size=2) + 1j * rng.normal(size=2); v /= np.linalg.norm(v)
    ok &= np.isclose(abs(np.vdot(u, v)) ** 2, (1 + stokes(u)[1:] @ stokes(v)[1:]) / 2)
P("|<J1|J2>|² = (1 + s1·s2)/2 for 200 random pairs", bool(ok))
P("Malus: cos²30° vs (1 + cos60°)/2", (c(t30) ** 2, (1 + c(60 * deg)) / 2))

# 5. Pauli form (slide 25) — 11절 고친 줄 / the corrected line of §11
sx = np.array([[0, 1], [1, 0]]); sy = np.array([[0, -1j], [1j, 0]]); sz = np.diag([1, -1])
ev = lambda v, M: float(np.real(np.vdot(v, M @ v)))
P("<σz>, <σx>, <σy> for the example J", (round(ev(J, sz), 4), round(ev(J, sx), 4), round(ev(J, sy), 4)))
P("<σy> = 2Im(a*b) = −S3", (round(2 * np.imag(np.conj(a) * b), 4), round(-stokes(J)[3], 4)))
P("R: <σy> and S3", (ev(Rc, sy), stokes(Rc)[3]))
P("L: <σy> and S3", (ev(Lc, sy), stokes(Lc)[3]))
P("R: P(R) − P(L)", round(abs(np.vdot(Rc, Rc)) ** 2 - abs(np.vdot(Lc, Rc)) ** 2, 4))

# 6. polarimeter 신호의 S3 부호 (8절) / sign of S3 in the polarimeter signal (§8)
def I_pol(v, t):
    # 돌아가는 λ/4 (빠른 축 θ) 뒤에 x polarizer / spinning λ/4 at θ, then an x polarizer
    o = PH @ Wpage(np.pi / 2, t) @ v
    return pw(o)


for name, v in (("H", H), ("D", D), ("R", Rc), ("ellipse ψ=30°, φ=−45° (§8 figure)", np.array([c(30 * deg), np.exp(-45j * deg) * s(30 * deg)])), ("example J", J)):
    S0, S1, S2, S3 = stokes(v)
    res = []
    for sg in (+1, -1):
        res.append(all(np.isclose(I_pol(v, t), 0.5 * (S0 + S1 / 2 + S1 / 2 * c(4 * t) + S2 / 2 * s(4 * t) + sg * S3 * s(2 * t))) for t in np.linspace(0, np.pi, 19)))
    P(f"polarimeter I(θ) for {name}: '+S3' {res[0]}, '−S3' {res[1]}", None)
P("§8 elliptical input Stokes", np.round(stokes(np.array([c(30 * deg), np.exp(-45j * deg) * s(30 * deg)]))[1:], 4).tolist())

# 7. 부분 polarization (slides 20, 21, 23) / partially polarized light
Sh = np.array([1, 1, 0, 0.]); Sv = np.array([1, -1, 0, 0.]); Sun = np.array([1, 0, 0, 0.])
P("H + V incoherent (powers add), per unit power", (Sh + Sv) / 2)
P("H + V coherent in phase: Jones (1,1)/√2 = D → s", stokes(D)[1:])
for p in (0.1, 0.2, 0.3):
    S = p * Sh + (1 - p) * Sun
    P(f"{round(100 * p)}% H + {round(100 * (1 - p))}% unpolarized: S, DOP", (S.tolist(), np.linalg.norm(S[1:]) / S[0]))
# H + V에 상대 phase가 ±Δ 안에서 고르게 흔들릴 때 / H + V with a relative phase spread evenly over ±Δ
for dd in (0, 30, 60, 90, 120, 180):
    x = dd * deg
    th = 1.0 if x == 0 else np.sin(x) / x
    ph = np.linspace(-x, x, 20001)
    sv = np.array([stokes(np.array([1, np.exp(1j * q)]) / np.sqrt(2)) for q in ph[::20]])
    P(f"phase spread ±{dd}°: DOP = sinΔ/Δ", (round(th, 4), np.round(sv[:, 1:].mean(axis=0), 3).tolist()))
# 빛의 한 주기 (532 nm) / one optical cycle at 532 nm
P("optical period at 532 nm (fs)", round(532e-9 / 2.99792458e8 * 1e15, 2))
P("one (1, e^{iφ})/√2 → s = (0, cosφ, −sinφ) at φ = 60°", np.round(stokes(np.array([1, np.exp(1j * 60 * deg)]) / np.sqrt(2))[1:], 4).tolist())
# Monte Carlo: 20% H + 80% 무작위 점 / 20% H + 80% random points
rng = np.random.default_rng(7)
n = 4000
z = 2 * rng.random(n) - 1; az = 2 * np.pi * rng.random(n)
rnd = np.stack([np.sqrt(1 - z * z) * np.cos(az), np.sqrt(1 - z * z) * np.sin(az), z], 1)
pick = rng.random(n) < 0.2
pts = np.where(pick[:, None], np.array([1, 0, 0.]), rnd)
P("Monte Carlo 4000 waves, 20% H: mean s, |mean|", (np.round(pts.mean(0), 3).tolist(), round(float(np.linalg.norm(pts.mean(0))), 3)))


# 8. fidelity (11절, 2026-12-16): F = |⟨φ|ψ⟩|², ⟨φ| = 원하는 상태를 conjugate한 행 (np.vdot가 첫 인수를 conjugate)
# Fidelity (§11, 2026-12-16): F = |⟨φ|ψ⟩|², ⟨φ| = the wanted state as a conjugated row (np.vdot conjugates its first argument)
fid = lambda want, made: abs(np.vdot(want, made)) ** 2
nocj = lambda want, made: complex(np.dot(want, made))            # conjugate를 빼먹은 잘못된 곱 / the wrong product without the conjugate
P("⟨D|H⟩, F(D, H)", (round(complex(np.vdot(D, H)).real, 4), round(fid(D, H), 4)))
P("⟨R|D⟩ = (1+i)/2, F(R, D)", (np.round(complex(np.vdot(Rc, D)), 4), round(fid(Rc, D), 4)))
P("no conjugate: R·D = (1−i)/2, |.|²", (np.round(nocj(Rc, D), 4), round(abs(nocj(Rc, D)) ** 2, 4)))
P("⟨R|R⟩, F(R, R)", (np.round(complex(np.vdot(Rc, Rc)), 4), round(fid(Rc, Rc), 4)))
P("no conjugate: R·R = ½(1 + (−i)(−i)), |.|²", (np.round(nocj(Rc, Rc), 4), round(abs(nocj(Rc, Rc)) ** 2, 4)))
P("§15 Q8: F(R, L), no-conjugate F(R, L); F(D, L), no-conjugate F(D, L)", (round(fid(Rc, Lc), 4), round(abs(nocj(Rc, Lc)) ** 2, 4), round(fid(D, Lc), 4), round(abs(nocj(D, Lc)) ** 2, 4)))
# 구 위: F = (1 + s_φ·s_ψ)/2 / on the sphere
ok = True
rng8 = np.random.default_rng(11)
for _ in range(200):
    u = rng8.normal(size=2) + 1j * rng8.normal(size=2); u /= np.linalg.norm(u)
    w = rng8.normal(size=2) + 1j * rng8.normal(size=2); w /= np.linalg.norm(w)
    ok &= bool(np.isclose(fid(u, w), (1 + stokes(u)[1:] @ stokes(w)[1:]) / 2))
P("F = (1 + s_phi·s_psi)/2 for 200 random pairs", ok)

# 9. 5절 8자 경로: H 뒤 λ/4를 θ로 → s = (cos²2θ, cos2θ sin2θ, sin2θ) / §5 figure eight: H through a λ/4 at θ
ok = True
for t in np.linspace(0, np.pi, 37):
    ok &= bool(np.allclose(stokes(Wpage(np.pi / 2, t) @ H)[1:], [c(2 * t) ** 2, c(2 * t) * s(2 * t), s(2 * t)]))
P("§5 path of H through a turning λ/4 = (cos²2θ, cos2θ sin2θ, sin2θ)", ok)
P("§5 path at θ = 0, 45, 90, 135°", [np.round(stokes(Wpage(np.pi / 2, t * deg) @ H)[1:], 3).tolist() for t in (0, 45, 90, 135)])

# 10. 실험 절 정리 (2026-12-16 오후): 8절 화면 각도, 15절 질문 1, 2 (교과서 숫자)
# Lab restructure (2026-12-16 afternoon): §8 screen angles, §15 questions 1 and 2 (textbook numbers)
psi, phi = 30 * deg, 60 * deg
J6 = np.array([c(psi), s(psi) * np.exp(1j * phi)])
s6 = stokes(J6)[1:]
alpha = 0.5 * np.degrees(np.arctan2(s6[1], s6[0])); chi = 0.5 * np.degrees(np.arcsin(s6[2] / np.linalg.norm(s6)))
P("§8 §6 state: s, 2α, α, 2χ, χ (deg), tan|χ|", (np.round(s6, 3).tolist(), round(2 * alpha, 1), round(alpha, 1), round(2 * chi, 1), round(chi, 1), round(np.tan(abs(chi) * deg), 3)))
# 타원 축 비를 직접: 시간에 따른 field 끝의 가장 긴/짧은 반지름 / axis ratio directly from the field tip over one period
tt = np.linspace(0, 2 * np.pi, 20001)
Ex, Ey = np.real(J6[0] * np.exp(-1j * tt)), np.real(J6[1] * np.exp(-1j * tt))
r = np.hypot(Ex, Ey); k = np.argmax(r)
P("§8 field tip: long-axis tilt (deg), short/long", (round(float(np.degrees(np.arctan2(Ey[k], Ex[k])) % 180), 1), round(float(r.min() / r.max()), 3)))
P("§8 R: χ (deg)", round(0.5 * np.degrees(np.arcsin(stokes(Rc)[3])), 1))
# 질문 1: 25% D + 75% unpolarized / Q1
S_q1 = 0.25 * np.array([1, 0, 1, 0]) + 0.75 * np.array([1, 0, 0, 0])
P("§15 Q1: 25% D + 75% unpolarized: S, DOP", (S_q1.tolist(), float(np.linalg.norm(S_q1[1:]) / S_q1[0])))
# 질문 2: J = (cos20°, i sin20°) / Q2
Jq = np.array([c(20 * deg), 1j * s(20 * deg)])
P("§15 Q2: s of (cos20, i sin20)", np.round(stokes(Jq)[1:], 3).tolist())
for th in (0, 90):
    o = Wpage(np.pi / 2, th * deg) @ Jq
    o = o * np.exp(-1j * np.angle(o[0]))
    P(f"§15 Q2: after λ/4 fast axis {th}°: Jones (global phase removed), s, linear angle (deg)", (np.round(o, 3).tolist(), np.round(stokes(o)[1:], 3).tolist(), round(float(np.degrees(np.arctan2(np.real(o[1]), np.real(o[0])))), 1)))

for k, v in out:
    print(f"{k}: {v}" if v is not None else k)
