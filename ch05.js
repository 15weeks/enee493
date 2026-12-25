/* 5장 Spectrometer 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 5 Spectrometer figures (shared by both languages). Load after assets/qlfig.js
   색 하나에 뜻 하나 (장 전체): 빛의 색 (wlColor) = 그 wavelength의 빛·mode, 검정 = 들어오는 빛·합 신호, 회색 = gain·m = 0·옛 자리,
   빨강 = 경로 차·loss·threshold·slit image 폭 w, 파랑 = 맞춘 직선·Δλ·ΔX·envelope F(t), 주황 = peak (3절 예시 값, 11절 실제 spectrum)·늦은 사본·되살아나는 거리,
   초록 (ok) = visibility. 파란 원 번호 = 글의 번호
   One meaning per colour (whole chapter): the light's colour (wlColor) = light or modes of that wavelength, black = incoming light or summed signal,
   grey = gain, m = 0 or old places, red = path difference, loss, threshold, slit-image width w, blue = fitted line, Δλ, ΔX, envelope F(t),
   orange = peaks (§3 example values, §11 real spectrum), delayed copy, revival distance, green (ok) = visibility. Blue numbered circles = the numbers in the text */
"use strict";
const D5 = CH05_DATA.sets;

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
/* 글자 폭 / text width */
function txtW(ctx, s, size = 11, w = "600") { ctx.save(); ctx.font = w + " " + size + "px " + FS; const v = ctx.measureText(s).width; ctx.restore(); return v; }
/* 배경 상자 위의 badge + 글 (곡선 위에서도 읽히게). align "right"면 x가 오른쪽 끝
   badge + label on a background box, readable over curves; with align "right" x is the right end */
function tag(ctx, c, x, y, n, s, o = {}) {
  const size = o.size || 11, tw = txtW(ctx, s, size, o.w || "600"), x0 = o.align === "right" ? x - tw - 24 : x;
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = c.bg; ctx.fillRect(x0 - 3, y - 13, tw + 30, 18); ctx.restore();
  if (n) badge(ctx, x0 + 9, y - 4, n, c);
  txt(ctx, s, x0 + (n ? 22 : 2), y, { color: o.color || c.ink, size, w: o.w || "600" });
}
/* 다리가 위로 선 가로 괄호 / horizontal bracket with its legs up */
function ubrack(ctx, x0, x1, y, color) { line(ctx, [[x0, y - 5], [x0, y], [x1, y], [x1, y - 5]], color, 1.5); }
/* 다리가 아래로 선 가로 괄호 / horizontal bracket with its legs down */
function dbrack(ctx, x0, x1, y, color) { line(ctx, [[x0, y + 5], [x0, y], [x1, y], [x1, y + 5]], color, 1.5); }
/* 음수에 진짜 minus 기호 / negative numbers with a real minus sign */
const mn = (v, d = 0) => (v < 0 ? "−" : "") + Math.abs(v).toFixed(d);
/* 작은 화살표: 머리 크기를 길이에 맞춘다 / small arrow with a head scaled to its length */
function sArrow(ctx, x0, y0, x1, y1, color, width) {
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < 0.5) return;
  const a = Math.atan2(y1 - y0, x1 - x0), hd = Math.min(8, L * 0.45);
  line(ctx, [[x0, y0], [x1 - hd * 0.6 * Math.cos(a), y1 - hd * 0.6 * Math.sin(a)]], color, width);
  ctx.save(); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - hd * Math.cos(a - 0.42), y1 - hd * Math.sin(a - 0.42)); ctx.lineTo(x1 - hd * Math.cos(a + 0.42), y1 - hd * Math.sin(a + 0.42)); ctx.closePath(); ctx.fill(); ctx.restore();
}
/* mode 빗 model (4절, 5절): Gaussian gain 곡선 (반 높이 폭 gw nm), loss = 1, pump = gain 최대 / loss
   mode comb model (§4, §5): Gaussian gain curve (FWHM gw nm), loss = 1, pump = peak gain / loss */
function combModel(nL, gw, pump, lam0 = 405) {
  const dl = lam0 * lam0 / (2 * nL * 1e6), span = 1.25 * gw, g = x => Math.exp(-x * x / (2 * (gw / 2.355) ** 2)), modes = [];
  for (let n = Math.ceil(-span / dl); n <= Math.floor(span / dl); n++) {
    const x = n * dl, gx = g(x), G = gx * pump;
    /* threshold 아래: spontaneous emission을 cavity가 거른 약한 빗; 위: gain > loss인 mode만 강하다
       below threshold: the weak comb of filtered spontaneous emission; above: only modes with gain > loss are strong */
    const a = pump <= 1 ? 0.25 * gx * pump : (G > 1 ? Math.min(1.1, 0.3 + (G - 1) * 4) : 0.05 * gx);
    modes.push({ x, G, a, lase: G > 1 });
  }
  return { dl, span, g, modes };
}

/* ───────────── 1절: grating, 글의 1–4 = 그림의 번호. 왼쪽 = groove 둘 확대 (경로 차), 오른쪽 = 차수마다 방향
   §1 the grating, items 1–4 = badges. Left = two grooves zoomed (path difference), right = the direction of each order ───────────── */
