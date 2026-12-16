/* 15장 SQUID 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 15 SQUID figures (shared by both languages). Load after assets/qlfig.js */
"use strict";
const D15 = CH15_DATA, SQ = D15.sq, PHI0 = 2.067833848e-15, KB = 1.380649e-23, HP = 6.62607015e-34, QE = 1.602176634e-19;
const fmt = (v, d = 1) => v.toFixed(d);
/* 이론 절 그림의 예 값 (교과서 숫자, tools/ch15_theory_numbers.py 끝 절) / example values of the theory figures (textbook numbers, last block of tools/ch15_theory_numbers.py) */
const EX = { Icj: 20, Rhalf: 1, IcRN: 40 };
/* RSJ 평균 전압 / RSJ average voltage: SQUID critical current Ic (µA), slope R (Ω) → µV */
const rsj = (I, Ic, R) => (Math.abs(I) <= Ic ? 0 : Math.sign(I) * R * Math.sqrt(I * I - Ic * Ic));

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

/* ───────────── 2절 (1): perfect conductor 대 superconductor, 두 순서 / §2 (1) perfect conductor versus superconductor, two orders ───────────── */
(function () {
  const S = { path: "cool", t: 1 };
  /* 원기둥 둘레의 field line: ψ = x(1 − κR²/r²) 밖, (1 − κ)x 안 (B₀ = 1). 같은 ψ인 곡선을 이분법으로
     field lines around a cylinder: ψ = x(1 − κR²/r²) outside, (1 − κ)x inside (B₀ = 1); curves of equal ψ by bisection */
  const psi = (x, y, R, k) => { const r2 = x * x + y * y; return r2 >= R * R ? x * (1 - k * R * R / r2) : (1 - k) * x; };
  function lineX(c, y, R, k) { let lo = 0, hi = c + R + 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (psi(m, y, R, k) < c) lo = m; else hi = m; } return (lo + hi) / 2; }
  /* 시간 t에서 각 원판의 상태: 온도 비율(0 따뜻 → 1 차가움), magnetic field 비율, 밀어낸 비율 κ / state of each disc at time t */
  function state(t) {
    const cl = u => Math.max(0, Math.min(1, u));
    if (S.path === "cool") { const cold = cl(t / 0.4), fld = cl((t - 0.5) / 0.5); return { cold, fld, kp: 1, ks: 1, stage: t < 0.4 ? 1 : t < 0.5 ? 2 : t < 1 ? 3 : 4 }; }
    const fld = cl(t / 0.4), cold = cl((t - 0.5) / 0.3), ks = cl((t - 0.66) / 0.2);
    return { cold, fld, kp: 0, ks, stage: t < 0.4 ? 1 : t < 0.5 ? 2 : t < 1 ? 3 : 4 };
  }
  const f = fig("cvMe", w => (w >= 600 ? 330 : 560), (ctx, w, h, c) => {
    const side = w >= 600, P = side ? [{ x: 0, y: 0, w: w / 2 - 6, h }, { x: w / 2 + 6, y: 0, w: w / 2 - 6, h }] : [{ x: 0, y: 0, w, h: h / 2 - 6 }, { x: 0, y: h / 2 + 6, w, h: h / 2 - 6 }];
    const st = state(S.t);
    [[P[0], st.kp, tr("perfect conductor (R = 0일 뿐)", "perfect conductor (just R = 0)"), c.ok], [P[1], st.ks, "superconductor", c.sig]].forEach(([p, k, name, colr], j) => {
      const cx = p.x + p.w / 2, cy = p.y + p.h / 2 + 8, R = Math.min(p.w, p.h) * 0.2, sp = Math.min(p.w / 9, 2.4 * R / 4.2);
      ctx.save(); ctx.fillStyle = c.wash; ctx.fillRect(p.x, p.y, p.w, p.h); ctx.restore();
      txt(ctx, name, p.x + 8, p.y + 18, { color: c.ink, size: 12.5, w: "700" });
      /* 원판: 따뜻하면 회색, 차가우면 색 / the disc: grey when warm, coloured when cold */
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.fillStyle = c.muted; ctx.globalAlpha = 0.25 * (1 - st.cold); ctx.fill();
      ctx.fillStyle = colr; ctx.globalAlpha = 0.28 * st.cold; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = st.cold > 0.5 ? colr : c.muted; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      txt(ctx, st.cold > 0.5 ? "T < T_c" : "T > T_c", cx, cy + 4, { color: c.ink, size: 11.5, mono: true, align: "center" });
      /* field line / field lines */
      if (st.fld > 0.01) {
        clipBox(ctx, { l: p.x, t: p.y + 26, w: p.w, h: p.h - 52 }); ctx.globalAlpha = 0.25 + 0.75 * st.fld;
        for (let m = -4; m <= 4; m++) { if (!m) continue; const x0 = (Math.abs(m) - 0.5) * sp, sg = Math.sign(m), pts = [];
          for (let yy = p.y + 26; yy <= p.y + p.h - 26; yy += 3) { const y = yy - cy; pts.push([cx + sg * lineX(x0, y, R, k), yy]); }
          line(ctx, pts, c.vio, 1.6); const q = pts[3]; arrow(ctx, q[0], q[1] + 8, q[0], q[1] - 2, c.vio, 1.6); }
        ctx.restore();
      }
      const inside = st.fld < 0.01 ? tr("magnetic field 없음", "no field yet") : k > 0.98 ? tr("안: B = 0", "inside: B = 0") : st.cold > 0.5 && j === 0 ? tr("안: B가 갇혔다", "inside: B frozen in") : st.cold > 0.5 && k > 0.02 ? tr("B를 밀어내는 중", "pushing B out") : tr("안: B가 지나간다 (보통 금속)", "inside: B passes (normal metal)");
      txt(ctx, inside, cx, p.y + p.h - 8, { color: k > 0.98 && st.fld > 0.01 ? c.ok : c.ink, size: 12, w: "600", align: "center" });
    });
  });
  const STEP = {
    cool: [tr("1 · 식힌다: 두 원판 모두 T_c 아래로. 아직 magnetic field가 없다.", "1 · Cool: both discs go below T_c. No field yet."),
           tr("2 · 잠시 기다린다.", "2 · Wait."),
           tr("3 · magnetic field를 켠다: perfect conductor 안에서는 E = 0이므로 ∂B/∂t = 0. 안의 B는 0에 머문다. superconductor도 B를 밖에 둔다.", "3 · Switch on the field: inside the perfect conductor E = 0, so ∂B/∂t = 0 and B stays at 0. The superconductor keeps it out too."),
           tr("끝: 둘 다 안의 B = 0. 이 순서로는 둘을 구별할 수 없다.", "End: B = 0 inside both. This order cannot tell them apart.")],
    field: [tr("1 · magnetic field를 켠다: 둘 다 아직 보통 금속이라 B가 그대로 지나간다.", "1 · Switch on the field: both are still normal metals, so B passes straight through."),
            tr("2 · 잠시 기다린다.", "2 · Wait."),
            tr("3 · 식힌다: perfect conductor는 R = 0이 되는 순간의 B를 가둔다 (∂B/∂t = 0). superconductor는 T_c를 지나며 B를 밀어낸다: Meissner effect.", "3 · Cool: the perfect conductor freezes the B it had when R became 0 (∂B/∂t = 0). The superconductor pushes B out as it crosses T_c: the Meissner effect."),
            tr("끝: perfect conductor 안에는 B가 남고 superconductor 안은 B = 0. 끝 상태가 순서와 상관없는 것은 superconductor뿐이다.", "End: B stays inside the perfect conductor, B = 0 inside the superconductor. Only the superconductor ends in the same state whatever the order.")]
  };
  function upd(repaint = true) { const st = state(S.t); $("rMe").textContent = STEP[S.path][st.stage - 1]; $("oMeT").textContent = S.t.toFixed(2); $("iMeT").value = S.t; if (repaint) paint(f); }
  const pl = playLoop(f, $("bMePlay"), dt => { if (S.t >= 1) S.t = 0; S.t = Math.min(1, S.t + dt / 4.5); upd(false); return S.t < 1; }, [tr("▶ 돌리기", "▶ Run"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  bindSeg("gMePath", v => { S.path = v; S.t = 1; upd(); });
  bindRange("iMeT", "oMeT", v => v.toFixed(2), v => { S.t = v; upd(); });
  upd();
})();

/* ───────────── 2절 (2): 닫힌 길을 도는 phase / §2 (2) the phase around a closed path ───────────── */
(function () {
  const S = { mode: "ring", F: 1.37, r: 0.7 }, NH = 16, RI = 0.42;
  let raf = 0;
  /* 길이 감싸는 magnetic flux (Φ₀ 단위): 고리는 구멍의 flux 그대로, 원판은 반지름² 비례 / flux enclosed by the path (in Φ₀) */
  const rp = () => (S.mode === "ring" ? RI + (1 - RI) * (0.12 + 0.76 * S.r) : 0.94 * S.r);
  const wind = () => (S.mode === "ring" ? S.F : S.F * rp() * rp());
  const H = w => (w >= 640 ? 340 : 600);
  const f = fig("cvPh", H, (ctx, w, h, c) => {
    const side = w >= 640, A = side ? { x: 0, y: 0, w: w * 0.55, h } : { x: 0, y: 0, w, h: 340 }, B = side ? { x: w * 0.55 + 16, y: 0, w: w * 0.45 - 16, h } : { x: 0, y: 352, w, h: h - 352 };
    const cx = A.x + A.w / 2, cy = A.y + A.h / 2 + 8, Ro = Math.min(A.w, A.h - 40) * 0.4, W = wind(), n = Math.round(W), ok = Math.abs(W - n) < 0.02;
    /* 몸체 / the body */
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, Ro, 0, 2 * Math.PI); if (S.mode === "ring") ctx.arc(cx, cy, Ro * RI, 0, 2 * Math.PI, true);
    ctx.fillStyle = c.sig; ctx.globalAlpha = 0.16; ctx.fill("evenodd"); ctx.globalAlpha = 1; ctx.strokeStyle = c.sig; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
    /* magnetic flux 표시 ⊙: 고리는 구멍 안, 원판은 몸 전체 / flux marks ⊙: in the hole for the ring, everywhere for the disc */
    const nd = Math.round(Math.min(3, S.F) * 6), rr = S.mode === "ring" ? Ro * RI * 0.75 : Ro * 0.85;
    for (let i = 0; i < nd; i++) { const a = i * 2.399, rad_ = rr * Math.sqrt((i + 0.5) / Math.max(nd, 1)); const x = cx + rad_ * Math.cos(a), y = cy + rad_ * Math.sin(a); dot(ctx, x, y, 3.2, null, c.vio); dot(ctx, x, y, 1, c.vio); }
    /* 닫힌 길과 phase 시곗바늘 / the closed path and the phase clock hands */
    const R = rp() * Ro; ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
    const hr = Math.max(3.5, Math.min(10, 0.42 * 2 * Math.PI * R / NH));
    for (let k = 0; k < NH; k++) { const a = -2 * Math.PI * k / NH, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), th = 2 * Math.PI * W * k / NH;
      dot(ctx, x, y, hr, c.bg, c.muted); line(ctx, [[x, y], [x + hr * 0.9 * Math.sin(th), y - hr * 0.9 * Math.cos(th)]], c.ink, 1.6); }
    /* 한 바퀴 뒤의 바늘을 처음과 비교 / the hand after one full turn against the start */
    const big = 20, x0 = cx + Ro + 8 - 14, y0 = cy, th1 = 2 * Math.PI * W;
    line(ctx, [[cx + R + hr, cy], [x0 + 14, cy]], c.muted, 1, [2, 3]);
    dot(ctx, x0 + big + 14, y0, big, c.bg, ok ? c.ok : c.fa);
    line(ctx, [[x0 + big + 14, y0], [x0 + big + 14, y0 - big * 0.9]], c.muted, 2);
    line(ctx, [[x0 + big + 14, y0], [x0 + big + 14 + big * 0.9 * Math.sin(th1), y0 - big * 0.9 * Math.cos(th1)]], ok ? c.ok : c.fa, 2.6);
    fitTxt(ctx, ok ? tr("닫힌다 ✓", "closes ✓") : tr("안 닫힌다 ✗", "does not close ✗"), x0 + big + 14, y0 - big - 8, 2 * big + 50, { color: ok ? c.ok : c.fa, size: 11.5, w: "700", align: "center" });
    fitTxt(ctx, tr("작은 바늘 = 길 위 θ, 큰 원 = 한 바퀴 뒤 (회색 = 처음)", "small hands = θ along the path, big dial = after one turn (grey = start)"), A.x + 4, A.y + 14, A.w - 8, { color: c.muted, size: 10.5 });
    /* 오른쪽: 허용된 값 / right: the allowed values */
    if (S.mode === "ring") {
      const box = { l: B.x + 20, t: B.y + B.h * 0.45, w: B.w - 40, h: 1 };
      line(ctx, [[box.l, box.t], [box.l + box.w, box.t]], c.muted, 1.4);
      for (let k = 0; k <= 3; k++) { const x = box.l + box.w * k / 3; dot(ctx, x, box.t, 6, c.ok, c.ink); txt(ctx, `${k} Φ₀`, x, box.t + 24, { color: c.ok, size: 11.5, mono: true, align: "center", w: "600" }); }
      const xf = box.l + box.w * Math.min(3, S.F) / 3; arrow(ctx, xf, box.t - 36, xf, box.t - 8, ok ? c.ok : c.fa, 2.2);
      txt(ctx, `${S.F.toFixed(2)} Φ₀`, xf, box.t - 42, { color: ok ? c.ok : c.fa, size: 12, mono: true, w: "700", align: "center" });
      wrapTxt(ctx, tr("고리 구멍의 flux로 허용된 값 (초록): 0, Φ₀, 2Φ₀, … 길의 반지름은 상관없다", "allowed flux in the hole (green): 0, Φ₀, 2Φ₀, … whatever the path radius"), B.x + 4, B.y + 16, B.w - 8, 14, { color: c.ink, size: 11.5, w: "600" });
    } else {
      const box = { l: B.x + 46, t: B.y + 50, w: B.w - 60, h: B.h - 96 };
      const { X, Y } = axes(ctx, c, box, [0, 1], [0, 3], { xt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), yt: [0, 1, 2, 3].map(v => [v, String(v)]), xlabel: tr("길의 반지름 / 원판 반지름", "path radius / disc radius"), ylabel: tr("감싼 flux / Φ₀", "enclosed flux / Φ₀") });
      [1, 2, 3].forEach(k => line(ctx, [[box.l, Y(k)], [box.l + box.w, Y(k)]], c.ok, 1, [4, 4]));
      const pts = []; for (let i = 0; i <= 100; i++) { const x = i / 100; pts.push([X(x), Y(S.F * (0.94 * x) ** 2)]); } line(ctx, pts, c.fa, 2.2);
      dot(ctx, X(S.r), Y(W), 6, ok ? c.ok : c.fa, c.ink);
      wrapTxt(ctx, tr("원판: 길을 줄이면 감싼 flux가 연속으로 0까지 준다. 정수에 머물 수 없다", "disc: shrinking the path lowers the enclosed flux smoothly to 0; it cannot stay a whole number"), B.x + 4, B.y + 16, B.w - 8, 14, { color: c.ink, size: 11.5, w: "600" });
    }
  });
  function upd() { const W = wind(), n = Math.round(W), ok = Math.abs(W - n) < 0.02;
    let s = tr(`감싼 flux = ${W.toFixed(2)} Φ₀ → 한 바퀴 돌면 phase가 2π × ${W.toFixed(2)} = ${(360 * W).toFixed(0)}° 바뀐다. `, `enclosed flux = ${W.toFixed(2)} Φ₀ → one turn changes the phase by 2π × ${W.toFixed(2)} = ${(360 * W).toFixed(0)}°. `);
    s += ok ? tr(`정수 n = ${n}: ψ가 처음 값으로 돌아온다 (허용).`, `whole number n = ${n}: ψ returns to its start value (allowed).`) : tr("정수가 아니다: 시작점에서 ψ가 두 값을 갖게 된다 (금지).", "not a whole number: ψ would have two values at the start point (forbidden).");
    s += "\n" + (S.mode === "ring" ? tr("고리: 몸 안은 B = 0이라 구멍을 도는 길은 모두 같은 flux를 감싼다. 남는 flux는 nΦ₀만 된다.", "Ring: B = 0 in the body, so every path around the hole encloses the same flux; only nΦ₀ can stay.")
      : tr("원판: 길을 한 점까지 줄일 수 있고 n은 뛰지 못하므로 n = 0, 즉 안의 flux는 0이어야 한다: Meissner effect.", "Disc: the path can shrink to a point and n cannot jump, so n = 0: the flux inside must be 0, the Meissner effect."));
    $("rPh").textContent = s; paint(f); }
  function animate_(key, to, dur) { cancelAnimationFrame(raf); const from = S[key];
    if (REDUCED) { S[key] = to; sync(); upd(); return; }
    const t0 = performance.now(); const loop = t => { const u = Math.min(1, (t - t0) / dur); S[key] = from + (to - from) * u; sync(); upd(); if (u < 1) raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop); }
  function sync() { $("iPhF").value = S.F; $("oPhF").textContent = S.F.toFixed(2); $("iPhR").value = S.r; $("oPhR").textContent = S.r.toFixed(2); }
  bindSeg("gPhMode", v => { S.mode = v; upd(); });
  bindRange("iPhF", "oPhF", v => v.toFixed(2), v => { S.F = v; upd(); });
  bindRange("iPhR", "oPhR", v => v.toFixed(2), v => { S.r = v; upd(); });
  $("bPhSnap").addEventListener("click", () => animate_("F", Math.round(S.mode === "ring" ? S.F : 0), 900));
  $("bPhShrink").addEventListener("click", () => { S.r = 1; animate_("r", 0.05, 2600); });
  S.F = +$("iPhF").value; S.r = +$("iPhR").value; upd();
})();

