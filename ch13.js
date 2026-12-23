/* 13장 NV Diamond 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 13 NV Diamond figures (shared by both languages). Load after assets/qlfig.js */
"use strict";
const D13 = CH13_DATA, GM = D13.G, rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI, fmt = (v, d = 1) => v.toFixed(d);
const SC = Object.fromEntries(D13.scans.map(s => [s.k, s]));
const DT = 2870;   /* 이론 절 그림의 교과서 D (MHz, E = 0); 실험 절 그림은 맞춘 D13.D, D13.E / textbook D for the theory figures; the lab figures use the fitted D13.D, D13.E */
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
const scanXY = s => ({ f: s.y.map((_, i) => s.f0 + i * s.df), y: s.y });

/* ───────────── 새 이론 절 공통: 재생 button, 긴 글 줄바꿈 (12장 ch12.js에서 가져옴) / shared by the new theory sections: play button, label wrapping (from ch12.js) ───────────── */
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
/* 글자를 폭 안에 맞춰 줄인다 / shrink a label until it fits a width */
function fitTxt(ctx, s, x, y, maxW, o = {}) {
  let size = o.size || 12;
  ctx.save();
  for (; size > 8; size -= 0.5) { ctx.font = (o.w || "400") + " " + size + "px " + (o.mono ? FM : FS); if (ctx.measureText(s).width <= maxW) break; }
  ctx.restore(); txt(ctx, s, x, y, { ...o, size });
}
/* NV level 사다리 (2절, 5절이 같이 쓴다): ³E 위, ¹A₁·¹E 가운데, ³A₂ 아래 / NV level ladder shared by §2 and §5 */
function nvLadder(ctx, c, p, hl) {
  const x0 = p.x + 10, x1 = p.x + p.w * 0.52, xs0 = p.x + p.w * 0.6, xs1 = p.x + p.w - 8;
  const yE = p.y + p.h * 0.2, yA1 = p.y + p.h * 0.43, yE1 = p.y + p.h * 0.6, yG = p.y + p.h * 0.86;
  const tri = hl >= 4 ? c.sig : c.muted, sng = hl >= 4 ? c.miss : c.muted, a = hl >= 4 ? 1 : 0.55;
  ctx.save(); ctx.globalAlpha = a;
  line(ctx, [[x0, yE], [x1, yE]], tri, hl >= 4 ? 3 : 2); line(ctx, [[x0, yG], [x1, yG]], tri, hl >= 5 ? 4.5 : hl >= 4 ? 3 : 2);
  line(ctx, [[xs0, yA1], [xs1, yA1]], sng, hl >= 4 ? 3 : 2); line(ctx, [[xs0, yE1], [xs1, yE1]], sng, hl >= 4 ? 3 : 2);
  arrow(ctx, x0 + 14, yG - 2, x0 + 14, yE + 4, "#3aa055", 2.4);
  arrow(ctx, x0 + 34, yE + 2, x0 + 34, yG - 4, c.fa, 2.4);
  ctx.setLineDash([4, 3]); arrow(ctx, x1 - 6, yE + 2, xs0 + 8, yA1 - 3, c.muted, 1.4); ctx.setLineDash([]);
  arrow(ctx, (xs0 + xs1) / 2, yA1 + 2, (xs0 + xs1) / 2, yE1 - 3, c.vio, 1.8);
  ctx.setLineDash([4, 3]); arrow(ctx, xs0 + 6, yE1 + 3, x1 - 10, yG - 3, c.muted, 1.4); ctx.setLineDash([]);
  ctx.restore();
  txt(ctx, "³E", x1 - 2, yE - 7, { color: tri, size: 14, w: "700", align: "right" });
  txt(ctx, "³A₂", x0 + 46, yG - 7, { color: tri, size: 14, w: "700" });
  txt(ctx, "¹A₁", xs1, yA1 - 7, { color: sng, size: 14, w: "700", align: "right" });
  txt(ctx, "¹E", xs1, yE1 + 17, { color: sng, size: 14, w: "700", align: "right" });
  txt(ctx, "1042 nm", (xs0 + xs1) / 2 + 5, (yA1 + yE1) / 2 + 4, { color: c.vio, size: 10, mono: true });
  txt(ctx, tr("NV⁻ level (눈금 아님)", "NV⁻ levels (not to scale)"), p.x + 4, p.y + 12, { color: c.muted, size: 10.5 });
  if (hl >= 4) { txt(ctx, tr("3 = triplet", "3 = triplet"), x0, p.y + p.h - 2, { color: c.sig, size: 10.5, w: "600" }); txt(ctx, tr("1 = singlet", "1 = singlet"), xs0 - 4, p.y + p.h - 2, { color: c.miss, size: 10.5, w: "600" }); }
  return { yG, x1 };
}

