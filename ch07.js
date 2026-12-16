/* 7장 SPDC 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 7 SPDC figures (shared by both languages). Load after assets/qlfig.js */
"use strict";
const D7 = CH07_DATA.sets;

/* BBO refractive index (BBO_index.m과 같은 coefficient, λ는 µm) / BBO indices (same coefficients as BBO_index.m, λ in µm) */
function bbo(lam) {
  const l2 = lam * lam;
  return [Math.sqrt(2.7359 + 0.01878 / (l2 - 0.01822) - 0.01354 * l2), Math.sqrt(2.3753 + 0.01224 / (l2 - 0.01667) - 0.01516 * l2)];
}
const neTheta = (no, ne, th) => 1 / Math.sqrt(Math.cos(th) ** 2 / (no * no) + Math.sin(th) ** 2 / (ne * ne));
/* pump λp에서 collinear degenerate Type I 각: ne(θ, λp) = no(2λp)
   Collinear degenerate Type I angle for pump λp: ne(θ, λp) = no(2λp) */
function thPM(lp) { const [no1] = bbo(2 * lp), [no2, ne2] = bbo(lp); return Math.asin(Math.sqrt((no1 ** -2 - no2 ** -2) / (ne2 ** -2 - no2 ** -2))); }
/* SPDC spectrum: signal λs (µm), pump λp (µm), 각 θ (rad), 길이 L (mm) → sinc²(ΔkL/2)
   SPDC spectrum: signal λs (µm), pump λp (µm), angle θ (rad), length L (mm) → sinc²(ΔkL/2) */
function spdcS(ls, lp, th, L) {
  const li = 1 / (1 / lp - 1 / ls), [nop, nep] = bbo(lp);
  const x = Math.PI * 1e3 * (neTheta(nop, nep, th) / lp - bbo(ls)[0] / ls - bbo(li)[0] / li) * L;
  return Math.abs(x) < 1e-9 ? 1 : (Math.sin(x) / x) ** 2;
}
/* filter: 윗면이 평평한 10 nm 띠, 기울이면 λ0√(1 − sin²θ/1.9²) (FBH800-10 그림에 맞춘 n* = 1.9)
   Filter: flat-top 10 nm band; tilting moves it to λ0√(1 − sin²θ/1.9²) (n* = 1.9 fitted to the FBH800-10 plot) */
const fCen = (l0, deg) => l0 * Math.sqrt(1 - (Math.sin(deg * Math.PI / 180) / 1.9) ** 2);
const fT = (l, c) => 0.95 * Math.exp(-(((l - c) / 5) ** 8) * Math.LN2);
const NO810 = bbo(0.810)[0], TH405 = thPM(0.405), DEG = 180 / Math.PI;
/* 오차 함수 (Abramowitz–Stegun 7.1.26) / error function */
function erf(x) { const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a)); }
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
const sd = a => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
const decades = (a, b) => { const out = []; for (let e = Math.ceil(a - 1e-9); e <= b + 1e-9; e++) out.push([e, "10" + String(e).split("").map(ch => SUP[ch]).join("")]); return out; };
/* 2025 기준 값 (tools/ch07_data.py) / 2025 reference values (tools/ch07_data.py) */
const R25 = { r1: 82428, r2: 24603, c0: 482.8, c14: 3.95, true: 478.7, tau: 1e-9 };
/* 이론 부분의 교과서 숫자 (6절, 8절; tools/ch07_theory_numbers.py 5번) / textbook numbers for the theory part (§6, §8; item 5 of tools/ch07_theory_numbers.py) */
const T0 = { r1: 1e5, r2: 5e4, true: 1000 };

/* ───────────── 1절: 에너지 보존과 두 filter / §1 energy conservation and the two filters ───────────── */
(function () {
  const S = { lp: 405, t1: 0, t2: 0, l0: 810 };
  function rates(lp, c1, c2) {
    const th = thPM(lp / 1000); let s1 = 0, s2 = 0, cc = 0;
    for (let l = 720; l <= 920; l += 0.1) { const s = spdcS(l / 1000, lp / 1000, th, 3), li = 1 / (1 / lp - 1 / l); s1 += s * fT(l, c1); s2 += s * fT(l, c2); cc += s * fT(l, c1) * fT(li, c2); }
    return [s1, s2, cc];
  }
  const REF = rates(405, 810, 810);
  let R = null;
  const f = fig("cv1", w => (w >= 640 ? 330 : 360), (ctx, w, h, c) => {
    const box = { l: 46, t: 26, w: w - 62, h: h - 96 }, x0 = 770, x1 = 850, lp = S.lp, th = thPM(lp / 1000), c1 = fCen(S.l0, S.t1), c2 = fCen(S.l0, S.t2);
    const { X, Y } = axes(ctx, c, box, [x0, x1], [0, 1.08], { xt: niceTicks(x0, x1, 8, v => v.toFixed(0)), yt: [0, 0.5, 1], xlabel: tr("wavelength λ (nm)", "wavelength λ (nm)"), ylabel: tr("상대 세기 / transmittance", "relative / transmission") });
    const sp = [], t1 = [], t2 = [], t2p = [], ov = [];
    for (let i = 0; i <= 400; i++) { const l = x0 + i / 400 * (x1 - x0), s = spdcS(l / 1000, lp / 1000, th, 3), li = 1 / (1 / lp - 1 / l);
      sp.push([X(l), Y(s)]); t1.push([X(l), Y(fT(l, c1))]); t2.push([X(l), Y(fT(l, c2))]); t2p.push([X(l), Y(fT(li, c2))]); ov.push([X(l), Y(s * fT(l, c1) * fT(li, c2))]); }
    ctx.save(); ctx.fillStyle = c.vio; ctx.globalAlpha = 0.14; ctx.beginPath(); sp.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.lineTo(X(x1), Y(0)); ctx.lineTo(X(x0), Y(0)); ctx.fill(); ctx.restore();
    line(ctx, sp, c.vio, 1.6);
    ctx.save(); ctx.fillStyle = c.ok; ctx.globalAlpha = 0.45; ctx.beginPath(); ov.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.lineTo(X(x1), Y(0)); ctx.lineTo(X(x0), Y(0)); ctx.fill(); ctx.restore();
    line(ctx, t1, c.sig, 2); line(ctx, t2, c.ok, 2); line(ctx, t2p, c.ok, 1.4, [5, 4]);
    const dg = 2 * lp; line(ctx, [[X(dg), box.t], [X(dg), box.t + box.h]], c.muted, 1, [2, 3]); txt(ctx, `2λp = ${dg.toFixed(1)}`, X(dg) + 4, box.t + 10, { color: c.muted, size: 10.5 });
    txt(ctx, tr("보라 = pair spectrum · 파랑 = filter 1 · 초록 = filter 2", "violet = pair spectrum · blue = filter 1 · green = filter 2"), box.l, box.t + box.h + 46, { color: c.muted, size: 10.5 });
    txt(ctx, tr("초록 점선 = 짝이 filter 2를 지나려면 있어야 할 곳 · 진한 초록 = coincidence", "green dashed = where a photon must be for its partner to pass filter 2 · solid green = coincidences"), box.l, box.t + box.h + 62, { color: c.muted, size: 10.5 });
  });
  function upd() {
    const c1 = fCen(S.l0, S.t1), c2 = fCen(S.l0, S.t2); R = rates(S.lp, c1, c2);
    const pc = 1 / (1 / S.lp - 1 / c1);
    $("r1").textContent = `${tr("filter 중심", "filter centres")} ${c1.toFixed(1)} / ${c2.toFixed(1)} nm · ${tr("degenerate", "degenerate")} 2λp = ${(2 * S.lp).toFixed(1)} nm · ${tr("filter 1 중심의 짝", "partner of filter-1 centre")} = ${pc.toFixed(1)} nm\n` +
      `singles: ${(R[0] / REF[0] * 100).toFixed(0)}%, ${(R[1] / REF[1] * 100).toFixed(0)}% · coincidences: ${(R[2] / REF[2] * 100).toFixed(0)}% (${tr("기준: 405 nm, 810/10 두 장 0°", "reference: 405 nm, both 810/10 at 0°")})`;
    paint(f);
  }
  bindRange("i1p", "o1p", v => v.toFixed(1) + " nm", v => { S.lp = v; upd(); });
  bindRange("i1t1", "o1t1", v => v.toFixed(1) + "°", v => { S.t1 = v; upd(); });
  bindRange("i1t2", "o1t2", v => v.toFixed(1) + "°", v => { S.t2 = v; upd(); });
  bindSeg("g1f", v => { S.l0 = +v; upd(); });
  S.lp = +$("i1p").value; S.t1 = +$("i1t1").value; S.t2 = +$("i1t2").value; upd();
})();