(function () {
  const S = { lam: 532, N: 1200, inc: 20, white: false };
  const RAD = Math.PI / 180, dnm = () => 1e6 / S.N;
  /* m차 각도 (rad, 없으면 null): sin θm = sin θin − mλ/d (m = 0 = 거울 반사) / order-m angle, or null */
  const thM = (lam, m) => { const s = Math.sin(S.inc * RAD) - m * lam / dnm(); return Math.abs(s) <= 1 ? Math.asin(s) : null; };
  /* 겹치지 않게 글을 놓는다 / place labels without overlaps */
  function placeLabels(ctx, c, L, xmin, xmax) {
    L.forEach(l => { l.wd = txtW(ctx, l.s, l.o.size || 11, l.o.w || "600") + (l.b ? 22 : 0); l.x0 = l.o.align === "right" ? l.x - l.wd : l.x;
      if (l.x0 + l.wd > xmax) { l.x0 = xmax - l.wd; } if (l.x0 < xmin) l.x0 = xmin; });
    L.sort((a, b) => a.y - b.y);
    for (let i = 0; i < L.length; i++) for (let pass = 0; pass < 6; pass++) {
      let moved = false;
      for (let j = 0; j < i; j++) { const a = L[j], b = L[i]; if (b.x0 < a.x0 + a.wd + 4 && a.x0 < b.x0 + b.wd + 4 && Math.abs(b.y - a.y) < 15) { b.y = a.y + 15; moved = true; } }
      if (!moved) break;
    }
    L.forEach(l => { if (l.b) badge(ctx, l.x0 + 9, l.y - 4, l.b, c); txt(ctx, l.s, l.x0 + (l.b ? 22 : 0), l.y, { ...l.o, align: "left" }); });
  }
  /* 왼쪽: 이웃한 groove 둘과 경로 차 / left: two neighbouring grooves and their path difference */
  function zoom(ctx, c, Z) {
    const th1 = thM(S.lam, 1), ti = S.inc * RAD, col_ = wlColor(S.lam), RED = c.fa;
    fitTxt(ctx, tr("확대: 이웃한 groove 둘 (m = 1의 빛)", "Zoom: two neighbouring grooves (m = 1 light)"), Z.x + 6, Z.y + 16, Z.w - 12, { color: c.ink, size: 12.5, w: "700" });
    const ys = Z.y + Z.h - 88, g = Math.min(Z.w * 0.3, 110), cx = Z.x + Z.w / 2, A = [cx - g / 2, ys], B = [cx + g / 2, ys], Lr = Math.min(Z.h - 130, 150);
    line(ctx, [[Z.x + 14, ys], [Z.x + Z.w - 14, ys]], c.muted, 3);
    for (let k = -2; k <= 3; k++) { const x = A[0] + k * g; if (x < Z.x + 20 || x > Z.x + Z.w - 20) continue;
      ctx.save(); ctx.fillStyle = k === 0 || k === 1 ? c.ink : c.muted; ctx.beginPath(); ctx.moveTo(x - 5, ys + 1); ctx.lineTo(x + 5, ys + 1); ctx.lineTo(x, ys + 7); ctx.closePath(); ctx.fill(); ctx.restore(); }
    [A, B].forEach(P => line(ctx, [[P[0], P[1]], [P[0], P[1] - Lr * 0.8]], c.line, 1, [3, 3]));
    const kin = [Math.sin(ti), Math.cos(ti)];
    [A, B].forEach(P => arrow(ctx, P[0] - Lr * kin[0], P[1] - Lr * kin[1], P[0] - 2 * kin[0], P[1] - 2 * kin[1], c.ink, 1.8));
    const inS = tr("입사", "in"); txt(ctx, inS, Math.max(Z.x + 6 + txtW(ctx, inS, 11, "700"), A[0] - Lr * kin[0] - 4), A[1] - Lr * kin[1] - 4, { color: c.ink, size: 11, w: "700", align: "right" });
    /* 빨간 선 = 한 빛이 더 가는 길. 점선 = wavefront / red = the extra path of one ray, dashed = wavefront */
    const cen = [cx, ys - Lr * 0.5], placed = [];
    const segLab = (seg, s) => {
      const mx = (seg[0][0] + seg[1][0]) / 2, my = (seg[0][1] + seg[1][1]) / 2, dx = seg[1][0] - seg[0][0], dy = seg[1][1] - seg[0][1], L = Math.hypot(dx, dy) || 1;
      let px = -dy / L, py = dx / L; if (Math.hypot(mx + px - cen[0], my + py - cen[1]) < Math.hypot(mx - px - cen[0], my - py - cen[1])) { px = -px; py = -py; }
      let lx = mx + px * 12, ly = my + py * 12 + 4;
      placed.forEach(q => { if (Math.abs(q[1] - ly) < 15 && Math.abs(q[0] - lx) < 70) ly = q[1] + 15; });
      placed.push([lx, ly]);
      txt(ctx, s, lx, ly, { color: RED, size: 11, w: "700", align: px >= 0 ? "left" : "right" });
    };
    const sIn = g * Math.sin(ti);
    const Pin = sIn >= 0 ? [B[0] - sIn * kin[0], B[1] - sIn * kin[1]] : [A[0] + sIn * kin[0], A[1] + sIn * kin[1]];
    line(ctx, [sIn >= 0 ? A : B, Pin], c.muted, 1, [3, 3]);
    if (Math.abs(sIn) > 1) { line(ctx, [Pin, sIn >= 0 ? B : A], RED, 4); segLab([Pin, sIn >= 0 ? B : A], "d sin θ_in"); }
    const dIn = dnm() * Math.sin(ti);
    /* d 괄호 = badge 1 / the d bracket = badge 1 */
    ubrack(ctx, A[0], B[0], ys + 14, c.ink);
    const dS = `d = ${dnm().toFixed(0)} nm`, dW = txtW(ctx, dS, 11.5, "700");
    badge(ctx, cx - dW / 2 - 4, ys + 26, 1, c); txt(ctx, dS, cx - dW / 2 + 9, ys + 30, { color: c.ink, size: 11.5, w: "700" });
    if (th1 === null) {
      wrapTxt(ctx, tr("이 λ와 θ_in에서는 m = 1 빛이 없다 (|sin θ₁| > 1)", "No m = 1 light for this λ and θ_in (|sin θ₁| > 1)"), Z.x + 10, Z.y + Z.h - 30, Z.w - 20, 15, { color: RED, size: 11.5, w: "600" });
      return;
    }
    const kout = [Math.sin(th1), -Math.cos(th1)];
    [A, B].forEach(P => arrow(ctx, P[0], P[1], P[0] + Lr * kout[0], P[1] + Lr * kout[1], col_, 1.8));
    txt(ctx, "m = 1", B[0] + Lr * kout[0] + 6, B[1] + Lr * kout[1] - 2, { color: c.ink, size: 11, w: "700" });
    const sOut = g * Math.sin(th1);
    const Qo = sOut >= 0 ? [A[0] + sOut * kout[0], A[1] + sOut * kout[1]] : [B[0] - sOut * kout[0], B[1] - sOut * kout[1]];
    line(ctx, [sOut >= 0 ? B : A, Qo], c.muted, 1, [3, 3]);
    if (Math.abs(sOut) > 1) { line(ctx, [sOut >= 0 ? A : B, Qo], RED, 4); segLab([sOut >= 0 ? A : B, Qo], "d sin θ₁"); }
    const dOut = dnm() * Math.sin(th1), outS = dOut < 0 ? `(${mn(dOut)})` : dOut.toFixed(0);
    /* badge 2: 경로 차 = 1 × λ / badge 2: path difference = 1 × λ */
    badge(ctx, Z.x + 15, Z.y + Z.h - 34, 2, c);
    fitTxt(ctx, tr("경로 차 d sin θ_in − d sin θ₁ = 1 × λ → 밝다", "path difference d sin θ_in − d sin θ₁ = 1 × λ → bright"), Z.x + 28, Z.y + Z.h - 30, Z.w - 34, { color: RED, size: 11.5, w: "700" });
    fitTxt(ctx, `${mn(dIn)} − ${outS} = ${(dIn - dOut).toFixed(0)} nm = λ`, Z.x + 28, Z.y + Z.h - 12, Z.w - 34, { color: RED, size: 11.5, w: "600", mono: true });
  }
  /* 오른쪽: grating 전체에서 차수마다 나가는 방향 / right: the direction of each order from the whole grating */
  function fan(ctx, c, F) {
    const cx = F.x + F.w * 0.5, cy = F.y + F.h - 40, L = Math.min(F.w * 0.40, F.h - 84), ti = S.inc * RAD;
    fitTxt(ctx, tr("grating 전체: 차수마다 나가는 방향", "Whole grating: where each order goes"), F.x + 6, F.y + 16, F.w - 12, { color: c.ink, size: 12.5, w: "700" });
    ctx.save(); ctx.fillStyle = c.wash; ctx.fillRect(cx - L * 0.6, cy, L * 1.2, 12); ctx.restore();
    for (let k = -30; k <= 30; k++) line(ctx, [[cx + k * L * 0.02, cy], [cx + k * L * 0.02 - 4, cy + 8]], c.muted, 1);
    line(ctx, [[cx, cy], [cx, cy - L * 1.02]], c.line, 1, [4, 4]);
    const ix = cx - Math.sin(ti) * L, iy = cy - Math.cos(ti) * L;
    arrow(ctx, ix, iy, cx - 2, cy - 2, c.ink, 2.2);
    const labs = [{ x: cx + 4, y: cy - L * 1.0, s: "normal", o: { color: c.muted, size: 10.5, w: "400", align: "left" } }];
    labs.push({ x: ix - 6, y: iy - 6, s: tr(`입사 θ_in = ${mn(S.inc, 1)}°`, `in θ_in = ${mn(S.inc, 1)}°`), o: { color: c.ink, size: 11, w: "700", align: ix < cx ? "right" : "left" } });
    if (Math.abs(ti) > 2 * RAD) {
      ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, 34, Math.min(-Math.PI / 2 - ti, -Math.PI / 2), Math.max(-Math.PI / 2 - ti, -Math.PI / 2)); ctx.stroke(); ctx.restore();
      const a = -Math.PI / 2 - ti / 2; txt(ctx, "θ_in", cx + 48 * Math.cos(a), cy + 48 * Math.sin(a) + 4, { color: c.ink, size: 10.5, align: "center" });
    }
    const ray = (lam, alpha, lab) => {
      for (let m = -2; m <= 2; m++) {
        const th = thM(lam, m); if (th === null) continue;
        const ox = cx + Math.sin(th) * L * 0.95, oy = cy - Math.cos(th) * L * 0.95;
        ctx.save(); ctx.globalAlpha = alpha; line(ctx, [[cx, cy], [ox, oy]], m === 0 ? c.muted : wlColor(lam), m === 0 ? 2 : 2.4); ctx.restore();
        if (!lab) continue;
        const deg = mn(th / RAD, 1) + "°";
        const s = m === 0 ? tr(`m = 0 거울 반사 ${deg}`, `m = 0 mirror ${deg}`) : `m = ${m}  ${deg}`;
        labs.push({ x: ox + (ox > cx ? 6 : -6), y: oy - 4, s, b: m === 0 ? 3 : m === 1 ? 4 : 0, o: { color: m === 0 ? c.muted : c.ink, size: 11, w: "600", align: ox > cx ? "left" : "right" } });
      }
    };
    if (S.white) { for (let l = 400; l <= 700; l += 6) ray(l, 0.55, false); }
    ray(S.lam, 1, true);
    const th1 = thM(S.lam, 1);
    if (th1 !== null && Math.abs(th1) > 2 * RAD) {
      ctx.save(); ctx.strokeStyle = wlColor(S.lam); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(cx, cy, 58, Math.min(-Math.PI / 2, -Math.PI / 2 + th1), Math.max(-Math.PI / 2, -Math.PI / 2 + th1)); ctx.stroke(); ctx.restore();
      const a = -Math.PI / 2 + th1 / 2; txt(ctx, "θ₁", cx + 70 * Math.cos(a), cy + 70 * Math.sin(a) + 4, { color: c.ink, size: 10.5, w: "700", align: "center" });
    }
    placeLabels(ctx, c, labs, F.x + 2, F.x + F.w - 2);
  }
  const f = fig("cv1", w => (w >= 640 ? 340 : 600), (ctx, w, h, c) => {
    const wide = w >= 640;
    const Z = wide ? { x: 0, y: 0, w: w * 0.40, h } : { x: 0, y: 0, w, h: 300 };
    const F = wide ? { x: w * 0.40 + 12, y: 0, w: w * 0.60 - 12, h } : { x: 0, y: 312, w, h: h - 312 };
    if (wide) line(ctx, [[Z.w + 6, 14], [Z.w + 6, h - 10]], c.line, 1);
    zoom(ctx, c, Z); fan(ctx, c, F);
  });
  function upd() {
    const ti = S.inc * RAD, s1 = Math.sin(ti) - S.lam / dnm(), lit = Math.asin(Math.min(1, S.lam / (2 * dnm()))) / RAD;
    const ok = Math.abs(s1) <= 1, th1 = ok ? Math.asin(s1) : 0;
    $("r1").textContent = `d = 1/${S.N} mm = ${dnm().toFixed(0)} nm · m = 1: sin θ₁ = sin θ_in − λ/d = ${Math.sin(ti).toFixed(3)} − ${(S.lam / dnm()).toFixed(3)} = ${mn(s1, 3)}` +
      (ok ? ` → θ₁ = ${mn(th1 / RAD, 1)}°` : tr(" → m = 1 없음 (|sin| > 1)", " → no m = 1 (|sin| > 1)")) +
      (ok ? `\n${tr("경로 차", "path difference")} d sin θ_in − d sin θ₁ = ${mn(dnm() * Math.sin(ti))} − ${s1 < 0 ? "(" + mn(dnm() * s1) + ")" : (dnm() * s1).toFixed(0)} = ${S.lam.toFixed(0)} nm = 1 × λ · ${tr("λ가 1 nm 바뀌면 θ₁은", "1 nm of λ turns θ₁ by")} ${((1 / dnm()) / Math.cos(th1) / RAD).toFixed(3)}°` : "") +
      `\nLittrow (${tr("m = 1이 입사 방향으로 돌아옴", "m = 1 back along the incoming ray")}): 2d sin θ_in = λ → θ_in = ${lit.toFixed(1)}°`;
    paint(f);
  }
  bindRange("i1lam", "o1lam", v => v.toFixed(0) + " nm", v => { S.lam = v; upd(); });
  bindRange("i1inc", "o1inc", v => v.toFixed(1) + "°", v => { S.inc = v; upd(); });
  bindSeg("g1N", v => { S.N = +v; upd(); });
  $("b1white").addEventListener("click", e => { S.white = !S.white; setPressed(e.currentTarget, S.white); upd(); });
  S.lam = +$("i1lam").value; S.inc = +$("i1inc").value; upd();
})();