/* ───────────── 2절: 전자 둘 → triplet + singlet / §2 two electrons → triplet + singlet ───────────── */
(function () {
  const S = { st: 1, prev: 1, u: 1, B: 1 };
  /* 상자 네 개 (uu, ud, du, dd)가 단계마다 놓이는 자리, 왼쪽 판의 0..1 좌표 / where the four boxes sit in each step (0..1 of the left panel) */
  const POS = {
    1: { uu: [0.27, 0.33], ud: [0.73, 0.33], du: [0.27, 0.72], dd: [0.73, 0.72] },
    2: { uu: [0.56, 0.2], ud: [0.36, 0.53], du: [0.78, 0.53], dd: [0.56, 0.86] },
    3: { uu: [0.56, 0.2], ud: [0.36, 0.53], du: [0.78, 0.53], dd: [0.56, 0.86] },
    4: { uu: [0.36, 0.2], ud: [0.36, 0.53], du: [0.8, 0.53], dd: [0.36, 0.86] },
    5: { uu: [0.36, 0.2], ud: [0.36, 0.53], du: [0.8, 0.53], dd: [0.36, 0.86] }
  };
  const KET = st => ({ uu: "|↑↑⟩", ud: st >= 3 ? "(|↑↓⟩ + |↓↑⟩)/√2" : "|↑↓⟩", du: st >= 3 ? "(|↑↓⟩ − |↓↑⟩)/√2" : "|↓↑⟩", dd: "|↓↓⟩" });
  const SUB = st => st === 1 ? { uu: "+½ + ½ = +1", ud: "+½ − ½ = 0", du: "−½ + ½ = 0", dd: "−½ − ½ = −1" }
    : st === 2 ? { uu: "m_s = +1", ud: "m_s = 0", du: "m_s = 0", dd: "m_s = −1" }
    : st === 3 ? { uu: "symmetric", ud: "symmetric", du: "antisymmetric", dd: "symmetric" }
    : { uu: "|1, +1⟩", ud: "|1, 0⟩", du: "|0, 0⟩", dd: "|1, −1⟩" };
  const STEP = {
    1: tr("1단계 · 전자 둘. 전자 하나는 up (m = +½) 아니면 down (m = −½)이다 → product state 2 × 2 = 4개. m_s는 더한다: m_s = m₁ + m₂ = +1, 0, 0, −1.",
          "Step 1 · Two electrons. Each is up (m = +½) or down (m = −½): 2 × 2 = 4 product states. The projections add: m_s = m₁ + m₂ = +1, 0, 0, −1."),
    2: tr("2단계 · m_s로 정렬. +1에 하나 (↑↑), 0에 둘 (↑↓, ↓↑), −1에 하나 (↓↓). m_s 값 셋은 spin 1을 닮았지만 m_s = 0에 상태가 하나 더 있다.",
          "Step 2 · Sort by m_s. One state at +1 (↑↑), two at 0 (↑↓, ↓↑), one at −1 (↓↓). Three values of m_s look like a spin 1, but m_s = 0 has one state too many."),
    3: tr("3단계 · 전자 1과 2를 맞바꾸기 (exchange). ↑↑와 ↓↓는 그대로다 (symmetric). ↑↓와 ↓↑는 서로 바뀌므로 섞는다: 합 (↑↓ + ↓↑)/√2는 symmetric, 차 (↑↓ − ↓↑)/√2는 antisymmetric (부호가 바뀐다).",
          "Step 3 · Swap electrons 1 and 2 (exchange). ↑↑ and ↓↓ stay the same (symmetric). ↑↓ and ↓↑ turn into each other, so mix them: the sum (↑↓ + ↓↑)/√2 is symmetric, the difference (↑↓ − ↓↑)/√2 is antisymmetric (it flips sign)."),
    4: tr("4단계 · multiplet 둘. symmetric 셋은 S = 1: 2S + 1 = 3개 m_s (+1, 0, −1), triplet이다. antisymmetric 하나는 S = 0, singlet이다. S² = S(S+1)로 확인: triplet은 모두 2 (m_s = 0도), singlet은 0. level 사다리의 위첨자: 3 = triplet (³E, ³A₂), 1 = singlet (¹A₁, ¹E).",
          "Step 4 · Two multiplets. The three symmetric states have S = 1: 2S + 1 = 3 values of m_s (+1, 0, −1), the triplet. The antisymmetric state alone has S = 0, the singlet. Check with S² = S(S+1): 2 for every triplet state (m_s = 0 too), 0 for the singlet. Superscripts in the level ladder: 3 = triplet (³E, ³A₂), 1 = singlet (¹A₁, ¹E)."),
    5: ""
  };
  const H = w => (w >= 600 ? 380 : 520);
  let raf = 0;
  const f = fig("cvSp", H, (ctx, w, h, c) => {
    const side = w >= 600, L = side ? { x: 0, y: 0, w: w * 0.6, h } : { x: 0, y: 0, w, h: 330 }, R = side ? { x: w * 0.6 + 16, y: 0, w: w * 0.4 - 16, h } : { x: 0, y: 344, w, h: h - 344 };
    const st = S.st, u = S.u, pv = S.prev, ease = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2;
    const top = L.y + 30, ph = L.h - 46;
    const at = (k, s) => [L.x + POS[s][k][0] * L.w, top + POS[s][k][1] * ph];
    /* 왼쪽: 상자 / left: the boxes */
    const boxA = st === 5 ? 1 - ease : pv === 5 ? ease : 1;
    if (boxA > 0.01) {
      ctx.save(); ctx.globalAlpha = boxA;
      const bw = Math.min(168, L.w * 0.4), bh = 40, show = st === 5 ? 4 : st;
      if (show >= 2) {
        const ax = L.x + 16; line(ctx, [[ax, top + 0.12 * ph], [ax, top + 0.94 * ph]], c.muted, 1.2);
        [["+1", 0.2], ["0", 0.53], ["−1", 0.86]].forEach(([s, y]) => { txt(ctx, s, ax + 6, top + y * ph + 4, { color: c.muted, size: 11, mono: true }); line(ctx, [[ax - 3, top + y * ph], [ax + 3, top + y * ph]], c.muted, 1.2); });
        txt(ctx, "m_s", ax - 6, top + 0.08 * ph, { color: c.muted, size: 11, mono: true });
      }
      ["uu", "ud", "du", "dd"].forEach(k => {
        const a = at(k, pv === 5 ? 4 : pv), b = at(k, show), x = a[0] + (b[0] - a[0]) * (st === 5 || pv === 5 ? 1 : ease), y = a[1] + (b[1] - a[1]) * (st === 5 || pv === 5 ? 1 : ease);
        const sym = show >= 3 && k !== "du", anti = show >= 3 && k === "du";
        const col_ = anti ? c.miss : sym ? c.sig : c.ink;
        ctx.fillStyle = anti ? "rgba(184,118,26,0.10)" : sym ? c.sigwash : c.wash; ctx.strokeStyle = col_; ctx.lineWidth = show >= 3 ? 1.8 : 1.2;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - bw / 2, y - bh / 2, bw, bh, 7) : ctx.rect(x - bw / 2, y - bh / 2, bw, bh); ctx.fill(); ctx.stroke();
        fitTxt(ctx, KET(show)[k], x, y - 2, bw - 10, { color: c.ink, size: 14, mono: true, w: "600", align: "center" });
        fitTxt(ctx, SUB(show)[k], x, y + 14, bw - 8, { color: anti ? c.miss : show >= 3 ? c.sig : c.muted, size: 10.5, align: "center" });
      });
      if (show === 1) fitTxt(ctx, tr("전자 1 ↑/↓ × 전자 2 ↑/↓ = 4", "electron 1 ↑/↓ × electron 2 ↑/↓ = 4"), L.x + 6, L.y + 16, L.w - 10, { color: c.ink, size: 12, w: "600" });
      if (show === 4) {
        const xt = at("uu", 4)[0], xs = at("du", 4)[0];
        fitTxt(ctx, tr("triplet: S = 1, 상태 3개", "triplet: S = 1, 3 states"), xt, L.y + 16, L.w * 0.42, { color: c.sig, size: 12.5, w: "700", align: "center" });
        fitTxt(ctx, tr("singlet: S = 0", "singlet: S = 0"), xs, at("du", 4)[1] - 30, L.w * 0.3, { color: c.miss, size: 12.5, w: "700", align: "center" });
        ctx.save(); ctx.strokeStyle = c.sig; ctx.lineWidth = 1.4; const yb = at("uu", 4)[1] - 24, ye = at("dd", 4)[1] + 24, xb = xt + Math.min(168, L.w * 0.4) / 2 + 8;
        ctx.beginPath(); ctx.moveTo(xb, yb); ctx.lineTo(xb + 6, yb); ctx.lineTo(xb + 6, ye); ctx.lineTo(xb, ye); ctx.stroke(); ctx.restore();
      }
      if (show === 2 || show === 3) txt(ctx, tr("m_s = 0에 상태 둘", "two states at m_s = 0"), L.x + L.w - 4, L.y + 16, { color: c.ink, size: 12, w: "600", align: "right" });
      ctx.restore();
    }
    /* 왼쪽: 5단계의 level / left: the levels of step 5 */
    const lvA = st === 5 ? ease : 0;
    if (lvA > 0.01) {
      ctx.save(); ctx.globalAlpha = lvA;
      const x0 = L.x + 40, x1 = L.x + L.w * 0.5, y0 = top + ph * 0.9, y1 = top + ph * 0.42, k = (ph * 0.26) / 84, sh = GM * S.B * k;
      fitTxt(ctx, tr("magnetic field B∥ 속의 ³A₂ (m_s = 0에서 측정한 frequency)", "³A₂ in a field B∥ (frequencies from m_s = 0)"), L.x + 6, L.y + 16, L.w - 10, { color: c.ink, size: 12, w: "600" });
      line(ctx, [[x0, y0], [x1, y0]], c.sig, 3.5);
      line(ctx, [[x0, y1 - sh], [x1, y1 - sh]], c.fa, 3.5); line(ctx, [[x0, y1 + sh], [x1, y1 + sh]], c.miss, 3.5);
      if (S.B < 0.05) line(ctx, [[x0, y1], [x1, y1]], c.ink, 3.5);
      /* 축 끊김 / axis break */
      ctx.save(); ctx.strokeStyle = c.muted; ctx.lineWidth = 1.2; const yb = (y0 + y1 + sh) / 2 + 6;
      ctx.beginPath(); ctx.moveTo(x0 - 18, yb + 4); ctx.lineTo(x0 - 6, yb - 2); ctx.moveTo(x0 - 18, yb + 10); ctx.lineTo(x0 - 6, yb + 4); ctx.stroke(); ctx.restore();
      txt(ctx, "D", x0 - 26, (y0 + y1) / 2 - 10, { color: c.muted, size: 11, mono: true });
      arrow(ctx, x0 + (x1 - x0) * 0.3, y0 - 3, x0 + (x1 - x0) * 0.3, y1 + sh + 4, c.vio, 1.8);
      arrow(ctx, x0 + (x1 - x0) * 0.6, y0 - 3, x0 + (x1 - x0) * 0.6, y1 - sh + 4, c.vio, 1.8);
      const fp = DT + GM * S.B, fm = DT - GM * S.B, lx = x1 + 8, mw = L.x + L.w - lx - 2;
      fitTxt(ctx, `m_s = +1: ${fp.toFixed(1)} MHz`, lx, y1 - sh + 4 - (S.B < 0.3 ? 8 : 0), mw, { color: c.fa, size: 11.5, mono: true });
      fitTxt(ctx, `m_s = −1: ${fm.toFixed(1)} MHz`, lx, y1 + sh + 4 + (S.B < 0.3 ? 8 : 0), mw, { color: c.miss, size: 11.5, mono: true });
      fitTxt(ctx, tr("m_s = 0 (기준)", "m_s = 0 (reference)"), lx, y0 + 4, mw, { color: c.sig, size: 11.5, mono: true });
      fitTxt(ctx, tr("보라 화살 = microwave 전이 둘", "violet arrows = the two microwave transitions"), L.x + 6, L.y + L.h - 4, L.w - 10, { color: c.muted, size: 10.5 });
      ctx.restore();
    }
    nvLadder(ctx, c, R, st === 5 ? 5 : st === 4 ? 4 : 0);
  });
  function animTo(v) {
    cancelAnimationFrame(raf); S.prev = S.st; S.st = v;
    if (REDUCED) { S.u = 1; upd(); return; }
    S.u = 0; const t0 = performance.now();
    const loop = t => { S.u = Math.min(1, (t - t0) / 700); paint(f); if (S.u < 1) raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop); upd(false);
  }
  function upd(repaint = true) {
    let s = STEP[S.st];
    if (S.st === 5) s = tr(`5단계 · NV 속에서. 바닥 triplet ³A₂가 sensor다: m_s = 0이 가장 낮고 ±1은 D = ${DT.toFixed(1)} MHz 위에 있다 (3절). B∥ = ${S.B.toFixed(2)} mT는 +1을 올리고 −1을 내린다, γB∥ = ${(GM * S.B).toFixed(1)} MHz씩: ${(DT + GM * S.B).toFixed(1)}와 ${(DT - GM * S.B).toFixed(1)} MHz. m_s = 0은 움직이지 않는다 (projection이 0). singlet |0,0⟩은 spin이 없어 microwave 선이 없다.`,
      `Step 5 · In the NV. The ground triplet ³A₂ is the sensor: m_s = 0 lowest, ±1 at D = ${DT.toFixed(1)} MHz above it (§3). B∥ = ${S.B.toFixed(2)} mT moves +1 up and −1 down by γB∥ = ${(GM * S.B).toFixed(1)} MHz: ${(DT + GM * S.B).toFixed(1)} and ${(DT - GM * S.B).toFixed(1)} MHz. m_s = 0 does not move (zero projection). The singlet |0,0⟩ has no spin, so it has no microwave line.`);
    $("rSp").textContent = s; if (repaint) paint(f);
  }
  bindSeg("gSpStep", v => animTo(+v));
  bindRange("iSpB", "oSpB", v => v.toFixed(2) + " mT", v => { S.B = v; upd(); });
  S.B = +$("iSpB").value; upd();
})();

