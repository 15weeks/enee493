/* 9장 HOM - II 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 9 HOM - II figures (shared by both languages). Load after assets/qlfig.js */
"use strict";
const D9 = CH09_DATA;
const C0 = 2.99792458e8;
/* 가우스 spectrum의 HOM dip: 폭 FWHM_τ = 0.441/Δν / HOM dip for a Gaussian spectrum: FWHM_τ = 0.441/Δν */
const dnuOf = dl => C0 * dl * 1e-9 / (810e-9) ** 2;
const dipShape = (tfs, dl) => Math.exp(-4 * Math.LN2 * (tfs * 1e-15 * dnuOf(dl) / 0.441) ** 2);

/* ───────────── 1절: 두 photon과 beam splitter / §1 two photons and a beam splitter ───────────── */
(function () {
  const S = { M: 1, R: 0.5 };
  const f = fig("cv1", w => (stacked(w, 240, 2, 20) ? 520 : 260), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 20, 240), T = 1 - S.R, p11 = T * T + S.R * S.R - 2 * S.R * T * S.M, p20 = S.R * T * (1 + S.M);
    { const p = P[0], box = { l: p.x + 40, t: p.y + 24, w: p.w - 50, h: p.h - 62 };
      const { X, Y } = axes(ctx, c, box, [0, 3], [0, 1.05], { xt: [], yt: [0, 0.5, 1], ylabel: tr("확률", "probability") });
      [["(2,0)", p20, c.sig], ["(1,1)", p11, c.fa], ["(0,2)", p20, c.sig]].forEach(([nm, v, col], i) => { ctx.fillStyle = col; ctx.fillRect(X(i + 0.2), Y(v), X(0.6) - X(0), Y(0) - Y(v)); txt(ctx, nm, X(i + 0.5), Y(0) + 15, { color: c.ink, size: 11.5, align: "center", w: "700", mono: true }); txt(ctx, v.toFixed(3), X(i + 0.5), Y(v) - 5, { color: c.ink, size: 10.5, align: "center", mono: true }); });
      txt(ctx, tr("(1,1) = coincidence", "(1,1) = coincidence"), box.l + box.w, box.t + 10, { color: c.fa, size: 10.5, align: "right" }); }
    { const p = P[1], cx = p.x + p.w / 2, cy = p.y + p.h / 2 + 6, sc = Math.min(p.w, p.h) * 0.62;
      line(ctx, [[cx - sc * 0.6, cy], [cx + sc * 0.6, cy]], c.line, 1); line(ctx, [[cx, cy - sc * 0.4], [cx, cy + sc * 0.4]], c.line, 1);
      const tt = T, rr = -S.R; // t² = T, r² = (i√R)² = −R
      arrow(ctx, cx, cy, cx + tt * sc, cy, c.ok, 3); txt(ctx, "t·t = +T", cx + tt * sc / 2, cy - 10, { color: c.ok, size: 11, align: "center", w: "600", mono: true });
      const k = Math.sqrt(S.M); arrow(ctx, cx + tt * sc, cy + 14, cx + tt * sc + rr * sc * k, cy + 14, c.vio, 3);
      txt(ctx, tr("r·r = −R (겹치는 만큼)", "r·r = −R (overlapping part)"), cx + tt * sc + rr * sc * k / 2, cy + 34, { color: c.vio, size: 11, align: "center", w: "600" });
      dot(ctx, cx + tt * sc + rr * sc * k, cy + 14, 4.5, c.fa, c.ink);
      txt(ctx, tr("amplitude 더하기 (같은 사건인 부분)", "adding amplitudes (the identical part)"), p.x + 6, p.y + 14, { color: c.muted, size: 10.5 }); }
  });
  function upd() {
    const T = 1 - S.R, p11 = T * T + S.R * S.R - 2 * S.R * T * S.M, pd = T * T + S.R * S.R;
    $("r1").textContent = `P(1,1) = T² + R² − 2RT·M = ${p11.toFixed(3)} · ${tr("구별 가능할 때", "distinguishable")} ${pd.toFixed(3)} → ${tr("dip 가시도", "dip visibility")} ${((1 - p11 / pd) * 100).toFixed(1)}%\nP(2,0) = P(0,2) = RT(1 + M) = ${(S.R * T * (1 + S.M)).toFixed(3)}`;
    paint(f);
  }
  bindRange("i1m", "o1m", v => v.toFixed(2), v => { S.M = v; upd(); });
  bindRange("i1r", "o1r", v => v.toFixed(2), v => { S.R = v; upd(); });
  S.M = +$("i1m").value; S.R = +$("i1r").value; upd();
})();

