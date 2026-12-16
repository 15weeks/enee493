/* 3장 Michelson - II (단일 광자) 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 3 Michelson - II (single photons) figures (shared by both languages). Load after assets/qlfig.js */
"use strict";

/* Poisson random number (작은 평균은 곱셈법, 큰 평균은 정규 근사)
   Poisson random numbers (multiplication method for small means, normal approximation for large ones) */
function poisson(rng, m) {
  if (m <= 0) return 0;
  if (m > 60) return Math.max(0, Math.round(m + Math.sqrt(m) * rng.n()));
  const L = Math.exp(-m); let k = 0, p = 1;
  do { k++; p *= rng.u(); } while (p > L);
  return k - 1;
}
/* SPCM-AQRH detection efficiency: datasheet 그림에서 눈으로 읽은 값
   SPCM-AQRH detection efficiency: values read by eye from the datasheet plot */
const PDE = [[400, 0.08], [430, 0.15], [450, 0.25], [500, 0.42], [532, 0.50], [550, 0.55], [600, 0.65], [650, 0.695], [700, 0.69], [750, 0.67], [800, 0.62], [850, 0.53], [900, 0.41], [950, 0.26], [1000, 0.12], [1060, 0.02]];
const pde = nm => { if (nm <= PDE[0][0]) return PDE[0][1]; for (let i = 1; i < PDE.length; i++) if (nm <= PDE[i][0]) { const [a, pa] = PDE[i - 1], [b, pb] = PDE[i]; return pa + (pb - pa) * (nm - a) / (b - a); } return PDE[PDE.length - 1][1]; };

/* ───────────── 1절: photon 하나씩 Michelson / §1 Michelson one photon at a time ───────────── */
(function () {
  const S = { ph: 180, rate: 1e5, block: false, vis: 0.95, flashes: [], run: true, tAcc: 0, scan: null, pts: [], nD: 0, nB: 0, nL: 0 };
  const rng = makeRng(303), DARK = 300;
  const pD = ph => S.block ? 0.25 : 0.5 * (1 + S.vis * Math.cos(ph * Math.PI / 180));
  const pB = ph => S.block ? 0.25 : 0.5 * (1 - S.vis * Math.cos(ph * Math.PI / 180));
  function step(dt) {
    if (!S.run) return;
    // 화면용 slow motion: 1초에 photon 6개 / slow motion for the eye: 6 photons per second
    S.tAcc += dt;
    while (S.tAcc > 1 / 6) {
      S.tAcc -= 1 / 6; const u = rng.u(), a = pD(S.ph), b = pB(S.ph);
      const where = u < a ? "D" : u < a + b ? "B" : "L";
      S.flashes.push({ where, life: 0 }); if (where === "D") S.nD++; else if (where === "B") S.nB++; else S.nL++;
    }
    S.flashes.forEach(f => { f.life += dt; }); S.flashes = S.flashes.filter(f => f.life < 0.6);
    if (S.scan !== null) {
      S.scan += dt * 90;
      const ph = S.scan % 360, n = poisson(rng, S.rate * 0.1 * pde(532) * pD(ph) + DARK * 0.1);
      S.pts.push([S.scan, n]); S.ph = ph; $("i1ph").value = Math.round(ph); $("o1ph").textContent = Math.round(ph) + "°";
      if (S.scan >= 720) S.scan = null;
      upd(false);
    }
  }
  const f = fig("cv1", w => (w >= 640 ? 300 : 540), (ctx, w, h, c) => {
    const wide = w >= 640;
    const A = wide ? { x: 0, y: 0, w: w * 0.44, h } : { x: 0, y: 0, w, h: 270 };
    const B = wide ? { x: w * 0.44 + 12, y: 0, w: w * 0.56 - 12, h } : { x: 0, y: 282, w, h: h - 282 };
    const cx = A.x + A.w * 0.5, cy = A.y + A.h * 0.42, arm = Math.min(A.w * 0.3, 100), g = wlColor(532, 0.35);
    line(ctx, [[A.x + 40, cy], [cx + arm, cy]], g, 2); line(ctx, [[cx, cy], [cx, cy - arm]], g, 2); line(ctx, [[cx, cy], [cx, A.y + A.h - 40]], g, 2);
    ctx.save(); ctx.fillStyle = c.ink; ctx.fillRect(A.x + 6, cy - 8, 34, 16); ctx.restore();
    txt(ctx, "ND 8", A.x + 23, cy - 12, { color: c.muted, size: 10, align: "center" });
    ctx.save(); ctx.strokeStyle = c.sig; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 12, cy + 12); ctx.lineTo(cx + 12, cy - 12); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.fillStyle = c.muted; ctx.fillRect(cx - 14, cy - arm - 7, 28, 5); ctx.fillRect(cx + arm + 2, cy - 14, 5, 28); ctx.restore();
    if (S.block) { ctx.save(); ctx.fillStyle = c.fa; ctx.fillRect(cx - 18, cy - arm * 0.6, 36, 8); ctx.restore(); txt(ctx, tr("막음", "blocked"), cx + 22, cy - arm * 0.6 + 7, { color: c.fa, size: 11, w: "700" }); }
    const dx = cx, dy = A.y + A.h - 26;
    ctx.save(); ctx.fillStyle = c.fa; ctx.globalAlpha = 0.85; ctx.fillRect(dx - 18, dy - 12, 36, 22); ctx.restore();
    txt(ctx, "SPD", dx, dy + 3, { color: "#fff", size: 10, w: "700", align: "center" });
    S.flashes.forEach(fl => {
      const a = 1 - fl.life / 0.6; ctx.save(); ctx.globalAlpha = a;
      if (fl.where === "D") { dot(ctx, dx, dy - 22, 9, wlColor(532), null); txt(ctx, tr("딸깍", "click"), dx + 24, dy - 18, { color: c.ok, w: "700", size: 12 }); }
      else if (fl.where === "B") dot(ctx, A.x + 60, cy, 7, wlColor(532), null);
      else dot(ctx, cx, cy - arm * 0.6 - 10, 6, c.fa, null);
      ctx.restore();
    });
    txt(ctx, tr("laser 쪽으로 돌아감", "back toward the laser"), A.x + 46, cy + 22, { color: c.muted, size: 10 });
    txt(ctx, `D ${S.nD} · ${tr("돌아감", "back")} ${S.nB}` + (S.block ? ` · ${tr("막힘", "absorbed")} ${S.nL}` : ""), A.x + 6, A.y + 14, { color: c.ink, size: 11.5, w: "600", mono: true });
    // 오른쪽: phase에 따른 count / right: counts versus phase
    const box = { l: B.x + 48, t: B.y + 26, w: B.w - 60, h: B.h - 66 };
    const top = Math.max(10, S.rate * 0.1 * pde(532) * 1.15);
    const { X, Y } = axes(ctx, c, box, [0, 720], [0, top], { xt: [0, 180, 360, 540, 720].map(v => [v, v + "°"]), yt: niceTicks(0, top, 4, v => v >= 1000 ? +(v / 1000).toFixed(1) + "k" : v.toFixed(0)), xlabel: tr("PZT phase δ", "PZT phase δ"), ylabel: tr("count / 0.1 s", "counts / 0.1 s") });
    const th = []; for (let i = 0; i <= 360; i++) { const p = i * 2; th.push([X(p), Y(S.rate * 0.1 * pde(532) * pD(p % 360) + DARK * 0.1)]); }
    line(ctx, th, c.sig, 1.6, [5, 3]);
    S.pts.forEach(([p, n]) => dot(ctx, X(p), Y(n), 2.6, c.ok));
    line(ctx, [[X(S.ph), box.t], [X(S.ph), box.t + box.h]], c.miss, 1.2, [3, 3]);
    txt(ctx, tr("점선 = 이론, 점 = 0.1 s마다 센 수 (Poisson noise 포함)", "dashed = theory, dots = counts per 0.1 s (with Poisson noise)"), box.l + box.w, box.t - 8, { color: c.muted, size: 10.5, align: "right" });
  });
  const an = animate(f, step, () => true);
  function upd(repaint = true) {
    const R = S.rate * pde(532), sp = PL_C / S.rate;
    $("r1").textContent = `${tr("interferometer로 들어오는 photon", "photons entering")} ${sci(S.rate)}/s → ${tr("평균 간격", "mean spacing")} ${fmtL(sp)} (${tr("3 cm interferometer 안에 평균", "on average")} ${sci(0.03 / sp)}${tr("개", " inside the 3 cm interferometer")})\n` +
      `δ = ${Math.round(S.ph)}° → P(D) = ${pD(S.ph).toFixed(3)}, P(${tr("돌아감", "back")}) = ${pB(S.ph).toFixed(3)}` + (S.block ? `, P(${tr("막힘", "absorbed")}) = 0.5` : "") + `\n` +
      `${tr("SPD count (효율 50%, dark 300/s)", "SPD counts (efficiency 50%, dark 300/s)")} ≈ ${sci(R * pD(S.ph) + DARK, 2)}/s` + (S.block ? tr(" → 한 팔을 막아도 25%: classical 빛과 같다", " → 25% with one arm blocked: same as classical light") : "");
    if (repaint) { paint(f); an.kick(); }
  }
  bindRange("i1ph", "o1ph", v => v.toFixed(0) + "°", v => { S.ph = v; upd(); });
  bindSeg("g1rate", v => { S.rate = +v; S.pts = []; upd(); });
  $("b1block").addEventListener("click", e => { S.block = !S.block; setPressed(e.currentTarget, S.block); S.pts = []; S.nD = S.nB = S.nL = 0; upd(); });
  $("b1scan").addEventListener("click", () => { S.pts = []; S.scan = 0; an.kick(); });
  $("b1clear").addEventListener("click", () => { S.pts = []; S.nD = S.nB = S.nL = 0; S.scan = null; upd(); });
  S.ph = +$("i1ph").value; upd();
})();

