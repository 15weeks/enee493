/* 6장 Nonlinear Optics 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 6 Nonlinear Optics figures (shared by both languages). Load after assets/qlfig.js
   색 하나에 뜻 하나 (장 전체): 빨강 = pump 810 nm (ω) / 입력 / signal, 보라 = 405 nm (2ω, SHG), 파랑 = SFG · crystal, 초록 = Δk = 0 (phase matching) · DFG · detector가 센 것,
   주황 = phase mismatch Δk · 기운 정도 a · idler, 회색 = DC · 기준 곡선. 파란 원 번호 = 글의 번호
   One meaning per colour (whole chapter): red = 810 nm pump (ω) / input / signal, violet = 405 nm (2ω, SHG), blue = SFG · crystal, green = Δk = 0 (phase-matched) · DFG · what the detector counts,
   orange = phase mismatch Δk · lopsidedness a · idler, grey = DC · reference curves. Blue numbered circles = the numbers in the text */
"use strict";

/* ───────────── 공통 도구 / shared helpers ───────────── */
/* 파란 원 번호 (글의 번호와 같다, 13장 1절과 같은 모양) / blue numbered badge (same numbers as the text, as in chapter 13 §1) */
function badge(ctx, x, y, n, c) {
  dot(ctx, x, y, 8.5, c.sig);
  txt(ctx, String(n), x, y + 3.8, { color: "#fff", size: 10.5, w: "700", align: "center" });
}
/* 긴 글을 폭에 맞게 여러 줄로 (ch12.js와 같은 도구) / wrap a long label to a width (same helper as ch12.js) */
function wrapTxt(ctx, s, x, y, maxW, lh, o = {}) {
  ctx.save(); ctx.font = (o.w || "400") + " " + (o.size || 11.5) + "px " + (o.mono ? FM : FS);
  const words = s.split(" "); let cur = "", n = 0;
  words.forEach(wd => { const t = cur ? cur + " " + wd : wd; if (ctx.measureText(t).width > maxW && cur) { txt(ctx, cur, x, y + n * lh, o); n++; cur = wd; } else cur = t; });
  if (cur) { txt(ctx, cur, x, y + n * lh, o); n++; }
  ctx.restore(); return n;
}
/* 글자를 폭 안에 맞춰 줄인다 / shrink a label until it fits a width */
function fitTxt(ctx, s, x, y, maxW, o = {}) {
  let size = o.size || 12;
  ctx.save();
  for (; size > 8; size -= 0.5) { ctx.font = (o.w || "400") + " " + size + "px " + (o.mono ? FM : FS); if (ctx.measureText(s).width <= maxW) break; }
  ctx.restore(); txt(ctx, s, x, y, { ...o, size });
}
/* 번호 + 제목 한 줄 / badge + one-line title */
/* 곡선 위에서도 읽히게 배경색 상자 위에 쓴다 / write on a background-coloured box so it reads over curves */
function bgTxt(ctx, c, s, x, y, o = {}) {
  const size = o.size || 10.5; ctx.save(); ctx.font = `${o.w || "700"} ${size}px system-ui, sans-serif`; const tw = ctx.measureText(s).width * 1.06; ctx.restore();
  const al = o.align || "left", x0 = al === "right" ? x - tw : al === "center" ? x - tw / 2 : x;
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = c.bg; ctx.fillRect(x0 - 3, y - size, tw + 6, size + 5); ctx.restore();
  txt(ctx, s, x, y, { w: "700", ...o, size });
}
function btitle(ctx, c, n, s, x, y, maxW, o = {}) {
  badge(ctx, x + 9, y - 4, n, c);
  fitTxt(ctx, s, x + 22, y, maxW - 22, { color: c.ink, size: 12, w: "700", ...o });
}