/* ───────────── 11절 A: 3절 calibration을 실제 초록 spectrum에 / §11 part A: the §3 pixel → wavelength calibration on the real green spectrum ───────────── */
(function () {
  const G = D5.g_jun10, S = { D: CH05_DATA.cal.px_per_nm, ref: CH05_DATA.cal.ref_nm };
  const lamOf = px => S.ref - (px - CH05_DATA.cal.ref_px) / S.D;
  /* 빈 mode를 둔 정수 번호와 least squares 간격: 시험 간격마다 번호를 반올림해 residual이 가장 작은 것 (3절)
     integer mode numbers with gaps and the least-squares spacing: round the numbers for each trial spacing and keep the smallest residual (§3) */
  function combFit(L, g) {
    let best = null;
    for (let k = 0; k < 400; k++) {
      const s = g * (0.85 + 0.35 * k / 399), q = L.map(v => Math.round((v - L[0]) / s));
      if (new Set(q).size < q.length) continue;
      const n = q.length, mq = q.reduce((a, b) => a + b) / n, mL = L.reduce((a, b) => a + b) / n;
      let sxy = 0, sxx = 0; q.forEach((qi, i) => { sxy += (qi - mq) * (L[i] - mL); sxx += (qi - mq) ** 2; });
      const sl = sxy / sxx, b0 = mL - sl * mq, r = Math.max(...L.map((v, i) => Math.abs(v - (sl * q[i] + b0))));
      if (!best || r < best.r - 1e-12) best = { r, sl, q };
    }
    return best;
  }
  /* peak pixel → (λ, q) / peak pixel → (λ, mode number q) */
  function fitNow() {
    const P = G.peaks.map(p => [p, lamOf(p)]).sort((a, b) => a[1] - b[1]), L = P.map(v => v[1]), dl = L.slice(1).map((v, i) => v - L[i]);
    const F = combFit(L, Math.min(...dl)); return { P, L, dl, F, qOf: new Map(P.map((v, i) => [v[0], F.q[i]])) };
  }
  const f = fig("cv3", w => (w >= 640 ? 290 : 300), (ctx, w, h, c) => {
    const x0 = 620, x1 = 800, top = 330, box = { l: 50, t: 40, w: w - 66, h: h - 84 }, R = fitNow();
    const { X, Y } = axes(ctx, c, box, [x0, x1], [0, top], { xt: niceTicks(x0, x1, 6, v => v.toFixed(0)), yt: [0, 100, 200, 300], xlabel: tr("pixel 번호 X", "pixel number X") });
    line(ctx, G.y.slice(x0, x1 + 1).map((v, i) => [X(x0 + i), Y(v)]), wlColor(532), 1.8);
    /* 위쪽 wavelength 눈금 / wavelength ticks on top */
    const l1 = lamOf(x0), l2 = lamOf(x1);
    niceTicks(Math.min(l1, l2), Math.max(l1, l2), 5, v => v.toFixed(1)).forEach(([v, s]) => { const px = CH05_DATA.cal.ref_px - (v - S.ref) * S.D; if (px < x0 || px > x1) return; line(ctx, [[X(px), box.t], [X(px), box.t - 5]], c.muted, 1); txt(ctx, s, X(px), box.t - 8, { color: c.sig, size: 10, align: "center", mono: true }); });
    txt(ctx, tr("wavelength (nm) →", "wavelength (nm) →"), box.l, box.t - 22, { color: c.sig, size: 10.5 });
    G.peaks.forEach(p => {
      dot(ctx, X(p), Y(G.y[p]), 4, c.miss, c.ink);
      txt(ctx, lamOf(p).toFixed(3), X(p), Y(G.y[p]) - 8, { color: c.sig, size: 10, align: "center", mono: true });
      txt(ctx, `q = ${R.qOf.get(p)}`, X(p), Y(G.y[p]) - 21, { color: c.ink, size: 10.5, align: "center", w: "700" });
    });
  });
  function upd() {
    const R = fitNow();
    $("r3").textContent = `${tr("calibration", "calibration")}: λ = ${S.ref.toFixed(2)} − (X − 755)/${S.D.toFixed(1)} · peak ${R.L.length}${tr("개", "")}: ${R.L.map(v => v.toFixed(3)).join(", ")} nm\n` +
      `${tr("이웃 간격", "neighbour gaps")}: ${R.dl.map(v => v.toFixed(3)).join(", ")} nm\n` +
      `${tr("mode 번호", "mode numbers")} q = ${R.F.q.join(", ")} (${tr("빈 mode 포함", "with missing modes")}) → ${tr("least squares 간격", "least-squares spacing")} ${R.F.sl.toFixed(4)} nm, residual ≤ ${(R.F.r * 1000).toFixed(0)} pm → Δz = λ²/(2Δλ) = ${(S.ref * S.ref / (2 * R.F.sl) * 1e-6).toFixed(2)} mm`;
    paint(f);
  }
  bindRange("i3D", "o3D", v => v.toFixed(1) + " px/nm", v => { S.D = v; upd(); });
  bindRange("i3ref", "o3ref", v => v.toFixed(2) + " nm", v => { S.ref = v; upd(); });
  S.D = +$("i3D").value; S.ref = +$("i3ref").value; upd();
})();

/* ── 3절 (2): mode 번호 맞춤 그림, 교과서 예 (cv3m). 글의 1–4 = 그림의 번호
   §3 (2) mode-number fit figure, textbook example (cv3m); items 1–4 of the text = badges ── */
function fitFig(o) {
  const S = { as: "gap" }, qm = o.qmax;
  /* least squares 직선 λ = λ0 + q Δλ / least-squares line */
  function fit() {
    const y = o.lams(), q = o.Q[S.as], n = q.length, mq = q.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n;
    let sxy = 0, sxx = 0; q.forEach((v, i) => { sxy += (v - mq) * (y[i] - my); sxx += (v - mq) ** 2; });
    const sl = sxy / sxx, ic = my - sl * mq, res = y.map((v, i) => v - (ic + sl * q[i])), se = Math.sqrt(res.reduce((a, r) => a + r * r, 0) / (n - 2) / sxx);
    return { y, q, sl, ic, res, se, mx: Math.max(...res.map(Math.abs)) };
  }
  const f = fig(o.cv, w => (w >= 640 ? 320 : 350), (ctx, w, h, c) => {
    const F = fit(), L = q => F.ic + F.sl * q;
    const A = h - 96, b1 = { l: 66, t: 30, w: w - 82, h: A * 0.6 }, b2 = { l: 66, t: 30 + A * 0.6 + 28, w: w - 82, h: A * 0.4 - 6 };
    const lo = Math.min(...F.y, L(0), L(qm)) - 0.05, hi = Math.max(...F.y, L(0), L(qm)) + 0.08;
    const g1 = axes(ctx, c, b1, [-0.5, qm + 0.5], [lo, hi], { xt: Array.from({ length: qm + 1 }, (_, v) => [v, ""]), yt: niceTicks(lo, hi, 4, v => v.toFixed(1)), ylabel: tr("λ_q (nm)", "λ_q (nm)") });
    line(ctx, [[g1.X(-0.3), g1.Y(L(-0.3))], [g1.X(qm + 0.3), g1.Y(L(qm + 0.3))]], c.sig, 1.8);
    if (S.as === "gap") o.MISS.forEach(q => dot(ctx, g1.X(q), g1.Y(L(q)), 4.5, c.bg, c.muted));
    F.q.forEach((q, i) => dot(ctx, g1.X(q), g1.Y(F.y[i]), 5, c.miss, c.ink));
    /* 1 예시 peak, 2 빠진 mode, 3 기울기 = Δλ / 1 example peaks, 2 missing modes, 3 slope = Δλ */
    tag(ctx, c, b1.l + 8, b1.t + 16, 1, tr("예시 peak (주황 점)", "example peaks (orange dots)"), { color: c.miss });
    if (S.as === "gap") tag(ctx, c, b1.l + b1.w - 4, b1.t + b1.h - 8, 2, tr(`빠진 mode q = ${o.MISS.join(", ")} (속 빈 원)`, (o.MISS.length > 1 ? `missing modes q = ${o.MISS.join(", ")} (hollow circles)` : `missing mode q = ${o.MISS[0]} (hollow circle)`)), { color: c.muted, align: "right" });
    tag(ctx, c, b1.l + b1.w, b1.t - 6, 3, tr(`파란 직선의 기울기 Δλ = ${F.sl.toFixed(4)} nm/mode`, `slope of the blue line Δλ = ${F.sl.toFixed(4)} nm/mode`), { color: c.sig, align: "right" });
    const rm = Math.max(10, F.mx * 1e3 * 1.25);
    const g2 = axes(ctx, c, b2, [-0.5, qm + 0.5], [-rm, rm], { xt: Array.from({ length: qm + 1 }, (_, v) => [v, String(v)]), yt: [[-rm, (-rm).toFixed(0)], [0, "0"], [rm, rm.toFixed(0)]], xlabel: tr("mode 번호 q", "mode number q") });
    F.q.forEach((q, i) => { const v = F.res[i] * 1e3; ctx.save(); ctx.fillStyle = c.fa; ctx.fillRect(g2.X(q) - 5, Math.min(g2.Y(0), g2.Y(v)), 10, Math.abs(g2.Y(v) - g2.Y(0))); ctx.restore(); });
    line(ctx, [[b2.l, g2.Y(0)], [b2.l + b2.w, g2.Y(0)]], c.muted, 1);
    tag(ctx, c, b2.l + 2, b2.t - 8, 4, tr(`직선에서 벗어난 정도 (residual, pm): 최대 ${(F.mx * 1e3).toFixed(1)} pm`, `distance from the line (residual, pm): largest ${(F.mx * 1e3).toFixed(1)} pm`), { color: c.fa });
  });
  function upd() {
    const F = fit(), qs = o.Q.gap.join(", "), ms = o.MISS.join(", "), n1 = o.Q.seq.length - 1;
    $(o.read).textContent = S.as === "gap"
      ? tr(`q = ${qs}: Δλ = ${F.sl.toFixed(4)} ± ${F.se.toFixed(4)} nm/mode, 가장 큰 |residual| = ${(F.mx * 1e3).toFixed(1)} pm → 등간격인 빗 하나. 빈 mode: q = ${ms}.`, `q = ${qs}: Δλ = ${F.sl.toFixed(4)} ± ${F.se.toFixed(4)} nm/mode, largest |residual| = ${(F.mx * 1e3).toFixed(1)} pm → one evenly spaced comb. ${o.MISS.length > 1 ? "Missing modes" : "Missing mode"}: q = ${ms}.`)
      : tr(`q = 0–${n1}: 기울기 ${F.sl.toFixed(3)} nm/mode, residual 최대 ${(F.mx * 1e3).toFixed(0)} pm → 직선에 맞지 않는다. 이 번호 매기기는 틀렸다.`, `q = 0–${n1}: slope ${F.sl.toFixed(3)} nm/mode, residuals up to ${(F.mx * 1e3).toFixed(0)} pm → no straight line: this numbering is wrong.`);
    paint(f);
  }
  bindSeg(o.seg, v => { S.as = v; upd(); });
  upd();
}
/* 이론: 예시 peak 6개, 0.140 nm 빗에서 mode 4가 빠짐 (예시 값, tools/ch05_theory_numbers.py)
   theory: six example peaks, a 0.140 nm comb with mode 4 missing (example values) */
