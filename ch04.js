/* 4장 Polarization 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 4 Polarization figures (shared by both languages). Load after assets/qlfig.js
   약속 / convention: H = (1, 0), V = (0, 1), D = (1, 1)/√2, A = (1, −1)/√2, R = (1, −i)/√2, L = (1, i)/√2
   Stokes: S1 = |a|² − |b|², S2 = 2 Re(a* b), S3 = 2 Im(a b*) → H = +S1, D = +S2, R = +S3 (북극 / north pole)
   색 하나에 뜻 하나 (장 전체): 검정 = 빛의 polarization (타원, field 화살표, 상태 점), 파랑 = 첫째 component (x, 또는 element 축 방향),
   주황 = 둘째 component (y, 또는 축에 직각), 빨강 = element의 축 (polarizer 축, fast axis)과 그 각도, 보라 = phase 지연 (φ, Γ),
   초록 = 통과한 빛·출력. Stokes 그림 (6–8절)에서만 S1 파랑, S2 초록, S3 빨강 (식의 색과 같다). 파란 원 번호 = 글의 번호
   One meaning per colour (whole chapter): black = the light's polarization (ellipse, field arrow, state point), blue = first component (x, or along the element's axis),
   orange = second component (y, or across the axis), red = the element's axis (polarizer axis, fast axis) and its angle, violet = phase delay (φ, Γ),
   green = transmitted light / output. Only in the Stokes figures (§6–8): S1 blue, S2 green, S3 red (as in the equations). Blue numbered circles = the numbers in the text */
"use strict";

/* 복소수 도구 / complex helpers: [re, im] */
const C = (re, im = 0) => [re, im];
const cadd = (p, q) => [p[0] + q[0], p[1] + q[1]];
const cmul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
const cabs2 = p => p[0] * p[0] + p[1] * p[1];
const cexp = t => [Math.cos(t), Math.sin(t)];
const rad = d => d * Math.PI / 180;
const R2 = Math.SQRT1_2;
const STATES = { H: [C(1), C(0)], V: [C(0), C(1)], D: [C(R2), C(R2)], A: [C(R2), C(-R2)], R: [C(R2), C(0, -R2)], L: [C(R2), C(0, R2)] };
/* Jones matrix × vector / Jones matrix times vector. M = [[m00, m01], [m10, m11]] */
const mv = (M, v) => [cadd(cmul(M[0][0], v[0]), cmul(M[0][1], v[1])), cadd(cmul(M[1][0], v[0]), cmul(M[1][1], v[1]))];
/* 빠른 축이 θ인 waveplate (phase 지연 Γ): W = cos(Γ/2) I − i sin(Γ/2) [[cos2θ, sin2θ], [sin2θ, −cos2θ]]
   Waveplate with fast axis at θ and retardance Γ */
function wp(G, th) {
  const c = Math.cos(G / 2), s = Math.sin(G / 2), c2 = Math.cos(2 * th), s2 = Math.sin(2 * th);
  return [[C(c, -s * c2), C(0, -s * s2)], [C(0, -s * s2), C(c, s * c2)]];
}
/* R(θ): 실험실 component (x, y) → (축 방향, 축에 직각) component / lab components → (along the axis, across it) */
function rotM(th) { const c = Math.cos(th), s = Math.sin(th); return [[C(c), C(s)], [C(-s), C(c)]]; }
function matMul(A, B) { return [0, 1].map(i => [0, 1].map(j => cadd(cmul(A[i][0], B[0][j]), cmul(A[i][1], B[1][j])))); }
function stokes(v) {
  const [a, b] = v, S0 = cabs2(a) + cabs2(b);
  const ab = cmul([a[0], -a[1]], b); // a* b
  return [S0, (cabs2(a) - cabs2(b)) / S0, 2 * ab[0] / S0, -2 * ab[1] / S0];
}
/* 상태 이름 / name of a state */
function stateName(v) {
  const [, s1, s2, s3] = stokes(v), near = (x, y, z) => Math.hypot(s1 - x, s2 - y, s3 - z) < 0.06;
  if (near(1, 0, 0)) return "H"; if (near(-1, 0, 0)) return "V"; if (near(0, 1, 0)) return "D"; if (near(0, -1, 0)) return "A";
  if (near(0, 0, 1)) return "R"; if (near(0, 0, -1)) return "L";
  return Math.abs(s3) < 0.03 ? tr("선형", "linear") : tr("타원", "elliptical");
}
/* 이름과 모양을 한 줄로: 이름이 있는 상태면 'H: 선', 아니면 모양만 / name and shape in one line: 'H: line' for a named state, else the shape only */
function nameShape(v) { const n = stateName(v); return n.length === 1 ? `${n}: ${shapeOf(v)}` : shapeOf(v); }
/* 모양: 선, 원, 타원과 도는 방향 (빛이 오는 쪽을 바라볼 때) / shape: line, circle or ellipse and the turning sense (looking toward the source) */
function shapeOf(v) {
  const s3 = stokes(v)[3];
  if (Math.abs(s3) < 0.01) return tr("선 (linear)", "line (linear)");
  const dir = s3 > 0 ? tr("시계 방향 (R 쪽)", "clockwise (R side)") : tr("반시계 방향 (L 쪽)", "counterclockwise (L side)");
  return (Math.abs(Math.abs(s3) - 1) < 0.01 ? tr("원 (circular), ", "circle (circular), ") : tr("타원, ", "ellipse, ")) + dir;
}
const fmtC = z => { const r = Math.abs(z[0]) < 5e-4 ? 0 : z[0], i = Math.abs(z[1]) < 5e-4 ? 0 : z[1]; if (!i) return r.toFixed(2); if (!r) return (i < 0 ? "−" : "") + Math.abs(i).toFixed(2) + "i"; return `${r.toFixed(2)}${i < 0 ? "−" : "+"}${Math.abs(i).toFixed(2)}i`; };
const fmtS = (v, d = 2) => (v < -5 * 10 ** -(d + 1) ? "−" : "") + Math.abs(v).toFixed(d);
/* 전체 phase를 빼서 a를 실수로 / remove the global phase so that a is real */
function norm(v) { const ang = Math.atan2(v[0][1], v[0][0]), k = cexp(-ang); const out = [cmul(v[0], k), cmul(v[1], k)]; if (cabs2(v[0]) < 1e-9) { const a2 = Math.atan2(v[1][1], v[1][0]); return [C(0), cmul(v[1], cexp(-a2))]; } return out; }

/* ───────────── 공통 그림 도구 / shared drawing helpers ───────────── */
/* 그림 속 번호 badge: 글의 번호 목록과 같은 번호 (13장 1절처럼 파란 원에 흰 숫자)
   Numbered badge in a figure: the same numbers as the text's list (blue circle, white number, as in ch13 §1) */
function badge(ctx, c, x, y, n) { dot(ctx, x, y, 8.5, c.sig); txt(ctx, String(n), x, y + 3.8, { color: "#fff", size: 10.5, w: "700", align: "center" }); }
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
/* 번호 + 한 줄 제목 / badge + one-line title */
function btitle(ctx, c, n, s, x, y, maxW, o = {}) { badge(ctx, c, x + 9, y - 4, n); fitTxt(ctx, s, x + 22, y, maxW - 22, { color: c.ink, size: 12, w: "700", ...o }); }
/* 양쪽 화살촉 (선형 polarization 표시). ang = 수학 각도 (y 위쪽) / double-headed arrow (a linear polarization); ang = math angle (y up) */
function dblArrow(ctx, x, y, ang, L, color, wd = 2.2) {
  const dx = Math.cos(ang) * L, dy = -Math.sin(ang) * L;
  if (L < 3) { dot(ctx, x, y, 2.5, color); return; }
  arrow(ctx, x, y, x + dx, y + dy, color, wd); arrow(ctx, x, y, x - dx, y - dy, color, wd);
}
/* polarization 표시: 선형은 양쪽 화살, R·L은 도는 방향이 있는 원 (R = 시계 방향) / polarization glyph: linear = double arrow, R and L = circle with a turning arrow (R = clockwise) */
function glyph(ctx, x, y, r, st, color) {
  const ANG = { H: 0, V: 90, D: 45, A: -45 };
  if (st in ANG) { dblArrow(ctx, x, y, rad(ANG[st]), r, color, 2.2); return; }
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, 7); ctx.stroke(); ctx.restore();
  const s = st === "R" ? 1 : -1, hx = x, hy = y - r * 0.8, L = 7;
  ctx.save(); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(hx + s * L * 0.7, hy); ctx.lineTo(hx - s * L * 0.3, hy - L * 0.55); ctx.lineTo(hx - s * L * 0.3, hy + L * 0.55); ctx.closePath(); ctx.fill(); ctx.restore();
}
/* 다이얼: 원과 x, y 축 / dial: circle and the x, y axes */
function dial(ctx, c, cx, cy, r, labels = true) {
  ctx.save(); ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); ctx.restore();
  line(ctx, [[cx - r, cy], [cx + r, cy]], c.line, 1); line(ctx, [[cx, cy - r], [cx, cy + r]], c.line, 1);
  if (labels) { txt(ctx, "x (H)", cx + r - 2, cy + 14, { color: c.muted, size: 10, align: "right" }); txt(ctx, "y (V)", cx + 4, cy - r + 11, { color: c.muted, size: 10 }); }
}
/* field 끝이 한 주기 동안 그리는 점들 (시간 순서) / the field tip over one period, in time order */
function ellPts(v, cx, cy, rr, n = 120) { const pts = []; for (let k = 0; k <= n; k++) { const e = cexp(-k / n * 2 * Math.PI); pts.push([cx + cmul(v[0], e)[0] * rr, cy - cmul(v[1], e)[0] * rr]); } return pts; }
const fieldAt = (v, t) => { const e = cexp(-t); return [cmul(v[0], e)[0], cmul(v[1], e)[0]]; };
/* 타원 위에 도는 방향 화살촉 (가장 긴 쪽에) / arrowhead on the ellipse showing the turning sense (at its long end) */
function ellDir(ctx, pts, cx, cy, color) {
  let k = 1, best = -1; for (let i = 1; i < pts.length - 1; i++) { const d = Math.hypot(pts[i][0] - cx, pts[i][1] - cy); if (d > best + 0.01) { best = d; k = i; } }
  const a = Math.atan2(pts[k + 1][1] - pts[k - 1][1], pts[k + 1][0] - pts[k - 1][0]), [x, y] = pts[k], L = 10;
  ctx.save(); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x + L * 0.6 * Math.cos(a), y + L * 0.6 * Math.sin(a)); ctx.lineTo(x - L * 0.5 * Math.cos(a - 0.5), y - L * 0.5 * Math.sin(a - 0.5)); ctx.lineTo(x - L * 0.5 * Math.cos(a + 0.5), y - L * 0.5 * Math.sin(a + 0.5)); ctx.closePath(); ctx.fill(); ctx.restore();
}
/* 가로·세로 괄호 / horizontal and vertical brackets */
function hbrack(ctx, x0, x1, y, color, up = true) { const d = up ? 4 : -4; line(ctx, [[x0, y + d], [x0, y], [x1, y], [x1, y + d]], color, 1.6); }
function vbrack(ctx, x, y0, y1, color) { line(ctx, [[x + 4, y0], [x, y0], [x, y1], [x + 4, y1]], color, 1.6); }

