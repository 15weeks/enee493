/* 10장 Entanglement 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 10 Entanglement figures (shared by both languages). Load after assets/qlfig.js
   색 하나에 뜻 하나 (장 전체): 파랑 = "같음" 결과 (1·2·3·7절) / H/V fringe·V₀ (4·5·8절), 주황 = "다름" 결과, 보라 = D/A fringe·V₄₅,
   빨강 = ψ⁻ (quantum)의 예측과 E, 옅은 빨강 칠 = |S| > 2, 초록 = 미리 정해진 polarization·local hidden variable model,
   회색 = classical 파동, 검은 점선 = 한계 |S| = 2. 파란 원 번호 = 글의 번호 (13장 1절과 같은 모양)
   One meaning per colour (whole chapter): blue = "same" outcome (§1, §2, §3, §7) / H/V fringe, V₀ (§4, §5, §8), orange = "different" outcome,
   violet = D/A fringe, V₄₅, red = the ψ⁻ (quantum) prediction and E, light red fill = |S| > 2, green = pre-set polarization / local hidden-variable models,
   grey = classical waves, black dashed = the bound |S| = 2. Blue numbered circles = the numbers in the text (same shape as chapter 13 §1) */
"use strict";
const R2 = Math.SQRT2, rad = d => d * Math.PI / 180;
/* model correlation: E = −[V0 cos2θ cos2φ + V45 sin2θ sin2φ] / model correlation */
const Emod = (t, f, V0, V45) => -(V0 * Math.cos(2 * rad(t)) * Math.cos(2 * rad(f)) + V45 * Math.sin(2 * rad(t)) * Math.sin(2 * rad(f)));

/* ───────────── 공통 도구 / shared helpers ───────────── */
/* 파란 원 번호 (글의 번호와 같다). dim = 아직 오지 않은 단계 / blue numbered badge (same numbers as the text); dim = a step not reached yet */
function badge(ctx, x, y, n, c, dim) {
  dot(ctx, x, y, 8.5, dim ? c.line : c.sig);
  txt(ctx, String(n), x, y + 3.8, { color: dim ? c.muted : "#fff", size: 10.5, w: "700", align: "center" });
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
  badge(ctx, x + 9, y - 4, n, c, o.dim);
  fitTxt(ctx, s, x + 22, y, maxW - 22, { color: o.dim ? c.muted : c.ink, size: 12.5, w: "700" });
}
/* 글 폭 / text width */
function tw(ctx, s, size = 11, w = "400", mono = false) { ctx.save(); ctx.font = w + " " + size + "px " + (mono ? FM : FS); const v = ctx.measureText(s).width; ctx.restore(); return v; }
/* 색이 다른 글 조각을 한 줄로 / text pieces of different colours in one row; parts = [[text, colour, weight]] */
function runs(ctx, parts, x, y, o = {}) {
  const size = o.size || 11.5, ws = parts.map(p => tw(ctx, p[0], size, p[2] || "400", o.mono));
  let cx = o.align === "center" ? x - ws.reduce((a, b) => a + b, 0) / 2 : x;
  parts.forEach((p, i) => { txt(ctx, p[0], cx, y, { color: p[1], size, w: p[2] || "400", mono: o.mono }); cx += ws[i]; });
  return cx;
}
/* 바탕을 깐 글 (곡선 위에서도 읽힌다) / text on a background patch (readable over curves) */
function ltxt(ctx, c, s, x, y, o = {}) {
  const size = o.size || 11, wd = tw(ctx, s, size, o.w || "400", o.mono), al = o.align || "left";
  const x0 = al === "center" ? x - wd / 2 : al === "right" ? x - wd : x;
  ctx.save(); ctx.fillStyle = c.bg; ctx.globalAlpha = 0.9; ctx.fillRect(x0 - 3, y - size, wd + 6, size + 5); ctx.restore();
  txt(ctx, s, x, y, { ...o, size });
}
/* 범례 한 칸 (선, 점선, 네모, 점) / one legend entry (line, dashed line, square, dot); returns the end x */
function chip(ctx, c, x, y, kind, color, label, tc) {
  if (kind === "box") { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 1.6; ctx.strokeRect(x + 5, y - 8, 8, 8); ctx.restore(); }
  else if (kind === "dot") dot(ctx, x + 9, y - 4, 4.5, color, c.ink);
  else line(ctx, [[x, y - 4], [x + 18, y - 4]], color, 2.2, kind === "dash" ? [5, 3] : null);
  txt(ctx, label, x + 23, y, { color: tc || color, size: 10.5 });
  return x + 23 + tw(ctx, label, 10.5) + 12;
}
/* 범례 여러 칸, 폭에서 줄바꿈 / several legend entries wrapped to a width; items = [[kind, colour, label, text colour]]; returns rows */
function legend(ctx, c, items, x, y, maxW, lh = 15) {
  let cx = x, row = 0;
  items.forEach(it => { const need = 35 + tw(ctx, it[2], 10.5); if (cx > x && cx + need > x + maxW) { row++; cx = x; } cx = chip(ctx, c, cx, y + row * lh, it[0], it[1], it[2], it[3]); });
  return row + 1;
}
/* 옅은 빨강 칠 = |S| > 2 / light red fill = |S| > 2 */
function redWash(ctx, c, pts) { ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = c.fa; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); ctx.restore(); }
const sgn = v => (Math.abs(v) < 5e-4 ? "0" : (v > 0 ? "+" : "−") + Math.abs(v).toFixed(2));
const mod180 = d => ((d % 180) + 180) % 180;

/* 2절과 5절 공통: 재생 button. 누르면 돌고 다시 누르면 멈춘다. 화면에서 벗어나면 쉰다. 움직임 줄이기 설정이면 한 번에 많이 계산한다 (12장과 같다)
   Shared by §2 and §5: play button. Press to run, press again to pause; rests while off screen; with reduced motion one big step instead (as in chapter 12) */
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

/* ───────────── 1절: 상태 → 두 analyzer → 함께 측정한 확률과 E (번호 badge = 글의 1–5)
   §1: state → two analyzers → joint probabilities and E (badges = items 1–5 of the text) ───────────── */
