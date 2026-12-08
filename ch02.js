/* 2장 Michelson - I 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 2 Michelson - I figures (shared by both languages). Load after assets/qlfig.js */
"use strict";
const LAM = 532e-9;

/* ───────────── 1절: Michelson 장난감 / §1 Michelson toy ───────────── */
(function () {
  const S = { dl: 0, t: 0 };
  const f = fig("cv1", w => (w >= 640 ? 300 : 520), (ctx, w, h, c) => {
    const wide = w >= 640;
    const A = wide ? { x: 0, y: 0, w: w * 0.5, h } : { x: 0, y: 0, w, h: 280 };
    const B = wide ? { x: w * 0.5 + 14, y: 0, w: w * 0.5 - 14, h } : { x: 0, y: 292, w, h: h - 292 };
    const d = 4 * Math.PI * S.dl * 1e-9 / LAM, Iout = 0.5 * (1 + Math.cos(d)), Iback = 1 - Iout;
    // 배치도 / layout
    const cx = A.x + A.w * 0.5, cy = A.y + A.h * 0.45, arm = Math.min(A.w * 0.32, 120), g = wlColor(532);
    const m2x = cx + arm + Math.min(30, S.dl / 800 * 30);
    ctx.save(); ctx.fillStyle = c.ink; ctx.fillRect(A.x + 8, cy - 9, 40, 18); ctx.restore();
    txt(ctx, "laser", A.x + 28, cy + 4, { color: c.bg, size: 10, align: "center", w: "700" });
    line(ctx, [[A.x + 48, cy], [cx, cy]], g, 3);
    line(ctx, [[cx, cy], [cx, cy - arm]], g, 3);
    line(ctx, [[cx, cy], [m2x, cy]], g, 3);
    ctx.save(); ctx.globalAlpha = 0.25 + 0.75 * Iout; line(ctx, [[cx, cy], [cx, A.y + A.h - 34]], g, 3 + 5 * Iout); ctx.restore();
    ctx.save(); ctx.strokeStyle = c.sig; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 14, cy + 14); ctx.lineTo(cx + 14, cy - 14); ctx.stroke(); ctx.restore();
    txt(ctx, "BS", cx - 20, cy + 26, { color: c.sig, size: 11, w: "700" });
    ctx.save(); ctx.fillStyle = c.muted; ctx.fillRect(cx - 16, cy - arm - 8, 32, 6); ctx.fillRect(m2x + 2, cy - 16, 6, 32); ctx.restore();
    txt(ctx, tr("거울 1", "mirror 1"), cx + 22, cy - arm - 2, { color: c.muted, size: 11 });
    txt(ctx, tr("거울 2 (움직임)", "mirror 2 (moves)"), m2x + 12, cy - 20, { color: c.miss, size: 11, w: "600" });
    arrow(ctx, m2x + 4, cy + 26, m2x + 26, cy + 26, c.miss, 1.6);
    const gl = ctx.createRadialGradient(cx, A.y + A.h - 22, 0, cx, A.y + A.h - 22, 22);
    gl.addColorStop(0, wlColor(532, 0.1 + 0.9 * Iout)); gl.addColorStop(1, wlColor(532, 0));
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cx, A.y + A.h - 22, 22, 0, 7); ctx.fill();
    txt(ctx, tr("출력 (detector)", "output (detector)"), cx + 28, A.y + A.h - 18, { color: c.ink, size: 11, w: "600" });
    txt(ctx, tr("다른 출력 → laser 쪽으로 ", "other output → back to the laser ") + (Iback * 100).toFixed(0) + "%", A.x + 8, cy - 18, { color: c.muted, size: 10.5 });
    // 두 파동과 합 / two waves and their sum
    const bx = { l: B.x + 8, t: B.y + 22, w: B.w - 16, h: (B.h - 80) / 2 };
    txt(ctx, tr("출력에서 만나는 두 파동", "The two waves meeting at the output"), bx.l, B.y + 12, { color: c.ink, w: "600", size: 12 });
    const yA = bx.t + bx.h * 0.5, amp = bx.h * 0.22;
    const w1 = [], w2 = [], ws = [];
    for (let i = 0; i <= 200; i++) {
      const x = i / 200 * 4 * Math.PI, X = bx.l + i / 200 * bx.w, ph = x - S.t * 4;
      w1.push([X, yA - amp * Math.cos(ph)]); w2.push([X, yA - amp * Math.cos(ph + d)]);
      ws.push([X, bx.t + bx.h * 1.45 - amp * 0.5 * (Math.cos(ph) + Math.cos(ph + d))]);
    }
    line(ctx, w1, c.sig, 1.6); line(ctx, w2, c.miss, 1.6, [5, 3]); line(ctx, ws, c.ok, 2.4);
    txt(ctx, tr("팔 1", "arm 1"), bx.l, yA - amp - 6, { color: c.sig, size: 10.5 }); txt(ctx, tr("팔 2", "arm 2"), bx.l + 40, yA - amp - 6, { color: c.miss, size: 10.5 });
    txt(ctx, tr("합 (밝기 = 합의 amplitude²)", "sum (brightness = amplitude²)"), bx.l, bx.t + bx.h * 1.45 - amp - 8, { color: c.ok, size: 10.5 });
    // 출력 대 ΔL / output versus ΔL
    const pb = { l: B.x + 40, t: B.y + B.h - 52, w: B.w - 56, h: 34 };
    const pts = []; for (let i = 0; i <= 200; i++) { const L = i / 200 * 800; pts.push([pb.l + L / 800 * pb.w, pb.t + pb.h - 0.5 * (1 + Math.cos(4 * Math.PI * L * 1e-9 / LAM)) * pb.h]); }
    line(ctx, [[pb.l, pb.t + pb.h], [pb.l + pb.w, pb.t + pb.h]], c.line, 1);
    line(ctx, pts, c.ok, 1.6); dot(ctx, pb.l + S.dl / 800 * pb.w, pb.t + pb.h - Iout * pb.h, 4.5, c.miss, c.ink);
    txt(ctx, tr("출력", "out"), B.x + 4, pb.t + 12, { color: c.muted, size: 10.5 }); txt(ctx, "ΔL 0 → 800 nm", pb.l + pb.w, pb.t + pb.h + 13, { color: c.muted, size: 10, align: "right", mono: true });
  });
  const an = animate(f, dt => { S.t += dt; });
  function upd() {
    const d = 4 * Math.PI * S.dl * 1e-9 / LAM, Iout = 0.5 * (1 + Math.cos(d));
    $("r1").textContent = `ΔL = ${S.dl.toFixed(0)} nm → ${tr("경로 차", "path difference")} 2ΔL = ${(2 * S.dl).toFixed(0)} nm = ${(2 * S.dl / 532).toFixed(3)} λ → ${tr("phase difference", "phase difference")} δ = ${(d / Math.PI).toFixed(2)}π\n` +
      `${tr("출력", "output")} = ½(1 + cos δ) = ${(Iout * 100).toFixed(0)}% · ${tr("laser 쪽", "back to laser")} = ${(100 - Iout * 100).toFixed(0)}% · ${tr("합", "sum")} = 100%`;
    paint(f); an.kick();
  }
  bindRange("i1dl", "o1dl", v => v.toFixed(0) + " nm", v => { S.dl = v; upd(); });
  S.dl = +$("i1dl").value; upd();
})();

