/* 15장 SQUID 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 15 SQUID figures (shared by both languages). Load after assets/qlfig.js */
"use strict";
const D15 = CH15_DATA, SQ = D15.sq, PHI0 = 2.067833848e-15, KB = 1.380649e-23, HP = 6.62607015e-34, QE = 1.602176634e-19;
const fmt = (v, d = 1) => v.toFixed(d);
/* RSJ 평균 전압 / RSJ average voltage: SQUID critical current Ic (µA), slope R (Ω) → µV */
const rsj = (I, Ic, R) => (Math.abs(I) <= Ic ? 0 : Math.sign(I) * R * Math.sqrt(I * I - Ic * Ic));

/* ───────────── 2절: 냉각 중 R(T) / §2 R(T) while cooling ───────────── */
(function () {
  const S = { k: 0 }, VI = D15.vi;
  const f = fig("cv2", w => (stacked(w, 240, 2, 24) ? 580 : 300), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 240), v = VI[S.k];
    { const p = P[0], box = { l: p.x + 50, t: p.y + 24, w: p.w - 62, h: p.h - 64 }, ym = Math.max(50, ...v.V.map(Math.abs)) * 1.08;
      const { X, Y } = axes(ctx, c, box, [-220, 240], [-ym, ym], { xt: [-200, -100, 0, 100, 200].map(x => [x, x + ""]), yt: niceTicks(-ym, ym, 4, x => x.toFixed(0)), xlabel: tr("전류 I (µA)", "current I (µA)"), ylabel: tr("전압 V (µV)", "voltage V (µV)") });
      v.I.forEach((x, i) => dot(ctx, X(x), Y(v.V[i]), 1.4, c.sig));
      line(ctx, [[X(-10), Y(-10 * v.R0)], [X(10), Y(10 * v.R0)]], c.fa, 3);
      txt(ctx, `${v.k}: ${tr("다이오드", "diode")} ${v.vd.toFixed(3)} V → ${v.T.toFixed(1)} K`, box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 24, w: p.w - 56, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [60, 310], [-3, 60], { xt: [77, 100, 150, 200, 250, 300].map(x => [x, x + ""]), yt: [0, 10, 20, 30, 40, 50, 60].map(x => [x, x + ""]), xlabel: tr("온도 T (K, 다이오드 직선 보정)", "temperature T (K, linear diode scale)"), ylabel: "R(0) (Ω)" });
      line(ctx, [[X(77), box.t], [X(77), box.t + box.h]], c.sig, 1, [3, 3]); txt(ctx, "77 K", X(77) + 3, box.t + 10, { color: c.sig, size: 10 });
      VI.forEach((q, i) => dot(ctx, X(q.T), Y(q.R0), i === S.k ? 7 : 4.5, i === S.k ? c.fa : c.vio, i === S.k ? c.ink : null));
      dot(ctx, X(294.45), Y(D15.air), 5, c.bg, c.muted); txt(ctx, tr(`공기 중 probe ${D15.air} Ω`, `probe in air ${D15.air} Ω`), X(294.45) - 8, Y(D15.air) - 8, { color: c.muted, size: 10, align: "right" }); }
  });
  function upd() { const v = VI[S.k];
    $("r2").textContent = `${v.k} (${v.file}): ${tr("다이오드", "diode")} ${v.vd.toFixed(3)} V → T ≈ ${v.T.toFixed(1)} K · R(0) = ${v.R0.toFixed(2)} Ω` + (isFinite(v.Rhi) && v.Rhi ? ` · ${tr("큰 전류 기울기", "slope at large |I|")} ${v.Rhi.toFixed(2)} Ω` : tr(" · (화면 범위에서 잘림)", " · (clipped by the display range)")); paint(f); }
  bindRange("i2s", "o2s", v => VI[v].k, v => { S.k = v; upd(); });
  S.k = +$("i2s").value; upd();
})();