(function () {
  const S = { st: "psim", t: 0, f: 0 };
  // basis 순서 HH, HV, VH, VV (photon 1, photon 2) / basis order HH, HV, VH, VV
  const AMP = { psim: [0, 1 / R2, -1 / R2, 0], psip: [0, 1 / R2, 1 / R2, 0], phip: [1 / R2, 0, 0, 1 / R2], hv: [0, 1, 0, 0] };
  const ST = { psim: [AMP.psim], psip: [AMP.psip], phip: [AMP.phip], hv: [AMP.hv], mix: [[0, 1, 0, 0], [0, 0, 1, 0]] };
  const NAME = { psim: "ψ⁻", psip: "ψ⁺", phip: "φ⁺", hv: "|HV⟩", mix: tr("HV/VH mixed", "HV/VH mixed") };
  function P(t, f) { const a = Math.cos(rad(t)), b = Math.sin(rad(t)), c = Math.cos(rad(f)), d = Math.sin(rad(f)), proj = [a * c, a * d, b * c, b * d], comps = ST[S.st];
    return comps.reduce((s, v) => s + (v[0] * proj[0] + v[1] * proj[1] + v[2] * proj[2] + v[3] * proj[3]) ** 2, 0) / comps.length; }
  const wide = w => w >= 3 * 220 + 2 * 18;
  const f = fig("cv1", w => (wide(w) ? 300 : 3 * 270), (ctx, w, h, c) => {
    const Pp = panels(w, h, 3, 18, 220), g = [[P(S.t, S.f), P(S.t, S.f + 90)], [P(S.t + 90, S.f), P(S.t + 90, S.f + 90)]];
    /* ① 상태 = HH, HV, VH, VV의 coefficient 막대, ② 나눌 수 있나 / ① the state as coefficient bars, ② can it be split */
    { const p = Pp[0];
      btitle(ctx, c, 1, tr(`상태 ${NAME[S.st]} = component 4개`, `state ${NAME[S.st]} = 4 components`), p.x + 2, p.y + 16, p.w - 4);
      const box = { l: p.x + 14, t: p.y + 52, w: p.w - 24, h: p.h - 158 }, y0 = box.t + box.h / 2, sc = box.h / 2, bw = box.w / 4;
      line(ctx, [[box.l, y0], [box.l + box.w, y0]], c.muted, 1);
      ["HH", "HV", "VH", "VV"].forEach((lab, i) => {
        const cx = box.l + (i + 0.5) * bw, hw = Math.min(20, bw * 0.3);
        txt(ctx, lab, cx, box.t + box.h + 16, { color: c.ink, size: 12, w: "700", align: "center" });
        txt(ctx, ["c₁", "c₂", "c₃", "c₄"][i], cx, box.t + box.h + 30, { color: c.muted, size: 10.5, align: "center" });
        if (S.st === "mix") {
          if (i === 1 || i === 2) { ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.4; ctx.strokeRect(cx - hw, y0 - sc, 2 * hw, sc); ctx.restore();
            txt(ctx, tr("50% 확률", "50% chance"), cx, y0 - sc - 5, { color: c.ink, size: 10.5, align: "center" }); }
        } else {
          const v = AMP[S.st][i], y1 = y0 - v * sc;
          if (Math.abs(v) > 1e-9) { ctx.save(); ctx.fillStyle = c.ink; ctx.globalAlpha = 0.8; ctx.fillRect(cx - hw, Math.min(y0, y1), 2 * hw, Math.abs(y1 - y0)); ctx.restore(); }
          txt(ctx, sgn(v), cx, v >= 0 ? y1 - 5 : y1 + 13, { color: c.ink, size: 10.5, align: "center", mono: true });
        }
      });
      const yT = box.t + box.h + 54;
      badge(ctx, p.x + 11, yT - 4, 2, c);
      if (S.st === "mix") wrapTxt(ctx, tr("superposition이 아니다: pair마다 HV 또는 VH (동전 던지기)", "not a superposition: each pair is HV or VH (coin toss)"), p.x + 24, yT, p.w - 26, 14, { color: c.ink, size: 11, w: "600" });
      else { const a = AMP[S.st], d = a[0] * a[3] - a[1] * a[2], ent = Math.abs(d) > 1e-9;
        fitTxt(ctx, `c₁c₄ − c₂c₃ = ${sgn(d)}`, p.x + 24, yT, p.w - 26, { color: c.ink, size: 12, w: "600" });
        wrapTxt(ctx, ent ? tr("≠ 0 → 두 photon으로 나눌 수 없다: entangled", "≠ 0 → cannot be split into two photons: entangled") : tr("= 0 → photon마다 자기 polarization: product state", "= 0 → each photon has its own polarization: product state"), p.x + 24, yT + 16, p.w - 26, 14, { color: ent ? c.fa : c.ink, size: 11, w: "600" }); }
    }
    /* 두 analyzer, ③ 한 photon만 보면 / two analyzers, ③ one photon alone */
    { const p = Pp[1], r = Math.min(p.w * 0.19, (p.h - 130) / 2.2), cy = p.y + 50 + r, m = [g[0][0] + g[0][1], g[0][0] + g[1][0]];
      fitTxt(ctx, tr("analyzer 둘: 각 θ (photon 1), φ (photon 2)", "two analyzers: angle θ (photon 1), φ (photon 2)"), p.x + 4, p.y + 16, p.w - 8, { color: c.ink, size: 12.5, w: "700" });
      [[p.x + p.w * 0.27, S.t, "1", "θ"], [p.x + p.w * 0.73, S.f, "2", "φ"]].forEach(([cx, a, n, sym], i) => {
        ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * Math.PI); ctx.stroke();
        line(ctx, [[cx - r, cy], [cx + r, cy]], c.line, 1); line(ctx, [[cx, cy - r], [cx, cy + r]], c.line, 1);
        txt(ctx, "H", cx + r + 3, cy + 4, { color: c.muted, size: 10 }); txt(ctx, "V", cx + 3, cy - r - 4, { color: c.muted, size: 10 });
        line(ctx, [[cx - r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))], [cx + r * Math.cos(rad(a)), cy - r * Math.sin(rad(a))]], c.ink, 3);
        txt(ctx, `photon ${n}: ${sym} = ${a}°`, cx, cy + r + 18, { color: c.ink, size: 11, align: "center", w: "600" });
        runs(ctx, [[tr("혼자 통과 ", "passes alone "), c.muted], [`${(m[i] * 100).toFixed(0)}%`, c.ink, "700"]], cx, cy + r + 36, { size: 11, align: "center" });
      });
      badge(ctx, p.x + 11, cy + r + 32, 3, c);
    }
    /* ④ 함께 측정한 2×2 표 (파랑 = 같음, 주황 = 다름), ⑤ E / ④ the joint 2×2 table (blue = same, orange = different), ⑤ E */
    { const p = Pp[2], cell = Math.min((p.w - 72) / 2, (p.h - 120) / 2), x0 = p.x + 64, y0 = p.y + 50;
      btitle(ctx, c, 4, tr("함께: 같음 (파랑), 다름 (주황)", "together: same (blue), different (orange)"), p.x + 2, p.y + 16, p.w - 4);
      txt(ctx, `φ = ${S.f}°`, x0 + cell / 2, y0 - 7, { color: c.ink, size: 11, align: "center", w: "600" }); txt(ctx, `φ⊥ = ${S.f + 90}°`, x0 + 1.5 * cell, y0 - 7, { color: c.ink, size: 11, align: "center", w: "600" });
      txt(ctx, `θ = ${S.t}°`, x0 - 6, y0 + cell / 2 + 4, { color: c.ink, size: 11, align: "right", w: "600" }); txt(ctx, `θ⊥ = ${S.t + 90}°`, x0 - 6, y0 + 1.5 * cell + 4, { color: c.ink, size: 11, align: "right", w: "600" });
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = g[i][j], col = i === j ? c.sig : c.miss;
        ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.1 + 0.9 * Math.min(1, v * 2); ctx.fillRect(x0 + j * cell + 2, y0 + i * cell + 2, cell - 4, cell - 4); ctx.restore();
        ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.strokeRect(x0 + j * cell + 2, y0 + i * cell + 2, cell - 4, cell - 4); ctx.restore();
        txt(ctx, v.toFixed(3), x0 + (j + 0.5) * cell, y0 + (i + 0.5) * cell + 5, { color: v > 0.3 ? "#fff" : c.ink, size: 13, align: "center", mono: true, w: "600" }); }
      const same = g[0][0] + g[1][1], diff = g[0][1] + g[1][0], yE = y0 + 2 * cell + 24;
      badge(ctx, p.x + 11, yE - 4, 5, c);
      runs(ctx, [["E = ", c.ink, "700"], [same.toFixed(3), c.sig, "700"], [" − ", c.ink], [diff.toFixed(3), c.miss, "700"], [" = ", c.ink], [(same - diff).toFixed(3), c.fa, "700"]], p.x + 24, yE, { size: 12, mono: true });
      txt(ctx, tr("E = P(같음) − P(다름)", "E = P(same) − P(different)"), p.x + 24, yE + 16, { color: c.muted, size: 10.5 });
    }
  });
  const NOTE = {
    psim: tr("ψ⁻: θ = φ면 어느 각도든 E = −1 (늘 반대)", "ψ⁻: E = −1 whenever θ = φ, at any angle (always opposite)"),
    psip: tr("ψ⁺: θ = φ = 0이면 E = −1, θ = φ = 45°면 E = +1 (basis에 따라 바뀐다)", "ψ⁺: E = −1 at θ = φ = 0 but +1 at θ = φ = 45° (depends on the basis)"),
    phip: tr("φ⁺: θ = φ면 linear 각에서는 늘 E = +1 (늘 같음)", "φ⁺: E = +1 whenever θ = φ for linear angles (always the same)"),
    hv: tr("|HV⟩: θ = φ = 0이면 E = −1, θ = φ = 45°면 E = 0 (D/A에서 무작위)", "|HV⟩: E = −1 at θ = φ = 0, E = 0 at θ = φ = 45° (random on the diagonals)"),
    mix: tr("mixed: θ = φ = 0이면 E = −1, θ = φ = 45°면 E = 0 (D/A에서 무작위)", "mixed: E = −1 at θ = φ = 0, E = 0 at θ = φ = 45° (random on the diagonals)")
  };
  function upd() {
    const same = P(S.t, S.f) + P(S.t + 90, S.f + 90);
    $("r1").textContent = `P(${tr("같음", "same")}) = ${same.toFixed(3)} · P(${tr("다름", "different")}) = ${(1 - same).toFixed(3)} → E = ${(2 * same - 1).toFixed(3)}\n` + NOTE[S.st];
    paint(f);
  }
  bindSeg("g1", v => { S.st = v; upd(); });
  bindRange("i1t", "o1t", v => v + "°", v => { S.t = v; upd(); });
  bindRange("i1f", "o1f", v => v + "°", v => { S.f = v; upd(); });
  S.t = +$("i1t").value; S.f = +$("i1f").value; upd();
})();