/* ───────────── 2절: SPDC의 quantum model, 두 mode 상태와 pair / §2 quantum model of SPDC, the two-mode state and pairs ───────────── */
/* 긴 글을 폭에 맞게 여러 줄로 (ch12.js와 같은 도구) / wrap a long label to a width (same helper as ch12.js) */
function wrapTxt(ctx, s, x, y, maxW, lh, o = {}) {
  ctx.save(); ctx.font = (o.w || "400") + " " + (o.size || 11.5) + "px " + (o.mono ? FM : FS);
  const words = s.split(" "); let cur = "", n = 0;
  words.forEach(wd => { const t = cur ? cur + " " + wd : wd; if (ctx.measureText(t).width > maxW && cur) { txt(ctx, cur, x, y + n * lh, o); n++; cur = wd; } else cur = t; });
  if (cur) { txt(ctx, cur, x, y + n * lh, o); n++; }
  ctx.restore(); return n;
}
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
  const fv = v => (v === 0 ? "0" : v >= 0.001 ? v.toFixed(3) : sci(v, 1));
  const f = fig("cvQ", w => (w >= 640 ? 400 : 680), (ctx, w, h, c) => {
    const wide = w >= 640, stripH = 104, top = wide ? [{ x: 0, y: 0, w: w * 0.44 - 10, h: h - stripH - 10 }, { x: w * 0.44 + 10, y: 0, w: w * 0.56 - 10, h: h - stripH - 10 }]
      : [{ x: 0, y: 0, w, h: 290 }, { x: 0, y: 300, w, h: h - stripH - 310 }];
    /* (가) 4×4 표: P(n_s, n_i) / (a) the 4×4 grid P(n_s, n_i) */
    { const p = top[0];
      txt(ctx, tr("출력 상태의 확률 P(n_s, n_i)", "probability P(n_s, n_i) of the output state"), p.x + 4, p.y + 13, { color: c.ink, size: 11, w: "600" });
      const cs = Math.min((p.w - 70) / 4, (p.h - 70) / 4), gx = p.x + 52 + (p.w - 60 - 4 * cs) / 2, gy = p.y + 44;
      txt(ctx, tr("n_i (idler) →", "n_i (idler) →"), gx + 2 * cs, gy - 18, { color: c.muted, size: 10.5, align: "center" });
      ctx.save(); ctx.translate(gx - 30, gy + 2 * cs); ctx.rotate(-Math.PI / 2); txt(ctx, tr("n_s (signal) →", "n_s (signal) →"), 0, 0, { color: c.muted, size: 10.5, align: "center" }); ctx.restore();
      for (let a = 0; a < 4; a++) {
        txt(ctx, String(a), gx + (a + 0.5) * cs, gy - 4, { color: c.muted, size: 10.5, align: "center", mono: true });
        txt(ctx, String(a), gx - 8, gy + (a + 0.5) * cs + 4, { color: c.muted, size: 10.5, align: "right", mono: true });
        for (let b = 0; b < 4; b++) { const v = P(a, b), x = gx + b * cs, y = gy + a * cs;
          ctx.save(); ctx.fillStyle = c.bg; ctx.fillRect(x + 1, y + 1, cs - 2, cs - 2);
          if (v > 0) { ctx.globalAlpha = Math.max(0.1, Math.min(1, (LOG10(v) + 17) / 17)); ctx.fillStyle = c.vio; ctx.fillRect(x + 1, y + 1, cs - 2, cs - 2); }
          ctx.restore(); ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, cs - 1, cs - 1);
          const dark = v > 0 && (LOG10(v) + 17) / 17 > 0.55;
          txt(ctx, fv(v), x + cs / 2, y + cs / 2 + 4, { color: v > 0 ? (dark ? "#fff" : c.ink) : c.muted, size: cs > 56 ? 10.5 : 9.5, align: "center", mono: true, w: v > 0 ? "600" : "400" }); } }
      wrapTxt(ctx, S.q ? tr("대각선 |n, n⟩만 켜진다: photon은 pair로만 생긴다", "only the diagonal |n, n⟩ lights up: photons are made only in pairs") : tr("classical, 씨앗 없음: 상태가 |0,0⟩을 떠나지 않는다", "classical, no seed: the state never leaves |0,0⟩"), p.x + 4, gy + 4 * cs + 20, p.w - 8, 13, { color: S.q ? c.vio : c.fa, size: 10.5, w: "600" });
    }
    /* (나) r에 따른 확률 (log-log) / (b) probabilities versus r (log-log) */
    { const p = top[1], lo = -16, x1 = LOG10(1.5);
      const nl = wrapTxt(ctx, tr("빨강 P(1,1), 주황 P(2,2), 보라 점선 ⟨n⟩ = sinh²r", "red P(1,1), orange P(2,2), violet dashed ⟨n⟩ = sinh²r"), p.x + 4, p.y + 13, p.w - 8, 13, { color: c.ink, size: 11, w: "600" });
      const box = { l: p.x + 50, t: p.y + 14 + nl * 13 + 6, w: p.w - 62, h: p.h - 14 - nl * 13 - 6 - 40 };
      const { X, Y } = axes(ctx, c, box, [-4, x1], [lo, 0.5], { xt: decades(-4, 0), yt: decades(lo, 0).filter((_, i) => i % 4 === 0), xlabel: tr("gain r (log)", "gain r (log)") });
      clipBox(ctx, box);
      const a = [], b = [], m = []; for (let i = 0; i <= 300; i++) { const lx = -4 + i / 300 * (x1 + 4), r = 10 ** lx; a.push([X(lx), Y(LOG10(Pnn(r, 1)))]); b.push([X(lx), Y(Math.max(lo - 1, LOG10(Pnn(r, 2))))]); m.push([X(lx), Y(LOG10(sh2(r)))]); }
      if (S.q) { line(ctx, b, c.miss, 2); line(ctx, a, c.fa, 2.2); line(ctx, m, c.vio, 1.6, [6, 4]); }
      const lr = LOG10(S.r); line(ctx, [[X(lr), box.t], [X(lr), box.t + box.h]], c.ink, 1, [3, 3]);
      ctx.restore();
      if (S.q) { const lc = LOG10(rC);
        dot(ctx, X(lc), Y(LOG10(Pnn(rC, 1))), 5.5, c.ok, c.ink); dot(ctx, X(lc), Y(LOG10(Pnn(rC, 2))), 4.5, c.ok, c.ink);
        wrapTxt(ctx, tr(`3 mm BBO, 20 mW: r = ${sci(rC, 2)}`, `3 mm BBO, 20 mW: r = ${sci(rC, 2)}`), X(lc) + 9, Y(LOG10(Pnn(rC, 1))) + 20, Math.min(108, box.l + box.w - X(lc) - 12), 13, { color: c.ok, size: 10.5, w: "600" });
        txt(ctx, tr("기울기 2: r² ∝ pump power", "slope 2: r² ∝ pump power"), X(-3.6), Y(-1.4), { color: c.fa, size: 10.5 });
        txt(ctx, tr("기울기 4: r⁴", "slope 4: r⁴"), X(-1.2), Y(-12.5), { color: c.miss, size: 10.5 });
      } else txt(ctx, tr("classical: 0 (그릴 것이 없다)", "classical: 0 (nothing to draw)"), box.l + box.w / 2, box.t + box.h / 2, { color: c.fa, size: 12, align: "center", w: "700" });
    }
    /* (다) 두 detector 시간선: pair 발사 (만화) / (c) two detector time lines: firing pairs (cartoon) */
    { const y0 = h - stripH + 8, l = 70, rgt = w - 10, ys = y0 + 28, yi = y0 + 70;
      txt(ctx, tr("signal", "signal"), l - 8, ys + 4, { color: c.fa, size: 11, align: "right", w: "600" });
      txt(ctx, tr("idler", "idler"), l - 8, yi + 4, { color: c.miss, size: 11, align: "right", w: "600" });
      line(ctx, [[l, ys], [rgt, ys]], c.line, 1.2); line(ctx, [[l, yi], [rgt, yi]], c.line, 1.2);
      txt(ctx, tr("시간 → (만화: 비율은 실제와 다름)", "time → (cartoon: rates not to scale)"), rgt, y0 + 4, { color: c.muted, size: 10, align: "right" });
      S.ev.forEach(e => { const x = l + e.x * (rgt - l); if (x < l) return;
        line(ctx, [[x, ys + 9], [x, yi - 9]], c.ok, 1, [2, 3]);
        for (let k = 0; k < e.k; k++) { const xx = x + k * 7; line(ctx, [[xx, ys - 9], [xx, ys + 9]], c.fa, 2.4); line(ctx, [[xx, yi - 9], [xx, yi + 9]], c.miss, 2.4); } });
      if (!S.ev.length) txt(ctx, S.q ? tr("▶을 누르면 pair가 나온다", "press ▶ to fire pairs") : tr("씨앗이 없으면 아무것도 오지 않는다", "no seed: nothing ever arrives"), (l + rgt) / 2, (ys + yi) / 2 + 4, { color: c.muted, size: 11, align: "center" });
    }
  });
  function step(dt) {
    S.ev.forEach(e => { e.x -= 0.16 * dt; }); S.ev = S.ev.filter(e => e.x > -0.02);
    if (S.q) { S.acc += 2.2 * dt; while (S.acc >= 1) { S.acc -= 1 + 0.6 * S.rng.u(); S.ev.push({ x: 1, k: S.rng.u() < Math.tanh(S.r) ** 2 ? 2 : 1 }); } }
    return true;
  }
  function upd() { const r = S.r;
    $("rQ").textContent = (S.q ? tr(`r = ${r >= 0.01 ? r.toFixed(3) : sci(r, 2)}: P(0,0) = ${Pnn(r, 0) > 0.9999 ? (1 - sh2(r) / (1 + sh2(r))).toPrecision(9) : Pnn(r, 0).toFixed(3)}, P(1,1) = ${fv(Pnn(r, 1))}, P(2,2) = ${fv(Pnn(r, 2))}, ⟨n_s⟩ = ⟨n_i⟩ = sinh²r = ${fv(sh2(r))}. 대각선 밖은 모두 정확히 0.`,
                                       `r = ${r >= 0.01 ? r.toFixed(3) : sci(r, 2)}: P(0,0) = ${Pnn(r, 0) > 0.9999 ? (1 - sh2(r) / (1 + sh2(r))).toPrecision(9) : Pnn(r, 0).toFixed(3)}, P(1,1) = ${fv(Pnn(r, 1))}, P(2,2) = ${fv(Pnn(r, 2))}, ⟨n_s⟩ = ⟨n_i⟩ = sinh²r = ${fv(sh2(r))}. Every off-diagonal cell is exactly 0.`)
      : tr(`classical, 씨앗 없음: 모든 r에서 electric field가 0이고 상태는 |0,0⟩에 머문다 (P(0,0) = 1).`, `classical, no seed: the fields stay zero for every r and the state stays |0,0⟩ (P(0,0) = 1).`)) +
      "\n" + tr(`3 mm BBO, 20 mW: r = ${sci(rC, 2)} → P(1,1) ≈ r² = ${sci(Pnn(rC, 1), 1)}, P(2,2) ≈ r⁴ = ${sci(Pnn(rC, 2), 1)}.`, `3 mm BBO, 20 mW: r = ${sci(rC, 2)} → P(1,1) ≈ r² = ${sci(Pnn(rC, 1), 1)}, P(2,2) ≈ r⁴ = ${sci(Pnn(rC, 2), 1)}.`);
    paint(f); }
  playLoop(f, $("bQplay"), step, [tr("▶ pair 발사", "▶ Fire pairs"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  bindRange("iQr", "oQr", v => (10 ** v >= 0.01 ? (10 ** v).toFixed(3) : sci(10 ** v, 1)), v => { S.r = 10 ** v; upd(); });
  bindSeg("gQm", v => { S.q = v === "q"; if (!S.q) S.ev = []; upd(); });
  S.r = 10 ** +$("iQr").value; upd();
})();

/* ───────────── 3절: SPDC spectrum과 crystal 각 / §3 SPDC spectrum and crystal angle ───────────── */
(function () {
  const S = { d: 0, L: 3 };
  let curve = null, curveL = null;
  const thru = (d, L) => { const th = TH405 + d / NO810 / DEG; let s = 0; for (let l = 800; l <= 820; l += 0.1) s += spdcS(l / 1000, 0.405, th, L) * fT(l, 810); return s; };
  function makeCurve() { const ref = thru(0, S.L); curve = []; for (let i = 0; i <= 200; i++) { const d = -0.5 + i / 200; curve.push([d, thru(d, S.L) / ref]); } curveL = S.L; }
  const f = fig("cv2", w => (stacked(w, 260, 2, 20) ? 560 : 280), (ctx, w, h, c) => {
    if (curveL !== S.L) makeCurve();
    const P = panels(w, h, 2, 20, 260), th = TH405 + S.d / NO810 / DEG;
    { const p = P[0], box = { l: p.x + 40, t: p.y + 24, w: p.w - 50, h: p.h - 62 };
      const { X, Y } = axes(ctx, c, box, [700, 950], [0, 1.08], { xt: [700, 750, 810, 850, 900, 950].map(v => [v, v + ""]), yt: [0, 0.5, 1], xlabel: tr("signal wavelength λs (nm)", "signal wavelength λs (nm)"), ylabel: "S(λs)" });
      ctx.save(); ctx.fillStyle = c.sig; ctx.globalAlpha = 0.16; ctx.fillRect(X(805), box.t, X(815) - X(805), box.h); ctx.restore();
      const pts = []; for (let i = 0; i <= 500; i++) { const l = 700 + i / 2; pts.push([X(l), Y(spdcS(l / 1000, 0.405, th, S.L))]); }
      line(ctx, pts, c.vio, 2);
      txt(ctx, tr("파란 띠 = 810/10 filter", "blue band = 810/10 filter"), box.l + box.w, box.t + 10, { color: c.sig, size: 10.5, align: "right" }); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 24, w: p.w - 54, h: p.h - 62 };
      const { X, Y } = axes(ctx, c, box, [-0.5, 0.5], [0, 1.1], { xt: [-0.4, -0.2, 0, 0.2, 0.4].map(v => [v, (v > 0 ? "+" : "") + v.toFixed(1) + "°"]), yt: [0, 0.5, 1], xlabel: tr("기울기 Δθ (crystal 밖)", "tilt Δθ (outside)"), ylabel: tr("filter를 지난 singles (상대)", "singles through the filter (relative)") });
      line(ctx, curve.map(([d, v]) => [X(d), Y(v)]), c.vio, 2);
      const here = thru(S.d, S.L) / thru(0, S.L); dot(ctx, X(S.d), Y(here), 6, c.fa, c.ink); }
  });
  function upd() {
    if (curveL !== S.L) makeCurve();
    const th = TH405 + S.d / NO810 / DEG; let a = null, b = null, mx = 0, pk = [];
    let prev = 0, prev2 = 0;
    for (let i = 0; i <= 1000; i++) { const l = 700 + i / 4, v = spdcS(l / 1000, 0.405, th, S.L); if (v >= 0.5 && a === null) a = l; if (v >= 0.5) b = l; mx = Math.max(mx, v); if (i > 1 && prev > v && prev > prev2 && prev > 0.3) pk.push(l - 0.25); prev2 = prev; prev = v; }
    const half = curve.filter(([, v]) => v >= 0.5).map(([d]) => d), here = thru(S.d, S.L) / thru(0, S.L);
    $("r2").textContent = `Δθ = ${S.d >= 0 ? "+" : ""}${S.d.toFixed(3)}° ${tr("(밖)", "(outside)")} = ${(S.d / NO810).toFixed(3)}° ${tr("(안)", "(inside)")} · ` + (mx < 0.3 ? tr("phase matching되는 pair가 거의 없다", "almost no pairs are phase-matched") : `${tr("spectrum 반치폭", "spectrum FWHM")} ${a !== null ? (b - a).toFixed(1) : "–"} nm` + (pk.length >= 2 ? ` · ${tr("peak", "lobes")} ${pk.slice(0, 2).map(v => v.toFixed(0)).join(", ")} nm` : "")) +
      `\n${tr("filter를 지난 singles", "singles through the filter")} ${(here * 100).toFixed(0)}% · ${tr("반으로 줄어드는 기울기", "half-signal tilts")} ${half.length ? (half[0] >= 0 ? "+" : "") + half[0].toFixed(3) + "° … +" + half[half.length - 1].toFixed(3) + "°" : "–"} ${tr("(밖, collinear model)", "(outside, collinear model)")}`;
    paint(f);
  }
  bindRange("i2d", "o2d", v => (v >= 0 ? "+" : "") + v.toFixed(3) + "°", v => { S.d = v; upd(); });
  bindRange("i2L", "o2L", v => v.toFixed(1) + " mm", v => { S.L = v; upd(); });
  S.d = +$("i2d").value; S.L = +$("i2L").value; upd();
})();

