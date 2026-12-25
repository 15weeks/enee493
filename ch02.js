/* 2장 Michelson - I 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 2 Michelson - I figures (shared by both languages). Load after assets/qlfig.js
   색 하나에 뜻 하나 (장 전체): 파랑 = arm 1 / 첫 파동, 주황 = arm 2 / 둘째 파동 / 움직이는 거울, 초록 = 합 / detector 쪽 출력,
   보라 = laser 쪽 출력, 빨강 = phase difference·각도. 파란 원 번호 = 글의 번호
   One meaning per colour (whole chapter): blue = arm 1 / first wave, orange = arm 2 / second wave / moving mirror, green = sum / detector output,
   violet = output back to the laser, red = phase difference or angle. Blue numbered circles = the numbers in the text */
"use strict";
const LAM = 532e-9;

/* ───────────── 공통 도구 / shared helpers ───────────── */
/* 파란 원 번호 (글의 번호와 같다, 13장 1절과 같은 모양) / blue numbered badge (same numbers as the text, as in chapter 13 §1) */
function badge(ctx, x, y, n, c) {
  dot(ctx, x, y, 8.5, c.sig);
  txt(ctx, String(n), x, y + 3.8, { color: "#fff", size: 10.5, w: "700", align: "center" });
}
/* 긴 글을 폭에 맞게 여러 줄로 / wrap a long label to a width */
function wrapTxt(ctx, s, x, y, maxW, lh, o = {}) {
  ctx.save(); ctx.font = (o.w || "400") + " " + (o.size || 11.5) + "px " + (o.mono ? FM : FS);
  const words = s.split(" "); let cur = "", n = 0;
  words.forEach(wd => { const t = cur ? cur + " " + wd : wd; if (ctx.measureText(t).width > maxW && cur) { txt(ctx, cur, x, y + n * lh, o); n++; cur = wd; } else cur = t; });
  if (cur) { txt(ctx, cur, x, y + n * lh, o); n++; }
  ctx.restore(); return n;
}
/* 글자를 폭 안에 맞춰 줄인다 / shrink a label until it fits a width */
function fitTxt(ctx, s, x, y, maxW, o = {}) {
  let size = o.size || 12;
  ctx.save();
  for (; size > 8; size -= 0.5) { ctx.font = (o.w || "400") + " " + size + "px " + (o.mono ? FM : FS); if (ctx.measureText(s).width <= maxW) break; }
  ctx.restore(); txt(ctx, s, x, y, { ...o, size });
}
/* 번호 + 제목 한 줄 / badge + one-line title */
function btitle(ctx, c, n, s, x, y, maxW, o = {}) {
  badge(ctx, x + 9, y - 4, n, c);
  fitTxt(ctx, s, x + 22, y, maxW - 22, { color: c.ink, size: 12.5, w: "700", ...o });
}
/* 가로 괄호와 이름 / horizontal bracket with a label */
function hbrack(ctx, x0, x1, y, color, label, o = {}) {
  line(ctx, [[x0, y + 4], [x0, y], [x1, y], [x1, y + 4]], color, 1.4);
  if (label) txt(ctx, label, (x0 + x1) / 2, y - 4, { color, size: o.size || 11, w: o.w || "700", align: "center" });
}
/* 세로 괄호 / vertical bracket */
function vbrack(ctx, x, y0, y1, color) { line(ctx, [[x - 4, y0], [x, y0], [x, y1], [x - 4, y1]], color, 1.4); }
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
const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cadd = (a, b) => [a[0] + b[0], a[1] + b[1]], cab2 = z => z[0] * z[0] + z[1] * z[1];

/* ───────────── 1절: Michelson, 글의 1–5 = 그림의 번호 / §1 Michelson, items 1–5 of the text = badges ───────────── */
(function () {
  const S = { dl: 0, t: 0 };
  const f = fig("cv1", w => (w >= 640 ? 340 : 670), (ctx, w, h, c) => {
    const wide = w >= 640;
    const A = wide ? { x: 0, y: 0, w: w * 0.46, h } : { x: 0, y: 0, w, h: 312 };
    const B = wide ? { x: w * 0.46 + 18, y: 0, w: w * 0.54 - 18, h } : { x: 0, y: 324, w, h: h - 324 };
    const d = 4 * Math.PI * S.dl * 1e-9 / LAM, Iout = 0.5 * (1 + Math.cos(d)), Iback = 1 - Iout, g = c.ink; // 들어오는 빛 = 검정 (초록은 detector 출력에만) / input light = ink (green only for the detector output)
    /* (가) 배치도 / (a) layout */
    const arm = Math.min(A.w * 0.3, 110), cx = A.x + Math.max(A.w * 0.42, 150), cy = A.y + 48 + arm;
    const m2rest = cx + arm, m2x = m2rest + S.dl / 800 * 40, dy = cy + arm * 0.78;
    line(ctx, [[A.x + 52, cy], [cx, cy]], g, 3);
    line(ctx, [[cx, cy], [cx, cy - arm]], c.sig, 3);
    line(ctx, [[cx, cy], [m2x, cy]], c.miss, 3);
    ctx.save(); ctx.globalAlpha = 0.2 + 0.8 * Iout; line(ctx, [[cx, cy], [cx, dy]], c.ok, 2 + 5 * Iout); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.15 + 0.85 * Iback; arrow(ctx, cx - 12, cy - 10, A.x + 60, cy - 10, c.vio, 1.5 + 4 * Iback); ctx.restore();
    ctx.save(); ctx.fillStyle = c.ink; ctx.fillRect(A.x + 6, cy - 9, 46, 18); ctx.restore();
    txt(ctx, "laser", A.x + 29, cy + 4, { color: c.bg, size: 10, align: "center", w: "700" });
    ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 13, cy + 13); ctx.lineTo(cx + 13, cy - 13); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.fillStyle = c.muted; ctx.fillRect(cx - 16, cy - arm - 8, 32, 6); ctx.fillRect(m2x + 1, cy - 16, 6, 32); ctx.restore();
    if (S.dl > 2) line(ctx, [[m2rest + 4, cy - 18], [m2rest + 4, cy + 18]], c.miss, 1, [3, 3]);
    txt(ctx, tr("거울 1", "mirror 1"), cx + 22, cy - arm - 1, { color: c.sig, size: 11, w: "600" });
    txt(ctx, tr("arm 1", "arm 1"), cx + 8, cy - arm * 0.5, { color: c.sig, size: 11, w: "700" });
    txt(ctx, tr("거울 2", "mirror 2"), m2rest + 4, cy - 22, { color: c.miss, size: 11, w: "600", align: "center" });
    txt(ctx, tr("arm 2", "arm 2"), (cx + m2rest) / 2 + 6, cy - 7, { color: c.miss, size: 11, w: "700", align: "center" });
    // 거울 2가 움직이는 방향 (길이는 고정) / direction in which mirror 2 moves (fixed length)
    arrow(ctx, m2rest + 4, cy + 26, m2rest + 26, cy + 26, c.miss, 1.6);
    txt(ctx, "ΔL", m2rest + 30, cy + 30, { color: c.miss, size: 11.5, w: "700" });
    // ① splitter, ② ΔL, ⑤ laser 쪽 / ① splitter, ② ΔL, ⑤ back to the laser
    badge(ctx, cx - 24, cy + 26, 1, c);
    fitTxt(ctx, tr("beam splitter가 둘로 나눈다", "beam splitter splits in two"), cx - 36, cy + 30, cx - 36 - A.x - 4, { color: c.ink, size: 11, align: "right" });
    badge(ctx, cx + 22, cy + 60, 2, c);
    fitTxt(ctx, tr("경로 차 2ΔL (갔다 온다)", "path difference 2ΔL (out and back)"), cx + 34, cy + 64, A.x + A.w - cx - 36, { color: c.miss, size: 11, w: "600" });
    badge(ctx, A.x + 14, cy - 28, 5, c);
    fitTxt(ctx, tr(`laser 쪽 ${(Iback * 100).toFixed(0)}%`, `back to laser ${(Iback * 100).toFixed(0)}%`), A.x + 26, cy - 24, cx - A.x - 32, { color: c.vio, size: 11.5, w: "700" });
    ctx.save(); ctx.fillStyle = c.ok; ctx.fillRect(cx - 30, dy, 60, 18); ctx.restore();
    txt(ctx, "detector", cx, dy + 13, { color: "#fff", size: 10, align: "center", w: "700" });
    txt(ctx, `${(Iout * 100).toFixed(0)}%`, cx + 36, dy + 13, { color: c.ok, size: 12, w: "700" });
    /* (나) detector에서 만나는 두 파동 / (b) the two waves at the detector */
    const L = B.x + 4, W = B.w - 8, X0 = L + 42, span = 4 * Math.PI, X = x => X0 + x / span * (L + W - X0);
    btitle(ctx, c, 3, tr("detector에서 두 파동이 δ만큼 어긋나 만난다", "at the detector the two waves meet δ apart"), L, B.y + 18, W);
    const yA = B.y + 70, a1 = 17, ys = B.y + 152;
    const w1 = [], w2 = [], ws = [];
    for (let i = 0; i <= 200; i++) {
      const x = i / 200 * span, ph = x - S.t * 4;
      w1.push([X(x), yA - a1 * Math.cos(ph)]); w2.push([X(x), yA - a1 * Math.cos(ph + d)]);
      ws.push([X(x), ys - a1 * (Math.cos(ph) + Math.cos(ph + d))]);
    }
    line(ctx, w1, c.sig, 1.8); line(ctx, w2, c.miss, 1.8, [5, 3]); line(ctx, ws, c.ok, 2.6);
    txt(ctx, tr("arm 1", "arm 1"), L, yA - 3, { color: c.sig, size: 11, w: "700" });
    txt(ctx, tr("arm 2", "arm 2"), L, yA + 12, { color: c.miss, size: 11, w: "700" });
    txt(ctx, tr("합", "sum"), L, ys + 4, { color: c.ok, size: 11, w: "700" });
    // δ: arm 1 마루와 arm 2 마루 사이 / δ: from an arm-2 crest to the next arm-1 crest
    const dm = ((d % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), x1 = ((S.t * 4) % (2 * Math.PI)) + 2 * Math.PI, x2 = x1 - dm;
    const dLab = `δ = ${(d / Math.PI).toFixed(2)}π`;
    if (dm > 0.06 && dm < 2 * Math.PI - 0.06) {
      line(ctx, [[X(x1), yA - a1], [X(x1), yA - a1 - 12]], c.fa, 1, [2, 2]); line(ctx, [[X(x2), yA - a1], [X(x2), yA - a1 - 12]], c.fa, 1, [2, 2]);
      hbrack(ctx, X(x2), X(x1), yA - a1 - 12, c.fa, dLab);
    } else txt(ctx, dLab + tr(" (마루가 겹친다)", " (crests coincide)"), X(x1), yA - a1 - 10, { color: c.fa, size: 11, w: "700", align: "center" });
    fitTxt(ctx, tr("합의 amplitude² = 밝기", "brightness = (sum amplitude)²"), X0, ys - 2 * a1 - 8, L + W - X0, { color: c.ok, size: 10.5 });
    /* ④ 출력 대 ΔL, ⑤ laser 쪽 / ④ output versus ΔL, ⑤ back to the laser */
    const pb = { l: X0, t: B.y + 224, w: L + W - X0 - 8, h: 64 };
    btitle(ctx, c, 4, tr("detector = ½(1 + cos δ): ΔL에 따라", "detector = ½(1 + cos δ) versus ΔL"), L, pb.t - 10, W, { size: 11.5 });
    const Xp = v => pb.l + v / 800 * pb.w, Yp = v => pb.t + pb.h - v * pb.h, po = [], pk = [];
    for (let i = 0; i <= 240; i++) { const Lx = i / 240 * 800, I0 = 0.5 * (1 + Math.cos(4 * Math.PI * Lx * 1e-9 / LAM)); po.push([Xp(Lx), Yp(I0)]); pk.push([Xp(Lx), Yp(1 - I0)]); }
    line(ctx, [[pb.l, pb.t + pb.h], [pb.l + pb.w, pb.t + pb.h]], c.line, 1);
    [0, 133, 266, 399, 532, 665, 798].forEach(v => { line(ctx, [[Xp(v), pb.t + pb.h], [Xp(v), pb.t + pb.h + 3]], c.muted, 1); txt(ctx, String(v), Xp(v), pb.t + pb.h + 14, { color: c.muted, size: 9.5, align: "center", mono: true }); });
    line(ctx, pk, c.vio, 1.4, [4, 3]); line(ctx, po, c.ok, 2);
    dot(ctx, Xp(S.dl), Yp(Iout), 4.5, c.ok, c.ink); dot(ctx, Xp(S.dl), Yp(Iback), 3.5, c.vio);
    badge(ctx, L + 9, pb.t + pb.h + 34, 5, c);
    fitTxt(ctx, tr("초록 = detector · 보라 점선 = laser 쪽 · 합 늘 100% · 가로 = ΔL (nm)", "green = detector · violet dashed = back to laser · sum 100% · across = ΔL (nm)"), L + 22, pb.t + pb.h + 38, W - 22, { color: c.muted, size: 10.5 });
  });
  const an = animate(f, dt => { S.t += dt; });
  function upd() {
    const d = 4 * Math.PI * S.dl * 1e-9 / LAM, Iout = 0.5 * (1 + Math.cos(d));
    $("r1").textContent = `ΔL = ${S.dl.toFixed(0)} nm → ${tr("경로 차", "path difference")} 2ΔL = ${(2 * S.dl).toFixed(0)} nm = ${(2 * S.dl / 532).toFixed(3)} λ → δ = ${(d / Math.PI).toFixed(2)}π\n` +
      `detector = ½(1 + cos δ) = ${(Iout * 100).toFixed(0)}% · ${tr("laser 쪽", "back to laser")} = ${(100 - Iout * 100).toFixed(0)}% · ${tr("합", "sum")} = 100%`;
    paint(f); an.kick();
  }
  bindRange("i1dl", "o1dl", v => v.toFixed(0) + " nm", v => { S.dl = v; upd(); });
  S.dl = +$("i1dl").value; upd();
})();

