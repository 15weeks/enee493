/* 5장 Spectrometer 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 5 Spectrometer figures (shared by both languages). Load after assets/qlfig.js */
"use strict";
const D5 = CH05_DATA.sets;

/* ───────────── 1절: grating 방정식 / §1 the grating equation ───────────── */
(function () {
  const S = { lam: 532, N: 1200, inc: 20, white: false };
  const f = fig("cv1", w => (w >= 640 ? 300 : 320), (ctx, w, h, c) => {
    const cx = w * 0.5, cy = h - 40, L = Math.min(w * 0.42, h - 70), d = 1e-3 / S.N, inc = S.inc * Math.PI / 180;
    // grating 표면 / grating surface
    ctx.save(); ctx.fillStyle = c.wash; ctx.fillRect(cx - L * 0.6, cy, L * 1.2, 12); ctx.restore();
    for (let k = -30; k <= 30; k++) line(ctx, [[cx + k * L * 0.02, cy], [cx + k * L * 0.02 - 4, cy + 8]], c.muted, 1);
    line(ctx, [[cx, cy], [cx, cy - L * 1.05]], c.line, 1, [4, 4]);
    txt(ctx, tr("normal", "normal"), cx + 4, cy - L * 1.02, { color: c.muted, size: 10.5 });
    // 입사 / incident ray
    const ix = cx - Math.sin(inc) * L, iy = cy - Math.cos(inc) * L;
    arrow(ctx, ix, iy, cx - 2, cy - 2, c.ink, 2.2); txt(ctx, tr("입사", "in"), ix - 6, iy - 6, { color: c.ink, size: 11, w: "700", align: "right" });
    const draw = (lam, alpha, labels) => {
      for (let m = -2; m <= 2; m++) {
        const s = Math.sin(inc) - m * lam * 1e-9 / d; // 반사 grating: sin θm = sin θin − mλ/d (m = 0 = 거울 반사) / reflection grating, m = 0 is the mirror reflection
        if (Math.abs(s) > 1) continue;
        const th = Math.asin(s), ox = cx + Math.sin(th) * L, oy = cy - Math.cos(th) * L;
        ctx.save(); ctx.globalAlpha = alpha; line(ctx, [[cx, cy], [ox, oy]], m === 0 ? c.muted : wlColor(lam), m === 0 ? 2 : 2.4); ctx.restore();
        if (labels) txt(ctx, `m = ${m}  ${(th * 180 / Math.PI).toFixed(1)}°`, ox + (ox > cx ? 6 : -6), oy - 4, { color: m === 0 ? c.muted : c.ink, size: 11, align: ox > cx ? "left" : "right", w: "600" });
      }
    };
    if (S.white) { for (let l = 400; l <= 700; l += 6) draw(l, 0.55, false); draw(S.lam, 1, true); } else draw(S.lam, 1, true);
  });
  function upd() {
    const d = 1e-3 / S.N, inc = S.inc * Math.PI / 180, s1 = Math.sin(inc) - S.lam * 1e-9 / d, lit = Math.asin(Math.min(1, S.lam * 1e-9 / (2 * d))) * 180 / Math.PI;
    $("r1").textContent = `d = 1/${S.N} mm = ${(d * 1e9).toFixed(0)} nm · m = 1: sin θ₁ = sin θ_in − λ/d = ${s1.toFixed(3)}` + (Math.abs(s1) <= 1 ? ` → θ₁ = ${(Math.asin(s1) * 180 / Math.PI).toFixed(1)}°` : tr(" → 없음 (|sin| > 1)", " → none (|sin| > 1)")) +
      `\nLittrow (${tr("돌아오는 방향", "back on itself")}): 2d sin θ = λ → θ = ${lit.toFixed(1)}° · ${tr("wavelength가 1 nm 바뀌면 m = 1 각도가", "1 nm of wavelength changes the m = 1 angle by")} ${((1e-9 / d) / Math.sqrt(Math.max(1e-6, 1 - s1 * s1)) * 180 / Math.PI).toFixed(3)}°${tr(" 바뀐다", "")}`;
    paint(f);
  }
  bindRange("i1lam", "o1lam", v => v.toFixed(0) + " nm", v => { S.lam = v; upd(); });
  bindRange("i1inc", "o1inc", v => v.toFixed(0) + "°", v => { S.inc = v; upd(); });
  bindSeg("g1N", v => { S.N = +v; upd(); });
  $("b1white").addEventListener("click", e => { S.white = !S.white; setPressed(e.currentTarget, S.white); upd(); });
  S.lam = +$("i1lam").value; S.inc = +$("i1inc").value; upd();
})();

/* ───────────── 10절: 3절 보정을 6월 10일 실제 초록 spectrum에 / §10 the §3 pixel → wavelength calibration on the real green spectrum of June 10 ───────────── */
(function () {
  const G = D5.g_jun10, S = { D: CH05_DATA.cal.px_per_nm, ref: CH05_DATA.cal.ref_nm };
  const lamOf = px => S.ref - (px - CH05_DATA.cal.ref_px) / S.D;
  const f = fig("cv3", w => (w >= 640 ? 270 : 280), (ctx, w, h, c) => {
    const x0 = 620, x1 = 800, top = 270, box = { l: 50, t: 40, w: w - 66, h: h - 84 };
    const { X, Y } = axes(ctx, c, box, [x0, x1], [0, top], { xt: niceTicks(x0, x1, 6, v => v.toFixed(0)), yt: [0, 100, 200], xlabel: tr("pixel 번호 X", "pixel number X"), ylabel: tr("세기", "intensity") });
    line(ctx, G.y.slice(x0, x1 + 1).map((v, i) => [X(x0 + i), Y(v)]), wlColor(532), 1.8);
    // 위쪽 wavelength 눈금 / wavelength ticks on top
    const l1 = lamOf(x0), l2 = lamOf(x1);
    niceTicks(Math.min(l1, l2), Math.max(l1, l2), 5, v => v.toFixed(1)).forEach(([v, s]) => { const px = CH05_DATA.cal.ref_px - (v - S.ref) * S.D; if (px < x0 || px > x1) return; line(ctx, [[X(px), box.t], [X(px), box.t - 5]], c.muted, 1); txt(ctx, s, X(px), box.t - 8, { color: c.muted, size: 10, align: "center", mono: true }); });
    txt(ctx, tr("wavelength (nm) →", "wavelength (nm) →"), box.l, box.t - 22, { color: c.muted, size: 10.5 });
    G.peaks.forEach(p => { dot(ctx, X(p), Y(G.y[p]), 4, c.miss, c.ink); txt(ctx, lamOf(p).toFixed(3), X(p), Y(G.y[p]) - 8, { color: c.ink, size: 10, align: "center", mono: true }); });
  });
  function upd() {
    const L = G.peaks.map(lamOf).sort((a, b) => a - b), dl = L.slice(1).map((v, i) => v - L[i]);
    $("r3").textContent = `${tr("보정", "calibration")}: λ = ${S.ref.toFixed(2)} − (X − 755)/${S.D.toFixed(1)} · peak ${L.length}${tr("개", "")}: ${L.map(v => v.toFixed(3)).join(", ")} nm\n` +
      `${tr("이웃 간격", "neighbour gaps")}: ${dl.map(v => v.toFixed(3)).join(", ")} nm · ${tr("가장 작은 간격 ≈ mode 간격", "smallest gap ≈ mode spacing")} ${Math.min(...dl).toFixed(3)} nm (${tr("빈 mode는 간격의 정수배", "missing modes give integer multiples")})`;
    paint(f);
  }
  bindRange("i3D", "o3D", v => v.toFixed(1) + " px/nm", v => { S.D = v; upd(); });
  bindRange("i3ref", "o3ref", v => v.toFixed(2) + " nm", v => { S.ref = v; upd(); });
  S.D = +$("i3D").value; S.ref = +$("i3ref").value; upd();
})();