/* ───────────── 4절: pump polarization과 λ/2 (model) / §4 pump polarization and the half-wave plate (model) ───────────── */
(function () {
  const S = { phi: 10 };
  const f = fig("cv3", () => 280, (ctx, w, h, c) => {
    const pw = Math.min(w, 420), p = { x: (w - pw) / 2, y: 0, w: pw, h };
    const cx = p.x + p.w * 0.42, cy = p.y + p.h / 2 + 4, r = Math.min(p.w * 0.32, p.h * 0.36), a = 2 * S.phi * Math.PI / 180, k = Math.cos(a) ** 2;
    ctx.save(); ctx.fillStyle = c.sigwash; ctx.strokeStyle = c.sig; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r); ctx.strokeRect(cx - r, cy - r, 2 * r, 2 * r); ctx.restore();
    line(ctx, [[cx, cy - r - 8], [cx, cy + r + 8]], c.muted, 1.2, [5, 4]);
    txt(ctx, tr("extraordinary (수직)", "extraordinary (vertical)"), cx, cy - r - 12, { color: c.muted, size: 10.5, align: "center" });
    arrow(ctx, cx, cy, cx + r * 0.9 * Math.sin(a), cy - r * 0.9 * Math.cos(a), c.vio, 2.6);
    arrow(ctx, cx, cy, cx, cy - r * 0.9 * Math.cos(a), c.ok, 2);
    txt(ctx, tr("pump polarization", "pump polarization"), cx + r * 0.9 * Math.sin(a) + 4, cy - r * 0.9 * Math.cos(a) - 4, { color: c.vio, size: 10.5, w: "600" });
    const bx = p.x + p.w - 40, bh = p.h - 70; ctx.fillStyle = c.wash; ctx.fillRect(bx, p.y + 30, 22, bh); ctx.fillStyle = c.fa; ctx.fillRect(bx, p.y + 30 + bh * (1 - k), 22, bh * k);
    txt(ctx, tr("pair", "pairs"), bx + 11, p.y + 22, { color: c.ink, size: 10.5, align: "center", w: "600" }); txt(ctx, (k * 100).toFixed(0) + "%", bx + 11, p.y + 30 + bh + 14, { color: c.ink, size: 10.5, align: "center", mono: true });
  });
  function upd() {
    $("r3").textContent = `φ = ${S.phi.toFixed(1)}° → ${tr("pump polarization", "pump polarization")} ${(2 * S.phi).toFixed(0)}° ${tr("기울어짐", "from vertical")} → ${tr("pair 비율", "pair rate")} cos²(2φ) = ${(Math.cos(2 * S.phi * Math.PI / 180) ** 2 * 100).toFixed(0)}%`;
    paint(f);
  }
  bindRange("i3a", "o3a", v => v.toFixed(1) + "°", v => { S.phi = v; upd(); });
  S.phi = +$("i3a").value; upd();
})();