/* ───────────── 1절: polarization 타원, 글의 1–4 = 그림의 번호 / §1 the polarization ellipse, items 1–4 = badges ───────────── */
(function () {
  const S = { psi: 0, phi: 0, t: 0 };
  const vec = () => [C(Math.cos(rad(S.psi))), cmul(C(Math.sin(rad(S.psi))), cexp(rad(S.phi)))];
  const f = fig("cv1", w => (w >= 640 ? 310 : 590), (ctx, w, h, c) => {
    const wide = w >= 640, v = vec(), A = Math.cos(rad(S.psi)), B = Math.sin(rad(S.psi));
    const r = Math.min(90, wide ? h * 0.29 : w * 0.24), cx = wide ? 52 + r : w / 2, cy = wide ? 70 + r : 74 + r, rr = 0.95 * r;
    fitTxt(ctx, tr("빛이 오는 쪽을 바라본 field (x = H, y = V)", "the field, looking toward the source (x = H, y = V)"), wide ? 8 : 8, 16, wide ? 2 * r + 90 : w - 16, { color: c.muted, size: 11 });
    btitle(ctx, c, 4, nameShape(v), wide ? 8 : 8, 40, wide ? 2 * r + 96 : w - 16, { size: 12.5 });
    dial(ctx, c, cx, cy, r);
    /* 2|a| × 2|b| 상자 / the 2|a| × 2|b| box */
    ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.strokeRect(cx - A * rr, cy - B * rr, 2 * A * rr, 2 * B * rr); ctx.restore();
    /* ① 파란 괄호 = 2|a|, ② 주황 괄호 = 2|b| / ① blue bracket = 2|a|, ② orange bracket = 2|b| */
    const yb = cy + r + 12; hbrack(ctx, cx - A * rr, cx + A * rr, yb, c.sig, false);
    txt(ctx, "2|a|", cx, yb + 15, { color: c.sig, size: 11, w: "700", align: "center" }); badge(ctx, c, cx - Math.max(A * rr, 16) - 14, yb + 2, 1);
    const xb = cx - r - 12; vbrack(ctx, xb, cy - B * rr, cy + B * rr, c.miss);
    txt(ctx, "2|b|", xb + 2, cy - Math.max(B * rr, 10) - 8, { color: c.miss, size: 11, w: "700", align: "center" }); badge(ctx, c, xb, cy + Math.max(B * rr, 10) + 16, 2);
    /* ③ field 끝의 길 (검정)과 도는 방향 / ③ path of the field tip (black) and the turning sense */
    const pts = ellPts(v, cx, cy, rr); line(ctx, pts, c.ink, 2.4);
    if (Math.abs(stokes(v)[3]) > 0.01) ellDir(ctx, pts, cx, cy, c.ink);
    let bi = 0; pts.forEach((p, i) => { if (p[0] - p[1] > pts[bi][0] - pts[bi][1]) bi = i; });
    badge(ctx, c, Math.min(pts[bi][0] + 14, cx + r + 6), Math.max(pts[bi][1] - 12, cy - r + 4), 3);
    /* 지금의 field와 두 component / the field now and its two components */
    const [Ex, Ey] = fieldAt(v, S.t);
    line(ctx, [[cx + Ex * rr, cy - Ey * rr], [cx + Ex * rr, cy]], c.muted, 1, [2, 3]); line(ctx, [[cx + Ex * rr, cy - Ey * rr], [cx, cy - Ey * rr]], c.muted, 1, [2, 3]);
    line(ctx, [[cx, cy], [cx + Ex * rr, cy]], c.sig, 4.5); line(ctx, [[cx, cy], [cx, cy - Ey * rr]], c.miss, 4.5);
    if (Math.hypot(Ex, Ey) > 0.03) arrow(ctx, cx, cy, cx + Ex * rr, cy - Ey * rr, c.ink, 1.8);
    /* 오른쪽: 시간에 따른 두 component와 φ / right: the two components in time and φ */
    const B0 = wide ? { l: cx + r + 66, t: 46, w: w - (cx + r + 66) - 14, h: h - 46 - 42 } : { l: 40, t: yb + 64, w: w - 54, h: h - yb - 64 - 40 };
    const { X, Y } = axes(ctx, c, B0, [0, 4 * Math.PI], [-1.1, 1.45], { xt: [[0, "0"], [2 * Math.PI, "T"], [4 * Math.PI, "2T"]], yt: [-1, 0, 1], xlabel: tr("시간 (T = 한 주기)", "time (T = one period)"), ylabel: "E" });
    const ex = [], ey = []; for (let k = 0; k <= 240; k++) { const x = k / 240 * 4 * Math.PI, e = cexp(-x); ex.push([X(x), Y(cmul(v[0], e)[0])]); ey.push([X(x), Y(cmul(v[1], e)[0])]); }
    line(ctx, ex, c.sig, 2.2); line(ctx, ey, c.miss, 2.2, [6, 3]);
    const tt = S.t % (4 * Math.PI); line(ctx, [[X(tt), B0.t + 18], [X(tt), B0.t + B0.h]], c.line, 1, [3, 3]);
    dot(ctx, X(tt), Y(Ex), 4, c.sig); dot(ctx, X(tt), Y(Ey), 4, c.miss);
    txt(ctx, "E_x", X(0.25), Y(-1.08) + 2, { color: c.sig, size: 12, w: "700" }); txt(ctx, "E_y", X(1.3), Y(-1.08) + 2, { color: c.miss, size: 12, w: "700" });
    if (A > 0.03 && B > 0.03) {
      const x1 = X(2 * Math.PI), x2 = X(2 * Math.PI + rad(S.phi)), yy = Y(1.25);
      line(ctx, [[x1, yy], [x1, Y(A)]], c.vio, 1, [2, 3]); line(ctx, [[x2, yy], [x2, Y(B)]], c.vio, 1, [2, 3]);
      if (Math.abs(x2 - x1) > 2) hbrack(ctx, Math.min(x1, x2), Math.max(x1, x2), yy, c.vio); else line(ctx, [[x1, yy - 4], [x1, yy + 4]], c.vio, 1.6);
      txt(ctx, `φ = ${S.phi}°`, (x1 + x2) / 2, yy - 6, { color: c.vio, size: 11.5, w: "700", align: "center" });
    } else txt(ctx, tr("한 component가 0: φ는 뜻이 없다", "one component is 0: φ has no meaning"), X(2 * Math.PI), Y(1.25), { color: c.muted, size: 11, align: "center" });
  });
  const an = animate(f, dt => { S.t += dt * 2.2; });
  function upd() {
    const v = vec();
    $("r1").textContent = `a = ${fmtC(v[0])}, b = ${fmtC(v[1])} · |a| = cos ψ = ${Math.cos(rad(S.psi)).toFixed(2)}, |b| = sin ψ = ${Math.sin(rad(S.psi)).toFixed(2)}, φ = ${S.phi}°\n` +
      `→ ${nameShape(v)}`;
    paint(f); an.kick();
  }
  function setRange(id, v) { const el = $(id); el.value = v; $(id.replace("i", "o")).textContent = v + "°"; }
  /* slider를 움직이면 상태 button은 꺼진다 / moving a slider releases the state buttons */
  const free = () => document.querySelectorAll("#g1 button").forEach(x => setPressed(x, false));
  bindRange("i1psi", "o1psi", v => v.toFixed(0) + "°", v => { S.psi = v; free(); upd(); });
  bindRange("i1phi", "o1phi", v => v.toFixed(0) + "°", v => { S.phi = v; free(); upd(); });
  bindSeg("g1", k => { const P = { H: [0, 0], V: [90, 0], D: [45, 0], A: [45, 180], R: [45, -90], L: [45, 90] }[k]; S.psi = P[0]; S.phi = P[1]; setRange("i1psi", P[0]); setRange("i1phi", P[1]); upd(); });
  S.psi = +$("i1psi").value; S.phi = +$("i1phi").value; upd();
})();

/* ───────────── 2절: Malus 법칙 = 축 위로의 projection, 글의 1–4 = 그림의 번호 / §2 Malus's law = projection on the axis, items 1–4 = badges ───────────── */
(function () {
  const S = { th: 30, mid: false };
  const f = fig("cv2", w => (w >= 640 ? 340 : 650), (ctx, w, h, c) => {
    const wide = w >= 640, th = rad(S.th), ct = Math.cos(th), sn = Math.sin(th);
    const L = wide ? { x: 0, y: 0, w: w * 0.56, h } : { x: 0, y: 0, w, h: 390 };
    const P = wide ? { x: w * 0.56 + 18, y: 0, w: w * 0.44 - 18, h } : { x: 0, y: 400, w, h: h - 400 };
    /* (가) 빛의 길: 모든 것을 빛이 오는 쪽에서 본 모양 / (a) the beam, every element seen face-on */
    const yb = L.y + 54, gr = 19, xs = S.mid ? [0.07, 0.26, 0.44, 0.62, 0.79, 0.93] : [0.08, 0.37, 0.64, 0.9], n = xs.length;
    const X = k => L.x + xs[k] * L.w, cell = L.w * (xs[1] - xs[0]) - 6;
    line(ctx, [[X(0), yb], [X(n - 1), yb]], c.line, 5);
    const lab = (k, lines, col_) => lines.forEach((s, i) => fitTxt(ctx, s, X(k), yb + 38 + i * 14, cell, { color: col_ || c.ink, size: 11, align: "center", w: i ? "400" : "600" }));
    const elem = (k, ang) => { dot(ctx, X(k), yb, 22, c.wash, c.muted); line(ctx, [[X(k) - 20 * Math.cos(ang), yb + 20 * Math.sin(ang)], [X(k) + 20 * Math.cos(ang), yb - 20 * Math.sin(ang)]], c.fa, 2.6); };
    dot(ctx, X(0), yb, 22, c.bg, c.line); dblArrow(ctx, X(0), yb, 0, gr, c.ink, 2.4); badge(ctx, c, X(0) + 22, yb - 26, 1);
    lab(0, [tr("H 빛", "H light"), tr("amplitude 1", "amplitude 1")]);
    elem(1, th); lab(1, ["polarizer", `${tr("축", "axis")} θ = ${S.th}°`], c.fa);
    dot(ctx, X(2), yb, 22, c.bg, c.line); dblArrow(ctx, X(2), yb, th, gr * Math.abs(ct), c.ok, 2.4); lab(2, [tr("축 방향", "along the axis"), `cos θ = ${fmtS(ct)}`], c.ok);
    if (S.mid) {
      elem(3, Math.PI / 2); lab(3, ["V analyzer", `${tr("축", "axis")} 90°`], c.fa);
      dot(ctx, X(4), yb, 22, c.bg, c.line); dblArrow(ctx, X(4), yb, Math.PI / 2, gr * Math.abs(ct * sn), c.ok, 2.4); lab(4, ["cos θ sin θ", `= ${fmtS(ct * sn)}`], c.ok);
    }
    const Pw = S.mid ? (ct * sn) ** 2 : ct * ct, xd = X(n - 1);
    ctx.save(); ctx.fillStyle = c.ok; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(xd - 24, yb - 16, 48, 32, 6) : ctx.rect(xd - 24, yb - 16, 48, 32); ctx.fill(); ctx.restore();
    txt(ctx, `${(Pw * 100).toFixed(0)}%`, xd, yb + 5, { color: "#fff", size: 12.5, w: "700", align: "center" }); lab(n - 1, ["detector", "power"], c.ok);
    /* (나) projection 다이얼 / (b) the projection dials */
    const top = L.y + 108, rd = Math.min(70, (L.y + L.h - top - 44) / 2, L.w * (S.mid ? 0.2 : 0.3));
    const pdial = (cx, cy, inAng, inLen, inCol, axAng, nB, title, valLab) => {
      btitle(ctx, c, nB, title, cx - rd - 20, top + 14, 2 * rd + 70);
      ctx.save(); ctx.strokeStyle = c.line; ctx.beginPath(); ctx.arc(cx, cy, rd, 0, 7); ctx.stroke(); ctx.restore();
      const ux = Math.cos(axAng), uy = Math.sin(axAng), E = [Math.cos(inAng) * inLen, Math.sin(inAng) * inLen], pr = E[0] * ux + E[1] * uy;
      line(ctx, [[cx - ux * rd * 1.15, cy + uy * rd * 1.15], [cx + ux * rd * 1.15, cy - uy * rd * 1.15]], c.fa, 1.8);
      if (Math.abs(ux) < 0.35) txt(ctx, tr("축", "axis"), cx + 6, cy - rd * 0.92, { color: c.fa, size: 10.5, w: "700" });   /* 세로에 가까운 축: 제목과 겹치지 않게 안쪽에 / near-vertical axis: inside, clear of the title */
      else txt(ctx, tr("축", "axis"), cx + ux * rd * 1.2 + (ux >= 0 ? 3 : -3), cy - uy * rd * 1.2 - 3, { color: c.fa, size: 10.5, w: "700", align: ux >= 0 ? "left" : "right" });
      if (inLen > 0.02) arrow(ctx, cx, cy, cx + E[0] * rd, cy - E[1] * rd, inCol, 2.2);
      line(ctx, [[cx + E[0] * rd, cy - E[1] * rd], [cx + pr * ux * rd, cy - pr * uy * rd]], c.muted, 1.2, [3, 3]);
      if (Math.abs(pr) > 0.02) arrow(ctx, cx, cy, cx + pr * ux * rd, cy - pr * uy * rd, c.ok, 3.4); else dot(ctx, cx, cy, 3, c.ok);
      fitTxt(ctx, valLab, cx - rd, cy + rd * 1.15 + 16, 2 * rd + 40, { color: c.ok, size: 11.5, w: "700" });
    };
    const cy0 = top + 34 + rd;
    if (!S.mid) pdial(L.x + L.w * 0.36, cy0, 0, 1, c.ink, th, 2, tr("polarizer: H를 축 위로 projection", "polarizer: project H on the axis"), `${tr("남는 amplitude", "amplitude left")} = cos θ = ${fmtS(ct)}`);
    else {
      pdial(L.x + L.w * 0.25, cy0, 0, 1, c.ink, th, 2, tr("H를 축 위로", "H on the axis"), `cos θ = ${fmtS(ct)}`);
      pdial(L.x + L.w * 0.72, cy0, th, ct, c.ok, Math.PI / 2, 4, tr("다시 V 축 위로", "then on the V axis"), `cos θ sin θ = ${fmtS(ct * sn)}`);
    }
    /* (다) power 곡선 / (c) the power curve */
    const box = { l: P.x + 42, t: P.y + 40, w: P.w - 54, h: P.h - 84 };
    const { X: XX, Y } = axes(ctx, c, box, [0, 180], [0, 1.05], { xt: [0, 45, 90, 135, 180].map(v => [v, v + "°"]), yt: [0, 0.25, 0.5, 0.75, 1], xlabel: tr("polarizer 각도 θ", "polarizer angle θ"), ylabel: tr("power = amplitude²", "power = amplitude²") });
    const p1 = [], p2 = []; for (let i = 0; i <= 180; i++) { const a = rad(i); p1.push([XX(i), Y(Math.cos(a) ** 2)]); p2.push([XX(i), Y((Math.cos(a) * Math.sin(a)) ** 2)]); }
    line(ctx, p1, S.mid ? c.line : c.ok, 2.2); if (S.mid) line(ctx, p2, c.ok, 2.4);
    txt(ctx, "cos²θ", XX(10), Y(Math.cos(rad(10)) ** 2) - 8, { color: S.mid ? c.muted : c.ok, size: 11, w: "700" });
    if (S.mid) txt(ctx, "cos²θ sin²θ", XX(45), Y(0.25) - 10, { color: c.ok, size: 11, w: "700", align: "center" });
    const yv = S.mid ? (ct * sn) ** 2 : ct * ct; dot(ctx, XX(S.th), Y(yv), 5.5, c.ok, c.ink);
    const bx = XX(S.th) + (S.th > 120 ? -18 : 18); badge(ctx, c, bx, Y(yv) - (yv > 0.8 ? -14 : 14), S.mid ? 4 : 3);
    if (!S.mid) btitle(ctx, c, 3, tr("통과한 power = (amplitude)²", "power passed = (amplitude)²"), P.x + 2, P.y + 14, P.w - 4, { size: 11.5 });
    else btitle(ctx, c, 4, tr("둘을 지난 power: 최대 ¼ (θ = 45°)", "power after both: at most ¼ (θ = 45°)"), P.x + 2, P.y + 14, P.w - 4, { size: 11.5 });
  });
  function upd() {
    const th = rad(S.th), ct = Math.cos(th), sn = Math.sin(th);
    $("r2").textContent = S.mid
      ? tr(`V analyzer: ${fmtS(ct, 3)} × sin ${S.th}° = ${fmtS(ct * sn, 3)} → power ${((ct * sn) ** 2).toFixed(3)} = cos²θ sin²θ\n최대 ¼ (θ = 45°). 가운데 polarizer가 없으면 H → V는 0`, `V analyzer: ${fmtS(ct, 3)} × sin ${S.th}° = ${fmtS(ct * sn, 3)} → power ${((ct * sn) ** 2).toFixed(3)} = cos²θ sin²θ\nAt most ¼ (θ = 45°). Without the middle polarizer, H → V gives 0`)
      : tr(`amplitude: 1 → cos ${S.th}° = ${fmtS(ct, 3)} (축 위로 projection)\npower: ${fmtS(ct, 3)}² = ${(ct * ct).toFixed(3)} = cos²θ (Malus) · photon 하나가 통과할 확률도 ${(ct * ct).toFixed(3)}`, `amplitude: 1 → cos ${S.th}° = ${fmtS(ct, 3)} (projection on the axis)\npower: ${fmtS(ct, 3)}² = ${(ct * ct).toFixed(3)} = cos²θ (Malus) · one photon passes with probability ${(ct * ct).toFixed(3)}`);
    paint(f);
  }
  bindRange("i2th", "o2th", v => v.toFixed(0) + "°", v => { S.th = v; upd(); });
  $("b2mid").addEventListener("click", e => { S.mid = !S.mid; setPressed(e.currentTarget, S.mid); upd(); });
  S.th = +$("i2th").value; upd();
})();