/* BBO refractive index: BBO의 Sellmeier coefficient (λ는 µm)
   BBO indices: Sellmeier coefficients of BBO (λ in µm) */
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
const DEG = 180 / Math.PI;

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
  let Rh = null;   // x₀/2일 때의 해 (2ω가 ÷4인지 보이려고) / the solution at x₀/2 (to show the 2ω part falls 4×)
  const f = fig("cv1", w => (stacked(w, 210, 3, 18) ? 720 : 280), (ctx, w, h, c) => {
    const P = panels(w, h, 3, 18, 210), V = x => x * x / 2 + S.a * x ** 3 / 3;
    // ① 왼쪽: potential / left: the potential
    { const p = P[0], box = { l: p.x + 40, t: p.y + 46, w: p.w - 50, h: p.h - 84 }, vmax = 0.5 + 0.2;
      btitle(ctx, c, 1, tr("potential V(x)", "potential V(x)"), p.x + 2, p.y + 15, p.w - 4);
      fitTxt(ctx, tr(`검정 = a = ${S.a.toFixed(2)}, 회색 점선 = a = 0 (완벽한 spring)`, `black = a = ${S.a.toFixed(2)}, grey dashed = a = 0 (perfect spring)`), p.x + 2, p.y + 33, p.w - 4, { color: c.muted, size: 10.5 });
      const { X, Y } = axes(ctx, c, box, [-1, 1], [0, vmax], { xt: [-1, 0, 1], yt: [0, 0.5], xlabel: tr("변위 x", "displacement x") });
      clipBox(ctx, box);
      const par = [], cur = []; for (let i = 0; i <= 120; i++) { const x = -1 + i / 60; par.push([X(x), Y(x * x / 2)]); cur.push([X(x), Y(V(x))]); }
      line(ctx, par, c.muted, 1.4, [5, 4]); line(ctx, cur, c.ink, 2.2);
      if (!R.esc) {
        const E = V(S.x0), xm = Math.min(...R.xs), ye = Y(E);
        /* 두 끝점: 기운 쪽으로 더 멀리 간다 / the two turning points: farther on the soft side */
        line(ctx, [[X(xm), ye], [X(S.x0), ye]], c.fa, 1.4, [3, 3]);
        dot(ctx, X(xm), ye, 3.5, c.fa); dot(ctx, X(S.x0), ye, 3.5, c.fa);
        const yb = box.t + box.h;
        line(ctx, [[X(xm), ye], [X(xm), yb]], c.fa, 1, [2, 3]); line(ctx, [[X(S.x0), ye], [X(S.x0), yb]], c.fa, 1, [2, 3]);
        txt(ctx, xm.toFixed(2), X(xm) - 3, yb - 4, { color: c.fa, size: 10.5, w: "700", align: "right", mono: true });
        txt(ctx, "+" + S.x0.toFixed(2), X(S.x0) + 3, yb - 4, { color: c.fa, size: 10.5, w: "700", align: "left", mono: true });
        const xb = xAt(S.ph); dot(ctx, X(xb), Y(V(xb)), 6.5, c.fa, c.ink); }
      ctx.restore(); }
    // ② 가운데: 시간에 따른 움직임 / middle: motion in time
    { const p = P[1], box = { l: p.x + 40, t: p.y + 46, w: p.w - 50, h: p.h - 84 };
      btitle(ctx, c, 2, tr("전자의 움직임 x(t)", "the electron's motion x(t)"), p.x + 2, p.y + 15, p.w - 4);
      fitTxt(ctx, tr("빨강 = 실제, 회색 점선 = 순수 sine, 회색 선 = 평균 (DC)", "red = actual, grey dashed = pure sine, grey line = mean (DC)"), p.x + 2, p.y + 33, p.w - 4, { color: c.muted, size: 10.5 });
      if (R.esc) { txt(ctx, tr("전자가 potential을 넘어 달아난다 (이온화)", "The electron escapes over the barrier (ionization)"), p.x + p.w / 2, p.y + p.h / 2, { color: c.fa, size: 12, align: "center", w: "600" }); }
      else {
        const T2 = 2 * R.T, amp = Math.max(0.1, S.x0 * 1.25);
        const { X, Y } = axes(ctx, c, box, [0, T2], [-amp, amp], { xt: [[0, "0"], [R.T, "T"], [T2, "2T"]], yt: [-amp, 0, amp].map(v => [v, v.toFixed(2)]), xlabel: tr("시간", "time") });
        const pure = [], real = []; for (let i = 0; i <= 300; i++) { const t = i / 300 * T2; pure.push([X(t), Y(S.x0 * Math.cos(2 * Math.PI * t / R.T))]); real.push([X(t), Y(xAt(t))]); }
        line(ctx, pure, c.muted, 1.3, [5, 4]); line(ctx, real, c.fa, 2.2);
        line(ctx, [[box.l, Y(R.c[0])], [box.l + box.w, Y(R.c[0])]], c.muted, 1.6);
        if (Math.abs(R.c[0]) > 0.002) bgTxt(ctx, c, tr(`평균 ${R.c[0].toFixed(3)} = DC`, `mean ${R.c[0].toFixed(3)} = DC`), box.l + box.w - 6, Y(R.c[0]) + 16, { color: c.muted, align: "right" });
        const tc = ((S.ph % T2) + T2) % T2; line(ctx, [[X(tc), box.t], [X(tc), box.t + box.h]], c.line, 1);
      } }
    // ③ 오른쪽: spectrum (log) / right: spectrum (log)
    { const p = P[2], box = { l: p.x + 44, t: p.y + 46, w: p.w - 54, h: p.h - 84 };
      btitle(ctx, c, 3, tr("움직임의 frequency component (log)", "frequency components of the motion (log)"), p.x + 2, p.y + 15, p.w - 4);
      fitTxt(ctx, tr("점선 막대 = x₀/2일 때의 2ω", "dashed bar = 2ω at x₀/2"), p.x + 2, p.y + 33, p.w - 4, { color: c.muted, size: 10.5 });
      const { X, Y } = axes(ctx, c, box, [-0.5, 3.5], [-4, 0.3], { xt: [[0, "DC"], [1, "ω"], [2, "2ω"], [3, "3ω"]], yt: decades(-4, 0), grid: true });
      if (!R.esc) [c.muted, c.fa, c.vio, c.ink].forEach((col, n) => {
        const v = Math.abs(R.c[n]); if (v < 1e-5) return;
        const y = Math.max(-4, LOG10(v)), xc = n === 2 ? X(n) + 8 : X(n), bw = n === 2 ? 14 : 24;
        ctx.fillStyle = col; ctx.fillRect(xc - bw / 2, Y(y), bw, Y(-4) - Y(y));
        txt(ctx, v < 0.001 ? v.toExponential(1) : v.toFixed(4), xc, Y(y) - 5, { color: c.ink, size: 10, align: "center", mono: true });
      });
      /* ④ x₀/2일 때의 2ω (점선 막대): 두 배 흔들면 ×4 / 2ω at x₀/2 (dashed bar): twice the swing gives ×4 */
      if (!R.esc && Rh && !Rh.esc && Math.abs(Rh.c[2]) > 1e-5) {
        const v = Math.abs(Rh.c[2]), y = Math.max(-4, LOG10(v)), xc = X(2) - 9;
        ctx.save(); ctx.strokeStyle = c.vio; ctx.setLineDash([3, 2]); ctx.lineWidth = 1.4; ctx.strokeRect(xc - 6, Y(y), 12, Y(-4) - Y(y)); ctx.restore();
        const k = Math.abs(R.c[2]) / v;
        badge(ctx, X(2) - 9, Y(y) - 13, 4, c);
        txt(ctx, "×" + k.toFixed(1), X(2) - 21, Y(y) - 9, { color: c.vio, size: 10.5, w: "700", align: "right" });
      } }
  });
  function upd() {
    R = solve(S.a, S.x0); Rh = solve(S.a, S.x0 / 2);
    if (R.esc) $("r1").textContent = tr("에너지가 potential 꼭대기 1/(6a²)를 넘는다: 전자가 묶여 있지 않다. a나 x₀를 줄여 보자.", "The energy is above the barrier top 1/(6a²): the electron is no longer bound. Lower a or x₀.");
    else { const [c0, c1, c2, c3] = R.c;
      $("r1").textContent = `DC ${c0.toFixed(4)} · ω ${c1.toFixed(4)} · 2ω ${c2.toFixed(4)} (2ω/ω = ${(Math.abs(c2 / c1) * 100).toFixed(2)}%) · 3ω ${c3.toExponential(1)}\n` +
        `${tr("주기", "period")} T = ${R.T.toFixed(3)} (${tr("완벽한 spring이면", "a perfect spring gives")} 2π = 6.283) · ${tr("작은 a 이론", "small-a theory")}: DC ≈ −a x₀²/2 = ${(-S.a * S.x0 ** 2 / 2).toFixed(4)}, 2ω ≈ a x₀²/6 = ${(S.a * S.x0 ** 2 / 6).toFixed(4)}`; }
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
  /* 과정마다 색 하나 (위 식의 색과 같다) / one colour per process (same as the equation above) */
  const KCOL = (k, c) => (k === "DC" ? c.muted : k === "Σ" ? c.sig : k === "Δ" ? c.ok : c.vio);
  const f = fig("cv2", w => (stacked(w, 260, 2, 20) ? 580 : 300), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 20, 260), n1 = nu(S.l1), n2 = nu(S.l2), O = outputs();
    // ①② 왼쪽: 시간 영역 E와 E² / left: E and E² in time
    { const p = P[0], T = 20, half = (p.h - 96) / 2;
      const b1 = { l: p.x + 40, t: p.y + 26, w: p.w - 50, h: half }, b2 = { l: p.x + 40, t: p.y + 26 + half + 26, w: p.w - 50, h: half };
      const E = t => O.same ? Math.cos(2 * Math.PI * n1 * t * 1e-3) : (Math.cos(2 * Math.PI * n1 * t * 1e-3) + Math.cos(2 * Math.PI * n2 * t * 1e-3)) / 2;
      btitle(ctx, c, 1, tr("입력 E(t) (빨강)", "input E(t) (red)"), p.x + 2, p.y + 14, p.w - 4);
      btitle(ctx, c, 2, tr("E²: χ(2) 물질이 따라가는 모양 (검정)", "E²: what a χ(2) material follows (black)"), p.x + 2, b2.t - 8, p.w - 4);
      const a1 = axes(ctx, c, b1, [0, T], [-1.1, 1.1], { xt: [], yt: [[-1, "−1"], [0, "0"], [1, "1"]] });
      const a2 = axes(ctx, c, b2, [0, T], [-0.05, 1.1], { xt: [0, 5, 10, 15, 20].map(v => [v, v + ""]), yt: [[0, "0"], [1, "1"]], xlabel: tr("시간 (fs)", "time (fs)") });
      const p1 = [], p2 = []; let mean = 0; for (let i = 0; i <= 900; i++) { const t = i / 900 * T, e = E(t); p1.push([a1.X(t), a1.Y(e)]); p2.push([a2.X(t), a2.Y(e * e)]); mean += e * e / 901; }
      line(ctx, p1, c.fa, 1.5); line(ctx, p2, c.ink, 1.3);
      /* E²는 늘 0 이상 → 평균이 0이 아니다 = DC / E² is never negative → a non-zero mean = DC */
      line(ctx, [[b2.l, a2.Y(mean)], [b2.l + b2.w, a2.Y(mean)]], c.muted, 2, [6, 3]);
      bgTxt(ctx, c, tr("평균 ≠ 0 → DC (OR)", "mean ≠ 0 → DC (OR)"), b2.l + b2.w - 4, a2.Y(mean) - 6, { color: c.muted, align: "right" }); }
    // ③ 오른쪽: frequency 막대 / right: frequency bars
    { const p = P[1], box = { l: p.x + 34, t: p.y + 62, w: p.w - 44, h: p.h - 100 }, vmax = 1600;
      btitle(ctx, c, 3, tr("나오는 frequency", "frequencies that come out"), p.x + 2, p.y + 14, p.w - 4);
      fitTxt(ctx, tr("빨간 점선 = 입력 · 보라 SHG · 파랑 SFG · 초록 DFG · 회색 DC", "red dashed = input · violet SHG · blue SFG · green DFG · grey DC"), p.x + 2, p.y + 32, p.w - 4, { color: c.muted, size: 10.5 });
      const { X, Y } = axes(ctx, c, box, [0, vmax], [0, 1.25], { xt: [0, 400, 800, 1200].map(v => [v, v + ""]), yt: [], xlabel: tr("frequency ν (THz)", "frequency ν (THz)") });
      [[n1, S.l1], [n2, S.l2]].forEach(([v]) => { ctx.save(); ctx.strokeStyle = c.fa; ctx.lineWidth = 1.3; ctx.setLineDash([3, 3]); ctx.strokeRect(X(v) - 4, Y(1.0), 8, Y(0) - Y(1.0)); ctx.restore(); });
      /* 막대를 그리고, label은 겹치지 않게 한 줄씩 올린다 / draw the bars, then lift labels to free rows so they do not overlap */
      const used = [];
      O.list.slice().sort((a, b) => a.v - b.v).forEach(o => {
        const lam = o.v > 0 ? 299792.458 / o.v : Infinity, col = KCOL(o.k, c), hh = o.a / (O.same ? 0.5 : 1) * 0.95;
        ctx.fillStyle = col; ctx.fillRect(X(o.v) - 5, Y(hh), 10, Y(0) - Y(hh));
        const lab = o.lab + (o.v > 0 ? " · " + fmtLam(lam) : ""), wd = lab.length * 6.1;
        const al = X(o.v) > box.l + box.w * 0.75 ? "right" : X(o.v) < box.l + box.w * 0.15 ? "left" : "center";
        const xa = Math.min(box.l + box.w - 2, Math.max(box.l + 2, X(o.v))), x0 = al === "right" ? xa - wd : al === "center" ? xa - wd / 2 : xa;
        let ly = Y(hh) - 6;
        for (let k = 0; k < 6 && used.some(u => x0 < u.x1 + 6 && x0 + wd > u.x0 - 6 && Math.abs(ly - u.y) < 13); k++) ly -= 14;
        used.push({ x0, x1: x0 + wd, y: ly });
        txt(ctx, lab, xa, ly, { color: o.k === "DC" ? c.ink : col, size: 10.5, align: al, w: "600" });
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
  /* 4절 예제의 식: 3 mm BBO, d_eff 2 pm/V, w = 0.3 mm에서 crystal이 만드는 405 nm photon/s (tools/ch06_theory_numbers.py 10번)
     §4 example formula: 405 nm photons/s made by 3 mm BBO, d_eff 2 pm/V, w = 0.3 mm (item 10 of tools/ch06_theory_numbers.py) */
  const K3 = 2 * (2 * Math.PI * PL_C / 810e-9) ** 2 * (2e-12) ** 2 * (3e-3) ** 2 / (8.8541878128e-12 * PL_C ** 3 * NO810 ** 3);
  const made3 = PmW => K3 * (PmW * 1e-3) ** 2 / (Math.PI * (0.3e-3) ** 2) / E405;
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
  const f = fig("cv3", w => (stacked(w, 260, 2, 20) ? 580 : 290), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 20, 260);
    { const p = P[0], bx = { l: p.x + 8, t: p.y + 50, w: p.w - 16, h: p.h - 92 };
      const cx0 = bx.l + CX0 * bx.w, cx1 = bx.l + CX1 * bx.w;
      ctx.save(); ctx.fillStyle = c.sigwash; ctx.strokeStyle = c.sig; ctx.fillRect(cx0, bx.t, cx1 - cx0, bx.h); ctx.strokeRect(cx0, bx.t, cx1 - cx0, bx.h); ctx.restore();
      txt(ctx, "BBO", (cx0 + cx1) / 2, bx.t + bx.h + 14, { color: c.sig, size: 11.5, w: "700", align: "center" });
      badge(ctx, bx.l + 9, p.y + 12, 1, c); fitTxt(ctx, tr("810 nm photon (ħω, 빨강)", "810 nm photons (ħω, red)"), bx.l + 22, p.y + 16, cx0 - bx.l - 10, { color: c.fa, size: 11, w: "700" });
      badge(ctx, cx0 + 9, p.y + 32, 2, c); fitTxt(ctx, tr("둘이 만나면 → 405 nm 하나 (2ħω, 보라)", "two meet → one 405 nm (2ħω, violet)"), cx0 + 22, p.y + 36, bx.l + bx.w - cx0 - 22, { color: c.vio, size: 11, w: "700" });
      S.ph.forEach(q => { if (q.x < 0 || q.x > 1) return; const X0 = bx.l + q.x * bx.w, Y0 = bx.t + q.y * bx.h;
        if (q.k === "v" && S.t - q.born < 0.5) { ctx.save(); ctx.strokeStyle = c.vio; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(X0, Y0, 5.5 + 16 * (S.t - q.born), 0, 2 * Math.PI); ctx.stroke(); ctx.restore(); }
        dot(ctx, X0, Y0, q.k === "v" ? 5.5 : 3.2, q.k === "v" ? c.vio : c.fa); });
      fitTxt(ctx, `${tr("최근 5초에 나간 405 photon", "405 photons out in the last 5 s")}: ${S.made.length} · ${tr("합쳐지는 비율은 보이게 약 10⁷배 과장", "merging exaggerated about 10⁷× to be visible")}`, bx.l, bx.t + bx.h + 32, bx.w, { color: c.muted, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 48, t: p.y + 50, w: p.w - 60, h: p.h - 88 };
      btitle(ctx, c, 3, tr("crystal이 만드는 405 nm ∝ P² (3 mm BBO, w = 0.3 mm, 4절)", "405 nm made in the crystal ∝ P² (3 mm BBO, w = 0.3 mm, §4)"), p.x + 2, p.y + 16, p.w - 4);
      const { X, Y } = axes(ctx, c, box, [0, 30], [0, 2.5], { xt: [0, 10, 20, 30].map(v => [v, v + ""]), yt: [0, 0.5, 1, 1.5, 2, 2.5].map(v => [v, v.toFixed(1)]), xlabel: tr("pump power P (mW)", "pump power P (mW)"), ylabel: tr("405 nm photon/s (×10⁹)", "405 nm photons/s (×10⁹)") });
      const cur = []; for (let i = 0; i <= 120; i++) { const x = i / 4; cur.push([X(x), Y(made3(x) / 1e9)]); }
      clipBox(ctx, box); line(ctx, cur, c.vio, 2); ctx.restore();
      /* P/2와 P: power 2배 → 출력 4배 / P/2 and P: twice the power → four times the output */
      const yP = Y(Math.min(2.5, made3(S.P) / 1e9)), yH = Y(made3(S.P / 2) / 1e9);
      line(ctx, [[X(S.P / 2), Y(0)], [X(S.P / 2), yH]], c.muted, 1, [3, 3]); line(ctx, [[X(S.P), Y(0)], [X(S.P), yP]], c.muted, 1, [3, 3]);
      dot(ctx, X(S.P / 2), yH, 5, c.bg, c.vio);
      dot(ctx, X(S.P), yP, 6.5, c.vio, c.ink);
      txt(ctx, "P/2", X(S.P / 2), Y(0) - 5, { color: c.muted, size: 10, align: "center" });
      if (made3(S.P) / 1e9 <= 2.5) txt(ctx, tr("×4 (power ×2)", "×4 (power ×2)"), X(S.P) + 8, (yP + yH) / 2, { color: c.vio, size: 11, w: "700" }); }
  });
  function upd() {
    const n = S.P * 1e-3 / E810, N = made3(S.P);
    $("r3").textContent = `${S.P} mW = ${sci(n)} ${tr("photon/s (810 nm)", "photons/s (810 nm)")} · ${tr("crystal이 만드는 405 nm (4절 예제)", "405 nm made in the crystal (§4 example)")} = ${sci(N)} /s\n` +
      `${tr("power 2배 → 출력", "twice the power → output")} ×4 · ${tr("효율 η도 P에 비례", "the efficiency η itself ∝ P")} (η = ${sci(N * E405 / (S.P * 1e-3))})`;
    paint(f);
  }
  const A = animate(f, step, () => S.run);
  bindRange("i3p", "o3p", v => v.toFixed(1) + " mW", v => { S.P = v; upd(); A.kick(); });
  $("b3run").addEventListener("click", e => { S.run = !S.run; setPressed(e.currentTarget, S.run); e.currentTarget.textContent = S.run ? tr("멈춤", "Pause") : tr("재생", "Run"); A.kick(); });
  $("b3run").textContent = tr("멈춤", "Pause");
  S.P = +$("i3p").value;
  for (let i = 0; i < 160; i++) step(0.02);   // 처음부터 crystal에 photon이 차 있게 / start with photons already in the crystal
  upd();
})();

/* ───────────── 3절 (2): log-log 축의 거듭제곱 법칙과 그것을 휘게 하는 둘 (교과서 예; tools/ch06_theory_numbers.py 12번)
   §3 (2) a power law on log-log axes and the two things that bend it (textbook example; item 12 of tools/ch06_theory_numbers.py)
   5장 5절의 model diode: I_th = 30 mA, 1.0 mW/mA → 5, 10, 20 mW = 35, 40, 50 mA / the chapter 5 §5 model diode ───────────── */
(function () {
  const S = { m: "sub" };
  const PS = [5, 10, 20], N0 = 400, BG = 2000, ITH = 30, ETA = 1.0;     // N = 400 P² (P in mW) → 1.0×10⁴, 4.0×10⁴, 1.6×10⁵
  const Nt = P => N0 * P * P;
  const slope = (x0, y0, x1, y1) => LOG10(y1 / y0) / LOG10(x1 / x0);
  const f = fig("cv3c", w => (w >= 640 ? 330 : 370), (ctx, w, h, c) => {
    const cur = S.m === "cur", bg = S.m === "bg";
    const box = { l: 58, t: 72, w: w - 76, h: h - 116 };
    const xr = cur ? [LOG10(30), LOG10(60)] : [LOG10(3), LOG10(30)], yr = [3, 5.6];
    const xt = cur ? [30, 35, 40, 50, 60].map(v => [LOG10(v), v + ""]) : [3, 5, 10, 20, 30].map(v => [LOG10(v), v + ""]);
    const { X, Y } = axes(ctx, c, box, xr, yr, { xt, yt: decades(3, 5), xlabel: cur ? tr("diode 구동 전류 I (mA, log)", "diode drive current I (mA, log)") : tr("pump power P (mW, log)", "pump power P (mW, log)"), ylabel: tr("count rate N (/s, log)", "count rate N (/s, log)") });
    const xv = P => (cur ? ITH + P / ETA : P);   // 그리는 x 값 / the x value plotted
    clipBox(ctx, box);
    /* 기준: background 없는 기울기 2 직선 / reference: the slope-2 line without background */
    const ref = []; for (let i = 0; i <= 100; i++) { const P = cur ? 0.3 + i / 100 * 29.7 : 3 * Math.pow(10, i / 100); ref.push([X(LOG10(xv(P))), Y(LOG10(Nt(P)))]); }
    if (bg) {
      line(ctx, [[box.l, Y(LOG10(BG))], [box.l + box.w, Y(LOG10(BG))]], c.muted, 1.6, [6, 4]);
      line(ctx, ref, c.muted, 1.2, [2, 3]);
      const raw = []; for (let i = 0; i <= 100; i++) { const P = 3 * Math.pow(10, i / 100); raw.push([X(LOG10(P)), Y(LOG10(Nt(P) + BG))]); }
      line(ctx, raw, c.vio, 1.4);
    } else line(ctx, ref, cur ? c.vio : c.ok, cur ? 1.4 : 2.2);
    /* 맞춘 직선 (양 끝 점을 이은 기울기 = 세 점의 least-squares 기울기) / fitted line (end-to-end slope = least-squares slope of the three points) */
    const pts = PS.map(P => [xv(P), Nt(P) + (bg ? BG : 0)]);
    const b = slope(pts[0][0], pts[0][1], pts[2][0], pts[2][1]);
    if (bg || cur) { const [x0, y0] = pts[0], ext = k => [X(LOG10(x0) + k), Y(LOG10(y0) + b * k)];
      line(ctx, [ext(-0.4), ext(0.6)], c.ok, 2.2, cur ? [7, 4] : null); }
    ctx.restore();
    pts.forEach(([x, y]) => dot(ctx, X(LOG10(x)), Y(LOG10(y)), 5.5, c.vio, c.ink));
    /* 이름과 번호 / labels and badges */
    if (S.m === "sub") {
      btitle(ctx, c, 1, tr("background를 뺀 count: 기울기 b = 2인 직선", "counts with the background subtracted: a straight line of slope b = 2"), 6, 18, w - 12);
      fitTxt(ctx, tr("P ×2마다 N ×4 → b = log 4 / log 2 = 2.00 (초록 직선)", "every P ×2 gives N ×4 → b = log 4 / log 2 = 2.00 (green line)"), 28, 38, w - 34, { color: c.ok, size: 11, w: "600" });
    } else if (bg) {
      btitle(ctx, c, 2, tr("background 2000 /s를 그대로 두면 낮은 power 쪽이 눕는다", "leave a 2000 /s background in and the low-power end flattens"), 6, 18, w - 12);
      fitTxt(ctx, tr(`맞춘 기울기 ${b.toFixed(2)} (초록) · 굵은 회색 점선 = background 2000 /s · 가는 회색 점선 = 뺀 값 (기울기 2)`, `fitted slope ${b.toFixed(2)} (green) · thick grey dashed = background 2000 /s · thin grey dotted = subtracted (slope 2)`), 28, 38, w - 34, { color: c.muted, size: 11 });
      txt(ctx, "background 2000 /s", box.l + box.w - 4, Y(LOG10(BG)) - 6, { color: c.muted, size: 10.5, w: "700", align: "right" });
      txt(ctx, "17%", X(LOG10(5)) + 9, Y(LOG10(Nt(5) + BG)) + 16, { color: c.muted, size: 10.5, w: "700" });
    } else {
      btitle(ctx, c, 3, tr("x축을 전류로: 직선이 휘고 기울기도 2가 아니다", "current on the x axis: the line bends and the slope is not 2"), 6, 18, w - 12);
      fitTxt(ctx, tr(`5장 model diode (I_th = 30 mA, 1.0 mW/mA): 5, 10, 20 mW = 35, 40, 50 mA · 끝점 기울기 ${b.toFixed(1)} (초록 점선)`, `chapter 5 model diode (I_th = 30 mA, 1.0 mW/mA): 5, 10, 20 mW = 35, 40, 50 mA · end-to-end slope ${b.toFixed(1)} (green dashed)`), 28, 38, w - 34, { color: c.muted, size: 11 });
      line(ctx, [[X(LOG10(ITH)) + 1, box.t], [X(LOG10(ITH)) + 1, box.t + box.h]], c.fa, 1.4, [4, 3]);
      txt(ctx, "I_th", X(LOG10(ITH)) + 6, box.t + 14, { color: c.fa, size: 10.5, w: "700" });
    }
    pts.forEach(([x, y], i) => { const near = X(LOG10(x)) - box.l < 130;
      txt(ctx, (cur ? x + " mA" : PS[i] + " mW") + " · " + sci(y, 2), X(LOG10(x)) + (near ? 8 : -8), Y(LOG10(y)) + (near ? 16 : -9), { color: c.ink, size: 10, mono: true, align: near ? "left" : "right" }); });
  });
  function upd() {
    const pts = PS.map(P => Nt(P) + (S.m === "bg" ? BG : 0));
    $("r3c").textContent = S.m === "sub" ? tr(`5, 10, 20 mW → ${pts.map(v => sci(v, 1)).join(", ")} /s · 비 4.00, 4.00 → b = 2.00`, `5, 10, 20 mW → ${pts.map(v => sci(v, 1)).join(", ")} /s · ratios 4.00, 4.00 → b = 2.00`)
      : S.m === "bg" ? tr(`background 그대로: ${pts.map(v => v.toLocaleString("en-US")).join(", ")} /s · 비 ${(pts[1] / pts[0]).toFixed(2)}, ${(pts[2] / pts[1]).toFixed(2)} → 맞춘 기울기 ${slope(5, pts[0], 20, pts[2]).toFixed(2)}\n5 mW에서 background가 count의 ${(BG / pts[0] * 100).toFixed(0)}%: 맞추기 전에 뺀다`,
                                    `background left in: ${pts.map(v => v.toLocaleString("en-US")).join(", ")} /s · ratios ${(pts[1] / pts[0]).toFixed(2)}, ${(pts[2] / pts[1]).toFixed(2)} → fitted slope ${slope(5, pts[0], 20, pts[2]).toFixed(2)}\nat 5 mW the background is ${(BG / pts[0] * 100).toFixed(0)}% of the count: subtract it before fitting`)
      : tr(`같은 세 점을 전류 35, 40, 50 mA에 그리면: 이웃 기울기 ${slope(35, pts[0], 40, pts[1]).toFixed(1)}, ${slope(40, pts[1], 50, pts[2]).toFixed(1)} → 직선이 아니다\npower는 전류에 대해 직선이지만 0이 아니라 I_th = 30 mA에서 시작한다 (5장 5절)`,
           `the same three points plotted at 35, 40, 50 mA: neighbouring slopes ${slope(35, pts[0], 40, pts[1]).toFixed(1)}, ${slope(40, pts[1], 50, pts[2]).toFixed(1)} → not a straight line\nthe power is a straight line in current, but it starts at I_th = 30 mA, not at 0 (chapter 5 §5)`);
    paint(f);
  }
  bindSeg("gLL", v => { S.m = v; upd(); });
  upd();
})();

/* ───────────── 3절 (3): photon 예산 (model, 교과서 숫자; tools/ch06_theory_numbers.py 13번) / §3 (3) photon budget (model, textbook numbers; item 13 of tools/ch06_theory_numbers.py) ───────────── */
(function () {
  const S = { w: 0.3, t: 0.5, c: 0.02, d: 0.1, P: 20 };
  const K = 2 * (2 * Math.PI * PL_C / 810e-9) ** 2 * (2e-12) ** 2 * (3e-3) ** 2 / (8.8541878128e-12 * PL_C ** 3 * NO810 ** 3);
  /* [이름, 값, 색, 번호 (글의 ①–④), 앞 단계에 곱한 비율] / [label, value, colour, badge (①–④ of the text), factor from the stage before] */
  const stages = () => { const pump = S.P * 1e-3 / E810, made = K * (S.P * 1e-3) ** 2 / (Math.PI * (S.w * 1e-3) ** 2) / E405; return [
    [tr("pump photon (810 nm)", "pump photons (810 nm)"), pump, c => c.fa, 0, 0], [tr("crystal이 만든 405 nm", "405 nm made in the crystal"), made, c => c.vio, 1, 0],
    [tr("분리 (prism + filter) 뒤", "after separation (prism + filter)"), made * S.t, c => c.vio, 2, S.t], [tr("fiber 뒤", "after the fiber"), made * S.t * S.c, c => c.vio, 3, S.c], [tr("SPD가 셈", "counted by the SPD"), made * S.t * S.c * S.d, c => c.ok, 4, S.d]]; };
  const f = fig("cv3b", w => (w >= 640 ? 280 : 320), (ctx, w, h, c) => {
    const lw = Math.min(200, w * 0.38), box = { l: lw, t: 44, w: w - lw - 18, h: h - 80 }, st = stages();
    fitTxt(ctx, tr("crystal에서 counter까지: 단계마다 남는 photon/s (20 mW, 3 mm BBO; 막대 끝 괄호 = 그 단계의 통과 비율)", "from the crystal to the counter: photons/s left at each stage (20 mW, 3 mm BBO; bracket = pass fraction of that stage)"), 4, 16, w - 8, { color: c.ink, size: 11.5, w: "700" });
    const { X } = axes(ctx, c, box, [3, 18], [0, st.length], { xt: decades(3, 18).filter((_, i) => i % 3 === 0), yt: [], xlabel: tr("photon/s (log)", "photons/s (log)") });
    /* 10⁶/s: single-photon counting의 상한 (3장 3절) / the limit of single-photon counting (chapter 3 §3) */
    line(ctx, [[X(6), box.t - 6], [X(6), box.t + box.h]], c.muted, 1.2, [4, 3]);
    txt(ctx, tr("10⁶/s: counting 상한", "10⁶/s: counting limit"), X(6) + 4, box.t - 6, { color: c.muted, size: 10, w: "600" });
    const bh = box.h / st.length;
    st.forEach(([lab, v, col, n, k], i) => { const y = box.t + i * bh + bh * 0.18, lv = Math.max(3, LOG10(v)), cy = y + bh * 0.42;
      ctx.fillStyle = col(c); ctx.globalAlpha = 0.85; ctx.fillRect(X(3), y, X(lv) - X(3), bh * 0.64); ctx.globalAlpha = 1;
      if (n) badge(ctx, 12, cy - 4, n, c);
      fitTxt(ctx, lab, box.l - 6, cy, lw - 32, { color: c.ink, size: 10.5, align: "right" });
      const vt = sci(v) + (k ? `  (×${k < 0.1 ? k.toFixed(3) : k.toFixed(2)})` : "");
      const inside = X(lv) + 4 + vt.length * 6.3 > box.l + box.w;   // 자리가 없으면 막대 안에 흰 글자로 / no room → white text inside the bar
      txt(ctx, vt, inside ? X(lv) - 5 : X(lv) + 4, y + bh * 0.46, { color: inside ? "#fff" : c.ink, size: 10, mono: true, w: "600", align: inside ? "right" : "left" }); });
  });
  function upd() { const st = stages(), pred = st[4][1];
    $("r3b").textContent = `${tr("20 mW에서", "At 20 mW")}: ${tr("crystal이 만든 405 nm", "405 nm made in the crystal")} ${sci(st[1][1])}/s (w = ${S.w.toFixed(2)} mm, d_eff 2 pm/V, L 3 mm) · ${tr("SPD가 세는 수", "counted by the SPD")} ${sci(pred)}/s\n` +
      `${tr("전체 수집 × detection efficiency", "overall collection × detection")} = ${sci(S.t * S.c * S.d)} · ${tr("pump photon", "one count per")} ${sci(st[0][1] / pred)}${tr("개에 count 하나", " pump photons")}` +
      (pred >= 0.995e6 ? `\n${tr("10⁶/s 이상: single-photon counting의 상한 (dead time, 3장 3절)", "10⁶/s or more: the limit of single-photon counting (dead time, chapter 3 §3)")}` : "");
    paint(f); }
  bindRange("i3w", "o3w", v => v.toFixed(2) + " mm", v => { S.w = v; upd(); });
  bindRange("i3t", "o3t", v => (v * 100).toFixed(0) + "%", v => { S.t = v; upd(); });
  bindRange("i3c", "o3c", v => (v * 100).toFixed(1) + "%", v => { S.c = v; upd(); });
  bindRange("i3d", "o3d", v => (v * 100).toFixed(0) + "%", v => { S.d = v; upd(); });
  S.w = +$("i3w").value; S.t = +$("i3t").value; S.c = +$("i3c").value; S.d = +$("i3d").value; upd();
})();

/* ───────────── 4절: Maxwell 방정식에서 coupled-amplitude 식까지 (단계별) / §4 from Maxwell's equations to the coupled-amplitude equation (step by step) ───────────── */
/* 누르면 돌고 다시 누르면 멈춘다. 화면에서 벗어나면 쉰다. 움직임 줄이기 설정이면 한 번에 많이 계산한다 (ch12.js와 같은 도구)
   Press to run, press again to pause; rests while off screen; with reduced motion one big step instead (same helper as ch12.js) */
function playLoop(f, btn, step, labels) {
  let on = false, raf = 0, last = 0, vis = true;
  const setLab = () => { btn.textContent = on ? labels[1] : labels[0]; setPressed(btn, on); };
  const loop = t => { const dt = Math.min(0.05, (t - last) / 1000); last = t; if (step(dt) === false) on = false; paint(f); raf = on && vis ? requestAnimationFrame(loop) : 0; if (!on) setLab(); };
  const go = () => { if (on && vis && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  if ("IntersectionObserver" in window) new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; go(); })).observe(f.cv);
  btn.addEventListener("click", () => {
    if (REDUCED) { for (let i = 0; i < 60; i++) if (step(0.05) === false) break; paint(f); return; }
    on = !on; setLab(); go();
  });
  setLab();
  return { stop() { on = false; setLab(); }, get on() { return on; } };
}
/* log 눈금의 가로 막대 (이름은 왼쪽에 줄 바꿈) / horizontal bars on a log scale (labels wrapped on the left)
   items: [이름/label, 값/value, 색/colour, 값 글/value text]; 값이 0이면 막대 없이 글만 / value 0 → text only, no bar */