/* ───────────── 5절: coincidence 시간선 (만화) / §5 coincidence timeline (cartoon) ───────────── */
(function () {
  const S = { src: "spdc", d: 0, seed: 77 };
  let ev = null;
  function sample() {
    const rng = makeRng(S.seed), T = 1000, e1 = [], e2 = [], pairs = [];
    if (S.src === "spdc") {
      for (let k = 0; k < 9; k++) { const t = 40 + rng.u() * 900, j = (rng.u() - 0.5) * 0.6; pairs.push(t); e1.push({ t: t + j, p: k }); e2.push({ t, p: k }); }
      for (let k = 0; k < 7; k++) e1.push({ t: rng.u() * T, p: -1 });
      for (let k = 0; k < 3; k++) e2.push({ t: rng.u() * T, p: -1 });
    } else { for (let k = 0; k < 14; k++) e1.push({ t: rng.u() * T, p: -1 }); for (let k = 0; k < 11; k++) e2.push({ t: rng.u() * T, p: -1 }); }
    ev = { e1, e2, T };
  }
  const coinc = () => ev.e1.filter(a => ev.e2.some(b => Math.abs(a.t + S.d - b.t) < 1)).length;
  const f = fig("cv4", w => (w >= 640 ? 220 : 240), (ctx, w, h, c) => {
    const l = 70, r = w - 16, X = t => l + t / ev.T * (r - l), y1 = 70, y2 = 150;
    line(ctx, [[l, y1], [r, y1]], c.muted, 1); line(ctx, [[l, y2], [r, y2]], c.muted, 1);
    txt(ctx, tr("detector 1", "detector 1"), 8, y1 + 4, { color: c.sig, size: 11, w: "600" }); txt(ctx, tr("detector 2", "detector 2"), 8, y2 + 4, { color: c.ok, size: 11, w: "600" });
    txt(ctx, `+ delay ${S.d} ns`, 8, y1 + 18, { color: c.muted, size: 10 });
    ev.e2.forEach(b => { ctx.save(); ctx.fillStyle = c.okwash; ctx.fillRect(X(b.t) - 5, y1 - 22, 10, y2 - y1 + 34); ctx.restore(); });
    ev.e1.forEach(a => { if (a.p < 0) return; const b = ev.e2.find(q => q.p === a.p); line(ctx, [[X(a.t + S.d), y1], [X(b.t), y2]], c.line, 1, [2, 3]); });
    ev.e2.forEach(b => line(ctx, [[X(b.t), y2 - 12], [X(b.t), y2 + 12]], c.ok, 2.4));
    ev.e1.forEach(a => { const hit = ev.e2.some(b => Math.abs(a.t + S.d - b.t) < 1); line(ctx, [[X(a.t + S.d), y1 - 12], [X(a.t + S.d), y1 + 12]], hit ? c.ok : c.sig, hit ? 3.4 : 2); if (hit) dot(ctx, X(a.t + S.d), y1 - 18, 4, c.ok); });
    niceTicks(0, ev.T, 5, v => v.toFixed(0)).forEach(([v, s]) => txt(ctx, s + " ns", X(v), h - 18, { color: c.muted, size: 10, align: v >= ev.T ? "right" : "center", mono: true }));
    txt(ctx, tr("옅은 초록 띠 = detector 2 click마다 열리는 창 (실제 ±1 ns, 보이게 넓힘)", "light green bands = window opened by each detector-2 click (really ±1 ns, drawn wider)"), l, 20, { color: c.muted, size: 10.5 });
  });
  function upd() {
    if (!ev) sample();
    const n = coinc(), np = ev.e1.filter(a => a.p >= 0).length;
    $("r4").textContent = `${S.src === "spdc" ? tr("SPDC", "SPDC") : tr("약한 laser", "attenuated laser")} · delay ${S.d} ns · ${tr("이 조각의 coincidence", "coincidences in this strip")}: ${n}` + (S.src === "spdc" ? ` (${tr("짝", "pairs")} ${np})` : "") +
      `\n` + (S.src === "spdc" ? (S.d === 0 ? tr("짝이 모두 창 안에: 대부분 coincidence", "partners line up inside the windows: most are coincidences") : tr("delay가 짝을 떼어 놓았다: 남는 것은 우연뿐", "the delay pulls partners apart: only chance remains")) : tr("짝이 없다: 어느 delay에서든 우연한 coincidence만", "no partners: only chance coincidences at any delay"));
    paint(f);
  }
  bindSeg("g4", v => { S.src = v; sample(); upd(); });
  bindRange("i4d", "o4d", v => v + " ns", v => { S.d = v; upd(); });
  $("b4new").addEventListener("click", () => { S.seed += 101; sample(); upd(); });
  S.d = +$("i4d").value; sample(); upd();
})();