/* ───────────── 3절: waveplate = slow 쪽을 Γ 늦추기, 글의 1–3 = 그림의 번호 / §3 a waveplate delays the slow part by Γ, items 1–3 = badges ───────────── */
(function () {
  const S = { G: Math.PI / 2, th: 45, inp: "H", t: 0 };
  const f = fig("cv3", w => (w >= 640 ? 340 : 720), (ctx, w, h, c) => {
    const wide = w >= 640, th = rad(S.th), J = STATES[S.inp], Jp = mv(rotM(th), J);
    const Jq = [Jp[0], cmul(Jp[1], cexp(S.G))];   /* slow 쪽만 Γ 늦춤 (전체 phase는 뺐다) / only the slow part delayed (global phase dropped) */
    const out = mv(rotM(-th), Jq), Gd = Math.round(S.G * 180 / Math.PI), pl = Gd === 90 ? "λ/4" : "λ/2";
    const r = wide ? Math.min(84, h * 0.26, w * 0.105) : Math.min(84, w * 0.2), rr = 0.95 * r;
    const c1 = wide ? [w * 0.14, 76 + r] : [w / 2, 66 + r], c2 = wide ? [w * 0.86, 76 + r] : [w / 2, h - r - 40];
    const u1 = [Math.cos(th), Math.sin(th)], u2 = [-Math.sin(th), Math.cos(th)];
    /* 다이얼: fast axis (빨강 실선), slow axis (빨강 점선), 두 쪽의 component / dial with the fast axis (red solid), slow axis (red dashed) and the two parts */
    const wdial = (cx, cy, v, Jf, nB, title) => {
      btitle(ctx, c, nB, title, cx - r - 16, cy - r - 40, 2 * r + 60);
      dial(ctx, c, cx, cy, r, false);
      line(ctx, [[cx - u1[0] * r * 1.15, cy + u1[1] * r * 1.15], [cx + u1[0] * r * 1.15, cy - u1[1] * r * 1.15]], c.fa, 1.8);
      line(ctx, [[cx - u2[0] * r * 1.15, cy + u2[1] * r * 1.15], [cx + u2[0] * r * 1.15, cy - u2[1] * r * 1.15]], c.fa, 1.2, [5, 4]);
      txt(ctx, "fast", cx + u1[0] * r * 1.2 + (u1[0] >= 0 ? 2 : -2), cy - u1[1] * r * 1.2 - 3, { color: c.fa, size: 10.5, w: "700", align: u1[0] >= 0 ? "left" : "right" });
      txt(ctx, "slow", cx + u2[0] * r * 1.2 + (u2[0] >= 0 ? 2 : -2), cy - u2[1] * r * 1.2 - 3, { color: c.fa, size: 10.5, align: u2[0] >= 0 ? "left" : "right" });
      const pts = ellPts(v, cx, cy, rr); line(ctx, pts, c.ink, 2.2); if (Math.abs(stokes(v)[3]) > 0.01) ellDir(ctx, pts, cx, cy, c.ink);
      const e = cexp(-S.t), pf = cmul(Jf[0], e)[0], ps = cmul(Jf[1], e)[0];
      line(ctx, [[cx, cy], [cx + u1[0] * pf * rr, cy - u1[1] * pf * rr]], c.sig, 4.5); line(ctx, [[cx, cy], [cx + u2[0] * ps * rr, cy - u2[1] * ps * rr]], c.miss, 4.5);
      const Ex = u1[0] * pf + u2[0] * ps, Ey = u1[1] * pf + u2[1] * ps; if (Math.hypot(Ex, Ey) > 0.03) arrow(ctx, cx, cy, cx + Ex * rr, cy - Ey * rr, c.ink, 1.8);
    };
    wdial(c1[0], c1[1], J, Jp, 1, tr(`입력 ${S.inp}: fast 쪽 + slow 쪽`, `input ${S.inp}: fast part + slow part`));
    wdial(c2[0], c2[1], out, Jq, 3, tr(`출력 ${stateName(out)}: 다시 합친 것`, `output ${stateName(out)}: the parts added again`));
    if (Gd === 180 && Math.abs(stokes(J)[3]) < 0.01) {   /* λ/2: 입력 선을 흐리게, 거울상 / λ/2: the input line, faint, and its mirror image */
      line(ctx, ellPts(J, c2[0], c2[1], rr), c.muted, 1.2, [3, 3]);
      txt(ctx, tr("점선 = 입력: fast axis에 대한 거울상", "dashed = input: mirrored about the fast axis"), c2[0], c2[1] + r + 18, { color: c.muted, size: 10.5, align: "center" });
    }
    /* 가운데: 판과, 판 앞·뒤의 두 쪽 (시간 그래프) / middle: the plate and the two parts before and after it (time plots) */
    const M = wide ? { x: w * 0.3, y: 18, w: w * 0.4, h: h - 26 } : { x: 8, y: c1[1] + r + 34, w: w - 16, h: c2[1] - r - 56 - (c1[1] + r + 34) };
    const px = M.x + M.w / 2, py = M.y + 46, ps = 30;
    ctx.save(); ctx.fillStyle = c.sigwash; ctx.strokeStyle = c.muted; ctx.lineWidth = 1.2; ctx.fillRect(px - ps, py - ps, 2 * ps, 2 * ps); ctx.strokeRect(px - ps, py - ps, 2 * ps, 2 * ps); ctx.restore();
    line(ctx, [[px - u1[0] * ps * 0.95, py + u1[1] * ps * 0.95], [px + u1[0] * ps * 0.95, py - u1[1] * ps * 0.95]], c.fa, 2.4);
    line(ctx, [[px - u2[0] * ps * 0.95, py + u2[1] * ps * 0.95], [px + u2[0] * ps * 0.95, py - u2[1] * ps * 0.95]], c.fa, 1.2, [4, 3]);
    txt(ctx, `${pl} @ ${S.th}°`, px, py + ps + 16, { color: c.ink, size: 12, w: "700", align: "center" });
    if (wide) { arrow(ctx, c1[0] + r + 40, py, px - ps - 8, py, c.muted, 1.3); arrow(ctx, px + ps + 8, py, c2[0] - r - 40, py, c.muted, 1.3); }
    const gy = py + ps + 34, gh = Math.min(120, Math.max(60, M.y + M.h - gy - 40)), gw = (M.w - 24) / 2, capY = gy + 18 + gh - 6 + 18;
    const mini = (x0, z1, z2, ghost, title) => {
      txt(ctx, title, x0, gy, { color: c.ink, size: 11, w: "600" });
      const Xm = x => x0 + x / (3 * Math.PI) * gw, y0 = gy + 18 + gh / 2 - 6, Ym = v => y0 - v * (gh / 2 - 12);
      line(ctx, [[x0, y0], [x0 + gw, y0]], c.line, 1);
      const wave = (z, col_, wd, dash) => { if (cabs2(z) < 4e-4) return; const p = []; for (let k = 0; k <= 90; k++) { const x = k / 90 * 3 * Math.PI; p.push([Xm(x), Ym(cmul(z, cexp(-x))[0])]); } line(ctx, p, col_, wd, dash); };
      if (ghost) wave(ghost, c.miss, 1.2, [2, 3]);
      wave(z1, c.sig, 2); wave(z2, c.miss, 2, [6, 3]);
      return { Xm, Ym, y0 };
    };
    mini(M.x + 4, Jp[0], Jp[1], null, tr("판 앞: fast (파랑), slow (주황)", "before: fast (blue), slow (orange)"));
    const g = mini(M.x + 20 + gw, Jq[0], Jq[1], Jp[1], tr("판 뒤", "after"));
    if (cabs2(Jp[1]) > 4e-4) {
      let xg = Math.atan2(Jp[1][1], Jp[1][0]); xg = ((xg % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); if (xg + S.G > 3 * Math.PI) xg -= 2 * Math.PI;
      const xa = xg + S.G, A2 = Math.sqrt(cabs2(Jp[1])), yy = g.Ym(A2) - 8;
      if (xg >= 0) { hbrack(ctx, g.Xm(xg), g.Xm(xa), yy, c.vio); line(ctx, [[g.Xm(xg), yy], [g.Xm(xg), g.Ym(A2)]], c.vio, 1, [2, 2]); line(ctx, [[g.Xm(xa), yy], [g.Xm(xa), g.Ym(A2)]], c.vio, 1, [2, 2]); }
      txt(ctx, `Γ = ${Gd}°`, g.Xm(Math.max(0, xg) + S.G / 2), yy - 6, { color: c.vio, size: 11.5, w: "700", align: "center" });
      badge(ctx, c, g.Xm(Math.max(0, xg) + S.G / 2) - 40, yy - 10, 2);
      fitTxt(ctx, tr("판 뒤: slow 쪽 (주황 점선)이 Γ 늦어졌다. 가는 주황 점선 = 판이 없을 때", "after: the slow part (dashed orange) is Γ behind; thin dotted orange = no plate"), M.x + 4, capY, M.w - 8, { color: c.vio, size: 11.5, w: "600" });
    } else { badge(ctx, c, M.x + 20 + gw + gw - 10, gy - 4, 2); fitTxt(ctx, tr("slow 쪽이 0 → 늦출 것이 없다: 그대로", "no slow part → nothing to delay: unchanged"), M.x + 4, capY, M.w - 8, { color: c.vio, size: 11.5, w: "600" }); }
  });
  const an = animate(f, dt => { S.t += dt * 2.2; });
  function upd() {
    const th = rad(S.th), J = STATES[S.inp], Jp = mv(rotM(th), J), out = norm(mv(wp(S.G, th), J)), Gd = Math.round(S.G * 180 / Math.PI);
    const rule = Gd === 180 ? tr(`λ/2: 선형 α → 2θ − α (H이면 2θ = ${2 * S.th}° 방향)`, `λ/2: linear α → 2θ − α (H goes to 2θ = ${2 * S.th}°)`)
      : tr("λ/4: 두 쪽의 크기가 같으면 (입력이 축과 45°) 원, 한쪽뿐이면 (축과 나란하거나 직각) 그대로", "λ/4: equal parts (input at 45° to the axis) → circle; only one part (along or across the axis) → unchanged");
    $("r3").textContent = tr(`입력 ${S.inp} → fast 쪽 ${fmtC(Jp[0])}, slow 쪽 ${fmtC(Jp[1])} (fast axis ${S.th}°)\nslow 쪽이 Γ = ${Gd}° 늦어짐 → 출력 Jones (${fmtC(out[0])}, ${fmtC(out[1])}) = ${stateName(out)}\n`, `input ${S.inp} → fast part ${fmtC(Jp[0])}, slow part ${fmtC(Jp[1])} (fast axis ${S.th}°)\nthe slow part falls Γ = ${Gd}° behind → output Jones (${fmtC(out[0])}, ${fmtC(out[1])}) = ${stateName(out)}\n`) + rule;
    paint(f); an.kick();
  }
  bindSeg("g3plate", v => { S.G = v === "q" ? Math.PI / 2 : Math.PI; upd(); });
  bindSeg("g3in", v => { S.inp = v; upd(); });
  bindRange("i3th", "o3th", v => v.toFixed(0) + "°", v => { S.th = v; upd(); });
  S.th = +$("i3th").value; upd();
})();

/* ───────────── 4절: 돌려 넣고, 작용하고, 되돌리기, 글의 1–4 = 단계 = 그림의 번호 / §4 rotate in, act, rotate back, items 1–4 = steps = badges ───────────── */
(function () {
  const S = { el: "pol", inp: "H", th: 30, u: 4, goal: 4, t: 0 };
  const GAM = { q: Math.PI / 2, h: Math.PI };
  const ELL = [C(Math.cos(Math.PI / 6)), cmul(C(Math.sin(Math.PI / 6)), cexp(Math.PI / 3))]; /* 6절 예제의 상태 ψ = 30°, φ = 60° / the state of the §6 example */
  const vin = () => (S.inp === "E" ? ELL : STATES[S.inp]);
  /* element 축에서의 작용을 s = 0 → 1로 서서히 / the action in the element's axes, gradually as s goes 0 → 1 */
  const M0 = s => (S.el === "pol" ? [[C(1), C(0)], [C(0), C(1 - s)]] : [[cexp(-s * GAM[S.el] / 2), C(0)], [C(0), cexp(s * GAM[S.el] / 2)]]);
  const ease = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  /* u = 0 → 4: 1 입력, 2 축 돌리기, 3 작용, 4 되돌리기. lab = 실험실 Jones (그리는 타원), al = 축 각도, fr = 그 축의 component
     u = 0 → 4: 1 input, 2 rotate in, 3 act, 4 rotate back. lab = Jones in lab axes (the drawn ellipse), al = frame angle, fr = components in that frame */
  function at(u) {
    const th = rad(S.th), J = vin();
    if (u <= 1) return { k: 1, lab: J, al: 0, fr: J };
    if (u <= 2) { const al = th * ease(u - 1); return { k: 2, lab: J, al, fr: mv(rotM(al), J) }; }
    const Jp = mv(rotM(th), J);
    if (u <= 3) { const Jpp = mv(M0(ease(u - 2)), Jp); return { k: 3, lab: mv(rotM(-th), Jpp), al: th, fr: Jpp }; }
    const out = mv(rotM(-th), mv(M0(1), Jp)), al = th * (1 - ease(u - 3));
    return { k: 4, lab: out, al, fr: mv(rotM(al), out) };
  }
  const CAP = () => ({ 1: tr("입력 J (실험실 축 x, y)", "input J (lab axes x, y)"), 2: tr("돌려 넣기: J′ = R(θ) J (축 x′, y′)", "rotate in: J′ = R(θ) J (axes x′, y′)"), 3: tr("작용: J″ = M₀ J′ (축마다 따로)", "act: J″ = M₀ J′ (each axis on its own)"), 4: tr("되돌리기: J_out = R(−θ) J″", "rotate back: J_out = R(−θ) J″") });
  const f = fig("cvRA", w => (w >= 640 ? 350 : 600), (ctx, w, h, c) => {
    const wide = w >= 640, st = at(S.u), k = st.k, th = rad(S.th);
    const A = wide ? { x: 0, y: 0, w: w * 0.56, h } : { x: 0, y: 0, w, h: 350 };
    const B = wide ? { x: w * 0.56 + 12, y: 0, w: w * 0.44 - 12, h } : { x: 0, y: 360, w, h: h - 360 };
    /* (가) 타원, element 축, 돌아가는 축 / (a) ellipse, element axis, the turning frame */
    const r = Math.min(A.h * 0.3, A.w * 0.32, 106), cx = A.x + A.w / 2, cy = A.y + A.h / 2 + 12, rr = 0.95 * r;
    btitle(ctx, c, k, CAP()[k], A.x + 2, A.y + 18, A.w - 4, { size: 12.5 });
    ctx.save(); ctx.strokeStyle = c.line; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); ctx.restore();
    line(ctx, [[cx - r * 1.12, cy], [cx + r * 1.12, cy]], c.line, 1); line(ctx, [[cx, cy - r * 1.12], [cx, cy + r * 1.12]], c.line, 1);
    txt(ctx, "x", cx + r * 1.12 + 4, cy + 4, { color: c.muted, size: 11 }); txt(ctx, "y", cx + 4, cy - r * 1.12 - 2, { color: c.muted, size: 11 });
    /* element 축 (빨강: polarizer 축은 실선, fast axis는 점선) / the element's axis (red: polarizer axis solid, fast axis dashed) */
    const ea = [Math.cos(th), Math.sin(th)];
    line(ctx, [[cx - ea[0] * r * 1.25, cy + ea[1] * r * 1.25], [cx + ea[0] * r * 1.25, cy - ea[1] * r * 1.25]], c.fa, 2.2, S.el === "pol" ? null : [7, 4]);
    const nm = S.el === "pol" ? tr("polarizer 축", "polarizer axis") : "fast axis";
    txt(ctx, `${nm} θ = ${S.th}°`, cx + ea[0] * r * 1.3 + (ea[0] >= 0 ? 4 : -4), cy - ea[1] * r * 1.3 - 4, { color: c.fa, size: 11, w: "700", align: ea[0] >= 0 ? "left" : "right" });
    /* 3단계 이후: 입력 타원을 흐리게 / from step 3 on: the input ellipse, faint */
    if (k >= 3) line(ctx, ellPts(vin(), cx, cy, rr), c.muted, 1.2, [3, 3]);
    /* 돌아가는 축 x′, y′와 그 축에 맞춘 상자 / the turning frame x′, y′ and the box aligned with it */
    const u1 = [Math.cos(st.al), Math.sin(st.al)], u2 = [-Math.sin(st.al), Math.cos(st.al)], A1 = Math.sqrt(cabs2(st.fr[0])), A2 = Math.sqrt(cabs2(st.fr[1]));
    if (k >= 2) {
      const P = (s1, s2) => [cx + (u1[0] * s1 + u2[0] * s2) * rr, cy - (u1[1] * s1 + u2[1] * s2) * rr];
      ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = c.muted; ctx.lineWidth = 1.2; ctx.beginPath();
      [[A1, A2], [-A1, A2], [-A1, -A2], [A1, -A2], [A1, A2]].forEach(([p, q], i) => { const z = P(p, q); i ? ctx.lineTo(z[0], z[1]) : ctx.moveTo(z[0], z[1]); }); ctx.stroke(); ctx.restore();
      arrow(ctx, cx - u1[0] * r * 1.08, cy + u1[1] * r * 1.08, cx + u1[0] * r * 1.08, cy - u1[1] * r * 1.08, c.ink, 1.6);
      arrow(ctx, cx - u2[0] * r * 1.08, cy + u2[1] * r * 1.08, cx + u2[0] * r * 1.08, cy - u2[1] * r * 1.08, c.ink, 1.6);
      if (Math.abs(st.al) > 0.06) {   /* 실험실 축과 겹치면 이름을 쓰지 않는다 / no names when the frame sits on the lab axes */
        txt(ctx, "x′", cx + u1[0] * r * 1.17 - u2[0] * 15, cy - u1[1] * r * 1.17 + u2[1] * 15 + 4, { color: c.ink, size: 12, w: "700", align: "center" });
        txt(ctx, "y′", cx + u2[0] * r * 1.2 - u1[0] * 12, cy - u2[1] * r * 1.2 + u1[1] * 12 + 4, { color: c.ink, size: 12, w: "700", align: "center" });
      }
    }
    line(ctx, ellPts(st.lab, cx, cy, rr), c.ink, 2.2);
    /* 지금의 field와 x′, y′ 위로의 projection (파랑 = 축 방향, 주황 = 축에 직각) / the field now and its projections on x′, y′ (blue = along, orange = across) */
    const [Ex, Ey] = fieldAt(st.lab, S.t);
    if (k >= 2) {
      const p1 = Ex * u1[0] + Ey * u1[1], p2 = Ex * u2[0] + Ey * u2[1];
      line(ctx, [[cx, cy], [cx + u1[0] * p1 * rr, cy - u1[1] * p1 * rr]], c.sig, 4.5);
      line(ctx, [[cx, cy], [cx + u2[0] * p2 * rr, cy - u2[1] * p2 * rr]], c.miss, 4.5);
    }
    if (Math.hypot(Ex, Ey) > 0.02) arrow(ctx, cx, cy, cx + Ex * rr, cy - Ey * rr, c.ink, 1.8);
    const P2 = cabs2(st.lab[0]) + cabs2(st.lab[1]);
    fitTxt(ctx, `${S.el === "pol" ? "polarizer" : S.el === "q" ? "λ/4" : "λ/2"} @ ${S.th}° · power |J|² = ${P2.toFixed(3)}`, A.x + 4, A.y + A.h - 8, A.w - 8, { color: c.ink, size: 11.5, mono: true });
    /* (나) 두 component를 complex plane의 화살표로 / (b) the two components as arrows on dials (complex plane) */
    const lab = k === 1 || k === 4 ? [tr("a (x 방향)", "a (x)"), tr("b (y 방향)", "b (y)")] : [tr("a′ (축 방향)", "a′ (along)"), tr("b′ (축에 직각)", "b′ (across)")];
    fitTxt(ctx, k === 1 || k === 4 ? tr("실험실 축의 component", "components in the lab axes") : tr("element 축의 component", "components in the element's axes"), B.x + 4, B.y + 16, B.w - 8, { color: c.ink, size: 12, w: "600" });
    fitTxt(ctx, tr("화살표 길이 = 크기, 각도 = phase", "arrow length = size, angle = phase"), B.x + 4, B.y + 32, B.w - 8, { color: c.muted, size: 10.5 });
    const rd = Math.min(B.w * 0.19, (B.h - 120) / 2.1, 62), cyd = B.y + 54 + rd;
    [st.fr[0], st.fr[1]].forEach((z, i) => {
      const dx = B.x + B.w * (i ? 0.73 : 0.27), col_ = i ? c.miss : c.sig;
      ctx.save(); ctx.strokeStyle = c.line; ctx.beginPath(); ctx.arc(dx, cyd, rd, 0, 7); ctx.stroke(); ctx.restore();
      line(ctx, [[dx - rd, cyd], [dx + rd, cyd]], c.line, 1); line(ctx, [[dx, cyd - rd], [dx, cyd + rd]], c.line, 1);
      txt(ctx, "Re", dx + rd + 3, cyd + 4, { color: c.muted, size: 9.5 }); txt(ctx, "Im", dx + 3, cyd - rd - 3, { color: c.muted, size: 9.5 });
      if (Math.hypot(z[0], z[1]) > 0.02) arrow(ctx, dx, cyd, dx + z[0] * rd, cyd - z[1] * rd, col_, 2.6); else dot(ctx, dx, cyd, 3, col_);
      txt(ctx, lab[i], dx, cyd + rd + 18, { color: col_, size: 11.5, align: "center", w: "700" });
      txt(ctx, fmtC(z), dx, cyd + rd + 34, { color: c.ink, size: 11.5, align: "center", mono: true });
    });
    const yt = cyd + rd + 60;
    if (yt < B.y + B.h - 4) txt(ctx, `|a|² + |b|² = ${(cabs2(st.fr[0]) + cabs2(st.fr[1])).toFixed(3)}`, B.x + B.w / 2, yt, { color: c.ink, size: 11.5, align: "center", mono: true, w: "600" });
  });
  const segSt = k => document.querySelectorAll("#gRAst button").forEach(b => setPressed(b, +b.dataset.v === k));
  function upd(repaint = true) {
    const th = rad(S.th), J = vin(), Jp = mv(rotM(th), J), Jpp = mv(M0(1), Jp), out = mv(rotM(-th), Jpp), T = cabs2(out[0]) + cabs2(out[1]), k = at(S.u).k;
    const vec = p => `(${fmtC(p[0])}, ${fmtC(p[1])})`, nm = S.el === "pol" ? "polarizer" : S.el === "q" ? "λ/4" : "λ/2", inp = S.inp === "E" ? tr("타원 ψ = 30°, φ = 60°", "ellipse ψ = 30°, φ = 60°") : S.inp;
    const thIn = { H: 0, D: 45 }[S.inp];
    let tail;
    if (S.el !== "pol") tail = tr(`: waveplate는 빛을 잃지 않는다 → 출력 ${stateName(out)}`, `: a waveplate loses no light → output ${stateName(out)}`);
    else if (thIn !== undefined) tail = ` = cos²(${S.th}° − ${thIn}°) (Malus)`;
    else if (S.inp === "R") tail = tr(": 어떤 θ에서나 ½ (circular polarization)", ": ½ at every θ (circular light)");
    else tail = " = |a cos θ + b sin θ|²";
    const L = {
      1: tr(`1 · 입력 J = ${vec(J)} (${inp}) · ${nm}, 축 θ = ${S.th}°`, `1 · input J = ${vec(J)} (${inp}) · ${nm}, axis θ = ${S.th}°`),
      2: tr(`2 · J′ = R(θ)J = ${vec(Jp)}: 축 방향 (파랑) ${fmtC(Jp[0])}, 축에 직각 (주황) ${fmtC(Jp[1])}`, `2 · J′ = R(θ)J = ${vec(Jp)}: along the axis (blue) ${fmtC(Jp[0])}, across it (orange) ${fmtC(Jp[1])}`),
      3: S.el === "pol" ? tr(`3 · polarizer M₀ = diag(1, 0): 축 방향만 남는다 → J″ = ${vec(Jpp)}`, `3 · polarizer M₀ = diag(1, 0): only the along-axis part stays → J″ = ${vec(Jpp)}`)
        : tr(`3 · ${nm}: 파랑은 Γ/2 앞으로, 주황 (축에 직각)은 Γ/2 뒤로 → 차이 Γ = ${S.el === "q" ? 90 : 180}°, J″ = ${vec(Jpp)}, 크기는 그대로`, `3 · ${nm}: blue moves Γ/2 ahead, orange (across) Γ/2 behind → difference Γ = ${S.el === "q" ? 90 : 180}°, J″ = ${vec(Jpp)}, sizes unchanged`),
      4: tr(`4 · J_out = R(−θ)J″ = ${vec(out)} → T = |J_out|² = ${T.toFixed(3)}`, `4 · J_out = R(−θ)J″ = ${vec(out)} → T = |J_out|² = ${T.toFixed(3)}`) + tail
    };
    const lines = k === 4 ? [L[4]] : [L[k]];
    if (k === 4) { const M = matMul(rotM(-th), matMul(M0(1), rotM(th))); lines.push(`M(θ) = R(−θ) M₀ R(θ) = [[${fmtC(M[0][0])}, ${fmtC(M[0][1])}], [${fmtC(M[1][0])}, ${fmtC(M[1][1])}]]`); }
    $("rRA").textContent = lines.join("\n"); segSt(k); if (repaint) paint(f);
  }
  /* 재생: u를 from에서 to까지 (움직임 줄이기 설정이면 바로) / play: move u from `from` to `to` (at once with reduced motion) */
  function go(from, to) { S.u = REDUCED ? to : from; S.goal = to; upd(); an.kick(); }
  const an = animate(f, dt => { S.t += dt * 2.5; if (S.u < S.goal) { const k0 = at(S.u).k; S.u = Math.min(S.goal, S.u + dt * 0.7); if (at(S.u).k !== k0 || S.u === S.goal) upd(false); } });
  bindSeg("gRAel", v => { S.el = v; upd(); });
  bindSeg("gRAin", v => { S.inp = v; upd(); });
  bindRange("iRAth", "oRAth", v => v.toFixed(0) + "°", v => { S.th = v; upd(); });
  bindSeg("gRAst", v => go(+v - 1, +v));
  $("bRAplay").addEventListener("click", () => go(0, 4));
  S.th = +$("iRAth").value; upd();
})();