/* ───────────── 2절: delay에 따른 dip / §2 the dip versus delay ───────────── */
(function () {
  const S = { bw: 20, V: 1, d: 60 };
  const f = fig("cv2", w => (w >= 640 ? 320 : 340), (ctx, w, h, c) => {
    const box = { l: 50, t: 24, w: w - 66, h: h - 150 };
    const { X, Y } = axes(ctx, c, box, [-200, 200], [0, 1.1], { xt: [-200, -100, 0, 100, 200].map(v => [v, v + ""]), yt: [0, 0.5, 1], xlabel: tr("delay δτ (fs)", "delay δτ (fs)"), ylabel: tr("C / C_far", "C / C_far") });
    line(ctx, [[box.l, Y(0.5)], [box.l + box.w, Y(0.5)]], c.miss, 1, [5, 4]); txt(ctx, tr("classical 한계 50%", "classical limit 50%"), box.l + box.w - 4, Y(0.5) - 5, { color: c.miss, size: 10.5, align: "right" });
    const pts = []; for (let i = 0; i <= 400; i++) { const t = -200 + i; pts.push([X(t), Y(1 - S.V * dipShape(t, S.bw))]); }
    line(ctx, pts, c.fa, 2.4);
    line(ctx, [[X(S.d), box.t], [X(S.d), box.t + box.h]], c.ink, 1, [3, 3]); dot(ctx, X(S.d), Y(1 - S.V * dipShape(S.d, S.bw)), 6, c.vio, c.ink);
    // 두 wave packet / the two wave packets
    const y0 = box.t + box.h + 60, tau = 0.441 / dnuOf(S.bw) * 1e15 * 0.9;
    [[0, c.sig, tr("photon a", "photon a")], [S.d, c.ok, tr("photon b", "photon b")]].forEach(([t0, col, nm], k) => {
      const pp = []; for (let i = 0; i <= 400; i++) { const t = -200 + i; pp.push([X(t), y0 + k * 34 - 26 * Math.exp(-(((t - t0) / tau) ** 2)) * Math.abs(Math.cos((t - t0) * 0.45))]); }
      line(ctx, pp, col, 1.6); txt(ctx, nm, box.l - 4, y0 + k * 34 - 4, { color: col, size: 10.5, align: "right" }); });
  });
  function upd() {
    const fw = 0.441 / dnuOf(S.bw) * 1e15, c1 = 1 - S.V * dipShape(S.d, S.bw);
    $("r2").textContent = `Δλ = ${S.bw} nm → Δν = ${(dnuOf(S.bw) / 1e12).toFixed(2)} THz → ${tr("dip 폭", "dip FWHM")} ${fw.toFixed(0)} fs = ${(fw * 1e-15 * C0 * 1e6).toFixed(1)} µm ${tr("경로", "of path")}\n` +
      `delay ${S.d} fs: C/C_far = ${c1.toFixed(2)} · ` + (Math.abs(S.d) > fw ? tr("도착 시간으로 구별된다", "distinguishable by arrival time") : tr("겹친다: 같은 출구로 함께 나간다", "overlapping: they leave through the same port"));
    paint(f);
  }
  bindRange("i2b", "o2b", v => v.toFixed(1) + " nm", v => { S.bw = v; upd(); });
  bindRange("i2v", "o2v", v => (v * 100).toFixed(0) + "%", v => { S.V = v; upd(); });
  bindRange("i2d", "o2d", v => v + " fs", v => { S.d = v; upd(); });
  S.bw = +$("i2b").value; S.V = +$("i2v").value; S.d = +$("i2d").value; upd();
})();