/* ───────────── 6절: delay에 따른 coincidence / §6 coincidences versus delay ───────────── */
/* 같은 그림을 두 번 쓴다: 이론 절 (교과서 숫자)과 실험의 실제 기록 절 (2025 singles와 측정점)
   The same figure is used twice: in the theory section (textbook numbers) and in the lab's real-data section (2025 singles and the measured points) */
function delayFig(id, segId, rangeId, outId, readId, B, real) {
  const S = { src: "spdc", tau: 1 }, SIG = 0.35;
  const win = (d, tau) => 0.5 * (erf((tau - d) / (Math.SQRT2 * SIG)) + erf((tau + d) / (Math.SQRT2 * SIG)));
  const accOf = tau => 2 * tau * 1e-9 * B.r1 * B.r2;
  const Cof = (d, tau) => accOf(tau) + (S.src === "spdc" ? B.true * win(d, tau) / win(0, 1) : 0);
  const f = fig(id, w => (w >= 640 ? 270 : 290), (ctx, w, h, c) => {
    const box = { l: 54, t: 22, w: w - 70, h: h - 60 };
    const { X, Y } = axes(ctx, c, box, [-30, 30], [-0.5, 3.5], { xt: [-30, -20, -14, -10, 0, 10, 14, 20, 30].map(v => [v, v + ""]), yt: decades(0, 3), xlabel: tr("Ch1 delay d (ns)", "Ch1 delay d (ns)"), ylabel: tr("coincidence (/s, log)", "coincidences (/s, log)") });
    const pts = []; for (let i = 0; i <= 600; i++) { const d = -30 + i / 10; pts.push([X(d), Y(LOG10(Cof(d, S.tau)))]); }
    clipBox(ctx, box); line(ctx, pts, S.src === "spdc" ? c.vio : c.miss, 2.2);
    line(ctx, [[box.l, Y(LOG10(accOf(S.tau)))], [box.l + box.w, Y(LOG10(accOf(S.tau)))]], c.miss, 1, [5, 4]); ctx.restore();
    txt(ctx, `2τR₁R₂ = ${accOf(S.tau).toFixed(2)}/s`, box.l + box.w - 4, Y(LOG10(accOf(S.tau))) + 14, { color: c.miss, size: 10.5, align: "right" });
    if (real) {
      [[0, B.c0, 22.96], [14, B.c14, 1.93]].forEach(([d, v, e]) => { line(ctx, [[X(d), Y(LOG10(v + e))], [X(d), Y(LOG10(Math.max(0.5, v - e)))]], c.ink, 1.2); dot(ctx, X(d), Y(LOG10(v)), 5.5, c.ok, c.ink); });
      txt(ctx, tr("초록 점 = 2025 측정 (τ = 1 ns)", "green dots = 2025 data (τ = 1 ns)"), box.l + 6, box.t + 10, { color: c.ok, size: 10.5, w: "600" });
    } else txt(ctx, tr("singles 100,000과 50,000 /s, pair 1000 /s", "singles 100,000 and 50,000 /s, 1000 pairs/s"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 });
  });
  function upd() {
    const acc = accOf(S.tau), c0 = Cof(0, S.tau);
    const shape = S.src === "laser" ? tr("laser: 모든 delay에서 평평", "laser: flat at every delay") : tr("detector jitter 0.35 ns로 그린 peak", "peak drawn with 0.35 ns detector jitter");
    $(readId).textContent = `τ = ${S.tau} ns: ${tr("우연", "accidentals")} 2τR₁R₂ = ${acc.toFixed(2)}/s · d = 0: ${c0.toFixed(1)}/s → CAR = ${(c0 / acc).toFixed(0)}` +
      (real ? `\n2025 (τ = 1 ns): d = 0 ${B.c0}/s, d = 14 ns ${B.c14}/s (${tr("예측", "predicted")} 4.07) · ${shape}` : `\n${shape}`);
    paint(f);
  }
  bindSeg(segId, v => { S.src = v; upd(); });
  bindRange(rangeId, outId, v => v.toFixed(1) + " ns", v => { S.tau = v; upd(); });
  S.tau = +$(rangeId).value; upd();
}
delayFig("cv5", "g5", "i5t", "o5t", "r5", T0, false);
delayFig("cv5d", "g5d", "i5td", "o5td", "r5d", R25, true);

