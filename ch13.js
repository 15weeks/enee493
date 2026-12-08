/* 13장 NV Diamond 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 13 NV Diamond figures (shared by both languages). Load after assets/qlfig.js */
"use strict";
const D13 = CH13_DATA, GM = D13.G, rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI, fmt = (v, d = 1) => v.toFixed(d);
const SC = Object.fromEntries(D13.scans.map(s => [s.k, s])), Z = SC.z.fit;
const S2 = Math.SQRT2, r23 = Math.sqrt(2 / 3);
/* NV 네 축: NV1 = z = [111] / four NV axes: NV1 = z = [111] (same as tools/ch13_data.py) */
const NAX = [[0, 0, 1], [2 * S2 / 3, 0, -1 / 3], [-S2 / 3, r23, -1 / 3], [-S2 / 3, -r23, -1 / 3]];
const NVCOL = c => [c.sig, c.fa, c.ok, c.vio];
/* 실대칭 3×3 eigenvalue (삼각 함수 방법) / eigenvalues of a real symmetric 3x3 (trigonometric method) */
function eig3(a) {
  const p1 = a[0][1] ** 2 + a[0][2] ** 2 + a[1][2] ** 2, q = (a[0][0] + a[1][1] + a[2][2]) / 3;
  if (p1 < 1e-12) return [a[0][0], a[1][1], a[2][2]].sort((x, y) => x - y);
  const p2 = (a[0][0] - q) ** 2 + (a[1][1] - q) ** 2 + (a[2][2] - q) ** 2 + 2 * p1, p = Math.sqrt(p2 / 6);
  const b = a.map((r, i) => r.map((v, j) => (v - (i === j ? q : 0)) / p));
  const det = b[0][0] * (b[1][1] * b[2][2] - b[1][2] * b[2][1]) - b[0][1] * (b[1][0] * b[2][2] - b[1][2] * b[2][0]) + b[0][2] * (b[1][0] * b[2][1] - b[1][1] * b[2][0]);
  const r = Math.max(-1, Math.min(1, det / 2)), ph = Math.acos(r) / 3;
  const e1 = q + 2 * p * Math.cos(ph), e3 = q + 2 * p * Math.cos(ph + 2 * Math.PI / 3);
  return [e3, 3 * q - e1 - e3, e1];
}
/* NV 하나: 축과 각 α인 B에서 두 전이 / one NV: the two transitions for B at angle α to its axis */
function nvPair(B, cosA, D = D13.D, E = D13.E) {
  const Bz = B * cosA, rr = GM * B * Math.sqrt(Math.max(0, 1 - cosA * cosA)) / S2;
  const ev = eig3([[D + GM * Bz, rr, E], [rr, 0, rr], [E, rr, D - GM * Bz]]);
  return [ev[1] - ev[0], ev[2] - ev[0]];
}
const bvec = (th, ph) => [Math.sin(rad(th)) * Math.cos(rad(ph)), Math.sin(rad(th)) * Math.sin(rad(ph)), Math.cos(rad(th))];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/* 네 방향의 선 [[f−, f+] × 4] / lines of the four orientations */
const nvLines = (B, th, ph, D, E) => { const b = bvec(th, ph); return NAX.map(n => nvPair(B, dot3(b, n), D, E)); };
const lor = (x, w) => 1 / (1 + (2 * x / w) ** 2);
/* 방향마다 깊이를 least squares로 / per-orientation depths by least squares */
function fitAmps(f, y, lines, w) {
  const L = lines.map(([a, b]) => f.map(x => lor(x - a, w) + lor(x - b, w))), g = y.map(v => 1 - v);
  const A = [0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => L[i].reduce((s, v, k) => s + v * L[j][k], 0) + (i === j ? 1e-6 : 0))), bb = L.map(r => r.reduce((s, v, k) => s + v * g[k], 0));
  for (let i = 0; i < 4; i++) for (let k = i + 1; k < 4; k++) { const m = A[k][i] / A[i][i]; for (let j = i; j < 4; j++) A[k][j] -= m * A[i][j]; bb[k] -= m * bb[i]; }
  const a = [0, 0, 0, 0]; for (let i = 3; i >= 0; i--) { let s = bb[i]; for (let j = i + 1; j < 4; j++) s -= A[i][j] * a[j]; a[i] = s / A[i][i]; }
  const ac = a.map(v => Math.max(0, v)), model = f.map((x, k) => 1 - ac.reduce((s, v, i) => s + v * L[i][k], 0));
  const gm = g.reduce((s, v) => s + v, 0) / g.length, ss = g.reduce((s, v) => s + (v - gm) ** 2, 0), rs = g.reduce((s, v, k) => s + (v - (1 - model[k])) ** 2, 0);
  return { a: ac, model, R2: 1 - rs / ss };
}
const scanXY = s => ({ f: s.y.map((_, i) => s.f0 + i * s.df), y: s.y });