function hBarsLog(ctx, c, box, items, lo, hi, xlabel) {
  const lw = Math.min(210, box.w * 0.42), bx = { l: box.l + lw, t: box.t, w: box.w - lw - 8, h: box.h - 34 };
  const { X } = axes(ctx, c, bx, [lo, hi], [0, items.length], { xt: decades(lo, hi).filter((_, i, a) => a.length <= 7 || i % 2 === 0), yt: [], xlabel });
  const bh = bx.h / items.length;
  items.forEach(([lab, v, col_, vt], i) => {
    const y = bx.t + i * bh, cy = y + bh / 2;
    wrapTxt(ctx, lab, box.l, cy - 3, lw - 10, 13, { color: c.ink, size: 10.5 });
    if (v > 0) { const lv = Math.max(lo, Math.min(hi, LOG10(v)));
      ctx.save(); ctx.fillStyle = col_; ctx.globalAlpha = 0.85; ctx.fillRect(X(lo), cy - bh * 0.28, X(lv) - X(lo), bh * 0.56); ctx.restore();
      txt(ctx, vt, Math.min(X(lv) + 5, bx.l + bx.w - 4), cy + 4, { color: c.ink, size: 10.5, mono: true, w: "600", align: X(lv) + 5 > bx.l + bx.w - 70 ? "right" : "left" }); }
    else txt(ctx, vt, X(lo) + 6, cy + 4, { color: col_, size: 10.5, mono: true, w: "600" });
  });
}
(function () {
  const S = { st: 1, m: "match", t: 0 };
  const EPS0 = 8.8541878128e-12, c0 = PL_C;
  /* tools/ch06_theory_numbers.py 2–5번과 같은 계산 / same calculation as items 2–5 of tools/ch06_theory_numbers.py */
  const n = NO810, wO = 2 * Math.PI * c0 / 810e-9, kO = n * wO / c0, k2 = 2 * kO;
  const no405 = bbo(0.405)[0], dkU = 4 * Math.PI * (no405 - NO810) / 810e-9, LcU = Math.PI / dkU, k2U = 2 * Math.PI * no405 / 405e-9;
  const L = 3e-3, I = 0.02 / (Math.PI * 0.3e-3 ** 2), Eo = Math.sqrt(I / (2 * n * EPS0 * c0)), d = 2e-12;
  const kap = 2 * wO * d / (n * c0), rate = kap * Eo * Eo, src = 2 * d * Eo / (n * n - 1), dkB = 2 * kO + k2;
  const lamIn = 405e-9 / n, lamInU = 405e-9 / no405;
  const M = () => S.m === "match";
  const Z = () => (M() ? L : 4 * LcU);                                                       // 그림에 보이는 길이 / length shown
  const amp = z => (M() ? rate * z : 2 * rate / dkU * Math.sin(dkU * z / 2));               // E2ω(z)의 부호 있는 크기 (V/m) / signed size of E2ω(z)
  const envMax = () => (M() ? rate * L : 2 * rate / dkU);
  const fmtLen = m => (m >= 1e-3 ? (m * 1e3).toFixed(m >= 1e-2 ? 0 : 1) + " mm" : m >= 1e-6 ? (m * 1e6).toFixed(m >= 1e-5 ? 1 : 2) + " µm" : (m * 1e9).toFixed(0) + " nm");
  /* 단계마다 readout: 2–3줄 (숫자는 위 예제와 같다) / readout per step: 2–3 lines (numbers as in the example above) */
  const STEP = {
    1: () => tr(`D = ε₀n²E + P_NL을 Maxwell 방정식에 넣으면: ∇²E − (n²/c²)∂²E/∂t² = (1/ε₀c²)∂²P_NL/∂t²\n선형 dipole은 속도 c/n만 정한다. 2ω로 떠는 P_NL이 새 파동의 source다.\n20 mW, w = 0.3 mm: |E_ω| = ${Eo.toFixed(0)} V/m, P_NL = 선형 polarization의 ${sci(src, 1)}배. 작지만 새 frequency라 지워 줄 것이 없다.`,
                `Put D = ε₀n²E + P_NL into Maxwell's equations: ∇²E − (n²/c²)∂²E/∂t² = (1/ε₀c²)∂²P_NL/∂t²\nThe linear dipoles only set the speed c/n. P_NL, oscillating at 2ω, is the source of the new wave.\n20 mW, w = 0.3 mm: |E_ω| = ${Eo.toFixed(0)} V/m, P_NL = ${sci(src, 1)} of the linear polarization. Tiny, but at a new frequency nothing cancels it.`),
    2: () => M() ? tr(`405 nm 파동 = E_{2ω}(z) · e^i(k_{2ω}z − 2ωt) + c.c.\ncarrier는 λ/n = ${(lamIn * 1e9).toFixed(1)} nm마다 되풀이된다. phase matching이면 envelope는 crystal 전체 (3 mm = carrier ${(L / lamIn).toFixed(0)}개)에 걸쳐 직선으로 자란다.`,
                                 `405 nm wave = E_{2ω}(z) · e^i(k_{2ω}z − 2ωt) + c.c.\nThe carrier repeats every λ/n = ${(lamIn * 1e9).toFixed(1)} nm. Phase-matched, the envelope grows in a straight line over the whole crystal (3 mm = ${(L / lamIn).toFixed(0)} carrier wavelengths).`)
                       : tr(`matching 없음 (Δn = ${(no405 - NO810).toFixed(4)}): envelope는 L_c = ${fmtLen(LcU)}마다 되돌아간다.\n그래도 carrier λ/n = ${(lamInU * 1e9).toFixed(1)} nm의 ${(LcU / lamInU).toFixed(1)}배라 여전히 "천천히" 변한다. 그림: 처음 4 L_c = ${fmtLen(4 * LcU)}.`,
                            `Not matched (Δn = ${(no405 - NO810).toFixed(4)}): the envelope turns back every L_c = ${fmtLen(LcU)}.\nThat is still ${(LcU / lamInU).toFixed(1)} carrier wavelengths (λ/n = ${(lamInU * 1e9).toFixed(1)} nm), so it still changes "slowly". Picture: the first 4 L_c = ${fmtLen(4 * LcU)}.`),
    3: () => M() ? tr(`∂²/∂z²(envelope × carrier) = (E″ + 2ik E′ − k²E)·e^(ikz). k²E는 n²Ω²E/c²와 정확히 지워진다 (k = nΩ/c).\nphase matching이면 envelope가 직선 → E″ = 0. 남는 2k|E′|는 z = L에서 k²|E|의 ${sci(2 / (k2 * L), 1)}.`,
                                 `∂²/∂z²(envelope × carrier) = (E″ + 2ik E′ − k²E)·e^(ikz). The k²E term cancels n²Ω²E/c² exactly (k = nΩ/c).\nPhase-matched, the envelope is a straight line → E″ = 0. The kept 2k|E′| is ${sci(2 / (k2 * L), 1)} of k²|E| at z = L.`)
                       : tr(`matching 없음: E″ = iΔk·E′ → 버리는 항 / 남기는 항 = Δk/(2k) = ${(dkU / (2 * k2U)).toFixed(4)}, 1%보다 작다.\nenvelope 최댓값에서 k²|E|에 대한 비: 남김 ${sci(dkU / k2U, 1)}, 버림 ${sci(dkU * dkU / (2 * k2U * k2U), 1)}.`,
                            `Not matched: E″ = iΔk·E′ → dropped/kept = Δk/(2k) = ${(dkU / (2 * k2U)).toFixed(4)}, below 1%.\nRelative to k²|E| at the envelope maximum: kept ${sci(dkU / k2U, 1)}, dropped ${sci(dkU * dkU / (2 * k2U * k2U), 1)}.`),
    4: () => tr(`z에 대한 1차 식에는 뒤로 가는 파동이 없다. 뒤쪽은 Δk = 2 k_ω + k_{2ω} = ${sci(dkB, 1)} /m: 화살표가 ${(Math.PI / dkB * 1e9).toFixed(0)} nm마다 돌아서서 합이 지름 ${(2 / dkB * 1e6).toFixed(3)} µm 원을 못 벗어난다.\n앞쪽은 (matching이면) 3 mm까지 자란다 → 뒤/앞 power ≤ (2/(Δk L))² = ${sci((2 / (dkB * L)) ** 2, 1)}.`,
                `A first-order equation in z has no backward wave. Backwards, Δk = 2 k_ω + k_{2ω} = ${sci(dkB, 1)} /m: the arrows turn back every ${(Math.PI / dkB * 1e9).toFixed(0)} nm and the sum stays on a circle ${(2 / dkB * 1e6).toFixed(3)} µm across.\nForward (matched) it grows over 3 mm → backward/forward power ≤ (2/(Δk L))² = ${sci((2 / (dkB * L)) ** 2, 1)}.`),
    5: () => M() ? tr(`d E_{2ω}/dz = κE_ω²·e^(iΔkz), |κ| = 2ωd/(nc) = ${sci(kap, 2)} V⁻¹: 1 m마다 ${rate.toFixed(0)} V/m.\n3 mm에서 |E_{2ω}| = ${(rate * L).toFixed(3)} V/m, η = (${(rate * L).toFixed(3)}/${Eo.toFixed(0)})² = ${sci((rate * L / Eo) ** 2, 1)}: 위 예제와 같다.`,
                                 `d E_{2ω}/dz = κE_ω²·e^(iΔkz) with |κ| = 2ωd/(nc) = ${sci(kap, 2)} V⁻¹: ${rate.toFixed(0)} V/m per metre.\nAt 3 mm |E_{2ω}| = ${(rate * L).toFixed(3)} V/m and η = (${(rate * L).toFixed(3)}/${Eo.toFixed(0)})² = ${sci((rate * L / Eo) ** 2, 1)}: the example above.`)
                       : tr(`matching 없음: 조각의 화살표가 돌아서서 |E_{2ω}| ≤ 2|κ||E_ω|²/Δk = ${sci(2 * rate / dkU, 1)} V/m (L_c, 3 L_c, …에서 최대).\n초록 점선: 같은 길이에서 phase matching일 때.`,
                            `Not matched: the slices' arrows turn back, so |E_{2ω}| ≤ 2|κ||E_ω|²/Δk = ${sci(2 * rate / dkU, 1)} V/m (maxima at L_c, 3 L_c, …).\nGreen dashed: the phase-matched growth over the same length.`)
  };
  /* 단계 제목 (글의 1–5와 같다) / step titles (same as items 1–5 of the text) */
  const TITLE = {
    1: tr("source: 2ω로 떠는 dipole P_NL이 새 파동을 만든다 (4.1–4.6)", "source: dipoles P_NL oscillating at 2ω make a new wave (4.1–4.6)"),
    2: tr("envelope × carrier: 405 nm 파동 = 천천히 변하는 E_{2ω}(z) × 빠른 진동 (4.7–4.8)", "envelope × carrier: the 405 nm wave = slow E_{2ω}(z) × fast oscillation (4.7–4.8)"),
    3: tr("SVEA: 한 wavelength 안에서 envelope는 거의 그대로 → E″를 버린다 (4.9–4.12)", "SVEA: within one wavelength the envelope hardly changes → drop E″ (4.9–4.12)"),
    4: tr("앞으로만: 뒤로 가는 파동은 쌓이지 않는다 (4.13)", "forward only: a backward wave never builds up (4.13)"),
    5: tr("자람: 조각 dz마다 작은 405 nm 파동을 더한다 → L² sinc² (4.14–4.17)", "growth: add a small 405 nm wave for every slice dz → L² sinc² (4.14–4.17)")
  };
  /* 위: crystal 그림 / top: the crystal picture */
  function picture(ctx, c, p) {
    const tl = S.st === 1 || S.st === 4 ? tr("빨강 = pump E_ω (810 nm), 보라 화살표 = 2ω로 떠는 nonlinear dipole P_NL (pump의 phase 2 k_ω z를 따라 행진)", "red = pump E_ω (810 nm), violet arrows = nonlinear dipoles P_NL at 2ω (they march with the pump phase 2 k_ω z)")
      : tr(`보라 = 405 nm electric field = envelope(점선) × carrier (carrier는 36개로 그림, 실제 ${M() ? (L / lamIn).toFixed(0) : (4 * LcU / lamInU).toFixed(0)}개)`, `violet = 405 nm field = envelope (dashed) × carrier (carrier drawn with 36 wavelengths; real: ${M() ? (L / lamIn).toFixed(0) : (4 * LcU / lamInU).toFixed(0)})`);
    btitle(ctx, c, S.st, TITLE[S.st], p.x + 2, p.y + 14, p.w - 4);
    const nl = wrapTxt(ctx, tl, p.x + 4, p.y + 33, p.w - 8, 13, { color: c.muted, size: 10.5 });
    const bx = { l: p.x + 10, t: p.y + 30 + nl * 13, w: p.w - 20, h: p.h - 50 - nl * 13 }, mid = bx.t + bx.h / 2, A = bx.h / 2 - 6;
    ctx.save(); ctx.fillStyle = c.sigwash; ctx.fillRect(bx.l, bx.t, bx.w, bx.h); ctx.strokeStyle = c.sig; ctx.lineWidth = 1; ctx.strokeRect(bx.l, bx.t, bx.w, bx.h); ctx.restore();
    txt(ctx, "z = 0", bx.l, bx.t + bx.h + 13, { color: c.muted, size: 10.5, mono: true });
    txt(ctx, "z = " + fmtLen(Z()), bx.l + bx.w, bx.t + bx.h + 13, { color: c.muted, size: 10.5, mono: true, align: "right" });
    const ph = Math.PI * S.t;   // 그림의 pump phase: 2초에 한 주기 / drawn pump phase: one cycle per 2 s
    clipBox(ctx, { l: bx.l, t: bx.t, w: bx.w, h: bx.h });
    if (S.st === 1 || S.st === 4) {
      const cyc = 9, pts = [];
      for (let i = 0; i <= 400; i++) { const u = i / 400; pts.push([bx.l + u * bx.w, mid - 0.5 * A * Math.cos(2 * Math.PI * cyc * u - ph)]); }
      line(ctx, pts, c.fa, 1.3);
      const N = Math.max(14, Math.min(30, Math.round(bx.w / 24)));
      for (let j = 0; j < N; j++) { const u = (j + 0.5) / N, x = bx.l + u * bx.w, v = Math.cos(2 * (2 * Math.PI * cyc * u - ph));
        if (Math.abs(v) > 0.1) arrow(ctx, x, mid, x, mid - 0.85 * A * v, c.vio, 1.8); dot(ctx, x, mid, 2.2, c.vio); }
      if (S.st === 4) [0.25, 0.55, 0.85].forEach(u => { const x = bx.l + u * bx.w, y = bx.t + 9;
        arrow(ctx, x + 4, y, x + 34, y, c.ok, 1.8); arrow(ctx, x - 4, y, x - 34, y, c.miss, 1.8); });
    } else {
      const cyc = 36, Zm = Z(), em = envMax(), pts = [], pe = [], pn = [];
      for (let i = 0; i <= 1000; i++) { const u = i / 1000, z = u * Zm, a = amp(z) / em, phi = M() ? 0 : dkU * z / 2, x = bx.l + u * bx.w;
        pts.push([x, mid - A * a * Math.cos(2 * Math.PI * cyc * u - 2 * ph + phi)]);
        if (i % 4 === 0) { pe.push([x, mid - A * Math.abs(a)]); pn.push([x, mid + A * Math.abs(a)]); } }
      line(ctx, pts, c.vio, 1.3); line(ctx, pe, c.vio, 1.4, [4, 3]); line(ctx, pn, c.vio, 1.4, [4, 3]);
    }
    ctx.restore();
    if (S.st === 3) { /* 확대 창: 실제 한 wavelength 반 / zoom window: 1.5 real wavelengths */
      /* 한 wavelength 반 동안 envelope가 변하는 비율 (해석적으로) / fraction by which the envelope changes over 1.5 wavelengths (analytic) */
      const u0 = 0.62, z0 = u0 * Z(), li = M() ? lamIn : lamInU;
      const slope = M() ? 1 : Math.sign(Math.cos(dkU * z0 / 2) * Math.sin(dkU * z0 / 2)), frac = M() ? 1.5 * li / z0 : 1.5 * li * (dkU / 2) * Math.abs(1 / Math.tan(dkU * z0 / 2));
      const zw = Math.min(170, bx.w * 0.4), zh = Math.min(96, bx.h - 6), zx = bx.l + bx.w - zw - 6, zy = bx.t + (bx.h - zh) / 2;
      const xm = bx.l + u0 * bx.w;
      ctx.save(); ctx.strokeStyle = c.ink; ctx.setLineDash([2, 2]); ctx.lineWidth = 1; ctx.strokeRect(xm - 4, mid - A, 8, 2 * A); ctx.restore();
      line(ctx, [[xm + 4, mid - A], [zx, zy]], c.muted, 0.8, [2, 2]); line(ctx, [[xm + 4, mid + A], [zx, zy + zh]], c.muted, 0.8, [2, 2]);
      ctx.save(); ctx.fillStyle = c.bg; ctx.fillRect(zx, zy, zw, zh); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.2; ctx.strokeRect(zx, zy, zw, zh); ctx.restore();
      const nz = wrapTxt(ctx, tr(`확대: λ/n의 1.5배, envelope 변화 ${(frac * 100).toFixed(frac < 0.01 ? 2 : 0)}%`, `zoom: 1.5 λ/n; envelope changes ${(frac * 100).toFixed(frac < 0.01 ? 2 : 0)}%`), zx + 5, zy + 13, zw - 10, 12, { color: c.ink, size: 10, w: "600" });
      const zt = zy + 6 + nz * 12, zm = zt + (zy + zh - zt) / 2, za = (zy + zh - zt) / 2 - 5, pz = [], ez = [];
      for (let i = 0; i <= 160; i++) { const s = i / 160, e = 1 + Math.sign(slope) * frac * (s - 0.5); pz.push([zx + 4 + s * (zw - 8), zm - za * e / (1 + frac) * Math.cos(2 * Math.PI * 1.5 * s - 2 * ph)]); ez.push([zx + 4 + s * (zw - 8), zm - za * e / (1 + frac)]); }
      line(ctx, pz, c.vio, 1.6); line(ctx, ez, c.vio, 1.2, [4, 3]);
    }
  }
  /* 아래: 단계마다 숫자 그림 / bottom: the numbers of each step */
  function numbers(ctx, c, p) {
    const box = { l: p.x + 4, t: p.y + 22, w: p.w - 8, h: p.h - 26 };
    if (S.st === 1) {
      txt(ctx, tr("polarization의 크기 (선형 = 1, log)", "size of the polarization (linear = 1, log)"), p.x + 4, p.y + 12, { color: c.ink, size: 11, w: "600" });
      hBarsLog(ctx, c, box, [[tr("선형 dipole ε₀(n²−1)E (ω)", "linear dipoles ε₀(n²−1)E (at ω)"), 1, c.muted, "1"], [tr("nonlinear dipole P_NL (2ω)", "nonlinear dipoles P_NL (at 2ω)"), src, c.vio, sci(src, 1)]], -10, 0, tr("상대 크기", "relative size"));
    } else if (S.st === 2) {
      txt(ctx, tr("두 길이 (µm, log)", "two lengths (µm, log)"), p.x + 4, p.y + 12, { color: c.ink, size: 11, w: "600" });
      const li = (M() ? lamIn : lamInU) * 1e6, le = (M() ? L : LcU) * 1e6;
      hBarsLog(ctx, c, box, [[tr("carrier: 405 nm의 λ/n", "carrier: λ/n of 405 nm"), li, c.vio, li.toFixed(3) + " µm"], [tr(M() ? "envelope가 자라는 길이: crystal L" : "envelope가 되돌아가는 길이 L_c", M() ? "envelope grows over the crystal L" : "envelope turns back every L_c"), le, M() ? c.ok : c.miss, le >= 100 ? le.toFixed(0) + " µm" : le.toFixed(2) + " µm"]], -1, 4, tr("길이 (µm)", "length (µm)"));
    } else if (S.st === 3) {
      txt(ctx, tr("∂²/∂z²(envelope × carrier)의 세 항, k²|E| = 1에 대한 크기 (log)", "the three terms of ∂²/∂z²(envelope × carrier), relative to k²|E| = 1 (log)"), p.x + 4, p.y + 12, { color: c.ink, size: 11, w: "600" });
      const kept = M() ? 2 / (k2 * L) : dkU / k2U, drop = M() ? 0 : dkU * dkU / (2 * k2U * k2U);
      hBarsLog(ctx, c, box, [[tr("k²E: n²Ω²E/c²와 지워짐", "k²E: cancels n²Ω²E/c²"), 1, c.muted, "1"], [tr("2ik dE/dz: 남김", "2ik dE/dz: kept"), kept, c.vio, sci(kept, 1)], [tr("d²E/dz²: 버림 (SVEA)", "d²E/dz²: dropped (SVEA)"), drop, c.ink, drop > 0 ? sci(drop, 1) : tr("0 (직선 envelope에서 정확히)", "0 (exactly, for a straight-line envelope)")]], -6, 0, tr("상대 크기", "relative size"));
    } else if (S.st === 4) {
      const half = p.w / 2;
      [[0, tr("앞으로: Δk = 2 k_ω − k_{2ω}", "forward: Δk = 2 k_ω − k_{2ω}"), M() ? 0 : dkU, Z(), M() ? c.ok : c.miss], [1, tr("뒤로: Δk = 2 k_ω + k_{2ω}", "backward: Δk = 2 k_ω + k_{2ω}"), dkB, 8 * Math.PI / dkB, c.miss]].forEach(([j, lab, dk, len, col_]) => {
        const q = { x: p.x + j * half, y: p.y, w: half - 6, h: p.h };
        txt(ctx, lab, q.x + 4, q.y + 12, { color: col_, size: 11, w: "600" });
        const N = 400, pts = [[0, 0]]; let x = 0, y = 0;
        for (let i = 0; i < N; i++) { const z = (i + 0.5) / N * len, a = dk * z; x += Math.cos(a) * len / N; y += Math.sin(a) * len / N; pts.push([x, y]); }
        let x0 = 0, x1 = 0, y0 = 0, y1 = 0; pts.forEach(([a, b]) => { x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); });
        const span = Math.max(x1 - x0, y1 - y0, 1e-15), aw = q.w - 30, ah = q.h - 70, sc = Math.min(aw, ah) / span;
        const ox = q.x + 15 + (aw - (x1 - x0) * sc) / 2 - x0 * sc, oy = q.y + 30 + (ah + (y1 - y0) * sc) / 2 + y0 * sc;
        const P2 = pts.map(([a, b]) => [ox + a * sc, oy - b * sc]);
        line(ctx, P2, col_, 1.5); arrow(ctx, P2[0][0], P2[0][1], P2[N][0], P2[N][1], c.vio, 2.2); dot(ctx, P2[0][0], P2[0][1], 3, c.ink);
        const far = Math.max(...pts.map(([a, b]) => Math.hypot(a, b)));
        const cap = j === 0 ? tr(`${fmtLen(len)}까지 · 0에서 가장 먼 곳 ${fmtLen(far)}`, `over ${fmtLen(len)} · farthest from 0: ${fmtLen(far)}`) : tr(`처음 ${fmtLen(len)}만 (4바퀴) · 원 지름 ${(2 / dkB * 1e6).toFixed(3)} µm`, `first ${fmtLen(len)} only (4 turns) · circle ${(2 / dkB * 1e6).toFixed(3)} µm across`);
        wrapTxt(ctx, cap, q.x + 4, q.y + q.h - 22, q.w - 8, 13, { color: c.muted, size: 10.5 });
      });
    } else {
      const Zm = Z(), ref = rate * Zm, ym = Math.max(ref, envMax()) * 1.12, mv = ym < 0.01, bx = { l: box.l + 52, t: box.t + 8, w: box.w - 84, h: box.h - 46 };
      txt(ctx, tr(`405 nm electric field |E_{2ω}(z)| (${mv ? "mV/m" : "V/m"})`, `405 nm field |E_{2ω}(z)| (${mv ? "mV/m" : "V/m"})`), p.x + 4, p.y + 12, { color: c.ink, size: 11, w: "600" });
      const tk = v => (Math.abs(v) < Zm * 1e-6 ? "0" : M() ? (v * 1e3).toFixed(1) + " mm" : (v * 1e6).toFixed(0) + " µm");
      const { X, Y } = axes(ctx, c, bx, [0, Zm], [0, ym], { xt: niceTicks(0, Zm, 4, tk), yt: niceTicks(0, ym, 4, v => (mv ? (v * 1e3).toFixed(1) : v.toFixed(2))), xlabel: tr("crystal 안 거리 z", "distance z in the crystal") });
      const pts = [], pm = []; for (let i = 0; i <= 500; i++) { const z = i / 500 * Zm; pts.push([X(z), Y(Math.abs(amp(z)))]); pm.push([X(z), Y(rate * z)]); }
      if (!M()) line(ctx, pm, c.ok, 1.4, [5, 4]);
      line(ctx, pts, c.vio, 2.4);
      /* matching: 끝값, 없음: L_c의 최댓값 / matched: the end value; not matched: the maximum at L_c */
      const zMk = M() ? Zm : LcU, vMk = Math.abs(amp(zMk));
      dot(ctx, X(zMk), Y(vMk), 5, c.vio, c.ink);
      bgTxt(ctx, c, (M() ? "" : "L_c: ") + (vMk < 0.01 ? (vMk * 1e3).toFixed(2) + " mV/m" : vMk.toFixed(3) + " V/m"), X(zMk) + (M() ? -8 : 0), Y(vMk) - (M() ? 9 : 14), { color: c.ink, size: 10.5, w: "600", align: M() ? "right" : "center" });
      if (!M()) txt(ctx, tr("초록 점선 = phase matching", "green dashed = phase-matched"), bx.l + 6, bx.t + 10, { color: c.ok, size: 10.5 });
    }
  }
  const f = fig("cvW", w => (w >= 600 ? 460 : 570), (ctx, w, h, c) => {
    const th = w >= 600 ? 210 : 250;
    picture(ctx, c, { x: 0, y: 0, w, h: th });
    numbers(ctx, c, { x: 0, y: th + 8, w, h: h - th - 8 });
    txt(ctx, tr(`${S.st}단계 / 5`, `step ${S.st} of 5`), w - 4, h - 4, { color: c.muted, size: 10, align: "right" });
  });
  function upd() {
    $("rW").textContent = STEP[S.st]();
    $("gWm").style.display = S.st === 1 ? "none" : "";   // 1단계에서는 crystal 선택이 아무것도 바꾸지 않는다 / the crystal choice changes nothing in step 1
    paint(f); }
  const A = animate(f, dt => { S.t += dt; });
  bindSeg("gWs", v => { S.st = +v; upd(); A.kick(); });
  bindSeg("gWm", v => { S.m = v; upd(); A.kick(); });
  upd();
})();