/* ───────────── 5–7절 공통: 끌어서 돌리는 구 / §5–7 shared: a draggable sphere ───────────── */
/* 점 p = [S1, S2, S3] → 화면 [x, y, 깊이] (깊이 > 0이면 구의 뒤쪽) / point p → screen [x, y, depth] (depth > 0 = back of the sphere) */
function sphProj(view, p, cx, cy, R) {
  const cw = Math.cos(view.yaw), sw = Math.sin(view.yaw), cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
  const x1 = p[0] * cw - p[1] * sw, y1 = p[0] * sw + p[1] * cw, y2 = y1 * cp - p[2] * sp, z2 = y1 * sp + p[2] * cp;
  return [cx + x1 * R, cy - z2 * R, y2];
}
/* 구, 적도와 두 자오선, 여섯 상태 이름 (axesOn이면 S1, S2, S3 축도) / the sphere, equator, two meridians, six state names (and the axes if axesOn) */
function sphDraw(ctx, c, view, cx, cy, R, axesOn, axisCols) {
  ctx.save(); const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R); g.addColorStop(0, c.sigwash); g.addColorStop(1, c.wash);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
  const circ = (fn, col_) => { let prev = null; for (let k = 0; k <= 96; k++) { const t = k / 96 * 2 * Math.PI, p = sphProj(view, fn(t), cx, cy, R); if (prev) line(ctx, [[prev[0], prev[1]], [p[0], p[1]]], col_, p[2] > 0 ? 0.6 : 1.2, p[2] > 0 ? [3, 3] : null); prev = p; } };
  circ(t => [Math.cos(t), Math.sin(t), 0], c.muted); circ(t => [Math.cos(t), 0, Math.sin(t)], c.line); circ(t => [0, Math.cos(t), Math.sin(t)], c.line);
  if (axesOn) {
    const cols = axisCols || [c.muted, c.muted, c.muted];
    [[[1, 0, 0], "S1"], [[0, 1, 0], "S2"], [[0, 0, 1], "S3"]].forEach(([p, nm], i) => { const a = sphProj(view, p.map(v => -v), cx, cy, R), b = sphProj(view, p.map(v => v * 1.32), cx, cy, R); line(ctx, [[a[0], a[1]], [b[0], b[1]]], cols[i], 1, [2, 3]); txt(ctx, nm, b[0], b[1] + 4, { color: cols[i], size: 10.5, w: "700", align: "center" }); });
  }
  [["H", [1, 0, 0]], ["V", [-1, 0, 0]], ["D", [0, 1, 0]], ["A", [0, -1, 0]], ["R", [0, 0, 1]], ["L", [0, 0, -1]]].forEach(([s, p]) => { const q = sphProj(view, p.map(v => v * 1.13), cx, cy, R); txt(ctx, s, q[0], q[1] + 4, { color: q[2] > 0 ? c.muted : c.ink, size: 12, w: "700", align: "center" }); });
}
/* 구를 끌어서 돌리기. geo()는 마지막에 그린 구의 {cx, cy, R} / drag to rotate; geo() returns {cx, cy, R} of the last drawing */
function sphDrag(f, view, geo) {
  dragOn(f, (x, y) => { const g = geo(); return g && Math.hypot(x - g.cx, y - g.cy) < g.R * 1.15 ? { x, y, yaw: view.yaw, pitch: view.pitch } : null; },
    (st, x, y) => { view.yaw = st.yaw + (x - st.x) / 120; view.pitch = Math.max(-1.4, Math.min(1.4, st.pitch + (y - st.y) / 120)); paint(f); });
}
/* 구 위의 곡선 (뒤쪽은 점선) / a curve on the sphere (dashed on the back) */
function sphCurve(ctx, view, pts, cx, cy, R, color, wd) {
  let prev = null; pts.forEach(p => { const q = sphProj(view, p, cx, cy, R); if (prev) line(ctx, [[prev[0], prev[1]], [q[0], q[1]]], color, q[2] > 0 ? wd * 0.5 : wd, q[2] > 0 ? [3, 3] : null); prev = q; });
}
/* 축 n 둘레로 a만큼 돌리기 (Rodrigues) / rotate v about the unit axis n by a (Rodrigues) */
function rotAbout(v, n, a) {
  const c = Math.cos(a), s = Math.sin(a), d = n[0] * v[0] + n[1] * v[1] + n[2] * v[2], x = [n[1] * v[2] - n[2] * v[1], n[2] * v[0] - n[0] * v[2], n[0] * v[1] - n[1] * v[0]];
  return [0, 1, 2].map(i => v[i] * c + x[i] * s + n[i] * d * (1 - c));
}