/* ───────────── 11절: 냉각 중 R(T) / §11 R(T) while cooling ───────────── */
/* diode 식을 두 보정점에 맞추고 전압 → 온도로 푼다 (tools/ch15_theory_numbers.py와 같다)
   fit the diode equation to two calibration points and invert voltage → temperature (as in tools/ch15_theory_numbers.py) */
function diodeModel(V1, T1, V2, T2) {
  const k = KB / QE, a1 = 2 * k * T1, a2 = 2 * k * T2, b1 = V1 + a1 * 2.5 * Math.log(T1), b2 = V2 + a2 * 2.5 * Math.log(T2);
  if (!(T1 > 20 && T2 > 20) || a1 === a2) return null;
  const C = (b2 - b1) / (a1 - a2), Eg = b1 + a1 * C, V = T => Eg - 2 * k * T * (C + 2.5 * Math.log(T));
  const T = v => { let lo = 20, hi = 400; if (v > V(lo) || v < V(hi)) return NaN; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (V(m) > v) lo = m; else hi = m; } return (lo + hi) / 2; };
  return { Eg, C, V, T };
}
(function () {
  const S = { k: 0, sc: "line" }, VI = D15.vi, DM = diodeModel(...[D15.cal[0], D15.cal[1], D15.cal[2], D15.cal[3]]);
  const Tof = q => (S.sc === "model" ? DM.T(q.vd) : q.T);
  const f = fig("cv2", w => (stacked(w, 240, 2, 24) ? 580 : 300), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 240), v = VI[S.k];
    { const p = P[0], box = { l: p.x + 50, t: p.y + 24, w: p.w - 62, h: p.h - 64 }, ym = Math.max(50, ...v.V.map(Math.abs)) * 1.08;
      const { X, Y } = axes(ctx, c, box, [-220, 240], [-ym, ym], { xt: [-200, -100, 0, 100, 200].map(x => [x, x + ""]), yt: niceTicks(-ym, ym, 4, x => x.toFixed(0)), xlabel: tr("전류 I (µA)", "current I (µA)"), ylabel: tr("전압 V (µV)", "voltage V (µV)") });
      v.I.forEach((x, i) => dot(ctx, X(x), Y(v.V[i]), 1.4, c.sig));
      line(ctx, [[X(-10), Y(-10 * v.R0)], [X(10), Y(10 * v.R0)]], c.fa, 3);
      txt(ctx, `${v.k}: ${tr("다이오드", "diode")} ${v.vd.toFixed(3)} V → ${Tof(v).toFixed(1)} K`, box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 24, w: p.w - 56, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [60, 310], [-3, 60], { xt: [77, 100, 150, 200, 250, 300].map(x => [x, x + ""]), yt: [0, 10, 20, 30, 40, 50, 60].map(x => [x, x + ""]), xlabel: S.sc === "model" ? tr("온도 T (K, diode 식 model)", "temperature T (K, diode equation, model)") : tr("온도 T (K, 다이오드 직선 보정)", "temperature T (K, linear diode scale)"), ylabel: "R(0) (Ω)" });
      line(ctx, [[X(77), box.t], [X(77), box.t + box.h]], c.sig, 1, [3, 3]); txt(ctx, "77 K", X(77) + 3, box.t + 10, { color: c.sig, size: 10 });
      if (S.sc === "model") VI.forEach(q => { const tm = DM.T(q.vd); if (Math.abs(tm - q.T) > 1.5) { dot(ctx, X(q.T), Y(q.R0), 3, null, c.muted); arrow(ctx, X(q.T) + 3, Y(q.R0), X(tm) - 5, Y(q.R0), c.muted, 1); } });
      VI.forEach((q, i) => dot(ctx, X(Tof(q)), Y(q.R0), i === S.k ? 7 : 4.5, i === S.k ? c.fa : c.vio, i === S.k ? c.ink : null));
      dot(ctx, X(294.45), Y(D15.air), 5, c.bg, c.muted); txt(ctx, tr(`공기 중 probe ${D15.air} Ω`, `probe in air ${D15.air} Ω`), X(294.45) - 8, Y(D15.air) - 8, { color: c.muted, size: 10, align: "right" }); }
  });
  function upd() { const v = VI[S.k];
    $("r2").textContent = `${v.k} (${v.file}): ${tr("다이오드", "diode")} ${v.vd.toFixed(3)} V → T ≈ ${v.T.toFixed(1)} K ${tr("(직선)", "(line)")}, ${DM.T(v.vd).toFixed(1)} K ${tr("(diode 식 model)", "(diode equation, model)")} · R(0) = ${v.R0.toFixed(2)} Ω` + (isFinite(v.Rhi) && v.Rhi ? ` · ${tr("큰 전류 기울기", "slope at large |I|")} ${v.Rhi.toFixed(2)} Ω` : tr(" · (화면 범위에서 잘림)", " · (clipped by the display range)")); paint(f); }
  bindRange("i2s", "o2s", v => VI[v].k, v => { S.k = v; upd(); });
  bindSeg("g3scale", v => { S.sc = v; upd(); });
  S.k = +$("i2s").value; upd();
})();