/* ───────────── 2절: 얼마나 줄여야 하나 / §2 how much attenuation ───────────── */
(function () {
  const S = { p: -3, ap: -1, od: 8, bp: 0.9, cp: 0.5, ef: 0.5 };
  const stages = () => {
    const N0 = Math.pow(10, S.p) / photonJ(532), a = Math.pow(10, S.ap), t = Math.pow(10, -S.od);
    return [
      [tr("laser", "laser"), N0], [tr("aperture", "aperture"), N0 * a], ["ND", N0 * a * t], [tr("bandpass", "bandpass"), N0 * a * t * S.bp],
      [tr("fiber coupling", "fiber coupling"), N0 * a * t * S.bp * S.cp], [tr("SPD 효율 → count", "SPD efficiency → counts"), N0 * a * t * S.bp * S.cp * S.ef]
    ];
  };
  const f = fig("cv2", w => (w >= 640 ? 270 : 320), (ctx, w, h, c) => {
    const st = stages(), box = { l: 56, t: 24, w: w - 76, h: h - 70 };
    const { X, Y } = axes(ctx, c, box, [0, st.length], [0, 16], { yt: [0, 3, 6, 9, 12, 15].map(v => [v, "10" + String(v).split("").map(ch => SUP[ch]).join("")]), ylabel: "photon / s", grid: true });
    [[3, 6, "okwash", tr("SPD로 센다", "SPD counts")], [LOG10(3e6), 16, "fa", tr("SPD 금지", "no SPD")]].forEach(([a, b, k, s]) => { ctx.save(); ctx.globalAlpha = k === "fa" ? 0.1 : 1; ctx.fillStyle = c[k]; ctx.fillRect(box.l + 1, Y(Math.min(16, b)), box.w - 1, Y(a) - Y(Math.min(16, b))); ctx.restore(); txt(ctx, s, box.l + 6, Y(Math.min(16, b)) + 13, { color: k === "fa" ? c.fa : c.ok, size: 10.5, align: "left", w: "600" }); });
    st.forEach(([s, n], i) => {
      const x = X(i + 0.18), bw = X(i + 0.82) - x, v = Math.max(0, LOG10(Math.max(n, 1)));
      ctx.save(); ctx.fillStyle = i === st.length - 1 ? c.ok : wlColor(532, 0.75); ctx.fillRect(x, Y(v), bw, Y(0) - Y(v)); ctx.restore();
      txt(ctx, sci(n, 1), x + bw / 2, Y(v) - 5, { color: c.ink, size: 10.5, align: "center", mono: true, w: "600" });
      txt(ctx, s, x + bw / 2, Y(0) + 14, { color: c.muted, size: w < 520 ? 9 : 10.5, align: "center" });
    });
  });
  function upd() {
    const st = stages(), fin = st[st.length - 1][1], fib = st[st.length - 2][1];
    $("r2").textContent = `${tr("fiber 끝에서", "at the fiber end")} ${sci(fib)} photon/s → ${tr("count", "counts")} ${sci(fin)}/s · ` +
      (fib > 3e6 ? tr("SPD에 너무 많다! 더 줄인다", "too much for the SPD! dim further") : fin > 1e6 ? tr("한계 근처", "near the limit") : tr("셀 수 있다", "countable")) +
      `\n${tr("전체 attenuation", "total attenuation")} = ${sci(st[0][1] / Math.max(fib, 1e-30))}`;
    paint(f);
  }
  bindRange("i2p", "o2p", v => fmtP(Math.pow(10, v)), v => { S.p = v; upd(); });
  bindRange("i2ap", "o2ap", v => sci(Math.pow(10, v)), v => { S.ap = v; upd(); });
  bindRange("i2od", "o2od", v => v.toFixed(1), v => { S.od = v; upd(); });
  bindRange("i2cp", "o2cp", v => v.toFixed(2), v => { S.cp = v; upd(); });
  S.p = +$("i2p").value; S.ap = +$("i2ap").value; S.od = +$("i2od").value; S.cp = +$("i2cp").value; upd();
})();

/* ───────────── 3절: SPD 효율과 dead time / §3 SPD efficiency and dead time ───────────── */
(function () {
  const S = { lam: 532 };
  const f = fig("cv3", w => (w >= 640 ? 250 : 270), (ctx, w, h, c) => {
    const box = { l: 52, t: 22, w: w - 72, h: h - 60 };
    const { X, Y } = axes(ctx, c, box, [380, 1080], [0, 0.8], { xt: [400, 500, 600, 700, 800, 900, 1000].map(v => [v, v + ""]), yt: [0, 0.2, 0.4, 0.6, 0.8].map(v => [v, (v * 100).toFixed(0) + "%"]), xlabel: tr("wavelength λ (nm)", "wavelength λ (nm)"), ylabel: tr("detection efficiency PDE", "detection efficiency PDE") });
    const pts = []; for (let nm = 400; nm <= 1060; nm += 5) pts.push([X(nm), Y(pde(nm))]);
    line(ctx, pts, c.ok, 2.4);
    [405, 532, 650, 810].forEach(nm => { line(ctx, [[X(nm), Y(0)], [X(nm), Y(pde(nm))]], c.line, 1, [3, 3]); txt(ctx, String(nm), X(nm), Y(pde(nm)) - 6, { color: c.muted, size: 10, align: "center" }); });
    dot(ctx, X(S.lam), Y(pde(S.lam)), 6.5, visible(S.lam) ? wlColor(S.lam) : c.fa, c.ink);
  });
  function upd() { $("r3").textContent = `λ = ${S.lam} nm → PDE ≈ ${(pde(S.lam) * 100).toFixed(0)}% (${tr("photon 100개 중", "of 100 photons,")} ${Math.round(pde(S.lam) * 100)}${tr("개가 pulse가 된다", " become pulses")})\n${tr("datasheet 표: 400 nm 2–5%, 650 nm 50–65%, 830 nm 35–45%", "datasheet table: 400 nm 2–5%, 650 nm 50–65%, 830 nm 35–45%")}`; paint(f); }
  bindRange("i3lam", "o3lam", v => v.toFixed(0) + " nm", v => { S.lam = v; upd(); });
  S.lam = +$("i3lam").value; upd();
})();

