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

/* ───────────── 3절: polarization 상관 fringe (2025-10-24) / §3 polarization correlation fringes ───────────── */
(function () {
  const S = { V0: 1, V45: 0.79 }, O = D10.oct24, CM = 480;
  const f = fig("cv3", w => (w >= 640 ? 300 : 320), (ctx, w, h, c) => {
    const box = { l: 50, t: 24, w: w - 66, h: h - 62 };
    const { X, Y } = axes(ctx, c, box, [-90, 180], [0, 560], { xt: [-90, -45, 0, 45, 90, 135, 180].map(v => [v, v + "°"]), yt: [0, 100, 200, 300, 400, 500].map(v => [v, v + ""]), xlabel: tr("분석기 2 각 φ", "analyzer 2 angle φ"), ylabel: tr("coincidence (/s)", "coincidences (/s)") });
    const a = [], b = []; for (let i = 0; i <= 540; i++) { const ph = -90 + i / 2; a.push([X(ph), Y(CM / 2 * (1 + Emod(0, ph, S.V0, S.V45)))]); b.push([X(ph), Y(CM / 2 * (1 + Emod(45, ph, S.V0, S.V45)))]); }
    line(ctx, a, c.sig, 2); line(ctx, b, c.vio, 2);
    O.phiB.forEach((ph, i) => dot(ctx, X(ph), Y(O.Cb[i]), 5.5, c.sig, c.ink)); O.phiA.forEach((ph, i) => dot(ctx, X(ph), Y(O.Ca[i]), 5.5, c.vio, c.ink));
    txt(ctx, tr("파랑 θ = 0 (H/V), 보라 θ = 45° (D/A) · 점 = 2025-10-24", "blue θ = 0 (H/V), violet θ = 45° (D/A) · dots = 2025-10-24"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 });
  });
  function upd() { $("r3").textContent = `V₀ = ${S.V0.toFixed(2)}, V₄₅ = ${S.V45.toFixed(2)} → S = √2(V₀ + V₄₅) = ${(R2 * (S.V0 + S.V45)).toFixed(3)} · ${tr("2025-10-24 측정", "2025-10-24 measured")}: V₀ = ${O.V0.toFixed(3)}, V₄₅ = ${O.V45.toFixed(3)} (${tr("맞춤", "fit")} ${O.V0fit.toFixed(2)}, ${O.V45fit.toFixed(2)})`; paint(f); }
  bindRange("i3a", "o3a", v => v.toFixed(2), v => { S.V0 = v; upd(); });
  bindRange("i3b", "o3b", v => v.toFixed(2), v => { S.V45 = v; upd(); });
  S.V0 = +$("i3a").value; S.V45 = +$("i3b").value; upd();
})();

/* ───────────── 4절: delay scan, D-D dip과 A-D peak / §4 delay scans, D-D dip and A-D bump ───────────── */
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

/* ───────────── 5절: 숨은 변수 vs quantum mechanics / §5 hidden variables vs quantum mechanics ───────────── */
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

/* ───────────── 7절: 가시도로 S / §7 S from the visibilities ───────────── */
(function () {
  const S = { V0: 1 };
  const pts = () => [[D10.oct24.V45, tr("2025-10-24", "2025-10-24"), "fa"], [D10.scan1.V, "scan1.mat", "fa"], [0.732, "S3/S4", "ok"], [0.718, "S7/S8", "ok"]];
  const hom = [[0.795, "S1"], [0.761, "S2"], [0.681, "S5"], [0.730, "S6"]];
  const f = fig("cv7", w => (w >= 640 ? 300 : 320), (ctx, w, h, c) => {
    const box = { l: 50, t: 24, w: w - 66, h: h - 62 };
    const { X, Y } = axes(ctx, c, box, [0, 1], [1, 3], { xt: [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => [v, v.toFixed(1)]), yt: [1, 1.5, 2, 2.5, 2.83, 3].map(v => [v, v === 2.83 ? "2√2" : v + ""]), xlabel: tr("D/A 가시도 V₄₅", "D/A visibility V₄₅"), ylabel: "S" });
    ctx.save(); ctx.fillStyle = c.okwash; ctx.fillRect(box.l, Y(3), box.w, Y(2) - Y(3)); ctx.restore();
    line(ctx, [[box.l, Y(2)], [box.l + box.w, Y(2)]], c.fa, 1.4, [5, 4]); txt(ctx, tr("Bell 한계 S = 2", "Bell bound S = 2"), box.l + 6, Y(2) + 14, { color: c.fa, size: 10.5 });
    line(ctx, [[X(0), Y(R2 * S.V0)], [X(1), Y(R2 * (S.V0 + 1))]], c.vio, 2.2);
    hom.forEach(([v]) => { ctx.strokeStyle = c.sig; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(X(v), Y(R2 * (S.V0 + v)), 7, 0, 2 * Math.PI); ctx.stroke(); });
    pts().forEach(([v, , col]) => dot(ctx, X(v), Y(R2 * (S.V0 + v)), 5, c[col], c.ink));
    // 범례는 비어 있는 오른쪽 아래에 / legend in the empty lower-right corner
    const lx = X(0.52), ly0 = Y(1.95);
    pts().forEach(([v, nm, col], i) => { dot(ctx, lx, ly0 + i * 15, 4.5, c[col], c.ink); txt(ctx, `${nm}: V₄₅ ${v.toFixed(3)} → S ${(R2 * (S.V0 + v)).toFixed(2)}`, lx + 9, ly0 + i * 15 + 4, { color: c.ink, size: 10, mono: true }); });
    ctx.strokeStyle = c.sig; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(lx, ly0 + 4 * 15, 5, 0, 2 * Math.PI); ctx.stroke();
    txt(ctx, tr("9장 HOM dip 가시도 (S1, S2, S5, S6)", "chapter 9 HOM dip visibilities (S1, S2, S5, S6)"), lx + 9, ly0 + 4 * 15 + 4, { color: c.sig, size: 10 });
  });
  function upd() { const need = Math.SQRT2 - S.V0; $("r7").textContent = `V₀ = ${S.V0.toFixed(2)}: S > 2 ${tr("이려면", "needs")} V₄₅ > ${need.toFixed(3)} · 2025-10-24: S = ${(R2 * (S.V0 + D10.oct24.V45)).toFixed(3)}, scan1.mat: ${(R2 * (S.V0 + D10.scan1.V)).toFixed(3)}`; paint(f); }
  bindRange("i7a", "o7a", v => v.toFixed(2), v => { S.V0 = v; upd(); });
  S.V0 = +$("i7a").value; upd();
})();

/* ───────────── 11절: data 분석 / §11 data analysis ───────────── */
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
  document.querySelectorAll("#s11 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s11 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
