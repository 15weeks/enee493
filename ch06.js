/* 6장 Nonlinear Optics 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 6 Nonlinear Optics figures (shared by both languages). Load after assets/qlfig.js */
"use strict";

/* BBO refractive index: 수업 자료 BBO_index.m과 같은 Sellmeier coefficient (λ는 µm)
   BBO indices: same Sellmeier coefficients as the course file BBO_index.m (λ in µm) */
function bbo(lam) {
  const l2 = lam * lam;
  return [Math.sqrt(2.7359 + 0.01878 / (l2 - 0.01822) - 0.01354 * l2), Math.sqrt(2.3753 + 0.01224 / (l2 - 0.01667) - 0.01516 * l2)];
}
const neTheta = (no, ne, th) => 1 / Math.sqrt(Math.cos(th) ** 2 / (no * no) + Math.sin(th) ** 2 / (ne * ne));
/* Type I phase matching 각 (rad): ne(θ, λ/2) = no(λ)
   Type I phase-matching angle (rad): ne(θ, λ/2) = no(λ) */
function thetaPM(lam) {
  const [no1] = bbo(lam), [no2, ne2] = bbo(lam / 2);
  return Math.asin(Math.sqrt((no1 ** -2 - no2 ** -2) / (ne2 ** -2 - no2 ** -2)));
}
/* ΔkL/2 (Phase_Match_BBO.m의 DeltaK): λ µm, θ rad, L mm
   ΔkL/2 (DeltaK in Phase_Match_BBO.m): λ in µm, θ in rad, L in mm */
function halfDkL(lam, th, L) {
  const [no1] = bbo(lam), [no2, ne2] = bbo(lam / 2);
  return 0.5 * (2 * 1e3 * 2 * Math.PI * L * no1 / lam - 1e3 * 2 * Math.PI * L * neTheta(no2, ne2, th) / (lam / 2));
}
const sinc2 = x => (Math.abs(x) < 1e-9 ? 1 : (Math.sin(x) / x) ** 2);
const NO810 = bbo(0.810)[0], TH0 = thetaPM(0.810), E405 = photonJ(405), E810 = photonJ(810);
const DEG = 180 / Math.PI, TICK = 0.3 / 50; // 손잡이 한 눈금 = 0.006° / one knob tick = 0.006°

/* 2025년 가을 Lab 2.1 보고서의 실제 값 (2025-09-24)
   Real values from the Fall 2025 Lab 2.1 report (2025-09-24) */
const D25 = { P: [5, 10, 20], N: [12e3, 45e3, 173e3], bg: 400, LI: { I: [55.5, 64.7, 68.5, 73.7, 84.3], P: [0.98, 1.99, 5.03, 10, 20] }, a2: 432.5, slope: 0.927, ith: 62.8 };

/* 선 맞춤 (least squares) / least-squares line */
function fitLine(xs, ys) {
  const n = xs.length, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; });
  const m = sxy / sxx; return { m, b: my - m * mx };
}
/* 로그 축 눈금 (10의 거듭제곱) / log-axis ticks (powers of ten) */
const decades = (a, b) => { const out = []; for (let e = Math.ceil(a - 1e-9); e <= b + 1e-9; e++) out.push([e, "10" + String(e).split("").map(ch => SUP[ch]).join("")]); return out; };

