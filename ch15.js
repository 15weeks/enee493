/* 15장 SQUID 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 15 SQUID figures (shared by both languages). Load after assets/qlfig.js
   그림의 파란 번호 badge = 그 절 글의 번호 (13장 1–2절과 같은 방식)
   The blue number badges in a figure = the numbered items of that section's text (as in ch13 §1–2) */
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
/* 글의 번호와 같은 badge (파란 원, 흰 숫자; 13장 1절과 같은 모양) / badge matching the text's numbered items (blue circle, white number; as in ch13 §1) */
function badge(ctx, x, y, n, c) { dot(ctx, x, y, 8.5, c.sig); txt(ctx, String(n), x, y + 3.8, { color: "#fff", size: 10.5, w: "700", align: "center" }); }
/* 양쪽 화살 (폭이나 높이 표시) / double-headed arrow (marks a width or a height) */
function dimArrow(ctx, x0, y0, x1, y1, color, width = 1.4) { arrow(ctx, x0, y0, x1, y1, color, width); arrow(ctx, x1, y1, x0, y0, color, width); }

/* ───────────── 1절: superconductivity 한눈에 (R → 0, Cooper pair, R(0), diode 온도계) / §1 superconductivity at a glance (R → 0, Cooper pairs, R(0), diode thermometer) ───────────── */
(function () {
  /* diode 식 (MODEL, E_g = 1.17 eV, 300 K에서 0.520 V → 상수 −1.688; tools/ch15_theory_numbers.py) / diode equation (MODEL, E_g = 1.17 eV, 0.520 V at 300 K → constant −1.688) */
  const k = KB / QE, EG = 1.17, CD = (EG - 0.52) / (2 * k * 300) - 2.5 * Math.log(300);
  const Vf = T => EG - 2 * k * T * (CD + 2.5 * Math.log(T));
  const V300 = Vf(300), V77 = Vf(77), Tline = v => 300 + (v - V300) * (77 - 300) / (V77 - V300);
  const SIDE = 780;
  const f = fig("cvSc", w => (w >= SIDE ? 310 : 810), (ctx, w, h, c) => {
    const side = w >= SIDE, gap = 22;
    const P = side ? [0, 1, 2].map(i => ({ x: i * (w + gap) / 3, y: 0, w: (w - 2 * gap) / 3, h })) : [0, 1, 2].map(i => ({ x: 0, y: i * 272, w, h: 262 }));
    /* (가) R(0) 대 T, 그리고 전자의 짝 / (a) R(0) versus T, and the electron pairs */
    { const p = P[0];
      fitTxt(ctx, tr("T_c 아래: 저항 0, 전자가 짝을 짓는다", "below T_c: zero resistance, electrons pair up"), p.x + 2, p.y + 14, p.w - 4, { color: c.ink, size: 12.5, w: "700" });
      const box = { l: p.x + 26, t: p.y + 40, w: p.w - 32, h: p.h * 0.44 };
      const X = T => box.l + (T - 60) / 245 * box.w, Y = r => box.t + box.h - r * box.h * 0.92;
      ctx.save(); ctx.fillStyle = c.sigwash; ctx.fillRect(box.l, box.t, X(90) - box.l, box.h); ctx.restore();
      line(ctx, [[box.l, box.t], [box.l, box.t + box.h], [box.l + box.w, box.t + box.h]], c.muted, 1);
      txt(ctx, "R(0)", box.l + box.w - 2, Y(1) + 16, { color: c.muted, size: 10.5, align: "right" });
      [150, 200, 250, 300].forEach(T => txt(ctx, String(T), X(T), box.t + box.h + 13, { color: c.muted, size: 10, mono: true, align: "center" }));
      txt(ctx, "T (K)", box.l + box.w, box.t + box.h + 26, { color: c.muted, size: 10.5, align: "right" });
      const pts = []; for (let T = 60; T <= 305; T += 1) pts.push([X(T), Y(T < 88 ? 0 : T < 92 ? (T - 88) / 4 * 0.5 : 0.5 + 0.5 * (T - 92) / 208)]);
      line(ctx, pts, c.ink, 2.2);
      line(ctx, [[X(77), box.t], [X(77), box.t + box.h]], c.sig, 1.2, [3, 3]);
      txt(ctx, "LN₂ 77 K", X(77) - 4, box.t + box.h + 13, { color: c.sig, size: 10.5, w: "600", align: "center" });
      txt(ctx, "YBCO T_c ≈ 90 K", X(90) + 2, box.t - 6, { color: c.sig, size: 10.5, w: "600" });
      ctx.save(); ctx.font = "600 10.5px " + FS; const wy = ctx.measureText("YBCO T c ≈ 90 K").width; ctx.restore();
      badge(ctx, X(90) + wy + 14, box.t - 10, 3, c);
      fitTxt(ctx, tr("← liquid He 4 K: 옛 superconductor", "← liquid He 4 K: older superconductors"), X(112), Y(0.1), box.l + box.w - X(112), { color: c.muted, size: 10 });
      badge(ctx, X(90) + 14, Y(0.3), 1, c);
      /* 짝 그림: 왼쪽 T < T_c (짝, 같은 phase), 오른쪽 T > T_c (하나씩, phase 제각각) / pair icons: left T < T_c (pairs, one phase), right T > T_c (singles, random phase) */
      const y0 = box.t + box.h + 34, hh = p.y + p.h - y0 - 2, bw = (p.w - 8) / 2;
      [[p.x, c.sigwash, tr("T < T_c: Cooper pair", "T < T_c: Cooper pairs"), tr("전하 2e, 모두 같은 θ", "charge 2e, all one θ"), true], [p.x + bw + 8, c.wash, tr("T > T_c: 전자 하나씩", "T > T_c: single electrons"), tr("phase 제각각", "random phases"), false]].forEach(([bx, fill, l1, l2, cold]) => {
        ctx.save(); ctx.fillStyle = fill; ctx.fillRect(bx, y0, bw, hh); ctx.restore();
        fitTxt(ctx, l1, bx + (cold ? 20 : 5), y0 + 13, bw - (cold ? 24 : 9), { color: cold ? c.sig : c.ink, size: 10.5, w: "600" });
        fitTxt(ctx, l2, bx + 5, y0 + 27, bw - 9, { color: c.muted, size: 10 });
        const yy = y0 + 27 + (hh - 27) / 2 + 2, n = cold ? 3 : 5, ANG = [0.4, 2.6, -1.2, 1.7, -2.4];
        for (let i = 0; i < n; i++) {
          const x = bx + bw * (i + 0.5) / n, a = cold ? 0.7 : ANG[i], L = Math.min(13, (hh - 27) * 0.42);
          if (cold) { dot(ctx, x - 4, yy, 3, c.ink); dot(ctx, x + 4, yy, 3, c.ink); line(ctx, [[x - 4, yy], [x + 4, yy]], c.ink, 1); }
          else dot(ctx, x, yy, 3, c.ink);
          arrow(ctx, x, yy, x + L * Math.cos(a), yy - L * Math.sin(a), cold ? c.sig : c.muted, 1.4);
        }
        if (cold) badge(ctx, bx + 10, y0 + 9, 2, c);
      }); }
    /* (나) R(0) = V–I 곡선의 기울기 / (b) R(0) = slope of the V–I curve */
    { const p = P[1];
      fitTxt(ctx, tr("R(0) = 전류 0 근처의 V–I 기울기", "R(0) = slope of the V–I curve near I = 0"), p.x + 2, p.y + 14, p.w - 4, { color: c.ink, size: 12.5, w: "700" });
      const box = { l: p.x + 10, t: p.y + 34, w: p.w - 16, h: p.h - 44 };
      const X = i => box.l + (i + 1) / 2 * box.w, Y = v => box.t + (1 - v) / 2 * box.h;
      arrow(ctx, box.l, Y(0), box.l + box.w, Y(0), c.muted, 1); arrow(ctx, X(0), box.t + box.h, X(0), box.t, c.muted, 1);
      txt(ctx, "I", box.l + box.w - 4, Y(0) + 15, { color: c.muted, size: 11, align: "right" }); txt(ctx, "V", X(0) + 6, box.t + 10, { color: c.muted, size: 11 });
      line(ctx, [[X(-1), Y(-0.85)], [X(1), Y(0.85)]], c.muted, 2.2);
      const cold = []; for (let i = 0; i <= 200; i++) { const x = -1 + i / 100; cold.push([X(x), Y(Math.abs(x) < 0.5 ? 0 : Math.sign(x) * 0.85 * Math.sqrt(x * x - 0.25))]); }
      line(ctx, cold, c.sig, 2.6);
      /* 기울기 삼각형 / slope triangle */
      const a = -0.72, b = -0.32;
      line(ctx, [[X(a), Y(0.85 * a)], [X(b), Y(0.85 * a)], [X(b), Y(0.85 * b)]], c.ink, 1.2, [3, 2]);
      txt(ctx, "ΔI", (X(a) + X(b)) / 2, Y(0.85 * a) + 13, { color: c.ink, size: 10.5, align: "center" });
      txt(ctx, "ΔV", X(b) + 4, (Y(0.85 * a) + Y(0.85 * b)) / 2 + 4, { color: c.ink, size: 10.5 });
      badge(ctx, X(b) + 34, (Y(0.85 * a) + Y(0.85 * b)) / 2, 4, c);
      wrapTxt(ctx, tr("회색: T > T_c, 기운 직선 → R(0) = ΔV/ΔI", "grey: T > T_c, a sloped line → R(0) = ΔV/ΔI"), box.l + 2, box.t + 14, box.w * 0.46, 13, { color: c.muted, size: 10.5, w: "600" });
      wrapTxt(ctx, tr("파랑: T < T_c, I ≈ 0에서 평평 → R(0) = 0", "blue: T < T_c, flat at I ≈ 0 → R(0) = 0"), X(0.06), Y(-0.28), box.w * 0.46, 13, { color: c.sig, size: 10.5, w: "600" }); }
    /* (다) diode 온도계: 거의 직선 + 두 점 직선의 오차 / (c) diode thermometer: almost straight + error of the two-point line */
    { const p = P[2];
      fitTxt(ctx, tr("diode 온도계: 식을수록 V_f가 오른다", "diode thermometer: V_f rises as it cools"), p.x + 2, p.y + 14, p.w - 4, { color: c.ink, size: 12.5, w: "700" });
      const top = { l: p.x + 38, t: p.y + 40, w: p.w - 58, h: (p.h - 40) * 0.5 };
      const { X, Y } = axes(ctx, c, top, [0, 310], [0.45, 1.3], { xt: [[0, "0"], [77, "77"], [150, "150"], [300, "300 K"]], yt: [0.6, 0.8, 1.0].map(v => [v, v.toFixed(1)]) });
      const cv = []; for (let T = 4; T <= 310; T += 2) cv.push([X(T), Y(Vf(T))]); line(ctx, cv, c.fa, 2.2);
      line(ctx, [[X(50), Y(V77 + (50 - 77) * (V300 - V77) / 223)], [X(310), Y(V77 + (310 - 77) * (V300 - V77) / 223)]], c.ink, 1.2, [5, 4]);
      dot(ctx, X(77), Y(V77), 3.6, c.ink); dot(ctx, X(300), Y(V300), 3.6, c.ink);
      wrapTxt(ctx, tr("검정 점 = 보정점, 점선 = 그 직선", "black dots = calibration points, dashed = their line"), X(8), Y(0.7), X(150) - X(8), 12, { color: c.ink, size: 10 });
      dot(ctx, X(0), Y(EG), 3, c.fa); txt(ctx, tr("T = 0: E_g/e = 1.17 V", "T = 0: E_g/e = 1.17 V"), X(8), Y(EG) - 7, { color: c.fa, size: 10 });
      txt(ctx, "V_f (V)", top.l - 34, top.t - 6, { color: c.muted, size: 10 });
      badge(ctx, X(205), Y(Vf(205)) + 16, 5, c);
      /* 아래: 직선이 읽는 온도의 오차 / bottom: error of the temperature the line reads */
      const bt = top.t + top.h + 36, bb = { l: top.l, t: bt, w: top.w, h: p.y + p.h - bt - 16 };
      const Y2 = e => bb.t + (-e / 7) * bb.h;
      txt(ctx, tr("직선이 읽는 T − 참 T (K)", "T read by the line − true T (K)"), bb.l, bb.t - 7, { color: c.muted, size: 10.5 });
      line(ctx, [[bb.l, bb.t], [bb.l + bb.w, bb.t]], c.muted, 1);
      [0, -3, -6].forEach(e => txt(ctx, String(e).replace("-", "−"), bb.l - 5, Y2(e) + 3.5, { color: c.muted, size: 10, mono: true, align: "right" }));
      line(ctx, [[bb.l, bb.t], [bb.l, bb.t + bb.h]], c.muted, 1);
      const er = []; let mn = [0, 0]; for (let T = 77; T <= 300; T += 1) { const e = Tline(Vf(T)) - T; er.push([X(T), Y2(e)]); if (e < mn[1]) mn = [T, e]; }
      line(ctx, er, c.fa, 2);
      const e90 = Tline(Vf(90)) - 90; dot(ctx, X(90), Y2(e90), 4, c.fa, c.ink);
      txt(ctx, tr(`90 K → ${Tline(Vf(90)).toFixed(1)} K`, `90 K → ${Tline(Vf(90)).toFixed(1)} K`), X(90) + 8, Y2(e90) + 4, { color: c.ink, size: 10.5, w: "600" });
      dot(ctx, X(mn[0]), Y2(mn[1]), 3, c.fa);
      txt(ctx, tr(`가장 큰 오차 ≈ ${mn[1].toFixed(0).replace("-", "−")} K`, `largest error ≈ ${mn[1].toFixed(0).replace("-", "−")} K`), X(mn[0]), Y2(mn[1]) + 14, { color: c.fa, size: 10, align: "center", w: "600" });
      badge(ctx, X(90) - 2, Y2(e90) + 16, 6, c); }
  });
  paint(f);
})();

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
  const STRIP = 30;   /* 아래 순서 띠의 높이 / height of the order strip at the bottom */
  const f = fig("cvMe", w => (w >= 600 ? 330 : 560) + STRIP, (ctx, w, h0, c) => {
    const h = h0 - STRIP, side = w >= 600, P = side ? [{ x: 0, y: 0, w: w / 2 - 6, h }, { x: w / 2 + 6, y: 0, w: w / 2 - 6, h }] : [{ x: 0, y: 0, w, h: h / 2 - 6 }, { x: 0, y: h / 2 + 6, w, h: h / 2 - 6 }];
    const st = state(S.t);
    [[P[0], st.kp, tr("perfect conductor (R = 0일 뿐)", "perfect conductor (just R = 0)"), c.ok], [P[1], st.ks, "superconductor", c.sig]].forEach(([p, k, name, colr], j) => {
      const cx = p.x + p.w / 2, cy = p.y + p.h / 2 + 8, R = Math.min(p.w, p.h) * 0.2, sp = Math.min(p.w / 9, 2.4 * R / 4.2);
      ctx.save(); ctx.fillStyle = c.wash; ctx.fillRect(p.x, p.y, p.w, p.h); ctx.restore();
      txt(ctx, name, p.x + 8, p.y + 18, { color: colr, size: 12.5, w: "700" });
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
    /* 순서 띠: 지금 단계만 진하게 / order strip: only the current stage in bold */
    const steps = (S.path === "cool" ? [tr("T_c 아래로 식힘", "cool below T_c"), tr("기다림", "wait"), tr("magnetic field 켬", "switch the field on")] : [tr("magnetic field 켬", "switch the field on"), tr("기다림", "wait"), tr("T_c 아래로 식힘", "cool below T_c")]).concat([tr("끝", "end")]);
    const parts = [[tr("순서: ", "order: "), 0]]; steps.forEach((s, i) => { if (i) parts.push([" → ", 0]); parts.push([s, i + 1]); });
    ctx.save(); let tot = 0; parts.forEach(pp => { ctx.font = (pp[1] === st.stage ? "700 " : "400 ") + "12px " + FS; pp.push(ctx.measureText(pp[0].replace(/_/g, "")).width); tot += pp[2]; }); ctx.restore();
    let x = Math.max(4, (w - tot) / 2);
    parts.forEach(([s, i, wd]) => { txt(ctx, s, x, h0 - 10, { color: i === st.stage ? c.ink : c.muted, size: 12, w: i === st.stage ? "700" : "400" }); x += wd; });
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
    const cx = A.x + A.w / 2, cy = A.y + A.h / 2 + 14, Ro = Math.min(A.w, A.h - 52) * 0.38, W = wind(), n = Math.round(W), ok = Math.abs(W - n) < 0.02;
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
    badge(ctx, x0 + big + 14, y0 + big + 14, 4, c);
    /* 위 범례: ② 바늘, ③ 길 / legend on top: (2) hands, (3) path */
    badge(ctx, A.x + 10, A.y + 10, 2, c); fitTxt(ctx, tr("작은 바늘 = 길 위의 phase θ (큰 원 = 한 바퀴 뒤, 회색 = 처음)", "small hands = phase θ along the path (big dial = after one turn, grey = start)"), A.x + 23, A.y + 14, A.w - 26, { color: c.ink, size: 10.5 });
    badge(ctx, A.x + 10, A.y + 30, 3, c); fitTxt(ctx, tr("점선 = 몸 깊은 곳을 도는 닫힌 길 (그 위에서 mv ≈ 0)", "dashed = closed path deep in the body (mv ≈ 0 on it)"), A.x + 23, A.y + 34, A.w - 26, { color: c.ink, size: 10.5 });
    /* ① 몸 = 파동함수 하나 / (1) the body = one wavefunction */
    badge(ctx, A.x + 10, A.y + A.h - 30, 1, c);
    wrapTxt(ctx, tr("파란 몸 = superconductor: 모든 짝이 ψ 하나", "blue body = superconductor: all pairs share one ψ"), A.x + 23, A.y + A.h - 26, Math.max(150, cx - Ro * 0.75 - A.x - 26), 13, { color: c.sig, size: 10.5, w: "600" });
    /* 오른쪽: 허용된 값 / right: the allowed values */
    if (S.mode === "ring") {
      const box = { l: B.x + 20, t: B.y + B.h * 0.5, w: B.w - 40, h: 1 };
      line(ctx, [[box.l, box.t], [box.l + box.w, box.t]], c.muted, 1.4);
      for (let k = 0; k <= 3; k++) { const x = box.l + box.w * k / 3; dot(ctx, x, box.t, 6, c.ok, c.ink); txt(ctx, `${k} Φ₀`, x, box.t + 24, { color: c.ok, size: 11.5, mono: true, align: "center", w: "600" }); }
      const xf = box.l + box.w * Math.min(3, S.F) / 3; arrow(ctx, xf, box.t - 36, xf, box.t - 8, ok ? c.ok : c.fa, 2.2);
      txt(ctx, `${S.F.toFixed(2)} Φ₀`, xf, box.t - 42, { color: ok ? c.ok : c.fa, size: 12, mono: true, w: "700", align: "center" });
      badge(ctx, B.x + 10, B.y + 12, 6, c);
      wrapTxt(ctx, tr("구멍이 있는 고리: 구멍을 도는 길은 줄일 수 없다 → 구멍의 flux로 허용된 값 (초록) 0, Φ₀, 2Φ₀, … 길의 반지름은 상관없다", "ring with a hole: a path around the hole cannot shrink → allowed flux in the hole (green) 0, Φ₀, 2Φ₀, … whatever the path radius"), B.x + 24, B.y + 16, B.w - 26, 14, { color: c.ink, size: 11.5, w: "600" });
    } else {
      const box = { l: B.x + 46, t: B.y + 78, w: B.w - 60, h: B.h - 124 };
      const { X, Y } = axes(ctx, c, box, [0, 1], [0, 3], { xt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), yt: [0, 1, 2, 3].map(v => [v, String(v)]), xlabel: tr("길의 반지름 / 원판 반지름", "path radius / disc radius"), ylabel: tr("감싼 flux / Φ₀", "enclosed flux / Φ₀") });
      [1, 2, 3].forEach(k => line(ctx, [[box.l, Y(k)], [box.l + box.w, Y(k)]], c.ok, 1, [4, 4]));
      const pts = []; for (let i = 0; i <= 100; i++) { const x = i / 100; pts.push([X(x), Y(S.F * (0.94 * x) ** 2)]); } line(ctx, pts, c.fa, 2.2);
      dot(ctx, X(S.r), Y(W), 6, ok ? c.ok : c.fa, c.ink);
      badge(ctx, B.x + 10, B.y + 12, 5, c);
      wrapTxt(ctx, tr("구멍 없는 원판: 길을 줄이면 감싼 flux가 연속으로 0까지 준다 (빨강). 정수 (초록 점선)에 머물 수 없다 → 안의 flux = 0", "solid disc: shrinking the path lowers the enclosed flux smoothly to 0 (red); it cannot stay on a whole number (green dashed) → flux inside = 0"), B.x + 24, B.y + 16, B.w - 26, 14, { color: c.ink, size: 11.5, w: "600" });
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
  /* button은 쓰는 모양에서만 보인다 / each button shows only in the shape that uses it */
  function showBtns() { $("bPhSnap").style.display = S.mode === "ring" ? "" : "none"; $("bPhShrink").style.display = S.mode === "disc" ? "" : "none"; }
  bindSeg("gPhMode", v => { S.mode = v; showBtns(); upd(); });
  bindRange("iPhF", "oPhF", v => v.toFixed(2), v => { S.F = v; upd(); });
  bindRange("iPhR", "oPhR", v => v.toFixed(2), v => { S.r = v; upd(); });
  $("bPhSnap").addEventListener("click", () => animate_("F", Math.round(S.mode === "ring" ? S.F : 0), 900));
  $("bPhShrink").addEventListener("click", () => { S.r = 1; animate_("r", 0.05, 2600); });
  S.F = +$("iPhF").value; S.r = +$("iPhR").value; showBtns(); upd();
})();

/* ───────────── 3절: junction 하나와 SQUID의 V–I (RSJ, 예 값) / §3 V–I of one junction and of the SQUID (RSJ, example values) ───────────── */
(function () {
  const IC = EX.Icj, RN = 2 * EX.Rhalf;   /* 20 µA, 2 Ω */
  const f = fig("cvVI", w => (w >= 700 ? 340 : 610), (ctx, w, h, c) => {
    const side = w >= 700, A = side ? { x: 0, y: 0, w: w * 0.68, h } : { x: 0, y: 0, w, h: 350 }, B = side ? { x: w * 0.68 + 24, y: 0, w: w * 0.32 - 24, h } : { x: 0, y: 366, w, h: h - 366 };
    /* (가) V–I: 검정 = junction 하나, 파랑 = SQUID / (a) V–I: black = one junction, blue = SQUID */
    const box = { l: A.x + 48, t: A.y + 28, w: A.w - 58, h: A.h - 64 };
    const { X, Y } = axes(ctx, c, box, [-70, 70], [-140, 140], { xt: [-60, -40, -20, 0, 20, 40, 60].map(v => [v, String(v).replace("-", "−")]), yt: [-120, -60, 0, 60, 120].map(v => [v, String(v).replace("-", "−")]), xlabel: tr("전류 I (µA)", "current I (µA)"), ylabel: tr("평균 전압 ⟨V⟩ (µV)", "average voltage ⟨V⟩ (µV)") });
    line(ctx, [[X(-70), Y(0)], [X(70), Y(0)]], c.muted, 1);
    line(ctx, [[X(-70), Y(-140)], [X(70), Y(140)]], c.muted, 1.2, [5, 4]);
    line(ctx, [[X(-70), Y(-70)], [X(70), Y(70)]], c.sig, 1.2, [5, 4]);
    const curve = (Ic, R) => { const m = []; for (let i = 0; i <= 280; i++) { const I = -70 + i / 2; m.push([X(I), Y(rsj(I, Ic, R))]); } return m; };
    line(ctx, curve(IC, RN), c.ink, 2.2);
    line(ctx, curve(2 * IC, RN / 2), c.sig, 2.8);
    /* I_c, 2I_c 눈금 (오른쪽 아래의 빈 곳) / I_c and 2I_c marks (in the empty lower right) */
    [[IC, "I_c", c.ink], [2 * IC, "2\u2009I_c", c.sig]].forEach(([I, s, col], j) => { line(ctx, [[X(I), Y(0)], [X(I), Y(-30 - 22 * j)]], col, 1, [2, 3]); txt(ctx, s, X(I), Y(-30 - 22 * j) + 13, { color: col, size: 11.5, w: "700", align: "center" }); });
    /* 범례 (왼쪽 위의 빈 곳) / legend (in the empty upper left) */
    const lx = box.l + 8; let ly = box.t + 14;
    [[tr("검정 = junction 하나 (I_c = 20 µA, R_N = 2 Ω)", "black = one junction (I_c = 20 µA, R_N = 2 Ω)"), c.ink], [tr("파랑 = SQUID: junction 둘 병렬", "blue = SQUID: two junctions in parallel"), c.sig], [tr("점선 = 큰 전류의 직선 R_N I, (R_N/2) I", "dashed = large-current lines R_N I, (R_N/2) I"), c.muted]].forEach(([s, col]) => { ly += wrapTxt(ctx, s, lx, ly, X(-4) - lx, 13, { color: col, size: 10.5, w: "600" }) * 13 + 3; });
    /* 예제 점 / the worked example */
    const v60 = rsj(60, 2 * IC, RN / 2); line(ctx, [[X(60), Y(v60)], [X(60), Y(-84)]], c.fa, 1, [2, 3]); dot(ctx, X(60), Y(v60), 5, c.fa, c.ink);
    txt(ctx, `60 µA → ${v60.toFixed(1)} µV`, X(70), Y(-84) + 14, { color: c.fa, size: 10.5, w: "600", align: "right" });
    badge(ctx, X(-8), Y(0) - 13, 1, c);
    badge(ctx, X(IC + 3) - 14, Y(rsj(IC + 3, IC, RN)) - 10, 2, c);
    badge(ctx, X(62) - 16, Y(124) + 2, 3, c);
    badge(ctx, X(52), Y(rsj(52, 2 * IC, RN / 2)) - 16, 4, c);
    /* (나) 맨 tunnel junction의 hysteresis (ILLUSTRATION) / (b) hysteresis of a bare tunnel junction (ILLUSTRATION) */
    const n = wrapTxt(ctx, tr("맨 tunnel junction: 올릴 때 ≠ 내릴 때 (hysteresis)", "bare tunnel junction: up ≠ down (hysteresis)"), B.x + 22, B.y + 14, B.w - 24, 14, { color: c.ink, size: 11.5, w: "700" });
    badge(ctx, B.x + 9, B.y + 10, 5, c);
    const bb = { l: B.x + 18, t: B.y + 30 + 14 * n, w: B.w - 26, h: B.h - 30 - 14 * n - 84 };
    const XI = u => bb.l + u * bb.w, YV = v => bb.t + bb.h - v * bb.h;
    arrow(ctx, XI(0), YV(0), XI(1.02), YV(0), c.muted, 1); arrow(ctx, XI(0), YV(0), XI(0), YV(1.02), c.muted, 1);
    txt(ctx, "I", XI(1.02) - 2, YV(0) + 14, { color: c.muted, size: 11, align: "right" }); txt(ctx, "V", XI(0) + 5, YV(1.02) + 8, { color: c.muted, size: 11 });
    const br = u => 0.5 + 0.38 * (u - 0.22) / 0.78;
    line(ctx, [[XI(0.22), YV(br(0.22))], [XI(1), YV(br(1))]], c.muted, 1.4);
    arrow(ctx, XI(0), YV(0) - 2, XI(0.72), YV(0) - 2, c.ink, 2); line(ctx, [[XI(0.72), YV(0) - 2], [XI(0.72), YV(br(0.72)) + 4]], c.ink, 1.6, [4, 3]); arrow(ctx, XI(0.72), YV(br(0.72)) + 12, XI(0.72), YV(br(0.72)) + 2, c.ink, 1.6);
    arrow(ctx, XI(0.95), YV(br(0.95)) + 8, XI(0.3), YV(br(0.3)) + 8, c.miss, 2); line(ctx, [[XI(0.24), YV(br(0.24)) + 8], [XI(0.24), YV(0) + 2]], c.miss, 1.6, [4, 3]); arrow(ctx, XI(0.24), YV(0) - 8, XI(0.24), YV(0) + 1, c.miss, 1.6);
    txt(ctx, "I_c", XI(0.72), YV(0) + 14, { color: c.ink, size: 11, align: "center" });
    txt(ctx, tr("올릴 때", "going up"), XI(0.5), YV(0) - 8, { color: c.ink, size: 10.5, w: "600", align: "center" });
    txt(ctx, tr("내릴 때", "coming down"), XI(0.95), YV(br(0.55)) + 24, { color: c.miss, size: 10.5, w: "600", align: "right" });
    wrapTxt(ctx, tr("저항을 병렬로 달면 (RSJ) 길이 하나 = 왼쪽 곡선. YBCO grain-boundary junction이 그렇다.", "add a parallel resistor (RSJ) → one path = the curve on the left; a YBCO grain-boundary junction behaves so."), B.x + 4, B.y + B.h - 40, B.w - 6, 13, { color: c.muted, size: 10.5 });
  });
  paint(f);
})();

/* ───────────── 11절 Part 1: 냉각 중 R(T) (REAL DATA, 실험 절) / §11 Part 1: R(T) while cooling (REAL DATA, lab section) ───────────── */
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
      txt(ctx, `${v.k}: diode ${v.vd.toFixed(3)} V → ${Tof(v).toFixed(1)} K`, box.l + 6, box.t + 10, { color: c.ink, size: 10.5, w: "600" });
      txt(ctx, tr("파란 점 = 측정, 빨강 = I ≈ 0 기울기 R(0)", "blue dots = measured, red = slope R(0) at I ≈ 0"), box.l + 6, box.t + 24, { color: c.muted, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 24, w: p.w - 56, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [60, 310], [-3, 60], { xt: [77, 100, 150, 200, 250, 300].map(x => [x, x + ""]), yt: [0, 10, 20, 30, 40, 50, 60].map(x => [x, x + ""]), xlabel: S.sc === "model" ? tr("온도 T (K, diode 식 model)", "temperature T (K, diode equation, model)") : tr("온도 T (K, diode 두 점 직선)", "temperature T (K, two-point diode line)"), ylabel: "R(0) (Ω)" });
      line(ctx, [[X(77), box.t], [X(77), box.t + box.h]], c.sig, 1, [3, 3]); txt(ctx, "77 K", X(77) + 3, box.t + 10, { color: c.sig, size: 10 });
      line(ctx, [[X(90), box.t + 14], [X(90), box.t + box.h]], c.muted, 1, [2, 4]); txt(ctx, tr("YBCO T_c ≈ 90 K", "YBCO T_c ≈ 90 K"), X(90) + 3, box.t + 24, { color: c.muted, size: 10 });
      if (S.sc === "model") VI.forEach(q => { const tm = DM.T(q.vd); if (Math.abs(tm - q.T) > 1.5) { dot(ctx, X(q.T), Y(q.R0), 3, null, c.muted); arrow(ctx, X(q.T) + 3, Y(q.R0), X(tm) - 5, Y(q.R0), c.muted, 1); } });
      VI.forEach((q, i) => dot(ctx, X(Tof(q)), Y(q.R0), i === S.k ? 7 : 4.5, i === S.k ? c.fa : c.vio, i === S.k ? c.ink : null));
      dot(ctx, X(294.45), Y(D15.air), 5, c.bg, c.muted); txt(ctx, tr(`공기 중 probe ${D15.air} Ω`, `probe in air ${D15.air} Ω`), X(294.45) - 8, Y(D15.air) - 8, { color: c.muted, size: 10, align: "right" });
      txt(ctx, tr("보라 = probe 단계, 빨강 = 고른 단계", "violet = probe steps, red = the chosen step"), box.l + box.w - 4, box.t + box.h - 8, { color: c.muted, size: 10.5, align: "right" }); }
  });
  function upd() { const v = VI[S.k];
    $("r2").textContent = `${v.k}: diode ${v.vd.toFixed(3)} V → T ≈ ${v.T.toFixed(1)} K ${tr("(두 점 직선)", "(two-point line)")}, ${DM.T(v.vd).toFixed(1)} K ${tr("(diode 식 model)", "(diode equation, model)")} · R(0) = ${v.R0.toFixed(2)} Ω` + (isFinite(v.Rhi) && v.Rhi ? ` · ${tr("큰 전류 기울기", "slope at large |I|")} ${v.Rhi.toFixed(2)} Ω` : tr(" · (화면 범위에서 잘림)", " · (clipped by the display range)")); paint(f); }
  bindRange("i2s", "o2s", v => VI[v].k, v => { S.k = v; upd(); });
  bindSeg("g3scale", v => { S.sc = v; upd(); });
  S.k = +$("i2s").value; upd();
})();

