/* 4장 Polarization 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 4 Polarization figures (shared by both languages). Load after assets/qlfig.js
   약속 / convention: H = (1, 0), V = (0, 1), D = (1, 1)/√2, A = (1, −1)/√2, R = (1, −i)/√2, L = (1, i)/√2
   Stokes: S1 = |a|² − |b|², S2 = 2 Re(a* b), S3 = 2 Im(a b*) → H = +S1, D = +S2, R = +S3 (북극 / north pole) */
"use strict";

/* 복소수 도구 / complex helpers: [re, im] */
const C = (re, im = 0) => [re, im];
const cadd = (p, q) => [p[0] + q[0], p[1] + q[1]];
const cmul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
const cabs2 = p => p[0] * p[0] + p[1] * p[1];
const cexp = t => [Math.cos(t), Math.sin(t)];
const R2 = Math.SQRT1_2;
const STATES = { H: [C(1), C(0)], V: [C(0), C(1)], D: [C(R2), C(R2)], A: [C(R2), C(-R2)], R: [C(R2), C(0, -R2)], L: [C(R2), C(0, R2)] };
/* Jones matrix × vector / Jones matrix times vector. M = [[m00, m01], [m10, m11]] */
const mv = (M, v) => [cadd(cmul(M[0][0], v[0]), cmul(M[0][1], v[1])), cadd(cmul(M[1][0], v[0]), cmul(M[1][1], v[1]))];
/* 빠른 축이 θ인 waveplate (phase 지연 Γ): W = cos(Γ/2) I − i sin(Γ/2) [[cos2θ, sin2θ], [sin2θ, −cos2θ]]
   Waveplate with fast axis at θ and retardance Γ */
function wp(G, th) {
  const c = Math.cos(G / 2), s = Math.sin(G / 2), c2 = Math.cos(2 * th), s2 = Math.sin(2 * th);
  return [[C(c, -s * c2), C(0, -s * s2)], [C(0, -s * s2), C(c, s * c2)]];
}
function stokes(v) {
  const [a, b] = v, S0 = cabs2(a) + cabs2(b);
  const ab = cmul([a[0], -a[1]], b); // a* b
  return [S0, (cabs2(a) - cabs2(b)) / S0, 2 * ab[0] / S0, -2 * ab[1] / S0];
}
/* 상태 이름 / name of a state */
function stateName(v) {
  const [, s1, s2, s3] = stokes(v), near = (x, y, z) => Math.hypot(s1 - x, s2 - y, s3 - z) < 0.06;
  if (near(1, 0, 0)) return "H"; if (near(-1, 0, 0)) return "V"; if (near(0, 1, 0)) return "D"; if (near(0, -1, 0)) return "A";
  if (near(0, 0, 1)) return "R"; if (near(0, 0, -1)) return "L";
  return Math.abs(s3) < 0.03 ? tr("선형", "linear") : tr("타원", "elliptical");
}
const fmtC = z => { const r = Math.abs(z[0]) < 5e-4 ? 0 : z[0], i = Math.abs(z[1]) < 5e-4 ? 0 : z[1]; if (!i) return r.toFixed(2); if (!r) return (i < 0 ? "−" : "") + Math.abs(i).toFixed(2) + "i"; return `${r.toFixed(2)}${i < 0 ? "−" : "+"}${Math.abs(i).toFixed(2)}i`; };
/* 전체 phase를 빼서 a를 실수로 / remove the global phase so that a is real */
function norm(v) { const ang = Math.atan2(v[0][1], v[0][0]), k = cexp(-ang); const out = [cmul(v[0], k), cmul(v[1], k)]; if (cabs2(v[0]) < 1e-9) { const a2 = Math.atan2(v[1][1], v[1][0]); return [C(0), cmul(v[1], cexp(-a2))]; } return out; }

/* polarization 타원 그리기 / draw a polarization ellipse */
function drawEllipse(ctx, c, cx, cy, r, v, t, label) {
  ctx.save(); ctx.strokeStyle = c.line; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); line(ctx, [[cx - r, cy], [cx + r, cy]], c.line, 1); line(ctx, [[cx, cy - r], [cx, cy + r]], c.line, 1); ctx.restore();
  const pts = []; for (let k = 0; k <= 120; k++) { const w = k / 120 * 2 * Math.PI, e = cexp(-w), x = cmul(v[0], e)[0], y = cmul(v[1], e)[0]; pts.push([cx + x * r * 0.95, cy - y * r * 0.95]); }
  line(ctx, pts, c.sig, 2.2);
  if (t !== undefined) { const e = cexp(-t), x = cmul(v[0], e)[0], y = cmul(v[1], e)[0]; arrow(ctx, cx, cy, cx + x * r * 0.95, cy - y * r * 0.95, c.miss, 2.2); }
  txt(ctx, "x (H)", cx + r - 2, cy + 14, { color: c.muted, size: 10, align: "right" }); txt(ctx, "y (V)", cx + 4, cy - r + 10, { color: c.muted, size: 10 });
  if (label) txt(ctx, label, cx, cy - r - 8, { color: c.ink, size: 12, w: "700", align: "center" });
}

/* ───────────── 1절: polarization 타원 / §1 polarization ellipse ───────────── */
(function () {
  const S = { psi: 0, phi: 0, t: 0 };
  const vec = () => [C(Math.cos(S.psi * Math.PI / 180)), cmul(C(Math.sin(S.psi * Math.PI / 180)), cexp(S.phi * Math.PI / 180))];
  const f = fig("cv1", w => (w >= 640 ? 270 : 470), (ctx, w, h, c) => {
    const wide = w >= 640, v = vec();
    const r = Math.min(wide ? h * 0.38 : 100, 110), cx = wide ? 20 + r : w / 2, cy = wide ? h / 2 + 8 : r + 26;
    drawEllipse(ctx, c, cx, cy, r, v, S.t, tr("electric field 끝이 그리는 모양", "path of the field tip"));
    const B = wide ? { l: cx + r + 60, t: 20, w: w - cx - r - 76, h: h - 50 } : { l: 40, t: cy + r + 30, w: w - 56, h: h - cy - r - 50 };
    const { X, Y } = axes(ctx, c, B, [0, 4 * Math.PI], [-1.1, 1.1], { xt: [[0, "0"], [2 * Math.PI, "T"], [4 * Math.PI, "2T"]], yt: [-1, 0, 1], xlabel: tr("시간", "time"), ylabel: "E" });
    const ex = [], ey = []; for (let k = 0; k <= 200; k++) { const w2 = k / 200 * 4 * Math.PI, e = cexp(-w2); ex.push([X(w2), Y(cmul(v[0], e)[0])]); ey.push([X(w2), Y(cmul(v[1], e)[0])]); }
    line(ctx, ex, c.sig, 2); line(ctx, ey, c.miss, 2, [5, 3]);
    const tt = S.t % (4 * Math.PI); line(ctx, [[X(tt), B.t], [X(tt), B.t + B.h]], c.line, 1, [3, 3]);
    txt(ctx, "E_x", X(0.3), B.t + 12, { color: c.sig, size: 11, w: "700" }); txt(ctx, "E_y", X(1.6), B.t + 12, { color: c.miss, size: 11, w: "700" });
  });
  const an = animate(f, dt => { S.t += dt * 2.5; });
  function upd() {
    const v = vec(), [, s1, s2, s3] = stokes(v);
    $("r1").textContent = `Jones = (${fmtC(v[0])}, ${fmtC(v[1])}) → ${tr("상태", "state")}: ${stateName(v)} · Stokes (S1, S2, S3) = (${s1.toFixed(2)}, ${s2.toFixed(2)}, ${s3.toFixed(2)})\n` +
      `${tr("x, y component의 phase difference", "phase between x and y")} φ = ${S.phi.toFixed(0)}°: ` + (Math.abs(Math.sin(S.phi * Math.PI / 180)) < 0.01 ? tr("0° 또는 180° → 선형", "0° or 180° → linear") : tr("그 밖 → 타원 (±90°이고 크기가 같으면 원)", "otherwise → elliptical (circular at ±90° with equal amplitudes)"));
    paint(f); an.kick();
  }
  function setRange(id, v) { const el = $(id); el.value = v; $(id.replace("i", "o")).textContent = v + "°"; }
  bindRange("i1psi", "o1psi", v => v.toFixed(0) + "°", v => { S.psi = v; upd(); });
  bindRange("i1phi", "o1phi", v => v.toFixed(0) + "°", v => { S.phi = v; upd(); });
  bindSeg("g1", k => { const P = { H: [0, 0], V: [90, 0], D: [45, 0], A: [45, 180], R: [45, -90], L: [45, 90] }[k]; S.psi = P[0]; S.phi = P[1]; setRange("i1psi", P[0]); setRange("i1phi", P[1]); upd(); });
  S.psi = +$("i1psi").value; S.phi = +$("i1phi").value; upd();
})();