/* ───────────── 2절: level과 전이 / §2 levels and transitions ───────────── */
(function () {
  const S = { a: 0, B: 1 };
  const f = fig("cv2", w => (stacked(w, 240, 2, 24) ? 580 : 300), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 240), cosA = Math.cos(rad(S.a));
    { const p = P[0], box = { l: p.x + 52, t: p.y + 24, w: p.w - 62, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [0, 6], [2680, 3060], { xt: [0, 1, 2, 3, 4, 5, 6].map(v => [v, v + ""]), yt: [2700, 2800, 2900, 3000].map(v => [v, v + ""]), xlabel: tr("magnetic field B (mT)", "field B (mT)"), ylabel: tr("전이 frequency (MHz)", "transition frequency (MHz)") });
      const lo = [], hi = [], llo = [], lhi = [];
      for (let i = 0; i <= 240; i++) { const B = i / 40, [a, b] = nvPair(B, cosA, 2870, 0); lo.push([X(B), Y(a)]); hi.push([X(B), Y(b)]); llo.push([X(B), Y(2870 - GM * B * cosA)]); lhi.push([X(B), Y(2870 + GM * B * cosA)]); }
      line(ctx, llo, c.muted, 1.3, [5, 4]); line(ctx, lhi, c.muted, 1.3, [5, 4]); line(ctx, lo, c.sig, 2.2); line(ctx, hi, c.fa, 2.2);
      const [a, b] = nvPair(S.B, cosA, 2870, 0); line(ctx, [[X(S.B), box.t], [X(S.B), box.t + box.h]], c.vio, 1.2, [4, 3]); dot(ctx, X(S.B), Y(a), 5, c.sig, c.ink); dot(ctx, X(S.B), Y(b), 5, c.fa, c.ink);
      txt(ctx, tr("실선 정확, 점선 D ± γB cos α", "solid exact, dashed D ± γB cos α"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
    { const p = P[1], x0 = p.x + 60, x1 = p.x + p.w - 30, Bz = S.B * cosA;
      const ev = eig3([[2870 + GM * Bz, GM * S.B * Math.sin(rad(S.a)) / S2, 0], [GM * S.B * Math.sin(rad(S.a)) / S2, 0, GM * S.B * Math.sin(rad(S.a)) / S2], [0, GM * S.B * Math.sin(rad(S.a)) / S2, 2870 - GM * Bz]]);
      const yb = p.y + p.h - 40, top = p.y + 40, Yh = e => top + (3060 - e) / 380 * (yb - 80 - top);
      txt(ctx, tr("level (B에서)", "levels at this B"), p.x + 4, p.y + 16, { color: c.ink, size: 11.5, w: "600" });
      line(ctx, [[x0, yb], [x1, yb]], c.ink, 3); txt(ctx, `${fmt(ev[0], 1)} MHz (≈ m=0)`, x0, yb + 16, { color: c.ink, size: 10.5, mono: true });
      [ev[1], ev[2]].forEach((e, i) => { line(ctx, [[x0, Yh(e)], [x1, Yh(e)]], i ? c.fa : c.sig, 3); txt(ctx, `${fmt(e - ev[0], 1)} MHz`, x1, Yh(e) - 5, { color: i ? c.fa : c.sig, size: 10.5, align: "right", mono: true }); });
      ctx.save(); ctx.strokeStyle = c.muted; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(x0 + 20, yb - 6); ctx.lineTo(x0 + 34, yb - 14); ctx.moveTo(x0 + 20, yb - 14); ctx.lineTo(x0 + 34, yb - 22); ctx.stroke(); ctx.restore();
      [[ev[1], c.sig], [ev[2], c.fa]].forEach(([e, col], i) => arrow(ctx, x0 + 110 + i * 40, yb - 2, x0 + 110 + i * 40, Yh(e) + 3, col, 1.8));
      txt(ctx, tr("축 끊김", "axis break"), x0 + 38, yb - 8, { color: c.muted, size: 9.5 }); }
  });
  function upd() { const [a, b] = nvPair(S.B, Math.cos(rad(S.a)), 2870, 0);
    $("r2").textContent = `α = ${S.a}°, B = ${fmt(S.B, 2)} mT: f₋ = ${fmt(a, 1)}, f₊ = ${fmt(b, 1)} MHz, Δf = ${fmt(b - a, 1)} MHz · ${tr("선형 규칙", "linear rule")} 2γB cos α = ${fmt(2 * GM * S.B * Math.cos(rad(S.a)), 1)} MHz · ${tr("가운데", "midpoint")} ${fmt((a + b) / 2, 1)} MHz (D = 2870, E = 0)`; paint(f); }
  bindRange("i2a", "o2a", v => v + "°", v => { S.a = v; upd(); });
  bindRange("i2b", "o2b", v => v.toFixed(2) + " mT", v => { S.B = v; upd(); });
  S.a = +$("i2a").value; S.B = +$("i2b").value; upd();
})();

/* ───────────── 3절: ODMR dip, 출력 넓어짐 / §3 ODMR dip, power broadening ───────────── */
(function () {
  const S = { s: 2, E: 2.5 }, s0 = 2, Cinf = Z.a * (1 + s0) / s0, w0 = Z.w / Math.sqrt(1 + s0), { f: F, y: Yd } = scanXY(SC.z);
  const f = fig("cv3", w => (w >= 640 ? 290 : 310), (ctx, w, h, c) => {
    const C = Cinf * S.s / (1 + S.s), W = w0 * Math.sqrt(1 + S.s), box = { l: 54, t: 24, w: w - 70, h: h - 62 };
    const { X, Y } = axes(ctx, c, box, [F[0], F[F.length - 1]], [0.94, 1.01], { xt: niceTicks(F[0], F[F.length - 1], 6, v => v.toFixed(0)), yt: [0.94, 0.96, 0.98, 1].map(v => [v, v.toFixed(2)]), xlabel: tr("microwave frequency (MHz)", "microwave frequency (MHz)"), ylabel: tr("빨간 빛 (기준선 = 1)", "red PL (baseline = 1)") });
    F.forEach((x, i) => dot(ctx, X(x), Y(Yd[i]), 1.8, c.sig));
    const m = []; for (let i = 0; i <= 400; i++) { const x = F[0] + i / 400 * (F[F.length - 1] - F[0]); m.push([X(x), Y(1 - C * (lor(x - (Z.D - S.E), W) + lor(x - (Z.D + S.E), W)))]); } line(ctx, m, c.fa, 2.2);
    txt(ctx, tr("점 = 0 A 실제 scan (2025-10-22), 빨강 = model", "dots = real 0 A scan (2025-10-22), red = model"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 });
  });
  function upd() { const C = Cinf * S.s / (1 + S.s), W = w0 * Math.sqrt(1 + S.s), dB = SC.z.noise * W / (1.299 * C) / GM * 1e3;
    $("r3").textContent = `s = ${S.s.toFixed(2)}: ${tr("깊이", "depth")} C = ${(100 * C).toFixed(2)}% ${tr("(선 하나)", "(per line)")}, ${tr("폭", "width")} w = ${W.toFixed(2)} MHz, ${tr("선", "lines")} ${fmt(Z.D - S.E, 1)} / ${fmt(Z.D + S.E, 1)} MHz · δB ≈ ${dB.toFixed(1)} µT ${tr("(점 하나)", "per point")} · ${tr("맞춤", "fit")}: C ${(100 * Z.a).toFixed(2)}%, w ${Z.w} MHz, E ${Z.E} MHz, R² ${Z.R2}`; paint(f); }
  bindRange("i3p", "o3p", v => "× " + (10 ** v).toFixed(2), v => { S.s = 10 ** v; upd(); });
  bindRange("i3e", "o3e", v => v.toFixed(1) + " MHz", v => { S.E = v; upd(); });
  S.s = 10 ** +$("i3p").value; S.E = +$("i3e").value; upd();
})();

/* ───────────── 4절: 커서로 Δf 측정하기 / §4 measure Δf with cursors ───────────── */
(function () {
  const S = { k: "a1", c: { a1: [2839.5, 2899.0], t2: [2828.5, 2912.5] } };
  let Xf = null, Xi = null;
  const f = fig("cv4", w => (w >= 640 ? 280 : 300), (ctx, w, h, c) => {
    const { f: F, y } = scanXY(SC[S.k]), ymin = Math.min(...y), box = { l: 54, t: 30, w: w - 70, h: h - 68 };
    const { X, Y } = axes(ctx, c, box, [F[0], F[F.length - 1]], [ymin - 0.002, 1.004], { xt: niceTicks(F[0], F[F.length - 1], 6, v => v.toFixed(0)), yt: niceTicks(ymin - 0.002, 1.004, 4, v => v.toFixed(3)), xlabel: tr("microwave frequency (MHz)", "microwave frequency (MHz)"), ylabel: tr("빨간 빛", "red PL") });
    Xf = X; Xi = px => F[0] + (px - box.l) / box.w * (F[F.length - 1] - F[0]);
    line(ctx, F.map((x, i) => [X(x), Y(y[i])]), c.sig, 1.4);
    const [a, b] = S.c[S.k];
    [a, b].forEach((v, i) => { line(ctx, [[X(v), box.t - 6], [X(v), box.t + box.h]], c.fa, 2); ctx.fillStyle = c.fa; ctx.fillRect(X(v) - 6, box.t - 14, 12, 10); txt(ctx, i ? "f₊" : "f₋", X(v), box.t - 18, { color: c.fa, size: 11, align: "center", w: "700" }); });
    arrow(ctx, X(a), box.t + box.h * 0.5, X(b), box.t + box.h * 0.5, c.vio, 1.4);
  });
  dragOn(f, (x) => { if (!Xf) return null; const [a, b] = S.c[S.k]; const da = Math.abs(x - Xf(a)), db = Math.abs(x - Xf(b)); return Math.min(da, db) < 24 ? (da < db ? 0 : 1) : null; },
    (i, x) => { const s = SC[S.k], lo = s.f0, hi = s.f0 + (s.y.length - 1) * s.df; S.c[S.k][i] = Math.max(lo, Math.min(hi, Math.round(Xi(x) * 2) / 2)); upd(); });
  function upd() { const [a, b] = S.c[S.k], d = Math.abs(b - a);
    $("r4").textContent = `f₋ = ${fmt(Math.min(a, b), 1)}, f₊ = ${fmt(Math.max(a, b), 1)} MHz → Δf = ${fmt(d, 1)} MHz → B∥ = Δf / 2γ = ${(d / (2 * GM)).toFixed(3)} mT · ${tr("가운데", "midpoint")} ${fmt((a + b) / 2, 1)} MHz`; paint(f); }
  bindSeg("g4", v => { S.k = v; upd(); });
  upd();
})();

/* ───────────── 5절: 네 방향 / §5 four orientations ───────────── */
(function () {
  const S = { B: 1, th: 0, ph: 0 };
  const PRE = { ax: [0, 0], tr: [90, 0], c: [54.74, 45] };
  const f = fig("cv5", w => (stacked(w, 230, 2, 24) ? 600 : 300), (ctx, w, h, c) => {
    const side = !stacked(w, 230, 2, 24), P = side ? [{ x: 0, y: 0, w: Math.min(260, w * 0.34), h }, { x: Math.min(260, w * 0.34) + 24, y: 0, w: w - Math.min(260, w * 0.34) - 24, h }] : panels(w, h, 2, 24, 230), col = NVCOL(c);
    { const p = P[0], cx = p.x + p.w / 2, cy = p.y + p.h / 2 + 6, R = Math.min(p.w, p.h) * 0.36, az = rad(30), el = rad(18);
      const pr = v => { const X = v[0] * Math.cos(az) - v[1] * Math.sin(az), Yp = v[0] * Math.sin(az) + v[1] * Math.cos(az); return [cx + R * X, cy - R * (v[2] * Math.cos(el) - Yp * Math.sin(el))]; };
      ctx.strokeStyle = c.line; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.stroke();
      NAX.forEach((n, i) => { const [x, y] = pr(n), [x2, y2] = pr(n.map(v => -v)); line(ctx, [[x2, y2], [x, y]], col[i], 2.4); txt(ctx, "NV" + (i + 1), x + 4, y - 4, { color: col[i], size: 11, w: "700" }); });
      const b = bvec(S.th, S.ph), [bx, by] = pr(b); arrow(ctx, cx, cy, cx + (bx - cx) * 1.15, cy + (by - cy) * 1.15, c.ink, 2.6); txt(ctx, "B", cx + (bx - cx) * 1.22, cy + (by - cy) * 1.22, { color: c.ink, size: 13, w: "700" });
      txt(ctx, tr("NV1 = beam 축 [111]", "NV1 = beam axis [111]"), p.x + 4, p.y + 14, { color: c.muted, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 46, t: p.y + 24, w: p.w - 56, h: p.h - 64 }, L = nvLines(S.B, S.th, S.ph);
      const { X, Y } = axes(ctx, c, box, [2700, 3040], [0, 1.1], { xt: [2700, 2750, 2800, 2850, 2900, 2950, 3000].map(v => [v, v + ""]), yt: [], xlabel: tr("microwave frequency (MHz)", "microwave frequency (MHz)"), ylabel: tr("dip 깊이 (model)", "dip depth (model)") });
      const m = []; for (let i = 0; i <= 680; i++) { const x = 2700 + i / 2; m.push([X(x), Y(0.25 * L.reduce((s, [a, b]) => s + lor(x - a, 6) + lor(x - b, 6), 0))]); }
      L.forEach(([a, b], i) => [a, b].forEach(v => line(ctx, [[X(v), Y(0)], [X(v), Y(0.95 - 0.08 * i)]], col[i], 2)));
      line(ctx, m, c.ink, 1.6); txt(ctx, tr("막대 = NV 방향별 선, 검정 = 합 (w = 6 MHz)", "bars = lines per orientation, black = sum (w = 6 MHz)"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
  });
  function upd() { const b = bvec(S.th, S.ph), L = nvLines(S.B, S.th, S.ph);
    $("r5").textContent = NAX.map((n, i) => `NV${i + 1}: cos = ${dot3(b, n).toFixed(3)} (${fmt(deg(Math.acos(Math.min(1, Math.abs(dot3(b, n))))), 1)}°) → ${fmt(L[i][0], 1)} / ${fmt(L[i][1], 1)}`).join("\n"); paint(f); }
  const sb = bindRange("i5b", "o5b", v => v.toFixed(2) + " mT", v => { S.B = v; upd(); }), st = bindRange("i5t", "o5t", v => v + "°", v => { S.th = v; upd(); }), sp = bindRange("i5p", "o5p", v => v + "°", v => { S.ph = v; upd(); });
  bindSeg("g5", v => { [S.th, S.ph] = PRE[v]; st.value = S.th; sp.value = S.ph; $("o5t").textContent = S.th + "°"; $("o5p").textContent = S.ph + "°"; upd(); });
  S.B = +sb.value; S.th = +st.value; S.ph = +sp.value; upd();
})();

/* ───────────── 6절: 실제 scan 맞추기 / §6 fit the real scans ───────────── */
(function () {
  const S = { k: "a1", B: 1.11, th: 9.5, ph: 35.5, w: 5 };
  let res = null;
  const f = fig("cv6", w => (w >= 640 ? 320 : 340), (ctx, w, h, c) => {
    const { f: F, y } = scanXY(SC[S.k]), L = nvLines(S.B, S.th, S.ph), col = NVCOL(c);
    if (!res) calc();
    const ymin = Math.min(...y, ...res.model), box = { l: 54, t: 24, w: w - 70, h: h - 62 };
    const { X, Y } = axes(ctx, c, box, [F[0], F[F.length - 1]], [ymin - 0.001, 1.004], { xt: niceTicks(F[0], F[F.length - 1], 6, v => v.toFixed(0)), yt: niceTicks(ymin - 0.001, 1.004, 4, v => v.toFixed(3)), xlabel: tr("microwave frequency (MHz)", "microwave frequency (MHz)"), ylabel: tr("빨간 빛 (기준선 = 1)", "red PL (baseline = 1)") });
    F.forEach((x, i) => dot(ctx, X(x), Y(y[i]), 1.5, c.sig));
    line(ctx, F.map((x, i) => [X(x), Y(res.model[i])]), c.fa, 2);
    L.forEach(([a, b], i) => [a, b].forEach(v => { if (v >= F[0] && v <= F[F.length - 1]) line(ctx, [[X(v), Y(1.004)], [X(v), Y(1.004) + 12]], col[i], 3); }));
    txt(ctx, tr("점 = 실제, 빨강 = model, 위 눈금 = NV1–4의 선", "dots = data, red = model, top ticks = lines of NV1–4"), box.l + 6, box.t + 24, { color: c.muted, size: 10.5 });
  });
  // 맞춤은 그림과 따로 계산한다 (canvas가 숨어 있어도 읽기 값이 나오게) / compute the fit apart from drawing (works when the canvas is hidden)
  function calc() { const { f: F, y } = scanXY(SC[S.k]); res = fitAmps(F, y, nvLines(S.B, S.th, S.ph), S.w); }
  function upd() { calc(); paint(f); const s = SC[S.k], ft = s.fit, b = bvec(S.th, S.ph), ang = NAX.map(n => deg(Math.acos(Math.min(1, Math.abs(dot3(b, n)))))).sort((x, y) => x - y);
    $("r6").textContent = `${tr(s.lab.replace("axial", "axial").replace("transverse", "transverse"), s.lab)}: |B| = ${S.B.toFixed(2)} mT, θ ${S.th}°, φ ${S.ph}°, w ${S.w} MHz → R² = ${res.R2.toFixed(3)} · ${tr("NV 축과의 각", "angles to the NV axes")} ${ang.map(v => v.toFixed(0) + "°").join(", ")} · ${tr("깊이", "depths")} ${res.a.map(v => (100 * v).toFixed(2) + "%").join(", ")}` +
      `\n${tr("프로그램의 최적 맞춤", "program's best fit")}: |B| ${ft.B.toFixed(2)} mT (${(ft.B / s.I).toFixed(2)} mT/A), R² ${ft.R2}${ft.fixed ? tr(" (방향은 0.25 A와 같게 고정)", " (direction fixed to the 0.25 A fit)") : ""}`; }
  const sl = { b: bindRange("i6b", "o6b", v => v.toFixed(2) + " mT", v => { S.B = v; upd(); }), t: bindRange("i6t", "o6t", v => v + "°", v => { S.th = v; upd(); }),
    p: bindRange("i6p", "o6p", v => v + "°", v => { S.ph = v; upd(); }), w: bindRange("i6w", "o6w", v => v + " MHz", v => { S.w = v; upd(); }) };
  function best() { const ft = SC[S.k].fit; S.B = ft.B; S.th = ft.th; S.ph = ft.ph; S.w = ft.w;
    [["b", S.B, v => v.toFixed(2) + " mT"], ["t", S.th, v => v + "°"], ["p", S.ph, v => v + "°"], ["w", S.w, v => v + " MHz"]].forEach(([k, v, fm]) => { sl[k].value = v; $("o6" + k).textContent = fm(+sl[k].value); }); upd(); }
  bindSeg("g6", v => { S.k = v; best(); });
  $("b6fit").addEventListener("click", best);
  best();
})();

/* ───────────── 7절: coil 공식과 맞춤 / §7 coil formula vs fits ───────────── */
(function () {
  const S = { r: 13.75 }, mu0 = 4e-7 * Math.PI;
  const sol = (turns, a, len, r) => { const n = turns / len, l = len / 2; return mu0 * n / 2 * ((r + l) / Math.hypot(r + l, a) - (r - l) / Math.hypot(r - l, a)) * 1e3; };   // mT/A
  const one = r => sol(150, 8e-3, 15e-3, r * 1e-3);
  const pts = co => D13.scans.filter(s => s.coil === co).map(s => [s.I, s.fit.B]);
  const slope = P => P.reduce((s, [i, b]) => s + i * b, 0) / P.reduce((s, [i]) => s + i * i, 0);
  const rFor = target => { let lo = 6, hi = 60; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (2 * one(m) > target) lo = m; else hi = m; } return (lo + hi) / 2; };
  const f = fig("cv7", w => (stacked(w, 240, 2, 24) ? 580 : 300), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 240), ax = pts("axial"), tv = pts("transverse"), ka = slope(ax), kt = slope(tv);
    { const p = P[0], box = { l: p.x + 44, t: p.y + 24, w: p.w - 54, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [0, 1.6], [0, 7], { xt: [0, 0.5, 1, 1.5].map(v => [v, v + ""]), yt: [0, 1, 2, 3, 4, 5, 6, 7].map(v => [v, v + ""]), xlabel: tr("coil 전류 (A)", "coil current (A)"), ylabel: "|B| (mT)" });
      [[D13.coil.ax2, c.sig, null, "4.31", 8, 4], [D13.coil.ax1, c.sig, [5, 4], "4.68", -26, -4], [D13.coil.tr2, c.fa, [5, 4], "4.02", 8, 14], [D13.coil.tr1, c.fa, [2, 3], "2.01", -2, -4]].forEach(([k, col, ds, lab, dx, dy]) => { const xe = Math.min(1.6, 6.8 / k); line(ctx, [[X(0), Y(0)], [X(xe), Y(k * xe)]], col, 1.4, ds); txt(ctx, lab, Math.min(X(xe) + dx, box.l + box.w + 4), Y(k * xe) + dy, { color: col, size: 10, align: "right" }); });
      ax.forEach(([i, b]) => dot(ctx, X(i), Y(b), 5.5, c.sig, c.ink)); tv.forEach(([i, b]) => dot(ctx, X(i), Y(b), 5.5, c.fa, c.ink));
      txt(ctx, tr(`파랑 axial (맞춤 ${ka.toFixed(2)} mT/A)`, `blue axial (fit ${ka.toFixed(2)} mT/A)`), box.l + 6, box.t + 12, { color: c.sig, size: 10 }); txt(ctx, tr(`빨강 transverse (맞춤 ${kt.toFixed(2)})`, `red transverse (fit ${kt.toFixed(2)})`), box.l + 6, box.t + 26, { color: c.fa, size: 10 }); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 24, w: p.w - 54, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [6, 30], [0, 14], { xt: [6, 10, 15, 20, 25, 30].map(v => [v, v + ""]), yt: [0, 2, 4, 6, 8, 10, 12, 14].map(v => [v, v + ""]), xlabel: tr("coil 중심 – diamond 거리 r (mm)", "coil centre to diamond r (mm)"), ylabel: tr("transverse B / A (mT/A)", "transverse B per A (mT/A)") });
      const a = [], b = []; for (let i = 0; i <= 240; i++) { const r = 6 + i / 10; a.push([X(r), Y(one(r))]); b.push([X(r), Y(2 * one(r))]); }
      line(ctx, b, c.fa, 2.2); line(ctx, a, c.fa, 1.6, [5, 4]);
      line(ctx, [[box.l, Y(kt)], [box.l + box.w, Y(kt)]], c.ok, 1.4, [4, 3]); txt(ctx, tr(`맞춤 ${kt.toFixed(2)} mT/A`, `fit ${kt.toFixed(2)} mT/A`), box.l + box.w - 4, Y(kt) - 5, { color: c.ok, size: 10, align: "right" });
      line(ctx, [[X(S.r), box.t], [X(S.r), box.t + box.h]], c.vio, 1.2, [4, 3]); dot(ctx, X(S.r), Y(2 * one(S.r)), 5, c.fa, c.ink); dot(ctx, X(S.r), Y(one(S.r)), 4, c.bg, c.fa);
      txt(ctx, tr("실선 두 coil, 점선 한 coil", "solid pair, dashed one coil"), box.l + box.w - 4, box.t + 10, { color: c.muted, size: 10.5, align: "right" }); }
  });
  function upd() { const kt = slope(pts("transverse"));
    $("r7").textContent = `r = ${S.r} mm: ${tr("한 coil", "one coil")} ${one(S.r).toFixed(2)}, ${tr("두 coil", "pair")} ${(2 * one(S.r)).toFixed(2)} mT/A · ${tr("두 coil이 맞춤", "the pair gives the fitted")} ${kt.toFixed(2)} mT/A ${tr("이 되려면", "at")} r ≈ ${rFor(kt).toFixed(1)} mm · axial: ${tr("맞춤", "fit")} ${slope(pts("axial")).toFixed(2)} vs ${D13.coil.ax2.toFixed(2)} (92 turns) / ${D13.coil.ax1.toFixed(2)} (100 turns) mT/A`; paint(f); }
  bindRange("i7r", "o7r", v => v + " mm", v => { S.r = v; upd(); });
  S.r = +$("i7r").value; upd();
})();

/* ───────────── 8절: hyperfine과 감도 / §8 hyperfine and sensitivity ───────────── */
(function () {
  const S = { w: 4 }, HF = 2.16;
  const f = fig("cv8", w => (stacked(w, 240, 2, 24) ? 560 : 290), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 240);
    { const p = P[0], box = { l: p.x + 44, t: p.y + 24, w: p.w - 54, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [-10, 10], [0, 1.05], { xt: [-10, -5, -2.16, 0, 2.16, 5, 10].map(v => [v, v === 2.16 || v === -2.16 ? (v > 0 ? "+2.16" : "−2.16") : v + ""]), yt: [], xlabel: tr("선 중심에서 떨어진 frequency (MHz)", "offset from the line centre (MHz)"), ylabel: tr("dip (모형)", "dip (model)") });
      const s = []; let mx = 0; for (let i = 0; i <= 400; i++) { const x = -10 + i / 20, v = [-HF, 0, HF].reduce((t, c0) => t + lor(x - c0, S.w), 0); mx = Math.max(mx, v); s.push([x, v]); }
      [-HF, 0, HF].forEach(c0 => { const q = []; for (let i = 0; i <= 400; i++) { const x = -10 + i / 20; q.push([X(x), Y(lor(x - c0, S.w) / mx)]); } line(ctx, q, c.muted, 1.1, [3, 3]); });
      line(ctx, s.map(([x, v]) => [X(x), Y(v / mx)]), c.fa, 2.4);
      txt(ctx, tr("¹⁴N: m_I = −1, 0, +1 세 선", "¹⁴N: three lines m_I = −1, 0, +1"), box.l + 4, box.t + 10, { color: c.muted, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 50, t: p.y + 24, w: p.w - 70, h: p.h - 64 };
      if (D13.hs) { const F = D13.hs.y.map((_, i) => D13.hs.f0 + i * D13.hs.df), y = D13.hs.y, ymin = Math.min(...y);
        const { X, Y } = axes(ctx, c, box, [F[0], F[F.length - 1]], [ymin - 0.001, 1.004], { xt: [2700, 2800, 2900, 3000].map(v => [v, v + ""]), yt: niceTicks(ymin - 0.001, 1.004, 4, v => v.toFixed(3)), xlabel: tr("frequency (MHz)", "frequency (MHz)"), ylabel: tr("PL (95% 값 = 1)", "PL (95th pct = 1)") });
        line(ctx, F.map((x, i) => [X(x), Y(y[i])]), c.sig, 1.4); txt(ctx, tr("2026-08-14 자동 sweep, 1 MHz 간격", "2026-08-14 automated sweep, 1 MHz steps"), box.l + box.w, box.t - 8, { color: c.muted, size: 10, align: "right" }); } }
  });
  function upd() { const sig = SC.z.noise, C = Z.a, dB = sig * S.w / (1.299 * C) / GM * 1e3;
    const xs = []; for (let i = 0; i <= 2000; i++) xs.push(i / 2000 * HF); const sv = xs.map(x => [-HF, 0, HF].reduce((t, c0) => t + lor(x - c0, S.w), 0)), vis = Math.min(...sv) < Math.min(sv[0], sv[sv.length - 1]) - 1e-9;
    $("r8").textContent = `w = ${S.w.toFixed(1)} MHz: ${vis ? tr("세 선이 보인다", "three lines visible") : tr("한 덩어리로 보인다", "blended into one dip")} · δB ≈ σw / (1.3γC) = ${dB.toFixed(1)} µT ${tr("(σ = 0.059%, C = 2.1%로)", "(with σ = 0.059%, C = 2.1%)")}`; paint(f); }
  bindRange("i8w", "o8w", v => v.toFixed(1) + " MHz", v => { S.w = v; upd(); });
  S.w = +$("i8w").value; upd();
})();