/* ───────────── 1절: 비대칭 potential 속 전자 / §1 an electron in a lopsided potential ───────────── */
(function () {
  const S = { a: 0.3, x0: 0.4, ph: 0 };
  let R = null;
  // ẍ = −x − a x² 를 RK4로 한 주기 풀고 Fourier coefficient를 구한다 (tools/ch06_numbers.py 10번과 같은 방법)
  // Solve ẍ = −x − a x² over one period with RK4 and take Fourier coefficients (same as section 10 of tools/ch06_numbers.py)
  function solve(a, x0) {
    if (a > 0 && x0 * x0 / 2 + a * x0 ** 3 / 3 >= 1 / (6 * a * a)) return { esc: true };
    const dt = 0.002, f = (x, v) => [v, -x - a * x * x];
    let x = x0, v = 0, t = 0, seenNeg = false;
    const ts = [0], xs = [x0];
    for (let i = 0; i < 40000; i++) {
      const k1 = f(x, v), k2 = f(x + dt / 2 * k1[0], v + dt / 2 * k1[1]), k3 = f(x + dt / 2 * k2[0], v + dt / 2 * k2[1]), k4 = f(x + dt * k3[0], v + dt * k3[1]);
      const vPrev = v;
      x += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); v += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); t += dt;
      ts.push(t); xs.push(x);
      if (v < 0) seenNeg = true;
      if (seenNeg && vPrev > 0 && v <= 0) break; // x0로 돌아옴 / back at x0
    }
    const T = t, c = [0, 0, 0, 0];
    for (let n = 0; n < 4; n++) { let s = 0; for (let i = 1; i < ts.length; i++) { const g0 = xs[i - 1] * Math.cos(2 * Math.PI * n * ts[i - 1] / T), g1 = xs[i] * Math.cos(2 * Math.PI * n * ts[i] / T); s += (g0 + g1) / 2 * (ts[i] - ts[i - 1]); } c[n] = s * (n === 0 ? 1 : 2) / T; }
    return { esc: false, T, ts, xs, c };
  }
  const xAt = tt => { if (!R || R.esc) return S.x0; const t = ((tt % R.T) + R.T) % R.T, i = Math.min(R.ts.length - 1, Math.round(t / 0.002)); return R.xs[i]; };
  const f = fig("cv1", w => (stacked(w, 210, 3, 18) ? 640 : 250), (ctx, w, h, c) => {
    const P = panels(w, h, 3, 18, 210), V = x => x * x / 2 + S.a * x ** 3 / 3;
    // 왼쪽: potential / left: the potential
    { const p = P[0], box = { l: p.x + 40, t: p.y + 24, w: p.w - 50, h: p.h - 62 }, vmax = 0.5 + 0.2;
      const { X, Y } = axes(ctx, c, box, [-1, 1], [0, vmax], { xt: [-1, 0, 1], yt: [0, 0.5], xlabel: tr("변위 x", "displacement x"), ylabel: "V(x)" });
      clipBox(ctx, box);
      const par = [], cur = []; for (let i = 0; i <= 120; i++) { const x = -1 + i / 60; par.push([X(x), Y(x * x / 2)]); cur.push([X(x), Y(V(x))]); }
      line(ctx, par, c.muted, 1.4, [5, 4]); line(ctx, cur, c.ink, 2.2);
      if (!R.esc) { const E = V(S.x0); line(ctx, [[box.l, Y(E)], [box.l + box.w, Y(E)]], c.line, 1, [3, 3]); const xb = xAt(S.ph); dot(ctx, X(xb), Y(V(xb)), 6.5, c.fa, c.ink); }
      ctx.restore();
      txt(ctx, tr("점선 = 완벽한 포물선", "dashed = perfect parabola"), box.l + box.w, box.t + 10, { color: c.muted, size: 10.5, align: "right" }); }
    // 가운데: 시간에 따른 움직임 / middle: motion in time
    { const p = P[1], box = { l: p.x + 40, t: p.y + 24, w: p.w - 50, h: p.h - 62 };
      if (R.esc) { txt(ctx, tr("전자가 potential을 넘어 달아난다 (이온화)", "The electron escapes over the barrier (ionization)"), p.x + p.w / 2, p.y + p.h / 2, { color: c.fa, size: 12, align: "center", w: "600" }); }
      else {
        const T2 = 2 * R.T, amp = Math.max(0.1, S.x0 * 1.25);
        const { X, Y } = axes(ctx, c, box, [0, T2], [-amp, amp], { xt: [[0, "0"], [R.T, "T"], [T2, "2T"]], yt: [-amp, 0, amp].map(v => [v, v.toFixed(2)]), xlabel: tr("시간", "time"), ylabel: "x(t)" });
        const pure = [], real = []; for (let i = 0; i <= 300; i++) { const t = i / 300 * T2; pure.push([X(t), Y(S.x0 * Math.cos(2 * Math.PI * t / R.T))]); real.push([X(t), Y(xAt(t))]); }
        line(ctx, pure, c.muted, 1.3, [5, 4]); line(ctx, real, c.fa, 2.2);
        const tc = ((S.ph % T2) + T2) % T2; line(ctx, [[X(tc), box.t], [X(tc), box.t + box.h]], c.line, 1);
        txt(ctx, tr("빨강 = 실제, 점선 = 순수 sine", "red = actual, dashed = pure sine"), box.l + box.w, box.t + 10, { color: c.muted, size: 10.5, align: "right" });
      } }
    // 오른쪽: spectrum (log) / right: spectrum (log)
    { const p = P[2], box = { l: p.x + 44, t: p.y + 24, w: p.w - 54, h: p.h - 62 };
      const { X, Y } = axes(ctx, c, box, [-0.5, 3.5], [-4, 0.3], { xt: [[0, "DC"], [1, "ω"], [2, "2ω"], [3, "3ω"]], yt: decades(-4, 0), grid: true, ylabel: tr("amplitude |c|", "amplitude |c|") });
      if (!R.esc) [c.muted, c.fa, c.vio, c.sig].forEach((col, n) => {
        const v = Math.abs(R.c[n]); if (v < 1e-5) return;
        const y = Math.max(-4, LOG10(v)); ctx.fillStyle = col; ctx.fillRect(X(n) - 12, Y(y), 24, Y(-4) - Y(y));
        txt(ctx, v < 0.001 ? v.toExponential(1) : v.toFixed(4), X(n), Y(y) - 5, { color: c.ink, size: 10, align: "center", mono: true });
      }); }
  });
  function upd() {
    R = solve(S.a, S.x0);
    if (R.esc) $("r1").textContent = tr("에너지가 potential 꼭대기 1/(6a²)를 넘는다: 전자가 묶여 있지 않다. a나 x₀를 줄여 보자.", "The energy is above the barrier top 1/(6a²): the electron is no longer bound. Lower a or x₀.");
    else { const [c0, c1, c2, c3] = R.c;
      $("r1").textContent = `DC ${c0.toFixed(4)} · ω ${c1.toFixed(4)} · 2ω ${c2.toFixed(4)} (2ω/ω = ${(Math.abs(c2 / c1) * 100).toFixed(2)}%) · 3ω ${c3.toExponential(1)}\n` +
        `${tr("주기", "period")} T = ${R.T.toFixed(3)} (${tr("완벽한 용수철이면", "a perfect spring gives")} 2π = 6.283) · ${tr("작은 a 이론", "small-a theory")}: DC ≈ −a x₀²/2 = ${(-S.a * S.x0 ** 2 / 2).toFixed(4)}, 2ω ≈ a x₀²/6 = ${(S.a * S.x0 ** 2 / 6).toFixed(4)}`; }
    paint(f);
  }
  const A = animate(f, dt => { if (R && !R.esc) S.ph += dt * R.T / 1.6; });
  bindRange("i1a", "o1a", v => v.toFixed(2), v => { S.a = v; upd(); A.kick(); });
  bindRange("i1x", "o1x", v => v.toFixed(2), v => { S.x0 = v; upd(); A.kick(); });
  S.a = +$("i1a").value; S.x0 = +$("i1x").value; upd();
})();

