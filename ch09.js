/* 9장 HOM - II 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 9 HOM - II figures (shared by both languages). Load after assets/qlfig.js */
"use strict";
const D9 = CH09_DATA;
const C0 = 2.99792458e8;
/* Gaussian spectrum의 HOM dip: 폭 FWHM_τ = 0.441/Δν / HOM dip for a Gaussian spectrum: FWHM_τ = 0.441/Δν */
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
    $("r1").textContent = `P(1,1) = T² + R² − 2RT·M = ${p11.toFixed(3)} · ${tr("구별 가능할 때", "distinguishable")} ${pd.toFixed(3)} → ${tr("dip visibility", "dip visibility")} ${((1 - p11 / pd) * 100).toFixed(1)}%\nP(2,0) = P(0,2) = RT(1 + M) = ${(S.R * T * (1 + S.M)).toFixed(3)}`;
    paint(f);
  }
  bindRange("i1m", "o1m", v => v.toFixed(2), v => { S.M = v; upd(); });
  bindRange("i1r", "o1r", v => v.toFixed(2), v => { S.R = v; upd(); });
  S.M = +$("i1m").value; S.R = +$("i1r").value; upd();
})();

/* ───────────── 2절과 3절 공통: 재생 button, 줄바꿈, 색 글 조각, beam splitter 그림 / shared by §2 and §3: play button, wrapping, coloured runs, BS sketch ───────────── */
/* 누르면 돌고 다시 누르면 멈춘다. 화면에서 벗어나면 쉰다. 움직임 줄이기 설정이면 한 번에 많이 계산한다 (12장과 같다)
   Press to run, press again to pause; rests while off screen; with reduced motion one big step instead (as in chapter 12) */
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
/* 색이 다른 글 조각을 이어 쓰고, 폭을 넘으면 조각 경계에서 줄을 바꾼다. 쓴 줄 수를 돌려준다
   Write coloured text runs one after another, breaking at run boundaries when too wide; returns the number of lines */
function runs(ctx, segs, x, y, maxW, lh, o = {}) {
  ctx.save(); ctx.font = (o.w || "400") + " " + (o.size || 12) + "px " + (o.mono ? FM : FS);
  let cx = x, n = 0;
  segs.forEach(([s, col]) => { const wd = ctx.measureText(s).width;
    if (cx + wd > x + maxW && cx > x + (o.indent || 0) + 1) { n++; cx = x + (o.indent || 0); }
    txt(ctx, s, cx, y + n * lh, { ...o, color: col }); cx += wd; });
  ctx.restore(); return n + 1;
}
/* 작은 beam splitter: 입구 1 (왼쪽), 2 (아래), 출구 3 (오른쪽), 4 (위). E3 = tE1 + rE2, E4 = rE1 + tE2
   Small beam splitter: input 1 (left), 2 (bottom), output 3 (right), 4 (top). E3 = tE1 + rE2, E4 = rE1 + tE2 */