/* ───────────── 3절: level과 전이 / §3 levels and transitions ───────────── */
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
    $("r2").textContent = `α = ${S.a}°, B = ${fmt(S.B, 2)} mT: f₋ = ${fmt(a, 1)}, f₊ = ${fmt(b, 1)} MHz, Δf = ${fmt(b - a, 1)} MHz · ${tr("선형 규칙", "linear rule")} 2γB cos α = ${fmt(2 * GM * S.B * Math.cos(rad(S.a)), 1)} MHz · ${tr("가운데", "midpoint")} ${fmt((a + b) / 2, 1)} MHz (D = 2870, E = 0)` + so2(); paint(f); }
  /* 2차 estimate (3절 예제): 축 방향 component가 충분하면 D ± γB∥ + 3(γB⊥)²/2D, 완전히 가로면 D + (γB)²/D, D + 2(γB)²/D
     second-order estimate (§3 example): with enough axial field D ± γB∥ + 3(γB⊥)²/2D; fully across, D + (γB)²/D and D + 2(γB)²/D */
  function so2() { const bz = GM * S.B * Math.cos(rad(S.a)), bp = GM * S.B * Math.sin(rad(S.a)), x = bp * bp / 2870;
    if (S.a >= 89.5) return `\n${tr("2차 estimate", "2nd-order estimate")}: D + (γB)²/D = ${fmt(2870 + x, 1)}, D + 2(γB)²/D = ${fmt(2870 + 2 * x, 1)} MHz`;
    if (bz > 3 * x) return `\n${tr("2차 estimate", "2nd-order estimate")}: D ± γB∥ + 3(γB⊥)²/2D = ${fmt(2870 - bz + 1.5 * x, 1)} / ${fmt(2870 + bz + 1.5 * x, 1)} MHz`;
    return `\n${tr("2차 estimate는 여기서 맞지 않는다 (γB∥가 (γB⊥)²/D보다 충분히 크지 않음)", "2nd-order estimate not valid here (γB∥ not much larger than (γB⊥)²/D)")}`; }
  bindRange("i2a", "o2a", v => v + "°", v => { S.a = v; upd(); });
  bindRange("i2b", "o2b", v => v.toFixed(2) + " mT", v => { S.B = v; upd(); });
  S.a = +$("i2a").value; S.B = +$("i2b").value; upd();
})();