/* ───────────── 5절: phase matching, 화살표 걷기 / §5 phase matching, phasor walk ───────────── */
(function () {
  const S = { dn: 0, t: 0.6 };
  const Lum = () => Math.pow(10, S.t * LOG10(3000)); // 1 µm … 3 mm
  const fmtLen = um => (um < 1e-9 ? "0" : um >= 1000 ? (um / 1000).toFixed(2) + " mm" : um.toFixed(um < 10 ? 1 : 0) + " µm");
  const f = fig("cv4", w => (stacked(w, 260, 2, 20) ? 620 : 310), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 20, 260), L = Lum(), dk = 4 * Math.PI * S.dn / 0.81, Lc = dk > 0 ? Math.PI / dk : Infinity;
    /* 조각들의 합 E(z) ∝ ∫₀^z e^(iΔkz')dz' (complex 평면의 점) / the slice sum E(z) ∝ ∫₀^z e^(iΔkz')dz' (a point in the complex plane) */
    const pt = z => (dk < 1e-12 ? [z, 0] : [Math.sin(dk * z) / dk, (1 - Math.cos(dk * z)) / dk]);
    // ①② 왼쪽: 조각마다 화살표 하나 / left: one arrow per slice
    { const p = P[0], turns = dk * L / (2 * Math.PI);
      btitle(ctx, c, 1, tr("조각마다 작은 405 nm 화살표 (phasor)", "one small 405 nm arrow (phasor) per slice"), p.x + 2, p.y + 14, p.w - 4);
      fitTxt(ctx, tr("옅은 보라 = 조각 하나의 파동, 진한 보라 = 합 = 출력 amplitude", "light violet = one slice's wave, dark violet = the sum = output amplitude"), p.x + 2, p.y + 32, p.w - 4, { color: c.muted, size: 10.5 });
      const N = 600, pts = []; for (let i = 0; i <= N; i++) pts.push(pt(i / N * L));
      let x0 = 0, x1 = 0, y0 = 0, y1 = 0; pts.forEach(([a, b]) => { x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); });
      const top = p.y + 46, ph = p.h - 60, span = Math.max(x1 - x0, y1 - y0, 1e-9), sc = Math.min(p.w - 60, ph - 20) / span;
      const ox = p.x + 30 + (p.w - 60 - (x1 - x0) * sc) / 2 - x0 * sc, oy = top + 10 + (ph - 20 + (y1 - y0) * sc) / 2 + y0 * sc;
      const T = ([a, b]) => [ox + a * sc, oy - b * sc];
      if (turns <= 4) {
        /* 화살표 M개 (조각 묶음 하나에 하나) / M arrows (one per group of slices) */
        const M = Math.max(12, Math.round(10 * turns));
        for (let j = 0; j < M; j++) { const A0 = T(pt(j / M * L)), A1 = T(pt((j + 1) / M * L)); ctx.save(); ctx.globalAlpha = 0.55; arrow(ctx, A0[0], A0[1], A1[0], A1[1], c.vio, 1.4); ctx.restore(); }
        if (turns > 0.15) { const q = T(pt(Math.min(L, Lc) * 0.5)), lab = tr("조각마다 Δk·dz씩 더 돈다", "each slice turned Δk·dz further");
          ctx.save(); ctx.font = "600 10.5px system-ui, sans-serif"; const tw = ctx.measureText(lab).width * 1.06; ctx.restore();
          const xl = Math.min(q[0] + 28, p.x + p.w - tw - 4);
          badge(ctx, xl - 12, q[1] + 2, 2, c); bgTxt(ctx, c, lab, xl, q[1] + 6, { color: c.miss, w: "600" }); }
      } else line(ctx, pts.map(T), c.vio, 1, null);
      const E = T(pt(L)), O = T([0, 0]);
      arrow(ctx, O[0], O[1], E[0], E[1], c.vio, 2.6); dot(ctx, O[0], O[1], 3.5, c.ink);
      /* L_c: 원의 반대편 = 합이 가장 크다 / L_c: the far side of the circle = the largest sum */
      if (L >= Lc) { const q = T(pt(Lc)), lft = q[0] > p.x + p.w * 0.6; dot(ctx, q[0], q[1], 5, c.miss, c.ink);
        badge(ctx, q[0] + (lft ? -16 : 16), q[1] + 1, 3, c);
        txt(ctx, "z = L_c", q[0] + (lft ? -28 : 28), q[1] + 5, { color: c.miss, size: 11, w: "700", align: lft ? "right" : "left" }); }
      if (dk < 1e-12) txt(ctx, tr("Δk = 0: 모두 같은 방향 → 직선", "Δk = 0: all the same direction → a straight line"), p.x + p.w / 2, oy + 22, { color: c.ok, size: 11, w: "700", align: "center" }); }
    // ③④ 오른쪽: 거리에 따른 세기 / right: power versus distance
    { const p = P[1], box = { l: p.x + 46, t: p.y + 46, w: p.w - 76, h: p.h - 84 };
      fitTxt(ctx, tr("405 nm 세기 |E_{2ω}(z)|² (상대)", "405 nm power |E_{2ω}(z)|² (relative)"), p.x + 2, p.y + 14, p.w - 4, { color: c.ink, size: 12, w: "700" });
      badge(ctx, p.x + 11, p.y + 28, 4, c);
      fitTxt(ctx, tr("초록 점선 = Δk = 0일 때: ∝ z²", "green dashed = with Δk = 0: ∝ z²"), p.x + 24, p.y + 32, p.w - 26, { color: c.ok, size: 10.5, w: "600" });
      const I = z => (Math.abs(dk) < 1e-12 ? z * z : (2 * Math.sin(dk * z / 2) / dk) ** 2);
      let ymax = 0; for (let i = 0; i <= 400; i++) ymax = Math.max(ymax, I(i / 400 * L)); ymax *= 1.15;
      const { X, Y } = axes(ctx, c, box, [0, L], [0, ymax], { xt: niceTicks(0, L, 4, v => fmtLen(v)), yt: [], xlabel: tr("crystal 안 거리 z", "distance z in the crystal") });
      clipBox(ctx, box);
      /* L_c, 3 L_c, …: 최대 / maxima */
      if (isFinite(Lc)) for (let k = 1; k * Lc <= L && k < 40; k += 2) line(ctx, [[X(k * Lc), box.t], [X(k * Lc), box.t + box.h]], c.miss, 1, [3, 3]);
      const m = [], cur = []; for (let i = 0; i <= 400; i++) { const z = i / 400 * L; m.push([X(z), Y(z * z)]); cur.push([X(z), Y(I(z))]); }
      line(ctx, m, c.ok, 1.6, [5, 4]); line(ctx, cur, c.vio, 2.2); ctx.restore();
      if (isFinite(Lc) && Lc <= L) { badge(ctx, X(Lc) + 11, box.t + 10, 3, c); txt(ctx, "L_c = " + fmtLen(Lc), X(Lc) + 23, box.t + 14, { color: c.miss, size: 10.5, w: "700" }); }
    }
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

/* ───────────── 6절: birefringence와 phase matching 각 / §6 birefringence and the phase-matching angle ───────────── */
(function () {
  const S = { th: 15 };
  const [no2, ne2] = bbo(0.405);
  const f = fig("cv5", w => (stacked(w, 260, 2, 20) ? 680 : 340), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 20, 260), th = S.th / DEG, nE = neTheta(no2, ne2, th);
    // ①②③ 왼쪽: refractive index 면 (반지름 = 빨간 원과의 차이를 3.5배) / left: index surfaces (differences from the red circle ×3.5)
    { const p = P[0], cx = p.x + p.w * 0.42, cy = p.y + p.h / 2 + 10, R = Math.min(p.w * 0.6, p.h - 80) / 2 / 1.08, rr = n => R * (1 + 3.5 * (n / NO810 - 1));
      fitTxt(ctx, tr("방향마다의 refractive index (중심에서의 거리 = n)", "the refractive index for each direction (distance from the centre = n)"), p.x + 2, p.y + 14, p.w - 4, { color: c.ink, size: 12, w: "700" });
      line(ctx, [[cx, cy - rr(1.74)], [cx, cy + rr(1.74)]], c.muted, 1, [2, 3]);
      txt(ctx, "optic axis", cx + 4, cy + rr(1.74) - 2, { color: c.muted, size: 10.5 });
      ctx.save(); ctx.strokeStyle = c.fa; ctx.lineWidth = 1.8; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(cx, cy, rr(NO810), 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
      const el = []; for (let i = 0; i <= 360; i++) { const a = i / DEG, n = neTheta(no2, ne2, a); el.push([cx + rr(n) * Math.sin(a), cy - rr(n) * Math.cos(a)]); }
      line(ctx, el, c.vio, 2);
      const at = (n, a) => [cx + rr(n) * Math.sin(a), cy - rr(n) * Math.cos(a)];
      /* ① 빨간 원 / the red circle */
      const q1 = at(NO810, 222 / DEG); badge(ctx, q1[0] - 12, q1[1] + 8, 1, c);
      wrapTxt(ctx, tr("n_o(810) = 1.660: pump (o-ray), 모든 방향", "n_o(810) = 1.660: pump (o-ray), all directions"), p.x + 2, q1[1] + 24, Math.max(100, q1[0] - p.x), 13, { color: c.fa, size: 10.5, w: "600" });
      /* ② 보라 타원: θ = 0과 90°의 값 / the violet ellipse: values at θ = 0 and 90° */
      const qt = at(no2, 0), qs = at(ne2, Math.PI / 2);
      dot(ctx, qt[0], qt[1], 3, c.vio); dot(ctx, qs[0], qs[1], 3, c.vio);
      txt(ctx, "n_o(405) = 1.692 (θ = 0)", qt[0] - 8, qt[1] - 4, { color: c.vio, size: 10.5, w: "600", align: "right" });
      const xr2 = cx + rr(NO810) + 6;   // 빨간 원 밖에서 시작 / start outside the red circle
      badge(ctx, xr2 + 9, qs[1] - 16, 2, c);
      wrapTxt(ctx, "n_e(90°, 405) = 1.567: SH (e-ray)", xr2, qs[1] + 4, p.x + p.w - xr2 - 2, 13, { color: c.vio, size: 10.5, w: "600" });
      /* ③ 두 곡선이 만나는 곳 = θ_pm / where the two curves cross = θ_pm */
      const qm = at(NO810, TH0); dot(ctx, qm[0], qm[1], 5.5, c.ok, c.ink);
      badge(ctx, qm[0] + 18, qm[1] + 2, 3, c);
      txt(ctx, `θ_pm = ${(TH0 * DEG).toFixed(1)}°: Δn = 0`, qm[0] + 30, qm[1] + 6, { color: c.ok, size: 11, w: "700" });
      /* beam 방향과 θ / the beam direction and θ */
      const Lb = rr(1.76);
      line(ctx, [[cx, cy], [cx + Lb * Math.sin(th), cy - Lb * Math.cos(th)]], c.ink, 1.6);
      ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, 26, -Math.PI / 2, -Math.PI / 2 + th, false); ctx.stroke(); ctx.restore();
      txt(ctx, `θ = ${S.th.toFixed(1)}°`, cx + 30 * Math.sin(th / 2) + 4, cy - 30 * Math.cos(th / 2) - 2, { color: c.ink, size: 10.5, w: "700" });
      txt(ctx, "beam", cx + (Lb + 4) * Math.sin(th), cy - (Lb + 4) * Math.cos(th), { color: c.ink, size: 10.5, w: "700" });
      dot(ctx, ...at(NO810, th), 5, c.fa, c.ink);
      dot(ctx, ...at(nE, th), 5, c.vio, c.ink);
      fitTxt(ctx, tr("빨간 원과의 차이를 3.5배로 키워 그림 · 검은 선 = beam 방향", "differences from the red circle drawn 3.5× larger · black line = beam direction"), p.x + 2, p.y + p.h - 4, p.w - 4, { color: c.muted, size: 10 }); }
    // 오른쪽: refractive index 대 wavelength / right: index versus wavelength
    { const p = P[1], box = { l: p.x + 48, t: p.y + 46, w: p.w - 62, h: p.h - 84 };
      fitTxt(ctx, tr("wavelength로 보면: 405 nm의 보라 점이 빨간 점선 높이에 오면 Δn = 0", "vs wavelength: Δn = 0 when the violet point meets the red dashed line"), p.x + 2, p.y + 14, p.w - 4, { color: c.ink, size: 12, w: "700" });
      const { X, Y } = axes(ctx, c, box, [300, 900], [1.50, 1.73], { xt: [300, 405, 500, 600, 700, 810, 900].map(v => [v, v + ""]), yt: [1.5, 1.55, 1.6, 1.65, 1.7].map(v => [v, v.toFixed(2)]), xlabel: tr("wavelength λ (nm)", "wavelength λ (nm)"), ylabel: "n" });
      const po = [], pe = [], pt = []; for (let l = 300; l <= 900; l += 5) { const [o, e] = bbo(l / 1000); po.push([X(l), Y(o)]); pe.push([X(l), Y(e)]); pt.push([X(l), Y(neTheta(o, e, th))]); }
      line(ctx, po, c.ink, 1.8); line(ctx, pe, c.muted, 1.6); line(ctx, pt, c.vio, 2, [6, 4]);
      line(ctx, [[box.l, Y(NO810)], [box.l + box.w, Y(NO810)]], c.fa, 1, [3, 3]);
      /* Δn: 보라 점과 빨간 점선 사이 (주황) / Δn: between the violet point and the red dashed level (orange) */
      const dn = nE - NO810;
      if (Math.abs(dn) > 0.002) { arrow(ctx, X(405) + 10, Y(NO810), X(405) + 10, Y(nE), c.miss, 1.6); bgTxt(ctx, c, `Δn = ${dn >= 0 ? "+" : ""}${dn.toFixed(4)}`, X(405) - 10, (Y(NO810) + Y(nE)) / 2 + 4, { color: c.miss, align: "right" }); }
      else txt(ctx, "Δn = 0", X(405) + 12, Y(NO810) - 8, { color: c.ok, size: 11, w: "700" });
      dot(ctx, X(810), Y(NO810), 5.5, c.fa, c.ink); dot(ctx, X(405), Y(nE), 5.5, nE === NO810 ? c.ok : c.vio, c.ink);
      txt(ctx, tr("pump n_o(810)", "pump n_o(810)"), X(810), Y(NO810) - 9, { color: c.fa, size: 10.5, w: "700", align: "center" });
      txt(ctx, "n_o", X(330), Y(bbo(0.33)[0]) - 6, { color: c.ink, size: 10.5, w: "700" });
      txt(ctx, "n_e(90°)", X(890), Y(bbo(0.89)[1]) - 6, { color: c.muted, size: 10.5, w: "700", align: "right" });
      txt(ctx, tr(`n_e(θ = ${S.th.toFixed(1)}°)`, `n_e(θ = ${S.th.toFixed(1)}°)`), X(640), Y(neTheta(...bbo(0.64), th)) + 16, { color: c.vio, size: 10.5, w: "700", align: "center" }); }
  });
  function upd() {
    const nE = neTheta(no2, ne2, S.th / DEG), dn = nE - NO810, Lc = Math.abs(dn) > 1e-7 ? 0.81 / (4 * Math.abs(dn)) : Infinity;
    $("r5").textContent = `θ = ${S.th.toFixed(2)}°: n_o(810) = ${NO810.toFixed(4)} · n_e(θ, 405) = ${nE.toFixed(4)} · Δn = ${dn >= 0 ? "+" : ""}${dn.toFixed(4)} → L_c = ` + (isFinite(Lc) ? (Lc >= 1000 ? (Lc / 1000).toFixed(2) + " mm" : Lc.toFixed(1) + " µm") : "∞") +
      `\n${tr("phase matching 각", "phase-matching angle")} θ_pm = ${(TH0 * DEG).toFixed(2)}° · ` + (Math.abs(S.th - TH0 * DEG) < 0.06 ? tr("지금 맞았다: 두 점이 같은 높이", "matched now: both points at the same height") : tr("보라 점을 빨간 점선 높이로", "bring the violet point to the red dashed level"));
    paint(f);
  }
  bindRange("i5th", "o5th", v => v.toFixed(2) + "°", v => { S.th = v; upd(); });
  $("b5pm").addEventListener("click", () => { const el = $("i5th"); el.value = (TH0 * DEG).toFixed(2); el.dispatchEvent(new Event("input")); });
  S.th = +$("i5th").value; upd();
})();