function bsSketch(ctx, c, cx, cy, s) {
  line(ctx, [[cx - s, cy], [cx + s, cy]], c.line, 1, [3, 3]); line(ctx, [[cx, cy - s], [cx, cy + s]], c.line, 1, [3, 3]);
  line(ctx, [[cx - 0.3 * s, cy + 0.3 * s], [cx + 0.3 * s, cy - 0.3 * s]], c.ink, 3);
  txt(ctx, "1", cx - s - 5, cy + 4, { color: c.muted, size: 10.5, align: "right", mono: true });
  txt(ctx, "2", cx, cy + s + 13, { color: c.muted, size: 10.5, align: "center", mono: true });
  txt(ctx, "3", cx + s + 5, cy + 4, { color: c.muted, size: 10.5, mono: true });
  txt(ctx, "4", cx, cy - s - 5, { color: c.muted, size: 10.5, align: "center", mono: true });
}
/* photon 하나의 길: 입구 (1, 2)에서 BS를 지나 출구 (3, 4)로. 점선이면 photon 2 / one photon's path from input (1, 2) through the BS to output (3, 4); dashed = photon 2 */
function bsPath(ctx, cx, cy, s, from, to, col, off, dash) {
  const p0 = from === 1 ? [cx - s, cy + off] : [cx + off, cy + s], p1 = [cx + off, cy + off], p2 = to === 3 ? [cx + s * 0.9, cy + off] : [cx + off, cy - s * 0.9];
  line(ctx, [p0, p1], col, 2, dash); line(ctx, [p1, [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2]], col, 2, dash);
  arrow(ctx, (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, p2[0], p2[1], col, 2);
}
const CX = (re, im = 0) => ({ re, im }), cmul = (a, b) => CX(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re), cabs2 = a => a.re * a.re + a.im * a.im;
const cstr = (a, d = 3) => { const r = Math.abs(a.re) < 5e-4 ? 0 : a.re, i = Math.abs(a.im) < 5e-4 ? 0 : a.im;
  if (!i) return r.toFixed(d); if (!r) return (i < 0 ? "−" : "") + Math.abs(i).toFixed(d) + "i"; return `${r.toFixed(d)} ${i < 0 ? "−" : "+"} ${Math.abs(i).toFixed(d)}i`; };

/* ───────────── 2절: 두 photon 출력 상태를 한 단계씩 / §2 the two-photon output state, step by step ───────────── */
(function () {
  const S = { st: 5, kind: "id", R: 0.5 };
  /* 네 가지 길: photon 1 (입구 1)과 photon 2 (입구 2)가 가는 출구 / the four ways: outputs of photon 1 (input 1) and photon 2 (input 2) */
  const WAYS = [{ a: 3, b: 3, nm: "t·r", out: "|2,0⟩", same: true }, { a: 3, b: 4, nm: "t·t", out: "|1,1⟩", same: false },
                { a: 4, b: 3, nm: "r·r", out: "|1,1⟩", same: false }, { a: 4, b: 4, nm: "r·t", out: "|0,2⟩", same: true }];
  const amps = () => { const t = CX(Math.sqrt(1 - S.R)), r = CX(0, Math.sqrt(S.R)); return { t, r, w: [cmul(t, r), cmul(t, t), cmul(r, r), cmul(r, t)] }; };
  const f = fig("cvS", w => (w >= 640 ? 440 : 850), (ctx, w, h, c) => {
    const wide = w >= 640, st = S.st, id = S.kind === "id", R = S.R, T = 1 - R, A = amps();
    const topH = wide ? 190 : 380;
    /* (가) 위: beam splitter 그림 / (a) top: beam-splitter sketches */
    if (st <= 2) {
      const cx = w / 2, cy = topH / 2 + 4, s = Math.min(72, topH * 0.33);
      bsSketch(ctx, c, cx, cy, s);
      if (st === 1) {
        dot(ctx, cx - s * 0.62, cy, 7, c.ink); dot(ctx, cx, cy + s * 0.62, 7, c.ink);
        txt(ctx, tr("photon 1", "photon 1"), cx - s * 0.62, cy - 13, { color: c.ink, size: 11, align: "center", w: "600" });
        txt(ctx, tr("photon 2", "photon 2"), cx + 12, cy + s * 0.62 + 4, { color: c.ink, size: 11, w: "600" });
      } else {
        bsPath(ctx, cx, cy, s, 1, 3, c.ink, -3); bsPath(ctx, cx, cy, s, 1, 4, c.ink, -3);
        bsPath(ctx, cx, cy, s, 2, 4, c.muted, 3, [5, 3]); bsPath(ctx, cx, cy, s, 2, 3, c.muted, 3, [5, 3]);
        txt(ctx, `t = ${cstr(A.t)}`, cx + s * 0.55, cy - 9, { color: c.ink, size: 11, mono: true, w: "600" });
        txt(ctx, `r = ${cstr(A.r)}`, cx - 10, cy - s * 0.6, { color: c.ink, size: 11, mono: true, w: "600", align: "right" });
        txt(ctx, `r = ${cstr(A.r)}`, cx + s * 0.55, cy + 17, { color: c.muted, size: 11, mono: true });
        txt(ctx, `t = ${cstr(A.t)}`, cx + 10, cy - s * 0.6, { color: c.muted, size: 11, mono: true });
        txt(ctx, tr("실선 = photon 1, 점선 = photon 2", "solid = photon 1, dashed = photon 2"), 6, 14, { color: c.muted, size: 10.5 });
      }
    } else {
      const cw = wide ? w / 4 : w / 2, chh = wide ? topH : topH / 2;
      WAYS.forEach((wy, k) => {
        const col0 = wide ? k : k % 2, row = wide ? 0 : Math.floor(k / 2), x0 = col0 * cw, y0 = row * chh;
        const s = Math.min(cw * 0.26, chh * 0.24), cx = x0 + cw / 2, cy = y0 + chh * 0.4;
        const tint = wy.same ? c.sig : c.fa;
        if (st >= 4 && !wy.same && id) { ctx.save(); ctx.globalAlpha = 0.08; ctx.fillStyle = c.fa; ctx.fillRect(x0 + 4, y0 + 2, cw - 8, chh - 20); ctx.restore(); }
        bsSketch(ctx, c, cx, cy, s);
        bsPath(ctx, cx, cy, s, 1, wy.a, c.ink, -3); bsPath(ctx, cx, cy, s, 2, wy.b, c.muted, 3, [5, 3]);
        const am = A.w[k], yl = y0 + chh * 0.4 + s + 30;
        txt(ctx, `${wy.nm} = ${cstr(am)}`, cx, yl, { color: c.ink, size: 11.5, align: "center", mono: true, w: "600" });
        let lab = `→ ${wy.out}`;
        if (st >= 4 && wy.same && id) lab += " ×√2";
        if (st >= 4 && !id && !wy.same) lab = k === 1 ? tr("→ |1,1⟩, 1은 3으로", "→ |1,1⟩, 1 in 3") : tr("→ |1,1⟩, 1은 4로", "→ |1,1⟩, 1 in 4");
        txt(ctx, lab, cx, yl + 16, { color: tint, size: 11.5, align: "center", mono: true, w: "700" });
      });
      if (st >= 4) {
        const msg = id ? tr("빨갛게 칠한 두 길: 같은 최종 상태 |1,1⟩ → amplitude를 더한다", "the two red-tinted ways: same final state |1,1⟩ → add the amplitudes")
                       : tr("구별되는 photon: 네 길이 모두 다른 상태 → 확률을 더한다", "distinguishable photons: four different final states → add probabilities");
        txt(ctx, msg, w / 2, topH - 4, { color: id ? c.fa : c.muted, size: 11, align: "center", w: "600" });
      }
    }
    /* (나) 아래: 식 (왼쪽)과 작은 그림 (오른쪽) / (b) bottom: algebra (left) and a small plot (right) */
    const y0 = topH + 14, aw = wide ? w * 0.58 : w - 8, ax = 6;
    const bx = wide ? { x: w * 0.6 + 6, y: y0, w: w * 0.4 - 12, h: h - y0 - 4 } : { x: 6, y: h - 214, w: w - 12, h: 210 };
    const L = [];
    L.push([["|1,1⟩ = a₁† a₂† |0⟩", c.ink]]);
    if (st >= 2) L.push([["a₁† → t a₃† + r a₄†,  ", c.ink], ["a₂† → r a₃† + t a₄†", c.muted]]);
    if (st >= 3) L.push([["a₁†a₂† → ", c.ink], ["t r (a₃†)²", c.sig], [" + ", c.ink], ["t t a₃†a₄† + r r a₄†a₃†", c.fa], [" + ", c.ink], ["r t (a₄†)²", c.sig]]);
    if (st >= 4) L.push(id ? [["= ", c.ink], ["√2 t r (|2,0⟩ + |0,2⟩)", c.sig], [" + ", c.ink], ["(t² + r²) |1,1⟩", c.fa]]
                           : [[tr("구별되면: 네 항이 서로 다른 상태 (더하지 않음)", "distinguishable: four terms, four different states (no adding)"), c.ink]]);
    if (st >= 4 && id) L.push([[`√2 t r = ${cstr(cmul(CX(Math.SQRT2), cmul(A.t, A.r)))},  `, c.sig], [`t² + r² = T − R = ${(T - R).toFixed(3)}`, c.fa]]);
    if (st >= 5) L.push(id ? [[`P(2,0) = P(0,2) = 2RT = ${(2 * R * T).toFixed(3)},  `, c.sig], [`P(1,1) = (T − R)² = ${((T - R) ** 2).toFixed(3)}`, c.fa]]
                           : [[`P(2,0) = P(0,2) = RT = ${(R * T).toFixed(3)},  `, c.sig], [`P(1,1) = T² + R² = ${(T * T + R * R).toFixed(3)}`, c.fa]]);
    txt(ctx, tr(`${st}단계 / 5`, `step ${st} of 5`), ax, y0 + 2, { color: c.muted, size: 10.5 });
    let yy = y0 + 24;
    L.forEach((segs, i) => { yy += 20 * runs(ctx, segs, ax, yy, aw, 18, { size: 12, mono: true, w: i === L.length - 1 ? "700" : "400", indent: 14 }) + 4; });
    /* 오른쪽 작은 그림 / the small plot on the right */
    const b = bx;
    if (st <= 3) { /* t와 r을 complex plane의 화살표로 / t and r as arrows in the complex plane */
      const ox = b.x + b.w * 0.3, oy = b.y + b.h * 0.7, sc = Math.min(b.w * 0.55, b.h * 0.55);
      line(ctx, [[b.x + 8, oy], [b.x + b.w - 8, oy]], c.line, 1); line(ctx, [[ox, b.y + 18], [ox, b.y + b.h - 8]], c.line, 1);
      txt(ctx, "Re", b.x + b.w - 8, oy + 14, { color: c.muted, size: 10.5, align: "right" }); txt(ctx, "Im", ox + 5, b.y + 26, { color: c.muted, size: 10.5 });
      arrow(ctx, ox, oy, ox + sc * Math.sqrt(T), oy, c.ink, 2.6); arrow(ctx, ox, oy, ox, oy - sc * Math.sqrt(R), c.ink, 2.6);
      txt(ctx, "t = √T", ox + sc * Math.sqrt(T) / 2, oy + 16, { color: c.ink, size: 11, align: "center", mono: true });
      txt(ctx, "r = i√R", ox + 6, oy - sc * Math.sqrt(R) / 2, { color: c.ink, size: 11, mono: true });
      wrapTxt(ctx, tr("r은 t보다 90° 앞선다 (3절에서 그 까닭)", "r is 90° ahead of t (why: §3)"), b.x + 4, b.y + 12, b.w - 8, 14, { color: c.muted, size: 10.5 });
    } else if (st === 4 && id) { /* t² + r²: 두 번 90° = 180° / t² + r²: two 90° turns = 180° */
      const ox = b.x + 16, oy = b.y + b.h * 0.55, sc = b.w - 40;
      line(ctx, [[b.x + 8, oy], [b.x + b.w - 8, oy]], c.line, 1);
      arrow(ctx, ox, oy - 10, ox + sc * T, oy - 10, c.ok, 3); txt(ctx, `t·t = +T = ${T.toFixed(2)}`, ox, oy - 20, { color: c.ok, size: 11, mono: true, w: "600" });
      if (R > 0.005) arrow(ctx, ox + sc * T, oy + 10, ox + sc * (T - R), oy + 10, c.vio, 3);
      txt(ctx, `r·r = −R = −${R.toFixed(2)}`, ox + sc * T, oy + 30, { color: c.vio, size: 11, mono: true, w: "600", align: "right" });
      dot(ctx, ox + sc * (T - R), oy + 10, 5, c.fa, c.ink);
      txt(ctx, `t² + r² = ${(T - R).toFixed(2)}`, ox, oy + 52, { color: c.fa, size: 12, mono: true, w: "700" });
      wrapTxt(ctx, tr("r² = (i√R)² = −R: 90°를 두 번 돌면 180°", "r² = (i√R)² = −R: two 90° turns make 180°"), b.x + 4, b.y + 12, b.w - 8, 14, { color: c.muted, size: 10.5 });
    } else { /* 막대: 단계 4 (구별) = 네 길의 확률, 단계 5 = 출력 확률 / bars: step 4 (distinguishable) = the four ways, step 5 = output probabilities */
      const four = st === 4, labs = four ? ["t·r", "t·t", "r·r", "r·t"] : ["(2,0)", "(1,1)", "(0,2)"];
      const vals = four ? [R * T, T * T, R * R, R * T] : id ? [2 * R * T, (T - R) ** 2, 2 * R * T] : [R * T, T * T + R * R, R * T];
      const other = four ? null : id ? [R * T, T * T + R * R, R * T] : [2 * R * T, (T - R) ** 2, 2 * R * T];
      const cols = four ? [c.sig, c.fa, c.fa, c.sig] : [c.sig, c.fa, c.sig];
      const box = { l: b.x + 34, t: b.y + 34, w: b.w - 42, h: b.h - 70 }, n = labs.length;
      const { X, Y } = axes(ctx, c, box, [0, n], [0, 1.05], { xt: [], yt: [0, 0.5, 1].map(v => [v, v.toFixed(1)]) });
      labs.forEach((nm, i) => { const v = vals[i];
        ctx.fillStyle = cols[i]; ctx.fillRect(X(i + 0.18), Y(v), X(0.64) - X(0), Y(0) - Y(v));
        if (other) { ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]); ctx.strokeRect(X(i + 0.18), Y(other[i]), X(0.64) - X(0), Y(0) - Y(other[i])); ctx.restore(); }
        txt(ctx, v.toFixed(3), X(i + 0.5), Math.min(Y(v), other ? Y(other[i]) : Y(v)) - 5, { color: c.ink, size: 10.5, align: "center", mono: true });
        txt(ctx, nm, X(i + 0.5), Y(0) + 15, { color: c.ink, size: 11, align: "center", mono: true, w: "700" }); });
      const cap = four ? tr("구별되는 photon: 네 길의 확률 (합 1)", "distinguishable: probability of each way (sum 1)")
                       : id ? tr("칠한 막대 = 같은 photon, 점선 = 구별되는 photon", "filled = identical, dashed = distinguishable")
                            : tr("칠한 막대 = 구별되는 photon, 점선 = 같은 photon", "filled = distinguishable, dashed = identical");
      wrapTxt(ctx, cap, b.x + 4, b.y + 12, b.w - 8, 14, { color: c.muted, size: 10.5 });
    }
  });
  const STEP = {
    1: () => tr("1단계 · 입력. 입구마다 photon이 하나: |1,1⟩ = a₁†a₂†|0⟩. creation operator로 쓰면 photon마다 어디로 가는지 따라가기 쉽다.",
                "Step 1 · Input. One photon in each input: |1,1⟩ = a₁†a₂†|0⟩. Writing it with creation operators lets us follow each photon."),
    2: (t, r) => tr(`2단계 · photon마다 갈라진다. 입구 1의 photon은 출구 3으로 t, 출구 4로 r; 입구 2의 photon은 4로 t, 3으로 r. classical field가 가는 비율과 같다 (2장 3절). 지금 t = √T = ${t}, r = i√R = ${r}.`,
                    `Step 2 · Each photon splits. The photon from input 1 goes to output 3 with t and to output 4 with r; the photon from input 2 goes to 4 with t and to 3 with r, the same numbers as for a classical field (chapter 2 §3). Now t = √T = ${t}, r = i√R = ${r}.`),
    3: () => tr("3단계 · 네 길. 두 조합을 곱하면 항이 넷: 둘 다 3으로 (t·r), 둘 다 투과 (t·t), 둘 다 반사 (r·r), 둘 다 4로 (r·t). 파랑 = 같은 출구, 빨강 = 출구마다 하나 (coincidence).",
                "Step 3 · Four ways. Multiplying the two combinations gives four terms: both to 3 (t·r), both transmit (t·t), both reflect (r·r), both to 4 (r·t). Blue = same output, red = one per output (a coincidence)."),
    4: id => id ? tr("4단계 · 같은 photon: t·t와 r·r은 같은 최종 상태 |1,1⟩이라 amplitude가 더해진다: t² + r² = T − R. 같은 출구의 두 항에는 √2가 붙는다: (a†)²|0⟩ = a†|1⟩ = √2|2⟩ (photon이 이미 있는 mode에 하나를 더하면 √(n+1)).",
                        "Step 4 · Identical photons: t·t and r·r end in the same state |1,1⟩, so their amplitudes add: t² + r² = T − R. The two same-output terms get √2: (a†)²|0⟩ = a†|1⟩ = √2|2⟩ (adding a photon to a mode that already holds one brings √(n+1)).")
                : tr("4단계 · 구별되는 photon (예: 한쪽이 늦게 온다): 네 길은 모두 다른 최종 상태라 더할 것이 없다. 길마다 자기 확률 |amplitude|²를 가진다.",
                     "Step 4 · Distinguishable photons (say one arrives later): the four ways end in four different states, so nothing adds. Each way keeps its own probability |amplitude|²."),
    5: id => id ? tr("5단계 · 확률. 같은 photon: P(2,0) = P(0,2) = 2RT, P(1,1) = (T − R)². 점선 막대 (구별되는 photon)와 비교: coincidence에서 잃은 2RT만큼 같은 출구가 두 배가 된다 (bunching).",
                        "Step 5 · Probabilities. Identical photons: P(2,0) = P(0,2) = 2RT, P(1,1) = (T − R)². Compare the dashed bars (distinguishable): the 2RT lost from the coincidences doubles the same-output events (bunching).")
                : tr("5단계 · 확률. 구별되는 photon: P(2,0) = P(0,2) = RT, P(1,1) = T² + R². 점선 = 같은 photon.",
                     "Step 5 · Probabilities. Distinguishable photons: P(2,0) = P(0,2) = RT, P(1,1) = T² + R². Dashed = identical photons.")
  };
  function upd() {
    const A = amps(), R = S.R, T = 1 - R, id = S.kind === "id";
    const head = S.st === 2 ? STEP[2](cstr(A.t), cstr(A.r)) : S.st >= 4 ? STEP[S.st](id) : STEP[S.st]();
    $("rS").textContent = head + `\n\nR = ${R.toFixed(2)}, T = ${T.toFixed(2)}: ${tr("같은 photon", "identical")} P(2,0) = P(0,2) = ${(2 * R * T).toFixed(3)}, P(1,1) = ${((T - R) ** 2).toFixed(3)} · ${tr("구별", "distinguishable")} ${(R * T).toFixed(3)}, ${(T * T + R * R).toFixed(3)}`;
    paint(f);
  }
  bindSeg("gSstep", v => { S.st = +v; upd(); });
  bindSeg("gSkind", v => { S.kind = v; upd(); });
  bindRange("iSr", "oSr", v => v.toFixed(2), v => { S.R = v; upd(); });
  S.R = +$("iSr").value; upd();
})();