/* ───────────── 2절: Malus 법칙과 세 polarizer / §2 Malus's law and three polarizers ───────────── */
(function () {
  const S = { th: 30, mid: false };
  const f = fig("cv2", w => (w >= 640 ? 260 : 420), (ctx, w, h, c) => {
    const wide = w >= 640, th = S.th * Math.PI / 180;
    const A = wide ? { x: 0, y: 0, w: w * 0.48, h } : { x: 0, y: 0, w, h: 190 };
    const B = wide ? { x: w * 0.48 + 16, y: 0, w: w * 0.52 - 16, h } : { x: 0, y: 202, w, h: h - 202 };
    // 막대 그림: H 빛 → polarizer(θ) → (V 분석기) / bar sketch: H light → polarizer (θ) → (V analyzer)
    const mid = A.y + A.h * 0.45, xs = S.mid ? [0.1, 0.38, 0.66, 0.92] : [0.1, 0.45, 0.85];
    const I1 = Math.cos(th) ** 2, I2 = S.mid ? I1 * Math.sin(th) ** 2 : I1;
    const lvls = S.mid ? [1, 1, I1, I2] : [1, 1, I1];
    for (let k = 0; k < xs.length - 1; k++) { ctx.save(); ctx.fillStyle = wlColor(532, 0.15 + 0.85 * lvls[k + 1]); ctx.fillRect(A.x + xs[k] * A.w, mid - 5, (xs[k + 1] - xs[k]) * A.w, 10); ctx.restore(); }
    const pol = (x, ang, lab) => { const X0 = A.x + x * A.w; ctx.save(); ctx.fillStyle = c.wash; ctx.strokeStyle = c.muted; ctx.beginPath(); ctx.ellipse(X0, mid, 12, 40, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); line(ctx, [[X0 - 26 * Math.cos(ang) * 0.4, mid + 34 * Math.sin(ang)], [X0 + 26 * Math.cos(ang) * 0.4, mid - 34 * Math.sin(ang)]], c.sig, 2.5); txt(ctx, lab, X0, mid + 56, { color: c.ink, size: 10.5, align: "center" }); };
    txt(ctx, tr("H 빛", "H light"), A.x + xs[0] * A.w, mid - 14, { color: c.ink, size: 11, w: "700", align: "center" });
    pol(xs[1], th, `${tr("polarizer", "polarizer")} ${S.th}°`);
    if (S.mid) pol(xs[2], Math.PI / 2, tr("V 분석기", "V analyzer"));
    txt(ctx, `${(lvls[lvls.length - 1] * 100).toFixed(0)}%`, A.x + A.w - 6, mid - 14, { color: c.ok, size: 13, w: "700", align: "right" });
    // 곡선 / curve
    const box = { l: B.x + 40, t: B.y + 20, w: B.w - 52, h: B.h - 56 };
    const { X, Y } = axes(ctx, c, box, [0, 180], [0, 1.05], { xt: [0, 45, 90, 135, 180].map(v => [v, v + "°"]), yt: [0, 0.25, 0.5, 0.75, 1], xlabel: tr("polarizer 각도 θ", "polarizer angle θ"), ylabel: tr("투과", "transmitted") });
    const p1 = [], p2 = []; for (let i = 0; i <= 180; i++) { const a = i * Math.PI / 180; p1.push([X(i), Y(Math.cos(a) ** 2)]); p2.push([X(i), Y(Math.cos(a) ** 2 * Math.sin(a) ** 2)]); }
    line(ctx, p1, S.mid ? c.line : c.sig, 2); if (S.mid) line(ctx, p2, c.ok, 2.4);
    dot(ctx, X(S.th), Y(lvls[lvls.length - 1]), 6, c.miss, c.ink);
  });
  function upd() {
    const th = S.th * Math.PI / 180, I1 = Math.cos(th) ** 2;
    $("r2").textContent = S.mid ? `H → ${S.th}° → V: cos²θ · sin²θ = ${(I1 * Math.sin(th) ** 2).toFixed(3)} (${tr("최대 1/4, θ = 45°", "max 1/4 at θ = 45°")}). ${tr("가운데 polarizer가 없으면 H → V는 0", "Without the middle polarizer, H → V gives 0")}`
      : `Malus: I/I₀ = cos²θ = ${I1.toFixed(3)} · ${tr("photon 하나가 통과할 확률도 같다", "the probability for one photon to pass is the same")}`;
    paint(f);
  }
  bindRange("i2th", "o2th", v => v.toFixed(0) + "°", v => { S.th = v; upd(); });
  $("b2mid").addEventListener("click", e => { S.mid = !S.mid; setPressed(e.currentTarget, S.mid); upd(); });
  S.th = +$("i2th").value; upd();
})();

/* ───────────── 3절: waveplate / §3 waveplates ───────────── */
(function () {
  const S = { G: Math.PI / 2, th: 45, inp: "H", t: 0 };
  const f = fig("cv3", w => (w >= 640 ? 250 : 470), (ctx, w, h, c) => {
    const wide = w >= 640, vin = STATES[S.inp], vout = mv(wp(S.G, S.th * Math.PI / 180), vin);
    const r = Math.min(wide ? h * 0.36 : 90, 100);
    const c1 = wide ? [w * 0.18, h / 2 + 6] : [w / 2, r + 26], c2 = wide ? [w * 0.82, h / 2 + 6] : [w / 2, h - r - 20];
    drawEllipse(ctx, c, c1[0], c1[1], r, vin, S.t, tr("입력 ", "input ") + S.inp);
    drawEllipse(ctx, c, c2[0], c2[1], r, vout, S.t, tr("출력 ", "output ") + stateName(vout));
    // waveplate 그림 / waveplate sketch
    const mx = wide ? w / 2 : w / 2, my = wide ? h / 2 : h / 2, wpw = 46, wph = 70, a = S.th * Math.PI / 180;
    ctx.save(); ctx.translate(mx, my); ctx.fillStyle = c.sigwash; ctx.strokeStyle = c.sig; ctx.lineWidth = 1.5; ctx.fillRect(-wpw / 2, -wph / 2, wpw, wph); ctx.strokeRect(-wpw / 2, -wph / 2, wpw, wph); ctx.restore();
    line(ctx, [[mx - 30 * Math.cos(a), my + 30 * Math.sin(a)], [mx + 30 * Math.cos(a), my - 30 * Math.sin(a)]], c.fa, 2.5);
    txt(ctx, (Math.abs(S.G - Math.PI / 2) < 1e-6 ? "λ/4" : Math.abs(S.G - Math.PI) < 1e-6 ? "λ/2" : "Γ") + ` @ ${S.th}°`, mx, my + wph / 2 + 16, { color: c.ink, size: 11.5, w: "700", align: "center" });
    txt(ctx, tr("빨강 = 빠른 축", "red = fast axis"), mx, my - wph / 2 - 8, { color: c.fa, size: 10.5, align: "center" });
    if (wide) { arrow(ctx, c1[0] + r + 8, my, mx - wpw / 2 - 6, my, c.muted, 1.4); arrow(ctx, mx + wpw / 2 + 6, my, c2[0] - r - 8, my, c.muted, 1.4); }
  });
  const an = animate(f, dt => { S.t += dt * 2.5; });
  function upd() {
    const W = wp(S.G, S.th * Math.PI / 180), vout = norm(mv(W, STATES[S.inp]));
    $("r3").textContent = `${tr("입력", "input")} ${S.inp} → ${tr("출력 Jones (전체 위상 제거)", "output Jones (global phase removed)")} (${fmtC(vout[0])}, ${fmtC(vout[1])}) = ${stateName(vout)}\n` +
      (Math.abs(S.G - Math.PI) < 1e-6 ? tr(`λ/2: linear polarization을 빠른 축에 대해 뒤집는다 → 각도가 2θ = ${2 * S.th}°만큼 돈다`, `λ/2: mirrors linear polarization about the fast axis → rotates it by 2θ = ${2 * S.th}°`) : tr("λ/4: 45°에서 H ↔ 원, 0° 또는 90°에서는 H가 그대로", "λ/4: at 45° H ↔ circular; at 0° or 90° H stays H"));
    paint(f); an.kick();
  }
  bindSeg("g3plate", v => { S.G = v === "q" ? Math.PI / 2 : Math.PI; upd(); });
  bindSeg("g3in", v => { S.inp = v; upd(); });
  bindRange("i3th", "o3th", v => v.toFixed(0) + "°", v => { S.th = v; upd(); });
  S.th = +$("i3th").value; upd();
})();