/* ── 3절 (2): mode 번호 맞춤 그림. 이론 = 교과서 예 (cv3m), 실험 = 6월 10일 초록 peak (cv3q, 위 그림의 D와 λ를 쓴다)
   §3 (2) mode-number fit figure. Theory = textbook example (cv3m); lab = June 10 green peaks (cv3q, uses D and λ of the figure above) ── */
function fitFig(o) {
  const S = { as: "gap" }, qm = o.qmax;
  /* least squares 직선 λ = λ0 + q Δλ / least-squares line */
  function fit() {
    const y = o.lams(), q = o.Q[S.as], n = q.length, mq = q.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n;
    let sxy = 0, sxx = 0; q.forEach((v, i) => { sxy += (v - mq) * (y[i] - my); sxx += (v - mq) ** 2; });
    const sl = sxy / sxx, ic = my - sl * mq, res = y.map((v, i) => v - (ic + sl * q[i])), se = Math.sqrt(res.reduce((a, r) => a + r * r, 0) / (n - 2) / sxx);
    return { y, q, sl, ic, res, se, mx: Math.max(...res.map(Math.abs)) };
  }
  const f = fig(o.cv, w => (w >= 640 ? 300 : 330), (ctx, w, h, c) => {
    const F = fit(), L = q => F.ic + F.sl * q;
    const A = h - 92, b1 = { l: 66, t: 24, w: w - 82, h: A * 0.62 }, b2 = { l: 66, t: 24 + A * 0.62 + 24, w: w - 82, h: A * 0.38 };
    const lo = Math.min(...F.y, L(0), L(qm)) - 0.05, hi = Math.max(...F.y, L(0), L(qm)) + 0.05;
    const g1 = axes(ctx, c, b1, [-0.5, qm + 0.5], [lo, hi], { xt: [], yt: niceTicks(lo, hi, 4, v => v.toFixed(1)), ylabel: tr("λ (nm)", "λ (nm)") });
    line(ctx, [[g1.X(-0.3), g1.Y(L(-0.3))], [g1.X(qm + 0.3), g1.Y(L(qm + 0.3))]], c.sig, 1.8);
    if (S.as === "gap") o.MISS.forEach(q => dot(ctx, g1.X(q), g1.Y(L(q)), 4.5, c.bg, c.muted));
    F.q.forEach((q, i) => dot(ctx, g1.X(q), g1.Y(F.y[i]), 5, c.miss, c.ink));
    txt(ctx, `Δλ = ${F.sl.toFixed(4)} nm / mode`, b1.l + b1.w, b1.t - 8, { color: c.sig, size: 11.5, align: "right", mono: true, w: "600" });
    const rm = Math.max(10, F.mx * 1e3 * 1.25);
    const g2 = axes(ctx, c, b2, [-0.5, qm + 0.5], [-rm, rm], { xt: Array.from({ length: qm + 1 }, (_, v) => [v, String(v)]), yt: [[-rm, (-rm).toFixed(0)], [0, "0"], [rm, rm.toFixed(0)]], xlabel: tr("mode 번호 q", "mode number q"), ylabel: tr("residual (pm)", "residual (pm)") });
    F.q.forEach((q, i) => { const v = F.res[i] * 1e3; ctx.save(); ctx.fillStyle = c.fa; ctx.fillRect(g2.X(q) - 5, Math.min(g2.Y(0), g2.Y(v)), 10, Math.abs(g2.Y(v) - g2.Y(0))); ctx.restore(); });
    line(ctx, [[b2.l, g2.Y(0)], [b2.l + b2.w, g2.Y(0)]], c.muted, 1);
  });
  function upd() {
    const F = fit(), qs = o.Q.gap.join(", "), ms = o.MISS.join(", "), n1 = o.Q.seq.length - 1;
    $(o.read).textContent = S.as === "gap"
      ? tr(`q = ${qs}: Δλ = ${F.sl.toFixed(4)} ± ${F.se.toFixed(4)} nm/mode, 가장 큰 |residual| = ${(F.mx * 1e3).toFixed(1)} pm → 등간격인 빗 하나. 빈 mode: q = ${ms} (속 빈 원).`, `q = ${qs}: Δλ = ${F.sl.toFixed(4)} ± ${F.se.toFixed(4)} nm/mode, largest |residual| = ${(F.mx * 1e3).toFixed(1)} pm → one evenly spaced comb. Missing modes: q = ${ms} (hollow circles).`)
      : tr(`q = 0–${n1}: 기울기 ${F.sl.toFixed(3)} nm/mode, residual 최대 ${(F.mx * 1e3).toFixed(0)} pm → 직선에 맞지 않는다. 이 번호 매기기는 틀렸다.`, `q = 0–${n1}: slope ${F.sl.toFixed(3)} nm/mode, residuals up to ${(F.mx * 1e3).toFixed(0)} pm → no straight line: this numbering is wrong.`);
    paint(f);
  }
  bindSeg(o.seg, v => { S.as = v; upd(); });
  (o.listen || []).forEach(id => $(id).addEventListener("input", upd));
  upd();
}
/* 이론: 교과서 예 peak 6개 (tools/ch05_theory_numbers.py) / theory: six textbook peaks */
fitFig({ cv: "cv3m", read: "r3m", seg: "g3m", lams: () => [531.303, 531.438, 531.581, 531.856, 532.002, 532.420], Q: { gap: [0, 1, 2, 4, 5, 8], seq: [0, 1, 2, 3, 4, 5] }, MISS: [3, 6, 7], qmax: 8 });
/* 실험: 6월 10일 초록, 보정으로 바꾼 peak wavelength (작은 것부터) / lab: June 10 green peaks from the calibration, shortest first */
fitFig({ cv: "cv3q", read: "r3q", seg: "g3q", qmax: 10, MISS: [3, 4, 7, 8, 9], Q: { gap: [0, 1, 2, 5, 6, 10], seq: [0, 1, 2, 3, 4, 5] }, listen: ["i3D", "i3ref"],
  lams: () => { const D = +$("i3D").value, ref = +$("i3ref").value; return D5.g_jun10.peaks.map(px => ref - (px - CH05_DATA.cal.ref_px) / D).sort((a, b) => a - b); } });