/* ───────────── 5절: Poincaré sphere, 글의 1–4 = 그림의 번호 / §5 Poincaré sphere, items 1–4 = badges ───────────── */
(function () {
  const S = { G: Math.PI / 2, th: 20, inp: "H", trace: true };
  const view = { yaw: -0.6, pitch: 0.35 };
  let geo = null;
  const f = fig("cv4", w => (w >= 640 ? 390 : Math.round(Math.min(w * 0.36, 160) * 2.64 + 180)), (ctx, w, h, c) => {
    const wide = w >= 640, R = wide ? Math.min(h * 0.36, w * 0.2) : Math.min(w * 0.36, 160), cx = wide ? w * 0.36 : w / 2, cy = wide ? h / 2 + 6 : R * 1.32 + 16;
    geo = { cx, cy, R };
    sphDraw(ctx, c, view, cx, cy, R, true);
    const P = p => sphProj(view, p, cx, cy, R), th = rad(S.th), n = [Math.cos(2 * th), Math.sin(2 * th), 0];
    const si = stokes(STATES[S.inp]).slice(1), so = stokes(mv(wp(S.G, th), STATES[S.inp])).slice(1);
    /* ④ θ를 0 → 180° 돌릴 때 출력의 길 (초록 선) / ④ the output's path as θ goes 0 → 180° (green line) */
    if (S.trace) { const tp = []; for (let k = 0; k <= 360; k++) { const s = stokes(mv(wp(S.G, rad(k / 2)), STATES[S.inp])); tp.push([s[1], s[2], s[3]]); } sphCurve(ctx, view, tp, cx, cy, R, c.ok, 1.8); const q = P(tp[130]); badge(ctx, c, q[0] + 13, q[1] - 6, 4); }
    /* ② waveplate 축 (빨강, 적도 위 2θ)과 2θ arc / ② the waveplate axis (red, on the equator at 2θ) and the 2θ arc */
    const o = P([0, 0, 0]), a1 = P(n); arrow(ctx, o[0], o[1], a1[0], a1[1], c.fa, 2.4);
    if (S.th > 1) { const ap = []; for (let k = 0; k <= 30; k++) { const t = k / 30 * 2 * th; ap.push([0.3 * Math.cos(t), 0.3 * Math.sin(t), 0]); } sphCurve(ctx, view, ap, cx, cy, R, c.fa, 1.5); const m = P([0.42 * Math.cos(th), 0.42 * Math.sin(th), 0]); txt(ctx, `2θ = ${2 * S.th}°`, m[0], m[1] + 4, { color: c.fa, size: 10.5, w: "700", align: "center" }); }
    badge(ctx, c, a1[0] + 12, a1[1] + 10, 2);
    /* ③ 입력 → 출력: 축 둘레로 Γ (보라 arc) / ③ input → output: Γ about the axis (violet arc) */
    if (Math.hypot(si[0] - so[0], si[1] - so[1], si[2] - so[2]) > 0.03) {
      const e1 = rotAbout(si, n, S.G), e2 = rotAbout(si, n, -S.G), sg = Math.hypot(e1[0] - so[0], e1[1] - so[1], e1[2] - so[2]) < Math.hypot(e2[0] - so[0], e2[1] - so[1], e2[2] - so[2]) ? 1 : -1;
      const arc = []; for (let k = 0; k <= 40; k++) arc.push(rotAbout(si, n, sg * S.G * k / 40).map(v => v * 1.0));
      sphCurve(ctx, view, arc, cx, cy, R, c.vio, 2.6);
      const qa = P(arc[38]), qb = P(arc[40]); arrow(ctx, qa[0], qa[1], qb[0], qb[1], c.vio, 2.6);
      const qm = P(arc[20]); txt(ctx, `Γ = ${Math.round(S.G * 180 / Math.PI)}°`, qm[0] + 8, qm[1] - 8, { color: c.vio, size: 11.5, w: "700" }); badge(ctx, c, qm[0] - 6, qm[1] - 14, 3);
    } else { const q = P(si); txt(ctx, tr("입력이 축 위: 움직이지 않는다", "input on the axis: does not move"), q[0], q[1] - 16, { color: c.vio, size: 11, w: "700", align: "center" }); }
    const pi = P(si), po = P(so); dot(ctx, pi[0], pi[1], 6, c.ink, c.bg); dot(ctx, po[0], po[1], 7, c.ok, c.ink);
    /* ① 세 축 = 점의 좌표 / ① the three axes = the point's coordinates */
    const s3 = P([0, 0, 1.32]); badge(ctx, c, s3[0] + 20, s3[1], 1);
    /* 범례 / legend */
    const LG = [[c.muted, tr("S1, S2, S3 축 = 점의 좌표 (s1, s2, s3)", "S1, S2, S3 axes = the point's coordinates (s1, s2, s3)")], [c.ink, tr("검은 점 = 입력", "black dot = input")], [c.ok, tr("초록 점 = 출력", "green dot = output")], [c.fa, tr("빨간 화살표 = waveplate 축 (적도 위 2θ)", "red arrow = waveplate axis (equator, 2θ)")], [c.vio, tr("보라 arc = 축 둘레로 Γ 회전", "violet arc = rotation by Γ about the axis")], [c.ok, tr("초록 선 = θ를 0 → 180° 돌릴 때 출력의 길", "green line = output path as θ goes 0 → 180°")]];
    const lx = wide ? w * 0.66 : 10, ly = wide ? 40 : cy + R * 1.32 + 22, lw = wide ? w * 0.34 - 8 : w - 20;
    LG.forEach(([col_, s], i) => fitTxt(ctx, s, lx, ly + i * 17, lw, { color: col_, size: 11, w: "600" }));
    txt(ctx, tr("구를 끌어서 돌려 보세요", "drag the sphere to rotate it"), wide ? 10 : w - 10, wide ? h - 10 : ly - 12 + LG.length * 17 + 14, { color: c.muted, size: 10.5, align: wide ? "left" : "right" });
  });
  sphDrag(f, view, () => geo);
  function upd() {
    const so = stokes(mv(wp(S.G, rad(S.th)), STATES[S.inp])), si = stokes(STATES[S.inp]), pl = S.G === Math.PI ? "λ/2" : "λ/4";
    $("r4").textContent = tr(`${pl} @ ${S.th}° · 입력 ${S.inp} (${fmtS(si[1])}, ${fmtS(si[2])}, ${fmtS(si[3])}) → 출력 (${fmtS(so[1])}, ${fmtS(so[2])}, ${fmtS(so[3])})\n축: 적도 위 2θ = ${2 * S.th}° · 회전 Γ = ${S.G === Math.PI ? 180 : 90}°`,
      `${pl} @ ${S.th}° · input ${S.inp} (${fmtS(si[1])}, ${fmtS(si[2])}, ${fmtS(si[3])}) → output (${fmtS(so[1])}, ${fmtS(so[2])}, ${fmtS(so[3])})\naxis: on the equator at 2θ = ${2 * S.th}° · rotation Γ = ${S.G === Math.PI ? 180 : 90}°`);
    paint(f);
  }
  bindSeg("g4plate", v => { S.G = v === "q" ? Math.PI / 2 : Math.PI; upd(); });
  bindSeg("g4in", v => { S.inp = v; upd(); });
  bindRange("i4th", "o4th", v => v.toFixed(0) + "°", v => { S.th = v; upd(); });
  $("b4trace").addEventListener("click", e => { S.trace = !S.trace; setPressed(e.currentTarget, !S.trace); upd(); });
  S.th = +$("i4th").value; upd();
})();

