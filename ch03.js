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
/* SPCM-AQRH detection efficiency: datasheet 그림(Labs 1.1 & 1.2 slide)에서 눈으로 읽은 값
   SPCM-AQRH detection efficiency: values read by eye from the datasheet plot (Labs 1.1 & 1.2 slides) */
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
    $("r1").textContent = `${tr("interferometer로 들어오는 photon", "photons entering")} ${sci(S.rate)}/s → ${tr("평균 간격", "mean spacing")} ${fmtL(sp)} (${tr("interferometer 0.2 m 안에 평균", "on average")} ${sci(0.2 / sp)}${tr("개", " inside the 0.2 m interferometer")})\n` +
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
  const S = { p: LOG10(884e-6), ap: -1, od: 8, bp: 0.9, cp: 0.5, ef: 0.5 };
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
      `\n${tr("전체 attenuation", "total attenuation")} = ${sci(st[0][1] / Math.max(fib, 1e-30))} (${tr("Labs 1.1 and 1.2 background: 10¹⁰ 이상 필요", "Labs 1.1 and 1.2 background: more than 10¹⁰ needed")})`;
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
  const S = { rate: 28e3, seed: 1, t: [] };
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
      `${tr("dead time 22 ns 때문에 놓친 photon", "photons missed due to 22 ns dead time")}: ${S.miss} · ${tr("slide: 500 µs에 약 14개 = 28 kc/s", "slide: about 14 in 500 µs = 28 kc/s")}`;
    paint(f);
  }
  bindSeg("g4", v => { S.rate = +v; S.seed++; upd(); });
  $("b4new").addEventListener("click", () => { S.seed++; upd(); });
  upd();
})();

/* ───────────── 5절: Poisson 통계와 shot noise / §5 Poisson statistics and shot noise ───────────── */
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

/* ───────────── 11절: data 분석 계산기 / §11 data-analysis calculator ───────────── */
(function () {
  const num = id => parseFloat($(id).value);
  function upd() {
    const P = num("a_p") * 1e-6, T1 = num("a_t1"), T2 = num("a_t2"), cp = num("a_cp"), lam = num("a_lam");
    const Pf = P * T1 * T2 * cp, N = Pf / photonJ(lam);
    $("a_pf").textContent = isFinite(Pf) ? fmtP(Pf) : "–"; $("a_n").textContent = isFinite(N) ? sci(N) + "/s" : "–";
    $("a_in").textContent = isFinite(N) ? sci(0.2 / (PL_C / (P * T1 * T2 / photonJ(lam)))) : "–";
    const mx = num("b_mx"), mn = num("b_mn"), dk = num("b_dk"), V = (mx - mn) / (mx + mn - 2 * dk);
    const dV = Math.sqrt((2 * (mn - dk) / (mx + mn - 2 * dk) ** 2) ** 2 * mx + (2 * (mx - dk) / (mx + mn - 2 * dk) ** 2) ** 2 * mn);
    $("b_V").textContent = isFinite(V) ? `${V.toFixed(3)} ± ${dV.toFixed(3)}` : "–";
    const xs = [0, 1, 2, 3, 4, 5].map(i => num("c_" + i)).filter(isFinite);
    if (xs.length >= 2) { const m = xs.reduce((a, b) => a + b, 0) / xs.length, v = xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1); $("c_m").textContent = m.toFixed(1); $("c_v").textContent = v.toFixed(1); $("c_f").textContent = (v / m).toFixed(2); }
  }
  document.querySelectorAll("#s11 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s11 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