fitFig({ cv: "cv3m", read: "r3m", seg: "g3m", lams: () => [531.300, 531.442, 531.578, 531.721, 532.002, 532.139], Q: { gap: [0, 1, 2, 3, 5, 6], seq: [0, 1, 2, 3, 4, 5] }, MISS: [4], qmax: 6 });

/* ───────────── 4절: cavity mode와 gain, 글의 1–4 = 그림의 번호. 왼쪽 = cavity, 오른쪽 위 = gain과 loss, 아래 = 출력 spectrum
   §4 cavity modes and gain, items 1–4 = badges. Left = the cavity, right top = gain and loss, bottom = output spectrum ───────────── */
(function () {
  const S = { nL: 1.25, gw: 1.0, pump: 1.2 };
  const f = fig("cv4", w => (w >= 640 ? 390 : 690), (ctx, w, h, c) => {
    const wide = w >= 640, VIO = wlColor(405), M = combModel(S.nL, S.gw, S.pump);
    const A = wide ? { x: 0, y: 0, w: Math.min(270, w * 0.3), h } : { x: 0, y: 0, w, h: 220 };
    const R = wide ? { x: A.w + 16, y: 0, w: w - A.w - 16, h } : { x: 0, y: 232, w, h: h - 232 };
    if (wide) line(ctx, [[A.w + 6, 14], [A.w + 6, h - 10]], c.line, 1);
    /* 1 cavity와 standing wave (q = 6, 7로 그림) / 1 the cavity and standing waves (drawn with q = 6, 7) */
    btitle(ctx, c, 1, tr("cavity: 왕복 2nL = q λ_q", "cavity: round trip 2nL = q λ_q"), A.x + 2, A.y + 18, A.w - 6);
    const xL = A.x + 24, xR = A.x + A.w - 24, yc = A.y + (wide ? 130 : 96), amp = wide ? 44 : 36;
    [[6, 1, null, 2.2], [7, 0.6, [5, 3], 1.6]].forEach(([q, al, dash, wd]) => {
      const pts = []; for (let i = 0; i <= 200; i++) { const u = i / 200; pts.push([xL + u * (xR - xL), yc - amp * Math.sin(q * Math.PI * u)]); }
      ctx.save(); ctx.globalAlpha = al; line(ctx, pts, VIO, wd, dash); ctx.restore();
    });
    line(ctx, [[xL, yc - amp - 14], [xL, yc + amp + 14]], c.ink, 4); line(ctx, [[xR, yc - amp - 14], [xR, yc + amp + 14]], c.ink, 4);
    txt(ctx, tr("거울", "mirror"), xL, yc - amp - 20, { color: c.muted, size: 10.5, align: "center" }); txt(ctx, tr("거울", "mirror"), xR, yc - amp - 20, { color: c.muted, size: 10.5, align: "center" });
    ubrack(ctx, xL, xR, yc + amp + 26, c.ink);
    txt(ctx, tr("길이 L, index n", "length L, index n"), (xL + xR) / 2, yc + amp + 42, { color: c.ink, size: 11, align: "center", w: "600" });
    const qr = Math.round(2 * S.nL * 1e6 / 405 / 10) * 10;
    wrapTxt(ctx, tr(`실선 q = 6, 점선 q = 7: 두 거울에서 0이 되는 standing wave만 남는다. 실제 q = 2nL/λ ≈ ${qr}`, `solid q = 6, dashed q = 7: only standing waves that vanish at both mirrors survive. Real q = 2nL/λ ≈ ${qr}`),
      A.x + 6, yc + amp + 64, A.w - 12, 15, { color: c.muted, size: 11 });
    /* 오른쪽 위: 3 gain × pump, 4 loss / right top: 3 gain × pump, 4 loss */
    const span = M.span, ymax = Math.max(1.4, S.pump * 1.15), top = R.y + 40;
    const bG = { l: R.x + 44, t: top, w: R.w - 56, h: (R.h - 40 - 86) * 0.42 };
    const bS = { l: bG.l, t: bG.t + bG.h + 40, w: bG.w, h: R.y + R.h - (bG.t + bG.h + 40) - 46 };
    const gG = axes(ctx, c, bG, [-span, span], [0, ymax], { xt: niceTicks(-span, span, 6).map(([v]) => [v, ""]), yt: [[0, "0"], [1, "1"]] });
    btitle(ctx, c, 3, tr("gain = pump × gain 곡선 (회색)", "gain = pump × gain curve (grey)"), bG.l - 40, bG.t - 14, bG.w * 0.62, { size: 12 });
    const sp = M.dl / (2 * span) * bG.w, rr = Math.max(1.2, Math.min(3.5, sp * 0.3));
    /* 촘촘하면 laser가 아닌 mode는 작은 점, laser인 mode만 채운 원 / when dense, non-lasing modes are small dots and only lasing modes are filled circles */
    M.modes.forEach(m => { if (m.lase) dot(ctx, gG.X(m.x), gG.Y(m.G), Math.max(2.8, rr), VIO, c.ink); else if (sp < 7) dot(ctx, gG.X(m.x), gG.Y(m.G), 1.3, VIO); else dot(ctx, gG.X(m.x), gG.Y(m.G), rr, c.bg, VIO); });
    const gp = []; for (let i = 0; i <= 240; i++) { const x = -span + i / 240 * 2 * span; gp.push([gG.X(x), gG.Y(S.pump * M.g(x))]); }
    line(ctx, gp, c.muted, 1.6);
    line(ctx, [[bG.l, gG.Y(1)], [bG.l + bG.w, gG.Y(1)]], c.fa, 1.6, [6, 4]);
    tag(ctx, c, bG.l + bG.w, gG.Y(1) - 6, 4, tr("loss: 이 선 위의 mode만 laser", "loss: only modes above this line lase"), { color: c.fa, align: "right" });
    /* 오른쪽 아래: 출력 spectrum, 2 Δλ / right bottom: output spectrum, 2 Δλ */
    const gS = axes(ctx, c, bS, [-span, span], [0, 1.35], { xt: niceTicks(-span, span, 6, v => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(2)), yt: [], xlabel: tr("λ − 405 nm (nm)", "λ − 405 nm (nm)") });
    txt(ctx, tr("출력 spectrum (model)", "output spectrum (model)"), bS.l, bS.t - 8, { color: c.muted, size: 11 });
    M.modes.forEach(m => line(ctx, [[gS.X(m.x), gS.Y(0)], [gS.X(m.x), gS.Y(m.a)]], VIO, sp > 4 ? 2.2 : 1.4));
    const yb = gS.Y(1.2); dbrack(ctx, gS.X(0), gS.X(M.dl), yb, c.sig);
    tag(ctx, c, gS.X(M.dl) + 8, yb + 4, 2, `Δλ = λ²/(2nL) = ${M.dl.toFixed(4)} nm`, { color: c.sig });
  });
  function upd() {
    const M = combModel(S.nL, S.gw, S.pump), dnu = PL_C / (2 * S.nL * 1e-3), nL = M.modes.filter(m => m.lase).length;
    $("r4").textContent = `nL = ${S.nL.toFixed(2)} mm → Δλ = λ²/(2nL) = ${M.dl.toFixed(4)} nm, Δν = c/(2nL) = ${(dnu / 1e9).toFixed(0)} GHz\n` +
      (S.pump <= 1 ? tr(`pump ${S.pump.toFixed(2)}: gain 최대 < loss → threshold 아래. gain 곡선 전체에 약한 mode 빗 (cavity가 거른 spontaneous emission)`, `pump ${S.pump.toFixed(2)}: peak gain < loss → below threshold. A weak comb over the whole gain curve (spontaneous emission filtered by the cavity)`)
        : tr(`pump ${S.pump.toFixed(2)}: gain > loss인 mode ${nL}개 (채운 점)만 강하게 laser가 된다`, `pump ${S.pump.toFixed(2)}: only the ${nL} modes with gain > loss (filled dots) lase strongly`));
    paint(f);
  }
  bindRange("i4nL", "o4nL", v => v.toFixed(2) + " mm", v => { S.nL = v; upd(); });
  bindRange("i4gw", "o4gw", v => v.toFixed(1) + " nm", v => { S.gw = v; upd(); });
  bindRange("i4p", "o4p", v => "×" + v.toFixed(2) + (v <= 1 ? tr(" (threshold 아래)", " (below threshold)") : tr(" (threshold 위)", " (above threshold)")), v => { S.pump = v; upd(); });
  S.nL = +$("i4nL").value; S.gw = +$("i4gw").value; S.pump = +$("i4p").value; upd();
})();