/* ───────────── 2절: 두 파동의 interference / §2 two-wave interference ───────────── */
(function () {
  const S = { ph: 0, r: 1 };
  const I = ph => 1 + S.r + 2 * Math.sqrt(S.r) * Math.cos(ph);
  const f = fig("cv2", w => (w >= 640 ? 260 : 400), (ctx, w, h, c) => {
    const wide = w >= 640, ph = S.ph * Math.PI / 180, a2 = Math.sqrt(S.r);
    const A = wide ? { x: 0, y: 0, w: w * 0.55, h } : { x: 0, y: 0, w, h: 190 };
    const B = wide ? { x: w * 0.55 + 14, y: 0, w: w * 0.45 - 14, h } : { x: 0, y: 202, w, h: h - 202 };
    const box = { l: A.x + 30, t: A.y + 22, w: A.w - 40, h: A.h - 50 };
    const { X, Y } = axes(ctx, c, box, [0, 4 * Math.PI], [-2.1, 2.1], { yt: [-2, -1, 0, 1, 2], xt: [[0, "0"], [2 * Math.PI, "λ"], [4 * Math.PI, "2λ"]], ylabel: tr("electric field E", "field E") });
    const p1 = [], p2 = [], ps = [];
    for (let i = 0; i <= 240; i++) { const x = i / 240 * 4 * Math.PI; p1.push([X(x), Y(Math.cos(x))]); p2.push([X(x), Y(a2 * Math.cos(x + ph))]); ps.push([X(x), Y(Math.cos(x) + a2 * Math.cos(x + ph))]); }
    line(ctx, p1, c.sig, 1.5); line(ctx, p2, c.miss, 1.5, [5, 3]); line(ctx, ps, c.ok, 2.6);
    txt(ctx, "E₁", X(0.3), Y(1) - 6, { color: c.sig, size: 11, w: "700" }); txt(ctx, "E₂", X(1.3), Y(a2 * Math.cos(1 + ph)) - 6, { color: c.miss, size: 11, w: "700" }); txt(ctx, "E₁ + E₂", X(4 * Math.PI) - 4, A.y + 14, { color: c.ok, size: 11, w: "700", align: "right" });
    const bb = { l: B.x + 36, t: B.y + 22, w: B.w - 46, h: B.h - 50 };
    const R = axes(ctx, c, bb, [0, 360], [0, 4.2], { xt: [0, 90, 180, 270, 360].map(v => [v, v + "°"]), yt: [0, 1, 2, 3, 4], xlabel: tr("phase difference φ", "phase difference φ"), ylabel: tr("세기 I", "intensity I") });
    const pi = []; for (let i = 0; i <= 180; i++) { const a = i * 2; pi.push([R.X(a), R.Y(I(a * Math.PI / 180))]); }
    line(ctx, pi, c.ok, 2.2);
    line(ctx, [[bb.l, R.Y(I(0))], [bb.l + bb.w, R.Y(I(0))]], c.line, 1, [3, 3]); line(ctx, [[bb.l, R.Y(I(Math.PI))], [bb.l + bb.w, R.Y(I(Math.PI))]], c.line, 1, [3, 3]);
    dot(ctx, R.X(S.ph), R.Y(I(ph)), 6, c.miss, c.ink);
  });
  function upd() {
    const ph = S.ph * Math.PI / 180, mx = I(0), mn = I(Math.PI), V = (mx - mn) / (mx + mn);
    $("r2").textContent = `I₂/I₁ = ${S.r.toFixed(2)}, φ = ${S.ph.toFixed(0)}° → I = I₁ + I₂ + 2√(I₁I₂) cos φ = ${I(ph).toFixed(2)} (I₁ = 1)\n` +
      `I_max = ${mx.toFixed(2)}, I_min = ${mn.toFixed(2)} → visibility V = ${V.toFixed(3)} = 2√(I₁I₂)/(I₁ + I₂)`;
    paint(f);
  }
  bindRange("i2ph", "o2ph", v => v.toFixed(0) + "°", v => { S.ph = v; upd(); });
  bindRange("i2r", "o2r", v => v.toFixed(2), v => { S.r = v; upd(); });
  S.ph = +$("i2ph").value; S.r = +$("i2r").value; upd();
})();