/* ───────────── 4절: cavity mode와 gain / §4 cavity modes and gain ───────────── */
(function () {
  const S = { nL: 1.0, gw: 1.0, pump: 1.2, lam0: 405 };
  const f = fig("cv4", w => (w >= 640 ? 260 : 270), (ctx, w, h, c) => {
    const dl = S.lam0 * S.lam0 / (2 * S.nL * 1e6), span = 3 * S.gw, box = { l: 46, t: 24, w: w - 62, h: h - 62 };
    const { X, Y } = axes(ctx, c, box, [-span, span], [0, 1.15], { xt: niceTicks(-span, span, 6, v => (v >= 0 ? "+" : "") + v.toFixed(2)), yt: [0, 0.5, 1], xlabel: `λ − ${S.lam0} nm`, ylabel: tr("세기 (상대)", "intensity (relative)") });
    const gain = x => Math.exp(-x * x / (2 * (S.gw / 2.355) ** 2));
    const g = []; for (let i = 0; i <= 200; i++) { const x = -span + i / 200 * 2 * span; g.push([X(x), Y(gain(x) * Math.min(1, S.pump))]); }
    line(ctx, g, c.vio, 1.6, [5, 3]);
    const thr = 1 / S.pump; // lossy line (gain × pump가 넘어야 laser) / loss line
    if (S.pump > 1) { line(ctx, [[box.l, Y(thr * Math.min(1, S.pump))], [box.l + box.w, Y(thr * Math.min(1, S.pump))]], c.fa, 1.2, [6, 3]); txt(ctx, tr("loss = threshold", "loss = threshold"), box.l + box.w - 4, Y(thr * Math.min(1, S.pump)) - 4, { color: c.fa, size: 10.5, align: "right" }); }
    const n0 = Math.ceil(-span / dl), n1 = Math.floor(span / dl);
    for (let n = n0; n <= n1; n++) {
      const x = n * dl, gx = gain(x);
      let amp; if (S.pump <= 1) amp = 0.25 * gx * S.pump; else amp = gx * S.pump > 1 ? Math.min(1.1, 0.3 + (gx * S.pump - 1) * 4) : 0.05 * gx;
      line(ctx, [[X(x), Y(0)], [X(x), Y(amp)]], wlColor(S.lam0), dl / (2 * span) * box.w > 4 ? 2.4 : 1.4);
    }
  });
  function upd() {
    const dl = S.lam0 * S.lam0 / (2 * S.nL * 1e6), dnu = PL_C / (2 * S.nL * 1e-3);
    const nLase = S.pump > 1 ? (() => { let k = 0; for (let n = -400; n <= 400; n++) { const x = n * dl; if (Math.exp(-x * x / (2 * (S.gw / 2.355) ** 2)) * S.pump > 1) k++; } return k; })() : 0;
    $("r4").textContent = `nL = ${S.nL.toFixed(2)} mm → Δλ = λ²/(2nL) = ${dl.toFixed(4)} nm, Δν = c/(2nL) = ${(dnu / 1e9).toFixed(0)} GHz\n` +
      (S.pump <= 1 ? tr("threshold 아래: gain 곡선 전체에 걸친 약한 mode 빗 (자발 방출이 cavity로 걸러진다)", "Below threshold: a weak comb of modes across the whole gain curve (spontaneous emission filtered by the cavity)") : tr(`threshold 위: lossy line을 넘는 mode ${nLase}개만 강하게 laser가 된다`, `Above threshold: only the ${nLase} modes above the loss line lase strongly`));
    paint(f);
  }
  bindRange("i4nL", "o4nL", v => v.toFixed(2) + " mm", v => { S.nL = v; upd(); });
  bindRange("i4gw", "o4gw", v => v.toFixed(1) + " nm", v => { S.gw = v; upd(); });
  bindRange("i4p", "o4p", v => (v <= 1 ? tr("threshold 아래 ", "below threshold ") : tr("threshold 위 ", "above threshold ")) + "×" + v.toFixed(2), v => { S.pump = v; upd(); });
  S.nL = +$("i4nL").value; S.gw = +$("i4gw").value; S.pump = +$("i4p").value; upd();
})();

/* ───────────── 12절: 보라 GaN diode, threshold 아래와 위 (8월 26일) / §12 violet GaN diode below and above threshold (Aug 26) ───────────── */
(function () {
  const S = { D: 122.8, show: "both" };
  const sp = CH05_DATA.v24_spacing_px;
  const f = fig("cv5", w => (w >= 640 ? 260 : 280), (ctx, w, h, c) => {
    const a = D5.v_24.y, b = D5.v_30.y, ma = Math.max(...a), mb = Math.max(...b), box = { l: 46, t: 24, w: w - 62, h: h - 62 };
    const { X, Y } = axes(ctx, c, box, [200, 1220], [0, 1.1], { xt: niceTicks(200, 1200, 5, v => v.toFixed(0)), yt: [0, 0.5, 1], xlabel: tr("pixel 번호 (2차 diffraction)", "pixel number (second order)"), ylabel: tr("세기 (각각 최대 = 1)", "intensity (each max = 1)") });
    if (S.show !== "30") line(ctx, a.slice(200, 1221).map((v, i) => [X(200 + i), Y(v / ma)]), c.vio, 1.4);
    if (S.show !== "24") line(ctx, b.slice(200, 1221).map((v, i) => [X(200 + i), Y(v / mb)]), c.miss, 1.6);
    txt(ctx, tr("보라 = 24 mA (threshold 아래)", "violet = 24 mA (below threshold)"), box.l + 6, box.t + 10, { color: c.vio, size: 11, w: "600" });
    txt(ctx, tr("주황 = 30 mA (threshold 위)", "orange = 30 mA (above threshold)"), box.l + 6, box.t + 26, { color: c.miss, size: 11, w: "600" });
  });
  function upd() {
    const D2 = 2 * S.D, dl = sp / D2, L = 404.4 * 404.4 / (2 * 2.53 * dl) * 1e-6;
    $("r5").textContent = `${tr("mode 빗의 간격 (autocorrelation)", "comb spacing (autocorrelation)")}: ${sp} px · ${tr("1차 보정", "first-order calibration")} ${S.D.toFixed(1)} px/nm → ${tr("2차는", "second order")} ${D2.toFixed(1)} px/nm\n` +
      `Δλ = ${sp}/${D2.toFixed(1)} = ${dl.toFixed(4)} nm → L = λ²/(2nΔλ) = ${(L * 1e3).toFixed(0)} µm (n = 2.53) · ${tr("보통 400–600 µm", "typically 400–600 µm")}`;
    paint(f);
  }
  bindRange("i5D", "o5D", v => v.toFixed(1) + " px/nm", v => { S.D = v; upd(); });
  bindSeg("g5", v => { S.show = v; upd(); });
  S.D = +$("i5D").value; upd();
})();