/* ───────────── 11절 B: 보라 GaN diode, threshold 아래와 위 / §11 part B: violet GaN diode below and above threshold ───────────── */
(function () {
  const S = { D: 122.8, show: "both" };
  const sp = CH05_DATA.v24_spacing_px;
  /* 24 mA 빗의 peak (최대의 30% 위, 이웃 ±6 px에서 가장 큼) / peaks of the 24 mA comb (above 30% of max, largest within ±6 px) */
  const a0 = D5.v_24.y, ma0 = Math.max(...a0), PK = [];
  for (let i = 207; i < 1214; i++) if (a0[i] > 0.3 * ma0 && a0[i] >= Math.max(...a0.slice(i - 6, i + 7))) PK.push(i);
  const p0 = PK.find(p => p >= 860) || PK[0], p5 = PK[PK.indexOf(p0) + 5];
  const f = fig("cv5", w => (w >= 640 ? 270 : 290), (ctx, w, h, c) => {
    const a = D5.v_24.y, b = D5.v_30.y, ma = Math.max(...a), mb = Math.max(...b), box = { l: 46, t: 30, w: w - 62, h: h - 68 };
    const { X, Y } = axes(ctx, c, box, [200, 1220], [0, 1.18], { xt: niceTicks(200, 1200, 5, v => v.toFixed(0)), yt: [0, 0.5, 1], xlabel: tr("pixel 번호 (2차 diffraction)", "pixel number (second order)") });
    if (S.show !== "30") line(ctx, a.slice(200, 1221).map((v, i) => [X(200 + i), Y(v / ma)]), c.vio, 1.4);
    if (S.show !== "24") line(ctx, b.slice(200, 1221).map((v, i) => [X(200 + i), Y(v / mb)]), c.miss, 1.6);
    txt(ctx, tr("보라 = 24 mA (threshold 아래)", "violet = 24 mA (below threshold)"), box.l + 6, box.t + 10, { color: c.vio, size: 11, w: "600" });
    txt(ctx, tr("주황 = 30 mA (threshold 위)", "orange = 30 mA (above threshold)"), box.l + 6, box.t + 26, { color: c.miss, size: 11, w: "600" });
    if (S.show !== "30" && p5) { const yb = Y(1.1); dbrack(ctx, X(p0), X(p5), yb, c.vio); txt(ctx, tr(`5 간격 = ${p5 - p0} px (≈ ${sp} px씩)`, `5 gaps = ${p5 - p0} px (≈ ${sp} px each)`), (X(p0) + X(p5)) / 2, yb - 5, { color: c.vio, size: 11, w: "700", align: "center" }); }
  });
  function upd() {
    const D2 = 2 * S.D, dl = sp / D2, ngL = 404.4 * 404.4 / (2 * dl) * 1e-6;
    $("r5").textContent = `${tr("mode 빗의 간격 (autocorrelation)", "comb spacing (autocorrelation)")}: ${sp} px · ${tr("1차 calibration", "first-order calibration")} ${S.D.toFixed(1)} px/nm → ${tr("2차는", "second order")} ${D2.toFixed(1)} px/nm\n` +
      `Δλ = ${sp}/${D2.toFixed(1)} = ${dl.toFixed(4)} nm → n_g L = λ²/(2Δλ) = ${ngL.toFixed(2)} mm · ${tr("n ≈ 2.5로 나누면 L ≈", "divided by n ≈ 2.5: L ≈")} ${(ngL / 2.5 * 1e3).toFixed(0)} µm · ${tr("보통 400–600 µm", "typically 400–600 µm")}`;
    paint(f);
  }
  bindRange("i5D", "o5D", v => v.toFixed(1) + " px/nm", v => { S.D = v; upd(); });
  bindSeg("g5", v => { S.show = v; upd(); });
  S.D = +$("i5D").value; upd();
})();

/* ───────────── 6절: resolution, Gaussian slit image로 본 mode 빗 (model). 글의 1–3 = 단계 = 그림의 번호
   §6 resolution, a mode comb seen through a Gaussian slit image (model); items 1–3 = steps = badges ───────────── */
function combFig(o) {
  const S = { m: o.m, dl: o.dl, w: o.w, D: o.D, st: 3, grow: 1 };
  const HW = 80, REACH = 2.2;
  /* 반 높이 폭이 wd인 Gaussian slit image / Gaussian slit image with FWHM wd */
  const g = (x, wd) => Math.exp(-4 * Math.LN2 * x * x / (wd * wd));
  const spc = () => S.m * S.D * S.dl;
  /* 끝없는 빗의 합 (선은 k·ΔX에) / sum of an endless comb with lines at k·ΔX */
  function comb(x, wd) { const s = spc(), reach = REACH * wd + 1; let v = 0; for (let k = Math.floor((x - reach) / s); k <= Math.ceil((x + reach) / s); k++) v += g(x - k * s, wd); return v; }
  function contrast() { const s = spc(); let mx = -1, mn_ = 1e9; for (let i = 0; i <= 240; i++) { const v = comb(i / 240 * s, S.w); mx = Math.max(mx, v); mn_ = Math.min(mn_, v); } return (mx - mn_) / (mx + mn_); }
  const f = fig("cv" + o.p, w => (w >= 640 ? 350 : 370), (ctx, w, h, c) => {
    const box = { l: 46, t: 44, w: w - 62, h: h - 112 }, s = spc(), col_ = wlColor(o.nm), wd = S.st === 2 ? S.w * (0.06 + 0.94 * S.grow) : S.w;
    const { X, Y } = axes(ctx, c, box, [-HW, HW], [0, 1.42], { xt: niceTicks(-HW, HW, 8, v => v.toFixed(0)), yt: [0, 0.5, 1].map(v => [v, v.toFixed(1)]), xlabel: tr("pixel (가운데 mode에서)", "pixel (from the centre mode)") });
    txt(ctx, tr("세기 (최대 = 1)", "intensity (max = 1)"), box.l, box.t - 24, { color: c.muted, size: 11.5 });
    /* 위쪽 wavelength 눈금: x/(mD) nm / wavelength ticks on top: x/(mD) nm */
    const nmMax = HW / (S.m * S.D);
    niceTicks(-nmMax, nmMax, 6, v => (v > 0 ? "+" : "") + v.toFixed(2)).forEach(([v, lab]) => { const x = X(v * S.m * S.D); line(ctx, [[x, box.t], [x, box.t - 5]], c.muted, 1); txt(ctx, lab, x, box.t - 8, { color: c.muted, size: 10, align: "center", mono: true }); });
    txt(ctx, tr("Δλ (nm) →", "Δλ (nm) →"), box.l + box.w, box.t - 24, { color: c.muted, size: 10.5, align: "right" });
    /* 합의 최대 (3단계에서 slit image 하나의 크기 = 1/최대) / maximum of the sum (in step 3 one slit image is 1/max tall) */
    let smx = 0; for (let i = 0; i <= 640; i++) smx = Math.max(smx, comb(-HW + i / 640 * 2 * HW, S.w));
    const sc = S.st === 3 ? 1 / smx : 1;
    clipBox(ctx, box);
    const k0 = Math.ceil(-HW / s) - 1, k1 = Math.floor(HW / s) + 1;
    /* 1단계 선은 진하게, 2–3단계에서는 옅게 남긴다 / step-1 lines bold, kept faint in steps 2–3 */
    ctx.save(); if (S.st > 1) ctx.globalAlpha = 0.35;
    for (let k = k0; k <= k1; k++) line(ctx, [[X(k * s), Y(0)], [X(k * s), Y(sc)]], col_, S.st === 1 ? 2.4 : 1);
    ctx.restore();
    if (S.st >= 2) for (let k = k0; k <= k1; k++) { const pts = []; for (let i = 0; i <= 120; i++) { const x = k * s + (i / 60 - 1) * REACH * wd; pts.push([X(x), Y(sc * g(x - k * s, wd))]); } ctx.save(); ctx.globalAlpha = S.st === 2 ? 0.95 : 0.45; line(ctx, pts, col_, S.st === 2 ? 1.8 : 1.2); ctx.restore(); }
    if (S.st === 3) { /* 합 (최대 = 1로) / the sum, scaled to max 1 */
      const pts = []; let mx = 0; for (let i = 0; i <= 640; i++) { const x = -HW + i / 640 * 2 * HW, v = comb(x, S.w); mx = Math.max(mx, v); pts.push([x, v]); }
      ctx.save(); ctx.globalAlpha = 0.15 + 0.85 * S.grow; line(ctx, pts.map(([x, v]) => [X(x), Y(v / mx)]), c.ink, 2.4); ctx.restore();
    }
    ctx.restore();
    /* 1 ΔX 괄호, 2 w 막대, 3 합 / 1 the ΔX bracket, 2 the w bar, 3 the sum */
    const yb = Y(1.16); dbrack(ctx, X(0), X(s), yb, c.sig);
    tag(ctx, c, X(s) + 8, yb + 4, 1, `ΔX = m·D·Δλ = ${s.toFixed(1)} px`, { color: c.sig });
    if (S.st >= 2) { line(ctx, [[X(-S.w / 2), Y(0.5 * sc)], [X(S.w / 2), Y(0.5 * sc)]], c.fa, 2.6); tag(ctx, c, X(S.w / 2) + 6, Y(0.5 * sc) + 4, 2, `w = ${S.w.toFixed(1)} px`, { color: c.fa }); }
    if (S.st === 3) tag(ctx, c, box.l + 4, Y(1.32) + 4, 3, tr(`검정 = 합 = camera 신호 · contrast ${contrast().toFixed(2)}`, `black = sum = camera signal · contrast ${contrast().toFixed(2)}`), { color: c.ink });
    fitTxt(ctx, tr("보라 = mode 선과 그 slit image · 파랑 = ΔX · 빨강 = w · model: Gaussian slit image, 같은 세기의 mode", "violet = mode lines and their slit images · blue = ΔX · red = w · model: Gaussian slit image, equal modes"), box.l, h - 8, box.w, { color: c.muted, size: 10.5 });
  });
  const verdict = k => (k > 0.9 ? tr("갈라진 peak", "separate peaks") : k > 0.5 ? tr("갈라지지만 사이가 0까지 가지 않음", "resolved, dips not down to zero") : k > 0.1 ? tr("작은 물결뿐", "only a ripple") : tr("합쳐짐", "merged"));
  function upd(repaint = true) {
    const s = spc(), k = contrast(), di = S.w / (S.m * S.D);
    const step = { 1: tr("1단계 · 가는 선: mode가 ΔX마다 하나씩 (폭 0으로 그림).", "Step 1 · Sharp lines: one mode every ΔX (drawn with zero width)."),
      2: tr("2단계 · 선마다 slit image (반 높이 폭 w): camera가 가는 선 하나를 보는 모양.", "Step 2 · A slit image (FWHM w) on each line: how the camera sees one sharp line."),
      3: tr("3단계 · 합 = camera가 보는 신호.", "Step 3 · The sum = the signal the camera records.") }[S.st];
    $("r" + o.p).textContent = `${step}\nΔX = m D Δλ = ${S.m} × ${S.D.toFixed(1)} × ${S.dl.toFixed(4)} = ${s.toFixed(1)} px · w = ${S.w.toFixed(2)} px → ΔX/w = ${(s / S.w).toFixed(2)} · contrast = ${k.toFixed(2)}: ${verdict(k)}\n` +
      tr(`instrument width δλ = w/(mD) = ${di.toFixed(3)} nm, mode 간격 ${S.dl.toFixed(4)} nm`, `Instrument width δλ = w/(mD) = ${di.toFixed(3)} nm, mode spacing ${S.dl.toFixed(4)} nm`);
    if (repaint) paint(f);
  }
  let raf = 0;
  function grow() { cancelAnimationFrame(raf); if (REDUCED || S.st === 1) { S.grow = 1; paint(f); return; } S.grow = 0; const t0 = performance.now();
    const loop = t => { S.grow = Math.min(1, (t - t0) / 900); paint(f); if (S.grow < 1) raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop); }
  const fmts = { dl: v => v.toFixed(4) + " nm", w: v => v.toFixed(2) + " px", D: v => v.toFixed(1) + " px/nm" };
  bindRange("i" + o.p + "dl", "o" + o.p + "dl", fmts.dl, v => { S.dl = v; upd(); });
  bindRange("i" + o.p + "w", "o" + o.p + "w", fmts.w, v => { S.w = v; upd(); });
  bindRange("i" + o.p + "D", "o" + o.p + "D", fmts.D, v => { S.D = v; upd(); });
  bindSeg("g" + o.p + "m", v => { S.m = +v; upd(); });
  /* slit image w slider는 2단계부터 보인다 / the slit-image w slider appears from step 2 */
  const wLab = $("i" + o.p + "w").closest("label"), showW = () => { wLab.style.display = S.st >= 2 ? "" : "none"; };
  bindSeg("g" + o.p + "st", v => { S.st = +v; showW(); upd(); grow(); });
  S.dl = +$("i" + o.p + "dl").value; S.w = +$("i" + o.p + "w").value; S.D = +$("i" + o.p + "D").value; showW(); upd();
}
/* 교과서 숫자 (w = 8 px, D = 100 px/nm, 0.5 mm diode의 Δλ = 0.0656 nm) / textbook numbers */
combFig({ p: "RT", nm: 405, m: 1, dl: 0.0656, w: 8, D: 100 });