/* ───────────── 5절: optical pumping, 한 주기씩 / §5 optical pumping, cycle by cycle ───────────── */
(function () {
  const ND = 24, NMAX = 16, TC = 1.7, R_MW = 0.5;   /* NV 점 수, 최대 주기, 한 주기 초, microwave 섞임 / dots, max cycles, seconds per cycle, microwave mixing */
  const S = { q: 0.3, p: 0.03, mw: false, n: 0, t: 0, busy: false, dots: [], rng: makeRng(5151), pop: [1 / 3, 1 / 3, 1 / 3], hist: [], last: null };
  /* toy model 한 주기 (tools/ch13_theory_numbers.py의 pump와 같다) / one toy-model cycle (same as pump in tools/ch13_theory_numbers.py) */
  function cycleModel(P, q, p, mw) {
    let [P0, Pm, Pp] = P;
    if (mw) { const x = R_MW * (P0 - Pm) / 2; P0 -= x; Pm += x; }
    const PL = P0 + (1 - q) * (Pm + Pp);
    return { P: [P0 * (1 - p) + q * (Pm + Pp), Pm * (1 - q) + p * P0 / 2, Pp * (1 - q) + p * P0 / 2], PL };
  }
  function steady(q, p, mw) { let P = [1 / 3, 1 / 3, 1 / 3], PL = 0; for (let i = 0; i < 600; i++) { const r = cycleModel(P, q, p, mw); P = r.P; PL = r.PL; } return { P, PL }; }
  function reset() {
    S.dots = Array.from({ length: ND }, (_, i) => ({ m: [0, -1, 1][i % 3], plan: null }));
    S.n = 0; S.t = 0; S.busy = false; S.pop = [1 / 3, 1 / 3, 1 / 3]; S.hist = [{ n: 0, P0: 1 / 3, P0s: 1 / 3, PL: NaN, PLs: NaN, mw: false }]; S.last = null; S.rng = makeRng(newSeed());
  }
  /* 주기의 계획: microwave 뒤집기, 빨간 길 또는 우회로, 끝 상태 / plan a cycle: microwave flip, red path or detour, final state */
  function plan() {
    const R = S.rng;
    S.dots.forEach(d => {
      let m1 = d.m, flip = false;
      if (S.mw && (m1 === 0 || m1 === -1) && R.u() < R_MW / 2) { m1 = m1 === 0 ? -1 : 0; flip = true; }
      let m2 = m1, red = true, isc = false;
      if (m1 === 0) { if (R.u() < S.p) m2 = R.u() < 0.5 ? -1 : 1; }
      else if (R.u() < S.q) { isc = true; red = false; m2 = 0; }
      d.plan = { m0: d.m, m1, m2, flip, red, isc };
    });
    S.cyc = { q: S.q, p: S.p, mw: S.mw };
  }
  function finish() {
    S.dots.forEach(d => { d.m = d.plan.m2; });
    const r = cycleModel(S.pop, S.cyc.q, S.cyc.p, S.cyc.mw); S.pop = r.P; S.n++;
    const nRed = S.dots.filter(d => d.plan.red).length, n0 = S.dots.filter(d => d.m === 0).length;
    S.last = { red: nRed, zero: n0 };
    S.hist.push({ n: S.n, P0: S.pop[0], P0s: n0 / ND, PL: r.PL, PLs: nRed / ND, mw: S.cyc.mw });
    S.dots.forEach(d => { d.plan = null; });
  }
  /* 시간 dt만큼 진행; 주기가 끝나면 true / advance by dt; true when a cycle ends */
  function advance(dt) {
    if (S.n >= NMAX) return false;
    if (!S.dots[0].plan) { plan(); S.t = 0; }
    S.t += REDUCED ? 1 : dt / TC;
    if (S.t >= 1) { finish(); S.t = 0; upd(false); return true; }
    return false;
  }
  const H = w => (w >= 640 ? 360 : 640);
  const f = fig("cvPu", H, (ctx, w, h, c) => {
    const side = w >= 640, A = side ? { x: 0, y: 0, w: w * 0.55, h } : { x: 0, y: 0, w, h: 330 }, B = side ? { x: w * 0.55 + 18, y: 0, w: w * 0.45 - 18, h } : { x: 0, y: 344, w, h: h - 344 };
    /* (가) level 그림과 점 / (a) level diagram and dots */
    const tx0 = A.x + 40, tx1 = A.x + A.w * 0.6, sx0 = A.x + A.w * 0.72, sx1 = A.x + A.w - 12;
    const yE1 = A.y + 40, yE0 = yE1 + 16, yA = A.y + A.h * 0.38, yS = A.y + A.h * 0.56, yG1 = A.y + A.h - 70, yG0 = yG1 + 22;
    const gy = m => (m === 0 ? yG0 : yG1), ey = m => (m === 0 ? yE0 : yE1);
    [[yE1, "±1"], [yE0, "0"], [yG1, "±1"], [yG0, "0"]].forEach(([y, s]) => { line(ctx, [[tx0, y], [tx1, y]], c.ink, 2); txt(ctx, s, tx0 - 6, y + 4, { color: c.muted, size: 10.5, mono: true, align: "right" }); });
    line(ctx, [[sx0, yA], [sx1, yA]], c.ink, 2); line(ctx, [[sx0, yS], [sx1, yS]], c.ink, 2);
    txt(ctx, "³E", tx1 + 4, (yE1 + yE0) / 2 + 5, { color: c.ink, size: 13, w: "700" }); txt(ctx, "³A₂", tx1 + 4, (yG1 + yG0) / 2 + 5, { color: c.ink, size: 13, w: "700" });
    txt(ctx, "¹A₁", sx1, yA - 6, { color: c.ink, size: 12.5, w: "700", align: "right" }); txt(ctx, "¹E", sx1, yS + 16, { color: c.ink, size: 12.5, w: "700", align: "right" });
    txt(ctx, "m_s", A.x + 4, A.y + 14, { color: c.muted, size: 10.5, mono: true });
    ctx.save(); ctx.setLineDash([3, 3]); line(ctx, [[(sx0 + sx1) / 2, yA + 3], [(sx0 + sx1) / 2, yS - 3]], c.muted, 1.4); ctx.restore();
    txt(ctx, "1042 nm", (sx0 + sx1) / 2 - 4, (yA + yS) / 2 + 4, { color: c.muted, size: 10, mono: true, align: "right" });
    const t = S.t, xs = i => tx0 + (i + 0.5) / ND * (tx1 - tx0), xi = i => sx0 + 6 + (i % 12) / 12 * (sx1 - sx0 - 12);
    const lerp = (a, b, u) => a + (b - a) * Math.max(0, Math.min(1, u));
    S.dots.forEach((d, i) => {
      const pl = d.plan, x0 = xs(i);
      let x = x0, y = gy(d.m), m = d.m, tone = null;
      if (pl && t > 0) {
        if (t < 0.12) { y = pl.flip ? lerp(gy(pl.m0), gy(pl.m1), t / 0.12) : gy(pl.m0); m = pl.flip && t > 0.06 ? pl.m1 : pl.m0; if (pl.flip) tone = c.vio; }
        else if (t < 0.4) { m = pl.m1; y = lerp(gy(pl.m1), ey(pl.m1), (t - 0.12) / 0.28); tone = "#3aa055"; }
        else if (pl.red) { m = t < 0.62 ? pl.m1 : pl.m2; y = lerp(ey(pl.m1), gy(pl.m2), (t - 0.4) / 0.22); tone = t < 0.62 ? c.fa : null; }
        else if (t < 0.55) { m = pl.m1; x = lerp(x0, xi(i), (t - 0.4) / 0.15); y = lerp(ey(pl.m1), yA, (t - 0.4) / 0.15); tone = c.muted; }
        else if (t < 0.68) { m = pl.m1; x = xi(i); y = lerp(yA, yS, (t - 0.55) / 0.13); tone = c.muted; }
        else { m = t < 0.95 ? pl.m1 : 0; x = lerp(xi(i), x0, (t - 0.68) / 0.27); y = lerp(yS, gy(0), (t - 0.68) / 0.27); tone = c.muted; }
      }
      if (tone) { ctx.save(); ctx.globalAlpha = 0.5; line(ctx, [[x, y], [x, y + (tone === "#3aa055" ? 9 : -9)]], tone, 2); ctx.restore(); }
      const col_ = m === 0 ? c.sig : c.miss;
      ctx.beginPath(); ctx.arc(x, y - 5, 3.6, 0, 2 * Math.PI);
      if (m === -1) { ctx.fillStyle = c.bg; ctx.fill(); ctx.strokeStyle = col_; ctx.lineWidth = 1.6; ctx.stroke(); } else { ctx.fillStyle = col_; ctx.fill(); }
      if (pl && pl.red && t >= 0.4 && t < 0.55) { ctx.save(); ctx.strokeStyle = c.fa; ctx.lineWidth = 1.4; ctx.beginPath(); for (let k = 0; k <= 10; k++) { const xx = x + 5 + k * 1.4, yy = y - 5 + 2.2 * Math.sin(k * 1.6); k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); ctx.restore(); }
    });
    const lg = tr("파랑 = m_s 0, 주황 = ±1 (속 빈 것 −1) · 초록 위 = 520 nm, 빨강 아래 = 637–800 nm, 회색 = singlet을 거치는 ISC 경로, 보라 = microwave",
      "blue = m_s 0, orange = ±1 (hollow = −1) · green up = 520 nm, red down = 637–800 nm, grey = singlet detour, violet = microwaves");
    wrapTxt(ctx, lg, A.x + 4, yG0 + 18, A.w - 8, 13, { color: c.muted, size: 10.5 });
    /* (나) 주기에 따른 P0와 빨간 빛 / (b) P0 and red light versus cycle */
    const box = { l: B.x + 40, t: B.y + 62, w: B.w - 52, h: B.h - 104 };
    const { X, Y } = axes(ctx, c, box, [0, NMAX], [0, 1.05], { xt: [0, 4, 8, 12, 16].map(v => [v, String(v)]), yt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), xlabel: tr("초록 빛 주기 n", "green cycle n"), ylabel: tr("NV의 비율", "fraction of NVs") });
    S.hist.forEach((hh, k) => { if (k && hh.mw) { ctx.save(); ctx.fillStyle = c.vio; ctx.globalAlpha = 0.1; ctx.fillRect(X(hh.n - 1), box.t, X(hh.n) - X(hh.n - 1), box.h); ctx.restore(); } });
    if (S.q + S.p > 0) { const ss = steady(S.q, S.p, S.mw).P[0]; line(ctx, [[box.l, Y(ss)], [box.l + box.w, Y(ss)]], c.sig, 1, [4, 4]); txt(ctx, S.mw ? tr("microwave 켠 limit", "limit, microwaves on") : "q/(q + p)", box.l + box.w - 2, Y(ss) - 5, { color: c.sig, size: 10.5, align: "right" }); }
    line(ctx, [[box.l, Y(1 / 3)], [box.l + box.w, Y(1 / 3)]], c.muted, 1, [2, 4]); txt(ctx, "1/3", box.l + 4, Y(1 / 3) + 13, { color: c.muted, size: 10.5, mono: true });
    line(ctx, S.hist.map(hh => [X(hh.n), Y(hh.P0)]), c.sig, 2.2);
    const pr = S.hist.filter(hh => isFinite(hh.PL)); if (pr.length) line(ctx, pr.map(hh => [X(hh.n), Y(hh.PL)]), c.fa, 2.2);
    S.hist.forEach(hh => { dot(ctx, X(hh.n), Y(hh.P0s), 3.6, null, c.sig); if (isFinite(hh.PLs)) dot(ctx, X(hh.n), Y(hh.PLs), 3.6, null, c.fa); });
    wrapTxt(ctx, tr("파랑 = m_s 0의 비율 P₀, 빨강 = 주기당 빨간 photon (선 = model, 원 = 점 24개)", "blue = P₀ (fraction in m_s 0), red = red photons per NV per cycle (line = model, circles = the 24 dots)"), B.x + 4, B.y + 12, B.w - 8, 13, { color: c.muted, size: 10.5 });
  });
  const pl = playLoop(f, $("bPuPlay"), dt => { advance(dt); return S.n < NMAX; }, [tr("▶ 주기 돌리기", "▶ Run cycles"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  let raf1 = 0;
  $("bPuStep").addEventListener("click", () => {
    if (pl.on || S.n >= NMAX) return;
    if (REDUCED) { advance(1); paint(f); return; }
    cancelAnimationFrame(raf1); let last = performance.now();
    const loop = tt => { const dt = Math.min(0.05, (tt - last) / 1000); last = tt; const done = advance(dt); paint(f); if (!done && S.n < NMAX) raf1 = requestAnimationFrame(loop); };
    raf1 = requestAnimationFrame(loop);
  });
  $("bPuReset").addEventListener("click", () => { pl.stop(); cancelAnimationFrame(raf1); reset(); upd(); });
  $("bPuMw").addEventListener("click", () => { S.mw = !S.mw; setPressed($("bPuMw"), S.mw); upd(); });
  function upd(repaint = true) {
    const hh = S.hist[S.hist.length - 1], st = steady(S.q, S.p, false), sm = steady(S.q, S.p, true), lim = S.q + S.p > 0 ? (S.q / (S.q + S.p)).toFixed(3) : "–";
    let s = tr(`주기 n = ${S.n}: model P₀ = ${hh.P0.toFixed(3)} (처음 0.333, limit q/(q + p) = ${lim}) · m_s 0의 점 ${S.dots.filter(d => d.m === 0).length}/${ND}`,
      `cycle n = ${S.n}: model P₀ = ${hh.P0.toFixed(3)} (start 0.333, limit q/(q + p) = ${lim}) · dots in m_s 0: ${S.dots.filter(d => d.m === 0).length}/${ND}`);
    if (S.last) s += tr(` · 지난 주기의 빨간 photon ${S.last.red}/${ND} (model ${hh.PL.toFixed(3)} per NV)`, ` · red photons last cycle ${S.last.red}/${ND} (model ${hh.PL.toFixed(3)} per NV)`);
    s += "\n" + tr(`limit에서 주기당 빨간 빛: microwave 끔 ${st.PL.toFixed(3)}, 켬 ${sm.PL.toFixed(3)} → 이 toy model의 dip ${(100 * (1 - sm.PL / st.PL)).toFixed(1)}% (실제 ensemble은 몇 %)`,
      `steady red per cycle: microwaves off ${st.PL.toFixed(3)}, on ${sm.PL.toFixed(3)} → dip in this toy ${(100 * (1 - sm.PL / st.PL)).toFixed(1)}% (real ensembles: a few %)`);
    if (S.q === 0) s += "\n" + tr("q = 0: ISC 경로가 없으니 모든 m_s가 똑같이 빛나고 아무것도 m_s 0으로 모이지 않는다.", "q = 0: no detour, so every m_s glows the same and nothing is pumped into m_s 0.");
    if (S.n >= NMAX) s += "\n" + tr(`${NMAX}주기를 다 보였다: "처음부터 (thermal)"을 누르라.`, `${NMAX} cycles shown: press "Start again (thermal)".`);
    $("rPu").textContent = s; if (repaint) paint(f);
  }
  bindRange("iPuQ", "oPuQ", v => v.toFixed(2), v => { S.q = v; upd(); });
  bindRange("iPuP", "oPuP", v => v.toFixed(3), v => { S.p = v; upd(); });
  S.q = +$("iPuQ").value; S.p = +$("iPuP").value; reset(); upd();
})();

/* ───────────── 13절: 커서로 Δf 측정하기 (REAL DATA, 실험 절) / §13: measure Δf with cursors (REAL DATA, lab section) ───────────── */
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

/* ───────────── 7절: 네 방향 / §7 four orientations ───────────── */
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
    { const p = P[1], box = { l: p.x + 46, t: p.y + 24, w: p.w - 56, h: p.h - 64 }, L = nvLines(S.B, S.th, S.ph, DT, 0);
      const { X, Y } = axes(ctx, c, box, [2700, 3040], [0, 1.1], { xt: [2700, 2750, 2800, 2850, 2900, 2950, 3000].map(v => [v, v + ""]), yt: [], xlabel: tr("microwave frequency (MHz)", "microwave frequency (MHz)"), ylabel: tr("dip 깊이 (model)", "dip depth (model)") });
      const m = []; for (let i = 0; i <= 680; i++) { const x = 2700 + i / 2; m.push([X(x), Y(0.25 * L.reduce((s, [a, b]) => s + lor(x - a, 6) + lor(x - b, 6), 0))]); }
      L.forEach(([a, b], i) => [a, b].forEach(v => line(ctx, [[X(v), Y(0)], [X(v), Y(0.95 - 0.08 * i)]], col[i], 2)));
      line(ctx, m, c.ink, 1.6); txt(ctx, tr("막대 = NV 방향별 선, 검정 = 합 (w = 6 MHz)", "bars = lines per orientation, black = sum (w = 6 MHz)"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
  });
  function upd() { const b = bvec(S.th, S.ph), L = nvLines(S.B, S.th, S.ph, DT, 0);
    $("r5").textContent = NAX.map((n, i) => `NV${i + 1}: cos = ${dot3(b, n).toFixed(3)} (${fmt(deg(Math.acos(Math.min(1, Math.abs(dot3(b, n))))), 1)}°) → ${fmt(L[i][0], 1)} / ${fmt(L[i][1], 1)}`).join("\n"); paint(f); }
  const sb = bindRange("i5b", "o5b", v => v.toFixed(2) + " mT", v => { S.B = v; upd(); }), st = bindRange("i5t", "o5t", v => v + "°", v => { S.th = v; upd(); }), sp = bindRange("i5p", "o5p", v => v + "°", v => { S.ph = v; upd(); });
  bindSeg("g5", v => { [S.th, S.ph] = PRE[v]; st.value = S.th; sp.value = S.ph; $("o5t").textContent = S.th + "°"; $("o5p").textContent = S.ph + "°"; upd(); });
  S.B = +sb.value; S.th = +st.value; S.ph = +sp.value; upd();
})();

/* ───────────── 8절: 구동 각 model (이론, 예시 값) / §8 drive-angle model (theory, EXAMPLE VALUES) ───────────── */
(function () {
  const S = { st: 1, tm: 0 }, S0 = 2, C0 = 0.02, W0 = 4, B0 = 1, ET = 3, EQ = C0 / 4;   /* 예시 값: 선 하나 2%, 폭 4 MHz, NV1 방향 1 mT, E = 3 MHz / EXAMPLE VALUES */
  function drive(tm) {
    const b = bvec(tm, 0), sb = NAX.map(n => Math.sqrt(Math.max(0, 1 - dot3(b, n) ** 2)));
    const sh = sb.map(v => S0 * v * v / (1 + S0 * v * v)), tot = sh.reduce((a, v) => a + v, 0) || 1;
    return { sb, a: sh.map(v => v / tot * C0) };
  }
  const cfg = () => (S.st === 1 ? { B: 0, a: [EQ, EQ, EQ, EQ] } : S.st === 2 ? { B: B0, a: [EQ, EQ, EQ, EQ] } : { B: B0, a: drive(S.tm).a });
  const f = fig("cvDr", w => (w >= 640 ? 330 : 580), (ctx, w, h, c) => {
    const side = w >= 640, Lp = side ? { x: 0, y: 0, w: Math.min(300, w * 0.38), h } : { x: 0, y: 0, w, h: 250 };
    const Rp = side ? { x: Lp.w + 18, y: 0, w: w - Lp.w - 18, h } : { x: 0, y: 262, w, h: h - 262 };
    const col = NVCOL(c), C = cfg(), st = S.st;
    /* (가) NV 네 축, B (NV1 방향), B_mw / (a) four NV axes, B along NV1, B_mw */
    const vh = Lp.h * 0.6, cx = Lp.x + Lp.w / 2, cy = Lp.y + vh / 2 + 10, Rr = Math.min(Lp.w * 0.34, vh * 0.36), az = rad(60), el = rad(18);
    const pr = v => { const X = v[0] * Math.cos(az) - v[1] * Math.sin(az), Yp = v[0] * Math.sin(az) + v[1] * Math.cos(az); return [cx + Rr * X, cy - Rr * (v[2] * Math.cos(el) - Yp * Math.sin(el))]; };
    ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, Rr, 0, 2 * Math.PI); ctx.stroke();
    NAX.forEach((n, i) => { const [x, y] = pr(n), [x2, y2] = pr(n.map(v => -v)); line(ctx, [[x2, y2], [x, y]], col[i], 2.2); txt(ctx, "NV" + (i + 1), x + 4, y - 4, { color: col[i], size: 11, w: "700" }); });
    if (C.B > 0) { const [bx, by] = pr(bvec(0, 0)); arrow(ctx, cx, cy, cx + (bx - cx) * 1.2, cy + (by - cy) * 1.2, c.ink, 2.4); txt(ctx, "B", cx + (bx - cx) * 1.3 + 6, cy + (by - cy) * 1.3 + 4, { color: c.ink, size: 13, w: "700" }); }
    if (st === 3) { const [mx, my] = pr(bvec(S.tm, 0)); arrow(ctx, cx, cy, cx + (mx - cx) * 0.85, cy + (my - cy) * 0.85, c.vio, 2.4); txt(ctx, "B_mw", cx + (mx - cx) * 0.85 + 6, cy + (my - cy) * 0.85 + 12, { color: c.vio, size: 11.5, w: "700" }); }
    txt(ctx, tr("MODEL · B는 NV1 방향", "MODEL · B along NV1"), Lp.x + 4, Lp.y + 13, { color: c.muted, size: 10.5 });
    /* 방향마다 깊이 막대 / one depth bar per orientation */
    const by0 = Lp.y + Lp.h - 22, bh = Lp.h - vh - 46, top = 0.8, bx0 = Lp.x + 30, bw = (Lp.w - 40) / 4;
    line(ctx, [[bx0 - 4, by0], [Lp.x + Lp.w - 6, by0]], c.muted, 1);
    const ye = by0 - EQ * 100 / top * bh; line(ctx, [[bx0 - 4, ye], [Lp.x + Lp.w - 6, ye]], c.muted, 1, [3, 3]);
    txt(ctx, tr("같을 때", "equal"), Lp.x + 2, ye + 12, { color: c.muted, size: 9.5 });
    C.a.forEach((v, i) => { const hh = Math.min(1, v * 100 / top) * bh, x = bx0 + i * bw + bw * 0.2;
      ctx.fillStyle = col[i]; ctx.globalAlpha = 0.75; ctx.fillRect(x, by0 - hh, bw * 0.6, hh); ctx.globalAlpha = 1;
      txt(ctx, (100 * v).toFixed(2), x + bw * 0.3, by0 - hh - 3, { color: c.ink, size: 10, mono: true, align: "center" });
      txt(ctx, "NV" + (i + 1), x + bw * 0.3, by0 + 13, { color: col[i], size: 10, w: "700", align: "center" }); });
    txt(ctx, tr("깊이 (%, model)", "depth (%, model)"), Lp.x + 4, by0 - bh - 6, { color: c.muted, size: 10.5 });
    /* (나) model spectrum / (b) model spectrum */
    const L = nvLines(C.B, 0, 0, DT, ET), x0 = 2830, x1 = 2910;
    const model = x => 1 - C.a.reduce((s, a, i) => s + a * (lor(x - L[i][0], W0) + lor(x - L[i][1], W0)), 0);
    let ymin = 1; for (let i = 0; i <= 400; i++) ymin = Math.min(ymin, model(x0 + (x1 - x0) * i / 400));
    const box = { l: Rp.x + 50, t: Rp.y + 40, w: Rp.w - 62, h: Rp.h - 80 };
    const { X, Y } = axes(ctx, c, box, [x0, x1], [Math.min(0.97, ymin - 0.002), 1.004], { xt: niceTicks(x0, x1, 5, v => v.toFixed(0)), yt: niceTicks(Math.min(0.97, ymin - 0.002), 1.004, 4, v => v.toFixed(3)), xlabel: tr("microwave frequency (MHz)", "microwave frequency (MHz)"), ylabel: tr("빨간 빛 (기준선 = 1)", "red PL (baseline = 1)") });
    const m = []; for (let i = 0; i <= 400; i++) { const x = x0 + (x1 - x0) * i / 400; m.push([X(x), Y(model(x))]); } line(ctx, m, c.fa, 2.2);
    L.forEach(([a, b], i) => [a, b].forEach(v => { if (v >= x0 && v <= x1) line(ctx, [[X(v), Y(1.004)], [X(v), Y(1.004) + 11]], col[i], 3); }));
    wrapTxt(ctx, tr(`MODEL, 예시 값: D = ${DT}, E = ${ET} MHz, w = ${W0} MHz${C.B ? ", NV1 방향 1 mT" : ", magnetic field 0"}`, `MODEL, EXAMPLE VALUES: D = ${DT}, E = ${ET} MHz, w = ${W0} MHz${C.B ? ", 1 mT along NV1" : ", zero field"}`), Rp.x + 4, Rp.y + 12, Rp.w - 8, 13, { color: c.muted, size: 10.5 });
    if (st >= 2) { const r = (C.a[1] + C.a[2] + C.a[3]) / C.a[0];
      txt(ctx, tr(`안쪽/바깥 = ${isFinite(r) && r < 1e3 ? r.toFixed(1) : "∞"}`, `inner/outer = ${isFinite(r) && r < 1e3 ? r.toFixed(1) : "∞"}`), box.l + box.w - 4, box.t + box.h - 8, { color: c.ink, size: 12, mono: true, w: "600", align: "right" }); }
  });
  function upd() {
    const C = cfg(), d = drive(S.tm), pc = v => (100 * v).toFixed(2), r = (C.a[1] + C.a[2] + C.a[3]) / C.a[0], rs = isFinite(r) && r < 1e3 ? r.toFixed(2) : "∞";
    const T = {
      1: tr(`1단계 · magnetic field 0. 네 방향 모두 D ± E = ${DT - ET}, ${DT + ET} MHz에서 흡수하므로 dip 둘이 저마다 넷을 다 담는다: 선 하나 ${pc(C0)}%, 넷이 같다면 방향 하나 ${pc(EQ)}%.`,
            `Step 1 · Zero field. All four orientations absorb at D ± E = ${DT - ET} and ${DT + ET} MHz, so each of the two dips holds all four: ${pc(C0)}% per line, ${pc(EQ)}% per orientation if equal.`),
      2: tr(`2단계 · NV1 방향 1 mT, 같은 깊이. NV1이 바깥 짝, NV2–4가 안쪽 짝을 만든다. 저마다 ${pc(EQ)}%이면 안쪽 dip은 바깥의 3배 (${pc(3 * EQ)}% 대 ${pc(EQ)}%).`,
            `Step 2 · 1 mT along NV1, equal depths. NV1 makes the outer pair, NV2–4 share the inner one. With ${pc(EQ)}% each the inner dip is 3 × the outer (${pc(3 * EQ)}% vs ${pc(EQ)}%).`),
      3: tr(`3단계 · 구동 각. B_mw가 NV1에서 NV2 쪽으로 ${S.tm}° 기울면 sin β = ${d.sb.map(v => v.toFixed(3)).join(", ")} → 깊이 ${d.a.map(pc).join(", ")}% (s₀ = ${S0}, 합은 ${pc(C0)}%로 둠) → 안쪽/바깥 = ${rs}. 0°: NV1이 구동되지 않아 바깥 짝이 사라진다. 109.5°: B_mw가 NV2 방향이라 비는 2.`,
            `Step 3 · Drive angle. B_mw tilted ${S.tm}° from NV1 toward NV2: sin β = ${d.sb.map(v => v.toFixed(3)).join(", ")} → depths ${d.a.map(pc).join(", ")}% (s₀ = ${S0}, total kept at ${pc(C0)}%) → inner/outer = ${rs}. At 0° NV1 is not driven and the outer pair vanishes; at 109.5° B_mw lies along NV2 and the ratio is 2.`)
    };
    $("rDr").textContent = T[S.st]; paint(f);
  }
  bindSeg("gDrStep", v => { S.st = +v; upd(); });
  bindRange("iDrT", "oDrT", v => v + "°", v => { S.tm = v; upd(); });
  S.tm = +$("iDrT").value; upd();
})();

