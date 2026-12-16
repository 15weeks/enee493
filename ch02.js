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

/* ───────────── 4절 공통: 재생 button, 긴 글 줄바꿈 (12장과 같은 방식) / §4 shared: play button, label wrapping (same as chapter 12) ───────────── */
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

/* ───────────── 4절: beam splitter를 두 번 지나는 빛, 두 출력 / §4 the splitter used twice: both outputs ───────────── */
/* 대칭 convention t = √T, r = i√R (3절). 거울 1 = 위 (먼저 반사), 거울 2 = 오른쪽 (먼저 투과, 움직임), δ = φ₂ − φ₁
   Symmetric convention t = √T, r = i√R (§3). Mirror 1 = up (reflected first), mirror 2 = right (transmitted first, moves), δ = φ₂ − φ₁ */
(function () {
  const S = { st: 5, R: 0.3, d: 60, blk: false };
  const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], ca = (a, b) => [a[0] + b[0], a[1] + b[1]], ab2 = z => z[0] * z[0] + z[1] * z[1];
  const ex = deg => [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)];
  function amps() {
    const t = [Math.sqrt(1 - S.R), 0], r = [0, Math.sqrt(S.R)], e2 = S.blk ? [0, 0] : ex(S.d);
    const d1 = cm(r, t), d2 = cm(cm(t, r), e2), b1 = cm(r, r), b2 = cm(cm(t, t), e2);
    return { t, r, d1, d2, b1, b2, det: ca(d1, d2), back: ca(b1, b2) };
  }
  const f = fig("cvTP", w => (w >= 700 ? 350 : 640), (ctx, w, h, c) => {
    const wide = w >= 700, st = S.st, A0 = amps();
    const A = wide ? { x: 0, y: 0, w: w * 0.44, h } : { x: 0, y: 0, w, h: 290 };
    const B = wide ? { x: w * 0.44 + 16, y: 0, w: w * 0.56 - 16, h } : { x: 0, y: 302, w, h: h - 302 };
    const g = wlColor(532, 0.35), C1 = c.sig, C2 = c.miss;
    /* (가) 배치도와 길 / (a) layout and paths */
    const title = [tr("1 · 팔 1 → detector: 나갈 때 r, 돌아올 때 t", "1 · arm 1 → detector: r out, t back"), tr("2 · 팔 2 → detector: 나갈 때 t, 돌아올 때 r", "2 · arm 2 → detector: t out, r back"),
      tr("3 · detector에서 두 길을 더한다", "3 · add both paths at the detector"), tr("4 · laser 쪽: r·r과 t·t", "4 · back to the laser: r·r and t·t"), tr("5 · 두 출력 모두", "5 · both outputs")][st - 1];
    wrapTxt(ctx, title, A.x + 4, A.y + 14, A.w - 8, 15, { color: c.ink, size: 12, w: "600" });
    const arm = Math.min(A.w * 0.3, 96), cx = A.x + Math.max(A.w * 0.47, 120), cy = A.y + 48 + arm;
    const L0 = [A.x + 52, cy], BS = [cx, cy], M1 = [cx, cy - arm], M2 = [cx + arm, cy], D = [cx, cy + arm * 0.78], blkX = cx + arm * 0.55;
    line(ctx, [L0, BS], g, 2.5); line(ctx, [BS, M1], g, 2.5); line(ctx, [BS, M2], g, 2.5); line(ctx, [BS, D], g, 2.5);
    ctx.save(); ctx.fillStyle = c.ink; ctx.fillRect(A.x + 6, cy - 9, 46, 18); ctx.restore();
    txt(ctx, "laser", A.x + 29, cy + 4, { color: c.bg, size: 10, align: "center", w: "700" });
    ctx.save(); ctx.fillStyle = c.muted; ctx.fillRect(cx - 16, cy - arm - 7, 32, 6); ctx.fillRect(cx + arm + 1, cy - 16, 6, 32); ctx.restore();
    txt(ctx, tr("거울 1", "mirror 1"), cx + 20, cy - arm - 1, { color: C1, size: 11, w: "600" });
    txt(ctx, tr("거울 2", "mirror 2"), cx + arm + 10, cy - 20, { color: C2, size: 11, w: "600", align: "right" });
    ctx.save(); ctx.fillStyle = c.fa; ctx.globalAlpha = 0.85; ctx.fillRect(D[0] - 26, D[1], 52, 18); ctx.restore();
    txt(ctx, "detector", D[0], D[1] + 13, { color: "#fff", size: 10, align: "center", w: "700" });
    /* 길 하나: 점들을 따라 조금 옆으로 비켜 그린다 / one path: a polyline shifted sideways a little */
    const path = (pts, col_, off, noArrow) => { const q = pts.map(p => [p[0] + off, p[1] + off]); line(ctx, q, col_, 2.6); const a = q[q.length - 2], b = q[q.length - 1]; if (!noArrow) arrow(ctx, a[0] + (b[0] - a[0]) * 0.55, a[1] + (b[1] - a[1]) * 0.55, a[0] + (b[0] - a[0]) * 0.62, a[1] + (b[1] - a[1]) * 0.62, col_, 2.6); };
    const toBlock = [L0, BS, [blkX, cy]], LB = [L0[0] + 6, cy];
    const showDet1 = st === 1 || st === 3 || st === 5, showDet2 = st === 2 || st === 3 || st === 5, showBack = st >= 4;
    if (showDet1) path([L0, BS, M1, BS, D], C1, -3);
    if (showDet2) { if (S.blk) path(toBlock, C2, 3, true); else path([L0, BS, M2, BS, D], C2, 3); }
    if (showBack) { path([L0, BS, M1, BS, LB], C1, -6); if (S.blk) path(toBlock, C2, 6, true); else path([L0, BS, M2, BS, LB], C2, 6); }
    if (S.blk) { ctx.save(); ctx.fillStyle = c.fa; ctx.fillRect(blkX - 4, cy - 16, 8, 32); ctx.restore(); txt(ctx, tr("막음", "blocked"), blkX, cy + 30, { color: c.fa, size: 10.5, align: "center", w: "700" }); }
    txt(ctx, "BS", cx - 22, cy + 22, { color: c.sig, size: 11, w: "700" });
    ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 13, cy + 13); ctx.lineTo(cx + 13, cy - 13); ctx.stroke(); ctx.restore();
    /* 출력의 밝기 / brightness of the outputs */
    const Pd = ab2(A0.det), Pb = ab2(A0.back);
    if (st >= 3 && st !== 4) { const gl = ctx.createRadialGradient(D[0], D[1] + 34, 0, D[0], D[1] + 34, 18); gl.addColorStop(0, wlColor(532, 0.1 + 0.9 * Pd)); gl.addColorStop(1, wlColor(532, 0)); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(D[0], D[1] + 34, 18, 0, 7); ctx.fill(); }
    if (st >= 4) { const gl = ctx.createRadialGradient(A.x + 29, cy - 26, 0, A.x + 29, cy - 26, 16); gl.addColorStop(0, wlColor(532, 0.1 + 0.9 * Pb)); gl.addColorStop(1, wlColor(532, 0)); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(A.x + 29, cy - 26, 16, 0, 7); ctx.fill(); }
    txt(ctx, tr("laser 쪽으로", "back to laser"), A.x + 6, cy - 46, { color: c.vio, size: 10.5, w: "600" });
    txt(ctx, `t = √T = ${Math.sqrt(1 - S.R).toFixed(3)},  r = i√R = ${Math.sqrt(S.R).toFixed(3)}i`, A.x + 6, A.y + A.h - 10, { color: c.muted, size: 10.5, mono: true });
    /* (나) phasor: detector와 laser 쪽 / (b) phasors at the detector and back toward the laser */
    const pw = B.w / 2, rad = Math.max(30, Math.min((pw - 36) / 2.1, (B.h - 132) / 2.25));
    const panelsP = [
      { x0: B.x + pw * 0.5, nm: tr("detector에서", "at the detector"), col_: c.ok, a1: A0.d1, a2: A0.d2, s: A0.det, on: st <= 3 || st === 5, k: "det" },
      { x0: B.x + pw * 1.5, nm: tr("laser 쪽으로", "back toward the laser"), col_: c.vio, a1: A0.b1, a2: A0.b2, s: A0.back, on: st >= 4, k: "back" }];
    const oy = B.y + 34 + rad * 1.08;
    panelsP.forEach(P => {
      ctx.save(); ctx.globalAlpha = P.on ? 1 : 0.28;
      txt(ctx, P.nm, P.x0, B.y + 14, { color: P.col_, size: 12, w: "700", align: "center" });
      ctx.strokeStyle = c.line; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(P.x0, oy, rad, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      line(ctx, [[P.x0 - rad - 6, oy], [P.x0 + rad + 6, oy]], c.line, 1); line(ctx, [[P.x0, oy - rad - 6], [P.x0, oy + rad + 6]], c.line, 1);
      const X = z => P.x0 + z[0] * rad, Yp = z => oy - z[1] * rad;
      const only1 = P.k === "det" && st === 1, sep = P.k === "det" && st === 2;
      if (ab2(P.a1) > 1e-9) arrow(ctx, X([0, 0]), Yp([0, 0]), X(P.a1), Yp(P.a1), C1, 2.6);
      if (!only1 && ab2(P.a2) > 1e-9) { const st0 = sep ? [0, 0] : P.a1, en = ca(st0, P.a2); arrow(ctx, X(st0), Yp(st0), X(en), Yp(en), C2, 2.6); }
      if (!only1 && !sep && ab2(P.s) > 1e-5) arrow(ctx, X([0, 0]), Yp([0, 0]), X(P.s), Yp(P.s), P.col_, 3.2);
      dot(ctx, X([0, 0]), Yp([0, 0]), 2.5, c.ink);
      ctx.restore();
    });
    txt(ctx, tr("점선 원 = amplitude 1 · 파랑 = 팔 1, 주황 = 팔 2", "dashed circle = amplitude 1 · blue = arm 1, orange = arm 2"), B.x + B.w / 2, oy + rad + 22, { color: c.muted, size: 10.5, align: "center" });
    /* 두 출력의 세기 막대 / power bars of the two outputs */
    const bl = B.x + 96, bw = B.w - 150, by = oy + rad + 40;
    [[tr("detector", "detector"), Pd, c.ok], [tr("laser 쪽", "back"), Pb, c.vio]].forEach(([nm, v, col_], i) => {
      const y = by + i * 24, on = st === 5 || (i === 0 ? st === 3 : st === 4);
      ctx.save(); ctx.globalAlpha = on ? 1 : 0.3;
      txt(ctx, nm, bl - 8, y + 12, { color: col_, size: 11, align: "right", w: "600" });
      ctx.fillStyle = c.wash; ctx.fillRect(bl, y, bw, 16); ctx.fillStyle = col_; ctx.fillRect(bl, y, bw * Math.min(1, v), 16);
      txt(ctx, v.toFixed(3), bl + bw + 6, y + 12, { color: c.ink, size: 11, mono: true, w: "600" });
      ctx.restore();
    });
    line(ctx, [[bl + bw, by - 4], [bl + bw, by + 44]], c.ink, 1.2, [3, 3]);
    txt(ctx, tr("점선 = 입력 1", "dashed = input 1"), bl + bw, by + 58, { color: c.muted, size: 10, align: "right" });
  });
  const pl = playLoop(f, $("bTPplay"), dt => { S.d = (S.d + 80 * dt) % 360; $("iTPd").value = Math.round(S.d); $("oTPd").textContent = Math.round(S.d) + "°"; upd(false); }, [tr("▶ δ 돌리기", "▶ Sweep δ"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  function upd(repaint = true) {
    const R = S.R, T = 1 - R, sR = Math.sqrt(R), sT = Math.sqrt(T), A_ = Math.sqrt(R * T), A0 = amps(), Pd = ab2(A0.det), Pb = ab2(A0.back), cd = Math.cos(S.d * Math.PI / 180);
    const f3 = v => v.toFixed(3), dg = `${Math.round(S.d)}°`;
    const L = {
      1: tr(`1단계 · 팔 1 → detector. 나갈 때 반사 (r = i√R = ${f3(sR)}i), 돌아올 때 투과 (t = √T = ${f3(sT)}): amplitude r·t·e^{iφ₁} = ${f3(A_)}i, 길이 √(RT) = ${f3(A_)}.`,
        `Step 1 · Arm 1 → detector. Reflected on the way out (r = i√R = ${f3(sR)}i), transmitted on the way back (t = √T = ${f3(sT)}): amplitude r·t·e^{iφ₁} = ${f3(A_)}i, length √(RT) = ${f3(A_)}.`),
      2: tr(`2단계 · 팔 2 → detector. 나갈 때 투과 (t = ${f3(sT)}), 돌아올 때 반사 (r = ${f3(sR)}i): t·r·e^{iφ₂}. 곱이 같으니 길이도 같은 ${f3(A_)}, 방향만 δ = ${dg} 돌아 있다.`,
        `Step 2 · Arm 2 → detector. Transmitted out (t = ${f3(sT)}), reflected back (r = ${f3(sR)}i): t·r·e^{iφ₂}. The same product, so the same length ${f3(A_)}, only turned by δ = ${dg}.`),
      3: tr(`3단계 · detector에서 더하기: |rt|²·|e^{iφ₁} + e^{iφ₂}|² = 2RT(1 + cos δ) = 2 × ${f3(R * T)} × (1 + ${cd.toFixed(3)}) = ${f3(2 * R * T * (1 + cd))}. δ = 180°이면 같은 길이의 두 화살표가 지워져 어떤 R에서도 0.`,
        `Step 3 · Add at the detector: |rt|²·|e^{iφ₁} + e^{iφ₂}|² = 2RT(1 + cos δ) = 2 × ${f3(R * T)} × (1 + ${cd.toFixed(3)}) = ${f3(2 * R * T * (1 + cd))}. At δ = 180° the two equal arrows cancel: 0 for every R.`),
      4: tr(`4단계 · laser 쪽: 팔 1은 r을 두 번 만난다 (r² = −R = −${f3(R)}, i·i로 180° 돌아감), 팔 2는 t를 두 번 (t² = T = ${f3(T)}). 길이가 달라 I_back = R² + T² − 2RT cos δ = ${f3(R * R + T * T - 2 * R * T * cd)}, (T − R)² = ${f3((T - R) ** 2)} 아래로는 못 간다.`,
        `Step 4 · Back to the laser: arm 1 meets r twice (r² = −R = −${f3(R)}, the i·i turns it by 180°), arm 2 meets t twice (t² = T = ${f3(T)}). Unequal arrows: I_back = R² + T² − 2RT cos δ = ${f3(R * R + T * T - 2 * R * T * cd)}, never below (T − R)² = ${f3((T - R) ** 2)}.`),
      5: tr(`5단계 · 두 출력: detector ${f3(2 * R * T * (1 + cd))} + laser 쪽 ${f3(R * R + T * T - 2 * R * T * cd)} = ${f3(1)}. 잃는 빛이 없다. phase는 빛을 두 출력 사이로 옮길 뿐이다.`,
        `Step 5 · Both outputs: detector ${f3(2 * R * T * (1 + cd))} + back ${f3(R * R + T * T - 2 * R * T * cd)} = ${f3(1)}. Nothing is lost; the phase only moves light between the two outputs.`)
    };
    let s = L[S.st];
    if (S.blk && S.st >= 2) s = tr(`팔 2를 막음: 팔 2로 간 빛 (T = ${f3(T)})은 막은 곳에 흡수된다. detector에는 팔 1의 r·t 하나만 와서 |rt|² = RT = ${f3(Pd)}, 두 팔이 δ = 0에서 주는 최대 4RT = ${f3(4 * R * T)}의 정확히 ¼. laser 쪽에는 r·r 하나만: R² = ${f3(Pb)}. 이제 δ와 상관없다.`,
      `Arm 2 blocked: the light sent into arm 2 (T = ${f3(T)}) is absorbed by the block. The detector gets only arm 1's r·t: |rt|² = RT = ${f3(Pd)}, exactly ¼ of the maximum 4RT = ${f3(4 * R * T)} that both arms give at δ = 0. Back toward the laser only r·r arrives: R² = ${f3(Pb)}. Nothing depends on δ any more.`);
    $("rTP").textContent = s;
    if (repaint) paint(f);
  }
  bindSeg("gTPst", v => { S.st = +v; upd(); });
  bindRange("iTPr", "oTPr", v => v.toFixed(2), v => { S.R = v; upd(); });
  bindRange("iTPd", "oTPd", v => v.toFixed(0) + "°", v => { S.d = v; upd(); });
  $("bTPblk").addEventListener("click", e => { S.blk = !S.blk; setPressed(e.currentTarget, S.blk); upd(); });
  void pl;
  S.R = +$("iTPr").value; S.d = +$("iTPd").value; upd();
})();

/* ───────────── 5절: 기울어진 두 beam의 fringe / §5 fringes from two tilted beams ───────────── */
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
      `${tr("beam 지름 2 mm 안의 fringe 수", "fringes across the 2 mm beam")} ≈ 2w·θ/λ = ${nf.toFixed(1)} · PZT ${tr("phase", "phase")} ${S.ph.toFixed(0)}° ${tr("→ fringe가 옆으로 흐른다", "→ the fringes move sideways")}`;
    paint(f);
  }
  bindRange("i4th", "o4th", v => v.toFixed(0) + " µrad", v => { S.th = v; upd(); });
  bindRange("i4ph", "o4ph", v => v.toFixed(0) + "°", v => { S.ph = v; upd(); });
  S.th = +$("i4th").value; S.ph = +$("i4ph").value; upd();
})();