/* ───────────── 7절: spectrum → Michelson fringe, 이론 model (같은 간격 mode, Gaussian envelope). 글의 1–3 = 그림의 번호
   §7 spectrum → Michelson fringes, theory model (evenly spaced modes, Gaussian envelope); items 1–3 = badges ───────────── */
(function () {
  const S = { dl: 0.14, N: 6, z: 0.5 }, L0 = 532;
  /* mode q의 (wavelength nm, 세기) / (wavelength nm, intensity) of each mode */
  const peaks = () => { const m = (S.N - 1) / 2, sg = Math.max(1, S.N / 3.5); return Array.from({ length: S.N }, (_, q) => [L0 + (q - m) * S.dl, Math.exp(-((q - m) ** 2) / (2 * sg * sg))]); };
  function vis(z, pk) { let re = 0, im = 0, tot = 0; pk.forEach(([l, I]) => { const p = 4 * Math.PI * z * 1e-3 / (l * 1e-9); re += I * Math.cos(p); im += I * Math.sin(p); tot += I; }); return Math.hypot(re, im) / tot; }
  const zr = () => L0 * L0 / (2 * S.dl) * 1e-6; /* λ²/(2Δλ) mm */
  const f = fig("cv6m", w => (w >= 640 ? 390 : 700), (ctx, w, h, c) => {
    const wide = w >= 640, pk = peaks(), GR = wlColor(532), tot = pk.reduce((a, p) => a + p[1], 0);
    const A = wide ? { x: 0, y: 0, w: w * 0.36, h: 150 } : { x: 0, y: 0, w, h: 150 };
    const B = wide ? { x: 0, y: 160, w: w * 0.36, h: h - 160 } : { x: 0, y: 160, w, h: 250 };
    const C = wide ? { x: w * 0.36 + 16, y: 0, w: w * 0.64 - 16, h } : { x: 0, y: 420, w, h: h - 420 };
    if (wide) line(ctx, [[A.w + 8, 14], [A.w + 8, h - 10]], c.line, 1);
    /* 1 spectrum: peak 위치와 높이 / 1 spectrum: peak positions and heights */
    btitle(ctx, c, 1, tr("spectrum: peak 위치 λ_k, 높이 I_k", "spectrum: peak positions λ_k, heights I_k"), A.x, A.y + 16, A.w - 4, { size: 12 });
    const bA = { l: A.x + 16, t: A.y + 42, w: A.w - 32, h: A.h - 84 }, span = Math.max(S.dl * (S.N / 2 + 0.8), 0.3);
    const gA = axes(ctx, c, bA, [L0 - span, L0 + span], [0, 1.3], { xt: niceTicks(L0 - span, L0 + span, 4, v => v.toFixed(1)), yt: [], xlabel: "λ (nm)" });
    pk.forEach(([l, I]) => line(ctx, [[gA.X(l), gA.Y(0)], [gA.X(l), gA.Y(I)]], GR, 3));
    const m0 = Math.floor((S.N - 1) / 2), yb = gA.Y(1.15);
    dbrack(ctx, gA.X(pk[m0][0]), gA.X(pk[m0 + 1][0]), yb, c.sig);
    txt(ctx, "Δλ", (gA.X(pk[m0][0]) + gA.X(pk[m0 + 1][0])) / 2, yb - 4, { color: c.sig, size: 11, w: "700", align: "center" });
    /* 2 거울 위치 z에서 fringe phase 화살표의 합 / 2 the sum of the fringe-phase arrows at mirror position z */
    btitle(ctx, c, 2, tr(`z = ${S.z.toFixed(2)} mm: phase 4πz/λ_k의 화살표를 더한다`, `z = ${S.z.toFixed(2)} mm: add arrows of phase 4πz/λ_k`), B.x, B.y + 16, B.w - 4, { size: 12 });
    const Rr = Math.min(B.w * 0.34, (B.h - 76) * 0.5), O = [B.x + B.w / 2, B.y + 34 + Rr + 6];
    ctx.save(); ctx.strokeStyle = c.line; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(O[0], O[1], Rr, 0, 7); ctx.stroke(); ctx.restore();
    txt(ctx, tr("원 = V = 1 (모두 한 줄)", "circle = V = 1 (all in line)"), O[0] + Rr * 0.72, O[1] - Rr * 0.72 - 4, { color: c.muted, size: 10, align: "left" });
    let px = O[0], py = O[1];
    pk.forEach(([l, I]) => { const ph = 4 * Math.PI * S.z * 1e6 / l - 4 * Math.PI * S.z * 1e6 / L0, L = I / tot * Rr, nx = px + L * Math.cos(ph), ny = py - L * Math.sin(ph); sArrow(ctx, px, py, nx, ny, c.muted, 1.8); px = nx; py = ny; });
    const v = vis(S.z, pk);
    sArrow(ctx, O[0], O[1], px, py, c.ok, 2.8); dot(ctx, O[0], O[1], 2.5, c.ink);
    txt(ctx, tr(`회색 = peak 하나 (길이 I_k) · 초록 = 합: |합|/ΣI = V = ${v.toFixed(2)}`, `grey = one peak (length I_k) · green = sum: |sum|/ΣI = V = ${v.toFixed(2)}`), B.x + B.w / 2, O[1] + Rr + 20, { color: c.ok, size: 11, w: "600", align: "center" });
    /* 3 V(z)와 되살아나는 거리 / 3 V(z) and the revival distance */
    const bC = { l: C.x + 44, t: C.y + 34, w: C.w - 56, h: C.h - 74 };
    const { X, Y } = axes(ctx, c, bC, [0, 4], [0, 1.12], { xt: [0, 1, 2, 3, 4].map(v => [v, v + ""]), yt: [0, 0.5, 1], xlabel: tr("거울 이동 z (mm)", "mirror displacement z (mm)"), ylabel: tr("visibility V(z) (초록)", "visibility V(z) (green)") });
    const pts = []; for (let i = 0; i <= 800; i++) { const z = i / 200; pts.push([X(z), Y(vis(z, pk))]); }
    ctx.save(); ctx.fillStyle = c.okwash; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.lineTo(X(4), Y(0)); ctx.lineTo(X(0), Y(0)); ctx.closePath(); ctx.fill(); ctx.restore();
    line(ctx, pts, c.ok, 2);
    for (let k = 1; k * zr() <= 4; k++) line(ctx, [[X(k * zr()), Y(0)], [X(k * zr()), Y(1.05)]], c.miss, 1.2, [4, 4]);
    if (zr() <= 4) { const s = `Δz = λ²/(2Δλ) = ${zr().toFixed(2)} mm`, right = X(zr()) + 8 + txtW(ctx, s) + 30 > bC.l + bC.w; tag(ctx, c, right ? X(zr()) - 8 : X(zr()) + 8, bC.t + 2, 3, s, { color: c.miss, align: right ? "right" : "left" }); }
    line(ctx, [[X(S.z), bC.t + bC.h], [X(S.z), Y(v)]], c.ink, 1, [2, 3]); dot(ctx, X(S.z), Y(v), 5, c.bg, c.ink);
  });
  function upd() {
    paint(f);
    const v = vis(S.z, peaks());
    $("r6m").textContent = tr(`model: mode ${S.N}개, 간격 Δλ = ${S.dl.toFixed(3)} nm (532 nm 근처) · z = ${S.z.toFixed(2)} mm에서 V = ${v.toFixed(2)}`, `Model: ${S.N} modes, spacing Δλ = ${S.dl.toFixed(3)} nm (near 532 nm) · V = ${v.toFixed(2)} at z = ${S.z.toFixed(2)} mm`) + "\n" +
      tr(`되살아나는 거울 간격 Δz = λ²/(2Δλ) = ${zr().toFixed(2)} mm, 그곳의 V = ${vis(zr(), peaks()).toFixed(2)}`, `revival mirror step Δz = λ²/(2Δλ) = ${zr().toFixed(2)} mm, V there = ${vis(zr(), peaks()).toFixed(2)}`);
  }
  bindRange("i6m", "o6m", v => v.toFixed(3) + " nm", v => { S.dl = v; upd(); });
  bindRange("i6n", "o6n", v => v.toFixed(0), v => { S.N = v; upd(); });
  bindRange("i6z", "o6z", v => v.toFixed(2) + " mm", v => { S.z = v; upd(); });
  S.dl = +$("i6m").value; S.N = +$("i6n").value; S.z = +$("i6z").value; upd();
})();

/* ───────────── 8절: 시간으로 보기, 왕복마다 되풀이되는 빛. 글의 1–4 = 그림의 번호
   §8 the time picture, light that repeats every round trip; items 1–4 = badges ───────────── */
