/* 7장 SPDC 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 7 SPDC figures (shared by both languages). Load after assets/qlfig.js
   색 하나에 뜻 하나 (장 전체): 보라 = pump (405 nm)와 pump가 정하는 것 (2λp 거울 선, pump polarization), 빨강 = pair photon·진짜 pair,
   파랑 = arm 1 (filter 1, detector 1), 검정 = arm 2 (filter 2, detector 2)·Δk 곡선, 초록 = coincidence (짝이 한 window 안에),
   주황 = accidental coincidence, 회색 = classical 빛 (laser, thermal)·배경·비교용 곡선. 파란 원 번호 = 글의 번호
   One meaning per colour (whole chapter): violet = the pump (405 nm) and what it sets (the 2λp mirror line, the pump polarization), red = pair photons and true pairs,
   blue = arm 1 (filter 1, detector 1), black = arm 2 (filter 2, detector 2) and the Δk curve, green = coincidences (partners in one window),
   orange = accidental coincidences, grey = classical light (laser, thermal), background and comparison curves. Blue numbered circles = the numbers in the text */
"use strict";

/* BBO refractive index (Sellmeier 식, λ는 µm) / BBO indices (Sellmeier equations, λ in µm) */
function bbo(lam) {
  const l2 = lam * lam;
  return [Math.sqrt(2.7359 + 0.01878 / (l2 - 0.01822) - 0.01354 * l2), Math.sqrt(2.3753 + 0.01224 / (l2 - 0.01667) - 0.01516 * l2)];
}
const neTheta = (no, ne, th) => 1 / Math.sqrt(Math.cos(th) ** 2 / (no * no) + Math.sin(th) ** 2 / (ne * ne));
/* pump λp에서 collinear degenerate Type I 각: ne(θ, λp) = no(2λp)
   Collinear degenerate Type I angle for pump λp: ne(θ, λp) = no(2λp) */
function thPM(lp) { const [no1] = bbo(2 * lp), [no2, ne2] = bbo(lp); return Math.asin(Math.sqrt((no1 ** -2 - no2 ** -2) / (ne2 ** -2 - no2 ** -2))); }
/* ΔkL/2 (rad): signal λs (µm), pump λp (µm), 각 θ (rad), 길이 L (mm)
   ΔkL/2 (rad): signal λs (µm), pump λp (µm), angle θ (rad), length L (mm) */
function dkHalf(ls, lp, th, L) {
  const li = 1 / (1 / lp - 1 / ls), [nop, nep] = bbo(lp);
  return Math.PI * 1e3 * (neTheta(nop, nep, th) / lp - bbo(ls)[0] / ls - bbo(li)[0] / li) * L;
}
/* SPDC spectrum = sinc²(ΔkL/2) / SPDC spectrum = sinc²(ΔkL/2) */
function spdcS(ls, lp, th, L) { const x = dkHalf(ls, lp, th, L); return Math.abs(x) < 1e-9 ? 1 : (Math.sin(x) / x) ** 2; }
/* filter: 윗면이 평평한 10 nm 띠, 기울이면 λ0√(1 − sin²θ/1.9²) (실제 10 nm filter 하나의 기울기 곡선에 맞춘 n* = 1.9)
   Filter: flat-top 10 nm band; tilting moves it to λ0√(1 − sin²θ/1.9²) (n* = 1.9 fitted to the tilt curve of a real 10 nm filter) */
const fCen = (l0, deg) => l0 * Math.sqrt(1 - (Math.sin(deg * Math.PI / 180) / 1.9) ** 2);
const fT = (l, c) => 0.95 * Math.exp(-(((l - c) / 5) ** 8) * Math.LN2);
const NO810 = bbo(0.810)[0], TH405 = thPM(0.405), DEG = 180 / Math.PI;
/* 오차 함수 (Abramowitz–Stegun 7.1.26) / error function */
function erf(x) { const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a)); }
const decades = (a, b) => { const out = []; for (let e = Math.ceil(a - 1e-9); e <= b + 1e-9; e++) out.push([e, "10" + String(e).split("").map(ch => SUP[ch]).join("")]); return out; };
/* 이론 부분의 교과서 숫자 (6절, 7절; tools/ch07_theory_numbers.py 5번) / textbook numbers for the theory part (§6, §7; item 5 of tools/ch07_theory_numbers.py) */
const T0 = { r1: 1e5, r2: 5e4, true: 1000 };
/* 그림 글자의 2λp: txt()가 λ_p를 아래첨자로 쓰도록 숫자 2 뒤에 좁은 칸 / 2λp in canvas labels: a thin space after 2 so txt() typesets λ_p */
const L2P = "2\u2009λ_p";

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
/* 글자 폭 / text width */
function txtW(ctx, s, size = 11, w = "600") { ctx.save(); ctx.font = w + " " + size + "px " + FS; const v = ctx.measureText(s).width; ctx.restore(); return v; }
/* 배경 상자 위의 badge + 글 (곡선 위에서도 읽히게). align "right"면 x가 오른쪽 끝, "center"면 가운데. maxW를 주면 줄여서 맞춘다
   badge + label on a background box, readable over curves; align "right": x is the right end, "center": x is the middle. With maxW the label shrinks to fit */
function tag(ctx, c, x, y, n, s, o = {}) {
  let size = o.size || 11; const wt = o.w || "600";
  if (o.maxW) while (size > 8 && txtW(ctx, s, size, wt) + (n ? 22 : 2) > o.maxW) size -= 0.5;
  const tw = txtW(ctx, s, size, wt), full = tw + (n ? 22 : 2);
  const x0 = o.align === "right" ? x - full : o.align === "center" ? x - full / 2 : x;
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = c.bg; ctx.fillRect(x0 - 3, y - 13, full + 6, 18); ctx.restore();
  if (n) badge(ctx, x0 + 9, y - 4, n, c);
  txt(ctx, s, x0 + (n ? 22 : 2), y, { color: o.color || c.ink, size, w: wt });
}
/* 양쪽 화살표 / double-headed arrow */
function arrow2(ctx, x0, y0, x1, y1, color, width = 1.5) { arrow(ctx, (x0 + x1) / 2, (y0 + y1) / 2, x1, y1, color, width); arrow(ctx, (x0 + x1) / 2, (y0 + y1) / 2, x0, y0, color, width); }
/* 반투명 채우기 (곡선 아래) / translucent fill under a curve */
function fillUnder(ctx, pts, yBase, color, alpha) {
  if (!pts.length) return;
  ctx.save(); ctx.fillStyle = color; ctx.globalAlpha = alpha; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
  ctx.lineTo(pts[pts.length - 1][0], yBase); ctx.lineTo(pts[0][0], yBase); ctx.closePath(); ctx.fill(); ctx.restore();
}

/* ───────────── 1절: 어떤 pair가 coincidence가 되나, 글의 1–4 = 그림의 번호 (두 번째 목록)
   §1 which pairs give coincidences, items 1–4 of the second list = badges ───────────── */