/* ───────────── 3절: coupled mode 두 개, φ를 바꾸며 / §3 two coupled modes, sweeping φ ───────────── */
(function () {
  const S = { f: 22.5 };
  const D2R = Math.PI / 180;
  const f = fig("cvK", w => (w >= 640 ? 450 : 680), (ctx, w, h, c) => {
    const wide = w >= 640, ph = S.f * D2R, T = Math.cos(ph) ** 2, R = 1 - T, P11 = Math.cos(2 * ph) ** 2, P20 = 0.5 * Math.sin(2 * ph) ** 2;
    /* (가) coupler: coupling 구간의 길이가 φ에 비례한다. 빛의 세기 (photon 하나 또는 classical 빛을 guide 1에 넣을 때) = 색의 진하기
       (a) the coupler: the coupling length is proportional to φ; light intensity (one photon or classical light into guide 1) = colour strength */
    const cH = 162, bend = wide ? 46 : 26, xin = wide ? 66 : 50, xa = xin + bend, xr = w - (wide ? 170 : 116), Lmax = Math.max(40, xr - bend - xa), xe = xa + Lmax * S.f / 180;
    const ym = 78, yo1 = 40, yo2 = 116, yi1 = ym - 8, yi2 = ym + 8;
    const guide = (yo, yi) => { const p = [];
      p.push([0, yo, 0]); p.push([xa - bend, yo, 0]);
      for (let i = 1; i <= 12; i++) { const u = i / 12, s = (1 - Math.cos(Math.PI * u)) / 2; p.push([xa - bend + bend * u, yo + (yi - yo) * s, 0]); }
      for (let i = 1; i <= 60; i++) { const u = i / 60; p.push([xa + (xe - xa) * u, yi, S.f * u]); }
      for (let i = 1; i <= 12; i++) { const u = i / 12, s = (1 - Math.cos(Math.PI * u)) / 2; p.push([xe + bend * u, yi + (yo - yi) * s, S.f]); }
      p.push([Math.max(xr, xe + bend), yo, S.f]); return p; };
    [[yo1, yi1, deg => Math.cos(deg * D2R) ** 2, c.sig], [yo2, yi2, deg => Math.sin(deg * D2R) ** 2, c.ok]].forEach(([yo, yi, pw, col]) => {
      const p = guide(yo, yi);
      ctx.save(); ctx.lineCap = "round"; line(ctx, p.map(q => [q[0], q[1]]), c.line, 11); ctx.restore();
      for (let i = 1; i < p.length; i++) { ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, pw(p[i][2]))); line(ctx, [[p[i - 1][0], p[i - 1][1]], [p[i][0], p[i][1]]], col, 7); ctx.restore(); }
    });
    ctx.save(); ctx.fillStyle = c.vio; ctx.globalAlpha = 0.08; ctx.fillRect(xa, ym - 22, Math.max(1, xe - xa), 44); ctx.restore();
    line(ctx, [[xa, ym - 26], [xa, ym + 26]], c.vio, 1, [3, 3]); line(ctx, [[xe, ym - 26], [xe, ym + 26]], c.vio, 1.4, [3, 3]);
    /* coupling 길이 표시 (위쪽 띠) / the coupling length (band at the top) */
    if (xe - xa > 3) { line(ctx, [[xa, 22], [xe, 22]], c.vio, 1.2); line(ctx, [[xa, 17], [xa, 27]], c.vio, 1.2); line(ctx, [[xe, 17], [xe, 27]], c.vio, 1.2); }
    const lab = wide ? tr(`coupling 길이 ∝ φ = ${S.f.toFixed(1)}°`, `coupling length ∝ φ = ${S.f.toFixed(1)}°`) : `φ = ${S.f.toFixed(1)}°`;
    ctx.save(); ctx.font = "600 11px " + FS; const lw = ctx.measureText(lab).width; ctx.restore();
    txt(ctx, lab, Math.max(xin + lw / 2 + 4, Math.min((xa + xe) / 2, xr - lw / 2)), 12, { color: c.vio, size: 11, align: "center", w: "600" });
    txt(ctx, "guide 1", 0, yo1 - 10, { color: c.sig, size: 11, w: "600" });
    txt(ctx, "guide 2", 0, yo2 + 20, { color: c.ok, size: 11, w: "600" });
    /* 출구 amplitude를 한 complex plane에: t = cos φ는 실수 축, r = i sin φ는 위 (늘 90° 차이, 3장 7절과 같은 부호)
       The output amplitudes in one complex plane: t = cos φ on the real axis, r = i sin φ pointing up (always 90° apart, the sign of chapter 3 §7) */
    const sc = wide ? 44 : 34, pcx = xr + (wide ? 92 : 58), pcy = ym;
    line(ctx, [[pcx - sc - 6, pcy], [pcx + sc + 6, pcy]], c.line, 1); line(ctx, [[pcx, pcy - sc - 6], [pcx, pcy + sc + 6]], c.line, 1);
    txt(ctx, "Re", pcx + sc + 8, pcy + 4, { color: c.muted, size: 10 }); txt(ctx, "Im", pcx + 4, pcy - sc - 6, { color: c.muted, size: 10 });
    if (Math.abs(Math.cos(ph)) > 0.02) arrow(ctx, pcx, pcy, pcx + sc * Math.cos(ph), pcy, c.sig, 2.6);
    if (Math.sin(ph) > 0.02) arrow(ctx, pcx, pcy, pcx, pcy - sc * Math.sin(ph), c.ok, 2.6);
    txt(ctx, `t = ${Math.cos(ph).toFixed(3)}`, pcx, pcy + sc + 22, { color: c.sig, size: 11, mono: true, w: "600", align: "center" });
    txt(ctx, `r = ${Math.sin(ph).toFixed(3)}i`, pcx, pcy - sc - 20, { color: c.ok, size: 11, mono: true, w: "600", align: "center" });
    txt(ctx, tr("색의 진하기 = 세기 · 오른쪽 = 출구 amplitude", "colour strength = intensity · right: output amplitudes"), w - 4, cH - 2, { color: c.muted, size: 10.5, align: "right" });
    /* (나) φ에 따른 곡선 / (b) curves versus φ */
    const y0 = cH + 14, gw = wide ? w * 0.6 : w, gh = wide ? h - y0 : 262;
    const box = { l: 44, t: y0 + (wide ? 40 : 54), w: gw - 58, h: gh - (wide ? 82 : 96) };
    const { X, Y } = axes(ctx, c, box, [0, 180], [0, 1.05], { xt: [0, 45, 90, 135, 180].map(v => [v, v + "°"]), yt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), xlabel: tr("coupling 각 φ", "coupling angle φ") });
    wrapTxt(ctx, tr("파랑 T = cos²φ · 초록 R = sin²φ · 빨강 P(1,1) = cos²2φ · 보라 점선 P(2,0) = P(0,2) = ½ sin²2φ · 빨간 점 = 50:50, P(1,1) = 0", "blue T = cos²φ · green R = sin²φ · red P(1,1) = cos²2φ · violet dashed P(2,0) = P(0,2) = ½ sin²2φ · red dots = 50:50, P(1,1) = 0"), 6, y0 + 4, gw - 12, 14, { color: c.muted, size: 10.5 });
    const curve = (fn, col, wd, dash) => { const p = []; for (let i = 0; i <= 360; i++) { const d = i / 2; p.push([X(d), Y(fn(d * D2R))]); } line(ctx, p, col, wd, dash); };
    curve(x => Math.cos(x) ** 2, c.sig, 1.8); curve(x => Math.sin(x) ** 2, c.ok, 1.8); curve(x => 0.5 * Math.sin(2 * x) ** 2, c.vio, 1.8, [6, 4]); curve(x => Math.cos(2 * x) ** 2, c.fa, 2.6);
    [45, 135].forEach(d => dot(ctx, X(d), Y(0), 5, c.fa, c.ink));
    line(ctx, [[X(S.f), box.t], [X(S.f), box.t + box.h]], c.ink, 1.2, [3, 3]);
    [[T, c.sig], [R, c.ok], [P11, c.fa], [P20, c.vio]].forEach(([v, col]) => dot(ctx, X(S.f), Y(v), 4.5, col, c.ink));
    /* (다) 막대 / (c) bars */
    const bb = wide ? { x: w * 0.62, y: y0, w: w * 0.38 - 4, h: h - y0 } : { x: 0, y: y0 + gh + 6, w, h: h - y0 - gh - 6 };
    const bxx = { l: bb.x + 34, t: bb.y + 40, w: bb.w - 42, h: bb.h - 82 };
    const g = axes(ctx, c, bxx, [0, 5.6], [0, 1.05], { xt: [], yt: [0, 0.5, 1].map(v => [v, v.toFixed(1)]) });
    const bars = [[0, "T", T, c.sig], [1, "R", R, c.ok], [2.6, "(2,0)", P20, c.vio], [3.6, "(1,1)", P11, c.fa], [4.6, "(0,2)", P20, c.vio]];
    bars.forEach(([x, nm, v, col]) => { ctx.fillStyle = col; ctx.fillRect(g.X(x + 0.15), g.Y(v), g.X(0.7) - g.X(0), g.Y(0) - g.Y(v));
      txt(ctx, v.toFixed(3), g.X(x + 0.5), g.Y(v) - 5, { color: c.ink, size: 10.5, align: "center", mono: true });
      txt(ctx, nm, g.X(x + 0.5), g.Y(0) + 15, { color: c.ink, size: 11, align: "center", mono: true, w: "700" }); });
    txt(ctx, tr("photon 하나 |1,0⟩", "one photon |1,0⟩"), g.X(1), g.Y(0) + 31, { color: c.muted, size: 10.5, align: "center" });
    txt(ctx, tr("photon 둘 |1,1⟩", "two photons |1,1⟩"), g.X(4.1), g.Y(0) + 31, { color: c.muted, size: 10.5, align: "center" });
    wrapTxt(ctx, tr(`φ = ${S.f.toFixed(1)}°에서의 확률`, `probabilities at φ = ${S.f.toFixed(1)}°`), bb.x + 4, bb.y + 4, bb.w - 8, 14, { color: c.muted, size: 10.5 });
  });
  function upd(repaint = true) {
    const ph = S.f * D2R, ta = Math.cos(ph), rs = Math.sin(ph), T = ta * ta, R = rs * rs, P11 = Math.cos(2 * ph) ** 2, P20 = 0.5 * Math.sin(2 * ph) ** 2;
    const note = Math.abs(S.f - 45) < 0.3 || Math.abs(S.f - 135) < 0.3 ? tr("\n50:50 coupler: 두 photon이 늘 같은 guide로 나간다. coincidence 없음.", "\n50:50 coupler: the two photons always leave in the same guide. No coincidences.")
      : Math.abs(S.f - 90) < 0.3 ? tr("\n완전한 교환 (T = 0): 두 photon이 모두 guide를 바꿔 다시 하나씩. P(1,1) = 1.", "\nFull swap (T = 0): both photons change guide and leave one per guide again. P(1,1) = 1.") : "";
    $("rK").textContent = `φ = ${S.f.toFixed(1)}°: t = cos φ = ${ta.toFixed(3)}, r = i sin φ = ${rs.toFixed(3)}i → T = ${T.toFixed(3)}, R = ${R.toFixed(3)}\n` +
      `${tr("photon 둘", "two photons")}: cos 2φ |1,1⟩ + i sin 2φ (|2,0⟩ + |0,2⟩)/√2 → P(1,1) = cos²2φ = ${P11.toFixed(3)}, P(2,0) = P(0,2) = ½ sin²2φ = ${P20.toFixed(3)}\n` +
      `${tr("2절과 비교", "check with §2")}: (T − R)² = ${((T - R) ** 2).toFixed(3)}, 2RT = ${(2 * R * T).toFixed(3)}` + note;
    if (repaint) paint(f);
  }
  const sl = bindRange("iKf", "oKf", v => v.toFixed(1) + "°", v => { S.f = v; upd(); });
  bindSeg("gKf", v => { S.f = +v; sl.value = v; $("oKf").textContent = (+v).toFixed(1) + "°"; upd(); });
  playLoop(f, $("bKplay"), dt => { S.f = (S.f + 30 * dt) % 180; sl.value = S.f; $("oKf").textContent = S.f.toFixed(1) + "°";
    document.querySelectorAll("#gKf button").forEach(b => setPressed(b, false)); upd(false); }, [tr("▶ coupler 늘이기", "▶ Grow the coupler"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  S.f = +sl.value; upd();
})();

/* ───────────── 4절: delay에 따른 dip / §4 the dip versus delay ───────────── */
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

/* ───────────── 5절: classical 빛의 50% 한계 / §5 the classical 50% limit ───────────── */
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

/* ───────────── 6절: visibility budget / §6 visibility budget ───────────── */
(function () {
  const S = { R: 0.45, p: 5, m: 0.9, a: 0.02 };
  const f = fig("cv6", w => (w >= 640 ? 260 : 280), (ctx, w, h, c) => {
    const T = 1 - S.R, fs = [[tr("splitter", "splitter"), 2 * S.R * T / (S.R ** 2 + T ** 2), c.sig], [tr("polarization", "polarization"), Math.cos(S.p * Math.PI / 180) ** 2, c.ok], [tr("mode 겹침", "mode overlap"), S.m, c.vio], [tr("accidental", "accidentals"), 1 / (1 + S.a), c.miss]];
    const V = fs.reduce((s, x) => s * x[1], 1), box = { l: 50, t: 24, w: w - 66, h: h - 62 };
    const { X, Y } = axes(ctx, c, box, [0, 5], [0, 1.08], { xt: [], yt: [0, 0.5, 1].map(v => [v, (v * 100).toFixed(0) + "%"]) });
    fs.forEach(([nm, v, col], i) => { ctx.fillStyle = col; ctx.fillRect(X(i + 0.2), Y(v), X(0.6) - X(0), Y(0) - Y(v)); txt(ctx, (v * 100).toFixed(1) + "%", X(i + 0.5), Y(v) - 5, { color: c.ink, size: 10.5, align: "center", mono: true }); txt(ctx, nm, X(i + 0.5), Y(0) + 15, { color: c.ink, size: 10.5, align: "center" }); });
    ctx.fillStyle = c.fa; ctx.fillRect(X(4.2), Y(V), X(0.6) - X(0), Y(0) - Y(V)); txt(ctx, "V = " + (V * 100).toFixed(1) + "%", X(4.5), Y(V) - 5, { color: c.ink, size: 11, align: "center", mono: true, w: "700" }); txt(ctx, tr("곱", "product"), X(4.5), Y(0) + 15, { color: c.ink, size: 10.5, align: "center", w: "700" });
    line(ctx, [[box.l, Y(0.5)], [box.l + box.w, Y(0.5)]], c.miss, 1, [5, 4]); txt(ctx, tr("classical 50%", "classical 50%"), box.l + 4, Y(0.5) - 5, { color: c.miss, size: 10.5 });
  });
  function upd() { const T = 1 - S.R, V = 2 * S.R * T / (S.R ** 2 + T ** 2) * Math.cos(S.p * Math.PI / 180) ** 2 * S.m / (1 + S.a); $("r6").textContent = `V = ${(V * 100).toFixed(1)}% · ` + (V > 0.5 ? tr("50%보다 깊다: 두 photon interference", "deeper than 50%: two-photon interference") : tr("50% 이하: classical 빛으로도 가능", "50% or less: classical light could do this")); paint(f); }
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
    const P = panels(w, h, 2, 20, 240), M = Math.cos(2 * S.phi * Math.PI / 180) ** 2, V = M;   /* V₀ = 1: 그 밖에는 완벽한 dip / an otherwise perfect dip */
    { const p = P[0], box = { l: p.x + 44, t: p.y + 24, w: p.w - 54, h: p.h - 62 };
      const { X, Y } = axes(ctx, c, box, [-150, 150], [0, 1.1], { xt: [-150, -75, 0, 75, 150].map(v => [v, v + ""]), yt: [0, 0.5, 1], xlabel: tr("delay δτ (fs), spectrum 20 nm", "delay δτ (fs), 20 nm spectrum"), ylabel: "C / C_far" });
      const pts = []; for (let i = 0; i <= 300; i++) { const t = -150 + i; pts.push([X(t), Y(1 - V * dipShape(t, 20))]); }
      line(ctx, [[box.l, Y(0.5)], [box.l + box.w, Y(0.5)]], c.miss, 1, [5, 4]); line(ctx, pts, c.fa, 2.2); }
    { const p = P[1], cx1 = p.x + p.w * 0.3, cx2 = p.x + p.w * 0.7, cy = p.y + p.h / 2, r = Math.min(p.w * 0.16, p.h * 0.3), a = 2 * S.phi * Math.PI / 180;
      [[cx1, 0, tr("팔 1 (그대로 H)", "arm 1 (stays H)")], [cx2, a, tr("팔 2 (λ/2)", "arm 2 (λ/2)")]].forEach(([cx, ang, nm]) => {
        ctx.strokeStyle = c.line; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * Math.PI); ctx.stroke();
        arrow(ctx, cx - r * Math.cos(ang), cy + r * Math.sin(ang), cx + r * Math.cos(ang), cy - r * Math.sin(ang), c.fa, 2.6);
        txt(ctx, nm, cx, cy + r + 20, { color: c.ink, size: 10.5, align: "center" }); });
      txt(ctx, `M = cos²(2θ) = ${M.toFixed(2)}`, p.x + p.w / 2, p.y + 18, { color: c.vio, size: 11.5, align: "center", w: "700", mono: true }); }
  });
  function upd() { const M = Math.cos(2 * S.phi * Math.PI / 180) ** 2; $("r7").textContent = `θ = ${S.phi.toFixed(1)}° → ${tr("polarization 차", "polarization difference")} ${(2 * S.phi).toFixed(0)}° → M = ${M.toFixed(2)} → V = V₀ × M = 100% × M = ${(100 * M).toFixed(1)}%`; paint(f); }
  bindRange("i7p", "o7p", v => v.toFixed(1) + "°", v => { S.phi = v; upd(); });
  S.phi = +$("i7p").value; upd();
})();