/* ───────────── 3절: beam splitter phasor / §3 beam-splitter phasors ───────────── */
(function () {
  const S = { a: 0, ph: 0 };
  const T = 1 / Math.SQRT2; // t = 1/√2, r = i/√2
  const f = fig("cv3", w => (w >= 640 ? 260 : 420), (ctx, w, h, c) => {
    const ph = S.ph * Math.PI / 180;
    const E1 = [1, 0], E2 = [S.a * Math.cos(ph), S.a * Math.sin(ph)];
    const mul = (z, k) => [z[0] * k[0] - z[1] * k[1], z[0] * k[1] + z[1] * k[0]], add = (p, q) => [p[0] + q[0], p[1] + q[1]];
    const t = [T, 0], r = [0, T];
    const E3 = add(mul(E1, t), mul(E2, r)), E4 = add(mul(E1, r), mul(E2, t));
    const P = z => z[0] * z[0] + z[1] * z[1];
    const wide = w >= 640;
    // BS 그림 / BS sketch
    const cx = wide ? w * 0.2 : w * 0.5, cy = 120, L = 70;
    ctx.save(); ctx.strokeStyle = c.sig; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 22, cy + 22); ctx.lineTo(cx + 22, cy - 22); ctx.stroke(); ctx.restore();
    const g = wlColor(532);
    arrow(ctx, cx - L - 20, cy, cx - 6, cy, g, 2.5); txt(ctx, "E₁", cx - L - 20, cy - 8, { color: c.sig, w: "700", size: 12 });
    if (S.a > 0.01) { arrow(ctx, cx, cy + L + 20, cx, cy + 6, g, 2.5); txt(ctx, "E₂", cx + 8, cy + L + 18, { color: c.miss, w: "700", size: 12 }); }
    ctx.save(); ctx.globalAlpha = 0.2 + 0.8 * Math.min(1, P(E3)); arrow(ctx, cx + 6, cy, cx + L + 20, cy, g, 2 + 4 * P(E3)); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.2 + 0.8 * Math.min(1, P(E4)); arrow(ctx, cx, cy - 6, cx, cy - L - 20, g, 2 + 4 * P(E4)); ctx.restore();
    txt(ctx, "E₃", cx + L + 4, cy - 8, { color: c.ok, w: "700", size: 12 }); txt(ctx, "E₄", cx + 8, cy - L - 10, { color: c.vio, w: "700", size: 12 });
    // phasor 네 개 / four phasors
    const items = [["E₁", E1, c.sig], ["E₂", E2, c.miss], ["E₃", E3, c.ok], ["E₄", E4, c.vio]];
    const x0 = wide ? w * 0.42 : 10, y0 = wide ? 30 : 250, cw = wide ? (w * 0.58 - 10) / 4 : (w - 20) / 4, rad = Math.min(cw * 0.36, 52);
    items.forEach(([n, z, col_], k) => {
      const ox = x0 + cw * k + cw / 2, oy = y0 + rad + 18;
      ctx.save(); ctx.strokeStyle = c.line; ctx.beginPath(); ctx.arc(ox, oy, rad, 0, 7); ctx.stroke(); line(ctx, [[ox - rad, oy], [ox + rad, oy]], c.line, 1); line(ctx, [[ox, oy - rad], [ox, oy + rad]], c.line, 1); ctx.restore();
      if (P(z) > 1e-6) arrow(ctx, ox, oy, ox + z[0] * rad, oy - z[1] * rad, col_, 2.4);
      txt(ctx, n, ox, y0 + 10, { color: col_, w: "700", size: 12, align: "center" });
      txt(ctx, tr("세기 ", "power ") + P(z).toFixed(2), ox, oy + rad + 18, { color: c.ink, size: 11, align: "center", mono: true });
    });
    txt(ctx, tr("화살표 = 복소 amplitude (길이 = 크기, 각도 = phase)", "arrow = complex amplitude (length = size, angle = phase)"), x0 + 4, y0 + 2 * rad + 60, { color: c.muted, size: 10.8 });
  });
  function upd() {
    // |E₃|² = ½(1 + a² − 2a sin φ), |E₄|² = ½(1 + a² + 2a sin φ)
    const ph = S.ph * Math.PI / 180, P3 = 0.5 * (1 + S.a * S.a - 2 * S.a * Math.sin(ph)), P4 = 0.5 * (1 + S.a * S.a + 2 * S.a * Math.sin(ph));
    $("r3").textContent = `t = 1/√2, r = i/√2 (${tr("반사에 90° phase", "90° phase on reflection")}) · E₂ = ${S.a.toFixed(2)}·e^{i${S.ph.toFixed(0)}°}\n` +
      `${tr("입력 세기", "input power")} ${(1 + S.a * S.a).toFixed(2)} → E₃ ${P3.toFixed(2)} + E₄ ${P4.toFixed(2)} = ${(P3 + P4).toFixed(2)} (${tr("에너지 보존", "energy conserved")})`;
    paint(f);
  }
  bindRange("i3a", "o3a", v => v.toFixed(2), v => { S.a = v; upd(); });
  bindRange("i3ph", "o3ph", v => v.toFixed(0) + "°", v => { S.ph = v; upd(); });
  S.a = +$("i3a").value; S.ph = +$("i3ph").value; upd();
})();