(function () {
  const S = { lp: 405, t1: 0, t2: 0, l0: 810 };
  const partner = (lp, l) => 1 / (1 / lp - 1 / l);
  /* singles와 coincidence (signal 좌표로 적분) / singles and coincidences (integrated over the signal wavelength) */
  function rates(lp, c1, c2) {
    const th = thPM(lp / 1000); let s1 = 0, s2 = 0, cc = 0;
    for (let l = 720; l <= 920; l += 0.1) { const s = spdcS(l / 1000, lp / 1000, th, 3), li = partner(lp, l); s1 += s * fT(l, c1); s2 += s * fT(l, c2); cc += s * fT(l, c1) * fT(li, c2); }
    return [s1, s2, cc];
  }
  const REF = rates(405, 810, 810);
  /* 위쪽 줄의 badge + 글: badge는 띠의 x에, 글은 남는 쪽에 / a row label above the plot: badge at the band's x, text on the side with more room */
  function rowLabel(ctx, c, n, s, xb, y, col, L, R, yTop, pref) {
    const bx = Math.max(L + 9, Math.min(R - 9, xb)), roomR0 = R - (bx + 14), roomL0 = bx - 14 - L, need = txtW(ctx, s, 11);
    /* 원하는 쪽에 들어가면 그쪽, 아니면 넓은 쪽 / the preferred side if the label fits there, else the roomier side */
    const right = pref > 0 ? roomR0 >= need * 0.75 || roomR0 >= roomL0 : pref < 0 ? !(roomL0 >= need * 0.75 || roomL0 >= roomR0) : roomR0 >= roomL0;
    const roomR = right ? Math.max(roomR0, 1) : -1, roomL = right ? -1 : roomL0;
    line(ctx, [[xb, y + 6], [xb, yTop]], col, 1, [2, 3]);
    const o = { color: col, size: 11, w: "600" };
    const tw = Math.min(txtW(ctx, s, 11), Math.max(roomR, roomL)), x0 = roomR >= roomL ? bx + 14 : bx - 14 - tw;
    ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = c.bg; ctx.fillRect(Math.min(bx - 10, x0 - 2), y - 13, Math.abs(bx - x0) + tw + 14, 18); ctx.restore();
    badge(ctx, bx, y - 4, n, c);
    if (roomR >= roomL) fitTxt(ctx, s, bx + 14, y, roomR, o); else fitTxt(ctx, s, bx - 14, y, roomL, { ...o, align: "right" });
  }
  const f = fig("cv1", w => (w >= 640 ? 400 : 420), (ctx, w, h, c) => {
    const x0 = w >= 640 ? 775 : 786, x1 = w >= 640 ? 845 : 834, lp = S.lp, th = thPM(lp / 1000), c1 = fCen(S.l0, S.t1), c2 = fCen(S.l0, S.t2), pc = partner(lp, c1);
    const box = { l: 46, t: 96, w: w - 62, h: h - 96 - 58 }, R = box.l + box.w;
    const { X, Y } = axes(ctx, c, box, [x0, x1], [0, 1.12], { xt: niceTicks(x0, x1, w >= 640 ? 7 : 4, v => v.toFixed(0)), yt: [0, 0.5, 1], xlabel: tr("wavelength λ (nm)", "wavelength λ (nm)") });
    clipBox(ctx, box);
    const sp = [], t1 = [], t2 = [], tp = [], ov = [];
    for (let i = 0; i <= 420; i++) { const l = x0 + i / 420 * (x1 - x0), ls = partner(lp, l);
      sp.push([X(l), Y(spdcS(l / 1000, lp / 1000, th, 3))]); t1.push([X(l), Y(fT(l, c1))]); t2.push([X(l), Y(fT(l, c2))]);
      /* 짝 띠 = filter 1의 거울상, 겹침 = 그 짝이 filter 2를 지나는 몫 (idler 좌표) / partner band = mirror image of filter 1, overlap = partners that pass filter 2 (idler axis) */
      tp.push([X(l), Y(fT(ls, c1))]); ov.push([X(l), Y(spdcS(ls / 1000, lp / 1000, th, 3) * fT(ls, c1) * fT(l, c2))]); }
    fillUnder(ctx, sp, Y(0), c.fa, 0.12); line(ctx, sp, c.fa, 1.8);
    fillUnder(ctx, t1, Y(0), c.sig, 0.12); fillUnder(ctx, t2, Y(0), c.ink, 0.06);
    fillUnder(ctx, ov, Y(0), c.ok, 0.6);
    /* filter 1은 굵게 아래, filter 2는 가늘게 위: 둘이 겹쳐도 둘 다 보인다 / filter 1 thick underneath, filter 2 thin on top: both stay visible when they coincide */
    line(ctx, t1, c.sig, 3.6); line(ctx, t2, c.ink, 1.6); line(ctx, tp, c.sig, 1.6, [5, 4]);
    const dg = 2 * lp; line(ctx, [[X(dg), box.t], [X(dg), box.t + box.h]], c.vio, 1.4, [2, 3]);
    /* 짝 하나의 예: filter 1 중심 → 그 짝 (2λp를 사이에 둔 거울상) / one example pair: filter-1 centre → its partner (mirror images about 2λp) */
    if (Math.abs(pc - c1) > 2) {
      const ya = Y(0.3), xa = X(c1), xb = X(pc), ym = Y(0.52);
      ctx.save(); ctx.strokeStyle = c.sig; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(xa, ya); ctx.quadraticCurveTo((xa + xb) / 2, ym, xb, ya); ctx.stroke(); ctx.restore();
      arrow(ctx, xb + (xa - xb) * 0.06, ya - (ya - ym) * 0.1, xb, ya, c.sig, 1.4); dot(ctx, xa, ya, 3.5, c.sig);
    }
    ctx.restore();
    tag(ctx, c, X(dg) + 4, box.t + 14, 0, L2P + tr(" (거울 선)", " (mirror line)"), { color: c.vio, size: 10.5 });
    /* 위쪽 줄: ① spectrum, ② filter 1, ③ 짝, ④ filter 2 / rows above: ① spectrum, ② filter 1, ③ partners, ④ filter 2 */
    badge(ctx, box.l + 9, 12, 1, c);
    fitTxt(ctx, tr("빨강 = pair spectrum (signal과 idler가 함께 쓴다)", "red = pair spectrum (signal and idler share it)"), box.l + 23, 16, box.w - 23, { color: c.fa, size: 11, w: "600" });
    rowLabel(ctx, c, 2, tr(`filter 1: ${c1.toFixed(1)} nm`, `filter 1: ${c1.toFixed(1)} nm`), X(c1), 38, c.sig, box.l, R, box.t, c1 < dg - 0.05 ? -1 : 1);
    rowLabel(ctx, c, 3, tr(`filter 1 photon의 짝: ${pc.toFixed(1)} nm`, `partners of filter-1 photons: ${pc.toFixed(1)} nm`), Math.max(box.l, Math.min(R, X(pc))), 59, c.sig, box.l, R, box.t, pc > dg + 0.05 ? 1 : -1);
    rowLabel(ctx, c, 4, tr(`filter 2: ${c2.toFixed(1)} nm → 초록 = coincidence`, `filter 2: ${c2.toFixed(1)} nm → green = coincidences`), X(c2), 80, c.ink, box.l, R, box.t, 1);
    fitTxt(ctx, tr("초록 = filter 2 안에 떨어진 짝 = coincidence · 파란 점선 = filter 1의 거울상", "green = partners that land inside filter 2 = coincidences · blue dashed = mirror image of filter 1"), box.l, h - 8, box.w, { color: c.muted, size: 10.5 });
  });
  function upd() {
    const c1 = fCen(S.l0, S.t1), c2 = fCen(S.l0, S.t2), R = rates(S.lp, c1, c2), pc = partner(S.lp, c1);
    $("r1").textContent = `filter 1: ${c1.toFixed(1)} nm → ${tr("그 짝", "its partners")}: ${pc.toFixed(1)} nm · filter 2: ${c2.toFixed(1)} nm\n` +
      `singles R₁ ${(R[0] / REF[0] * 100).toFixed(0)}%, R₂ ${(R[1] / REF[1] * 100).toFixed(0)}% · coincidences ${(R[2] / REF[2] * 100).toFixed(0)}% (${tr("기준: 405 nm, 두 filter 0°", "reference: 405 nm, both filters at 0°")})`;
    paint(f);
  }
  bindRange("i1p", "o1p", v => v.toFixed(1) + " nm", v => { S.lp = v; upd(); });
  bindRange("i1t1", "o1t1", v => v.toFixed(1) + "°", v => { S.t1 = v; upd(); });
  bindRange("i1t2", "o1t2", v => v.toFixed(1) + "°", v => { S.t2 = v; upd(); });
  S.lp = +$("i1p").value; S.t1 = +$("i1t1").value; S.t2 = +$("i1t2").value; upd();
})();