/* ───────────── 3절: Josephson junction V–I / §3 junction V–I ───────────── */
(function () {
  const S = { Ic: 37, R: 1.15, n: 6 }, d = D15.vi.find(q => q.k === "M10");
  const smooth = (I) => { if (S.n < 0.3) return rsj(I, S.Ic, S.R); let s = 0, w = 0; for (let k = -3; k <= 3; k += 0.25) { const g = Math.exp(-k * k / 2); s += g * rsj(I + k * S.n, S.Ic, S.R); w += g; } return s / w; };
  const f = fig("cv3", w => (w >= 640 ? 300 : 320), (ctx, w, h, c) => {
    const box = { l: 50, t: 24, w: w - 66, h: h - 62 };
    const { X, Y } = axes(ctx, c, box, [-210, 220], [-250, 250], { xt: [-200, -100, -37, 0, 37, 100, 200].map(x => [x, x + ""]), yt: [-200, -100, 0, 100, 200].map(x => [x, x + ""]), xlabel: tr("전류 I (µA)", "current I (µA)"), ylabel: tr("전압 V (µV, offset 뺌)", "voltage V (µV, offset removed)") });
    d.I.forEach((x, i) => dot(ctx, X(x), Y(d.V[i] - SQ.voff), 1.6, c.sig));
    const m = []; for (let i = 0; i <= 430; i++) { const I = -210 + i; m.push([X(I), Y(smooth(I))]); } line(ctx, m, c.fa, 2.2);
    txt(ctx, tr("점 = 77 K 측정 (step 10), 빨강 = RSJ model", "dots = 77 K data (step 10), red = RSJ model"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 });
  });
  function upd() { const Icj = S.Ic / 2, RN = 2 * S.R;
    $("r3").textContent = `SQUID I_c = ${S.Ic.toFixed(1)} µA → ${tr("junction", "junction")} I_c = ${Icj.toFixed(2)} µA · R_N/2 = ${S.R.toFixed(2)} Ω → R_N = ${RN.toFixed(2)} Ω · I_cR_N = ${(Icj * RN).toFixed(1)} µV · ${tr("ac Josephson", "ac Josephson")}: 50 µV → ${(483.6 * 50 / 1000).toFixed(1)} GHz · ${tr("맞춤", "fit")}: ${SQ.IcS} µA, ${SQ.Rhalf} Ω`; paint(f); }
  bindRange("i3i", "o3i", v => v.toFixed(1) + " µA", v => { S.Ic = v; upd(); });
  bindRange("i3r", "o3r", v => v.toFixed(2) + " Ω", v => { S.R = v; upd(); });
  bindRange("i3n", "o3n", v => "σ " + v.toFixed(1) + " µA", v => { S.n = v; upd(); });
  S.Ic = +$("i3i").value; S.R = +$("i3r").value; S.n = +$("i3n").value; upd();
})();