/* ───────────── 10절: coil의 magnetic field와 그것이 주는 dip (MODEL, 예시 값) / §10 a coil's field and the dips it gives (MODEL, EXAMPLE VALUES) ───────────── */
(function () {
  const S = { I: 0.5, r: 0 }, mu0 = 4e-7 * Math.PI, NT = 100, AC = 10, LC = 20;   /* 예시 coil: 100회, 반지름 10 mm, 길이 20 mm (tools/ch13_theory_numbers.py) / example coil */
  const nT = NT / (LC * 1e-3);                                                       /* m당 감은 수 / turns per metre */
  const Bat = (r, I) => { const l = LC / 2; return mu0 * nT * I / 2 * ((r + l) / Math.hypot(r + l, AC) - (r - l) / Math.hypot(r - l, AC)) * 1e3; };   /* mT, r in mm */
  const Binf = I => mu0 * nT * I * 1e3;                                              /* 긴 coil μ0 n I (mT) / long coil */
  const f = fig("cv7", w => (stacked(w, 240, 2, 24) ? 600 : 310), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 240), col = NVCOL(c);
    /* (가) 축 위의 B(z) / (a) B(z) on the axis */
    { const p = P[0], box = { l: p.x + 46, t: p.y + 30, w: p.w - 58, h: p.h - 72 };
      const { X, Y } = axes(ctx, c, box, [-40, 40], [0, 7], { xt: [-40, -20, -10, 0, 10, 20, 40].map(v => [v, v + ""]), yt: [0, 1, 2, 3, 4, 5, 6, 7].map(v => [v, v + ""]), xlabel: tr("coil 축 위 위치 z (mm)", "position on the coil axis z (mm)"), ylabel: "B (mT)" });
      ctx.save(); ctx.fillStyle = c.sigwash; ctx.fillRect(X(-LC / 2), box.t, X(LC / 2) - X(-LC / 2), box.h); ctx.restore();
      txt(ctx, tr("coil (2l = 20 mm, a = 10 mm)", "coil (2l = 20 mm, a = 10 mm)"), X(0), box.t + box.h - 6, { color: c.sig, size: 10, align: "center" });
      const yi = Binf(S.I); if (yi <= 7) { line(ctx, [[box.l, Y(yi)], [box.l + box.w, Y(yi)]], c.muted, 1.2, [5, 4]); txt(ctx, tr(`긴 coil μ₀nI = ${yi.toFixed(2)} mT`, `long coil μ₀nI = ${yi.toFixed(2)} mT`), box.l + box.w - 4, Y(yi) - 5, { color: c.muted, size: 10, align: "right" }); }
      const m = []; for (let i = 0; i <= 320; i++) { const z = -40 + i / 4; m.push([X(z), Y(Bat(z, S.I))]); } line(ctx, m, c.sig, 2.4);
      line(ctx, [[X(S.r), box.t], [X(S.r), box.t + box.h]], c.vio, 1.2, [4, 3]); dot(ctx, X(S.r), Y(Bat(S.r, S.I)), 6, c.fa, c.ink);
      txt(ctx, tr(`diamond: ${Bat(S.r, S.I).toFixed(2)} mT`, `diamond: ${Bat(S.r, S.I).toFixed(2)} mT`), Math.min(X(S.r) + 8, box.l + box.w - 90), box.t + 12, { color: c.vio, size: 10.5, w: "600" }); }
    /* (나) 전류에 따른 dip 위치 (NV1 방향 magnetic field) / (b) dip positions versus current (field along NV1) */
    { const p = P[1], box = { l: p.x + 50, t: p.y + 30, w: p.w - 60, h: p.h - 72 };
      const { X, Y } = axes(ctx, c, box, [0, 1], [2700, 3040], { xt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v + ""]), yt: [2700, 2800, 2870, 2950, 3040].map(v => [v, v + ""]), xlabel: tr("coil 전류 I (A)", "coil current I (A)"), ylabel: tr("dip frequency (MHz)", "dip frequency (MHz)") });
      const o = [[], []], n = [[], []];
      for (let i = 0; i <= 100; i++) { const I = i / 100, B = Bat(S.r, I), a = nvPair(B, 1, DT, 0), b = nvPair(B, 1 / 3, DT, 0); o[0].push([X(I), Y(a[0])]); o[1].push([X(I), Y(a[1])]); n[0].push([X(I), Y(b[0])]); n[1].push([X(I), Y(b[1])]); }
      o.forEach(q => line(ctx, q, col[0], 2.4)); n.forEach(q => line(ctx, q, col[1], 2.4));
      const B = Bat(S.r, S.I), a = nvPair(B, 1, DT, 0), b = nvPair(B, 1 / 3, DT, 0);
      line(ctx, [[X(S.I), box.t], [X(S.I), box.t + box.h]], c.vio, 1.2, [4, 3]);
      [...a].forEach(v => dot(ctx, X(S.I), Y(v), 5, col[0], c.ink)); [...b].forEach(v => dot(ctx, X(S.I), Y(v), 5, col[1], c.ink));
      txt(ctx, tr("바깥 짝 (NV1)", "outer pair (NV1)"), box.l + 6, box.t + 12, { color: col[0], size: 10.5, w: "600" });
      txt(ctx, tr("안쪽 짝 (NV2–4)", "inner pair (NV2–4)"), box.l + 6, box.t + 26, { color: col[1], size: 10.5, w: "600" }); }
  });
  function upd() { const B = Bat(S.r, S.I), a = nvPair(B, 1, DT, 0), b = nvPair(B, 1 / 3, DT, 0);
    $("r7").textContent = `I = ${S.I.toFixed(2)} A, r = ${S.r} mm: B = ${B.toFixed(3)} mT (${tr("긴 coil", "long coil")} μ₀nI = ${Binf(S.I).toFixed(3)} mT)` +
      `\n${tr("바깥 짝", "outer pair")} ${fmt(a[0])} / ${fmt(a[1])} MHz (Δf = ${fmt(a[1] - a[0])} MHz) · ${tr("안쪽 짝", "inner pair")} ${fmt(b[0])} / ${fmt(b[1])} MHz (Δf = ${fmt(b[1] - b[0])} MHz) · Δf/2γ = ${((a[1] - a[0]) / (2 * GM)).toFixed(3)} mT`; paint(f); }
  bindRange("i7i", "o7i", v => v.toFixed(2) + " A", v => { S.I = v; upd(); });
  bindRange("i7r", "o7r", v => v + " mm", v => { S.r = v; upd(); });
  S.I = +$("i7i").value; S.r = +$("i7r").value; upd();
})();