/* ───────────── 3절: classical 빛의 50% 한계 / §3 the classical 50% limit ───────────── */
(function () {
  const S = { r: 1, run: true, ph: [], sum: 0, sum0: 0, n: 0 };
  const rng = makeRng(909);
  function step(dt) { if (!S.run) return; for (let k = 0; k < 3; k++) { const phi = rng.u() * 2 * Math.PI; S.ph.push(phi); if (S.ph.length > 160) S.ph.shift(); const I1 = 1, I2 = S.r, a = Math.sqrt(I1 * I2) * Math.sin(phi); S.sum += ((I1 + I2) / 2 + a) * ((I1 + I2) / 2 - a); S.sum0 += ((I1 + I2) / 2) ** 2; S.n++; } }
  const f = fig("cv3", w => (stacked(w, 240, 2, 20) ? 520 : 260), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 20, 240);
    { const p = P[0], box = { l: p.x + 40, t: p.y + 24, w: p.w - 50, h: p.h - 62 }, I1 = 1, I2 = S.r, top = (I1 + I2) / 2 + Math.sqrt(I1 * I2);
      const { X, Y } = axes(ctx, c, box, [0, 160], [0, top * 1.1], { xt: [], yt: [0], xlabel: tr("시간 (phase가 무작위로 바뀐다)", "time (the phase changes randomly)"), ylabel: tr("세기", "intensity") });
      const i3 = [], i4 = []; S.ph.forEach((phi, i) => { const a = Math.sqrt(I1 * I2) * Math.sin(phi); i3.push([X(i), Y((I1 + I2) / 2 + a)]); i4.push([X(i), Y((I1 + I2) / 2 - a)]); });
      line(ctx, i3, c.sig, 1.4); line(ctx, i4, c.ok, 1.4);
      txt(ctx, tr("파랑 I₃, 초록 I₄", "blue I₃, green I₄"), box.l + box.w, box.t + 10, { color: c.muted, size: 10.5, align: "right" }); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 24, w: p.w - 54, h: p.h - 62 };
      const { X, Y } = axes(ctx, c, box, [0, 3], [0, 1.1], { xt: [], yt: [0, 0.5, 1], ylabel: tr("dip 깊이 V", "dip depth V") });
      const sim = S.n ? 1 - S.sum / S.sum0 : 0, theo = 2 * S.r / (1 + S.r) ** 2;
      [[tr("classical (모의)", "classical (sim)"), sim, c.miss], [tr("classical (식)", "classical (formula)"), theo, c.line], [tr("photon", "photons"), 1, c.vio]].forEach(([nm, v, col], i) => { ctx.fillStyle = col; ctx.fillRect(X(i + 0.2), Y(v), X(0.6) - X(0), Y(0) - Y(v)); txt(ctx, (v * 100).toFixed(0) + "%", X(i + 0.5), Y(v) - 5, { color: c.ink, size: 10.5, align: "center", mono: true }); txt(ctx, nm, X(i + 0.5), Y(0) + 15, { color: c.ink, size: 10.5, align: "center" }); });
      line(ctx, [[box.l, Y(0.5)], [box.l + box.w, Y(0.5)]], c.miss, 1, [5, 4]); }
  });
  function upd() { $("r3").textContent = `I₂/I₁ = ${S.r.toFixed(2)} → ${tr("classical dip", "classical dip")} 2I₁I₂/(I₁+I₂)² = ${(2 * S.r / (1 + S.r) ** 2 * 100).toFixed(1)}% · ${tr("모의 평균", "simulated average")} ${S.n ? ((1 - S.sum / S.sum0) * 100).toFixed(1) : "–"}% (${S.n} ${tr("sample", "samples")}) · photon: 100%`; paint(f); }
  const A = animate(f, dt => { step(dt); if (S.n % 30 === 0) upd(); }, () => S.run);
  bindRange("i3r", "o3r", v => v.toFixed(2), v => { S.r = v; S.sum = S.sum0 = S.n = 0; S.ph = []; for (let k = 0; k < 60; k++) step(0); upd(); A.kick(); });
  $("b3run").addEventListener("click", e => { S.run = !S.run; setPressed(e.currentTarget, S.run); e.currentTarget.textContent = S.run ? tr("멈춤", "Pause") : tr("재생", "Run"); A.kick(); });
  $("b3run").textContent = tr("멈춤", "Pause");
  S.r = +$("i3r").value; for (let k = 0; k < 60; k++) step(0); upd();
})();