/* ───────────── 11절 1부: SHG의 P² 법칙, 실제 측정 값 / §11 part 1: the SHG P² law, real measured values ───────────── */
(function () {
  /* 실제 측정 값: pump power (mW), count/s, 배경, L–I fit (a2, 기울기 mW/mA, threshold mA)
     Real measured values: pump power (mW), counts/s, background, L–I fit (a2, slope mW/mA, threshold mA) */
  const D25 = { P: [5, 10, 20], N: [12e3, 45e3, 173e3], bg: 400, a2: 432.5, slope: 0.927, ith: 62.8 };
  /* 선 fit (least squares) / least-squares line */
  const fitLine = (xs, ys) => {
    const n = xs.length, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
    let sxy = 0, sxx = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; });
    const m = sxy / sxx; return { m, b: my - m * mx };
  };
  /* 로그 축 눈금 (10의 거듭제곱) / log-axis ticks (powers of ten) */
  const decades = (a, b) => { const out = []; for (let e = Math.ceil(a - 1e-9); e <= b + 1e-9; e++) out.push([e, "10" + String(e).split("").map(ch => SUP[ch]).join("")]); return out; };
  const S = { view: "p" };
  const f = fig("cvLshg", w => (w >= 640 ? 280 : 290), (ctx, w, h, c) => {
    const box = { l: 56, t: 24, w: w - 72, h: h - 62 }, N = D25.N.map(n => n - D25.bg);
    if (S.view === "p") {
      const { X, Y } = axes(ctx, c, box, [0, LOG10(40)], [3, 6], { xt: [1, 2, 5, 10, 20, 40].map(v => [LOG10(v), v + ""]), yt: decades(3, 6), xlabel: tr("pump power P (mW, log)", "pump power P (mW, log)"), ylabel: tr("SHG − 배경 (counts/s, log)", "SHG − background (counts/s, log)") });
      const fit = fitLine(D25.P.map(LOG10), N.map(LOG10)), y10 = LOG10(N[1]);
      clipBox(ctx, box);
      line(ctx, [[X(0), Y(y10 - 1)], [X(LOG10(40)), Y(y10 + LOG10(4))]], c.muted, 1.2, [4, 4]);
      line(ctx, [[X(0), Y(y10 - 2)], [X(LOG10(40)), Y(y10 + 2 * LOG10(4))]], c.ok, 1.4, [6, 3]);
      line(ctx, [[X(0), Y(fit.b)], [X(LOG10(40)), Y(fit.b + fit.m * LOG10(40))]], c.vio, 2);
      ctx.restore();
      D25.P.forEach((p, i) => { dot(ctx, X(LOG10(p)), Y(LOG10(N[i])), 6, c.miss, c.ink); txt(ctx, `${(D25.N[i] / 1e3).toFixed(0)}k`, X(LOG10(p)) + 8, Y(LOG10(N[i])) + 14, { color: c.ink, size: 10.5, mono: true }); });
      txt(ctx, tr("회색 점선 = 기울기 1, 초록 점선 = 기울기 2, 보라 = fit", "grey = slope 1, green = slope 2, violet = fit"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 });
    } else {
      const { X, Y } = axes(ctx, c, box, [55, 90], [0, 200], { xt: [55, 60, 65, 70, 75, 80, 85, 90].map(v => [v, v + ""]), yt: [0, 50, 100, 150, 200].map(v => [v, v + "k"]), xlabel: tr("laser 전류 I (mA)", "laser current I (mA)"), ylabel: tr("SHG (counts/s)", "SHG (counts/s)") });
      const cur = []; for (let I = D25.ith; I <= 90; I += 0.25) cur.push([X(I), Y(D25.a2 * (D25.slope * (I - D25.ith)) ** 2 / 1e3)]);
      clipBox(ctx, box); line(ctx, cur, c.vio, 2); ctx.restore();
      [68.5, 73.7, 84.3].forEach((I, i) => dot(ctx, X(I), Y(D25.N[i] / 1e3), 6, c.miss, c.ink));
      line(ctx, [[X(D25.ith), box.t], [X(D25.ith), box.t + box.h]], c.fa, 1, [4, 3]); txt(ctx, `I_th ${D25.ith} mA`, X(D25.ith) + 4, box.t + 12, { color: c.fa, size: 10.5, mono: true });
      txt(ctx, tr("선 = a·[η_s(I − I_th)]²", "line = a·[η_s(I − I_th)]²"), box.l + box.w, box.t + 12, { color: c.vio, size: 10.5, align: "right" });
    }
  });
  function upd() {
    const N = D25.N.map(n => n - D25.bg), fit = fitLine(D25.P.map(LOG10), N.map(LOG10));
    $("rLshg").textContent = S.view === "p" ? `${tr("log-log 기울기", "log-log slope")} k = ${fit.m.toFixed(2)} (${tr("이론", "theory")} 2) · N = ${Math.pow(10, fit.b).toFixed(0)} × P^${fit.m.toFixed(2)} · ${tr("비", "ratios")} 45/12 = 3.75, 173/45 = 3.84`
      : `${tr("전류에 대해서는 곡선", "versus current it curves")}: P = ${D25.slope} mW/mA × (I − ${D25.ith} mA) ${tr("이므로", "so")} N ∝ (I − I_th)² · ${tr("L–I: 실제 기록, 4점 fit", "L–I: real record, 4-point fit")}`;
    paint(f);
  }
  bindSeg("gLshg", v => { S.view = v; upd(); });
  upd();
})();