/* ───────────── 4절: 기울어진 두 beam의 fringe / §4 fringes from two tilted beams ───────────── */
(function () {
  const S = { th: 1000, ph: 0 };
  const W0 = 1e-3; // beam 반지름 1 mm / beam radius 1 mm
  const N = 150; let img = null, key = "";
  const f = fig("cv4", w => (w >= 640 ? 300 : 470), (ctx, w, h, c) => {
    const wide = w >= 640, size = Math.min(wide ? h - 40 : w - 40, 300);
    const th = S.th * 1e-6, ph = S.ph * Math.PI / 180, half = 1.6 * W0;
    const k2 = `${S.th}|${S.ph}`;
    if (k2 !== key || !img) {
      const off = document.createElement("canvas"); off.width = N; off.height = N; const ox = off.getContext("2d"), id = ox.createImageData(N, N);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const x = (i / (N - 1) * 2 - 1) * half, y = (j / (N - 1) * 2 - 1) * half, env = Math.exp(-2 * (x * x + y * y) / (W0 * W0));
        const v = env * 0.5 * (1 + Math.cos(2 * Math.PI * th * x / LAM + ph)), q = (j * N + i) * 4;
        id.data[q] = 40 * v; id.data[q + 1] = 30 + 225 * v; id.data[q + 2] = 40 * v; id.data[q + 3] = 255;
      }
      ox.putImageData(id, 0, 0); img = off; key = k2;
    }
    const x0 = wide ? 14 : (w - size) / 2, y0 = 24;
    ctx.imageSmoothingEnabled = true; ctx.drawImage(img, x0, y0, size, size);
    txt(ctx, tr("card에 비친 출력 beam (지름 2 mm)", "output beam on a card (2 mm across)"), x0, 14, { color: c.ink, w: "600", size: 12 });
    // 단면 / cross-section
    const bx = wide ? { l: x0 + size + 50, t: 40, w: w - x0 - size - 66, h: h - 90 } : { l: 40, t: y0 + size + 30, w: w - 56, h: h - y0 - size - 70 };
    const { X, Y } = axes(ctx, c, bx, [-1.6, 1.6], [0, 1.05], { xt: [-1.5, -1, -0.5, 0, 0.5, 1, 1.5], yt: [0, 0.5, 1], xlabel: "x (mm)", ylabel: tr("세기 (가운데 줄)", "intensity (centre line)") });
    const pts = []; for (let i = 0; i <= 300; i++) { const x = (i / 300 * 2 - 1) * half; pts.push([X(x * 1e3), Y(Math.exp(-2 * x * x / (W0 * W0)) * 0.5 * (1 + Math.cos(2 * Math.PI * th * x / LAM + ph)))]); }
    line(ctx, pts, c.ok, 2);
  });
  function upd() {
    const th = S.th * 1e-6, per = th > 0 ? LAM / th : Infinity, nf = 2 * W0 / per;
    $("r4").textContent = `${tr("두 beam 사이 각도", "angle between beams")} θ = ${S.th} µrad (${tr("거울을", "mirror tilted by")} θ/2 = ${(S.th / 2).toFixed(0)} µrad${tr(" 기울임", "")}) → ${tr("fringe 간격", "fringe period")} Λ = λ/θ = ${isFinite(per) ? fmtL(per) : "∞"}\n` +
      `${tr("beam 지름 2 mm 안의 fringe 수", "fringes across the 2 mm beam")} ≈ 2w·θ/λ = ${nf.toFixed(1)} · PZT ${tr("phase", "phase")} ${S.ph.toFixed(0)}° ${tr("→ fringe가 옆으로 흐른다", "→ the fringes slide sideways")}`;
    paint(f);
  }
  bindRange("i4th", "o4th", v => v.toFixed(0) + " µrad", v => { S.th = v; upd(); });
  bindRange("i4ph", "o4ph", v => v.toFixed(0) + "°", v => { S.ph = v; upd(); });
  S.th = +$("i4th").value; S.ph = +$("i4ph").value; upd();
})();