/* ───────────── 6절 (2): walk-off, 보라 beam이 옆으로 밀린다 (tools/ch06_theory_numbers.py 7번) / §6 (2) walk-off: the violet beam drifts sideways (item 7) ───────────── */
(function () {
  const S = { w: 0.3 };
  const [no2, ne2] = bbo(0.405), nE = neTheta(no2, ne2, TH0);
  const tanR = 0.5 * nE * nE * (1 / (ne2 * ne2) - 1 / (no2 * no2)) * Math.sin(2 * TH0), rho = Math.atan(tanR), L = 3;   // ρ = 3.85°, L in mm
  const la = () => Math.sqrt(Math.PI) * S.w / rho;   // aperture length (mm)
  const f = fig("cv5b", w => (w >= 640 ? 300 : 370), (ctx, w, h, c) => {
    const box = { l: 64, t: 44, w: w - 84 - (w >= 640 ? 150 : 76), h: h - 104 }, xr = [-0.36, 0.56];
    fitTxt(ctx, tr("3 mm crystal을 옆에서 본 그림: 두 beam의 k는 같은 방향, 405 nm의 에너지만 ρ만큼 비스듬히", "the 3 mm crystal seen from the side: both beams have k along z, only the 405 nm energy flows at ρ"), 4, 16, w - 8, { color: c.ink, size: 12, w: "700" });
    const Z = z => box.l + z / L * box.w, Xp = x => box.t + box.h - (x - xr[0]) / (xr[1] - xr[0]) * box.h;
    ctx.save(); ctx.fillStyle = c.sigwash; ctx.fillRect(Z(0), box.t, Z(L) - Z(0), box.h); ctx.strokeStyle = c.sig; ctx.strokeRect(Z(0), box.t, Z(L) - Z(0), box.h); ctx.restore();
    /* 눈금 (mm) / rulers (mm) */
    [0, 1, 2, 3].forEach(z => txt(ctx, String(z), Z(z), box.t + box.h + 14, { color: c.muted, size: 10.5, align: "center", mono: true }));
    txt(ctx, tr("z (mm, beam 방향)", "z (mm, along the beam)"), Z(L / 2), box.t + box.h + 30, { color: c.muted, size: 11, align: "center" });
    [-0.3, 0, 0.3].forEach(x => txt(ctx, x.toFixed(1), box.l - 6, Xp(x) + 4, { color: c.muted, size: 10.5, align: "right", mono: true }));
    txt(ctx, tr("옆 (mm)", "side (mm)"), 4, box.t - 4, { color: c.muted, size: 10.5 });
    clipBox(ctx, box);
    /* 810 nm pump (o-ray): 곧게, 폭 2w / 810 nm pump (o-ray): straight, width 2w */
    ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = c.fa; ctx.fillRect(Z(0), Xp(S.w), Z(L) - Z(0), Xp(-S.w) - Xp(S.w)); ctx.restore();
    line(ctx, [[Z(0), Xp(0)], [Z(L), Xp(0)]], c.fa, 1.6);
    /* 405 nm (e-ray): 에너지가 ρ만큼 기울어 흐른다 / 405 nm (e-ray): energy flows tilted by ρ */
    const sh = z => z * tanR;
    ctx.save(); ctx.globalAlpha = 0.2; ctx.fillStyle = c.vio; ctx.beginPath(); ctx.moveTo(Z(0), Xp(S.w)); ctx.lineTo(Z(L), Xp(sh(L) + S.w)); ctx.lineTo(Z(L), Xp(sh(L) - S.w)); ctx.lineTo(Z(0), Xp(-S.w)); ctx.closePath(); ctx.fill(); ctx.restore();
    line(ctx, [[Z(0), Xp(0)], [Z(L), Xp(sh(L))]], c.vio, 2);
    /* ④ l_a가 crystal 안이면 그 자리 / l_a inside the crystal: mark it */
    if (la() < L) { line(ctx, [[Z(la()), box.t], [Z(la()), box.t + box.h]], c.miss, 1.4, [4, 3]); }
    ctx.restore();
    /* ① k 방향 / the k direction */
    arrow(ctx, Z(0.08), box.t + 16, Z(0.75), box.t + 16, c.ink, 1.6); badge(ctx, Z(0.08) - 2, box.t + 30, 1, c);
    txt(ctx, tr("k (두 빛 모두)", "k (both beams)"), Z(0.8), box.t + 20, { color: c.ink, size: 10.5, w: "700" });
    /* ② ρ / the angle ρ */
    ctx.save(); ctx.strokeStyle = c.vio; ctx.lineWidth = 1.2; ctx.beginPath(); const rA = Z(1.1) - Z(0), aV = Math.atan2(Xp(0) - Xp(sh(1)), Z(1) - Z(0)); ctx.arc(Z(0), Xp(0), rA, -aV, 0); ctx.stroke(); ctx.restore();
    badge(ctx, Z(1.22), Xp(0) + 16, 2, c); bgTxt(ctx, c, `ρ = ${(rho * DEG).toFixed(2)}°`, Z(1.22) + 13, Xp(0) + 20, { color: c.vio, size: 11 });
    /* ③ 출구에서 옆으로 밀린 거리 / the sideways shift at the exit */
    const xb = Z(L) + 8; line(ctx, [[xb - 4, Xp(0)], [xb, Xp(0)], [xb, Xp(sh(L))], [xb - 4, Xp(sh(L))]], c.ink, 1.3);
    badge(ctx, xb + 12, (Xp(0) + Xp(sh(L))) / 2 - 2, 3, c);
    txt(ctx, `${(L * tanR).toFixed(2)} mm`, xb + 24, (Xp(0) + Xp(sh(L))) / 2 + 2, { color: c.ink, size: 11, w: "700" });
    /* 이름 / labels */
    txt(ctx, tr(`810 nm pump (o-ray): 곧게, 폭 2w = ${(2 * S.w).toFixed(1)} mm`, `810 nm pump (o-ray): straight, width 2w = ${(2 * S.w).toFixed(1)} mm`), Z(0.1), Xp(-S.w) - 6, { color: c.fa, size: 10.5, w: "700" });
    txt(ctx, tr("z = 0에서 생긴 405 nm SH (e-ray)의 에너지", "energy of the 405 nm SH (e-ray) made at z = 0"), Z(1.7), Xp(sh(1.7) + S.w) - 6, { color: c.vio, size: 10.5, w: "700" });
    const lt = la() < L ? tr(`l_a = ${la().toFixed(1)} mm: 여기서부터 두 beam이 덜 겹친다`, `l_a = ${la().toFixed(1)} mm: past here the beams overlap less`) : tr(`l_a = ${la().toFixed(1)} mm > 3 mm: crystal 끝까지 겹친다`, `l_a = ${la().toFixed(1)} mm > 3 mm: they overlap to the end`);
    badge(ctx, box.l + 9, h - 10, 4, c);
    fitTxt(ctx, lt, box.l + 22, h - 6, w - box.l - 26, { color: c.miss, size: 11, w: "700" });
  });
  function upd() {
    const sh = L * tanR;
    $("r5b").textContent = tr(`w = ${S.w.toFixed(1)} mm: 출구에서 ${sh.toFixed(2)} mm 밀림 = beam 지름 2w의 ${(sh / (2 * S.w) * 100).toFixed(0)}% · l_a = √π w/ρ = ${la().toFixed(1)} mm`, `w = ${S.w.toFixed(1)} mm: ${sh.toFixed(2)} mm shift at the exit = ${(sh / (2 * S.w) * 100).toFixed(0)}% of the beam diameter 2w · l_a = √π w/ρ = ${la().toFixed(1)} mm`) + "\n" +
      (la() < L ? tr("l_a가 crystal보다 짧다 → L² 성장이 끝까지 가지 못한다: 3절의 \"9배\"가 다 나오지 않는다", "l_a is shorter than the crystal → the L² growth does not last to the end: the \"9×\" of §3 falls short")
                : tr("l_a가 crystal보다 길다 → 3 mm 내내 L²로 자란다", "l_a is longer than the crystal → L² growth over the full 3 mm"));
    paint(f);
  }
  bindSeg("gWo", v => { S.w = +v; upd(); });
  upd();
})();