/* ───────────── 2절: χ(2)로 생기는 새 frequency / §2 new frequencies from χ(2) ───────────── */
(function () {
  const S = { l1: 810, l2: 810 };
  const nu = l => 299792.458 / l; // THz
  const fmtLam = l => (l >= 10000 ? (l / 1000).toFixed(0) + " µm" : l >= 2000 ? (l / 1000).toFixed(2) + " µm" : l.toFixed(1) + " nm");
  function outputs() {
    const n1 = nu(S.l1), n2 = nu(S.l2), same = Math.abs(n1 - n2) < 0.05;
    if (same) return { same, list: [{ k: "DC", v: 0, a: 0.5, lab: "OR (DC)" }, { k: "2ω", v: 2 * n1, a: 0.5, lab: "SHG 2ω" }] };
    return { same, list: [{ k: "DC", v: 0, a: 1, lab: "OR (DC)" }, { k: "2ω₁", v: 2 * n1, a: 0.5, lab: "SHG 2ω₁" }, { k: "2ω₂", v: 2 * n2, a: 0.5, lab: "SHG 2ω₂" }, { k: "Σ", v: n1 + n2, a: 1, lab: "SFG ω₁+ω₂" }, { k: "Δ", v: Math.abs(n1 - n2), a: 1, lab: "DFG |ω₁−ω₂|" }] };
  }
  const f = fig("cv2", w => (stacked(w, 260, 2, 20) ? 520 : 270), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 20, 260), n1 = nu(S.l1), n2 = nu(S.l2), O = outputs();
    // 왼쪽: 시간 영역 E와 E² / left: E and E² in time
    { const p = P[0], T = 20, half = (p.h - 70) / 2;
      const b1 = { l: p.x + 40, t: p.y + 24, w: p.w - 50, h: half - 8 }, b2 = { l: p.x + 40, t: p.y + 24 + half + 16, w: p.w - 50, h: half - 8 };
      const E = t => O.same ? Math.cos(2 * Math.PI * n1 * t * 1e-3) : (Math.cos(2 * Math.PI * n1 * t * 1e-3) + Math.cos(2 * Math.PI * n2 * t * 1e-3)) / 2;
      const a1 = axes(ctx, c, b1, [0, T], [-1.1, 1.1], { xt: [], yt: [[-1, "−1"], [0, "0"], [1, "1"]], ylabel: tr("입력 E(t)", "input E(t)") });
      const a2 = axes(ctx, c, b2, [0, T], [-0.05, 1.1], { xt: [0, 5, 10, 15, 20].map(v => [v, v + ""]), yt: [[0, "0"], [1, "1"]], xlabel: tr("시간 (fs)", "time (fs)"), ylabel: tr("E² (χ(2) 반응)", "E² (χ(2) response)") });
      const p1 = [], p2 = []; for (let i = 0; i <= 900; i++) { const t = i / 900 * T, e = E(t); p1.push([a1.X(t), a1.Y(e)]); p2.push([a2.X(t), a2.Y(e * e)]); }
      line(ctx, p1, c.fa, 1.5); line(ctx, p2, c.vio, 1.5); }
    // 오른쪽: frequency 막대 / right: frequency bars
    { const p = P[1], box = { l: p.x + 34, t: p.y + 40, w: p.w - 44, h: p.h - 78 }, vmax = 1600;
      const { X, Y } = axes(ctx, c, box, [0, vmax], [0, 1.25], { xt: [0, 400, 800, 1200].map(v => [v, v + ""]), yt: [], xlabel: tr("frequency ν (THz)", "frequency ν (THz)"), ylabel: tr("세기 (상대)", "strength (relative)") });
      [[n1, S.l1], [n2, S.l2]].forEach(([v]) => { ctx.save(); ctx.strokeStyle = c.muted; ctx.setLineDash([3, 3]); ctx.strokeRect(X(v) - 4, Y(1.0), 8, Y(0) - Y(1.0)); ctx.restore(); });
      txt(ctx, tr("점선 = 입력", "dashed = input"), box.l + box.w, box.t - 24, { color: c.muted, size: 10.5, align: "right" });
      O.list.forEach((o, i) => {
        const lam = o.v > 0 ? 299792.458 / o.v : Infinity, col = o.v === 0 ? c.muted : wlColor(lam), hh = o.a / (O.same ? 0.5 : 1) * 0.95;
        ctx.fillStyle = col; ctx.fillRect(X(o.v) - 5, Y(hh), 10, Y(0) - Y(hh));
        const ly = Y(hh) - 6 - (i % 2) * 14;
        txt(ctx, o.lab + (o.v > 0 ? " · " + fmtLam(lam) : ""), Math.min(box.l + box.w - 2, Math.max(box.l + 2, X(o.v))), ly, { color: c.ink, size: 10, align: X(o.v) > box.l + box.w * 0.75 ? "right" : X(o.v) < box.l + box.w * 0.15 ? "left" : "center", w: "600" });
      }); }
  });
  function upd() {
    const O = outputs();
    $("r2").textContent = `${tr("입력", "inputs")}: λ₁ = ${S.l1} nm (${nu(S.l1).toFixed(0)} THz)` + (O.same ? tr(" (한 beam)", " (one beam)") : `, λ₂ = ${S.l2} nm (${nu(S.l2).toFixed(0)} THz)`) + "\n" +
      tr("출력: ", "outputs: ") + O.list.filter(o => o.v > 0).map(o => `${o.lab} ${fmtLam(299792.458 / o.v)}`).join(" · ") + tr(" · 그리고 DC", " · plus DC");
    paint(f);
  }
  const setR = (id, v) => { const el = $(id); el.value = v; el.dispatchEvent(new Event("input")); };
  bindRange("i2l1", "o2l1", v => v + " nm", v => { S.l1 = v; upd(); });
  bindRange("i2l2", "o2l2", v => v + " nm", v => { S.l2 = v; upd(); });
  bindSeg("g2", v => { const p = { shg: [810, 810], dpss: [1064, 1064], sfg: [1064, 532] }[v]; setR("i2l1", p[0]); setR("i2l2", p[1]); });
  S.l1 = +$("i2l1").value; S.l2 = +$("i2l2").value; upd();
})();