/* ───────────── 7절: PZT phase modulation model / §7 PZT phase-modulation model ───────────── */
/* Bessel function J_n(x), 급수 (x ≤ 4에서 30항이면 충분)
   Bessel function J_n(x) by its series (30 terms are plenty for x ≤ 4) */
function besselJ(n, x) {
  let s = 0, term = Math.pow(x / 2, n); for (let k = 1; k <= n; k++) term /= k;
  for (let k = 0; k < 30; k++) { s += term; term *= -(x / 2) * (x / 2) / ((k + 1) * (k + 1 + n)); }
  return s;
}
(function () {
  const S = { beta: 2.36, phi: 1.57 };
  const NH = 5;
  // n번째 harmonic의 크기 (b = 1 기준) / size of the n-th harmonic (for b = 1)
  const harm = n => 2 * Math.abs(besselJ(n, S.beta) * (n % 2 ? Math.sin(S.phi) : Math.cos(S.phi)));
  const f = fig("cv6", w => (w >= 640 ? 280 : 470), (ctx, w, h, c) => {
    const wide = w >= 640;
    const A = wide ? { l: 52, t: 26, w: w * 0.66 - 64, h: h - 66 } : { l: 52, t: 26, w: w - 68, h: 230 };
    const B = wide ? { l: w * 0.66 + 34, t: 26, w: w * 0.34 - 50, h: h - 66 } : { l: 52, t: 318, w: w - 68, h: h - 358 };
    const g = axes(ctx, c, A, [0, 2], [-0.05, 1.12], { xt: [[0, "0"], [0.5, "½"], [1, "1"], [1.5, "1½"], [2, "2"]], yt: [[0, "0"], [0.5, "0.5"], [1, "1"]], xlabel: tr("시간 (구동 주기 단위)", "time (drive periods)"), ylabel: tr("출력 / 최대", "output / max") });
    const drv = [], out = [];
    for (let i = 0; i <= 400; i++) { const t = i / 200, ph = 2 * Math.PI * t; drv.push([g.X(t), g.Y(0.5 + 0.18 * Math.sin(ph))]); out.push([g.X(t), g.Y(0.5 * (1 + Math.cos(S.phi + S.beta * Math.sin(ph))))]); }
    line(ctx, drv, c.muted, 1.3, [4, 3]);
    line(ctx, out, c.sig, 2.2);
    txt(ctx, tr("회색 점선 = 구동 · 파랑 = 출력", "grey dashed = drive · blue = output"), A.l + A.w, A.t - 8, { color: c.muted, size: 10.5, align: "right" });
    const hb = axes(ctx, c, B, [0.4, NH + 0.6], [0, 1.25], { xt: Array.from({ length: NH }, (_, k) => [k + 1, (k + 1) + "ω"]), yt: [[0, "0"], [0.5, "0.5"], [1, "1"]], grid: false, ylabel: tr("harmonic 크기", "harmonic size") });
    for (let n = 1; n <= NH; n++) {
      const v = harm(n), x0 = hb.X(n - 0.32), x1 = hb.X(n + 0.32);
      ctx.save(); ctx.fillStyle = n % 2 ? c.sig : c.vio; ctx.globalAlpha = 0.8; ctx.fillRect(x0, hb.Y(v), x1 - x0, hb.Y(0) - hb.Y(v)); ctx.restore();
      txt(ctx, v.toFixed(2), (x0 + x1) / 2, hb.Y(v) - 5, { color: c.ink, size: 10.5, align: "center", mono: true });
    }
  });
  function upd() {
    const d0 = S.beta * 532 / (4 * Math.PI), h1 = harm(1), h3 = harm(3), h2 = harm(2);
    $("r6").textContent = `β = ${S.beta.toFixed(2)} rad → ${tr("거울 amplitude", "mirror amplitude")} d₀ = βλ/(4π) = ${d0.toFixed(0)} nm (532 nm) · φ₀ = ${S.phi.toFixed(2)} rad\n` +
      `${tr("harmonic 크기", "harmonic sizes")} 2|J_n(β)·(sin φ₀ ${tr("또는", "or")} cos φ₀)|: 1ω ${h1.toFixed(2)}, 2ω ${h2.toFixed(2)}, 3ω ${h3.toFixed(2)}` + (h1 > 1e-3 ? ` · 3ω/1ω = ${(h3 / h1).toFixed(2)}` : "") + "\n" +
      (2 * S.beta > Math.PI ? tr("2β > π: 한 번 흔들 때 밝음과 어둠을 모두 지나 모양이 꺾인다", "2β > π: each shake passes both bright and dark, so the trace folds over") : tr("2β < π: 꺾이지 않는다", "2β < π: no folding"));
    paint(f);
  }
  bindRange("i6b", "o6b", v => v.toFixed(2) + " rad", v => { S.beta = v; upd(); });
  bindRange("i6p", "o6p", v => v.toFixed(2) + " rad", v => { S.phi = v; upd(); });
  S.beta = +$("i6b").value; S.phi = +$("i6p").value; upd();
})();

/* ───────────── 6절: 여러 laser mode와 visibility / §6 several laser modes and visibility ───────────── */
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