/* ───────────── 6절: Jones (a, b) → analyzer 여섯 → Stokes → 구 위의 점, 글의 1–4 = 단계 = 그림의 번호 / §6 Jones (a, b) → six analyzers → Stokes → the point, items 1–4 = steps = badges ───────────── */
(function () {
  const S = { psi: 30, phi: 60, st: 4, lin: null, turn: false, trail: [], t: 0 };
  const view = { yaw: -0.62, pitch: 0.38 };
  let geo = null;
  const jv = () => (S.lin !== null ? [C(Math.cos(rad(S.lin))), C(Math.sin(rad(S.lin)))] : [C(Math.cos(rad(S.psi))), cmul(C(Math.sin(rad(S.psi))), cexp(rad(S.phi)))]);
  /* analyzer 여섯 개의 power (입력 power 1). R은 ⟨R| = (1, i)/√2로 projection / the six analyzer powers; R projects with ⟨R| = (1, i)/√2 */
  function powers(J) {
    const [a, b] = J, ib = cmul(C(0, 1), b), neg = z => [-z[0], -z[1]], h = z => cabs2(z) / 2;
    return { H: cabs2(a), V: cabs2(b), D: h(cadd(a, b)), A: h(cadd(a, neg(b))), R: h(cadd(a, ib)), L: h(cadd(a, neg(ib))) };
  }
  const PAIRS = [["H", "V", "S1"], ["D", "A", "S2"], ["R", "L", "S3"]];
  const f = fig("cvJS", w => (w >= 700 ? 350 : 640), (ctx, w, h, c) => {
    const J = jv(), I = powers(J), s = stokes(J), st = S.st, wide = w >= 700, COL = [c.sig, c.ok, c.fa];
    const P0 = wide ? { x: 0, y: 0, w: w * 0.25, h } : { x: 0, y: 0, w: w * 0.42, h: 300 };
    const P1 = wide ? { x: w * 0.25 + 6, y: 0, w: w * 0.35 - 6, h } : { x: w * 0.42 + 6, y: 0, w: w * 0.58 - 6, h: 300 };
    const P2 = wide ? { x: w * 0.6 + 6, y: 0, w: w * 0.4 - 6, h } : { x: 0, y: 310, w, h: h - 310 };
    /* ① 타원 (검정) / ① the ellipse (black) */
    const r = Math.min(P0.w * 0.38, 84), ex = P0.x + P0.w / 2, ey = P0.y + 50 + r;
    btitle(ctx, c, 1, S.lin !== null ? tr(`선형 θ = ${S.lin.toFixed(0)}°`, `linear θ = ${S.lin.toFixed(0)}°`) : `ψ = ${S.psi}°, φ = ${S.phi}°`, P0.x + 2, P0.y + 18, P0.w - 4);
    dial(ctx, c, ex, ey, r); const pts = ellPts(J, ex, ey, 0.95 * r); line(ctx, pts, c.ink, 2.2); if (Math.abs(s[3]) > 0.01) ellDir(ctx, pts, ex, ey, c.ink);
    const [Ex, Ey] = fieldAt(J, S.t); if (Math.hypot(Ex, Ey) > 0.03) arrow(ctx, ex, ey, ex + Ex * 0.95 * r, ey - Ey * 0.95 * r, c.ink, 1.6);
    txt(ctx, `a = ${fmtC(J[0])}`, ex, ey + r + 26, { color: c.ink, size: 11.5, align: "center", mono: true, w: "600" });
    txt(ctx, `b = ${fmtC(J[1])}`, ex, ey + r + 44, { color: c.ink, size: 11.5, align: "center", mono: true, w: "600" });
    /* ② analyzer 여섯 개, ③ 세 개의 차 / ② six analyzers, ③ three differences */
    btitle(ctx, c, 2, tr("analyzer 여섯 개의 power (입력 1)", "six analyzer powers (input 1)"), P1.x + 2, P1.y + 18, P1.w - 4, { color: st >= 2 ? c.ink : c.muted });
    const gw = P1.w / 3, top = P1.y + 46, Hb = Math.min(100, P1.h * 0.3), yb = top + Hb;
    PAIRS.forEach(([p, q, sn], k) => {
      const gx = P1.x + k * gw, bw = Math.min(26, gw * 0.26);
      [[p, gx + gw * 0.5 - bw - 6], [q, gx + gw * 0.5 + 6]].forEach(([nm, x0]) => {
        ctx.save(); ctx.globalAlpha = st >= 2 ? 1 : 0.25; ctx.fillStyle = c.line; ctx.fillRect(x0, top, bw, Hb);
        ctx.fillStyle = COL[k]; ctx.globalAlpha = st >= 2 ? (nm === p ? 0.9 : 0.45) : 0.12; ctx.fillRect(x0, yb - I[nm] * Hb, bw, I[nm] * Hb); ctx.restore();
        txt(ctx, nm, x0 + bw / 2, yb + 15, { color: c.ink, size: 11.5, align: "center", w: "700" });
        if (st >= 2) txt(ctx, I[nm].toFixed(2), x0 + bw / 2, yb - I[nm] * Hb - 4, { color: c.ink, size: 9.5, align: "center", mono: true });
      });
      if (st >= 3) { /* 부호 있는 막대: 가운데가 0 / a signed bar, zero in the middle */
        const v = s[k + 1], mx = gx + gw / 2, half = gw * 0.42, y = yb + 58;
        line(ctx, [[mx - half, y], [mx + half, y]], c.line, 1); line(ctx, [[mx, y - 7], [mx, y + 7]], c.muted, 1);
        ctx.save(); ctx.fillStyle = COL[k]; ctx.fillRect(Math.min(mx, mx + v * half), y - 5, Math.abs(v) * half, 10); ctx.restore();
        txt(ctx, `${sn} = ${Math.abs(v) < 0.005 ? "" : v > 0 ? "+" : "−"}${Math.abs(v).toFixed(2)}`, mx, y + 24, { color: COL[k], size: 11.5, align: "center", mono: true, w: "700" });
        txt(ctx, `${p} − ${q}`, mx, y + 39, { color: c.muted, size: 10, align: "center" });
      }
    });
    if (st >= 3) btitle(ctx, c, 3, tr("짝끼리 빼기: S1, S2, S3", "subtract the pairs: S1, S2, S3"), P1.x + 2, yb + 36, P1.w - 4, { size: 11.5 });
    else txt(ctx, st < 2 ? tr("2단계에서 보인다", "shown from step 2") : tr("3단계: 짝끼리 빼기", "step 3: subtract the pairs"), P1.x + P1.w / 2, yb + 50, { color: c.muted, size: 11, align: "center" });
    /* ④ 구 위의 점 / ④ the point on the sphere */
    const R = Math.min(P2.w * 0.33, P2.h * 0.34, 116), cx = P2.x + P2.w * 0.5, cy = P2.y + P2.h / 2 + 14;
    geo = { cx, cy, R };
    btitle(ctx, c, 4, tr("구 위의 점 (S1, S2, S3)", "the point (S1, S2, S3) on the sphere"), P2.x + 2, P2.y + 18, P2.w - 4, { color: st >= 4 ? c.ink : c.muted });
    ctx.save(); if (st < 4) ctx.globalAlpha = 0.35; sphDraw(ctx, c, view, cx, cy, R, true, COL); ctx.restore();
    if (S.trail.length > 1) sphCurve(ctx, view, S.trail, cx, cy, R, c.ink, 2.4);
    if (S.lin !== null) [[1, 0, 0], [-1, 0, 0]].forEach(p => { const q = sphProj(view, p, cx, cy, R); ctx.save(); ctx.strokeStyle = c.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(q[0], q[1], 9, 0, 7); ctx.stroke(); ctx.restore(); });
    if (st >= 4) {
      const p = [s[1], s[2], s[3]], o = sphProj(view, [0, 0, 0], cx, cy, R);
      /* 세 좌표를 차례로: S1 축을 따라, 그다음 S2, 그다음 S3 / the three coordinates in turn: along S1, then S2, then S3 */
      const q1 = sphProj(view, [p[0], 0, 0], cx, cy, R), q2 = sphProj(view, [p[0], p[1], 0], cx, cy, R), q3 = sphProj(view, p, cx, cy, R);
      line(ctx, [[o[0], o[1]], [q1[0], q1[1]]], c.sig, 2.6); line(ctx, [[q1[0], q1[1]], [q2[0], q2[1]]], c.ok, 2.6); line(ctx, [[q2[0], q2[1]], [q3[0], q3[1]]], c.fa, 2.6);
      line(ctx, [[o[0], o[1]], [q3[0], q3[1]]], c.ink, 1, [3, 3]);
      /* 2ψ: H에서 점까지의 각도 (반지름 0.32의 arc) / 2ψ: the angle from H to the point (an arc of radius 0.32) */
      const om = Math.acos(Math.max(-1, Math.min(1, p[0])));
      if (om > 0.06 && om < Math.PI - 0.06) {
        const arc = []; for (let k = 0; k <= 30; k++) { const t = k / 30, a1 = Math.sin((1 - t) * om) / Math.sin(om), a2 = Math.sin(t * om) / Math.sin(om); const v = [a1 + a2 * p[0], a2 * p[1], a2 * p[2]].map(x => 0.32 * x); const q = sphProj(view, v, cx, cy, R); arc.push([q[0], q[1]]); }
        line(ctx, arc, c.ink, 1.6); const m = arc[15]; txt(ctx, `2ψ = ${(om * 180 / Math.PI).toFixed(0)}°`, m[0] + (m[0] - o[0]) * 0.6, m[1] + (m[1] - o[1]) * 0.6 + 4, { color: c.ink, size: 11, w: "700", align: "center", mono: true });
      }
      dot(ctx, q3[0], q3[1], 6.5, c.ink, c.bg);
    } else txt(ctx, tr("4단계에서 점이 보인다", "the point appears at step 4"), cx, cy + R + 22, { color: c.muted, size: 11, align: "center" });
    txt(ctx, tr("구를 끌어서 돌려 보세요", "drag to rotate"), P2.x + P2.w - 4, P2.y + P2.h - 6, { color: c.muted, size: 10.5, align: "right" });
  });
  sphDrag(f, view, () => geo);
  const setR = (id, v) => { $(id).value = v; $(id.replace(/^i/, "o")).textContent = v + "°"; };
  const btn = $("bJSturn"), LAB = [tr("▶ polarizer 돌리기", "▶ Turn a polarizer"), tr("❚❚ 멈춤", "❚❚ Pause")];
  function stopTurn() { S.turn = false; btn.textContent = LAB[0]; setPressed(btn, false); }
  function upd(repaint = true) {
    const J = jv(), I = powers(J), s = stokes(J), f3 = v => fmtS(v, 3);
    let t;
    if (S.lin !== null) {
      t = tr(`polarizer θ = ${S.lin.toFixed(0)}° → 구 위에서는 적도를 따라 2θ = ${(2 * S.lin).toFixed(0)}°: (cos 2θ, sin 2θ, 0) = (${f3(s[1])}, ${f3(s[2])}, 0)\nθ = 90° (V) → 2θ = 180°: H의 정반대`,
        `polarizer θ = ${S.lin.toFixed(0)}° → on the sphere 2θ = ${(2 * S.lin).toFixed(0)}° along the equator: (cos 2θ, sin 2θ, 0) = (${f3(s[1])}, ${f3(s[2])}, 0)\nθ = 90° (V) → 2θ = 180°: opposite H`);
    } else {
      const L = [
        tr(`1 · a = cos ψ = ${fmtC(J[0])}, b = sin ψ에 phase φ = ${fmtC(J[1])}`, `1 · a = cos ψ = ${fmtC(J[0])}, b = sin ψ with phase φ = ${fmtC(J[1])}`),
        `2 · I_H = ${I.H.toFixed(3)}, I_V = ${I.V.toFixed(3)} · I_D = ${I.D.toFixed(3)}, I_A = ${I.A.toFixed(3)} · I_R = ${I.R.toFixed(3)}, I_L = ${I.L.toFixed(3)}`,
        `3 · S1 = ${f3(s[1])}, S2 = ${f3(s[2])}, S3 = ${f3(s[3])}`,
        tr(`4 · 점 (${f3(s[1])}, ${f3(s[2])}, ${f3(s[3])}): H에서 2ψ = ${2 * S.psi}°, ${s[3] > 0.005 ? "적도 위 (R 쪽)" : s[3] < -0.005 ? "적도 아래 (L 쪽)" : "적도 위의 선형"}, 길이 = DOP = 1`, `4 · point (${f3(s[1])}, ${f3(s[2])}, ${f3(s[3])}): 2ψ = ${2 * S.psi}° from H, ${s[3] > 0.005 ? "above the equator (R side)" : s[3] < -0.005 ? "below the equator (L side)" : "linear, on the equator"}, length = DOP = 1`)];
      t = L.slice(0, S.st).join("\n");
    }
    $("rJS").textContent = t; if (repaint) paint(f);
  }
  const an = animate(f, dt => {
    S.t += dt * 2.5;
    if (S.turn) { S.lin = Math.min(180, S.lin + dt * 30); const a = rad(2 * S.lin); S.trail.push([Math.cos(a), Math.sin(a), 0]); if (S.lin >= 180) stopTurn(); upd(false); }
  });
  const loose = () => { S.lin = null; S.trail = []; stopTurn(); };
  bindRange("iJSpsi", "oJSpsi", v => v.toFixed(0) + "°", v => { S.psi = v; loose(); document.querySelectorAll("#gJSpre button").forEach(b => setPressed(b, false)); upd(); });
  bindRange("iJSphi", "oJSphi", v => v.toFixed(0) + "°", v => { S.phi = v; loose(); document.querySelectorAll("#gJSpre button").forEach(b => setPressed(b, false)); upd(); });
  bindSeg("gJSpre", k => { const P = { H: [0, 0], V: [90, 0], D: [45, 0], A: [45, 180], R: [45, -90], L: [45, 90] }[k]; S.psi = P[0]; S.phi = P[1]; setR("iJSpsi", P[0]); setR("iJSphi", P[1]); loose(); upd(); });
  bindSeg("gJSst", v => { S.st = +v; upd(); });
  btn.addEventListener("click", () => {
    if (S.turn) { stopTurn(); upd(); return; }
    if (S.lin === null || S.lin >= 180) { S.lin = 0; S.trail = [[1, 0, 0]]; }
    S.st = 4; document.querySelectorAll("#gJSst button").forEach(b => setPressed(b, b.dataset.v === "4"));
    if (REDUCED) { while (S.lin < 180) { S.lin = Math.min(180, S.lin + 3); const a = rad(2 * S.lin); S.trail.push([Math.cos(a), Math.sin(a), 0]); } upd(); return; }
    S.turn = true; btn.textContent = LAB[1]; setPressed(btn, true); upd(); an.kick();
  });
  S.psi = +$("iJSpsi").value; S.phi = +$("iJSphi").value; upd();
})();