/* ───────────── 4절: 돌려 넣고, 작용하고, 되돌리기 / §4 rotate in, act, rotate back ───────────── */
/* R(θ): 실험실 component (x, y) → (축 방향, 축에 직각) component / lab components → (along the axis, across it) */
function rotM(th) { const c = Math.cos(th), s = Math.sin(th); return [[C(c), C(s)], [C(-s), C(c)]]; }
function matMul(A, B) { return [0, 1].map(i => [0, 1].map(j => cadd(cmul(A[i][0], B[0][j]), cmul(A[i][1], B[1][j])))); }
(function () {
  const S = { el: "pol", inp: "H", th: 30, u: 4, goal: 4, t: 0 };
  const GAM = { q: Math.PI / 2, h: Math.PI };
  const ELL = [C(Math.cos(Math.PI / 6)), cmul(C(Math.sin(Math.PI / 6)), cexp(Math.PI / 3))]; /* 6절 예제의 상태 ψ = 30°, φ = 60° / the state of the §6 example */
  const vin = () => (S.inp === "E" ? ELL : STATES[S.inp]);
  /* device 축에서의 작용을 s = 0 → 1로 서서히 / the action in the element's axes, gradually as s goes 0 → 1 */
  const M0 = s => (S.el === "pol" ? [[C(1), C(0)], [C(0), C(1 - s)]] : [[cexp(-s * GAM[S.el] / 2), C(0)], [C(0), cexp(s * GAM[S.el] / 2)]]);
  const ease = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  /* u = 0 → 4: 1 입력, 2 축 돌리기, 3 작용, 4 되돌리기. lab = 실험실 Jones (그리는 타원), al = 축 각도, fr = 그 축의 component
     u = 0 → 4: 1 input, 2 rotate in, 3 act, 4 rotate back. lab = Jones in lab axes (the drawn ellipse), al = frame angle, fr = components in that frame */
  function at(u) {
    const th = S.th * Math.PI / 180, J = vin();
    if (u <= 1) return { k: 1, lab: J, al: 0, fr: J };
    if (u <= 2) { const al = th * ease(u - 1); return { k: 2, lab: J, al, fr: mv(rotM(al), J) }; }
    const Jp = mv(rotM(th), J);
    if (u <= 3) { const Jpp = mv(M0(ease(u - 2)), Jp); return { k: 3, lab: mv(rotM(-th), Jpp), al: th, fr: Jpp }; }
    const out = mv(rotM(-th), mv(M0(1), Jp)), al = th * (1 - ease(u - 3));
    return { k: 4, lab: out, al, fr: mv(rotM(al), out) };
  }
  const CAP = () => ({ 1: tr("① 실험실 축의 입력 J", "① input J in the lab axes"), 2: tr("② 돌려 넣기: J′ = R(θ) J", "② rotate in: J′ = R(θ) J"), 3: tr("③ 작용: J″ = M₀ J′", "③ act: J″ = M₀ J′"), 4: tr("④ 되돌리기: J_out = R(−θ) J″", "④ rotate back: J_out = R(−θ) J″") });
  const f = fig("cvRA", w => (w >= 640 ? 340 : 590), (ctx, w, h, c) => {
    const wide = w >= 640, st = at(S.u), k = st.k, th = S.th * Math.PI / 180, SC = [c.ink, c.ink, c.ok, c.vio, c.fa][k];
    const A = wide ? { x: 0, y: 0, w: w * 0.56, h } : { x: 0, y: 0, w, h: 340 };
    const B = wide ? { x: w * 0.56 + 12, y: 0, w: w * 0.44 - 12, h } : { x: 0, y: 350, w, h: h - 350 };
    /* (가) 타원, device 축, 돌아가는 축 / (a) ellipse, element axis, the turning frame */
    const r = Math.min(A.h * 0.31, A.w * 0.32, 108), cx = A.x + A.w / 2, cy = A.y + A.h / 2 + 10, rr = 0.95 * r;
    txt(ctx, CAP()[k], A.x + 4, A.y + 16, { color: SC, size: 13, w: "700" });
    ctx.save(); ctx.strokeStyle = c.line; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); ctx.restore();
    line(ctx, [[cx - r * 1.12, cy], [cx + r * 1.12, cy]], c.line, 1); line(ctx, [[cx, cy - r * 1.12], [cx, cy + r * 1.12]], c.line, 1);
    txt(ctx, "x", cx + r * 1.12 + 4, cy + 4, { color: c.muted, size: 11 }); txt(ctx, "y", cx + 4, cy - r * 1.12 - 2, { color: c.muted, size: 11 });
    /* device 축 (보라) / the element's axis (violet) */
    const ea = [Math.cos(th), Math.sin(th)];
    line(ctx, [[cx - ea[0] * r * 1.25, cy + ea[1] * r * 1.25], [cx + ea[0] * r * 1.25, cy - ea[1] * r * 1.25]], c.vio, 2.2, S.el === "pol" ? null : [7, 4]);
    const nm = S.el === "pol" ? tr("polarizer 축", "polarizer axis") : tr("빠른 축", "fast axis");
    txt(ctx, `${nm} ${S.th}°`, cx + ea[0] * r * 1.3 + (ea[0] >= 0 ? 4 : -4), cy - ea[1] * r * 1.3 - 4, { color: c.vio, size: 11, w: "700", align: ea[0] >= 0 ? "left" : "right" });
    /* 3단계 이후: 입력 타원을 흐리게 / from step 3 on: the input ellipse, faint */
    const ell = (v, col_, wd, dash) => { const pts = []; for (let q = 0; q <= 120; q++) { const e = cexp(-q / 120 * 2 * Math.PI); pts.push([cx + cmul(v[0], e)[0] * rr, cy - cmul(v[1], e)[0] * rr]); } line(ctx, pts, col_, wd, dash); };
    if (k >= 3) ell(vin(), c.muted, 1.2, [3, 3]);
    /* 돌아가는 축 x′, y′와 그 축에 맞춘 상자 / the turning frame x′, y′ and the box aligned with it */
    const u1 = [Math.cos(st.al), Math.sin(st.al)], u2 = [-Math.sin(st.al), Math.cos(st.al)], A1 = Math.sqrt(cabs2(st.fr[0])), A2 = Math.sqrt(cabs2(st.fr[1]));
    if (k >= 2) {
      const P = (s1, s2) => [cx + (u1[0] * s1 + u2[0] * s2) * rr, cy - (u1[1] * s1 + u2[1] * s2) * rr];
      ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = c.muted; ctx.lineWidth = 1.2; ctx.beginPath();
      [[A1, A2], [-A1, A2], [-A1, -A2], [A1, -A2], [A1, A2]].forEach(([p, q], i) => { const z = P(p, q); i ? ctx.lineTo(z[0], z[1]) : ctx.moveTo(z[0], z[1]); }); ctx.stroke(); ctx.restore();
      arrow(ctx, cx - u1[0] * r * 1.08, cy + u1[1] * r * 1.08, cx + u1[0] * r * 1.08, cy - u1[1] * r * 1.08, c.ink, 1.6);
      arrow(ctx, cx - u2[0] * r * 1.08, cy + u2[1] * r * 1.08, cx + u2[0] * r * 1.08, cy - u2[1] * r * 1.08, c.ink, 1.6);
      txt(ctx, "x′", cx + u1[0] * r * 1.17 - u2[0] * 15, cy - u1[1] * r * 1.17 + u2[1] * 15 + 4, { color: c.ink, size: 12, w: "700", align: "center" });
      txt(ctx, "y′", cx + u2[0] * r * 1.2, cy - u2[1] * r * 1.2 + 4, { color: c.ink, size: 12, w: "700", align: "center" });
    }
    ell(st.lab, c.ink, 2.2);
    /* 지금의 field와 x′, y′ 위로의 projection / the field now and its projections on x′, y′ */
    const e = cexp(-S.t), Ex = cmul(st.lab[0], e)[0], Ey = cmul(st.lab[1], e)[0];
    if (k >= 2) {
      const p1 = Ex * u1[0] + Ey * u1[1], p2 = Ex * u2[0] + Ey * u2[1];
      line(ctx, [[cx, cy], [cx + u1[0] * p1 * rr, cy - u1[1] * p1 * rr]], c.sig, 4.5);
      line(ctx, [[cx, cy], [cx + u2[0] * p2 * rr, cy - u2[1] * p2 * rr]], c.miss, 4.5);
    }
    if (Math.hypot(Ex, Ey) > 0.02) arrow(ctx, cx, cy, cx + Ex * rr, cy - Ey * rr, c.ink, 1.8);
    const P2 = cabs2(st.lab[0]) + cabs2(st.lab[1]);
    txt(ctx, `${S.el === "pol" ? "polarizer" : S.el === "q" ? "λ/4" : "λ/2"} @ ${S.th}° · ${tr("power", "power")} |J|² = ${P2.toFixed(3)}`, A.x + 4, A.y + A.h - 8, { color: c.ink, size: 11.5, mono: true });
    /* (나) 두 component를 complex plane의 화살표로 / (b) the two components as arrows on dials (complex plane) */
    const lab = k === 1 ? [tr("a (x 방향)", "a (x)"), tr("b (y 방향)", "b (y)")] : k === 4 ? [tr("a (x 방향)", "a (x)"), tr("b (y 방향)", "b (y)")] : [tr("a′ (축 방향)", "a′ (along)"), tr("b′ (축에 직각)", "b′ (across)")];
    txt(ctx, k === 1 || k === 4 ? tr("실험실 축의 component", "components in the lab axes") : tr("element 축의 component", "components in the element's axes"), B.x + 4, B.y + 16, { color: c.ink, size: 12, w: "600" });
    txt(ctx, tr("화살표 길이 = 크기, 각도 = phase", "arrow length = size, angle = phase"), B.x + 4, B.y + 32, { color: c.muted, size: 10.5 });
    const rd = Math.min(B.w * 0.19, (B.h - 120) / 2.1, 62), cyd = B.y + 54 + rd;
    [st.fr[0], st.fr[1]].forEach((z, i) => {
      const dx = B.x + B.w * (i ? 0.73 : 0.27), col_ = i ? c.miss : c.sig;
      ctx.save(); ctx.strokeStyle = c.line; ctx.beginPath(); ctx.arc(dx, cyd, rd, 0, 7); ctx.stroke(); ctx.restore();
      line(ctx, [[dx - rd, cyd], [dx + rd, cyd]], c.line, 1); line(ctx, [[dx, cyd - rd], [dx, cyd + rd]], c.line, 1);
      txt(ctx, "Re", dx + rd + 3, cyd + 4, { color: c.muted, size: 9.5 }); txt(ctx, "Im", dx + 3, cyd - rd - 3, { color: c.muted, size: 9.5 });
      if (Math.hypot(z[0], z[1]) > 0.02) arrow(ctx, dx, cyd, dx + z[0] * rd, cyd - z[1] * rd, col_, 2.6); else dot(ctx, dx, cyd, 3, col_);
      txt(ctx, lab[i], dx, cyd + rd + 18, { color: col_, size: 11.5, align: "center", w: "700" });
      txt(ctx, fmtC(z), dx, cyd + rd + 34, { color: c.ink, size: 11.5, align: "center", mono: true });
    });
    const yt = cyd + rd + 60;
    if (yt < B.y + B.h - 4) txt(ctx, `|·|² ${tr("합", "sum")} = ${(cabs2(st.fr[0]) + cabs2(st.fr[1])).toFixed(3)}`, B.x + B.w / 2, yt, { color: SC, size: 11.5, align: "center", mono: true, w: "600" });
  });
  const segSt = k => document.querySelectorAll("#gRAst button").forEach(b => setPressed(b, +b.dataset.v === k));
  function upd(repaint = true) {
    const th = S.th * Math.PI / 180, J = vin(), Jp = mv(rotM(th), J), Jpp = mv(M0(1), Jp), out = mv(rotM(-th), Jpp);
    const M = matMul(rotM(-th), matMul(M0(1), rotM(th))), T = cabs2(out[0]) + cabs2(out[1]), k = at(S.u).k;
    const vec = p => `(${fmtC(p[0])}, ${fmtC(p[1])})`, nm = S.el === "pol" ? "polarizer" : S.el === "q" ? "λ/4" : "λ/2", inp = S.inp === "E" ? tr("타원 ψ = 30°, φ = 60°", "ellipse ψ = 30°, φ = 60°") : S.inp;
    const thIn = { H: 0, D: 45 }[S.inp];
    let tail;
    if (S.el !== "pol") tail = tr(` (waveplate는 빛을 잃지 않는다) → 출력: ${stateName(out)}`, ` (a waveplate loses no light) → output: ${stateName(out)}`);
    else if (thIn !== undefined) tail = ` = cos²(${S.th}° − ${thIn}°) = ${Math.cos((S.th - thIn) * Math.PI / 180) ** 2 < 5e-4 ? "0.000" : (Math.cos((S.th - thIn) * Math.PI / 180) ** 2).toFixed(3)} (Malus)`;
    else if (S.inp === "R") tail = tr(": 어떤 θ에서나 ½ (circular polarization)", ": ½ at every θ (circular light)");
    else tail = " = |a cos θ + b sin θ|²";
    const L = [
      tr(`1단계 · 입력 J = ${vec(J)} (${inp}). element: ${nm}, 축 θ = ${S.th}°.`, `Step 1 · Input J = ${vec(J)} (${inp}). Element: ${nm} with its axis at θ = ${S.th}°.`),
      tr(`2단계 · 돌려 넣기: J′ = R(θ)J = (a cos θ + b sin θ, −a sin θ + b cos θ) = ${vec(Jp)}. 축 방향 ${fmtC(Jp[0])}, 축에 직각 ${fmtC(Jp[1])}.`, `Step 2 · Rotate in: J′ = R(θ)J = (a cos θ + b sin θ, −a sin θ + b cos θ) = ${vec(Jp)}: ${fmtC(Jp[0])} along the axis, ${fmtC(Jp[1])} across it.`),
      S.el === "pol" ? tr(`3단계 · 작용: P_H = diag(1, 0)이 축 방향 component만 남긴다. J″ = ${vec(Jpp)}.`, `Step 3 · Act: P_H = diag(1, 0) keeps only the along-axis component: J″ = ${vec(Jpp)}.`)
        : tr(`3단계 · 작용: W₀ = diag(e^{−iΓ/2}, e^{iΓ/2}), Γ = ${S.el === "q" ? 90 : 180}°: 축에 직각인 component가 Γ만큼 늦어진다. J″ = ${vec(Jpp)}. 크기 ${Math.sqrt(cabs2(Jp[0])).toFixed(2)}, ${Math.sqrt(cabs2(Jp[1])).toFixed(2)}는 그대로.`, `Step 3 · Act: W₀ = diag(e^{−iΓ/2}, e^{iΓ/2}) with Γ = ${S.el === "q" ? 90 : 180}°: the across-axis component falls Γ behind. J″ = ${vec(Jpp)}; the sizes ${Math.sqrt(cabs2(Jp[0])).toFixed(2)} and ${Math.sqrt(cabs2(Jp[1])).toFixed(2)} do not change.`),
      tr(`4단계 · 되돌리기: J_out = R(−θ)J″ = ${vec(out)} → T = |J_out|² = ${T.toFixed(3)}`, `Step 4 · Rotate back: J_out = R(−θ)J″ = ${vec(out)} → T = |J_out|² = ${T.toFixed(3)}`) + tail
    ].slice(0, k);
    L.push(`M(θ) = R(−θ) M₀ R(θ) = [[${fmtC(M[0][0])}, ${fmtC(M[0][1])}], [${fmtC(M[1][0])}, ${fmtC(M[1][1])}]]`);
    $("rRA").textContent = L.join("\n"); segSt(k); if (repaint) paint(f);
  }
  /* 재생: u를 from에서 to까지 (움직임 줄이기 설정이면 바로) / play: move u from `from` to `to` (at once with reduced motion) */
  function go(from, to) { S.u = REDUCED ? to : from; S.goal = to; upd(); an.kick(); }
  const an = animate(f, dt => { S.t += dt * 2.5; if (S.u < S.goal) { const k0 = at(S.u).k; S.u = Math.min(S.goal, S.u + dt * 0.7); if (at(S.u).k !== k0 || S.u === S.goal) upd(false); } });
  bindSeg("gRAel", v => { S.el = v; upd(); });
  bindSeg("gRAin", v => { S.inp = v; upd(); });
  bindRange("iRAth", "oRAth", v => v.toFixed(0) + "°", v => { S.th = v; upd(); });
  bindSeg("gRAst", v => go(+v - 1, +v));
  $("bRAplay").addEventListener("click", () => go(0, 4));
  S.th = +$("iRAth").value; upd();
})();