/* ───────────── 2절: 두 파동의 interference, 글의 1–3 = 그림의 번호 / §2 two-wave interference, items 1–3 = badges ───────────── */
(function () {
  const S = { ph: 0, r: 1 };
  const I = ph => 1 + S.r + 2 * Math.sqrt(S.r) * Math.cos(ph);
  const f = fig("cv2", w => (w >= 640 ? 300 : 590), (ctx, w, h, c) => {
    const wide = w >= 640, ph = S.ph * Math.PI / 180, a2 = Math.sqrt(S.r);
    const A = wide ? { x: 0, y: 0, w: w * 0.5, h } : { x: 0, y: 0, w, h: 270 };
    const B = wide ? { x: w * 0.5 + 16, y: 0, w: w * 0.5 - 16, h } : { x: 0, y: 282, w, h: h - 282 };
    /* ① amplitude 더하기 / ① add amplitudes */
    btitle(ctx, c, 1, tr("amplitude를 더한다: E₁ + E₂ (초록)", "add the amplitudes: E₁ + E₂ (green)"), A.x, A.y + 18, A.w - 4);
    const box = { l: A.x + 30, t: A.y + 52, w: A.w - 40, h: A.h - 82 };
    const { X, Y } = axes(ctx, c, box, [0, 4 * Math.PI], [-2.1, 2.1], { yt: [-2, -1, 0, 1, 2], xt: [[0, "0"], [2 * Math.PI, "λ"], [4 * Math.PI, "2λ"]] });
    const p1 = [], p2 = [], ps = [];
    for (let i = 0; i <= 240; i++) { const x = i / 240 * 4 * Math.PI; p1.push([X(x), Y(Math.cos(x))]); p2.push([X(x), Y(a2 * Math.cos(x + ph))]); ps.push([X(x), Y(Math.cos(x) + a2 * Math.cos(x + ph))]); }
    line(ctx, p1, c.sig, 1.6); line(ctx, p2, c.miss, 1.6, [5, 3]); line(ctx, ps, c.ok, 2.6);
    txt(ctx, "E₁", X(0.25), Y(1) - 5, { color: c.sig, size: 11.5, w: "700" });
    txt(ctx, "E₂", X(4 * Math.PI) - 4, Y(a2 * Math.cos(4 * Math.PI + ph)) + (Math.sin(ph) > 0 ? 14 : -6), { color: c.miss, size: 11.5, w: "700", align: "right" });
    // φ: E₂ 마루에서 E₁ 마루까지 / φ: from an E₂ crest to the E₁ crest at x = 2π
    const xm = ((2 * Math.PI - ph) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI), yb = box.t - 8;
    if (S.ph > 2 && S.ph < 358 && a2 > 0.05) {
      line(ctx, [[X(2 * Math.PI), Y(1)], [X(2 * Math.PI), yb]], c.fa, 1, [2, 2]); line(ctx, [[X(xm), Y(a2)], [X(xm), yb]], c.fa, 1, [2, 2]);
      hbrack(ctx, X(xm), X(2 * Math.PI), yb, c.fa, `φ = ${S.ph.toFixed(0)}°`);
    } else txt(ctx, `φ = ${S.ph.toFixed(0)}°`, X(2 * Math.PI), yb - 2, { color: c.fa, size: 11, w: "700", align: "center" });
    /* ② 제곱하면 세기, ③ visibility / ② square → intensity, ③ visibility */
    btitle(ctx, c, 2, tr("제곱하면 세기 I: cos φ 항이 오르내린다", "square → intensity I: the cos φ term swings"), B.x, B.y + 18, B.w - 4);
    const bb = { l: B.x + 30, t: B.y + 52, w: B.w - 140, h: B.h - 98 };
    const R = axes(ctx, c, bb, [0, 360], [0, 4.2], { xt: [0, 90, 180, 270, 360].map(v => [v, v + "°"]), yt: [0, 1, 2, 3, 4], xlabel: tr("phase difference φ", "phase difference φ") });
    txt(ctx, "I", bb.l - 18, bb.t - 6, { color: c.muted, size: 11.5, w: "600" });
    const mx = I(0), mn = I(Math.PI), mean = 1 + S.r, V = (mx - mn) / (mx + mn);
    line(ctx, [[bb.l, R.Y(mx)], [bb.l + bb.w, R.Y(mx)]], c.ink, 1, [4, 3]); line(ctx, [[bb.l, R.Y(mn)], [bb.l + bb.w, R.Y(mn)]], c.ink, 1, [4, 3]);
    line(ctx, [[bb.l, R.Y(mean)], [bb.l + bb.w, R.Y(mean)]], c.muted, 1, [1, 3]);
    const pi = []; for (let i = 0; i <= 180; i++) { const a = i * 2; pi.push([R.X(a), R.Y(I(a * Math.PI / 180))]); }
    line(ctx, pi, c.ok, 2.4);
    line(ctx, [[R.X(S.ph), bb.t], [R.X(S.ph), bb.t + bb.h]], c.fa, 1, [3, 3]);
    dot(ctx, R.X(S.ph), R.Y(I(ph)), 5.5, c.fa, c.ink);
    // 오른쪽 이름: 겹치면 비켜 쓴다 / labels on the right, nudged apart when close
    const xl = bb.l + bb.w + 5, yMx = R.Y(mx) + 4, yMn = R.Y(mn) + 4; let yMe = R.Y(mean) + 4;
    const sep = (yMn - yMx) > 26;
    txt(ctx, "I_max", xl, sep ? yMx : yMx - 4, { color: c.ink, size: 11 }); txt(ctx, "I_min", xl, sep ? Math.min(yMn, bb.t + bb.h - 4) : yMn + 6, { color: c.ink, size: 11 });
    if (sep) txt(ctx, "I₁ + I₂", xl, yMe, { color: c.muted, size: 10.5 });
    const xb = xl + 52; vbrack(ctx, xb, R.Y(mx), R.Y(mn), c.ink);
    badge(ctx, xb + 16, (R.Y(mx) + R.Y(mn)) / 2 - 10, 3, c);
    txt(ctx, `V = ${V.toFixed(2)}`, xb + 6, (R.Y(mx) + R.Y(mn)) / 2 + 12, { color: c.ink, size: 11.5, w: "700" });
  });
  function upd() {
    const ph = S.ph * Math.PI / 180, mx = I(0), mn = I(Math.PI), V = (mx - mn) / (mx + mn);
    $("r2").textContent = `I₂/I₁ = ${S.r.toFixed(2)}, φ = ${S.ph.toFixed(0)}° → I = I₁ + I₂ + 2√(I₁I₂) cos φ = ${I(ph).toFixed(2)} (I₁ = 1)\n` +
      `I_max = ${mx.toFixed(2)}, I_min = ${mn.toFixed(2)} → V = (I_max − I_min)/(I_max + I_min) = ${V.toFixed(3)}`;
    paint(f);
  }
  bindRange("i2ph", "o2ph", v => v.toFixed(0) + "°", v => { S.ph = v; upd(); });
  bindRange("i2r", "o2r", v => v.toFixed(2), v => { S.r = v; upd(); });
  S.ph = +$("i2ph").value; S.r = +$("i2r").value; upd();
})();

