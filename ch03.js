/* 3장 Michelson - II (단일 광자) 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 3 Michelson - II (single photons) figures (shared by both languages). Load after assets/qlfig.js */
"use strict";

/* Poisson random number (작은 평균은 곱셈법, 큰 평균은 정규 근사)
   Poisson random numbers (multiplication method for small means, normal approximation for large ones) */
function poisson(rng, m) {
  if (m <= 0) return 0;
  if (m > 60) return Math.max(0, Math.round(m + Math.sqrt(m) * rng.n()));
  const L = Math.exp(-m); let k = 0, p = 1;
  do { k++; p *= rng.u(); } while (p > L);
  return k - 1;
}
/* SPCM-AQRH detection efficiency: datasheet 그림에서 눈으로 읽은 값
   SPCM-AQRH detection efficiency: values read by eye from the datasheet plot */
const PDE = [[400, 0.08], [430, 0.15], [450, 0.25], [500, 0.42], [532, 0.50], [550, 0.55], [600, 0.65], [650, 0.695], [700, 0.69], [750, 0.67], [800, 0.62], [850, 0.53], [900, 0.41], [950, 0.26], [1000, 0.12], [1060, 0.02]];
const pde = nm => { if (nm <= PDE[0][0]) return PDE[0][1]; for (let i = 1; i < PDE.length; i++) if (nm <= PDE[i][0]) { const [a, pa] = PDE[i - 1], [b, pb] = PDE[i]; return pa + (pb - pa) * (nm - a) / (b - a); } return PDE[PDE.length - 1][1]; };
/* 그림 속 번호 badge: 글의 번호 목록과 같은 번호 (13장 1절처럼 파란 원에 흰 숫자)
   Numbered badge in a figure: the same numbers as the text's list (blue circle, white number, as in ch13 §1) */
function badge(ctx, c, x, y, n) { dot(ctx, x, y, 8.5, c.sig); txt(ctx, String(n), x, y + 3.8, { color: "#fff", size: 10.5, w: "700", align: "center" }); }
/* 폭에 맞춰 글자 크기를 줄인다 (13장과 같음) / shrink the font until the text fits a width (as in chapter 13) */
function fitTxt(ctx, s, x, y, maxW, o = {}) {
  let size = o.size || 12;
  ctx.save();
  for (; size > 8; size -= 0.5) { ctx.font = (o.w || "400") + " " + size + "px " + (o.mono ? FM : FS); if (ctx.measureText(s).width <= maxW) break; }
  ctx.restore(); txt(ctx, s, x, y, { ...o, size });
}
/* 1000–9999는 지수 없이 (sci()는 1550을 1.55e+3으로 쓴다) / 1000–9999 without an exponent (sci() writes 1550 as 1.55e+3) */
const fmtRate = v => (v >= 999.5 && v < 9999.5 ? String(Math.round(v)) : sci(v, 2));