/* ───────────── 5절: Poincaré sphere (끌어서 돌리기) / §5 Poincaré sphere (drag to rotate) ───────────── */
(function () {
  const S = { G: Math.PI / 2, th: 20, inp: "H", yaw: -0.6, pitch: 0.35, trace: true };
  let geo = null;
  function proj(p, cx, cy, R) {
    const [x, y, z] = p, cy_ = Math.cos(S.yaw), sy = Math.sin(S.yaw), cp = Math.cos(S.pitch), sp = Math.sin(S.pitch);
    const x1 = x * cy_ - y * sy, y1 = x * sy + y * cy_;
    const y2 = y1 * cp - z * sp, z2 = y1 * sp + z * cp;
    return [cx + x1 * R, cy - z2 * R, y2];
  }
  const f = fig("cv4", w => Math.min(380, Math.max(300, w * 0.55)), (ctx, w, h, c) => {
    const R = Math.min(h * 0.4, w * 0.3), cx = w * 0.42, cy = h / 2 + 6;
    geo = { cx, cy, R };
    ctx.save(); const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R); g.addColorStop(0, c.sigwash); g.addColorStop(1, c.wash); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.strokeStyle = c.muted; ctx.stroke(); ctx.restore();
    const circ = (fn, col_) => { let prev = null; for (let k = 0; k <= 120; k++) { const t = k / 120 * 2 * Math.PI, p = proj(fn(t), cx, cy, R); if (prev) line(ctx, [[prev[0], prev[1]], [p[0], p[1]]], col_, p[2] > 0 ? 0.6 : 1.2, p[2] > 0 ? [3, 3] : null); prev = p; } };
    circ(t => [Math.cos(t), Math.sin(t), 0], c.muted); circ(t => [Math.cos(t), 0, Math.sin(t)], c.line); circ(t => [0, Math.cos(t), Math.sin(t)], c.line);
    const lab = [["H", [1, 0, 0]], ["V", [-1, 0, 0]], ["D", [0, 1, 0]], ["A", [0, -1, 0]], ["R", [0, 0, 1]], ["L", [0, 0, -1]]];
    lab.forEach(([s, p]) => { const q = proj(p.map(v => v * 1.12), cx, cy, R); txt(ctx, s, q[0], q[1] + 4, { color: q[2] > 0 ? c.muted : c.ink, size: 12, w: "700", align: "center" }); });
    // waveplate 축 (적도 위, 각도 2θ) / waveplate axis on the equator at 2θ
    const ax = [Math.cos(2 * S.th * Math.PI / 180), Math.sin(2 * S.th * Math.PI / 180), 0];
    const a0 = proj([0, 0, 0], cx, cy, R), a1 = proj(ax, cx, cy, R); arrow(ctx, a0[0], a0[1], a1[0], a1[1], c.fa, 2.2);
    // trajectory: θ를 0 → 180° 돌릴 때 / trace while θ goes 0 → 180°
    if (S.trace) { let prev = null; for (let k = 0; k <= 360; k++) { const th = k / 2 * Math.PI / 180, st = stokes(mv(wp(S.G, th), STATES[S.inp])), p = proj([st[1], st[2], st[3]], cx, cy, R); if (prev) line(ctx, [[prev[0], prev[1]], [p[0], p[1]]], c.sig, p[2] > 0 ? 1 : 2.2, p[2] > 0 ? [3, 3] : null); prev = p; } }
    const si = stokes(STATES[S.inp]), so = stokes(mv(wp(S.G, S.th * Math.PI / 180), STATES[S.inp]));
    const pi = proj([si[1], si[2], si[3]], cx, cy, R), po = proj([so[1], so[2], so[3]], cx, cy, R);
    dot(ctx, pi[0], pi[1], 6, c.ok, c.ink); dot(ctx, po[0], po[1], 7, c.miss, c.ink);
    const L = w * 0.78; txt(ctx, tr("초록 = 입력", "green = input"), L, 30, { color: c.ok, size: 11, w: "600" }); txt(ctx, tr("주황 = 출력", "orange = output"), L, 48, { color: c.miss, size: 11, w: "600" }); txt(ctx, tr("빨강 = waveplate 축", "red = waveplate axis"), L, 66, { color: c.fa, size: 11, w: "600" }); txt(ctx, tr("파랑 = θ를 돌릴 때 trajectory", "blue = path as θ turns"), L, 84, { color: c.sig, size: 11, w: "600" });
    txt(ctx, tr("구를 끌어서 돌려 보세요", "drag the sphere to rotate it"), 10, h - 10, { color: c.muted, size: 10.5 });
  });
  dragOn(f, (x, y) => (geo && Math.hypot(x - geo.cx, y - geo.cy) < geo.R * 1.2 ? { x, y, yaw: S.yaw, pitch: S.pitch } : null), (st, x, y) => { S.yaw = st.yaw + (x - st.x) / 120; S.pitch = Math.max(-1.4, Math.min(1.4, st.pitch + (y - st.y) / 120)); paint(f); });
  function upd() {
    const so = stokes(mv(wp(S.G, S.th * Math.PI / 180), STATES[S.inp]));
    $("r4").textContent = `${S.G === Math.PI ? "λ/2" : "λ/4"} @ ${S.th}° · ${tr("입력", "input")} ${S.inp} → ${tr("출력", "output")} (S1, S2, S3) = (${so[1].toFixed(2)}, ${so[2].toFixed(2)}, ${so[3].toFixed(2)})\n` +
      tr(`waveplate = 적도 위 2θ 방향의 축 둘레로 Γ만큼 돌리기 (λ/4 = 90°, λ/2 = 180°)`, `A waveplate = a rotation by Γ about the equatorial axis at 2θ (λ/4 = 90°, λ/2 = 180°)`);
    paint(f);
  }
  bindSeg("g4plate", v => { S.G = v === "q" ? Math.PI / 2 : Math.PI; upd(); });
  bindSeg("g4in", v => { S.inp = v; upd(); });
  bindRange("i4th", "o4th", v => v.toFixed(0) + "°", v => { S.th = v; upd(); });
  $("b4trace").addEventListener("click", e => { S.trace = !S.trace; setPressed(e.currentTarget, !S.trace); upd(); });
  S.th = +$("i4th").value; upd();
})();

