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

/* ───────────── 4절: Poincaré sphere (끌어서 돌리기) / §4 Poincaré sphere (drag to rotate) ───────────── */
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

/* ───────────── 5절: 회전 λ/4 polarimeter / §5 rotating-QWP polarimeter ───────────── */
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
      tr("4θ component → S1, S2 (선형), 2θ component → S3 (원). PAX1000이 하는 일이 이것이다.", "The 4θ components give S1, S2 (linear); the 2θ component gives S3 (circular). This is what the PAX1000 does.");
    paint(f);
  }
  bindSeg("g5", v => { S.inp = v; upd(); });
  bindRange("i5dop", "o5dop", v => (v * 100).toFixed(0) + "%", v => { S.dop = v; upd(); });
  S.dop = +$("i5dop").value; upd();
})();

/* ───────────── 8절: photon polarization = qubit / §8 photon polarization as a qubit ───────────── */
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

/* ───────────── 11절: data 분석 / §11 data analysis ───────────── */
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
  document.querySelectorAll("#s11 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s11 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