/* ───────────── 1절: photon 하나씩 Michelson / §1 Michelson one photon at a time ───────────── */
(function () {
  const S = { ph: 180, rate: 1e5, block: false, flashes: [], tAcc: 0, scan: null, pts: [], nD: 0, nB: 0, nL: 0 };
  const rng = makeRng(303), DARK = 300;
  /* 이상적인 interferometer: 글의 P(D) = ½(1 + cos δ)와 같다 / ideal interferometer: the text's P(D) = ½(1 + cos δ) */
  const pD = ph => S.block ? 0.25 : 0.5 * (1 + Math.cos(ph * Math.PI / 180));
  const pB = ph => S.block ? 0.25 : 0.5 * (1 - Math.cos(ph * Math.PI / 180));
  function step(dt) {
    // 화면용 slow motion: 1초에 photon 6개 / slow motion for the eye: 6 photons per second
    S.tAcc += dt;
    while (S.tAcc > 1 / 6) {
      S.tAcc -= 1 / 6; const u = rng.u(), a = pD(S.ph), b = pB(S.ph);
      const where = u < a ? "D" : u < a + b ? "B" : "L";
      S.flashes.push({ where, life: 0 }); if (where === "D") S.nD++; else if (where === "B") S.nB++; else S.nL++;
    }
    S.flashes.forEach(f => { f.life += dt; }); S.flashes = S.flashes.filter(f => f.life < 0.6);
    if (S.scan !== null) {
      S.scan += dt * 90;
      const ph = S.scan % 360, n = poisson(rng, S.rate * 0.1 * pde(532) * pD(ph) + DARK * 0.1);
      S.pts.push([S.scan, n]); S.ph = ph; $("i1ph").value = Math.round(ph); $("o1ph").textContent = Math.round(ph) + "°";
      if (S.scan >= 720) S.scan = null;
      upd(false);
    }
  }
  /* 왼쪽 = interferometer (주황 arm 1, 보라 arm 2)와 D에서 더해지는 두 amplitude, 오른쪽 = δ에 따른 count. 번호 ①–⑤ = 글의 목록
     Left = the interferometer (orange arm 1, violet arm 2) and the two amplitudes adding at D; right = counts versus δ. Badges ①–⑤ = the text's list */
  const f = fig("cv1", w => (w >= 640 ? 350 : 640), (ctx, w, h, c) => {
    const wide = w >= 640;
    const A = wide ? { x: 0, y: 0, w: w * 0.48, h } : { x: 0, y: 0, w, h: 350 };
    const B = wide ? { x: w * 0.48 + 14, y: 0, w: w * 0.52 - 14, h } : { x: 0, y: 362, w, h: h - 362 };
    const g = wlColor(532, 0.5), arm = Math.min(92, A.w * 0.21), cx = A.x + A.w * 0.43, cy = A.y + 132;
    const m1y = cy - arm, m2x = cx + arm, dy = cy + 104, yb = cy - arm * 0.5;
    txt(ctx, `${tr("D에서 click", "clicks at D")} ${S.nD} · ${tr("돌아감", "back")} ${S.nB}` + (S.block ? ` · ${tr("흡수", "absorbed")} ${S.nL}` : ""), A.x + 4, A.y + 14, { color: c.ink, size: 11.5, w: "600", mono: true });
    /* 빛의 길: 들어옴·돌아감 (초록), arm 1 (주황), arm 2 (보라), D로 (초록) / beam paths: in and back (green), arm 1 (orange), arm 2 (violet), to D (green) */
    line(ctx, [[A.x + 46, cy], [cx, cy]], g, 3); line(ctx, [[cx, cy], [cx, dy - 12]], g, 3);
    /* 막으면 arm 1의 빛은 막는 곳에서 끝난다 / when blocked, arm 1's light ends at the block */
    if (S.block) { line(ctx, [[cx, cy], [cx, yb + 4]], c.miss, 3); line(ctx, [[cx, yb - 4], [cx, m1y]], c.line, 2); } else line(ctx, [[cx, cy], [cx, m1y]], c.miss, 3);
    line(ctx, [[cx, cy], [m2x, cy]], c.vio, 3);
    ctx.save(); ctx.fillStyle = c.ink; ctx.fillRect(A.x + 4, cy - 9, 42, 18); ctx.restore();
    txt(ctx, "laser", A.x + 25, cy + 4, { color: c.bg, size: 10, w: "700", align: "center" });
    txt(ctx, tr("약하게 줄임", "dimmed"), A.x + 25, cy - 14, { color: c.muted, size: 10, align: "center" });
    line(ctx, [[cx - 13, cy + 13], [cx + 13, cy - 13]], c.ink, 3); txt(ctx, "BS", cx + 10, cy + 20, { color: c.ink, size: 10.5, w: "700" });
    ctx.save(); ctx.fillStyle = c.muted; ctx.fillRect(cx - 15, m1y - 6, 30, 5); ctx.fillRect(m2x + 1, cy - 15, 5, 30);
    ctx.fillStyle = c.miss; ctx.globalAlpha = 0.45; ctx.fillRect(cx - 13, m1y - 15, 26, 9); ctx.restore();
    txt(ctx, tr("arm 1: 거울 1 + PZT", "arm 1: mirror 1 + PZT"), cx - 20, m1y - 6, { color: c.miss, size: 11, w: "700", align: "right" });
    txt(ctx, tr("PZT가 δ를 바꾼다", "the PZT sets δ"), cx - 20, m1y + 9, { color: c.muted, size: 10, align: "right" });
    txt(ctx, tr("arm 2: 거울 2", "arm 2: mirror 2"), m2x + 6, cy - 22, { color: c.vio, size: 11, w: "700", align: "right" });
    /* ① 두 길 / ① two paths */
    badge(ctx, c, cx + arm * 0.32, cy - arm * 0.62, 1); txt(ctx, tr("D로 가는 길 둘", "two paths to D"), cx + arm * 0.32 + 12, cy - arm * 0.62 + 4, { color: c.ink, size: 11, w: "600" });
    /* ④ 막기 / ④ the block */
    if (S.block) { ctx.save(); ctx.fillStyle = c.fa; ctx.fillRect(cx - 15, yb - 4, 30, 8); ctx.restore(); txt(ctx, tr("막음: ½ 흡수", "blocked: ½ absorbed"), cx - 34, yb + 4, { color: c.fa, size: 10.5, w: "700", align: "right" }); }
    else { ctx.save(); ctx.strokeStyle = c.muted; ctx.setLineDash([3, 2]); ctx.strokeRect(cx - 15, yb - 4, 30, 8); ctx.restore(); txt(ctx, tr("막는 자리", "block here"), cx - 34, yb + 4, { color: c.muted, size: 10.5, align: "right" }); }
    badge(ctx, c, cx - 24, yb, 4);
    /* D와 ③ 돌아가는 출력 / D and ③ the output back toward the laser */
    ctx.save(); ctx.fillStyle = c.fa; ctx.globalAlpha = 0.85; ctx.fillRect(cx - 20, dy - 12, 40, 22); ctx.restore();
    txt(ctx, "SPD", cx, dy + 3, { color: "#fff", size: 10, w: "700", align: "center" });
    txt(ctx, tr("detector D", "detector D"), cx - 26, dy + 3, { color: c.muted, size: 10.5, align: "right" });
    badge(ctx, c, A.x + 12, cy + 24, 3); fitTxt(ctx, tr("laser 쪽으로 돌아감", "back toward the laser"), A.x + 24, cy + 28, cx - A.x - 40, { color: c.muted, size: 10.5 });
    fitTxt(ctx, tr("P(돌아감) = ½(1 − cos δ)", "P(back) = ½(1 − cos δ)"), A.x + 24, cy + 43, cx - A.x - 40, { color: c.muted, size: 10 });
    S.flashes.forEach(fl => {
      const a = 1 - fl.life / 0.6; ctx.save(); ctx.globalAlpha = a;
      if (fl.where === "D") { dot(ctx, cx, dy - 24, 9, wlColor(532), null); txt(ctx, tr("click", "click"), cx + 14, dy - 20, { color: c.ok, w: "700", size: 12 }); }
      else if (fl.where === "B") dot(ctx, A.x + 58, cy, 7, wlColor(532), null);
      else dot(ctx, cx, yb - 12, 6, c.fa, null);
      ctx.restore();
    });
    /* ② D에서 더해지는 두 amplitude (길이 |rt| = ½씩) / ② the two amplitudes adding at D (length |rt| = ½ each) */
    const L = Math.min(34, A.w * 0.08), px = A.x + A.w * 0.62, py = cy + 122, d = S.ph * Math.PI / 180;
    badge(ctx, c, px - 4, cy + 56, 2); fitTxt(ctx, tr("D에서 두 amplitude가 더해진다", "the two amplitudes add at D"), px + 8, cy + 60, A.x + A.w - px - 10, { color: c.ink, size: 11, w: "600" });
    ctx.save(); ctx.strokeStyle = c.line; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.arc(px + L, py, L, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
    arrow(ctx, px, py, px + L, py, c.vio, 2.4);
    txt(ctx, tr("arm 2: ½", "arm 2: ½"), px - 4, py + 4, { color: c.vio, size: 10.5, w: "600", align: "right" });
    let ex = px + L, ey = py;
    if (!S.block) {
      /* 거의 반대 방향이면 주황 화살을 조금 위로 띄워 보라 화살이 보이게 (9절과 같음) / when nearly opposite, lift the orange arrow so the violet one stays visible (as in §9) */
      const lift = Math.cos(d) < 0 && Math.abs(Math.sin(d)) < 0.15 ? -5 : -1;
      ex = px + L + L * Math.cos(d); ey = py - L * Math.sin(d); arrow(ctx, px + L, py + lift, ex, ey + lift, c.miss, 2.4);
      txt(ctx, tr("arm 1: ½, δ만큼 돈다", "arm 1: ½, turned by δ"), px + L, py - L - 8, { color: c.miss, size: 10.5, w: "600", align: "center" });
      const sl = Math.hypot(ex - px, ey - py);
      if (sl > 6) arrow(ctx, px, py + 3, ex, ey + 3, c.ink, 1.6); else txt(ctx, tr("합: 0", "sum: 0"), px - 4, py - 8, { color: c.ink, size: 10.5, w: "600", align: "right" }); }
    const P = S.block ? 0.25 : pD(S.ph);
    fitTxt(ctx, S.block ? tr("길 하나: P(D) = (½)² = ¼", "one path: P(D) = (½)² = ¼") : tr(`합의 제곱: P(D) = ${P.toFixed(2)}`, `sum squared: P(D) = ${P.toFixed(2)}`), px - 4, py + L + 18, A.x + A.w - px, { color: c.ink, size: 11, w: "700" });
    /* ⑤ 오른쪽: δ에 따른 0.1 s당 count / ⑤ right: counts per 0.1 s versus δ */
    badge(ctx, c, B.x + 10, B.y + 10, 5);
    fitTxt(ctx, tr("δ를 돌리며 0.1 s마다 센 count", "counts per 0.1 s as δ is turned"), B.x + 23, B.y + 14, B.w - 26, { color: c.ink, size: 12, w: "600" });
    fitTxt(ctx, S.block ? tr("점선 = 이론 (막음: 어떤 δ에서도 ¼) · 점 = 센 수", "dashed = theory (blocked: ¼ at every δ) · dots = counts") : tr("점선 = 이론 ½(1 + cos δ) · 점 = 센 수 (Poisson noise 포함)", "dashed = theory ½(1 + cos δ) · dots = counts (with Poisson noise)"), B.x + 4, B.y + 32, B.w - 8, { color: c.muted, size: 10.5 });
    const box = { l: B.x + 48, t: B.y + 46, w: B.w - 68, h: B.h - 88 };
    const top = Math.max(10, S.rate * 0.1 * pde(532) * 1.15);
    const { X, Y } = axes(ctx, c, box, [0, 720], [0, top], { xt: [0, 180, 360, 540, 720].map(v => [v, v + "°"]), yt: niceTicks(0, top, 4, v => v >= 1000 ? +(v / 1000).toFixed(1) + "k" : v.toFixed(0)), xlabel: tr("PZT phase δ", "PZT phase δ") });
    const th = []; for (let i = 0; i <= 360; i++) { const p = i * 2; th.push([X(p), Y(S.rate * 0.1 * pde(532) * pD(p % 360) + DARK * 0.1)]); }
    line(ctx, th, c.sig, 1.6, [5, 3]);
    S.pts.forEach(([p, n]) => dot(ctx, X(p), Y(n), 2.6, c.ok));
    line(ctx, [[X(S.ph), box.t], [X(S.ph), box.t + box.h]], c.muted, 1.2, [3, 3]);
  });
  const an = animate(f, step, () => true);
  function upd(repaint = true) {
    const R = S.rate * pde(532), sp = PL_C / S.rate;
    $("r1").textContent = `${tr("들어오는 photon", "photons entering")} ${sci(S.rate)}/s → ${tr("평균 간격", "mean spacing")} ${fmtL(sp)} (${tr("3 cm interferometer 안에 평균", "on average")} ${sci(0.03 / sp)}${tr("개", " inside the 3 cm interferometer")})\n` +
      `δ = ${Math.round(S.ph)}° → P(D) = ${pD(S.ph).toFixed(3)}, P(${tr("돌아감", "back")}) = ${pB(S.ph).toFixed(3)}` + (S.block ? `, P(${tr("흡수", "absorbed")}) = 0.5` : "") + `\n` +
      `${tr("SPD count (효율 50%, dark 300/s)", "SPD counts (efficiency 50%, dark 300/s)")} ≈ ${fmtRate(R * pD(S.ph) + DARK)}/s` + (S.block ? tr(" → 막으면 어떤 δ에서도 ¼: classical 빛과 같다", " → blocked: ¼ at every δ, as for classical light") : "");
    if (repaint) { paint(f); an.kick(); }
  }
  bindRange("i1ph", "o1ph", v => v.toFixed(0) + "°", v => { S.ph = v; upd(); });
  bindSeg("g1rate", v => { S.rate = +v; S.pts = []; upd(); });
  $("b1block").addEventListener("click", e => { S.block = !S.block; setPressed(e.currentTarget, S.block); S.pts = []; S.nD = S.nB = S.nL = 0; upd(); });
  $("b1scan").addEventListener("click", () => { S.pts = []; S.scan = 0; an.kick(); });
  $("b1clear").addEventListener("click", () => { S.pts = []; S.nD = S.nB = S.nL = 0; S.scan = null; upd(); });
  S.ph = +$("i1ph").value; upd();
})();

/* ───────────── 2절: 얼마나 줄여야 하나 / §2 how much attenuation ───────────── */
(function () {
  const S = { p: -3, ap: -1, od: 8, bp: 0.9, cp: 0.5, ef: 0.5 };
  /* 단계: [이름, 그 단계 뒤의 rate, 곱한 수 (글의 식과 같은 기호)] / stages: [name, rate after it, factor (same symbols as the text's formula)] */
  const stages = () => {
    const N0 = Math.pow(10, S.p) / photonJ(532), a = Math.pow(10, S.ap), t = Math.pow(10, -S.od);
    return [
      ["laser", N0, "P/(hc/λ)"], ["aperture", N0 * a, "× a = " + sci(a, 1)], ["ND", N0 * a * t, "× 10^−" + (S.od % 1 ? S.od.toFixed(1) : S.od)],
      ["bandpass", N0 * a * t * S.bp, "× T_BP = " + S.bp], ["fiber coupling", N0 * a * t * S.bp * S.cp, "× η_c = " + S.cp.toFixed(2)],
      [tr("SPD → count", "SPD → counts"), N0 * a * t * S.bp * S.cp * S.ef, "× η_SPD = " + S.ef]
    ];
  };
  /* 막대 하나 = 앞 막대 × 아래에 쓴 수. 마지막 막대 (짙은 초록)가 초록 띠 안에 와야 한다
     Each bar = the bar before × the factor written under it; the last bar (dark green) must land in the green band */
  const f = fig("cv2", w => (w >= 640 ? 300 : 340), (ctx, w, h, c) => {
    const st = stages(), box = { l: 56, t: 52, w: w - 70, h: h - 106 };
    const { X, Y } = axes(ctx, c, box, [0, st.length], [0, 16], { yt: [0, 3, 6, 9, 12, 15].map(v => [v, "10" + String(v).split("").map(ch => SUP[ch]).join("")]), grid: true });
    txt(ctx, tr("photon/s (마지막 막대: count/s), log 눈금", "photons/s (last bar: counts/s), log scale"), box.l - 50, 34, { color: c.muted, size: 11 });
    /* 띠: 10³–10⁶ = SPD가 센다, 3×10⁶ 위 = SPD 금지. 이름은 위쪽 범례에 / bands: 10³–10⁶ = the SPD counts, above 3×10⁶ = no SPD; names in the legend on top */
    [[3, 6, "okwash", 1], [LOG10(3e6), 16, "fa", 0.1]].forEach(([a, b, k, al]) => { ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = c[k]; ctx.fillRect(box.l + 1, Y(b), box.w - 1, Y(a) - Y(b)); ctx.restore(); });
    const lg = [[c.okwash, 1, c.ok, tr("SPD가 세는 범위 (10³–10⁶ count/s)", "SPD range (10³–10⁶ counts/s)")], [c.fa, 0.25, c.fa, tr("SPD 금지 (> 3×10⁶ count/s)", "no SPD (> 3×10⁶ counts/s)")]];
    let lx = box.l - 50; const ly = 14;
    lg.forEach(([fc, al, tc, s]) => { ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = fc; ctx.fillRect(lx, ly - 9, 14, 10); ctx.restore(); ctx.save(); ctx.font = "600 11px " + FS; const tw = ctx.measureText(s).width; ctx.restore();
      if (lx + 18 + tw > w - 4) { lx = box.l - 50; } txt(ctx, s, lx + 18, ly, { color: tc, size: 11, w: "600" }); lx += 18 + tw + 18; });
    st.forEach(([s, n, fac], i) => {
      const x = X(i + 0.18), bw = X(i + 0.82) - x, v = Math.max(0, LOG10(Math.max(n, 1))), last = i === st.length - 1;
      ctx.save(); ctx.fillStyle = last ? c.ok : wlColor(532, 0.75); ctx.fillRect(x, Y(v), bw, Y(0) - Y(v)); ctx.restore();
      fitTxt(ctx, sci(n, 1), x + bw / 2, Y(v) - 5, bw + 14, { color: c.ink, size: 10.5, align: "center", mono: true, w: "600" });
      fitTxt(ctx, s, x + bw / 2, Y(0) + 14, X(1) - X(0) - 4, { color: c.muted, size: 10.5, align: "center" });
      fitTxt(ctx, fac, x + bw / 2, Y(0) + 29, X(1) - X(0) - 4, { color: c.ink, size: 10.5, align: "center", w: "600" });
    });
  });
  function upd() {
    const st = stages(), fin = st[st.length - 1][1], fib = st[st.length - 2][1];
    $("r2").textContent = `${tr("fiber 끝에서", "at the fiber end")} ${sci(fib)} photon/s → ${tr("count", "counts")} ${sci(fin)}/s · ` +
      (fin > 3e6 ? tr("SPD에 너무 많다! 더 줄인다", "too much for the SPD! dim further") : fin > 1e6 ? tr("한계 근처", "near the limit") : tr("셀 수 있다", "countable")) +
      `\n${tr("laser에서 fiber 끝까지 줄인 비율", "total attenuation, laser → fiber end")} = ${sci(st[0][1] / Math.max(fib, 1e-30))}`;
    paint(f);
  }
  bindRange("i2p", "o2p", v => fmtP(Math.pow(10, v)), v => { S.p = v; upd(); });
  bindRange("i2ap", "o2ap", v => sci(Math.pow(10, v)), v => { S.ap = v; upd(); });
  bindRange("i2od", "o2od", v => v.toFixed(1), v => { S.od = v; upd(); });
  bindRange("i2cp", "o2cp", v => v.toFixed(2), v => { S.cp = v; upd(); });
  S.p = +$("i2p").value; S.ap = +$("i2ap").value; S.od = +$("i2od").value; S.cp = +$("i2cp").value; upd();
})();

/* ───────────── 3절 (가): photon 하나 → pulse 하나, dead time, dark count. 번호 ①–⑤ = 글의 목록 ─────────────
   §3 (a): one photon → one pulse, dead time, dark count. Badges ①–⑤ = the text's list */
(function () {
  const f = fig("cv3a", w => (w >= 640 ? 300 : 480), (ctx, w, h, c) => {
    const wide = w >= 640, G = wlColor(532);
    const A = wide ? { x: 0, y: 0, w: w * 0.3, h } : { x: 0, y: 0, w, h: 196 };
    const T = wide ? { x: w * 0.3 + 18, y: 0, w: w * 0.7 - 18, h } : { x: 0, y: 206, w, h: h - 206 };
    /* 왼쪽: APD 안에서 / left: inside the APD */
    txt(ctx, tr("APD 안에서", "inside the APD"), A.x + 4, A.y + 14, { color: c.ink, size: 12, w: "700" });
    const rl = A.x + A.w * 0.12, rw = Math.min(A.w * 0.76, 220), rt = A.y + 44, rh = wide ? 150 : 110, xc = rl + rw / 2;
    ctx.save(); ctx.fillStyle = c.wash; ctx.strokeStyle = c.muted; ctx.lineWidth = 1.2; ctx.fillRect(rl, rt, rw, rh); ctx.strokeRect(rl, rt, rw, rh); ctx.restore();
    fitTxt(ctx, tr("Si APD, 전압 > breakdown V_br", "Si APD, biased above breakdown V_br"), xc, rt + rh + 14, A.w - 8, { color: c.muted, size: 10.5, align: "center" });
    /* photon (초록 물결) / the photon (green wave) */
    ctx.save(); ctx.strokeStyle = G; ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k <= 30; k++) { const y = A.y + 20 + k * (rt + 8 - A.y - 20) / 30; ctx.lineTo(xc + 4 * Math.sin(k / 2.2), y); } ctx.stroke(); ctx.restore();
    txt(ctx, "photon", xc + 10, A.y + 30, { color: c.muted, size: 10.5, w: "600" });
    /* 전자 avalanche: 줄마다 두 배 / electron avalanche: doubling on each row */
    const rows = 5, dyR = (rh - 26) / (rows - 1);
    for (let k = 0; k < rows; k++) {
      const n = 1 << k, sp = (rw - 20) / n, y = rt + 14 + k * dyR;
      for (let j = 0; j < n; j++) {
        const x = xc + (j - (n - 1) / 2) * sp;
        if (k > 0) { const pn = n >> 1, psp = (rw - 20) / pn, px = xc + ((j >> 1) - (pn - 1) / 2) * psp; line(ctx, [[px, y - dyR + 3], [x, y - 3]], c.line, 1); }
        dot(ctx, x, y, k === 0 ? 4 : 2.6, c.ink);
      }
    }
    badge(ctx, c, xc - 18, rt + 14, 1); txt(ctx, "e⁻", xc + 8, rt + 18, { color: c.ink, size: 11, w: "700" });
    badge(ctx, c, rl + rw - 4, rt + rh - 12, 2);
    const ly = rt + rh + 32;
    wrapTxt(ctx, tr("① photon 하나 → 전자 하나 (확률 PDE)", "① one photon → one electron (probability PDE)"), A.x + 4, ly, A.w - 8, 14, { color: c.ink, size: 10.5 });
    wrapTxt(ctx, tr("② avalanche → 큰 전류 pulse 하나", "② avalanche → one large current pulse"), A.x + 4, ly + (wide ? 30 : 16), A.w - 8, 14, { color: c.ink, size: 10.5 });
    /* 오른쪽: 같은 일을 시간 축에 / right: the same events on a time axis */
    const lc = wide ? 96 : 84, X = t => T.x + lc + t * (T.w - lc - 8);
    const yP = T.y + 50, yV0 = T.y + 86, yVb = yV0 + 18, yVq = yV0 + 44, yO = T.y + T.h - 50;
    const TAU = 0.24, EV = [[0.08, "ph"], [0.2, "miss"], [0.52, "ph"], [0.8, "dark"]];
    [[yP + 4, tr("들어온 photon", "photons in")], [yVb + 4, tr("APD 전압", "APD voltage")], [yO - 8, tr("출력 pulse", "output pulses")]].forEach(([y, s]) => fitTxt(ctx, s, T.x + lc - 8, y, lc - 10, { color: c.muted, size: 10.5, align: "right" }));
    /* dead time 띠: pulse마다 τ 동안 / dead-time bands: τ after every pulse */
    EV.filter(e => e[1] !== "miss").forEach(([t], i) => { ctx.save(); ctx.fillStyle = c.miss; ctx.globalAlpha = i === 0 ? 0.16 : 0.08; ctx.fillRect(X(t), yP - 16, X(Math.min(1, t + TAU)) - X(t), yO + 6 - yP + 16); ctx.restore(); });
    line(ctx, [[X(0.08), yP - 20], [X(0.08 + TAU), yP - 20]], c.miss, 1.4); line(ctx, [[X(0.08), yP - 24], [X(0.08), yP - 16]], c.miss, 1.4); line(ctx, [[X(0.08 + TAU), yP - 24], [X(0.08 + TAU), yP - 16]], c.miss, 1.4);
    badge(ctx, c, X(0.08) + 9, T.y + 12, 3); fitTxt(ctx, tr("dead time τ: 전압을 내렸다 다시 올리는 동안 photon을 세지 못한다", "dead time τ: voltage lowered and raised again, the detector is blind"), X(0.08) + 21, T.y + 16, X(1) - X(0.08) - 22, { color: c.miss, size: 11, w: "600" });
    /* photon 줄 / photon row */
    EV.forEach(([t, k]) => { if (k === "dark") { ctx.save(); ctx.strokeStyle = c.vio; ctx.setLineDash([2, 2]); ctx.beginPath(); ctx.arc(X(t), yP, 5, 0, 2 * Math.PI); ctx.stroke(); ctx.restore(); } else dot(ctx, X(t), yP, 5, G, k === "miss" ? c.fa : null); });
    /* 전압 줄: pulse마다 아래로 떨어졌다가 τ 동안 회복 / voltage row: drops at each pulse, recovers during τ */
    line(ctx, [[X(0), yVb], [X(1), yVb]], c.muted, 1, [4, 3]); txt(ctx, "V_br", X(0) + 2, yVb + 13, { color: c.muted, size: 10.5 });
    const vp = [[X(0), yV0]]; EV.filter(e => e[1] !== "miss").forEach(([t]) => { vp.push([X(t), yV0], [X(t), yVq]); for (let k = 1; k <= 12; k++) { const tt = Math.min(1, t + TAU * k / 12); vp.push([X(tt), yVq + (yV0 - yVq) * (1 - Math.exp(-3.2 * k / 12)) / (1 - Math.exp(-3.2))]); } });
    vp.push([X(1), vp[vp.length - 1][1]]); line(ctx, vp, c.sig, 1.8);
    /* 출력 줄 / output row */
    line(ctx, [[X(0), yO], [X(1), yO]], c.ink, 1.2);
    EV.forEach(([t, k]) => {
      if (k === "miss") { const x = X(t), y = yO - 14; line(ctx, [[x - 6, y - 6], [x + 6, y + 6]], c.fa, 2.4); line(ctx, [[x - 6, y + 6], [x + 6, y - 6]], c.fa, 2.4); return; }
      ctx.save(); ctx.fillStyle = k === "dark" ? c.vio : c.ink; ctx.fillRect(X(t) - 2.5, yO - 30, 5, 30); ctx.restore();
    });
    badge(ctx, c, X(0.2) + 16, yO - 26, 4); fitTxt(ctx, tr("τ 안의 photon: 놓침", "photon inside τ: missed"), X(0.2) + 28, yO - 22, X(0.5) - X(0.2) - 30, { color: c.fa, size: 10.5, w: "600" });
    badge(ctx, c, X(0.8) - 13, yO - 26, 5); fitTxt(ctx, tr("dark count: photon 없음", "dark count: no photon"), X(0.8) - 25, yO - 22, X(0.8) - X(0.56) - 26, { color: c.vio, size: 10.5, w: "600", align: "right" });
    txt(ctx, tr("시간 →", "time →"), X(1), yO + 20, { color: c.muted, size: 10.5, align: "right" });
    fitTxt(ctx, tr("photon 셋, pulse 셋. 같은 셋이 아니다: 놓친 photon 하나 (빨강 ✕), photon 없는 pulse 하나 (보라)", "3 photons, 3 pulses, but not the same 3: one photon missed (red ✕), one pulse with no photon (violet)"), X(0), yO + 36, X(1) - X(0), { color: c.muted, size: 10.5 });
  });
  paint(f);
})();