/* ───────────── 6절, 7절 공통: 끌어서 돌리는 구 / §6, §7 shared: a draggable sphere ───────────── */
/* 점 p = [S1, S2, S3] → 화면 [x, y, 깊이] (깊이 > 0이면 구의 뒤쪽) / point p → screen [x, y, depth] (depth > 0 = back of the sphere) */
function sphProj(view, p, cx, cy, R) {
  const cw = Math.cos(view.yaw), sw = Math.sin(view.yaw), cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
  const x1 = p[0] * cw - p[1] * sw, y1 = p[0] * sw + p[1] * cw, y2 = y1 * cp - p[2] * sp, z2 = y1 * sp + p[2] * cp;
  return [cx + x1 * R, cy - z2 * R, y2];
}
/* 구, 적도와 두 자오선, 여섯 상태 이름 (axesOn이면 S1, S2, S3 축도) / the sphere, equator, two meridians, six state names (and the axes if axesOn) */
function sphDraw(ctx, c, view, cx, cy, R, axesOn) {
  ctx.save(); const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R); g.addColorStop(0, c.sigwash); g.addColorStop(1, c.wash);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
  const circ = (fn, col_) => { let prev = null; for (let k = 0; k <= 96; k++) { const t = k / 96 * 2 * Math.PI, p = sphProj(view, fn(t), cx, cy, R); if (prev) line(ctx, [[prev[0], prev[1]], [p[0], p[1]]], col_, p[2] > 0 ? 0.6 : 1.2, p[2] > 0 ? [3, 3] : null); prev = p; } };
  circ(t => [Math.cos(t), Math.sin(t), 0], c.muted); circ(t => [Math.cos(t), 0, Math.sin(t)], c.line); circ(t => [0, Math.cos(t), Math.sin(t)], c.line);
  if (axesOn) [[[1, 0, 0], c.sig], [[0, 1, 0], c.ok], [[0, 0, 1], c.fa]].forEach(([p, col_]) => { const a = sphProj(view, p.map(v => -v), cx, cy, R), b = sphProj(view, p, cx, cy, R); line(ctx, [[a[0], a[1]], [b[0], b[1]]], col_, 1, [2, 3]); });
  [["H", [1, 0, 0]], ["V", [-1, 0, 0]], ["D", [0, 1, 0]], ["A", [0, -1, 0]], ["R", [0, 0, 1]], ["L", [0, 0, -1]]].forEach(([s, p]) => { const q = sphProj(view, p.map(v => v * 1.15), cx, cy, R); txt(ctx, s, q[0], q[1] + 4, { color: q[2] > 0 ? c.muted : c.ink, size: 12, w: "700", align: "center" }); });
}
/* 구를 끌어서 돌리기. geo()는 마지막에 그린 구의 {cx, cy, R} / drag to rotate; geo() returns {cx, cy, R} of the last drawing */
function sphDrag(f, view, geo) {
  dragOn(f, (x, y) => { const g = geo(); return g && Math.hypot(x - g.cx, y - g.cy) < g.R * 1.15 ? { x, y, yaw: view.yaw, pitch: view.pitch } : null; },
    (st, x, y) => { view.yaw = st.yaw + (x - st.x) / 120; view.pitch = Math.max(-1.4, Math.min(1.4, st.pitch + (y - st.y) / 120)); paint(f); });
}