/* ───────────── 9절: hyperfine과 감도 (MODEL, 예시 값) / §9 hyperfine and sensitivity (MODEL, EXAMPLE VALUES) ───────────── */
(function () {
  const S = { w: 4 }, HF = 2.16, SIG = 0.001, CC = 0.02;   /* 예시 값: noise σ = 0.1%, 깊이 C = 2% / EXAMPLE VALUES: noise σ = 0.1%, depth C = 2% */
  const f = fig("cv8", w => (w >= 640 ? 280 : 300), (ctx, w, h, c) => {
    const box = { l: 44, t: 24, w: w - 60, h: h - 64 };
    const { X, Y } = axes(ctx, c, box, [-10, 10], [0, 1.05], { xt: [-10, -5, -2.16, 0, 2.16, 5, 10].map(v => [v, v === 2.16 || v === -2.16 ? (v > 0 ? "+2.16" : "−2.16") : v + ""]), yt: [], xlabel: tr("선 중심에서 떨어진 frequency (MHz)", "offset from the line centre (MHz)"), ylabel: tr("dip (모형)", "dip (model)") });
    const s = []; let mx = 0; for (let i = 0; i <= 400; i++) { const x = -10 + i / 20, v = [-HF, 0, HF].reduce((t, c0) => t + lor(x - c0, S.w), 0); mx = Math.max(mx, v); s.push([x, v]); }
    [-HF, 0, HF].forEach(c0 => { const q = []; for (let i = 0; i <= 400; i++) { const x = -10 + i / 20; q.push([X(x), Y(lor(x - c0, S.w) / mx)]); } line(ctx, q, c.muted, 1.1, [3, 3]); });
    line(ctx, s.map(([x, v]) => [X(x), Y(v / mx)]), c.fa, 2.4);
    txt(ctx, tr("¹⁴N: m_I = −1, 0, +1 세 선", "¹⁴N: three lines m_I = −1, 0, +1"), box.l + 4, box.t + 10, { color: c.muted, size: 10.5 });
  });
  function upd() { const dB = SIG * S.w / (1.299 * CC) / GM * 1e3;
    const xs = []; for (let i = 0; i <= 2000; i++) xs.push(i / 2000 * HF); const sv = xs.map(x => [-HF, 0, HF].reduce((t, c0) => t + lor(x - c0, S.w), 0)), vis = Math.min(...sv) < Math.min(sv[0], sv[sv.length - 1]) - 1e-9;
    $("r8").textContent = `w = ${S.w.toFixed(1)} MHz: ${vis ? tr("세 선이 보인다", "three lines visible") : tr("한 덩어리로 보인다", "blended into one dip")} · δB ≈ σw / (1.3γC) = ${dB.toFixed(1)} µT ${tr("(σ = 0.1%, C = 2%, 예시 값)", "(with σ = 0.1%, C = 2%, example values)")}`; paint(f); }
  bindRange("i8w", "o8w", v => v.toFixed(1) + " MHz", v => { S.w = v; upd(); });
  S.w = +$("i8w").value; upd();
})();