/* ───────────── 3절: photon 두 개 → 하나 (animation) / §3 two photons → one (animation) ───────────── */
(function () {
  const S = { P: 10, run: true, ph: [], made: [], acc: 0, t: 0 };
  const rng = makeRng(606), SPEED = 0.35, CX0 = 0.32, CX1 = 0.68, Q = 0.006;
  function step(dt) {
    if (!S.run) return;
    S.t += dt; S.acc += 6 * S.P * dt;
    while (S.acc >= 1) { S.acc -= 1; S.ph.push({ x: -rng.u() * 0.03, y: 0.15 + 0.7 * rng.u(), k: "r" }); }
    S.ph.forEach(p => { p.x += SPEED * dt; });
    // crystal 안의 빨간 photon이 확률 Q·P·dt로 가장 가까운 짝과 합쳐진다 → 비율 ∝ P²
    // A red photon inside the crystal merges with its nearest partner with probability Q·P·dt → rate ∝ P²
    const inside = S.ph.filter(p => p.k === "r" && p.x > CX0 && p.x < CX1);
    for (const p of inside) {
      if (p.gone || rng.u() > Q * S.P * dt) continue;
      let best = null, bd = 1e9; for (const o of inside) { if (o === p || o.gone) continue; const d = Math.hypot(o.x - p.x, o.y - p.y); if (d < bd) { bd = d; best = o; } }
      if (!best) continue;
      p.gone = best.gone = true; S.ph.push({ x: (p.x + best.x) / 2, y: (p.y + best.y) / 2, k: "v", born: S.t });
    }
    S.ph = S.ph.filter(p => !p.gone && p.x < 1.02);
    S.ph.filter(p => p.k === "v" && p.x >= 1.0 && !p.counted).forEach(p => { p.counted = true; S.made.push(S.t); });
    S.made = S.made.filter(t => S.t - t < 5);
  }
  const f = fig("cv3", w => (stacked(w, 260, 2, 20) ? 520 : 260), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 20, 260);
    { const p = P[0], bx = { l: p.x + 8, t: p.y + 26, w: p.w - 16, h: p.h - 50 };
      ctx.save(); ctx.fillStyle = c.sigwash; ctx.strokeStyle = c.sig; ctx.fillRect(bx.l + CX0 * bx.w, bx.t, (CX1 - CX0) * bx.w, bx.h); ctx.strokeRect(bx.l + CX0 * bx.w, bx.t, (CX1 - CX0) * bx.w, bx.h); ctx.restore();
      txt(ctx, "BBO", bx.l + (CX0 + CX1) / 2 * bx.w, bx.t - 8, { color: c.ink, size: 11.5, w: "700", align: "center" });
      txt(ctx, tr("810 nm 들어옴 →", "810 nm in →"), bx.l, bx.t - 8, { color: c.fa, size: 10.5, w: "600" });
      txt(ctx, tr("→ 405 nm", "→ 405 nm"), bx.l + bx.w, bx.t - 8, { color: c.vio, size: 10.5, w: "600", align: "right" });
      S.ph.forEach(q => { if (q.x < 0 || q.x > 1) return; dot(ctx, bx.l + q.x * bx.w, bx.t + q.y * bx.h, q.k === "v" ? 5.5 : 3.2, q.k === "v" ? c.vio : c.fa); });
      txt(ctx, `${tr("최근 5초 405 photon", "405 photons in the last 5 s")}: ${S.made.length}`, bx.l, bx.t + bx.h + 18, { color: c.muted, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 48, t: p.y + 26, w: p.w - 60, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [0, 30], [0, 400], { xt: [0, 10, 20, 30].map(v => [v, v + ""]), yt: [0, 100, 200, 300, 400].map(v => [v, v + "k"]), xlabel: tr("pump power (mW)", "pump power (mW)"), ylabel: tr("SHG (counts/s)", "SHG (counts/s)") });
      const cur = []; for (let i = 0; i <= 120; i++) { const x = i / 4; cur.push([X(x), Y(D25.a2 * x * x / 1e3)]); }
      clipBox(ctx, box); line(ctx, cur, c.vio, 2); ctx.restore();
      D25.P.forEach((x, i) => dot(ctx, X(x), Y(D25.N[i] / 1e3), 5, c.miss, c.ink));
      dot(ctx, X(S.P), Y(Math.min(400, D25.a2 * S.P * S.P / 1e3)), 6.5, c.vio, c.ink);
      txt(ctx, tr("주황 = 2025 측정, 선 = a·P²", "orange = 2025 data, line = a·P²"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
  });
  function upd() {
    const n = S.P * 1e-3 / E810, N = D25.a2 * S.P * S.P;
    $("r3").textContent = `${S.P} mW = ${sci(n)} ${tr("photon/s (810 nm)", "photons/s (810 nm)")} · ${tr("2025 맞춤", "2025 fit")} N = ${D25.a2} × P² = ${sci(N)} counts/s\n` +
      `${tr("power 2배 → 출력", "twice the power → output")} ×4 · ${tr("효율 η도 P에 비례", "the efficiency η itself ∝ P")} (${tr("세어진 비율", "counted ratio")} ${sci(N / n)})`;
    paint(f);
  }
  const A = animate(f, step, () => S.run);
  bindRange("i3p", "o3p", v => v.toFixed(1) + " mW", v => { S.P = v; upd(); A.kick(); });
  $("b3run").addEventListener("click", e => { S.run = !S.run; setPressed(e.currentTarget, S.run); e.currentTarget.textContent = S.run ? tr("멈춤", "Pause") : tr("재생", "Run"); A.kick(); });
  $("b3run").textContent = tr("멈춤", "Pause");
  S.P = +$("i3p").value; upd();
})();

/* ───────────── 4절: phase matching, 화살표 걷기 / §4 phase matching, phasor walk ───────────── */
(function () {
  const S = { dn: 0, t: 0.6 };
  const Lum = () => Math.pow(10, S.t * LOG10(3000)); // 1 µm … 3 mm
  const fmtLen = um => (um < 1e-9 ? "0" : um >= 1000 ? (um / 1000).toFixed(2) + " mm" : um.toFixed(um < 10 ? 1 : 0) + " µm");
  const f = fig("cv4", w => (stacked(w, 260, 2, 20) ? 560 : 280), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 20, 260), L = Lum(), dk = 4 * Math.PI * S.dn / 0.81, N = 400;
    // 왼쪽: 조각마다 화살표 하나 / left: one arrow per slice
    { const p = P[0]; const pts = [[0, 0]]; let x = 0, y = 0;
      for (let i = 0; i < N; i++) { const z = (i + 0.5) / N * L, ang = dk * z; x += Math.cos(ang) * L / N; y += Math.sin(ang) * L / N; pts.push([x, y]); }
      let x0 = 0, x1 = 0, y0 = 0, y1 = 0; pts.forEach(([a, b]) => { x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); });
      const span = Math.max(x1 - x0, y1 - y0, 1e-9), sc = Math.min(p.w - 40, p.h - 60) / span, ox = p.x + 20 + (p.w - 40 - (x1 - x0) * sc) / 2 - x0 * sc, oy = p.y + 30 + (p.h - 60 + (y1 - y0) * sc) / 2 + y0 * sc;
      const P2 = pts.map(([a, b]) => [ox + a * sc, oy - b * sc]);
      for (let i = 1; i < P2.length; i++) line(ctx, [P2[i - 1], P2[i]], i % 2 ? c.miss : c.ok, 1.6);
      arrow(ctx, P2[0][0], P2[0][1], P2[P2.length - 1][0], P2[P2.length - 1][1], c.vio, 2.4);
      dot(ctx, P2[0][0], P2[0][1], 3.5, c.ink);
      txt(ctx, tr("작은 화살표 = 조각 하나가 만든 405 nm 파동", "small arrows = the 405 nm wave from one slice"), p.x + 8, p.y + 14, { color: c.muted, size: 10.5 });
      txt(ctx, tr("보라 = 합 (출력 amplitude)", "violet = sum (output amplitude)"), p.x + 8, p.y + p.h - 8, { color: c.vio, size: 10.5, w: "600" }); }
    // 오른쪽: 거리에 따른 세기 / right: power versus distance
    { const p = P[1], box = { l: p.x + 46, t: p.y + 24, w: p.w - 58, h: p.h - 62 };
      const I = z => (Math.abs(dk) < 1e-12 ? z * z : (2 * Math.sin(dk * z / 2) / dk) ** 2);
      let ymax = 0; for (let i = 0; i <= 400; i++) ymax = Math.max(ymax, I(i / 400 * L)); ymax *= 1.15;
      const { X, Y } = axes(ctx, c, box, [0, L], [0, ymax], { xt: niceTicks(0, L, 4, v => fmtLen(v)), yt: [], xlabel: tr("crystal 안 거리 z", "distance z in the crystal"), ylabel: tr("405 nm 세기 (상대)", "405 nm power (relative)") });
      clipBox(ctx, box);
      const m = [], cur = []; for (let i = 0; i <= 400; i++) { const z = i / 400 * L; m.push([X(z), Y(z * z)]); cur.push([X(z), Y(I(z))]); }
      line(ctx, m, c.ok, 1.4, [5, 4]); line(ctx, cur, c.vio, 2.2); ctx.restore();
      txt(ctx, tr("초록 점선 = Δk = 0", "green dashed = Δk = 0"), box.l + box.w, box.t + 10, { color: c.ok, size: 10.5, align: "right" }); }
  });
  function upd() {
    const L = Lum(), dk = 4 * Math.PI * S.dn / 0.81, Lc = S.dn > 0 ? 0.81 / (4 * S.dn) : Infinity, r = sinc2(dk * L / 2);
    $("r4").textContent = `L = ${fmtLen(L)} · Δn = ${S.dn.toFixed(4)} → ` + (isFinite(Lc) ? `L_c = λ/(4Δn) = ${fmtLen(Lc)}, L/L_c = ${(L / Lc).toFixed(1)}` : tr("L_c = ∞ (phase matching)", "L_c = ∞ (phase matched)")) +
      `\n${tr("출력 / phase matching일 때", "output / phase-matched output")} = sinc²(ΔkL/2) = ${r < 1e-3 ? r.toExponential(1) : (r * 100).toFixed(1) + "%"}`;
    paint(f);
  }
  const setR = (id, v) => { const el = $(id); el.value = v; el.dispatchEvent(new Event("input")); };
  bindRange("i4dn", "o4dn", v => v.toFixed(4), v => { S.dn = v; upd(); });
  bindRange("i4L", "o4L", v => fmtLen(Math.pow(10, v * LOG10(3000))), v => { S.t = v; upd(); });
  bindSeg("g4", v => { if (v === "none") { setR("i4dn", 0.0316); setR("i4L", LOG10(30) / LOG10(3000)); } else { setR("i4dn", 0); setR("i4L", 1); } });
  S.dn = +$("i4dn").value; S.t = +$("i4L").value; upd();
})();