/* ───────────── 6절: Jones (a, b) → analyzer 여섯 → Stokes → 구 위의 점 / §6 Jones (a, b) → six analyzers → Stokes → the point on the sphere ───────────── */
(function () {
  const S = { psi: 30, phi: 60, st: 4, lin: null, turn: false, trail: [], t: 0 };
  const view = { yaw: -0.62, pitch: 0.38 };
  let geo = null;
  const rd = d => d * Math.PI / 180;
  const jv = () => (S.lin !== null ? [C(Math.cos(rd(S.lin))), C(Math.sin(rd(S.lin)))] : [C(Math.cos(rd(S.psi))), cmul(C(Math.sin(rd(S.psi))), cexp(rd(S.phi)))]);
  /* analyzer 여섯 개의 power (입력 power 1). R은 ⟨R| = (1, i)/√2로 projection / the six analyzer powers; R projects with ⟨R| = (1, i)/√2 */
  function powers(J) {
    const [a, b] = J, ib = cmul(C(0, 1), b), neg = z => [-z[0], -z[1]], h = z => cabs2(z) / 2;
    return { H: cabs2(a), V: cabs2(b), D: h(cadd(a, b)), A: h(cadd(a, neg(b))), R: h(cadd(a, ib)), L: h(cadd(a, neg(ib))) };
  }
  const PAIRS = [["H", "V", "S1"], ["D", "A", "S2"], ["R", "L", "S3"]];
  const f = fig("cvJS", w => (w >= 700 ? 340 : 620), (ctx, w, h, c) => {
    const J = jv(), I = powers(J), s = stokes(J), st = S.st, wide = w >= 700, COL = [c.sig, c.ok, c.fa];
    const P0 = wide ? { x: 0, y: 0, w: w * 0.25, h } : { x: 0, y: 0, w: w * 0.42, h: 290 };
    const P1 = wide ? { x: w * 0.25 + 6, y: 0, w: w * 0.35 - 6, h } : { x: w * 0.42 + 6, y: 0, w: w * 0.58 - 6, h: 290 };
    const P2 = wide ? { x: w * 0.6 + 6, y: 0, w: w * 0.4 - 6, h } : { x: 0, y: 300, w, h: h - 300 };
    /* (가) 타원 / (a) the ellipse */
    const r = Math.min(P0.w * 0.4, 86), ex = P0.x + P0.w / 2, ey = P0.y + 40 + r;
    drawEllipse(ctx, c, ex, ey, r, J, S.t, S.lin !== null ? tr(`선형 θ = ${S.lin.toFixed(0)}°`, `linear θ = ${S.lin.toFixed(0)}°`) : `ψ = ${S.psi}°, φ = ${S.phi}°`);
    txt(ctx, `a = ${fmtC(J[0])}`, ex, ey + r + 26, { color: c.sig, size: 11.5, align: "center", mono: true, w: "600" });
    txt(ctx, `b = ${fmtC(J[1])}`, ex, ey + r + 44, { color: c.miss, size: 11.5, align: "center", mono: true, w: "600" });
    /* (나) analyzer 여섯 개와 세 개의 차 / (b) six analyzers and three differences */
    txt(ctx, tr("analyzer 여섯 개 (입력 power 1)", "six analyzers (input power 1)"), P1.x + 4, P1.y + 16, { color: st >= 2 ? c.ink : c.muted, size: 12, w: "600" });
    const gw = P1.w / 3, top = P1.y + 44, Hb = Math.min(100, P1.h * 0.32), yb = top + Hb;
    PAIRS.forEach(([p, q, sn], k) => {
      const gx = P1.x + k * gw, bw = Math.min(26, gw * 0.26);
      [[p, gx + gw * 0.5 - bw - 6], [q, gx + gw * 0.5 + 6]].forEach(([nm, x0]) => {
        ctx.save(); ctx.globalAlpha = st >= 2 ? 1 : 0.25; ctx.fillStyle = c.line; ctx.fillRect(x0, top, bw, Hb);
        ctx.fillStyle = COL[k]; ctx.globalAlpha = st >= 2 ? (nm === p ? 0.9 : 0.45) : 0.12; ctx.fillRect(x0, yb - I[nm] * Hb, bw, I[nm] * Hb); ctx.restore();
        txt(ctx, nm, x0 + bw / 2, yb + 15, { color: c.ink, size: 11.5, align: "center", w: "700" });
        if (st >= 2) txt(ctx, I[nm].toFixed(2), x0 + bw / 2, yb - I[nm] * Hb - 4, { color: c.ink, size: 9.5, align: "center", mono: true });
      });
      if (st >= 3) { /* 부호 있는 막대: 가운데가 0 / a signed bar, zero in the middle */
        const v = s[k + 1], mx = gx + gw / 2, half = gw * 0.42, y = yb + 40;
        line(ctx, [[mx - half, y], [mx + half, y]], c.line, 1); line(ctx, [[mx, y - 7], [mx, y + 7]], c.muted, 1);
        ctx.save(); ctx.fillStyle = COL[k]; ctx.fillRect(Math.min(mx, mx + v * half), y - 5, Math.abs(v) * half, 10); ctx.restore();
        txt(ctx, `${sn} = ${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(2)}`, mx, y + 24, { color: COL[k], size: 11.5, align: "center", mono: true, w: "700" });
        txt(ctx, `${p} − ${q}`, mx, y + 39, { color: c.muted, size: 10, align: "center" });
      }
    });
    if (st < 2) txt(ctx, tr("2단계에서 보인다", "shown from step 2"), P1.x + P1.w / 2, yb + 50, { color: c.muted, size: 11, align: "center" });
    else if (st < 3) txt(ctx, tr("3단계: 짝끼리 빼기", "step 3: subtract the pairs"), P1.x + P1.w / 2, yb + 50, { color: c.muted, size: 11, align: "center" });
    /* (다) 구 / (c) the sphere */
    const R = Math.min(P2.w * 0.34, P2.h * 0.36, 118), cx = P2.x + P2.w * 0.48, cy = P2.y + P2.h / 2 + 4;
    geo = { cx, cy, R };
    ctx.save(); if (st < 4) ctx.globalAlpha = 0.35; sphDraw(ctx, c, view, cx, cy, R, true); ctx.restore();
    if (S.trail.length > 1) { let prev = null; S.trail.forEach(p => { const q = sphProj(view, p, cx, cy, R); if (prev) line(ctx, [[prev[0], prev[1]], [q[0], q[1]]], c.sig, q[2] > 0 ? 1.2 : 2.6, q[2] > 0 ? [3, 3] : null); prev = q; }); }
    if (S.lin !== null) [[1, 0, 0], [-1, 0, 0]].forEach(p => { const q = sphProj(view, p, cx, cy, R); ctx.save(); ctx.strokeStyle = c.miss; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(q[0], q[1], 9, 0, 7); ctx.stroke(); ctx.restore(); });
    if (st >= 4) {
      const p = [s[1], s[2], s[3]], o = sphProj(view, [0, 0, 0], cx, cy, R);
      /* 세 좌표를 차례로: S1 축을 따라, 그다음 S2, 그다음 S3 / the three coordinates in turn: along S1, then S2, then S3 */
      const q1 = sphProj(view, [p[0], 0, 0], cx, cy, R), q2 = sphProj(view, [p[0], p[1], 0], cx, cy, R), q3 = sphProj(view, p, cx, cy, R);
      line(ctx, [[o[0], o[1]], [q1[0], q1[1]]], c.sig, 2.6); line(ctx, [[q1[0], q1[1]], [q2[0], q2[1]]], c.ok, 2.6); line(ctx, [[q2[0], q2[1]], [q3[0], q3[1]]], c.fa, 2.6);
      line(ctx, [[o[0], o[1]], [q3[0], q3[1]]], c.ink, 1, [3, 3]);
      /* 2ψ: H에서 점까지의 각도 (반지름 0.32의 호) / 2ψ: the angle from H to the point (an arc of radius 0.32) */
      const om = Math.acos(Math.max(-1, Math.min(1, p[0])));
      if (om > 0.06 && om < Math.PI - 0.06) {
        const arc = []; for (let k = 0; k <= 30; k++) { const t = k / 30, a1 = Math.sin((1 - t) * om) / Math.sin(om), a2 = Math.sin(t * om) / Math.sin(om); const v = [a1 + a2 * p[0], a2 * p[1], a2 * p[2]].map(x => 0.32 * x); const q = sphProj(view, v, cx, cy, R); arc.push([q[0], q[1]]); }
        line(ctx, arc, c.vio, 1.8); const m = arc[15]; txt(ctx, `2ψ = ${(om * 180 / Math.PI).toFixed(0)}°`, m[0] + (m[0] - o[0]) * 0.6, m[1] + (m[1] - o[1]) * 0.6 + 4, { color: c.vio, size: 11, w: "700", align: "center", mono: true });
      }
      dot(ctx, q3[0], q3[1], 6.5, c.miss, c.ink);
    } else txt(ctx, tr("4단계에서 점이 보인다", "the point appears at step 4"), cx, cy + R + 22, { color: c.muted, size: 11, align: "center" });
    txt(ctx, tr("구를 끌어서 돌려 보세요", "drag to rotate"), P2.x + P2.w - 4, P2.y + P2.h - 8, { color: c.muted, size: 10.5, align: "right" });
  });
  sphDrag(f, view, () => geo);
  const setR = (id, v) => { $(id).value = v; $(id.replace(/^i/, "o")).textContent = v + "°"; };
  const btn = $("bJSturn"), LAB = [tr("▶ polarizer 돌리기", "▶ Turn a polarizer"), tr("❚❚ 멈춤", "❚❚ Pause")];
  function stopTurn() { S.turn = false; btn.textContent = LAB[0]; setPressed(btn, false); }
  function upd(repaint = true) {
    const J = jv(), I = powers(J), s = stokes(J), f2 = v => (v >= 0 ? "" : "−") + Math.abs(v).toFixed(3);
    let t;
    if (S.lin !== null) {
      const a2 = 2 * S.lin;
      t = tr(`polarizer를 θ = ${S.lin.toFixed(0)}° 돌림 → 구 위에서는 적도를 따라 2θ = ${a2.toFixed(0)}°: s = (cos 2θ, sin 2θ, 0) = (${f2(s[1])}, ${f2(s[2])}, ${f2(Math.abs(s[3]) < 5e-4 ? 0 : s[3])}).\nθ = 90° (V)에서 2θ = 180°: H의 정반대. θ = 180°에서 선은 H로 돌아오고 점은 적도를 한 바퀴 돈다.`,
        `Polarizer turned to θ = ${S.lin.toFixed(0)}° → on the sphere 2θ = ${a2.toFixed(0)}° along the equator: s = (cos 2θ, sin 2θ, 0) = (${f2(s[1])}, ${f2(s[2])}, ${f2(Math.abs(s[3]) < 5e-4 ? 0 : s[3])}).\nAt θ = 90° (V), 2θ = 180°: opposite H. At θ = 180° the line is back at H and the point has gone once around the equator.`);
    } else {
      const L1 = tr(`1단계 · J = (cos ψ, e^{iφ} sin ψ) = (${fmtC(J[0])}, ${fmtC(J[1])}): ψ = ${S.psi}°는 두 component의 크기 비, φ = ${S.phi}°는 둘 사이의 phase.`, `Step 1 · J = (cos ψ, e^{iφ} sin ψ) = (${fmtC(J[0])}, ${fmtC(J[1])}): ψ = ${S.psi}° sets the size ratio of the two components, φ = ${S.phi}° the phase between them.`);
      const L2 = tr(`2단계 · I_H = |a|² = ${I.H.toFixed(3)}, I_V = |b|² = ${I.V.toFixed(3)}, I_D = |a+b|²/2 = ${I.D.toFixed(3)}, I_A = |a−b|²/2 = ${I.A.toFixed(3)}, I_R = |a+ib|²/2 = ${I.R.toFixed(3)}, I_L = |a−ib|²/2 = ${I.L.toFixed(3)}`, `Step 2 · I_H = |a|² = ${I.H.toFixed(3)}, I_V = |b|² = ${I.V.toFixed(3)}, I_D = |a+b|²/2 = ${I.D.toFixed(3)}, I_A = |a−b|²/2 = ${I.A.toFixed(3)}, I_R = |a+ib|²/2 = ${I.R.toFixed(3)}, I_L = |a−ib|²/2 = ${I.L.toFixed(3)}`);
      const L3 = tr(`3단계 · S1 = I_H − I_V = ${f2(s[1])}, S2 = I_D − I_A = 2Re(a*b) = ${f2(s[2])}, S3 = I_R − I_L = 2Im(ab*) = ${f2(s[3])}`, `Step 3 · S1 = I_H − I_V = ${f2(s[1])}, S2 = I_D − I_A = 2Re(a*b) = ${f2(s[2])}, S3 = I_R − I_L = 2Im(ab*) = ${f2(s[3])}`);
      const L4 = tr(`4단계 · 점 (cos 2ψ, sin 2ψ cos φ, −sin 2ψ sin φ) = (${f2(s[1])}, ${f2(s[2])}, ${f2(s[3])}): H에서 2ψ = ${2 * S.psi}°, S1 축 둘레로 φ = ${S.phi}° (${s[3] > 0.005 ? "적도 위, R 쪽" : s[3] < -0.005 ? "적도 아래, L 쪽" : "적도 위: 선형"}). 길이 = DOP = 1.`, `Step 4 · Point (cos 2ψ, sin 2ψ cos φ, −sin 2ψ sin φ) = (${f2(s[1])}, ${f2(s[2])}, ${f2(s[3])}): 2ψ = ${2 * S.psi}° from H, turned φ = ${S.phi}° about the S1 axis (${s[3] > 0.005 ? "above the equator, toward R" : s[3] < -0.005 ? "below the equator, toward L" : "on the equator: linear"}). Length = DOP = 1.`);
      t = [L1, L2, L3, L4].slice(0, S.st).join("\n");
    }
    $("rJS").textContent = t; if (repaint) paint(f);
  }
  const an = animate(f, dt => {
    S.t += dt * 2.5;
    if (S.turn) { S.lin = Math.min(180, S.lin + dt * 30); const a = rd(2 * S.lin); S.trail.push([Math.cos(a), Math.sin(a), 0]); if (S.lin >= 180) stopTurn(); upd(false); }
  });
  const loose = () => { S.lin = null; S.trail = []; stopTurn(); };
  bindRange("iJSpsi", "oJSpsi", v => v.toFixed(0) + "°", v => { S.psi = v; loose(); document.querySelectorAll("#gJSpre button").forEach(b => setPressed(b, false)); upd(); });
  bindRange("iJSphi", "oJSphi", v => v.toFixed(0) + "°", v => { S.phi = v; loose(); document.querySelectorAll("#gJSpre button").forEach(b => setPressed(b, false)); upd(); });
  bindSeg("gJSpre", k => { const P = { H: [0, 0], V: [90, 0], D: [45, 0], A: [45, 180], R: [45, -90], L: [45, 90] }[k]; S.psi = P[0]; S.phi = P[1]; setR("iJSpsi", P[0]); setR("iJSphi", P[1]); loose(); upd(); });
  bindSeg("gJSst", v => { S.st = +v; upd(); });
  btn.addEventListener("click", () => {
    if (S.turn) { stopTurn(); upd(); return; }
    if (S.lin === null || S.lin >= 180) { S.lin = 0; S.trail = [[1, 0, 0]]; }
    S.st = 4; document.querySelectorAll("#gJSst button").forEach(b => setPressed(b, b.dataset.v === "4"));
    if (REDUCED) { while (S.lin < 180) { S.lin = Math.min(180, S.lin + 3); const a = rd(2 * S.lin); S.trail.push([Math.cos(a), Math.sin(a), 0]); } upd(); return; }
    S.turn = true; btn.textContent = LAB[1]; setPressed(btn, true); upd(); an.kick();
  });
  S.psi = +$("iJSpsi").value; S.phi = +$("iJSphi").value; upd();
})();