/* ───────────── 4절: dc SQUID / §4 dc SQUID ───────────── */
(function () {
  const S = { f: 0.25, b: 1.08, I: 40 }, Ic = SQ.Icj, R = SQ.Rhalf;
  const IcS = (phi, b) => { const D = 1 / (1 + b); return 2 * Ic * (1 - D * (1 - Math.abs(Math.cos(Math.PI * phi)))); };
  const f = fig("cv4", w => (stacked(w, 240, 2, 24) ? 580 : 300), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 240);
    { const p = P[0], box = { l: p.x + 44, t: p.y + 24, w: p.w - 56, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [0, 2], [0, 2.2 * Ic], { xt: [0, 0.5, 1, 1.5, 2].map(x => [x, x + ""]), yt: niceTicks(0, 2.2 * Ic, 4, x => x.toFixed(0)), xlabel: "Φ / Φ₀", ylabel: tr("SQUID I_c (µA)", "SQUID I_c (µA)") });
      const a = [], b0 = []; for (let i = 0; i <= 400; i++) { const x = i / 200; a.push([X(x), Y(IcS(x, S.b))]); b0.push([X(x), Y(IcS(x, 0))]); }
      line(ctx, b0, c.muted, 1.3, [4, 3]); line(ctx, a, c.sig, 2.2); dot(ctx, X(S.f), Y(IcS(S.f, S.b)), 6, c.vio, c.ink);
      txt(ctx, tr("점선 β_L = 0, 실선 고른 β_L", "dashed β_L = 0, solid chosen β_L"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 24, w: p.w - 56, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [0, 80], [0, 80], { xt: [0, 20, 40, 60, 80].map(x => [x, x + ""]), yt: [0, 20, 40, 60, 80].map(x => [x, x + ""]), xlabel: tr("bias 전류 (µA)", "bias current (µA)"), ylabel: "V (µV)" });
      [[0, c.sig], [0.5, c.fa], [S.f, c.vio]].forEach(([phi, col], j) => { const m = []; for (let i = 0; i <= 160; i++) { const I = i / 2; m.push([X(I), Y(rsj(I, IcS(phi, S.b), R))]); } line(ctx, m, col, j === 2 ? 2.4 : 1.6, j === 2 ? null : [5, 3]); });
      line(ctx, [[X(S.I), box.t], [X(S.I), box.t + box.h]], c.ink, 1, [3, 3]);
      [[0, c.sig], [0.5, c.fa], [S.f, c.vio]].forEach(([phi, col]) => dot(ctx, X(S.I), Y(rsj(S.I, IcS(phi, S.b), R)), 4.5, col, c.ink));
      txt(ctx, tr("파랑 Φ = 0, 빨강 Φ₀/2, 보라 고른 Φ", "blue Φ = 0, red Φ₀/2, violet chosen Φ"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
  });
  function upd() { const v0 = rsj(S.I, IcS(0, S.b), R), vh = rsj(S.I, IcS(0.5, S.b), R), vf = rsj(S.I, IcS(S.f, S.b), R);
    $("r4").textContent = `Φ = ${S.f.toFixed(2)} Φ₀: SQUID I_c = ${IcS(S.f, S.b).toFixed(1)} µA (${tr("최대", "max")} ${(2 * Ic).toFixed(1)}, Φ₀/2 ${tr("에서", "at")} ${IcS(0.5, S.b).toFixed(1)}) · bias ${S.I} µA: V = ${vf.toFixed(1)} µV · ΔV(Φ₀/2 − 0) = ${(vh - v0).toFixed(1)} µV`; paint(f); }
  bindRange("i4f", "o4f", v => v.toFixed(2), v => { S.f = v; upd(); });
  bindRange("i4b", "o4b", v => v.toFixed(2), v => { S.b = v; upd(); });
  bindRange("i4i", "o4i", v => v + " µA", v => { S.I = v; upd(); });
  S.f = +$("i4f").value; S.b = +$("i4b").value; S.I = +$("i4i").value; upd();
})();

/* ───────────── 5절: 측정한 V–Φ / §5 measured V–Φ ───────────── */
(function () {
  const S = { m: 0.25 }, V = D15.vphi, fitV = x => V.mean + V.amp * Math.cos(2 * Math.PI * x / V.P + V.ph);
  const x0 = Math.min(...V.x), x1 = Math.max(...V.x);
  const f = fig("cv5", w => (w >= 640 ? 290 : 310), (ctx, w, h, c) => {
    const box = { l: 50, t: 24, w: w - 66, h: h - 62 };
    const { X, Y } = axes(ctx, c, box, [x0, x1], [4, 16], { xt: niceTicks(x0, x1, 6, v => v.toFixed(0)), yt: [4, 6, 8, 10, 12, 14, 16].map(v => [v, v + ""]), xlabel: tr("modulation coil 전류 (µA)", "modulation coil current (µA)"), ylabel: "V (µV)" });
    V.x.forEach((x, i) => dot(ctx, X(x), Y(V.y[i]), 1.5, c.sig));
    const m = []; for (let i = 0; i <= 600; i++) { const x = x0 + i / 600 * (x1 - x0); m.push([X(x), Y(fitV(x))]); } line(ctx, m, c.fa, 2);
    const xm = S.m * V.P; if (xm >= x0 && xm <= x1) { line(ctx, [[X(xm), box.t], [X(xm), box.t + box.h]], c.vio, 1.2, [4, 3]); dot(ctx, X(xm), Y(fitV(xm)), 6, c.vio, c.ink); }
    // 한 주기 표시 / mark one period
    const k0 = Math.ceil((x0 * 2 * Math.PI / V.P + V.ph) / (2 * Math.PI)), xa = (2 * Math.PI * k0 - V.ph) * V.P / (2 * Math.PI);
    if (xa + V.P <= x1) { arrow(ctx, X(xa), Y(4.6), X(xa + V.P), Y(4.6), c.ok, 1.6); txt(ctx, `Φ₀ = ${V.P.toFixed(1)} µA`, X(xa + V.P / 2), Y(4.6) - 5, { color: c.ok, size: 10.5, align: "center", w: "600" }); }
    txt(ctx, tr("점 = 2025-11-12, 빨강 = sine 맞춤", "dots = 2025-11-12, red = sine fit"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 });
  });
  function upd() { const xm = S.m * V.P, sl = -V.amp * 2 * Math.PI * Math.sin(2 * Math.PI * xm / V.P + V.ph);
    $("r5").textContent = `${tr("주기", "period")} ${V.P} µA → M = Φ₀/ΔI = ${SQ.M} pH · ΔV = ${(2 * V.amp).toFixed(2)} µV (${tr("sine", "sine")}), V_Φ max = ${(2 * Math.PI * V.amp).toFixed(1)} µV/Φ₀ · ${tr("표시", "marker")} ${S.m.toFixed(2)} Φ₀ (${xm.toFixed(0)} µA): V = ${fitV(xm).toFixed(2)} µV, dV/dΦ = ${sl.toFixed(1)} µV/Φ₀ · R² ${V.R2}`; paint(f); }
  bindRange("i5m", "o5m", v => v.toFixed(2), v => { S.m = v; upd(); });
  S.m = +$("i5m").value; upd();
})();

/* ───────────── 6절: β_L 세 가지 / §6 β_L three ways ───────────── */
(function () {
  const S = { dV: 7, L: 60 };
  const b31 = () => 2 * S.L * 1e-12 * SQ.Icj * 1e-6 / PHI0, b32 = () => 4 * SQ.IcRN / (Math.PI * S.dV) - 1;
  const b35 = T => 4 * SQ.IcRN / (Math.PI * S.dV) * (1 - 3.57 * Math.sqrt(KB * T * S.L * 1e-12) / PHI0) - 1;
  const f = fig("cv6", w => (w >= 640 ? 280 : 300), (ctx, w, h, c) => {
    const box = { l: 46, t: 24, w: w - 62, h: h - 62 }, lt = T => Math.log10(T);
    const ym = Math.max(8, b32() * 1.15);
    const { X, Y } = axes(ctx, c, box, [lt(2), lt(120)], [0, ym], { xt: [2, 4, 10, 20, 40, 77, 120].map(T => [lt(T), T + ""]), yt: niceTicks(0, ym, 5, v => v.toFixed(0)), xlabel: tr("온도 T (K, log)", "temperature T (K, log)"), ylabel: "β_L" });
    line(ctx, [[box.l, Y(b31())], [box.l + box.w, Y(b31())]], c.ok, 2); txt(ctx, `(3-1) ${b31().toFixed(2)}`, box.l + 6, Y(b31()) - 5, { color: c.ok, size: 10.5, w: "600" });
    line(ctx, [[box.l, Y(b32())], [box.l + box.w, Y(b32())]], c.muted, 1.6, [5, 4]); txt(ctx, `(3-2) ${b32().toFixed(2)}`, box.l + 6, Y(b32()) - 5, { color: c.muted, size: 10.5, w: "600" });
    const m = []; for (let i = 0; i <= 200; i++) { const T = 10 ** (lt(2) + i / 200 * (lt(120) - lt(2))); m.push([X(lt(T)), Y(Math.max(0, b35(T)))]); } line(ctx, m, c.fa, 2.2);
    line(ctx, [[X(lt(77)), box.t], [X(lt(77)), box.t + box.h]], c.sig, 1, [3, 3]); dot(ctx, X(lt(77)), Y(b35(77)), 6, c.fa, c.ink);
    txt(ctx, tr("빨강 (3-5): 열 보정", "red (3-5): thermal correction"), box.l + box.w - 4, box.t + 10, { color: c.fa, size: 10.5, align: "right" });
  });
  function upd() { const fac = 1 - 3.57 * Math.sqrt(KB * 77 * S.L * 1e-12) / PHI0;
    $("r6").textContent = `ΔV = ${S.dV.toFixed(1)} µV, L = ${S.L} pH, I_c = ${SQ.Icj} µA, I_cR_N = ${SQ.IcRN} µV · (3-1) ${b31().toFixed(2)} · (3-2) ${b32().toFixed(2)} · (3-5) 77 K ${b35(77).toFixed(2)} (${tr("열 인자", "thermal factor")} ${fac.toFixed(3)}), 4 K ${b35(4.2).toFixed(2)}`; paint(f); }
  bindRange("i6v", "o6v", v => v.toFixed(1) + " µV", v => { S.dV = v; upd(); });
  bindRange("i6l", "o6l", v => v + " pH", v => { S.L = v; upd(); });
  S.dV = +$("i6v").value; S.L = +$("i6l").value; upd();
})();

/* ───────────── 7절: flux-locked loop 모의 / §7 flux-locked loop simulation ───────────── */
(function () {
  const S = { A: 2.5, v: 1 }, N = 1000, CAL = 0.62, BPHI = 0.5;
  function sim() { const g = 1.9 * 10 ** (S.v - 2); let fb = 0; const ext = [], out = [], err = [];
    for (let n = 0; n <= 2 * N; n++) { const pe = S.A * Math.sin(2 * Math.PI * n / N); const e = Math.sin(2 * Math.PI * (pe + fb)) / (2 * Math.PI); fb -= g * e; ext.push(pe); out.push(-fb); err.push(pe + fb); }
    return { ext, out, err, g }; }
  const f = fig("cv7", w => (w >= 640 ? 360 : 380), (ctx, w, h, c) => {
    const r = sim(), P = [{ x: 0, y: 0, w, h: h * 0.6 }, { x: 0, y: h * 0.6, w, h: h * 0.4 }];
    { const p = P[0], box = { l: p.x + 50, t: p.y + 24, w: p.w - 66, h: p.h - 50 }, ym = Math.ceil(S.A + 0.5);
      const { X, Y } = axes(ctx, c, box, [0, 2], [-ym, ym], { xt: [], yt: niceTicks(-ym, ym, 4, v => v.toFixed(0)), ylabel: tr("magnetic flux (Φ₀)", "flux (Φ₀)") });
      line(ctx, r.ext.map((v, i) => [X(i / N), Y(v)]), c.ink, 1.6, [5, 3]); line(ctx, r.out.map((v, i) => [X(i / N), Y(v)]), c.ok, 2.2);
      txt(ctx, tr("검정 점선 = 바깥 magnetic flux, 초록 = FLL 출력 (÷ V/Φ₀)", "black dashed = applied flux, green = FLL output (÷ V/Φ₀)"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 50, t: p.y + 10, w: p.w - 66, h: p.h - 44 };
      const { X, Y } = axes(ctx, c, box, [0, 2], [-1.2, 1.2], { xt: [0, 0.5, 1, 1.5, 2].map(v => [v, v + ""]), yt: [-1, 0, 1].map(v => [v, v + ""]), xlabel: tr("시간 (신호 주기)", "time (signal periods)"), ylabel: tr("열린 고리 V (상대)", "open-loop V (rel.)") });
      line(ctx, r.ext.map((v, i) => [X(i / N), Y(Math.sin(2 * Math.PI * v))]), c.muted, 1.4); }
  });
  function upd() { const r = sim(), me = Math.max(...r.err.slice(N / 4).map(Math.abs)), slip = Math.round(r.err[r.err.length - 1]);
    $("r7").textContent = `${tr("루프 gain", "loop gain")} ${r.g.toFixed(3)}: ${tr("최대 tracking 오차", "max tracking error")} ${me.toFixed(3)} Φ₀` + (Math.abs(slip) >= 1 || me > 0.5 ? tr(` · 잠금이 풀려 ${Math.abs(slip)} Φ₀ 미끄러짐`, ` · lock lost, slipped ${Math.abs(slip)} Φ₀`) : tr(" · 잠김", " · locked")) +
      `\n${tr("바깥 magnetic field amplitude", "applied field amplitude")} ${S.A.toFixed(2)} Φ₀ × ${BPHI} µT/Φ₀ = ${(S.A * BPHI).toFixed(2)} µT → ${tr("출력", "output")} ${(S.A * CAL).toFixed(2)} V (${CAL} V/Φ₀) · ${tr("보정", "calibration")} ${(BPHI / CAL).toFixed(3)} µT/V`; paint(f); }
  bindRange("i7a", "o7a", v => v.toFixed(2) + " Φ₀", v => { S.A = v; upd(); });
  bindRange("i7g", "o7g", v => (1.9 * 10 ** (v - 2)).toFixed(3), v => { S.v = v; upd(); });
  S.A = +$("i7a").value; S.v = +$("i7g").value; upd();
})();

/* ───────────── 8절: qubit으로 / §8 to qubits ───────────── */
(function () {
  const S = { li: 1.477, C: 80, lt: -1.82 };
  const EJ = Ic => PHI0 * Ic / (2 * Math.PI) / HP, EC = C => QE * QE / (2 * C * 1e-15) / HP;   // Hz
  const f01 = (Ic, C) => Math.sqrt(8 * EJ(Ic) * EC(C)) - EC(C);
  const f = fig("cv8", w => (w >= 640 ? 300 : 320), (ctx, w, h, c) => {
    const box = { l: 52, t: 24, w: w - 84, h: h - 62 }, ly = v => Math.log10(v);
    const { X, Y } = axes(ctx, c, box, [0, 5], [ly(0.1), ly(2000)], { xt: [[0, "1 nA"], [1, "10 nA"], [2, "100 nA"], [3, "1 µA"], [4, "10 µA"], [5, "100 µA"]], yt: [0.1, 1, 10, 100, 1000].map(v => [ly(v), v + ""]), xlabel: tr("junction I_c (log)", "junction I_c (log)"), ylabel: tr("qubit frequency f₀₁ (GHz, log)", "qubit frequency f₀₁ (GHz, log)") });
    const kT = KB * 10 ** S.lt / HP / 1e9;
    ctx.save(); ctx.fillStyle = c.fa; ctx.globalAlpha = 0.12; const yk = Y(Math.max(ly(0.1), Math.min(ly(2000), ly(kT)))); ctx.fillRect(box.l, yk, box.w, box.t + box.h - yk); ctx.restore();
    txt(ctx, `k_BT/h = ${kT < 1 ? (kT * 1e3).toFixed(0) + " MHz" : kT.toFixed(kT < 10 ? 1 : 0) + " GHz"}`, box.l + box.w - 4, Math.max(box.t + 12, yk - 4), { color: c.fa, size: 10.5, align: "right" });
    ctx.save(); ctx.fillStyle = c.okwash; ctx.fillRect(box.l, Y(ly(8)), box.w, Y(ly(4)) - Y(ly(8))); ctx.restore(); txt(ctx, tr("4–8 GHz qubit", "4–8 GHz qubits"), box.l + 6, Y(ly(8)) + 12, { color: c.ok, size: 10.5 });
    const m = []; for (let i = 0; i <= 250; i++) { const x = i / 50, Ic = 10 ** x * 1e-9, fv = f01(Ic, S.C) / 1e9; if (fv > 0.1) m.push([X(x), Y(ly(fv))]); } line(ctx, m, c.vio, 2.2);
    const xi = Math.log10(SQ.Icj * 1e3); dot(ctx, X(xi), Y(ly(f01(SQ.Icj * 1e-6, S.C) / 1e9)), 6, c.sig, c.ink); txt(ctx, tr("우리 SQUID junction", "our SQUID junction"), X(xi) + 4, Y(ly(f01(SQ.Icj * 1e-6, S.C) / 1e9)) + 20, { color: c.sig, size: 10.5, align: "right" });
    dot(ctx, X(S.li), Y(ly(Math.max(0.1, f01(10 ** S.li * 1e-9, S.C) / 1e9))), 6, c.vio, c.ink);
  });
  function upd() { const Ic = 10 ** S.li * 1e-9, ej = EJ(Ic), ec = EC(S.C), fq = f01(Ic, S.C), T = 10 ** S.lt, kT = KB * T / HP, pop = Math.exp(-fq / kT);
    $("r8").textContent = `I_c = ${Ic < 1e-6 ? (Ic * 1e9).toFixed(1) + " nA" : (Ic * 1e6).toFixed(2) + " µA"}: L_J = ${(PHI0 / (2 * Math.PI * Ic) * 1e9).toFixed(Ic < 1e-6 ? 2 : 5)} nH, E_J/h = ${(ej / 1e9).toFixed(2)} GHz, E_C/h = ${(ec / 1e9).toFixed(3)} GHz (E_J/E_C = ${(ej / ec).toFixed(0)}) → f₀₁ ≈ ${(fq / 1e9).toFixed(2)} GHz` +
      `\nT = ${T < 1 ? (T * 1e3).toFixed(0) + " mK" : T.toFixed(1) + " K"}: k_BT/h = ${(kT / 1e9).toFixed(2)} GHz → ${tr("|1⟩의 열 점유", "thermal population of |1⟩")} ≈ ${pop < 1e-4 ? pop.toExponential(1) : pop.toFixed(3)}` + (ej / ec < 20 ? tr(" · (E_J/E_C가 작아 transmon 근사가 약하다)", " · (E_J/E_C small: transmon formula is rough)") : ""); paint(f); }
  bindRange("i8i", "o8i", v => { const I = 10 ** v; return I < 1000 ? I.toFixed(I < 10 ? 1 : 0) + " nA" : (I / 1000).toFixed(I < 1e4 ? 2 : 1) + " µA"; }, v => { S.li = v; upd(); });
  bindRange("i8c", "o8c", v => v + " fF", v => { S.C = v; upd(); });
  bindRange("i8t", "o8t", v => { const T = 10 ** v; return T < 1 ? (T * 1e3).toFixed(0) + " mK" : T.toFixed(1) + " K"; }, v => { S.lt = v; upd(); });
  S.li = +$("i8i").value; S.C = +$("i8c").value; S.lt = +$("i8t").value; upd();
})();

/* ───────────── 11절: data 분석 / §11 data analysis ───────────── */
(function () {
  const num = id => { const v = $(id).value.trim(); return v === "" ? NaN : parseFloat(v); };
  function upd() {
    const out = [], v1 = num("a_v1"), t1 = num("a_t1"), v2 = num("a_v2"), t2 = num("a_t2"), v = num("a_v");
    if ([v1, t1, v2, t2, v].every(isFinite) && v2 !== v1) { const T = t1 + (v - v1) * (t2 - t1) / (v2 - v1); $("a_t").textContent = T.toFixed(1) + " K"; out.push(`A. T = ${t1} + (${v} − ${v1}) × ${((t2 - t1) / (v2 - v1)).toFixed(1)} K/V = ${T.toFixed(1)} K`); } else $("a_t").textContent = "–";
    const wd = num("b_w"), sl = num("b_s"); let Icj = NaN, IcRN = NaN;
    if ([wd, sl].every(isFinite)) { Icj = wd / 4; const RN = 2 * sl; IcRN = Icj * RN; const bl = 2 * 60e-12 * Icj * 1e-6 / PHI0;
      $("b_i").textContent = Icj.toFixed(2) + " µA"; $("b_r").textContent = RN.toFixed(2) + " Ω"; $("b_p").textContent = IcRN.toFixed(1) + " µV"; $("b_b").textContent = bl.toFixed(2);
      out.push(`B. I_c = ${wd}/4 = ${Icj.toFixed(2)} µA, R_N = 2 × ${sl} = ${RN.toFixed(2)} Ω, I_cR_N = ${IcRN.toFixed(1)} µV, β_L (3-1) = ${bl.toFixed(2)}`); }
    else ["b_i", "b_r", "b_p", "b_b"].forEach(id => { $(id).textContent = "–"; });
    const pd = num("c_p"), dv = num("c_v"), cf = num("c_f"), bp = num("c_b");
    if (isFinite(pd) && pd > 0) $("c_m").textContent = (PHI0 / (pd * 1e-6) * 1e12).toFixed(1) + " pH"; else $("c_m").textContent = "–";
    if (isFinite(dv) && dv > 0 && isFinite(IcRN)) { const r = 4 * IcRN / (Math.PI * dv), fac = 1 - 3.57 * Math.sqrt(KB * 77 * 60e-12) / PHI0; $("c_l").textContent = `${(r - 1).toFixed(2)}, ${(r * fac - 1).toFixed(2)}`; out.push(`C. β_L (3-2) = ${(r - 1).toFixed(2)}, (3-5) = ${(r * fac - 1).toFixed(2)} ${tr("(77 K, L = 60 pH)", "(77 K, L = 60 pH)")}`); } else $("c_l").textContent = "–";
    if ([cf, bp].every(isFinite) && cf > 0) { $("c_t").textContent = (bp / cf).toFixed(3) + " µT/V"; out.push(`   ${tr("FLL 보정", "FLL calibration")}: ${bp} / ${cf} = ${(bp / cf).toFixed(3)} µT/V`); } else $("c_t").textContent = "–";
    $("r11").textContent = out.join("\n");
  }
  document.querySelectorAll("#s11 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s11 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