/* ───────────── 10절: 2025 실제 기록의 통계 / §10 statistics of the real 2025 recordings ───────────── */
(function () {
  const S = { set: "d0" };
  const lnFact = n => { let s = 0; for (let k = 2; k <= n; k++) s += Math.log(k); return s; };
  const pois = (k, m) => Math.exp(k * Math.log(m) - m - lnFact(k));
  const f = fig("cv6", w => (stacked(w, 260, 2, 20) ? 580 : 290), (ctx, w, h, c) => {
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
    $("r6").textContent = `${S.set === "d0" ? "delay 0 ns" : "delay 14 ns"}, ${d.length} s: ` + parts.join(" · ") +
      `\n2τR₁R₂ = ${(2e-9 * mean(cols[0]) * mean(cols[1])).toFixed(2)}/s · C/(2τR₁R₂) = ${(mean(cols[2]) / (2e-9 * mean(cols[0]) * mean(cols[1]))).toFixed(1)}`;
    paint(f);
  }
  bindSeg("g6", v => { S.set = v; upd(); });
  upd();
})();

/* ───────────── 7절: g(2)와 CAR, pump power / §7 g(2), CAR and pump power ───────────── */
(function () {
  const S = { lx: 0, tau: 1 };
  const accAt = (x, tau) => 2 * tau * 1e-9 * T0.r1 * T0.r2 * x * x;
  const f = fig("cv7", w => (stacked(w, 260, 2, 20) ? 560 : 280), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 20, 260), x = Math.pow(10, S.lx);
    { const p = P[0], box = { l: p.x + 50, t: p.y + 22, w: p.w - 60, h: p.h - 60 };
      const { X, Y } = axes(ctx, c, box, [-1.5, 2], [-3, 5], { xt: [-1, 0, 1, 2].map(v => [v, v === 0 ? "1×" : "10" + String(v).split("").map(ch => SUP[ch]).join("") + "×"]), yt: decades(-3, 5).filter((_, i) => i % 2 === 0), xlabel: tr("pump power (상대값)", "pump power (relative)"), ylabel: tr("/s (log)", "/s (log)") });
      const t = [], a = []; for (let i = 0; i <= 140; i++) { const lx = -1.5 + i / 40, xx = Math.pow(10, lx); t.push([X(lx), Y(LOG10(T0.true * xx))]); a.push([X(lx), Y(LOG10(accAt(xx, S.tau)))]); }
      clipBox(ctx, box); line(ctx, t, c.vio, 2.2); line(ctx, a, c.miss, 2, [6, 4]); ctx.restore();
      dot(ctx, X(S.lx), Y(LOG10(T0.true * x)), 6, c.vio, c.ink); dot(ctx, X(S.lx), Y(LOG10(accAt(x, S.tau))), 6, c.miss, c.ink);
      txt(ctx, tr("보라 = 진짜 pair (∝ P)", "violet = true pairs (∝ P)"), box.l + 6, box.t + 10, { color: c.vio, size: 10.5, w: "600" });
      txt(ctx, tr("주황 = 우연 (∝ P²)", "orange = accidentals (∝ P²)"), box.l + 6, box.t + 25, { color: c.miss, size: 10.5, w: "600" }); }
    { const p = P[1], box = { l: p.x + 50, t: p.y + 22, w: p.w - 60, h: p.h - 60 }, g = (T0.true * x + accAt(x, S.tau)) / accAt(x, S.tau);
      const bars = [[tr("laser", "laser"), 1, c.muted], [tr("열빛", "thermal"), 2, c.miss], ["SPDC", g, c.vio]];
      const { X, Y } = axes(ctx, c, box, [0, 3], [0, 4], { xt: [], yt: decades(0, 4), ylabel: "g⁽²⁾ (log)" });
      bars.forEach(([nm, v, col], i) => { const y = Y(LOG10(Math.max(1, v))); ctx.fillStyle = col; ctx.fillRect(X(i + 0.2), Math.min(y, Y(0) - 3), X(0.6) - X(0), Math.max(3, Y(0) - y)); txt(ctx, nm, X(i + 0.5), box.t + box.h + 16, { color: c.ink, size: 11, align: "center", w: "600" }); txt(ctx, v < 10 ? v.toFixed(v < 2.5 ? 0 : 1) : v.toFixed(0), X(i + 0.5), Math.min(y, Y(0) - 3) - 6, { color: c.ink, size: 10.5, align: "center", mono: true }); }); }
  });
  function upd() {
    const x = Math.pow(10, S.lx), t = T0.true * x, a = accAt(x, S.tau);
    $("r7").textContent = `pump × ${x < 1 ? x.toFixed(2) : x.toFixed(1)} · ${tr("진짜", "true")} ${t.toFixed(t < 10 ? 1 : 0)}/s · ${tr("우연", "accidental")} ${a < 1 ? a.toFixed(3) : a.toFixed(1)}/s · CAR = ${((t + a) / a).toFixed(0)} · g⁽²⁾ = ${((t + a) / a).toFixed(0)}` +
      `\n${tr("model: singles와 pair가 모두 pump에 비례 (배경 무시), τ", "model: singles and pairs both ∝ pump (background ignored), τ")} = ${S.tau} ns · ${tr("1×에서 R₁ = 100,000/s, R₂ = 50,000/s, pair 1000/s", "at 1×: R₁ = 100,000/s, R₂ = 50,000/s, 1000 pairs/s")}`;
    paint(f);
  }
  bindRange("i7p", "o7p", v => { const x = Math.pow(10, v); return (x < 1 ? x.toFixed(2) : x.toFixed(1)) + "×"; }, v => { S.lx = v; upd(); });
  bindRange("i7t", "o7t", v => v.toFixed(1) + " ns", v => { S.tau = v; upd(); });
  S.lx = +$("i7p").value; S.tau = +$("i7t").value; upd();
})();