/* ───────────── 5절: 실제 기록의 visibility / §5 visibility of real recordings ───────────── */
const CH02_NAMES = {
  jul_good: () => tr("2026-07-07 잘 정렬", "2026-07-07 well aligned"), jul_poor: () => tr("2026-07-07 덜 정렬", "2026-07-07 poorly aligned"),
  jun_good: () => tr("2026-06-25 기록 1", "2026-06-25 recording 1"), jun_poor: () => tr("2026-06-25 기록 2", "2026-06-25 recording 2")
};
(function () {
  const S = { set: "jul_good" };
  const f = fig("cv5", w => (w >= 640 ? 280 : 300), (ctx, w, h, c) => {
    const D = CH02_DATA.sets[S.set], n = D.det.length, tEnd = D.t0_ms + (n - 1) * D.dt_ms;
    const top = D.hi * 1.12, box = { l: 56, t: 26, w: w - 76, h: h - 66 };
    const { X, Y } = axes(ctx, c, box, [D.t0_ms, tEnd], [0, top], { xt: niceTicks(D.t0_ms, tEnd, 6, v => v.toFixed(0) + " ms"), yt: niceTicks(0, top, 4, v => v.toFixed(0)), xlabel: tr("시간", "time"), ylabel: "detector (mV)" });
    // 구동 전압 (회색, 높이만 맞춤) / drive voltage (grey, rescaled)
    const dmin = Math.min(...D.drive), dmax = Math.max(...D.drive);
    line(ctx, D.drive.map((v, i) => [X(D.t0_ms + i * D.dt_ms), Y(top * (0.05 + 0.25 * (v - dmin) / (dmax - dmin || 1)))]), c.muted, 1.2, [3, 2]);
    line(ctx, D.det.map((v, i) => [X(D.t0_ms + i * D.dt_ms), Y(v)]), wlColor(532), 1.6);
    [[D.hi, "I_max", c.ok], [D.lo, "I_min", c.fa], [D.base, tr("laser 막음", "laser blocked"), c.muted]].forEach(([v, s, col_]) => { line(ctx, [[box.l, Y(v)], [box.l + box.w, Y(v)]], col_, 1.2, [6, 3]); txt(ctx, s + " " + v.toFixed(1), box.l + box.w - 4, Y(v) - 4, { color: col_, size: 10.8, align: "right", w: "600" }); });
    txt(ctx, tr("점선 회색 = PZT 구동 (모양만)", "grey dashed = PZT drive (shape only)"), box.l + 4, box.t - 8, { color: c.muted, size: 10.5 });
  });
  function upd() {
    const D = CH02_DATA.sets[S.set];
    $("r5").textContent = `${CH02_NAMES[S.set]()} (${D.file}, ${D.f0} Hz ${tr("구동", "drive")})\n` +
      `V = (I_max − I_min)/(I_max + I_min − 2·I_dark) = (${D.hi} − ${D.lo})/(${D.hi} + ${D.lo} − 2×${D.base}) = ${D.V.toFixed(3)}`;
    paint(f);
  }
  bindSeg("g5", v => { S.set = v; upd(); });
  upd();
})();

