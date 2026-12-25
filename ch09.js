/* 9장 HOM - II 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 9 HOM - II figures (shared by both languages). Load after assets/qlfig.js
   장 전체의 색: 빨강 = coincidence (1,1)과 dip, 파랑 = 같은 출구 (2,0)·(0,2), 초록 = t (투과, 제자리), 보라 = r (반사, 건너편),
   주황 = classical (50% 선), 실선 검정 = photon 1, 점선 회색 = photon 2. 파란 원 + 흰 번호 = 글의 번호 (badge)
   Colours across the chapter: red = coincidences (1,1) and the dip, blue = same output (2,0)/(0,2), green = t (transmitted, stays),
   violet = r (reflected, crosses), orange = classical (the 50% line), solid black = photon 1, dashed grey = photon 2. Blue circle + white number = the text's item number (badge) */
"use strict";
const D9 = CH09_DATA;
const C0 = 2.99792458e8;
/* Gaussian spectrum의 HOM dip: 폭 FWHM_τ = 0.441/Δν / HOM dip for a Gaussian spectrum: FWHM_τ = 0.441/Δν */
const dnuOf = dl => C0 * dl * 1e-9 / (810e-9) ** 2;
const dipShape = (tfs, dl) => Math.exp(-4 * Math.LN2 * (tfs * 1e-15 * dnuOf(dl) / 0.441) ** 2);

/* ───────────── 공통 도구: 재생 button, 글자, badge, beam splitter 그림 / shared helpers: play button, text, badge, BS sketch ───────────── */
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
/* 폭에 맞게 글자 크기를 줄인다 (13장 ch13.js와 같은 꼴) / shrink the font to fit a width (same form as ch13.js) */
function fitTxt(ctx, s, x, y, maxW, o = {}) {
  let size = o.size || 12;
  ctx.save();
  for (; size > 8; size -= 0.5) { ctx.font = (o.w || "400") + " " + size + "px " + (o.mono ? FM : FS); if (ctx.measureText(String(s).replace(/_/g, "")).width <= maxW) break; }
  ctx.restore(); txt(ctx, s, x, y, { ...o, size });
}
/* 글자 폭 (아래첨자 표시 _는 빼고 측정한다) / text width (the subscript marker _ left out) */
function txtW(ctx, s, o = {}) { ctx.save(); ctx.font = (o.w || "400") + " " + (o.size || 11.5) + "px " + (o.mono ? FM : FS); const w = ctx.measureText(String(s).replace(/_/g, "")).width; ctx.restore(); return w; }
/* 파란 원 + 흰 번호 = 위 글의 번호 / blue circle + white number = the item number in the text above */
function badge(ctx, x, y, n, c) { dot(ctx, x, y, 8.5, c.sig); txt(ctx, String(n), x, y + 3.8, { color: "#fff", size: 10.5, w: "700", align: "center" }); }
/* 그림 위에서도 읽히게 바탕을 깐 글 / a label on a background so it stays readable over the drawing */
function bgTxt(ctx, s, x, y, o, bg) {
  const w = txtW(ctx, s, o), al = o.align || "left", x0 = al === "center" ? x - w / 2 : al === "right" ? x - w : x, sz = o.size || 11.5;
  ctx.save(); ctx.fillStyle = bg; ctx.globalAlpha = 0.85; ctx.fillRect(x0 - 3, y - sz, w + 6, sz + 5); ctx.restore();
  txt(ctx, s, x, y, o); return w;
}
/* 가로 폭 표시 |—| / a horizontal width bracket |—| */
function hbracket(ctx, x0, x1, y, col) { line(ctx, [[x0, y], [x1, y]], col, 1.6); line(ctx, [[x0, y - 5], [x0, y + 5]], col, 1.6); line(ctx, [[x1, y - 5], [x1, y + 5]], col, 1.6); }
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
/* 길의 색: 1 → 3, 2 → 4는 투과 (t, 초록), 나머지는 반사 (r, 보라) / leg colour: 1 → 3 and 2 → 4 transmit (t, green), the others reflect (r, violet) */
const legCol = (c, from, to) => ((from === 1) === (to === 3) ? c.ok : c.vio);
const CX = (re, im = 0) => ({ re, im }), cmul = (a, b) => CX(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re), cabs2 = a => a.re * a.re + a.im * a.im;
const cstr = (a, d = 3) => { const r = Math.abs(a.re) < 5e-4 ? 0 : a.re, i = Math.abs(a.im) < 5e-4 ? 0 : a.im;
  if (!i) return r.toFixed(d); if (!r) return (i < 0 ? "−" : "") + Math.abs(i).toFixed(d) + "i"; return `${r.toFixed(d)} ${i < 0 ? "−" : "+"} ${Math.abs(i).toFixed(d)}i`; };
const sgn = v => (v < -5e-4 ? "−" : "+") + Math.abs(v).toFixed(2);
/* 음수에는 hyphen 대신 minus 기호 / a minus sign instead of a hyphen for negative numbers */
const mn = (v, d) => v.toFixed(d).replace("-", "−");

/* ───────────── 1절: 두 photon과 beam splitter / §1 two photons and a beam splitter ─────────────
   왼쪽 = coincidence로 가는 두 길, 가운데 = 두 amplitude의 합, 오른쪽 = 출력 확률 (진한 몫 = 겹치는 M, 옅은 몫 = 1 − M)
   번호 badge = 글의 1–5: ① 두 길, ② amplitude 합, ③ 구별되는 photon (점선), ④ 일부 겹침, ⑤ 같은 출구로 간 몫
   Left = the two ways to a coincidence, middle = the sum of their amplitudes, right = output probabilities (dark = overlapping share M, light = 1 − M)
   Badges = text items 1–5: ① the two ways, ② the amplitude sum, ③ distinguishable photons (dashed), ④ partial overlap, ⑤ the share sent to the same output */
(function () {
  const S = { M: 1, R: 0.5 };
  const f = fig("cv1", w => (w >= 700 ? 300 : 800), (ctx, w, h, c) => {
    const wide = w >= 700, R = S.R, T = 1 - R, M = S.M;
    const A = wide ? { x: 0, y: 0, w: w * 0.32, h } : { x: 0, y: 0, w, h: 262 };
    const B = wide ? { x: w * 0.32 + 14, y: 0, w: w * 0.3 - 14, h } : { x: 0, y: 274, w, h: 240 };
    const P = wide ? { x: w * 0.62 + 16, y: 0, w: w * 0.38 - 16, h } : { x: 0, y: 526, w, h: h - 526 };
    if (wide) { line(ctx, [[B.x - 7, 8], [B.x - 7, h - 6]], c.line, 1); line(ctx, [[P.x - 8, 8], [P.x - 8, h - 6]], c.line, 1); }
    /* ① 두 길 / ① the two ways */
    badge(ctx, A.x + 9, A.y + 11, 1, c);
    fitTxt(ctx, tr("coincidence (1,1)로 가는 길 둘", "Two ways to a coincidence (1,1)"), A.x + 22, A.y + 15, A.w - 24, { color: c.ink, size: 12.5, w: "700" });
    const s = Math.min(48, A.w * 0.17), cy = A.y + 88;
    [[0.27, 3, 4, "t·t", T, "T", tr("둘 다 투과", "both transmit")], [0.73, 4, 3, "r·r", -R, "R", tr("둘 다 반사", "both reflect")]].forEach(([fx, o1, o2, nm, v, sym, lab]) => {
      const cx = A.x + A.w * fx, col = o1 === 3 ? c.ok : c.vio;
      bsSketch(ctx, c, cx, cy, s);
      bsPath(ctx, cx, cy, s, 1, o1, legCol(c, 1, o1), -3); bsPath(ctx, cx, cy, s, 2, o2, legCol(c, 2, o2), 3, [5, 3]);
      txt(ctx, lab, cx, cy + s + 30, { color: col, size: 11.5, align: "center", w: "700" });
      txt(ctx, `${nm} = ${v < 0 ? "−" : "+"}${sym} = ${sgn(v)}`, cx, cy + s + 46, { color: col, size: 11.5, align: "center", w: "600", mono: true });
    });
    const nl = wrapTxt(ctx, tr("두 길 모두 출구마다 photon 1개 → 같은 최종 상태 |1,1⟩", "Both ways leave one photon per output → the same final state |1,1⟩"), A.x + 4, cy + s + 70, A.w - 24, 15, { color: c.fa, size: 11.5, w: "700" });
    fitTxt(ctx, tr("실선 = photon 1 (입구 1), 점선 = photon 2 (입구 2)", "solid = photon 1 (input 1), dashed = photon 2 (input 2)"), A.x + 4, cy + s + 74 + nl * 15, A.w - 16, { color: c.muted, size: 10.5 });
    /* ② amplitude 합 (수직선 위의 화살) / ② the amplitude sum (arrows on a number line) */
    badge(ctx, B.x + 9, B.y + 11, 2, c);
    fitTxt(ctx, tr("똑같은 photon: amplitude를 더한다", "Identical photons: add the amplitudes"), B.x + 22, B.y + 15, B.w - 24, { color: c.ink, size: 12.5, w: "700" });
    const x0 = B.x + 16, x1 = B.x + B.w - 16, Xv = v => (x0 + x1) / 2 + v * (x1 - x0) / 2, y0 = B.y + 96;
    line(ctx, [[x0, y0], [x1, y0]], c.muted, 1);
    [-1, -0.5, 0, 0.5, 1].forEach(v => { line(ctx, [[Xv(v), y0 - 3], [Xv(v), y0 + 3]], c.muted, 1); txt(ctx, (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v), Xv(v), y0 + 15, { color: c.muted, size: 10, align: "center", mono: true }); });
    if (T > 0.005) arrow(ctx, Xv(0), y0 - 12, Xv(T), y0 - 12, c.ok, 3);
    bgTxt(ctx, "t·t = +T", Math.max(x0 + 30, Xv(T / 2)), y0 - 18, { color: c.ok, size: 11, align: "center", w: "700", mono: true }, c.bg);
    line(ctx, [[Xv(T), y0 - 12], [Xv(T), y0 - 40]], c.line, 1, [2, 2]);
    if (R > 0.005) arrow(ctx, Xv(T), y0 - 40, Xv(T - R), y0 - 40, c.vio, 3);
    bgTxt(ctx, "r·r = (i√R)² = −R", Math.max(x0 + 60, Math.min(x1 - 60, Xv(T - R / 2))), y0 - 48, { color: c.vio, size: 11, align: "center", w: "700", mono: true }, c.bg);
    line(ctx, [[Xv(T - R), y0 - 40], [Xv(T - R), y0]], c.fa, 1, [2, 2]); dot(ctx, Xv(T - R), y0, 5, c.fa, c.ink);
    const xs = Math.max(x0 + 70, Math.min(x1 - 70, Xv(T - R)));
    txt(ctx, tr(`합 = T − R = ${sgn(T - R)}`, `sum = T − R = ${sgn(T - R)}`), xs, y0 + 33, { color: c.fa, size: 11.5, align: "center", w: "700" });
    txt(ctx, tr(`→ 확률 (T − R)² = ${((T - R) ** 2).toFixed(3)}`, `→ probability (T − R)² = ${((T - R) ** 2).toFixed(3)}`), xs, y0 + 49, { color: c.fa, size: 11.5, align: "center" });
    /* ④ 일부만 겹치면 / ④ partial overlap */
    const y4 = B.y + 172;
    badge(ctx, B.x + 9, y4 - 4, 4, c);
    fitTxt(ctx, tr(`겹침 M = ${M.toFixed(2)}: P(1,1)을 두 몫으로`, `overlap M = ${M.toFixed(2)}: P(1,1) in two shares`), B.x + 22, y4, B.w - 24, { color: c.ink, size: 11.5, w: "700" });
    [[1, tr("겹치는 몫 M(T − R)² = ", "overlapping M(T − R)² = ") + (M * (T - R) ** 2).toFixed(3)],
     [0.35, tr("나머지 (1 − M)(T² + R²) = ", "the rest (1 − M)(T² + R²) = ") + ((1 - M) * (T * T + R * R)).toFixed(3)]].forEach(([al, s2], i) => {
      ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = c.fa; ctx.fillRect(B.x + 6, y4 + 10 + i * 17, 11, 11); ctx.restore();
      fitTxt(ctx, s2, B.x + 22, y4 + 20 + i * 17, B.w - 24, { color: c.ink, size: 11, mono: true });
    });
    fitTxt(ctx, `= P(1,1) = ${(T * T + R * R - 2 * R * T * M).toFixed(3)}`, B.x + 22, y4 + 55, B.w - 24, { color: c.fa, size: 11.5, w: "700", mono: true });
    /* 출력 확률 막대 / output-probability bars */
    fitTxt(ctx, tr("출력 확률", "Output probabilities"), P.x + 4, P.y + 15, P.w - 8, { color: c.ink, size: 12.5, w: "700" });
    let lx = P.x + 4, ly = P.y + 33;
    [["d", tr("진한 = 겹치는 몫 M", "dark = overlapping M")], ["l", tr("옅은 = 나머지 1 − M", "light = the rest 1 − M")], ["o", tr("점선 = 구별 (M = 0)", "dashed = distinguishable (M = 0)")]].forEach(([k, s2]) => {
      const iw = 16 + txtW(ctx, s2, { size: 10.5 }) + 12;
      if (lx + iw > P.x + P.w) { lx = P.x + 4; ly += 15; }
      if (k === "o") { ctx.save(); ctx.strokeStyle = c.ink; ctx.setLineDash([3, 2]); ctx.strokeRect(lx, ly - 9, 11, 10); ctx.restore(); }
      else { ctx.save(); ctx.globalAlpha = k === "d" ? 1 : 0.35; ctx.fillStyle = c.muted; ctx.fillRect(lx, ly - 9, 11, 10); ctx.restore(); }
      txt(ctx, s2, lx + 15, ly, { color: c.muted, size: 10.5 }); lx += iw;
    });
    const box = { l: P.x + 38, t: ly + 22, w: P.w - 46, h: P.y + P.h - ly - 22 - 34 };
    const { X, Y } = axes(ctx, c, box, [0, 3], [0, 1.05], { xt: [], yt: [0, 0.5, 1].map(v => [v, v.toFixed(1)]), ylabel: tr("확률", "probability") });
    const bars = [["(2,0)", 2 * R * T, R * T, c.sig], ["(1,1)", (T - R) ** 2, T * T + R * R, c.fa], ["(0,2)", 2 * R * T, R * T, c.sig]];
    bars.forEach(([nm, vid, vdis, col], i) => {
      const lo = (1 - M) * vdis, hi = M * vid, xL = X(i + 0.18), bw = X(0.64) - X(0);
      ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = col; ctx.fillRect(xL, Y(lo), bw, Y(0) - Y(lo)); ctx.restore();
      ctx.fillStyle = col; ctx.fillRect(xL, Y(lo + hi), bw, Y(lo) - Y(lo + hi));
      ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]); ctx.strokeRect(xL, Y(vdis), bw, Y(0) - Y(vdis)); ctx.restore();
      txt(ctx, (lo + hi).toFixed(3), X(i + 0.5), Y(lo + hi) - 5, { color: c.ink, size: 10.5, align: "center", mono: true });
      txt(ctx, nm, X(i + 0.5), Y(0) + 15, { color: col, size: 11.5, align: "center", w: "700", mono: true });
    });
    badge(ctx, X(1.82) + 10, Y(T * T + R * R) + 2, 3, c);
    badge(ctx, X(2.82) + 9, Y(Math.max(2 * R * T * M + (1 - M) * R * T, R * T)) - 14, 5, c);
    txt(ctx, tr("(1,1) = coincidence, (2,0)·(0,2) = 같은 출구", "(1,1) = coincidence, (2,0)·(0,2) = same output"), P.x + P.w / 2, Y(0) + 30, { color: c.muted, size: 10.5, align: "center" });
  });
  function upd() {
    const T = 1 - S.R, R = S.R, M = S.M, p11 = T * T + R * R - 2 * R * T * M, pd = T * T + R * R;
    $("r1").textContent = `P(1,1) = M(T − R)² + (1 − M)(T² + R²) = ${(M * (T - R) ** 2).toFixed(3)} + ${((1 - M) * pd).toFixed(3)} = ${p11.toFixed(3)} · ${tr("구별 (M = 0)", "distinguishable (M = 0)")} ${pd.toFixed(3)} → V = 1 − ${p11.toFixed(3)}/${pd.toFixed(3)} = ${((1 - p11 / pd) * 100).toFixed(1)}%\n` +
      `P(2,0) = P(0,2) = RT(1 + M) = ${(R * T * (1 + M)).toFixed(3)} · ${tr("합", "sum")} ${(p11 + 2 * R * T * (1 + M)).toFixed(3)}`;
    paint(f);
  }
  bindRange("i1m", "o1m", v => v.toFixed(2), v => { S.M = v; upd(); });
  bindRange("i1r", "o1r", v => v.toFixed(2), v => { S.R = v; upd(); });
  S.M = +$("i1m").value; S.R = +$("i1r").value; upd();
})();