/* ───────────── 11절: pump 전류 계단 / §11 pump-current steps ───────────── */
(function () {
  const S = { view: "r2" }, d = D7.pow, M = CH07_DATA.powMeans, bg = M[M.length - 1];
  const f = fig("cv8", w => (stacked(w, 260, 2, 20) ? 580 : 290), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 20, 260), n = d.length;
    { const p = P[0], top = { l: p.x + 50, t: p.y + 22, w: p.w - 60, h: (p.h - 84) * 0.42 }, bot = { l: p.x + 50, t: p.y + 22 + (p.h - 84) * 0.42 + 22, w: p.w - 60, h: (p.h - 84) * 0.58 };
      const a1 = axes(ctx, c, top, [0, n - 1], [0, 130], { xt: [], yt: [0, 60, 120].map(v => [v, v + "k"]), ylabel: "R₁, R₂ (/s)" });
      CH07_DATA.powSteps.forEach(([i0, i1], k) => { ctx.save(); ctx.fillStyle = k % 2 ? c.wash : c.sigwash; ctx.fillRect(a1.X(i0 - 1), top.t, a1.X(i1 - 1) - a1.X(i0 - 1), top.h); ctx.restore(); txt(ctx, CH07_DATA.powCur[k] + "", (a1.X(i0 - 1) + a1.X(i1 - 1)) / 2, top.t + 10, { color: c.ink, size: 9.5, align: "center", mono: true }); });
      line(ctx, d.map((r, i) => [a1.X(i), a1.Y(r[0] / 1e3)]), c.sig, 1.3); line(ctx, d.map((r, i) => [a1.X(i), a1.Y(r[1] / 1e3)]), c.ok, 1.3);
      const a2 = axes(ctx, c, bot, [0, n - 1], [0, 700], { xt: niceTicks(0, n - 1, 5, v => v.toFixed(0)), yt: [0, 350, 700], xlabel: tr("시간 (s) · 칸 위 숫자 = mA", "time (s) · numbers = mA"), ylabel: "C (/s)" });
      line(ctx, d.map((r, i) => [a2.X(i), a2.Y(r[2])]), c.vio, 1.6); }
    { const p = P[1], box = { l: p.x + 50, t: p.y + 24, w: p.w - 60, h: p.h - 62 };
      if (S.view === "r2") {
        const xs = M.map(r => r[2] - bg[2]), ys = M.map(r => r[3]), xm = Math.max(...xs) * 1.1, ym = Math.max(...ys) * 1.15;
        const { X, Y } = axes(ctx, c, box, [0, xm], [0, ym], { xt: niceTicks(0, xm, 4, v => (v / 1000).toFixed(0) + "k"), yt: niceTicks(0, ym, 4, v => v.toFixed(0)), xlabel: tr("R₂ − 배경 (/s)", "R₂ − background (/s)"), ylabel: "C (/s)" });
        const top3 = M.slice(0, 3), k = top3.reduce((s, r) => s + r[3] * (r[2] - bg[2]), 0) / top3.reduce((s, r) => s + (r[2] - bg[2]) ** 2, 0);
        line(ctx, [[X(0), Y(0)], [X(xm), Y(k * xm)]], c.vio, 1.6, [6, 4]);
        M.forEach((r, i) => { dot(ctx, X(xs[i]), Y(ys[i]), 5.5, c.miss, c.ink); txt(ctx, r[0] + "", X(xs[i]) + 7, Y(ys[i]) + 4, { color: c.ink, size: 10, mono: true }); });
        txt(ctx, tr(`점선: C = ${(k * 100).toFixed(2)}% × (R₂ − bg)`, `dashed: C = ${(k * 100).toFixed(2)}% × (R₂ − bg)`), box.l + 6, box.t + 10, { color: c.vio, size: 10.5 });
      } else {
        const { X, Y } = axes(ctx, c, box, [20, 55], [0, 700], { xt: [25, 30, 35, 40, 45, 50].map(v => [v, v + ""]), yt: [0, 350, 700], xlabel: tr("pump 전류 (mA)", "pump current (mA)"), ylabel: "C (/s)" });
        line(ctx, M.map(r => [X(r[0]), Y(r[3])]), c.vio, 1.4);
        M.forEach(r => dot(ctx, X(r[0]), Y(r[3]), 5.5, c.miss, c.ink));
        line(ctx, [[X(31.6), box.t], [X(31.6), box.t + box.h]], c.fa, 1, [4, 3]); txt(ctx, "~31.6 mA", X(31.6) + 4, box.t + 12, { color: c.fa, size: 10.5, mono: true });
      } }
  });
  function upd() {
    const q = M.slice(0, 5).map(r => `${r[0]} mA ${(r[3] / (r[2] - bg[2]) * 100).toFixed(2)}%`);
    $("r8").textContent = `C/(R₂ − bg): ${q.join(" · ")}\n${tr("배경 = 25 mA 값", "background = the 25 mA values")}: R₁ ${bg[1].toFixed(0)}, R₂ ${bg[2].toFixed(0)}, C ${bg[3].toFixed(1)} /s`;
    paint(f);
  }
  bindSeg("g8", v => { S.view = v; upd(); });
  upd();
})();