/* ───────────── 3절: beam splitter, 글의 1–4 = 그림의 번호 / §3 beam splitter, items 1–4 = badges ───────────── */
(function () {
  const S = { a: 0, ph: 90 };
  const T = 1 / Math.SQRT2; // t = 1/√2, r = i/√2
  const f = fig("cv3", w => (w >= 640 ? 268 : 505), (ctx, w, h, c) => {
    const ph = S.ph * Math.PI / 180, wide = w >= 640;
    const E1 = [1, 0], E2 = [S.a * Math.cos(ph), S.a * Math.sin(ph)], t = [T, 0], r = [0, T];
    const tE1 = cmul(E1, t), rE2 = cmul(E2, r), rE1 = cmul(E1, r), tE2 = cmul(E2, t), E3 = cadd(tE1, rE2), E4 = cadd(rE1, tE2);
    const A = wide ? { x: 0, y: 0, w: w * 0.4, h } : { x: 0, y: 0, w, h: 282 };
    const B = wide ? { x: w * 0.4 + 14, y: 0, w: w * 0.6 - 14, h } : { x: 0, y: 292, w, h: h - 292 };
    /* (가) splitter / (a) the splitter */
    btitle(ctx, c, 1, tr("입력 둘: E₁ (파랑), E₂ (주황)", "two inputs: E₁ (blue), E₂ (orange)"), A.x, A.y + 18, A.w - 4);
    const L = Math.min(A.w * 0.26, 84), cx = A.x + Math.max(A.w * 0.36, L + 40), cy = A.y + 48 + L;
    arrow(ctx, cx - L - 14, cy, cx - 8, cy, c.sig, 2.6); txt(ctx, "E₁", cx - L - 14, cy - 8, { color: c.sig, w: "700", size: 12 });
    if (S.a > 0.01) { arrow(ctx, cx, cy + L + 12, cx, cy + 8, c.miss, 1 + 2 * S.a); txt(ctx, "E₂", cx + 8, cy + L + 8, { color: c.miss, w: "700", size: 12 }); }
    else { line(ctx, [[cx, cy + L + 12], [cx, cy + 8]], c.miss, 1, [3, 3]); txt(ctx, tr("E₂ = 0", "E₂ = 0"), cx + 8, cy + L + 8, { color: c.miss, size: 11 }); }
    const P3 = cab2(E3), P4 = cab2(E4);
    ctx.save(); ctx.globalAlpha = 0.25 + 0.75 * Math.min(1, P3); arrow(ctx, cx + 8, cy, cx + L + 14, cy, c.ok, 1.5 + 2.5 * P3); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.25 + 0.75 * Math.min(1, P4); arrow(ctx, cx, cy - 8, cx, cy - L - 10, c.vio, 1.5 + 2.5 * P4); ctx.restore();
    ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 16, cy + 16); ctx.lineTo(cx + 16, cy - 16); ctx.stroke(); ctx.restore();
    txt(ctx, "E₄ = r E₁ + t E₂", cx + 10, cy - L + 2, { color: c.vio, w: "700", size: 12 });
    badge(ctx, cx + 20, cy + 22, 2, c);
    txt(ctx, "E₃ = t E₁ + r E₂", cx + 32, cy + 26, { color: c.ok, w: "700", size: 12 });
    fitTxt(ctx, tr("t = 투과, r = 반사", "t = transmitted, r = reflected"), cx + 32, cy + 42, A.x + A.w - cx - 34, { color: c.muted, size: 10.5 });
    /* (나) phasor: 입력 둘, 출력 둘 (출력은 몫 두 개를 이어 붙인다) / (b) phasors: two inputs, two outputs (each output = two pieces head to tail) */
    const cw = B.w / 4, rad = Math.min(cw * 0.29, 36), oy = B.y + 44 + rad * 1.45;
    txt(ctx, tr("입력", "inputs"), B.x + cw, B.y + 14, { color: c.muted, size: 11, w: "600", align: "center" });
    txt(ctx, tr("출력 = 몫 둘의 합", "outputs = sum of two pieces"), B.x + cw * 3, B.y + 14, { color: c.muted, size: 11, w: "600", align: "center" });
    line(ctx, [[B.x + cw * 2, B.y + 4], [B.x + cw * 2, oy + rad * 1.5]], c.line, 1);
    const cells = [["E₁", c.sig, [[E1, c.sig]]], ["E₂", c.miss, [[E2, c.miss]]], ["E₃", c.ok, [[tE1, c.sig], [rE2, c.miss]], E3], ["E₄", c.vio, [[rE1, c.sig], [tE2, c.miss]], E4]];
    cells.forEach(([nm, col_, parts, sum], k) => {
      const ox = B.x + cw * (k + 0.5), Xp = z => ox + z[0] * rad, Yp = z => oy - z[1] * rad;
      ctx.save(); ctx.strokeStyle = c.line; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(ox, oy, rad, 0, 7); ctx.stroke(); ctx.restore();
      line(ctx, [[ox - rad - 4, oy], [ox + rad + 4, oy]], c.line, 1); line(ctx, [[ox, oy - rad - 4], [ox, oy + rad + 4]], c.line, 1);
      let p = [0, 0];
      parts.forEach(([z, cc]) => { if (cab2(z) > 1e-6) arrow(ctx, Xp(p), Yp(p), Xp(cadd(p, z)), Yp(cadd(p, z)), cc, 2.2); p = cadd(p, z); });
      if (sum && cab2(sum) > 1e-4) arrow(ctx, Xp([0, 0]), Yp([0, 0]), Xp(sum), Yp(sum), col_, 3);
      txt(ctx, nm, ox, B.y + 36, { color: col_, w: "700", size: 12, align: "center" });
      txt(ctx, tr("세기 ", "power ") + cab2(sum || parts[0][0]).toFixed(2), ox, oy + rad * 1.45 + 14, { color: c.ink, size: 11, align: "center", mono: true });
    });
    const yb = oy + rad * 1.45 + 40;
    badge(ctx, B.x + 9, yb - 4, 3, c);
    fitTxt(ctx, tr("반사 몫 (r)은 90° 돌아 있다: E₃의 주황, E₄의 파랑", "the reflected piece (r) is turned by 90°: orange in E₃, blue in E₄"), B.x + 22, yb, B.w - 24, { color: c.ink, size: 11 });
    badge(ctx, B.x + 9, yb + 20, 4, c);
    fitTxt(ctx, tr(`세기: E₃ ${P3.toFixed(2)} + E₄ ${P4.toFixed(2)} = 입력 ${(1 + S.a * S.a).toFixed(2)}`, `power: E₃ ${P3.toFixed(2)} + E₄ ${P4.toFixed(2)} = input ${(1 + S.a * S.a).toFixed(2)}`), B.x + 22, yb + 24, B.w - 24, { color: c.ink, size: 11.5, w: "700" });
  });
  function upd() {
    // |E₃|² = ½(1 + a² − 2a sin φ), |E₄|² = ½(1 + a² + 2a sin φ)
    const ph = S.ph * Math.PI / 180, P3 = 0.5 * (1 + S.a * S.a - 2 * S.a * Math.sin(ph)), P4 = 0.5 * (1 + S.a * S.a + 2 * S.a * Math.sin(ph));
    $("r3").textContent = `t = 1/√2, r = i/√2 (${tr("반사 몫은 90° 돌아 있다", "the reflected piece is turned by 90°")}) · |E₂| = ${S.a.toFixed(2)}, ${tr("phase", "phase")} ${S.ph.toFixed(0)}°\n` +
      `${tr("입력 세기", "input power")} ${(1 + S.a * S.a).toFixed(2)} → E₃ ${P3.toFixed(2)} + E₄ ${P4.toFixed(2)} = ${(P3 + P4).toFixed(2)} (${tr("에너지 보존", "energy conserved")})`;
    paint(f);
  }
  bindRange("i3a", "o3a", v => v.toFixed(2), v => { S.a = v; upd(); });
  bindRange("i3ph", "o3ph", v => v.toFixed(0) + "°", v => { S.ph = v; upd(); });
  S.a = +$("i3a").value; S.ph = +$("i3ph").value; upd();
})();