/* ───────────── 2절: 두 photon 출력 상태를 한 단계씩 / §2 the two-photon output state, step by step ─────────────
   단계 button 1–5 = 글의 1–5. 위 = pair의 길 (실선 photon 1, 점선 photon 2; 초록 t, 보라 r), 아래 왼쪽 = operator 계산, 아래 오른쪽 = t·r 그림이나 막대
   Step buttons 1–5 = text items 1–5. Top = the pair's paths (solid photon 1, dashed photon 2; green t, violet r), lower left = operator algebra, lower right = t, r picture or bars */
(function () {
  const S = { st: 5, kind: "id", R: 0.5 };
  /* 네 가지 길: photon 1 (입구 1)과 photon 2 (입구 2)가 가는 출구 / the four ways: outputs of photon 1 (input 1) and photon 2 (input 2) */
  const WAYS = [{ a: 3, b: 3, nm: "t·r", out: "|2,0⟩", same: true }, { a: 3, b: 4, nm: "t·t", out: "|1,1⟩", same: false },
                { a: 4, b: 3, nm: "r·r", out: "|1,1⟩", same: false }, { a: 4, b: 4, nm: "r·t", out: "|0,2⟩", same: true }];
  const amps = () => { const t = CX(Math.sqrt(1 - S.R)), r = CX(0, Math.sqrt(S.R)); return { t, r, w: [cmul(t, r), cmul(t, t), cmul(r, r), cmul(r, t)] }; };
  const f = fig("cvS", w => (w >= 640 ? 490 : 880), (ctx, w, h, c) => {
    const wide = w >= 640, st = S.st, id = S.kind === "id", R = S.R, T = 1 - R, A = amps();
    const ty = 40, topH = (wide ? 190 : 380) + ty;
    const TITLE = {
      1: tr("1 · 입력: 입구마다 photon 하나", "1 · Input: one photon in each input"),
      2: tr("2 · photon마다 갈라진다: 출구 3과 4로, amplitude t와 r", "2 · Each photon splits: to outputs 3 and 4 with amplitudes t and r"),
      3: tr("3 · 곱의 항 넷 = pair가 갈 수 있는 길 넷", "3 · Four terms of the product = four ways for the pair"),
      4: id ? tr("4 · 같은 상태 |1,1⟩로 끝나는 두 길 (빨강): amplitude를 더한다", "4 · Two ways end in the same |1,1⟩ (red): add the amplitudes")
            : tr("4 · 구별되는 photon: 네 길이 모두 다른 상태, 더하지 않는다", "4 · Distinguishable photons: four different final states, nothing adds"),
      5: id ? tr("5 · 확률: coincidence 0, 같은 출구는 두 배 (bunching)", "5 · Probabilities: no coincidences, same output twice as often (bunching)")
            : tr("5 · 확률: 구별되는 photon", "5 · Probabilities: distinguishable photons") };
    fitTxt(ctx, TITLE[st], 6, 15, w - 12, { color: c.ink, size: 12.5, w: "700" });
    if (st >= 2) fitTxt(ctx, tr("실선 = photon 1 (입구 1), 점선 = photon 2 (입구 2) · 초록 = t (투과), 보라 = r (반사)", "solid = photon 1 (input 1), dashed = photon 2 (input 2) · green = t (transmit), violet = r (reflect)"), 6, 32, w - 12, { color: c.muted, size: 10.5 });
    /* (가) 위: beam splitter 그림 / (a) top: beam-splitter sketches */
    if (st <= 2) {
      const cx = w / 2, cy = ty + (topH - ty) / 2 + 4, s = Math.min(86, (topH - ty) * 0.42);
      bsSketch(ctx, c, cx, cy, s);
      dot(ctx, cx - s * 0.62, cy, 7, c.ink); dot(ctx, cx, cy + s * 0.62, 7, null, c.muted);
      txt(ctx, "photon 1", cx - s * 0.62, cy - 13, { color: c.ink, size: 11, align: "center", w: "600" });
      txt(ctx, "photon 2", cx + 12, cy + s * 0.62 + 4, { color: c.muted, size: 11, w: "600" });
      if (st === 2) {
        bsPath(ctx, cx, cy, s, 1, 3, c.ok, -3); bsPath(ctx, cx, cy, s, 1, 4, c.vio, -3);
        bsPath(ctx, cx, cy, s, 2, 4, c.ok, 3, [5, 3]); bsPath(ctx, cx, cy, s, 2, 3, c.vio, 3, [5, 3]);
        txt(ctx, `t = ${cstr(A.t)}`, cx + s * 0.55, cy - 9, { color: c.ok, size: 11, mono: true, w: "600" });
        txt(ctx, `r = ${cstr(A.r)}`, cx - 10, cy - s * 0.6, { color: c.vio, size: 11, mono: true, w: "600", align: "right" });
        txt(ctx, `r = ${cstr(A.r)}`, cx + s * 0.55, cy + 17, { color: c.vio, size: 11, mono: true });
        txt(ctx, `t = ${cstr(A.t)}`, cx + 10, cy - s * 0.6, { color: c.ok, size: 11, mono: true });
      }
    } else {
      const cw = wide ? w / 4 : w / 2, chh = wide ? topH - ty : (topH - ty) / 2;
      WAYS.forEach((wy, k) => {
        const col0 = wide ? k : k % 2, row = wide ? 0 : Math.floor(k / 2), x0 = col0 * cw, y0 = ty + row * chh;
        const s = Math.min(cw * 0.26, chh * 0.24), cx = x0 + cw / 2, cy = y0 + chh * 0.4;
        const tint = wy.same ? c.sig : c.fa;
        if (st >= 4 && !wy.same && id) { ctx.save(); ctx.globalAlpha = 0.08; ctx.fillStyle = c.fa; ctx.fillRect(x0 + 4, y0 + 2, cw - 8, chh - 20); ctx.restore(); }
        bsSketch(ctx, c, cx, cy, s);
        bsPath(ctx, cx, cy, s, 1, wy.a, legCol(c, 1, wy.a), -3); bsPath(ctx, cx, cy, s, 2, wy.b, legCol(c, 2, wy.b), 3, [5, 3]);
        const am = A.w[k], yl = y0 + chh * 0.4 + s + 30;
        txt(ctx, `${wy.nm} = ${cstr(am)}`, cx, yl, { color: c.ink, size: 11.5, align: "center", mono: true, w: "600" });
        let lab = `→ ${wy.out}`;
        if (st >= 4 && wy.same && id) lab += " ×√2";
        if (st >= 4 && !id && !wy.same) lab = k === 1 ? tr("→ |1,1⟩, 1은 3으로", "→ |1,1⟩, 1 in 3") : tr("→ |1,1⟩, 1은 4로", "→ |1,1⟩, 1 in 4");
        txt(ctx, lab, cx, yl + 16, { color: tint, size: 11.5, align: "center", mono: true, w: "700" });
      });
    }
    /* (나) 아래: 식 (왼쪽)과 작은 그림 (오른쪽) / (b) bottom: algebra (left) and a small plot (right) */
    const y0 = topH + 14, aw = wide ? w * 0.58 : w - 8, ax = 6;
    const bx = wide ? { x: w * 0.6 + 6, y: y0, w: w * 0.4 - 12, h: h - y0 - 4 } : { x: 6, y: h - 214, w: w - 12, h: 210 };
    const L = [];
    L.push([["|1,1⟩ = a₁† a₂† |0⟩", c.ink]]);
    if (st >= 2) L.push([["a₁† → ", c.ink], ["t", c.ok], [" a₃† + ", c.ink], ["r", c.vio], [" a₄†,  ", c.ink], ["a₂† → ", c.muted], ["r", c.vio], [" a₃† + ", c.muted], ["t", c.ok], [" a₄†", c.muted]]);
    if (st >= 3) L.push([["a₁†a₂† → ", c.ink], ["t r (a₃†)²", c.sig], [" + ", c.ink], ["t t a₃†a₄† + r r a₄†a₃†", c.fa], [" + ", c.ink], ["r t (a₄†)²", c.sig]]);
    if (st >= 4) L.push(id ? [["= ", c.ink], ["√2 t r (|2,0⟩ + |0,2⟩)", c.sig], [" + ", c.ink], ["(t² + r²) |1,1⟩", c.fa]]
                           : [[tr("구별되면: 네 항이 서로 다른 상태 (더하지 않음)", "distinguishable: four terms, four different states (no adding)"), c.ink]]);
    if (st >= 4 && id) L.push([[`√2 t r = ${cstr(cmul(CX(Math.SQRT2), cmul(A.t, A.r)))},  `, c.sig], [`t² + r² = T − R = ${mn(T - R, 3)}`, c.fa]]);
    if (st >= 5) L.push(id ? [[`P(2,0) = P(0,2) = 2RT = ${(2 * R * T).toFixed(3)},  `, c.sig], [`P(1,1) = (T − R)² = ${((T - R) ** 2).toFixed(3)}`, c.fa]]
                           : [[`P(2,0) = P(0,2) = RT = ${(R * T).toFixed(3)},  `, c.sig], [`P(1,1) = T² + R² = ${(T * T + R * R).toFixed(3)}`, c.fa]]);
    txt(ctx, tr(`계산 (${st}단계까지)`, `algebra (up to step ${st})`), ax, y0 + 2, { color: c.muted, size: 10.5 });
    let yy = y0 + 24;
    L.forEach((segs, i) => { yy += 20 * runs(ctx, segs, ax, yy, aw, 18, { size: 12, mono: true, w: i === L.length - 1 ? "700" : "400", indent: 14 }) + 4; });
    /* 오른쪽 작은 그림 / the small plot on the right */
    const b = bx;
    if (st === 1) { /* 1단계: 계산은 아직 입력뿐 / step 1: the algebra is only the input so far */
      wrapTxt(ctx, tr("다음 단계: photon마다 출구 3과 4로 갈라진다 (2단계)", "next: each photon splits to outputs 3 and 4 (step 2)"), b.x + 4, b.y + 12, b.w - 8, 14, { color: c.muted, size: 10.5 });
    } else if (st <= 3) { /* t와 r을 complex plane의 화살표로 / t and r as arrows in the complex plane */
      const ox = b.x + b.w * 0.3, oy = b.y + b.h * 0.7, sc = Math.min(b.w * 0.55, b.h * 0.55);
      line(ctx, [[b.x + 8, oy], [b.x + b.w - 8, oy]], c.line, 1); line(ctx, [[ox, b.y + 18], [ox, b.y + b.h - 8]], c.line, 1);
      txt(ctx, "Re", b.x + b.w - 8, oy + 14, { color: c.muted, size: 10.5, align: "right" }); txt(ctx, "Im", ox + 5, b.y + 26, { color: c.muted, size: 10.5 });
      arrow(ctx, ox, oy, ox + sc * Math.sqrt(T), oy, c.ok, 2.6); arrow(ctx, ox, oy, ox, oy - sc * Math.sqrt(R), c.vio, 2.6);
      txt(ctx, "t = √T", ox + sc * Math.sqrt(T) / 2, oy + 16, { color: c.ok, size: 11, align: "center", mono: true, w: "600" });
      txt(ctx, "r = i√R", ox + 6, oy - sc * Math.sqrt(R) / 2, { color: c.vio, size: 11, mono: true, w: "600" });
      wrapTxt(ctx, tr("r은 t보다 90° 앞선다 (3절에서 그 까닭)", "r is 90° ahead of t (why: §3)"), b.x + 4, b.y + 12, b.w - 8, 14, { color: c.muted, size: 10.5 });
    } else if (st === 4 && id) { /* t² + r²: 두 번 90° = 180° / t² + r²: two 90° turns = 180° */
      const ox = b.x + b.w * 0.5, oy = b.y + b.h * 0.55, sc = b.w * 0.44;
      line(ctx, [[b.x + 8, oy], [b.x + b.w - 8, oy]], c.line, 1); line(ctx, [[ox, oy - 4], [ox, oy + 4]], c.muted, 1);
      txt(ctx, "0", ox, oy - 26, { color: c.muted, size: 10, align: "center", mono: true });
      arrow(ctx, ox, oy - 10, ox + sc * T, oy - 10, c.ok, 3); txt(ctx, `t·t = +T = ${T.toFixed(2)}`, ox + 6, oy - 16, { color: c.ok, size: 11, mono: true, w: "600" });
      if (R > 0.005) arrow(ctx, ox + sc * T, oy + 10, ox + sc * (T - R), oy + 10, c.vio, 3);
      txt(ctx, `r·r = −R = −${R.toFixed(2)}`, ox + sc * T, oy + 30, { color: c.vio, size: 11, mono: true, w: "600", align: "right" });
      dot(ctx, ox + sc * (T - R), oy + 10, 5, c.fa, c.ink);
      txt(ctx, `t² + r² = ${mn(T - R, 2)}`, b.x + 4, oy + 52, { color: c.fa, size: 12, mono: true, w: "700" });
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
    4: id => id ? tr("4단계 · 같은 photon: t·t와 r·r은 같은 최종 상태 |1,1⟩이라 amplitude가 더해진다: t² + r² = T − R. 같은 출구의 두 항에는 √2가 붙는다: (a†)²|0⟩ = a†|1⟩ = √2|2⟩.",
                        "Step 4 · Identical photons: t·t and r·r end in the same state |1,1⟩, so their amplitudes add: t² + r² = T − R. The two same-output terms get √2: (a†)²|0⟩ = a†|1⟩ = √2|2⟩.")
                : tr("4단계 · 구별되는 photon (예: 한쪽이 늦게 온다): 네 길은 모두 다른 최종 상태라 더할 것이 없다. 길마다 자기 확률 |amplitude|²를 가진다.",
                     "Step 4 · Distinguishable photons (say one arrives later): the four ways end in four different states, so nothing adds. Each way keeps its own probability |amplitude|²."),
    5: id => id ? tr("5단계 · 확률. 같은 photon: P(2,0) = P(0,2) = 2RT, P(1,1) = (T − R)². 점선 막대 (구별되는 photon)와 비교: coincidence에서 잃은 2RT만큼 같은 출구가 두 배가 된다 (bunching).",
                        "Step 5 · Probabilities. Identical photons: P(2,0) = P(0,2) = 2RT, P(1,1) = (T − R)². Compare the dashed bars (distinguishable): the 2RT lost from the coincidences doubles the same-output events (bunching).")
                : tr("5단계 · 확률. 구별되는 photon: P(2,0) = P(0,2) = RT, P(1,1) = T² + R². 점선 = 같은 photon.",
                     "Step 5 · Probabilities. Distinguishable photons: P(2,0) = P(0,2) = RT, P(1,1) = T² + R². Dashed = identical photons.")
  };
  function upd() {
    const A = amps(), R = S.R, T = 1 - R;
    const head = S.st === 2 ? STEP[2](cstr(A.t), cstr(A.r)) : S.st >= 4 ? STEP[S.st](S.kind === "id") : STEP[S.st]();
    $("rS").textContent = head + `\nR = ${R.toFixed(2)}, T = ${T.toFixed(2)}: ${tr("같은 photon", "identical")} P(2,0) = P(0,2) = ${(2 * R * T).toFixed(3)}, P(1,1) = ${((T - R) ** 2).toFixed(3)} · ${tr("구별", "distinguishable")} ${(R * T).toFixed(3)}, ${(T * T + R * R).toFixed(3)}`;
    /* photon 종류 button은 그것을 쓰는 4–5단계에만 / the photon-kind buttons only in steps 4–5, which use them */
    $("gSkind").style.display = S.st >= 4 ? "" : "none";
    paint(f);
  }
  bindSeg("gSstep", v => { S.st = +v; upd(); });
  bindSeg("gSkind", v => { S.kind = v; upd(); });
  bindRange("iSr", "oSr", v => v.toFixed(2), v => { S.R = v; upd(); });
  S.R = +$("iSr").value; upd();
})();

/* ───────────── 3절: coupled mode 두 개, φ를 바꾸며 / §3 two coupled modes, sweeping φ ─────────────
   번호 badge = 글의 1–5: ① coupling 길이 ∝ φ, ② t와 r은 늘 90°, ③ photon 하나의 T, R, ④ photon 둘의 cos²2φ, ⑤ T = R인 45°에서 P(1,1) = 0
   Badges = text items 1–5: ① coupling length ∝ φ, ② t and r always 90° apart, ③ one photon's T, R, ④ two photons' cos²2φ, ⑤ P(1,1) = 0 at 45° where T = R */
(function () {
  const S = { f: 22.5 };
  const D2R = Math.PI / 180;
  const f = fig("cvK", w => (w >= 640 ? 500 : 740), (ctx, w, h, c) => {
    const wide = w >= 640, ph = S.f * D2R, T = Math.cos(ph) ** 2, R = 1 - T, P11 = Math.cos(2 * ph) ** 2, P20 = 0.5 * Math.sin(2 * ph) ** 2;
    /* (가) coupler: coupling 구간의 길이가 φ에 비례한다. 색의 진하기 = photon 하나를 guide 1에 넣었을 때 그 guide에서 찾을 확률
       (a) the coupler: the coupling length is proportional to φ; colour strength = probability of finding one photon (sent into guide 1) in that guide */
    const cH = 172, bend = wide ? 46 : 26, xin = wide ? 66 : 50, xa = xin + bend, xr = w - (wide ? 170 : 116), Lmax = Math.max(40, xr - bend - xa), xe = xa + Lmax * S.f / 180;
    const ym = 86, yo1 = 48, yo2 = 124, yi1 = ym - 8, yi2 = ym + 8;
    const guide = (yo, yi) => { const p = [];
      p.push([0, yo, 0]); p.push([xa - bend, yo, 0]);
      for (let i = 1; i <= 12; i++) { const u = i / 12, s = (1 - Math.cos(Math.PI * u)) / 2; p.push([xa - bend + bend * u, yo + (yi - yo) * s, 0]); }
      for (let i = 1; i <= 60; i++) { const u = i / 60; p.push([xa + (xe - xa) * u, yi, S.f * u]); }
      for (let i = 1; i <= 12; i++) { const u = i / 12, s = (1 - Math.cos(Math.PI * u)) / 2; p.push([xe + bend * u, yi + (yo - yi) * s, S.f]); }
      p.push([Math.max(xr, xe + bend), yo, S.f]); return p; };
    [[yo1, yi1, deg => Math.cos(deg * D2R) ** 2, c.ok], [yo2, yi2, deg => Math.sin(deg * D2R) ** 2, c.vio]].forEach(([yo, yi, pw, col]) => {
      const p = guide(yo, yi);
      ctx.save(); ctx.lineCap = "round"; line(ctx, p.map(q => [q[0], q[1]]), c.line, 11); ctx.restore();
      for (let i = 1; i < p.length; i++) { ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, pw(p[i][2]))); line(ctx, [[p[i - 1][0], p[i - 1][1]], [p[i][0], p[i][1]]], col, 7); ctx.restore(); }
    });
    ctx.save(); ctx.fillStyle = c.muted; ctx.globalAlpha = 0.08; ctx.fillRect(xa, ym - 22, Math.max(1, xe - xa), 44); ctx.restore();
    line(ctx, [[xa, ym - 26], [xa, ym + 26]], c.muted, 1, [3, 3]); line(ctx, [[xe, ym - 26], [xe, ym + 26]], c.muted, 1.4, [3, 3]);
    /* ① coupling 길이 (위쪽 띠) / ① the coupling length (band at the top) */
    if (xe - xa > 3) { line(ctx, [[xa, 28], [xe, 28]], c.ink, 1.2); line(ctx, [[xa, 23], [xa, 33]], c.ink, 1.2); line(ctx, [[xe, 23], [xe, 33]], c.ink, 1.2); }
    const lab = wide ? tr(`coupling 길이 ∝ φ = ${S.f.toFixed(1)}°`, `coupling length ∝ φ = ${S.f.toFixed(1)}°`) : `φ = ${S.f.toFixed(1)}°`;
    const lw = txtW(ctx, lab, { size: 11, w: "600" }), lx = Math.max(xin + lw / 2 + 24, Math.min((xa + xe) / 2, xr - lw / 2));
    txt(ctx, lab, lx, 17, { color: c.ink, size: 11, align: "center", w: "600" });
    badge(ctx, lx - lw / 2 - 13, 13, 1, c);
    /* 좁은 화면에서는 guide 이름을 오른쪽 끝에 (길이 표시와 겹치지 않게) / on narrow screens the guide names go to the right end (clear of the length mark) */
    const gx = wide ? 0 : Math.max(xr, xe + bend), ga = wide ? "left" : "right";
    txt(ctx, tr("guide 1 (제자리 = t)", "guide 1 (stays = t)"), gx, yo1 - 10, { color: c.ok, size: 11, w: "600", align: ga });
    txt(ctx, tr("guide 2 (건너감 = r)", "guide 2 (crosses = r)"), gx, yo2 + 20, { color: c.vio, size: 11, w: "600", align: ga });
    /* ② 출구 amplitude를 한 complex plane에: t = cos φ는 실수 축, r = i sin φ는 위 (늘 90° 차이, 3장 7절과 같은 부호)
       ② The output amplitudes in one complex plane: t = cos φ on the real axis, r = i sin φ pointing up (always 90° apart, the sign of chapter 3 §7) */
    const sc = wide ? 54 : 36, pcx = xr + (wide ? 96 : 60), pcy = ym;
    line(ctx, [[pcx - sc - 6, pcy], [pcx + sc + 6, pcy]], c.line, 1); line(ctx, [[pcx, pcy - sc - 6], [pcx, pcy + sc + 6]], c.line, 1);
    txt(ctx, "Re", pcx + sc + 8, pcy + 4, { color: c.muted, size: 10 }); txt(ctx, "Im", pcx + 4, pcy - sc - 6, { color: c.muted, size: 10 });
    const ct = Math.cos(ph), sn = Math.sin(ph);
    if (Math.abs(ct) > 0.02) arrow(ctx, pcx, pcy, pcx + sc * ct, pcy, c.ok, 2.6);
    if (sn > 0.02) arrow(ctx, pcx, pcy, pcx, pcy - sc * sn, c.vio, 2.6);
    if (Math.abs(ct) > 0.25 && sn > 0.25) {
      ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(pcx, pcy, 13, ct > 0 ? -Math.PI / 2 : Math.PI, ct > 0 ? 0 : -Math.PI / 2); ctx.stroke(); ctx.restore();
      txt(ctx, "90°", pcx + (ct > 0 ? 15 : -15), pcy - 15, { color: c.ink, size: 10.5, w: "700", align: ct > 0 ? "left" : "right" });
    }
    badge(ctx, pcx - sc + 4, pcy - sc + 10, 2, c);
    txt(ctx, `t = ${mn(ct, 3)}`, pcx + sc * ct / 2, pcy + 17, { color: c.ok, size: 11, mono: true, w: "600", align: "center" });
    txt(ctx, `r = ${sn.toFixed(3)}i`, pcx + (ct >= 0 ? -6 : 6), pcy - Math.max(8, sc * sn / 2) + 4, { color: c.vio, size: 11, mono: true, w: "600", align: ct >= 0 ? "right" : "left" });
    fitTxt(ctx, tr("색의 진하기 = photon 하나 (guide 1로 넣음)를 그 guide에서 찾을 확률 · 오른쪽 = 출구 amplitude", "colour strength = probability of finding one photon (sent into guide 1) in that guide · right: output amplitudes"), 4, cH - 2, w - 8, { color: c.muted, size: 10.5 });
    /* (나) φ에 따른 곡선 / (b) curves versus φ */
    const y0 = cH + 16, gw = wide ? w * 0.6 : w, gh = wide ? h - y0 : 302;
    const box = { l: 44, t: y0 + 66, w: gw - 58, h: gh - 66 - 42 };
    const { X, Y } = axes(ctx, c, box, [0, 180], [0, 1.05], { xt: [0, 45, 90, 135, 180].map(v => [v, v + "°"]), yt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), xlabel: tr("coupling 각 φ", "coupling angle φ") });
    badge(ctx, 12, y0 + 6, 3, c);
    fitTxt(ctx, tr("photon 하나: 초록 T = cos²φ, 보라 R = sin²φ", "one photon: green T = cos²φ, violet R = sin²φ"), 25, y0 + 10, gw - 30, { color: c.ink, size: 11 });
    badge(ctx, 12, y0 + 26, 4, c);
    fitTxt(ctx, tr("photon 둘: 빨강 P(1,1) = cos²2φ (두 배 빠르다), 파란 점선 P(2,0) = P(0,2) = ½ sin²2φ", "two photons: red P(1,1) = cos²2φ (twice as fast), blue dashed P(2,0) = P(0,2) = ½ sin²2φ"), 25, y0 + 30, gw - 30, { color: c.ink, size: 11 });
    const curve = (fn, col, wd, dash) => { const p = []; for (let i = 0; i <= 360; i++) { const d = i / 2; p.push([X(d), Y(fn(d * D2R))]); } line(ctx, p, col, wd, dash); };
    /* ⑤ T = R인 곳 (45°, 135°)에서 빨간 곡선이 0 / ⑤ the red curve is 0 where T = R (45°, 135°) */
    [45, 135].forEach(d => line(ctx, [[X(d), box.t + 16], [X(d), Y(0)]], c.fa, 1, [2, 3]));
    curve(x => Math.cos(x) ** 2, c.ok, 1.8); curve(x => Math.sin(x) ** 2, c.vio, 1.8); curve(x => 0.5 * Math.sin(2 * x) ** 2, c.sig, 1.8, [6, 4]); curve(x => Math.cos(2 * x) ** 2, c.fa, 2.6);
    [45, 135].forEach(d => { dot(ctx, X(d), Y(0), 5, c.fa, c.ink); dot(ctx, X(d), Y(0.5), 3.5, c.ink); });
    badge(ctx, X(45), box.t + 8, 5, c);
    badge(ctx, 12, y0 + 46, 5, c);
    fitTxt(ctx, tr("빨간 점선: T = R = ½ (50:50)인 45°, 135° → P(1,1) = 0", "red dotted: T = R = ½ (50:50) at 45°, 135° → P(1,1) = 0"), 25, y0 + 50, gw - 30, { color: c.fa, size: 11, w: "600" });
    line(ctx, [[X(S.f), box.t], [X(S.f), box.t + box.h]], c.ink, 1.2, [3, 3]);
    [[T, c.ok], [R, c.vio], [P11, c.fa], [P20, c.sig]].forEach(([v, col]) => dot(ctx, X(S.f), Y(v), 4.5, col, c.ink));
    /* (다) 막대 / (c) bars */
    const bb = wide ? { x: w * 0.62, y: y0, w: w * 0.38 - 4, h: h - y0 } : { x: 0, y: y0 + gh + 6, w, h: h - y0 - gh - 6 };
    const bxx = { l: bb.x + 34, t: bb.y + 40, w: bb.w - 42, h: bb.h - 82 };
    const g = axes(ctx, c, bxx, [0, 5.6], [0, 1.05], { xt: [], yt: [0, 0.5, 1].map(v => [v, v.toFixed(1)]) });
    const bars = [[0, "T", T, c.ok], [1, "R", R, c.vio], [2.6, "(2,0)", P20, c.sig], [3.6, "(1,1)", P11, c.fa], [4.6, "(0,2)", P20, c.sig]];
    bars.forEach(([x, nm, v, col]) => { ctx.fillStyle = col; ctx.fillRect(g.X(x + 0.15), g.Y(v), g.X(0.7) - g.X(0), g.Y(0) - g.Y(v));
      txt(ctx, v.toFixed(3), g.X(x + 0.5), g.Y(v) - 5, { color: c.ink, size: 10.5, align: "center", mono: true });
      txt(ctx, nm, g.X(x + 0.5), g.Y(0) + 15, { color: c.ink, size: 11, align: "center", mono: true, w: "700" }); });
    txt(ctx, tr("photon 하나 |1,0⟩", "one photon |1,0⟩"), g.X(1), g.Y(0) + 31, { color: c.muted, size: 10.5, align: "center" });
    txt(ctx, tr("photon 둘 |1,1⟩", "two photons |1,1⟩"), g.X(4.1), g.Y(0) + 31, { color: c.muted, size: 10.5, align: "center" });
    wrapTxt(ctx, tr(`φ = ${S.f.toFixed(1)}°에서의 확률`, `probabilities at φ = ${S.f.toFixed(1)}°`), bb.x + 4, bb.y + 10, bb.w - 8, 14, { color: c.muted, size: 10.5 });
  });
  function upd(repaint = true) {
    const ph = S.f * D2R, ta = Math.cos(ph), rs = Math.sin(ph), T = ta * ta, R = rs * rs, P11 = Math.cos(2 * ph) ** 2, P20 = 0.5 * Math.sin(2 * ph) ** 2;
    const note = Math.abs(S.f - 45) < 0.3 || Math.abs(S.f - 135) < 0.3 ? tr("\n50:50 coupler: 두 photon이 늘 같은 guide로 나간다. coincidence 없음.", "\n50:50 coupler: the two photons always leave in the same guide. No coincidences.")
      : Math.abs(S.f - 90) < 0.3 ? tr("\n완전한 교환 (T = 0): 두 photon이 모두 guide를 바꿔 다시 하나씩. P(1,1) = 1.", "\nFull swap (T = 0): both photons change guide and leave one per guide again. P(1,1) = 1.") : "";
    $("rK").textContent = `φ = ${S.f.toFixed(1)}°: t = cos φ = ${mn(ta, 3)}, r = i sin φ = ${rs.toFixed(3)}i → T = ${T.toFixed(3)}, R = ${R.toFixed(3)}\n` +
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

/* ───────────── 4절: delay에 따른 dip / §4 the dip versus delay ─────────────
   번호 badge = 글의 1–4: ① spectrum과 pair (±ν), ② delay δτ, ③ dip 폭 = 0.441/Δν, ④ 겹치나 떨어졌나
   Badges = text items 1–4: ① the spectrum and the pair (±ν), ② the delay δτ, ③ dip width = 0.441/Δν, ④ overlapping or apart */
(function () {
  const S = { bw: 20, V: 1, d: 60 };
  const f = fig("cv2", w => (w >= 640 ? 384 : 574), (ctx, w, h, c) => {
    const wide = w >= 640, fw = 0.441 / dnuOf(S.bw) * 1e15, dnu = dnuOf(S.bw) / 1e12;
    const box = { l: 50, t: 40, w: (wide ? w * 0.64 : w) - 62, h: 170 };
    const { X, Y } = axes(ctx, c, box, [-200, 200], [0, 1.1], { xt: [-200, -100, 0, 100, 200].map(v => [v, v + ""]), yt: [0, 0.5, 1], xlabel: "delay δτ (fs)", ylabel: "C / C_far" });
    fitTxt(ctx, tr("coincidence와 delay: dip (빨강)", "Coincidences versus delay: the dip (red)"), box.l, 14, box.w, { color: c.ink, size: 12.5, w: "700" });
    line(ctx, [[box.l, Y(0.5)], [box.l + box.w, Y(0.5)]], c.miss, 1, [5, 4]); bgTxt(ctx, tr("classical 한계 50%", "classical limit 50%"), box.l + 4, Y(0.5) - 5, { color: c.miss, size: 10.5 }, c.bg);
    clipBox(ctx, box);
    const pts = []; for (let i = 0; i <= 400; i++) { const t = -200 + i; pts.push([X(t), Y(1 - S.V * dipShape(t, S.bw))]); }
    line(ctx, pts, c.fa, 2.4);
    ctx.restore();
    /* ③ 반 깊이의 폭 / ③ the width at half depth */
    if (S.V > 0.08) {
      const yh = Y(1 - S.V / 2), xa = Math.max(box.l, X(-fw / 2)), xb = Math.min(box.l + box.w, X(fw / 2));
      hbracket(ctx, xa, xb, yh, c.sig);
      const lab = `FWHM = 0.441/Δν = ${fw.toFixed(0)} fs`, lw = txtW(ctx, lab, { size: 11, w: "700" });
      const yl = S.V > 0.55 ? yh + 17 : yh - 9;
      badge(ctx, xb + 16, yl - 4, 3, c); bgTxt(ctx, lab, xb + 28, yl, { color: c.sig, size: 11, w: "700" }, c.bg);
    }
    const cNow = 1 - S.V * dipShape(S.d, S.bw);
    line(ctx, [[X(S.d), box.t], [X(S.d), box.t + box.h]], c.ink, 1, [3, 3]); dot(ctx, X(S.d), Y(cNow), 6, c.fa, c.ink);
    /* 두 wave packet: photon 1 (검정)은 0에, photon 2 (회색)는 δτ에 / the two wave packets: photon 1 (black) at 0, photon 2 (grey) at δτ */
    const y1 = box.t + box.h + 72, y2 = y1 + 34, tau = 0.441 / dnuOf(S.bw) * 1e15 * 0.9;
    [[0, c.ink, "photon 1", y1], [S.d, c.muted, tr("photon 2 (δτ 늦게)", "photon 2 (δτ later)"), y2]].forEach(([t0, col, nm, yb]) => {
      const pp = []; for (let i = 0; i <= 400; i++) { const t = -200 + i; pp.push([X(t), yb - 24 * Math.exp(-(((t - t0) / tau) ** 2)) * Math.abs(Math.cos((t - t0) * 0.45))]); }
      const right = t0 < -40; line(ctx, pp, col, 1.6); bgTxt(ctx, nm, right ? box.l + box.w - 2 : box.l + 2, yb - 5, { color: col, size: 11, w: "600", align: right ? "right" : "left" }, c.bg); });
    /* ② δτ 화살 / ② the δτ arrow */
    const ya = y2 + 12;
    if (Math.abs(S.d) > 4) { line(ctx, [[X(0), y1 - 26], [X(0), ya + 4]], c.line, 1, [2, 2]); arrow(ctx, X(0), ya, X(S.d), ya, c.ink, 1.4); }
    const dl = `δτ = ${mn(S.d, 0)} fs`, xm = Math.max(box.l + 30, Math.min(box.l + box.w - 50, X(S.d / 2)));
    txt(ctx, dl, xm + 6, ya + 15, { color: c.ink, size: 11, w: "700", align: "center" }); badge(ctx, xm - txtW(ctx, dl, { size: 11, w: "700" }) / 2 - 8, ya + 11, 2, c);
    /* ④ 지금 상태 / ④ the present state */
    const apart = Math.abs(S.d) > fw;
    badge(ctx, box.l + 9, ya + 36, 4, c);
    fitTxt(ctx, apart ? tr(`δτ > 폭: "먼저·나중" label이 붙어 구별된다 → C = C_far (C/C_far = ${cNow.toFixed(2)})`, `δτ > width: labelled "first / second", distinguishable → C = C_far (C/C_far = ${cNow.toFixed(2)})`)
                      : tr(`δτ < 폭: 겹친다 → 같은 출구로 함께 나간다 (C/C_far = ${cNow.toFixed(2)})`, `δτ < width: overlapping → they leave together (C/C_far = ${cNow.toFixed(2)})`),
      box.l + 22, ya + 40, (wide ? w * 0.64 : w) - box.l - 26, { color: apart ? c.ink : c.fa, size: 11.5, w: "600" });
    /* ① spectrum S(ν)와 pair / ① the spectrum S(ν) and the pair */
    const P = wide ? { x: w * 0.64 + 18, y: 0, w: w * 0.36 - 22, h: 210 } : { x: 0, y: ya + 58, w, h: h - ya - 58 };
    badge(ctx, P.x + 9, P.y + 11, 1, c);
    fitTxt(ctx, tr("photon spectrum S(ν) (파랑)", "Photon spectrum S(ν) (blue)"), P.x + 22, P.y + 15, P.w - 24, { color: c.ink, size: 12.5, w: "700" });
    const sb = { l: P.x + 14, t: P.y + 40, w: P.w - 24, h: P.h - 40 - 40 };
    const sx = axes(ctx, c, sb, [-20, 20], [0, 1.15], { xt: [-20, -10, 0, 10, 20].map(v => [v, v + ""]), yt: [], xlabel: tr("ν − ν₀ (THz)", "ν − ν₀ (THz)"), grid: false });
    const spts = []; for (let i = 0; i <= 200; i++) { const v = -20 + i / 5; spts.push([sx.X(v), sx.Y(Math.exp(-4 * Math.LN2 * (v / dnu) ** 2))]); }
    ctx.save(); ctx.fillStyle = c.sig; ctx.globalAlpha = 0.1; ctx.beginPath(); ctx.moveTo(sx.X(-20), sx.Y(0)); spts.forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineTo(sx.X(20), sx.Y(0)); ctx.fill(); ctx.restore();
    line(ctx, spts, c.sig, 2);
    const ha = Math.max(sb.l, sx.X(-dnu / 2)), hb = Math.min(sb.l + sb.w, sx.X(dnu / 2));
    hbracket(ctx, ha, hb, sx.Y(0.5), c.sig);
    bgTxt(ctx, `Δν = ${dnu.toFixed(1)} THz`, Math.min(sb.l + sb.w - 78, hb + 6), sx.Y(0.5) + 4, { color: c.sig, size: 11, w: "700" }, c.bg);
    /* pair: ν₀ + ν (검정, photon 1)와 ν₀ − ν (회색, photon 2), 에너지 보존 / the pair: ν₀ + ν (black, photon 1) and ν₀ − ν (grey, photon 2), energy conservation */
    const nv = Math.min(18, dnu * 0.4), yp = sx.Y(Math.exp(-4 * Math.LN2 * (nv / dnu) ** 2));
    dot(ctx, sx.X(nv), yp, 4.5, c.ink); dot(ctx, sx.X(-nv), yp, 4.5, c.muted);
    txt(ctx, "+ν", sx.X(nv) + 8, yp - 4, { color: c.ink, size: 11, w: "700" }); txt(ctx, "−ν", sx.X(-nv) - 8, yp - 4, { color: c.muted, size: 11, w: "700", align: "right" });
    fitTxt(ctx, tr("점 둘 = 한 pair (ν₀ + ν, ν₀ − ν)", "two dots = one pair (ν₀ + ν, ν₀ − ν)"), P.x + 22, P.y + 31, P.w - 24, { color: c.muted, size: 10.5 });
  });
  function upd() {
    const fw = 0.441 / dnuOf(S.bw) * 1e15, c1 = 1 - S.V * dipShape(S.d, S.bw);
    $("r2").textContent = `Δλ = ${S.bw} nm → Δν = ${(dnuOf(S.bw) / 1e12).toFixed(2)} THz → ${tr("dip 폭", "dip FWHM")} 0.441/Δν = ${fw.toFixed(0)} fs = ${(fw * 1e-15 * C0 * 1e6).toFixed(1)} µm ${tr("경로", "of path")}\n` +
      `δτ = ${mn(S.d, 0)} fs: C/C_far = ${c1.toFixed(2)} · ` + (Math.abs(S.d) > fw ? tr("도착 시간으로 구별된다", "distinguishable by arrival time") : tr("겹친다: 같은 출구로 함께 나간다", "overlapping: they leave through the same output"));
    paint(f);
  }
  bindRange("i2b", "o2b", v => v.toFixed(1) + " nm", v => { S.bw = v; upd(); });
  bindRange("i2v", "o2v", v => (v * 100).toFixed(0) + "%", v => { S.V = v; upd(); });
  bindRange("i2d", "o2d", v => mn(v, 0) + " fs", v => { S.d = v; upd(); });
  S.bw = +$("i2b").value; S.V = +$("i2v").value; S.d = +$("i2d").value; upd();
})();

/* ───────────── 5절: classical 빛의 50% 한계 / §5 the classical 50% limit ─────────────
   왼쪽 = 상대 phase α에 따른 I₃, I₄와 곱 I₃I₄ (점 = 지금 뽑은 무작위 α), 오른쪽 = dip 깊이 막대
   번호 badge = 글의 1–4: ① I₃와 I₄는 반대로, ② 곱은 α = 90°, 270°에서만 작다, ③ α 평균 = interference 없을 때의 ½, ④ photon pair는 100%
   Left = I₃, I₄ and the product I₃I₄ versus the relative phase α (dot = the random α just drawn), right = dip-depth bars
   Badges = text items 1–4: ① I₃ and I₄ move oppositely, ② the product is small only at α = 90°, 270°, ③ the α average = ½ of the no-interference value, ④ a photon pair gives 100% */
(function () {
  const S = { r: 1, run: true, a: Math.PI / 2, sum: 0, sum0: 0, n: 0, acc: 0 };
  const rng = makeRng(909);
  const I3 = a => (1 + S.r) / 2 + Math.sqrt(S.r) * Math.sin(a), I4 = a => (1 + S.r) / 2 - Math.sqrt(S.r) * Math.sin(a);
  function sample() { const a = rng.u() * 2 * Math.PI; S.a = a; S.sum += I3(a) * I4(a); S.sum0 += ((1 + S.r) / 2) ** 2; S.n++; }
  function reset() { S.sum = S.sum0 = S.n = 0; for (let k = 0; k < 40; k++) sample(); }
  function step(dt) { if (!S.run) return; S.acc += dt; while (S.acc > 0.15) { S.acc -= 0.15; sample(); } }
  const f = fig("cv3", w => (w >= 700 ? 340 : 680), (ctx, w, h, c) => {
    const wide = w >= 700;
    const L = wide ? { x: 0, y: 0, w: w * 0.62, h } : { x: 0, y: 0, w, h: 380 }, P = wide ? { x: w * 0.62 + 18, y: 0, w: w * 0.38 - 18, h } : { x: 0, y: 392, w, h: h - 392 };
    const r = S.r, top = (1 + r) / 2 + Math.sqrt(r), p0 = ((1 + r) / 2) ** 2, avg = p0 - r / 2, D = d => d * Math.PI / 180;
    const ad = ((S.a * 180 / Math.PI) % 360 + 360) % 360, xt = [0, 90, 180, 270, 360];
    fitTxt(ctx, tr("두 classical beam: 상대 phase α에 따른 출력", "Two classical beams: outputs versus the relative phase α"), L.x + 4, L.y + 14, L.w - 8, { color: c.ink, size: 12.5, w: "700" });
    const cur = (X, Y, fn, col, wd, dash) => { const p = []; for (let i = 0; i <= 180; i++) { const d = i * 2; p.push([X(d), Y(fn(D(d)))]); } line(ctx, p, col, wd, dash); };
    /* 위 칸: 두 출구의 세기 / top plot: the two output intensities */
    const b1 = { l: L.x + 46, t: L.y + 44, w: L.w - 62, h: (L.h - 44 - 44) * 0.4 };
    const g1 = axes(ctx, c, b1, [0, 360], [0, top * 1.18], { xt: xt.map(v => [v, ""]), yt: [[0, "0"]], ylabel: tr("세기", "intensity") });
    cur(g1.X, g1.Y, I3, c.ink, 1.8); cur(g1.X, g1.Y, I4, c.muted, 1.8, [5, 3]);
    txt(ctx, "I₃", g1.X(90), g1.Y(top) - 5, { color: c.ink, size: 12, w: "700", align: "center" });
    txt(ctx, "I₄", g1.X(270), g1.Y(top) - 5, { color: c.muted, size: 12, w: "700", align: "center" });
    badge(ctx, g1.X(90) - 20, g1.Y(top) - 9, 1, c);
    line(ctx, [[g1.X(ad), b1.t], [g1.X(ad), b1.t + b1.h]], c.line, 1, [2, 3]);
    dot(ctx, g1.X(ad), g1.Y(I3(S.a)), 4, c.ink); dot(ctx, g1.X(ad), g1.Y(I4(S.a)), 4, c.bg, c.muted);
    /* 아래 칸: 곱 I₃I₄ (coincidence), 그 α 평균, interference 없을 때 / bottom plot: the product I₃I₄ (coincidences), its α average, no interference */
    const b2 = { l: b1.l, t: b1.t + b1.h + 30, w: b1.w, h: L.y + L.h - 44 - (b1.t + b1.h + 30) };
    const g2 = axes(ctx, c, b2, [0, 360], [0, p0 * 1.3], { xt: xt.map(v => [v, v + "°"]), yt: [[0, "0"]], xlabel: tr("상대 phase α (무작위로 흐른다)", "relative phase α (drifts at random)"), ylabel: "I₃·I₄" });
    line(ctx, [[b2.l, g2.Y(p0)], [b2.l + b2.w, g2.Y(p0)]], c.muted, 1, [2, 3]);
    line(ctx, [[b2.l, g2.Y(avg)], [b2.l + b2.w, g2.Y(avg)]], c.miss, 1.6, [6, 4]);
    cur(g2.X, g2.Y, a => I3(a) * I4(a), c.fa, 2.6);
    txt(ctx, "I₃·I₄", g2.X(180), g2.Y(p0) - 6, { color: c.fa, size: 12, w: "700", align: "center" });
    badge(ctx, g2.X(90), g2.Y(I3(D(90)) * I4(D(90))) - 14, 2, c);
    bgTxt(ctx, tr("interference 없음 (I₁ + I₂)²/4", "no interference (I₁ + I₂)²/4"), g2.X(90) + 14, g2.Y(p0) + 14, { color: c.muted, size: 10.5 }, c.bg);
    const al = tr(`α 평균 = ${(avg / p0).toFixed(2)} × (interference 없음)`, `α average = ${(avg / p0).toFixed(2)} × (no interference)`);
    const aw = txtW(ctx, al, { size: 10.5, w: "600" }), axx = Math.min(b2.l + b2.w - aw - 4, g2.X(270) - aw / 2);
    bgTxt(ctx, al, axx, g2.Y(avg) + 15, { color: c.miss, size: 10.5, w: "600" }, c.bg);
    badge(ctx, axx - 13, g2.Y(avg) + 11, 3, c);
    line(ctx, [[g2.X(ad), b2.t], [g2.X(ad), b2.t + b2.h]], c.line, 1, [2, 3]);
    dot(ctx, g2.X(ad), g2.Y(I3(S.a) * I4(S.a)), 5.5, c.fa, c.ink);
    /* 막대 / bars */
    fitTxt(ctx, tr("dip 깊이 V", "Dip depth V"), P.x + 4, P.y + 14, P.w - 8, { color: c.ink, size: 12.5, w: "700" });
    fitTxt(ctx, tr("주황 점선 = classical 한계 50%", "orange dashed = classical limit 50%"), P.x + 4, P.y + 30, P.w - 8, { color: c.miss, size: 10.5 });
    const bb = { l: P.x + 40, t: P.y + 46, w: P.w - 48, h: P.h - 46 - 46 };
    const g = axes(ctx, c, bb, [0, 3], [0, 1.1], { xt: [], yt: [0, 0.5, 1].map(v => [v, (v * 100).toFixed(0) + "%"]) });
    const sim = S.n ? 1 - S.sum / S.sum0 : 0, theo = 2 * r / (1 + r) ** 2;
    [[tr("classical (식)", "classical (formula)"), theo, c.miss, 1], [tr(`classical (뽑기 ${S.n}번)`, `classical (${S.n} draws)`), sim, c.miss, 0.45], [tr("photon pair", "photon pair"), 1, c.fa, 1]].forEach(([nm, v, col, al2], i) => {
      ctx.save(); ctx.globalAlpha = al2; ctx.fillStyle = col; ctx.fillRect(g.X(i + 0.2), g.Y(Math.max(0, v)), g.X(0.6) - g.X(0), g.Y(0) - g.Y(Math.max(0, v))); ctx.restore();
      txt(ctx, (v * 100).toFixed(0) + "%", g.X(i + 0.5), g.Y(Math.max(0, v)) - 5, { color: c.ink, size: 10.5, align: "center", mono: true });
      wrapTxt(ctx, nm, g.X(i + 0.5) - (g.X(1) - g.X(0)) / 2 + 2, g.Y(0) + 15, g.X(1) - g.X(0) - 4, 12, { color: c.ink, size: 10.5 });
    });
    line(ctx, [[bb.l, g.Y(0.5)], [bb.l + bb.w, g.Y(0.5)]], c.miss, 1, [5, 4]);
    badge(ctx, g.X(2.5), g.Y(1) - 22, 4, c);
  });
  function upd() { $("r3").textContent = `I₂/I₁ = ${S.r.toFixed(2)} → ${tr("classical dip", "classical dip")} V = 2I₁I₂/(I₁+I₂)² = ${(2 * S.r / (1 + S.r) ** 2 * 100).toFixed(1)}% · ${tr("무작위 α 평균", "average over random α")} ${S.n ? ((1 - S.sum / S.sum0) * 100).toFixed(1) : "–"}% (${S.n} ${tr("번", "draws")}) · photon pair: 100%`; paint(f); }
  let k = 0;
  const A = animate(f, dt => { step(dt); if (++k % 8 === 0) upd(); }, () => S.run);
  bindRange("i3r", "o3r", v => v.toFixed(2), v => { S.r = v; reset(); upd(); A.kick(); });
  $("b3run").addEventListener("click", e => { S.run = !S.run; setPressed(e.currentTarget, S.run); e.currentTarget.textContent = S.run ? tr("멈춤", "Pause") : tr("재생", "Run"); A.kick(); });
  $("b3run").textContent = tr("멈춤", "Pause");
  S.r = +$("i3r").value; reset(); upd();
})();

/* ───────────── 6절: visibility budget (폭포 그림) / §6 visibility budget (waterfall) ─────────────
   100%에서 시작해 인자마다 남은 것에 곱한다. 회색 = 남은 visibility, 점선 = 그 인자가 깎은 몫, 빨강 = 마지막 V, 주황 = classical 50%
   번호 badge = 글의 1–4: ① splitter, ② polarization, ③ mode 겹침, ④ accidental
   Start at 100% and multiply what is left by each factor. Grey = visibility left, dashed = the piece that factor removes, red = the final V, orange = classical 50%
   Badges = text items 1–4: ① splitter, ② polarization, ③ mode overlap, ④ accidentals */
(function () {
  const S = { R: 0.45, p: 5, m: 0.9, a: 0.02 };
  const facs = () => { const T = 1 - S.R; return [
    [1, "splitter", 2 * S.R * T / (S.R ** 2 + T ** 2)], [2, "polarization", Math.cos(S.p * Math.PI / 180) ** 2],
    [3, tr("mode 겹침", "mode overlap"), S.m], [4, "accidental", 1 / (1 + S.a)]]; };
  const f = fig("cv6", w => (w >= 640 ? 316 : 340), (ctx, w, h, c) => {
    const F = facs(), box = { l: 50, t: 36, w: w - 62, h: h - 36 - 66 };
    fitTxt(ctx, tr("100%에서 시작해 인자마다 곱한다: V = ① × ② × ③ × ④", "Start at 100% and multiply by each factor: V = ① × ② × ③ × ④"), box.l, 15, box.w, { color: c.ink, size: 12.5, w: "700" });
    const { X, Y } = axes(ctx, c, box, [0, 6], [0, 1.08], { xt: [], yt: [0, 0.5, 1].map(v => [v, (v * 100).toFixed(0) + "%"]) });
    const bw = X(0.64) - X(0), lw = X(0.98) - X(0);
    let prev = 1;
    ctx.fillStyle = c.line; ctx.fillRect(X(0.18), Y(1), bw, Y(0) - Y(1));
    txt(ctx, "100%", X(0.5), Y(1) + 15, { color: c.ink, size: 10.5, align: "center", mono: true });
    fitTxt(ctx, tr("이상적", "ideal"), X(0.5) - txtW(ctx, tr("이상적", "ideal"), { size: 10.5 }) / 2, Y(0) + 34, lw, { color: c.ink, size: 10.5 });
    F.forEach(([n, nm, v], i) => {
      const now = prev * v, x = X(i + 1.18);
      ctx.fillStyle = c.line; ctx.fillRect(x, Y(now), bw, Y(0) - Y(now));
      ctx.save(); ctx.strokeStyle = c.muted; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.strokeRect(x, Y(prev), bw, Y(now) - Y(prev)); ctx.restore();
      line(ctx, [[X(i + 0.82), Y(prev)], [x, Y(prev)]], c.muted, 1, [2, 2]);
      txt(ctx, (now * 100).toFixed(1) + "%", x + bw / 2, Y(now) + 15, { color: c.ink, size: 10.5, align: "center", mono: true });
      if (prev - now > 5e-4) txt(ctx, "−" + ((prev - now) * 100).toFixed(1) + "%", x + bw / 2, Y(prev) - 5, { color: c.muted, size: 10, align: "center", mono: true });
      badge(ctx, x + bw / 2, Y(0) + 14, n, c);
      const nw = Math.min(lw, txtW(ctx, nm, { size: 10.5 }));
      fitTxt(ctx, nm, x + bw / 2 - nw / 2, Y(0) + 34, lw, { color: c.ink, size: 10.5 });
      txt(ctx, "× " + v.toFixed(3), x + bw / 2, Y(0) + 49, { color: c.muted, size: 10.5, align: "center", mono: true });
      prev = now;
    });
    ctx.fillStyle = c.fa; ctx.fillRect(X(5.18), Y(prev), bw, Y(0) - Y(prev));
    bgTxt(ctx, "V = " + (prev * 100).toFixed(1) + "%", X(5.5), Y(prev) - 5, { color: c.ink, size: 11, align: "center", mono: true, w: "700" }, c.bg);
    const vw = Math.min(lw, txtW(ctx, tr("dip 깊이 V", "dip depth V"), { size: 10.5, w: "700" }));
    fitTxt(ctx, tr("dip 깊이 V", "dip depth V"), X(5.5) - vw / 2, Y(0) + 34, lw, { color: c.fa, size: 10.5, w: "700" });
    line(ctx, [[box.l, Y(0.5)], [box.l + box.w, Y(0.5)]], c.miss, 1, [5, 4]); bgTxt(ctx, tr("classical 50%", "classical 50%"), X(0.5), Y(0.5) - 5, { color: c.miss, size: 10.5, align: "center" }, c.bg);
  });
  function upd() { const F = facs(), V = F.reduce((s, x) => s * x[2], 1);
    $("r6").textContent = `V = ${F.map(x => x[2].toFixed(3)).join(" × ")} = ${(V * 100).toFixed(1)}% · ` + (V > 0.5 ? tr("50%보다 깊다: 두 photon interference", "deeper than 50%: two-photon interference") : tr("50% 이하: classical 빛으로도 가능", "50% or less: classical light could do this")); paint(f); }
  bindRange("i6r", "o6r", v => v.toFixed(2), v => { S.R = v; upd(); });
  bindRange("i6p", "o6p", v => v + "°", v => { S.p = v; upd(); });
  bindRange("i6m", "o6m", v => v.toFixed(2), v => { S.m = v; upd(); });
  bindRange("i6a", "o6a", v => v.toFixed(3), v => { S.a = v; upd(); });
  S.R = +$("i6r").value; S.p = +$("i6p").value; S.m = +$("i6m").value; S.a = +$("i6a").value; upd();
})();

/* ───────────── 7절: polarization으로 dip 끄기 / §7 switching the dip off with polarization ─────────────
   오른쪽 = 두 arm의 polarization (arm 2의 λ/2 fast axis θ, polarization 2θ, H 위의 component cos 2θ), 왼쪽 = 그때의 dip
   번호 badge = 글의 1–4: ① fast axis θ, ② polarization 2θ, ③ H component cos 2θ → M = cos²2θ, ④ V = V₀M
   Right = the polarizations in the two arms (arm 2's λ/2 fast axis θ, polarization 2θ, its H component cos 2θ), left = the dip it gives
   Badges = text items 1–4: ① fast axis θ, ② polarization 2θ, ③ H component cos 2θ → M = cos²2θ, ④ V = V₀M */
(function () {
  const S = { th: 22.5 };
  const f = fig("cv7", w => (w >= 640 ? 330 : 595), (ctx, w, h, c) => {
    const wide = w >= 640, th = S.th * Math.PI / 180, M = Math.cos(2 * th) ** 2, V = M;   /* V₀ = 1: 그 밖에는 완벽한 dip / an otherwise perfect dip */
    const L = wide ? { x: 0, y: 0, w: w * 0.5, h } : { x: 0, y: 0, w, h: 280 }, P = wide ? { x: w * 0.5 + 16, y: 0, w: w * 0.5 - 16, h } : { x: 0, y: 292, w, h: h - 292 };
    /* ④ dip / ④ the dip */
    badge(ctx, L.x + 9, L.y + 11, 4, c);
    fitTxt(ctx, tr(`dip: V = V₀ × M = ${(V * 100).toFixed(0)}% (V₀ = 100%, spectrum 20 nm)`, `The dip: V = V₀ × M = ${(V * 100).toFixed(0)}% (V₀ = 100%, 20 nm spectrum)`), L.x + 22, L.y + 15, L.w - 24, { color: c.ink, size: 12.5, w: "700" });
    const box = { l: L.x + 44, t: L.y + 40, w: L.w - 54, h: L.h - 40 - 46 };
    const { X, Y } = axes(ctx, c, box, [-150, 150], [0, 1.1], { xt: [-150, -75, 0, 75, 150].map(v => [v, v + ""]), yt: [0, 0.5, 1], xlabel: "delay δτ (fs)", ylabel: "C / C_far" });
    line(ctx, [[box.l, Y(0.5)], [box.l + box.w, Y(0.5)]], c.miss, 1, [5, 4]); txt(ctx, tr("classical 50%", "classical 50%"), box.l + box.w - 4, Y(0.5) - 5, { color: c.miss, size: 10.5, align: "right" });
    const pts = []; for (let i = 0; i <= 300; i++) { const t = -150 + i; pts.push([X(t), Y(1 - V * dipShape(t, 20))]); }
    line(ctx, pts, c.fa, 2.4);
    if (V > 0.04) { arrow(ctx, X(0), Y(1), X(0), Y(1 - V) + 3, c.ink, 1.4); bgTxt(ctx, `V = ${(V * 100).toFixed(0)}%`, X(0) + 7, Y(1) + 16, { color: c.ink, size: 11, w: "700" }, c.bg); }
    /* 두 arm의 polarization / the polarizations in the two arms */
    fitTxt(ctx, tr("beam splitter 앞의 polarization (H = 가로)", "Polarization before the beam splitter (H = horizontal)"), P.x + 4, P.y + 15, P.w - 8, { color: c.ink, size: 12.5, w: "700" });
    const r = Math.min(P.w * 0.17, (P.h - 150) * 0.45), cy = P.y + 36 + r, cx1 = P.x + P.w * 0.22, cx2 = P.x + P.w * 0.66;
    [[cx1, tr("arm 1: 그대로 H", "arm 1: stays H")], [cx2, tr("arm 2: λ/2를 지난다", "arm 2: through the λ/2")]].forEach(([cx, nm]) => {
      ctx.save(); ctx.strokeStyle = c.line; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
      line(ctx, [[cx - r - 6, cy], [cx + r + 6, cy]], c.line, 1); txt(ctx, "H", cx + r + 9, cy + 4, { color: c.muted, size: 10.5 });
      txt(ctx, nm, cx, cy + r + 18, { color: c.ink, size: 11, align: "center", w: "600" });
    });
    arrow(ctx, cx1 - r, cy, cx1 + r, cy, c.ink, 2.6);
    /* ① fast axis θ (점선), ② polarization 2θ (화살), ③ H component cos 2θ / ① fast axis θ (dashed), ② polarization 2θ (arrow), ③ H component cos 2θ */
    const fa = [Math.cos(th), Math.sin(th)], pa = [Math.cos(2 * th), Math.sin(2 * th)];
    line(ctx, [[cx2 - (r + 8) * fa[0], cy + (r + 8) * fa[1]], [cx2 + (r + 8) * fa[0], cy - (r + 8) * fa[1]]], c.muted, 1.4, [5, 3]);
    arrow(ctx, cx2 - r * pa[0], cy + r * pa[1], cx2 + r * pa[0], cy - r * pa[1], c.ink, 2.6);
    const arc = (rad, a1, col, lab, fr) => { if (a1 < 0.03) return; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx2, cy, rad, -a1, 0); ctx.stroke(); ctx.restore();
      const am = a1 * fr, lx = cx2 + (rad + 11) * Math.cos(am), ly = cy - (rad + 11) * Math.sin(am);
      txt(ctx, lab, lx, ly + 4, { color: col, size: 10.5, w: "700", align: "center" }); };
    arc(r * 0.36, th, c.muted, "θ", 0.5); arc(r * 0.66, 2 * th, c.ink, "2θ", 0.78);
    const tipx = cx2 + r * pa[0], tipy = cy - r * pa[1];
    line(ctx, [[tipx, tipy], [tipx, cy + 7]], c.muted, 1, [2, 2]);
    line(ctx, [[cx2, cy + 7], [tipx, cy + 7]], c.fa, 4);
    const ex = cx2 + (r + 8) * fa[0], ey = cy - (r + 8) * fa[1];
    txt(ctx, "fast axis", ex + 3, ey - 9, { color: c.muted, size: 10.5 });
    /* 범례 세 줄 = 글의 ①–③ / three legend lines = items ①–③ of the text */
    const yl = cy + r + 42, lw = P.w - 24, deg = v => v.toFixed(1).replace(/\.0$/, "") + "°";
    [[1, tr(`회색 점선 = λ/2의 fast axis, θ = ${deg(S.th)}`, `grey dashed = the λ/2 fast axis, θ = ${deg(S.th)}`), c.muted],
     [2, tr(`검은 화살 = arm 2의 polarization, 2θ = ${deg(2 * S.th)}`, `black arrow = arm 2 polarization, 2θ = ${deg(2 * S.th)}`), c.ink],
     [3, tr(`빨간 막대 = H component cos 2θ = ${mn(Math.cos(2 * th), 2)} → M = cos²2θ = ${M.toFixed(2)}`, `red bar = H component cos 2θ = ${mn(Math.cos(2 * th), 2)} → M = cos²2θ = ${M.toFixed(2)}`), c.fa]].forEach(([n, s2, col], k) => {
      badge(ctx, P.x + 9, yl + k * 19 - 4, n, c); fitTxt(ctx, s2, P.x + 22, yl + k * 19, lw, { color: col, size: 11.5, w: "600" }); });
  });
  function upd() { const M = Math.cos(2 * S.th * Math.PI / 180) ** 2; $("r7").textContent = `θ = ${S.th.toFixed(1)}° → ${tr("polarization", "polarization")} 2θ = ${(2 * S.th).toFixed(0)}° → M = cos²2θ = ${M.toFixed(2)} → V = V₀ × M = 100% × ${M.toFixed(2)} = ${(100 * M).toFixed(1)}%`; paint(f); }
  bindRange("i7p", "o7p", v => v.toFixed(1) + "°", v => { S.th = v; upd(); });
  S.th = +$("i7p").value; upd();
})();

/* ───────────── 8절: 측정한 dip 읽기 (예제 숫자, control 없음) / §8 reading a measured dip (example numbers, no controls) ─────────────
   왼쪽 = 예제 dip (B = 1000, 바닥 200, w = 20 µm), 오른쪽 = 폭 w → bandwidth를 k = 1, 2로 한 줄씩
   번호 badge = 글의 1–5: ① B, ② 깊이 V, ③ 폭 w, ④ w → Δλ, ⑤ 오차 ±√C → σ_V
   Left = the example dip (B = 1000, bottom 200, w = 20 µm), right = width w → bandwidth for k = 1 and 2, one row each
   Badges = text items 1–5: ① B, ② depth V, ③ width w, ④ w → Δλ, ⑤ error bars ±√C → σ_V */
(function () {
  const B = 1000, CD = 200, V = 1 - CD / B, W = 20, X0 = 40, LAM = 810e-9;
  const Cx = x => B * (1 - V * Math.exp(-4 * Math.LN2 * (x - X0) ** 2 / W ** 2));
  const f = fig("cv8", w => (w >= 700 ? 310 : 580), (ctx, w, h, c) => {
    const wide = w >= 700;
    const L = wide ? { x: 0, y: 0, w: w * 0.52, h } : { x: 0, y: 0, w, h: 300 }, P = wide ? { x: w * 0.52 + 18, y: 0, w: w * 0.48 - 18, h } : { x: 0, y: 312, w, h: h - 312 };
    fitTxt(ctx, tr("예제 dip (예시 값): 점 = 측정, 선 = Gaussian fit", "Example dip (example values): dots = data, line = Gaussian fit"), L.x + 4, L.y + 14, L.w - 8, { color: c.ink, size: 12.5, w: "700" });
    const box = { l: L.x + 48, t: L.y + 38, w: L.w - 58, h: L.h - 38 - 46 };
    const { X, Y } = axes(ctx, c, box, [0, 80], [0, 1150], { xt: [0, 20, 40, 60, 80].map(v => [v, v + ""]), yt: [0, 500, 1000].map(v => [v, v + ""]), xlabel: tr("stage 위치 x (µm)", "stage position x (µm)"), ylabel: tr("coincidence / 점", "coincidences / point") });
    line(ctx, [[box.l, Y(B / 2)], [box.l + box.w, Y(B / 2)]], c.miss, 1, [5, 4]); txt(ctx, tr("classical 한계 B/2", "classical limit B/2"), box.l + box.w - 4, Y(B / 2) - 5, { color: c.miss, size: 10.5, align: "right" });
    line(ctx, [[box.l, Y(B)], [box.l + box.w, Y(B)]], c.muted, 1.2, [4, 3]);
    const fp = []; for (let i = 0; i <= 200; i++) { const x = i * 0.4; fp.push([X(x), Y(Cx(x))]); }
    line(ctx, fp, c.ink, 1.6);
    for (let x = 2; x <= 78; x += 4) { const v = Cx(x), e = Math.sqrt(v); line(ctx, [[X(x), Y(v + e)], [X(x), Y(v - e)]], c.muted, 1.2); dot(ctx, X(x), Y(v), 3.2, c.fa); }
    /* ① B, ② 깊이, ③ 폭, ⑤ ±√C / ① B, ② depth, ③ width, ⑤ ±√C */
    badge(ctx, X(6), Y(B) - 15, 1, c); txt(ctx, `B = C_far = ${B}`, X(6) + 12, Y(B) - 11, { color: c.ink, size: 11, w: "700" });
    arrow(ctx, X(X0), Y(B), X(X0), Y(CD) + 3, c.ink, 1.4);
    txt(ctx, `V = ${V.toFixed(2)}`, X(X0) + 6, Y(930), { color: c.ink, size: 11, w: "700" }); badge(ctx, X(X0) + 6 + txtW(ctx, `V = ${V.toFixed(2)}`, { size: 11, w: "700" }) + 12, Y(930) - 4, 2, c);
    txt(ctx, `C_dip = ${CD}`, X(X0) + 10, Y(CD) + 16, { color: c.fa, size: 11, w: "700" });
    const yh = Y(B * (1 - V / 2));
    hbracket(ctx, X(X0 - W / 2), X(X0 + W / 2), yh, c.sig);
    const wl = `w = ${W} µm`, wlw = txtW(ctx, wl, { size: 11, w: "700" });
    txt(ctx, wl, X(X0 - W / 2) - 8, yh + 4, { color: c.sig, size: 11, w: "700", align: "right" }); badge(ctx, X(X0 - W / 2) - wlw - 20, yh, 3, c);
    txt(ctx, "±√C", X(70) + 6, Y(Cx(70)) + 18, { color: c.muted, size: 10.5, w: "600" });
    /* ④ w → bandwidth, k = 1과 2 / ④ w → bandwidth for k = 1 and 2 */
    badge(ctx, P.x + 9, P.y + 10, 4, c);
    fitTxt(ctx, tr("폭 w → bandwidth (λ = 810 nm)", "Width w → bandwidth (λ = 810 nm)"), P.x + 22, P.y + 14, P.w - 24, { color: c.ink, size: 12.5, w: "700" });
    const c0 = P.x + 4, c1 = P.x + P.w * 0.5, c2 = P.x + P.w * 0.78, yh0 = P.y + 40;
    txt(ctx, "k = 1", c1, yh0, { color: c.ink, size: 11.5, w: "700", align: "center" }); txt(ctx, "k = 2", c2, yh0, { color: c.ink, size: 11.5, w: "700", align: "center" });
    txt(ctx, tr("45° 거울", "45° mirror"), c1, yh0 + 14, { color: c.muted, size: 10, align: "center" }); txt(ctx, "retro-reflection", c2, yh0 + 14, { color: c.muted, size: 10, align: "center" });
    const row = k => { const path = k * W * 1e-6, dt = path / C0, dn = 0.441 / dt, dl = LAM * LAM * dn / C0;
      return [`${(path * 1e6).toFixed(0)} µm`, `${(dt * 1e15).toFixed(0)} fs`, `${(dn / 1e12).toFixed(1)} THz`, `${(dl * 1e9).toFixed(1)} nm`]; };
    const r1 = [`${W} µm`, ...row(1)], r2 = [`${W} µm`, ...row(2)], names = [tr("stage 폭 w", "stage width w"), tr("경로 kw", "path kw"), "δτ = kw/c", "Δν_eff = 0.441/δτ", "Δλ_eff = λ²Δν_eff/c"];
    const ys = names.map((_, i) => yh0 + 36 + 28 * i);
    names.forEach((nm, i) => {
      const col = i === 0 || i === 4 ? c.sig : c.ink, wt = i === 0 || i === 4 ? "700" : "400";
      fitTxt(ctx, nm, c0, ys[i] + 4, c1 - c0 - 36, { color: col, size: 11, w: wt });
      txt(ctx, r1[i], c1, ys[i] + 4, { color: col, size: 11.5, w: "700", align: "center", mono: true });
      txt(ctx, r2[i], c2, ys[i] + 4, { color: col, size: 11.5, w: "700", align: "center", mono: true });
      if (i < 4) [c1, c2].forEach(x => arrow(ctx, x, ys[i] + 8, x, ys[i + 1] - 11, c.line, 1.2));
    });
    wrapTxt(ctx, tr("같은 w라도 k에 따라 bandwidth가 2배 다르다 → stage 배치를 알아야 한다", "The same w gives bandwidths a factor 2 apart → the stage geometry must be known"), c0, ys[4] + 26, P.w - 8, 14, { color: c.muted, size: 10.5 });
    const sv = (1 - V) * Math.sqrt(1 / CD + 1 / B);
    badge(ctx, P.x + 9, P.y + P.h - 26, 5, c);
    wrapTxt(ctx, tr(`오차: σ_V = (1 − V)√(1/C_dip + 1/C_far) = ${sv.toFixed(3)} → V = ${V.toFixed(2)} ± ${sv.toFixed(3)}, 50% 선보다 ${((V - 0.5) / sv).toFixed(0)}σ 위`, `Error: σ_V = (1 − V)√(1/C_dip + 1/C_far) = ${sv.toFixed(3)} → V = ${V.toFixed(2)} ± ${sv.toFixed(3)}, ${((V - 0.5) / sv).toFixed(0)}σ above the 50% line`), P.x + 22, P.y + P.h - 22, P.w - 24, 14, { color: c.ink, size: 11, w: "600" });
  });
  paint(f);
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
      txt(ctx, tr("파랑 R₁ (detector 1), 초록 R₂ (detector 2)", "blue R₁ (detector 1), green R₂ (detector 2)"), top.l + top.w, top.t - 6, { color: c.muted, size: 10, align: "right" });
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
    txt(ctx, tr("파랑 Ch1, 초록 Ch2: dip에서도 평평하다", "blue Ch1, green Ch2: flat through the dip"), top.l + top.w, top.t - 6, { color: c.muted, size: 10.5, align: "right" });
    const cmax = Math.max(...a.map(r => r[3])) * 1.12;
    const a2 = axes(ctx, c, bot, [0, xmax], [0, cmax], { xt: niceTicks(0, xmax, 6, v => v.toFixed(0)), yt: niceTicks(0, cmax, 4, v => v.toFixed(0)), xlabel: tr("stage 위치 x (µm, 2 µm/step)", "stage position x (µm, 2 µm/step)"), ylabel: tr("coincidence / 점", "coincidences / point") });
    line(ctx, [[bot.l, a2.Y(F.B / 2)], [bot.l + bot.w, a2.Y(F.B / 2)]], c.miss, 1, [5, 4]); txt(ctx, tr("classical 한계 (B/2)", "classical limit (B/2)"), bot.l + bot.w - 4, a2.Y(F.B / 2) - 5, { color: c.miss, size: 10.5, align: "right" });
    const fp = []; for (let i = 0; i <= 400; i++) { const x = i / 400 * xmax; fp.push([a2.X(x), a2.Y(gfit(F, x))]); }
    a.forEach((r, i) => { const e = Math.sqrt(r[3]); line(ctx, [[a2.X(xs[i]), a2.Y(r[3] + e)], [a2.X(xs[i]), a2.Y(Math.max(0, r[3] - e))]], c.line, 1); dot(ctx, a2.X(xs[i]), a2.Y(r[3]), 3, c.fa); });
    line(ctx, fp, c.ink, 1.6);
    txt(ctx, tr("빨간 점 = 측정 (±√C), 검은 선 = Gaussian fit (8절처럼 읽는다)", "red dots = data (±√C), black line = Gaussian fit (read as in §8)"), bot.l + 6, bot.t + 10, { color: c.muted, size: 10.5 });
    /* 8절의 이름: B, 깊이 V, 반 깊이 폭 w / the names of §8: B, depth V, half-depth width w */
    bgTxt(ctx, `B = ${F.B.toFixed(0)}`, bot.l + 6, a2.Y(F.B) - 9, { color: c.ink, size: 11, w: "700" }, c.bg);
    const yh = a2.Y(F.B * (1 - F.V / 2)), xw0 = a2.X(F.x0 - F.w / 2), xw1 = a2.X(F.x0 + F.w / 2);
    hbracket(ctx, xw0, xw1, yh, c.sig);
    bgTxt(ctx, `w = ${F.w.toFixed(1)} µm`, xw0 - 8, yh - 6, { color: c.sig, size: 11, w: "700", align: "right" }, c.bg);
    txt(ctx, `V = ${(F.V * 100).toFixed(1)}%`, a2.X(F.x0) + 12, a2.Y(F.B * (1 - F.V)) + 4, { color: c.fa, size: 11, w: "700" });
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
