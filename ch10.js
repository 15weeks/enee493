/* 10장 Entanglement 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 10 Entanglement figures (shared by both languages). Load after assets/qlfig.js */
"use strict";
const D10 = CH10_DATA, R2 = Math.SQRT2, rad = d => d * Math.PI / 180;
/* model 상관: E = −[V0 cos2θ cos2φ + V45 sin2θ sin2φ] / model correlation */
const Emod = (t, f, V0, V45) => -(V0 * Math.cos(2 * rad(t)) * Math.cos(2 * rad(f)) + V45 * Math.sin(2 * rad(t)) * Math.sin(2 * rad(f)));

/* ───────────── 1절: 두 qubit 상태 탐색 / §1 two-qubit state explorer ───────────── */
(function () {
  const S = { st: "psim", t: 0, f: 0 };
  // basis 순서 HH, HV, VH, VV (photon 1, photon 2) / basis order HH, HV, VH, VV
  const ST = { psim: [[0, 1 / R2, -1 / R2, 0]], psip: [[0, 1 / R2, 1 / R2, 0]], phip: [[1 / R2, 0, 0, 1 / R2]], hv: [[0, 1, 0, 0]], mix: [[0, 1, 0, 0], [0, 0, 1, 0]] };
  function P(t, f) { const a = Math.cos(rad(t)), b = Math.sin(rad(t)), c = Math.cos(rad(f)), d = Math.sin(rad(f)), proj = [a * c, a * d, b * c, b * d], comps = ST[S.st];
    return comps.reduce((s, v) => s + (v[0] * proj[0] + v[1] * proj[1] + v[2] * proj[2] + v[3] * proj[3]) ** 2, 0) / comps.length; }
  const f = fig("cv1", w => (stacked(w, 240, 2, 20) ? 520 : 260), (ctx, w, h, c) => {
    const Pp = panels(w, h, 2, 20, 240), g = [[P(S.t, S.f), P(S.t, S.f + 90)], [P(S.t + 90, S.f), P(S.t + 90, S.f + 90)]];
    { const p = Pp[0], cell = Math.min((p.w - 90) / 2, (p.h - 70) / 2), x0 = p.x + 80, y0 = p.y + 40;
      txt(ctx, `φ = ${S.f}°`, x0 + cell / 2, y0 - 8, { color: c.ink, size: 11, align: "center", w: "600" }); txt(ctx, `φ⊥ = ${S.f + 90}°`, x0 + 1.5 * cell, y0 - 8, { color: c.ink, size: 11, align: "center", w: "600" });
      txt(ctx, `θ = ${S.t}°`, x0 - 8, y0 + cell / 2 + 4, { color: c.ink, size: 11, align: "right", w: "600" }); txt(ctx, `θ⊥`, x0 - 8, y0 + 1.5 * cell + 4, { color: c.ink, size: 11, align: "right", w: "600" });
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = g[i][j]; ctx.fillStyle = c.vio; ctx.globalAlpha = 0.1 + 0.9 * Math.min(1, v * 2); ctx.fillRect(x0 + j * cell + 2, y0 + i * cell + 2, cell - 4, cell - 4); ctx.globalAlpha = 1; txt(ctx, v.toFixed(3), x0 + (j + 0.5) * cell, y0 + (i + 0.5) * cell + 5, { color: v > 0.3 ? "#fff" : c.ink, size: 13, align: "center", mono: true, w: "600" }); }
      txt(ctx, tr("photon 1 \\ photon 2", "photon 1 \\ photon 2"), p.x + 4, p.y + 14, { color: c.muted, size: 10.5 }); }
    { const p = Pp[1], cx1 = p.x + p.w * 0.28, cx2 = p.x + p.w * 0.72, cy = p.y + p.h / 2 - 6, r = Math.min(p.w * 0.18, p.h * 0.28);
      [[cx1, S.t, "1"], [cx2, S.f, "2"]].forEach(([cx, a, n]) => { ctx.strokeStyle = c.line; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * Math.PI); ctx.stroke(); line(ctx, [[cx - r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))], [cx + r * Math.cos(rad(a)), cy - r * Math.sin(rad(a))]], c.sig, 3); txt(ctx, tr(`분석기 ${n}`, `analyzer ${n}`), cx, cy + r + 18, { color: c.ink, size: 10.5, align: "center" }); });
      const m1 = g[0][0] + g[0][1], m2 = g[0][0] + g[1][0], E = g[0][0] + g[1][1] - g[0][1] - g[1][0];
      txt(ctx, `${tr("photon 1 혼자", "photon 1 alone")}: ${(m1 * 100).toFixed(0)}% · ${tr("photon 2 혼자", "photon 2 alone")}: ${(m2 * 100).toFixed(0)}%`, p.x + p.w / 2, p.y + p.h - 26, { color: c.muted, size: 10.5, align: "center" });
      txt(ctx, `E = ${E.toFixed(3)}`, p.x + p.w / 2, p.y + 18, { color: c.fa, size: 13, align: "center", w: "700", mono: true }); }
  });
  function upd() {
    const same = P(S.t, S.f) + P(S.t + 90, S.f + 90);
    $("r1").textContent = `P(${tr("같은 결과", "same outcome")}) = ${same.toFixed(3)} · P(${tr("다른 결과", "different")}) = ${(1 - same).toFixed(3)} · E = ${(2 * same - 1).toFixed(3)}` +
      (S.st === "psim" ? tr("\nψ⁻: 어느 각도에서든 θ = φ면 E = −1 (회전 불변)", "\nψ⁻: E = −1 whenever θ = φ, at any angle (rotational invariance)") : S.st === "mix" ? tr("\n섞인 상태: H/V에서만 완벽한 반대, 대각에서는 무작위", "\nmixture: perfectly opposite only in H/V, random on the diagonals") : "");
    paint(f);
  }
  bindSeg("g1", v => { S.st = v; upd(); });
  bindRange("i1t", "o1t", v => v + "°", v => { S.t = v; upd(); });
  bindRange("i1f", "o1f", v => v + "°", v => { S.f = v; upd(); });
  S.t = +$("i1t").value; S.f = +$("i1f").value; upd();
})();