/* ───────────── 11절 (실험, 77 K data): Josephson junction V–I / §11 (lab, 77 K data) junction V–I ───────────── */
(function () {
  const S = { Ic: 37, R: 1.15, n: 6 }, d = D15.vi.find(q => q.k === "M10");
  const smooth = (I) => { if (S.n < 0.3) return rsj(I, S.Ic, S.R); let s = 0, w = 0; for (let k = -3; k <= 3; k += 0.25) { const g = Math.exp(-k * k / 2); s += g * rsj(I + k * S.n, S.Ic, S.R); w += g; } return s / w; };
  const f = fig("cv3", w => (w >= 640 ? 300 : 320), (ctx, w, h, c) => {
    const box = { l: 50, t: 24, w: w - 66, h: h - 62 };
    const { X, Y } = axes(ctx, c, box, [-210, 220], [-250, 250], { xt: [-200, -100, -37, 0, 37, 100, 200].map(x => [x, x + ""]), yt: [-200, -100, 0, 100, 200].map(x => [x, x + ""]), xlabel: tr("전류 I (µA)", "current I (µA)"), ylabel: tr("전압 V (µV, offset 뺌)", "voltage V (µV, offset removed)") });
    d.I.forEach((x, i) => dot(ctx, X(x), Y(d.V[i] - SQ.voff), 1.6, c.sig));
    const m = []; for (let i = 0; i <= 430; i++) { const I = -210 + i; m.push([X(I), Y(smooth(I))]); } line(ctx, m, c.fa, 2.2);
    txt(ctx, tr("점 = 77 K 측정 (step 10), 빨강 = RSJ model", "dots = 77 K data (step 10), red = RSJ model"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 });
  });
  function upd() { const Icj = S.Ic / 2, RN = 2 * S.R;
    $("r3").textContent = `SQUID I_c = ${S.Ic.toFixed(1)} µA → ${tr("junction", "junction")} I_c = ${Icj.toFixed(2)} µA · R_N/2 = ${S.R.toFixed(2)} Ω → R_N = ${RN.toFixed(2)} Ω · I_cR_N = ${(Icj * RN).toFixed(1)} µV · ${tr("ac Josephson", "ac Josephson")}: 50 µV → ${(483.6 * 50 / 1000).toFixed(1)} GHz · ${tr("맞춤", "fit")}: ${SQ.IcS} µA, ${SQ.Rhalf} Ω`; paint(f); }
  bindRange("i3i", "o3i", v => v.toFixed(1) + " µA", v => { S.Ic = v; upd(); });
  bindRange("i3r", "o3r", v => v.toFixed(2) + " Ω", v => { S.R = v; upd(); });
  bindRange("i3n", "o3n", v => "σ " + v.toFixed(1) + " µA", v => { S.n = v; upd(); });
  S.Ic = +$("i3i").value; S.R = +$("i3r").value; S.n = +$("i3n").value; upd();
})();