/* ───────────── 5절: resolution, slit 상으로 본 mode 빗 (이론 = Gaussian model cvRT, 실험 = 측정한 slit 상과 실제 data cvRS) / §5 resolution, a mode comb seen through the slit image (theory = Gaussian model cvRT; lab = measured slit image and real data cvRS) ───────────── */
function combFig(o) {
  /* 8월 26일 zeroth order 상 (Green5 000 T=20.csv) pixel 500–513, 최대 = 1, 반 높이 폭 7.62 px (tools/ch05_theory_numbers.py)
     zeroth-order slit image of 26 Aug (Green5 000 T=20.csv), pixels 500–513, max = 1, FWHM 7.62 px */
  const SLIT = [0, 0.02, 0.235, 0.54, 0.568, 0.583, 0.768, 1, 0.977, 0.827, 0.612, 0.382, 0.179, 0.001], OFF = -7, W0 = 7.62;
  const PRE = o.PRE || {};
  const S = { pre: o.pre0 || null, m: o.m, dl: o.dl, w: o.w, D: o.D, st: 3, real: !!o.real, grow: 1 };
  const HW = 80, REACH = o.gauss ? 2.2 : 8 / W0;
  /* 반 높이 폭을 wd로 맞춘 slit 상: Gaussian model 또는 측정한 모양 / the slit image with FWHM wd: Gaussian model or the measured shape */
  function g(x, wd) {
    if (o.gauss) return Math.exp(-4 * Math.LN2 * x * x / (wd * wd));
    const u = x * W0 / wd - OFF, i = Math.floor(u); if (i < 0 || i >= SLIT.length - 1) return 0; return SLIT[i] + (u - i) * (SLIT[i + 1] - SLIT[i]);
  }
  const spc = () => S.m * S.D * S.dl;
  /* 끝없는 빗의 합 (선은 k·ΔX에) / sum of an endless comb with lines at k·ΔX */
  function comb(x, wd) { const s = spc(), reach = REACH * wd + 1; let v = 0; for (let k = Math.floor((x - reach) / s); k <= Math.ceil((x + reach) / s); k++) v += g(x - k * s, wd); return v; }
  function contrast() { const s = spc(); let mx = -1, mn = 1e9; for (let i = 0; i <= 240; i++) { const v = comb(i / 240 * s, S.w); mx = Math.max(mx, v); mn = Math.min(mn, v); } return (mx - mn) / (mx + mn); }
  const f = fig("cv" + o.p, w => (w >= 640 ? 336 : 350), (ctx, w, h, c) => {
    const box = { l: 46, t: 44, w: w - 62, h: h - 110 }, s = spc(), P = S.pre ? PRE[S.pre] : null, col_ = wlColor(P ? P.nm : o.nm), wd = S.st === 2 ? S.w * (0.06 + 0.94 * S.grow) : S.w;
    const { X, Y } = axes(ctx, c, box, [-HW, HW], [0, 1.18], { xt: niceTicks(-HW, HW, 8, v => v.toFixed(0)), yt: [0, 0.5, 1].map(v => [v, v.toFixed(1)]), xlabel: tr("pixel (가운데 mode에서)", "pixel (from the centre mode)") });
    txt(ctx, tr("세기 (최대 = 1)", "intensity (max = 1)"), box.l, box.t - 24, { color: c.muted, size: 11.5 });
    /* 위쪽 wavelength 눈금: x/(mD) nm / wavelength ticks on top: x/(mD) nm */
    const nmMax = HW / (S.m * S.D);
    niceTicks(-nmMax, nmMax, 6, v => (v > 0 ? "+" : "") + v.toFixed(2)).forEach(([v, lab]) => { const x = X(v * S.m * S.D); line(ctx, [[x, box.t], [x, box.t - 5]], c.muted, 1); txt(ctx, lab, x, box.t - 8, { color: c.muted, size: 10, align: "center", mono: true }); });
    txt(ctx, tr("Δλ (nm) →", "Δλ (nm) →"), box.l + box.w, box.t - 24, { color: c.muted, size: 10.5, align: "right" });
    clipBox(ctx, box);
    if (S.real && P) { /* 실제 data (회색) / the real data (grey) */
      const y = D5[P.set].y, seg = []; let mx = 0;
      for (let px = P.px - HW; px <= P.px + HW; px++) mx = Math.max(mx, y[px]);
      for (let px = P.px - HW; px <= P.px + HW; px++) seg.push([X(px - P.px), Y(y[px] / mx)]);
      ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = c.line; ctx.beginPath(); ctx.moveTo(X(-HW), Y(0)); seg.forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineTo(X(HW), Y(0)); ctx.closePath(); ctx.fill(); ctx.restore();
      line(ctx, seg, c.muted, 1.2);
    }
    const k0 = Math.ceil(-HW / s) - 1, k1 = Math.floor(HW / s) + 1;
    if (S.st === 1) for (let k = k0; k <= k1; k++) line(ctx, [[X(k * s), Y(0)], [X(k * s), Y(1)]], col_, 2.4);
    if (S.st >= 2) for (let k = k0; k <= k1; k++) { const pts = []; for (let i = 0; i <= 120; i++) { const x = k * s + (i / 60 - 1) * REACH * wd; pts.push([X(x), Y(g(x - k * s, wd))]); } ctx.save(); ctx.globalAlpha = S.st === 2 ? 0.95 : 0.45; line(ctx, pts, col_, S.st === 2 ? 1.8 : 1.2); ctx.restore(); }
    if (S.st === 3) { /* 합 (최대 = 1로) / the sum, scaled to max 1 */
      const pts = []; let mx = 0; for (let i = 0; i <= 640; i++) { const x = -HW + i / 640 * 2 * HW, v = comb(x, S.w); mx = Math.max(mx, v); pts.push([x, v]); }
      ctx.save(); ctx.globalAlpha = 0.15 + 0.85 * S.grow; line(ctx, pts.map(([x, v]) => [X(x), Y(v / mx)]), c.ink, 2.4); ctx.restore();
    }
    ctx.restore();
    /* 장치 폭 w를 가운데에 표시 / mark the instrument width w at the centre */
    line(ctx, [[X(-S.w / 2), Y(0.5)], [X(S.w / 2), Y(0.5)]], c.fa, 2.4);
    const leg = tr("빨간 막대 = slit 상 폭 w", "red bar = slit-image width w") + (o.gauss ? tr(" · model: Gaussian slit 상, 같은 세기의 mode", " · model: Gaussian slit image, equal modes") : "") +
      (S.real && P ? (S.pre === "v" ? tr(" · 회색 = 실제 data: 8월 26일, 24 mA, 2차", " · grey = real data: 26 Aug, 24 mA, second order") : tr(" · 회색 = 실제 data: 6월 10일 초록, 1차", " · grey = real data: 10 June green, first order")) : "");
    txt(ctx, leg, box.l, h - 22, { color: c.muted, size: 10.5 });
    txt(ctx, `m = ${S.m} · ΔX = ${s.toFixed(1)} px · w = ${S.w.toFixed(2)} px`, box.l, h - 5, { color: c.ink, size: 11, mono: true, w: "600" });
  });
  const verdict = k => (k > 0.9 ? tr("갈라진 peak", "separate peaks") : k > 0.5 ? tr("갈라지지만 사이가 0까지 가지 않음", "resolved, dips not down to zero") : k > 0.1 ? tr("작은 물결뿐", "only a ripple") : tr("합쳐짐", "merged"));
  function upd(repaint = true) {
    const s = spc(), k = contrast(), di = S.w / (S.m * S.D);
    const img = o.gauss ? tr("Gaussian slit 상", "a Gaussian slit image") : tr("측정한 slit 상", "the measured slit image");
    const step = { 1: tr("1단계 · 가는 선: mode가 ΔX마다 하나씩 (폭 0으로 그림).", "Step 1 · Sharp lines: one mode every ΔX (drawn with zero width)."),
      2: tr(`2단계 · 선마다 ${img}(반 높이 폭 w)으로 바꾼다: camera가 가는 선 하나를 보는 모양.`, `Step 2 · Each line is replaced by ${img} (FWHM w): how the camera sees one sharp line.`),
      3: tr("3단계 · 합 = camera가 보는 신호.", "Step 3 · The sum = the signal the camera records.") }[S.st];
    $("r" + o.p).textContent = `${step}\nΔX = m D Δλ = ${S.m} × ${S.D.toFixed(1)} × ${S.dl.toFixed(4)} = ${s.toFixed(1)} px · w = ${S.w.toFixed(2)} px → ΔX/w = ${(s / S.w).toFixed(2)} · contrast = ${k.toFixed(2)}: ${verdict(k)}\n` +
      tr(`장치 폭 δλ = w/(mD) = ${di.toFixed(3)} nm, mode 간격 ${S.dl.toFixed(4)} nm`, `Instrument width δλ = w/(mD) = ${di.toFixed(3)} nm, mode spacing ${S.dl.toFixed(4)} nm`);
    if (repaint) paint(f);
  }
  let raf = 0;
  function grow() { cancelAnimationFrame(raf); if (REDUCED || S.st === 1) { S.grow = 1; paint(f); return; } S.grow = 0; const t0 = performance.now();
    const loop = t => { S.grow = Math.min(1, (t - t0) / 900); paint(f); if (S.grow < 1) raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop); }
  const setR = (rid, v, txt_) => { $(rid).value = v; $(rid.replace(/^i/, "o")).textContent = txt_; };
  const fmts = { dl: v => v.toFixed(4) + " nm", w: v => v.toFixed(2) + " px", D: v => v.toFixed(1) + " px/nm" };
  bindRange("i" + o.p + "dl", "o" + o.p + "dl", fmts.dl, v => { S.dl = v; upd(); });
  bindRange("i" + o.p + "w", "o" + o.p + "w", fmts.w, v => { S.w = v; upd(); });
  bindRange("i" + o.p + "D", "o" + o.p + "D", fmts.D, v => { S.D = v; upd(); });
  bindSeg("g" + o.p + "m", v => { S.m = +v; upd(); });
  bindSeg("g" + o.p + "st", v => { S.st = +v; upd(); grow(); });
  if (o.PRE) bindSeg("g" + o.p + "pre", v => { const P = PRE[v]; S.pre = v; S.dl = P.dl; S.D = P.D; S.m = P.m; S.w = P.w;
    setR("i" + o.p + "dl", P.dl, fmts.dl(P.dl)); setR("i" + o.p + "w", P.w, fmts.w(P.w)); setR("i" + o.p + "D", P.D, fmts.D(P.D));
    document.querySelectorAll("#g" + o.p + "m button").forEach(b => setPressed(b, +b.dataset.v === P.m)); upd(); });
  if (o.real) $(o.real).addEventListener("click", e => { S.real = !S.real; setPressed(e.currentTarget, S.real); e.currentTarget.textContent = S.real ? tr("실제 data 켜짐", "Real data on") : tr("실제 data 꺼짐", "Real data off"); upd(); });
  S.dl = +$("i" + o.p + "dl").value; S.w = +$("i" + o.p + "w").value; S.D = +$("i" + o.p + "D").value; upd();
}
/* 이론: 교과서 숫자 (w = 8 px, D = 100 px/nm, 0.5 mm diode의 Δλ = 0.0656 nm) / theory: textbook numbers */
combFig({ p: "RT", gauss: true, nm: 405, m: 1, dl: 0.0656, w: 8, D: 100 });
/* 실험: 8월 26일 보라와 6월 10일 초록, 측정한 slit 상 / lab: violet of 26 Aug and green of 10 June, measured slit image */
combFig({ p: "RS", real: "bRSreal", pre0: "v", m: 2, dl: 0.0774, w: 7.62, D: 122.8,
  PRE: { v: { dl: 0.0774, D: 122.8, m: 2, w: 7.62, set: "v_24", px: 712, nm: 404.4 }, g: { dl: 0.143, D: 81.5, m: 1, w: 6.3, set: "g_jun10", px: 756, nm: 531.5 } } });