(function () {
  const S = { tau: 22 };
  const FAC = [[1e6, 1.02], [5e6, 1.16], [10e6, 1.40], [20e6, 2.35], [25e6, 3.32]];
  const f = fig("cv3b", w => (w >= 640 ? 250 : 270), (ctx, w, h, c) => {
    const box = { l: 56, t: 22, w: w - 76, h: h - 60 };
    const { X, Y } = axes(ctx, c, box, [0, 90], [0, 30], { xt: [0, 15, 30, 45, 60, 75, 90].map(v => [v, v + ""]), yt: [0, 10, 20, 30], xlabel: tr("실제로 온 photon 수 (Mc/s, 효율 곱한 뒤)", "true rate (Mc/s, after efficiency)"), ylabel: tr("센 수 (Mc/s)", "counted (Mc/s)") });
    line(ctx, [[X(0), Y(0)], [X(30), Y(30)]], c.line, 1.2, [5, 4]);
    const tau = S.tau * 1e-9, pts = []; for (let i = 0; i <= 200; i++) { const R = i / 200 * 90e6; pts.push([X(R / 1e6), Y(R / (1 + R * tau) / 1e6)]); }
    line(ctx, pts, c.sig, 2.2);
    FAC.forEach(([m, fc]) => dot(ctx, X(m * fc / 1e6), Y(m / 1e6), 5, c.miss, c.ink));
    line(ctx, [[box.l, Y(1 / tau / 1e6)], [box.l + box.w, Y(1 / tau / 1e6)]], c.fa, 1, [6, 3]);
    txt(ctx, tr("한계 1/τ", "limit 1/τ") + " = " + (1 / tau / 1e6).toFixed(0) + " Mc/s", box.l + box.w - 4, Y(Math.min(29, 1 / tau / 1e6)) - 4, { color: c.fa, size: 10.5, align: "right" });
    txt(ctx, tr("주황 점 = datasheet 보정 coefficient", "orange dots = datasheet correction factors"), box.l + 6, box.t + 10, { color: c.miss, size: 10.5, w: "600" });
  });
  function upd() {
    const tau = S.tau * 1e-9; let s = 0; FAC.forEach(([m, fc]) => { const pred = 1 / (1 - m * tau); s += (pred - fc) ** 2; });
    $("r3b").textContent = `τ = ${S.tau} ns: ${tr("센 수", "counted")} = R/(1 + Rτ) · ${tr("datasheet 점과의 어긋남", "misfit to datasheet points")} ${Math.sqrt(s / FAC.length).toFixed(3)}\n` +
      `1 Mc/s${tr("에서 놓치는 비율", ": fraction lost")} = ${(1e6 * tau * 100 / (1 + 1e6 * tau)).toFixed(1)}% · 10 Mc/s: ${(1e7 * tau * 100 / (1 + 1e7 * tau)).toFixed(0)}%`;
    paint(f);
  }
  bindRange("i3tau", "o3tau", v => v.toFixed(0) + " ns", v => { S.tau = v; upd(); });
  S.tau = +$("i3tau").value; upd();
})();

/* ───────────── 4절: SPD pulse를 scope로 / §4 SPD pulses on a scope ───────────── */
(function () {
  const S = { rate: 40e3, seed: 1, t: [] };
  const DEAD = 22e-9, PW = 10e-9;
  function sample() {
    const rng = makeRng(1000 + S.seed), T = Math.min(500e-6, 25 / S.rate); S.T = T; S.t = []; S.miss = 0;
    let t = -Math.log(1 - rng.u()) / S.rate, last = -1;
    while (t < T) { if (t - last >= DEAD) { S.t.push(t); last = t; } else S.miss++; t += -Math.log(1 - rng.u()) / S.rate; }
  }
  const f = fig("cv4", w => (w >= 640 ? 220 : 240), (ctx, w, h, c) => {
    const box = { l: 46, t: 20, w: w - 62, h: h - 56 };
    ctx.save(); ctx.fillStyle = "#0b0f0d"; ctx.fillRect(box.l, box.t, box.w, box.h); ctx.restore();
    const { X, Y } = axes(ctx, c, box, [0, S.T], [-0.5, 3], { xt: niceTicks(0, S.T, 5, v => fmtT(v)), yt: [0, 1, 2], grid: false, ylabel: "V" });
    const yb = Y(0), yt = Y(2.5);
    ctx.save(); ctx.strokeStyle = "#f2c94c"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(X(0), yb);
    S.t.forEach(t => { const x = X(t), x2 = Math.max(x + 1.5, X(t + PW)); ctx.lineTo(x, yb); ctx.lineTo(x, yt); ctx.lineTo(x2, yt); ctx.lineTo(x2, yb); });
    ctx.lineTo(X(S.T), yb); ctx.stroke(); ctx.restore();
    txt(ctx, `${S.t.length} pulses / ${fmtT(S.T)}`, box.l + 8, box.t + 14, { color: "#f2c94c", size: 11.5, mono: true, w: "600" });
  });
  function upd() {
    sample(); const N = S.t.length, est = N / S.T, err = Math.sqrt(N) / S.T;
    $("r4").textContent = `${tr("실제 rate", "true rate")} ${sci(S.rate)}/s · ${tr("창", "window")} ${fmtT(S.T)} → N = ${N} → ${tr("추정", "estimate")} ${sci(est, 1)} ± ${sci(err, 1)}/s (± √N)\n` +
      `${tr("dead time 22 ns 때문에 놓친 photon", "photons missed due to 22 ns dead time")}: ${S.miss} · ${tr("본문 예제: 500 µs에 20개 = 40 kc/s", "example in the text: 20 in 500 µs = 40 kc/s")}`;
    paint(f);
  }
  bindSeg("g4", v => { S.rate = +v; S.seed++; upd(); });
  $("b4new").addEventListener("click", () => { S.seed++; upd(); });
  upd();
})();

/* ───────────── 5–8절 공통: 재생 button, 긴 글 줄바꿈 (12장과 같은 방식), Poisson 확률 / §5–8 shared: play button, label wrapping (as in chapter 12), Poisson probability ───────────── */
/* 누르면 돌고 다시 누르면 멈춘다. 화면에서 벗어나면 쉰다. 움직임 줄이기 설정이면 한 번에 많이 계산한다
   Press to run, press again to pause; rests while off screen; with reduced motion one big step instead */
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
const lfac = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
const poisP = (m, n) => (m <= 0 ? (n === 0 ? 1 : 0) : Math.exp(-m + n * Math.log(m) - lfac(n)));
const sci2 = v => (v === 0 ? "0" : v >= 0.01 ? v.toFixed(v >= 0.1 ? 3 : 4) : sci(v, 1));