/* ───────────── 5절: birefringence와 phase matching 각 / §5 birefringence and the phase-matching angle ───────────── */
(function () {
  const S = { th: 15 };
  const [no2, ne2] = bbo(0.405);
  const f = fig("cv5", w => (stacked(w, 260, 2, 20) ? 600 : 300), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 20, 260), th = S.th / DEG;
    // 왼쪽: refractive index 면 (반지름 = n − 1.50, 과장) / left: index surfaces (radius = n − 1.50, exaggerated)
    { const p = P[0], cx = p.x + p.w / 2, cy = p.y + p.h / 2 + 8, R = Math.min(p.w, p.h - 60) / 2 / 1.12, rr = n => R * (1 + 3.5 * (n / NO810 - 1));
      line(ctx, [[cx, cy - rr(1.72)], [cx, cy + rr(1.72)]], c.line, 1, [2, 3]);
      txt(ctx, tr("광축", "optic axis"), cx + 4, cy + rr(1.72) - 2, { color: c.muted, size: 10.5 });
      ctx.save(); ctx.strokeStyle = c.fa; ctx.lineWidth = 1.8; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(cx, cy, rr(NO810), 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
      const el = []; for (let i = 0; i <= 360; i++) { const a = i / DEG, n = neTheta(no2, ne2, a); el.push([cx + rr(n) * Math.sin(a), cy - rr(n) * Math.cos(a)]); }
      line(ctx, el, c.vio, 2);
      const nE = neTheta(no2, ne2, th), L = rr(1.72);
      line(ctx, [[cx, cy], [cx + L * Math.sin(th), cy - L * Math.cos(th)]], c.ink, 1.6);
      dot(ctx, cx + rr(NO810) * Math.sin(th), cy - rr(NO810) * Math.cos(th), 5, c.fa, c.ink);
      dot(ctx, cx + rr(nE) * Math.sin(th), cy - rr(nE) * Math.cos(th), 5, c.vio, c.ink);
      txt(ctx, `θ = ${S.th.toFixed(2)}°`, cx + (L + 8) * Math.sin(th), cy - (L + 8) * Math.cos(th), { color: c.ink, size: 11, w: "700", align: "left" });
      txt(ctx, tr("빨강 원 = 810 o-ray, 보라 타원 = 405 e-ray", "red circle = 810 o-ray, violet ellipse = 405 e-ray"), p.x + 6, p.y + 12, { color: c.muted, size: 10.5 });
      txt(ctx, tr("빨간 원과의 차이를 3.5배 확대", "differences from the red circle magnified 3.5×"), p.x + 6, p.y + p.h - 6, { color: c.muted, size: 10 }); }
    // 오른쪽: refractive index 대 wavelength / right: index versus wavelength
    { const p = P[1], box = { l: p.x + 48, t: p.y + 24, w: p.w - 60, h: p.h - 62 };
      const { X, Y } = axes(ctx, c, box, [300, 900], [1.50, 1.73], { xt: [300, 405, 500, 600, 700, 810, 900].map(v => [v, v + ""]), yt: [1.5, 1.55, 1.6, 1.65, 1.7].map(v => [v, v.toFixed(2)]), xlabel: tr("wavelength λ (nm)", "wavelength λ (nm)"), ylabel: tr("refractive index n", "index n") });
      const po = [], pe = [], pt = []; for (let l = 300; l <= 900; l += 5) { const [o, e] = bbo(l / 1000); po.push([X(l), Y(o)]); pe.push([X(l), Y(e)]); pt.push([X(l), Y(neTheta(o, e, th))]); }
      line(ctx, po, c.ink, 1.8); line(ctx, pe, c.muted, 1.6); line(ctx, pt, c.vio, 2, [6, 4]);
      line(ctx, [[box.l, Y(NO810)], [box.l + box.w, Y(NO810)]], c.fa, 1, [3, 3]);
      dot(ctx, X(810), Y(NO810), 5.5, c.fa, c.ink); dot(ctx, X(405), Y(neTheta(no2, ne2, th)), 5.5, c.vio, c.ink);
      txt(ctx, "n_o", X(880), Y(bbo(0.88)[0]) - 6, { color: c.ink, size: 10.5, w: "700", align: "right", mono: true });
      txt(ctx, "n_e", X(880), Y(bbo(0.88)[1]) - 6, { color: c.muted, size: 10.5, w: "700", align: "right", mono: true });
      txt(ctx, "n_e(θ)", X(880), Y(neTheta(...bbo(0.88), th)) + 14, { color: c.vio, size: 10.5, w: "700", align: "right", mono: true }); }
  });
  function upd() {
    const nE = neTheta(no2, ne2, S.th / DEG), dn = nE - NO810, Lc = Math.abs(dn) > 1e-7 ? 0.81 / (4 * Math.abs(dn)) : Infinity;
    $("r5").textContent = `n_o(810) = ${NO810.toFixed(4)} · n_e(θ, 405) = ${nE.toFixed(4)} · Δn = ${dn >= 0 ? "+" : ""}${dn.toFixed(4)} → L_c = ` + (isFinite(Lc) ? (Lc >= 1000 ? (Lc / 1000).toFixed(2) + " mm" : Lc.toFixed(1) + " µm") : "∞") +
      `\n${tr("phase matching 각", "phase-matching angle")} θ_pm = ${(TH0 * DEG).toFixed(2)}° · ` + (Math.abs(S.th - TH0 * DEG) < 0.06 ? tr("지금 맞았다: 두 점이 같은 높이", "matched now: both points at the same height") : tr("보라 점을 빨간 점선 높이로", "bring the violet point to the red dashed level"));
    paint(f);
  }
  bindRange("i5th", "o5th", v => v.toFixed(2) + "°", v => { S.th = v; upd(); });
  $("b5pm").addEventListener("click", () => { const el = $("i5th"); el.value = (TH0 * DEG).toFixed(2); el.dispatchEvent(new Event("input")); });
  S.th = +$("i5th").value; upd();
})();