/* ───────────── 4절: 2025년 12월 실제 scan / §4 real December 2025 scans ───────────── */
(function () {
  const S = { k: "S1" };
  const gfit = (F, x) => F.B * (1 - F.V * Math.exp(-4 * Math.LN2 * (x - F.x0) ** 2 / F.w ** 2));
  const f = fig("cv4", w => (w >= 640 ? 340 : 360), (ctx, w, h, c) => {
    const a = D9.scans[S.k], F = D9.fits[S.k], xs = a.map(r => 2 * r[0]), xmax = Math.max(...xs);
    const top = { l: 56, t: 22, w: w - 72, h: (h - 90) * 0.3 }, bot = { l: 56, t: 22 + (h - 90) * 0.3 + 26, w: w - 72, h: (h - 90) * 0.7 };
    const smax = Math.max(...a.map(r => Math.max(r[1], r[2]))) * 1.15;
    const a1 = axes(ctx, c, top, [0, xmax], [0, smax], { xt: [], yt: niceTicks(0, smax, 2, v => (v / 1000).toFixed(0) + "k"), ylabel: tr("singles", "singles") });
    line(ctx, a.map((r, i) => [a1.X(xs[i]), a1.Y(r[1])]), c.sig, 1.3); line(ctx, a.map((r, i) => [a1.X(xs[i]), a1.Y(r[2])]), c.ok, 1.3);
    const cmax = Math.max(...a.map(r => r[3])) * 1.12;
    const a2 = axes(ctx, c, bot, [0, xmax], [0, cmax], { xt: niceTicks(0, xmax, 6, v => v.toFixed(0)), yt: niceTicks(0, cmax, 4, v => v.toFixed(0)), xlabel: tr("stage 위치 x (µm, 2 µm/step)", "stage position x (µm, 2 µm/step)"), ylabel: tr("coincidence / 점", "coincidences / point") });
    line(ctx, [[bot.l, a2.Y(F.B / 2)], [bot.l + bot.w, a2.Y(F.B / 2)]], c.miss, 1, [5, 4]); txt(ctx, tr("classical 한계 (B/2)", "classical limit (B/2)"), bot.l + bot.w - 4, a2.Y(F.B / 2) - 5, { color: c.miss, size: 10.5, align: "right" });
    const fp = []; for (let i = 0; i <= 400; i++) { const x = i / 400 * xmax; fp.push([a2.X(x), a2.Y(gfit(F, x))]); }
    line(ctx, fp, c.vio, 2);
    a.forEach((r, i) => { const e = Math.sqrt(r[3]); line(ctx, [[a2.X(xs[i]), a2.Y(r[3] + e)], [a2.X(xs[i]), a2.Y(Math.max(0, r[3] - e))]], c.line, 1); dot(ctx, a2.X(xs[i]), a2.Y(r[3]), 3, c.fa); });
    txt(ctx, tr("빨강 = 측정 (±√C), 보라 = 가우스 맞춤", "red = data (±√C), violet = Gaussian fit"), bot.l + 6, bot.t + 10, { color: c.muted, size: 10.5 });
  });
  function upd() {
    const a = D9.scans[S.k], F = D9.fits[S.k], r1 = a.reduce((s, r) => s + r[1], 0) / a.length, r2 = a.reduce((s, r) => s + r[2], 0) / a.length;
    $("r4").textContent = `${S.k}: ${a.length} ${tr("점", "points")} · B = ${F.B.toFixed(0)}, V = ${(F.V * 100).toFixed(1)}%, x₀ = ${F.x0.toFixed(1)} µm, FWHM w = ${F.w.toFixed(1)} µm (stage) · ${tr("최소", "min")} ${Math.min(...a.map(r => r[3]))}\n` +
      `singles ${tr("평균", "mean")} ${r1.toFixed(0)}, ${r2.toFixed(0)} · ${tr("dwell 1 s라면 우연", "accidentals if dwell = 1 s")} 2τR₁R₂ = ${(2e-9 * r1 * r2).toFixed(0)} · ${F.V > 0.5 ? tr("50%보다 깊다: 고전으로 설명 불가", "deeper than 50%: no classical explanation") : ""}`;
    paint(f);
  }
  bindSeg("g4", v => { S.k = v; upd(); });
  upd();
})();