/* ───────────── 4절: Josephson 관계 둘 / §4 the two Josephson relations ───────────── */
(function () {
  const S = { mode: "dc", ph: 60, aa: 2, V: 10.1, tr: [], t: 0 }, KJ = 483.5978;   /* MHz per µV (tools/ch15_theory_numbers.py) */
  const fdisp = () => 0.05 * S.V;                                                 /* 보여 주는 frequency (Hz) / displayed frequency */
  const H = w => (w >= 640 ? 430 : 650);
  const f = fig("cvJJ", H, (ctx, w, h, c) => {
    const side = w >= 640, A = side ? { x: 0, y: 0, w: w * 0.56, h: 260 } : { x: 0, y: 0, w, h: 260 }, B = side ? { x: w * 0.56 + 16, y: 0, w: w * 0.44 - 16, h: 260 } : { x: 0, y: 272, w, h: 200 };
    const T = side ? { x: 0, y: 272, w, h: h - 272 } : { x: 0, y: 484, w, h: h - 484 };
    const ph = S.ph * Math.PI / 180, a = S.aa / 2, sinp = Math.sin(ph);
    /* (가) 장벽과 두 파동 / (a) barrier and the two waves */
    const box = { l: A.x + 10, t: A.y + 40, w: A.w - 20, h: A.h - 90 }, xr = [-a - 2.2, a + 2.2], X = x => box.l + (x - xr[0]) / (xr[1] - xr[0]) * box.w, Y = v => box.t + box.h - v / 1.15 * box.h;
    ctx.save(); ctx.fillStyle = c.sigwash; ctx.fillRect(X(xr[0]), box.t, X(-a) - X(xr[0]), box.h); ctx.fillStyle = "rgba(184,118,26,0.12)"; ctx.fillRect(X(a), box.t, X(xr[1]) - X(a), box.h);
    ctx.fillStyle = c.wash; ctx.fillRect(X(-a), box.t, X(a) - X(-a), box.h); ctx.strokeStyle = c.muted; ctx.strokeRect(X(-a), box.t, X(a) - X(-a), box.h); ctx.restore();
    const L = [], Rr = []; for (let i = 0; i <= 120; i++) { const x = xr[0] + (xr[1] - xr[0]) * i / 120; L.push([X(x), Y(x <= -a ? 1 : Math.exp(-(x + a)))]); Rr.push([X(x), Y(x >= a ? 1 : Math.exp(x - a))]); }
    line(ctx, L, c.sig, 2.2); line(ctx, Rr, c.miss, 2.2);
    txt(ctx, "superconductor 1", X(xr[0]) + 4, box.t + 14, { color: c.sig, size: 11, w: "600" });
    txt(ctx, "superconductor 2", X(xr[1]) - 4, box.t + 14, { color: c.miss, size: 11, w: "600", align: "right" });
    /* 장벽 두께 2a / barrier thickness 2a */
    dimArrow(ctx, X(-a) + 1, box.t + box.h + 12, X(a) - 1, box.t + box.h + 12, c.muted, 1.2);
    fitTxt(ctx, tr("얇은 절연체: 두께 2a", "thin insulator: thickness 2a"), (X(-a) + X(a)) / 2, box.t + box.h + 28, Math.max(60, X(a) - X(-a) + 60), { color: c.muted, size: 10.5, align: "center" });
    badge(ctx, X(a) + 14, box.t + box.h + 24, 5, c);
    badge(ctx, X(-a) + 12, Y(Math.exp(-0.25)) - 4, 1, c);
    badge(ctx, X(0), Y(Math.exp(-a)) - 16, 2, c);
    /* phase 시계 / phase clocks */
    const th1 = S.mode === "ac" ? -2 * Math.PI * fdisp() * S.t * 0.5 : 0, th2 = th1 + ph, rc = 15;
    [[X((xr[0] - a) / 2), th1, c.sig, "θ₁"], [X((xr[1] + a) / 2), th2, c.miss, "θ₂"]].forEach(([x, th, colr, lab]) => { const y = Y(0.55);
      dot(ctx, x, y, rc, c.bg, colr); line(ctx, [[x, y], [x + rc * 0.9 * Math.cos(th), y - rc * 0.9 * Math.sin(th)]], colr, 2.4); txt(ctx, lab, x, y + rc + 14, { color: colr, size: 11, align: "center", mono: true }); });
    if (S.mode === "ac") badge(ctx, X((xr[1] + a) / 2) + rc + 12, Y(0.55) - rc, 6, c);
    /* 전류 화살 / current arrow */
    const xm = (X(-a) + X(a)) / 2, yc = Y(0.12), len = 0.42 * Math.max(40, X(a) - X(-a) + 60) * sinp;
    if (Math.abs(len) > 3) arrow(ctx, xm - len / 2, yc, xm + len / 2, yc, c.ok, 3);
    txt(ctx, `I = I_c sin φ = ${sinp.toFixed(2)} I_c   (φ = θ₂ − θ₁ = ${Math.round(((S.ph % 360) + 360) % 360)}°)`, A.x + A.w / 2, A.y + 18, { color: c.ok, size: 12, mono: true, w: "600", align: "center" });
    /* (나) I 대 φ / (b) I versus φ */
    const bb = { l: B.x + 44, t: B.y + 32, w: B.w - 56, h: B.h - 72 };
    const g = axes(ctx, c, bb, [0, 360], [-1.15, 1.15], { xt: [0, 90, 180, 270, 360].map(v => [v, v + "°"]), yt: [-1, 0, 1].map(v => [v, String(v).replace("-", "−")]), xlabel: tr("phase 차 φ", "phase difference φ"), ylabel: "I / I_c" });
    const sp = []; for (let i = 0; i <= 180; i++) { const d = i * 2; sp.push([g.X(d), g.Y(Math.sin(d * Math.PI / 180))]); } line(ctx, sp, c.ok, 2.2);
    const pm = ((S.ph % 360) + 360) % 360; dot(ctx, g.X(pm), g.Y(Math.sin(pm * Math.PI / 180)), 6, c.ok, c.ink);
    badge(ctx, g.X(90) + 16, g.Y(1) + 2, 3, c);
    dot(ctx, g.X(180), g.Y(0), 3, c.bg, c.ink); badge(ctx, g.X(180) + 14, g.Y(0) - 12, 4, c);
    /* (다) 시간에 따른 I / (c) I versus time */
    const tb = { l: T.x + 44, t: T.y + 30, w: T.w - 56, h: T.h - 66 }, per = 1 / fdisp(), span = 3 * per;
    const q = axes(ctx, c, tb, [0, 3], [-1.15, 1.15], { xt: [0, 1, 2, 3].map(v => [v, String(v)]), yt: [-1, 0, 1].map(v => [v, String(v).replace("-", "−")]), xlabel: tr("시간 (진동 주기 1/f 단위)", "time (in periods 1/f)"), ylabel: "I(t) / I_c" });
    if (S.mode === "ac" && S.tr.length > 1) { const t1 = S.t, pts = S.tr.filter(p => p[0] >= t1 - span).map(p => [q.X((p[0] - Math.max(0, t1 - span)) / per), q.Y(p[1])]); line(ctx, pts, c.ok, 2); }
    else line(ctx, [[q.X(0), q.Y(sinp)], [q.X(3), q.Y(sinp)]], c.ok, 2, [6, 4]);
    const tl = S.mode === "ac" ? tr(`실제 f = 2eV/h = ${(KJ * S.V / 1000).toFixed(2)} GHz (느리게 보임)`, `real f = 2eV/h = ${(KJ * S.V / 1000).toFixed(2)} GHz (shown slowed down)`) : tr("V = 0: 전류는 일정하다 (▶ V 걸기를 누르면 진동)", "V = 0: the current stays constant (press ▶ apply V to make it oscillate)");
    fitTxt(ctx, tl, tb.l + tb.w, tb.t - 8, tb.w - 40, { color: c.ink, size: 11, align: "right", w: "600" });
    if (S.mode === "ac") { ctx.save(); ctx.font = "600 11px " + FS; const tw = Math.min(tb.w - 40, ctx.measureText(tl).width); ctx.restore();
      badge(ctx, tb.l + tb.w - tw - 14, tb.t - 12, 8, c); badge(ctx, q.X(0.5), q.Y(Math.sin(S.ph * Math.PI / 180)) < tb.t + tb.h / 2 ? tb.t + tb.h - 12 : tb.t + 12, 7, c); }
  });
  const pl = playLoop(f, $("bJJplay"), dt => { if (S.mode !== "ac") { S.mode = "ac"; document.querySelectorAll("#gJJmode button").forEach(b => setPressed(b, b.dataset.v === "ac")); S.tr = []; S.t = 0; showCtl(); }
    S.t += dt; S.ph = (S.ph + 360 * fdisp() * dt) % 360; S.tr.push([S.t, Math.sin(S.ph * Math.PI / 180)]); if (S.tr.length > 2000) S.tr.shift();
    $("iJJp").value = Math.round(S.ph); $("oJJp").textContent = Math.round(S.ph) + "°"; upd(false); return true; }, [tr("▶ V 걸기", "▶ apply V"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  function upd(repaint = true) { const ex = Math.exp(-S.aa), fr = KJ * S.V / 1000;
    $("rJJ").textContent = S.mode === "dc"
      ? tr(`φ = ${Math.round(S.ph)}°: I = I_c sin φ = ${Math.sin(S.ph * Math.PI / 180).toFixed(3)} I_c · 장벽의 겹침 exp(−2αa) = exp(−${S.aa.toFixed(2)}) = ${ex.toFixed(3)} (I_c가 이것에 비례) · V = 0: |I| ≤ I_c인 한 전압 없이 흐른다`,
           `φ = ${Math.round(S.ph)}°: I = I_c sin φ = ${Math.sin(S.ph * Math.PI / 180).toFixed(3)} I_c · barrier overlap exp(−2αa) = exp(−${S.aa.toFixed(2)}) = ${ex.toFixed(3)} (I_c is proportional to it) · V = 0: it flows with no voltage as long as |I| ≤ I_c`)
      : tr(`V = ${S.V.toFixed(1)} µV → dφ/dt = 2eV/ħ, f = 2eV/h = ${fr.toFixed(2)} GHz (q = e라면 ${(fr / 2).toFixed(2)} GHz) · 전류의 평균은 0 · 그림은 약 ${(fr * 1e9 / fdisp()).toExponential(0).replace("e+", " × 10^")}배 느리게`,
           `V = ${S.V.toFixed(1)} µV → dφ/dt = 2eV/ħ, f = 2eV/h = ${fr.toFixed(2)} GHz (q = e would give ${(fr / 2).toFixed(2)} GHz) · the current averages to zero · the figure is slowed down about ${(fr * 1e9 / fdisp()).toExponential(0).replace("e+", " × 10^")} times`);
    if (repaint) paint(f); }
  /* control은 쓰는 mode에서만: dc = phase φ, ac = 전압 V / controls only in the mode that uses them: dc = phase φ, ac = voltage V */
  function showCtl() { $("iJJp").closest("label").style.display = S.mode === "dc" ? "" : "none"; $("iJJv").closest("label").style.display = S.mode === "ac" ? "" : "none"; }
  bindSeg("gJJmode", v => { S.mode = v; if (v === "dc") pl.stop(); S.tr = []; S.t = 0; showCtl(); upd(); });
  bindRange("iJJp", "oJJp", v => v + "°", v => { S.ph = v; S.tr = []; upd(); });
  bindRange("iJJa", "oJJa", v => v.toFixed(2), v => { S.aa = v; upd(); });
  bindRange("iJJv", "oJJv", v => v.toFixed(1) + " µV", v => { S.V = v; S.tr = []; upd(); });
  S.ph = +$("iJJp").value; S.aa = +$("iJJa").value; S.V = +$("iJJv").value; showCtl(); upd();
})();

/* ───────────── 5절 (1): SQUID 고리, phase 더하기, I_c(Φ) / §5 (1) the SQUID loop, adding the phases, I_c(Φ) ───────────── */
(function () {
  const S = { F: 0.25, m: 90, trace: [], sweep: false }, Ic = EX.Icj;
  const H = w => (w >= 760 ? 350 : 900);
  /* 고리 그림: bias I → I₁, I₂, 구멍의 Φ, 순환 전류 I_cir / the loop: bias I → I₁, I₂, flux Φ in the hole, circulating current I_cir */
  function ring(ctx, c, R, d, mb) {
    const i1 = Math.sin(mb + d), i2 = Math.sin(mb - d), I = i1 + i2, ic = Math.cos(mb) * Math.sin(d);
    fitTxt(ctx, tr("SQUID 고리: junction 둘", "the SQUID loop: two junctions"), R.x + 2, R.y + 14, R.w - 4, { color: c.ink, size: 12.5, w: "700" });
    const rx = R.x + R.w / 2, ry = R.y + R.h * 0.47, hw = Math.min(R.w * 0.26, 72), hh = Math.min(R.h * 0.24, 66), g = 7;
    ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 5; ctx.lineJoin = "round"; ctx.beginPath();
    ctx.moveTo(rx - hw, ry - g); ctx.lineTo(rx - hw, ry - hh); ctx.lineTo(rx + hw, ry - hh); ctx.lineTo(rx + hw, ry - g);
    ctx.moveTo(rx + hw, ry + g); ctx.lineTo(rx + hw, ry + hh); ctx.lineTo(rx - hw, ry + hh); ctx.lineTo(rx - hw, ry + g); ctx.stroke(); ctx.restore();
    [[rx - hw, c.sig, "φ₁", -1], [rx + hw, c.miss, "φ₂", 1]].forEach(([x, col, s, sd]) => {
      ctx.save(); ctx.fillStyle = col; ctx.fillRect(x - 8, ry - g + 1, 16, 2 * g - 2); ctx.restore();
      txt(ctx, s, x + sd * 14, ry + 5, { color: col, size: 13, w: "700", align: sd < 0 ? "right" : "left" }); });
    /* bias 선 (초록) / bias leads (green) */
    line(ctx, [[rx, ry - hh - 36], [rx, ry - hh]], c.ok, 2); line(ctx, [[rx, ry + hh], [rx, ry + hh + 36]], c.ok, 2);
    const Lm = 26, lI = Lm * Math.min(1, Math.abs(I) / 2) * Math.sign(I);
    if (Math.abs(lI) > 2) { arrow(ctx, rx, ry - hh - 18 - lI / 2, rx, ry - hh - 18 + lI / 2, c.ok, 2.6); arrow(ctx, rx, ry + hh + 18 - lI / 2, rx, ry + hh + 18 + lI / 2, c.ok, 2.6); }
    txt(ctx, "I = I₁ + I₂", rx + 8, ry - hh - 20, { color: c.ok, size: 11, w: "700" });
    badge(ctx, rx - 16, ry - hh - 24, 1, c);
    /* 팔의 전류 I₁, I₂ / the arm currents I₁, I₂ */
    [[rx - hw - 14, i1, c.sig, "I₁", "right"], [rx + hw + 14, i2, c.miss, "I₂", "left"]].forEach(([x, v, col, s, al]) => {
      const l = (hh - 16) * v, yc = ry - hh / 2 - 2; if (Math.abs(l) > 2) arrow(ctx, x, yc - l / 2, x, yc + l / 2, col, 2.4);
      txt(ctx, s, x + (al === "right" ? -6 : 6), yc + 4, { color: col, size: 11.5, w: "700", align: al }); });
    /* 구멍의 flux / flux in the hole */
    const nd = Math.round(Math.min(2, S.F) * 6), rr = Math.min(hw, hh) * 0.5;
    for (let i = 0; i < nd; i++) { const a = i * 2.399, r_ = rr * Math.sqrt((i + 0.5) / Math.max(nd, 1)); const x = rx + r_ * Math.cos(a), y = ry - 4 + r_ * Math.sin(a); dot(ctx, x, y, 3.2, null, c.vio); dot(ctx, x, y, 1, c.vio); }
    txt(ctx, "Φ", rx - hw + 12, ry - hh + 20, { color: c.vio, size: 13, w: "700" }); badge(ctx, rx - hw + 32, ry - hh + 15, 2, c);
    /* 순환 전류 / circulating current */
    const rc = Math.min(hw, hh) * 0.72;
    if (Math.abs(ic) > 0.03) { ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 1 + 2 * Math.abs(ic); ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.arc(rx, ry - 4, rc, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); ctx.restore();
      /* I_cir > 0 = 왼쪽 팔에서 아래로, 아래 가로대에서 오른쪽으로 / I_cir > 0 = down the left arm, rightwards along the bottom */
      const ae = ic > 0 ? 0.15 * Math.PI : 0.85 * Math.PI, ab = ae + (ic > 0 ? 0.18 : -0.18), pt = a => [rx + rc * Math.cos(a), ry - 4 + rc * Math.sin(a)];
      arrow(ctx, ...pt(ab), ...pt(ae), c.ink, 1.6); }
    txt(ctx, "I_cir", rx, ry + hh - 9, { color: c.ink, size: 11, w: "700", align: "center" }); badge(ctx, rx + 30, ry + hh - 13, 5, c);
    fitTxt(ctx, tr(`phase 규칙: φ₁ − φ₂ = 2πΦ/Φ₀ = ${(360 * S.F).toFixed(0)}°`, `phase rule: φ₁ − φ₂ = 2πΦ/Φ₀ = ${(360 * S.F).toFixed(0)}°`), R.x + 2, R.y + R.h - 22, R.w - 4, { color: c.vio, size: 11, w: "600" });
    fitTxt(ctx, tr("파랑 = junction 1, 주황 = junction 2, 보라 = Φ, 초록 = bias I", "blue = junction 1, orange = junction 2, violet = Φ, green = bias I"), R.x + 2, R.y + R.h - 6, R.w - 4, { color: c.muted, size: 10 });
  }
  const f = fig("cvPz", H, (ctx, w, h, c) => {
    const side = w >= 760;
    const R = side ? { x: 0, y: 0, w: w * 0.3, h } : { x: 0, y: 0, w, h: 300 };
    const A = side ? { x: w * 0.3 + 14, y: 0, w: w * 0.32, h } : { x: 0, y: 316, w, h: 300 };
    const B = side ? { x: w * 0.62 + 28, y: 0, w: w * 0.38 - 28, h } : { x: 0, y: 632, w, h: h - 632 };
    const d = Math.PI * S.F, mb = S.m * Math.PI / 180, p1 = mb + d, p2 = mb - d;
    ring(ctx, c, R, d, mb);
    /* (나) phasor 둘을 이어 붙이기 / (b) two phasors tip to tail */
    fitTxt(ctx, tr("두 junction의 phase를 더한다", "add the two junction phases"), A.x + 2, A.y + 14, A.w - 4, { color: c.ink, size: 12.5, w: "700" });
    const cx = A.x + A.w / 2, cy = A.y + A.h / 2 + 18, U = Math.min(A.w, A.h - 90) * 0.22;
    ctx.save(); ctx.strokeStyle = c.line; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(cx, cy, 2 * U, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
    line(ctx, [[cx - 2.3 * U, cy], [cx + 2.3 * U, cy]], c.muted, 1); line(ctx, [[cx, cy + 2.3 * U], [cx, cy - 2.3 * U]], c.muted, 1);
    txt(ctx, tr("위 = 전류 쪽", "up = current"), cx + 4, cy - 2.3 * U + 10, { color: c.muted, size: 10 });
    const P = (x, y, a) => [x + U * Math.cos(a), y - U * Math.sin(a)];
    const [x1, y1] = P(cx, cy, p1), [x2, y2] = P(x1, y1, p2);
    arrow(ctx, cx, cy, x1, y1, c.sig, 2.6); arrow(ctx, x1, y1, x2, y2, c.miss, 2.6);
    if (Math.hypot(x2 - cx, y2 - cy) > 4) arrow(ctx, cx, cy, x2, y2, c.vio, 3);
    line(ctx, [[x2, y2], [x2, cy]], c.ok, 2, [4, 3]);
    /* 화살 옆 이름: 화살의 오른쪽 수직 방향으로 비킨다 / arrow names, offset to the right-hand normal of each arrow */
    const lab = (xa, ya, xb, yb, s, col) => { const dx = xb - xa, dy = yb - ya, L = Math.hypot(dx, dy) || 1; txt(ctx, s, (xa + xb) / 2 - dy / L * 14, (ya + yb) / 2 + dx / L * 14 + 4, { color: col, size: 11, w: "700", align: "center" }); };
    lab(cx, cy, x1, y1, "φ₁", c.sig); lab(x1, y1, x2, y2, "φ₂", c.miss);
    if (Math.hypot(x2 - cx, y2 - cy) > 4) badge(ctx, x2 + (x2 >= cx ? 14 : -14), y2 - 10, 3, c);
    wrapTxt(ctx, tr("파랑 (junction 1) + 주황 (junction 2) = 보라 (합). 초록 점선 = 세로 component = I/I_c", "blue (junction 1) + orange (junction 2) = violet (sum). Green dashed = vertical part = I/I_c"), A.x + 2, A.y + 32, A.w - 4, 13, { color: c.muted, size: 10.5 });
    /* (다) I_c(Φ) / (c) I_c(Φ) */
    fitTxt(ctx, tr("보라 화살의 길이 = SQUID 임계 전류", "violet arrow length = SQUID critical current"), B.x + 2, B.y + 14, B.w - 4, { color: c.ink, size: 12.5, w: "700" });
    const bx = { l: B.x + 46, t: B.y + 50, w: B.w - 58, h: B.h - 90 };
    const g = axes(ctx, c, bx, [0, 2], [0, 2.15], { xt: [0, 0.5, 1, 1.5, 2].map(v => [v, String(v)]), yt: [0, 0.5, 1, 1.5, 2].map(v => [v, String(v)]), xlabel: "Φ / Φ₀", ylabel: tr("SQUID 최대 전류 / I_c", "SQUID max current / I_c") });
    const th = []; for (let i = 0; i <= 200; i++) { const x = i / 100; th.push([g.X(x), g.Y(2 * Math.abs(Math.cos(Math.PI * x)))]); } line(ctx, th, c.muted, 1.2, [4, 4]);
    S.trace.forEach(([x, y]) => dot(ctx, g.X(x), g.Y(y), 2.4, c.vio));
    dot(ctx, g.X(S.F), g.Y(2 * Math.abs(Math.cos(d))), 5.5, c.vio, c.ink);
    badge(ctx, g.X(1) + 18, g.Y(2) + 4, 4, c);
    txt(ctx, tr("점선 = 2|cos πΦ/Φ₀|", "dashed = 2|cos πΦ/Φ₀|"), bx.l + bx.w, bx.t - 8, { color: c.muted, size: 10.5, align: "right" });
  });
  function upd(repaint = true) { const z = v => (Math.abs(v) < 0.002 ? 0 : v), d = Math.PI * S.F, mb = S.m * Math.PI / 180, len = 2 * Math.abs(Math.cos(d)), I = z(2 * Math.cos(d) * Math.sin(mb)), Icir = z(Math.cos(mb) * Math.sin(d)), i1 = z(Math.sin(mb + d)), i2 = z(Math.sin(mb - d));
    $("rPz").textContent = tr(`Φ = ${S.F.toFixed(2)} Φ₀: φ₁ − φ₂ = 2πΦ/Φ₀ = ${(360 * S.F).toFixed(0)}° · 보라 화살 길이 2|cos(πΦ/Φ₀)| = ${len.toFixed(3)} → SQUID 임계 전류 ${len.toFixed(3)} × ${Ic} = ${(len * Ic).toFixed(1)} µA\n평균 phase φ̄ = ${S.m}°: I₁ = ${(i1 * Ic).toFixed(1)} µA, I₂ = ${(i2 * Ic).toFixed(1)} µA → I = I₁ + I₂ = 2\u2009I_c cos(πΦ/Φ₀) sin φ̄ = ${(I * Ic).toFixed(1)} µA, 순환 전류 I_cir = (I₁ − I₂)/2 = ${(Icir * Ic).toFixed(1)} µA`,
      `Φ = ${S.F.toFixed(2)} Φ₀: φ₁ − φ₂ = 2πΦ/Φ₀ = ${(360 * S.F).toFixed(0)}° · violet arrow length 2|cos(πΦ/Φ₀)| = ${len.toFixed(3)} → SQUID critical current ${len.toFixed(3)} × ${Ic} = ${(len * Ic).toFixed(1)} µA\nmean phase φ̄ = ${S.m}°: I₁ = ${(i1 * Ic).toFixed(1)} µA, I₂ = ${(i2 * Ic).toFixed(1)} µA → I = I₁ + I₂ = 2\u2009I_c cos(πΦ/Φ₀) sin φ̄ = ${(I * Ic).toFixed(1)} µA, circulating current I_cir = (I₁ − I₂)/2 = ${(Icir * Ic).toFixed(1)} µA`);
    if (repaint) paint(f); }
  const pl = playLoop(f, $("bPzPlay"), dt => { if (!S.sweep) { S.sweep = true; S.trace = []; S.F = 0; S.m = 90; $("iPzM").value = 90; $("oPzM").textContent = "90°"; }
    S.F = Math.min(2, S.F + dt / 3); S.trace.push([S.F, 2 * Math.abs(Math.cos(Math.PI * S.F))]); $("iPzF").value = S.F; $("oPzF").textContent = S.F.toFixed(2); upd(false);
    if (S.F >= 2) { S.sweep = false; return false; } return true; }, [tr("▶ Φ를 0 → 2Φ₀로 훑기", "▶ Sweep Φ from 0 to 2Φ₀"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  bindRange("iPzF", "oPzF", v => v.toFixed(2), v => { S.F = v; S.sweep = false; upd(); });
  bindRange("iPzM", "oPzM", v => v + "°", v => { S.m = v; upd(); });
  S.F = +$("iPzF").value; S.m = +$("iPzM").value; upd();
})();

/* ───────────── 5절 (2): I_c(Φ) → V–I → V–Φ / §5 (2) I_c(Φ) → V–I → V–Φ ───────────── */
(function () {
  const S = { f: 0.25, b: 0.97, I: 45 }, Ic = EX.Icj, R = EX.Rhalf;
  const IcS = (phi, b) => { const D = 1 / (1 + b); return 2 * Ic * (1 - D * (1 - Math.abs(Math.cos(Math.PI * phi)))); };
  const Vb = phi => rsj(S.I, IcS(phi, S.b), R);
  /* 가장 가파른 점 (수치 derivative) / steepest point (numerical derivative) */
  function steep() { let best = [0, 0]; for (let i = 1; i < 500; i++) { const x = i / 1000, s = (Vb(x + 0.001) - Vb(x - 0.001)) / 0.002; if (Math.abs(s) > Math.abs(best[1])) best = [x, s]; } return best; }
  const f = fig("cv4", w => (stacked(w, 220, 3, 20) ? 800 : 320), (ctx, w, h, c) => {
    const P = panels(w, h, 3, 20, 220);
    const DOTS = [[0, c.sig], [0.5, c.fa], [S.f, c.vio]];
    /* 1: I_c(Φ)와 bias / 1: I_c(Φ) and the bias */
    { const p = P[0], box = { l: p.x + 40, t: p.y + 58, w: p.w - 48, h: p.h - 100 };
      fitTxt(ctx, tr("임계 전류가 Φ에 따라 움직인다", "the critical current moves with Φ"), p.x + 2, p.y + 14, p.w - 4, { color: c.ink, size: 12, w: "700" });
      const ymI = Math.max(2.3 * Ic, Math.min(84, S.I + 5));
      const { X, Y } = axes(ctx, c, box, [0, 2], [0, ymI], { xt: [0, 0.5, 1, 1.5, 2].map(x => [x, x + ""]), yt: niceTicks(0, ymI, 4, x => x.toFixed(0)), xlabel: "Φ / Φ₀", ylabel: tr("SQUID I_c (µA)", "SQUID I_c (µA)") });
      const a = [], b0 = []; for (let i = 0; i <= 400; i++) { const x = i / 200; a.push([X(x), Y(IcS(x, S.b))]); b0.push([X(x), Y(IcS(x, 0))]); }
      line(ctx, b0, c.muted, 1.3, [4, 3]); line(ctx, a, c.ink, 2.2);
      if (S.I <= ymI) { line(ctx, [[box.l, Y(S.I)], [box.l + box.w, Y(S.I)]], c.ok, 1.4, [6, 3]); txt(ctx, tr("bias", "bias"), box.l + box.w - 2, Y(S.I) - 4, { color: c.ok, size: 10.5, w: "600", align: "right" }); }
      DOTS.forEach(([phi, col]) => dot(ctx, X(phi), Y(IcS(phi, S.b)), 5, col, c.ink));
      fitTxt(ctx, tr("점선 β_L = 0, 실선 고른 β_L", "dashed β_L = 0, solid chosen β_L"), p.x + 2, p.y + 30, p.w - 4, { color: c.muted, size: 10.5 });
      badge(ctx, box.l + box.w - 10, box.t + box.h - 12, 6, c); }
    /* 2: V–I 셋 / 2: three V–I curves */
    { const p = P[1], box = { l: p.x + 40, t: p.y + 58, w: p.w - 48, h: p.h - 100 };
      fitTxt(ctx, tr("V–I 곡선이 Φ마다 다르다", "the V–I curve differs with Φ"), p.x + 2, p.y + 14, p.w - 4, { color: c.ink, size: 12, w: "700" });
      const { X, Y } = axes(ctx, c, box, [0, 80], [0, 80], { xt: [0, 20, 40, 60, 80].map(x => [x, x + ""]), yt: [0, 20, 40, 60, 80].map(x => [x, x + ""]), xlabel: tr("bias 전류 (µA)", "bias current (µA)"), ylabel: "V (µV)" });
      DOTS.forEach(([phi, col], j) => { const m = []; for (let i = 0; i <= 160; i++) { const I = i / 2; m.push([X(I), Y(rsj(I, IcS(phi, S.b), R))]); } line(ctx, m, col, j === 2 ? 2.4 : 1.6, j === 2 ? null : [5, 3]); });
      line(ctx, [[X(S.I), box.t], [X(S.I), box.t + box.h]], c.ok, 1.4, [6, 3]);
      DOTS.forEach(([phi, col]) => dot(ctx, X(S.I), Y(rsj(S.I, IcS(phi, S.b), R)), 4.5, col, c.ink));
      fitTxt(ctx, tr("파랑 Φ = 0, 빨강 Φ₀/2, 보라 고른 Φ; 초록 = bias", "blue Φ = 0, red Φ₀/2, violet chosen Φ; green = bias"), p.x + 2, p.y + 30, p.w - 4, { color: c.muted, size: 10.5 });
      badge(ctx, X(S.I) - 14, box.t + 10, 7, c); }
    /* 3: 고정 bias에서 V(Φ) / 3: V(Φ) at the fixed bias */
    { const p = P[2], box = { l: p.x + 40, t: p.y + 58, w: p.w - 48, h: p.h - 100 };
      fitTxt(ctx, tr("고정 bias: V가 주기 Φ₀로 흔들린다", "fixed bias: V swings with period Φ₀"), p.x + 2, p.y + 14, p.w - 4, { color: c.ink, size: 12, w: "700" });
      const { X, Y } = axes(ctx, c, box, [0, 2], [0, 80], { xt: [0, 0.5, 1, 1.5, 2].map(x => [x, x + ""]), yt: [0, 20, 40, 60, 80].map(x => [x, x + ""]), xlabel: "Φ / Φ₀", ylabel: "V (µV)" });
      const m = []; for (let i = 0; i <= 400; i++) { const x = i / 200; m.push([X(x), Y(Vb(x))]); } line(ctx, m, c.ink, 2.2);
      const v0 = Vb(0), vh = Vb(0.5), [xs, ss] = steep();
      if (Math.abs(vh - v0) > 1) { const xa = X(1.5); dimArrow(ctx, xa, Y(Math.min(v0, vh)), xa, Y(Math.max(v0, vh)), c.fa, 1.4); txt(ctx, "ΔV", xa + 5, (Y(v0) + Y(vh)) / 2 + 4, { color: c.fa, size: 11, w: "700" }); }
      if (Math.abs(ss) > 1) { const dx = Math.min(0.12, 30 / Math.abs(ss)), y0 = Vb(xs); line(ctx, [[X(xs - dx), Y(y0 - ss * dx)], [X(xs + dx), Y(y0 + ss * dx)]], c.miss, 2.4); txt(ctx, tr("주황 = 가장 가파른 기울기 V_{Φ}", "orange = steepest slope V_{Φ}"), box.l + 6, box.t + 12, { color: c.miss, size: 10.5, w: "600" }); }
      DOTS.forEach(([phi, col]) => dot(ctx, X(phi), Y(Vb(phi)), 4.5, col, c.ink));
      fitTxt(ctx, tr(`bias ${S.I} µA에서 (가운데 그림의 초록 선)`, `at bias ${S.I} µA (the green line in the middle panel)`), p.x + 2, p.y + 30, p.w - 4, { color: c.muted, size: 10.5 });
      badge(ctx, box.l + box.w - 10, box.t + 10, 8, c); }
  });
  function upd() { const v0 = Vb(0), vh = Vb(0.5), vf = Vb(S.f), ss = steep()[1];
    $("r4").textContent = `Φ = ${S.f.toFixed(2)} Φ₀: SQUID I_c = ${IcS(S.f, S.b).toFixed(1)} µA (${tr(`최대 ${(2 * Ic).toFixed(1)}, Φ₀/2에서 ${IcS(0.5, S.b).toFixed(1)}`, `max ${(2 * Ic).toFixed(1)}, ${IcS(0.5, S.b).toFixed(1)} at Φ₀/2`)}) · bias ${S.I} µA: V = ${vf.toFixed(1)} µV · ΔV = V(Φ₀/2) − V(0) = ${(vh - v0).toFixed(1)} µV · V_{Φ} max ≈ ${Math.abs(ss).toFixed(0)} µV/Φ₀`; paint(f); }
  bindRange("i4f", "o4f", v => v.toFixed(2), v => { S.f = v; upd(); });
  bindRange("i4b", "o4b", v => v.toFixed(2), v => { S.b = v; upd(); });
  bindRange("i4i", "o4i", v => v + " µA", v => { S.I = v; upd(); });
  S.f = +$("i4f").value; S.b = +$("i4b").value; S.I = +$("i4i").value; upd();
})();

/* ───────────── 11절 Part 2: 측정한 V–Φ (REAL DATA, 실험 절) / §11 Part 2: measured V–Φ (REAL DATA, lab section) ───────────── */
(function () {
  const S = { m: 0.25 }, V = D15.vphi, fitV = x => V.mean + V.amp * Math.cos(2 * Math.PI * x / V.P + V.ph);
  const x0 = Math.min(...V.x), x1 = Math.max(...V.x);
  const f = fig("cv5", w => (w >= 640 ? 300 : 320), (ctx, w, h, c) => {
    const box = { l: 50, t: 34, w: w - 66 - 62, h: h - 72 };   /* 오른쪽 62 px = ΔV 표시 자리 / right 62 px = room for the ΔV mark */
    const { X, Y } = axes(ctx, c, box, [x0, x1], [4, 16], { xt: niceTicks(x0, x1, 6, v => v.toFixed(0)), yt: [4, 6, 8, 10, 12, 14, 16].map(v => [v, v + ""]), xlabel: tr("modulation coil 전류 (µA)", "modulation coil current (µA)"), ylabel: "V (µV)" });
    V.x.forEach((x, i) => dot(ctx, X(x), Y(V.y[i]), 1.5, c.sig));
    const m = []; for (let i = 0; i <= 600; i++) { const x = x0 + i / 600 * (x1 - x0); m.push([X(x), Y(fitV(x))]); } line(ctx, m, c.fa, 2);
    const xm = S.m * V.P; if (xm >= x0 && xm <= x1) { line(ctx, [[X(xm), box.t], [X(xm), box.t + box.h]], c.vio, 1.2, [4, 3]); dot(ctx, X(xm), Y(fitV(xm)), 6, c.vio, c.ink);
      /* 표시 점의 기울기 / slope at the marker */
      const sl = -V.amp * 2 * Math.PI / V.P * Math.sin(2 * Math.PI * xm / V.P + V.ph), dx = V.P * 0.12; line(ctx, [[X(xm - dx), Y(fitV(xm) - sl * dx)], [X(xm + dx), Y(fitV(xm) + sl * dx)]], c.vio, 2.2); }
    // 한 주기 표시 / mark one period
    const k0 = Math.ceil((x0 * 2 * Math.PI / V.P + V.ph) / (2 * Math.PI)), xa = (2 * Math.PI * k0 - V.ph) * V.P / (2 * Math.PI);
    if (xa + V.P <= x1) { [xa, xa + V.P].forEach(x => line(ctx, [[X(x), Y(V.mean + V.amp)], [X(x), Y(4.6)]], c.ok, 1, [2, 3]));
      dimArrow(ctx, X(xa), Y(4.6), X(xa + V.P), Y(4.6), c.ok, 1.6); txt(ctx, `ΔI = ${V.P.toFixed(1)} µA (Φ₀)`, X(xa + V.P / 2), Y(4.6) - 5, { color: c.ok, size: 10.5, align: "center", w: "600" }); }
    /* ΔV: peak–골, 오른쪽 빈 자리에 / ΔV: peak to valley, in the free strip on the right */
    [V.mean + V.amp, V.mean - V.amp].forEach(v => line(ctx, [[box.l, Y(v)], [box.l + box.w + 30, Y(v)]], c.fa, 1, [3, 4]));
    const xx = box.l + box.w + 24; dimArrow(ctx, xx, Y(V.mean - V.amp), xx, Y(V.mean + V.amp), c.fa, 1.6);
    txt(ctx, "ΔV =", xx + 6, Y(V.mean) - 3, { color: c.fa, size: 10.5, w: "700" }); txt(ctx, `${(2 * V.amp).toFixed(1)} µV`, xx + 6, Y(V.mean) + 11, { color: c.fa, size: 10.5, w: "700" });
    fitTxt(ctx, tr("파란 점 = 측정, 빨강 = sine fit, 보라 = 표시와 그 점의 기울기", "blue dots = measured, red = sine fit, violet = marker and the slope there"), box.l + box.w, box.t - 8, box.w - 60, { color: c.muted, size: 10.5, align: "right" });
  });
  function upd() { const xm = S.m * V.P, sl = -V.amp * 2 * Math.PI * Math.sin(2 * Math.PI * xm / V.P + V.ph);
    $("r5").textContent = `${tr("주기", "period")} ${V.P} µA → M = Φ₀/ΔI = ${SQ.M} pH · ΔV = ${(2 * V.amp).toFixed(2)} µV (sine), V_{Φ} max = ${(2 * Math.PI * V.amp).toFixed(1)} µV/Φ₀ · ${tr("표시", "marker")} ${S.m.toFixed(2)} Φ₀ (${xm.toFixed(0)} µA): V = ${fitV(xm).toFixed(2)} µV, dV/dΦ = ${sl.toFixed(1)} µV/Φ₀ · R² ${V.R2}`; paint(f); }
  bindRange("i5m", "o5m", v => v.toFixed(2), v => { S.m = v; upd(); });
  S.m = +$("i5m").value; upd();
})();

/* ───────────── 6절: β_L 세 가지 (왼쪽: ΔV가 줄어드는 몫, 오른쪽: 온도에 따른 β_L) / §6 β_L three ways (left: how ΔV shrinks, right: β_L versus temperature) ───────────── */
(function () {
  const S = { dV: 15, L: 50 };
  const b31 = () => 2 * S.L * 1e-12 * EX.Icj * 1e-6 / PHI0, b32 = () => 4 * EX.IcRN / (Math.PI * S.dV) - 1;
  const fac = T => 1 - 3.57 * Math.sqrt(KB * T * S.L * 1e-12) / PHI0;
  const b35 = T => 4 * EX.IcRN / (Math.PI * S.dV) * fac(T) - 1;
  const f = fig("cv6", w => (w >= 640 ? 300 : 590), (ctx, w, h, c) => {
    const side = w >= 640, A = side ? { x: 0, y: 0, w: w * 0.4, h } : { x: 0, y: 0, w, h: 270 }, B = side ? { x: w * 0.4 + 24, y: 0, w: w * 0.6 - 24, h } : { x: 0, y: 286, w, h: h - 286 };
    /* (가) ΔV 막대 / (a) ΔV bars */
    fitTxt(ctx, tr("ΔV: 77 K의 noise가 modulation을 줄인다", "ΔV: noise at 77 K shrinks the modulation"), A.x + 2, A.y + 14, A.w - 4, { color: c.ink, size: 12, w: "700" });
    const e0 = 4 * EX.IcRN / (Math.PI * (1 + b31())), eT = e0 * fac(77), xmax = Math.max(30, e0, S.dV) * 1.05;
    const bl = A.x + 24, bw = A.w - 24 - 62, X = v => bl + v / xmax * bw;
    const rows = [[e0, c.muted, tr("noise 없을 때 기대 ΔV (β_L = (i))", "expected ΔV with no noise (β_L = (i))"), 2], [eT, c.fa, tr(`× 77 K 열 인자 ${fac(77).toFixed(3)}`, `× thermal factor at 77 K ${fac(77).toFixed(3)}`), 3], [S.dV, c.ink, tr("보이는 ΔV (예시 값, slider)", "observed ΔV (example value, slider)"), 0]];
    const rh = (A.h - 70) / 3;
    rows.forEach(([v, col, lab, n], j) => { const y = A.y + 40 + j * rh;
      fitTxt(ctx, lab, bl, y + 4, A.w - 26, { color: col === c.muted ? c.ink : col, size: 10.5, w: "600" });
      ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = j === 2 ? 0.85 : 0.6; ctx.fillRect(bl, y + 10, X(v) - bl, 16); ctx.restore();
      txt(ctx, `${v.toFixed(1)} µV`, X(v) + 5, y + 23, { color: col === c.muted ? c.ink : col, size: 11, w: "700", mono: true });
      if (n) badge(ctx, A.x + 10, y + 18, n, c); });
    line(ctx, [[bl, A.y + A.h - 22], [bl + bw, A.y + A.h - 22]], c.muted, 1);
    [0, 10, 20, 30].filter(v => v <= xmax).forEach(v => txt(ctx, String(v), X(v), A.y + A.h - 8, { color: c.muted, size: 10, mono: true, align: "center" }));
    /* (나) 온도에 따른 β_L / (b) β_L versus temperature */
    fitTxt(ctx, tr("같은 ΔV로 구한 β_L: 보정 (iii)만 (i)에 가깝다", "β_L from the same ΔV: only the corrected (iii) is near (i)"), B.x + 2, B.y + 14, B.w - 4, { color: c.ink, size: 12, w: "700" });
    const box = { l: B.x + 40, t: B.y + 40, w: B.w - 50, h: B.h - 76 }, lt = T => Math.log10(T);
    const ym = Math.max(3.2, b32() * 1.3);
    const { X: XT, Y } = axes(ctx, c, box, [lt(2), lt(120)], [0, ym], { xt: [2, 4, 10, 20, 40, 77, 120].map(T => [lt(T), T + ""]), yt: niceTicks(0, ym, 5, v => v.toFixed(0)), xlabel: tr("온도 T (K, log)", "temperature T (K, log)"), ylabel: "β_L" });
    line(ctx, [[box.l, Y(b31())], [box.l + box.w, Y(b31())]], c.ok, 2); txt(ctx, `(i) 2L I_c/Φ₀ = ${b31().toFixed(2)}`, box.l + 26, Y(b31()) - 5, { color: c.ok, size: 10.5, w: "600" });
    line(ctx, [[box.l, Y(b32())], [box.l + box.w, Y(b32())]], c.muted, 1.6, [5, 4]); txt(ctx, tr(`(ii) noise 무시 = ${b32().toFixed(2)}`, `(ii) noise ignored = ${b32().toFixed(2)}`), box.l + 26, Y(b32()) - 5, { color: c.muted, size: 10.5, w: "600" });
    const m = []; for (let i = 0; i <= 200; i++) { const T = 10 ** (lt(2) + i / 200 * (lt(120) - lt(2))); m.push([XT(lt(T)), Y(Math.max(0, b35(T)))]); } line(ctx, m, c.fa, 2.2);
    line(ctx, [[XT(lt(77)), box.t], [XT(lt(77)), box.t + box.h]], c.sig, 1, [3, 3]); dot(ctx, XT(lt(77)), Y(b35(77)), 6, c.fa, c.ink);
    txt(ctx, tr(`(iii) 열 보정: 77 K에서 ${b35(77).toFixed(2)}`, `(iii) thermal correction: ${b35(77).toFixed(2)} at 77 K`), XT(lt(5)), Y(Math.max(0, b35(5))) - 8, { color: c.fa, size: 10.5, w: "600" });
    badge(ctx, box.l + 12, Y(b31()) - 9, 1, c); badge(ctx, box.l + 12, Y(b32()) - 9, 4, c); badge(ctx, XT(lt(77)) + 14, Y(b35(77)) - 12, 5, c);
  });
  function upd() {
    $("r6").textContent = `ΔV = ${S.dV.toFixed(1)} µV, L = ${S.L} pH, I_c = ${EX.Icj} µA, I_c R_N = ${EX.IcRN} µV · (i) ${b31().toFixed(2)} · (ii) ${b32().toFixed(2)} · (iii) 77 K ${b35(77).toFixed(2)} (${tr("열 인자", "thermal factor")} ${fac(77).toFixed(3)}), 4 K ${b35(4.2).toFixed(2)} (${tr("인자", "factor")} ${fac(4.2).toFixed(2)})`; paint(f); }
  bindRange("i6v", "o6v", v => v.toFixed(1) + " µV", v => { S.dV = v; upd(); });
  bindRange("i6l", "o6l", v => v + " pH", v => { S.L = v; upd(); });
  S.dV = +$("i6v").value; S.L = +$("i6l").value; upd();
})();

/* ───────────── 7절 (1): flux-locked loop 회로 (정지 그림) / §7 (1) the flux-locked loop circuit (static figure) ───────────── */
(function () {
  const SIDE = 700;
  const f = fig("cvFl", w => (w >= SIDE ? 270 : 390), (ctx, w, h, c) => {
    const side = w >= SIDE, yT = side ? 112 : 92, yB = side ? h - 34 : 214, s = 19;
    const xS = side ? 90 : 56, xG = w * (side ? 0.4 : 0.42), xI = w * (side ? 0.6 : 0.64), xN = w * (side ? 0.8 : 0.86), xR = (xS + xN) / 2;
    const NOTE = {
      sq: tr("SQUID: 가장 가파른 점에서 V ∝ Φ_ext + Φ_fb (오차 신호)", "SQUID: at the steepest point V ∝ Φ_ext + Φ_fb (error signal)"),
      amp: tr("preamplifier G와 integrator τ: 오차가 0이 아닌 한 출력을 계속 바꾼다", "preamplifier G and integrator τ: keep changing the output while the error is not 0"),
      fb: tr("feedback coil M_f: Φ_fb = M_f I_fb = −Φ_ext", "feedback coil M_f: Φ_fb = M_f I_fb = −Φ_ext"),
      out: tr("V_out = R_FB I_fb ∝ Φ_ext: 접히지 않는 출력", "V_out = R_FB I_fb ∝ Φ_ext: an output that never folds")
    };
    /* 바깥 flux (보라) / applied flux (violet) */
    [-8, 8].forEach(dx => arrow(ctx, xS + dx, yT - 70, xS + dx, yT - s - 4, c.vio, 1.8));
    txt(ctx, tr("바깥 flux Φ_ext", "applied flux Φ_ext"), xS + 16, yT - 60, { color: c.vio, size: 11, w: "700" });
    /* SQUID 고리와 junction 둘 / SQUID loop and its two junctions */
    ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 3.5; ctx.strokeRect(xS - s, yT - s, 2 * s, 2 * s); ctx.restore();
    ctx.save(); ctx.fillStyle = c.sig; ctx.fillRect(xS - s - 5, yT - 3, 10, 6); ctx.fillStyle = c.miss; ctx.fillRect(xS + s - 5, yT - 3, 10, 6); ctx.restore();
    badge(ctx, xS - s - 14, yT - s - 4, 1, c);
    /* feedback coil (초록), SQUID 바로 아래 / feedback coil (green), just under the SQUID */
    const yc = yT + s + 18;
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.strokeStyle = c.ok; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(xS - 12 + 12 * i, yc, 7, 5, 0, 0, 2 * Math.PI); ctx.stroke(); ctx.restore(); }
    /* 신호 길: SQUID → G → ∫ → node → V_out / signal path */
    line(ctx, [[xS + s, yT], [xG - 16, yT]], c.ink, 1.6); arrow(ctx, xG - 34, yT, xG - 18, yT, c.ink, 1.6);
    ctx.save(); ctx.fillStyle = c.bg; ctx.strokeStyle = c.ink; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(xG - 16, yT - 18); ctx.lineTo(xG + 18, yT); ctx.lineTo(xG - 16, yT + 18); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    txt(ctx, "G", xG - 5, yT + 5, { color: c.ink, size: 13, w: "700", align: "center" });
    line(ctx, [[xG + 18, yT], [xI - 28, yT]], c.ink, 1.6);
    ctx.save(); ctx.fillStyle = c.bg; ctx.strokeStyle = c.ink; ctx.lineWidth = 1.8; ctx.strokeRect(xI - 28, yT - 18, 56, 36); ctx.restore();
    txt(ctx, "∫ dt / τ", xI, yT + 5, { color: c.ink, size: 12, w: "700", align: "center" });
    badge(ctx, (xG + xI) / 2, yT - 28, 2, c);
    line(ctx, [[xI + 28, yT], [xN, yT]], c.ok, 2); dot(ctx, xN, yT, 3.5, c.ok);
    arrow(ctx, xN, yT, w - 6, yT, c.ok, 2);
    txt(ctx, "V_out", w - 6, yT - 8, { color: c.ok, size: 12, w: "700", align: "right" });
    badge(ctx, xN, yT - 24, 4, c);
    /* feedback 길: node → R_FB → coil / feedback path: node → R_FB → coil */
    line(ctx, [[xN, yT], [xN, yB], [xR + 24, yB]], c.ok, 2);
    const zz = [[xR + 24, yB]]; for (let i = 0; i < 6; i++) zz.push([xR + 24 - 8 * (i + 0.5), yB + (i % 2 ? 7 : -7)]); zz.push([xR - 24, yB]); line(ctx, zz, c.ok, 2);
    line(ctx, [[xR - 24, yB], [xS + 12, yB], [xS + 12, yc + 5]], c.ok, 2);
    const xa = (xR - 24 + xS + 12) / 2; arrow(ctx, xa + 8, yB, xa - 4, yB, c.ok, 2);
    txt(ctx, "I_fb", xa + 2, yB - 9, { color: c.ok, size: 11.5, w: "700", align: "center" });
    txt(ctx, "R_FB", xR, yB - 12, { color: c.ok, size: 11.5, w: "700", align: "center" });
    badge(ctx, xR + 40, yB - 12, 3, c);
    if (side) {
      /* 넓은 화면: 이름을 부품 옆에 / wide screen: names next to the parts */
      wrapTxt(ctx, NOTE.sq, xS + s + 10, yT - 40, xG - 16 - (xS + s + 10) - 10, 13, { color: c.ink, size: 10.5 });
      wrapTxt(ctx, NOTE.amp, xG - 16, yT + 34, xI + 28 - (xG - 16), 13, { color: c.ink, size: 10.5 });
      wrapTxt(ctx, NOTE.fb, xS + 24, yc + 4, xG - 30 - (xS + 24), 13, { color: c.ok, size: 10.5, w: "600" });
      wrapTxt(ctx, NOTE.out, xN + 10, yT + 24, w - xN - 12, 13, { color: c.ok, size: 10.5, w: "600" });
    } else {
      /* 좁은 화면: 번호 목록으로 아래에 / narrow screen: a numbered legend underneath */
      let y = yB + 34;
      [NOTE.sq, NOTE.amp, NOTE.fb, NOTE.out].forEach((t, i) => { badge(ctx, 10, y - 4, i + 1, c); y += wrapTxt(ctx, t, 24, y, w - 28, 13, { color: i >= 2 ? c.ok : c.ink, size: 10.5, w: i >= 2 ? "600" : "400" }) * 13 + 6; });
    }
  });
  paint(f);
})();

/* ───────────── 7절 (2): flux-locked loop 모의 / §7 (2) flux-locked loop simulation ───────────── */
(function () {
  const S = { A: 2.5, v: 1 }, N = 1000, CAL = 0.4136, BPHI = 1;   /* 이론 FLL 예: 10 kΩ × Φ₀ / 50 pH, B_Φ = 1 µT/Φ₀ / FLL example of the theory part */
  function sim() { const g = 1.9 * 10 ** (S.v - 2); let fb = 0; const ext = [], out = [], err = [];
    for (let n = 0; n <= 2 * N; n++) { const pe = S.A * Math.sin(2 * Math.PI * n / N); const e = Math.sin(2 * Math.PI * (pe + fb)) / (2 * Math.PI); fb -= g * e; ext.push(pe); out.push(-fb); err.push(pe + fb); }
    return { ext, out, err, g }; }
  const f = fig("cv7", w => (w >= 640 ? 360 : 380), (ctx, w, h, c) => {
    const r = sim(), P = [{ x: 0, y: 0, w, h: h * 0.6 }, { x: 0, y: h * 0.6, w, h: h * 0.4 }];
    { const p = P[0], box = { l: p.x + 50, t: p.y + 24, w: p.w - 66, h: p.h - 50 }, ym = Math.ceil(S.A + 0.5);
      const { X, Y } = axes(ctx, c, box, [0, 2], [-ym, ym], { xt: [], yt: niceTicks(-ym, ym, 4, v => v.toFixed(0).replace("-", "−")), ylabel: tr("flux (Φ₀)", "flux (Φ₀)") });
      line(ctx, r.ext.map((v, i) => [X(i / N), Y(v)]), c.ink, 1.6, [5, 3]); line(ctx, r.out.map((v, i) => [X(i / N), Y(v)]), c.ok, 2.2);
      txt(ctx, tr("검정 점선 = 바깥 flux Φ_ext, 초록 = 잠긴 FLL 출력 V_out ÷ k_FLL", "black dashed = applied flux Φ_ext, green = locked FLL output V_out ÷ k_FLL"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 50, t: p.y + 10, w: p.w - 66, h: p.h - 44 };
      const { X, Y } = axes(ctx, c, box, [0, 2], [-1.2, 1.2], { xt: [0, 0.5, 1, 1.5, 2].map(v => [v, v + ""]), yt: [-1, 0, 1].map(v => [v, (v + "").replace("-", "−")]), xlabel: tr("시간 (신호 주기)", "time (signal periods)"), ylabel: tr("열린 loop V (상대)", "open-loop V (rel.)") });
      line(ctx, r.ext.map((v, i) => [X(i / N), Y(Math.sin(2 * Math.PI * v))]), c.muted, 1.4);
      txt(ctx, tr("회색 = loop 없는 SQUID 전압: Φ₀마다 접힌다", "grey = SQUID voltage without the loop: folds every Φ₀"), box.l + box.w, box.t + box.h - 6, { color: c.muted, size: 10.5, align: "right" }); }
  });
  function upd() { const r = sim(), me = Math.max(...r.err.slice(N / 4).map(Math.abs)), slip = Math.round(r.err[r.err.length - 1]);
    $("r7").textContent = `loop gain ${r.g.toFixed(3)}: ${tr("최대 tracking 오차", "max tracking error")} ${me.toFixed(3)} Φ₀` + (Math.abs(slip) >= 1 || me > 0.5 ? tr(` · 잠금이 풀려 ${Math.abs(slip)} Φ₀ 미끄러짐`, ` · lock lost, slipped ${Math.abs(slip)} Φ₀`) : tr(" · 잠김", " · locked")) +
      `\n${tr("바깥 magnetic field amplitude", "applied field amplitude")} ${S.A.toFixed(2)} Φ₀ × ${BPHI} µT/Φ₀ = ${(S.A * BPHI).toFixed(2)} µT → ${tr("출력", "output")} ${(S.A * CAL).toFixed(2)} V (${CAL} V/Φ₀) · ${tr("보정", "calibration")} ${(BPHI / CAL).toFixed(3)} µT/V`; paint(f); }
  bindRange("i7a", "o7a", v => v.toFixed(2) + " Φ₀", v => { S.A = v; upd(); });
  bindRange("i7g", "o7g", v => (1.9 * 10 ** (v - 2)).toFixed(3), v => { S.v = v; upd(); });
  S.A = +$("i7a").value; S.v = +$("i7g").value; upd();
})();

/* ───────────── 8절: qubit으로 (왼쪽: level 사다리, 오른쪽: f₀₁ 대 I_c) / §8 to qubits (left: level ladder, right: f₀₁ versus I_c) ───────────── */
(function () {
  const S = { li: 1.4771, C: 80, lt: -1.8239 };
  const EJ = Ic => PHI0 * Ic / (2 * Math.PI) / HP, EC = C => QE * QE / (2 * C * 1e-15) / HP;   // Hz
  const f01 = (Ic, C) => Math.sqrt(8 * EJ(Ic) * EC(C)) - EC(C);
  const f = fig("cv8", w => (w >= 700 ? 320 : 640), (ctx, w, h, c) => {
    const side = w >= 700, A = side ? { x: 0, y: 0, w: w * 0.36, h } : { x: 0, y: 0, w, h: 300 }, B = side ? { x: w * 0.36 + 20, y: 0, w: w * 0.64 - 20, h } : { x: 0, y: 316, w, h: h - 316 };
    const Ic = 10 ** S.li * 1e-9, fq = f01(Ic, S.C), ec = EC(S.C), f12 = fq - ec;
    /* (가) 회로와 사다리 / (a) circuit and ladder */
    fitTxt(ctx, tr("junction + C: 간격이 다른 level", "junction + C: unequal level spacing"), A.x + 2, A.y + 14, A.w - 4, { color: c.ink, size: 12, w: "700" });
    const cx = A.x + 58, cy = A.y + 52;   /* 회로: junction (×)과 C가 병렬 / circuit: junction (×) in parallel with C */
    line(ctx, [[cx - 22, cy - 18], [cx + 22, cy - 18]], c.ink, 1.6); line(ctx, [[cx - 22, cy + 18], [cx + 22, cy + 18]], c.ink, 1.6);
    line(ctx, [[cx - 22, cy - 18], [cx - 22, cy + 18]], c.ink, 1.6); line(ctx, [[cx - 28, cy - 6], [cx - 16, cy + 6]], c.vio, 2.4); line(ctx, [[cx - 28, cy + 6], [cx - 16, cy - 6]], c.vio, 2.4);
    line(ctx, [[cx + 22, cy - 18], [cx + 22, cy - 3]], c.ink, 1.6); line(ctx, [[cx + 22, cy + 3], [cx + 22, cy + 18]], c.ink, 1.6); line(ctx, [[cx + 14, cy - 3], [cx + 30, cy - 3]], c.ink, 2); line(ctx, [[cx + 14, cy + 3], [cx + 30, cy + 3]], c.ink, 2);
    txt(ctx, "L_J", cx - 32, cy + 4, { color: c.vio, size: 11, w: "700", align: "right" }); txt(ctx, "C", cx + 34, cy + 4, { color: c.ink, size: 11, w: "700" });
    wrapTxt(ctx, tr(`L_J = Φ₀/2πI_c = ${(PHI0 / (2 * Math.PI * Ic) * 1e9).toFixed(Ic < 1e-6 ? 1 : 4)} nH, C = ${S.C} fF`, `L_J = Φ₀/2πI_c = ${(PHI0 / (2 * Math.PI * Ic) * 1e9).toFixed(Ic < 1e-6 ? 1 : 4)} nH, C = ${S.C} fF`), cx + 52, cy - 4, A.x + A.w - cx - 54, 13, { color: c.ink, size: 10.5 });
    badge(ctx, cx + 42, cy - 20, 1, c);
    const xL = A.x + A.w * 0.2, xT = A.x + A.w * 0.52, hb = Math.min(30, A.w * 0.1), y0 = A.y + A.h - 40, s0 = (A.h - 150) / 3;
    const dl = Math.min(0.22, 4 * ec / Math.max(fq, 1)), yT_ = [y0, y0 - s0, y0 - s0 - s0 * (1 - dl), y0 - s0 - s0 * (1 - dl) - s0 * (1 - 2 * dl)];
    [0, 1, 2, 3].forEach(n => { line(ctx, [[xL - hb, y0 - n * s0], [xL + hb, y0 - n * s0]], c.muted, 2.2); line(ctx, [[xT - hb, yT_[n]], [xT + hb, yT_[n]]], c.vio, 2.6);
      txt(ctx, `|${n}⟩`, xT - hb - 4, yT_[n] + 4, { color: c.vio, size: 10.5, align: "right" }); });
    arrow(ctx, xT + hb + 8, yT_[0], xT + hb + 8, yT_[1] + 2, c.ok, 2); arrow(ctx, xT + hb + 8, yT_[1], xT + hb + 8, yT_[2] + 2, c.muted, 1.6);
    txt(ctx, `f₀₁ = ${(fq / 1e9).toFixed(2)} GHz`, xT + hb + 13, (yT_[0] + yT_[1]) / 2 + 4, { color: c.ok, size: 10.5, w: "700" });
    txt(ctx, `f₁₂ = ${(f12 / 1e9).toFixed(2)} GHz`, xT + hb + 13, (yT_[1] + yT_[2]) / 2 + 4, { color: c.muted, size: 10.5, w: "600" });
    txt(ctx, "qubit", xT + hb + 13, (yT_[0] + yT_[1]) / 2 + 17, { color: c.ok, size: 10, w: "600" });
    fitTxt(ctx, tr("LC: 간격 같다", "LC: equal steps"), A.x + 2, y0 + 18, xT - hb - 30 - A.x, { color: c.muted, size: 10.5, w: "600" });
    fitTxt(ctx, tr("transmon: 간격이 E_C/h씩 준다", "transmon: steps shrink by E_C/h"), xT - hb - 22, y0 + 18, A.x + A.w - (xT - hb - 22) - 2, { color: c.vio, size: 10.5, w: "600" });
    fitTxt(ctx, tr("(간격 차이는 과장해 그림)", "(spacing difference exaggerated)"), A.x + A.w / 2, y0 + 32, A.w - 4, { color: c.muted, size: 10, align: "center" });
    badge(ctx, xT, yT_[3] - 14, 2, c);
    /* (나) f₀₁ 대 I_c / (b) f₀₁ versus I_c */
    const box = { l: B.x + 52, t: B.y + 24, w: B.w - 78, h: B.h - 62 }, ly = v => Math.log10(v);
    const { X, Y } = axes(ctx, c, box, [0, 5], [ly(0.1), ly(2000)], { xt: [[0, "1 nA"], [1, "10 nA"], [2, "100 nA"], [3, "1 µA"], [4, "10 µA"], [5, "100 µA"]], yt: [0.1, 1, 10, 100, 1000].map(v => [ly(v), v + ""]), xlabel: tr("junction I_c (log)", "junction I_c (log)"), ylabel: tr("qubit frequency f₀₁ (GHz, log)", "qubit frequency f₀₁ (GHz, log)") });
    const kT = KB * 10 ** S.lt / HP / 1e9;
    ctx.save(); ctx.fillStyle = c.fa; ctx.globalAlpha = 0.12; const yk = Y(Math.max(ly(0.1), Math.min(ly(2000), ly(kT)))); ctx.fillRect(box.l, yk, box.w, box.t + box.h - yk); ctx.restore();
    txt(ctx, tr(`열 띠: k_B T/h = ${kT < 1 ? (kT * 1e3).toFixed(0) + " MHz" : kT.toFixed(kT < 10 ? 1 : 0) + " GHz"}`, `thermal band: k_B T/h = ${kT < 1 ? (kT * 1e3).toFixed(0) + " MHz" : kT.toFixed(kT < 10 ? 1 : 0) + " GHz"}`), box.l + box.w - 22, Math.max(box.t + 12, yk - 4), { color: c.fa, size: 10.5, align: "right", w: "600" });
    badge(ctx, box.l + box.w - 10, Math.max(box.t + 8, yk - 8), 4, c);
    ctx.save(); ctx.fillStyle = c.okwash; ctx.fillRect(box.l, Y(ly(8)), box.w, Y(ly(4)) - Y(ly(8))); ctx.restore(); txt(ctx, tr("4–8 GHz qubit", "4–8 GHz qubits"), box.l + 6, Y(ly(8)) + 12, { color: c.ok, size: 10.5, w: "600" });
    const m = []; for (let i = 0; i <= 250; i++) { const x = i / 50, I = 10 ** x * 1e-9, fv = f01(I, S.C) / 1e9; if (fv > 0.1) m.push([X(x), Y(ly(fv))]); } line(ctx, m, c.vio, 2.2);
    const xi = Math.log10(EX.Icj * 1e3), ysq = Y(ly(f01(EX.Icj * 1e-6, S.C) / 1e9)); dot(ctx, X(xi), ysq, 6, c.sig, c.ink); txt(ctx, tr("SQUID junction (20 µA): 너무 높다", "SQUID junction (20 µA): far too high"), X(xi) - 10, ysq - 10, { color: c.sig, size: 10.5, w: "600", align: "right" });
    dot(ctx, X(S.li), Y(ly(Math.max(0.1, fq / 1e9))), 6, c.vio, c.ink); badge(ctx, X(S.li) + 4, Y(ly(Math.max(0.1, fq / 1e9))) - 20, 3, c);
  });
  function upd() { const Ic = 10 ** S.li * 1e-9, ej = EJ(Ic), ec = EC(S.C), fq = f01(Ic, S.C), T = 10 ** S.lt, kT = KB * T / HP, pop = Math.exp(-fq / kT);
    const popS = pop < 1e-4 ? pop.toExponential(1).replace(/e([+-])(\d+)/, (m_, sg, d) => " × 10^" + (sg === "-" ? "−" : "") + d) : pop.toFixed(3);
    $("r8").textContent = `I_c = ${Ic < 1e-6 ? (Ic * 1e9).toFixed(1) + " nA" : (Ic * 1e6).toFixed(2) + " µA"}: L_J = ${(PHI0 / (2 * Math.PI * Ic) * 1e9).toFixed(Ic < 1e-6 ? 2 : 5)} nH, E_J/h = ${(ej / 1e9).toFixed(2)} GHz, E_C/h = ${(ec / 1e9).toFixed(3)} GHz (E_J/E_C = ${(ej / ec).toFixed(0)}) → f₀₁ ≈ ${(fq / 1e9).toFixed(2)} GHz, f₁₂ ≈ f₀₁ − E_C/h = ${((fq - ec) / 1e9).toFixed(2)} GHz` +
      `\nT = ${T < 1 ? (T * 1e3).toFixed(0) + " mK" : T.toFixed(1) + " K"}: k_B T/h = ${(kT / 1e9).toFixed(2)} GHz → ${tr("|1⟩의 열 점유", "thermal population of |1⟩")} ≈ ${popS}` + (ej / ec < 20 ? tr(" · (E_J/E_C가 작아 transmon 근사가 약하다)", " · (E_J/E_C small: transmon formula is rough)") : ""); paint(f); }
  bindRange("i8i", "o8i", v => { const I = 10 ** v; return I < 1000 ? I.toFixed(I < 10 ? 1 : 0) + " nA" : (I / 1000).toFixed(I < 1e4 ? 2 : 1) + " µA"; }, v => { S.li = v; upd(); });
  bindRange("i8c", "o8c", v => v + " fF", v => { S.C = v; upd(); });
  bindRange("i8t", "o8t", v => { const T = 10 ** v; return T < 1 ? (T * 1e3).toFixed(0) + " mK" : T.toFixed(1) + " K"; }, v => { S.lt = v; upd(); });
  S.li = +$("i8i").value; S.C = +$("i8c").value; S.lt = +$("i8t").value; upd();
})();