/* ───────────── 6절: spectrum → interference fringe의 되살아남, 이론 model (같은 간격 mode, Gaussian envelope) / §6 spectrum → fringe revivals, theory model (evenly spaced modes, Gaussian envelope) ───────────── */
(function () {
  const S = { dl: 0.14, N: 6 }, L0 = 532;
  /* mode q의 (wavelength nm, 세기) / (wavelength nm, intensity) of each mode */
  const peaks = () => { const m = (S.N - 1) / 2, sg = Math.max(1, S.N / 3.5); return Array.from({ length: S.N }, (_, q) => [L0 + (q - m) * S.dl, Math.exp(-((q - m) ** 2) / (2 * sg * sg))]); };
  function vis(z, pk) { let re = 0, im = 0, tot = 0; pk.forEach(([l, I]) => { const p = 4 * Math.PI * z * 1e-3 / (l * 1e-9); re += I * Math.cos(p); im += I * Math.sin(p); tot += I; }); return Math.hypot(re, im) / tot; }
  const zr = () => L0 * L0 / (2 * S.dl) * 1e-6; /* λ²/(2Δλ) mm */
  const f = fig("cv6m", w => (w >= 640 ? 250 : 260), (ctx, w, h, c) => {
    const box = { l: 46, t: 24, w: w - 62, h: h - 62 }, pk = peaks();
    const { X, Y } = axes(ctx, c, box, [0, 4], [0, 1.05], { xt: [0, 1, 2, 3, 4].map(v => [v, v + ""]), yt: [0, 0.5, 1], xlabel: tr("거울 이동 z (mm)", "mirror displacement z (mm)"), ylabel: "visibility" });
    const pts = []; for (let i = 0; i <= 800; i++) { const z = i / 200; pts.push([X(z), Y(vis(z, pk))]); }
    ctx.save(); ctx.fillStyle = c.okwash; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.lineTo(X(4), Y(0)); ctx.lineTo(X(0), Y(0)); ctx.closePath(); ctx.fill(); ctx.restore();
    line(ctx, pts, c.ok, 2);
    for (let k = 1; k * zr() <= 4; k++) line(ctx, [[X(k * zr()), Y(0)], [X(k * zr()), Y(1.05)]], c.miss, 1.2, [4, 4]);
    if (zr() <= 4) txt(ctx, `λ²/(2Δλ) = ${zr().toFixed(2)} mm`, Math.min(X(zr()) + 6, box.l + box.w - 120), box.t + 12, { color: c.miss, size: 11, w: "700" });
  });
  function upd() {
    paint(f);
    $("r6m").textContent = tr(`model: mode ${S.N}개, 간격 Δλ = ${S.dl.toFixed(3)} nm (532 nm)`, `Model: ${S.N} modes, spacing Δλ = ${S.dl.toFixed(3)} nm (532 nm)`) + "\n" +
      tr(`되살아나는 거울 간격 Δz = λ²/(2Δλ) = ${zr().toFixed(2)} mm, 그곳의 V = ${vis(zr(), peaks()).toFixed(2)}`, `revival mirror step Δz = λ²/(2Δλ) = ${zr().toFixed(2)} mm, V there = ${vis(zr(), peaks()).toFixed(2)}`);
  }
  bindRange("i6m", "o6m", v => v.toFixed(3) + " nm", v => { S.dl = v; upd(); });
  bindRange("i6n", "o6n", v => v.toFixed(0), v => { S.N = v; upd(); });
  S.dl = +$("i6m").value; S.N = +$("i6n").value; upd();
})();