/* ───────────── 4절: splitter를 두 번 지나는 빛, 6단계 (글의 1–6 = 단계) / §4 the splitter used twice, 6 steps (items 1–6 = steps) ───────────── */
/* 대칭 convention t = √T, r = i√R (3절). 거울 1 = 위 (먼저 반사), 거울 2 = 오른쪽 (먼저 투과, 움직임), δ = φ₂ − φ₁. 6단계 = arm 2 막음
   Symmetric convention t = √T, r = i√R (§3). Mirror 1 = up (reflected first), mirror 2 = right (transmitted first, moves), δ = φ₂ − φ₁. Step 6 = arm 2 blocked */
(function () {
  const S = { st: 1, R: 0.3, d: 60 };
  const ex = deg => [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)];
  const blk = () => S.st === 6;
  function amps() {
    const t = [Math.sqrt(1 - S.R), 0], r = [0, Math.sqrt(S.R)], e2 = blk() ? [0, 0] : ex(S.d);
    const d1 = cmul(r, t), d2 = cmul(cmul(t, r), e2), b1 = cmul(r, r), b2 = cmul(cmul(t, t), e2);
    return { t, r, d1, d2, b1, b2, det: cadd(d1, d2), back: cadd(b1, b2) };
  }
  /* 화살표 가운데 옆에 이름 / a label beside the middle of an arrow */
  function alab(ctx, x0, y0, x1, y1, s, color, side = 1) {
    const L = Math.hypot(x1 - x0, y1 - y0); if (L < 8) return;
    const nx = -(y1 - y0) / L * side, ny = (x1 - x0) / L * side;
    txt(ctx, s, (x0 + x1) / 2 + nx * 11, (y0 + y1) / 2 + ny * 11 + 4, { color, size: 10.5, w: "700", align: "center" });
  }
  const f = fig("cvTP", w => (w >= 700 ? 372 : 690), (ctx, w, h, c) => {
    const wide = w >= 700, st = S.st, A0 = amps();
    const A = wide ? { x: 0, y: 0, w: w * 0.44, h } : { x: 0, y: 0, w, h: 300 };
    const B = wide ? { x: w * 0.44 + 16, y: 0, w: w * 0.56 - 16, h } : { x: 0, y: 312, w, h: h - 312 };
    const g = c.line, C1 = c.sig, C2 = c.miss; // 빛이 갈 수 있는 길 = 옅은 회색 / possible paths = light grey
    /* (가) 배치도와 길 / (a) layout and paths */
    const title = [tr("arm 1 → detector: 나갈 때 r, 돌아올 때 t", "arm 1 → detector: r out, t back"), tr("arm 2 → detector: 나갈 때 t, 돌아올 때 r", "arm 2 → detector: t out, r back"),
      tr("detector에서 두 길을 더한다", "add both paths at the detector"), tr("laser 쪽: r·r과 t·t", "back to the laser: r·r and t·t"),
      tr("두 출력의 합 = 입력", "the two outputs add up to the input"), tr("arm 2를 막으면 detector = 최대의 ¼", "arm 2 blocked: detector = ¼ of the maximum")][st - 1];
    btitle(ctx, c, st, title, A.x, A.y + 18, A.w - 4);
    const arm = Math.min(A.w * 0.3, 96), cx = A.x + Math.max(A.w * 0.47, 120), cy = A.y + 52 + arm;
    const L0 = [A.x + 52, cy], BS = [cx, cy], M1 = [cx, cy - arm], M2 = [cx + arm, cy], D = [cx, cy + arm * 0.78], blkX = cx + arm * 0.55;
    line(ctx, [L0, BS], g, 2.5); line(ctx, [BS, M1], g, 2.5); line(ctx, [BS, M2], g, 2.5); line(ctx, [BS, D], g, 2.5);
    ctx.save(); ctx.fillStyle = c.ink; ctx.fillRect(A.x + 6, cy - 9, 46, 18); ctx.restore();
    txt(ctx, "laser", A.x + 29, cy + 4, { color: c.bg, size: 10, align: "center", w: "700" });
    ctx.save(); ctx.fillStyle = c.muted; ctx.fillRect(cx - 16, cy - arm - 7, 32, 6); ctx.fillRect(cx + arm + 1, cy - 16, 6, 32); ctx.restore();
    txt(ctx, tr("거울 1 (arm 1)", "mirror 1 (arm 1)"), cx + 20, cy - arm - 1, { color: C1, size: 11, w: "600" });
    txt(ctx, tr("거울 2 (arm 2)", "mirror 2 (arm 2)"), cx + arm + 10, cy - 22, { color: C2, size: 11, w: "600", align: "right" });
    ctx.save(); ctx.fillStyle = c.ok; ctx.fillRect(D[0] - 28, D[1], 56, 18); ctx.restore();
    txt(ctx, "detector", D[0], D[1] + 13, { color: "#fff", size: 10, align: "center", w: "700" });
    /* 길 하나: 점들을 따라 조금 옆으로 비켜 그린다 / one path: a polyline shifted sideways a little */
    const path = (pts, col_, off, noArrow) => { const q = pts.map(p => [p[0] + off, p[1] + off]); line(ctx, q, col_, 2.6); const a = q[q.length - 2], b = q[q.length - 1]; if (!noArrow) arrow(ctx, a[0] + (b[0] - a[0]) * 0.55, a[1] + (b[1] - a[1]) * 0.55, a[0] + (b[0] - a[0]) * 0.62, a[1] + (b[1] - a[1]) * 0.62, col_, 2.6); };
    const toBlock = [L0, BS, [blkX, cy]], LB = [L0[0] + 6, cy];
    const showDet1 = [1, 3, 5, 6].includes(st), showDet2 = [2, 3, 5].includes(st), showBack = st === 4 || st === 5;
    if (showDet1) path([L0, BS, M1, BS, D], C1, -3);
    if (showDet2) path([L0, BS, M2, BS, D], C2, 3);
    if (showBack) { path([L0, BS, M1, BS, LB], C1, -6); path([L0, BS, M2, BS, LB], C2, 6); }
    if (blk()) {
      path(toBlock, C2, 3, true);
      ctx.save(); ctx.fillStyle = c.ink; ctx.fillRect(blkX - 4, cy - 16, 8, 32); ctx.restore();
      txt(ctx, tr("막음", "blocked"), blkX, cy + 30, { color: c.ink, size: 10.5, align: "center", w: "700" });
    }
    txt(ctx, "splitter", cx - 16, cy + 24, { color: c.muted, size: 10.5, align: "right" });
    ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 13, cy + 13); ctx.lineTo(cx + 13, cy - 13); ctx.stroke(); ctx.restore();
    /* 출력의 밝기: detector = 초록, laser 쪽 = 보라 / output brightness: detector = green, back = violet */
    const Pd = cab2(A0.det), Pb = cab2(A0.back), glow = (x, y, r, col_, a) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col_; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); };
    if (st === 3 || st >= 5) glow(D[0], D[1] + 32, 11, c.ok, 0.1 + 0.85 * Math.min(1, Pd));
    if (st === 4 || st === 5) glow(A.x + 29, cy - 28, 10, c.vio, 0.1 + 0.85 * Math.min(1, Pb));
    txt(ctx, tr("laser 쪽으로", "back to laser"), A.x + 44, cy - 24, { color: c.vio, size: 10.5, w: "600" });
    txt(ctx, `t = √T = ${Math.sqrt(1 - S.R).toFixed(3)},  r = i√R = ${Math.sqrt(S.R).toFixed(3)}i`, A.x + 6, A.y + A.h - 10, { color: c.muted, size: 10.5, mono: true });
    /* (나) phasor: detector와 laser 쪽 / (b) phasors at the detector and back toward the laser */
    const pw = B.w / 2, rad = Math.max(30, Math.min((pw - 36) / 2.1, (B.h - 140) / 2.25));
    const panelsP = [
      { x0: B.x + pw * 0.5, nm: tr("detector에서", "at the detector"), col_: c.ok, a1: A0.d1, a2: A0.d2, s: A0.det, on: st !== 4, k: "det", l1: "r·t", l2: "t·r" },
      { x0: B.x + pw * 1.5, nm: tr("laser 쪽으로", "back toward the laser"), col_: c.vio, a1: A0.b1, a2: A0.b2, s: A0.back, on: st === 4 || st === 5, k: "back", l1: "r·r", l2: "t·t" }];
    const oy = B.y + 40 + rad * 1.08;
    panelsP.forEach(P => {
      ctx.save(); ctx.globalAlpha = P.on ? 1 : 0.25;
      txt(ctx, P.nm, P.x0, B.y + 14, { color: P.col_, size: 12, w: "700", align: "center" });
      ctx.strokeStyle = c.line; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(P.x0, oy, rad, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      line(ctx, [[P.x0 - rad - 6, oy], [P.x0 + rad + 6, oy]], c.line, 1); line(ctx, [[P.x0, oy - rad - 6], [P.x0, oy + rad + 6]], c.line, 1);
      const X = z => P.x0 + z[0] * rad, Yp = z => oy - z[1] * rad, O = [0, 0];
      const det = P.k === "det", only1 = det && (st === 1 || st === 6), sep = det && st === 2;
      if (det && st === 6) {
        const mx = cadd(P.a1, P.a1); ctx.save(); ctx.setLineDash([5, 4]); line(ctx, [[X(O), Yp(O)], [X(mx), Yp(mx)]], c.ok, 2.4); ctx.restore();
        txt(ctx, tr("최대 (δ = 0, 두 arm)", "maximum (δ = 0, both arms)"), X(mx) + 8, Yp(mx) + 4, { color: c.ok, size: 10.5, w: "700" });
      }
      if (cab2(P.a1) > 1e-9) { arrow(ctx, X(O), Yp(O), X(P.a1), Yp(P.a1), C1, 2.6); alab(ctx, X(O), Yp(O), X(P.a1), Yp(P.a1), P.l1, C1, det ? 1 : -1); }
      if (!only1 && cab2(P.a2) > 1e-9) {
        const s0 = sep ? O : P.a1, en = cadd(s0, P.a2); arrow(ctx, X(s0), Yp(s0), X(en), Yp(en), C2, 2.6); alab(ctx, X(s0), Yp(s0), X(en), Yp(en), P.l2, C2, -1);
        // δ 호 (빨강): arm 1 방향에서 arm 2 방향까지 / δ arc (red): from the arm-1 direction to the arm-2 direction
        if (det && S.d > 3 && S.d < 357) {
          const a0 = Math.atan2(P.a1[1], P.a1[0]), rr = Math.min(18, rad * 0.35);
          ctx.save(); ctx.strokeStyle = c.fa; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(X(s0), Yp(s0), rr, -a0, -(a0 + S.d * Math.PI / 180), true); ctx.stroke(); ctx.restore();
          if (!sep) line(ctx, [[X(s0), Yp(s0)], [X(cadd(s0, [P.a1[0] * 0.5, P.a1[1] * 0.5])), Yp(cadd(s0, [P.a1[0] * 0.5, P.a1[1] * 0.5]))]], c.fa, 1, [2, 2]);
          const am = a0 + S.d * Math.PI / 360; txt(ctx, "δ", X(s0) + Math.cos(am) * (rr + 8), Yp(s0) - Math.sin(am) * (rr + 8) + 4, { color: c.fa, size: 11.5, w: "700", align: "center" });
        }
      }
      if (!only1 && !sep && cab2(P.s) > 1e-5) arrow(ctx, X(O), Yp(O), X(P.s), Yp(P.s), P.col_, 3.2);
      dot(ctx, X(O), Yp(O), 2.5, c.ink);
      ctx.restore();
    });
    txt(ctx, tr("점선 원 = amplitude 1 · 파랑 = arm 1, 주황 = arm 2 · 빨강 = δ", "dashed circle = amplitude 1 · blue = arm 1, orange = arm 2 · red = δ"), B.x + B.w / 2, oy + rad + 22, { color: c.muted, size: 10.5, align: "center" });
    /* 두 출력의 세기 막대 / power bars of the two outputs */
    const bl = B.x + 96, bw = B.w - 150, by = oy + rad + 48;
    [[tr("detector", "detector"), Pd, c.ok], [tr("laser 쪽", "back"), Pb, c.vio]].forEach(([nm, v, col_], i) => {
      const y = by + i * 24, on = i === 0 ? (st === 3 || st === 5 || st === 6) : (st === 4 || st === 5);
      ctx.save(); ctx.globalAlpha = on ? 1 : 0.3;
      txt(ctx, nm, bl - 8, y + 12, { color: col_, size: 11, align: "right", w: "600" });
      ctx.fillStyle = c.wash; ctx.fillRect(bl, y, bw, 16); ctx.fillStyle = col_; ctx.fillRect(bl, y, bw * Math.min(1, v), 16);
      txt(ctx, v.toFixed(3), bl + bw + 6, y + 12, { color: c.ink, size: 11, mono: true, w: "600" });
      ctx.restore();
    });
    if (st === 6) { const xm = bl + bw * 4 * S.R * (1 - S.R); line(ctx, [[xm, by - 4], [xm, by + 20]], c.ok, 2); txt(ctx, tr("최대 4RT", "max 4RT"), xm, by - 7, { color: c.ok, size: 10.5, w: "700", align: "center" }); }
    line(ctx, [[bl + bw, by - 4], [bl + bw, by + 44]], c.ink, 1.2, [3, 3]);
    txt(ctx, tr("점선 = 입력 1", "dashed = input 1"), bl + bw, by + 58, { color: c.muted, size: 10, align: "right" });
  });
  const pl = playLoop(f, $("bTPplay"), dt => { S.d = (S.d + 80 * dt) % 360; $("iTPd").value = Math.round(S.d); $("oTPd").textContent = Math.round(S.d) + "°"; upd(false); }, [tr("▶ δ 돌리기", "▶ Sweep δ"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  function upd(repaint = true) {
    const R = S.R, T = 1 - R, sR = Math.sqrt(R), sT = Math.sqrt(T), A_ = Math.sqrt(R * T), cd = Math.cos(S.d * Math.PI / 180);
    const f3 = v => v.toFixed(3), dg = `${Math.round(S.d)}°`, Id = 2 * R * T * (1 + cd), Ib = R * R + T * T - 2 * R * T * cd;
    const L = {
      1: tr(`1단계 · arm 1 → detector: 나갈 때 반사 r = i√R = ${f3(sR)}i, 돌아올 때 투과 t = √T = ${f3(sT)}\n화살표 r·t = ${f3(A_)}i, 길이 √(RT) = ${f3(A_)}`,
        `Step 1 · Arm 1 → detector: reflected out, r = i√R = ${f3(sR)}i; transmitted back, t = √T = ${f3(sT)}\nArrow r·t = ${f3(A_)}i, length √(RT) = ${f3(A_)}`),
      2: tr(`2단계 · arm 2 → detector: 먼저 투과 t, 다음에 반사 r → t·r = r·t\n길이는 같은 ${f3(A_)}, 방향만 δ = ${dg} 돌아 있다 (빨간 호)`,
        `Step 2 · Arm 2 → detector: transmitted first (t), reflected second (r) → t·r = r·t\nThe same length ${f3(A_)}, only turned by δ = ${dg} (red arc)`),
      3: tr(`3단계 · detector에서 두 화살표를 이어 붙인다\nI_det = 2RT(1 + cos δ) = 2 × ${f3(R * T)} × (1 + ${cd.toFixed(3)}) = ${f3(Id)}\nδ = 180°이면 같은 길이의 두 화살표가 지워진다: 어떤 R에서도 0`,
        `Step 3 · At the detector the two arrows are joined head to tail\nI_det = 2RT(1 + cos δ) = 2 × ${f3(R * T)} × (1 + ${cd.toFixed(3)}) = ${f3(Id)}\nAt δ = 180° the two equal arrows cancel: 0 for every R`),
      4: tr(`4단계 · laser 쪽: arm 1은 r·r = −R = −${f3(R)}, arm 2는 t·t = T = ${f3(T)}\nI_back = R² + T² − 2RT cos δ = ${f3(Ib)}\n길이가 달라 (T − R)² = ${f3((T - R) ** 2)} 아래로는 못 간다 (50:50일 때만 0)`,
        `Step 4 · Back to the laser: arm 1 gives r·r = −R = −${f3(R)}, arm 2 gives t·t = T = ${f3(T)}\nI_back = R² + T² − 2RT cos δ = ${f3(Ib)}\nUnequal lengths: never below (T − R)² = ${f3((T - R) ** 2)} (0 only for 50:50)`),
      5: tr(`5단계 · detector ${f3(Id)} + laser 쪽 ${f3(Ib)} = ${f3(Id + Ib)}\n잃는 빛이 없다: phase는 빛을 두 출력 사이로 옮길 뿐이다`,
        `Step 5 · detector ${f3(Id)} + back ${f3(Ib)} = ${f3(Id + Ib)}\nNothing is lost: the phase only moves light between the two outputs`),
      6: tr(`6단계 · arm 2 막음: detector에는 arm 1의 r·t 하나만 온다 → RT = ${f3(R * T)}\n최대 (δ = 0, 두 arm) 4RT = ${f3(4 * R * T)}의 정확히 ¼: 화살표 길이 ½ → 세기 ¼\nδ와 상관없다. laser 쪽에는 r·r 하나만: R² = ${f3(R * R)}`,
        `Step 6 · Arm 2 blocked: only arm 1's r·t reaches the detector → RT = ${f3(R * T)}\nExactly ¼ of the maximum 4RT = ${f3(4 * R * T)} (δ = 0, both arms): half the arrow → a quarter of the power\nNo dependence on δ. Back toward the laser only r·r: R² = ${f3(R * R)}`)
    };
    $("rTP").textContent = L[S.st];
    if (repaint) paint(f);
  }
  /* δ 조절은 2–5단계에서만 보인다 / the δ controls appear only in steps 2–5 */
  function showCtl() { const on = S.st >= 2 && S.st <= 5; $("lTPd").style.display = on ? "" : "none"; $("bTPplay").style.display = on ? "" : "none"; if (!on && pl.on) pl.stop(); }
  bindSeg("gTPst", v => { S.st = +v; showCtl(); upd(); });
  bindRange("iTPr", "oTPr", v => v.toFixed(2), v => { S.R = v; upd(); });
  bindRange("iTPd", "oTPd", v => v.toFixed(0) + "°", v => { S.d = v; upd(); });
  S.R = +$("iTPr").value; S.d = +$("iTPd").value; showCtl(); upd();
})();

/* ───────────── 5절: 기울어진 두 beam의 fringe, 글의 1–3 = 그림의 번호 / §5 fringes from two tilted beams, items 1–3 = badges ───────────── */
(function () {
  const S = { th: 1000, ph: 0 };
  const W0 = 1e-3; // beam 반지름 1 mm / beam radius 1 mm
  const N = 150; let img = null, key = "";
  /* (가) 두 beam의 wavefront와 card (각도는 크게 그림) / (a) wavefronts of the two beams and the card (angle exaggerated) */
  function schem(ctx, c, P) {
    const xc = P.x + P.w - 50, yT = P.y + 30, yW = P.y + P.h - 70, yc = (yT + yW) / 2, lamD = 20, xL = Math.max(P.x + 4, xc - 190);
    // 그린 각 thD: card 길이 (yW − yT)를 지름 2w로 보고 줄 수가 실제 N = 2wθ/λ와 같게 / drawn angle thD: the card length (yW − yT) stands for the diameter 2w, so the stripe count equals the real N = 2wθ/λ
    const thD = Math.asin(Math.min(0.95, S.th * 1e-6 * 2 * W0 * lamD / (LAM * (yW - yT)))), u = [Math.cos(thD), -Math.sin(thD)], v = [Math.sin(thD), Math.cos(thD)], pOff = S.ph / 360 * lamD;
    txt(ctx, "card", xc, yT - 8, { color: c.ink, size: 11, w: "700", align: "center" });
    ctx.save(); ctx.beginPath(); ctx.rect(xL, yT, xc - xL, yW - yT); ctx.clip();
    ctx.globalAlpha = 0.7;
    for (let x = xc; x > xL; x -= lamD) line(ctx, [[x, yT], [x, yW]], c.sig, 1.4);
    const s0 = xc * u[0] + yc * u[1] + pOff, corners = [[xL, yT], [xc, yT], [xL, yW], [xc, yW]].map(p => p[0] * u[0] + p[1] * u[1]);
    const sMin = Math.min(...corners), sMax = Math.max(...corners);
    for (let s = s0 - Math.ceil((s0 - sMin) / lamD) * lamD; s <= sMax; s += lamD) line(ctx, [[u[0] * s - v[0] * 900, u[1] * s - v[1] * 900], [u[0] * s + v[0] * 900, u[1] * s + v[1] * 900]], c.miss, 1.4, [5, 3]);
    ctx.restore();
    line(ctx, [[xc, yT], [xc, yW]], c.ink, 3);
    // card 위 밝은 곳 = 두 마루가 만나는 곳 / bright spots on the card = where both crests meet
    if (thD > 0.004) {
      const sp = lamD / Math.sin(thD), ys = []; for (let k = -40; k <= 40; k++) { const y = yc - (pOff + k * lamD) / Math.sin(thD); if (y > yT + 2 && y < yW - 2) ys.push(y); }
      ys.forEach(y => dot(ctx, xc, y, 4, c.ok));
      if (ys.length >= 2) {
        ys.sort((a, b) => Math.abs(a - yc) - Math.abs(b - yc)); const y0 = Math.min(ys[0], ys[1]), y1 = Math.max(ys[0], ys[1]);
        line(ctx, [[xc + 8, y0], [xc + 12, y0], [xc + 12, y1], [xc + 8, y1]], c.ink, 1.4);
        txt(ctx, "Λ", xc + 16, (y0 + y1) / 2 + 4, { color: c.ink, size: 12, w: "700" });
        badge(ctx, xc + 38, (y0 + y1) / 2, 2, c);
      } else txt(ctx, tr("Λ > card", "Λ > card"), xc + 8, yc, { color: c.ink, size: 10.5 });
      void sp;
    } else txt(ctx, tr("θ = 0: 줄 없음", "θ = 0: no stripes"), xc - 4, yW + 14, { color: c.ok, size: 10.5, w: "700", align: "right" });
    txt(ctx, tr("card 길이 = 2w", "card length = 2w"), xc, yW + (thD > 0.004 ? 14 : 28), { color: c.muted, size: 10, align: "center" });
    // 방향 화살표와 θ / direction arrows and θ
    const ox = P.x + 14, oy = P.y + P.h - 14, La = 88;
    arrow(ctx, ox, oy, ox + La, oy, c.sig, 2); arrow(ctx, ox, oy, ox + La * u[0], oy + La * u[1], c.miss, 2);
    txt(ctx, tr("arm 1", "arm 1"), ox + La + 4, oy + 4, { color: c.sig, size: 10.5, w: "700" });
    txt(ctx, tr("arm 2", "arm 2"), ox + La * u[0] + 4, oy + La * u[1] - 2 - Math.max(0, 12 - La * Math.sin(thD)), { color: c.miss, size: 10.5, w: "700" });
    if (thD > 0.01) { ctx.save(); ctx.strokeStyle = c.fa; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ox, oy, 54, -thD, 0); ctx.stroke(); ctx.restore(); }
    // 두 화살표 사이가 좁으면 θ를 주황 화살표 위에 / if the gap between the arrows is narrow, put θ above the orange arrow
    const gapT = 62 * Math.sin(thD); if (thD > 0.01) txt(ctx, "θ", ox + 60, gapT > 15 ? oy - gapT / 2 + 4 : oy - gapT - 6, { color: c.fa, size: 12, w: "700" });
    const cx1 = ox + La + 44, cw = P.x + P.w - cx1 - 12;
    badge(ctx, cx1, oy - 18, 1, c);
    fitTxt(ctx, tr("두 beam 사이 각 θ", "angle θ between"), cx1 + 12, oy - 14, cw, { color: c.ink, size: 10.5 });
    fitTxt(ctx, tr("(크게 그림)", "the beams (exaggerated)"), cx1 + 12, oy + 2, cw, { color: c.muted, size: 10.5 });
  }
  const f = fig("cv4", w => (w >= 640 ? 300 : 600 + Math.min(w - 40, 280)), (ctx, w, h, c) => {
    const wide = w >= 640, th = S.th * 1e-6, ph = S.ph * Math.PI / 180, half = 1.6 * W0;
    const size = wide ? Math.min(h - 76, 0.27 * w) : Math.min(w - 40, 280);
    const P1 = wide ? { x: 0, y: 0, w: w * 0.31, h } : { x: 0, y: 0, w, h: 300 };
    const x0 = wide ? P1.w + 16 : (w - size) / 2, y0 = wide ? 30 : 334;
    schem(ctx, c, P1);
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
    /* (나) card에 비친 beam, ③ 2w 안의 줄 수 / (b) the beam on the card, ③ stripes across 2w */
    ctx.imageSmoothingEnabled = true; ctx.drawImage(img, x0, y0, size, size);
    fitTxt(ctx, tr("card에 비친 출력 beam", "output beam on the card"), x0, y0 - 10, size, { color: c.ink, w: "700", size: 12 });
    const per = th > 0 ? LAM / th : Infinity, nf = 2 * W0 / per, bx0 = x0 + size * (0.5 - 1 / 3.2), bx1 = x0 + size * (0.5 + 1 / 3.2);
    hbrack(ctx, bx0, bx1, y0 + size + 14, c.ink, "", {}); line(ctx, [[bx0, y0 + size + 18], [bx0, y0 + size + 10]], c.ink, 1.4);
    badge(ctx, x0 + 9, y0 + size + 30, 3, c);
    fitTxt(ctx, tr(`2w = 2 mm 안에 N ≈ ${nf.toFixed(1)}줄`, `N ≈ ${nf.toFixed(1)} stripes across 2w = 2 mm`), x0 + 22, y0 + size + 34, size - 22, { color: c.ink, size: 11.5, w: "700" });
    /* (다) 가운데 줄의 세기와 Λ / (c) intensity along the centre line and Λ */
    const bx = wide ? { l: x0 + size + 52, t: 48, w: w - x0 - size - 62, h: h - 98 } : { l: 44, t: y0 + size + 76, w: w - 56, h: h - y0 - size - 122 };
    const { X, Y } = axes(ctx, c, bx, [-1.6, 1.6], [0, 1.05], { xt: [-1.5, -1, -0.5, 0, 0.5, 1, 1.5], yt: [0, 0.5, 1], xlabel: "x (mm)", ylabel: tr("세기 (가운데 줄)", "intensity (centre line)") });
    const pts = []; for (let i = 0; i <= 300; i++) { const x = (i / 300 * 2 - 1) * half; pts.push([X(x * 1e3), Y(Math.exp(-2 * x * x / (W0 * W0)) * 0.5 * (1 + Math.cos(2 * Math.PI * th * x / LAM + ph)))]); }
    line(ctx, pts, c.ok, 2);
    const Lmm = per * 1e3;
    if (isFinite(Lmm) && Lmm < 3.1) {
      const k0 = Math.round(S.ph / 360), xa = (k0 - S.ph / 360) * Lmm, xb = xa + (xa + Lmm <= 1.6 ? Lmm : -Lmm);
      const xl = Math.min(xa, xb), xr = Math.max(xa, xb), yy = Y(1.0) - 6;
      line(ctx, [[X(xl), yy + 6], [X(xl), Y(0.5)]], c.ink, 1, [2, 3]); line(ctx, [[X(xr), yy + 6], [X(xr), Y(0.5)]], c.ink, 1, [2, 3]);
      hbrack(ctx, X(xl), X(xr), yy, c.ink, `Λ = ${fmtL(per)}`);
    }
  });
  function upd() {
    const th = S.th * 1e-6, per = th > 0 ? LAM / th : Infinity, nf = 2 * W0 / per;
    $("r4").textContent = `θ = ${S.th} µrad (${tr("거울 기울기", "mirror tilt")} α = θ/2 = ${(S.th / 2).toFixed(0)} µrad) → Λ = λ/θ = ${isFinite(per) ? fmtL(per) : "∞"}\n` +
      `${tr("지름 2 mm 안의 줄 수", "stripes across the 2 mm beam")} N ≈ 2wθ/λ = ${nf.toFixed(1)} · PZT phase ${S.ph.toFixed(0)}° ${tr("→ 줄이 옆으로 흐른다", "→ the stripes move sideways")}`;
    paint(f);
  }
  bindRange("i4th", "o4th", v => v.toFixed(0) + " µrad", v => { S.th = v; upd(); });
  bindRange("i4ph", "o4ph", v => v.toFixed(0) + "°", v => { S.ph = v; upd(); });
  S.th = +$("i4th").value; S.ph = +$("i4ph").value; upd();
})();