/* ───────────── 3절: SPD 효율과 dead time / §3 SPD efficiency and dead time ───────────── */
(function () {
  const S = { lam: 532 };
  const f = fig("cv3", w => (w >= 640 ? 250 : 270), (ctx, w, h, c) => {
    const box = { l: 52, t: 22, w: w - 72, h: h - 60 };
    const { X, Y } = axes(ctx, c, box, [380, 1080], [0, 0.8], { xt: [400, 500, 600, 700, 800, 900, 1000].map(v => [v, v + ""]), yt: [0, 0.2, 0.4, 0.6, 0.8].map(v => [v, (v * 100).toFixed(0) + "%"]), xlabel: tr("wavelength λ (nm)", "wavelength λ (nm)"), ylabel: tr("detection efficiency PDE", "detection efficiency PDE") });
    const pts = []; for (let nm = 400; nm <= 1060; nm += 5) pts.push([X(nm), Y(pde(nm))]);
    line(ctx, pts, c.ok, 2.4);
    [405, 532, 650, 810].forEach(nm => { line(ctx, [[X(nm), Y(0)], [X(nm), Y(pde(nm))]], c.line, 1, [3, 3]); txt(ctx, String(nm), X(nm), Y(pde(nm)) - 6, { color: c.muted, size: 10, align: "center" }); });
    dot(ctx, X(S.lam), Y(pde(S.lam)), 6.5, visible(S.lam) ? wlColor(S.lam) : c.fa, c.ink);
  });
  function upd() { $("r3").textContent = `λ = ${S.lam} nm → PDE ≈ ${(pde(S.lam) * 100).toFixed(0)}% (${tr("photon 100개 중", "of 100 photons,")} ${Math.round(pde(S.lam) * 100)}${tr("개가 pulse가 된다", " become pulses")})`; paint(f); }
  bindRange("i3lam", "o3lam", v => v.toFixed(0) + " nm", v => { S.lam = v; upd(); });
  S.lam = +$("i3lam").value; upd();
})();

(function () {
  const S = { tau: 22 };
  const FAC = [[1e6, 1.02], [5e6, 1.16], [10e6, 1.40], [20e6, 2.35], [25e6, 3.32]];
  /* 회색 점선 = dead time 없음, 파랑 = model R/(1 + Rτ), 주황 점 = datasheet 보정 coefficient, 빨강 점선 = 상한 1/τ
     grey dashed = no dead time, blue = model R/(1 + Rτ), orange dots = datasheet correction factors, red dashed = the ceiling 1/τ */
  const f = fig("cv3b", w => (w >= 640 ? 280 : 300), (ctx, w, h, c) => {
    const box = { l: 56, t: 40, w: w - 76, h: h - 80 };
    const { X, Y } = axes(ctx, c, box, [0, 100], [0, 50], { xt: [0, 20, 40, 60, 80, 100].map(v => [v, v + ""]), yt: [0, 10, 20, 30, 40, 50], xlabel: tr("실제 rate R (Mc/s) = PDE × photon 수", "true rate R (Mc/s) = PDE × photon rate"), ylabel: tr("센 rate R_counted (Mc/s)", "counted rate R_counted (Mc/s)") });
    clipBox(ctx, box);
    line(ctx, [[X(0), Y(0)], [X(50), Y(50)]], c.muted, 1.2, [5, 4]);
    const tau = S.tau * 1e-9, pts = []; for (let i = 0; i <= 200; i++) { const R = i / 200 * 100e6; pts.push([X(R / 1e6), Y(R / (1 + R * tau) / 1e6)]); }
    line(ctx, pts, c.sig, 2.2);
    const lim = 1 / tau / 1e6; if (lim <= 50) line(ctx, [[box.l, Y(lim)], [box.l + box.w, Y(lim)]], c.fa, 1, [6, 3]);
    ctx.restore();
    FAC.forEach(([m, fc]) => dot(ctx, X(m * fc / 1e6), Y(m / 1e6), 5, c.miss, c.ink));
    fitTxt(ctx, tr("dead time 없음 (센 = 실제)", "no dead time (counted = true)"), X(30) - 6, Y(36), X(30) - 10 - box.l, { color: c.muted, size: 10.5, align: "right" });
    txt(ctx, lim <= 50 ? tr(`상한 1/τ = ${lim.toFixed(0)} Mc/s`, `ceiling 1/τ = ${lim.toFixed(0)} Mc/s`) : tr(`상한 1/τ = ${lim.toFixed(0)} Mc/s (그림 위)`, `ceiling 1/τ = ${lim.toFixed(0)} Mc/s (above the plot)`), box.l + box.w - 4, lim <= 50 ? Y(lim) + 14 : box.t + 12, { color: c.fa, size: 10.5, align: "right", w: "600" });
    txt(ctx, tr("파랑 = model R/(1 + Rτ) · 주황 점 = datasheet 보정 coefficient", "blue = model R/(1 + Rτ) · orange dots = datasheet correction factors"), box.l + box.w, 14, { color: c.ink, size: 10.5, align: "right", w: "600" });
  });
  function upd() {
    /* 센 rate R_c에서 놓치는 비율 = 1 − R_c/R = R_c τ / fraction lost at a counted rate R_c = 1 − R_c/R = R_c τ */
    const tau = S.tau * 1e-9, l1 = 1e6 * tau, l10 = 1e7 * tau;
    $("r3b").textContent = tr(`τ = ${S.tau} ns → 상한 1/τ = ${(1 / tau / 1e6).toFixed(0)} Mc/s`, `τ = ${S.tau} ns → ceiling 1/τ = ${(1 / tau / 1e6).toFixed(0)} Mc/s`) + "\n" +
      tr(`센 rate 1 Mc/s에서 놓치는 비율 R_counted·τ = ${(l1 * 100).toFixed(1)}% (datasheet 2%) · 10 Mc/s: ${(l10 * 100).toFixed(0)}% (datasheet 29%)`, `lost at a counted rate of 1 Mc/s: R_counted·τ = ${(l1 * 100).toFixed(1)}% (datasheet 2%) · at 10 Mc/s: ${(l10 * 100).toFixed(0)}% (datasheet 29%)`);
    paint(f);
  }
  bindRange("i3tau", "o3tau", v => v.toFixed(0) + " ns", v => { S.tau = v; upd(); });
  S.tau = +$("i3tau").value; upd();
})();