/* ───────────── 6절: 각도 맞추기와 허용 폭 / §6 angle tuning and acceptance ───────────── */
(function () {
  const S = { T: 20, L: 3, knob: 0 };
  const lamOf = T => 0.810 + 0.00024 * (T - 20); // 2025 data: 2.4 nm / 10 °C
  const I = (lam, ext) => sinc2(halfDkL(lam, TH0 + ext / NO810 / DEG, S.L));
  const XR = [-0.6, 0.4];
  function peak(lam) { return (thetaPM(lam) - TH0) * DEG * NO810; }
  function fwhmExt() { let a = 0, b = 0; while (I(0.810, a) > 0.5 && a > -2) a -= 0.0005; while (I(0.810, b) > 0.5 && b < 2) b += 0.0005; return b - a; }
  let box = null, Xs = null;
  const f = fig("cv6", w => (w >= 640 ? 290 : 300), (ctx, w, h, c) => {
    box = { l: 50, t: 40, w: w - 66, h: h - 80 };
    const { X, Y } = axes(ctx, c, box, XR, [0, 1.1], { xt: niceTicks(XR[0], XR[1], 6, v => (Math.abs(v) < 1e-9 ? "0" : (v > 0 ? "+" : "") + v.toFixed(1)) + "°"), yt: [0, 0.5, 1], xlabel: tr("손잡이 기울기 (crystal 밖 각도, 20 °C 최적점 기준)", "knob tilt (external angle, from the 20 °C best point)") });
    txt(ctx, tr("SHG (상대)", "SHG (relative)"), box.l + 6, box.t + 12, { color: c.muted, size: 10.5 });
    Xs = X;
    // 위쪽 눈금: 손잡이 tick / top scale: knob ticks
    for (let k = -100; k <= 66; k += 20) { const x = X(k * TICK); if (x < box.l + 14 || x > box.l + box.w - 70) continue; line(ctx, [[x, box.t], [x, box.t - 4]], c.muted, 1); txt(ctx, String(k), x, box.t - 7, { color: c.muted, size: 9.5, align: "center", mono: true }); }
    txt(ctx, tr("↑ 손잡이 tick (0.006°)", "↑ knob ticks (0.006°)"), box.l + box.w, box.t - 7, { color: c.muted, size: 10, align: "right" });
    clipBox(ctx, box);
    const lam = lamOf(S.T), p20 = [], pT = [];
    for (let i = 0; i <= 700; i++) { const e = XR[0] + i / 700 * (XR[1] - XR[0]); p20.push([X(e), Y(I(0.810, e))]); pT.push([X(e), Y(I(lam, e))]); }
    line(ctx, p20, c.muted, 1.4, [5, 4]); line(ctx, pT, c.vio, 2.4);
    line(ctx, [[X(S.knob), box.t], [X(S.knob), box.t + box.h]], c.fa, 1.8, [6, 4]);
    dot(ctx, X(S.knob), Y(I(lam, S.knob)), 6, c.fa, c.ink);
    ctx.restore();
    txt(ctx, tr("빨강 점선 = 손잡이 (끌 수 있다)", "red dashed = knob (drag it)"), box.l + box.w, box.t + 12, { color: c.fa, size: 10.5, align: "right" });
    txt(ctx, tr("회색 = 20 °C, 보라 = 지금 온도", "grey = 20 °C, violet = now"), box.l + box.w, box.t + 27, { color: c.muted, size: 10.5, align: "right" });
  });
  dragOn(f, (x, y) => (box && Math.abs(x - Xs(S.knob)) < 14 ? 1 : (box && x > box.l && x < box.l + box.w ? 1 : null)), (k, x) => { S.knob = Math.max(XR[0], Math.min(XR[1], XR[0] + (x - box.l) / box.w * (XR[1] - XR[0]))); upd(); });
  function upd() {
    const lam = lamOf(S.T), pk = peak(lam), fw = fwhmExt();
    $("r6").textContent = `λ = ${(lam * 1000).toFixed(1)} nm · ${tr("최적 기울기 이동", "best tilt moves")} ${pk >= 0 ? "+" : ""}${pk.toFixed(3)}° ${tr("(밖)", "(outside)")} = ${(pk / NO810).toFixed(3)}° ${tr("(안)", "(inside)")} = ${(pk / TICK).toFixed(0)} ticks\n` +
      `FWHM (L = ${S.L} mm) = ${fw.toFixed(3)}° = ${(fw / TICK).toFixed(0)} ticks · ${tr("손잡이 위치의 신호 = 최대의", "signal at the knob =")} ${(I(lam, S.knob) * 100).toFixed(1)}%${tr("", " of the peak")} (${tr("손잡이", "knob")} ${(S.knob / TICK).toFixed(0)} ticks)`;
    paint(f);
  }
  bindRange("i6T", "o6T", v => v.toFixed(1) + " °C", v => { S.T = v; upd(); });
  bindRange("i6L", "o6L", v => v.toFixed(1) + " mm", v => { S.L = v; upd(); });
  S.T = +$("i6T").value; S.L = +$("i6L").value; upd();
})();