/* ───────────── 7절: 부분 polarization, 무작위 wave의 평균 / §7 partially polarized light, the average of random waves ───────────── */
(function () {
  const S = { mode: "mix", p: 0.2, dd: 90, n: 0, sum: [0, 0, 0], dots: [], hist: [], rng: makeRng(4646), on: false };
  const view = { yaw: -0.62, pitch: 0.38 }, NMAX = 2000;
  let geo = null;
  const rd = d => d * Math.PI / 180;
  /* 이론: 섞기 → p·(1, 0, 0), H + V의 phase가 ±Δ에서 고르게 흔들림 → (0, sinΔ/Δ, 0) / theory: mixture → p·(1, 0, 0); H + V with phase spread evenly over ±Δ → (0, sinΔ/Δ, 0) */
  const theory = () => (S.mode === "mix" ? [S.p, 0, 0] : [0, S.dd === 0 ? 1 : Math.sin(rd(S.dd)) / rd(S.dd), 0]);
  /* wave 하나의 Stokes 점 (크기 1) / one wave's Stokes point (unit length) */
  function wave() {
    const u = S.rng.u;
    if (S.mode === "mix") { if (u() < S.p) return [1, 0, 0]; const z = 2 * u() - 1, az = 2 * Math.PI * u(), r = Math.sqrt(1 - z * z); return [r * Math.cos(az), r * Math.sin(az), z]; }
    const ph = (2 * u() - 1) * rd(S.dd); return [0, Math.cos(ph), -Math.sin(ph)]; /* (1, e^{iφ})/√2 → (0, cos φ, −sin φ) */
  }
  function add(k) { for (let i = 0; i < k && S.n < NMAX; i++) { const wv = wave(); S.sum = S.sum.map((v, j) => v + wv[j]); S.n++; S.dots.push(wv); if (S.dots.length > 90) S.dots.shift(); S.hist.push(Math.hypot(...S.sum) / S.n); } }
  function clear() { S.n = 0; S.sum = [0, 0, 0]; S.dots = []; S.hist = []; S.rng = makeRng(newSeed()); }
  const f = fig("cvPP", w => (w >= 640 ? 340 : 600), (ctx, w, h, c) => {
    const wide = w >= 640, th = theory();
    const A = wide ? { x: 0, y: 0, w: w * 0.5, h } : { x: 0, y: 0, w, h: 330 };
    const B = wide ? { x: w * 0.5 + 14, y: 0, w: w * 0.5 - 14, h } : { x: 0, y: 342, w, h: h - 342 };
    const R = Math.min(A.w * 0.36, A.h * 0.36, 125), cx = A.x + A.w * 0.48, cy = A.y + A.h / 2 + 4;
    geo = { cx, cy, R };
    sphDraw(ctx, c, view, cx, cy, R, false);
    /* 허용된 상태: H 점, 또는 D–L–A–R 원 위의 ±Δ 호 / the allowed states: the H point, or the ±Δ arc on the D–L–A–R circle */
    if (S.mode === "phase") { const pts = []; for (let k = 0; k <= 60; k++) { const ph = (2 * k / 60 - 1) * rd(S.dd); const q = sphProj(view, [0, Math.cos(ph), -Math.sin(ph)], cx, cy, R); pts.push([q[0], q[1]]); } line(ctx, pts, c.miss, 3); }
    else { const q = sphProj(view, [1, 0, 0], cx, cy, R); ctx.save(); ctx.strokeStyle = c.miss; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(q[0], q[1], 8, 0, 7); ctx.stroke(); ctx.restore(); }
    S.dots.forEach((d, i) => { const q = sphProj(view, d, cx, cy, R); ctx.save(); ctx.globalAlpha = 0.12 + 0.8 * (i + 1) / S.dots.length; dot(ctx, q[0], q[1], q[2] > 0 ? 2.2 : 3.4, c.sig); ctx.restore(); });
    const o = sphProj(view, [0, 0, 0], cx, cy, R), tq = sphProj(view, th, cx, cy, R);
    line(ctx, [[o[0], o[1]], [tq[0], tq[1]]], c.ok, 1.8, [5, 4]); dot(ctx, tq[0], tq[1], 4.5, c.bg, c.ok);
    if (S.n) { const m = S.sum.map(v => v / S.n), q = sphProj(view, m, cx, cy, R); if (Math.hypot(q[0] - o[0], q[1] - o[1]) > 10) arrow(ctx, o[0], o[1], q[0], q[1], c.fa, 2.8); dot(ctx, q[0], q[1], 4.5, c.fa, c.ink); }
    dot(ctx, o[0], o[1], 2.5, c.ink);
    txt(ctx, tr("파란 점 = wave 하나, 빨간 화살표 = 평균, 초록 점선 = 이론", "blue dots = single waves, red arrow = average, green dashed = theory"), A.x + 4, A.y + 14, { color: c.muted, size: 10.5 });
    txt(ctx, tr("구를 끌어서 돌려 보세요", "drag to rotate"), A.x + 4, A.y + A.h - 8, { color: c.muted, size: 10.5 });
    /* (나) 평균 화살표의 길이 = DOP, wave 수에 따라 (log 눈금) / (b) the average arrow's length = DOP versus the number of waves (log scale) */
    const box = { l: B.x + 46, t: B.y + 34, w: B.w - 60, h: B.h - 84 }, LX = Math.log10(NMAX);
    const { X, Y } = axes(ctx, c, box, [0, LX], [0, 1.05], { xt: [[0, "1"], [1, "10"], [2, "100"], [3, "1000"]], yt: [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => [v, v.toFixed(1)]), xlabel: tr("평균한 wave 수 (log 눈금)", "number of waves averaged (log scale)"), ylabel: tr("DOP = 평균 화살표의 길이", "DOP = length of the average") });
    const dth = Math.hypot(...th);
    line(ctx, [[X(0), Y(dth)], [X(LX), Y(dth)]], c.ok, 1.6, [5, 4]);
    txt(ctx, `${tr("점선 = 이론", "dashed = theory")} ${dth.toFixed(2)}`, box.l + box.w, box.t - 8, { color: c.ok, size: 11, align: "right", w: "600" });
    if (S.hist.length) { const pts = S.hist.map((v, i) => [X(Math.log10(i + 1)), Y(Math.min(1.05, v))]); line(ctx, pts, c.fa, 1.8); dot(ctx, pts[pts.length - 1][0], pts[pts.length - 1][1], 4, c.fa, c.ink); }
  });
  sphDrag(f, view, () => geo);
  const btn = $("bPPplay"), LAB = [tr("▶ 무작위 wave 더하기", "▶ Add random waves"), tr("❚❚ 멈춤", "❚❚ Pause")];
  function stop() { S.on = false; btn.textContent = LAB[0]; setPressed(btn, false); }
  function upd(repaint = true) {
    const th = theory(), dth = Math.hypot(...th), f2 = v => (v >= 0 ? "" : "−") + Math.abs(v).toFixed(2);
    let t = S.mode === "mix"
      ? tr(`polarized 비율 p = ${S.p.toFixed(2)} (H) + unpolarized ${(1 - S.p).toFixed(2)}: 이론 S = (1, ${S.p.toFixed(2)}, 0, 0) → DOP = ${dth.toFixed(2)}`, `Polarized fraction p = ${S.p.toFixed(2)} (H) + unpolarized ${(1 - S.p).toFixed(2)}: theory S = (1, ${S.p.toFixed(2)}, 0, 0) → DOP = ${dth.toFixed(2)}`)
      : tr(`H + V, 상대 phase가 ±${S.dd}°에서 고르게 흔들림: 이론 s = (0, sinΔ/Δ, 0) → DOP = ${dth.toFixed(2)} (±0°: coherent, D / ±180°: incoherent, unpolarized)`, `H + V with the relative phase spread evenly over ±${S.dd}°: theory s = (0, sinΔ/Δ, 0) → DOP = ${dth.toFixed(2)} (±0°: coherent, D / ±180°: incoherent, unpolarized)`);
    if (S.n) { const m = S.sum.map(v => v / S.n); t += "\n" + tr(`wave ${S.n}개의 평균: s = (${f2(m[0])}, ${f2(m[1])}, ${f2(m[2])}) → DOP = |s| = ${Math.hypot(...m).toFixed(3)}`, `Average of ${S.n} waves: s = (${f2(m[0])}, ${f2(m[1])}, ${f2(m[2])}) → DOP = |s| = ${Math.hypot(...m).toFixed(3)}`); }
    else t += "\n" + tr("▶을 눌러 무작위 wave를 더해 보라.", "Press ▶ to add random waves.");
    $("iPPp").disabled = S.mode !== "mix"; $("iPPd").disabled = S.mode !== "phase";
    $("rPP").textContent = t; if (repaint) paint(f);
  }
  const an = animate(f, () => { if (S.on) { add(S.n < 100 ? 1 : S.n < 500 ? 3 : 8); if (S.n >= NMAX) stop(); upd(false); } });
  btn.addEventListener("click", () => {
    if (S.on) { stop(); upd(); return; }
    if (S.n >= NMAX) clear();
    if (REDUCED) { add(600); upd(); return; }
    S.on = true; btn.textContent = LAB[1]; setPressed(btn, true); an.kick();
  });
  $("bPPreset").addEventListener("click", () => { stop(); clear(); upd(); });
  bindSeg("gPPmode", v => { S.mode = v; stop(); clear(); upd(); });
  bindRange("iPPp", "oPPp", v => v.toFixed(2), v => { S.p = v; clear(); upd(); });
  bindRange("iPPd", "oPPd", v => v.toFixed(0) + "°", v => { S.dd = v; clear(); upd(); });
  S.p = +$("iPPp").value; S.dd = +$("iPPd").value; upd();
})();