/* ───────────── 4절: SPD pulse를 scope로 / §4 SPD pulses on a scope ───────────── */
(function () {
  const S = { rate: 40e3, seed: 1, t: [] };
  const DEAD = 22e-9, PW = 10e-9;
  function sample() {
    const rng = makeRng(1000 + S.seed), T = Math.min(500e-6, 25 / S.rate); S.T = T; S.t = []; S.miss = 0; S.mt = [];
    let t = -Math.log(1 - rng.u()) / S.rate, last = -1;
    while (t < T) { if (t - last >= DEAD) { S.t.push(t); last = t; } else { S.miss++; S.mt.push(t); } t += -Math.log(1 - rng.u()) / S.rate; }
  }
  /* 노랑 = SPD pulse (scope 화면), 빨강 ▲ = dead time 안에 와서 pulse가 없는 photon. 창 길이 T = 화면 폭
     yellow = SPD pulses (scope screen), red ▲ = photons that came inside a dead time and made no pulse; window T = screen width */
  const f = fig("cv4", w => (w >= 640 ? 240 : 260), (ctx, w, h, c) => {
    const box = { l: 46, t: 36, w: w - 62, h: h - 72 };
    ctx.save(); ctx.fillStyle = "#0b0f0d"; ctx.fillRect(box.l, box.t, box.w, box.h); ctx.restore();
    const { X, Y } = axes(ctx, c, box, [0, S.T], [-0.5, 3], { xt: niceTicks(0, S.T, 5, v => fmtT(v)), yt: [0, 1, 2], grid: false, ylabel: "V" });
    const yb = Y(0), yt = Y(2.5);
    ctx.save(); ctx.strokeStyle = "#f2c94c"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(X(0), yb);
    S.t.forEach(t => { const x = X(t), x2 = Math.max(x + 1.5, X(t + PW)); ctx.lineTo(x, yb); ctx.lineTo(x, yt); ctx.lineTo(x2, yt); ctx.lineTo(x2, yb); });
    ctx.lineTo(X(S.T), yb); ctx.stroke(); ctx.restore();
    S.mt.forEach(t => { const x = X(t), y = Y(-0.3); ctx.save(); ctx.fillStyle = c.fa; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x - 4, y + 2); ctx.lineTo(x + 4, y + 2); ctx.closePath(); ctx.fill(); ctx.restore(); });
    txt(ctx, `N = ${S.t.length} pulses in T = ${fmtT(S.T)}`, box.l + 8, box.t + 14, { color: "#f2c94c", size: 11.5, mono: true, w: "600" });
    fitTxt(ctx, tr("노랑 = SPD pulse (scope 화면, 폭 = 창 T) · 빨강 ▲ = dead time 22 ns 안에 와서 놓친 photon", "yellow = SPD pulses (scope screen, width = window T) · red ▲ = photon missed inside the 22 ns dead time"), box.l, 14, w - box.l - 4, { color: c.muted, size: 10.5 });
  });
  function upd() {
    sample(); const N = S.t.length, est = N / S.T, err = Math.sqrt(N) / S.T;
    $("r4").textContent = `${tr("실제 rate", "true rate")} ${sci(S.rate)}/s · ${tr("창", "window")} ${fmtT(S.T)} → N = ${N} → R = N/T = ${sci(est, 1)}/s ± √N/T = ${sci(err, 1)}/s\n` +
      `${tr("dead time 22 ns 안에 와서 놓친 photon (빨강 ▲)", "photons missed inside the 22 ns dead time (red ▲)")}: ${S.miss} · ${tr("본문 예제: 500 µs에 20개 = 40 kc/s", "example in the text: 20 in 500 µs = 40 kc/s")}`;
    paint(f);
  }
  bindSeg("g4", v => { S.rate = +v; S.seed++; upd(); });
  $("b4new").addEventListener("click", () => { S.seed++; upd(); });
  upd();
})();

/* ───────────── 5–8절 공통: 재생 button, 긴 글 줄바꿈 (12장과 같은 방식), Poisson 확률 / §5–8 shared: play button, label wrapping (as in chapter 12), Poisson probability ───────────── */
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
const lfac = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
const poisP = (m, n) => (m <= 0 ? (n === 0 ? 1 : 0) : Math.exp(-m + n * Math.log(m) - lfac(n)));
const sci2 = v => (v === 0 ? "0" : v >= 0.01 ? v.toFixed(v >= 0.1 ? 3 : 4) : sci(v, 1));