/* ───────────── 7절: 실제 data, P² 법칙 / §7 real data, the P² law ───────────── */
(function () {
  const S = { view: "p" };
  const f = fig("cv7", w => (w >= 640 ? 280 : 290), (ctx, w, h, c) => {
    const box = { l: 56, t: 24, w: w - 72, h: h - 62 }, N = D25.N.map(n => n - D25.bg);
    if (S.view === "p") {
      const { X, Y } = axes(ctx, c, box, [0, LOG10(40)], [3, 6], { xt: [1, 2, 5, 10, 20, 40].map(v => [LOG10(v), v + ""]), yt: decades(3, 6), xlabel: tr("pump power P (mW, log)", "pump power P (mW, log)"), ylabel: tr("SHG − 배경 (counts/s, log)", "SHG − background (counts/s, log)") });
      const fit = fitLine(D25.P.map(LOG10), N.map(LOG10)), y10 = LOG10(N[1]);
      clipBox(ctx, box);
      line(ctx, [[X(0), Y(y10 - 1)], [X(LOG10(40)), Y(y10 + LOG10(4))]], c.muted, 1.2, [4, 4]);
      line(ctx, [[X(0), Y(y10 - 2)], [X(LOG10(40)), Y(y10 + 2 * LOG10(4))]], c.ok, 1.4, [6, 3]);
      line(ctx, [[X(0), Y(fit.b)], [X(LOG10(40)), Y(fit.b + fit.m * LOG10(40))]], c.vio, 2);
      ctx.restore();
      D25.P.forEach((p, i) => { dot(ctx, X(LOG10(p)), Y(LOG10(N[i])), 6, c.miss, c.ink); txt(ctx, `${(D25.N[i] / 1e3).toFixed(0)}k`, X(LOG10(p)) + 8, Y(LOG10(N[i])) + 14, { color: c.ink, size: 10.5, mono: true }); });
      txt(ctx, tr("회색 점선 = 기울기 1, 초록 점선 = 기울기 2, 보라 = 맞춤", "grey = slope 1, green = slope 2, violet = fit"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 });
    } else {
      const { X, Y } = axes(ctx, c, box, [55, 90], [0, 200], { xt: [55, 60, 65, 70, 75, 80, 85, 90].map(v => [v, v + ""]), yt: [0, 50, 100, 150, 200].map(v => [v, v + "k"]), xlabel: tr("laser 전류 I (mA)", "laser current I (mA)"), ylabel: tr("SHG (counts/s)", "SHG (counts/s)") });
      const cur = []; for (let I = D25.ith; I <= 90; I += 0.25) cur.push([X(I), Y(D25.a2 * (D25.slope * (I - D25.ith)) ** 2 / 1e3)]);
      clipBox(ctx, box); line(ctx, cur, c.vio, 2); ctx.restore();
      [68.5, 73.7, 84.3].forEach((I, i) => dot(ctx, X(I), Y(D25.N[i] / 1e3), 6, c.miss, c.ink));
      line(ctx, [[X(D25.ith), box.t], [X(D25.ith), box.t + box.h]], c.fa, 1, [4, 3]); txt(ctx, `I_th ${D25.ith} mA`, X(D25.ith) + 4, box.t + 12, { color: c.fa, size: 10.5, mono: true });
      txt(ctx, tr("선 = a·[η_s(I − I_th)]²", "line = a·[η_s(I − I_th)]²"), box.l + box.w, box.t + 12, { color: c.vio, size: 10.5, align: "right" });
    }
  });
  function upd() {
    const N = D25.N.map(n => n - D25.bg), fit = fitLine(D25.P.map(LOG10), N.map(LOG10));
    $("r7").textContent = S.view === "p" ? `${tr("log-log 기울기", "log-log slope")} k = ${fit.m.toFixed(2)} (${tr("이론", "theory")} 2) · N = ${Math.pow(10, fit.b).toFixed(0)} × P^${fit.m.toFixed(2)} · ${tr("비", "ratios")} 45/12 = 3.75, 173/45 = 3.84`
      : `${tr("전류에 대해서는 곡선", "versus current it curves")}: P = ${D25.slope} mW/mA × (I − ${D25.ith} mA) ${tr("이므로", "so")} N ∝ (I − I_th)² · ${tr("L–I: 2025 표 1 (4점 맞춤)", "L–I: 2025 table 1 (4-point fit)")}`;
    paint(f);
  }
  bindSeg("g7", v => { S.view = v; upd(); });
  upd();
})();

/* ───────────── 7절 (2): photon 예산 / §7 (2) photon budget ───────────── */
(function () {
  const S = { w: 0.3, t: 0.5, c: 0.05, d: 0.08, P: 20 };
  const K = 2 * (2 * Math.PI * PL_C / 810e-9) ** 2 * (2e-12) ** 2 * (3e-3) ** 2 / (8.8541878128e-12 * PL_C ** 3 * NO810 ** 3);
  const stages = () => { const pump = S.P * 1e-3 / E810, made = K * (S.P * 1e-3) ** 2 / (Math.PI * (S.w * 1e-3) ** 2) / E405; return [
    [tr("pump photon (810)", "pump photons (810)"), pump, c => c.fa], [tr("crystal이 만든 405", "405 made in crystal"), made, c => c.vio],
    [tr("prism + filter 뒤", "after prism + filter"), made * S.t, c => c.vio], [tr("fiber 뒤", "after the fiber"), made * S.t * S.c, c => c.vio], [tr("SPD가 셈", "counted by the SPD"), made * S.t * S.c * S.d, c => c.ok]]; };
  const f = fig("cv7b", w => (w >= 640 ? 250 : 290), (ctx, w, h, c) => {
    const lw = Math.min(170, w * 0.34), box = { l: lw, t: 34, w: w - lw - 18, h: h - 68 }, st = stages();
    const { X } = axes(ctx, c, box, [3, 18], [0, st.length], { xt: decades(3, 18).filter((_, i) => i % 3 === 0), yt: [], xlabel: tr("photon/s (log)", "photons/s (log)") });
    const bh = box.h / st.length;
    st.forEach(([lab, v, col], i) => { const y = box.t + i * bh + bh * 0.18, lv = Math.max(3, LOG10(v));
      ctx.fillStyle = col(c); ctx.globalAlpha = 0.85; ctx.fillRect(X(3), y, X(lv) - X(3), bh * 0.64); ctx.globalAlpha = 1;
      txt(ctx, lab, box.l - 6, y + bh * 0.42, { color: c.ink, size: 10.5, align: "right" });
      txt(ctx, sci(v), Math.min(X(lv) + 4, box.l + box.w - 40), y + bh * 0.46, { color: c.ink, size: 10, mono: true }); });
    const xm = X(LOG10(1.73e5)); line(ctx, [[xm, box.t], [xm, box.t + box.h]], c.miss, 2, [6, 3]);
    txt(ctx, tr("2025 측정 1.73×10⁵", "2025 measured 1.73×10⁵"), xm, box.t - 10, { color: c.miss, size: 10.5, w: "600", align: "center" });
  });
  function upd() { const st = stages(), pred = st[4][1];
    $("r7b").textContent = `${tr("20 mW에서", "At 20 mW")}: ${tr("crystal이 만든 405 nm", "405 nm made in the crystal")} ${sci(st[1][1])}/s (w = ${S.w.toFixed(2)} mm, d_eff 2 pm/V, L 3 mm) · ${tr("예상 count", "predicted counts")} ${sci(pred)}/s\n` +
      `${tr("측정 / 예상", "measured / predicted")} = ${(1.73e5 / pred).toFixed(2)} · ${tr("전체 수집 × detection efficiency", "overall collection × detection")} = ${sci(S.t * S.c * S.d)}`;
    paint(f); }
  bindRange("i7w", "o7w", v => v.toFixed(2) + " mm", v => { S.w = v; upd(); });
  bindRange("i7t", "o7t", v => (v * 100).toFixed(0) + "%", v => { S.t = v; upd(); });
  bindRange("i7c", "o7c", v => (v * 100).toFixed(1) + "%", v => { S.c = v; upd(); });
  bindRange("i7d", "o7d", v => (v * 100).toFixed(0) + "%", v => { S.d = v; upd(); });
  S.w = +$("i7w").value; S.t = +$("i7t").value; S.c = +$("i7c").value; S.d = +$("i7d").value; upd();
})();