/* ───────────── 2절: 회전한 basis로 쓴 ψ⁻와 E(θ,φ), 단계 1–4 = 글의 1–4
   §2: ψ⁻ in a rotated basis and E(θ,φ), steps 1–4 = items 1–4 of the text ───────────── */
(function () {
  const S = { st: 4, ps: "psim", t: 30, f: 50 };
  /* 회전한 basis의 네 coefficient [θφ, θφ⊥, θ⊥φ, θ⊥φ⊥] / the four coefficients in the rotated basis */
  const coef = () => { const a = rad(S.t), b = rad(S.f), k = 1 / R2;
    return S.ps === "psim" ? [Math.sin(b - a) * k, Math.cos(a - b) * k, -Math.cos(a - b) * k, Math.sin(b - a) * k]
                            : [Math.sin(a + b) * k, Math.cos(a + b) * k, Math.cos(a + b) * k, -Math.sin(a + b) * k]; };
  const xvar = () => (S.ps === "psim" ? S.t - S.f : S.t + S.f);
  const f = fig("cvB", w => (w >= 662 ? 330 : 870), (ctx, w, h, c) => {
    const P = panels(w, h, 3, 16, 210), st = S.st, cf = coef(), dv = S.ps === "psim" ? "θ − φ" : "θ + φ";
    /* ① 두 analyzer의 돌린 축 / ① the rotated axes of the two analyzers */
    { const p = P[0], r = Math.min(p.w / 5.6, (p.h - 130) / 2.4), cy = p.y + 56 + r * 1.15, cl = x => Math.max(p.x + 16, Math.min(p.x + p.w - 16, x));
      btitle(ctx, c, 1, tr("축을 θ, φ만큼 돌린다", "turn the axes by θ and φ"), p.x + 2, p.y + 16, p.w - 4);
      txt(ctx, tr("실선 = |θ⟩, 점선 = |θ⊥⟩ (새 축)", "solid = |θ⟩, dashed = |θ⊥⟩ (new axes)"), p.x + 24, p.y + 32, { color: c.muted, size: 10.5 });
      [[p.x + p.w * 0.27, S.t, "1", "θ", "H"], [p.x + p.w * 0.73, S.f, "2", "φ", "V"]].forEach(([cx, ang, n, sym, base], idx) => {
        const a = rad(ang), u = [Math.cos(a), -Math.sin(a)], v = [-Math.sin(a), -Math.cos(a)];
        ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * Math.PI); ctx.stroke();
        line(ctx, [[cx - r, cy], [cx + r, cy]], c.line, 1); line(ctx, [[cx, cy - r], [cx, cy + r]], c.line, 1);
        txt(ctx, "H", cx + r + 3, cy + 4, { color: c.muted, size: 10 }); txt(ctx, "V", cx + 3, cy - r - 4, { color: c.muted, size: 10 });
        arrow(ctx, cx, cy, cx + r * u[0], cy + r * u[1], c.ink, 2.4);
        line(ctx, [[cx, cy], [cx + r * v[0], cy + r * v[1]]], c.ink, 1.6, [5, 4]);
        txt(ctx, `|${sym}⟩`, cl(cx + (r + 12) * u[0]), cy + (r + 12) * u[1] + 4, { color: c.ink, size: 11, align: "center", w: "600" });
        txt(ctx, `|${sym}⊥⟩`, cl(cx + (r + 14) * v[0]), cy + (r + 14) * v[1] + 4, { color: c.ink, size: 11, align: "center" });
        /* 1단계: photon 1의 |H⟩, photon 2의 |V⟩ (회색 화살)를 새 축에 내린다 / step 1: project photon 1's |H⟩ or photon 2's |V⟩ (grey arrow) on the new axes */
        const e = base === "H" ? [1, 0] : [0, -1], cu = e[0] * u[0] + e[1] * u[1], cv = e[0] * v[0] + e[1] * v[1];
        if (st === 1) { arrow(ctx, cx, cy, cx + r * e[0], cy + r * e[1], c.muted, 2.6);
          line(ctx, [[cx + r * e[0], cy + r * e[1]], [cx + r * cu * u[0], cy + r * cu * u[1]]], c.muted, 1.2, [2, 3]);
          line(ctx, [[cx + r * e[0], cy + r * e[1]], [cx + r * cv * v[0], cy + r * cv * v[1]]], c.muted, 1.2, [2, 3]);
          txt(ctx, `|${base}⟩`, cx + r * e[0] + (base === "H" ? 4 : 6), cy + r * e[1] + (base === "H" ? 14 : 2), { color: c.muted, size: 11, w: "700" }); }
        txt(ctx, `photon ${n}: ${sym} = ${ang.toFixed(0)}°`, cx, cy + r + 30, { color: c.ink, size: 11, align: "center", w: "600" });
        if (st === 1) fitTxt(ctx, `|${base}⟩ = ${cu.toFixed(2)}|${sym}⟩ ${cv < 0 ? "−" : "+"} ${Math.abs(cv).toFixed(2)}|${sym}⊥⟩`, p.x + 4, cy + r + 52 + 16 * idx, p.w - 8, { color: c.ink, size: 10.5, mono: true });
      }); }
    /* ② 네 coefficient (2단계) 또는 ③ 확률 (3–4단계) / ② four coefficients (step 2) or ③ probabilities (steps 3–4) */
    { const p = P[1], prob = st >= 3, box = { l: p.x + 40, t: p.y + 52, w: p.w - 48, h: p.h - 108 };
      btitle(ctx, c, prob ? 3 : 2, prob ? tr("확률 = coefficient²", "probability = coefficient²") : tr("coefficient 넷 (부호 있음)", "four coefficients (signed)"), p.x + 2, p.y + 16, p.w - 4, { dim: st < 2 });
      txt(ctx, tr("파랑 = 같은 결과, 주황 = 다른 결과", "blue = same result, orange = different"), p.x + 24, p.y + 32, { color: c.muted, size: 10.5 });
      if (st < 2) wrapTxt(ctx, tr("2단계에서: 축을 바꾼 뒤 ψ의 coefficient 넷", "from step 2: the four coefficients of ψ in the new axes"), p.x + 24, p.y + p.h / 2, p.w - 30, 15, { color: c.muted, size: 11 });
      else {
        const yr = prob ? [0, 0.55] : [-0.75, 0.75];
        const { X, Y } = axes(ctx, c, box, [0, 4], yr, { xt: [], yt: (prob ? [0, 0.25, 0.5] : [-0.707, 0, 0.707]).map(v => [v, v.toFixed(prob ? 2 : 3)]) });
        const labs = ["θ φ", "θ φ⊥", "θ⊥ φ", "θ⊥ φ⊥"];
        cf.forEach((v, i) => { const same = i === 0 || i === 3, col = same ? c.sig : c.miss, val = prob ? v * v : v;
          const y0 = Y(0), y1 = Y(val); ctx.fillStyle = col; ctx.fillRect(X(i + 0.18), Math.min(y0, y1), X(0.64) - X(0), Math.abs(y1 - y0));
          const inside = val < 0 && y1 - y0 > 20; txt(ctx, val.toFixed(inside ? 2 : 3), X(i + 0.5), val >= 0 ? y1 - 5 : inside ? y1 - 5 : y1 + 13, { color: inside ? "#fff" : c.ink, size: 10.5, align: "center", mono: true, w: inside ? "600" : "400" });
          txt(ctx, labs[i], X(i + 0.5), box.t + box.h + 15, { color: col, size: 10.5, align: "center", w: "700" }); });
        if (!prob) line(ctx, [[box.l, Y(0)], [box.l + box.w, Y(0)]], c.muted, 1);
        if (prob) { const ps = cf[0] ** 2 + cf[3] ** 2, pd = cf[1] ** 2 + cf[2] ** 2;
          runs(ctx, [[tr("같음 ", "same "), c.sig, "600"], [ps.toFixed(3), c.sig, "700"], ["   ", c.ink], [tr("다름 ", "different "), c.miss, "600"], [pd.toFixed(3), c.miss, "700"]], p.x + p.w / 2, box.t + box.h + 33, { size: 11, align: "center", mono: true }); }
        else fitTxt(ctx, tr(`각의 ${S.ps === "psim" ? "차이" : "합"} ${dv}만 들어 있다`, `only the angle ${S.ps === "psim" ? "difference" : "sum"} ${dv} appears`), p.x + 24, box.t + box.h + 33, p.w - 28, { color: c.ink, size: 11, w: "600" });
      } }
    /* ④ E 곡선 (4단계) / ④ the E curve (step 4) */
    { const p = P[2], box = { l: p.x + 40, t: p.y + 52, w: p.w - 60, h: p.h - 108 };
      btitle(ctx, c, 4, S.ps === "psim" ? tr("E = 같음 − 다름 = −cos 2(θ − φ)", "E = same − different = −cos 2(θ − φ)") : tr("ψ⁺: E = −cos 2(θ + φ)", "ψ⁺: E = −cos 2(θ + φ)"), p.x + 2, p.y + 16, p.w - 4, { dim: st < 4 });
      txt(ctx, S.ps === "psim" ? tr("빨강 = ψ⁻의 correlation", "red = the correlation of ψ⁻") : tr("빨강 = ψ⁺의 correlation", "red = the correlation of ψ⁺"), p.x + 24, p.y + 32, { color: c.muted, size: 10.5 });
      if (st < 4) wrapTxt(ctx, S.ps === "psim" ? tr("4단계에서: 같음 − 다름을 각의 차이에 따라 그린다", "from step 4: same − different against the angle difference") : tr("4단계에서: 같음 − 다름을 각의 합에 따라 그린다", "from step 4: same − different against the angle sum"), p.x + 24, p.y + p.h / 2, p.w - 30, 15, { color: c.muted, size: 11 });
      else {
        const { X, Y } = axes(ctx, c, box, [0, 180], [-1.1, 1.1], { xt: [0, 45, 90, 135, 180].map(v => [v, v + "°"]), yt: [-1, 0, 1], xlabel: dv });
        const pts = []; for (let i = 0; i <= 180; i++) pts.push([X(i), Y(-Math.cos(2 * rad(i)))]); line(ctx, pts, c.fa, 2.2);
        /* 확인 점: 0° → −1, 45° → 0, 90° → +1 / check points: 0° → −1, 45° → 0, 90° → +1 */
        [[0, -1], [45, 0], [90, 1], [135, 0], [180, -1]].forEach(([x, y]) => dot(ctx, X(x), Y(y), 4, c.bg, c.ink));
        txt(ctx, tr("○ 확인 점: 0° → −1, 45° → 0, 90° → +1", "○ checks: 0° → −1, 45° → 0, 90° → +1"), p.x + p.w / 2, p.y + p.h - 4, { color: c.muted, size: 10, align: "center" });
        const xv = mod180(xvar()), ev = -Math.cos(2 * rad(xv)); dot(ctx, X(xv), Y(ev), 6, c.fa, c.ink);
        ltxt(ctx, c, `E = ${ev.toFixed(3)}`, X(xv) + (xv > 120 ? -10 : 10), Y(ev) + (ev > 0.6 ? 18 : -10), { color: c.fa, size: 11, w: "700", align: xv > 120 ? "right" : "left", mono: true });
      } }
  });
  const STEP = {
    1: () => tr("1단계 · 축 돌리기: |H⟩ = cos θ|θ⟩ − sin θ|θ⊥⟩, |V⟩ = sin θ|θ⟩ + cos θ|θ⊥⟩.\n· 그림: 회색 화살 (photon 1의 |H⟩, photon 2의 |V⟩)을 새 축에 내린 두 조각이 그 coefficient다.",
                "Step 1 · Turn the axes: |H⟩ = cos θ|θ⟩ − sin θ|θ⊥⟩, |V⟩ = sin θ|θ⟩ + cos θ|θ⊥⟩.\n· Figure: the grey arrow (photon 1's |H⟩, photon 2's |V⟩) dropped on the new axes; the two pieces are those coefficients."),
    2: () => S.ps === "psim" ? tr("2단계 · 대입해서 곱을 모은다: coefficient = (sin(φ − θ), cos(θ − φ), −cos(θ − φ), sin(φ − θ))/√2.\n· 각의 차이만 남는다 → ▶로 둘을 함께 돌려도 막대가 그대로 (rotation invariance).",
                                                    "Step 2 · Substitute and collect: coefficients = (sin(φ − θ), cos(θ − φ), −cos(θ − φ), sin(φ − θ))/√2.\n· Only the angle difference is left → ▶ turns both together and the bars stay put (rotation invariance).")
                                : tr("2단계 · ψ⁺의 coefficient = (sin(θ + φ), cos(θ + φ), cos(θ + φ), −sin(θ + φ))/√2.\n· 각의 합이 남는다 → ▶로 함께 돌리면 막대가 바뀐다: ψ⁺는 rotation invariant가 아니다.",
                                     "Step 2 · The coefficients of ψ⁺ = (sin(θ + φ), cos(θ + φ), cos(θ + φ), −sin(θ + φ))/√2.\n· The angle sum is left → ▶ turns both together and the bars change: ψ⁺ is not rotation invariant."),
    3: () => { const d = S.ps === "psim" ? "θ − φ" : "θ + φ";
      return tr(`3단계 · 확률 = coefficient² (Born rule).\n· 같음 (파랑): ½ sin²(${d})씩 둘, 다름 (주황): ½ cos²(${d})씩 둘.`, `Step 3 · Probability = coefficient squared (Born rule).\n· Same (blue): two of ½ sin²(${d}); different (orange): two of ½ cos²(${d}).`); },
    4: () => S.ps === "psim" ? tr("4단계 · E = P(같음) − P(다름) = sin² − cos² = −cos 2(θ − φ).\n· 확인 점: 차이 0° → −1 (늘 반대), 45° → 0, 90° → +1 (analyzer도 엇갈려 늘 같음).",
                                    "Step 4 · E = P(same) − P(different) = sin² − cos² = −cos 2(θ − φ).\n· Checks: difference 0° → −1 (always opposite), 45° → 0, 90° → +1 (the analyzers are crossed too, so always 'same').")
                                : tr("4단계 · ψ⁺: E = −cos 2(θ + φ), 각의 합을 따른다.\n· ▶로 둘을 함께 돌리면 점이 곡선을 따라 움직인다.", "Step 4 · ψ⁺: E = −cos 2(θ + φ), it follows the angle sum.\n· ▶ turns both together and the dot moves along the curve.")
  };
  function upd(repaint = true) {
    const cf = coef(), ps = cf[0] ** 2 + cf[3] ** 2, pd = cf[1] ** 2 + cf[2] ** 2, nm = S.ps === "psim" ? "ψ⁻" : "ψ⁺";
    $("rB").textContent = STEP[S.st]() + `\n${nm}, θ = ${S.t.toFixed(0)}°, φ = ${S.f.toFixed(0)}°: P(${tr("같음", "same")}) = ${ps.toFixed(3)}, P(${tr("다름", "different")}) = ${pd.toFixed(3)} → E = ${(ps - pd).toFixed(3)}`;
    $("gBst").style.display = S.st >= 2 ? "" : "none"; $("bBplay").style.display = S.st >= 2 ? "" : "none";
    if (repaint) paint(f);
  }
  const s1 = bindRange("iBt", "oBt", v => v.toFixed(0) + "°", v => { S.t = v; upd(); });
  const s2 = bindRange("iBf", "oBf", v => v.toFixed(0) + "°", v => { S.f = v; upd(); });
  /* 두 analyzer를 함께 돌린다 (차이는 그대로) / turn both analyzers together (keeping the difference) */
  const pl = playLoop(f, $("bBplay"), dt => { const d = 25 * dt; S.t = (S.t + d) % 180; S.f = (S.f + d) % 180; s1.value = S.t; s2.value = S.f;
    $("oBt").textContent = S.t.toFixed(0) + "°"; $("oBf").textContent = S.f.toFixed(0) + "°"; upd(false); }, [tr("▶ 둘을 함께 돌리기", "▶ Turn both together"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  bindSeg("gBstep", v => { S.st = +v; if (S.st < 2 && pl.on) pl.stop(); upd(); });
  bindSeg("gBst", v => { S.ps = v; upd(); });
  S.t = +s1.value; S.f = +s2.value; upd();
})();


/* ───────────── 4절: polarization correlation fringe (model, C₀ = 500). 번호 badge = 글의 2–4
   §4 polarization correlation fringes (model, C₀ = 500). Badges = items 2–4 of the text ───────────── */
(function () {
  const S = { V0: 1, V45: 0.8 }, CM = 500;
  const f = fig("cv3", w => (w >= 640 ? 340 : 370), (ctx, w, h, c) => {
    const mg = w >= 640 ? 108 : 86, rows = legend(ctx, c, [["line", c.sig, tr("analyzer 1 θ = 0 (H/V)", "analyzer 1 at θ = 0 (H/V)")], ["line", c.vio, tr("analyzer 1 θ = 45° (D/A)", "analyzer 1 at θ = 45° (D/A)")]], 50, 14, w - 60);
    txt(ctx, tr("C₀ = 500 (model 눈금)", "C₀ = 500 (model scale)"), 50, 14 + rows * 15, { color: c.muted, size: 10.5 });
    const box = { l: 50, t: 40 + rows * 15, w: w - 60 - mg, h: h - 78 - rows * 15 };
    const { X, Y } = axes(ctx, c, box, [-90, 180], [0, 560], { xt: [-90, -45, 0, 45, 90, 135, 180].map(v => [v, v + "°"]), yt: [0, 100, 200, 300, 400, 500].map(v => [v, v + ""]), xlabel: tr("analyzer 2 각 φ", "analyzer 2 angle φ"), ylabel: tr("coincidence (/s)", "coincidences (/s)") });
    const C0 = ph => CM / 2 * (1 + Emod(0, ph, S.V0, S.V45)), C45 = ph => CM / 2 * (1 + Emod(45, ph, S.V0, S.V45));
    const a = [], b = []; for (let i = 0; i <= 540; i++) { const ph = -90 + i / 2; a.push([X(ph), Y(C0(ph))]); b.push([X(ph), Y(C45(ph))]); }
    line(ctx, a, c.sig, 2.2); line(ctx, b, c.vio, 2.2);
    /* ② H/V fringe의 최소·최대, ③ D/A fringe의 최소·최대 / ② H/V minimum and maximum, ③ D/A minimum and maximum */
    dot(ctx, X(0), Y(C0(0)), 4, c.sig, c.ink); dot(ctx, X(90), Y(C0(90)), 4, c.sig, c.ink);
    ltxt(ctx, c, "H-H", X(0), Y(C0(0)) - 9, { color: c.sig, size: 11, w: "700", align: "center" }); badge(ctx, X(0) - 26, Y(C0(0)) - 13, 2, c);
    ltxt(ctx, c, "H-V", X(90), Y(C0(90)) - 9, { color: c.sig, size: 11, w: "700", align: "center" });
    dot(ctx, X(45), Y(C45(45)), 4, c.vio, c.ink); dot(ctx, X(-45), Y(C45(-45)), 4, c.vio, c.ink);
    ltxt(ctx, c, "D-D", X(45), Y(C45(45)) - 9, { color: c.vio, size: 11, w: "700", align: "center" }); badge(ctx, X(45) + 26, Y(C45(45)) - 13, 3, c);
    ltxt(ctx, c, "D-A", X(-45), Y(C45(-45)) - 9, { color: c.vio, size: 11, w: "700", align: "center" });
    /* ④ 오른쪽 여백의 괄호: C_max – C_min = fringe 깊이 / ④ brackets in the right margin: C_max – C_min = fringe depth */
    const xr = box.l + box.w, xb0 = xr + 12, xb1 = xr + 26;
    [[C0(90), C0(0), xb0, c.sig, 90], [C45(-45 + 180), C45(45), xb1, c.vio, 135]].forEach(([hi, lo, xb, col, phMax]) => {
      line(ctx, [[X(phMax), Y(hi)], [xb, Y(hi)]], col, 1, [2, 3]);
      line(ctx, [[xb - 4, Y(hi)], [xb, Y(hi)], [xb, Y(lo)], [xb - 4, Y(lo)]], col, 1.6);
    });
    line(ctx, [[X(45), Y(C45(45))], [xb1, Y(C45(45))]], c.vio, 1, [2, 3]);
    const lx = xb1 + 8, lw = w - lx - 2;
    badge(ctx, lx + 8, box.t + 6, 4, c);
    fitTxt(ctx, `V₀ = ${S.V0.toFixed(2)}`, lx, box.t + 32, lw, { color: c.sig, size: 12, w: "700" });
    fitTxt(ctx, `V₄₅ = ${S.V45.toFixed(2)}`, lx, box.t + 50, lw, { color: c.vio, size: 12, w: "700" });
    fitTxt(ctx, "V = (C_max − C_min)", lx, box.t + 72, lw, { color: c.muted, size: 10 });
    fitTxt(ctx, "    / (C_max + C_min)", lx, box.t + 86, lw, { color: c.muted, size: 10 });
  });
  function upd() { $("r3").textContent = `V₀ = ${S.V0.toFixed(2)}: H/V fringe ${(CM / 2 * (1 + S.V0)).toFixed(0)} → ${(CM / 2 * (1 - S.V0)).toFixed(0)} · V₄₅ = ${S.V45.toFixed(2)}: D/A fringe ${(CM / 2 * (1 + S.V45)).toFixed(0)} → ${(CM / 2 * (1 - S.V45)).toFixed(0)}\n` +
    (S.V45 < 0.005 ? tr("V₄₅ = 0: 보라 곡선이 평평하다 = HV/VH mixed state (entanglement 없음)", "V₄₅ = 0: the violet curve is flat = the HV/VH mixed state (no entanglement)") : `|S| = √2(V₀ + V₄₅) = ${(R2 * (S.V0 + S.V45)).toFixed(3)} (${tr("표준 각도, 8절", "standard angles, §8")})`); paint(f); }
  bindRange("i3a", "o3a", v => v.toFixed(2), v => { S.V0 = v; upd(); });
  bindRange("i3b", "o3b", v => v.toFixed(2), v => { S.V45 = v; upd(); });
  S.V0 = +$("i3a").value; S.V45 = +$("i3b").value; upd();
})();

/* ───────────── 5절: classical 파동과 미리 정해진 polarization (이론 model, C₀ = 500). 번호 badge = 글의 1–4 (오른쪽 평면)
   §5 classical waves and pre-set polarizations (theory model, C₀ = 500). Badges = items 1–4 of the text (right plane) ───────────── */
(function () {
  const NB = 13, BINS = Array.from({ length: NB }, (_, j) => -90 + 22.5 * j), CMAX = 500;
  const S = { m: "psi", V45: 0.79, n: 0, k: [new Array(NB).fill(0), new Array(NB).fill(0)], rng: makeRng(1024) };
  const m2 = x => Math.cos(rad(x)) ** 2;                       /* Malus */
  /* model마다 correlation E(θ,φ) / the correlation E(θ,φ) of each model */
  const EM = {
    psi: (t, f) => Emod(t, f, 1, S.V45),                         /* ψ⁻ (V₀ = 1, V₄₅) */
    hvvh: (t, f) => -Math.cos(2 * rad(t)) * Math.cos(2 * rad(f)),  /* HV 또는 VH / HV or VH */
    axis: (t, f) => -0.5 * Math.cos(2 * rad(t - f)),               /* 공통 축 무작위 / random common axis */
    wave: (t, f) => -0.5 * Math.sin(2 * rad(t)) * Math.sin(2 * rad(f)) /* classical 파동 / classical waves */
  };
  const VV = { psi: () => [1, S.V45], hvvh: () => [1, 0], axis: () => [0.5, 0.5], wave: () => [0, 0.5] };
  const NAME = { psi: tr("ψ⁻ (entangled)", "ψ⁻ (entangled)"), hvvh: tr("HV/VH pair", "HV/VH pairs"), axis: tr("무작위 공통 축", "random common axis"), wave: tr("classical 파동", "classical waves") };
  /* pair 하나 (숨은 변수 하나)의 coincidence 확률 / coincidence probability of one pair (one hidden variable) */
  function pc(t, f) {
    const u = S.rng.u;
    if (S.m === "psi") return 0.25 * (1 + EM.psi(t, f));
    if (S.m === "hvvh") { const hv = u() < 0.5; return m2(t - (hv ? 0 : 90)) * m2(f - (hv ? 90 : 0)); }
    if (S.m === "axis") { const l = u() * 180; return m2(t - l) * m2(f - l - 90); }
    const c = Math.cos(u() * 2 * Math.PI); return 0.25 * (1 + Math.sin(2 * rad(t)) * c) * (1 - Math.sin(2 * rad(f)) * c);   /* I₃I₄, E₀ = 1 */
  }
  const simC = (i, b) => (S.n ? 4 * (CMAX / 2) * S.k[i][b] / S.n : NaN);     /* 1000 × 비율 = coincidence/s 눈금 (C₀ = 500) / 1000 × fraction = the coincidence scale (C₀ = 500) */
  const simV = () => { if (!S.n) return null; const v = (a, b) => (a + b > 0 ? (a - b) / (a + b) : 0);
    return [v(S.k[0][8], S.k[0][4]), v(S.k[1][2], S.k[1][6])]; };       /* bins: φ = 90, 0 (θ = 0); φ = −45, 45 (θ = 45°) */
  const f = fig("cvM", w => (w >= 600 ? 370 : 720), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 20, 290), mcol = { psi: c.fa, hvvh: c.ok, axis: c.ok, wave: c.muted };
    /* 왼쪽: 고른 model의 fringe (실선), ψ⁻ (점선), 시뮬레이션 (네모) / left: fringes of the chosen model (solid), ψ⁻ (dashed), simulation (squares) */
    { const p = P[0], ref = S.m !== "psi";
      fitTxt(ctx, tr(`fringe: ${NAME[S.m]}`, `fringes: ${NAME[S.m]}`), p.x + 4, p.y + 15, p.w - 8, { color: mcol[S.m] === c.muted ? c.ink : mcol[S.m], size: 12.5, w: "700" });
      const items = [["line", c.ink, tr("고른 model", "chosen model"), c.ink]];
      if (ref) items.push(["dash", c.ink, tr(`ψ⁻ (V₄₅ = ${S.V45.toFixed(2)})`, `ψ⁻ (V₄₅ = ${S.V45.toFixed(2)})`), c.ink]);
      items.push(["box", c.ink, tr("pair 시뮬레이션", "pair simulation"), c.ink], ["line", c.sig, "θ = 0 (H/V)"], ["line", c.vio, "θ = 45° (D/A)"]);
      const nh = legend(ctx, c, items, p.x + 4, p.y + 34, p.w - 8);
      const top = p.y + 34 + 15 * nh + 18, box = { l: p.x + 44, t: top, w: p.w - 58, h: p.h - (top - p.y) - 42 };
      const { X, Y } = axes(ctx, c, box, [-90, 180], [0, 560], { xt: [-90, 0, 90, 180].map(v => [v, v + "°"]), yt: [0, 200, 400].map(v => [v, v + ""]), xlabel: tr("analyzer 2 각 φ", "analyzer 2 angle φ"), ylabel: tr("coincidence (/s)", "coincidences (/s)") });
      [[0, c.sig], [45, c.vio]].forEach(([t, col], i) => {
        if (ref) { const q = []; for (let j = 0; j <= 270; j++) { const ph = -90 + j; q.push([X(ph), Y(CMAX / 2 * (1 + EM.psi(t, ph)))]); } line(ctx, q, col, 1.3, [5, 4]); }
        const pts = []; for (let j = 0; j <= 270; j++) { const ph = -90 + j; pts.push([X(ph), Y(CMAX / 2 * (1 + EM[S.m](t, ph)))]); }
        line(ctx, pts, col, 2.4);
        if (S.n) BINS.forEach((ph, b) => { const v = simC(i, b); ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.strokeRect(X(ph) - 4, Y(v) - 4, 8, 8); });
      }); }
    /* 오른쪽: V₀–V₄₅ 평면 / right: the V₀–V₄₅ plane */
    { const p = P[1], sz = Math.min(p.w - 70, p.h - 92), box = { l: p.x + 50, t: p.y + 52, w: sz, h: sz };
      fitTxt(ctx, tr("두 visibility의 평면: model마다 점 하나", "plane of the two visibilities: one point per model"), p.x + 4, p.y + 15, p.w - 8, { color: c.ink, size: 12.5, w: "700" });
      const { X, Y } = axes(ctx, c, box, [0, 1.05], [0, 1.05], { xt: [0, 0.5, 1].map(v => [v, v.toFixed(1)]), yt: [[0, "0.0"], [0.5, ""], [1, "1.0"]], xlabel: tr("V₀ (H/V fringe)", "V₀ (H/V fringe)") });
      txt(ctx, tr("V₄₅ (D/A fringe)", "V₄₅ (D/A fringe)"), box.l - 6, box.t - 10, { color: c.muted, size: 11 });
      ctx.save(); ctx.fillStyle = c.okwash; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(1), Y(0)); ctx.lineTo(X(0), Y(1)); ctx.closePath(); ctx.fill(); ctx.restore();
      redWash(ctx, c, [[X(Math.SQRT2 - 1), Y(1)], [X(1), Y(1)], [X(1), Y(Math.SQRT2 - 1)]]);
      line(ctx, [[X(0), Y(1)], [X(1), Y(0)]], c.ok, 1.8); line(ctx, [[X(Math.SQRT2 - 1), Y(1)], [X(1), Y(Math.SQRT2 - 1)]], c.ink, 1.4, [5, 4]);
      /* ② 초록 삼각형 = 미리 정해진 polarization / ② green triangle = pre-set polarizations */
      badge(ctx, X(0.04) + 8, Y(0.33) - 4, 2, c);
      txt(ctx, tr("미리 정해진 polarization", "pre-set polarizations"), X(0.04) + 21, Y(0.33), { color: c.ok, size: 10.5, w: "700" });
      txt(ctx, "V₀ + V₄₅ ≤ 1", X(0.04) + 21, Y(0.33) + 14, { color: c.ok, size: 10.5, w: "600" });
      txt(ctx, tr("|S| > 2", "|S| > 2"), X(0.86), Y(0.95) + 4, { color: c.fa, size: 11, w: "700", align: "center" });
      txt(ctx, tr("√2 선: |S| = 2", "√2 line: |S| = 2"), X(Math.SQRT2 - 1) - 4, Y(1) - 4, { color: c.ink, size: 10.5, align: "right", w: "600" });
      /* 점들 / the points */
      const pt = key => { const [a, b] = VV[key](), on = S.m === key;
        if (on) { ctx.strokeStyle = mcol[key]; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(a), Y(b), 9, 0, 2 * Math.PI); ctx.stroke(); }
        dot(ctx, X(a), Y(b), 5, mcol[key], c.ink); return [X(a), Y(b), on]; };
      const lab = (s, x, y, al, on, col) => ltxt(ctx, c, s, x, y, { color: on ? col : c.ink, size: 10.5, align: al, w: on ? "700" : "400" });
      /* ① classical 파동 (회색), ③ 선 위의 90° pair (초록), ④ ψ⁻ (빨강) / ① classical waves (grey), ③ 90° pairs on the line (green), ④ ψ⁻ (red) */
      let q = pt("wave"); lab(tr("classical 파동 (0, 0.5)", "classical waves (0, 0.5)"), q[0] + 10, q[1] + 4, "left", q[2], c.ink); badge(ctx, q[0] + 9, q[1] - 15, 1, c);
      q = pt("axis"); lab(tr("무작위 공통 축 (½, ½)", "random common axis (½, ½)"), q[0] + 10, q[1] - 4, "left", q[2], c.ok); badge(ctx, q[0] - 4, q[1] + 18, 3, c);
      q = pt("hvvh"); lab(tr("HV/VH pair (1, 0)", "HV/VH pairs (1, 0)"), q[0] - 9, q[1] - 9, "right", q[2], c.ok);
      q = pt("psi"); lab(`ψ⁻ (1, ${S.V45.toFixed(2)})`, q[0] - 13, q[1] + 4, "right", q[2], c.fa); badge(ctx, q[0] + 16, q[1] - 12, 4, c);
      const sv = simV(); if (sv) { ctx.strokeStyle = mcol[S.m]; ctx.lineWidth = 1.8; ctx.strokeRect(X(Math.max(0, sv[0])) - 5, Y(Math.max(0, sv[1])) - 5, 10, 10); } }
  });
  function upd(repaint = true) {
    const [a, b] = VV[S.m](), sv = simV();
    const TXT = {
      psi: tr(`ψ⁻ model (V₀ = 1, V₄₅ = ${S.V45.toFixed(2)}): V₀ + V₄₅ = ${(a + b).toFixed(2)}`, `ψ⁻ model (V₀ = 1, V₄₅ = ${S.V45.toFixed(2)}): V₀ + V₄₅ = ${(a + b).toFixed(2)}`) +
        (a + b > 1 ? tr(" > 1: 미리 정해진 polarization으로는 안 된다", " > 1: impossible with pre-set polarizations") : tr(" ≤ 1: 초록 삼각형 안", " ≤ 1: inside the green triangle")) + (a + b > Math.SQRT2 ? tr(`\n> √2: |S| = √2(V₀ + V₄₅) = ${(Math.SQRT2 * (a + b)).toFixed(2)} > 2`, `\n> √2: |S| = √2(V₀ + V₄₅) = ${(Math.SQRT2 * (a + b)).toFixed(2)} > 2`) : ""),
      hvvh: tr("HV나 VH를 무작위로 (미리 정해진 polarization): V₀ = 1, V₄₅ = 0.\nH/V fringe는 완전, D/A fringe는 평평. 선 V₀ + V₄₅ = 1 위.", "HV or VH at random (pre-set polarizations): V₀ = 1, V₄₅ = 0.\nA perfect H/V fringe, a flat D/A fringe. On the line V₀ + V₄₅ = 1."),
      axis: tr("공통 축이 무작위인 수직 pair (photon 2는 λ + 90°): 모든 fringe에서 V = 0.5.\n선 V₀ + V₄₅ = 1 위.", "Perpendicular pairs with a random common axis (photon 2 at λ + 90°): V = 0.5 in every fringe.\nOn the line V₀ + V₄₅ = 1."),
      wave: tr("무작위 phase δ의 classical 파동: H/V fringe가 없다 (V₀ = 0).\nD/A fringe는 위치는 맞지만 (D-D에서 최소) V₄₅ = 0.5.", "Classical waves with a random phase δ: no H/V fringe (V₀ = 0).\nThe D/A fringe has the right place (minimum at D-D) but V₄₅ = 0.5.")
    };
    $("rM").textContent = TXT[S.m] +
      (sv ? `\n${tr("시뮬레이션", "simulation")}: ${S.n.toLocaleString("en-US")} ${tr("pair/각", "pairs per angle")} → V₀ ≈ ${sv[0].toFixed(2)}, V₄₅ ≈ ${sv[1].toFixed(2)}, ${tr("합", "sum")} ≈ ${(sv[0] + sv[1]).toFixed(2)}` : "");
    if (repaint) paint(f);
  }
  const clear = () => { S.n = 0; S.k = [new Array(NB).fill(0), new Array(NB).fill(0)]; };
  bindSeg("gM", v => { S.m = v; clear(); upd(); });
  bindRange("iMv", "oMv", v => v.toFixed(2), v => { S.V45 = v; if (S.m === "psi") clear(); upd(); });
  $("bMreset").addEventListener("click", () => { clear(); S.rng = makeRng(newSeed()); upd(); });
  playLoop(f, $("bMplay"), () => { for (let r = 0; r < 40; r++) { [0, 45].forEach((t, i) => BINS.forEach((ph, b) => { if (S.rng.u() < pc(t, ph)) S.k[i][b]++; })); S.n++; }
    upd(false); return S.n < 20000; }, [tr("▶ pair 보내기", "▶ Send pairs"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  S.V45 = +$("iMv").value; upd();
})();

/* ───────────── 6절: 답 목록 (hidden variable) vs quantum mechanics. 번호 badge = 글의 1–5
   §6 lists of answers (hidden variables) vs quantum mechanics. Badges = items 1–5 of the text ───────────── */
(function () {
  const S = { a: 22.5, L: [1, -1, 1, 1], rng: makeRng(610) };
  const fold = d => { let x = Math.abs(d) % 180; return x > 90 ? 180 - x : x; };
  const Eq = d => -Math.cos(2 * rad(d)), El = d => -1 + 4 * rad(fold(d)) / Math.PI;
  const Sof = (E, a) => Math.abs(E(a) + E(a) + E(a) - E(3 * a));
  const pm = v => (v > 0 ? "+1" : "−1"), pn = v => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v);
  const side = w => !stacked(w, 240, 2, 20);
  const f = fig("cv5", w => (side(w) ? 70 + 280 : 100 + 2 * 270), (ctx, w, h, c) => {
    const sd = side(w), top = sd ? 70 : 100;
    /* ① pair 하나의 답 목록, ② CHSH 합은 늘 ±2 / ① one pair's list of answers, ② the CHSH sum is always ±2 */
    btitle(ctx, c, 1, tr("pair 하나가 가진 답 목록 (λ가 정한다, 모두 ±1)", "the list of answers one pair carries (set by λ, all ±1)"), 0, 16, w - 4);
    const NM = [["X", "A(θ)"], ["X′", "A(θ′)"], ["Y", "B(φ)"], ["Y′", "B(φ′)"]], bw = Math.min(74, (w - 30) / 4 - 6);
    NM.forEach(([nm, sub], i) => { const x = 22 + i * (bw + 6);
      ctx.save(); ctx.strokeStyle = c.ok; ctx.lineWidth = 1.4; ctx.strokeRect(x, 24, bw, 22); ctx.restore();
      txt(ctx, `${nm} = ${pm(S.L[i])}`, x + bw / 2, 40, { color: c.ok, size: 12, w: "700", align: "center", mono: true });
      txt(ctx, sub, x + bw / 2, 58, { color: c.muted, size: 10, align: "center" }); });
    const [X1, X2, Y1, Y2] = S.L, sv = X1 * (Y1 + Y2) + X2 * (Y1 - Y2);
    const fx = sd ? 22 + 4 * (bw + 6) + 24 : 22, fy = sd ? 40 : 84;
    badge(ctx, fx - 11, fy - 4, 2, c);
    const ex = runs(ctx, [["X(Y + Y′) + X′(Y − Y′) = ", c.ink], [`(${pm(X1)})(${pn(Y1 + Y2)}) + (${pm(X2)})(${pn(Y1 - Y2)})`, c.ok], [" = ", c.ink], [pn(sv), c.ok, "700"]], fx + 2, fy, { size: 11.5, mono: true });
    if (ex + 70 < w) txt(ctx, tr("→ 늘 ±2", "→ always ±2"), ex + 8, fy, { color: c.ink, size: 11.5, w: "700" });
    /* 아래 두 판 / the two panels below */
    const P = panels(w, h - top, 2, 20, 240).map(q => ({ ...q, y: q.y + top }));
    { const p = P[0], box = { l: p.x + 44, t: p.y + 52, w: p.w - 62, h: p.h - 90 };
      const { X, Y } = axes(ctx, c, box, [0, 180], [-1.05, 1.05], { xt: [0, 45, 90, 135, 180].map(v => [v, v + "°"]), yt: [-1, 0, 1], xlabel: tr("각도 차 |θ − φ|", "angle difference |θ − φ|") });
      txt(ctx, "E", p.x + 6, Y(0.5) + 4, { color: c.muted, size: 11.5, w: "600" });
      const q = [], l = []; for (let i = 0; i <= 360; i++) { const d = i / 2; q.push([X(d), Y(Eq(d))]); l.push([X(d), Y(El(d))]); }
      line(ctx, l, c.ok, 2.2, [6, 4]); line(ctx, q, c.fa, 2.4);
      /* ③ LHV 직선, ④ QM cosine (범례) / ③ the LHV straight line, ④ the QM cosine (legend) */
      badge(ctx, p.x + 9, p.y + 12, 4, c); chip(ctx, c, p.x + 22, p.y + 16, "line", c.fa, tr("QM ψ⁻: E = −cos 2(θ − φ)", "QM ψ⁻: E = −cos 2(θ − φ)"), c.ink);
      badge(ctx, p.x + 9, p.y + 30, 3, c); chip(ctx, c, p.x + 22, p.y + 34, "dash", c.ok, tr("LHV model: 직선", "LHV model: straight line"), c.ink);
      /* ⑤ α와 3α의 점, |E| 값 / ⑤ points at α and 3α with their |E| */
      [S.a, 3 * S.a].forEach((d, k) => { const dd = d % 180, eq = Eq(dd), el = El(dd);
        dot(ctx, X(dd), Y(eq), 5, c.fa, c.ink); dot(ctx, X(dd), Y(el), 5, c.ok, c.ink);
        if (k === 0) { ltxt(ctx, c, eq.toFixed(2), X(dd) + 8, Y(eq) + 14, { color: c.fa, size: 10.5, w: "700", mono: true }); ltxt(ctx, c, el.toFixed(2), X(dd) - 8, Y(el) - 6, { color: c.ok, size: 10.5, w: "700", mono: true, align: "right" }); }
      }); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 52, w: p.w - 62, h: p.h - 90 };
      fitTxt(ctx, tr("설정 θ = 0, θ′ = 2α, φ = α, φ′ = −α의 |S|", "|S| for settings θ = 0, θ′ = 2α, φ = α, φ′ = −α"), p.x + 4, p.y + 16, p.w - 8, { color: c.ink, size: 12, w: "700" });
      const { X, Y } = axes(ctx, c, box, [0, 90], [0, 3.2], { xt: [0, 22.5, 45, 67.5, 90].map(v => [v, v + "°"]), yt: [0, 1, 2, 2.83].map(v => [v, v === 2.83 ? "2√2" : v + ""]), xlabel: tr("설정 각 α", "setting angle α") });
      txt(ctx, "|S|", box.l - 14, box.t - 8, { color: c.muted, size: 11.5 });
      redWash(ctx, c, [[box.l, Y(3.2)], [box.l + box.w, Y(3.2)], [box.l + box.w, Y(2)], [box.l, Y(2)]]);
      line(ctx, [[box.l, Y(2)], [box.l + box.w, Y(2)]], c.ink, 1.4, [5, 4]);
      ltxt(ctx, c, tr("LHV 한계 |S| = 2", "LHV bound |S| = 2"), box.l + box.w - 4, Y(2) + 15, { color: c.ink, size: 10.5, align: "right", w: "600" });
      txt(ctx, tr("|S| > 2: LHV 불가", "|S| > 2: no LHV"), box.l + box.w - 4, Y(3.2) + 13, { color: c.fa, size: 10.5, align: "right", w: "700" });
      const q = [], l = []; for (let i = 0; i <= 180; i++) { const a = i / 2; q.push([X(a), Y(Sof(Eq, a))]); l.push([X(a), Y(Sof(El, a))]); }
      line(ctx, l, c.ok, 2.2, [6, 4]); line(ctx, q, c.fa, 2.4);
      const sq = Sof(Eq, S.a), sl = Sof(El, S.a);
      dot(ctx, X(S.a), Y(sq), 6, c.fa, c.ink); dot(ctx, X(S.a), Y(sl), 6, c.ok, c.ink);
      const rt = S.a > 60, ax = X(S.a) + (rt ? -10 : 10), al = rt ? "right" : "left";
      ltxt(ctx, c, sq.toFixed(2), ax, Y(sq) - 8, { color: c.fa, size: 11, w: "700", mono: true, align: al });
      ltxt(ctx, c, sl.toFixed(2), ax, Y(sl) + (Math.abs(sq - sl) < 0.3 ? 20 : -8), { color: c.ok, size: 11, w: "700", mono: true, align: al });
      badge(ctx, X(S.a) + (rt ? 12 : -12), Y(sq) - 14, 5, c); }
  });
  function upd() { $("r5").textContent = `α = ${S.a}° (θ = 0, θ′ = ${2 * S.a}°, φ = ${S.a}°, φ′ = ${-S.a}°): |S_QM| = ${Sof(Eq, S.a).toFixed(3)}, |S_LHV| = ${Sof(El, S.a).toFixed(3)}\n${tr("한계", "bound")} 2, ${tr("최대", "max")} 2√2 = 2.828`; paint(f); }
  bindRange("i5a", "o5a", v => v.toFixed(1) + "°", v => { S.a = v; upd(); });
  /* 다른 답 목록: 넷을 무작위로 / another list: four random answers */
  $("b5new").addEventListener("click", () => { S.L = S.L.map(() => (S.rng.u() < 0.5 ? 1 : -1)); upd(); });
  S.a = +$("i5a").value; upd();
})();