/* ───────────── 11절: λ/2를 손으로 돌린 2025 기록 / §11 the 2025 traces while the half-wave plate was turned by hand ───────────── */
(function () {
  const S = { set: "hwp45" };
  const f = fig("cv3d", () => 280, (ctx, w, h, c) => {
    const p = { x: 0, y: 0, w, h }, d = D7[S.set], n = d.length, top = { l: p.x + 50, t: p.y + 22, w: p.w - 60, h: (p.h - 84) * 0.42 }, bot = { l: p.x + 50, t: p.y + 22 + (p.h - 84) * 0.42 + 22, w: p.w - 60, h: (p.h - 84) * 0.58 };
    const a1 = axes(ctx, c, top, [0, n - 1], [0, 120], { xt: [], yt: [0, 60, 120].map(v => [v, v + "k"]), ylabel: "R₁, R₂ (/s)" });
    line(ctx, d.map((r, i) => [a1.X(i), a1.Y(r[0] / 1e3)]), c.sig, 1.4); line(ctx, d.map((r, i) => [a1.X(i), a1.Y(r[1] / 1e3)]), c.ok, 1.4);
    const a2 = axes(ctx, c, bot, [0, n - 1], [0, 700], { xt: niceTicks(0, n - 1, 5, v => v.toFixed(0)), yt: [0, 350, 700], xlabel: tr("시간 (s, 손으로 돌리는 중)", "time (s, turning by hand)"), ylabel: "C (/s)" });
    line(ctx, d.map((r, i) => [a2.X(i), a2.Y(r[2])]), c.vio, 1.8);
    txt(ctx, tr("파랑 R₁, 초록 R₂", "blue R₁, green R₂"), top.l + top.w, top.t + 10, { color: c.muted, size: 10, align: "right" });
  });
  function upd() {
    const d = D7[S.set], C = d.map(r => r[2]), R1 = d.map(r => r[0]);
    $("r3d").textContent = `2025 (${S.set === "hwp45" ? tr("45°에서 시작", "start at 45°") : tr("0°에서 시작", "start at 0°")}): C ${Math.min(...C)}–${Math.max(...C)}/s, R₁ ${(Math.min(...R1) / 1e3).toFixed(0)}k–${(Math.max(...R1) / 1e3).toFixed(0)}k/s`;
    paint(f);
  }
  bindSeg("g3", v => { S.set = v; upd(); });
  upd();
})();

/* ───────────── 12절: data 분석 / §12 data analysis ───────────── */
(function () {
  const num = id => { const v = $(id).value.trim(); return v === "" ? NaN : parseFloat(v); };
  let F = null;
  const f = fig("cv11", w => (stacked(w, 260, 2, 20) ? 520 : 260), (ctx, w, h, c) => {
    if (!F) return;
    const P = panels(w, h, 2, 20, 260);
    { const p = P[0], box = { l: p.x + 50, t: p.y + 24, w: p.w - 60, h: p.h - 62 }, mx = Math.max(10, ...F.lasA, ...F.lasC) * 1.15;
      const { X, Y } = axes(ctx, c, box, [0, mx], [0, mx], { xt: niceTicks(0, mx, 4, v => v.toFixed(0)), yt: niceTicks(0, mx, 4, v => v.toFixed(0)), xlabel: "2τR₁R₂ (/s)", ylabel: tr("laser C (/s)", "laser C (/s)") });
      line(ctx, [[X(0), Y(0)], [X(mx), Y(mx)]], c.muted, 1.2, [5, 4]);
      F.lasA.forEach((a, i) => dot(ctx, X(a), Y(F.lasC[i]), 5.5, c.miss, c.ink));
      txt(ctx, tr("점선 = g⁽²⁾ = 1", "dashed = g⁽²⁾ = 1"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 50, t: p.y + 24, w: p.w - 60, h: p.h - 62 };
      if (!F.spX.length) return;
      const xm = Math.max(...F.spX) * 1.1, ym = Math.max(...F.spY) * 1.15;
      const { X, Y } = axes(ctx, c, box, [0, xm], [0, ym], { xt: niceTicks(0, xm, 4, v => (v / 1000).toFixed(0) + "k"), yt: niceTicks(0, ym, 4, v => v.toFixed(0)), xlabel: tr("R₂ − 배경", "R₂ − background"), ylabel: "SPDC C (/s)" });
      if (isFinite(F.k)) line(ctx, [[X(0), Y(0)], [X(xm), Y(F.k * xm)]], c.vio, 1.6, [6, 4]);
      F.spX.forEach((x, i) => dot(ctx, X(x), Y(F.spY[i]), 5.5, c.vio, c.ink)); }
  });
  function upd() {
    const out = [];
    // A
    const r1 = num("a_r1"), r2 = num("a_r2"), c0 = num("a_c0"), c14 = num("a_c14"), tau = num("a_tau") * 1e-9;
    if ([r1, r2, c0, tau].every(isFinite)) {
      const acc = 2 * tau * r1 * r2, tru = c0 - (isFinite(c14) ? c14 : acc);
      $("a_acc").textContent = acc.toFixed(2); $("a_g").textContent = (c0 / acc).toFixed(0); $("a_car").textContent = isFinite(c14) && c14 > 0 ? (c0 / c14).toFixed(0) : "–";
      $("a_eta").textContent = `${(2 * tru / r2 * 100).toFixed(1)}%, ${(2 * tru / r1 * 100).toFixed(1)}%`; $("a_n").textContent = sci(r1 * r2 / (2 * tru));
      out.push(`A. 2τR₁R₂ = ${acc.toFixed(2)}/s ${isFinite(c14) ? `(${tr("측정", "measured")} ${c14})` : ""} · g⁽²⁾ = ${(c0 / acc).toFixed(0)} · η₁ ${(2 * tru / r2 * 100).toFixed(1)}%, η₂ ${(2 * tru / r1 * 100).toFixed(1)}% · ${tr("pair", "pairs")} ≈ ${sci(r1 * r2 / (2 * tru))}/s`);
    }
    // B
    const rows = []; for (let i = 0; i < 6; i++) { const v = ["b_i", "b_r1", "b_r2", "b_c"].map(k => num(k + i)); if (v.every(isFinite)) rows.push({ i, v }); }
    let k = NaN; const spX = [], spY = [];
    if (rows.length >= 2) { const bg = rows[rows.length - 1].v;
      rows.forEach((r, j) => { if (j === rows.length - 1) return; const x = r.v[2] - bg[2]; $("b_q" + r.i).textContent = x > 0 ? (r.v[3] / x * 100).toFixed(2) + "%" : "–"; if (x > 0) { spX.push(x); spY.push(r.v[3]); } });
      const use = spX.map((x, j) => [x, spY[j]]).slice(0, 3); k = use.reduce((s, [x, y]) => s + x * y, 0) / use.reduce((s, [x]) => s + x * x, 0);
      out.push(`B. ${tr("앞 세 단계로 원점을 지나는 직선", "line through 0 from the first three steps")}: C = ${(k * 100).toFixed(2)}% × (R₂ − bg)`); }
    // C
    const lasA = [], lasC = [];
    for (let i = 0; i < 3; i++) { const a = num("c_r1" + i), b = num("c_r2" + i), cc = num("c_c" + i); if ([a, b, cc].every(isFinite)) { const acc = 2e-9 * a * b; $("c_a" + i).textContent = acc.toFixed(1); $("c_g" + i).textContent = (cc / acc).toFixed(2); lasA.push(acc); lasC.push(cc); } else { $("c_a" + i).textContent = "–"; $("c_g" + i).textContent = "–"; } }
    if (lasA.length) out.push(`C. laser g⁽²⁾ = ${lasC.map((cc, i) => (cc / lasA[i]).toFixed(2)).join(", ")} (${tr("1이면 classical 빛", "1 means classical light")}; ${tr("Poisson noise ±1/√C", "Poisson noise ±1/√C")})`);
    F = { lasA, lasC, spX, spY, k };
    $("r11").textContent = out.join("\n");
    paint(f);
  }
  document.querySelectorAll("#s12 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s12 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