/* ───────────── 6절: phase modulation model과 data / §6 phase-modulation model versus data ───────────── */
(function () {
  const S = { set: "jul_good", beta: 1, phi: 0 };
  const model = (D, t) => D.fit.a + D.fit.b * Math.cos(S.phi + S.beta * Math.sin(2 * Math.PI * D.f0 * t / 1000 + D.fit.psi));
  function rms(D) { let s = 0; D.det.forEach((v, i) => { const t = D.t0_ms + i * D.dt_ms; s += (model(D, t) - v) ** 2; }); return Math.sqrt(s / D.det.length); }
  const f = fig("cv6", w => (w >= 640 ? 280 : 300), (ctx, w, h, c) => {
    const D = CH02_DATA.sets[S.set], n = D.det.length, tEnd = D.t0_ms + (n - 1) * D.dt_ms, top = D.hi * 1.12;
    const box = { l: 56, t: 26, w: w - 76, h: h - 66 };
    const { X, Y } = axes(ctx, c, box, [D.t0_ms, tEnd], [0, top], { xt: niceTicks(D.t0_ms, tEnd, 6, v => v.toFixed(0) + " ms"), yt: niceTicks(0, top, 4, v => v.toFixed(0)), xlabel: tr("시간", "time"), ylabel: "detector (mV)" });
    line(ctx, D.det.map((v, i) => [X(D.t0_ms + i * D.dt_ms), Y(v)]), wlColor(532, 0.75), 1.4);
    const pts = []; for (let i = 0; i <= 600; i++) { const t = D.t0_ms + i / 600 * (tEnd - D.t0_ms); pts.push([X(t), Y(model(D, t))]); }
    line(ctx, pts, c.sig, 2.2);
    txt(ctx, tr("초록 = 실제 · 파랑 = model", "green = data · blue = model"), box.l + box.w, box.t - 8, { color: c.muted, size: 10.8, align: "right" });
  });
  function setRange(id, v) { const el = $(id); el.value = v; el.dispatchEvent(new Event("input")); }
  function upd() {
    const D = CH02_DATA.sets[S.set], amp = S.beta * 532 / (4 * Math.PI);
    $("r6").textContent = `${CH02_NAMES[S.set]()} · ${tr("model", "model")} I(t) = a + b·cos(φ₀ + β·sin ωt)\n` +
      `β = ${S.beta.toFixed(2)} rad → ${tr("거울 amplitude", "mirror amplitude")} βλ/(4π) = ${amp.toFixed(0)} nm · φ₀ = ${S.phi.toFixed(2)} rad · ${tr("어긋남 (RMS)", "misfit (RMS)")} ${rms(D).toFixed(1)} mV\n` +
      `${tr("맞춘 값", "Best fit")}: β = ${D.fit.beta.toFixed(2)}, φ₀ = ${D.fit.phi0.toFixed(2)}, RMS ${D.fit.rms.toFixed(1)} mV (tools/ch02_data.py)`;
    paint(f);
  }
  bindSeg("g6", v => { S.set = v; upd(); });
  bindRange("i6b", "o6b", v => v.toFixed(2) + " rad", v => { S.beta = v; upd(); });
  bindRange("i6p", "o6p", v => v.toFixed(2) + " rad", v => { S.phi = v; upd(); });
  $("b6fit").addEventListener("click", () => { const D = CH02_DATA.sets[S.set]; setRange("i6b", D.fit.beta); setRange("i6p", D.fit.phi0); });
  S.beta = +$("i6b").value; S.phi = +$("i6p").value; upd();
})();