/* ───────────── 8절: visibility로 S (이론: 예시 점 V₄₅ = 0.80, 0.40). 번호 badge = 글의 1–3
   §8 S from the visibilities (theory: example points V₄₅ = 0.80, 0.40). Badges = items 1–3 of the text ───────────── */
(function () {
  const S = { V0: 1 };
  const f = fig("cv7", w => (w >= 640 ? 320 : 350), (ctx, w, h, c) => {
    const rows = legend(ctx, c, [["line", c.fa, tr("ψ⁻ 꼴 source: |S| = √2(V₀ + V₄₅)", "ψ⁻-type source: |S| = √2(V₀ + V₄₅)"), c.ink], ["dash", c.ink, tr("Bell 한계 |S| = 2 (표준 각도)", "Bell bound |S| = 2 (standard angles)"), c.ink]], 50, 14, w - 60);
    const box = { l: 50, t: 34 + rows * 15, w: w - 66, h: h - 72 - rows * 15 };
    const { X, Y } = axes(ctx, c, box, [0, 1], [1, 3], { xt: [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => [v, v.toFixed(1)]), yt: [1, 1.5, 2, 2.5, 2.83].map(v => [v, v === 2.83 ? "2√2" : v + ""]), xlabel: tr("D/A visibility V₄₅", "D/A visibility V₄₅") });
    txt(ctx, "|S|", box.l - 14, box.t - 8, { color: c.muted, size: 11.5 });
    redWash(ctx, c, [[box.l, Y(3)], [box.l + box.w, Y(3)], [box.l + box.w, Y(2)], [box.l, Y(2)]]);
    txt(ctx, tr("|S| > 2: Bell 부등식 위반", "|S| > 2: Bell inequality violated"), box.l + 8, Y(3) + 14, { color: c.fa, size: 10.5, w: "700" });
    line(ctx, [[box.l, Y(2)], [box.l + box.w, Y(2)]], c.ink, 1.4, [5, 4]);
    line(ctx, [[X(0), Y(R2 * S.V0)], [X(1), Y(R2 * (S.V0 + 1))]], c.fa, 2.4);
    /* ① 직선 이름 / ① the line's label */
    const xl = 0.93, yl = R2 * (S.V0 + xl); badge(ctx, X(xl), Y(yl) + 16, 1, c);
    /* ② S = 2가 되는 V₄₅ = √2 − V₀ / ② the V₄₅ where S = 2 */
    const th = Math.SQRT2 - S.V0;
    if (th >= 0 && th <= 1) { line(ctx, [[X(th), Y(1)], [X(th), Y(2)]], c.muted, 1.2, [3, 3]); dot(ctx, X(th), Y(2), 3.5, c.bg, c.ink);
      ltxt(ctx, c, `V₄₅ = √2 − V₀ = ${th.toFixed(3)}`, X(th) + 6, Y(1.12), { color: c.ink, size: 10.5, w: "600" }); badge(ctx, X(th) - 12, Y(1.12) - 4, 2, c); }
    /* ③ 예시 점 둘: 위반이면 빨강, 아니면 회색 / ③ two example points: red if violated, grey if not */
    const ex = [0.8, 0.4];
    ex.forEach(v => { const s = R2 * (S.V0 + v); dot(ctx, X(v), Y(s), 5.5, s > 2 ? c.fa : c.muted, c.ink); });
    const lx = X(0.5), ly0 = Y(1.62);
    badge(ctx, lx - 12, ly0 - 4, 3, c);
    ex.forEach((v, i) => { const s = R2 * (S.V0 + v), ok = s > 2; dot(ctx, lx + 6, ly0 + i * 16 - 4, 4.5, ok ? c.fa : c.muted, c.ink);
      txt(ctx, `V₄₅ = ${v.toFixed(2)} → |S| = ${s.toFixed(2)} ${ok ? tr("(위반)", "(violated)") : tr("(위반 아님)", "(not violated)")}`, lx + 16, ly0 + i * 16, { color: c.ink, size: 10.5 }); });
  });
  function upd() { const need = Math.SQRT2 - S.V0;
    $("r7").textContent = `V₀ = ${S.V0.toFixed(2)}: |S| > 2 ${tr("이려면", "needs")} V₄₅ > ${need.toFixed(3)}\n` +
      `V₄₅ = 0.80: |S| = ${(R2 * (S.V0 + 0.8)).toFixed(3)} · V₄₅ = 0.40: |S| = ${(R2 * (S.V0 + 0.4)).toFixed(3)}`; paint(f); }
  bindRange("i7a", "o7a", v => v.toFixed(2), v => { S.V0 = v; upd(); });
  S.V0 = +$("i7a").value; upd();
})();