/* ───────────── 11절: data 분석 / §11 data analysis ───────────── */
(function () {
  const num = id => { const v = $(id).value.trim(); return v === "" ? NaN : parseFloat(v); };
  let F = null;
  const f = fig("cv11", w => (w >= 640 ? 250 : 260), (ctx, w, h, c) => {
    if (!F || F.P.length < 1) return;
    const box = { l: 56, t: 20, w: w - 72, h: h - 58 };
    const x0 = Math.floor(Math.min(...F.P.map(LOG10)) - 0.2), x1 = Math.ceil(Math.max(...F.P.map(LOG10)) + 0.2), y0 = Math.floor(Math.min(...F.N.map(LOG10)) - 0.3), y1 = Math.ceil(Math.max(...F.N.map(LOG10)) + 0.3);
    const { X, Y } = axes(ctx, c, box, [x0, x1], [y0, y1], { xt: [0.5, 1, 2, 5, 10, 20, 50, 100].filter(v => LOG10(v) >= x0 && LOG10(v) <= x1).map(v => [LOG10(v), v + ""]), yt: decades(y0, y1), xlabel: tr("P (mW, log)", "P (mW, log)"), ylabel: tr("N − 배경 (log)", "N − background (log)") });
    if (F.fit) { clipBox(ctx, box); line(ctx, [[X(x0), Y(F.fit.b + F.fit.m * x0)], [X(x1), Y(F.fit.b + F.fit.m * x1)]], c.vio, 2); ctx.restore(); }
    F.P.forEach((p, i) => dot(ctx, X(LOG10(p)), Y(LOG10(F.N[i])), 5.5, c.miss, c.ink));
  });
  function upd() {
    const out = [];
    // A. L–I: 최대의 8%가 넘는 점으로 직선 / L–I: line through points above 8% of max
    const I = [], P = []; for (let i = 0; i < 5; i++) { const a = num("a_i" + i), b = num("a_p" + i); if (isFinite(a) && isFinite(b)) { I.push(a); P.push(b); } }
    if (I.length >= 2) { const pm = Math.max(...P), xs = I.filter((_, i) => P[i] >= 0.08 * pm), ys = P.filter(p => p >= 0.08 * pm);
      if (xs.length >= 2) { const L = fitLine(xs, ys); out.push(`A. ${tr("최대의 8% 넘는", "points above 8% of max")} ${xs.length}${tr("점", "")}: ${tr("기울기", "slope")} ${L.m.toFixed(3)} mW/mA, I_th = ${(-L.b / L.m).toFixed(1)} mA`); } }
    // B. log-log 기울기 / log-log slope
    const bg = isFinite(num("b_bg")) ? num("b_bg") : 0, BP = [], BN = [];
    for (let i = 0; i < 5; i++) { const p = num("b_p" + i), n = num("b_n" + i); if (isFinite(p) && isFinite(n) && p > 0 && n - bg > 0) { BP.push(p); BN.push(n - bg); } }
    F = { P: BP, N: BN, fit: BP.length >= 2 ? fitLine(BP.map(LOG10), BN.map(LOG10)) : null };
    out.push(F.fit ? `B. ${tr("log-log 기울기", "log-log slope")} k = ${F.fit.m.toFixed(2)} (${tr("이론", "theory")} 2), N = ${sci(Math.pow(10, F.fit.b))} × P^${F.fit.m.toFixed(2)}` : tr("B. 점이 2개 이상 필요", "B. need at least 2 points"));
    // C. 기울기 변화 / tilt change
    const tk = num("c_t"), dpr = num("c_d"), tpr = num("c_n"), dl = num("c_l");
    if ([tk, dpr, tpr, dl].every(isFinite) && tpr > 0) {
      const meas = tk / tpr * dpr, pred = Math.abs(thetaPM(0.810 + dl * 1e-3) - TH0) * DEG * NO810;
      let lo = 0, hi = 0.08; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (Math.abs(thetaPM(0.810 + m) - TH0) * DEG * NO810 < meas) lo = m; else hi = m; }
      $("c_m").textContent = meas.toFixed(3) + "°"; $("c_p").textContent = pred.toFixed(3) + "°"; $("c_i").textContent = (lo * 1000).toFixed(2) + " nm";
      out.push(`C. ${tr("측정", "measured")} ${meas.toFixed(3)}° vs ${tr("예상", "predicted")} ${pred.toFixed(3)}° (${tr("비", "ratio")} ${(meas / pred).toFixed(2)})`);
    } else { ["c_m", "c_p", "c_i"].forEach(id => { $(id).textContent = "–"; }); }
    // D. Poisson 확인 / Poisson check
    const D = []; for (let i = 0; i < 10; i++) { const v = num("d_" + i); if (isFinite(v)) D.push(v); }
    if (D.length >= 2) { const m = D.reduce((a, b) => a + b, 0) / D.length, v = D.reduce((a, b) => a + (b - m) ** 2, 0) / (D.length - 1);
      out.push(`D. ${tr("평균", "mean")} ${m.toFixed(1)}, ${tr("variance", "variance")} ${v.toFixed(1)}, Fano = ${(v / m).toFixed(2)} (Poisson 1; ${tr("10개면 ±0.45 정도 흔들린다", "with 10 values expect about ±0.45 scatter")})`); }
    $("r11").textContent = out.join("\n");
    paint(f);
  }
  document.querySelectorAll("#s11 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s11 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