/* ───────────── 11절 2부: SPDC coincidence, delay 0과 14 ns의 실제 기록 / §11 part 2: SPDC coincidences, the real recordings at delay 0 and 14 ns ───────────── */
(function () {
  const D7 = CH07_DATA.sets;
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const sd = a => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
  const S = { set: "d0" };
  const lnFact = n => { let s = 0; for (let k = 2; k <= n; k++) s += Math.log(k); return s; };
  const pois = (k, m) => Math.exp(k * Math.log(m) - m - lnFact(k));
  const f = fig("cvLspdc", w => (stacked(w, 260, 2, 20) ? 580 : 290), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 20, 260), d = D7[S.set], n = d.length, C = d.map(r => r[2]), m = mean(C), s = sd(C);
    { const p = P[0], top = { l: p.x + 50, t: p.y + 22, w: p.w - 60, h: (p.h - 84) * 0.42 }, bot = { l: p.x + 50, t: p.y + 22 + (p.h - 84) * 0.42 + 22, w: p.w - 60, h: (p.h - 84) * 0.58 };
      const a1 = axes(ctx, c, top, [0, n - 1], [0, 100], { xt: [], yt: [0, 50, 100].map(v => [v, v + "k"]), ylabel: "R₁, R₂ (/s)" });
      line(ctx, d.map((r, i) => [a1.X(i), a1.Y(r[0] / 1e3)]), c.sig, 1.4); line(ctx, d.map((r, i) => [a1.X(i), a1.Y(r[1] / 1e3)]), c.ok, 1.4);
      const lo = Math.max(0, Math.floor(Math.min(...C) * 0.9)), hi = Math.ceil(Math.max(...C) * 1.08 + 1);
      const a2 = axes(ctx, c, bot, [0, n - 1], [lo, hi], { xt: niceTicks(0, n - 1, 5, v => v.toFixed(0)), yt: niceTicks(lo, hi, 3, v => v.toFixed(0)), xlabel: tr("시간 (s)", "time (s)"), ylabel: "C (/s)" });
      ctx.save(); ctx.fillStyle = c.wash; ctx.fillRect(bot.l, a2.Y(m + s), bot.w, a2.Y(m - s) - a2.Y(m + s)); ctx.restore();
      line(ctx, [[bot.l, a2.Y(m)], [bot.l + bot.w, a2.Y(m)]], c.fa, 1.2);
      line(ctx, d.map((r, i) => [a2.X(i), a2.Y(r[2])]), c.vio, 1.6);
      txt(ctx, tr("빨강 = 평균, 회색 띠 = ±σ", "red = mean, grey band = ±σ"), bot.l + bot.w, bot.t + 10, { color: c.muted, size: 10, align: "right" }); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 24, w: p.w - 54, h: p.h - 62 };
      const bw = S.set === "d0" ? 10 : 1, x0 = S.set === "d0" ? 420 : 0, x1 = S.set === "d0" ? 550 : 12, bins = [];
      for (let b = x0; b < x1; b += bw) bins.push([b, C.filter(v => v >= b && v < b + bw).length]);
      const ym = Math.max(...bins.map(b => b[1]), 4) * 1.25;
      const { X, Y } = axes(ctx, c, box, [x0, x1], [0, ym], { xt: niceTicks(x0, x1, 5, v => v.toFixed(0)), yt: niceTicks(0, ym, 4, v => v.toFixed(0)), xlabel: tr("1초 동안의 C", "C in one second"), ylabel: tr("횟수", "how often") });
      bins.forEach(([b, k]) => { ctx.fillStyle = c.vio; ctx.globalAlpha = 0.75; ctx.fillRect(X(b) + 1, Y(k), X(b + bw) - X(b) - 2, Y(0) - Y(k)); ctx.globalAlpha = 1; });
      const pts = []; for (let k = x0; k <= x1; k += bw / 5) { let q = 0; for (let j = Math.ceil(k - bw / 2); j < k + bw / 2; j++) if (j >= 0) q += pois(j, m); pts.push([X(k), Y(q * n)]); }
      line(ctx, pts, c.fa, 2);
      txt(ctx, tr("빨간 선 = 같은 평균의 Poisson", "red line = Poisson with the same mean"), box.l + box.w, box.t + 10, { color: c.fa, size: 10.5, align: "right" }); }
  });
  function upd() {
    const d = D7[S.set], cols = [0, 1, 2].map(j => d.map(r => r[j]));
    const parts = ["R₁", "R₂", "C"].map((nm, j) => `${nm} ${mean(cols[j]).toFixed(j === 2 ? 2 : 0)} ± ${sd(cols[j]).toFixed(j === 2 ? 2 : 0)} (√mean ${Math.sqrt(mean(cols[j])).toFixed(j === 2 ? 2 : 0)})`);
    $("rLspdc").textContent = `${S.set === "d0" ? "delay 0 ns" : "delay 14 ns"}, ${d.length} s: ` + parts.join(" · ") +
      `\n2τR₁R₂ = ${(2e-9 * mean(cols[0]) * mean(cols[1])).toFixed(2)}/s · C/(2τR₁R₂) = ${(mean(cols[2]) / (2e-9 * mean(cols[0]) * mean(cols[1]))).toFixed(1)}`;
    paint(f);
  }
  bindSeg("gLspdc", v => { S.set = v; upd(); });
  upd();
})();

