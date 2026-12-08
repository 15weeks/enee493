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

/* ───────────── 3절: pixel → wavelength 보정 (6월 10일 실제 초록 spectrum) / §3 pixel → wavelength calibration (real green spectrum, June 10) ───────────── */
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

/* ───────────── 5절: 보라 GaN diode, threshold 아래와 위 (8월 26일) / §5 violet GaN diode below and above threshold (Aug 26) ───────────── */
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
      `Δλ = ${sp}/${D2.toFixed(1)} = ${dl.toFixed(4)} nm → L = λ²/(2nΔλ) = ${(L * 1e3).toFixed(0)} µm (n = 2.53) · slide 22: ${tr("보통 400–600 µm", "typically 400–600 µm")}`;
    paint(f);
  }
  bindRange("i5D", "o5D", v => v.toFixed(1) + " px/nm", v => { S.D = v; upd(); });
  bindSeg("g5", v => { S.show = v; upd(); });
  S.D = +$("i5D").value; upd();
})();

/* ───────────── 6절: spectrum → interference fringe의 되살아남 / §6 spectrum → fringe revivals ───────────── */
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

/* ───────────── 11절: data 분석 (보정, L–I) / §11 data analysis (calibration, L–I) ───────────── */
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
  document.querySelectorAll("#s11 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s11 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