/* ───────────── 8절: 회전 λ/4 polarimeter / §8 rotating-QWP polarimeter ───────────── */
(function () {
  const S = { inp: "E", dop: 1 };
  const ELL = [C(Math.cos(Math.PI / 6)), cmul(C(Math.sin(Math.PI / 6)), cexp(-Math.PI / 4))];
  const vin = () => (S.inp === "E" ? ELL : STATES[S.inp]);
  // detector 신호: (부분 polarization = DOP × polarization + (1 − DOP) × 무편광 ½)
  // detector signal: partially polarized = DOP × polarized + (1 − DOP) × unpolarized ½
  const sig = th => { const out = mv(wp(Math.PI / 2, th), vin()); return S.dop * cabs2(out[0]) + (1 - S.dop) * 0.5; };
  function fourier() {
    const N = 360; let a = 0, b2 = 0, c4 = 0, s4 = 0;
    for (let k = 0; k < N; k++) { const th = k / N * Math.PI, y = sig(th); a += y; b2 += y * Math.sin(2 * th); c4 += y * Math.cos(4 * th); s4 += y * Math.sin(4 * th); }
    a /= N; b2 *= 2 / N; c4 *= 2 / N; s4 *= 2 / N;
    // I = ½[S0 + S1/2 + (S1/2)cos4θ + (S2/2)sin4θ + k S3 sin2θ], k는 R 입력으로 정한다 / k fixed with an R input
    const S1 = 4 * c4, S2 = 4 * s4, S0 = 2 * a - S1 / 2;
    return { S0, S1, S2, b2 };
  }
  const K3 = (() => { const keep = S.inp, kd = S.dop; S.inp = "R"; S.dop = 1; const f0 = fourier(); S.inp = keep; S.dop = kd; return Math.sign(f0.b2) || 1; })();
  const f = fig("cv5", w => (w >= 640 ? 240 : 260), (ctx, w, h, c) => {
    const box = { l: 50, t: 22, w: w - 66, h: h - 58 };
    const { X, Y } = axes(ctx, c, box, [0, 180], [0, 1.05], { xt: [0, 45, 90, 135, 180].map(v => [v, v + "°"]), yt: [0, 0.5, 1], xlabel: tr("λ/4의 각도 θ (계속 돈다)", "QWP angle θ (spinning)"), ylabel: tr("detector 신호", "detector signal") });
    const pts = []; for (let i = 0; i <= 360; i++) { const th = i / 2; pts.push([X(th), Y(sig(th * Math.PI / 180))]); }
    line(ctx, pts, c.sig, 2.4);
  });
  function upd() {
    const F = fourier(), S3 = 2 * F.b2 * K3, dop = Math.hypot(F.S1, F.S2, S3) / F.S0;
    $("r5").textContent = `${tr("신호를 frequency로 나눠 읽은 Stokes", "Stokes read from the signal's frequencies")}: S1 = ${(F.S1 / F.S0).toFixed(2)}, S2 = ${(F.S2 / F.S0).toFixed(2)}, S3 = ${(S3 / F.S0).toFixed(2)} · DOP = ${(dop * 100).toFixed(0)}%\n` +
      tr("4θ component → S1, S2 (선형), 2θ component → S3 (원). 회전 waveplate polarimeter가 하는 일이 이것이다.", "The 4θ components give S1, S2 (linear); the 2θ component gives S3 (circular). This is what a rotating-waveplate polarimeter does.");
    paint(f);
  }
  bindSeg("g5", v => { S.inp = v; upd(); });
  bindRange("i5dop", "o5dop", v => (v * 100).toFixed(0) + "%", v => { S.dop = v; upd(); });
  S.dop = +$("i5dop").value; upd();
})();

/* ───────────── 10절: photon polarization = qubit / §10 photon polarization as a qubit ───────────── */
(function () {
  const S = { st: "D", basis: "HV", res: [], seed: 3 };
  const BASES = { HV: ["H", "V"], DA: ["D", "A"], RL: ["R", "L"] };
  const prob = (s, m) => { const a = STATES[s], b = STATES[m]; const ip = cadd(cmul([b[0][0], -b[0][1]], a[0]), cmul([b[1][0], -b[1][1]], a[1])); return cabs2(ip); };
  const f = fig("cv6", w => (w >= 640 ? 200 : 240), (ctx, w, h, c) => {
    const [m0, m1] = BASES[S.basis], p0 = prob(S.st, m0);
    const box = { l: 20, t: 30, w: w - 40, h: 40 };
    ctx.save(); ctx.fillStyle = c.ok; ctx.fillRect(box.l, box.t, box.w * p0, box.h); ctx.fillStyle = c.sig; ctx.fillRect(box.l + box.w * p0, box.t, box.w * (1 - p0), box.h); ctx.restore();
    txt(ctx, `${m0}: ${(p0 * 100).toFixed(0)}%`, box.l + 6, box.t - 8, { color: c.ok, size: 12, w: "700" }); txt(ctx, `${m1}: ${((1 - p0) * 100).toFixed(0)}%`, box.l + box.w - 6, box.t - 8, { color: c.sig, size: 12, w: "700", align: "right" });
    const n = S.res.length, cw = Math.min(26, (w - 40) / 20);
    S.res.forEach((r, i) => { const x = 20 + (i % 20) * cw + cw / 2, y = 108 + Math.floor(i / 20) * 34; dot(ctx, x, y, cw * 0.38, r === 0 ? c.ok : c.sig); txt(ctx, r === 0 ? m0 : m1, x, y + 4, { color: "#fff", size: 10, w: "700", align: "center" }); });
    if (!n) txt(ctx, tr("photon 20개 보내기를 누르세요", "press Send 20 photons"), 20, 112, { color: c.muted, size: 11.5 });
  });
  function upd() {
    const [m0] = BASES[S.basis], k = S.res.filter(r => r === 0).length;
    $("r6").textContent = `${tr("photon", "photon")} ${S.st} ${tr("을", "measured in the")} ${BASES[S.basis].join("/")} ${tr("기준으로 측정하기", "basis")}: P(${m0}) = |⟨${m0}|${S.st}⟩|² = ${prob(S.st, m0).toFixed(2)}` + (S.res.length ? ` · ${tr("결과", "result")} ${m0} ${k}/${S.res.length}` : "") + `\n` +
      (prob(S.st, m0) > 0.99 || prob(S.st, m0) < 0.01 ? tr("같은 기준: 결과가 확실하다", "Matching basis: the result is certain") : tr("다른 기준: 매번 무작위 50/50. 한 번 측정하면 원래 상태를 알 수 없다 → QKD(11장)의 기초", "Different basis: random 50/50 every time. One measurement cannot reveal the original state → the basis of QKD (chapter 11)"));
    paint(f);
  }
  bindSeg("g6st", v => { S.st = v; S.res = []; upd(); });
  bindSeg("g6b", v => { S.basis = v; S.res = []; upd(); });
  $("b6send").addEventListener("click", () => { const rng = makeRng(70 + S.seed++), p = prob(S.st, BASES[S.basis][0]); S.res = Array.from({ length: 20 }, () => (rng.u() < p ? 0 : 1)); upd(); });
  upd();
})();

/* ───────────── 14절: data 분석 / §14 data analysis ───────────── */
(function () {
  const num = id => parseFloat($(id).value);
  let F = null;
  const f = fig("cv11", w => (w >= 640 ? 230 : 230), (ctx, w, h, c) => {
    if (!F) return;
    const box = { l: 52, t: 20, w: w - 68, h: h - 56 }, top = Math.max(...F.ys) * 1.15;
    const { X, Y } = axes(ctx, c, box, [0, 180], [0, top], { xt: [0, 45, 90, 135, 180].map(v => [v, v + "°"]), yt: niceTicks(0, top, 4, v => +v.toFixed(2) + ""), xlabel: tr("polarizer 각도 (°)", "polarizer angle (°)"), ylabel: "P (µW)" });
    const pts = []; for (let i = 0; i <= 180; i++) { const a = i * Math.PI / 180; pts.push([X(i), Y(F.A + F.B * Math.cos(2 * a) + F.Cc * Math.sin(2 * a))]); }
    line(ctx, pts, c.sig, 2); F.xs.forEach((x, i) => dot(ctx, X(x), Y(F.ys[i]), 5, c.miss, c.ink));
  });
  function upd() {
    // A. Malus 맞춤: P = A + B cos2θ + C sin2θ (선형 최소제곱) / Malus fit by linear least squares
    const xs = [], ys = []; for (let i = 0; i < 7; i++) { const x = num("m_a" + i), y = num("m_p" + i); if (isFinite(x) && isFinite(y)) { xs.push(x); ys.push(y); } }
    if (xs.length >= 3) {
      let S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], r = [0, 0, 0];
      xs.forEach((x, i) => { const a = x * Math.PI / 180, v = [1, Math.cos(2 * a), Math.sin(2 * a)]; for (let p = 0; p < 3; p++) { r[p] += v[p] * ys[i]; for (let q = 0; q < 3; q++) S[p][q] += v[p] * v[q]; } });
      const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
      const D = det(S), sol = [0, 1, 2].map(k => det(S.map((row, i) => row.map((v, j) => (j === k ? r[i] : v)))) / D);
      const amp = Math.hypot(sol[1], sol[2]), th0 = 0.5 * Math.atan2(sol[2], sol[1]) * 180 / Math.PI, Pmax = sol[0] + amp, Pmin = sol[0] - amp;
      F = { xs, ys, A: sol[0], B: sol[1], Cc: sol[2] };
      $("r11").textContent = `${tr("맞춤", "fit")}: P = ${Pmin.toFixed(2)} + ${(2 * amp).toFixed(2)}·cos²(θ − ${th0.toFixed(1)}°) µW · P_max ${Pmax.toFixed(2)}, P_min ${Pmin.toFixed(3)} → ${tr("소광비", "extinction ratio")} P_min/P_max = ${sci(Pmin / Pmax, 1)}`;
    }
    // B. 여섯 power → Stokes / six powers → Stokes
    const H = num("s_h"), V = num("s_v"), Dd = num("s_d"), A = num("s_a"), Rr = num("s_r"), L = num("s_l"), S0 = H + V;
    const s1 = (H - V) / S0, s2 = (Dd - A) / S0, s3 = (Rr - L) / S0, dop = Math.hypot(s1, s2, s3);
    $("s_out").textContent = isFinite(dop) ? `S = (${s1.toFixed(2)}, ${s2.toFixed(2)}, ${s3.toFixed(2)}), DOP ${(dop * 100).toFixed(0)}%, ${tr("방위각", "azimuth")} ${(0.5 * Math.atan2(s2, s1) * 180 / Math.PI).toFixed(1)}°, ${tr("타원율각", "ellipticity")} ${(0.5 * Math.asin(Math.max(-1, Math.min(1, s3 / (dop || 1)))) * 180 / Math.PI).toFixed(1)}°` : "–";
    paint(f);
  }
  document.querySelectorAll("#s14 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s14 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