(function () {
  /* λ와 Δλ (nm), 교과서 예: 0.14 nm 간격의 초록 빗, 4절의 0.5 mm diode (n = 2.5). T = λ²/(cΔλ) (tools/ch05_theory_numbers.py)
     λ and Δλ (nm), textbook examples: a green comb with 0.14 nm spacing and the 0.5 mm diode of §4 (n = 2.5) */
  const PRE = { g: { lam: 532, dl: 0.14, nm: 532 }, v: { lam: 405, dl: 0.0656, nm: 405 } };
  const S = { pre: "g", N: 6, ph: "r", tau: 0.5, t: 0, on: false, phi: [], rng: makeRng(5150) };
  const Tps = () => { const P = PRE[S.pre]; return (P.lam * 1e-9) ** 2 / (PL_C * P.dl * 1e-9) * 1e12; };
  const amp = q => { const sg = Math.max(1, S.N / 3.5), m = (S.N - 1) / 2; return Math.exp(-((q - m) ** 2) / (2 * sg * sg)); };
  function newPhases() { S.phi = Array.from({ length: 12 }, () => 2 * Math.PI * S.rng.u()); }
  const phase = q => (S.ph === "l" ? 0 : S.phi[q]);
  /* envelope F(t), t는 T 단위 / the envelope F(t) with t in units of T */
  function F(t) { let re = 0, im = 0; for (let q = 0; q < S.N; q++) { const a = amp(q), th = -2 * Math.PI * q * t + phase(q); re += a * Math.cos(th); im += a * Math.sin(th); } return [re, im]; }
  const I = t => { const z = F(t); return z[0] * z[0] + z[1] * z[1]; };
  /* visibility V(τ) = |Σ a² e^{−i2πqτ}| / Σ a² (phase와 무관) / independent of the phases */
  function V(tau) { let re = 0, im = 0, s = 0; for (let q = 0; q < S.N; q++) { const a2 = amp(q) ** 2; re += a2 * Math.cos(2 * Math.PI * q * tau); im -= a2 * Math.sin(2 * Math.PI * q * tau); s += a2; } return Math.hypot(re, im) / s; }
  const f = fig("cvTP", w => (w >= 640 ? 390 : 720), (ctx, w, h, c) => {
    const wide = w >= 640, T = Tps(), amax = Array.from({ length: S.N }, (_, q) => amp(q)).reduce((a, b) => a + b, 0), Imax = amax * amax;
    const A = wide ? { x: 0, y: 0, w: w * 0.34, h } : { x: 0, y: 0, w, h: 280 };
    const B = wide ? { x: w * 0.34 + 12, y: 0, w: w * 0.66 - 12, h: h * 0.52 } : { x: 0, y: 290, w, h: 210 };
    const Cc = wide ? { x: w * 0.34 + 12, y: h * 0.52 + 6, w: w * 0.66 - 12, h: h * 0.48 - 6 } : { x: 0, y: 510, w, h: h - 510 };
    /* 1 mode 화살표를 이어 붙인 합 / 1 the mode arrows added tip to tail */
    const Rp = Math.min(A.w * 0.4, A.h * 0.34, 120), cx = A.x + A.w / 2, cy = A.y + 44 + Rp + 6, k = Rp / amax;
    btitle(ctx, c, 1, tr("mode 화살표: mode q는 q배 빠르게 돈다", "mode arrows: mode q turns q times as fast"), A.x, A.y + 16, A.w - 6, { size: 12 });
    ctx.save(); ctx.strokeStyle = c.line; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(cx, cy, Rp, 0, 7); ctx.stroke(); ctx.restore();
    let px = cx, py = cy;
    for (let q = 0; q < S.N; q++) { const a = amp(q), th = -2 * Math.PI * q * S.t + phase(q), nx = px + a * k * Math.cos(th), ny = py - a * k * Math.sin(th); sArrow(ctx, px, py, nx, ny, c.muted, 1.8); px = nx; py = ny; }
    sArrow(ctx, cx, cy, px, py, c.sig, 2.8); dot(ctx, cx, cy, 2.5, c.ink);
    txt(ctx, tr("회색 = mode 하나 · 파랑 = 합 F(t)", "grey = one mode · blue = sum F(t)"), cx, cy + Rp + 20, { color: c.muted, size: 11, align: "center" });
    txt(ctx, `t = ${S.t.toFixed(2)} T = ${(S.t * T).toFixed(2)} ps · |F|² = ${(I(S.t) / Imax).toFixed(2)} ${tr("× 최대", "× max")}`, cx, cy + Rp + 38, { color: c.sig, size: 11, align: "center", mono: true, w: "600" });
    /* 2 |F(t)|²와 주기 T, 3 τ만큼 늦은 사본 / 2 |F(t)|² and its period T, 3 the copy delayed by τ */
    const b1 = { l: B.x + 44, t: B.y + 30, w: B.w - 56, h: B.h - 66 };
    const g1 = axes(ctx, c, b1, [0, 3], [0, 1.3], { xt: [[0, "0"], [1, "T"], [2, "2T"], [3, "3T"]], yt: [0, 0.5, 1].map(v => [v, v.toFixed(1)]), xlabel: tr(`시간 t (T = ${T.toFixed(2)} ps)`, `time t (T = ${T.toFixed(2)} ps)`), ylabel: tr("|F(t)|² (파랑, 최대 = 1)", "|F(t)|² (blue, max = 1)") });
    const p1 = [], p2 = []; for (let i = 0; i <= 600; i++) { const t = i / 200; p1.push([g1.X(t), g1.Y(I(t) / Imax)]); p2.push([g1.X(t), g1.Y(I(t - S.tau) / Imax)]); }
    line(ctx, p2, c.miss, 1.6, [5, 3]); line(ctx, p1, c.sig, 2);
    const tc = S.t % 3; line(ctx, [[g1.X(tc), b1.t], [g1.X(tc), b1.t + b1.h]], c.ink, 1, [3, 3]);
    const yb = g1.Y(1.16); dbrack(ctx, g1.X(1), g1.X(2), yb, c.sig);
    tag(ctx, c, g1.X(1.5) - 70, yb - 3, 2, tr(`T = ${T.toFixed(2)} ps마다 같은 모양`, `same shape every T = ${T.toFixed(2)} ps`), { color: c.sig });
    tag(ctx, c, b1.l + b1.w, b1.t - 8, 3, tr("주황 점선 = τ만큼 늦은 사본", "orange dashed = copy delayed by τ"), { color: c.miss, align: "right" });
    /* 4 지연에 따른 visibility, 위쪽에 거울 눈금 / 4 visibility versus delay, mirror reading on top */
    const b2 = { l: Cc.x + 44, t: Cc.y + 36, w: Cc.w - 56, h: Cc.h - 72 };
    const g2 = axes(ctx, c, b2, [0, 2.5], [0, 1.05], { xt: [[0, "0"], [0.5, "T/2"], [1, "T"], [1.5, "3T/2"], [2, "2T"], [2.5, "5T/2"]], yt: [0, 0.5, 1].map(v => [v, v.toFixed(1)]), xlabel: tr("지연 τ", "delay τ") });
    txt(ctx, tr("visibility V(τ) (초록)", "visibility V(τ) (green)"), b2.l, b2.t - 22, { color: c.muted, size: 11.5 });
    const dzT = PL_C * T * 1e-12 / 2 * 1e3; /* 한 주기의 거울 이동 (mm) / mirror step per period (mm) */
    niceTicks(0, 2.5 * dzT, 5, v => +v.toFixed(2) + "").forEach(([v, lab]) => { const x = g2.X(v / dzT); line(ctx, [[x, b2.t], [x, b2.t - 5]], c.muted, 1); txt(ctx, lab, x, b2.t - 8, { color: c.muted, size: 10, align: "center", mono: true }); });
    txt(ctx, tr("거울 Δz (mm) →", "mirror Δz (mm) →"), b2.l + b2.w, b2.t - 22, { color: c.muted, size: 10.5, align: "right" });
    const pv = []; for (let i = 0; i <= 500; i++) { const tau = i / 200; pv.push([g2.X(tau), g2.Y(V(tau))]); } line(ctx, pv, c.ok, 2.2);
    [1, 2].forEach(n => line(ctx, [[g2.X(n), b2.t], [g2.X(n), b2.t + b2.h]], c.ok, 1, [4, 4]));
    /* 자리가 모자라면 짧은 글 (τ = 0 근처 곡선을 가리지 않게) / shorter text when space is short, so the curve near τ = 0 stays visible */
    const s4 = tr(`τ = T: V = 1 (거울 ${dzT.toFixed(2)} mm)`, `τ = T: V = 1 (mirror ${dzT.toFixed(2)} mm)`), s4s = "τ = T: V = 1";
    tag(ctx, c, g2.X(1) - 8, g2.Y(0.95), 4, g2.X(1) - 8 - txtW(ctx, s4) - 24 > g2.X(0.3) ? s4 : s4s, { color: c.ok, align: "right" });
    dot(ctx, g2.X(S.tau), g2.Y(V(S.tau)), 5.5, c.miss, c.ink);
  });
  function upd(repaint = true) {
    const P = PRE[S.pre], T = Tps(), dnu = 1 / T * 1e3, v = V(S.tau), dz = PL_C * S.tau * T * 1e-12 / 2 * 1e3;
    $("oTPtau").textContent = `${S.tau.toFixed(2)} T = ${(S.tau * T).toFixed(2)} ps`;
    $("rTP").textContent = tr(`${S.pre === "g" ? "초록 (0.14 nm 빗)" : "보라 (0.5 mm diode)"}: Δλ = ${P.dl} nm, λ = ${P.lam} nm → Δν = cΔλ/λ² = ${dnu.toFixed(0)} GHz → T = 1/Δν = ${T.toFixed(2)} ps. mode ${S.N}개, ${S.ph === "l" ? "고정된" : "무작위"} phase.`,
      `${S.pre === "g" ? "Green (0.14 nm comb)" : "Violet (0.5 mm diode)"}: Δλ = ${P.dl} nm at λ = ${P.lam} nm → Δν = cΔλ/λ² = ${dnu.toFixed(0)} GHz → T = 1/Δν = ${T.toFixed(2)} ps. ${S.N} modes, ${S.ph === "l" ? "locked" : "random"} phases.`) + "\n" +
      tr(`지연 τ = ${S.tau.toFixed(2)} T = ${(S.tau * T).toFixed(2)} ps ↔ 거울 Δz = cτ/2 = ${dz.toFixed(3)} mm: V = ${v.toFixed(2)}`, `Delay τ = ${S.tau.toFixed(2)} T = ${(S.tau * T).toFixed(2)} ps ↔ mirror Δz = cτ/2 = ${dz.toFixed(3)} mm: V = ${v.toFixed(2)}`) +
      (v > 0.995 ? tr(" (되살아남)", " (revival)") : "");
    if (repaint) paint(f);
  }
  const btn = $("bTPplay"), LAB = [tr("▶ 시간 흐르게", "▶ Run time"), tr("❚❚ 멈춤", "❚❚ Pause")];
  const an = animate(f, dt => { if (S.on) S.t += dt * 0.18; });
  btn.addEventListener("click", () => { if (REDUCED) { S.t += 0.25; paint(f); return; } S.on = !S.on; btn.textContent = LAB[S.on ? 1 : 0]; setPressed(btn, S.on); an.kick(); });
  /* 시간을 |F|²가 가장 큰 때로 (화살표가 잘 보이게; 멈춰 있을 때만) / move the time to the largest |F|² so the arrows are easy to see (only while paused) */
  function startT() { if (S.on) return; let bt = 0; for (let i = 0; i < 200; i++) if (I(i / 200) > I(bt)) bt = i / 200; S.t = bt; }
  $("bTPnew").addEventListener("click", () => { newPhases(); startT(); upd(); });
  bindSeg("gTPpre", v => { S.pre = v; upd(); });
  /* '새 무작위 phase'는 무작위일 때만 보인다 / 'new random phases' shows only with random phases */
  bindSeg("gTPph", v => { S.ph = v; $("bTPnew").style.display = v === "r" ? "" : "none"; startT(); upd(); });
  bindRange("iTPn", "oTPn", v => v.toFixed(0), v => { S.N = v; upd(); });
  bindRange("iTPtau", null, v => v, v => { S.tau = v; upd(); });
  newPhases(); S.N = +$("iTPn").value; S.tau = +$("iTPtau").value; startT(); upd();
})();