/* ───────────── 7절: 한 팔을 막으면 / §7 blocking one arm ───────────── */
(function () {
  const DC = CH02_DATA.dc;
  const f = fig("cv7", w => (w >= 640 ? 240 : 260), (ctx, w, h, c) => {
    const box = { l: 56, t: 24, w: w - 76, h: h - 64 };
    const bars = [[tr("최대 (DC)", "max (DC)"), DC.max, 1, c.ok], [tr("최소 (DC)", "min (DC)"), DC.min, 0, c.fa], [tr("최소 + 한 팔 막음", "min + one arm blocked"), DC.min_blocked, 0.25, c.miss], [tr("laser 막음", "laser blocked"), DC.dark, null, c.muted]];
    const { X, Y } = axes(ctx, c, box, [0, bars.length], [0, 75], { yt: [0, 20, 40, 60], ylabel: "detector (mV)", grid: true });
    bars.forEach(([s, v, th, col_], i) => {
      const x = X(i + 0.18), bw = X(i + 0.82) - x;
      ctx.save(); ctx.fillStyle = col_; ctx.globalAlpha = 0.8; ctx.fillRect(x, Y(v), bw, Y(0) - Y(v)); ctx.restore();
      txt(ctx, v.toFixed(2), x + bw / 2, Y(v) - 6, { color: c.ink, size: 11.5, align: "center", w: "700", mono: true });
      txt(ctx, s, x + bw / 2, Y(0) + 15, { color: c.muted, size: w < 520 ? 9.5 : 11, align: "center" });
      if (th !== null) { const yv = DC.dark + th * (DC.max - DC.dark); line(ctx, [[x - 4, Y(yv)], [x + bw + 4, Y(yv)]], c.ink, 1.5, [4, 3]); }
    });
    txt(ctx, tr("점선 = 이론 (최대의 100%, 0%, 25%)", "dashed = theory (100%, 0%, 25% of max)"), box.l + box.w, box.t - 8, { color: c.muted, size: 10.8, align: "right" });
  });
  const frac = (DC.min_blocked - DC.dark) / (DC.max - DC.dark), fmin = (DC.min - DC.dark) / (DC.max - DC.dark);
  $("r7").textContent = `${tr("laser 막음을 뺀 값", "after subtracting the dark level")}: ${tr("최대", "max")} ${(DC.max - DC.dark).toFixed(2)} mV, ${tr("최소", "min")} ${(DC.min - DC.dark).toFixed(2)} mV (${(fmin * 100).toFixed(1)}%), ${tr("한 팔 막음", "one arm blocked")} ${(DC.min_blocked - DC.dark).toFixed(2)} mV = ${(frac * 100).toFixed(1)}% ${tr("of 최대 (이론 25%)", "of max (theory 25%)")}\n` +
    tr("기록: 2026-07-07 DC_max.csv, DC_min.csv, DC_min_blocked.csv, laser blocked.csv", "Recordings: 2026-07-07 DC_max.csv, DC_min.csv, DC_min_blocked.csv, laser blocked.csv");
  void f;
})();