/* ───────────── 4절: Josephson 관계 둘 / §4 the two Josephson relations ───────────── */
(function () {
  const S = { mode: "dc", ph: 60, aa: 2, V: 10.1, tr: [], t: 0 }, KJ = 483.5978;   /* MHz per µV (tools/ch15_theory_numbers.py) */
  const fdisp = () => 0.05 * S.V;                                                 /* 보여 주는 frequency (Hz) / displayed frequency */
  const H = w => (w >= 640 ? 420 : 640);
  const f = fig("cvJJ", H, (ctx, w, h, c) => {
    const side = w >= 640, A = side ? { x: 0, y: 0, w: w * 0.56, h: 250 } : { x: 0, y: 0, w, h: 250 }, B = side ? { x: w * 0.56 + 16, y: 0, w: w * 0.44 - 16, h: 250 } : { x: 0, y: 262, w, h: 200 };
    const T = side ? { x: 0, y: 262, w, h: h - 262 } : { x: 0, y: 474, w, h: h - 474 };
    const ph = S.ph * Math.PI / 180, a = S.aa / 2, sinp = Math.sin(ph);
    /* (가) 장벽과 두 파동 / (a) barrier and the two waves */
    const box = { l: A.x + 10, t: A.y + 40, w: A.w - 20, h: A.h - 80 }, xr = [-a - 2.2, a + 2.2], X = x => box.l + (x - xr[0]) / (xr[1] - xr[0]) * box.w, Y = v => box.t + box.h - v / 1.15 * box.h;
    ctx.save(); ctx.fillStyle = c.sigwash; ctx.fillRect(X(xr[0]), box.t, X(-a) - X(xr[0]), box.h); ctx.fillStyle = "rgba(184,118,26,0.12)"; ctx.fillRect(X(a), box.t, X(xr[1]) - X(a), box.h);
    ctx.fillStyle = c.wash; ctx.fillRect(X(-a), box.t, X(a) - X(-a), box.h); ctx.strokeStyle = c.muted; ctx.strokeRect(X(-a), box.t, X(a) - X(-a), box.h); ctx.restore();
    const L = [], Rr = []; for (let i = 0; i <= 120; i++) { const x = xr[0] + (xr[1] - xr[0]) * i / 120; L.push([X(x), Y(x <= -a ? 1 : Math.exp(-(x + a)))]); Rr.push([X(x), Y(x >= a ? 1 : Math.exp(x - a))]); }
    line(ctx, L, c.sig, 2.2); line(ctx, Rr, c.miss, 2.2);
    txt(ctx, tr("superconductor 1", "superconductor 1"), X(xr[0]) + 4, box.t + 14, { color: c.sig, size: 11, w: "600" });
    txt(ctx, tr("superconductor 2", "superconductor 2"), X(xr[1]) - 4, box.t + 14, { color: c.miss, size: 11, w: "600", align: "right" });
    fitTxt(ctx, tr("얇은 절연체", "thin insulator"), (X(-a) + X(a)) / 2, box.t + box.h + 14, Math.max(40, X(a) - X(-a) + 30), { color: c.muted, size: 10.5, align: "center" });
    txt(ctx, "−a", X(-a), box.t + box.h + 28, { color: c.muted, size: 10, mono: true, align: "center" }); txt(ctx, "a", X(a), box.t + box.h + 28, { color: c.muted, size: 10, mono: true, align: "center" });
    /* phase 시계 / phase clocks */
    const th1 = S.mode === "ac" ? -2 * Math.PI * fdisp() * S.t * 0.5 : 0, th2 = th1 + ph, rc = 15;
    [[X((xr[0] - a) / 2), th1, c.sig, "θ₁"], [X((xr[1] + a) / 2), th2, c.miss, "θ₂"]].forEach(([x, th, colr, lab]) => { const y = Y(0.55);
      dot(ctx, x, y, rc, c.bg, colr); line(ctx, [[x, y], [x + rc * 0.9 * Math.cos(th), y - rc * 0.9 * Math.sin(th)]], colr, 2.4); txt(ctx, lab, x, y + rc + 14, { color: colr, size: 11, align: "center", mono: true }); });
    /* 전류 화살 / current arrow */
    const xm = (X(-a) + X(a)) / 2, yc = Y(0.12), len = 0.42 * Math.max(40, X(a) - X(-a) + 60) * sinp;
    if (Math.abs(len) > 3) arrow(ctx, xm - len / 2, yc, xm + len / 2, yc, c.ok, 3);
    txt(ctx, `I = I_c sin φ = ${sinp.toFixed(2)} I_c`, A.x + A.w / 2, A.y + 18, { color: c.ok, size: 12, mono: true, w: "600", align: "center" });
    /* (나) I 대 φ / (b) I versus φ */
    const bb = { l: B.x + 44, t: B.y + 32, w: B.w - 56, h: B.h - 72 };
    const g = axes(ctx, c, bb, [0, 360], [-1.15, 1.15], { xt: [0, 90, 180, 270, 360].map(v => [v, v + "°"]), yt: [-1, 0, 1].map(v => [v, String(v)]), xlabel: tr("phase 차 φ", "phase difference φ"), ylabel: "I / I_c" });
    const sp = []; for (let i = 0; i <= 180; i++) { const d = i * 2; sp.push([g.X(d), g.Y(Math.sin(d * Math.PI / 180))]); } line(ctx, sp, c.ok, 2.2);
    const pm = ((S.ph % 360) + 360) % 360; dot(ctx, g.X(pm), g.Y(Math.sin(pm * Math.PI / 180)), 6, c.ok, c.ink);
    /* (다) 시간에 따른 I / (c) I versus time */
    const tb = { l: T.x + 44, t: T.y + 30, w: T.w - 56, h: T.h - 66 }, per = 1 / fdisp(), span = 3 * per;
    const q = axes(ctx, c, tb, [0, 3], [-1.15, 1.15], { xt: [0, 1, 2, 3].map(v => [v, String(v)]), yt: [-1, 0, 1].map(v => [v, String(v)]), xlabel: tr("시간 (진동 주기 1/f 단위)", "time (in periods 1/f)"), ylabel: "I(t) / I_c" });
    if (S.mode === "ac" && S.tr.length > 1) { const t1 = S.t, pts = S.tr.filter(p => p[0] >= t1 - span).map(p => [q.X((p[0] - Math.max(0, t1 - span)) / per), q.Y(p[1])]); line(ctx, pts, c.ok, 2); }
    else line(ctx, [[q.X(0), q.Y(sinp)], [q.X(3), q.Y(sinp)]], c.ok, 2, [6, 4]);
    txt(ctx, S.mode === "ac" ? tr(`실제 f = 2eV/h = ${(KJ * S.V / 1000).toFixed(2)} GHz (느리게 보임)`, `real f = 2eV/h = ${(KJ * S.V / 1000).toFixed(2)} GHz (shown slowed down)`) : tr("V = 0: 전류는 일정하다", "V = 0: the current stays constant"), tb.l + tb.w, tb.t - 8, { color: c.ink, size: 11, align: "right", w: "600" });
  });
  const pl = playLoop(f, $("bJJplay"), dt => { if (S.mode !== "ac") { S.mode = "ac"; document.querySelectorAll("#gJJmode button").forEach(b => setPressed(b, b.dataset.v === "ac")); S.tr = []; S.t = 0; }
    S.t += dt; S.ph = (S.ph + 360 * fdisp() * dt) % 360; S.tr.push([S.t, Math.sin(S.ph * Math.PI / 180)]); if (S.tr.length > 2000) S.tr.shift();
    $("iJJp").value = Math.round(S.ph); $("oJJp").textContent = Math.round(S.ph) + "°"; upd(false); return true; }, [tr("▶ V 걸기", "▶ apply V"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  function upd(repaint = true) { const ex = Math.exp(-S.aa), fr = KJ * S.V / 1000;
    $("rJJ").textContent = S.mode === "dc"
      ? tr(`φ = ${Math.round(S.ph)}°: I = I_c sin φ = ${Math.sin(S.ph * Math.PI / 180).toFixed(3)} I_c · 장벽의 겹침 e^(−2αa) = e^(−${S.aa.toFixed(2)}) = ${ex.toFixed(3)} (I_c가 이것에 비례) · V = 0: |I| ≤ I_c인 한 전압 없이 흐른다`,
           `φ = ${Math.round(S.ph)}°: I = I_c sin φ = ${Math.sin(S.ph * Math.PI / 180).toFixed(3)} I_c · barrier overlap e^(−2αa) = e^(−${S.aa.toFixed(2)}) = ${ex.toFixed(3)} (I_c is proportional to it) · V = 0: it flows with no voltage as long as |I| ≤ I_c`)
      : tr(`V = ${S.V.toFixed(1)} µV → dφ/dt = 2eV/ħ, f = 2eV/h = ${fr.toFixed(2)} GHz (q = e라면 ${(fr / 2).toFixed(2)} GHz) · 전류의 평균은 0 · 그림은 약 ${(fr * 1e9 / fdisp()).toExponential(0).replace("e+", " × 10^")}배 느리게`,
           `V = ${S.V.toFixed(1)} µV → dφ/dt = 2eV/ħ, f = 2eV/h = ${fr.toFixed(2)} GHz (q = e would give ${(fr / 2).toFixed(2)} GHz) · the current averages to zero · the figure is slowed down about ${(fr * 1e9 / fdisp()).toExponential(0).replace("e+", " × 10^")} times`);
    if (repaint) paint(f); }
  bindSeg("gJJmode", v => { S.mode = v; if (v === "dc") pl.stop(); S.tr = []; S.t = 0; upd(); });
  bindRange("iJJp", "oJJp", v => v + "°", v => { S.ph = v; S.tr = []; upd(); });
  bindRange("iJJa", "oJJa", v => v.toFixed(2), v => { S.aa = v; upd(); });
  bindRange("iJJv", "oJJv", v => v.toFixed(1) + " µV", v => { S.V = v; S.tr = []; upd(); });
  S.ph = +$("iJJp").value; S.aa = +$("iJJa").value; S.V = +$("iJJv").value; upd();
})();

/* ───────────── 5절 (1): 두 junction의 phase를 더하기 / §5 (1) adding the phases of the two junctions ───────────── */
(function () {
  const S = { F: 0.25, m: 90, trace: [], sweep: false }, Ic = EX.Icj;
  const H = w => (w >= 640 ? 330 : 600);
  const f = fig("cvPz", H, (ctx, w, h, c) => {
    const side = w >= 640, A = side ? { x: 0, y: 0, w: w * 0.48, h } : { x: 0, y: 0, w, h: 320 }, B = side ? { x: w * 0.48 + 16, y: 0, w: w * 0.52 - 16, h } : { x: 0, y: 332, w, h: h - 332 };
    const d = Math.PI * S.F, mb = S.m * Math.PI / 180, p1 = mb + d, p2 = mb - d;
    /* (가) phasor 둘을 이어 붙이기 / (a) two phasors tip to tail */
    const cx = A.x + A.w / 2, cy = A.y + A.h / 2 + 14, U = Math.min(A.w, A.h - 60) * 0.22;
    ctx.save(); ctx.strokeStyle = c.line; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(cx, cy, 2 * U, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
    line(ctx, [[cx - 2.3 * U, cy], [cx + 2.3 * U, cy]], c.muted, 1); line(ctx, [[cx, cy + 2.3 * U], [cx, cy - 2.3 * U]], c.muted, 1);
    txt(ctx, tr("위 = 전류 쪽", "up = current"), cx + 4, cy - 2.3 * U + 10, { color: c.muted, size: 10 });
    const P = (x, y, a) => [x + U * Math.cos(a), y - U * Math.sin(a)];
    const [x1, y1] = P(cx, cy, p1), [x2, y2] = P(x1, y1, p2);
    arrow(ctx, cx, cy, x1, y1, c.sig, 2.6); arrow(ctx, x1, y1, x2, y2, c.miss, 2.6);
    if (Math.hypot(x2 - cx, y2 - cy) > 4) arrow(ctx, cx, cy, x2, y2, c.vio, 3);
    line(ctx, [[x2, y2], [x2, cy]], c.ok, 2, [4, 3]);
    txt(ctx, "e^(iφ₁)", (cx + x1) / 2 + 6, (cy + y1) / 2 - 4, { color: c.sig, size: 11, mono: true });
    txt(ctx, "e^(iφ₂)", (x1 + x2) / 2 + 6, (y1 + y2) / 2 - 4, { color: c.miss, size: 11, mono: true });
    wrapTxt(ctx, tr("파랑 + 주황 = 보라; 초록 점선 = 세로 component = I/I_c · 오른쪽: 점선 = 2|cos πΦ/Φ₀|, 보라 점 = 화살 길이", "blue + orange = violet; green dashed = vertical part = I/I_c · right: dashed = 2|cos πΦ/Φ₀|, violet dots = arrow length"), A.x + 4, A.y + 14, A.w - 8, 13, { color: c.muted, size: 10.5 });
    /* (나) I_c(Φ) / (b) I_c(Φ) */
    const bx = { l: B.x + 46, t: B.y + 32, w: B.w - 58, h: B.h - 72 };
    const g = axes(ctx, c, bx, [0, 2], [0, 2.15], { xt: [0, 0.5, 1, 1.5, 2].map(v => [v, String(v)]), yt: [0, 0.5, 1, 1.5, 2].map(v => [v, String(v)]), xlabel: "Φ / Φ₀", ylabel: tr("SQUID 최대 전류 / I_c", "SQUID max current / I_c") });
    const th = []; for (let i = 0; i <= 200; i++) { const x = i / 100; th.push([g.X(x), g.Y(2 * Math.abs(Math.cos(Math.PI * x)))]); } line(ctx, th, c.muted, 1.2, [4, 4]);
    S.trace.forEach(([x, y]) => dot(ctx, g.X(x), g.Y(y), 2.4, c.vio));
    dot(ctx, g.X(S.F), g.Y(2 * Math.abs(Math.cos(d))), 5.5, c.vio, c.ink);
  });
  function upd(repaint = true) { const z = v => (Math.abs(v) < 0.002 ? 0 : v), d = Math.PI * S.F, mb = S.m * Math.PI / 180, len = 2 * Math.abs(Math.cos(d)), I = z(2 * Math.cos(d) * Math.sin(mb)), Icir = z(Math.cos(mb) * Math.sin(d));
    $("rPz").textContent = tr(`Φ = ${S.F.toFixed(2)} Φ₀: φ₁ − φ₂ = 2πΦ/Φ₀ = ${(360 * S.F).toFixed(0)}° · 보라 화살 길이 2|cos(πΦ/Φ₀)| = ${len.toFixed(3)} → SQUID 임계 전류 ${len.toFixed(3)} × ${Ic} = ${(len * Ic).toFixed(1)} µA\n평균 phase φ̄ = ${S.m}°: I = 2I_c cos(πΦ/Φ₀) sin φ̄ = ${(I * Ic).toFixed(1)} µA, 순환 전류 I_cir = I_c cos φ̄ sin(πΦ/Φ₀) = ${(Icir * Ic).toFixed(1)} µA`,
      `Φ = ${S.F.toFixed(2)} Φ₀: φ₁ − φ₂ = 2πΦ/Φ₀ = ${(360 * S.F).toFixed(0)}° · violet arrow length 2|cos(πΦ/Φ₀)| = ${len.toFixed(3)} → SQUID critical current ${len.toFixed(3)} × ${Ic} = ${(len * Ic).toFixed(1)} µA\nmean phase φ̄ = ${S.m}°: I = 2I_c cos(πΦ/Φ₀) sin φ̄ = ${(I * Ic).toFixed(1)} µA, circulating current I_cir = I_c cos φ̄ sin(πΦ/Φ₀) = ${(Icir * Ic).toFixed(1)} µA`);
    if (repaint) paint(f); }
  const pl = playLoop(f, $("bPzPlay"), dt => { if (!S.sweep) { S.sweep = true; S.trace = []; S.F = 0; S.m = 90; $("iPzM").value = 90; $("oPzM").textContent = "90°"; }
    S.F = Math.min(2, S.F + dt / 3); S.trace.push([S.F, 2 * Math.abs(Math.cos(Math.PI * S.F))]); $("iPzF").value = S.F; $("oPzF").textContent = S.F.toFixed(2); upd(false);
    if (S.F >= 2) { S.sweep = false; return false; } return true; }, [tr("▶ Φ를 0 → 2Φ₀로 훑기", "▶ Sweep Φ from 0 to 2Φ₀"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  bindRange("iPzF", "oPzF", v => v.toFixed(2), v => { S.F = v; S.sweep = false; upd(); });
  bindRange("iPzM", "oPzM", v => v + "°", v => { S.m = v; upd(); });
  S.F = +$("iPzF").value; S.m = +$("iPzM").value; upd();
})();

/* ───────────── 5절: dc SQUID / §5 dc SQUID ───────────── */
(function () {
  const S = { f: 0.25, b: 0.97, I: 45 }, Ic = EX.Icj, R = EX.Rhalf;
  const IcS = (phi, b) => { const D = 1 / (1 + b); return 2 * Ic * (1 - D * (1 - Math.abs(Math.cos(Math.PI * phi)))); };
  const f = fig("cv4", w => (stacked(w, 240, 2, 24) ? 580 : 300), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 240);
    { const p = P[0], box = { l: p.x + 44, t: p.y + 24, w: p.w - 56, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [0, 2], [0, 2.2 * Ic], { xt: [0, 0.5, 1, 1.5, 2].map(x => [x, x + ""]), yt: niceTicks(0, 2.2 * Ic, 4, x => x.toFixed(0)), xlabel: "Φ / Φ₀", ylabel: tr("SQUID I_c (µA)", "SQUID I_c (µA)") });
      const a = [], b0 = []; for (let i = 0; i <= 400; i++) { const x = i / 200; a.push([X(x), Y(IcS(x, S.b))]); b0.push([X(x), Y(IcS(x, 0))]); }
      line(ctx, b0, c.muted, 1.3, [4, 3]); line(ctx, a, c.sig, 2.2); dot(ctx, X(S.f), Y(IcS(S.f, S.b)), 6, c.vio, c.ink);
      txt(ctx, tr("점선 β_L = 0, 실선 고른 β_L", "dashed β_L = 0, solid chosen β_L"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 24, w: p.w - 56, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [0, 80], [0, 80], { xt: [0, 20, 40, 60, 80].map(x => [x, x + ""]), yt: [0, 20, 40, 60, 80].map(x => [x, x + ""]), xlabel: tr("bias 전류 (µA)", "bias current (µA)"), ylabel: "V (µV)" });
      [[0, c.sig], [0.5, c.fa], [S.f, c.vio]].forEach(([phi, col], j) => { const m = []; for (let i = 0; i <= 160; i++) { const I = i / 2; m.push([X(I), Y(rsj(I, IcS(phi, S.b), R))]); } line(ctx, m, col, j === 2 ? 2.4 : 1.6, j === 2 ? null : [5, 3]); });
      line(ctx, [[X(S.I), box.t], [X(S.I), box.t + box.h]], c.ink, 1, [3, 3]);
      [[0, c.sig], [0.5, c.fa], [S.f, c.vio]].forEach(([phi, col]) => dot(ctx, X(S.I), Y(rsj(S.I, IcS(phi, S.b), R)), 4.5, col, c.ink));
      txt(ctx, tr("파랑 Φ = 0, 빨강 Φ₀/2, 보라 고른 Φ", "blue Φ = 0, red Φ₀/2, violet chosen Φ"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
  });
  function upd() { const v0 = rsj(S.I, IcS(0, S.b), R), vh = rsj(S.I, IcS(0.5, S.b), R), vf = rsj(S.I, IcS(S.f, S.b), R);
    $("r4").textContent = `Φ = ${S.f.toFixed(2)} Φ₀: SQUID I_c = ${IcS(S.f, S.b).toFixed(1)} µA (${tr("최대", "max")} ${(2 * Ic).toFixed(1)}, Φ₀/2 ${tr("에서", "at")} ${IcS(0.5, S.b).toFixed(1)}) · bias ${S.I} µA: V = ${vf.toFixed(1)} µV · ΔV(Φ₀/2 − 0) = ${(vh - v0).toFixed(1)} µV`; paint(f); }
  bindRange("i4f", "o4f", v => v.toFixed(2), v => { S.f = v; upd(); });
  bindRange("i4b", "o4b", v => v.toFixed(2), v => { S.b = v; upd(); });
  bindRange("i4i", "o4i", v => v + " µA", v => { S.I = v; upd(); });
  S.f = +$("i4f").value; S.b = +$("i4b").value; S.I = +$("i4i").value; upd();
})();

/* ───────────── 12절: 측정한 V–Φ / §12 measured V–Φ ───────────── */
(function () {
  const S = { m: 0.25 }, V = D15.vphi, fitV = x => V.mean + V.amp * Math.cos(2 * Math.PI * x / V.P + V.ph);
  const x0 = Math.min(...V.x), x1 = Math.max(...V.x);
  const f = fig("cv5", w => (w >= 640 ? 290 : 310), (ctx, w, h, c) => {
    const box = { l: 50, t: 24, w: w - 66, h: h - 62 };
    const { X, Y } = axes(ctx, c, box, [x0, x1], [4, 16], { xt: niceTicks(x0, x1, 6, v => v.toFixed(0)), yt: [4, 6, 8, 10, 12, 14, 16].map(v => [v, v + ""]), xlabel: tr("modulation coil 전류 (µA)", "modulation coil current (µA)"), ylabel: "V (µV)" });
    V.x.forEach((x, i) => dot(ctx, X(x), Y(V.y[i]), 1.5, c.sig));
    const m = []; for (let i = 0; i <= 600; i++) { const x = x0 + i / 600 * (x1 - x0); m.push([X(x), Y(fitV(x))]); } line(ctx, m, c.fa, 2);
    const xm = S.m * V.P; if (xm >= x0 && xm <= x1) { line(ctx, [[X(xm), box.t], [X(xm), box.t + box.h]], c.vio, 1.2, [4, 3]); dot(ctx, X(xm), Y(fitV(xm)), 6, c.vio, c.ink); }
    // 한 주기 표시 / mark one period
    const k0 = Math.ceil((x0 * 2 * Math.PI / V.P + V.ph) / (2 * Math.PI)), xa = (2 * Math.PI * k0 - V.ph) * V.P / (2 * Math.PI);
    if (xa + V.P <= x1) { arrow(ctx, X(xa), Y(4.6), X(xa + V.P), Y(4.6), c.ok, 1.6); txt(ctx, `Φ₀ = ${V.P.toFixed(1)} µA`, X(xa + V.P / 2), Y(4.6) - 5, { color: c.ok, size: 10.5, align: "center", w: "600" }); }
    txt(ctx, tr("점 = 2025-11-12, 빨강 = sine 맞춤", "dots = 2025-11-12, red = sine fit"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 });
  });
  function upd() { const xm = S.m * V.P, sl = -V.amp * 2 * Math.PI * Math.sin(2 * Math.PI * xm / V.P + V.ph);
    $("r5").textContent = `${tr("주기", "period")} ${V.P} µA → M = Φ₀/ΔI = ${SQ.M} pH · ΔV = ${(2 * V.amp).toFixed(2)} µV (${tr("sine", "sine")}), V_Φ max = ${(2 * Math.PI * V.amp).toFixed(1)} µV/Φ₀ · ${tr("표시", "marker")} ${S.m.toFixed(2)} Φ₀ (${xm.toFixed(0)} µA): V = ${fitV(xm).toFixed(2)} µV, dV/dΦ = ${sl.toFixed(1)} µV/Φ₀ · R² ${V.R2}`; paint(f); }
  bindRange("i5m", "o5m", v => v.toFixed(2), v => { S.m = v; upd(); });
  S.m = +$("i5m").value; upd();
})();

/* ───────────── 6절: β_L 세 가지 / §6 β_L three ways ───────────── */
(function () {
  const S = { dV: 15, L: 50 };
  const b31 = () => 2 * S.L * 1e-12 * EX.Icj * 1e-6 / PHI0, b32 = () => 4 * EX.IcRN / (Math.PI * S.dV) - 1;
  const b35 = T => 4 * EX.IcRN / (Math.PI * S.dV) * (1 - 3.57 * Math.sqrt(KB * T * S.L * 1e-12) / PHI0) - 1;
  const f = fig("cv6", w => (w >= 640 ? 280 : 300), (ctx, w, h, c) => {
    const box = { l: 46, t: 24, w: w - 62, h: h - 62 }, lt = T => Math.log10(T);
    const ym = Math.max(8, b32() * 1.15);
    const { X, Y } = axes(ctx, c, box, [lt(2), lt(120)], [0, ym], { xt: [2, 4, 10, 20, 40, 77, 120].map(T => [lt(T), T + ""]), yt: niceTicks(0, ym, 5, v => v.toFixed(0)), xlabel: tr("온도 T (K, log)", "temperature T (K, log)"), ylabel: "β_L" });
    line(ctx, [[box.l, Y(b31())], [box.l + box.w, Y(b31())]], c.ok, 2); txt(ctx, `(i) ${b31().toFixed(2)}`, box.l + 6, Y(b31()) - 5, { color: c.ok, size: 10.5, w: "600" });
    line(ctx, [[box.l, Y(b32())], [box.l + box.w, Y(b32())]], c.muted, 1.6, [5, 4]); txt(ctx, `(ii) ${b32().toFixed(2)}`, box.l + 6, Y(b32()) - 5, { color: c.muted, size: 10.5, w: "600" });
    const m = []; for (let i = 0; i <= 200; i++) { const T = 10 ** (lt(2) + i / 200 * (lt(120) - lt(2))); m.push([X(lt(T)), Y(Math.max(0, b35(T)))]); } line(ctx, m, c.fa, 2.2);
    line(ctx, [[X(lt(77)), box.t], [X(lt(77)), box.t + box.h]], c.sig, 1, [3, 3]); dot(ctx, X(lt(77)), Y(b35(77)), 6, c.fa, c.ink);
    txt(ctx, tr("빨강 (iii): 열 보정", "red (iii): thermal correction"), box.l + box.w - 4, box.t + 10, { color: c.fa, size: 10.5, align: "right" });
  });
  function upd() { const fac = 1 - 3.57 * Math.sqrt(KB * 77 * S.L * 1e-12) / PHI0;
    $("r6").textContent = `ΔV = ${S.dV.toFixed(1)} µV, L = ${S.L} pH, I_c = ${EX.Icj} µA, I_cR_N = ${EX.IcRN} µV · (i) ${b31().toFixed(2)} · (ii) ${b32().toFixed(2)} · (iii) 77 K ${b35(77).toFixed(2)} (${tr("열 인자", "thermal factor")} ${fac.toFixed(3)}), 4 K ${b35(4.2).toFixed(2)}`; paint(f); }
  bindRange("i6v", "o6v", v => v.toFixed(1) + " µV", v => { S.dV = v; upd(); });
  bindRange("i6l", "o6l", v => v + " pH", v => { S.L = v; upd(); });
  S.dV = +$("i6v").value; S.L = +$("i6l").value; upd();
})();

/* ───────────── 7절: flux-locked loop 모의 / §7 flux-locked loop simulation ───────────── */
(function () {
  const S = { A: 2.5, v: 1 }, N = 1000, CAL = 0.4136, BPHI = 1;   /* 이론 FLL 예: 10 kΩ × Φ₀ / 50 pH, B_Φ = 1 µT/Φ₀ / FLL example of the theory part */
  function sim() { const g = 1.9 * 10 ** (S.v - 2); let fb = 0; const ext = [], out = [], err = [];
    for (let n = 0; n <= 2 * N; n++) { const pe = S.A * Math.sin(2 * Math.PI * n / N); const e = Math.sin(2 * Math.PI * (pe + fb)) / (2 * Math.PI); fb -= g * e; ext.push(pe); out.push(-fb); err.push(pe + fb); }
    return { ext, out, err, g }; }
  const f = fig("cv7", w => (w >= 640 ? 360 : 380), (ctx, w, h, c) => {
    const r = sim(), P = [{ x: 0, y: 0, w, h: h * 0.6 }, { x: 0, y: h * 0.6, w, h: h * 0.4 }];
    { const p = P[0], box = { l: p.x + 50, t: p.y + 24, w: p.w - 66, h: p.h - 50 }, ym = Math.ceil(S.A + 0.5);
      const { X, Y } = axes(ctx, c, box, [0, 2], [-ym, ym], { xt: [], yt: niceTicks(-ym, ym, 4, v => v.toFixed(0)), ylabel: tr("magnetic flux (Φ₀)", "flux (Φ₀)") });
      line(ctx, r.ext.map((v, i) => [X(i / N), Y(v)]), c.ink, 1.6, [5, 3]); line(ctx, r.out.map((v, i) => [X(i / N), Y(v)]), c.ok, 2.2);
      txt(ctx, tr("검정 점선 = 바깥 magnetic flux, 초록 = FLL 출력 (÷ V/Φ₀)", "black dashed = applied flux, green = FLL output (÷ V/Φ₀)"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 50, t: p.y + 10, w: p.w - 66, h: p.h - 44 };
      const { X, Y } = axes(ctx, c, box, [0, 2], [-1.2, 1.2], { xt: [0, 0.5, 1, 1.5, 2].map(v => [v, v + ""]), yt: [-1, 0, 1].map(v => [v, v + ""]), xlabel: tr("시간 (신호 주기)", "time (signal periods)"), ylabel: tr("열린 고리 V (상대)", "open-loop V (rel.)") });
      line(ctx, r.ext.map((v, i) => [X(i / N), Y(Math.sin(2 * Math.PI * v))]), c.muted, 1.4); }
  });
  function upd() { const r = sim(), me = Math.max(...r.err.slice(N / 4).map(Math.abs)), slip = Math.round(r.err[r.err.length - 1]);
    $("r7").textContent = `${tr("루프 gain", "loop gain")} ${r.g.toFixed(3)}: ${tr("최대 tracking 오차", "max tracking error")} ${me.toFixed(3)} Φ₀` + (Math.abs(slip) >= 1 || me > 0.5 ? tr(` · 잠금이 풀려 ${Math.abs(slip)} Φ₀ 미끄러짐`, ` · lock lost, slipped ${Math.abs(slip)} Φ₀`) : tr(" · 잠김", " · locked")) +
      `\n${tr("바깥 magnetic field amplitude", "applied field amplitude")} ${S.A.toFixed(2)} Φ₀ × ${BPHI} µT/Φ₀ = ${(S.A * BPHI).toFixed(2)} µT → ${tr("출력", "output")} ${(S.A * CAL).toFixed(2)} V (${CAL} V/Φ₀) · ${tr("보정", "calibration")} ${(BPHI / CAL).toFixed(3)} µT/V`; paint(f); }
  bindRange("i7a", "o7a", v => v.toFixed(2) + " Φ₀", v => { S.A = v; upd(); });
  bindRange("i7g", "o7g", v => (1.9 * 10 ** (v - 2)).toFixed(3), v => { S.v = v; upd(); });
  S.A = +$("i7a").value; S.v = +$("i7g").value; upd();
})();

/* ───────────── 8절: qubit으로 / §8 to qubits ───────────── */
(function () {
  const S = { li: 1.477, C: 80, lt: -1.82 };
  const EJ = Ic => PHI0 * Ic / (2 * Math.PI) / HP, EC = C => QE * QE / (2 * C * 1e-15) / HP;   // Hz
  const f01 = (Ic, C) => Math.sqrt(8 * EJ(Ic) * EC(C)) - EC(C);
  const f = fig("cv8", w => (w >= 640 ? 300 : 320), (ctx, w, h, c) => {
    const box = { l: 52, t: 24, w: w - 84, h: h - 62 }, ly = v => Math.log10(v);
    const { X, Y } = axes(ctx, c, box, [0, 5], [ly(0.1), ly(2000)], { xt: [[0, "1 nA"], [1, "10 nA"], [2, "100 nA"], [3, "1 µA"], [4, "10 µA"], [5, "100 µA"]], yt: [0.1, 1, 10, 100, 1000].map(v => [ly(v), v + ""]), xlabel: tr("junction I_c (log)", "junction I_c (log)"), ylabel: tr("qubit frequency f₀₁ (GHz, log)", "qubit frequency f₀₁ (GHz, log)") });
    const kT = KB * 10 ** S.lt / HP / 1e9;
    ctx.save(); ctx.fillStyle = c.fa; ctx.globalAlpha = 0.12; const yk = Y(Math.max(ly(0.1), Math.min(ly(2000), ly(kT)))); ctx.fillRect(box.l, yk, box.w, box.t + box.h - yk); ctx.restore();
    txt(ctx, `k_BT/h = ${kT < 1 ? (kT * 1e3).toFixed(0) + " MHz" : kT.toFixed(kT < 10 ? 1 : 0) + " GHz"}`, box.l + box.w - 4, Math.max(box.t + 12, yk - 4), { color: c.fa, size: 10.5, align: "right" });
    ctx.save(); ctx.fillStyle = c.okwash; ctx.fillRect(box.l, Y(ly(8)), box.w, Y(ly(4)) - Y(ly(8))); ctx.restore(); txt(ctx, tr("4–8 GHz qubit", "4–8 GHz qubits"), box.l + 6, Y(ly(8)) + 12, { color: c.ok, size: 10.5 });
    const m = []; for (let i = 0; i <= 250; i++) { const x = i / 50, Ic = 10 ** x * 1e-9, fv = f01(Ic, S.C) / 1e9; if (fv > 0.1) m.push([X(x), Y(ly(fv))]); } line(ctx, m, c.vio, 2.2);
    const xi = Math.log10(EX.Icj * 1e3); dot(ctx, X(xi), Y(ly(f01(EX.Icj * 1e-6, S.C) / 1e9)), 6, c.sig, c.ink); txt(ctx, tr("SQUID junction (20 µA)", "SQUID junction (20 µA)"), X(xi) + 4, Y(ly(f01(EX.Icj * 1e-6, S.C) / 1e9)) + 20, { color: c.sig, size: 10.5, align: "right" });
    dot(ctx, X(S.li), Y(ly(Math.max(0.1, f01(10 ** S.li * 1e-9, S.C) / 1e9))), 6, c.vio, c.ink);
  });
  function upd() { const Ic = 10 ** S.li * 1e-9, ej = EJ(Ic), ec = EC(S.C), fq = f01(Ic, S.C), T = 10 ** S.lt, kT = KB * T / HP, pop = Math.exp(-fq / kT);
    $("r8").textContent = `I_c = ${Ic < 1e-6 ? (Ic * 1e9).toFixed(1) + " nA" : (Ic * 1e6).toFixed(2) + " µA"}: L_J = ${(PHI0 / (2 * Math.PI * Ic) * 1e9).toFixed(Ic < 1e-6 ? 2 : 5)} nH, E_J/h = ${(ej / 1e9).toFixed(2)} GHz, E_C/h = ${(ec / 1e9).toFixed(3)} GHz (E_J/E_C = ${(ej / ec).toFixed(0)}) → f₀₁ ≈ ${(fq / 1e9).toFixed(2)} GHz` +
      `\nT = ${T < 1 ? (T * 1e3).toFixed(0) + " mK" : T.toFixed(1) + " K"}: k_BT/h = ${(kT / 1e9).toFixed(2)} GHz → ${tr("|1⟩의 열 점유", "thermal population of |1⟩")} ≈ ${pop < 1e-4 ? pop.toExponential(1) : pop.toFixed(3)}` + (ej / ec < 20 ? tr(" · (E_J/E_C가 작아 transmon 근사가 약하다)", " · (E_J/E_C small: transmon formula is rough)") : ""); paint(f); }
  bindRange("i8i", "o8i", v => { const I = 10 ** v; return I < 1000 ? I.toFixed(I < 10 ? 1 : 0) + " nA" : (I / 1000).toFixed(I < 1e4 ? 2 : 1) + " µA"; }, v => { S.li = v; upd(); });
  bindRange("i8c", "o8c", v => v + " fF", v => { S.C = v; upd(); });
  bindRange("i8t", "o8t", v => { const T = 10 ** v; return T < 1 ? (T * 1e3).toFixed(0) + " mK" : T.toFixed(1) + " K"; }, v => { S.lt = v; upd(); });
  S.li = +$("i8i").value; S.C = +$("i8c").value; S.lt = +$("i8t").value; upd();
})();

/* ───────────── 13절: data 분석 / §13 data analysis ───────────── */
(function () {
  const num = id => { const v = $(id).value.trim(); return v === "" ? NaN : parseFloat(v); };
  function upd() {
    const out = [], v1 = num("a_v1"), t1 = num("a_t1"), v2 = num("a_v2"), t2 = num("a_t2"), v = num("a_v");
    if ([v1, t1, v2, t2, v].every(isFinite) && v2 !== v1) { const T = t1 + (v - v1) * (t2 - t1) / (v2 - v1); $("a_t").textContent = T.toFixed(1) + " K"; out.push(`A. T = ${t1} + (${v} − ${v1}) × ${((t2 - t1) / (v2 - v1)).toFixed(1)} K/V = ${T.toFixed(1)} K`);
      const dm = diodeModel(v1, t1, v2, t2), tm = dm ? dm.T(v) : NaN; $("a_tm").textContent = isFinite(tm) ? tm.toFixed(1) + " K" : "–";
      if (isFinite(tm)) out.push(`   ${tr("diode 식 (model)", "diode equation (model)")}: E_g = ${dm.Eg.toFixed(3)} eV, ln α − ln I_f = ${dm.C.toFixed(2)} → T = ${tm.toFixed(1)} K (${(tm - T >= 0 ? "+" : "") + (tm - T).toFixed(1)} K)`); }
    else { $("a_t").textContent = "–"; $("a_tm").textContent = "–"; }
    const wd = num("b_w"), sl = num("b_s"); let Icj = NaN, IcRN = NaN;
    if ([wd, sl].every(isFinite)) { Icj = wd / 4; const RN = 2 * sl; IcRN = Icj * RN; const bl = 2 * 60e-12 * Icj * 1e-6 / PHI0;
      $("b_i").textContent = Icj.toFixed(2) + " µA"; $("b_r").textContent = RN.toFixed(2) + " Ω"; $("b_p").textContent = IcRN.toFixed(1) + " µV"; $("b_b").textContent = bl.toFixed(2);
      out.push(`B. I_c = ${wd}/4 = ${Icj.toFixed(2)} µA, R_N = 2 × ${sl} = ${RN.toFixed(2)} Ω, I_cR_N = ${IcRN.toFixed(1)} µV, β_L (i) = ${bl.toFixed(2)}`); }
    else ["b_i", "b_r", "b_p", "b_b"].forEach(id => { $(id).textContent = "–"; });
    const pd = num("c_p"), dv = num("c_v"), cf = num("c_f"), bp = num("c_b");
    if (isFinite(pd) && pd > 0) $("c_m").textContent = (PHI0 / (pd * 1e-6) * 1e12).toFixed(1) + " pH"; else $("c_m").textContent = "–";
    if (isFinite(dv) && dv > 0 && isFinite(IcRN)) { const r = 4 * IcRN / (Math.PI * dv), fac = 1 - 3.57 * Math.sqrt(KB * 77 * 60e-12) / PHI0; $("c_l").textContent = `${(r - 1).toFixed(2)}, ${(r * fac - 1).toFixed(2)}`; out.push(`C. β_L (ii) = ${(r - 1).toFixed(2)}, (iii) = ${(r * fac - 1).toFixed(2)} ${tr("(77 K, L = 60 pH)", "(77 K, L = 60 pH)")}`); } else $("c_l").textContent = "–";
    if ([cf, bp].every(isFinite) && cf > 0) { $("c_t").textContent = (bp / cf).toFixed(3) + " µT/V"; out.push(`   ${tr("FLL 보정", "FLL calibration")}: ${bp} / ${cf} = ${(bp / cf).toFixed(3)} µT/V`); } else $("c_t").textContent = "–";
    $("r11").textContent = out.join("\n");
  }
  document.querySelectorAll("#s13 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s13 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