/* ───────────── 7절: PZT phase modulation, 글의 1–5 = 그림의 번호 / §7 PZT phase modulation, items 1–5 = badges ───────────── */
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
  const f = fig("cv6", w => (w >= 640 ? 300 : 800), (ctx, w, h, c) => {
    const wide = w >= 640;
    const P1 = wide ? { x: 0, y: 0, w: w * 0.33, h } : { x: 0, y: 0, w, h: 270 };
    const P2 = wide ? { x: w * 0.33 + 12, y: 0, w: w * 0.4 - 12, h } : { x: 0, y: 282, w, h: 270 };
    const P3 = wide ? { x: w * 0.73 + 12, y: 0, w: w * 0.27 - 12, h } : { x: 0, y: 564, w, h: h - 564 };
    /* ① phase = φ₀ ± β, ② 출력 = fringe 곡선, ③ fringe 중간 / ① phase = φ₀ ± β, ② output = fringe curve, ③ mid-fringe */
    btitle(ctx, c, 1, tr("phase가 φ₀ ± β 사이를 오간다", "the phase swings over φ₀ ± β"), P1.x, P1.y + 18, P1.w - 4);
    badge(ctx, P1.x + 9, P1.y + 34, 2, c);
    fitTxt(ctx, tr("출력 = fringe 곡선 ½(1 + cos φ)", "output = fringe curve ½(1 + cos φ)"), P1.x + 22, P1.y + 38, P1.w - 24, { color: c.ok, size: 11.5, w: "700" });
    const tb = { l: P1.x + 30, t: P1.y + 52, w: P1.w - 40, h: P1.h - 100 };
    const T1 = axes(ctx, c, tb, [-7.3, 7.3], [0, 1.1], { xt: [[-2 * Math.PI, "−2π"], [-Math.PI, "−π"], [0, "0"], [Math.PI, "π"], [2 * Math.PI, "2π"]], yt: [[0, "0"], [0.5, "0.5"], [1, "1"]], xlabel: tr("phase φ (rad)", "phase φ (rad)") });
    const lo = Math.max(-7.3, S.phi - S.beta), hi = Math.min(7.3, S.phi + S.beta);
    ctx.save(); ctx.fillStyle = c.sig; ctx.globalAlpha = 0.13; ctx.fillRect(T1.X(lo), tb.t, T1.X(hi) - T1.X(lo), tb.h); ctx.restore();
    const fr = [], sw = []; for (let i = 0; i <= 300; i++) { const p = -7.3 + i / 300 * 14.6; fr.push([T1.X(p), T1.Y(0.5 * (1 + Math.cos(p)))]); if (p >= lo && p <= hi) sw.push([T1.X(p), T1.Y(0.5 * (1 + Math.cos(p)))]); }
    line(ctx, fr, c.ok, 1.6); if (sw.length > 1) line(ctx, sw, c.ok, 4);
    line(ctx, [[T1.X(lo), tb.t + tb.h], [T1.X(hi), tb.t + tb.h]], c.sig, 4);
    line(ctx, [[T1.X(S.phi), tb.t], [T1.X(S.phi), tb.t + tb.h]], c.vio, 1.6, [4, 3]);
    txt(ctx, "φ₀", T1.X(S.phi) + 4, tb.t + 12, { color: c.vio, size: 12, w: "700" });
    txt(ctx, "± β", T1.X(hi) + 3, tb.t + tb.h - 6, { color: c.sig, size: 11, w: "700" });
    ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(T1.X(Math.PI / 2), T1.Y(0.5), 4.5, 0, 7); ctx.stroke(); ctx.restore();
    // ③ 표시와 이름은 표시점의 왼쪽 아래 (곡선이 지나지 않는 곳) / ③ badge and label below-left of the marker, where the curve does not pass
    const mLab = tr("fringe 중간 (90°)", "mid-fringe (90°)"), mxp = T1.X(Math.PI / 2) - 8, myp = T1.Y(0.5) + 18;
    ctx.save(); ctx.font = "400 10.5px " + FS; const mW = ctx.measureText(mLab).width; ctx.fillStyle = c.bg; ctx.globalAlpha = 0.85; ctx.fillRect(mxp - mW - 20, myp - 11, mW + 22, 15); ctx.restore();
    txt(ctx, mLab, mxp, myp, { color: c.ink, size: 10.5, align: "right" });
    badge(ctx, mxp - mW - 11, myp - 4, 3, c);
    /* ④ 출력 대 시간 / ④ output versus time */
    const fold = 2 * S.beta > Math.PI;
    btitle(ctx, c, 4, fold ? tr(`2β = ${(2 * S.beta).toFixed(2)} > π: 출력이 꺾인다`, `2β = ${(2 * S.beta).toFixed(2)} > π: the output folds`) : tr(`2β = ${(2 * S.beta).toFixed(2)} < π: 꺾이지 않는다`, `2β = ${(2 * S.beta).toFixed(2)} < π: no folding`), P2.x, P2.y + 18, P2.w - 4);
    const A = { l: P2.x + 34, t: P2.y + 52, w: P2.w - 42, h: P2.h - 100 };
    const g = axes(ctx, c, A, [0, 2], [-0.05, 1.12], { xt: [[0, "0"], [0.5, "½"], [1, "1"], [1.5, "1½"], [2, "2"]], yt: [[0, "0"], [0.5, "0.5"], [1, "1"]], xlabel: tr("시간 (구동 주기 단위)", "time (drive periods)") });
    const drv = [], out = [];
    for (let i = 0; i <= 400; i++) { const t = i / 200, ph = 2 * Math.PI * t; drv.push([g.X(t), g.Y(0.5 + 0.18 * Math.sin(ph))]); out.push([g.X(t), g.Y(0.5 * (1 + Math.cos(S.phi + S.beta * Math.sin(ph))))]); }
    line(ctx, drv, c.muted, 1.3, [4, 3]);
    line(ctx, out, c.ok, 2.2);
    fitTxt(ctx, tr("회색 점선 = 거울 구동 · 초록 = 출력", "grey dashed = mirror drive · green = output"), A.l, A.t - 8, A.w, { color: c.muted, size: 10.5 });
    /* ⑤ harmonic / ⑤ harmonics */
    btitle(ctx, c, 5, tr("harmonic 크기", "harmonic sizes"), P3.x, P3.y + 18, P3.w - 4);
    fitTxt(ctx, tr("진함 = 홀수 (∝ sin φ₀) · 옅음 = 짝수 (∝ cos φ₀)", "dark = odd (∝ sin φ₀) · light = even (∝ cos φ₀)"), P3.x + 4, P3.y + 38, P3.w - 6, { color: c.muted, size: 10.5 });
    const B = { l: P3.x + 30, t: P3.y + 56, w: P3.w - 36, h: P3.h - 90 };
    const hb = axes(ctx, c, B, [0.4, NH + 0.6], [0, 1.25], { xt: Array.from({ length: NH }, (_, k) => [k + 1, (k + 1) + "ω"]), yt: [[0, "0"], [0.5, "0.5"], [1, "1"]], grid: false });
    for (let n = 1; n <= NH; n++) {
      const v = harm(n), xa = hb.X(n - 0.32), xb = hb.X(n + 0.32);
      ctx.save(); ctx.fillStyle = n % 2 ? c.ink : c.muted; ctx.globalAlpha = n % 2 ? 0.8 : 0.45; ctx.fillRect(xa, hb.Y(v), xb - xa, hb.Y(0) - hb.Y(v)); ctx.restore();
      txt(ctx, v.toFixed(2), (xa + xb) / 2, hb.Y(v) - 5, { color: c.ink, size: 10, align: "center", mono: true });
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

/* ───────────── 6절: 여러 laser mode와 visibility, 글의 1–3 = 그림의 번호 / §6 several laser modes and visibility, items 1–3 = badges ───────────── */
(function () {
  const S = { n: 3, dl: 0.14, eq: "eq", z: 0 };
  const rng = makeRng(42); const jit = Array.from({ length: 8 }, () => rng.u() - 0.5);
  function lams() { const L = []; for (let j = 0; j < S.n; j++) { const off = (j - (S.n - 1) / 2) * S.dl + (S.eq === "eq" ? 0 : jit[j] * S.dl * 0.9); L.push(532 + off); } return L; }
  // mode마다 fringe의 phase (거울이 z mm 움직였을 때, 경로 차 2z) / fringe phase of each mode (mirror moved z mm, path difference 2z)
  const phs = (z, L) => L.map(l => 4 * Math.PI * z * 1e-3 / (l * 1e-9));
  function vis(z, L) { let re = 0, im = 0; phs(z, L).forEach(p => { re += Math.cos(p); im += Math.sin(p); }); return Math.hypot(re, im) / L.length; }
  function inten(z, L) { let s = 0; phs(z, L).forEach(p => { s += 1 + Math.cos(p); }); return s / (2 * L.length); }
  const f = fig("cv8", w => (w >= 640 ? 352 : 560), (ctx, w, h, c) => {
    const L = lams(), wide = w >= 640, lw = wide ? w * 0.62 : w;
    /* ① mode spectrum / ① mode spectrum */
    btitle(ctx, c, 1, tr(`laser mode ${S.n}개, 간격 Δλ`, `${S.n} laser modes, Δλ apart`), 0, 18, lw - 4);
    const sx = l => 40 + (l - 532 + 0.9) / 1.8 * (lw - 60), ya = 66;
    line(ctx, [[40, ya], [lw - 20, ya]], c.muted, 1);
    txt(ctx, "532 nm", sx(532), ya + 13, { color: c.muted, size: 10, align: "center", mono: true }); txt(ctx, "λ", lw - 16, ya + 4, { color: c.muted, size: 11 });
    L.forEach(l => line(ctx, [[sx(l), ya], [sx(l), ya - 24]], c.ink, 2.2));
    if (S.n > 1) { const ls = [...L].sort((a, b) => a - b); hbrack(ctx, sx(ls[0]), sx(ls[1]), ya - 30, c.fa, "Δλ"); }
    /* ③ visibility 대 z / ③ visibility versus z */
    const VB = { l: 44, t: 110, w: lw - 56, h: wide ? h - 150 : 160 };
    const { X, Y } = axes(ctx, c, VB, [0, 3], [0, 1.05], { xt: [0, 0.5, 1, 1.5, 2, 2.5, 3].map(v => [v, v + ""]), yt: [0, 0.5, 1], xlabel: tr("거울 이동 z (mm)", "mirror displacement z (mm)"), ylabel: "visibility" });
    const env = []; for (let i = 0; i <= 600; i++) { const z = i / 600 * 3; env.push([X(z), Y(vis(z, L))]); }
    ctx.save(); ctx.fillStyle = c.sigwash; ctx.beginPath(); env.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.lineTo(X(3), Y(0)); ctx.lineTo(X(0), Y(0)); ctx.closePath(); ctx.fill(); ctx.restore();
    line(ctx, env, c.sig, 2);
    line(ctx, [[X(S.z), Y(0)], [X(S.z), Y(1.05)]], c.miss, 1.4, [4, 3]);
    txt(ctx, "z", X(S.z) + 4, Y(0) - 6, { color: c.miss, size: 11, w: "700" });
    if (S.n > 1 && S.eq === "eq") {
      const dz = (532e-9) ** 2 / (2 * S.dl * 1e-9) * 1e3, yy = Y(0.86);
      line(ctx, [[X(dz), Y(1)], [X(dz), yy]], c.ok, 1, [2, 2]);
      hbrack(ctx, X(0), X(dz), yy, c.ok, "");
      const lab = `Δz = ${dz.toFixed(3)} mm`, xm = X(dz / 2);
      ctx.save(); ctx.font = "700 11px " + FS; const tw = ctx.measureText(lab).width + 26; ctx.fillStyle = c.bg; ctx.globalAlpha = 0.85; ctx.fillRect(xm - tw / 2, yy - 20, tw, 15); ctx.restore();
      badge(ctx, xm - tw / 2 + 9, yy - 12, 3, c);
      txt(ctx, lab, xm - tw / 2 + 21, yy - 8, { color: c.ok, size: 11, w: "700" });
    }
    /* ② z에서 mode마다의 fringe phase (phasor) / ② the fringe phase of each mode at z (phasors) */
    const PH = wide ? { x: lw + 18, y: 0, w: w - lw - 18, h: 196 } : { x: 0, y: 320, w: w * 0.5, h: 220 };
    btitle(ctx, c, 2, tr("z에서 mode마다 fringe phase", "fringe phase of each mode at z"), PH.x, PH.y + 18, PH.w - 4);
    // 넓은 화면: 원을 왼쪽에 크게, 설명은 오른쪽에 / wide: a larger circle on the left, caption on its right
    const rr = wide ? Math.min(PH.w * 0.3, (PH.h - 44) / 2) : Math.min(PH.w * 0.3, (PH.h - 74) / 2), ox = wide ? PH.x + rr + 16 : PH.x + PH.w / 2, oy = PH.y + (wide ? 30 : 34) + rr;
    ctx.save(); ctx.strokeStyle = c.line; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(ox, oy, rr, 0, 7); ctx.stroke(); ctx.restore();
    const P = phs(S.z, L), pm = P.reduce((s, p) => s + p, 0) / P.length; let px = 0, py = 0;
    // 부채꼴: mode마다 길이 1의 회색 화살표, 파랑 = 그 평균 (길이 = visibility) / fan: one grey unit arrow per mode, blue = their average (length = visibility)
    P.forEach(p => { const a = p - pm; arrow(ctx, ox, oy, ox + Math.cos(a) * rr, oy - Math.sin(a) * rr, c.muted, 1.6); px += Math.cos(a) / P.length; py += Math.sin(a) / P.length; });
    if (Math.hypot(px, py) > 0.02) arrow(ctx, ox, oy, ox + px * rr, oy - py * rr, c.sig, 3.4);
    dot(ctx, ox, oy, 2.5, c.ink);
    const capP = tr(`회색 = mode 하나의 fringe phase · 파랑 = 평균, 길이 = visibility ${vis(S.z, L).toFixed(2)}`, `grey = fringe phase of one mode · blue = average, length = visibility ${vis(S.z, L).toFixed(2)}`);
    if (wide) wrapTxt(ctx, capP, ox + rr + 16, oy - 14, PH.x + PH.w - (ox + rr + 22), 15, { color: c.muted, size: 10.5 });
    else fitTxt(ctx, capP, PH.x + 4, oy + rr + 18, PH.w - 6, { color: c.muted, size: 10.5 });
    /* z 근처의 실제 출력 / the actual output near z */
    const ZB = wide ? { l: lw + 52, t: 228, w: w - lw - 78, h: h - 268 } : { l: w * 0.5 + 34, t: 356, w: w * 0.5 - 58, h: 150 };
    const R = axes(ctx, c, ZB, [-1, 1], [0, 1.05], { xt: [[-1, "−1"], [0, "z"], [1, "+1 µm"]], yt: [0, 0.5, 1], ylabel: tr("출력 (z ± 1 µm)", "output (z ± 1 µm)") });
    const fr = []; for (let i = 0; i <= 300; i++) { const dz = (i / 300 * 2 - 1); fr.push([R.X(dz), R.Y(inten(S.z + dz * 1e-3, L))]); }
    line(ctx, fr, c.ink, 1.8);
  });
  function upd() {
    const L = lams(), per = (532e-9) ** 2 / (2 * S.dl * 1e-9);
    $("r8").textContent = `${S.n}${tr("개 mode", " modes")}, Δλ = ${S.dl.toFixed(2)} nm (${S.eq === "eq" ? tr("같은 간격", "equal") : tr("고르지 않음", "unequal")}) · z = ${S.z.toFixed(3)} mm${tr("에서", ":")} visibility = ${vis(S.z, L).toFixed(2)}\n` +
      (S.n > 1 && S.eq === "eq" ? `${tr("되살아나는 간격", "revival spacing")} Δz = λ²/(2Δλ) = ${(per * 1e3).toFixed(3)} mm (= ${tr("laser cavity의 optical length", "the laser cavity's optical length")} nL)` : (S.n === 1 ? tr("mode 하나: 어디서나 visibility 1", "one mode: visibility 1 everywhere") : tr("간격이 고르지 않으면 z = 0에서만 크게 돌아온다 (white-light fringe)", "unequal spacing: full visibility only near z = 0 (white-light fringe)")));
    paint(f);
  }
  bindSeg("g8n", v => { S.n = +v; upd(); });
  bindSeg("g8eq", v => { S.eq = v; upd(); });
  bindRange("i8dl", "o8dl", v => v.toFixed(2) + " nm", v => { S.dl = v; upd(); });
  bindRange("i8z", "o8z", v => v.toFixed(3) + " mm", v => { S.z = v; upd(); });
  S.dl = +$("i8dl").value; S.z = +$("i8z").value; upd();
})();