/* ───────────── 5절: threshold와 L–I 곡선, 글의 1–4 = 그림의 번호. 1장 2절의 model diode (I_th = 30 mA, η_s = 1 mW/mA), 숫자는 tools/ch05_theory_numbers.py
   §5 threshold and the L–I curve, items 1–4 = badges: the model diode of chapter 1 §2 ───────────── */
(function () {
  /* spontaneous emission은 threshold까지 1 mA당 0.5 µW, 그 위에서는 고정 (carrier 밀도가 고정되므로)
     spontaneous glow 0.5 µW per mA up to threshold, clamped above (the carrier density is clamped) */
  const ITH = 30, ETA = 1.0, KSP = 0.0005, PTS = [[32, 2.0], [36, 6.0]];
  const S = { I: 24, log: false };
  const Pof = I => KSP * Math.min(I, ITH) + ETA * Math.max(0, I - ITH);
  const f = fig("cvLI", w => (w >= 640 ? 320 : 560), (ctx, w, h, c) => {
    const wide = w >= 640, VIO = wlColor(405);
    const P1 = wide ? { x: 0, y: 0, w: w * 0.62, h } : { x: 0, y: 0, w, h: 320 };
    const P2 = wide ? { x: w * 0.62 + 18, y: 0, w: w * 0.38 - 18, h } : { x: 0, y: 332, w, h: h - 332 };
    if (wide) line(ctx, [[P1.w + 9, 14], [P1.w + 9, h - 10]], c.line, 1);
    const box = { l: P1.x + 58, t: P1.y + 34, w: P1.w - (wide ? 70 : 118), h: P1.h - 76 }, lg = S.log, yv = p => (lg ? Math.log10(Math.max(p, 1e-4)) : p);
    const { X, Y } = axes(ctx, c, box, [0, 40], lg ? [-4, 1.2] : [0, 11], { xt: [0, 10, 20, 30, 40].map(v => [v, String(v)]),
      yt: lg ? [[-4, "0.0001"], [-3, "0.001"], [-2, "0.01"], [-1, "0.1"], [0, "1"], [1, "10"]] : [0, 2, 4, 6, 8, 10], xlabel: tr("전류 I (mA)", "current I (mA)"), ylabel: lg ? tr("P (mW, log 눈금), 보라 = L–I 곡선", "P (mW, log scale), violet = L–I curve") : tr("P (mW), 보라 = L–I 곡선", "P (mW), violet = L–I curve") });
    const pts = []; for (let i = 0; i <= 400; i++) { const I = i / 10; pts.push([X(I), Y(yv(Pof(I)))]); }
    line(ctx, pts, VIO, 2.4);
    /* 2 두 점을 지나는 직선을 power 0까지, 3 기울기 삼각형 (linear 눈금에서만) / 2 the line through the two points down to zero power, 3 the slope triangle (linear scale only) */
    if (!lg) {
      line(ctx, [[X(ITH), Y(0)], [X(40), Y(ETA * (40 - ITH))]], c.fa, 1.6, [6, 4]);
      line(ctx, [[X(32), Y(2)], [X(36), Y(2)], [X(36), Y(6)]], c.sig, 1.8);
      txt(ctx, "ΔI = 4 mA", X(34), Y(2) + 15, { color: c.sig, size: 10.5, align: "center", w: "600" });
      txt(ctx, "ΔP = 4 mW", X(36) + 6, Y(4) + 4, { color: c.sig, size: 10.5, w: "600" });
      tag(ctx, c, X(12), Y(8.6), 3, tr("기울기 η_s = ΔP/ΔI = 1.0 mW/mA", "slope η_s = ΔP/ΔI = 1.0 mW/mA"), { color: c.sig });
    }
    PTS.forEach(([I, P]) => dot(ctx, X(I), Y(yv(P)), 5, c.miss, c.ink));
    line(ctx, [[X(ITH), box.t], [X(ITH), box.t + box.h]], c.fa, 1, [3, 3]);
    if (!lg) dot(ctx, X(ITH), Y(0), 4.5, c.fa, c.ink);
    tag(ctx, c, X(ITH) - 6, box.t + 12, 2, tr("I_th = 30 mA: 직선이 power 0에 닿는 곳", "I_th = 30 mA: where the line meets zero power"), { color: c.fa, align: "right" });
    /* 1 threshold 아래: spontaneous emission만 / 1 below threshold: spontaneous emission only */
    tag(ctx, c, X(3), Y(yv(Pof(8))) - 12, 1, tr("threshold 아래: spontaneous emission만 (약함)", "below threshold: spontaneous emission only (weak)"), { color: c.ink });
    line(ctx, [[X(S.I), box.t + 20], [X(S.I), box.t + box.h]], c.ink, 1, [2, 3]);
    dot(ctx, X(S.I), Y(yv(Pof(S.I))), 5.5, c.bg, c.ink);
    /* 4 오른쪽: 그 전류의 spectrum (4절의 model, 각각 최대 = 1) / 4 right: the spectrum at that current (the §4 model, each max = 1) */
    btitle(ctx, c, 4, tr(`I = ${S.I.toFixed(1)} mA의 spectrum`, `Spectrum at I = ${S.I.toFixed(1)} mA`), P2.x, P2.y + 18, P2.w, { size: 12 });
    const p = S.I / ITH, M = combModel(1.25, 1.0, p), amx = Math.max(0, ...M.modes.map(m => m.a));
    const sub = p <= 0 ? tr("빛 없음", "no light") : p <= 1 ? tr("threshold 아래: 넓고 고른 약한 빗", "below threshold: a broad, even, weak comb") : tr("threshold 위: 몇 줄이 power를 거의 다 가져간다", "above threshold: a few lines take nearly all the power");
    fitTxt(ctx, sub, P2.x + 22, P2.y + 38, P2.w - 24, { color: p > 1 ? c.fa : c.ink, size: 11.5, w: "600" });
    const b = { l: P2.x + 8, t: P2.y + 66, w: P2.w - 16, h: P2.h - 108 };
    const gS = axes(ctx, c, b, [-M.span, M.span], [0, 1.1], { xt: niceTicks(-M.span, M.span, 4, v => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1)), yt: [], xlabel: tr("λ − 405 nm (nm)", "λ − 405 nm (nm)") });
    txt(ctx, tr("4절의 model · 최대 = 1", "model of §4 · max = 1"), b.l + b.w, b.t - 6, { color: c.muted, size: 10, align: "right" });
    if (amx > 0) M.modes.forEach(m => line(ctx, [[gS.X(m.x), gS.Y(0)], [gS.X(m.x), gS.Y(m.a / amx)]], VIO, 1.6));
  });
  function upd() {
    const P = Pof(S.I), above = S.I > ITH, ps = P < 0.1 ? (P * 1000).toFixed(1) + " µW" : P.toFixed(2) + " mW";
    $("rLI").textContent = tr(`I = ${S.I.toFixed(1)} mA: P = ${ps} → ${above ? "threshold 위: 더 넣은 전류가 stimulated emission이 된다. spectrum = 강한 mode 몇 개" : "threshold 아래: spontaneous emission의 약한 빛뿐. spectrum = 넓고 고른 약한 빗"}`,
      `I = ${S.I.toFixed(1)} mA: P = ${ps} → ${above ? "above threshold: the extra current feeds stimulated emission; spectrum = a few strong modes" : "below threshold: only the weak spontaneous glow; spectrum = a broad, even, weak comb"}`) + "\n" +
      tr(`예제의 두 점 (32 mA, 2.0 mW), (36 mA, 6.0 mW) → η_s = 1.0 mW/mA, 직선은 30 mA에서 power 0 · pump = I/I_th = ${(S.I / ITH).toFixed(2)}`,
        `Example points (32 mA, 2.0 mW), (36 mA, 6.0 mW) → η_s = 1.0 mW/mA, the line reaches zero power at 30 mA · pump = I/I_th = ${(S.I / ITH).toFixed(2)}`);
    paint(f);
  }
  bindRange("iLIi", "oLIi", v => v.toFixed(1) + " mA", v => { S.I = v; upd(); });
  bindSeg("gLIs", v => { S.log = v === "log"; upd(); });
  S.I = +$("iLIi").value; upd();
})();