/* ───────────── 2절과 5절 공통: 재생 button, 줄바꿈 / shared by §2 and §5: play button, wrapping ───────────── */
/* 누르면 돌고 다시 누르면 멈춘다. 화면에서 벗어나면 쉰다. 움직임 줄이기 설정이면 한 번에 많이 계산한다 (12장과 같다)
   Press to run, press again to pause; rests while off screen; with reduced motion one big step instead (as in chapter 12) */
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
/* 긴 글을 폭에 맞게 여러 줄로 / wrap a long label to a width */
function wrapTxt(ctx, s, x, y, maxW, lh, o = {}) {
  ctx.save(); ctx.font = (o.w || "400") + " " + (o.size || 11.5) + "px " + (o.mono ? FM : FS);
  const words = s.split(" "); let cur = "", n = 0;
  words.forEach(wd => { const t = cur ? cur + " " + wd : wd; if (ctx.measureText(t).width > maxW && cur) { txt(ctx, cur, x, y + n * lh, o); n++; cur = wd; } else cur = t; });
  if (cur) { txt(ctx, cur, x, y + n * lh, o); n++; }
  ctx.restore(); return n;
}
const mod180 = d => ((d % 180) + 180) % 180;

/* ───────────── 2절: 회전한 basis로 쓴 ψ⁻와 E(θ,φ) / §2 ψ⁻ in a rotated basis and E(θ,φ) ───────────── */
(function () {
  const S = { st: 4, ps: "psim", t: 30, f: 50 };
  /* 회전한 basis의 네 coefficient [θφ, θφ⊥, θ⊥φ, θ⊥φ⊥] / the four coefficients in the rotated basis */
  const coef = () => { const a = rad(S.t), b = rad(S.f), k = 1 / R2;
    return S.ps === "psim" ? [Math.sin(b - a) * k, Math.cos(a - b) * k, -Math.cos(a - b) * k, Math.sin(b - a) * k]
                            : [Math.sin(a + b) * k, Math.cos(a + b) * k, Math.cos(a + b) * k, -Math.sin(a + b) * k]; };
  const xvar = () => (S.ps === "psim" ? S.t - S.f : S.t + S.f);
  const f = fig("cvB", w => (w >= 662 ? 320 : 840), (ctx, w, h, c) => {
    const P = panels(w, h, 3, 16, 210), st = S.st, cf = coef();
    /* (가) 두 분석기의 회전한 축 / (a) the rotated axes of the two analyzers */
    { const p = P[0], r = Math.min(p.w / 5.6, (p.h - 120) / 2.4), cy = p.y + 46 + r * 1.15, cl = x => Math.max(p.x + 16, Math.min(p.x + p.w - 16, x));
      wrapTxt(ctx, tr("1단계: 축을 θ, φ만큼 돌린다 (실선 |θ⟩, 점선 |θ⊥⟩)", "step 1: turn the axes by θ and φ (solid |θ⟩, dashed |θ⊥⟩)"), p.x + 4, p.y + 13, p.w - 8, 14, { color: c.muted, size: 10.5 });
      [[p.x + p.w * 0.27, S.t, "1", "θ", "H"], [p.x + p.w * 0.73, S.f, "2", "φ", "V"]].forEach(([cx, ang, n, sym, base], idx) => {
        const a = rad(ang), u = [Math.cos(a), -Math.sin(a)], v = [-Math.sin(a), -Math.cos(a)];
        ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * Math.PI); ctx.stroke();
        line(ctx, [[cx - r, cy], [cx + r, cy]], c.line, 1); line(ctx, [[cx, cy - r], [cx, cy + r]], c.line, 1);
        txt(ctx, "H", cx + r + 3, cy + 4, { color: c.muted, size: 10 }); txt(ctx, "V", cx + 3, cy - r - 4, { color: c.muted, size: 10 });
        arrow(ctx, cx, cy, cx + r * u[0], cy + r * u[1], c.ink, 2.4);
        line(ctx, [[cx, cy], [cx + r * v[0], cy + r * v[1]]], c.ink, 1.6, [5, 4]);
        txt(ctx, `|${sym}⟩`, cl(cx + (r + 12) * u[0]), cy + (r + 12) * u[1] + 4, { color: c.ink, size: 11, align: "center", w: "600" });
        txt(ctx, `|${sym}⊥⟩`, cl(cx + (r + 14) * v[0]), cy + (r + 14) * v[1] + 4, { color: c.muted, size: 11, align: "center" });
        /* photon 1은 |H⟩, photon 2는 |V⟩를 새 축에 투영 / project |H⟩ (photon 1) or |V⟩ (photon 2) on the new axes */
        const e = base === "H" ? [1, 0] : [0, -1], cu = e[0] * u[0] + e[1] * u[1], cv = e[0] * v[0] + e[1] * v[1];
        if (st === 1) { arrow(ctx, cx, cy, cx + r * e[0], cy + r * e[1], c.miss, 2);
          line(ctx, [[cx + r * e[0], cy + r * e[1]], [cx + r * cu * u[0], cy + r * cu * u[1]]], c.miss, 1, [2, 3]);
          line(ctx, [[cx + r * e[0], cy + r * e[1]], [cx + r * cv * v[0], cy + r * cv * v[1]]], c.miss, 1, [2, 3]); }
        txt(ctx, tr(`photon ${n}: ${sym} = ${ang.toFixed(0)}°`, `photon ${n}: ${sym} = ${ang.toFixed(0)}°`), cx, cy + r + 30, { color: c.ink, size: 11, align: "center", w: "600" });
        if (st === 1) txt(ctx, `photon ${n}: |${base}⟩ = ${cu.toFixed(2)}|${sym}⟩ ${cv < 0 ? "−" : "+"} ${Math.abs(cv).toFixed(2)}|${sym}⊥⟩`, p.x + 4, cy + r + 50 + 16 * idx, { color: c.miss, size: 10.5, mono: true });
      }); }
    /* (나) 네 coefficient (2단계) 또는 확률 (3–4단계) / (b) four coefficients (step 2) or probabilities (steps 3–4) */
    { const p = P[1], prob = st >= 3, box = { l: p.x + 40, t: p.y + 52, w: p.w - 48, h: p.h - 104 };
      wrapTxt(ctx, st < 2 ? tr("2단계에서: 네 coefficient", "from step 2: the four coefficients") : prob ? tr("3단계: 확률 = coefficient²", "step 3: probabilities = coefficient²") : tr("2단계: ψ의 네 coefficient (부호 있음)", "step 2: the four coefficients of ψ (signed)"), p.x + 4, p.y + 13, p.w - 8, 14, { color: c.muted, size: 10.5 });
      if (st >= 2) {
        const yr = prob ? [0, 0.55] : [-0.75, 0.75];
        const { X, Y } = axes(ctx, c, box, [0, 4], yr, { xt: [], yt: (prob ? [0, 0.25, 0.5] : [-0.707, 0, 0.707]).map(v => [v, v.toFixed(prob ? 2 : 3)]) });
        const labs = ["θ φ", "θ φ⊥", "θ⊥ φ", "θ⊥ φ⊥"];
        cf.forEach((v, i) => { const same = i === 0 || i === 3, col = same ? c.sig : c.miss, val = prob ? v * v : v;
          const y0 = Y(0), y1 = Y(val); ctx.fillStyle = col; ctx.fillRect(X(i + 0.18), Math.min(y0, y1), X(0.64) - X(0), Math.abs(y1 - y0));
          const inside = val < 0 && y1 - y0 > 20; txt(ctx, val.toFixed(inside ? 2 : 3), X(i + 0.5), val >= 0 ? y1 - 5 : inside ? y1 - 5 : y1 + 13, { color: inside ? "#fff" : c.ink, size: 10.5, align: "center", mono: true, w: inside ? "600" : "400" });
          txt(ctx, labs[i], X(i + 0.5), box.t + box.h + 15, { color: same ? c.sig : c.miss, size: 10.5, align: "center", w: "700" }); });
        if (!prob) line(ctx, [[box.l, Y(0)], [box.l + box.w, Y(0)]], c.muted, 1);
        if (prob) { const ps = cf[0] ** 2 + cf[3] ** 2, pd = cf[1] ** 2 + cf[2] ** 2;
          txt(ctx, tr(`같음 ${ps.toFixed(3)} · 다름 ${pd.toFixed(3)}`, `same ${ps.toFixed(3)} · different ${pd.toFixed(3)}`), p.x + p.w / 2, box.t + box.h + 31, { color: c.ink, size: 11, align: "center", mono: true, w: "600" }); }
        else txt(ctx, tr("파랑 = 같은 결과, 주황 = 다른 결과", "blue = same result, orange = different"), p.x + p.w / 2, box.t + box.h + 31, { color: c.muted, size: 10.5, align: "center" });
      } }
    /* (다) E 곡선 (4단계) / (c) the E curve (step 4) */
    { const p = P[2], box = { l: p.x + 40, t: p.y + 52, w: p.w - 60, h: p.h - 104 };
      wrapTxt(ctx, st < 4 ? tr("4단계에서: E 곡선", "from step 4: the E curve") : S.ps === "psim" ? tr("4단계: E = 같음 − 다름 = −cos 2(θ − φ)", "step 4: E = same − different = −cos 2(θ − φ)") : tr("ψ⁺: E = −cos 2(θ + φ), 합에 따라 달라진다", "ψ⁺: E = −cos 2(θ + φ), depends on the sum"), p.x + 4, p.y + 13, p.w - 8, 14, { color: c.muted, size: 10.5 });
      if (st >= 4) {
        const { X, Y } = axes(ctx, c, box, [0, 180], [-1.1, 1.1], { xt: [0, 45, 90, 135, 180].map(v => [v, v + "°"]), yt: [-1, 0, 1], xlabel: S.ps === "psim" ? "θ − φ" : "θ + φ" });
        const pts = []; for (let i = 0; i <= 180; i++) pts.push([X(i), Y(-Math.cos(2 * rad(i)))]); line(ctx, pts, c.fa, 2.2);
        /* 확인 점: 0° → −1, 45° → 0, 90° → +1 (설명은 아래 글에) / check points: 0° → −1, 45° → 0, 90° → +1 (explained in the readout) */
        [[0, -1], [45, 0], [90, 1], [135, 0], [180, -1]].forEach(([x, y]) => dot(ctx, X(x), Y(y), 4, c.bg, c.ink));
        txt(ctx, tr("○ 확인 점: 0° → −1, 45° → 0, 90° → +1", "○ checks: 0° → −1, 45° → 0, 90° → +1"), p.x + p.w / 2, p.y + p.h - 4, { color: c.muted, size: 10, align: "center" });
        const xv = mod180(xvar()); dot(ctx, X(xv), Y(-Math.cos(2 * rad(xv))), 6, c.fa, c.ink);
      } }
  });
  const STEP = {
    1: () => tr("1단계 · 축 돌리기. |θ⟩ = cos θ|H⟩ + sin θ|V⟩, |θ⊥⟩ = −sin θ|H⟩ + cos θ|V⟩ (회전 matrix). 거꾸로 돌리면 (transpose): |H⟩ = cos θ|θ⟩ − sin θ|θ⊥⟩, |V⟩ = sin θ|θ⟩ + cos θ|θ⊥⟩. 그림은 photon 1의 |H⟩와 photon 2의 |V⟩를 새 축에 투영한다.",
                "Step 1 · Turn the axes. |θ⟩ = cos θ|H⟩ + sin θ|V⟩, |θ⊥⟩ = −sin θ|H⟩ + cos θ|V⟩ (a rotation matrix). Rotating back (the transpose): |H⟩ = cos θ|θ⟩ − sin θ|θ⊥⟩, |V⟩ = sin θ|θ⟩ + cos θ|θ⊥⟩. The figure projects photon 1's |H⟩ and photon 2's |V⟩ on the new axes."),
    2: () => S.ps === "psim" ? tr("2단계 · 대입해서 곱을 모은다. ψ⁻의 coefficient는 (sin(φ−θ), cos(θ−φ), −cos(θ−φ), sin(φ−θ))/√2: 각의 차이만 남는다. ▶로 두 분석기를 함께 돌려 보라: 막대가 그대로다 (회전 불변).",
                                                    "Step 2 · Substitute and collect. The coefficients of ψ⁻ are (sin(φ−θ), cos(θ−φ), −cos(θ−φ), sin(φ−θ))/√2: only the angle difference is left. Press ▶ to turn both analyzers together: the bars do not move (rotational invariance).")
                                : tr("2단계 · ψ⁺의 coefficient는 (sin(θ+φ), cos(θ+φ), cos(θ+φ), −sin(θ+φ))/√2: 각의 합이 남는다. 두 분석기를 함께 돌리면 막대가 바뀐다: ψ⁺는 회전 불변이 아니다.",
                                     "Step 2 · The coefficients of ψ⁺ are (sin(θ+φ), cos(θ+φ), cos(θ+φ), −sin(θ+φ))/√2: the angle sum is left. Turning both analyzers together changes the bars: ψ⁺ is not rotationally invariant."),
    3: () => tr("3단계 · 확률 = coefficient의 제곱 (Born rule). 같은 결과 (θφ, θ⊥φ⊥)는 ½ sin²(θ − φ)씩, 다른 결과는 ½ cos²(θ − φ)씩.",
                "Step 3 · Probability = coefficient squared (Born rule). Same results (θφ, θ⊥φ⊥) get ½ sin²(θ − φ) each, different results ½ cos²(θ − φ) each."),
    4: () => tr("4단계 · E = P(같음) − P(다름) = sin² − cos² = −cos 2(θ − φ). 확인: 차이 0° → −1 (늘 반대), 45° → 0, 90° → +1 (분석기도 엇갈려 늘 '같음').",
                "Step 4 · E = P(same) − P(different) = sin² − cos² = −cos 2(θ − φ). Checks: difference 0° → −1 (always opposite), 45° → 0, 90° → +1 (the analyzers are crossed too, so always 'same').")
  };
  function upd(repaint = true) {
    const cf = coef(), ps = cf[0] ** 2 + cf[3] ** 2, pd = cf[1] ** 2 + cf[2] ** 2, nm = S.ps === "psim" ? "ψ⁻" : "ψ⁺";
    $("rB").textContent = STEP[S.st]() + `\n\n${nm}, θ = ${S.t.toFixed(0)}°, φ = ${S.f.toFixed(0)}°: ${tr("coefficient", "coefficients")} (${cf.map(v => v.toFixed(3)).join(", ")}) · P(${tr("같음", "same")}) = ${ps.toFixed(3)}, P(${tr("다름", "different")}) = ${pd.toFixed(3)} → E = ${(ps - pd).toFixed(3)}`;
    if (repaint) paint(f);
  }
  const s1 = bindRange("iBt", "oBt", v => v.toFixed(0) + "°", v => { S.t = v; upd(); });
  const s2 = bindRange("iBf", "oBf", v => v.toFixed(0) + "°", v => { S.f = v; upd(); });
  bindSeg("gBstep", v => { S.st = +v; upd(); });
  bindSeg("gBst", v => { S.ps = v; upd(); });
  /* 두 분석기를 함께 돌린다 (차이는 그대로) / turn both analyzers together (keeping the difference) */
  playLoop(f, $("bBplay"), dt => { const d = 25 * dt; S.t = (S.t + d) % 180; S.f = (S.f + d) % 180; s1.value = S.t; s2.value = S.f;
    $("oBt").textContent = S.t.toFixed(0) + "°"; $("oBf").textContent = S.f.toFixed(0) + "°"; upd(false); }, [tr("▶ 둘을 함께 돌리기", "▶ Turn both together"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  S.t = +s1.value; S.f = +s2.value; upd();
})();


/* ───────────── 4절: polarization 상관 fringe (model, 교과서 숫자 C_max = 500) / §4 polarization correlation fringes (model, textbook C_max = 500) ───────────── */
(function () {
  const S = { V0: 1, V45: 0.8 }, CM = 500;
  const f = fig("cv3", w => (w >= 640 ? 300 : 320), (ctx, w, h, c) => {
    const box = { l: 50, t: 24, w: w - 66, h: h - 62 };
    const { X, Y } = axes(ctx, c, box, [-90, 180], [0, 560], { xt: [-90, -45, 0, 45, 90, 135, 180].map(v => [v, v + "°"]), yt: [0, 100, 200, 300, 400, 500].map(v => [v, v + ""]), xlabel: tr("분석기 2 각 φ", "analyzer 2 angle φ"), ylabel: tr("coincidence (/s)", "coincidences (/s)") });
    const a = [], b = []; for (let i = 0; i <= 540; i++) { const ph = -90 + i / 2; a.push([X(ph), Y(CM / 2 * (1 + Emod(0, ph, S.V0, S.V45)))]); b.push([X(ph), Y(CM / 2 * (1 + Emod(45, ph, S.V0, S.V45)))]); }
    line(ctx, a, c.sig, 2); line(ctx, b, c.vio, 2);
    txt(ctx, tr("파랑 θ = 0 (H/V), 보라 θ = 45° (D/A) · C_max = 500", "blue θ = 0 (H/V), violet θ = 45° (D/A) · C_max = 500"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 });
  });
  function upd() { $("r3").textContent = `V₀ = ${S.V0.toFixed(2)}, V₄₅ = ${S.V45.toFixed(2)} → S = √2(V₀ + V₄₅) = ${(R2 * (S.V0 + S.V45)).toFixed(3)} · H/V fringe: ${tr("최대", "max")} ${(CM / 2 * (1 + S.V0)).toFixed(0)}, ${tr("최소", "min")} ${(CM / 2 * (1 - S.V0)).toFixed(0)} · D/A fringe: ${tr("최대", "max")} ${(CM / 2 * (1 + S.V45)).toFixed(0)}, ${tr("최소", "min")} ${(CM / 2 * (1 - S.V45)).toFixed(0)}`; paint(f); }
  bindRange("i3a", "o3a", v => v.toFixed(2), v => { S.V0 = v; upd(); });
  bindRange("i3b", "o3b", v => v.toFixed(2), v => { S.V45 = v; upd(); });
  S.V0 = +$("i3a").value; S.V45 = +$("i3b").value; upd();
})();

/* ───────────── 5절: classical 파동과 미리 정해진 polarization (이론, data 없음); 같은 그림이 12절에서 2025-10-24 data와 함께 다시 쓰인다
   classical waves and pre-set polarizations (theory, no data); the same figure is used again in the lab part with the 2025-10-24 data ───────────── */
/* k = id 꼬리 ("" = 이론, "d" = 실험 부분), data = 실제 기록을 그릴지 / k = id suffix ("" = theory, "d" = lab part), data = draw the real record */
function modelFig(k, data) {
  const O = D10.oct24, NB = 13, BINS = Array.from({ length: NB }, (_, j) => -90 + 22.5 * j), CMAX = data ? 480 : 500;
  const S = { m: "psi", V45: 0.79, n: 0, k: [new Array(NB).fill(0), new Array(NB).fill(0)], rng: makeRng(1024) };
  const m2 = x => Math.cos(rad(x)) ** 2;                       /* Malus */
  /* model마다 상관 E(θ,φ) / the correlation E(θ,φ) of each model */
  const EM = {
    psi: (t, f) => Emod(t, f, 1, S.V45),                         /* ψ⁻ (V₀ = 1, V₄₅) */
    hvvh: (t, f) => -Math.cos(2 * rad(t)) * Math.cos(2 * rad(f)),  /* HV 또는 VH / HV or VH */
    axis: (t, f) => -0.5 * Math.cos(2 * rad(t - f)),               /* 공통 축 무작위 / random common axis */
    wave: (t, f) => -0.5 * Math.sin(2 * rad(t)) * Math.sin(2 * rad(f)) /* classical 파동 / classical waves */
  };
  const VV = { psi: () => [1, S.V45], hvvh: () => [1, 0], axis: () => [0.5, 0.5], wave: () => [0, 0.5] };
  const NAME = { psi: tr("ψ⁻ (entangled)", "ψ⁻ (entangled)"), hvvh: tr("HV/VH pair", "HV/VH pairs"), axis: tr("무작위 공통 축", "random common axis"), wave: tr("classical 파동", "classical waves") };
  /* pair 하나 (숨은 변수 하나)의 coincidence 확률 / coincidence probability of one pair (one hidden variable) */
  function pc(t, f) {
    const u = S.rng.u;
    if (S.m === "psi") return 0.25 * (1 + EM.psi(t, f));
    if (S.m === "hvvh") { const hv = u() < 0.5; return m2(t - (hv ? 0 : 90)) * m2(f - (hv ? 90 : 0)); }
    if (S.m === "axis") { const l = u() * 180; return m2(t - l) * m2(f - l - 90); }
    const c = Math.cos(u() * 2 * Math.PI); return 0.25 * (1 + Math.sin(2 * rad(t)) * c) * (1 - Math.sin(2 * rad(f)) * c);   /* I₃I₄, E₀ = 1 */
  }
  const simC = (i, b) => (S.n ? 4 * (CMAX / 2) * S.k[i][b] / S.n : NaN);     /* 960 × 비율 = coincidence/s 눈금 / 960 × fraction = the coincidence scale */
  const simV = () => { if (!S.n) return null; const v = (a, b) => (a + b > 0 ? (a - b) / (a + b) : 0);
    return [v(S.k[0][8], S.k[0][4]), v(S.k[1][2], S.k[1][6])]; };       /* bins: φ = 90, 0 (θ = 0); φ = −45, 45 (θ = 45°) */
  const f = fig("cvM" + k, w => (w >= 600 ? 350 : 680), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 20, 290), mcol = { psi: c.fa, hvvh: c.ok, axis: c.miss, wave: c.muted };
    /* (가) fringe: data, model, 시뮬레이션 / (a) fringes: data, model, simulation */
    { const p = P[0];
      const ref = !data && S.m !== "psi";
      const cap = data ? tr(`점 = 2025-10-24 data · 선 = ${NAME[S.m]} model · □ = 시뮬레이션 (파랑 θ = 0, 보라 θ = 45°)`, `dots = 2025-10-24 data · lines = ${NAME[S.m]} model · □ = simulation (blue θ = 0, violet θ = 45°)`)
        : tr(`선 = ${NAME[S.m]} model${ref ? ` · 점선 = ψ⁻ (V₄₅ = ${S.V45.toFixed(2)})` : ""} · □ = 시뮬레이션 (파랑 θ = 0, 보라 θ = 45°)`, `lines = ${NAME[S.m]} model${ref ? ` · dashed = ψ⁻ (V₄₅ = ${S.V45.toFixed(2)})` : ""} · □ = simulation (blue θ = 0, violet θ = 45°)`);
      const nh = wrapTxt(ctx, cap, p.x + 4, p.y + 12, p.w - 8, 13, { color: c.muted, size: 10.5 });
      const box = { l: p.x + 44, t: p.y + 12 + 13 * nh + 26, w: p.w - 62, h: p.h - (12 + 13 * nh + 26) - 42 };
      const { X, Y } = axes(ctx, c, box, [-90, 180], [0, 560], { xt: [-90, 0, 90, 180].map(v => [v, v + "°"]), yt: [0, 200, 400].map(v => [v, v + ""]), xlabel: tr("분석기 2 각 φ", "analyzer 2 angle φ"), ylabel: tr("coincidence (/s)", "coincidences (/s)") });
      [[0, c.sig], [45, c.vio]].forEach(([t, col], i) => {
        if (ref) { const q = []; for (let j = 0; j <= 270; j++) { const ph = -90 + j; q.push([X(ph), Y(CMAX / 2 * (1 + EM.psi(t, ph)))]); } line(ctx, q, col, 1.3, [5, 4]); }
        const pts = []; for (let j = 0; j <= 270; j++) { const ph = -90 + j; pts.push([X(ph), Y(CMAX / 2 * (1 + EM[S.m](t, ph)))]); }
        line(ctx, pts, col, 2.2);
        if (S.n) BINS.forEach((ph, b) => { const v = simC(i, b); ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.strokeRect(X(ph) - 4, Y(v) - 4, 8, 8); });
      });
      if (data) { O.phiB.forEach((ph, i) => dot(ctx, X(ph), Y(O.Cb[i]), 4.5, c.sig, c.ink)); O.phiA.forEach((ph, i) => dot(ctx, X(ph), Y(O.Ca[i]), 4.5, c.vio, c.ink)); } }
    /* (나) V₀–V₄₅ 평면 / (b) the V₀–V₄₅ plane */
    { const p = P[1], sz = Math.min(p.w - 70, p.h - 88), box = { l: p.x + 50, t: p.y + 40, w: sz, h: sz };
      const { X, Y } = axes(ctx, c, box, [0, 1.05], [0, 1.05], { xt: [0, 0.5, 1].map(v => [v, v.toFixed(1)]), yt: [0, 0.5, 1].map(v => [v, v.toFixed(1)]), xlabel: tr("V₀ (H/V fringe)", "V₀ (H/V fringe)") });
      txt(ctx, tr("V₄₅ (D/A fringe)", "V₄₅ (D/A fringe)"), box.l - 6, box.t - 8, { color: c.muted, size: 11 });
      ctx.save(); ctx.fillStyle = c.okwash; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(1), Y(0)); ctx.lineTo(X(0), Y(1)); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c.sigwash; ctx.beginPath(); ctx.moveTo(X(Math.SQRT2 - 1), Y(1)); ctx.lineTo(X(1), Y(1)); ctx.lineTo(X(1), Y(Math.SQRT2 - 1)); ctx.closePath(); ctx.fill(); ctx.restore();
      line(ctx, [[X(0), Y(1)], [X(1), Y(0)]], c.ok, 1.6); line(ctx, [[X(Math.SQRT2 - 1), Y(1)], [X(1), Y(Math.SQRT2 - 1)]], c.fa, 1.4, [5, 4]);
      txt(ctx, tr("미리 정해진 polarization", "pre-set polarizations"), X(0.04), Y(0.3), { color: c.ok, size: 10.5, w: "600" });
      txt(ctx, "V₀ + V₄₅ ≤ 1", X(0.04), Y(0.3) + 14, { color: c.ok, size: 10.5, mono: true });
      txt(ctx, "√2: S = 2", X(Math.SQRT2 - 1) - 4, Y(1) - 4, { color: c.fa, size: 10.5, align: "right", w: "600" });
      /* 점들 / the points */
      const pt = (key, lab, dx, dy, al) => { const [a, b] = VV[key](), on = S.m === key;
        if (on) { ctx.strokeStyle = mcol[key]; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(a), Y(b), 8.5, 0, 2 * Math.PI); ctx.stroke(); }
        dot(ctx, X(a), Y(b), 5, mcol[key], c.ink); if (lab) txt(ctx, lab, X(a) + dx, Y(b) + dy, { color: on ? c.ink : c.muted, size: 10.5, align: al, w: on ? "700" : "400" }); };
      pt("wave", NAME.wave, 9, 4, "left"); pt("axis", NAME.axis, -9, 26, "right"); pt("hvvh", NAME.hvvh, -(X(1) - X(0.93)), -5, "right");
      pt("psi", !data || Math.abs(S.V45 - O.V45) > 0.07 ? tr("ψ⁻ model", "ψ⁻ model") : "", -12, 4, "right");
      if (data) {
        /* data (± Poisson 오차) / the data (± Poisson error) */
        const e = 2 * Math.sqrt(420 * 50 * 470) / 470 ** 2;
        line(ctx, [[X(O.V0), Y(O.V45 - e)], [X(O.V0), Y(O.V45 + e)]], c.ink, 1.4);
        ctx.save(); ctx.translate(X(O.V0), Y(O.V45)); ctx.rotate(Math.PI / 4); ctx.fillStyle = c.ink; ctx.fillRect(-5, -5, 10, 10); ctx.restore();
        txt(ctx, tr("data 2025-10-24", "data 2025-10-24"), X(O.V0) - 14, Y(O.V45) - 14, { color: c.ink, size: 10.5, align: "right", w: "700" });
      }
      const sv = simV(); if (sv) { ctx.strokeStyle = mcol[S.m]; ctx.lineWidth = 1.8; ctx.strokeRect(X(Math.max(0, sv[0])) - 5, Y(Math.max(0, sv[1])) - 5, 10, 10); } }
  });
  function upd(repaint = true) {
    const [a, b] = VV[S.m](), sv = simV();
    const TXT = {
      psi: tr(`ψ⁻ model (V₀ = 1, V₄₅ = ${S.V45.toFixed(2)}): 4절의 entangled model. V₀ + V₄₅ = ${(a + b).toFixed(2)}`, `ψ⁻ model (V₀ = 1, V₄₅ = ${S.V45.toFixed(2)}): the entangled model of §4. V₀ + V₄₅ = ${(a + b).toFixed(2)}`) +
        (a + b > 1 ? tr(" > 1: 미리 정해진 polarization으로는 안 된다", " > 1: impossible with pre-set polarizations") : "") + (a + b > Math.SQRT2 ? tr(`, > √2: S = √2(V₀ + V₄₅) = ${(Math.SQRT2 * (a + b)).toFixed(2)} > 2`, `, > √2: S = √2(V₀ + V₄₅) = ${(Math.SQRT2 * (a + b)).toFixed(2)} > 2`) : ""),
      hvvh: tr("HV나 VH를 무작위로 (미리 정해진 polarization): V₀ = 1, V₄₅ = 0. H/V fringe는 완벽하지만 D/A fringe는 평평하다. 선 V₀ + V₄₅ = 1 위.", "HV or VH at random (pre-set polarizations): V₀ = 1, V₄₅ = 0. A perfect H/V fringe, a flat D/A fringe. On the line V₀ + V₄₅ = 1."),
      axis: tr("공통 축이 무작위인 수직 pair (photon 2는 λ + 90°): 모든 fringe에서 V = 0.5. 선 V₀ + V₄₅ = 1 위.", "Perpendicular pairs with a random common axis (photon 2 at λ + 90°): V = 0.5 in every fringe. On the line V₀ + V₄₅ = 1."),
      wave: tr("무작위 phase δ의 classical 파동: H/V fringe가 전혀 없고 (V₀ = 0), D/A fringe는 phase는 맞지만 (D-D에서 최소) V₄₅ = 0.5.", "Classical waves with a random phase δ: no H/V fringe at all (V₀ = 0); a D/A fringe with the right phase (minimum at D-D) but V₄₅ = 0.5.")
    };
    $("rM" + k).textContent = TXT[S.m] + (data ? `\n${tr("data 2025-10-24", "data 2025-10-24")}: V₀ = ${O.V0.toFixed(2)}, V₄₅ = ${O.V45.toFixed(3)} ± 0.028 → V₀ + V₄₅ = ${(O.V0 + O.V45).toFixed(2)}` : "") +
      (sv ? `\n${tr("시뮬레이션", "simulation")}: ${S.n.toLocaleString("en-US")} ${tr("pair/각", "pairs per angle")} → V₀ ≈ ${sv[0].toFixed(2)}, V₄₅ ≈ ${sv[1].toFixed(2)}, ${tr("합", "sum")} ≈ ${(sv[0] + sv[1]).toFixed(2)}` : "");
    if (repaint) paint(f);
  }
  const clear = () => { S.n = 0; S.k = [new Array(NB).fill(0), new Array(NB).fill(0)]; };
  bindSeg("gM" + k, v => { S.m = v; clear(); upd(); });
  bindRange("iMv" + k, "oMv" + k, v => v.toFixed(2), v => { S.V45 = v; if (S.m === "psi") clear(); upd(); });
  $("bMreset" + k).addEventListener("click", () => { clear(); S.rng = makeRng(newSeed()); upd(); });
  playLoop(f, $("bMplay" + k), () => { for (let r = 0; r < 40; r++) { [0, 45].forEach((t, i) => BINS.forEach((ph, b) => { if (S.rng.u() < pc(t, ph)) S.k[i][b]++; })); S.n++; }
    upd(false); return S.n < 20000; }, [tr("▶ pair 보내기", "▶ Send pairs"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  S.V45 = +$("iMv" + k).value; upd();
}
modelFig("", false);
modelFig("d", true);

/* ───────────── 12절 (실험 부분): delay scan, D-D dip과 A-D peak / §12 (lab part) delay scans, D-D dip and A-D bump ───────────── */
(function () {
  const S = { set: "a" }, sets = { a: ["S2", "S3", "S4"], b: ["S6", "S7", "S8"] };
  const g = (F, x) => F.B + F.amp * Math.exp(-4 * Math.LN2 * (x - F.x0) ** 2 / F.w ** 2);
  const f = fig("cv4", w => (w >= 640 ? 300 : 320), (ctx, w, h, c) => {
    const [kh, kd, ka] = sets[S.set], box = { l: 56, t: 24, w: w - 72, h: h - 62 };
    const data = [[D10.dec[kh], c.sig, 0.25], [D10.dec[kd], c.fa, 1], [D10.dec[ka], c.ok, 1]], xmax = Math.max(...data.map(d => 2 * d[0][d[0].length - 1][0]));
    const ymax = Math.max(...data.map(([d, , k]) => Math.max(...d.map(r => r[3] * k)))) * 1.12;
    const { X, Y } = axes(ctx, c, box, [0, xmax], [0, ymax], { xt: niceTicks(0, xmax, 6, v => v.toFixed(0)), yt: niceTicks(0, ymax, 4, v => v.toFixed(0)), xlabel: tr("stage 위치 x (µm)", "stage position x (µm)"), ylabel: tr("coincidence / 점", "coincidences / point") });
    [[kh, c.sig, 0.25], [kd, c.fa, 1], [ka, c.ok, 1]].forEach(([k, col, sc]) => { const d = D10.dec[k], F = D10.fits[k];
      const fp = []; for (let i = 0; i <= 300; i++) { const x = i / 300 * xmax; fp.push([X(x), Y(g(F, x) * sc)]); } line(ctx, fp, col, 1.8);
      d.forEach(r => dot(ctx, X(2 * r[0]), Y(r[3] * sc), 2.8, col)); });
    txt(ctx, tr(`파랑 ${kh} HOM ÷ 4 · 빨강 ${kd} D-D · 초록 ${ka} A-D`, `blue ${kh} HOM ÷ 4 · red ${kd} D-D · green ${ka} A-D`), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 });
  });
  function upd() { const [kh, kd, ka] = sets[S.set], Fd = D10.fits[kd], Fa = D10.fits[ka], cd = Fd.B + Fd.amp, ca = Fa.B + Fa.amp;
    $("r4").textContent = `${tr("가운데", "centre")}: D-D ${cd.toFixed(0)}, A-D ${ca.toFixed(0)} → V₄₅ = ${((ca - cd) / (ca + cd)).toFixed(3)} · ${tr("먼 곳", "far")}: D-D ${Fd.B.toFixed(0)}, A-D ${Fa.B.toFixed(0)} → ${((Fa.B - Fd.B) / (Fa.B + Fd.B)).toFixed(3)} · HOM ${kh} ÷ 4 = ${(D10.fits[kh].B / 4).toFixed(0)}`; paint(f); }
  bindSeg("g4", v => { S.set = v; upd(); });
  upd();
})();

/* ───────────── 6절: 숨은 변수 vs quantum mechanics / §6 hidden variables vs quantum mechanics ───────────── */
(function () {
  const S = { a: 22.5 };
  const fold = d => { let x = Math.abs(d) % 180; return x > 90 ? 180 - x : x; };
  const Eq = d => -Math.cos(2 * rad(d)), El = d => -1 + 4 * rad(fold(d)) / Math.PI;
  const Sof = (E, a) => Math.abs(E(a) + E(a) + E(a) - E(3 * a));
  const f = fig("cv5", w => (stacked(w, 240, 2, 20) ? 540 : 270), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 20, 240);
    { const p = P[0], box = { l: p.x + 44, t: p.y + 24, w: p.w - 54, h: p.h - 62 };
      const { X, Y } = axes(ctx, c, box, [0, 180], [-1.05, 1.05], { xt: [0, 45, 90, 135, 180].map(v => [v, v + "°"]), yt: [-1, 0, 1], xlabel: tr("각도 차 |θ − φ|", "angle difference |θ − φ|"), ylabel: "E" });
      const q = [], l = []; for (let i = 0; i <= 360; i++) { const d = i / 2; q.push([X(d), Y(Eq(d))]); l.push([X(d), Y(El(d))]); }
      line(ctx, l, c.miss, 2, [6, 4]); line(ctx, q, c.vio, 2.2);
      [S.a, 3 * S.a].forEach(d => { const dd = d % 180; dot(ctx, X(dd), Y(Eq(dd)), 5, c.vio, c.ink); dot(ctx, X(dd), Y(El(dd)), 5, c.miss, c.ink); });
      txt(ctx, tr("보라 QM, 주황 점선 LHV", "violet QM, orange dashed LHV"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 24, w: p.w - 54, h: p.h - 62 };
      const { X, Y } = axes(ctx, c, box, [0, 90], [0, 3], { xt: [0, 22.5, 45, 67.5, 90].map(v => [v, v + "°"]), yt: [0, 1, 2, 2.83, 3].map(v => [v, v === 2.83 ? "2√2" : v + ""]), xlabel: tr("설정 각 α", "setting angle α"), ylabel: "S" });
      ctx.save(); ctx.fillStyle = c.sigwash; ctx.fillRect(box.l, Y(3), box.w, Y(2) - Y(3)); ctx.restore();
      line(ctx, [[box.l, Y(2)], [box.l + box.w, Y(2)]], c.fa, 1.4, [5, 4]); txt(ctx, tr("LHV 한계 2", "LHV bound 2"), box.l + box.w - 4, Y(2) + 14, { color: c.fa, size: 10.5, align: "right" });
      const q = [], l = []; for (let i = 0; i <= 180; i++) { const a = i / 2; q.push([X(a), Y(Sof(Eq, a))]); l.push([X(a), Y(Sof(El, a))]); }
      line(ctx, l, c.miss, 2, [6, 4]); line(ctx, q, c.vio, 2.2); dot(ctx, X(S.a), Y(Sof(Eq, S.a)), 6, c.vio, c.ink); dot(ctx, X(S.a), Y(Sof(El, S.a)), 6, c.miss, c.ink); }
  });
  function upd() { $("r5").textContent = `α = ${S.a}° (θ = 0, θ′ = ${2 * S.a}°, φ = ${S.a}°, φ′ = ${-S.a}°): S_QM = ${Sof(Eq, S.a).toFixed(3)}, S_LHV = ${Sof(El, S.a).toFixed(3)} · ${tr("한계", "bound")} 2, ${tr("최대", "max")} 2√2 = 2.828`; paint(f); }
  bindRange("i5a", "o5a", v => v.toFixed(1) + "°", v => { S.a = v; upd(); });
  S.a = +$("i5a").value; upd();
})();