/* ───────────── 10절: 6월 10일 실제 초록 spectrum으로 본 되살아남 (6절 이론) / §10 fringe revivals from the real green spectrum of June 10 (theory in §6) ───────────── */
(function () {
  const G = D5.g_jun10, S = { D: CH05_DATA.cal.px_per_nm };
  function vis(z) {
    // peak의 위치와 높이만 쓴다 (spectrometer 분해능 때문에 넓어진 모양은 빼고)
    // Use only peak positions and heights (drop the width added by the spectrometer's resolution)
    let re = 0, im = 0, tot = 0;
    G.peaks.forEach(px => { const I = G.y[px], lam = (CH05_DATA.cal.ref_nm - (px - CH05_DATA.cal.ref_px) / S.D) * 1e-9, p = 4 * Math.PI * z * 1e-3 / lam; re += I * Math.cos(p); im += I * Math.sin(p); tot += I; });
    return Math.hypot(re, im) / tot;
  }
  let firstRev = null;
  const f = fig("cv6", w => (w >= 640 ? 250 : 260), (ctx, w, h, c) => {
    const box = { l: 46, t: 24, w: w - 62, h: h - 62 };
    const { X, Y } = axes(ctx, c, box, [0, 4], [0, 1.05], { xt: [0, 1, 2, 3, 4].map(v => [v, v + ""]), yt: [0, 0.5, 1], xlabel: tr("거울 이동 z (mm)", "mirror displacement z (mm)"), ylabel: "visibility" });
    const pts = []; let best = [0, 0];
    for (let i = 0; i <= 400; i++) { const z = i / 100, v = vis(z); pts.push([X(z), Y(v)]); if (z > 0.3 && v > best[1]) best = [z, v]; }
    firstRev = best;
    ctx.save(); ctx.fillStyle = c.okwash; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.lineTo(X(4), Y(0)); ctx.lineTo(X(0), Y(0)); ctx.closePath(); ctx.fill(); ctx.restore();
    line(ctx, pts, c.ok, 2);
    dot(ctx, X(best[0]), Y(best[1]), 5, c.miss, c.ink); txt(ctx, `${best[0].toFixed(2)} mm`, X(best[0]) + 8, Y(best[1]) - 6, { color: c.ink, size: 11, w: "700" });
  });
  function upd() {
    paint(f);
    $("r6").textContent = `${tr("6월 10일 초록 spectrum을 Fourier 변환한 visibility", "Visibility from the Fourier transform of the June 10 green spectrum")} (${S.D.toFixed(1)} px/nm)\n` +
      `${tr("0.3 mm 너머 가장 큰 되살아남", "largest revival beyond 0.3 mm")}: z = ${firstRev[0].toFixed(2)} mm, V = ${firstRev[1].toFixed(2)} · ${tr("Lab 1.1에서 측정한 간격과 비교해 어느 보정이 맞는지 정한다", "compare with the spacing measured in Lab 1.1 to decide which calibration is right")}`;
  }
  bindRange("i6D", "o6D", v => v.toFixed(1) + " px/nm", v => { S.D = v; upd(); });
  S.D = +$("i6D").value; upd();
})();
/* ───────────── 7절: 시간으로 보기, 왕복마다 되풀이되는 빛 / §7 the time picture, light that repeats every round trip ───────────── */
(function () {
  /* λ와 Δλ (nm), 교과서 예: 0.14 nm 간격의 초록 빗, 4절의 0.5 mm diode (n = 2.5). T = λ²/(cΔλ) (tools/ch05_theory_numbers.py)
     λ and Δλ (nm), textbook examples: a green comb with 0.14 nm spacing and the 0.5 mm diode of §4 (n = 2.5) */
  const PRE = { g: { lam: 532, dl: 0.14, nm: 532 }, v: { lam: 405, dl: 0.0656, nm: 405 } };
  const S = { pre: "g", N: 6, ph: "r", tau: 0.5, t: 0, on: false, phi: [], rng: makeRng(5150) };
  const Tps = () => { const P = PRE[S.pre]; return (P.lam * 1e-9) ** 2 / (PL_C * P.dl * 1e-9) * 1e12; };
  const amp = q => { const sg = Math.max(1, S.N / 3.5), m = (S.N - 1) / 2; return Math.exp(-((q - m) ** 2) / (2 * sg * sg)); };
  function newPhases() { S.phi = Array.from({ length: 12 }, () => 2 * Math.PI * S.rng.u()); }
  const phase = q => (S.ph === "l" ? 0 : S.phi[q]);
  /* envelope F(t), t는 T 단위 / the envelope F(t) with t in units of T */
  function F(t) { let re = 0, im = 0; for (let q = 0; q < S.N; q++) { const a = amp(q), th = -2 * Math.PI * q * t + phase(q); re += a * Math.cos(th); im += a * Math.sin(th); } return [re, im]; }
  const I = t => { const z = F(t); return z[0] * z[0] + z[1] * z[1]; };
  /* visibility V(τ) = |Σ a² e^{−i2πqτ}| / Σ a² (phase와 무관) / independent of the phases */
  function V(tau) { let re = 0, im = 0, s = 0; for (let q = 0; q < S.N; q++) { const a2 = amp(q) ** 2; re += a2 * Math.cos(2 * Math.PI * q * tau); im -= a2 * Math.sin(2 * Math.PI * q * tau); s += a2; } return Math.hypot(re, im) / s; }
  const COLS = c => [c.sig, c.ok, c.miss, c.vio, c.fa];
  const f = fig("cvTP", w => (w >= 640 ? 380 : 700), (ctx, w, h, c) => {
    const wide = w >= 640, T = Tps(), amax = Array.from({ length: S.N }, (_, q) => amp(q)).reduce((a, b) => a + b, 0), Imax = amax * amax;
    const A = wide ? { x: 0, y: 0, w: w * 0.34, h } : { x: 0, y: 0, w, h: 270 };
    const B = wide ? { x: w * 0.34 + 12, y: 0, w: w * 0.66 - 12, h: h * 0.52 } : { x: 0, y: 280, w, h: 200 };
    const Cc = wide ? { x: w * 0.34 + 12, y: h * 0.52 + 6, w: w * 0.66 - 12, h: h * 0.48 - 6 } : { x: 0, y: 490, w, h: h - 490 };
    /* (가) mode 화살표를 이어 붙인 합 / (a) the mode arrows added tip to tail */
    const Rp = Math.min(A.w * 0.4, A.h * 0.36, 120), cx = A.x + A.w / 2, cy = A.y + 34 + Rp + 6, k = Rp / amax;
    txt(ctx, tr("mode 화살표의 합 = F(t)", "sum of the mode arrows = F(t)"), A.x + 4, A.y + 16, { color: c.ink, size: 12, w: "600" });
    ctx.save(); ctx.strokeStyle = c.line; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(cx, cy, Rp, 0, 7); ctx.stroke(); ctx.restore();
    let px = cx, py = cy;
    for (let q = 0; q < S.N; q++) { const a = amp(q), th = -2 * Math.PI * q * S.t + phase(q), nx = px + a * k * Math.cos(th), ny = py - a * k * Math.sin(th); arrow(ctx, px, py, nx, ny, COLS(c)[q % 5], 2); px = nx; py = ny; }
    if (Math.hypot(px - cx, py - cy) > 6) arrow(ctx, cx, cy, px, py, c.ink, 2.6); dot(ctx, cx, cy, 2.5, c.ink);
    txt(ctx, `t = ${S.t.toFixed(2)} T = ${(S.t * T).toFixed(2)} ps`, cx, cy + Rp + 22, { color: c.ink, size: 11.5, align: "center", mono: true, w: "600" });
    txt(ctx, `|F|² = ${(I(S.t) / Imax).toFixed(2)} ${tr("× 최대", "× max")}`, cx, cy + Rp + 40, { color: c.sig, size: 11, align: "center", mono: true });
    /* (나) |F(t)|²와 τ만큼 늦은 사본 / (b) |F(t)|² and the copy delayed by τ */
    const b1 = { l: B.x + 44, t: B.y + 26, w: B.w - 56, h: B.h - 62 };
    const g1 = axes(ctx, c, b1, [0, 3], [0, 1.05], { xt: [[0, "0"], [1, "T"], [2, "2T"], [3, "3T"]], yt: [0, 0.5, 1].map(v => [v, v.toFixed(1)]), xlabel: tr(`시간 t (T = ${T.toFixed(2)} ps)`, `time t (T = ${T.toFixed(2)} ps)`), ylabel: tr("|F(t)|² (최대 = 1)", "|F(t)|² (max = 1)") });
    const p1 = [], p2 = []; for (let i = 0; i <= 600; i++) { const t = i / 200; p1.push([g1.X(t), g1.Y(I(t) / Imax)]); p2.push([g1.X(t), g1.Y(I(t - S.tau) / Imax)]); }
    line(ctx, p2, c.miss, 1.6, [5, 3]); line(ctx, p1, c.sig, 2);
    const tc = S.t % 3; line(ctx, [[g1.X(tc), b1.t], [g1.X(tc), b1.t + b1.h]], c.ink, 1, [3, 3]);
    txt(ctx, tr("파랑 = |F(t)|², 주황 점선 = τ만큼 늦은 사본", "blue = |F(t)|², orange dashed = copy delayed by τ"), b1.l + b1.w, b1.t - 8, { color: c.muted, size: 10.5, align: "right" });
    /* (다) 지연에 따른 visibility, 위쪽에 거울 눈금 / (c) visibility versus delay, mirror reading on top */
    const b2 = { l: Cc.x + 44, t: Cc.y + 36, w: Cc.w - 56, h: Cc.h - 72 };
    const g2 = axes(ctx, c, b2, [0, 2.5], [0, 1.05], { xt: [[0, "0"], [0.5, "T/2"], [1, "T"], [1.5, "3T/2"], [2, "2T"], [2.5, "5T/2"]], yt: [0, 0.5, 1].map(v => [v, v.toFixed(1)]), xlabel: tr("지연 τ", "delay τ") });
    txt(ctx, "visibility V(τ)", b2.l, b2.t - 22, { color: c.muted, size: 11.5 });
    const dzT = PL_C * T * 1e-12 / 2 * 1e3; /* 한 주기의 거울 이동 (mm) / mirror step per period (mm) */
    niceTicks(0, 2.5 * dzT, 5, v => +v.toFixed(2) + "").forEach(([v, lab]) => { const x = g2.X(v / dzT); line(ctx, [[x, b2.t], [x, b2.t - 5]], c.muted, 1); txt(ctx, lab, x, b2.t - 8, { color: c.muted, size: 10, align: "center", mono: true }); });
    txt(ctx, tr("거울 Δz (mm) →", "mirror Δz (mm) →"), b2.l + b2.w, b2.t - 22, { color: c.muted, size: 10.5, align: "right" });
    const pv = []; for (let i = 0; i <= 500; i++) { const tau = i / 200; pv.push([g2.X(tau), g2.Y(V(tau))]); } line(ctx, pv, c.ok, 2.2);
    [1, 2].forEach(n => line(ctx, [[g2.X(n), b2.t], [g2.X(n), b2.t + b2.h]], c.ok, 1, [4, 4]));
    dot(ctx, g2.X(S.tau), g2.Y(V(S.tau)), 5.5, c.miss, c.ink);
  });
  function upd(repaint = true) {
    const P = PRE[S.pre], T = Tps(), dnu = 1 / T * 1e3, v = V(S.tau), dz = PL_C * S.tau * T * 1e-12 / 2 * 1e3;
    $("oTPtau").textContent = `${S.tau.toFixed(2)} T = ${(S.tau * T).toFixed(2)} ps`;
    $("rTP").textContent = tr(`${S.pre === "g" ? "초록 (0.14 nm 빗)" : "보라 (0.5 mm diode)"}: Δλ = ${P.dl} nm, λ = ${P.lam} nm → Δν = cΔλ/λ² = ${dnu.toFixed(0)} GHz → T = 1/Δν = ${T.toFixed(2)} ps. mode ${S.N}개, ${S.ph === "l" ? "고정된" : "무작위"} phase: 세기 모양이 ${T.toFixed(2)} ps마다 되풀이된다.`,
      `${S.pre === "g" ? "Green (0.14 nm comb)" : "Violet (0.5 mm diode)"}: Δλ = ${P.dl} nm at λ = ${P.lam} nm → Δν = cΔλ/λ² = ${dnu.toFixed(0)} GHz → T = 1/Δν = ${T.toFixed(2)} ps. ${S.N} modes, ${S.ph === "l" ? "locked" : "random"} phases: the pattern repeats every ${T.toFixed(2)} ps.`) + "\n" +
      tr(`지연 τ = ${S.tau.toFixed(2)} T = ${(S.tau * T).toFixed(2)} ps ↔ 거울 Δz = cτ/2 = ${dz.toFixed(3)} mm: V = ${v.toFixed(2)}`, `Delay τ = ${S.tau.toFixed(2)} T = ${(S.tau * T).toFixed(2)} ps ↔ mirror Δz = cτ/2 = ${dz.toFixed(3)} mm: V = ${v.toFixed(2)}`) +
      (v > 0.995 ? tr(" (되살아남)", " (revival)") : "") + tr(` · 되살아나는 거울 간격 cT/2 = ${(PL_C * T * 1e-12 / 2 * 1e3).toFixed(2)} mm`, ` · revival mirror step cT/2 = ${(PL_C * T * 1e-12 / 2 * 1e3).toFixed(2)} mm`);
    if (repaint) paint(f);
  }
  const btn = $("bTPplay"), LAB = [tr("▶ 시간 흐르게", "▶ Run time"), tr("❚❚ 멈춤", "❚❚ Pause")];
  const an = animate(f, dt => { if (S.on) S.t += dt * 0.18; });
  btn.addEventListener("click", () => { if (REDUCED) { S.t += 0.25; paint(f); return; } S.on = !S.on; btn.textContent = LAB[S.on ? 1 : 0]; setPressed(btn, S.on); an.kick(); });
  $("bTPnew").addEventListener("click", () => { newPhases(); upd(); });
  bindSeg("gTPpre", v => { S.pre = v; upd(); });
  bindSeg("gTPph", v => { S.ph = v; upd(); });
  bindRange("iTPn", "oTPn", v => v.toFixed(0), v => { S.N = v; upd(); });
  bindRange("iTPtau", null, v => v, v => { S.tau = v; upd(); });
  newPhases(); S.N = +$("iTPn").value; S.tau = +$("iTPtau").value; upd();
})();