/* ───────────── 7절: 각도 맞추기와 허용 폭 / §7 angle tuning and acceptance ───────────── */
(function () {
  const S = { dl: 0, L: 3, knob: 0 };
  const lamOf = () => 0.810 + S.dl * 1e-3; // 810 nm에서 고른 Δλ만큼 / 810 nm plus the chosen drift Δλ
  const I = (lam, ext) => sinc2(halfDkL(lam, TH0 + ext / NO810 / DEG, S.L));
  const XR = [-0.6, 0.4];
  function peak(lam) { return (thetaPM(lam) - TH0) * DEG * NO810; }
  function fwhmExt() { let a = 0, b = 0; while (I(0.810, a) > 0.5 && a > -2) a -= 0.0005; while (I(0.810, b) > 0.5 && b < 2) b += 0.0005; return b - a; }
  let box = null, Xs = null;
  const f = fig("cv6", w => (w >= 640 ? 330 : 360), (ctx, w, h, c) => {
    box = { l: 50, t: 64, w: w - 66, h: h - 104 };
    fitTxt(ctx, tr("crystal을 기울이며 본 SHG 세기: 회색 점선 = 810 nm, 보라 = λ가 Δλ만큼 움직인 뒤, 검은 점선 = 지금 기울기 (끌 수 있다)", "SHG power as the crystal is tilted: grey dashed = 810 nm, violet = after λ moves by Δλ, black dashed = the tilt now (drag it)"), 4, 16, w - 8, { color: c.ink, size: 11.5, w: "700" });
    const { X, Y } = axes(ctx, c, box, XR, [0, 1.1], { xt: niceTicks(XR[0], XR[1], 6, v => (Math.abs(v) < 1e-9 ? "0" : (v > 0 ? "+" : "") + v.toFixed(1)) + "°"), yt: [0, 0.5, 1], xlabel: tr("crystal 기울기 (crystal 밖 각도, 810 nm 최적점 기준)", "crystal tilt (external angle, from the best point at 810 nm)") });
    txt(ctx, tr("SHG (상대)", "SHG (relative)"), box.l + 6, box.t - 6, { color: c.muted, size: 10.5 });
    Xs = X;
    clipBox(ctx, box);
    const lam = lamOf(), p20 = [], pT = [];
    for (let i = 0; i <= 700; i++) { const e = XR[0] + i / 700 * (XR[1] - XR[0]); p20.push([X(e), Y(I(0.810, e))]); pT.push([X(e), Y(I(lam, e))]); }
    line(ctx, p20, c.muted, 1.4, [5, 4]); line(ctx, pT, c.vio, 2.4);
    line(ctx, [[X(S.knob), box.t], [X(S.knob), box.t + box.h]], c.ink, 1.6, [6, 4]);
    ctx.restore();
    /* ① FWHM: 810 nm 곡선의 절반 높이 폭 / the full width at half maximum of the 810 nm curve */
    const fw = fwhmExt(), y5 = Y(0.5);
    line(ctx, [[X(-fw / 2), y5], [X(fw / 2), y5]], c.ink, 1.4); line(ctx, [[X(-fw / 2), y5 - 4], [X(-fw / 2), y5 + 4]], c.ink, 1.4); line(ctx, [[X(fw / 2), y5 - 4], [X(fw / 2), y5 + 4]], c.ink, 1.4);
    badge(ctx, X(fw / 2) + 14, y5 - 4, 1, c);
    bgTxt(ctx, c, `FWHM ${fw.toFixed(2)}° (810 nm)`, X(fw / 2) + 26, y5, { color: c.ink, size: 11 });
    /* ② λ가 움직이면 최적 기울기가 옮겨 간다 / when λ moves, the best tilt moves */
    const pk = peak(lam);
    if (Math.abs(pk) > 0.004) {
      const yA = Y(1.04); arrow(ctx, X(0), yA, X(pk), yA, c.vio, 1.8);
      badge(ctx, (X(0) + X(pk)) / 2, yA - 13, 2, c);
      txt(ctx, `Δλ = ${S.dl >= 0 ? "+" : ""}${S.dl.toFixed(1)} nm → ${pk >= 0 ? "+" : ""}${pk.toFixed(3)}°`, Math.max(X(0), X(pk)) + 8, yA + 4, { color: c.vio, size: 11, w: "700" });
    }
    /* ③ 지금 기울기에서 남은 신호 / the signal left at the present tilt */
    const yk = Y(I(lam, S.knob)); dot(ctx, X(S.knob), yk, 6, c.vio, c.ink);
    const right = X(S.knob) < box.l + box.w * 0.6;
    badge(ctx, X(S.knob) + (right ? 16 : -16), yk + 14, 3, c);
    bgTxt(ctx, c, (I(lam, S.knob) * 100).toFixed(1) + "%", X(S.knob) + (right ? 28 : -28), yk + 18, { color: c.ink, size: 11, align: right ? "left" : "right" });
  });
  dragOn(f, (x, y) => (box && Math.abs(x - Xs(S.knob)) < 14 ? 1 : (box && x > box.l && x < box.l + box.w ? 1 : null)), (k, x) => { S.knob = Math.max(XR[0], Math.min(XR[1], XR[0] + (x - box.l) / box.w * (XR[1] - XR[0]))); upd(); });
  function upd() {
    const lam = lamOf(), pk = peak(lam), fw = fwhmExt();
    $("r6").textContent = `λ = ${(lam * 1000).toFixed(2)} nm (Δλ = ${S.dl >= 0 ? "+" : ""}${S.dl.toFixed(2)} nm) · ${tr("최적 기울기 이동", "best tilt moves")} ${pk >= 0 ? "+" : ""}${pk.toFixed(3)}° ${tr("(밖)", "(outside)")} = ${(pk / NO810).toFixed(3)}° ${tr("(안)", "(inside)")}\n` +
      `FWHM (L = ${S.L} mm) = ${fw.toFixed(3)}° ${tr("(밖)", "(outside)")} · ${tr("기울기 위치의 신호 = 최대의", "signal at the tilt =")} ${(I(lam, S.knob) * 100).toFixed(1)}%${tr("", " of the peak")} (${tr("기울기", "tilt")} ${S.knob >= 0 ? "+" : ""}${S.knob.toFixed(3)}°)`;
    paint(f);
  }
  bindRange("i6dl", "o6dl", v => (v >= 0 ? "+" : "") + v.toFixed(2) + " nm", v => { S.dl = v; upd(); });
  bindRange("i6L", "o6L", v => v.toFixed(1) + " mm", v => { S.L = v; upd(); });
  S.dl = +$("i6dl").value; S.L = +$("i6L").value; upd();
})();