/* ───────────── 8절: 여러 laser mode와 visibility / §8 several laser modes and visibility ───────────── */
(function () {
  const S = { n: 3, dl: 0.2, eq: "eq", z: 0 };
  const rng = makeRng(42); const jit = Array.from({ length: 8 }, () => rng.u() - 0.5);
  function lams() { const L = []; for (let j = 0; j < S.n; j++) { const off = (j - (S.n - 1) / 2) * S.dl + (S.eq === "eq" ? 0 : jit[j] * S.dl * 0.9); L.push(532 + off); } return L; }
  // 거울이 z(mm) 움직였을 때 가시도 (경로 차 2z) / visibility when the mirror moves z (mm) (path difference 2z)
  function vis(z, L) { let re = 0, im = 0; L.forEach(l => { const p = 4 * Math.PI * z * 1e-3 / (l * 1e-9); re += Math.cos(p); im += Math.sin(p); }); return Math.hypot(re, im) / L.length; }
  function inten(z, L) { let s = 0; L.forEach(l => { s += 1 + Math.cos(4 * Math.PI * z * 1e-3 / (l * 1e-9)); }); return s / (2 * L.length); }
  const f = fig("cv8", w => (w >= 640 ? 300 : 360), (ctx, w, h, c) => {
    const L = lams(), wide = w >= 640;
    const A = { l: 50, t: 26, w: (wide ? w * 0.64 : w) - 66, h: wide ? h - 66 : 170 };
    const { X, Y } = axes(ctx, c, A, [0, 3], [0, 1.05], { xt: [0, 0.5, 1, 1.5, 2, 2.5, 3].map(v => [v, v + ""]), yt: [0, 0.5, 1], xlabel: tr("거울 이동 z (mm)", "mirror displacement z (mm)"), ylabel: "visibility" });
    const env = []; for (let i = 0; i <= 600; i++) { const z = i / 600 * 3; env.push([X(z), Y(vis(z, L))]); }
    ctx.save(); ctx.fillStyle = c.okwash; ctx.beginPath(); env.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.lineTo(X(3), Y(0)); ctx.lineTo(X(0), Y(0)); ctx.closePath(); ctx.fill(); ctx.restore();
    line(ctx, env, c.ok, 2);
    line(ctx, [[X(S.z), Y(0)], [X(S.z), Y(1.05)]], c.miss, 1.4, [4, 3]);
    // 확대: z 근처 ±1 µm의 실제 fringe / zoom: the actual fringes within ±1 µm of z
    const B = wide ? { l: w * 0.64 + 30, t: 26, w: w * 0.36 - 46, h: h - 66 } : { l: 50, t: 232, w: w - 66, h: h - 272 };
    const R = axes(ctx, c, B, [-1, 1], [0, 1.05], { xt: [[-1, "−1"], [0, "z"], [1, "+1 µm"]], yt: [0, 0.5, 1], ylabel: tr("출력 (확대)", "output (zoom)") });
    const fr = []; for (let i = 0; i <= 300; i++) { const dz = (i / 300 * 2 - 1); fr.push([R.X(dz), R.Y(inten(S.z + dz * 1e-3, L))]); }
    line(ctx, fr, wlColor(532), 2);
  });
  function upd() {
    const L = lams(), per = (532e-9) ** 2 / (2 * S.dl * 1e-9);
    $("r8").textContent = `${S.n} ${tr("개 mode", "modes")}, ${tr("간격", "spacing")} Δλ = ${S.dl.toFixed(2)} nm (${S.eq === "eq" ? tr("같은 간격", "equal") : tr("고르지 않음", "unequal")}) · z = ${S.z.toFixed(3)} mm ${tr("에서", "")} visibility = ${vis(S.z, L).toFixed(2)}\n` +
      (S.n > 1 && S.eq === "eq" ? `${tr("되살아나는 간격", "revival spacing")} Δz = λ²/(2Δλ) = ${(per * 1e3).toFixed(3)} mm (= laser cavity${tr("의 광학 길이", " optical length")} nL)` : (S.n === 1 ? tr("mode 하나: 어디서나 visibility 1", "one mode: visibility 1 everywhere") : tr("간격이 고르지 않으면 z = 0에서만 크게 돌아온다 (white-light fringe)", "unequal spacing: full visibility only near z = 0 (white-light fringe)")));
    paint(f);
  }
  bindSeg("g8n", v => { S.n = +v; upd(); });
  bindSeg("g8eq", v => { S.eq = v; upd(); });
  bindRange("i8dl", "o8dl", v => v.toFixed(2) + " nm", v => { S.dl = v; upd(); });
  bindRange("i8z", "o8z", v => v.toFixed(3) + " mm", v => { S.z = v; upd(); });
  S.dl = +$("i8dl").value; S.z = +$("i8z").value; upd();
})();

/* ───────────── 11절: data 분석 계산기 / §11 data-analysis calculator ───────────── */
(function () {
  const num = id => parseFloat($(id).value);
  function upd() {
    const hi = num("a_hi"), lo = num("a_lo"), dk = num("a_dk"), V = (hi - lo) / (hi + lo - 2 * dk);
    $("a_V").textContent = isFinite(V) ? V.toFixed(3) : "–";
    const xs = ["b_x1", "b_x2", "b_x3"].map(num).filter(isFinite).sort((p, q) => p - q);
    let sp = NaN; if (xs.length >= 2) sp = (xs[xs.length - 1] - xs[0]) / (xs.length - 1);
    const lam = num("b_lam") * 1e-9, dlam = lam * lam / (2 * sp * 1e-3), dnu = PL_C / (2 * sp * 1e-3);
    $("b_sp").textContent = isFinite(sp) ? sp.toFixed(3) + " mm" : "–";
    $("b_dl").textContent = isFinite(dlam) ? (dlam * 1e9).toFixed(3) + " nm" : "–";
    $("b_nu").textContent = isFinite(dnu) ? (dnu / 1e9).toFixed(0) + " GHz" : "–";
    const mx = num("c_mx"), mn = num("c_mn"), bl = num("c_bl"), d2 = num("c_dk"), fr = (bl - d2) / (mx - d2);
    $("c_fr").textContent = isFinite(fr) ? (fr * 100).toFixed(1) + " %" : "–";
  }
  document.querySelectorAll("#s11 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s11 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