/* ───────────── 8절: 가시도로 S (이론: 예시 점만); 같은 그림이 12절에서 수업 data와 9장 HOM 가시도와 함께 다시 쓰인다
   S from the visibilities (theory: example points only); the same figure is used again in the lab part with the class data and the chapter 9 HOM visibilities ───────────── */
/* k = id 꼬리 ("" = 이론, "d" = 실험 부분) / k = id suffix ("" = theory, "d" = lab part) */
function sFig(k, data) {
  const S = { V0: 1 };
  const pts = () => data ? [[D10.oct24.V45, tr("2025-10-24", "2025-10-24"), "fa"], [D10.scan1.V, "scan1", "fa"], [0.732, "S3/S4", "ok"], [0.718, "S7/S8", "ok"]]
    : [[0.8, tr("예", "example"), "fa"], [0.4, tr("예", "example"), "ok"]];
  const hom = data ? [[0.795, "S1"], [0.761, "S2"], [0.681, "S5"], [0.730, "S6"]] : [];
  const f = fig("cv7" + k, w => (w >= 640 ? 300 : 320), (ctx, w, h, c) => {
    const box = { l: 50, t: 24, w: w - 66, h: h - 62 };
    const { X, Y } = axes(ctx, c, box, [0, 1], [1, 3], { xt: [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => [v, v.toFixed(1)]), yt: [1, 1.5, 2, 2.5, 2.83, 3].map(v => [v, v === 2.83 ? "2√2" : v + ""]), xlabel: tr("D/A 가시도 V₄₅", "D/A visibility V₄₅"), ylabel: "S" });
    ctx.save(); ctx.fillStyle = c.okwash; ctx.fillRect(box.l, Y(3), box.w, Y(2) - Y(3)); ctx.restore();
    line(ctx, [[box.l, Y(2)], [box.l + box.w, Y(2)]], c.fa, 1.4, [5, 4]); txt(ctx, tr("Bell 한계 S = 2", "Bell bound S = 2"), box.l + 6, Y(2) + 14, { color: c.fa, size: 10.5 });
    line(ctx, [[X(0), Y(R2 * S.V0)], [X(1), Y(R2 * (S.V0 + 1))]], c.vio, 2.2);
    /* S = 2가 되는 V₄₅ = √2 − V₀ / the V₄₅ where S = 2 */
    const th = Math.SQRT2 - S.V0;
    if (!data && th >= 0 && th <= 1) { line(ctx, [[X(th), Y(1)], [X(th), Y(2)]], c.muted, 1.2, [3, 3]); txt(ctx, `V₄₅ = ${th.toFixed(3)}`, X(th) + 4, Y(1.12), { color: c.muted, size: 10.5 }); }
    hom.forEach(([v]) => { ctx.strokeStyle = c.sig; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(X(v), Y(R2 * (S.V0 + v)), 7, 0, 2 * Math.PI); ctx.stroke(); });
    pts().forEach(([v, , col]) => dot(ctx, X(v), Y(R2 * (S.V0 + v)), 5, c[col], c.ink));
    // 범례는 비어 있는 오른쪽 아래에 / legend in the empty lower-right corner
    const lx = X(0.52), ly0 = Y(1.95);
    pts().forEach(([v, nm, col], i) => { dot(ctx, lx, ly0 + i * 15, 4.5, c[col], c.ink); txt(ctx, `${nm}: V₄₅ ${v.toFixed(3)} → S ${(R2 * (S.V0 + v)).toFixed(2)}`, lx + 9, ly0 + i * 15 + 4, { color: c.ink, size: 10, mono: true }); });
    if (data) { ctx.strokeStyle = c.sig; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(lx, ly0 + 4 * 15, 5, 0, 2 * Math.PI); ctx.stroke();
      txt(ctx, tr("9장 HOM dip 가시도 (S1, S2, S5, S6)", "chapter 9 HOM dip visibilities (S1, S2, S5, S6)"), lx + 9, ly0 + 4 * 15 + 4, { color: c.sig, size: 10 }); }
  });
  function upd() { const need = Math.SQRT2 - S.V0;
    $("r7" + k).textContent = `V₀ = ${S.V0.toFixed(2)}: S > 2 ${tr("이려면", "needs")} V₄₅ > ${need.toFixed(3)} · ` + (data
      ? `2025-10-24: S = ${(R2 * (S.V0 + D10.oct24.V45)).toFixed(3)}, scan1: ${(R2 * (S.V0 + D10.scan1.V)).toFixed(3)}`
      : `V₄₅ = 0.80: S = ${(R2 * (S.V0 + 0.8)).toFixed(3)}, V₄₅ = 0.40: S = ${(R2 * (S.V0 + 0.4)).toFixed(3)}`); paint(f); }
  bindRange("i7a" + k, "o7a" + k, v => v.toFixed(2), v => { S.V0 = v; upd(); });
  S.V0 = +$("i7a" + k).value; upd();
}
sFig("", false);
sFig("d", true);
/* ───────────── 13절: data 분석 / §13 data analysis ───────────── */
(function () {
  const num = id => { const v = $(id).value.trim(); return v === "" ? NaN : parseFloat(v); };
  const visErr = (x, n) => (x + n > 0 ? 2 * Math.sqrt(x * n * (x + n)) / (x + n) ** 2 : NaN);
  function upd() {
    const out = [], V = [], sV = [];
    for (let i = 0; i < 2; i++) { const x = num("a_x" + i), n = num("a_n" + i); if ([x, n].every(isFinite) && x + n > 0) { V[i] = (x - n) / (x + n); sV[i] = visErr(x, n); $("a_v" + i).textContent = `${V[i].toFixed(3)} ± ${sV[i].toFixed(3)}`; } else $("a_v" + i).textContent = "–"; }
    if (V.length === 2 && V.every(isFinite)) { const Sv = R2 * (V[0] + V[1]), sS = R2 * Math.hypot(sV[0], sV[1]); out.push(`A. S = √2(${V[0].toFixed(3)} + ${V[1].toFixed(3)}) = ${Sv.toFixed(3)} ± ${sS.toFixed(3)} (${tr("1초 count의 Poisson 오차", "Poisson error of 1 s counts")}) → ${sS > 0 ? ((Sv - 2) / sS).toFixed(0) + "σ " + tr("위", "above 2") : ""}`); }
    const E = [], sE = [];
    for (let r = 0; r < 4; r++) { const a = [0, 1, 2, 3].map(k => num(`b_${r}${k}`)); if (a.every(isFinite) && a.reduce((s, v) => s + v, 0) > 0) { const N = a[0] + a[1] + a[2] + a[3]; E[r] = (a[0] + a[3] - a[1] - a[2]) / N; sE[r] = Math.sqrt(Math.max(0, 1 - E[r] ** 2) / N); $("b_e" + r).textContent = `${E[r].toFixed(3)} ± ${sE[r].toFixed(3)}`; } else $("b_e" + r).textContent = "–"; }
    if (E.length === 4 && E.every(isFinite)) { const Sv = Math.abs(E[0] + E[1] + E[2] - E[3]), sS = Math.hypot(...sE); out.push(`B. S = |E₁ + E₂ + E₃ − E₄| = ${Sv.toFixed(3)} ± ${sS.toFixed(3)} · ${Sv > 2 ? tr("Bell 부등식 위반", "Bell inequality violated") : tr("위반 아님", "no violation")}`); }
    $("r11").textContent = out.join("\n");
  }
  document.querySelectorAll("#s13 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s13 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