/* ───────────── 6절: 가시도 예산 / §6 visibility budget ───────────── */
(function () {
  const S = { R: 0.5, p: 10, m: 0.82, a: 0.01 };
  const f = fig("cv6", w => (w >= 640 ? 260 : 280), (ctx, w, h, c) => {
    const T = 1 - S.R, fs = [[tr("splitter", "splitter"), 2 * S.R * T / (S.R ** 2 + T ** 2), c.sig], [tr("polarization", "polarization"), Math.cos(S.p * Math.PI / 180) ** 2, c.ok], [tr("mode 겹침", "mode overlap"), S.m, c.vio], [tr("우연", "accidentals"), 1 / (1 + S.a), c.miss]];
    const V = fs.reduce((s, x) => s * x[1], 1), box = { l: 50, t: 24, w: w - 66, h: h - 62 };
    const { X, Y } = axes(ctx, c, box, [0, 5], [0, 1.08], { xt: [], yt: [0, 0.5, 1].map(v => [v, (v * 100).toFixed(0) + "%"]) });
    fs.forEach(([nm, v, col], i) => { ctx.fillStyle = col; ctx.fillRect(X(i + 0.2), Y(v), X(0.6) - X(0), Y(0) - Y(v)); txt(ctx, (v * 100).toFixed(1) + "%", X(i + 0.5), Y(v) - 5, { color: c.ink, size: 10.5, align: "center", mono: true }); txt(ctx, nm, X(i + 0.5), Y(0) + 15, { color: c.ink, size: 10.5, align: "center" }); });
    ctx.fillStyle = c.fa; ctx.fillRect(X(4.2), Y(V), X(0.6) - X(0), Y(0) - Y(V)); txt(ctx, "V = " + (V * 100).toFixed(1) + "%", X(4.5), Y(V) - 5, { color: c.ink, size: 11, align: "center", mono: true, w: "700" }); txt(ctx, tr("곱", "product"), X(4.5), Y(0) + 15, { color: c.ink, size: 10.5, align: "center", w: "700" });
    line(ctx, [[box.l, Y(0.795)], [box.l + box.w, Y(0.795)]], c.ok, 1.2, [6, 4]); txt(ctx, tr("S1 측정 79.5%", "S1 measured 79.5%"), box.l + 4, Y(0.795) - 5, { color: c.ok, size: 10.5 });
    line(ctx, [[box.l, Y(0.5)], [box.l + box.w, Y(0.5)]], c.miss, 1, [5, 4]); txt(ctx, tr("classical 50%", "classical 50%"), box.l + 4, Y(0.5) - 5, { color: c.miss, size: 10.5 });
  });
  function upd() { const T = 1 - S.R, V = 2 * S.R * T / (S.R ** 2 + T ** 2) * Math.cos(S.p * Math.PI / 180) ** 2 * S.m / (1 + S.a); $("r6").textContent = `V = ${(V * 100).toFixed(1)}% (${tr("측정 S1", "measured S1")} 79.5%, ${tr("차이", "difference")} ${((V - 0.795) * 100).toFixed(1)} ${tr("%p", "points")})`; paint(f); }
  bindRange("i6r", "o6r", v => v.toFixed(2), v => { S.R = v; upd(); });
  bindRange("i6p", "o6p", v => v + "°", v => { S.p = v; upd(); });
  bindRange("i6m", "o6m", v => v.toFixed(2), v => { S.m = v; upd(); });
  bindRange("i6a", "o6a", v => v.toFixed(3), v => { S.a = v; upd(); });
  S.R = +$("i6r").value; S.p = +$("i6p").value; S.m = +$("i6m").value; S.a = +$("i6a").value; upd();
})();