/* ───────────── 13절: data 분석 (보정, L–I) / §13 data analysis (calibration, L–I) ───────────── */
(function () {
  const num = id => parseFloat($(id).value);
  let F = null;
  const f = fig("cv11", w => (w >= 640 ? 240 : 240), (ctx, w, h, c) => {
    if (!F) return;
    const box = { l: 50, t: 20, w: w - 66, h: h - 56 }, xm = Math.max(...F.I) * 1.05, ym = Math.max(...F.P) * 1.15;
    const { X, Y } = axes(ctx, c, box, [0, xm], [0, ym], { xt: niceTicks(0, xm, 5, v => v.toFixed(0)), yt: niceTicks(0, ym, 4, v => +v.toFixed(2) + ""), xlabel: tr("전류 I (mA)", "current I (mA)"), ylabel: "P (mW)" });
    if (isFinite(F.ith)) line(ctx, [[X(F.ith), Y(0)], [X(xm), Y(F.m * (xm - F.ith))]], c.sig, 1.8);
    F.I.forEach((x, i) => dot(ctx, X(x), Y(F.P[i]), 5, F.use[i] ? c.miss : c.line, c.ink));
    if (isFinite(F.ith)) { line(ctx, [[X(F.ith), Y(0)], [X(F.ith), Y(ym)]], c.fa, 1, [4, 3]); txt(ctx, "I_th", X(F.ith) + 4, box.t + 12, { color: c.fa, size: 11, w: "700", mono: true }); }
  });
  function upd() {
    // A. 보정 / calibration
    const x0 = num("a_x0"), x1 = num("a_x1"), D = x1 - x0;
    $("a_D").textContent = isFinite(D) ? Math.abs(D).toFixed(1) + " px/nm" : "–";
    // B. mode 간격과 cavity 길이 / mode spacing and cavity length
    const lam = num("b_lam"), dp = num("b_dp"), Dc = num("b_D") * num("b_m"), n = num("b_n"), dl = dp / Dc, L = lam * lam / (2 * n * dl) * 1e-6;
    $("b_dl").textContent = isFinite(dl) ? dl.toFixed(4) + " nm" : "–"; $("b_L").textContent = isFinite(L) ? (L * 1e3).toFixed(0) + " µm" : "–"; $("b_z").textContent = isFinite(dl) ? (lam * lam / (2 * dl) * 1e-6).toFixed(2) + " mm" : "–";
    // C. L–I: 위쪽 점들로 직선, threshold = 절편 / L–I: line through the upper points, threshold = intercept
    const I = [], P = []; for (let i = 0; i < 8; i++) { const a = num("c_i" + i), b = num("c_p" + i); if (isFinite(a) && isFinite(b)) { I.push(a); P.push(b); } }
    const pmax = Math.max(...P), use = P.map(p => p > 0.15 * pmax);
    const xs = I.filter((_, i) => use[i]), ys = P.filter((_, i) => use[i]);
    if (xs.length >= 2) {
      const mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length;
      let sxy = 0, sxx = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; });
      const m = sxy / sxx, ith = mx - my / m; F = { I, P, use, m, ith };
      $("r11").textContent = `${tr("최대의 15%가 넘는 점으로 직선", "line through points above 15% of max")}: P = ${m.toFixed(3)} mW/mA × (I − ${ith.toFixed(1)} mA) → I_th = ${ith.toFixed(1)} mA, slope efficiency ${m.toFixed(3)} mW/mA`;
    }
    paint(f);
  }
  document.querySelectorAll("#s13 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s13 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