/* ───────────── 5절: photon 수 상태와 laser의 coherent state / §5 photon-number states and the laser's coherent state ───────────── */
(function () {
  const NM = 12, HW = 2.331;            /* ħω(532 nm) = 2.331 eV, tools/ch03_theory_numbers.py */
  const S = { nF: 1, a: 0.5, terms: 12, click: false, mv: null, last: "", tAcc: 0, raf: 0 };
  const coef = n => Math.exp(-S.a * S.a / 2) * Math.pow(S.a, n) / Math.sqrt(Math.exp(lfac(n)));
  const f = fig("cvFK", w => (w >= 680 ? 420 : 800), (ctx, w, h, c) => {
    const wide = w >= 680;
    const PN = wide ? [{ x: 0, y: 0, w: w * 0.5 - 10, h }, { x: w * 0.5 + 10, y: 0, w: w * 0.5 - 10, h }] : [{ x: 0, y: 0, w, h: 390 }, { x: 0, y: 410, w, h: h - 410 }];
    const gap = p => (p.h - 112) / NM, yR = (p, n) => p.y + p.h - 30 - n * gap(p);
    const ladder = (p, right) => {
      const x0 = p.x + 50, x1 = p.x + p.w - right;
      for (let n = 0; n <= NM; n++) { const y = yR(p, n); line(ctx, [[x0, y], [x1, y]], c.line, 1); txt(ctx, `n = ${n}`, x0 - 6, y + 4, { color: c.muted, size: 10, align: "right", mono: true }); }
      return { x0, x1, bh: Math.max(6, gap(p) * 0.62) };
    };
    /* (가) Fock state 사다리 / (a) the Fock-state ladder */
    const A = PN[0], La = ladder(A, 92);
    wrapTxt(ctx, tr("Fock state |n⟩: photon이 정확히 n개 (variance 0)", "Fock state |n⟩: exactly n photons (variance 0)"), A.x + 4, A.y + 14, A.w - 8, 15, { color: c.sig, size: 12, w: "700" });
    txt(ctx, tr("에너지 (n + ½)ħω, 532 nm", "energy (n + ½)ħω at 532 nm"), A.x + A.w - 4, A.y + 48, { color: c.muted, size: 10, align: "right" });
    for (let n = 0; n <= NM; n++) txt(ctx, `${((n + 0.5) * HW).toFixed(2)} eV`, A.x + A.w - 4, yR(A, n) + 4, { color: c.muted, size: 9.5, align: "right", mono: true });
    let yF = yR(A, S.nF);
    if (S.mv) { const k = S.mv.t * S.mv.t * (3 - 2 * S.mv.t); yF = yR(A, S.mv.from) + (yR(A, S.mv.to) - yR(A, S.mv.from)) * k; }
    ctx.save(); ctx.fillStyle = c.sig; ctx.globalAlpha = 0.85; ctx.fillRect(La.x0, yF - La.bh / 2, La.x1 - La.x0, La.bh); ctx.restore();
    txt(ctx, "P = 1", La.x1 - 6, yF + 4, { color: "#fff", size: 10.5, align: "right", mono: true, w: "600" });
    if (S.mv && S.mv.fac) { const xa = La.x0 + 18, ya = yR(A, S.mv.from), yb = yR(A, S.mv.to);
      arrow(ctx, xa, ya, xa, yb + (yb < ya ? 4 : -4), c.ink, 2); txt(ctx, S.mv.fac, xa + 10, (ya + yb) / 2 + 4, { color: c.ink, size: 11.5, mono: true, w: "700" }); }
    /* (나) coherent state 막대 / (b) the coherent-state bars */
    const B = PN[1], Lb = ladder(B, 84), nb = S.a * S.a, P0 = poisP(nb, 0);
    const ttl = S.click ? tr("딸깍 뒤: n = 0을 빼고 다시 normalize", "after a click: n = 0 removed, renormalised") : tr("laser: coherent state |α⟩ (Poisson)", "laser: coherent state |α⟩ (Poisson)");
    wrapTxt(ctx, ttl, B.x + 4, B.y + 14, B.w - 8, 15, { color: S.click ? c.ok : c.miss, size: 12, w: "700" });
    txt(ctx, `n̄ = |α|² = ${sci2(nb)}`, B.x + B.w - 4, B.y + 48, { color: c.muted, size: 10.5, align: "right", mono: true });
    let tot = 0;
    for (let n = 0; n <= Math.min(S.terms, NM); n++) {
      const p = coef(n) ** 2, y = yR(B, n); tot += p;
      const pc = S.click ? (n === 0 ? 0 : p / (1 - P0)) : p, wv = (Lb.x1 - Lb.x0) * Math.min(1, pc);
      if (S.click && n === 0) { ctx.save(); ctx.strokeStyle = c.muted; ctx.setLineDash([4, 3]); ctx.strokeRect(Lb.x0, y - Lb.bh / 2, (Lb.x1 - Lb.x0) * p, Lb.bh); ctx.restore();
        txt(ctx, tr("빠짐", "removed"), Lb.x0 + 6, y + 4, { color: c.muted, size: 10.5 }); continue; }
      ctx.save(); ctx.fillStyle = S.click ? c.ok : c.miss; ctx.globalAlpha = 0.85; ctx.fillRect(Lb.x0, y - Lb.bh / 2, Math.max(wv, pc > 0 ? 1.5 : 0), Lb.bh); ctx.restore();
      txt(ctx, sci2(pc), Lb.x1 + 6, y + 4, { color: c.ink, size: 10, mono: true });
    }
    if (S.terms < NM) txt(ctx, tr(`항 0…${Math.max(0, S.terms)}까지 더함: 합 ${tot.toFixed(3)}`, `terms 0…${Math.max(0, S.terms)} added: total ${tot.toFixed(3)}`), B.x + B.w - 4, B.y + 64, { color: c.ink, size: 10.5, align: "right", w: "600" });
    else if (1 - tot > 1e-3) txt(ctx, tr(`n > ${NM}: ${(1 - tot).toFixed(3)} (그림 밖)`, `n > ${NM}: ${(1 - tot).toFixed(3)} (off the drawing)`), B.x + B.w - 4, B.y + 64, { color: c.muted, size: 10.5, align: "right" });
  });
  function animTo(from, to, fac) {
    S.nF = to; S.last = fac ? `${fac}` : "";
    cancelAnimationFrame(S.raf);
    if (REDUCED) { S.mv = null; upd(); return; }
    S.mv = { from, to, t: 0, fac }; const t0 = performance.now();
    const loop = t => { S.mv.t = Math.min(1, (t - t0) / 600); paint(f); if (S.mv.t < 1) S.raf = requestAnimationFrame(loop); else { setTimeout(() => { S.mv = null; paint(f); }, 700); } };
    S.raf = requestAnimationFrame(loop); upd();
  }
  const pl = playLoop(f, $("bFKplay"), dt => {
    if (REDUCED) { S.terms = NM; upd(false); return false; }
    if (S.terms >= NM) { S.terms = -1; S.tAcc = 1; }
    S.tAcc += dt; if (S.tAcc < 0.5) return true;
    S.tAcc = 0; S.terms++; upd(false); return S.terms < NM;
  }, [tr("▶ |α⟩를 한 항씩", "▶ Build |α⟩ term by term"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  function upd(repaint = true) {
    const nb = S.a * S.a, P = n => poisP(nb, n), P0 = P(0);
    let s = tr(`왼쪽: |${S.nF}⟩ = photon ${S.nF}개, 셀 때마다 ${S.nF} (variance 0) · 에너지 (${S.nF} + ½)ħω = ${((S.nF + 0.5) * HW).toFixed(2)} eV`, `Left: |${S.nF}⟩ = ${S.nF} photon${S.nF === 1 ? "" : "s"}, counted as ${S.nF} every time (variance 0) · energy (${S.nF} + ½)ħω = ${((S.nF + 0.5) * HW).toFixed(2)} eV`) + (S.last ? ` · ${S.last}` : "");
    if (S.terms < NM && S.terms >= 0) { const k = S.terms, cf = coef(k);
      const sk = String(k).split("").map(ch => SUP[ch]).join("");
      s += "\n" + tr(`오른쪽: 항 n = ${k}: e^(−|α|²/2)·α${sk}/√(${k}!) = ${sci2(cf)} → 확률 ${sci2(cf * cf)} (Poisson e^(−n̄)·n̄${sk}/${k}!과 같다)`, `Right: term n = ${k}: e^(−|α|²/2)·α${sk}/√(${k}!) = ${sci2(cf)} → probability ${sci2(cf * cf)} (the same as Poisson e^(−n̄)·n̄${sk}/${k}!)`);
    } else s += "\n" + tr(`오른쪽: |α| = ${S.a.toFixed(2)} → n̄ = ${sci2(nb)}: P(0) = ${sci2(P0)}, P(1) = ${sci2(P(1))}, P(2) = ${sci2(P(2))}, P(3) = ${sci2(P(3))} (평균 = variance = n̄)`,
      `Right: |α| = ${S.a.toFixed(2)} → n̄ = ${sci2(nb)}: P(0) = ${sci2(P0)}, P(1) = ${sci2(P(1))}, P(2) = ${sci2(P(2))}, P(3) = ${sci2(P(3))} (mean = variance = n̄)`);
    if (S.click) { const p1 = P(1) / (1 - P0), p2 = P(2) / (1 - P0);
      s += "\n" + tr(`딸깍 뒤: P(1|딸깍) = ${sci2(p1)}, P(2|딸깍) = ${sci2(p2)} (≈ n̄/2 = ${sci2(nb / 2)}). 왼쪽 |1⟩과 비교: 거의 같다`, `After a click: P(1|click) = ${sci2(p1)}, P(2|click) = ${sci2(p2)} (≈ n̄/2 = ${sci2(nb / 2)}). Compare with |1⟩ on the left: almost the same`); }
    $("rFK").textContent = s; if (repaint) paint(f);
  }
  $("bFKup").addEventListener("click", () => { const n = S.nF; if (n >= NM) { S.last = tr("그림의 맨 위", "top of the drawing"); upd(); return; } animTo(n, n + 1, `â†|${n}⟩ = √${n + 1} |${n + 1}⟩`); });
  $("bFKdn").addEventListener("click", () => { const n = S.nF; if (n === 0) { S.last = tr("â|0⟩ = 0: vacuum에서는 뺄 photon이 없다", "â|0⟩ = 0: the vacuum has no photon to remove"); upd(); return; } animTo(n, n - 1, `â|${n}⟩ = √${n} |${n - 1}⟩`); });
  bindRange("iFKa", "oFKa", v => v.toFixed(2), v => { S.a = v; S.terms = NM; pl.stop(); upd(); });
  $("bFKclick").addEventListener("click", e => { S.click = !S.click; setPressed(e.currentTarget, S.click); upd(); });
  S.a = +$("iFKa").value; upd();
})();

/* ───────────── 6절: Poisson 통계와 shot noise / §6 Poisson statistics and shot noise ───────────── */
(function () {
  const S = { m: 10, xs: [], seed: 7, hist: [] };
  const pois = (m, k) => Math.exp(-m + k * Math.log(m) - lgam(k + 1));
  function lgam(n) { let s = 0; for (let i = 2; i < n; i++) s += Math.log(i); return s; }
  function draw() { const rng = makeRng(500 + S.seed); S.xs = Array.from({ length: 200 }, () => poisson(rng, S.m)); }
  const f = fig("cv5", w => (w >= 640 ? 260 : 300), (ctx, w, h, c) => {
    const kmax = Math.ceil(S.m + 4 * Math.sqrt(S.m) + 4), box = { l: 50, t: 22, w: w - 66, h: h - 60 };
    const cnt = new Array(kmax + 1).fill(0); S.xs.forEach(k => { if (k <= kmax) cnt[k]++; });
    const top = Math.max(...cnt.map(v => v / S.xs.length), pois(S.m, Math.floor(S.m))) * 1.2;
    const { X, Y } = axes(ctx, c, box, [-0.5, kmax + 0.5], [0, top], { xt: niceTicks(0, kmax, 6, v => v.toFixed(0)), yt: niceTicks(0, top, 4, v => v.toFixed(2)), xlabel: tr("한 번에 센 photon 수 n", "photons counted in one window, n"), ylabel: tr("확률", "probability") });
    cnt.forEach((v, k) => { const x = X(k - 0.4), bw = X(k + 0.4) - x; ctx.save(); ctx.fillStyle = c.ok; ctx.globalAlpha = 0.55; ctx.fillRect(x, Y(v / S.xs.length), bw, Y(0) - Y(v / S.xs.length)); ctx.restore(); });
    const pts = []; for (let k = 0; k <= kmax; k++) pts.push([X(k), Y(pois(S.m, k))]);
    line(ctx, pts, c.sig, 2); pts.forEach(p => dot(ctx, p[0], p[1], 3, c.sig));
    txt(ctx, tr("막대 = 200번 측정한 결과 · 파랑 = Poisson", "bars = 200 measurements · blue = Poisson"), box.l + box.w, box.t - 8, { color: c.muted, size: 10.8, align: "right" });
  });
  function upd() {
    const n = S.xs.length, mean = S.xs.reduce((a, b) => a + b, 0) / n, v = S.xs.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1);
    $("r5").textContent = `n̄ = ${S.m} → ${tr("200번", "200 runs")}: ${tr("평균", "mean")} ${mean.toFixed(2)}, ${tr("variance", "variance")} ${v.toFixed(2)}, ${tr("variance/평균", "variance/mean")} = ${(v / mean).toFixed(2)} (Poisson = 1)\n` +
      `${tr("noise", "noise")} √n̄ = ${Math.sqrt(S.m).toFixed(2)} → ${tr("신호 대 noise", "signal-to-noise")} = n̄/√n̄ = √n̄ = ${Math.sqrt(S.m).toFixed(1)}`;
    paint(f);
  }
  bindRange("i5m", "o5m", v => v.toFixed(1), v => { S.m = v; draw(); upd(); });
  $("b5new").addEventListener("click", () => { S.seed++; draw(); upd(); });
  S.m = +$("i5m").value; draw(); upd();
})();
/* ───────────── 7절: beam splitter operator의 series / §7 the beam-splitter series ───────────── */
(function () {
  const NT = 10, S = { ph: 45, N: 3, tAcc: 0 };
  const term = (n, ph) => { const m = Math.pow(ph, n) / Math.exp(lfac(n)), k = n % 4; return k === 0 ? [m, 0] : k === 1 ? [0, -m] : k === 2 ? [-m, 0] : [0, m]; }; /* (−iφ)ⁿ/n! */
  function partial(N) { const ph = S.ph * Math.PI / 180; let re = 0, im = 0; const pts = [[0, 0]]; for (let n = 0; n <= N; n++) { const t = term(n, ph); re += t[0]; im += t[1]; pts.push([re, im]); } return pts; }
  const f = fig("cvBS", w => (w >= 640 ? 340 : 640), (ctx, w, h, c) => {
    const wide = w >= 640, ph = S.ph * Math.PI / 180, pts = partial(S.N), end = pts[pts.length - 1];
    const A = wide ? { x: 0, y: 0, w: w * 0.55, h } : { x: 0, y: 0, w, h: 340 };
    const B = wide ? { x: w * 0.55 + 16, y: 0, w: w * 0.45 - 16, h } : { x: 0, y: 352, w, h: h - 352 };
    /* (가) complex plane의 series / (a) the series in the complex plane */
    txt(ctx, tr("항 (−iφ)ⁿ/n!을 꼬리에 이어 붙인다", "terms (−iφ)ⁿ/n! added tip to tail"), A.x + 4, A.y + 14, { color: c.ink, size: 12, w: "600" });
    const sc = Math.min((A.w - 60) / 1.55, (A.h - 84) / 1.92), ox = A.x + 40 + sc * 0.3, oy = A.y + 34 + sc * 0.3;
    const X = re => ox + re * sc, Y = im => oy - im * sc;
    line(ctx, [[X(-0.3), Y(0)], [X(1.25), Y(0)]], c.line, 1); line(ctx, [[X(0), Y(0.3)], [X(0), Y(-1.62)]], c.line, 1);
    txt(ctx, "Re", X(1.25), Y(0) - 5, { color: c.muted, size: 10.5, align: "right" }); txt(ctx, "Im", X(0) + 5, Y(0.3) + 10, { color: c.muted, size: 10.5 });
    ctx.save(); ctx.strokeStyle = c.line; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(X(0), Y(0), sc, -0.2, Math.PI / 2 + 0.1); ctx.stroke(); ctx.restore();
    const ex = [Math.cos(ph), -Math.sin(ph)];
    line(ctx, [[X(ex[0]), Y(0)], [X(ex[0]), Y(ex[1])]], c.ok, 1.2, [4, 3]); line(ctx, [[X(0), Y(ex[1])], [X(ex[0]), Y(ex[1])]], c.vio, 1.2, [4, 3]);
    dot(ctx, X(ex[0]), Y(ex[1]), 7, null, c.ink);
    txt(ctx, "e^(−iφ)", X(1.13 * ex[0]) + 2, Y(1.13 * ex[1]) + 12, { color: c.ink, size: 11, mono: true });  /* 원 바깥에 / outside the circle */
    for (let n = 0; n < pts.length - 1; n++) { const a = pts[n], b = pts[n + 1], col_ = n % 2 === 0 ? c.ok : c.vio;
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) * sc > 3) arrow(ctx, X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), col_, n === pts.length - 2 ? 3 : 2); }
    dot(ctx, X(end[0]), Y(end[1]), 4, c.ink);
    txt(ctx, tr("초록 = 짝수 항 → |1,0⟩ (출력 3)", "green = even terms → |1,0⟩ (output 3)"), A.x + 4, A.y + A.h - 26, { color: c.ok, size: 10.5, w: "600" });
    txt(ctx, tr("보라 = 홀수 항 → |0,1⟩ (출력 4)", "violet = odd terms → |0,1⟩ (output 4)"), A.x + 4, A.y + A.h - 10, { color: c.vio, size: 10.5, w: "600" });
    /* (나) 두 출력의 amplitude와 확률 / (b) amplitudes and probabilities of the two outputs */
    const a3 = end[0], a4 = end[1], p3 = a3 * a3, p4 = a4 * a4;
    txt(ctx, tr(`항 n = 0…${S.N}까지`, `terms n = 0…${S.N}`), B.x + 4, B.y + 14, { color: c.ink, size: 12, w: "600" });
    const bl = B.x + 70, bwid = B.w - 130, rows = [[tr("출력 3", "output 3"), `${a3.toFixed(4)}`, p3, Math.cos(ph) ** 2, c.ok], [tr("출력 4", "output 4"), `${a4 >= 0 ? "+" : "−"}${Math.abs(a4).toFixed(4)}i`, p4, Math.sin(ph) ** 2, c.vio]];
    rows.forEach(([nm, amp, p, ex2, col_], i) => {
      const y = B.y + 44 + i * 64;
      txt(ctx, nm, B.x + 4, y + 13, { color: col_, size: 11.5, w: "700" });
      txt(ctx, tr("amplitude ", "amplitude ") + amp, bl, y - 4, { color: c.ink, size: 10.5, mono: true });
      ctx.fillStyle = c.wash; ctx.fillRect(bl, y, bwid, 18); ctx.save(); ctx.fillStyle = col_; ctx.globalAlpha = 0.85; ctx.fillRect(bl, y, bwid * Math.min(1.2, p) / 1.2, 18); ctx.restore();
      line(ctx, [[bl + bwid * ex2 / 1.2, y - 3], [bl + bwid * ex2 / 1.2, y + 21]], c.ink, 1.5, [3, 2]);
      txt(ctx, p.toFixed(3), bl + bwid + 6, y + 13, { color: c.ink, size: 11, mono: true, w: "600" });
      txt(ctx, (i === 0 ? "cos²φ = " : "sin²φ = ") + ex2.toFixed(3), bl, y + 34, { color: c.muted, size: 10.5, mono: true });
    });
    const yb = B.y + 44 + 2 * 64 + 6;
    txt(ctx, tr(`확률의 합 = ${(p3 + p4).toFixed(3)} (모든 항을 더하면 1)`, `sum of probabilities = ${(p3 + p4).toFixed(3)} (1 with all terms)`), B.x + 4, yb, { color: c.ink, size: 11, w: "600" });
    /* 작은 splitter 그림: 출력의 굵기 = 확률 / small splitter sketch: output thickness = probability */
    const sx = B.x + B.w * 0.5, sy = Math.min(B.y + B.h - 46, yb + 62), g = wlColor(532);
    arrow(ctx, sx - 64, sy, sx - 10, sy, g, 2.4);
    ctx.save(); ctx.globalAlpha = 0.25 + 0.75 * Math.min(1, p3); arrow(ctx, sx + 4, sy, sx + 70, sy, c.ok, 1.5 + 6 * Math.min(1, p3)); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.25 + 0.75 * Math.min(1, p4); arrow(ctx, sx, sy - 4, sx, sy - 40, c.vio, 1.5 + 6 * Math.min(1, p4)); ctx.restore();
    ctx.save(); ctx.strokeStyle = c.sig; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx - 12, sy + 12); ctx.lineTo(sx + 12, sy - 12); ctx.stroke(); ctx.restore();
    txt(ctx, "|1,0⟩", sx - 64, sy - 8, { color: c.ink, size: 11, mono: true }); txt(ctx, "3", sx + 74, sy + 4, { color: c.ok, size: 11, w: "700" }); txt(ctx, "4", sx + 6, sy - 40, { color: c.vio, size: 11, w: "700" });
  });
  const pl = playLoop(f, $("bBSplay"), dt => {
    if (REDUCED) { S.N = NT - 1; upd(false); return false; }
    if (S.N >= NT - 1) { S.N = -1; S.tAcc = 1; }
    S.tAcc += dt; if (S.tAcc < 0.7) return true;
    S.tAcc = 0; S.N++; upd(false); return S.N < NT - 1;
  }, [tr("▶ 항을 하나씩", "▶ Add terms"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  function upd(repaint = true) {
    const ph = S.ph * Math.PI / 180, pts = partial(Math.max(0, S.N)), end = pts[pts.length - 1];
    let s = `φ = ${S.ph.toFixed(0)}° = ${ph.toFixed(3)} rad`;
    if (S.N >= 0) { const t = term(S.N, ph), f4 = v => (v !== 0 && v < 1e-3 ? sci(v, 1) : v.toFixed(4)), ts = t[1] === 0 ? `${t[0] >= 0 ? "+" : "−"}${f4(Math.abs(t[0]))}` : `${t[1] >= 0 ? "+" : "−"}${f4(Math.abs(t[1]))}i`;
      s += tr(` · 새 항 n = ${S.N}: (−iφ)ⁿ/n! = ${ts} (${S.N % 2 === 0 ? "짝수 → |1,0⟩" : "홀수 → |0,1⟩"})`, ` · newest term n = ${S.N}: (−iφ)ⁿ/n! = ${ts} (${S.N % 2 === 0 ? "even → |1,0⟩" : "odd → |0,1⟩"})`); }
    s += "\n" + tr(`지금까지: |1,0⟩ amplitude ${end[0].toFixed(4)}, |0,1⟩ amplitude ${end[1] >= 0 ? "+" : "−"}${Math.abs(end[1]).toFixed(4)}i · 정확한 값 cos φ = ${Math.cos(ph).toFixed(4)}, −i sin φ = −${Math.sin(ph).toFixed(4)}i`,
      `So far: |1,0⟩ amplitude ${end[0].toFixed(4)}, |0,1⟩ amplitude ${end[1] >= 0 ? "+" : "−"}${Math.abs(end[1]).toFixed(4)}i · exact cos φ = ${Math.cos(ph).toFixed(4)}, −i sin φ = −${Math.sin(ph).toFixed(4)}i`);
    s += "\n" + tr(`확률: 출력 3 = cos²φ = ${(Math.cos(ph) ** 2).toFixed(3)} = T, 출력 4 = sin²φ = ${(Math.sin(ph) ** 2).toFixed(3)} = R (45°면 50:50)`, `Probabilities: output 3 = cos²φ = ${(Math.cos(ph) ** 2).toFixed(3)} = T, output 4 = sin²φ = ${(Math.sin(ph) ** 2).toFixed(3)} = R (50:50 at 45°)`);
    $("rBS").textContent = s; if (repaint) paint(f);
  }
  bindRange("iBSph", "oBSph", v => v.toFixed(0) + "°", v => { S.ph = v; upd(); });
  $("bBSadd").addEventListener("click", () => { pl.stop(); S.N = Math.min(NT - 1, S.N + 1); upd(); });
  $("bBSreset").addEventListener("click", () => { pl.stop(); S.N = 0; upd(); });
  S.ph = +$("iBSph").value; upd();
})();

/* ───────────── 8절: photon 하나 대 laser pulse, 두 detector / §8 one photon versus a laser pulse, two detectors ───────────── */
(function () {
  const S = { src: "1", nb: 1, R: 0.5, n: 0, c3: 0, c4: 0, cb: 0, hist: [], rng: makeRng(808) };
  function trial() {
    let k3, k4;
    if (S.src === "1") { const at4 = S.rng.u() < S.R; k3 = at4 ? 0 : 1; k4 = at4 ? 1 : 0; }      /* photon 하나: 한쪽에만 / one photon: one side only */
    else { k3 = poisson(S.rng, (1 - S.R) * S.nb); k4 = poisson(S.rng, S.R * S.nb); }              /* |tα⟩|rα⟩: 서로 독립 / independent */
    const d3 = k3 > 0, d4 = k4 > 0; S.n++; if (d3) S.c3++; if (d4) S.c4++; if (d3 && d4) S.cb++;
    S.hist.push([d3, d4]); if (S.hist.length > 60) S.hist.shift();
  }
  const theory = () => (S.src === "1" ? [1 - S.R, S.R, 0] : (() => { const a = 1 - Math.exp(-(1 - S.R) * S.nb), b = 1 - Math.exp(-S.R * S.nb); return [a, b, a * b]; })());
  const f = fig("cvCO", w => (w >= 640 ? 330 : 560), (ctx, w, h, c) => {
    const wide = w >= 640, th = theory();
    const A = wide ? { x: 0, y: 0, w: w * 0.3, h: 150 } : { x: 0, y: 0, w, h: 140 };
    const Rr = wide ? { x: w * 0.3 + 10, y: 0, w: w * 0.7 - 10, h: 150 } : { x: 0, y: 150, w, h: 150 };
    const Bb = wide ? { x: 0, y: 166, w, h: h - 166 } : { x: 0, y: 310, w, h: h - 310 };
    /* (가) splitter와 detector / (a) splitter and detectors */
    const sx = A.x + A.w * 0.42, sy = A.y + 92, g = wlColor(532), last = S.hist[S.hist.length - 1] || [false, false];
    arrow(ctx, A.x + 8, sy, sx - 10, sy, g, 2.4);
    txt(ctx, S.src === "1" ? "|1⟩" : "|α⟩", A.x + 10, sy - 8, { color: c.ink, size: 11.5, mono: true, w: "600" });
    line(ctx, [[sx, sy], [sx + 58, sy]], g, 2); line(ctx, [[sx, sy], [sx, sy - 52]], g, 2);
    ctx.save(); ctx.strokeStyle = c.sig; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx - 12, sy + 12); ctx.lineTo(sx + 12, sy - 12); ctx.stroke(); ctx.restore();
    [[sx + 60, sy - 11, "D3", last[0], c.ok], [sx - 18, sy - 76, "D4", last[1], c.vio]].forEach(([x, y, nm, on, col_]) => {
      ctx.save(); ctx.fillStyle = on ? col_ : c.wash; ctx.strokeStyle = col_; ctx.lineWidth = 1.5; ctx.fillRect(x, y, 36, 22); ctx.strokeRect(x, y, 36, 22); ctx.restore();
      txt(ctx, nm, x + 18, y + 15, { color: on ? "#fff" : col_, size: 11, align: "center", w: "700" }); });
    /* (나) 최근 60번의 딸깍 / (b) the last 60 trials */
    txt(ctx, tr("최근 60번 (열 하나 = pulse 하나)", "last 60 trials (one column = one pulse)"), Rr.x + 4, Rr.y + 14, { color: c.ink, size: 11.5, w: "600" });
    const cx0 = Rr.x + 40, cw = (Rr.w - 50) / 60, y3 = Rr.y + 42, y4 = Rr.y + 84;
    txt(ctx, "D3", Rr.x + 4, y3 + 12, { color: c.ok, size: 11, w: "700" }); txt(ctx, "D4", Rr.x + 4, y4 + 12, { color: c.vio, size: 11, w: "700" });
    S.hist.forEach(([d3, d4], i) => { const x = cx0 + i * cw;
      if (d3 && d4) { ctx.save(); ctx.fillStyle = c.fa; ctx.globalAlpha = 0.18; ctx.fillRect(x, y3 - 4, Math.max(2, cw - 1), y4 + 20 - y3); ctx.restore(); }
      if (d3) { ctx.fillStyle = c.ok; ctx.fillRect(x, y3, Math.max(2, cw - 1.5), 16); }
      if (d4) { ctx.fillStyle = c.vio; ctx.fillRect(x, y4, Math.max(2, cw - 1.5), 16); } });
    txt(ctx, tr("빨간 띠 = 둘 다 딸깍", "red band = both clicked"), Rr.x + Rr.w - 4, Rr.y + 130, { color: c.fa, size: 10.5, align: "right" });
    /* (다) 센 비율과 이론 / (c) measured fractions and theory */
    const bx = { l: Bb.x + 60, t: Bb.y + 24, w: Bb.w - 80, h: Bb.h - 60 };
    const { X, Y } = axes(ctx, c, bx, [0, 3], [0, 1], { yt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), ylabel: tr("pulse당 비율", "fraction of pulses") });
    const meas = S.n ? [S.c3 / S.n, S.c4 / S.n, S.cb / S.n] : [0, 0, 0];
    [[tr("D3 딸깍", "D3 clicks"), c.ok], [tr("D4 딸깍", "D4 clicks"), c.vio], [tr("둘 다", "both"), c.fa]].forEach(([nm, col_], i) => {
      const x = X(i + 0.25), bw = X(i + 0.75) - x;
      ctx.save(); ctx.fillStyle = col_; ctx.globalAlpha = 0.8; ctx.fillRect(x, Y(meas[i]), bw, Y(0) - Y(meas[i])); ctx.restore();
      line(ctx, [[x - 6, Y(th[i])], [x + bw + 6, Y(th[i])]], c.ink, 1.6, [4, 3]);
      txt(ctx, S.n ? meas[i].toFixed(3) : "–", x + bw / 2, Math.min(Y(meas[i]), Y(th[i])) - 6, { color: c.ink, size: 11, align: "center", mono: true, w: "600" });
      txt(ctx, nm, x + bw / 2, Y(0) + 15, { color: col_, size: 11, align: "center", w: "600" }); });
    txt(ctx, tr("점선 = 이론", "dashed = theory"), bx.l + bx.w, bx.t - 8, { color: c.muted, size: 10.5, align: "right" });
  });
  const pl = playLoop(f, $("bCOplay"), dt => { const k = REDUCED ? 400 : Math.max(1, Math.round(dt * 120)); for (let i = 0; i < k; i++) trial(); upd(false); return S.n < 200000; }, [tr("▶ pulse 보내기", "▶ Send pulses"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  function reset() { S.n = S.c3 = S.c4 = S.cb = 0; S.hist = []; }
  function upd(repaint = true) {
    const th = theory(), p3 = S.n ? S.c3 / S.n : 0, p4 = S.n ? S.c4 / S.n : 0, pb = S.n ? S.cb / S.n : 0, ratio = p3 * p4 > 0 ? pb / (p3 * p4) : NaN;
    const nm = S.src === "1" ? tr("photon 하나 |1⟩", "one photon |1⟩") : tr(`laser pulse, n̄ = ${S.nb.toFixed(1)}`, `laser pulse, n̄ = ${S.nb.toFixed(1)}`);
    let s = `${nm}, R = ${S.R.toFixed(2)}: ` + tr(`${fmtInt(S.n)}번 보냄 · D3 ${fmtInt(S.c3)} (${p3.toFixed(3)}), D4 ${fmtInt(S.c4)} (${p4.toFixed(3)}), 둘 다 ${fmtInt(S.cb)} (${pb.toFixed(3)})`, `${fmtInt(S.n)} sent · D3 ${fmtInt(S.c3)} (${p3.toFixed(3)}), D4 ${fmtInt(S.c4)} (${p4.toFixed(3)}), both ${fmtInt(S.cb)} (${pb.toFixed(3)})`);
    if (isFinite(ratio)) s += ` → P(${tr("둘 다", "both")})/(P₃P₄) = ${ratio.toFixed(2)}`;
    s += "\n" + (S.src === "1" ? tr(`이론: P₃ = |t|² = ${th[0].toFixed(3)}, P₄ = |r|² = ${th[1].toFixed(3)}, 둘 다 = 0 → 비율 0 (한 photon은 한 곳에서만 검출된다)`, `Theory: P₃ = |t|² = ${th[0].toFixed(3)}, P₄ = |r|² = ${th[1].toFixed(3)}, both = 0 → ratio 0 (one photon is detected in one place only)`)
      : tr(`이론: P₃ = 1 − e^(−|t|²n̄) = ${th[0].toFixed(3)}, P₄ = 1 − e^(−|r|²n̄) = ${th[1].toFixed(3)}, 둘 다 = P₃P₄ = ${th[2].toFixed(3)} → 비율 1 (두 출력이 서로 모른다)`, `Theory: P₃ = 1 − e^(−|t|²n̄) = ${th[0].toFixed(3)}, P₄ = 1 − e^(−|r|²n̄) = ${th[1].toFixed(3)}, both = P₃P₄ = ${th[2].toFixed(3)} → ratio 1 (the two outputs are independent)`));
    $("rCO").textContent = s; if (repaint) paint(f);
  }
  const fmtInt = v => v.toLocaleString("en-US");
  bindSeg("gCOsrc", v => { S.src = v; reset(); upd(); });
  bindRange("iCOn", "oCOn", v => v.toFixed(1), v => { S.nb = v; reset(); upd(); });
  bindRange("iCOr", "oCOr", v => v.toFixed(2), v => { S.R = v; reset(); upd(); });
  $("bCOreset").addEventListener("click", () => { reset(); upd(); });
  void pl; upd();
})();

/* ───────────── 12절 1주차: 실제 기록의 visibility (2장 실험 부분 보관본의 그림을 옮김) / §12 week 1: visibility of a real recording (figure moved from the archived chapter 2 lab part) ───────────── */
/* assets/data/ch02_data.js (CH02_DATA)를 쓴다 / uses assets/data/ch02_data.js (CH02_DATA) */
(function () {
  const NAMES = { jul_good: () => tr("2026-07-07 잘 정렬", "2026-07-07 well aligned"), jul_poor: () => tr("2026-07-07 덜 정렬", "2026-07-07 poorly aligned") };
  const S = { set: "jul_good" };
  const f = fig("cvMI", w => (w >= 640 ? 280 : 300), (ctx, w, h, c) => {
    const D = CH02_DATA.sets[S.set], n = D.det.length, tEnd = D.t0_ms + (n - 1) * D.dt_ms;
    const top = D.hi * 1.12, box = { l: 56, t: 26, w: w - 76, h: h - 66 };
    const { X, Y } = axes(ctx, c, box, [D.t0_ms, tEnd], [0, top], { xt: niceTicks(D.t0_ms, tEnd, 6, v => v.toFixed(0) + " ms"), yt: niceTicks(0, top, 4, v => v.toFixed(0)), xlabel: tr("시간", "time"), ylabel: "detector (mV)" });
    // 구동 전압 (회색, 높이만 맞춤) / drive voltage (grey, rescaled)
    const dmin = Math.min(...D.drive), dmax = Math.max(...D.drive);
    line(ctx, D.drive.map((v, i) => [X(D.t0_ms + i * D.dt_ms), Y(top * (0.05 + 0.25 * (v - dmin) / (dmax - dmin || 1)))]), c.muted, 1.2, [3, 2]);
    line(ctx, D.det.map((v, i) => [X(D.t0_ms + i * D.dt_ms), Y(v)]), wlColor(532), 1.6);
    // 선 이름: 최대·최소는 오른쪽 위, laser 막음은 왼쪽 위 (두 선이 가까워 겹치지 않게)
    // line labels: max and min on the right, laser-blocked on the left (the two lowest lines are close together)
    [[D.hi, "I_max", c.ok, 0], [D.lo, "I_min", c.fa, 0], [D.base, tr("laser 막음", "laser blocked"), c.muted, 1]].forEach(([v, s_, col_, left]) => { line(ctx, [[box.l, Y(v)], [box.l + box.w, Y(v)]], col_, 1.2, [6, 3]); txt(ctx, s_ + " " + v.toFixed(1), left ? box.l + 4 : box.l + box.w - 4, Y(v) - 4, { color: col_, size: 10.8, align: left ? "left" : "right", w: "600" }); });
    txt(ctx, tr("점선 회색 = PZT 구동 (모양만)", "grey dashed = PZT drive (shape only)"), box.l + box.w, box.t - 8, { color: c.muted, size: 10.5, align: "right" });
  });
  function upd() {
    const D = CH02_DATA.sets[S.set];
    $("rMI").textContent = `${NAMES[S.set]()} (${D.f0} Hz ${tr("구동", "drive")})\n` +
      `V = (I_max − I_min)/(I_max + I_min − 2·I_dark) = (${D.hi} − ${D.lo})/(${D.hi} + ${D.lo} − 2×${D.base}) = ${D.V.toFixed(3)}`;
    paint(f);
  }
  bindSeg("gMI", v => { S.set = v; upd(); });
  upd();
})();

/* ───────────── 12절 2주차: 실제 shot noise 기록 (3장 실험 부분 보관본의 그림을 옮김) / §12 week 2: the real shot-noise record (figure moved from the archived chapter 3 lab part) ───────────── */
/* 2주차 기록의 vector 그림 (EMF)에서 읽은 0.5 s bin 100개 (±2 count). tools/ch03_theory_numbers.py가 같은지 확인한다
   100 bins of 0.5 s read from the vector chart (EMF) of the week-2 record (±2 counts); tools/ch03_theory_numbers.py checks this table */
const SN35 = [1876, 1937, 1963, 1912, 1948, 1936, 1988, 1959, 1962, 1926, 1944, 1961, 1950, 1975, 1917, 1885, 1931, 1989, 1953, 1915, 1974, 2041, 2018, 1884, 1940, 1942, 1992, 1993, 1993, 1984, 1964, 1952, 1931, 1969, 1925, 1915, 2009, 1994, 1963, 1898, 2001, 1975, 1945, 2001, 1917, 1974, 1909, 1974, 1979, 2002, 2011, 1888, 1984, 1953, 1993, 1909, 2037, 1937, 1968, 1909, 1918, 1997, 1971, 1907, 1984, 1925, 1903, 1936, 1933, 1999, 1954, 2022, 1927, 1874, 1813, 1885, 1905, 1951, 1923, 1998, 1935, 2011, 1983, 1979, 2032, 1932, 1952, 1909, 1925, 1897, 1950, 1834, 1912, 1875, 1881, 1995, 1877, 1908, 1897, 1922];
(function () {
  const S = { k: SN35.length, sim: false, tAcc: 0 }, NB = SN35.length;
  const rng = makeRng(3535), MU = SN35.reduce((a, b) => a + b, 0) / NB;
  const SIM = Array.from({ length: NB }, () => poisson(rng, MU));
  const stats = a => { const n = a.length; if (n < 2) return { m: n ? a[0] : NaN, v: NaN }; const m = a.reduce((x, y) => x + y, 0) / n; return { m, v: a.reduce((x, y) => x + (y - m) ** 2, 0) / (n - 1) }; };
  const Y0 = 1780, Y1 = 2080;
  const f = fig("cvSN", w => (w >= 640 ? 300 : 520), (ctx, w, h, c) => {
    const wide = w >= 640;
    const A = wide ? { l: 58, t: 26, w: w * 0.64 - 70, h: h - 66 } : { l: 58, t: 26, w: w - 74, h: 250 };
    const B = wide ? { l: w * 0.64 + 26, t: 26, w: w * 0.36 - 40, h: h - 66 } : { l: 58, t: 330, w: w - 74, h: h - 370 };
    const shown = SN35.slice(0, S.k), st = stats(shown), sd = Math.sqrt(MU);
    const g = axes(ctx, c, A, [0, NB + 1], [Y0, Y1], { xt: [0, 20, 40, 60, 80, 100].map(v => [v, String(v)]), yt: [1800, 1850, 1900, 1950, 2000, 2050].map(v => [v, String(v)]), xlabel: tr("측정 번호 (bin 0.5 s)", "measurement # (0.5 s bins)"), ylabel: tr("count / bin", "counts per bin") });
    ctx.save(); ctx.fillStyle = c.sigwash; ctx.fillRect(A.l, g.Y(MU + sd), A.w, g.Y(MU - sd) - g.Y(MU + sd)); ctx.restore();
    line(ctx, [[A.l, g.Y(MU)], [A.l + A.w, g.Y(MU)]], c.sig, 1.2, [5, 4]);
    if (S.sim) line(ctx, SIM.map((v, i) => [g.X(i + 1), g.Y(v)]), c.muted, 1.2, [3, 2]);
    if (shown.length) { line(ctx, shown.map((v, i) => [g.X(i + 1), g.Y(v)]), wlColor(532), 1.6); shown.forEach((v, i) => dot(ctx, g.X(i + 1), g.Y(v), 2.2, Math.abs(v - MU) <= sd ? c.ok : c.miss)); }
    txt(ctx, tr("띠 = n̄ ± √n̄", "band = n̄ ± √n̄"), A.l + A.w - 4, g.Y(MU + sd) - 5, { color: c.sig, size: 10.5, align: "right", w: "600" });
    if (S.sim) txt(ctx, tr("회색 점선 = 같은 평균의 Poisson simulation", "grey dashed = Poisson simulation, same mean"), A.l + 4, A.t - 8, { color: c.muted, size: 10.5 });
    /* 오른쪽: histogram (가로 막대)과 폭 √n̄의 Gaussian / right: histogram (horizontal bars) and the Gaussian of width √n̄ */
    const bw = 20, nbins = Math.round((Y1 - Y0) / bw), cnt = new Array(nbins).fill(0), cs = new Array(nbins).fill(0);
    shown.forEach(v => { const j = Math.floor((v - Y0) / bw); if (j >= 0 && j < nbins) cnt[j]++; });
    if (S.sim) SIM.forEach(v => { const j = Math.floor((v - Y0) / bw); if (j >= 0 && j < nbins) cs[j]++; });
    const xm = 28, h2 = axes(ctx, c, B, [0, xm], [Y0, Y1], { xt: [0, 10, 20].map(v => [v, String(v)]), yt: [], xlabel: tr("bin 수", "number of bins") });
    cnt.forEach((n, j) => { if (!n) return; ctx.save(); ctx.fillStyle = c.ok; ctx.globalAlpha = 0.55; ctx.fillRect(B.l, h2.Y(Y0 + (j + 1) * bw), h2.X(n) - B.l, h2.Y(Y0 + j * bw) - h2.Y(Y0 + (j + 1) * bw) - 1); ctx.restore(); });
    if (S.sim) cs.forEach((n, j) => { if (!n) return; ctx.save(); ctx.strokeStyle = c.muted; ctx.setLineDash([3, 2]); ctx.strokeRect(B.l, h2.Y(Y0 + (j + 1) * bw), h2.X(n) - B.l, h2.Y(Y0 + j * bw) - h2.Y(Y0 + (j + 1) * bw) - 1); ctx.restore(); });
    const gp = []; for (let i = 0; i <= 120; i++) { const y = Y0 + (Y1 - Y0) * i / 120, ge = S.k * bw / (sd * Math.sqrt(2 * Math.PI)) * Math.exp(-((y - MU) ** 2) / (2 * MU)); gp.push([h2.X(Math.min(ge, xm)), h2.Y(y)]); }
    line(ctx, gp, c.sig, 2);
    txt(ctx, tr("파랑 = 폭 √n̄인 Gaussian", "blue = Gaussian, width √n̄"), B.l + 4, B.t - 8, { color: c.sig, size: 10.5 });
  });
  const pl = playLoop(f, $("bSNplay"), dt => {
    if (REDUCED) { S.k = NB; upd(false); return false; }
    if (S.k >= NB) { S.k = 0; S.tAcc = 0; }
    S.tAcc += dt; const add = Math.floor(S.tAcc * 20); if (add > 0) { S.tAcc -= add / 20; S.k = Math.min(NB, S.k + add); }
    upd(false); return S.k < NB;
  }, [tr("▶ 기록 다시 보기", "▶ Replay the record"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  function upd(repaint = true) {
    const st = stats(SN35.slice(0, S.k)), sm = stats(SIM);
    let s = S.k >= 2 ? tr(`처음 ${S.k}개 bin: 평균 ${st.m.toFixed(1)}, variance ${st.v.toFixed(1)}, variance/평균 = ${(st.v / st.m).toFixed(2)} (Poisson이면 1; 100개면 ±0.14)`, `First ${S.k} bins: mean ${st.m.toFixed(1)}, variance ${st.v.toFixed(1)}, variance/mean = ${(st.v / st.m).toFixed(2)} (Poisson: 1; ±0.14 for 100 bins)`) : tr("▶를 누르면 기록의 bin이 하나씩 그려진다", "Press ▶ to draw the recorded bins one by one");
    s += "\n" + tr(`신호 n̄ = ${MU.toFixed(0)}, noise √n̄ = ${Math.sqrt(MU).toFixed(1)} → S/N = ${Math.sqrt(MU).toFixed(1)} (${(100 / Math.sqrt(MU)).toFixed(1)}%)`, `Signal n̄ = ${MU.toFixed(0)}, noise √n̄ = ${Math.sqrt(MU).toFixed(1)} → S/N = ${Math.sqrt(MU).toFixed(1)} (${(100 / Math.sqrt(MU)).toFixed(1)}%)`);
    if (S.sim) s += "\n" + tr(`Poisson simulation (같은 평균): variance/평균 = ${(sm.v / sm.m).toFixed(2)}`, `Poisson simulation (same mean): variance/mean = ${(sm.v / sm.m).toFixed(2)}`);
    $("rSN").textContent = s; if (repaint) paint(f);
  }
  $("bSNsim").addEventListener("click", e => { S.sim = !S.sim; setPressed(e.currentTarget, S.sim); upd(); });
  void pl; upd();
})();