/* ───────────── 7절: 부분 polarization, 무작위 wave의 평균, 글의 1–3 = 그림의 번호 / §7 partially polarized light, the average of random waves, items 1–3 = badges ───────────── */
(function () {
  const S = { mode: "mix", p: 0.2, dd: 90, n: 0, sum: [0, 0, 0], dots: [], hist: [], rng: makeRng(4646), on: false, pre: true };
  const view = { yaw: -0.62, pitch: 0.38 }, NMAX = 2000, NPRE = 400;
  let geo = null;
  /* 이론: 섞기 → p·(1, 0, 0), H + V의 phase가 ±Δ에서 고르게 흔들림 → (0, sinΔ/Δ, 0) / theory: mixture → p·(1, 0, 0); H + V with phase spread evenly over ±Δ → (0, sinΔ/Δ, 0) */
  const theory = () => (S.mode === "mix" ? [S.p, 0, 0] : [0, S.dd === 0 ? 1 : Math.sin(rad(S.dd)) / rad(S.dd), 0]);
  /* wave 하나의 Stokes 점 (크기 1) / one wave's Stokes point (unit length) */
  function wave() {
    const u = S.rng.u;
    if (S.mode === "mix") { if (u() < S.p) return [1, 0, 0]; const z = 2 * u() - 1, az = 2 * Math.PI * u(), r = Math.sqrt(1 - z * z); return [r * Math.cos(az), r * Math.sin(az), z]; }
    const ph = (2 * u() - 1) * rad(S.dd); return [0, Math.cos(ph), -Math.sin(ph)]; /* (1, e^{iφ})/√2 → (0, cos φ, −sin φ) */
  }
  function add(k) { for (let i = 0; i < k && S.n < NMAX; i++) { const wv = wave(); S.sum = S.sum.map((v, j) => v + wv[j]); S.n++; S.dots.push(wv); if (S.dots.length > 90) S.dots.shift(); S.hist.push(Math.hypot(...S.sum) / S.n); } }
  function clear(seed) { S.n = 0; S.sum = [0, 0, 0]; S.dots = []; S.hist = []; S.rng = makeRng(seed || newSeed()); }
  /* 처음과 control을 바꿀 때: 바로 400개를 더한 그림 / at start and after a control change: the picture with 400 waves already added */
  function prefill() { clear(4646); add(NPRE); S.pre = true; }
  const f = fig("cvPP", w => (w >= 640 ? 350 : 620), (ctx, w, h, c) => {
    const wide = w >= 640, th = theory();
    const A = wide ? { x: 0, y: 0, w: w * 0.5, h } : { x: 0, y: 0, w, h: 340 };
    const B = wide ? { x: w * 0.5 + 14, y: 0, w: w * 0.5 - 14, h } : { x: 0, y: 352, w, h: h - 352 };
    const R = Math.min(A.w * 0.34, A.h * 0.3, 112), cx = A.x + A.w * 0.48, cy = A.y + A.h / 2 + 2;
    geo = { cx, cy, R };
    btitle(ctx, c, 1, tr("파란 점 = wave 하나: 늘 구 표면 위", "blue dot = one wave: always on the surface"), A.x + 2, A.y + 18, A.w - 4, { size: 11.5 });
    sphDraw(ctx, c, view, cx, cy, R, false);
    /* 주황 = polarized 부분이 있는 곳: H 점, 또는 D–L–A–R 원 위의 ±Δ arc / orange = where the polarized part sits: the H point, or the ±Δ arc on the D–L–A–R circle */
    if (S.mode === "phase") { const pts = []; for (let k = 0; k <= 60; k++) { const ph = (2 * k / 60 - 1) * rad(S.dd); pts.push([0, Math.cos(ph), -Math.sin(ph)]); } sphCurve(ctx, view, pts, cx, cy, R, c.miss, 3); }
    else { const q = sphProj(view, [1, 0, 0], cx, cy, R); ctx.save(); ctx.strokeStyle = c.miss; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(q[0], q[1], 8, 0, 7); ctx.stroke(); ctx.restore(); }
    S.dots.forEach((d, i) => { const q = sphProj(view, d, cx, cy, R); ctx.save(); ctx.globalAlpha = 0.15 + 0.75 * (i + 1) / S.dots.length; dot(ctx, q[0], q[1], q[2] > 0 ? 2.2 : 3.4, c.sig); ctx.restore(); });
    const o = sphProj(view, [0, 0, 0], cx, cy, R), tq = sphProj(view, th, cx, cy, R);
    line(ctx, [[o[0], o[1]], [tq[0], tq[1]]], c.ok, 1.8, [5, 4]); dot(ctx, tq[0], tq[1], 4.5, c.bg, c.ok);
    if (S.n) {
      const m = S.sum.map(v => v / S.n), q = sphProj(view, m, cx, cy, R);
      if (Math.hypot(q[0] - o[0], q[1] - o[1]) > 10) arrow(ctx, o[0], o[1], q[0], q[1], c.ink, 3); dot(ctx, q[0], q[1], 4.5, c.ink, c.bg);
      badge(ctx, c, q[0] + 4, q[1] + 18, 2);
    } else badge(ctx, c, o[0] + 4, o[1] + 18, 2);
    dot(ctx, o[0], o[1], 2.5, c.ink);
    fitTxt(ctx, tr("검은 화살표 = 평균 (공 안) · 초록 점선 = 이론 · 주황 = polarized 부분", "black arrow = average (inside) · green dashed = theory · orange = polarized part"), A.x + 4, A.y + A.h - 22, A.w - 8, { color: c.muted, size: 10.5 });
    txt(ctx, tr("구를 끌어서 돌려 보세요", "drag to rotate"), A.x + 4, A.y + A.h - 6, { color: c.muted, size: 10.5 });
    /* ③ 평균 화살표의 길이 = DOP, wave 수에 따라 (log 눈금) / ③ the average arrow's length = DOP versus the number of waves (log scale) */
    btitle(ctx, c, 3, tr("검은 화살표의 길이 = DOP", "length of the black arrow = DOP"), B.x + 2, B.y + 18, B.w - 4, { size: 11.5 });
    const box = { l: B.x + 46, t: B.y + 46, w: B.w - 60, h: B.h - 96 }, LX = Math.log10(NMAX);
    const { X, Y } = axes(ctx, c, box, [0, LX], [0, 1.05], { xt: [[0, "1"], [1, "10"], [2, "100"], [3, "1000"]], yt: [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => [v, v.toFixed(1)]), xlabel: tr("평균한 wave 수 (log 눈금)", "number of waves averaged (log scale)") });
    const dth = Math.hypot(...th);
    line(ctx, [[X(0), Y(dth)], [X(LX), Y(dth)]], c.ok, 1.6, [5, 4]);
    txt(ctx, `${tr("이론", "theory")} ${dth.toFixed(2)}`, box.l + box.w, Y(dth) - 6, { color: c.ok, size: 11, align: "right", w: "600" });
    if (S.hist.length) { const pts = S.hist.map((v, i) => [X(Math.log10(i + 1)), Y(Math.min(1.05, v))]); line(ctx, pts, c.ink, 1.8); dot(ctx, pts[pts.length - 1][0], pts[pts.length - 1][1], 4, c.ink, c.bg); }
  });
  sphDrag(f, view, () => geo);
  const btn = $("bPPplay"), LAB = [tr("▶ 처음부터 하나씩 더하기", "▶ Add waves one by one from zero"), tr("❚❚ 멈춤", "❚❚ Pause")];
  function stop() { S.on = false; btn.textContent = LAB[0]; setPressed(btn, false); }
  function upd(repaint = true) {
    const th = theory(), dth = Math.hypot(...th), f2 = v => fmtS(v);
    let t = S.mode === "mix"
      ? tr(`H ${(S.p * 100).toFixed(0)}% + unpolarized ${((1 - S.p) * 100).toFixed(0)}%: 이론 s = (${S.p.toFixed(2)}, 0, 0) → DOP = ${dth.toFixed(2)}`, `H ${(S.p * 100).toFixed(0)}% + unpolarized ${((1 - S.p) * 100).toFixed(0)}%: theory s = (${S.p.toFixed(2)}, 0, 0) → DOP = ${dth.toFixed(2)}`)
      : tr(`H + V, phase가 ±${S.dd}°에서 고르게 흔들림: 이론 s = (0, sinΔ/Δ, 0) → DOP = ${dth.toFixed(2)} (±0°: D, ±180°: unpolarized)`, `H + V, phase spread evenly over ±${S.dd}°: theory s = (0, sinΔ/Δ, 0) → DOP = ${dth.toFixed(2)} (±0°: D, ±180°: unpolarized)`);
    if (S.n) { const m = S.sum.map(v => v / S.n); t += "\n" + tr(`wave ${S.n}개의 평균 s = (${f2(m[0])}, ${f2(m[1])}, ${f2(m[2])}) → DOP = |s| = ${Math.hypot(...m).toFixed(3)}`, `average of ${S.n} waves s = (${f2(m[0])}, ${f2(m[1])}, ${f2(m[2])}) → DOP = |s| = ${Math.hypot(...m).toFixed(3)}`); }
    $("lPPp").style.display = S.mode === "mix" ? "" : "none"; $("lPPd").style.display = S.mode === "phase" ? "" : "none";
    $("rPP").textContent = t; if (repaint) paint(f);
  }
  const an = animate(f, () => { if (S.on) { add(S.n < 100 ? 1 : S.n < 500 ? 3 : 8); if (S.n >= NMAX) stop(); upd(false); } });
  btn.addEventListener("click", () => {
    if (S.on) { stop(); upd(); return; }
    if (S.pre || S.n >= NMAX) { clear(); S.pre = false; }
    if (REDUCED) { add(600); upd(); return; }
    S.on = true; btn.textContent = LAB[1]; setPressed(btn, true); an.kick();
  });
  bindSeg("gPPmode", v => { S.mode = v; stop(); prefill(); upd(); });
  bindRange("iPPp", "oPPp", v => v.toFixed(2), v => { S.p = v; stop(); prefill(); upd(); });
  bindRange("iPPd", "oPPd", v => v.toFixed(0) + "°", v => { S.dd = v; stop(); prefill(); upd(); });
  S.p = +$("iPPp").value; S.dd = +$("iPPd").value; btn.textContent = LAB[0]; prefill(); upd();
})();