/* ───────────── 11절 3부: 실제 HOM scan / §11 part 3: the real HOM scans ───────────── */
(function () {
  const S = { k: "S1" };
  const LBL = { S1: "scan 1", S2: "scan 2", S5: "scan 3", S6: "scan 4" };
  const gfit = (F, x) => F.B * (1 - F.V * Math.exp(-4 * Math.LN2 * (x - F.x0) ** 2 / F.w ** 2));
  const f = fig("cvLhom", w => (w >= 640 ? 340 : 360), (ctx, w, h, c) => {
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
    txt(ctx, tr("빨강 = 측정 (±√C), 보라 = Gaussian fit", "red = data (±√C), violet = Gaussian fit"), bot.l + 6, bot.t + 10, { color: c.muted, size: 10.5 });
  });
  function upd() {
    const a = D9.scans[S.k], F = D9.fits[S.k], r1 = a.reduce((s, r) => s + r[1], 0) / a.length, r2 = a.reduce((s, r) => s + r[2], 0) / a.length;
    $("rLhom").textContent = `${LBL[S.k]}: ${a.length} ${tr("점", "points")} · B = ${F.B.toFixed(0)}, V = ${(F.V * 100).toFixed(1)}%, x₀ = ${F.x0.toFixed(1)} µm, FWHM w = ${F.w.toFixed(1)} µm (stage) · ${tr("최소", "min")} ${Math.min(...a.map(r => r[3]))} · σ_V = (1 − V)√(1/${tr("최소", "min")} + 1/B) = ${((1 - F.V) * Math.sqrt(1 / Math.min(...a.map(r => r[3])) + 1 / F.B)).toFixed(3)}\n` +
      `singles ${tr("평균", "mean")} ${r1.toFixed(0)}, ${r2.toFixed(0)} · ${tr("dwell 1 s라면 accidental", "accidentals if dwell = 1 s")} 2τR₁R₂ = ${(2e-9 * r1 * r2).toFixed(0)} · ${F.V > 0.5 ? tr("50%보다 깊다: classical로 설명 불가", "deeper than 50%: no classical explanation") : ""}`;
    paint(f);
  }
  bindSeg("gLhom", v => { S.k = v; upd(); });
  upd();
})();