/* ───────────── 5절: photon 수 상태와 laser의 coherent state / §5 photon-number states and the laser's coherent state ───────────── */
(function () {
  const NM = 12, HW = 2.331;            /* ħω(532 nm) = 2.331 eV, tools/ch03_theory_numbers.py */
  const S = { nF: 1, a: 0.5, terms: 12, click: false, mv: null, last: "", tAcc: 0, raf: 0 };
  const coef = n => Math.exp(-S.a * S.a / 2) * Math.pow(S.a, n) / Math.sqrt(Math.exp(lfac(n)));
  const f = fig("cvFK", w => (w >= 680 ? 420 : 800), (ctx, w, h, c) => {
    const wide = w >= 680;
    const PN = wide ? [{ x: 0, y: 0, w: w * 0.5 - 10, h }, { x: w * 0.5 + 10, y: 0, w: w * 0.5 - 10, h }] : [{ x: 0, y: 0, w, h: 390 }, { x: 0, y: 410, w, h: h - 410 }];
    const gap = p => (p.h - 112) / NM, yR = (p, n) => p.y + p.h - 30 - n * gap(p);
    const ladder = (p, right) => {
      const x0 = p.x + 50, x1 = p.x + p.w - right;
      for (let n = 0; n <= NM; n++) { const y = yR(p, n); line(ctx, [[x0, y], [x1, y]], c.line, 1); txt(ctx, `n = ${n}`, x0 - 6, y + 4, { color: c.muted, size: 10, align: "right", mono: true }); }
      return { x0, x1, bh: Math.max(6, gap(p) * 0.62) };
    };
    /* (가) Fock state 사다리 / (a) the Fock-state ladder */
    const A = PN[0], La = ladder(A, 92);
    /* 왼쪽 위 세 줄 = 글의 ①–③ / the three lines at the top left = the text's ①–③ */
    badge(ctx, c, A.x + 10, A.y + 10, 1); fitTxt(ctx, tr("사다리: 칸마다 에너지 (n + ½)ħω, 532 nm에서 ħω = 2.331 eV", "ladder: rung energy (n + ½)ħω, ħω = 2.331 eV at 532 nm"), A.x + 23, A.y + 14, A.w - 26, { color: c.ink, size: 11.5 });
    badge(ctx, c, A.x + 10, A.y + 31, 2); fitTxt(ctx, tr("Fock state |n⟩: 한 칸에 확률 1, photon이 정확히 n개 (variance 0)", "Fock state |n⟩: probability 1 on one rung, exactly n photons (variance 0)"), A.x + 23, A.y + 35, A.w - 26, { color: c.sig, size: 11.5, w: "700" });
    badge(ctx, c, A.x + 10, A.y + 52, 3); fitTxt(ctx, tr("â†는 한 칸 위로 (× √(n+1)), â는 한 칸 아래로 (× √n)", "â† one rung up (× √(n+1)), â one rung down (× √n)"), A.x + 23, A.y + 56, A.w - 26, { color: c.ink, size: 11.5 });
    for (let n = 0; n <= NM; n++) txt(ctx, `${((n + 0.5) * HW).toFixed(2)} eV`, A.x + A.w - 4, yR(A, n) + 4, { color: c.muted, size: 9.5, align: "right", mono: true });
    let yF = yR(A, S.nF);
    if (S.mv) { const k = S.mv.t * S.mv.t * (3 - 2 * S.mv.t); yF = yR(A, S.mv.from) + (yR(A, S.mv.to) - yR(A, S.mv.from)) * k; }
    ctx.save(); ctx.fillStyle = c.sig; ctx.globalAlpha = 0.85; ctx.fillRect(La.x0, yF - La.bh / 2, La.x1 - La.x0, La.bh); ctx.restore();
    txt(ctx, "P = 1", La.x1 - 6, yF + 4, { color: "#fff", size: 10.5, align: "right", mono: true, w: "600" });
    if (S.mv && S.mv.fac) { const xa = La.x0 + 18, ya = yR(A, S.mv.from), yb = yR(A, S.mv.to);
      arrow(ctx, xa, ya, xa, yb + (yb < ya ? 4 : -4), c.ink, 2); txt(ctx, S.mv.fac, xa + 10, (ya + yb) / 2 + 4, { color: c.ink, size: 11.5, mono: true, w: "700" }); }
    /* (나) coherent state 막대 / (b) the coherent-state bars */
    const B = PN[1], Lb = ladder(B, 84), nb = S.a * S.a, P0 = poisP(nb, 0);
    /* 오른쪽 위 두 줄 = 글의 ④–⑤ / the two lines at the top right = the text's ④–⑤ */
    badge(ctx, c, B.x + 10, B.y + 10, 4); fitTxt(ctx, tr("laser |α⟩: 모든 칸의 합, 막대 길이 = P(n) (Poisson)", "laser |α⟩: a sum over all rungs, bar length = P(n) (Poisson)"), B.x + 23, B.y + 14, B.w - 26, { color: c.miss, size: 11.5, w: "700" });
    badge(ctx, c, B.x + 10, B.y + 31, 5); fitTxt(ctx, tr("click을 조건으로: n = 0이 빠지고 다시 normalize → 거의 n = 1", "condition on a click: n = 0 removed, renormalised → mostly n = 1"), B.x + 23, B.y + 35, B.w - 26, { color: c.ok, size: 11.5, w: S.click ? "700" : "400" });
    txt(ctx, `n̄ = |α|² = ${sci2(nb)}`, B.x + B.w - 4, B.y + 56, { color: c.muted, size: 10.5, align: "right", mono: true });
    let tot = 0;
    for (let n = 0; n <= Math.min(S.terms, NM); n++) {
      const p = coef(n) ** 2, y = yR(B, n); tot += p;
      const pc = S.click ? (n === 0 ? 0 : p / (1 - P0)) : p, wv = (Lb.x1 - Lb.x0) * Math.min(1, pc);
      if (S.click && n === 0) { ctx.save(); ctx.strokeStyle = c.muted; ctx.setLineDash([4, 3]); ctx.strokeRect(Lb.x0, y - Lb.bh / 2, (Lb.x1 - Lb.x0) * p, Lb.bh); ctx.restore();
        txt(ctx, tr("빠짐", "removed"), Lb.x0 + 6, y + 4, { color: c.muted, size: 10.5 }); continue; }
      ctx.save(); ctx.fillStyle = S.click ? c.ok : c.miss; ctx.globalAlpha = 0.85; ctx.fillRect(Lb.x0, y - Lb.bh / 2, Math.max(wv, pc > 0 ? 1.5 : 0), Lb.bh); ctx.restore();
      txt(ctx, sci2(pc), Lb.x1 + 6, y + 4, { color: c.ink, size: 10, mono: true });
    }
    if (S.terms < NM) txt(ctx, tr(`항 0…${Math.max(0, S.terms)}까지 더함: 합 ${tot.toFixed(3)}`, `terms 0…${Math.max(0, S.terms)} added: total ${tot.toFixed(3)}`), B.x + 4, B.y + 56, { color: c.ink, size: 10.5, w: "600" });
    else if (1 - tot > 1e-3) txt(ctx, tr(`n > ${NM}: ${(1 - tot).toFixed(3)} (그림 밖)`, `n > ${NM}: ${(1 - tot).toFixed(3)} (off the drawing)`), B.x + 4, B.y + 56, { color: c.muted, size: 10.5 });
  });
  function animTo(from, to, fac) {
    S.nF = to; S.last = fac ? `${fac}` : "";
    cancelAnimationFrame(S.raf);
    if (REDUCED) { S.mv = null; upd(); return; }
    S.mv = { from, to, t: 0, fac }; const t0 = performance.now();
    const loop = t => { S.mv.t = Math.min(1, (t - t0) / 600); paint(f); if (S.mv.t < 1) S.raf = requestAnimationFrame(loop); else { setTimeout(() => { S.mv = null; paint(f); }, 700); } };
    S.raf = requestAnimationFrame(loop); upd();
  }
  const pl = playLoop(f, $("bFKplay"), dt => {
    if (REDUCED) { S.terms = NM; upd(false); return false; }
    if (S.terms >= NM) { S.terms = -1; S.tAcc = 1; }
    S.tAcc += dt; if (S.tAcc < 0.5) return true;
    S.tAcc = 0; S.terms++; upd(false); return S.terms < NM;
  }, [tr("▶ |α⟩를 한 항씩", "▶ Build |α⟩ term by term"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  function upd(repaint = true) {
    const nb = S.a * S.a, P = n => poisP(nb, n), P0 = P(0);
    let s = tr(`왼쪽: |${S.nF}⟩ = photon ${S.nF}개, 셀 때마다 ${S.nF} (variance 0) · 에너지 (${S.nF} + ½)ħω = ${((S.nF + 0.5) * HW).toFixed(2)} eV`, `Left: |${S.nF}⟩ = ${S.nF} photon${S.nF === 1 ? "" : "s"}, counted as ${S.nF} every time (variance 0) · energy (${S.nF} + ½)ħω = ${((S.nF + 0.5) * HW).toFixed(2)} eV`) + (S.last ? ` · ${S.last}` : "");
    if (S.terms < NM && S.terms >= 0) { const k = S.terms, cf = coef(k);
      const sk = String(k).split("").map(ch => SUP[ch]).join("");
      s += "\n" + tr(`오른쪽: 항 n = ${k}: e^(−|α|²/2)·α${sk}/√(${k}!) = ${sci2(cf)} → 확률 ${sci2(cf * cf)} (Poisson e^(−n̄)·n̄${sk}/${k}!과 같다)`, `Right: term n = ${k}: e^(−|α|²/2)·α${sk}/√(${k}!) = ${sci2(cf)} → probability ${sci2(cf * cf)} (the same as Poisson e^(−n̄)·n̄${sk}/${k}!)`);
    } else s += "\n" + tr(`오른쪽: |α| = ${S.a.toFixed(2)} → n̄ = ${sci2(nb)}: P(0) = ${sci2(P0)}, P(1) = ${sci2(P(1))}, P(2) = ${sci2(P(2))}, P(3) = ${sci2(P(3))} (평균 = variance = n̄)`,
      `Right: |α| = ${S.a.toFixed(2)} → n̄ = ${sci2(nb)}: P(0) = ${sci2(P0)}, P(1) = ${sci2(P(1))}, P(2) = ${sci2(P(2))}, P(3) = ${sci2(P(3))} (mean = variance = n̄)`);
    if (S.click) { const p1 = P(1) / (1 - P0), p2 = P(2) / (1 - P0);
      s += "\n" + tr(`click 뒤: P(1|click) = ${sci2(p1)}, P(2|click) = ${sci2(p2)} (≈ n̄/2 = ${sci2(nb / 2)}). 왼쪽 |1⟩과 비교: 거의 같다`, `After a click: P(1|click) = ${sci2(p1)}, P(2|click) = ${sci2(p2)} (≈ n̄/2 = ${sci2(nb / 2)}). Compare with |1⟩ on the left: almost the same`); }
    $("rFK").textContent = s; if (repaint) paint(f);
  }
  $("bFKup").addEventListener("click", () => { const n = S.nF; if (n >= NM) { S.last = tr("그림의 맨 위", "top of the drawing"); upd(); return; } animTo(n, n + 1, `â†|${n}⟩ = √${n + 1} |${n + 1}⟩`); });
  $("bFKdn").addEventListener("click", () => { const n = S.nF; if (n === 0) { S.last = tr("â|0⟩ = 0: vacuum에서는 뺄 photon이 없다", "â|0⟩ = 0: the vacuum has no photon to remove"); upd(); return; } animTo(n, n - 1, `â|${n}⟩ = √${n} |${n - 1}⟩`); });
  bindRange("iFKa", "oFKa", v => v.toFixed(2), v => { S.a = v; S.terms = NM; pl.stop(); upd(); });
  $("bFKclick").addEventListener("click", e => { S.click = !S.click; setPressed(e.currentTarget, S.click); upd(); });
  S.a = +$("iFKa").value; upd();
})();

/* ───────────── 6절: Poisson 통계와 shot noise / §6 Poisson statistics and shot noise ───────────── */
(function () {
  const S = { m: 10, xs: [], seed: 7, hist: [] };
  const pois = (m, k) => Math.exp(-m + k * Math.log(m) - lgam(k + 1));
  function lgam(n) { let s = 0; for (let i = 2; i < n; i++) s += Math.log(i); return s; }
  function draw() { const rng = makeRng(500 + S.seed); S.xs = Array.from({ length: 200 }, () => poisson(rng, S.m)); }
  const f = fig("cv5", w => (w >= 640 ? 280 : 310), (ctx, w, h, c) => {
    const kmax = Math.ceil(S.m + 4 * Math.sqrt(S.m) + 4), box = { l: 50, t: 40, w: w - 66, h: h - 78 };
    const cnt = new Array(kmax + 1).fill(0); S.xs.forEach(k => { if (k <= kmax) cnt[k]++; });
    const top = Math.max(...cnt.map(v => v / S.xs.length), pois(S.m, Math.floor(S.m))) * 1.2;
    const { X, Y } = axes(ctx, c, box, [-0.5, kmax + 0.5], [0, top], { xt: niceTicks(0, kmax, 6, v => v.toFixed(0)), yt: niceTicks(0, top, 4, v => v.toFixed(2)), xlabel: tr("한 번에 센 photon 수 n", "photons counted in one window, n"), ylabel: tr("확률", "probability") });
    cnt.forEach((v, k) => { const x = X(k - 0.4), bw = X(k + 0.4) - x; ctx.save(); ctx.fillStyle = c.ok; ctx.globalAlpha = 0.55; ctx.fillRect(x, Y(v / S.xs.length), bw, Y(0) - Y(v / S.xs.length)); ctx.restore(); });
    const pts = []; for (let k = 0; k <= kmax; k++) pts.push([X(k), Y(pois(S.m, k))]);
    line(ctx, pts, c.sig, 2); pts.forEach(p => dot(ctx, p[0], p[1], 3, c.sig));
    /* 평균 n̄ (세로 점선)과 noise 폭 ±√n̄ (↔): 글의 '흔들림 √n̄' / the mean n̄ (vertical dashed) and the noise width ±√n̄ (↔): the text's 'fluctuation √n̄' */
    const sd = Math.sqrt(S.m), yA = Y(pois(S.m, Math.floor(S.m)) * 0.62);
    line(ctx, [[X(S.m), box.t], [X(S.m), box.t + box.h]], c.ink, 1.2, [4, 3]);
    txt(ctx, `n̄ = ${S.m}`, X(S.m) + 4, box.t + 10, { color: c.ink, size: 10.5, w: "600" });
    const x0 = X(Math.max(-0.5, S.m - sd)), x1 = X(S.m + sd);
    arrow(ctx, X(S.m), yA, x0, yA, c.ink, 1.6); arrow(ctx, X(S.m), yA, x1, yA, c.ink, 1.6);
    txt(ctx, `±√n̄ = ±${sd.toFixed(1)}`, x1 + 6, yA + 4, { color: c.ink, size: 10.5, w: "700" });
    fitTxt(ctx, tr("막대 = 같은 창으로 200번 센 수 · 파랑 = Poisson P(n) · ↔ = noise ±√n̄", "bars = 200 counts with the same window · blue = Poisson P(n) · ↔ = noise ±√n̄"), box.l + box.w, 14, box.w, { color: c.muted, size: 10.8, align: "right" });
  });
  function upd() {
    const n = S.xs.length, mean = S.xs.reduce((a, b) => a + b, 0) / n, v = S.xs.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1);
    $("r5").textContent = `n̄ = ${S.m} → ${tr("200번", "200 runs")}: ${tr("평균", "mean")} ${mean.toFixed(2)}, ${tr("variance", "variance")} ${v.toFixed(2)}, ${tr("variance/평균", "variance/mean")} = ${(v / mean).toFixed(2)} (Poisson = 1)\n` +
      `${tr("noise", "noise")} √n̄ = ${Math.sqrt(S.m).toFixed(2)} → ${tr("신호 대 noise", "signal-to-noise")} = n̄/√n̄ = √n̄ = ${Math.sqrt(S.m).toFixed(1)}`;
    paint(f);
  }
  bindRange("i5m", "o5m", v => v.toFixed(1), v => { S.m = v; draw(); upd(); });
  $("b5new").addEventListener("click", () => { S.seed++; draw(); upd(); });
  S.m = +$("i5m").value; draw(); upd();
})();
/* ───────────── 7절: beam splitter operator의 series / §7 the beam-splitter series ───────────── */
(function () {
  const NT = 10, S = { ph: 45, N: 3, tAcc: 0 };
  const term = (n, ph) => { const m = Math.pow(ph, n) / Math.exp(lfac(n)), k = n % 4; return k === 0 ? [m, 0] : k === 1 ? [0, m] : k === 2 ? [-m, 0] : [0, -m]; }; /* (iφ)ⁿ/n! */
  function partial(N) { const ph = S.ph * Math.PI / 180; let re = 0, im = 0; const pts = [[0, 0]]; for (let n = 0; n <= N; n++) { const t = term(n, ph); re += t[0]; im += t[1]; pts.push([re, im]); } return pts; }
  const f = fig("cvBS", w => (w >= 640 ? 340 : 640), (ctx, w, h, c) => {
    const wide = w >= 640, ph = S.ph * Math.PI / 180, pts = partial(S.N), end = pts[pts.length - 1];
    const A = wide ? { x: 0, y: 0, w: w * 0.55, h } : { x: 0, y: 0, w, h: 340 };
    const B = wide ? { x: w * 0.55 + 16, y: 0, w: w * 0.45 - 16, h } : { x: 0, y: 352, w, h: h - 352 };
    /* (가) complex plane의 series / (a) the series in the complex plane */
    /* 번호 ②–④ = 글의 목록 / badges ②–④ = the text's list */
    badge(ctx, c, A.x + 10, A.y + 10, 3); fitTxt(ctx, tr("항 (iφ)ⁿ/n!을 꼬리에 이어 붙인다: 항마다 +90° 돌고 작아진다", "terms (iφ)ⁿ/n! added tip to tail: each turns +90° and shrinks"), A.x + 23, A.y + 14, A.w - 26, { color: c.ink, size: 12, w: "600" });
    badge(ctx, c, A.x + 10, A.y + 31, 2); fitTxt(ctx, tr("화살 위의 수 n = photon을 옮긴 횟수 (Ĝⁿ)", "number on each arrow n = moves of the photon (Ĝⁿ)"), A.x + 23, A.y + 35, A.w - 26, { color: c.muted, size: 11 });
    const sc = Math.min((A.w - 60) / 1.55, (A.h - 104) / 1.92), ox = A.x + 40 + sc * 0.3, oy = A.y + 52 + sc * 1.62;
    const X = re => ox + re * sc, Y = im => oy - im * sc;
    line(ctx, [[X(-0.3), Y(0)], [X(1.25), Y(0)]], c.line, 1); line(ctx, [[X(0), Y(-0.3)], [X(0), Y(1.62)]], c.line, 1);
    txt(ctx, "Re", X(1.25), Y(0) - 5, { color: c.muted, size: 10.5, align: "right" }); txt(ctx, "Im", X(0) + 5, Y(1.62) + 10, { color: c.muted, size: 10.5 });
    ctx.save(); ctx.strokeStyle = c.line; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(X(0), Y(0), sc, -Math.PI / 2 - 0.1, 0.2); ctx.stroke(); ctx.restore();
    const ex = [Math.cos(ph), Math.sin(ph)];
    line(ctx, [[X(ex[0]), Y(0)], [X(ex[0]), Y(ex[1])]], c.ok, 1.2, [4, 3]); line(ctx, [[X(0), Y(ex[1])], [X(ex[0]), Y(ex[1])]], c.vio, 1.2, [4, 3]);
    dot(ctx, X(ex[0]), Y(ex[1]), 7, null, c.ink);
    /* e^{iφ}를 끝점 왼쪽 아래 (원 안, 화살과 안 겹치게), 위첨자는 작게 올려서
       e^{iφ} below-left of the end point (inside the circle, clear of the arrows), exponent small and raised */
    const ex0 = X(ex[0]) - 24, ey0 = Y(ex[1]) + 16;
    txt(ctx, "e", ex0, ey0, { color: c.ink, size: 12, w: "600" }); txt(ctx, "iφ", ex0 + 7.5, ey0 - 5, { color: c.ink, size: 9, w: "600" });
    for (let n = 0; n < pts.length - 1; n++) { const a = pts[n], b = pts[n + 1], col_ = n % 2 === 0 ? c.ok : c.vio;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) * sc;
      if (len > 3) arrow(ctx, X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), col_, n === pts.length - 2 ? 3 : 2);
      /* 항 번호를 나선 바깥쪽에 / the term number on the outer side of the spiral */
      if (len > 16) { const dx = (b[0] - a[0]) * sc / len, dy = (b[1] - a[1]) * sc / len; txt(ctx, String(n), (X(a[0]) + X(b[0])) / 2 + dy * 11, (Y(a[1]) + Y(b[1])) / 2 + dx * 11 + 4, { color: col_, size: 10.5, w: "700", align: "center" }); } }
    dot(ctx, X(end[0]), Y(end[1]), 4, c.ink);
    badge(ctx, c, A.x + 10, A.y + A.h - 30, 4);
    fitTxt(ctx, tr("초록 = 짝수 n: 제자리 → 합 cos φ = t (|1,0⟩, 출력 3)", "green = even n: stays → sum cos φ = t (|1,0⟩, output 3)"), A.x + 23, A.y + A.h - 26, A.w - 26, { color: c.ok, size: 10.5, w: "600" });
    fitTxt(ctx, tr("보라 = 홀수 n: 건너감 → 합 i sin φ = r (|0,1⟩, 출력 4)", "violet = odd n: moved → sum i sin φ = r (|0,1⟩, output 4)"), A.x + 23, A.y + A.h - 10, A.w - 26, { color: c.vio, size: 10.5, w: "600" });
    /* (나) 두 출력의 amplitude와 확률 / (b) amplitudes and probabilities of the two outputs */
    const a3 = end[0], a4 = end[1], p3 = a3 * a3, p4 = a4 * a4;
    badge(ctx, c, B.x + 10, B.y + 10, 5); fitTxt(ctx, tr(`항 n = 0…${S.N}까지: amplitude, 확률 = |amplitude|² (점선 = 정확한 값)`, `terms n = 0…${S.N}: amplitude, probability = |amplitude|² (dashed = exact)`), B.x + 23, B.y + 14, B.w - 26, { color: c.ink, size: 12, w: "600" });
    const bl = B.x + 70, bwid = B.w - 130, rows = [[tr("출력 3", "output 3"), `${a3.toFixed(4)}`, p3, Math.cos(ph) ** 2, c.ok], [tr("출력 4", "output 4"), `${a4 >= 0 ? "+" : "−"}${Math.abs(a4).toFixed(4)}i`, p4, Math.sin(ph) ** 2, c.vio]];
    rows.forEach(([nm, amp, p, ex2, col_], i) => {
      const y = B.y + 44 + i * 64;
      txt(ctx, nm, B.x + 4, y + 13, { color: col_, size: 11.5, w: "700" });
      txt(ctx, tr("amplitude ", "amplitude ") + amp, bl, y - 4, { color: c.ink, size: 10.5, mono: true });
      ctx.fillStyle = c.wash; ctx.fillRect(bl, y, bwid, 18); ctx.save(); ctx.fillStyle = col_; ctx.globalAlpha = 0.85; ctx.fillRect(bl, y, bwid * Math.min(1.2, p) / 1.2, 18); ctx.restore();
      line(ctx, [[bl + bwid * ex2 / 1.2, y - 3], [bl + bwid * ex2 / 1.2, y + 21]], c.ink, 1.5, [3, 2]);
      txt(ctx, p.toFixed(3), bl + bwid + 6, y + 13, { color: c.ink, size: 11, mono: true, w: "600" });
      txt(ctx, (i === 0 ? "cos²φ = " : "sin²φ = ") + ex2.toFixed(3), bl, y + 34, { color: c.muted, size: 10.5, mono: true });
    });
    const yb = B.y + 44 + 2 * 64 + 6;
    txt(ctx, tr(`확률의 합 = ${(p3 + p4).toFixed(3)} (모든 항을 더하면 1)`, `sum of probabilities = ${(p3 + p4).toFixed(3)} (1 with all terms)`), B.x + 4, yb, { color: c.ink, size: 11, w: "600" });
    /* 작은 splitter 그림: 출력의 굵기 = 확률 / small splitter sketch: output thickness = probability */
    const sx = B.x + B.w * 0.5, sy = Math.min(B.y + B.h - 46, yb + 62), g = wlColor(532);
    arrow(ctx, sx - 64, sy, sx - 10, sy, g, 2.4);
    ctx.save(); ctx.globalAlpha = 0.25 + 0.75 * Math.min(1, p3); arrow(ctx, sx + 4, sy, sx + 70, sy, c.ok, 1.5 + 6 * Math.min(1, p3)); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.25 + 0.75 * Math.min(1, p4); arrow(ctx, sx, sy - 4, sx, sy - 40, c.vio, 1.5 + 6 * Math.min(1, p4)); ctx.restore();
    ctx.save(); ctx.strokeStyle = c.sig; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx - 12, sy + 12); ctx.lineTo(sx + 12, sy - 12); ctx.stroke(); ctx.restore();
    txt(ctx, "|1,0⟩", sx - 64, sy - 8, { color: c.ink, size: 11, mono: true }); txt(ctx, tr("출력 3", "output 3"), sx + 74, sy + 4, { color: c.ok, size: 11, w: "700" }); txt(ctx, tr("출력 4", "output 4"), sx + 8, sy - 32, { color: c.vio, size: 11, w: "700" });
    badge(ctx, c, sx - 80, sy - 12, 1); fitTxt(ctx, tr("field로: â₁† = t â₃† + r â₄† (굵기 = 확률)", "fields: â₁† = t â₃† + r â₄† (thickness = probability)"), B.x + 4, sy + 30, B.w - 8, { color: c.ink, size: 11 });
  });
  const pl = playLoop(f, $("bBSplay"), dt => {
    if (REDUCED) { S.N = NT - 1; upd(false); return false; }
    if (S.N >= NT - 1) { S.N = -1; S.tAcc = 1; }
    S.tAcc += dt; if (S.tAcc < 0.7) return true;
    S.tAcc = 0; S.N++; upd(false); return S.N < NT - 1;
  }, [tr("▶ 항을 하나씩", "▶ Add terms"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  function upd(repaint = true) {
    const ph = S.ph * Math.PI / 180, pts = partial(Math.max(0, S.N)), end = pts[pts.length - 1];
    let s = `φ = ${S.ph.toFixed(0)}° = ${ph.toFixed(3)} rad`;
    if (S.N >= 0) { const t = term(S.N, ph), f4 = v => (v !== 0 && v < 1e-3 ? sci(v, 1) : v.toFixed(4)), ts = t[1] === 0 ? `${t[0] >= 0 ? "+" : "−"}${f4(Math.abs(t[0]))}` : `${t[1] >= 0 ? "+" : "−"}${f4(Math.abs(t[1]))}i`;
      s += tr(` · 새 항 n = ${S.N}: (iφ)ⁿ/n! = ${ts} (${S.N % 2 === 0 ? "짝수 → |1,0⟩" : "홀수 → |0,1⟩"})`, ` · newest term n = ${S.N}: (iφ)ⁿ/n! = ${ts} (${S.N % 2 === 0 ? "even → |1,0⟩" : "odd → |0,1⟩"})`); }
    s += "\n" + tr(`지금까지: |1,0⟩ amplitude ${end[0].toFixed(4)}, |0,1⟩ amplitude ${end[1] >= 0 ? "+" : "−"}${Math.abs(end[1]).toFixed(4)}i · 정확한 값 cos φ = ${Math.cos(ph).toFixed(4)}, i sin φ = +${Math.sin(ph).toFixed(4)}i`,
      `So far: |1,0⟩ amplitude ${end[0].toFixed(4)}, |0,1⟩ amplitude ${end[1] >= 0 ? "+" : "−"}${Math.abs(end[1]).toFixed(4)}i · exact cos φ = ${Math.cos(ph).toFixed(4)}, i sin φ = +${Math.sin(ph).toFixed(4)}i`);
    s += "\n" + tr(`확률: 출력 3 = cos²φ = ${(Math.cos(ph) ** 2).toFixed(3)} = T, 출력 4 = sin²φ = ${(Math.sin(ph) ** 2).toFixed(3)} = R (45°면 50:50)`, `Probabilities: output 3 = cos²φ = ${(Math.cos(ph) ** 2).toFixed(3)} = T, output 4 = sin²φ = ${(Math.sin(ph) ** 2).toFixed(3)} = R (50:50 at 45°)`);
    $("rBS").textContent = s; if (repaint) paint(f);
  }
  bindRange("iBSph", "oBSph", v => v.toFixed(0) + "°", v => { S.ph = v; upd(); });
  $("bBSadd").addEventListener("click", () => { pl.stop(); S.N = Math.min(NT - 1, S.N + 1); upd(); });
  $("bBSreset").addEventListener("click", () => { pl.stop(); S.N = 0; upd(); });
  S.ph = +$("iBSph").value; upd();
})();

/* ───────────── 8절: photon 하나 대 laser pulse, 두 detector / §8 one photon versus a laser pulse, two detectors ───────────── */
(function () {
  const S = { src: "1", nb: 1, R: 0.5, n: 0, c3: 0, c4: 0, cb: 0, hist: [], rng: makeRng(808) };
  function trial() {
    let k3, k4;
    if (S.src === "1") { const at4 = S.rng.u() < S.R; k3 = at4 ? 0 : 1; k4 = at4 ? 1 : 0; }      /* photon 하나: 한쪽에만 / one photon: one side only */
    else { k3 = poisson(S.rng, (1 - S.R) * S.nb); k4 = poisson(S.rng, S.R * S.nb); }              /* |tα⟩|rα⟩: 서로 독립 / independent */
    const d3 = k3 > 0, d4 = k4 > 0; S.n++; if (d3) S.c3++; if (d4) S.c4++; if (d3 && d4) S.cb++;
    S.hist.push([d3, d4]); if (S.hist.length > 60) S.hist.shift();
  }
  const theory = () => (S.src === "1" ? [1 - S.R, S.R, 0] : (() => { const a = 1 - Math.exp(-(1 - S.R) * S.nb), b = 1 - Math.exp(-S.R * S.nb); return [a, b, a * b]; })());
  const f = fig("cvCO", w => (w >= 640 ? 330 : 560), (ctx, w, h, c) => {
    const wide = w >= 640, th = theory();
    const A = wide ? { x: 0, y: 0, w: w * 0.3, h: 150 } : { x: 0, y: 0, w, h: 140 };
    const Rr = wide ? { x: w * 0.3 + 10, y: 0, w: w * 0.7 - 10, h: 150 } : { x: 0, y: 150, w, h: 150 };
    const Bb = wide ? { x: 0, y: 166, w, h: h - 166 } : { x: 0, y: 310, w, h: h - 310 };
    /* (가) splitter와 detector / (a) splitter and detectors */
    const sx = A.x + A.w * 0.42, sy = A.y + 92, g = wlColor(532), last = S.hist[S.hist.length - 1] || [false, false];
    arrow(ctx, A.x + 8, sy, sx - 10, sy, g, 2.4);
    txt(ctx, S.src === "1" ? "|1⟩" : "|α⟩", A.x + 10, sy - 8, { color: c.ink, size: 11.5, mono: true, w: "600" });
    txt(ctx, "BS", sx - 26, sy + 22, { color: c.sig, size: 11, w: "700" });
    txt(ctx, tr("출력 3", "output 3"), sx + 14, sy + 16, { color: c.ok, size: 10.5 }); txt(ctx, tr("출력 4", "output 4"), sx + 6, sy - 30, { color: c.vio, size: 10.5 });
    line(ctx, [[sx, sy], [sx + 58, sy]], g, 2); line(ctx, [[sx, sy], [sx, sy - 52]], g, 2);
    ctx.save(); ctx.strokeStyle = c.sig; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx - 12, sy + 12); ctx.lineTo(sx + 12, sy - 12); ctx.stroke(); ctx.restore();
    [[sx + 60, sy - 11, "D3", last[0], c.ok], [sx - 18, sy - 76, "D4", last[1], c.vio]].forEach(([x, y, nm, on, col_]) => {
      ctx.save(); ctx.fillStyle = on ? col_ : c.wash; ctx.strokeStyle = col_; ctx.lineWidth = 1.5; ctx.fillRect(x, y, 36, 22); ctx.strokeRect(x, y, 36, 22); ctx.restore();
      txt(ctx, nm, x + 18, y + 15, { color: on ? "#fff" : col_, size: 11, align: "center", w: "700" }); });
    /* (나) 최근 60번의 click / (b) the last 60 trials */
    txt(ctx, tr("최근 60번 (열 하나 = pulse 하나)", "last 60 trials (one column = one pulse)"), Rr.x + 4, Rr.y + 14, { color: c.ink, size: 11.5, w: "600" });
    const cx0 = Rr.x + 40, cw = (Rr.w - 50) / 60, y3 = Rr.y + 42, y4 = Rr.y + 84;
    txt(ctx, "D3", Rr.x + 4, y3 + 12, { color: c.ok, size: 11, w: "700" }); txt(ctx, "D4", Rr.x + 4, y4 + 12, { color: c.vio, size: 11, w: "700" });
    S.hist.forEach(([d3, d4], i) => { const x = cx0 + i * cw;
      if (d3 && d4) { ctx.save(); ctx.fillStyle = c.fa; ctx.globalAlpha = 0.18; ctx.fillRect(x, y3 - 4, Math.max(2, cw - 1), y4 + 20 - y3); ctx.restore(); }
      if (d3) { ctx.fillStyle = c.ok; ctx.fillRect(x, y3, Math.max(2, cw - 1.5), 16); }
      if (d4) { ctx.fillStyle = c.vio; ctx.fillRect(x, y4, Math.max(2, cw - 1.5), 16); } });
    txt(ctx, tr("빨간 띠 = 둘 다 click", "red band = both clicked"), Rr.x + Rr.w - 4, Rr.y + 130, { color: c.fa, size: 10.5, align: "right" });
    /* (다) 센 비율과 이론 / (c) measured fractions and theory */
    const bx = { l: Bb.x + 60, t: Bb.y + 24, w: Bb.w - 80, h: Bb.h - 60 };
    const { X, Y } = axes(ctx, c, bx, [0, 3], [0, 1], { yt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), ylabel: tr("pulse당 비율", "fraction of pulses") });
    const meas = S.n ? [S.c3 / S.n, S.c4 / S.n, S.cb / S.n] : [0, 0, 0];
    [[tr("D3 click", "D3 clicks"), c.ok], [tr("D4 click", "D4 clicks"), c.vio], [tr("둘 다", "both"), c.fa]].forEach(([nm, col_], i) => {
      const x = X(i + 0.25), bw = X(i + 0.75) - x;
      ctx.save(); ctx.fillStyle = col_; ctx.globalAlpha = 0.8; ctx.fillRect(x, Y(meas[i]), bw, Y(0) - Y(meas[i])); ctx.restore();
      line(ctx, [[x - 6, Y(th[i])], [x + bw + 6, Y(th[i])]], c.ink, 1.6, [4, 3]);
      txt(ctx, S.n ? meas[i].toFixed(3) : "–", x + bw / 2, Math.min(Y(meas[i]), Y(th[i])) - 6, { color: c.ink, size: 11, align: "center", mono: true, w: "600" });
      txt(ctx, nm, x + bw / 2, Y(0) + 15, { color: col_, size: 11, align: "center", w: "600" });
      if (i === 2) badge(ctx, c, x + bw + 18, Y(0) - 12, 4); });
    txt(ctx, tr("점선 = 이론", "dashed = theory"), bx.l + bx.w, bx.t - 8, { color: c.muted, size: 10.5, align: "right" });
  });
  const pl = playLoop(f, $("bCOplay"), dt => { const k = REDUCED ? 400 : Math.max(1, Math.round(dt * 120)); for (let i = 0; i < k; i++) trial(); upd(false); return S.n < 200000; }, [tr("▶ pulse 보내기", "▶ Send pulses"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  function reset() { S.n = S.c3 = S.c4 = S.cb = 0; S.hist = []; }
  function upd(repaint = true) {
    const th = theory(), p3 = S.n ? S.c3 / S.n : 0, p4 = S.n ? S.c4 / S.n : 0, pb = S.n ? S.cb / S.n : 0, ratio = p3 * p4 > 0 ? pb / (p3 * p4) : NaN;
    const nm = S.src === "1" ? tr("photon 하나 |1⟩", "one photon |1⟩") : tr(`laser pulse, n̄ = ${S.nb.toFixed(1)}`, `laser pulse, n̄ = ${S.nb.toFixed(1)}`);
    let s = `${nm}, R = ${S.R.toFixed(2)}: ` + tr(`${fmtInt(S.n)}번 보냄 · D3 ${fmtInt(S.c3)} (${p3.toFixed(3)}), D4 ${fmtInt(S.c4)} (${p4.toFixed(3)}), 둘 다 ${fmtInt(S.cb)} (${pb.toFixed(3)})`, `${fmtInt(S.n)} sent · D3 ${fmtInt(S.c3)} (${p3.toFixed(3)}), D4 ${fmtInt(S.c4)} (${p4.toFixed(3)}), both ${fmtInt(S.cb)} (${pb.toFixed(3)})`);
    if (isFinite(ratio)) s += ` → P(${tr("둘 다", "both")})/(P₃P₄) = ${ratio.toFixed(2)}`;
    s += "\n" + (S.src === "1" ? tr(`이론: P₃ = |t|² = ${th[0].toFixed(3)}, P₄ = |r|² = ${th[1].toFixed(3)}, 둘 다 = 0 → 비율 0 (한 photon은 한 곳에서만 검출된다)`, `Theory: P₃ = |t|² = ${th[0].toFixed(3)}, P₄ = |r|² = ${th[1].toFixed(3)}, both = 0 → ratio 0 (one photon is detected in one place only)`)
      : tr(`이론: P₃ = 1 − e^(−|t|²n̄) = ${th[0].toFixed(3)}, P₄ = 1 − e^(−|r|²n̄) = ${th[1].toFixed(3)}, 둘 다 = P₃P₄ = ${th[2].toFixed(3)} → 비율 1 (두 출력이 서로 모른다)`, `Theory: P₃ = 1 − e^(−|t|²n̄) = ${th[0].toFixed(3)}, P₄ = 1 − e^(−|r|²n̄) = ${th[1].toFixed(3)}, both = P₃P₄ = ${th[2].toFixed(3)} → ratio 1 (the two outputs are independent)`));
    $("rCO").textContent = s; if (repaint) paint(f);
  }
  const fmtInt = v => v.toLocaleString("en-US");
  /* n̄ slider는 laser일 때만 보인다 / the n̄ slider shows only for the laser source */
  const showN = () => { $("lCOn").style.display = S.src === "a" ? "" : "none"; };
  bindSeg("gCOsrc", v => { S.src = v; showN(); reset(); upd(); });
  showN();
  bindRange("iCOn", "oCOn", v => v.toFixed(1), v => { S.nb = v; reset(); upd(); });
  bindRange("iCOr", "oCOr", v => v.toFixed(2), v => { S.R = v; reset(); upd(); });
  $("bCOreset").addEventListener("click", () => { reset(); upd(); });
  void pl; upd();
})();

/* ───────────── 9절: 세 경우, 규칙 하나. 번호 ①–③ = 글의 목록 ─────────────
   §9: three cases, one rule. Badges ①–③ = the text's list
   주황 = arm 1의 amplitude, 보라 = arm 2의 amplitude, 검정 = 합, 파랑 곡선 = P(D)(δ)
   orange = arm-1 amplitude, violet = arm-2 amplitude, black = sum, blue curve = P(D)(δ) */
(function () {
  const S = { d: 180 };
  const PD = [d => 0.5 * (1 + Math.cos(d * Math.PI / 180)), () => 0.25, () => 0.5];
  const f = fig("cvWW", w => (w >= 640 ? 330 : 3 * 236), (ctx, w, h, c) => {
    const wide = w >= 640, gap = 14, cw = wide ? (w - 2 * gap) / 3 : w, ch = wide ? h : 236;
    const T = [tr("두 길 모두 열림", "both paths open"), tr("arm 1을 막음", "arm 1 blocked"), tr("길에 표시 (arm 1 = H, arm 2 = V)", "paths marked (arm 1 = H, arm 2 = V)")];
    const RULE = [tr("amplitude를 더한 뒤 제곱: ½(1 + cos δ)", "add the amplitudes, then square: ½(1 + cos δ)"), tr("amplitude 하나: (½)² = ¼", "one amplitude: (½)² = ¼"), tr("따로 제곱한 뒤 더함: ¼ + ¼ = ½", "square each, then add: ¼ + ¼ = ½")];
    const dr = S.d * Math.PI / 180;
    for (let k = 0; k < 3; k++) {
      const C = wide ? { x: k * (cw + gap), y: 0, w: cw, h: ch } : { x: 0, y: k * ch, w: cw, h: ch - 10 };
      ctx.save(); ctx.fillStyle = c.wash; ctx.globalAlpha = 0.5; ctx.fillRect(C.x, C.y, C.w, C.h); ctx.restore();
      badge(ctx, c, C.x + 14, C.y + 16, k + 1); fitTxt(ctx, T[k], C.x + 28, C.y + 20, C.w - 34, { color: c.ink, size: 12, w: "700" });
      fitTxt(ctx, RULE[k], C.x + 10, C.y + 40, C.w - 16, { color: c.muted, size: 10.5 });
      /* 그림 칸: 넓으면 위 (phasor) / 아래 (곡선), 좁으면 왼쪽 / 오른쪽 / panels: phasor above the curve when wide, side by side when narrow */
      const P = wide ? { x: C.x, y: C.y + 48, w: C.w, h: 132 } : { x: C.x, y: C.y + 48, w: C.w * 0.48, h: C.h - 56 };
      const Q = wide ? { x: C.x, y: C.y + 186, w: C.w, h: C.h - 190 } : { x: C.x + C.w * 0.5, y: C.y + 48, w: C.w * 0.5, h: C.h - 56 };
      const L = Math.min(44, P.w * 0.17), py = P.y + P.h * 0.5;
      if (k < 2) {
        const ox = P.x + P.w * 0.5 - L, px = ox + L;
        arrow(ctx, ox, py, px, py, c.vio, 2.4); txt(ctx, tr("arm 2: ½", "arm 2: ½"), ox + L / 2, py + 16, { color: c.vio, size: 10.5, align: "center", w: "600" });
        if (k === 0) {
          ctx.save(); ctx.strokeStyle = c.line; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(px, py, L, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
          /* 거의 반대 방향이면 주황 화살을 조금 위로 띄워 보라 화살이 보이게 / when nearly opposite, lift the orange arrow so the violet one stays visible */
          const lift = Math.cos(dr) < 0 && Math.abs(Math.sin(dr)) < 0.15 ? -5 : 0;
          const tx = px + L * Math.cos(dr), ty = py - L * Math.sin(dr);
          arrow(ctx, px, py + lift, tx, ty + lift, c.miss, 2.4);
          const sl = Math.hypot(tx - ox, ty - py);
          if (sl > 6) arrow(ctx, ox, py, tx, ty, c.ink, 2); else dot(ctx, ox, py, 3, c.ink);
          txt(ctx, sl > 6 ? tr(`합: ${(sl / L / 2).toFixed(2)}`, `sum: ${(sl / L / 2).toFixed(2)}`) : tr("합: 0", "sum: 0"), ox - 6, py - 6, { color: c.ink, size: 10.5, align: "right", w: "600" });
          txt(ctx, tr("arm 1: ½, δ만큼 돈다", "arm 1: ½, turned by δ"), px, py - L - 8, { color: c.miss, size: 10.5, align: "center", w: "600" });
        } else {
          const bx = px + L * 0.7, by = py; line(ctx, [[bx - 6, by - 6], [bx + 6, by + 6]], c.fa, 2.4); line(ctx, [[bx - 6, by + 6], [bx + 6, by - 6]], c.fa, 2.4);
          txt(ctx, tr("arm 1: 막힘", "arm 1: blocked"), px, py - L - 8, { color: c.fa, size: 10.5, align: "center", w: "600" });
        }
      } else {
        /* H와 V는 다른 상태라 더할 수 없다: dial 둘 / H and V are different states, so they cannot add: two dials */
        [[P.x + P.w * 0.3, "H", c.miss, dr, tr("arm 1: ½", "arm 1: ½")], [P.x + P.w * 0.7, "V", c.vio, 0, tr("arm 2: ½", "arm 2: ½")]].forEach(([cx, nm, col_, a, lab]) => {
          ctx.save(); ctx.strokeStyle = c.line; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(cx, py, L, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
          arrow(ctx, cx, py, cx + L * Math.cos(a), py - L * Math.sin(a), col_, 2.4);
          txt(ctx, nm, cx, py - L - 8, { color: col_, size: 11, align: "center", w: "700" });
          txt(ctx, lab, cx, py + L + 16, { color: col_, size: 10.5, align: "center", w: "600" });
        });
      }
      /* 곡선 P(D)(δ)와 지금의 δ / curve P(D)(δ) and the current δ */
      const box = { l: Q.x + 34, t: Q.y + 18, w: Q.w - (wide ? 56 : 70), h: Q.h - 40 };
      const { X, Y } = axes(ctx, c, box, [0, 360], [0, 1], { xt: [[0, "0"], [180, "180°"], [360, "360°"]], yt: [0, 0.5, 1], grid: false });
      const pts = []; for (let d = 0; d <= 360; d += 4) pts.push([X(d), Y(PD[k](d))]); line(ctx, pts, c.sig, 2);
      const v = PD[k](S.d); dot(ctx, X(S.d), Y(v), 5, c.sig, c.ink);
      txt(ctx, `P(D) = ${v.toFixed(3)}`, box.l + box.w, Q.y + 10, { color: c.ink, size: 11.5, align: "right", mono: true, w: "700" });
    }
  });
  function upd() {
    const v = PD.map(p => p(S.d).toFixed(3));
    $("r9").textContent = `δ = ${S.d}°: ` + tr(`① 두 길 열림 P(D) = ½(1 + cos δ) = ${v[0]} · ② arm 1 막음 ${v[1]} · ③ 길에 표시 ${v[2]}`, `① both open P(D) = ½(1 + cos δ) = ${v[0]} · ② arm 1 blocked ${v[1]} · ③ paths marked ${v[2]}`);
    paint(f);
  }
  bindRange("i9ph", "o9ph", v => v.toFixed(0) + "°", v => { S.d = v; upd(); });
  upd();
})();

/* ───────────── 12절 A: 실제 기록의 visibility (2장 실험 부분 보관본의 그림을 옮김) / §12 part A: visibility of a real recording (figure moved from the archived chapter 2 lab part) ───────────── */
/* assets/data/ch02_data.js (CH02_DATA)를 쓴다 / uses assets/data/ch02_data.js (CH02_DATA) */
(function () {
  const NAMES = { jul_good: () => tr("잘 정렬", "well aligned"), jul_poor: () => tr("덜 정렬", "poorly aligned") };
  const S = { set: "jul_good" };
  const f = fig("cvMI", w => (w >= 640 ? 280 : 300), (ctx, w, h, c) => {
    const D = CH02_DATA.sets[S.set], n = D.det.length, tEnd = D.t0_ms + (n - 1) * D.dt_ms;
    const top = D.hi * 1.12, box = { l: 56, t: 26, w: w - 76, h: h - 66 };
    /* 아래쪽에 여유를 두어 'laser 막음' 이름을 그 선 아래에 쓴다 / room below zero so the 'laser blocked' label sits under its line */
    const { X, Y } = axes(ctx, c, box, [D.t0_ms, tEnd], [-0.16 * top, top], { xt: niceTicks(D.t0_ms, tEnd, 6, v => v.toFixed(0) + " ms"), yt: niceTicks(0, top, 4, v => v.toFixed(0)), xlabel: tr("시간", "time"), ylabel: "detector (mV)" });
    // 구동 전압 (회색, 높이만 맞춤) / drive voltage (grey, rescaled)
    const dmin = Math.min(...D.drive), dmax = Math.max(...D.drive);
    line(ctx, D.drive.map((v, i) => [X(D.t0_ms + i * D.dt_ms), Y(top * (0.05 + 0.25 * (v - dmin) / (dmax - dmin || 1)))]), c.muted, 1.2, [3, 2]);
    line(ctx, D.det.map((v, i) => [X(D.t0_ms + i * D.dt_ms), Y(v)]), wlColor(532), 1.6);
    // 선 이름: 최대·최소는 오른쪽 위, laser 막음은 왼쪽 위 (두 선이 가까워 겹치지 않게)
    // line labels: max and min on the right, laser-blocked on the left (the two lowest lines are close together)
    [[D.hi, "I_max", c.ok, 0], [D.lo, "I_min", c.fa, 0], [D.base, tr("laser 막음 (I_dark)", "laser blocked (I_dark)"), c.ink, 1]].forEach(([v, s_, col_, left]) => { line(ctx, [[box.l, Y(v)], [box.l + box.w, Y(v)]], col_, 1.2, left ? [2, 3] : [6, 3]); txt(ctx, s_ + " " + v.toFixed(1), left ? box.l + 4 : box.l + box.w - 4, left ? Y(v) + 13 : Y(v) - 8, { color: col_, size: 10.8, align: left ? "left" : "right", w: "600" }); });
    txt(ctx, tr("점선 회색 = PZT 구동 (모양만)", "grey dashed = PZT drive (shape only)"), box.l + box.w, box.t - 8, { color: c.muted, size: 10.5, align: "right" });
  });
  function upd() {
    const D = CH02_DATA.sets[S.set];
    $("rMI").textContent = `${NAMES[S.set]()} (${D.f0} Hz ${tr("구동", "drive")})\n` +
      `V = (I_max − I_min)/(I_max + I_min − 2·I_dark) = (${D.hi} − ${D.lo})/(${D.hi} + ${D.lo} − 2×${D.base}) = ${D.V.toFixed(3)}`;
    paint(f);
  }
  bindSeg("gMI", v => { S.set = v; upd(); });
  upd();
})();

/* ───────────── 12절 B: 실제 shot noise 기록 (3장 실험 부분 보관본의 그림을 옮김) / §12 part B: the real shot-noise record (figure moved from the archived chapter 3 lab part) ───────────── */
/* B 기록의 vector 그림 (EMF)에서 읽은 0.5 s bin 100개 (±2 count). tools/ch03_theory_numbers.py가 같은지 확인한다
   100 bins of 0.5 s read from the vector chart (EMF) of the part-B record (±2 counts); tools/ch03_theory_numbers.py checks this table */
const SN35 = [1876, 1937, 1963, 1912, 1948, 1936, 1988, 1959, 1962, 1926, 1944, 1961, 1950, 1975, 1917, 1885, 1931, 1989, 1953, 1915, 1974, 2041, 2018, 1884, 1940, 1942, 1992, 1993, 1993, 1984, 1964, 1952, 1931, 1969, 1925, 1915, 2009, 1994, 1963, 1898, 2001, 1975, 1945, 2001, 1917, 1974, 1909, 1974, 1979, 2002, 2011, 1888, 1984, 1953, 1993, 1909, 2037, 1937, 1968, 1909, 1918, 1997, 1971, 1907, 1984, 1925, 1903, 1936, 1933, 1999, 1954, 2022, 1927, 1874, 1813, 1885, 1905, 1951, 1923, 1998, 1935, 2011, 1983, 1979, 2032, 1932, 1952, 1909, 1925, 1897, 1950, 1834, 1912, 1875, 1881, 1995, 1877, 1908, 1897, 1922];
(function () {
  const S = { k: SN35.length, sim: false, tAcc: 0 }, NB = SN35.length;
  const rng = makeRng(3535), MU = SN35.reduce((a, b) => a + b, 0) / NB;
  const SIM = Array.from({ length: NB }, () => poisson(rng, MU));
  const stats = a => { const n = a.length; if (n < 2) return { m: n ? a[0] : NaN, v: NaN }; const m = a.reduce((x, y) => x + y, 0) / n; return { m, v: a.reduce((x, y) => x + (y - m) ** 2, 0) / (n - 1) }; };
  const Y0 = 1780, Y1 = 2080;
  const f = fig("cvSN", w => (w >= 640 ? 300 : 520), (ctx, w, h, c) => {
    const wide = w >= 640;
    const A = wide ? { l: 58, t: 26, w: w * 0.64 - 70, h: h - 66 } : { l: 58, t: 26, w: w - 74, h: 250 };
    const B = wide ? { l: w * 0.64 + 26, t: 26, w: w * 0.36 - 40, h: h - 66 } : { l: 58, t: 330, w: w - 74, h: h - 370 };
    const shown = SN35.slice(0, S.k), st = stats(shown), sd = Math.sqrt(MU);
    const g = axes(ctx, c, A, [0, NB + 1], [Y0, Y1], { xt: [0, 20, 40, 60, 80, 100].map(v => [v, String(v)]), yt: [1800, 1850, 1900, 1950, 2000, 2050].map(v => [v, String(v)]), xlabel: tr("측정 번호 (bin 0.5 s)", "measurement # (0.5 s bins)"), ylabel: tr("count / bin", "counts per bin") });
    ctx.save(); ctx.fillStyle = c.sigwash; ctx.fillRect(A.l, g.Y(MU + sd), A.w, g.Y(MU - sd) - g.Y(MU + sd)); ctx.restore();
    line(ctx, [[A.l, g.Y(MU)], [A.l + A.w, g.Y(MU)]], c.sig, 1.2, [5, 4]);
    if (S.sim) line(ctx, SIM.map((v, i) => [g.X(i + 1), g.Y(v)]), c.muted, 1.2, [3, 2]);
    if (shown.length) { line(ctx, shown.map((v, i) => [g.X(i + 1), g.Y(v)]), wlColor(532), 1.6); shown.forEach((v, i) => dot(ctx, g.X(i + 1), g.Y(v), 2.2, Math.abs(v - MU) <= sd ? c.ok : c.miss)); }
    txt(ctx, tr("띠 = n̄ ± √n̄", "band = n̄ ± √n̄"), A.l + A.w - 4, g.Y(MU + sd) - 5, { color: c.sig, size: 10.5, align: "right", w: "600" });
    if (S.sim) txt(ctx, tr("회색 점선 = 같은 평균의 Poisson simulation", "grey dashed = Poisson simulation, same mean"), A.l + 4, A.t - 8, { color: c.muted, size: 10.5 });
    /* 오른쪽: histogram (가로 막대)과 폭 √n̄의 Gaussian / right: histogram (horizontal bars) and the Gaussian of width √n̄ */
    const bw = 20, nbins = Math.round((Y1 - Y0) / bw), cnt = new Array(nbins).fill(0), cs = new Array(nbins).fill(0);
    shown.forEach(v => { const j = Math.floor((v - Y0) / bw); if (j >= 0 && j < nbins) cnt[j]++; });
    if (S.sim) SIM.forEach(v => { const j = Math.floor((v - Y0) / bw); if (j >= 0 && j < nbins) cs[j]++; });
    const xm = 28, h2 = axes(ctx, c, B, [0, xm], [Y0, Y1], { xt: [0, 10, 20].map(v => [v, String(v)]), yt: [], xlabel: tr("bin 수", "number of bins") });
    cnt.forEach((n, j) => { if (!n) return; ctx.save(); ctx.fillStyle = c.ok; ctx.globalAlpha = 0.55; ctx.fillRect(B.l, h2.Y(Y0 + (j + 1) * bw), h2.X(n) - B.l, h2.Y(Y0 + j * bw) - h2.Y(Y0 + (j + 1) * bw) - 1); ctx.restore(); });
    if (S.sim) cs.forEach((n, j) => { if (!n) return; ctx.save(); ctx.strokeStyle = c.muted; ctx.setLineDash([3, 2]); ctx.strokeRect(B.l, h2.Y(Y0 + (j + 1) * bw), h2.X(n) - B.l, h2.Y(Y0 + j * bw) - h2.Y(Y0 + (j + 1) * bw) - 1); ctx.restore(); });
    const gp = []; for (let i = 0; i <= 120; i++) { const y = Y0 + (Y1 - Y0) * i / 120, ge = S.k * bw / (sd * Math.sqrt(2 * Math.PI)) * Math.exp(-((y - MU) ** 2) / (2 * MU)); gp.push([h2.X(Math.min(ge, xm)), h2.Y(y)]); }
    line(ctx, gp, c.sig, 2);
    txt(ctx, tr("파랑 = 폭 √n̄인 Gaussian", "blue = Gaussian, width √n̄"), B.l + 4, B.t - 8, { color: c.sig, size: 10.5 });
  });
  const pl = playLoop(f, $("bSNplay"), dt => {
    if (REDUCED) { S.k = NB; upd(false); return false; }
    if (S.k >= NB) { S.k = 0; S.tAcc = 0; }
    S.tAcc += dt; const add = Math.floor(S.tAcc * 20); if (add > 0) { S.tAcc -= add / 20; S.k = Math.min(NB, S.k + add); }
    upd(false); return S.k < NB;
  }, [tr("▶ 기록 다시 보기", "▶ Replay the record"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  function upd(repaint = true) {
    const st = stats(SN35.slice(0, S.k)), sm = stats(SIM);
    let s = S.k >= 2 ? tr(`처음 ${S.k}개 bin: 평균 ${st.m.toFixed(1)}, variance ${st.v.toFixed(1)}, variance/평균 = ${(st.v / st.m).toFixed(2)} (Poisson이면 1; 100개면 ±0.14)`, `First ${S.k} bins: mean ${st.m.toFixed(1)}, variance ${st.v.toFixed(1)}, variance/mean = ${(st.v / st.m).toFixed(2)} (Poisson: 1; ±0.14 for 100 bins)`) : tr("▶를 누르면 기록의 bin이 하나씩 그려진다", "Press ▶ to draw the recorded bins one by one");
    s += "\n" + tr(`신호 n̄ = ${MU.toFixed(0)}, noise √n̄ = ${Math.sqrt(MU).toFixed(1)} → S/N = ${Math.sqrt(MU).toFixed(1)} (${(100 / Math.sqrt(MU)).toFixed(1)}%)`, `Signal n̄ = ${MU.toFixed(0)}, noise √n̄ = ${Math.sqrt(MU).toFixed(1)} → S/N = ${Math.sqrt(MU).toFixed(1)} (${(100 / Math.sqrt(MU)).toFixed(1)}%)`);
    if (S.sim) s += "\n" + tr(`Poisson simulation (같은 평균): variance/평균 = ${(sm.v / sm.m).toFixed(2)}`, `Poisson simulation (same mean): variance/mean = ${(sm.v / sm.m).toFixed(2)}`);
    $("rSN").textContent = s; if (repaint) paint(f);
  }
  $("bSNsim").addEventListener("click", e => { S.sim = !S.sim; setPressed(e.currentTarget, S.sim); upd(); });
  void pl; upd();
})();