/* ───────────── 8절: 회전 λ/4 polarimeter, 글의 1–4 = 그림의 번호 / §8 rotating-QWP polarimeter, items 1–4 = badges ───────────── */
(function () {
  const S = { inp: "E", dop: 1, th: 0.5 };
  const ELL = [C(Math.cos(Math.PI / 6)), cmul(C(Math.sin(Math.PI / 6)), cexp(Math.PI / 3))]; /* 6절 예제의 상태 ψ = 30°, φ = 60° / the state of the §6 example */
  const vin = () => (S.inp === "E" ? ELL : STATES[S.inp]);
  /* detector 신호: DOP × (회전 λ/4 + H polarizer 뒤의 power) + (1 − DOP) × ½ / detector signal: DOP × power after the spinning λ/4 and the H polarizer + (1 − DOP) × ½ */
  const sig = th => { const out = mv(wp(Math.PI / 2, th), vin()); return S.dop * cabs2(out[0]) + (1 - S.dop) * 0.5; };
  /* 신호를 frequency로 나눠 읽기 (Fourier) / read the signal by frequency (Fourier) */
  function fourier() {
    const N = 360; let a = 0, b2 = 0, c4 = 0, s4 = 0;
    for (let k = 0; k < N; k++) { const th = k / N * Math.PI, y = sig(th); a += y; b2 += y * Math.sin(2 * th); c4 += y * Math.cos(4 * th); s4 += y * Math.sin(4 * th); }
    a /= N; b2 *= 2 / N; c4 *= 2 / N; s4 *= 2 / N;
    /* I = ½[S0 + S1/2 + (S1/2)cos4θ + (S2/2)sin4θ − S3 sin2θ] → S1 = 4c4, S2 = 4s4, S3 = −2b2 */
    return { c4, s4, b2, S1: 4 * c4, S2: 4 * s4, S3: -2 * b2, S0: 2 * a - 2 * c4 };
  }
  const f = fig("cv5", w => (w >= 640 ? 418 : 518), (ctx, w, h, c) => {
    const wide = w >= 640, F = fourier(), th = S.th;
    /* (가) 장치: 입력 → 도는 λ/4 → 고정 H polarizer → detector / (a) the device: input → spinning λ/4 → fixed H polarizer → detector */
    const yb = 52, xs = wide ? [0.05, 0.25, 0.47, 0.68, 0.86] : [0.1, 0.37, 0.63, 0.88, 0.88], X = k => xs[k] * w;
    /* 부품 이름: 가운데 맞춤, 두 줄까지 / part labels: centred, up to two lines */
    const lab2 = (k, lines, col_) => lines.forEach((s_, i) => fitTxt(ctx, s_, X(k), yb + 38 + i * 14, wide ? 130 : w * 0.25, { color: col_, size: 11, w: "600", align: "center" }));
    line(ctx, [[X(0), yb], [X(3), yb]], c.line, 5);
    dot(ctx, X(0), yb, 20, c.bg, c.line); glyph(ctx, X(0), yb, 15, S.inp === "E" ? "R" : S.inp, c.ink);
    if (S.inp === "E") { ctx.save(); ctx.fillStyle = c.bg; ctx.fillRect(X(0) - 21, yb - 21, 42, 42); ctx.restore(); dot(ctx, X(0), yb, 20, c.bg, c.line); line(ctx, ellPts(ELL, X(0), yb, 15), c.ink, 2); }
    lab2(0, [tr("입력 빛", "input light")], c.ink);
    dot(ctx, X(1), yb, 22, c.wash, c.muted); line(ctx, [[X(1) - 20 * Math.cos(th), yb + 20 * Math.sin(th)], [X(1) + 20 * Math.cos(th), yb - 20 * Math.sin(th)]], c.fa, 2.6);
    ctx.save(); ctx.strokeStyle = c.muted; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(X(1), yb, 28, -2.4, -0.7); ctx.stroke(); ctx.restore();
    arrow(ctx, X(1) + 28 * Math.cos(-0.9), yb + 28 * Math.sin(-0.9), X(1) + 28 * Math.cos(-0.7), yb + 28 * Math.sin(-0.7), c.muted, 1.3);
    badge(ctx, c, X(1) - 32, yb - 22, 1); lab2(1, [tr("λ/4, 계속 돈다", "λ/4, spinning"), `θ = ${Math.round(th * 180 / Math.PI)}°`], c.fa);
    dot(ctx, X(2), yb, 22, c.wash, c.muted); line(ctx, [[X(2) - 20, yb], [X(2) + 20, yb]], c.fa, 2.6);
    lab2(2, ["H polarizer", tr("(고정)", "(fixed)")], c.fa);
    ctx.save(); ctx.fillStyle = c.ok; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(X(3) - 22, yb - 15, 44, 30, 6) : ctx.rect(X(3) - 22, yb - 15, 44, 30); ctx.fill(); ctx.restore();
    txt(ctx, "PD", X(3), yb + 4, { color: "#fff", size: 11, w: "700", align: "center" }); badge(ctx, c, X(3) + (wide ? 30 : -30), yb - 20, 2);
    if (wide) { lab2(3, ["detector"], c.ok); arrow(ctx, X(3) + 26, yb, X(4) - 4, yb, c.ink, 1.4); fitTxt(ctx, `I(θ) = ${sig(th).toFixed(2)}`, X(4) - 2, yb + 4, w - X(4) - 2, { color: c.ink, size: 11.5, w: "700", mono: true }); }
    else lab2(3, ["detector", `I(θ) = ${sig(th).toFixed(2)}`], c.ok);
    /* (나) 신호 I(θ)와 (다) 세 부분 / (b) the signal I(θ) and (c) its three parts */
    const l = 52, gw = w - l - 16, t1 = 134, h1 = wide ? 104 : 96, t2 = t1 + h1 + 54, h2 = h - t2 - 40;
    const A1 = axes(ctx, c, { l, t: t1, w: gw, h: h1 }, [0, 180], [0, 1.05], { xt: [0, 45, 90, 135, 180].map(v => [v, ""]), yt: [0, 0.5, 1], ylabel: tr("detector 신호 I(θ) (입력 power 1) · 점선 = 평균", "detector signal I(θ) (input power 1) · dashed = mean") });
    const S1 = S.dop * stokes(vin())[1], S2 = S.dop * stokes(vin())[2], S3 = S.dop * stokes(vin())[3], dc = 0.5 * (1 + S1 / 2);
    const pts = []; for (let i = 0; i <= 360; i++) { const d = i / 2; pts.push([A1.X(d), A1.Y(sig(rad(d)))]); }
    line(ctx, [[A1.X(0), A1.Y(dc)], [A1.X(180), A1.Y(dc)]], c.muted, 1, [4, 3]); line(ctx, pts, c.ink, 2.4);
    const A2 = axes(ctx, c, { l, t: t2, w: gw, h: h2 }, [0, 180], [-0.55, 0.55], { xt: [0, 45, 90, 135, 180].map(v => [v, v + "°"]), yt: [[-0.5, "−0.5"], [0, "0"], [0.5, "0.5"]], xlabel: tr("λ/4의 각도 θ", "λ/4 angle θ") });
    const part = (fn, col_, dash) => { const p = []; for (let i = 0; i <= 360; i++) { const d = rad(i / 2); p.push([A2.X(i / 2), A2.Y(fn(d))]); } line(ctx, p, col_, 2, dash); };
    part(d => S1 / 4 * Math.cos(4 * d), c.sig); part(d => S2 / 4 * Math.sin(4 * d), c.ok, [6, 3]); part(d => -S3 / 2 * Math.sin(2 * d), c.fa);
    const ly = t2 - 10;
    badge(ctx, c, l + 8, ly - 4, 3); fitTxt(ctx, tr(`4θ로 흔들림: (S1/4) cos 4θ (파랑), (S2/4) sin 4θ (초록 점선)`, `swing at 4θ: (S1/4) cos 4θ (blue), (S2/4) sin 4θ (green dashed)`), l + 20, ly, gw * 0.62 - 24, { color: c.ink, size: 11, w: "600" });
    badge(ctx, c, l + gw * 0.64, ly - 4, 4); fitTxt(ctx, tr(`2θ로 흔들림: −(S3/2) sin 2θ (빨강)`, `swing at 2θ: −(S3/2) sin 2θ (red)`), l + gw * 0.64 + 12, ly, gw * 0.36 - 12, { color: c.fa, size: 11, w: "600" });
    /* 지금의 θ / the θ now */
    const xd = th * 180 / Math.PI; [A1, A2].forEach((A, i) => line(ctx, [[A.X(xd), i ? t2 : t1], [A.X(xd), (i ? t2 + h2 : t1 + h1)]], c.muted, 1, [2, 3]));
    dot(ctx, A1.X(xd), A1.Y(sig(th)), 4.5, c.ink, c.bg);
  });
  const an = animate(f, dt => { S.th = (S.th + dt * 0.55) % Math.PI; });
  function upd() {
    const F = fourier(), dop = Math.hypot(F.S1, F.S2, F.S3), al = Math.hypot(F.S1, F.S2) > 0.01 ? 0.5 * Math.atan2(F.S2, F.S1) * 180 / Math.PI : null, ch = dop > 0.01 ? 0.5 * Math.asin(Math.max(-1, Math.min(1, F.S3 / dop))) * 180 / Math.PI : null;
    const f2 = v => fmtS(v), f3 = v => fmtS(v, 3), q3 = v => (v < -0.0005 ? `(${f3(v)})` : f3(v));
    $("r5").textContent = tr(`읽은 coefficient: cos 4θ ${f3(F.c4)}, sin 4θ ${f3(F.s4)}, sin 2θ ${f3(F.b2)}\n→ S1 = 4 × ${q3(F.c4)} = ${f2(F.S1)}, S2 = 4 × ${q3(F.s4)} = ${f2(F.S2)}, S3 = −2 × ${q3(F.b2)} = ${f2(F.S3)} · DOP = ${(dop * 100).toFixed(0)}%\n화면: azimuth α = ${al === null ? "정해지지 않음 (선형 부분 없음)" : fmtS(al, 1) + "°"}, ellipticity angle χ = ${ch === null ? "—" : fmtS(ch, 1) + "°"}`,
      `coefficients read: cos 4θ ${f3(F.c4)}, sin 4θ ${f3(F.s4)}, sin 2θ ${f3(F.b2)}\n→ S1 = 4 × ${q3(F.c4)} = ${f2(F.S1)}, S2 = 4 × ${q3(F.s4)} = ${f2(F.S2)}, S3 = −2 × ${q3(F.b2)} = ${f2(F.S3)} · DOP = ${(dop * 100).toFixed(0)}%\nscreen: azimuth α = ${al === null ? "undefined (no linear part)" : fmtS(al, 1) + "°"}, ellipticity angle χ = ${ch === null ? "—" : fmtS(ch, 1) + "°"}`);
    paint(f); an.kick();
  }
  bindSeg("g5", v => { S.inp = v; upd(); });
  bindRange("i5dop", "o5dop", v => (v * 100).toFixed(0) + "%", v => { S.dop = v; upd(); });
  S.dop = +$("i5dop").value; upd();
})();

/* ───────────── 10절: photon polarization = qubit, 글의 1–4 = 그림의 번호 / §10 photon polarization as a qubit, items 1–4 = badges ───────────── */
(function () {
  const S = { st: "D", basis: "HV", res: [], seed: 3 };
  const BASES = { HV: ["H", "V"], DA: ["D", "A"], RL: ["R", "L"] };
  const prob = (s, m) => { const a = STATES[s], b = STATES[m]; const ip = cadd(cmul([b[0][0], -b[0][1]], a[0]), cmul([b[1][0], -b[1][1]], a[1])); return cabs2(ip); };
  const f = fig("cv6", w => (w >= 640 ? 260 : 470), (ctx, w, h, c) => {
    const wide = w >= 640, [m0, m1] = BASES[S.basis], p0 = prob(S.st, m0), k0 = S.res.filter(r => r === 0).length, k1 = S.res.length - k0;
    const L = wide ? { x: 0, y: 0, w: w * 0.46, h } : { x: 0, y: 0, w, h: 220 };
    const P = wide ? { x: w * 0.46 + 18, y: 0, w: w * 0.54 - 18, h } : { x: 0, y: 232, w, h: h - 232 };
    /* (가) photon → analyzer → 두 detector / (a) photon → analyzer → two detectors */
    const yb = L.y + 92, xp = L.x + 34, xa = L.x + L.w * 0.48, xd = L.x + L.w - 34, yd = L.y + L.h - 34;
    line(ctx, [[xp, yb], [xd - 24, yb]], c.line, 4); line(ctx, [[xa, yb], [xa, yd - 18]], c.line, 4);
    dot(ctx, xp, yb, 20, c.bg, c.ink); glyph(ctx, xp, yb, 14, S.st, c.ink); badge(ctx, c, xp, yb - 34, 1);
    fitTxt(ctx, `photon ${S.st}`, xp - 30, yb + 38, 70, { color: c.ink, size: 11.5, w: "700" });
    ctx.save(); ctx.fillStyle = c.sigwash; ctx.strokeStyle = c.muted; ctx.lineWidth = 1.2; ctx.fillRect(xa - 22, yb - 22, 44, 44); ctx.strokeRect(xa - 22, yb - 22, 44, 44); ctx.restore();
    line(ctx, [[xa - 22, yb + 22], [xa + 22, yb - 22]], c.muted, 1.4);
    badge(ctx, c, xa - 34, yb - 52, 2); fitTxt(ctx, `${m0}/${m1} analyzer`, xa - 22, yb - 48, xd - xa + 40, { color: c.ink, size: 11.5, w: "700" });
    fitTxt(ctx, { HV: "(PBS)", DA: "(λ/2 @ 22.5° + PBS)", RL: "(λ/4 @ −45° + PBS)" }[S.basis], xa - 22, yb - 32, xd - xa + 40, { color: c.muted, size: 10.5 });
    const det = (x, y, col_, m, n) => { ctx.save(); ctx.fillStyle = col_; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - 24, y - 16, 48, 32, 6) : ctx.rect(x - 24, y - 16, 48, 32); ctx.fill(); ctx.restore(); txt(ctx, S.res.length ? `${m}: ${n}` : m, x, y + 4, { color: "#fff", size: 11.5, w: "700", align: "center" }); };
    det(xd, yb, c.sig, m0, k0); det(xa, yd, c.miss, m1, k1);
    glyph(ctx, (xa + xd) / 2, yb - 20, 11, m0, c.sig); glyph(ctx, xa + 26, (yb + yd) / 2 + 4, 11, m1, c.miss);
    fitTxt(ctx, tr("나온 photon은 그 상태", "the photon leaves in that state"), xa + 36, (yb + yd) / 2 + 26, xd - xa - 10, { color: c.muted, size: 10 });
    /* (나) 확률과 20번의 결과 / (b) probabilities and 20 results */
    btitle(ctx, c, 3, `P(${m0}) = |⟨${m0}|${S.st}⟩|² = ${(p0 * 100).toFixed(0)}%, P(${m1}) = ${((1 - p0) * 100).toFixed(0)}%`, P.x + 2, P.y + 20, P.w - 4, { size: 11.5 });
    const bx = P.x + 8, bw = P.w - 16, by = P.y + 34, bh = 30;
    ctx.save(); ctx.fillStyle = c.sig; ctx.fillRect(bx, by, bw * p0, bh); ctx.fillStyle = c.miss; ctx.fillRect(bx + bw * p0, by, bw * (1 - p0), bh); ctx.restore();
    if (p0 > 0.08) txt(ctx, m0, bx + bw * p0 / 2, by + 20, { color: "#fff", size: 12, w: "700", align: "center" });
    if (p0 < 0.92) txt(ctx, m1, bx + bw * (1 + p0) / 2, by + 20, { color: "#fff", size: 12, w: "700", align: "center" });
    btitle(ctx, c, 4, tr("photon 하나 = click 하나: 결과는 무작위", "one photon = one click: the result is random"), P.x + 2, by + bh + 34, P.w - 4, { size: 11.5 });
    const cw = Math.min(26, (P.w - 16) / 20), y0 = by + bh + 64;
    S.res.forEach((r, i) => { const x = P.x + 8 + (i % 20) * cw + cw / 2, y = y0 + Math.floor(i / 20) * 30; dot(ctx, x, y, cw * 0.4, r === 0 ? c.sig : c.miss); txt(ctx, r === 0 ? m0 : m1, x, y + 4, { color: "#fff", size: 10, w: "700", align: "center" }); });
    if (!S.res.length) fitTxt(ctx, tr("'photon 20개 보내기'를 누르면 결과가 여기에", "press 'Send 20 photons' to see the results here"), P.x + 8, y0 + 4, P.w - 16, { color: c.muted, size: 11.5 });
  });
  function upd() {
    const [m0] = BASES[S.basis], k = S.res.filter(r => r === 0).length, p = prob(S.st, m0);
    $("r6").textContent = tr(`photon ${S.st}, ${BASES[S.basis].join("/")} basis: P(${m0}) = |⟨${m0}|${S.st}⟩|² = ${p.toFixed(2)}`, `photon ${S.st}, ${BASES[S.basis].join("/")} basis: P(${m0}) = |⟨${m0}|${S.st}⟩|² = ${p.toFixed(2)}`) + (S.res.length ? ` · ${tr("결과", "result")} ${m0} ${k}/${S.res.length}` : "") + `\n` +
      (p > 0.99 || p < 0.01 ? tr("같은 basis: 결과가 확실하다", "matching basis: the result is certain") : tr("다른 basis: 매번 무작위 50/50. 한 번 측정해서는 원래 상태를 알 수 없다 → QKD (11장)의 기초", "different basis: random 50/50 every time. One measurement cannot reveal the original state → the basis of QKD (chapter 11)"));
    paint(f);
  }
  bindSeg("g6st", v => { S.st = v; S.res = []; upd(); });
  bindSeg("g6b", v => { S.basis = v; S.res = []; upd(); });
  $("b6send").addEventListener("click", () => { const rng = makeRng(70 + S.seed++), p = prob(S.st, BASES[S.basis][0]); S.res = Array.from({ length: 20 }, () => (rng.u() < p ? 0 : 1)); upd(); });
  upd();
})();