/* ───────────── 7절: polarization으로 dip 끄기 / §7 switching the dip off with polarization ───────────── */
(function () {
  const S = { phi: 22.5 };
  const f = fig("cv7", w => (stacked(w, 240, 2, 20) ? 500 : 250), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 20, 240), M = Math.cos(2 * S.phi * Math.PI / 180) ** 2, V = 0.795 * M;
    { const p = P[0], box = { l: p.x + 44, t: p.y + 24, w: p.w - 54, h: p.h - 62 };
      const { X, Y } = axes(ctx, c, box, [-60, 60], [0, 1.1], { xt: [-60, -30, 0, 30, 60].map(v => [v, v + ""]), yt: [0, 0.5, 1], xlabel: tr("stage x − x₀ (µm)", "stage x − x₀ (µm)"), ylabel: "C / B" });
      const pts = []; for (let i = 0; i <= 240; i++) { const x = -60 + i / 2; pts.push([X(x), Y(1 - V * Math.exp(-4 * Math.LN2 * x * x / 21.2 ** 2))]); }
      line(ctx, [[box.l, Y(0.5)], [box.l + box.w, Y(0.5)]], c.miss, 1, [5, 4]); line(ctx, pts, c.fa, 2.2); }
    { const p = P[1], cx1 = p.x + p.w * 0.3, cx2 = p.x + p.w * 0.7, cy = p.y + p.h / 2, r = Math.min(p.w * 0.16, p.h * 0.3), a = 2 * S.phi * Math.PI / 180;
      [[cx1, 0, tr("팔 1 (그대로 H)", "arm 1 (stays H)")], [cx2, a, tr("팔 2 (λ/2)", "arm 2 (λ/2)")]].forEach(([cx, ang, nm]) => {
        ctx.strokeStyle = c.line; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * Math.PI); ctx.stroke();
        arrow(ctx, cx - r * Math.cos(ang), cy + r * Math.sin(ang), cx + r * Math.cos(ang), cy - r * Math.sin(ang), c.fa, 2.6);
        txt(ctx, nm, cx, cy + r + 20, { color: c.ink, size: 10.5, align: "center" }); });
      txt(ctx, `M = cos²(2φ) = ${M.toFixed(2)}`, p.x + p.w / 2, p.y + 18, { color: c.vio, size: 11.5, align: "center", w: "700", mono: true }); }
  });
  function upd() { const M = Math.cos(2 * S.phi * Math.PI / 180) ** 2; $("r7").textContent = `φ = ${S.phi.toFixed(1)}° → ${tr("polarization 차", "polarization difference")} ${(2 * S.phi).toFixed(0)}° → M = ${M.toFixed(2)} → V = 79.5% × M = ${(79.5 * M).toFixed(1)}%`; paint(f); }
  bindRange("i7p", "o7p", v => v.toFixed(1) + "°", v => { S.phi = v; upd(); });
  S.phi = +$("i7p").value; upd();
})();

/* ───────────── 11절: data 분석 / §11 data analysis ───────────── */
(function () {
  const num = id => { const v = $(id).value.trim(); return v === "" ? NaN : parseFloat(v); };
  function upd() {
    const out = [], B = num("a_b"), m = num("a_m"), r1 = num("a_r1"), r2 = num("a_r2"), t = num("a_t"), tau = num("a_tau");
    if ([B, m].every(isFinite) && B > 0) {
      const V = (B - m) / B, sV = Math.sqrt(B + m) / B; $("a_v").textContent = (V * 100).toFixed(1) + "%";
      const A = [r1, r2, t, tau].every(isFinite) ? 2 * tau * 1e-9 * r1 * r2 * t : NaN; $("a_a").textContent = isFinite(A) ? A.toFixed(1) : "–";
      const Vc = isFinite(A) && B > A ? (B - m) / (B - A) : NaN; $("a_vc").textContent = isFinite(Vc) ? (Vc * 100).toFixed(1) + "%" : "–";
      const z = (V - 0.5) / sV; $("a_s").textContent = `${z >= 0 ? "+" : ""}${z.toFixed(1)}σ`;
      out.push(`A. V = (${B} − ${m})/${B} = ${(V * 100).toFixed(1)} ± ${(sV * 100).toFixed(1)}% · ${tr("50%보다", "above 50% by")} ${z.toFixed(1)}σ${isFinite(Vc) ? ` · ${tr("우연을 뺀 V", "accidental-corrected V")} ${(Vc * 100).toFixed(1)}%` : ""}`);
    }
    const w = num("b_w"), k = num("b_k"), l = num("b_l");
    if ([w, k, l].every(isFinite) && w > 0) { const dt = k * w * 1e-6 / C0, dn = 0.441 / dt, dl = dn * (l * 1e-9) ** 2 / C0 * 1e9;
      $("b_t").textContent = (dt * 1e15).toFixed(0) + " fs"; $("b_n").textContent = (dn / 1e12).toFixed(2) + " THz"; $("b_d").textContent = dl.toFixed(1) + " nm";
      out.push(`B. ${k} × ${w} µm → ${(dt * 1e15).toFixed(0)} fs → Δν ${(dn / 1e12).toFixed(2)} THz → Δλ ${dl.toFixed(1)} nm`); }
    $("r11").textContent = out.join("\n");
  }
  document.querySelectorAll("#s11 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s11 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