/* ───────────── 2절: SPDC의 quantum model, 글의 1–5 = 그림의 번호 / §2 quantum model of SPDC, items 1–5 = badges ───────────── */
/* 누르면 돌고 다시 누르면 멈춘다. 화면에서 벗어나면 쉰다. 움직임 줄이기 설정이면 한 번에 많이 계산한다 (ch12.js와 같은 도구)
   Press to run, press again to pause; rests while off screen; with reduced motion one big step instead (same helper as ch12.js) */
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
(function () {
  const S = { r: 0.5, q: true, ev: [], acc: 0, rng: makeRng(7202) };
  /* tools/ch07_theory_numbers.py 1번: 6장 9절과 같은 가정 (405 nm 20 mW, w = 0.3 mm, d_eff 2 pm/V, L 3 mm)
     item 1 of tools/ch07_theory_numbers.py: same assumptions as chapter 6 §9 (20 mW at 405 nm, w = 0.3 mm, d_eff 2 pm/V, L 3 mm) */
  const EPS0 = 8.8541878128e-12, wO = 2 * Math.PI * PL_C / 810e-9, Ip = 0.02 / (Math.PI * 0.3e-3 ** 2);
  const rC = Math.sqrt(2 * wO * wO * 4e-24 * Ip / (NO810 ** 3 * EPS0 * PL_C ** 3)) * 3e-3;
  const Pnn = (r, k) => Math.tanh(r) ** (2 * k) / Math.cosh(r) ** 2, sh2 = r => Math.sinh(r) ** 2;
  const P = (ns, ni) => (!S.q ? (ns === 0 && ni === 0 ? 1 : 0) : ns === ni ? Pnn(S.r, ns) : 0);
  /* 과학 표기 (가수가 10.0으로 반올림되면 지수를 올린다) / scientific notation (bump the exponent when the mantissa rounds to 10.0) */
  const sci1 = v => { let e = Math.floor(LOG10(v)), m = v / 10 ** e; if (+m.toFixed(1) >= 10) { m = 1; e += 1; } return m.toFixed(1) + "×10" + String(e).split("").map(ch => SUP[ch] || ch).join(""); };
  const fv = v => (v === 0 ? "0" : v >= 0.001 ? v.toFixed(3) : sci1(v));
  let pl = null;
  const f = fig("cvQ", w => (w >= 640 ? 430 : 720), (ctx, w, h, c) => {
    const wide = w >= 640, stripH = 112, top = wide ? [{ x: 0, y: 0, w: w * 0.44 - 10, h: h - stripH - 10 }, { x: w * 0.44 + 10, y: 0, w: w * 0.56 - 10, h: h - stripH - 10 }]
      : [{ x: 0, y: 0, w, h: 310 }, { x: 0, y: 320, w, h: h - stripH - 330 }];
    /* ① 4×4 표: P(n_s, n_i), 대각선만 0이 아니다 / ① the 4×4 grid P(n_s, n_i): only the diagonal is non-zero */
    { const p = top[0];
      badge(ctx, p.x + 13, p.y + 9, 1, c);
      fitTxt(ctx, tr("P(n_s, n_i): 대각선 |n, n⟩만 0이 아니다", "P(n_s, n_i): only the diagonal |n, n⟩ is non-zero"), p.x + 27, p.y + 13, p.w - 30, { color: c.ink, size: 11, w: "700" });
      const cs = Math.min((p.w - 70) / 4, (p.h - 96) / 4), gx = p.x + 52 + (p.w - 60 - 4 * cs) / 2, gy = p.y + 46;
      txt(ctx, tr("n_i (idler) →", "n_i (idler) →"), gx + 2 * cs, gy - 18, { color: c.muted, size: 10.5, align: "center" });
      ctx.save(); ctx.translate(gx - 30, gy + 2 * cs); ctx.rotate(-Math.PI / 2); txt(ctx, tr("n_s (signal) →", "n_s (signal) →"), 0, 0, { color: c.muted, size: 10.5, align: "center" }); ctx.restore();
      for (let a = 0; a < 4; a++) {
        txt(ctx, String(a), gx + (a + 0.5) * cs, gy - 4, { color: c.muted, size: 10.5, align: "center", mono: true });
        txt(ctx, String(a), gx - 8, gy + (a + 0.5) * cs + 4, { color: c.muted, size: 10.5, align: "right", mono: true });
        for (let b = 0; b < 4; b++) { const v = P(a, b), x = gx + b * cs, y = gy + a * cs;
          ctx.save(); ctx.fillStyle = c.bg; ctx.fillRect(x + 1, y + 1, cs - 2, cs - 2);
          if (v > 0) { ctx.globalAlpha = Math.max(0.1, Math.min(1, (LOG10(v) + 17) / 17)); ctx.fillStyle = c.fa; ctx.fillRect(x + 1, y + 1, cs - 2, cs - 2); }
          ctx.restore(); ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, cs - 1, cs - 1);
          const dark = v > 0 && (LOG10(v) + 17) / 17 > 0.55;
          fitTxt(ctx, fv(v), x + cs / 2, y + cs / 2 + 4, cs - 6, { color: v > 0 ? (dark ? "#fff" : c.ink) : c.muted, size: cs > 56 ? 10.5 : 9.5, align: "center", mono: true, w: v > 0 ? "600" : "400" }); } }
      /* ⑤ seed: vacuum (quantum) 또는 없음 (classical) / ⑤ the seed: vacuum (quantum) or none (classical) */
      const yb = gy + 4 * cs + 22;
      badge(ctx, p.x + 13, yb - 4, 5, c);
      wrapTxt(ctx, S.q ? tr("vacuum seed (ââ† − â†â = 1의 1)가 pair를 만든다. seed 없는 classical amplifier는 |0,0⟩에 머문다", "the vacuum seed (the 1 in ââ† − â†â = 1) makes the pairs; a classical amplifier with no seed stays at |0,0⟩")
        : tr("classical, seed 없음: 상태가 |0,0⟩을 떠나지 않는다 (P(0,0) = 1)", "classical, no seed: the state never leaves |0,0⟩ (P(0,0) = 1)"), p.x + 27, yb, p.w - 30, 14, { color: S.q ? c.ink : c.muted, size: 10.5, w: "600" });
    }
    /* ② P(1,1) ≈ r², ③ P(2,2) ≈ r⁴ (log-log) / ② P(1,1) ≈ r², ③ P(2,2) ≈ r⁴ (log-log) */
    { const p = top[1], lo = -16, x1 = LOG10(1.5);
      const box = { l: p.x + 50, t: p.y + 22, w: p.w - 62, h: p.h - 22 - 40 };
      const { X, Y } = axes(ctx, c, box, [-4, x1], [lo, 0.5], { xt: decades(-4, 0), yt: decades(lo, 0).filter((_, i) => i % 4 === 0), xlabel: tr("gain r (log)", "gain r (log)"), ylabel: tr("확률 (log)", "probability (log)") });
      clipBox(ctx, box);
      const a = [], b = [], m = []; for (let i = 0; i <= 300; i++) { const lx = -4 + i / 300 * (x1 + 4), r = 10 ** lx; a.push([X(lx), Y(LOG10(Pnn(r, 1)))]); b.push([X(lx), Y(Math.max(lo - 1, LOG10(Pnn(r, 2))))]); m.push([X(lx), Y(LOG10(sh2(r)))]); }
      if (S.q) { line(ctx, m, c.muted, 1.4, [2, 3]); line(ctx, b, c.fa, 2, [7, 4]); line(ctx, a, c.fa, 2.4); }
      const lr = LOG10(S.r); line(ctx, [[X(lr), box.t], [X(lr), box.t + box.h]], c.ink, 1, [3, 3]);
      ctx.restore();
      if (S.q) { const lc = LOG10(rC);
        dot(ctx, X(lc), Y(LOG10(Pnn(rC, 1))), 5, c.ink); dot(ctx, X(lc), Y(LOG10(Pnn(rC, 2))), 5, c.ink);
        tag(ctx, c, X(lc) + 8, Y(LOG10(Pnn(rC, 1))) + 22, 0, tr(`● 3 mm BBO, 20 mW: r = ${sci(rC, 2)}`, `● 3 mm BBO, 20 mW: r = ${sci(rC, 2)}`), { color: c.ink, size: 10.5, maxW: box.l + box.w - X(lc) - 10 });
        tag(ctx, c, X(-3.3), Y(-3.2), 2, tr("P(1,1) ≈ r² ∝ pump power", "P(1,1) ≈ r² ∝ pump power"), { color: c.fa, maxW: box.l + box.w - X(-3.3) });
        tag(ctx, c, X(-1.75), Y(-12.6), 3, tr("double pair P(2,2) ≈ r⁴", "double pair P(2,2) ≈ r⁴"), { color: c.fa, maxW: box.l + box.w - X(-1.75) });
        /* ⟨n⟩ = sinh²r는 r ≪ 1에서 P(1,1) 위에 겹친다: 갈라지는 곳 (r ≈ 0.8)을 가리킨다 / ⟨n⟩ = sinh²r lies on P(1,1) while r ≪ 1: point at where it splits off (r ≈ 0.8) */
        const lab = tr("회색 점선 ⟨n⟩ = sinh²r (r ≪ 1이면 빨간 선과 겹침)", "grey dotted: ⟨n⟩ = sinh²r (on the red line while r ≪ 1)");
        const lx0 = box.l + 6, ly0 = Y(-0.6), lw = Math.min(txtW(ctx, lab, 10.5), box.w * 0.62);
        tag(ctx, c, lx0, ly0, 0, lab, { color: c.muted, size: 10.5, maxW: box.w * 0.62 });
        const rT = 10 ** -0.1; arrow(ctx, lx0 + lw + 8, ly0 - 4, X(-0.1) - 3, Y(LOG10(sh2(rT))) + 2, c.muted, 1.2);
      } else tag(ctx, c, box.l + box.w / 2, box.t + box.h / 2, 5, tr("classical: 모든 확률 0", "classical: every probability 0"), { color: c.muted, align: "center", size: 12 });
    }
    /* ④ 두 detector 시간선: signal과 idler가 같은 순간 (만화) / ④ two detector time lines: signal and idler at the same instant (cartoon) */
    { const y0 = h - stripH + 8, l = 70, rgt = w - 10, ys = y0 + 36, yi = y0 + 78;
      badge(ctx, 9, y0 + 2, 4, c);
      /* 좁은 화면: 주석을 제목 아래 줄로 / narrow screens: the note goes on a line under the title */
      fitTxt(ctx, tr("signal과 idler는 같은 순간에 click한다 (초록 점선 = 같은 pair)", "signal and idler click at the same instant (green dashed = one pair)"), 23, y0 + 6, rgt - 23 - (wide ? 150 : 0), { color: c.ink, size: 11, w: "600" });
      txt(ctx, tr("시간 → (그림용: rate는 실제보다 크다)", "time → (not to scale: rates raised)"), wide ? rgt : 23, y0 + (wide ? 6 : 21), { color: c.muted, size: 10, align: wide ? "right" : "left" });
      txt(ctx, tr("signal", "signal"), l - 8, ys + 4, { color: c.fa, size: 11, align: "right", w: "600" });
      txt(ctx, tr("idler", "idler"), l - 8, yi + 4, { color: c.fa, size: 11, align: "right", w: "600" });
      line(ctx, [[l, ys], [rgt, ys]], c.line, 1.2); line(ctx, [[l, yi], [rgt, yi]], c.line, 1.2);
      S.ev.forEach(e => { const x = l + e.x * (rgt - l); if (x < l) return;
        line(ctx, [[x, ys + 9], [x, yi - 9]], c.ok, 1.2, [2, 3]);
        for (let k = 0; k < e.k; k++) { const xx = x + k * 7; line(ctx, [[xx, ys - 9], [xx, ys + 9]], c.fa, 2.4); line(ctx, [[xx, yi - 9], [xx, yi + 9]], c.fa, 2.4); } });
      if (!S.ev.length && !(pl && pl.on)) txt(ctx, S.q ? tr("▶을 누르면 pair가 나온다", "press ▶ to fire pairs") : tr("⑤ seed가 없으면 아무것도 오지 않는다", "⑤ no seed: nothing ever arrives"), (l + rgt) / 2, (ys + yi) / 2 + 4, { color: c.muted, size: 11, align: "center" });
    }
  });
  function step(dt) {
    S.ev.forEach(e => { e.x -= 0.16 * dt; }); S.ev = S.ev.filter(e => e.x > -0.02);
    if (S.q) { S.acc += 2.2 * dt; while (S.acc >= 1) { S.acc -= 1 + 0.6 * S.rng.u(); S.ev.push({ x: 1, k: S.rng.u() < Math.tanh(S.r) ** 2 ? 2 : 1 }); } }
    return true;
  }
  function upd() { const r = S.r, rs = r >= 0.01 ? r.toFixed(3) : sci(r, 2);
    const p00 = Pnn(r, 0) > 0.9999 ? Pnn(r, 0).toPrecision(9) : Pnn(r, 0).toFixed(3);
    $("rQ").textContent = (S.q ? tr(`r = ${rs}: P(0,0) = ${p00}, P(1,1) = ${fv(Pnn(r, 1))}, P(2,2) = ${fv(Pnn(r, 2))} · 대각선 밖은 모두 정확히 0`,
                                    `r = ${rs}: P(0,0) = ${p00}, P(1,1) = ${fv(Pnn(r, 1))}, P(2,2) = ${fv(Pnn(r, 2))} · every off-diagonal cell is exactly 0`)
      : tr("classical, seed 없음: 모든 r에서 P(0,0) = 1", "classical, no seed: P(0,0) = 1 for every r")) +
      "\n" + `3 mm BBO, 20 mW: r = ${sci(rC, 2)} → P(1,1) ≈ r² = ${sci1(Pnn(rC, 1))}, P(2,2) ≈ r⁴ = ${sci1(Pnn(rC, 2))}`;
    paint(f); }
  pl = playLoop(f, $("bQplay"), step, [tr("▶ pair 발사", "▶ Fire pairs"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  bindRange("iQr", "oQr", v => (10 ** v >= 0.01 ? (10 ** v).toFixed(3) : sci(10 ** v, 1)), v => { S.r = 10 ** v; upd(); });
  bindSeg("gQm", v => { S.q = v === "q"; if (!S.q) S.ev = []; upd(); });
  S.r = 10 ** +$("iQr").value; upd();
})();

/* ───────────── 3절: Δk 곡선 → spectrum → filter, 글의 1–6 = 그림의 번호
   §3 the Δk curve → the spectrum → the filter, items 1–6 = badges ───────────── */
(function () {
  const S = { d: 0, L: 3 };
  let curve = null, curveL = null;
  const thOf = d => TH405 + d / NO810 / DEG;
  const thru = (d, L) => { const th = thOf(d); let s = 0; for (let l = 800; l <= 820; l += 0.1) s += spdcS(l / 1000, 0.405, th, L) * fT(l, 810); return s; };
  function makeCurve() { const ref = thru(0, S.L); curve = []; for (let i = 0; i <= 200; i++) { const d = -0.5 + i / 200; curve.push([d, thru(d, S.L) / ref]); } curveL = S.L; }
  /* spectrum의 반 높이 폭 (선형 보간)과 peak / spectrum FWHM (linear interpolation) and peaks */
  function shape(d, L) {
    const th = thOf(d), v = [], ls = []; for (let i = 0; i <= 1000; i++) { ls.push(700 + i / 4); v.push(spdcS(ls[i] / 1000, 0.405, th, L)); }
    const mx = Math.max(...v), pk = [];
    for (let i = 1; i < v.length - 1; i++) if (v[i] > 0.3 && v[i] >= v[i - 1] && v[i] > v[i + 1]) pk.push(ls[i]);
    let a = null, b = null; const i0 = v.findIndex(x => x >= 0.5), i1 = v.length - 1 - [...v].reverse().findIndex(x => x >= 0.5);
    if (i0 > 0 && i1 < v.length - 1 && v.findIndex(x => x >= 0.5) >= 0) { a = ls[i0 - 1] + (0.5 - v[i0 - 1]) / (v[i0] - v[i0 - 1]) * 0.25; b = ls[i1] + (v[i1] - 0.5) / (v[i1] - v[i1 + 1]) * 0.25; }
    return { mx, pk, a, b };
  }
  const halfPts = () => { const hp = []; for (let i = 1; i < curve.length; i++) { const [d0, v0] = curve[i - 1], [d1, v1] = curve[i]; if ((v0 - 0.5) * (v1 - 0.5) < 0) hp.push(d0 + (0.5 - v0) / (v1 - v0) * (d1 - d0)); } return hp; };
  const f = fig("cv2", w => (w >= 700 ? 470 : 730), (ctx, w, h, c) => {
    if (curveL !== S.L) makeCurve();
    const wide = w >= 700, lw = wide ? w * 0.6 : w;
    const A = wide ? { x: 0, y: 0, w: lw - 10, h: 250 } : { x: 0, y: 0, w, h: 260 };
    const B = wide ? { x: 0, y: 256, w: lw - 10, h: h - 256 } : { x: 0, y: 266, w, h: 220 };
    const Cp = wide ? { x: lw + 10, y: 0, w: w - lw - 10, h } : { x: 0, y: 492, w, h: h - 492 };
    const th = thOf(S.d), sh = shape(S.d, S.L), Y0 = 1.39;
    /* (A) ΔkL/2 곡선: ① 지금, ② pair가 생기는 띠, ③ 기울기, ④ Δθ = −0.2°, ⑤ Δθ = +0.2°
       (A) the ΔkL/2 curve: ① now, ② the band where pairs are made, ③ tilt, ④ Δθ = −0.2°, ⑤ Δθ = +0.2° */
    { const box = { l: A.x + 46, t: A.y + 26, w: A.w - 62, h: A.h - 26 - 24 }, xr = [700, 950], yr = [-12, 9];
      const { X, Y } = axes(ctx, c, box, xr, yr, { xt: [700, 750, 810, 850, 900, 950].map(v => [v, v + ""]), yt: [-8, -4, 0, 4, 8].map(v => [v, (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v)]), ylabel: tr("ΔkL/2 (rad)", "ΔkL/2 (rad)") });
      const R = box.l + box.w;
      clipBox(ctx, box);
      ctx.save(); ctx.fillStyle = c.fa; ctx.globalAlpha = 0.13; ctx.fillRect(box.l, Y(Y0), box.w, Y(-Y0) - Y(Y0)); ctx.restore();
      line(ctx, [[box.l, Y(0)], [R, Y(0)]], c.muted, 1, [4, 3]);
      const crv = d => { const t = thOf(d), pts = []; for (let i = 0; i <= 250; i++) { const l = 700 + i; pts.push([X(l), Y(dkHalf(l / 1000, 0.405, t, S.L))]); } return pts; };
      line(ctx, crv(-0.2), c.muted, 1.4, [6, 4]); line(ctx, crv(0.2), c.muted, 1.4, [6, 4]);
      line(ctx, crv(S.d), c.ink, 2.4);
      /* Δk = 0 인 곳 = spectrum의 peak / where Δk = 0 = the spectrum peaks */
      let prev = null; for (let l = 700; l <= 950; l += 0.5) { const v = dkHalf(l / 1000, 0.405, th, S.L); if (prev !== null && prev * v < 0) dot(ctx, X(l - 0.25), Y(0), 4.5, c.fa); prev = v; }
      ctx.restore();
      const top0 = dkHalf(0.810, 0.405, thOf(-0.2), S.L), bot0 = dkHalf(0.810, 0.405, thOf(0.2), S.L), cur0 = dkHalf(0.810, 0.405, th, S.L);
      const cl = v => Math.max(yr[0] + 0.3, Math.min(yr[1] - 0.3, v));
      arrow2(ctx, X(810), Y(cl(bot0)) - 2, X(810), Y(cl(top0)) + 2, c.muted, 1.3);
      tag(ctx, c, X(805), Y(-3), 3, tr("기울기 Δθ", "tilt Δθ"), { align: "right", color: c.muted, size: 10.5 });
      tag(ctx, c, X(815), Y(cl(cur0)) - 8, 1, tr("지금 (평평한 꼭대기)", "now (flat top)"), { color: c.ink, size: 10.5, maxW: R - X(815) });
      tag(ctx, c, box.l + 4, Y(7.4), 4, tr("Δθ = −0.2°: 0을 두 번 지난다 → peak 둘", "Δθ = −0.2°: crosses 0 twice → two peaks"), { color: c.muted, size: 10.5, maxW: box.w - 8 });
      tag(ctx, c, X(810), Y(-8.8), 5, tr("Δθ = +0.2°: 0에 닿지 않는다", "Δθ = +0.2°: never reaches 0"), { align: "center", color: c.muted, size: 10.5, maxW: box.w - 8 });
      /* ② 띠의 이름은 그래프 위 줄에 (띠 안의 빨간 점을 가리지 않게) / ② the band's name goes on the line above the plot (so it never hides the red dots) */
      ctx.save(); ctx.fillStyle = c.fa; ctx.globalAlpha = 0.25; ctx.fillRect(R - 10, box.t - 19, 10, 8); ctx.restore();
      tag(ctx, c, R - 14, box.t - 10, 2, tr("옅은 빨강 |ΔkL/2| < 1.39: pair가 생긴다", "light red |ΔkL/2| < 1.39: pairs made"), { align: "right", color: c.fa, size: 10.5, maxW: box.w * 0.7 });
    }
    /* (B) spectrum S(λs) = sinc²(ΔkL/2)와 filter: ② 폭, ⑥ filter / (B) the spectrum S(λs) = sinc²(ΔkL/2) and the filter: ② width, ⑥ filter */
    { const box = { l: B.x + 46, t: B.y + 22, w: B.w - 62, h: B.h - 22 - 40 };
      const { X, Y } = axes(ctx, c, box, [700, 950], [0, 1.12], { xt: [700, 750, 810, 850, 900, 950].map(v => [v, v + ""]), yt: [0, 0.5, 1], xlabel: tr("signal wavelength λ_s (nm)", "signal wavelength λ_s (nm)"), ylabel: "S(λ_s) = sinc²(ΔkL/2)" });
      ctx.save(); ctx.fillStyle = c.sig; ctx.globalAlpha = 0.18; ctx.fillRect(X(805), box.t, X(815) - X(805), box.h); ctx.restore();
      const pts = []; for (let i = 0; i <= 500; i++) { const l = 700 + i / 2; pts.push([X(l), Y(spdcS(l / 1000, 0.405, th, S.L))]); }
      fillUnder(ctx, pts, Y(0), c.fa, 0.12); line(ctx, pts, c.fa, 2);
      tag(ctx, c, X(815) + 4, box.t + 12, 6, tr("810/10 filter", "810/10 filter"), { color: c.sig, size: 10.5, maxW: box.l + box.w - X(815) - 4 });
      if (sh.mx < 0.3) tag(ctx, c, box.l + box.w / 2, box.t + box.h * 0.55, 5, tr("collinear pair가 거의 없다 (cone으로, 8장)", "almost no collinear pairs (they go into a cone, ch. 8)"), { align: "center", color: c.muted, size: 10.5, maxW: box.w - 8 });
      else if (sh.pk.length >= 2) sh.pk.slice(0, 2).forEach(l => { dot(ctx, X(l), Y(1), 4, c.fa); txt(ctx, l.toFixed(0) + " nm", X(l), Y(1) - 8, { color: c.fa, size: 10.5, align: "center", w: "600" }); });
      else if (sh.a !== null) { line(ctx, [[X(sh.a), Y(0.5)], [X(sh.b), Y(0.5)]], c.fa, 1.3); line(ctx, [[X(sh.a), Y(0.5) - 5], [X(sh.a), Y(0.5) + 5]], c.fa, 1.3); line(ctx, [[X(sh.b), Y(0.5) - 5], [X(sh.b), Y(0.5) + 5]], c.fa, 1.3);
        tag(ctx, c, X(sh.b) + 6, Y(0.5) + 4, 2, `FWHM ${(sh.b - sh.a).toFixed(1)} nm`, { color: c.fa, size: 10.5, maxW: box.l + box.w - X(sh.b) - 6 }); }
    }
    /* (C) ⑥ filter를 지나는 count와 기울기 / (C) ⑥ the count through the filter versus tilt */
    { const box = { l: Cp.x + 46, t: Cp.y + 40, w: Cp.w - 54, h: Cp.h - 40 - 40 };
      badge(ctx, Cp.x + 13, Cp.y + 10, 6, c);
      fitTxt(ctx, tr("filter를 지나는 pair photon (상대)", "pair photons through the filter (relative)"), Cp.x + 27, Cp.y + 14, Cp.w - 30, { color: c.ink, size: 11, w: "700" });
      const { X, Y } = axes(ctx, c, box, [-0.5, 0.5], [0, 1.1], { xt: [-0.4, -0.2, 0, 0.2, 0.4].map(v => [v, (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1) + "°"]), yt: [0, 0.5, 1], xlabel: tr("기울기 Δθ (crystal 밖)", "tilt Δθ (outside the crystal)") });
      const hp = halfPts();
      if (hp.length >= 2) { [hp[0], hp[hp.length - 1]].forEach(d => line(ctx, [[X(d), Y(0)], [X(d), Y(0.5)]], c.fa, 1, [2, 3])); line(ctx, [[X(hp[0]), Y(0.5)], [X(hp[hp.length - 1]), Y(0.5)]], c.fa, 1, [2, 3]);
        const h0 = Math.abs(hp[0]), h1 = hp[hp.length - 1], hs = Math.abs(h0 - h1) < 0.002 ? `±${h1.toFixed(3)}°` : `−${h0.toFixed(3)}°, +${h1.toFixed(3)}°`;
        tag(ctx, c, X(h1) + 6, Y(0.5) - 4, 0, tr(`½: ${hs}`, `½ at ${hs}`), { color: c.fa, size: 10.5, maxW: box.l + box.w - X(h1) - 6 }); }
      line(ctx, curve.map(([d, v]) => [X(d), Y(v)]), c.fa, 2);
      const here = thru(S.d, S.L) / thru(0, S.L); dot(ctx, X(S.d), Y(here), 6, c.bg, c.ink);
    }
  });
  function upd() {
    if (curveL !== S.L) makeCurve();
    const sh = shape(S.d, S.L), hp = halfPts(), here = thru(S.d, S.L) / thru(0, S.L);
    const sp = sh.mx < 0.3 ? tr("collinear pair 거의 없음", "almost no collinear pairs") : sh.pk.length >= 2 ? `${tr("peak", "peaks")} ${sh.pk.slice(0, 2).map(v => v.toFixed(0)).join(tr(", ", " and "))} nm` : `${tr("spectrum FWHM", "spectrum FWHM")} ${sh.a !== null ? (sh.b - sh.a).toFixed(1) : "–"} nm`;
    $("r2").textContent = `Δθ = ${S.d >= 0 ? "+" : "−"}${Math.abs(S.d).toFixed(3)}° ${tr("(밖)", "(outside)")} = ${S.d >= 0 ? "+" : "−"}${Math.abs(S.d / NO810).toFixed(3)}° ${tr("(안)", "(inside)")} · ${sp}\n` +
      `${tr("filter를 지나는 pair photon", "pair photons through the filter")} ${(here * 100).toFixed(0)}% · ${tr("반이 되는 기울기", "half at")} ${hp.length >= 2 ? "−" + Math.abs(hp[0]).toFixed(3) + "°, +" + hp[hp.length - 1].toFixed(3) + "°" : "–"} ${tr("(밖)", "(outside)")}`;
    paint(f);
  }
  bindRange("i2d", "o2d", v => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(3) + "°", v => { S.d = v; upd(); });
  bindRange("i2L", "o2L", v => v.toFixed(1) + " mm", v => { S.L = v; upd(); });
  S.d = +$("i2d").value; S.L = +$("i2L").value; upd();
})();

/* ───────────── 4절: λ/2로 pump polarization 돌리기, 글의 1–4 = 그림의 번호
   §4 turning the pump polarization with a half-wave plate, items 1–4 = badges ───────────── */
(function () {
  const S = { phi: 10 }, BG = 0.2;   /* singles의 배경 몫 (예시 값) / background share of the singles (example value) */
  const f = fig("cv3", w => (w >= 640 ? 320 : 580), (ctx, w, h, c) => {
    const wide = w >= 640, A = wide ? { x: 0, y: 0, w: w * 0.44, h } : { x: 0, y: 0, w, h: 290 }, B = wide ? { x: w * 0.44 + 16, y: 0, w: w * 0.56 - 16, h } : { x: 0, y: 300, w, h: h - 300 };
    const a = 2 * S.phi * Math.PI / 180, k = Math.cos(a);
    /* (A) beam 방향으로 본 polarization / (A) the polarization seen along the beam */
    { const cx = A.x + A.w * 0.5, cy = A.y + A.h * 0.56, r = Math.min(A.w * 0.34, A.h * 0.36);
      line(ctx, [[cx, cy - r - 12], [cx, cy + r + 12]], c.ink, 1.2, [5, 4]); line(ctx, [[cx - r - 12, cy], [cx + r + 12, cy]], c.muted, 1, [5, 4]);
      txt(ctx, tr("e 축: pair를 만든다", "e axis: makes pairs"), cx, cy - r - 18, { color: c.ink, size: 10.5, align: "center", w: "600" });
      txt(ctx, tr("o 축: pair 없음", "o axis: no pairs"), cx + r + 12, cy + 16, { color: c.muted, size: 10.5, align: "right" });
      /* λ/2 축 (φ)과 pump polarization (2φ) / the plate axis (φ) and the pump polarization (2φ) */
      const pa = S.phi * Math.PI / 180;
      line(ctx, [[cx - r * 0.95 * Math.sin(pa), cy + r * 0.95 * Math.cos(pa)], [cx + r * 0.95 * Math.sin(pa), cy - r * 0.95 * Math.cos(pa)]], c.muted, 2.2);
      const tx = cx + r * Math.sin(a), ty = cy - r * Math.cos(a);
      line(ctx, [[tx, ty], [cx, ty]], c.vio, 1, [2, 3]); line(ctx, [[tx, ty], [tx, cy]], c.muted, 1, [2, 3]);
      /* 회색 o 부분을 먼저, 보라 pump와 e 부분을 위에 / the grey o part first, the violet pump and its e part on top */
      if (Math.abs(Math.sin(a)) > 0.03) arrow(ctx, cx, cy, tx, cy, c.muted, 2);
      arrow(ctx, cx, cy, tx, ty, c.vio, 2.4);
      if (Math.abs(k) > 0.03) arrow(ctx, cx, cy, cx, ty, c.vio, 5);
      /* 각도 호: φ (회색), 2φ (보라) / angle arcs: φ (grey), 2φ (violet) */
      ctx.save(); ctx.lineWidth = 1.4; ctx.strokeStyle = c.muted; ctx.beginPath(); ctx.arc(cx, cy, r * 0.32, -Math.PI / 2, -Math.PI / 2 + pa, pa < 0); ctx.stroke();
      ctx.strokeStyle = c.vio; ctx.beginPath(); ctx.arc(cx, cy, r * 0.5, -Math.PI / 2, -Math.PI / 2 + a, a < 0); ctx.stroke(); ctx.restore();
      if (S.phi > 4) { const mA = -Math.PI / 2 + pa / 2, mB = -Math.PI / 2 + a / 2;
        txt(ctx, "φ", cx + r * 0.32 * Math.cos(mA) + 3, cy + r * 0.32 * Math.sin(mA) - 3, { color: c.muted, size: 10.5, w: "600" });
        txt(ctx, "2φ", cx + r * 0.5 * Math.cos(mB) + 4, cy + r * 0.5 * Math.sin(mB) - 2, { color: c.vio, size: 10.5, w: "600" }); }
      txt(ctx, tr("λ/2 축 φ", "plate axis φ"), cx + r * 0.95 * Math.sin(pa) + 4, cy - r * 0.95 * Math.cos(pa) - 4, { color: c.muted, size: 10.5 });
      tag(ctx, c, A.x + 4, A.y + 16, 1, tr(`판 φ = ${S.phi.toFixed(1)}° → pump polarization 2φ = ${(2 * S.phi).toFixed(0)}°`, `plate φ = ${S.phi.toFixed(1)}° → pump polarization 2φ = ${(2 * S.phi).toFixed(0)}°`), { color: c.vio, maxW: A.w - 8 });
      tag(ctx, c, cx - 10, cy - Math.max(18, r * Math.abs(k) * 0.55) * Math.sign(k || 1) + 4, 2, Math.abs(k) < 0.03 ? "E_e = E_p cos 2φ = 0" : "E_e = E_p cos 2φ", { align: "right", color: c.vio, size: 11, maxW: cx - A.x - 14 });
    }
    /* (B) φ에 따른 pair (빨강)와 singles (회색 점선) / (B) pairs (red) and singles (grey dashed) versus φ */
    { const box = { l: B.x + 50, t: B.y + 30, w: B.w - 62, h: B.h - 30 - 40 };
      const { X, Y } = axes(ctx, c, box, [0, 90], [0, 1100], { xt: [0, 22.5, 45, 67.5, 90].map(v => [v, v + "°"]), yt: [0, 500, 1000], xlabel: tr("λ/2 각 φ", "plate angle φ"), ylabel: tr("/s (φ = 0에서 pair 1000 /s)", "/s (1000 pairs/s at φ = 0)") });
      const pr = [], sg = []; for (let i = 0; i <= 180; i++) { const p = i / 2, v = Math.cos(2 * p * Math.PI / 180) ** 2; pr.push([X(p), Y(1000 * v)]); sg.push([X(p), Y(1000 * (BG + (1 - BG) * v))]); }
      line(ctx, sg, c.muted, 1.8, [6, 4]); line(ctx, pr, c.fa, 2.4);
      [22.5, 45].forEach(p => { line(ctx, [[X(p), box.t + box.h], [X(p), Y(1000 * Math.cos(2 * p * Math.PI / 180) ** 2)]], c.fa, 1, [2, 3]); });
      txt(ctx, "500", X(22.5) - 5, Y(500) + 14, { color: c.fa, size: 10.5, mono: true, align: "right" }); txt(ctx, "0", X(45) + 4, Y(0) - 6, { color: c.fa, size: 10.5, mono: true });
      const v = Math.cos(a) ** 2; dot(ctx, X(S.phi), Y(1000 * v), 6, c.fa, c.ink);
      tag(ctx, c, X(50), Y(860), 3, tr("pair ∝ cos²(2φ)", "pairs ∝ cos²(2φ)"), { color: c.fa, maxW: box.l + box.w - X(50) });
      tag(ctx, c, X(46), Y(BG * 1000) - 8, 4, tr("singles: 배경이 남는다 (예: 20%)", "singles: background stays (e.g. 20%)"), { color: c.muted, size: 10.5, maxW: box.l + box.w - X(46) });
    }
  });
  function upd() {
    const v = Math.cos(2 * S.phi * Math.PI / 180) ** 2;
    $("r3").textContent = `φ = ${S.phi.toFixed(1)}° → ${tr("pump polarization이 e 축에서", "pump polarization")} ${(2 * S.phi).toFixed(1)}°${tr("", " from the e axis")} → ${tr("pair", "pairs")} cos²(2φ) = ${(v * 100).toFixed(0)}% (${(1000 * v).toFixed(0)} ${tr("/s, 1000 중", "of 1000 /s")})`;
    paint(f);
  }
  bindRange("i3a", "o3a", v => v.toFixed(1) + "°", v => { S.phi = v; upd(); });
  S.phi = +$("i3a").value; upd();
})();

/* ───────────── 5절: coincidence 시간선 (만화)와 짝 하나의 확대, 글의 1–5 = 그림의 번호
   §5 coincidence time lines (cartoon) and a zoom on one pair, items 1–5 = badges ───────────── */
(function () {
  const S = { src: "spdc", d: 0, seed: 77 }, TAU = 1, T = 200;
  let ev = null;
  function sample() {
    const rng = makeRng(S.seed), e1 = [], e2 = [];
    if (S.src === "spdc") {
      for (let k = 0; k < 9; k++) { const t = 6 + rng.u() * (T - 40), j = (rng.u() - 0.5) * 0.6; e1.push({ t: t + j, p: k }); e2.push({ t, p: k }); }
      for (let k = 0; k < 7; k++) e1.push({ t: rng.u() * T, p: -1 });
      for (let k = 0; k < 3; k++) e2.push({ t: rng.u() * T, p: -1 });
    } else { for (let k = 0; k < 14; k++) e1.push({ t: rng.u() * T, p: -1 }); for (let k = 0; k < 11; k++) e2.push({ t: rng.u() * T, p: -1 }); }
    e1.sort((a, b) => a.t - b.t); e2.sort((a, b) => a.t - b.t);
    ev = { e1, e2 };
  }
  /* channel 1 click (delay 뒤)마다 ±τ window; 그 안의 channel 2 click = coincidence (짝이면 진짜, 아니면 accidental)
     each channel-1 click (after the delay) opens a ±τ window; a channel-2 click inside = a coincidence (true if partners, else accidental) */
  const hits = () => { const out = []; ev.e1.forEach(a => ev.e2.forEach(b => { if (Math.abs(a.t + S.d - b.t) < TAU) out.push({ a, b, ok: a.p >= 0 && a.p === b.p }); })); return out; };
  const f = fig("cv4", w => (w >= 700 ? 270 : 500), (ctx, w, h, c) => {
    const wide = w >= 700, M = wide ? { x: 0, y: 0, w: w * 0.64, h } : { x: 0, y: 0, w, h: 250 }, Z = wide ? { x: w * 0.64 + 18, y: 0, w: w * 0.36 - 18, h } : { x: 0, y: 262, w, h: h - 262 };
    const H = hits();
    /* (가) 200 ns 시간선 / (a) the 200 ns time lines */
    { const l = M.x + 78, r = M.x + M.w - 8, X = t => l + t / T * (r - l), y1 = M.y + 92, y2 = M.y + 166;
      badge(ctx, M.x + 9, M.y + 12, 1, c);
      fitTxt(ctx, tr("click마다 timestamp: t₁ (detector 1), t₂ (detector 2)", "each click = a time stamp: t₁ (detector 1), t₂ (detector 2)"), M.x + 23, M.y + 16, M.w - 26, { color: c.ink, size: 11, w: "600" });
      badge(ctx, M.x + 9, M.y + 33, 3, c);
      fitTxt(ctx, tr("초록 띠 = detector 1 click마다 열리는 window ±τ", "green band = the ±τ window of each detector-1 click"), M.x + 23, M.y + 37, M.w - 26, { color: c.ok, size: 11, w: "600" });
      badge(ctx, M.x + 9, M.y + 54, 4, c); dot(ctx, M.x + 28, M.y + 50, 4.5, c.ok);
      fitTxt(ctx, tr("짝 (진짜 coincidence)", "partners (true coincidence)"), M.x + 37, M.y + 54, M.w * 0.48 - 40, { color: c.ok, size: 11, w: "600" });
      badge(ctx, M.x + M.w * 0.5 + 9, M.y + 54, 5, c); dot(ctx, M.x + M.w * 0.5 + 28, M.y + 50, 4.5, c.miss);
      fitTxt(ctx, tr("우연 (accidental)", "by chance (accidental)"), M.x + M.w * 0.5 + 37, M.y + 54, M.w * 0.5 - 40, { color: c.miss, size: 11, w: "600" });
      line(ctx, [[l, y1], [r, y1]], c.muted, 1); line(ctx, [[l, y2], [r, y2]], c.muted, 1);
      txt(ctx, "detector 1", M.x + 4, y1 + 4, { color: c.sig, size: 11, w: "600" }); txt(ctx, `+ delay ${S.d} ns`, M.x + 4, y1 + 18, { color: c.muted, size: 10 });
      txt(ctx, "detector 2", M.x + 4, y2 + 4, { color: c.ink, size: 11, w: "600" });
      const half = Math.max(3, TAU / T * (r - l));
      clipBox(ctx, { l, t: y1 - 26, w: r - l, h: y2 - y1 + 44 });
      ev.e1.forEach(a => { ctx.save(); ctx.fillStyle = c.okwash; ctx.fillRect(X(a.t + S.d) - half, y1 - 18, 2 * half, y2 - y1 + 30); ctx.restore(); });
      ev.e1.forEach(a => { if (a.p < 0) return; const b = ev.e2.find(q => q.p === a.p); line(ctx, [[X(a.t + S.d), y1 + 12], [X(b.t), y2 - 12]], c.fa, 1, [2, 3]); });
      ev.e2.forEach(b => line(ctx, [[X(b.t), y2 - 12], [X(b.t), y2 + 12]], c.ink, 2.2));
      ev.e1.forEach(a => line(ctx, [[X(a.t + S.d), y1 - 12], [X(a.t + S.d), y1 + 12]], c.sig, 2.2));
      H.forEach(hh => dot(ctx, X(hh.b.t), (y1 + y2) / 2, 4.5, hh.ok ? c.ok : c.miss));
      ctx.restore();
      niceTicks(0, T, 4, v => v.toFixed(0)).forEach(([v, s]) => txt(ctx, s + " ns", X(v), y2 + 34, { color: c.muted, size: 10, align: v >= T ? "right" : v <= 0 ? "left" : "center", mono: true }));
      txt(ctx, tr("빨간 점선 = 같은 pair", "red dotted = one pair"), r, y2 + 52, { color: c.fa, size: 10, align: "right" });
    }
    /* (나) 짝 하나 확대: t₁, d, t₂, τ / (b) zoom on one pair: t₁, d, t₂, τ */
    { const zl = Z.x + 14, zr = Z.x + Z.w - 8, span = 6, X = t => (zl + zr) / 2 + t / span * (zr - zl) / 2, y1 = Z.y + 92, y2 = Z.y + 166;
      txt(ctx, tr("짝 하나 확대 (±6 ns)", "zoom on one pair (±6 ns)"), Z.x + 4, Z.y + 16, { color: c.ink, size: 11, w: "700" });
      ctx.save(); ctx.strokeStyle = c.line; ctx.strokeRect(Z.x + 0.5, Z.y + 24.5, Z.w - 1, Z.h - 26); ctx.restore();
      const a = ev.e1.find(q => q.p >= 0), b0 = a ? ev.e2.find(q => q.p === a.p) : ev.e2[0];
      line(ctx, [[zl, y1], [zr, y1]], c.muted, 1); line(ctx, [[zl, y2], [zr, y2]], c.muted, 1);
      const j = a ? a.t - b0.t : null, x1 = j !== null ? j + S.d : null;
      /* ③ window ±τ: 지금 detector 1 click 둘레 / ③ the ±τ window around the delayed detector-1 click */
      const wc = x1 !== null ? Math.min(span + 0.6, x1) : 0, zx1 = Z.x + Z.w - 1;
      clipBox(ctx, { l: Z.x + 1, t: Z.y + 25, w: Z.w - 2, h: Z.h - 27 });
      ctx.save(); ctx.fillStyle = c.okwash; ctx.fillRect(X(wc - TAU), y1 - 22, X(wc + TAU) - X(wc - TAU), y2 - y1 + 34); ctx.restore();
      ctx.restore();
      line(ctx, [[X(0), y2 - 14], [X(0), y2 + 14]], c.ink, 2.6); txt(ctx, "t₂", X(0) + 5, y2 + 26, { color: c.ink, size: 11, w: "600" });
      const wEdge = X(wc) + 50 > zx1;
      tag(ctx, c, wEdge ? zx1 - 4 : X(wc), y1 - 28, 3, "±τ = ±1 ns", { align: wEdge ? "right" : "center", color: c.ok, size: 10.5, maxW: Z.w - 8 });
      if (a) {
        line(ctx, [[X(j), y1 - 12], [X(j), y1 + 12]], c.sig, 1.4, [3, 2]); txt(ctx, "t₁", X(j) - 4, y1 + 26, { color: c.sig, size: 11, w: "600", align: "right" });
        if (x1 <= span) { line(ctx, [[X(x1), y1 - 14], [X(x1), y1 + 14]], c.sig, 2.6); if (S.d > 0.5) txt(ctx, "t₁ + d", X(x1) + 4, y1 + 26, { color: c.sig, size: 11, w: "600" }); }
        if (S.d > 0.5) { arrow(ctx, X(j), y1 + 40, Math.min(X(x1), zr - 2), y1 + 40, c.sig, 1.6); tag(ctx, c, (X(j) + Math.min(X(x1), zr)) / 2, y1 + 56, 2, `d = ${S.d} ns` + (x1 > span ? " →" : ""), { align: "center", color: c.sig, size: 10.5, maxW: Z.w - 8 }); }
        else tag(ctx, c, X(j) + 8, y1 + 48, 2, "d = 0", { color: c.sig, size: 10.5 });
        const dt = Math.abs(x1);
        wrapTxt(ctx, dt < TAU ? tr(`|(t₁ + d) − t₂| = ${dt.toFixed(1)} ns < τ → coincidence`, `|(t₁ + d) − t₂| = ${dt.toFixed(1)} ns < τ → coincidence`) : tr(`|(t₁ + d) − t₂| = ${dt.toFixed(1)} ns > τ → 짝이 window 밖`, `|(t₁ + d) − t₂| = ${dt.toFixed(1)} ns > τ → the partner misses`), Z.x + 6, y2 + 44, Z.w - 12, 13, { color: dt < TAU ? c.ok : c.muted, size: 10.5, w: "600" });
      } else wrapTxt(ctx, tr("laser: 짝이 없다. detector 1 click이 window에 드는 것은 우연뿐", "laser: no partner; a detector-1 click lands in a window only by chance"), Z.x + 6, y2 + 44, Z.w - 12, 13, { color: c.muted, size: 10.5, w: "600" });
    }
  });
  function upd() {
    if (!ev) sample();
    const H = hits(), nt = H.filter(q => q.ok).length, na = H.length - nt, np = ev.e1.filter(a => a.p >= 0).length;
    $("r4").textContent = `${S.src === "spdc" ? "SPDC" : tr("약한 laser", "attenuated laser")} · delay ${S.d} ns · ${tr("이 조각의 coincidence", "coincidences in this strip")}: ${H.length} (${tr("짝", "partners")} ${nt}, accidental ${na})` + (S.src === "spdc" ? ` · ${tr("pair", "pairs")} ${np}` : "") +
      `\n` + (S.src === "spdc" ? (S.d === 0 ? tr("짝이 모두 window 안에: 대부분 진짜 coincidence", "partners line up inside the windows: mostly true coincidences") : tr("delay가 짝을 떼어 놓았다: 남는 것은 accidental뿐", "the delay pulls partners apart: only accidentals remain")) : tr("짝이 없다: 어느 delay에서든 accidental coincidence만", "no partners: only accidental coincidences at any delay"));
    paint(f);
  }
  bindSeg("g4", v => { S.src = v; sample(); upd(); });
  bindRange("i4d", "o4d", v => v + " ns", v => { S.d = v; upd(); });
  $("b4new").addEventListener("click", () => { S.seed += 101; sample(); upd(); });
  S.d = +$("i4d").value; sample(); upd();
})();

/* ───────────── 6절: accidental 수는 어디서 오나 + delay에 따른 coincidence, 글의 1–5 = 그림의 번호
   §6 where the accidental rate comes from + coincidences versus delay, items 1–5 = badges ───────────── */
(function () {
  const B = T0, S = { src: "spdc", tau: 1 }, SIG = 0.35;
  const win = (d, tau) => 0.5 * (erf((tau - d) / (Math.SQRT2 * SIG)) + erf((tau + d) / (Math.SQRT2 * SIG)));
  const accOf = tau => 2 * tau * 1e-9 * B.r1 * B.r2;
  const Cof = (d, tau) => accOf(tau) + (S.src === "spdc" ? B.true * win(d, tau) / win(0, 1) : 0);
  const f = fig("cv5", w => (w >= 700 ? 300 : 520), (ctx, w, h, c) => {
    const wide = w >= 700, A = wide ? { x: 0, y: 0, w: w * 0.38, h } : { x: 0, y: 0, w, h: 220 }, P = wide ? { x: w * 0.38 + 18, y: 0, w: w * 0.62 - 18, h } : { x: 0, y: 230, w, h: h - 230 };
    const tw = 2 * S.tau, p2 = B.r2 * tw * 1e-9, acc = accOf(S.tau);
    /* (가) 세는 논리: ① window 2τ, ② R₂·2τ, ③ × R₁ / (a) the counting argument: ① window 2τ, ② R₂·2τ, ③ × R₁ */
    { const l = A.x + 70, r = A.x + A.w - 8, y1 = A.y + 40, y2 = A.y + 92;
      txt(ctx, "detector 1", A.x + 2, y1 + 4, { color: c.sig, size: 10.5, w: "600" }); txt(ctx, "detector 2", A.x + 2, y2 + 4, { color: c.ink, size: 10.5, w: "600" });
      line(ctx, [[l, y1], [r, y1]], c.muted, 1); line(ctx, [[l, y2], [r, y2]], c.muted, 1);
      const t1 = [0.12, 0.45, 0.78], t2 = [0.05, 0.3, 0.47, 0.64, 0.93], hw = 0.05, X = u => l + u * (r - l);
      t1.forEach(u => { ctx.save(); ctx.fillStyle = c.okwash; ctx.fillRect(X(u - hw), y1 - 14, X(u + hw) - X(u - hw), y2 - y1 + 26); ctx.restore(); line(ctx, [[X(u), y1 - 10], [X(u), y1 + 10]], c.sig, 2.2); });
      t2.forEach(u => line(ctx, [[X(u), y2 - 10], [X(u), y2 + 10]], c.ink, 2.2));
      dot(ctx, X(0.47), (y1 + y2) / 2, 4.5, c.miss);
      line(ctx, [[X(t1[0] - hw), y1 - 18], [X(t1[0] + hw), y1 - 18]], c.ok, 1.3); txt(ctx, "2τ", X(t1[0]), y1 - 22, { color: c.ok, size: 10.5, align: "center", w: "700" });
      txt(ctx, tr("주황 = 우연히 window 안", "orange = inside by chance"), r, y2 + 26, { color: c.miss, size: 10, align: "right" });
      const rows = [[1, tr(`window 2τ = ${tw.toFixed(1)} ns가 초당 R₁ = 100,000번`, `a window 2τ = ${tw.toFixed(1)} ns opens R₁ = 100,000 times/s`), c.ok],
        [2, tr(`그 안에 detector 2 click: R₂·2τ = ${sci(p2, 1)}`, `detector 2 inside one: R₂·2τ = ${sci(p2, 1)}`), c.ink],
        [3, tr(`R₁ × R₂·2τ = 2τR₁R₂ = ${acc.toFixed(1)} /s`, `R₁ × R₂·2τ = 2τR₁R₂ = ${acc.toFixed(1)} /s`), c.miss]];
      rows.forEach(([n, s, col], i) => { const y = y2 + 52 + i * 22; badge(ctx, A.x + 11, y - 4, n, c); fitTxt(ctx, s, A.x + 25, y, A.w - 28, { color: col, size: 11, w: "600" }); });
    }
    /* (나) delay에 따른 C: ③ 바닥, ④ peak, ⑤ 큰 delay / (b) C versus delay: ③ floor, ④ peak, ⑤ large delay */
    { const box = { l: P.x + 54, t: P.y + 26, w: P.w - 62, h: P.h - 26 - 40 };
      const { X, Y } = axes(ctx, c, box, [-30, 30], [-0.5, 3.5], { xt: [-30, -20, -10, 0, 10, 20, 30].map(v => [v, (v < 0 ? "−" : "") + Math.abs(v)]), yt: decades(0, 3), xlabel: tr("Ch1 delay d (ns)", "Ch1 delay d (ns)"), ylabel: tr("coincidence (/s, log)", "coincidences (/s, log)") });
      clipBox(ctx, box);
      /* 주황 = accidental 바닥 (아래 칠함), 빨강 = 그 위의 짝 / orange = the accidental floor (filled below), red = pairs on top of it */
      ctx.save(); ctx.fillStyle = c.miss; ctx.globalAlpha = 0.14; ctx.fillRect(box.l, Y(LOG10(acc)), box.w, box.t + box.h - Y(LOG10(acc))); ctx.restore();
      if (S.src === "spdc") { const pts = []; for (let i = 0; i <= 600; i++) { const d = -30 + i / 10; pts.push([X(d), Y(LOG10(Cof(d, S.tau)))]); } fillUnder(ctx, pts, Y(LOG10(acc)), c.fa, 0.14); line(ctx, pts, c.fa, 2.2); }
      line(ctx, [[box.l, Y(LOG10(acc))], [box.l + box.w, Y(LOG10(acc))]], c.miss, 2, [6, 4]);
      ctx.restore();
      dot(ctx, X(14), Y(LOG10(Cof(14, S.tau))), 5.5, c.miss, c.ink);
      tag(ctx, c, box.l + box.w - 2, Y(LOG10(acc)) + 18, 3, `2τR₁R₂ = ${acc.toFixed(1)} /s ${tr("(어느 delay에서나)", "(at every delay)")}`, { align: "right", color: c.miss, size: 10.5, maxW: box.w - 4 });
      tag(ctx, c, box.l + box.w - 2, Y(LOG10(acc)) - 12, 5, tr("14 ns: 바닥만 측정한다", "14 ns: the floor alone"), { align: "right", color: c.miss, size: 10.5 });
      const xp = X(Math.max(2.2, S.tau + 1.2));
      if (S.src === "spdc") tag(ctx, c, xp, Y(LOG10(Cof(0, S.tau))) + 10, 4, tr(`짝: d = 0의 peak → CAR = ${(Cof(0, S.tau) / acc).toFixed(0)}`, `pairs: peak at d = 0 → CAR = ${(Cof(0, S.tau) / acc).toFixed(0)}`), { color: c.fa, size: 10.5, maxW: box.l + box.w - xp });
      else tag(ctx, c, box.l + box.w / 2, Y(2.4), 0, tr("laser: 짝이 없어 peak도 없다", "laser: no partners, no peak"), { align: "center", color: c.muted, size: 11 });
    }
  });
  function upd() {
    const acc = accOf(S.tau), c0 = Cof(0, S.tau);
    $("r5").textContent = `τ = ${S.tau} ns: ${tr("accidental", "accidentals")} 2τR₁R₂ = ${acc.toFixed(1)} /s · d = 0: ${c0.toFixed(0)} /s → CAR = ${(c0 / acc).toFixed(0)}` +
      `\n${S.src === "laser" ? tr("laser: 모든 delay에서 평평", "laser: flat at every delay") : tr("model: singles 100,000과 50,000 /s, pair 1000 /s, peak 폭은 detector jitter 0.35 ns", "model: singles 100,000 and 50,000 /s, 1000 pairs/s, peak width from 0.35 ns detector jitter")}`;
    paint(f);
  }
  bindSeg("g5", v => { S.src = v; upd(); });
  bindRange("i5t", "o5t", v => v.toFixed(1) + " ns", v => { S.tau = v; upd(); });
  S.tau = +$("i5t").value; upd();
})();

/* ───────────── 7절: g(2)와 CAR, pump power, 글의 1–5 = 그림의 번호 / §7 g(2), CAR and pump power, items 1–5 = badges ───────────── */
(function () {
  const S = { lx: 0, tau: 1 };
  const accAt = (x, tau) => 2 * tau * 1e-9 * T0.r1 * T0.r2 * x * x;
  const f = fig("cv7", w => (w >= 700 ? 320 : 600), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 340), x = Math.pow(10, S.lx), t = T0.true * x, a = accAt(x, S.tau), g = (t + a) / a;
    /* (가) ④ 진짜 pair ∝ P, accidental ∝ P², 그 사이 = CAR / (a) ④ true pairs ∝ P, accidentals ∝ P², the gap = CAR */
    { const p = P[0], box = { l: p.x + 50, t: p.y + 30, w: p.w - 68, h: p.h - 30 - 40 };
      const { X, Y } = axes(ctx, c, box, [-1.5, 2], [-3, 5], { xt: [-1, 0, 1, 2].map(v => [v, v === 0 ? "1×" : "10" + String(v).split("").map(ch => SUP[ch]).join("") + "×"]), yt: decades(-3, 5).filter((_, i) => i % 2 === 0), xlabel: tr("pump power (상대값)", "pump power (relative)"), ylabel: tr("coincidence /s (log)", "coincidences /s (log)") });
      const tp = [], ap = []; for (let i = 0; i <= 140; i++) { const lx = -1.5 + i / 40, xx = Math.pow(10, lx); tp.push([X(lx), Y(LOG10(T0.true * xx))]); ap.push([X(lx), Y(LOG10(accAt(xx, S.tau)))]); }
      clipBox(ctx, box); line(ctx, tp, c.fa, 2.4); line(ctx, ap, c.miss, 2, [6, 4]); ctx.restore();
      const yt = Y(LOG10(t)), ya = Y(LOG10(a)), xx = X(S.lx);
      if (ya - yt > 16) arrow2(ctx, xx, yt + 7, xx, ya - 7, c.ink, 1.3);
      dot(ctx, xx, yt, 5.5, c.fa, c.ink); dot(ctx, xx, ya, 5.5, c.miss, c.ink);
      if (ya - yt > 16) tag(ctx, c, xx + 6, (yt + ya) / 2 + 4, 0, `CAR = ${g.toFixed(0)}`, { color: c.ink, size: 10.5, maxW: box.l + box.w - xx - 6 });
      tag(ctx, c, box.l + 4, box.t + 12, 4, tr("빨강 = 진짜 pair ∝ P (기울기 1)", "red = true pairs ∝ P (slope 1)"), { color: c.fa, size: 10.5, maxW: box.w - 8 });
      tag(ctx, c, box.l + 4, box.t + 31, 0, tr("주황 점선 = accidental ∝ P² (기울기 2)", "orange dashed = accidentals ∝ P² (slope 2)"), { color: c.miss, size: 10.5, maxW: box.w - 8 });
    }
    /* (나) g⁽²⁾ 막대 (log): ① laser 1, thermal 2, ② classical ≥ 1, ③ pair, ⑤ 번쩍이는 classical beam
       (b) g⁽²⁾ bars (log): ① laser 1, thermal 2, ② classical ≥ 1, ③ pairs, ⑤ a flashing classical beam */
    { const p = P[1], box = { l: p.x + 50, t: p.y + 30, w: p.w - 60, h: p.h - 30 - 40 };
      const { X, Y } = axes(ctx, c, box, [0, 5], [-1, 4], { xt: [], yt: decades(-1, 4), ylabel: "g⁽²⁾ (log)" });
      ctx.save(); ctx.fillStyle = c.wash; ctx.fillRect(box.l + 1, Y(0), box.w - 1, Y(-1) - Y(0)); ctx.restore();
      line(ctx, [[box.l, Y(0)], [box.l + box.w, Y(0)]], c.ink, 1.6);
      fitTxt(ctx, tr("g⁽²⁾ < 1: quantum 빛만", "g⁽²⁾ < 1: quantum light only"), X(0.1), Y(-0.5) + 4, X(3.9) - X(0.1), { color: c.muted, size: 10.5, w: "600" });
      /* 막대는 classical 한계 1 (검은 선)에서 위로: 높이 = 1을 넘는 만큼 / bars rise from the classical limit 1 (black line): height = how far above 1 */
      const bars = [[tr("laser", "laser"), 1, "fill"], [tr("thermal", "thermal"), 2, "fill"], [tr("번쩍임 f = 1%", "flashing f = 1%"), 100, "out"], ["SPDC", g, "pair"]];
      bars.forEach(([nm, v, kind], i) => { const y = Y(LOG10(v)), x0 = X(i + 0.2), bw = X(0.6) - X(0), yb = Y(0);
        if (kind === "out") { ctx.save(); ctx.strokeStyle = c.muted; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]); ctx.strokeRect(x0, y, bw, yb - y); ctx.restore(); }
        else { ctx.fillStyle = kind === "pair" ? c.fa : c.muted; ctx.fillRect(x0, y, bw, yb - y); }
        line(ctx, [[x0, y], [x0 + bw, y]], kind === "pair" ? c.fa : c.ink, 3);
        fitTxt(ctx, nm, X(i + 0.5), box.t + box.h + 16, X(1) - X(0) - 4, { color: c.ink, size: 11, align: "center", w: "600" });
        txt(ctx, v.toFixed(0), X(i + 0.5), y - 7, { color: kind === "pair" ? c.fa : c.ink, size: 10.5, align: "center", mono: true, w: "600" }); });
      /* photon 하나 (3장 8절): 0, log 축에서는 아래로 끝없이 / one photon (chapter 3 §8): 0, off the bottom of a log axis */
      arrow(ctx, X(4.5), Y(0), X(4.5), box.t + box.h - 2, c.ink, 2.4);
      txt(ctx, "0", X(4.5) + 8, box.t + box.h - 6, { color: c.ink, size: 10.5, mono: true, w: "600" });
      fitTxt(ctx, tr("photon 하나", "one photon"), X(4.5), box.t + box.h + 16, X(1) - X(0) - 4, { color: c.ink, size: 11, align: "center", w: "600" });
      badge(ctx, X(1), Y(LOG10(2)) - 24, 1, c);
      tag(ctx, c, box.l + 4, box.t + 12, 2, tr("classical 빛: g⁽²⁾ ≥ 1 (검은 선 위)", "classical light: g⁽²⁾ ≥ 1 (above the black line)"), { color: c.ink, size: 10.5, maxW: box.w - 8 });
      badge(ctx, X(2.5), Y(LOG10(100)) - 26, 5, c);
      badge(ctx, X(3.5), Math.max(box.t + 10, Y(LOG10(g)) - 26), 3, c);
    }
  });
  function upd() {
    const x = Math.pow(10, S.lx), t = T0.true * x, a = accAt(x, S.tau);
    $("r7").textContent = `pump × ${x < 1 ? x.toFixed(2) : x.toFixed(1)} · ${tr("진짜 pair", "true pairs")} ${t.toFixed(t < 10 ? 1 : 0)} /s · accidental ${a < 1 ? a.toFixed(3) : a < 100 ? a.toFixed(1) : a.toFixed(0)} /s · CAR = g⁽²⁾ = ${((t + a) / a).toFixed(0)}` +
      `\n${tr("model: singles와 pair 모두 pump에 비례 (배경 무시), 1×에서 R₁ = 100,000/s, R₂ = 50,000/s, pair 1000/s", "model: singles and pairs both ∝ pump (background ignored); at 1×: R₁ = 100,000/s, R₂ = 50,000/s, 1000 pairs/s")}`;
    paint(f);
  }
  bindRange("i7p", "o7p", v => { const x = Math.pow(10, v); return (x < 1 ? x.toFixed(2) : x.toFixed(1)) + "×"; }, v => { S.lx = v; upd(); });
  bindRange("i7t", "o7t", v => v.toFixed(1) + " ns", v => { S.tau = v; upd(); });
  S.lx = +$("i7p").value; S.tau = +$("i7t").value; upd();
})();