/* ───────────── 11절: data 분석 / §11 data analysis ───────────── */
(function () {
  const num = id => { const v = $(id).value.trim(); return v === "" ? NaN : parseFloat(v); }, mu0 = 4e-7 * Math.PI;
  function upd() {
    const out = [], lo = num("a_l"), hi = num("a_h");
    if ([lo, hi].every(isFinite)) { const d = Math.abs(hi - lo); $("a_m").textContent = ((lo + hi) / 2).toFixed(2) + " MHz"; $("a_d").textContent = d.toFixed(2) + " MHz"; $("a_b").textContent = (d / (2 * GM)).toFixed(3) + " mT"; out.push(`A. B∥ = ${d.toFixed(2)} / (2 × 28.024) = ${(d / (2 * GM)).toFixed(3)} mT = ${(10 * d / (2 * GM)).toFixed(2)} G`); }
    else ["a_m", "a_d", "a_b"].forEach(id => { $(id).textContent = "–"; });
    const n = num("b_n"), a = num("b_a") * 1e-3, len = num("b_l") * 1e-3, r = num("b_r") * 1e-3, I = num("b_i");
    if ([n, a, len, r, I].every(isFinite) && len > 0 && a > 0) { const l = len / 2, B = mu0 * (n / len) * I / 2 * ((r + l) / Math.hypot(r + l, a) - (r - l) / Math.hypot(r - l, a)) * 1e3;
      $("b_b").textContent = B.toFixed(3) + " mT"; out.push(`B. ${tr("한 coil", "one coil")}: ${B.toFixed(3)} mT at ${I} A (${(B / I).toFixed(3)} mT/A) → ${tr("맞춤과 비교", "compare with your fitted |B|")}`); }
    else $("b_b").textContent = "–";
    const C = num("c_c") / 100, w = num("c_w"), s = num("c_s") / 100;
    if ([C, w, s].every(isFinite) && C > 0) { const df = s * w / (1.299 * C); $("c_f").textContent = (df * 1e3).toFixed(0) + " kHz"; $("c_b").textContent = (df / GM * 1e3).toFixed(2) + " µT"; out.push(`C. δf = σw/(1.3C) = ${(df * 1e3).toFixed(0)} kHz → δB = ${(df / GM * 1e3).toFixed(2)} µT ${tr("(점 하나)", "per point")}`); }
    else ["c_f", "c_b"].forEach(id => { $(id).textContent = "–"; });
    $("r11").textContent = out.join("\n");
  }
  document.querySelectorAll("#s11 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s11 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