/* ───────────── 9절: parametric amplifier, seed와 vacuum / §9 the parametric amplifier, seed and vacuum ───────────── */
(function () {
  const S = { m: "seed", g: 1.5, zf: 1, t: 0 };
  /* tools/ch06_theory_numbers.py 9번: 405 nm pump 20 mW (가정), w = 0.3 mm, d_eff 2 pm/V, L 3 mm, degenerate 810 nm
     item 9 of tools/ch06_theory_numbers.py: pump 20 mW at 405 nm (assumed), w = 0.3 mm, d_eff 2 pm/V, L 3 mm, degenerate 810 nm */
  const EPS0 = 8.8541878128e-12, c0 = PL_C, n = NO810, wO = 2 * Math.PI * c0 / 810e-9, d = 2e-12, L = 3e-3;
  const Ip = 0.02 / (Math.PI * 0.3e-3 ** 2), Gam = Math.sqrt(2 * wO * wO * d * d * Ip / (n ** 3 * EPS0 * c0 ** 3)), GLc = Gam * L;
  const sh2 = x => Math.sinh(x) ** 2, ch2 = x => Math.cosh(x) ** 2;
  const fmtG = v => (v >= 0.01 && v < 1e4 ? (v >= 100 ? v.toFixed(0) : v.toFixed(v >= 10 ? 1 : 2)) : sci(v, 1));
  const fmtX = v => (v >= 0.01 ? v.toFixed(2) : sci(v, 1));
  const MODE = {
    seed: [tr("seed signal power에 대한 power (log): 빨강 = signal, 주황 = idler", "power relative to the seed signal (log): red = signal, orange = idler")],
    cl: [tr("classical, seed 없음: 빨강 = signal electric field, 주황 = idler electric field", "classical, no seed: red = signal field, orange = idler field")],
    q: [tr("mode 하나의 photon 수 (log): 빨강 = signal, 주황 점선 = idler (늘 같다)", "photons per mode (log): red = signal, orange dashed = idler (always equal)")]
  };
  /* 위 띠: signal과 idler가 서로를 키우는 고리 (①②) + 들어가는 것 (③④⑤) / top band: the loop where signal and idler feed each other (①②) + what goes in (③④⑤) */
  function loopBand(ctx, w, c, H) {
    const narrow = w < 640, x0 = 4, inW = narrow ? 0 : Math.min(190, w * 0.24), cx0 = x0 + inW + (narrow ? 0 : 26), cx1 = w - 4, cy = H / 2 + 4;
    /* crystal + pump / the crystal and the pump */
    ctx.save(); ctx.fillStyle = c.sigwash; ctx.strokeStyle = c.sig; ctx.fillRect(cx0, 8, cx1 - cx0, H - 16); ctx.strokeRect(cx0, 8, cx1 - cx0, H - 16); ctx.restore();
    arrow(ctx, cx0 + 6, cy, cx1 - 8, cy, c.vio, 2.4);
    txt(ctx, tr("pump 405 nm", "pump 405 nm"), cx1 - 10, cy - 6, { color: c.vio, size: 10.5, w: "700", align: "right" });
    /* ① signal → idler, ② idler → signal / the two cross terms */
    const sx = cx0 + (cx1 - cx0) * 0.18, ix = cx0 + (cx1 - cx0) * 0.58;
    bgTxt(ctx, c, "signal", sx, cy + 4, { color: c.fa, size: 12, align: "center" });
    bgTxt(ctx, c, "idler", ix, cy + 4, { color: c.miss, size: 12, align: "center" });
    const arc = (xa, xb, up, col) => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.beginPath(); const yy = up ? cy - 12 : cy + 12, yc = up ? 14 : H - 14;
      ctx.moveTo(xa, yy); ctx.quadraticCurveTo((xa + xb) / 2, yc, xb, yy); ctx.stroke(); ctx.restore(); arrow(ctx, xb + (xa < xb ? -6 : 6), yy + (up ? -5 : 5), xb, yy, col, 1.8); };
    arc(sx + 18, ix - 16, true, c.miss); arc(ix - 16, sx + 18, false, c.fa);
    const lw = (cx1 - cx0) * 0.42;
    badge(ctx, (sx + ix) / 2 - 2, 20, 1, c); fitTxt(ctx, tr("pump × signal* → idler", "pump × signal* → idler"), (sx + ix) / 2 + 11, 24, Math.min(lw, cx1 - (sx + ix) / 2 - 16), { color: c.miss, size: 10.5, w: "700" });
    badge(ctx, (sx + ix) / 2 - 2, H - 22, 2, c); fitTxt(ctx, tr("pump × idler* → signal", "pump × idler* → signal"), (sx + ix) / 2 + 11, H - 18, Math.min(lw, cx1 - (sx + ix) / 2 - 16), { color: c.fa, size: 10.5, w: "700" });
    /* 들어가는 것 (mode마다) / what goes in (per mode) */
    const IN = { seed: [3, tr("seed signal (빨강)", "seed signal (red)"), tr("→ G = cosh²ΓL", "→ G = cosh²ΓL"), c.fa],
                 cl: [4, tr("아무것도 없음: 0", "nothing: 0"), tr("→ 0 × pump = 0", "→ 0 × pump = 0"), c.muted],
                 q: [5, tr("vacuum (zero-point)", "vacuum (zero-point)"), tr("→ ⟨n⟩ = sinh²ΓL", "→ ⟨n⟩ = sinh²ΓL"), c.muted] }[S.m];
    if (narrow) return IN;
    badge(ctx, x0 + 9, cy - 16, IN[0], c);
    fitTxt(ctx, IN[1], x0 + 22, cy - 12, inW - 22, { color: IN[3], size: 11, w: "700" });
    fitTxt(ctx, IN[2], x0 + 22, cy + 6, inW - 22, { color: c.ink, size: 10.5 });
    if (S.m === "q") { ctx.save(); ctx.setLineDash([4, 3]); arrow(ctx, x0 + inW - 30, cy + 20, cx0 + 4, cy + 20, c.muted, 1.4); ctx.restore(); }
    else if (S.m === "seed") arrow(ctx, x0 + inW - 30, cy + 20, cx0 + 4, cy + 20, c.fa, 1.8);
    return IN;
  }
  const f = fig("cvA", w => (w >= 640 ? 450 : 800), (ctx, w, h, c) => {
    const HB = w >= 640 ? 96 : 110, IN = loopBand(ctx, w, c, HB);
    if (w < 640) { badge(ctx, 13, HB + 10, IN[0], c); fitTxt(ctx, IN[1] + " " + IN[2], 26, HB + 14, w - 30, { color: c.ink, size: 11, w: "700" }); }
    ctx.save(); ctx.translate(0, HB + (w < 640 ? 24 : 12));
    const P = panels(w, h - HB - (w < 640 ? 24 : 12), 2, 24, 300), g = S.g, lo = -12, hi = 3;
    /* 왼쪽: crystal 안에서 z를 따라 / left: along z inside the crystal */
    { const p = P[0];
      const nl = wrapTxt(ctx, MODE[S.m][0], p.x + 4, p.y + 13, p.w - 8, 13, { color: c.ink, size: 11, w: "600" });
      const box = { l: p.x + 50, t: p.y + 14 + nl * 13 + 8, w: p.w - 62, h: p.h - 14 - nl * 13 - 8 - 38 };
      ctx.save(); ctx.fillStyle = c.sigwash; ctx.fillRect(box.l, box.t, box.w, box.h); ctx.restore();
      const { X, Y } = axes(ctx, c, box, [0, 1], [lo, hi], { xt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v === 0 ? "0" : v === 1 ? "L" : v + "L"]), yt: decades(lo, hi).filter((_, i) => i % 3 === 0), xlabel: tr("crystal 안 위치 z", "position z in the crystal") });
      clipBox(ctx, box);
      const zf = S.zf, sig = [], idl = [];
      for (let i = 0; i <= 300; i++) { const u = i / 300 * zf; if (S.m === "seed") sig.push([X(u), Y(LOG10(ch2(g * u)))]); const v = sh2(g * u); if (v > 0) idl.push([X(u), Y(Math.max(lo - 1, LOG10(v)))]); }
      if (S.m === "seed") { line(ctx, sig, c.fa, 2.4); line(ctx, idl, c.miss, 2.4); }
      else if (S.m === "q") { line(ctx, idl, c.fa, 3.2); line(ctx, idl, c.miss, 1.8, [6, 4]); }
      else { line(ctx, [[X(0), Y(lo) - 2], [X(zf), Y(lo) - 2]], c.fa, 2.4); line(ctx, [[X(0), Y(lo) - 6], [X(zf), Y(lo) - 6]], c.miss, 2.4); }
      if (zf < 1) { line(ctx, [[X(zf), box.t], [X(zf), box.t + box.h]], c.ink, 1, [3, 3]); }
      ctx.restore();
      /* 앞쪽에서 일어나는 일 / what happens at the front */
      const say = S.m === "cl" ? tr("0 × pump = 0", "0 × pump = 0") : S.m === "q" ? tr("vacuum × pump → pair", "vacuum × pump → pairs")
        : (Math.floor(S.t * 2) % 2 ? tr("pump × idler* → signal", "pump × idler* → signal") : tr("pump × signal* → idler", "pump × signal* → idler"));
      if (zf < 1) { const xs = Math.min(Math.max(X(zf), box.l + 90), box.l + box.w - 70);
        bgTxt(ctx, c, say, xs, box.t + 14, { color: c.ink, align: "center" });
        if (S.m === "seed") badge(ctx, xs - 82, box.t + 10, Math.floor(S.t * 2) % 2 ? 2 : 1, c); }
      if (S.m === "cl") wrapTxt(ctx, tr("E_s(0) = E_i(0) = 0 → 모든 z에서 E_s = E_i = 0", "E_s(0) = E_i(0) = 0 → E_s = E_i = 0 at every z"), box.l + 10, box.t + box.h / 2, box.w - 20, 15, { color: c.fa, size: 12, w: "700" });
      else { /* 끝값 / end values */
        const ye = LOG10(Math.max(1e-30, sh2(g * zf)));
        if (S.m === "seed") txt(ctx, `signal ${fmtG(ch2(g * zf))}`, box.l + box.w - 4, Y(LOG10(ch2(g * zf))) - 7, { color: c.fa, size: 10.5, align: "right", mono: true, w: "600" });
        if (ye > lo) txt(ctx, (S.m === "q" ? "⟨n_s⟩ = ⟨n_i⟩ = " : "idler ") + fmtG(sh2(g * zf)), box.l + box.w - 4, S.m === "q" ? Math.max(box.t + 12, Y(ye) - 10) : Math.min(box.t + box.h - 6, Y(ye) + 15), { color: c.miss, size: 10.5, align: "right", mono: true, w: "600" });
      }
    }
    /* 오른쪽: ΓL에 따른 gain (log-log) / right: gain versus ΓL (log-log) */
    { const p = P[1];
      txt(ctx, tr("crystal 끝: G = cosh²ΓL, G − 1 = sinh²ΓL", "crystal end: G = cosh²ΓL, G − 1 = sinh²ΓL"), p.x + 4, p.y + 13, { color: c.ink, size: 11, w: "600" });
      const box = { l: p.x + 50, t: p.y + 30, w: p.w - 62, h: p.h - 74 };
      const { X, Y } = axes(ctx, c, box, [-5, LOG10(3)], [-10, 3], { xt: decades(-5, 0).concat([[LOG10(3), "3"]]), yt: decades(-10, 3).filter((_, i) => i % 2 === 0), xlabel: "ΓL (log)" });
      clipBox(ctx, box);
      const a = [], b = []; for (let i = 0; i <= 300; i++) { const lx = -5 + i / 300 * (LOG10(3) + 5), x = 10 ** lx; a.push([X(lx), Y(LOG10(sh2(x)))]); b.push([X(lx), Y(LOG10(ch2(x)))]); }
      line(ctx, b, c.fa, 2); line(ctx, a, c.miss, 2.2);
      line(ctx, [[X(0), box.t], [X(0), box.t + box.h]], c.muted, 1, [4, 3]);
      ctx.restore();
      txt(ctx, tr("ΓL = 1: 세기 ×4.0×10⁷", "ΓL = 1: intensity ×4.0×10⁷"), X(0) - 4, box.t + 12, { color: c.muted, size: 10, align: "right" });
      dot(ctx, X(LOG10(GLc)), Y(LOG10(sh2(GLc))), 5.5, c.bg, c.ink);
      wrapTxt(ctx, tr(`3 mm crystal, 20 mW: ΓL = ${sci(GLc, 2)}, ${sci(sh2(GLc), 1)}`, `3 mm crystal, 20 mW: ΓL = ${sci(GLc, 2)}, ${sci(sh2(GLc), 1)}`), X(LOG10(GLc)) + 9, Y(LOG10(sh2(GLc))) + 4, box.l + box.w - X(LOG10(GLc)) - 12, 13, { color: c.ink, size: 10.5, w: "600" });
      const lg = LOG10(g); if (lg >= -5) { dot(ctx, X(lg), Y(LOG10(sh2(g))), 5, c.miss, c.ink); dot(ctx, X(lg), Y(LOG10(ch2(g))), 5, c.fa, c.ink); }
      txt(ctx, tr("기울기 2: (ΓL)² ∝ pump power", "slope 2: (ΓL)² ∝ pump power"), X(-3.6), Y(-1.7), { color: c.miss, size: 10.5 });
      txt(ctx, "G = cosh²", X(-4.6), Y(0) - 6, { color: c.fa, size: 10.5, mono: true });
    }
    ctx.restore();
  });
  function upd() { const g = S.g;
    const head = S.m === "seed" ? tr(`ΓL = ${fmtX(g)}: signal power × cosh²ΓL = ${fmtG(ch2(g))}, idler = sinh²ΓL = ${fmtG(sh2(g))} × seed. 새로 생긴 signal (${fmtG(ch2(g) - 1)})과 idler가 같다: 새 signal photon마다 idler photon 하나.`,
                                                `ΓL = ${fmtX(g)}: signal power × cosh²ΓL = ${fmtG(ch2(g))}, idler = sinh²ΓL = ${fmtG(sh2(g))} × the seed. The new signal (${fmtG(ch2(g) - 1)}) equals the idler: one idler photon for every new signal photon.`)
      : S.m === "cl" ? tr(`seed 없음: E_s(0) = E_i(0) = 0이면 ΓL이 얼마든(지금 ${fmtX(g)}) 모든 z에서 E_s = E_i = 0. classical 이론으로는 SPDC가 없다.`,
                          `No seed: E_s(0) = E_i(0) = 0 gives E_s = E_i = 0 at every z for any ΓL (now ${fmtX(g)}). Classical theory predicts no SPDC.`)
      : tr(`vacuum seed: ⟨n_s⟩ = ⟨n_i⟩ = sinh²ΓL = ${fmtG(sh2(g))} photon / mode, 늘 같은 수: pair로 생긴다.`,
           `Vacuum seed: ⟨n_s⟩ = ⟨n_i⟩ = sinh²ΓL = ${fmtG(sh2(g))} photons per mode, always the same number: they are made in pairs.`);
    $("rA").textContent = head + "\n" + tr(`예: 3 mm crystal, 20 mW, w = 0.3 mm → Γ = ${Gam.toFixed(3)} /m, ΓL = ${sci(GLc, 2)}, sinh²ΓL = ${sci(sh2(GLc), 1)} = 4절 SHG 효율과 같다.`,
      `Example: 3 mm crystal, 20 mW, w = 0.3 mm → Γ = ${Gam.toFixed(3)} /m, ΓL = ${sci(GLc, 2)}, sinh²ΓL = ${sci(sh2(GLc), 1)}: the same as the §4 SHG efficiency.`);
    paint(f); }
  const pl = playLoop(f, $("bAplay"), dt => { if (S.zf >= 1) { S.zf = 0; } S.t += dt; S.zf = Math.min(1, S.zf + dt / 3); upd(); return S.zf < 1; }, [tr("▶ 한 조각씩 키우기", "▶ Grow slice by slice"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  bindSeg("gAm", v => { S.m = v; upd(); });
  bindRange("iAg", "oAg", v => fmtX(10 ** v), v => { S.g = 10 ** v; upd(); });
  S.g = 10 ** +$("iAg").value; upd();
})();
