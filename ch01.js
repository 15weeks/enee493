/* 1장 Light & Measurement 그림 (한·영 두 page가 같이 쓴다)
   Chapter 1 Light & Measurement figures (shared by the Korean and English pages) */
"use strict";
const $ = id => document.getElementById(id);

/* 물리 상수와 단위 표시
   Physical constants and unit formatting */
const PL_H = 6.62607015e-34, PL_C = 2.99792458e8, PL_Q = 1.602176634e-19;
const photonJ = nm => PL_H * PL_C / (nm * 1e-9);
const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const SUP = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
function sci(v, d = 2) {
  if (v === 0) return "0";
  const e = Math.floor(Math.log10(Math.abs(v)));
  /* 0.01–999는 그대로, 1000부터는 ×10ⁿ (toPrecision이 "4.08e+3"을 내지 않게) / 0.01–999 as is, from 1000 on ×10ⁿ (so toPrecision never prints "4.08e+3") */
  if (e >= -2 && e <= 2) { const s = v.toPrecision(d + 1); return s.includes(".") && !s.includes("e") ? s.replace(/\.?0+$/, "") : s; }
  const m = v / Math.pow(10, e);
  return m.toFixed(d) + "×10" + String(e).split("").map(ch => SUP[ch]).join("");
}
function scaled(v, units) {
  if (v === 0) return "0";
  for (const [k, n] of units) if (Math.abs(v) >= k * 0.9995) { const x = v / k; return (x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2)) + " " + n; }
  const [k, n] = units[units.length - 1];
  return sci(v / k) + " " + n;
}
const fmtP = w => scaled(w, [[1, "W"], [1e-3, "mW"], [1e-6, "µW"], [1e-9, "nW"], [1e-12, "pW"], [1e-15, "fW"], [1e-18, "aW"]]);
const fmtT = s => scaled(s, [[1, "s"], [1e-3, "ms"], [1e-6, "µs"], [1e-9, "ns"], [1e-12, "ps"], [1e-15, "fs"]]);
const fmtL = m => scaled(m, [[1e3, "km"], [1, "m"], [1e-2, "cm"], [1e-3, "mm"], [1e-6, "µm"], [1e-9, "nm"], [1e-12, "pm"]]);
const fmtF = hz => scaled(hz, [[1e9, "GHz"], [1e6, "MHz"], [1e3, "kHz"], [1, "Hz"]]);

/* wavelength → 화면 색 (보이는 빛은 근사 색, IR은 어두운 빨강, UV는 보라)
   Wavelength → screen colour (approximate for visible light, dark red for IR, violet for UV) */
function wlColor(nm, a = 1) {
  let r = 0, g = 0, b = 0;
  if (nm < 380) { r = 0.42; g = 0.18; b = 0.63; }
  else if (nm < 440) { r = -(nm - 440) / 60; b = 1; }
  else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
  else if (nm < 510) { g = 1; b = -(nm - 510) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
  else if (nm < 645) { r = 1; g = -(nm - 645) / 65; }
  else if (nm <= 700) { r = 1; }
  else { r = 0.48; g = 0.1; b = 0.1; }
  let k = 1;
  if (nm >= 380 && nm < 420) k = 0.4 + 0.6 * (nm - 380) / 40;
  if (nm > 680 && nm <= 700) k = 0.4 + 0.6 * (700 - nm) / 20;
  const f = v => Math.round(255 * Math.pow(Math.max(0, v * k), 0.8));
  return `rgba(${f(r)},${f(g)},${f(b)},${a})`;
}
const visible = nm => nm >= 400 && nm <= 700;

/* 화면에 보일 때만 움직이는 animation
   Animation that runs only while the figure is on screen */
function animate(f, step, isOn = () => true) {
  let onScreen = false, raf = 0, last = 0;
  const loop = t => {
    const dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t;
    if (isOn()) step(dt);
    paint(f);
    raf = onScreen && !REDUCED ? requestAnimationFrame(loop) : 0;
  };
  const start = () => { if (!raf && onScreen && !REDUCED) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  if ("IntersectionObserver" in window) new IntersectionObserver(es => es.forEach(e => { onScreen = e.isIntersecting; start(); })).observe(f.cv);
  return { kick: start };
}
function setPressed(btn, on) { btn.setAttribute("aria-pressed", on ? "true" : "false"); }
const LOG10 = Math.log10;

/* 그림 글자 도구: 폭에 맞춰 줄이기, 여러 줄, 글의 번호 badge, 바탕 있는 글 (13장 ch13.js와 같은 꼴)
   Figure text helpers: shrink to a width, wrap, badge with the text's item number, label on a background (same form as ch13.js) */
function fitTxt(ctx, s, x, y, maxW, o = {}) {
  let size = o.size || 12;
  ctx.save();
  for (; size > 8; size -= 0.5) { ctx.font = (o.w || "400") + " " + size + "px " + (o.mono ? FM : FS); if (ctx.measureText(s).width <= maxW) break; }
  ctx.restore(); txt(ctx, s, x, y, { ...o, size });
}
function wrapTxt(ctx, s, x, y, maxW, lh, o = {}) {
  ctx.save(); ctx.font = (o.w || "400") + " " + (o.size || 11.5) + "px " + (o.mono ? FM : FS);
  const words = s.split(" "); let cur = "", n = 0;
  words.forEach(wd => { const t = cur ? cur + " " + wd : wd; if (ctx.measureText(t).width > maxW && cur) { txt(ctx, cur, x, y + n * lh, o); n++; cur = wd; } else cur = t; });
  if (cur) { txt(ctx, cur, x, y + n * lh, o); n++; }
  ctx.restore(); return n;
}
/* 글자 폭 (아래첨자는 조금 넓게 잡힌다) / text width (subscripts measured slightly wide) */
function txtW(ctx, s, o = {}) { ctx.save(); ctx.font = (o.w || "400") + " " + (o.size || 11.5) + "px " + (o.mono ? FM : FS); const w = ctx.measureText(String(s).replace(/_/g, "")).width; ctx.restore(); return w; }
/* 파란 원 + 흰 번호 = 위 글의 번호 / blue circle + white number = the item number in the text above */
function badge(ctx, x, y, n, c) { dot(ctx, x, y, 8.5, c.sig); txt(ctx, String(n), x, y + 3.8, { color: "#fff", size: 10.5, w: "700", align: "center" }); }
/* 글 조각을 이어 그린다: 보통 글, ["x", "sub"], ["x", "sup"] (OD_total처럼 두 글자 기호용) / draw text pieces in a row: plain, ["x", "sub"], ["x", "sup"] (for two-letter symbols such as OD_total) */
function runTxt(ctx, parts, x, y, o = {}) {
  const size = o.size || 11.5, items = parts.map(p => (typeof p === "string" ? [p, ""] : p));
  const wOf = ([t, k]) => txtW(ctx, t, { ...o, size: k ? size * 0.72 : size }), tot = items.reduce((s, it) => s + wOf(it), 0);
  let cx = o.align === "center" ? x - tot / 2 : o.align === "right" ? x - tot : x;
  items.forEach(it => { const [t, k] = it; txt(ctx, t, cx, y + (k === "sub" ? size * 0.28 : k === "sup" ? -size * 0.38 : 0), { ...o, align: "left", size: k ? size * 0.72 : size }); cx += wOf(it); });
  return tot;
}
/* 그림 위에서도 읽히게 바탕을 깐 글 / a label on a background so it stays readable over the drawing */
function bgTxt(ctx, s, x, y, o, bg) {
  const w = txtW(ctx, s, o), al = o.align || "left", x0 = al === "center" ? x - w / 2 : al === "right" ? x - w : x, sz = o.size || 11.5;
  ctx.save(); ctx.fillStyle = bg; ctx.globalAlpha = 0.85; ctx.fillRect(x0 - 3, y - sz, w + 6, sz + 5); ctx.restore();
  txt(ctx, s, x, y, o);
  return w;
}

/* ───────────── 1절: photon 사다리와 photon 흐름 / §1 photon ladder and stream ─────────────
   번호 badge = 글의 1–5: ① 1 mW의 photon 수, ② OD로 내려가는 화살, ③ 평균 간격 Δz, ④ 3 cm interferometer, ⑤ detector 띠
   Badges = text items 1–5: ① photons in 1 mW, ② the OD arrow down, ③ mean spacing Δz, ④ the 3 cm interferometer, ⑤ detector bands */
(function () {
  const S = { od: 8, lam: 532, play: true, xs: [], gap: 0, Lw: 30, run: 0 };
  const IFM = 0.03;   /* interferometer 길이 3 cm (3장과 같다) / interferometer length 3 cm (same as chapter 3) */
  const rng = makeRng(2026);
  const rate0 = () => 1e-3 / photonJ(S.lam);
  const rate = () => rate0() * Math.pow(10, -S.od);
  const expGap = dz => -dz * Math.log(1 - rng.u());
  /* 작은 수: 0.0027처럼 (0.0001 아래는 10의 지수) / small numbers like 0.0027 (powers of ten below 0.0001) */
  const small = v => (v >= 1e-4 && v < 1000 ? +v.toPrecision(2) + "" : sci(v));
  // 창 길이: 평균 간격의 약 12배를 보기 좋은 숫자로
  // Window length: about 12 mean spacings, rounded to a nice number
  function niceLen(x) { const e = Math.floor(LOG10(x)), m = x / Math.pow(10, e); return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * Math.pow(10, e); }
  function reset() {
    const dz = PL_C / rate();
    S.Lw = niceLen(dz * 12); S.xs = [];
    let x = expGap(dz); while (x < S.Lw) { S.xs.push(x); x += expGap(dz); }
    S.gap = expGap(dz); S.run = 0;
  }
  function step(dt) {
    if (!S.play) return;
    const dz = PL_C / rate();
    const v = S.Lw / 5; // 화면을 5초에 지난다 / crosses the window in 5 s
    S.xs = S.xs.map(x => x + v * dt).filter(x => x < S.Lw);
    S.run += v * dt;
    while (S.run >= S.gap) { S.run -= S.gap; S.xs.push(S.run); S.gap = expGap(dz); }
  }
  const zones = () => [
    { a: 10, b: 16.5, c: "sigwash", t: tr("power meter · photodiode (≳ nW)", "power meter · photodiode (≳ nW)") },
    { a: LOG10(3e6), b: 10, c: "fa", t: tr("SPD 금지 (> 3×10⁶/s)", "no SPD (> 3×10⁶/s)") },
    { a: 6, b: LOG10(3e6), c: "miss", t: tr("SPD 한계 근처", "near the SPD limit") },
    { a: 3, b: 6, c: "okwash", t: tr("SPD로 하나씩 센다", "SPD counts one by one") },
    { a: 0, b: 3, c: "wash", t: tr("배경 (laser 막음)", "background (laser blocked)") }
  ];
  const f = fig("cv1", w => (w >= 640 ? 350 : 520), (ctx, w, h, c) => {
    const wide = w >= 640, N0 = rate0(), N = rate(), dz = PL_C / N;
    const L = wide ? { x: 0, y: 0, w: w * 0.42, h } : { x: 0, y: 0, w, h: 290 };
    const R = wide ? { x: w * 0.42 + 16, y: 0, w: w * 0.58 - 16, h } : { x: 0, y: 302, w, h: h - 302 };
    // 사다리 / ladder
    badge(ctx, L.x + 9, L.y + 11, 5, c);
    fitTxt(ctx, tr("photon/s 사다리 (log): 색 띠 = 쓰는 detector", "photons/s ladder (log): band = detector to use"), L.x + 22, L.y + 15, L.w - 24, { color: c.ink, w: "600", size: 12.5 });
    const box = { l: L.x + 46, t: L.y + 32, w: L.w - 52, h: L.h - 44 };
    const { Y } = axes(ctx, c, box, [0, 1], [0, 16.5], { yt: [0, 3, 6, 9, 12, 15].map(v => [v, "10" + String(v).split("").map(ch => SUP[ch]).join("")]), grid: false });
    zones().forEach(z => {
      ctx.save(); ctx.globalAlpha = z.c.endsWith("wash") ? 1 : 0.18; ctx.fillStyle = c[z.c]; ctx.fillRect(box.l + 1, Y(z.b), box.w - 1, Y(z.a) - Y(z.b)); ctx.restore();
      if (Y(z.a) - Y(z.b) > 13) txt(ctx, z.t, box.l + 6, (Y(z.a) + Y(z.b)) / 2 + 4, { color: c.ink, size: wide ? 10.5 : 11 });
    });
    const xa = box.l + box.w - 14, y0 = Y(LOG10(N0)), yN = Y(Math.min(16.4, Math.max(0, LOG10(N))));
    // 지금 세기의 선을 먼저 (① 글이 그 위에 오도록) / the present-level line first (so the ① label sits on top)
    line(ctx, [[box.l, yN], [box.l + box.w, yN]], wlColor(S.lam), 3);
    // ① 1 mW에서 출발 / ① start at 1 mW
    const lab0 = "1 mW = " + sci(N0) + "/s";
    dot(ctx, xa, y0, 4.5, c.ink);
    const w0 = bgTxt(ctx, lab0, xa - 9, y0 + (S.od >= 1 ? 4 : 18), { color: c.ink, w: "700", size: 11, align: "right" }, c.bg);
    badge(ctx, xa - 9 - w0 - 13, y0 + (S.od >= 1 ? 0 : 14), 1, c);
    // ② OD 화살과 지금 / ② the OD arrow and the present rate
    dot(ctx, xa, yN, 5, wlColor(S.lam), c.ink);
    if (S.od >= 1) {
      arrow(ctx, xa, y0 + 6, xa, yN - 6, c.ink, 1.6);
      const labOD = "OD " + S.od + " = ÷" + (S.od % 1 ? sci(Math.pow(10, S.od), 1) : "10" + String(S.od).split("").map(ch => SUP[ch]).join(""));
      const ym = (y0 + yN) / 2 + 4, wO = bgTxt(ctx, labOD, xa - 8, ym, { color: c.ink, w: "700", size: 11, align: "right" }, c.bg);
      badge(ctx, xa - 8 - wO - 13, ym - 4, 2, c);
      bgTxt(ctx, tr("지금 ", "now ") + sci(N) + "/s", xa - 9, yN - 6, { color: c.ink, w: "700", size: 11, align: "right" }, c.bg);
    }
    // 흐름 / stream
    txt(ctx, tr("같은 빛 한 토막 (slow motion): 점 하나 = photon 하나", "A stretch of the same beam (slow motion): one dot = one photon"), R.x + 8, R.y + 15, { color: c.ink, w: "600", size: 12.5 });
    txt(ctx, tr("빛은 이 길이를 ", "Light crosses this in ") + fmtT(S.Lw / PL_C) + tr("에 지난다", ""), R.x + R.w - 8, R.y + 33, { color: c.muted, align: "right", size: 10.8 });
    const sb = { l: R.x + 8, t: R.y + 40, w: R.w - 16, h: R.h - (wide ? 118 : 104) };
    const mid = sb.t + sb.h / 2, X = x => sb.l + x / S.Lw * sb.w;
    ctx.save(); ctx.fillStyle = c.wash; ctx.fillRect(sb.l, sb.t, sb.w, sb.h); ctx.restore();
    // ④ 3 cm interferometer (보라) / ④ the 3 cm interferometer (violet)
    const wI = Math.max(3, Math.min(IFM / S.Lw * sb.w, sb.w - 4)), full = IFM / S.Lw * sb.w > sb.w - 4;
    ctx.save(); ctx.fillStyle = c.vio; ctx.globalAlpha = 0.12; ctx.fillRect(sb.l + 2, sb.t + 6, wI, sb.h - 12); ctx.globalAlpha = 1; ctx.strokeStyle = c.vio; ctx.lineWidth = 1.5; ctx.strokeRect(sb.l + 2, sb.t + 6, wI, sb.h - 12); ctx.restore();
    line(ctx, [[sb.l, mid], [sb.l + sb.w, mid]], c.line, 1, [4, 4]);
    S.xs.forEach(x => {
      const px = X(x);
      if (!visible(S.lam)) { dot(ctx, px, mid, 6, null, wlColor(S.lam)); ctx.save(); ctx.setLineDash([2, 2]); dot(ctx, px, mid, 9, null, wlColor(S.lam)); ctx.restore(); }
      else { const g = ctx.createRadialGradient(px, mid, 0, px, mid, 11); g.addColorStop(0, wlColor(S.lam, 1)); g.addColorStop(1, wlColor(S.lam, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, mid, 11, 0, 7); ctx.fill(); dot(ctx, px, mid, 3.5, wlColor(S.lam)); }
    });
    const nI = IFM / dz, labI = tr("interferometer 3 cm: 평균 ", "3 cm interferometer: on average ") + small(nI) + tr("개", " photons") + (full ? tr(" (이 창보다 길다)", " (longer than this window)") : "");
    const xI = full ? sb.l + 26 : sb.l + wI + 22;
    badge(ctx, xI - 12, sb.t + sb.h - 14, 4, c);
    bgTxt(ctx, labI, xI, sb.t + sb.h - 10, { color: c.vio, size: 10.8, w: "600" }, c.wash);
    // 자 / ruler
    const ry = sb.t + sb.h + 16; line(ctx, [[sb.l, ry], [sb.l + sb.w, ry]], c.muted, 1.2);
    for (let i = 0; i <= 5; i++) { const x = sb.l + i / 5 * sb.w; line(ctx, [[x, ry - 4], [x, ry + 4]], c.muted, 1.2); txt(ctx, fmtL(S.Lw * i / 5), x, ry + 16, { color: c.muted, align: i === 0 ? "left" : i === 5 ? "right" : "center", mono: true, size: 10.5 }); }
    // ③ 평균 간격 막대 (자와 같은 축척) / ③ mean-spacing bar (same scale as the ruler)
    const yb = ry + 38, wD = dz / S.Lw * sb.w;
    line(ctx, [[sb.l + 20, yb], [sb.l + 20 + wD, yb]], c.ink, 2.4);
    line(ctx, [[sb.l + 20, yb - 5], [sb.l + 20, yb + 5]], c.ink, 1.6); line(ctx, [[sb.l + 20 + wD, yb - 5], [sb.l + 20 + wD, yb + 5]], c.ink, 1.6);
    badge(ctx, sb.l + 8, yb, 3, c);
    fitTxt(ctx, tr("평균 간격 Δz = ", "mean spacing Δz = ") + fmtL(dz) + " (Δt = " + fmtT(1 / N) + ")", sb.l + 28 + wD, yb + 4, sb.w - 30 - wD, { color: c.ink, size: 11.5, w: "600" });
  });
  const an = animate(f, step, () => S.play);
  function upd() {
    const N = rate(), P = 1e-3 * Math.pow(10, -S.od), dz = PL_C / N;
    let st;
    if (N > 1e10) st = tr("→ power meter나 photodiode로 측정한다", "→ measure with a power meter or photodiode");
    else if (N > 3e6) st = tr("→ SPD 금지: classical detector에는 너무 약하고 SPD에는 너무 많다 (3×10⁶/s 넘음)", "→ no SPD: too weak for classical detectors, too much for the SPD (above 3×10⁶/s)");
    else if (N > 1e6) st = tr("→ SPD 한계 근처: 더 줄이는 것이 안전", "→ near the SPD limit: dim further to be safe");
    else if (N > 1e3) st = tr("→ SPD로 photon을 하나씩 센다", "→ the SPD counts photons one by one");
    else st = tr("→ 배경 (dark count, 새는 빛)과 비슷하다", "→ comparable to the background (dark counts, stray light)");
    $("r1").textContent = `OD ${S.od} → T = ${sci(Math.pow(10, -S.od))} → P = ${fmtP(P)} (${tr("1 mW에서 시작", "starting from 1 mW")})\n` +
      `Ṅ = ${sci(N)} /s · Δt = ${fmtT(1 / N)} · Δz = ${fmtL(dz)}\n` +
      `${tr("3 cm interferometer 안의 평균 photon 수", "mean photons inside the 3 cm interferometer")} ${small(IFM / dz)}\n${st}`;
    reset(); paint(f); an.kick();
  }
  bindRange("i1od", "o1od", v => v.toFixed(1), v => { S.od = v; upd(); });
  bindSeg("g1lam", v => { S.lam = +v; upd(); });
  $("b1play").addEventListener("click", e => { S.play = !S.play; setPressed(e.currentTarget, !S.play); e.currentTarget.textContent = S.play ? tr("멈춤", "Pause") : tr("재생", "Play"); an.kick(); });
  S.od = +$("i1od").value; upd();
})();

/* ───────────── 2절: laser cavity와 L–I 곡선 / §2 laser cavity and L–I curve ─────────────
   번호 badge = 글의 1–5: ① gain medium, ② pump (전류 I), ③ 거울 두 장, ④ stimulated / spontaneous emission, ⑤ threshold
   Badges = text items 1–5: ① gain medium, ② pump (current I), ③ the two mirrors, ④ stimulated / spontaneous emission, ⑤ threshold */
(function () {
  // 예시 model: threshold 30 mA, slope 1 mW/mA, threshold 아래 자발 방출 0.0015 mW/mA
  // Illustrative model: threshold 30 mA, slope 1 mW/mA, spontaneous emission 0.0015 mW/mA below threshold
  const ITH = 30, SLOPE = 1.0, SP = 0.0015, LAM = 405;
  const S = { I: 20, ph: [], sp: [], atoms: [], t: 0 };
  const rng = makeRng(7);
  const P = I => SP * Math.min(I, ITH) + Math.max(0, I - ITH) * SLOPE;
  for (let i = 0; i < 26; i++) S.atoms.push({ x: 0.08 + 0.84 * rng.u(), y: 0.12 + 0.76 * rng.u(), ex: rng.u() < 0.3 });
  function step(dt) {
    S.t += dt;
    const pump = S.I / 60, above = S.I > ITH;
    S.atoms.forEach(a => { if (!a.ex && rng.u() < pump * dt * 3) a.ex = true; if (a.ex && rng.u() < dt * (above ? 2.5 : 0.6)) { a.ex = false; if (!above || rng.u() < 0.15) S.sp.push({ x: a.x, y: a.y, a: rng.u() * 6.283, life: 0 }); } });
    S.sp = S.sp.map(s => ({ ...s, life: s.life + dt })).filter(s => s.life < 0.9);
    const want = above ? Math.round(4 + 46 * Math.min(1, P(S.I) / 30)) : 0;
    while (S.ph.length < want) S.ph.push({ x: rng.u(), y: 0.25 + 0.5 * rng.u(), d: rng.u() < 0.5 ? 1 : -1 });
    if (S.ph.length > want) S.ph.length = want;
    S.ph.forEach(p => { p.x += p.d * dt * 0.9; if (p.x > 1) { p.x = 2 - p.x; p.d = -1; } if (p.x < 0) { p.x = -p.x; p.d = 1; } });
  }
  /* 물결 photon 하나 (stimulated) / one wavy photon (stimulated) */
  const wave = (ctx, x, y, d, col) => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k <= 14; k++) { const xx = x - d * k, yy = y + 3 * Math.sin(k * 0.9 + S.t * 18); k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); ctx.restore(); };
  const f = fig("cv2", w => (w >= 640 ? 340 : 530), (ctx, w, h, c) => {
    const wide = w >= 640;
    const A = wide ? { x: 0, y: 0, w: w * 0.5 - 8, h } : { x: 0, y: 0, w, h: 270 };
    const B = wide ? { x: w * 0.5 + 8, y: 0, w: w * 0.5 - 8, h } : { x: 0, y: 282, w, h: h - 282 };
    const pw = P(S.I), above = S.I > ITH, col = wlColor(LAM);
    // cavity
    const cx = A.x + 26, cw = A.w - 96, cy = A.y + 52, ch = A.h - 146;
    txt(ctx, tr("laser 속 (cavity)", "Inside the laser (cavity)"), A.x + 4, A.y + 15, { color: c.ink, w: "600", size: 12.5 });
    badge(ctx, cx + 9, cy - 14, 1, c);
    txt(ctx, "gain medium", cx + 22, cy - 10, { color: c.ink, size: 11, w: "600" });
    // ② pump: 전류가 위에서 들어간다 / ② pump: the current enters from the top
    const px = cx + cw * 0.72;
    arrow(ctx, px, cy - 22, px, cy + 6, c.sig, 2);
    bgTxt(ctx, tr("pump: 전류 I = ", "pump: current I = ") + S.I + " mA", px + 8, cy - 10, { color: c.sig, size: 11, w: "700" }, c.bg);
    badge(ctx, px - 13, cy - 16, 2, c);
    ctx.save(); ctx.fillStyle = c.wash; ctx.fillRect(cx, cy, cw, ch); ctx.restore();
    // ③ 거울 둘 / ③ the two mirrors
    ctx.save(); ctx.fillStyle = c.muted; ctx.fillRect(cx - 10, cy - 6, 8, ch + 12); ctx.globalAlpha = 0.55; ctx.fillRect(cx + cw + 2, cy - 6, 8, ch + 12); ctx.restore();
    badge(ctx, cx - 6, cy + ch + 20, 3, c);
    txt(ctx, tr("HR 거울", "HR mirror"), cx + 7, cy + ch + 24, { color: c.muted, size: 10.5 });
    txt(ctx, tr("OC 거울 (일부 투과)", "OC mirror (lets part out)"), cx + cw + 10, cy + ch + 24, { color: c.muted, size: 10.5, align: "right" });
    // 원자와 photon / atoms and photons
    S.atoms.forEach(a => { const x = cx + a.x * cw, y = cy + a.y * ch; dot(ctx, x, y, 4.2, a.ex ? c.ink : null, a.ex ? null : c.muted); });
    S.sp.forEach(s => { const r = 6 + s.life * 40, x = cx + s.x * cw + Math.cos(s.a) * r, y = cy + s.y * ch + Math.sin(s.a) * r; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - s.life / 0.9); dot(ctx, x, y, 2.6, col); ctx.restore(); });
    S.ph.forEach(p => wave(ctx, cx + p.x * cw, cy + p.y * ch, p.d, col));
    if (above) { const g = ctx.createLinearGradient(cx + cw + 10, 0, A.x + A.w, 0); g.addColorStop(0, wlColor(LAM, Math.min(1, 0.25 + pw / 25))); g.addColorStop(1, wlColor(LAM, 0.15)); ctx.fillStyle = g; ctx.fillRect(cx + cw + 10, cy + ch / 2 - 6, A.x + A.w - cx - cw - 10, 12); txt(ctx, "beam", A.x + A.w - 4, cy + ch / 2 - 12, { color: c.ink, size: 10.5, align: "right", w: "600" }); }
    // 범례 / legend
    let lx = A.x + 4, ly = cy + ch + 46;
    const items = [["ex", tr("excited atom", "excited atom")], ["gr", tr("ground state atom", "ground-state atom")], ["sp", "spontaneous photon"], ["st", "stimulated photon"]];
    items.forEach(([k, s]) => {
      const iw = 18 + txtW(ctx, s, { size: 10.5 }) + 14;
      if (lx + iw > A.x + A.w) { lx = A.x + 4; ly += 16; }
      if (k === "ex") dot(ctx, lx + 5, ly - 4, 4.2, c.ink); else if (k === "gr") dot(ctx, lx + 5, ly - 4, 4.2, null, c.muted); else if (k === "sp") dot(ctx, lx + 5, ly - 4, 2.6, col); else { ctx.save(); ctx.translate(-4, 0); wave(ctx, lx + 18, ly - 4, 1, col); ctx.restore(); }
      txt(ctx, s, lx + 18, ly, { color: c.muted, size: 10.5 }); lx += iw;
    });
    // ④ 지금 나오는 빛 / ④ the light coming out now
    badge(ctx, A.x + 10, A.y + A.h - 12, 4, c);
    fitTxt(ctx, above ? tr("stimulated emission → 한 방향, 한 색의 beam", "Stimulated emission → one direction, one colour") : tr("spontaneous emission → 사방으로 조금 (LED처럼)", "Spontaneous emission → a little, in all directions (like an LED)"), A.x + 23, A.y + A.h - 8, A.w - 26, { color: above ? c.ok : c.muted, w: "600", size: 11.3 });
    // L–I
    const box = { l: B.x + 44, t: B.y + 34, w: B.w - 60, h: B.h - 78 };
    const { X, Y } = axes(ctx, c, box, [0, 60], [0, 30], { xt: [0, 10, 20, 30, 40, 50, 60], yt: [0, 10, 20, 30], xlabel: tr("전류 I (mA)", "current I (mA)"), ylabel: tr("출력 P_out (mW)", "output P_out (mW)") });
    txt(ctx, tr("L–I 곡선 (예시 model)", "L–I curve (illustrative model)"), box.l + box.w, B.y + 14, { color: c.ink, align: "right", w: "600", size: 12.5 });
    // 예제 50 mA → 20 mW (점선) / example 50 mA → 20 mW (dotted)
    line(ctx, [[X(50), Y(0)], [X(50), Y(20)], [X(0), Y(20)]], c.muted, 1, [2, 3]);
    txt(ctx, tr("예제: 50 mA → 20 mW", "example: 50 mA → 20 mW"), X(0) + 6, Y(20) - 6, { color: c.muted, size: 10.5 });
    const pts = []; for (let i = 0; i <= 120; i++) { const I = i / 2; pts.push([X(I), Y(P(I))]); }
    line(ctx, pts, c.miss, 2.4);
    line(ctx, [[X(ITH), Y(0)], [X(ITH), Y(30)]], c.fa, 1, [4, 4]);
    badge(ctx, X(ITH) - 12, Y(27.5), 5, c);
    txt(ctx, "I_th = 30 mA", X(ITH) + 4, Y(27.5) + 4, { color: c.fa, size: 11, w: "700" });
    txt(ctx, "gain = loss", X(ITH) + 4, Y(27.5) + 18, { color: c.fa, size: 10.5 });
    txt(ctx, tr("기울기 η_s = 1 mW/mA", "slope η_s = 1 mW/mA"), X(43) + 6, Y(13) + 4, { color: c.vio, size: 11, w: "700" });
    txt(ctx, tr("spontaneous만 (≈ 0)", "spontaneous only (≈ 0)"), X(1), Y(0) - 8, { color: c.muted, size: 10.5 });
    dot(ctx, X(S.I), Y(Math.min(30, pw)), 6, c.miss, c.ink);
  });
  const an = animate(f, step);
  function upd() {
    const pw = P(S.I);
    $("r2").textContent = `I = ${S.I.toFixed(0)} mA → P_out = ${pw < 0.1 ? pw.toFixed(3) : pw.toFixed(1)} mW\n` +
      (S.I > ITH ? tr(`threshold 위: P_out = η_s (I − I_th) = 1 mW/mA × (${S.I} − 30) mA. 전류 1 mA마다 ${SLOPE} mW씩 늘어난다`, `Above threshold: P_out = η_s (I − I_th) = 1 mW/mA × (${S.I} − 30) mA. Each extra mA adds ${SLOPE} mW`)
        : tr("threshold 아래: 빛이 아주 조금 (spontaneous emission만, 사방으로)", "Below threshold: very little light (spontaneous emission only, in all directions)"));
    paint(f); an.kick();
  }
  bindRange("i2I", "o2I", v => v.toFixed(0) + " mA", v => { S.I = v; upd(); });
  S.I = +$("i2I").value; upd();
})();

/* ───────────── 2절: DPSS laser 안의 빛 / §2 light inside a DPSS laser ─────────────
   Nd:YVO₄와 KTP를 감싼 1064 nm cavity를 그리고, meter 값을 그림 안에 쓴다
   Draws the 1064 nm cavity around Nd:YVO₄ and KTP and writes the meter reading inside the figure */
(function () {
  const S = { ir: true, bp: false, ph: [], t: 0 };
  const rng = makeRng(11);
  const GREEN = 1.0, LEAK = 1.6, TBP = 0.97;
  const stages = () => [
    { nm: 808, t: tr("pump laser diode", "pump laser diode"), s: "808 nm" },
    { nm: 1064, t: "Nd:YVO₄", s: "808 → 1064 nm" },
    { nm: 532, t: "KTP", s: tr("1064 → 532 nm (2배)", "1064 → 532 nm (doubling)") },
    { nm: 0, t: tr("IR filter", "IR filter"), s: tr("IR 막기", "blocks IR") }
  ];
  const reading = () => (S.bp ? GREEN * TBP : GREEN + (S.ir ? 0 : LEAK));
  /* 처음부터 길 전체에 photon을 깔아 둔다 (움직이기 전 한 장만 봐도 808 → 1064 → 532가 보이게) / seed photons along the whole path (so one still frame already shows 808 → 1064 → 532) */
  for (let i = 0; i < 80; i++) S.ph.push({ x: rng.u(), y: 0.5 + (rng.u() - 0.5) * 0.4, k: rng.u() });
  function step(dt) {
    S.t += dt;
    if (rng.u() < dt * 18) S.ph.push({ x: 0, y: 0.5 + (rng.u() - 0.5) * 0.4, k: rng.u() });
    S.ph.forEach(p => { p.x += dt * 0.22; });
    S.ph = S.ph.filter(p => p.x < 1.02);
  }
  // 위치 x(0–1)에서 photon의 wavelength: pump → crystal → KTP → filter → (532 filter)
  // Wavelength of a photon at position x (0–1): pump → crystal → KTP → filter → (532 filter)
  function nmAt(p) {
    let nm;
    if (p.x < 0.27) nm = 808;
    else if (p.x < 0.45) nm = p.k < 0.15 ? 808 : 1064;
    else nm = p.k < 0.15 ? 808 : p.k < 0.55 ? 1064 : 532;
    if (S.ir && p.x >= 0.63 && nm !== 532) return null;
    if (S.bp && p.x >= 0.86 && nm !== 532) return null;
    return nm;
  }
  const f = fig("cv3", w => (w >= 640 ? 240 : 300), (ctx, w, h, c) => {
    const l = 10, r = w - 10, mid = 92, W = r - l;
    const narrow = w < 640, xs = narrow ? [0.12, 0.34, 0.52, 0.72] : [0.13, 0.36, 0.54, 0.7], bw = narrow ? 46 : Math.max(54, W * 0.11), XP = v => l + v * (W - 70);
    line(ctx, [[l, mid], [r - 70, mid]], c.line, 1, [3, 4]);
    S.ph.forEach(p => {
      const nm = nmAt(p); if (!nm) return;
      const x = XP(p.x), y = mid + (p.y - 0.5) * 50;
      if (nm === 532) dot(ctx, x, y, 3.6, wlColor(532)); else { ctx.save(); ctx.setLineDash([2, 2]); dot(ctx, x, y, 3.8, null, nm === 808 ? "#b84a3a" : "#7a2020"); ctx.restore(); }
    });
    stages().forEach((s, i) => {
      if (i === 3 && !S.ir) return;
      const x = XP(xs[i]) - bw / 2;
      ctx.save(); ctx.fillStyle = c.bg; ctx.strokeStyle = i === 3 ? c.fa : c.muted; ctx.lineWidth = 1.3; ctx.globalAlpha = 0.92; ctx.fillRect(x, mid - 30, bw, 60); ctx.globalAlpha = 1; ctx.strokeRect(x, mid - 30, bw, 60); ctx.restore();
      fitTxt(ctx, s.t, x + bw / 2, mid - 4, bw - 6, { color: c.ink, w: "600", size: 11, align: "center" });
      /* 좁은 화면에서는 설명을 두 줄로 엇갈려 겹치지 않게 / on narrow screens stagger the captions on two rows so they do not collide */
      fitTxt(ctx, s.s, x + bw / 2, mid + 50 + (narrow && i % 2 ? 14 : 0), narrow ? 96 : Math.max(bw, W * 0.17), { color: c.muted, size: 10.3, align: "center" });
    });
    // 1064 nm cavity: Nd:YVO₄ 왼쪽과 KTP 오른쪽의 거울 / 1064 nm cavity: mirrors left of Nd:YVO₄ and right of KTP
    const m0 = XP(xs[1]) - bw / 2 - 7, m1 = XP(xs[2]) + bw / 2 + 7;
    [m0, m1].forEach(x => line(ctx, [[x, mid - 34], [x, mid + 34]], c.sig, 3));
    line(ctx, [[m0, mid - 42], [m0, mid - 48], [m1, mid - 48], [m1, mid - 42]], c.sig, 1.2);
    txt(ctx, tr("1064 nm cavity (거울 둘): KTP는 1064 nm가 가장 센 안쪽에", "1064 nm cavity (two mirrors): KTP sits inside, where 1064 nm is strongest"), (m0 + m1) / 2, mid - 54, { color: c.sig, size: 10.5, align: "center", w: "600" });
    if (!S.ir) txt(ctx, tr("IR filter 없음!", "No IR filter!"), XP(xs[3]), mid - 38, { color: c.fa, w: "700", size: 11.5, align: "center" });
    // 측정: 532 nm filter (있을 때만 색), power meter와 그 값 / measurement: 532 nm filter (coloured only when in), power meter and its reading
    const mx = r - 62, bx = XP(0.9);
    if (S.bp) { ctx.save(); ctx.fillStyle = wlColor(532, 0.35); ctx.fillRect(bx - 4, mid - 24, 8, 48); ctx.restore(); }
    else { ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = c.line; ctx.strokeRect(bx - 4, mid - 24, 8, 48); ctx.restore(); }
    txt(ctx, tr("532 nm filter", "532 nm filter"), bx, mid + 38, { color: S.bp ? c.ok : c.muted, size: 10, align: "center", w: S.bp ? "700" : "400" });
    ctx.save(); ctx.fillStyle = c.fa; ctx.globalAlpha = 0.85; ctx.fillRect(mx, mid - 26, 52, 52); ctx.restore();
    txt(ctx, "power", mx + 26, mid - 6, { color: "#fff", w: "700", size: 10.5, align: "center" }); txt(ctx, "meter", mx + 26, mid + 8, { color: "#fff", w: "700", size: 10.5, align: "center" });
    txt(ctx, reading().toFixed(3) + " mW", mx + 26, mid + 46, { color: c.ink, w: "700", size: 12, align: "center", mono: true });
    // 범례 / legend
    const ly = h - 14; let x = l;
    [[532, tr("532 nm 초록 (보임)", "532 nm green (visible)")], [1064, tr("1064 nm IR (안 보임)", "1064 nm IR (invisible)")], [808, tr("808 nm IR (안 보임)", "808 nm IR (invisible)")]].forEach(([nm, s]) => {
      if (nm === 532) dot(ctx, x + 5, ly - 4, 4, wlColor(532)); else { ctx.save(); ctx.setLineDash([2, 2]); dot(ctx, x + 5, ly - 4, 4.2, null, nm === 808 ? "#b84a3a" : "#7a2020"); ctx.restore(); }
      txt(ctx, s, x + 14, ly, { color: c.muted, size: 10.8 }); x += Math.min(190, (w - 20) / 3);
    });
  });
  const an = animate(f, step);
  function upd() {
    const noBp = GREEN + (S.ir ? 0 : LEAK), withBp = GREEN * TBP, ch = (noBp - withBp) / noBp * 100;
    $("r3").textContent = `${tr("meter 값", "meter reads")} ${reading().toFixed(3)} mW  (532 nm filter ${S.bp ? tr("있음", "in") : tr("없음", "out")}, IR filter ${S.ir ? tr("있음", "in") : tr("없음", "out")})\n` +
      `${tr("filter를 넣으면 meter 값이", "Adding the 532 nm filter changes the reading by")} ${ch.toFixed(0)} %${tr(" 바뀐다", "")} → ` +
      (ch < 5 ? tr("5% 미만: 순수한 532 nm. 써도 된다", "under 5%: pure 532 nm. OK to use") : tr("5% 넘음: 안 보이는 IR이 섞였다. 이 laser는 쓰지 않는다", "over 5%: invisible IR is mixed in. Do not use this laser")) +
      `\n${tr("(예시 값: 초록 1.0 mW, 새는 IR 1.6 mW, filter 투과 97%. meter가 모든 wavelength를 같게 측정한다고 단순화)", "(Example values: green 1.0 mW, leaking IR 1.6 mW, filter transmission 97%. Simplified: the meter reads all wavelengths equally)")}`;
    paint(f); an.kick();
  }
  $("b3ir").addEventListener("click", e => { S.ir = !S.ir; setPressed(e.currentTarget, !S.ir); upd(); });
  $("b3bp").addEventListener("click", e => { S.bp = !S.bp; setPressed(e.currentTarget, S.bp); upd(); });
  upd();
})();

/* ───────────── 3절: photon 하나의 에너지와 photon 수 / §3 energy of one photon and photon rate ─────────────
   초록 곡선 E(λ) (왼쪽 축)와 주황 직선 Ṅ(λ) = Pλ/(hc) (오른쪽 축). 번호 badge = 글의 1–3
   Green curve E(λ) (left axis) and orange line Ṅ(λ) = Pλ/(hc) (right axis). Badges = text items 1–3 */
(function () {
  const S = { lam: 532, lp: -3 };
  const MARK = [405, 532, 650, 810, 1064, 1550];
  const f = fig("cv5", w => (w >= 640 ? 300 : 330), (ctx, w, h, c) => {
    const l = 46, r = w - 58, X = nm => l + (nm - 350) / (1600 - 350) * (r - l);
    // 띠 / strip
    for (let nm = 350; nm < 1600; nm += 2) { ctx.fillStyle = nm > 700 ? `rgba(110,30,30,${Math.max(0.12, 0.6 - (nm - 700) / 1800)})` : nm < 380 ? "rgba(90,40,140,0.35)" : wlColor(nm); ctx.fillRect(X(nm), 16, X(nm + 2) - X(nm) + 0.6, 18); }
    txt(ctx, tr("보이는 빛", "visible"), X(550), 12, { color: c.muted, size: 10.5, align: "center" });
    txt(ctx, tr("near infrared (안 보임)", "near infrared (invisible)"), X(1100), 12, { color: c.muted, size: 10.5, align: "center" });
    MARK.forEach(nm => { line(ctx, [[X(nm), 34], [X(nm), 40]], c.ink, 1); txt(ctx, String(nm), X(nm), 50, { color: c.muted, size: 9.8, align: "center", mono: true }); });
    line(ctx, [[X(S.lam), 12], [X(S.lam), 38]], c.ink, 2.5);
    // 두 곡선 / the two curves
    const P = Math.pow(10, S.lp), Nl = nm => P / photonJ(nm), Nmax = Nl(1600) * 1.1;
    const e = Math.floor(LOG10(Nmax / 4)), m = Nmax / 4 / Math.pow(10, e), stp = (m <= 1.5 ? 1 : m <= 3 ? 2 : m <= 7 ? 5 : 10) * Math.pow(10, e);
    const box = { l, t: 84, w: r - l, h: h - 124 };
    const { X: XX, Y } = axes(ctx, c, box, [350, 1600], [0, 3.6], { xt: [400, 600, 800, 1000, 1200, 1400, 1600], yt: [0, 1, 2, 3], xlabel: "wavelength λ (nm)" });
    txt(ctx, tr("E (eV)", "E (eV)"), box.l, box.t - 8, { color: c.ok, size: 11.5, w: "700" });
    const YN = v => box.t + box.h - v / Nmax * box.h;
    // 오른쪽 축 (Ṅ) / right axis (Ṅ)
    line(ctx, [[box.l + box.w, box.t], [box.l + box.w, box.t + box.h]], c.miss, 1);
    for (let v = 0; v <= Nmax; v += stp) txt(ctx, v === 0 ? "0" : sci(v, 0), box.l + box.w + 5, YN(v) + 3.5, { color: c.miss, size: 10, mono: true });
    txt(ctx, "Ṅ (/s) @ " + fmtP(P), box.l + box.w + 2, box.t - 8, { color: c.miss, size: 11, w: "700", align: "right" });
    const pe = [], pn = []; for (let nm = 350; nm <= 1600; nm += 5) { pe.push([XX(nm), Y(1239.84 / nm)]); pn.push([XX(nm), YN(Nl(nm))]); }
    line(ctx, pe, c.ok, 2.4); line(ctx, pn, c.miss, 2.4);
    badge(ctx, XX(380), Y(1239.84 / 380) + 16, 1, c);
    badge(ctx, XX(1480), YN(Nl(1480)) - 16, 2, c);
    // 고른 λ: 두 점과 값 / the chosen λ: two dots and their values
    const E = 1239.84 / S.lam, N = Nl(S.lam), right = S.lam < 1250;
    line(ctx, [[XX(S.lam), Y(0)], [XX(S.lam), Math.min(Y(E), YN(N))]], c.muted, 1, [3, 3]);
    dot(ctx, XX(S.lam), Y(E), 6, c.ok, c.ink); dot(ctx, XX(S.lam), YN(N), 6, c.miss, c.ink);
    /* 위에 있는 점의 값은 위로, 아래 점의 값은 아래로 / the upper dot's value goes above, the lower dot's below */
    const eUp = Y(E) <= YN(N), o = { w: "700", size: 12, align: right ? "left" : "right", mono: true }, dx = right ? 10 : -10;
    bgTxt(ctx, "E = " + E.toFixed(2) + " eV", XX(S.lam) + dx, Y(E) + (eUp ? -8 : 18), { ...o, color: c.ok }, c.bg);
    bgTxt(ctx, "Ṅ = " + sci(N) + " /s", XX(S.lam) + dx, YN(N) + (eUp ? 18 : -8), { ...o, color: c.miss }, c.bg);
    badge(ctx, XX(S.lam), Y(0) - 12, 3, c);
    if (Math.abs(S.lam - 810) < 6) txt(ctx, tr("1.53 eV ≈ AlGaAs band gap (2절 사진)", "1.53 eV ≈ AlGaAs band gap (§2 photo)"), XX(S.lam) + 14, Y(0) - 8, { color: c.muted, size: 10.5 });
  });
  function upd() {
    const E = photonJ(S.lam), P = Math.pow(10, S.lp), N = P / E, N532 = P / photonJ(532);
    $("r5").textContent = `λ = ${S.lam} nm → E = hc/λ = ${sci(E)} J = ${(E / PL_Q).toFixed(3)} eV\n` +
      `P = ${fmtP(P)} → Ṅ = P/E = ${sci(N)} /s\n` +
      `${tr("같은 power에서 photon 수 = 532 nm의 ", "Photon rate at the same power = ")}${(N / N532).toFixed(2)}${tr("배", "× that of 532 nm")}`;
    paint(f);
  }
  bindRange("i5lam", "o5lam", v => v.toFixed(0) + " nm", v => { S.lam = v; upd(); });
  bindRange("i5p", "o5p", v => fmtP(Math.pow(10, v)), v => { S.lp = v; upd(); });
  S.lam = +$("i5lam").value; S.lp = +$("i5p").value; upd();
})();

/* ───────────── 4절: responsivity / §4 responsivity ─────────────
   위 띠 = 빛 → photodiode → meter → 표시 값 (번호 1, 3, 4), 아래 = R(λ) 곡선과 η (번호 2)
   Top strip = light → photodiode → meter → displayed value (badges 1, 3, 4); below = the R(λ) curve and η (badge 2) */
(function () {
  const RS = CH01_DATA.resp;
  const R = nm => { if (nm <= RS[0][0]) return RS[0][1]; for (let i = 1; i < RS.length; i++) if (nm <= RS[i][0]) { const [a, ra] = RS[i - 1], [b, rb] = RS[i]; return ra + (rb - ra) * (nm - a) / (b - a); } return RS[RS.length - 1][1]; };
  const S = { lam: 405, set: 532 };
  const f = fig("cv6", w => (w >= 640 ? 380 : 500), (ctx, w, h, c) => {
    const wide = w >= 640, st = S.set === 0 ? S.lam : S.set, r = R(S.lam), rs = R(st), rd = r / rs * 100, bad = Math.abs(rd - 100) > 5;
    // 위 띠: 상자 넷 (좁은 화면은 2×2) / top strip: four boxes (2×2 on narrow screens)
    const cols = wide ? 4 : 2, gap = wide ? 26 : 24, bwx = (w - (cols - 1) * gap) / cols, by = 22, bh = 50, rg = 20;
    const bpos = i => ({ x: (i % cols) * (bwx + gap), y: by + Math.floor(i / cols) * (bh + rg) }), stripH = wide ? bh : 2 * bh + rg;
    const boxes = [
      { n: 0, t: tr("빛", "light"), v: "P = 1 mW, λ = " + S.lam + " nm", col: c.sig },
      { n: 1, t: "photodiode", v: "I_ph = R·P = " + r.toFixed(3) + " mA", col: c.miss },
      { n: 3, t: tr("meter (설정 ", "meter (set to ") + st + " nm)", v: "÷ R = " + rs.toFixed(3) + " A/W", col: c.vio },
      { n: 4, t: tr("표시 값", "displayed"), v: (r / rs).toFixed(2) + " mW (" + rd.toFixed(0) + "%)", col: bad ? c.fa : c.ink }];
    txt(ctx, tr("power meter 안에서 (1 mW를 넣을 때)", "Inside the power meter (with 1 mW in)"), 0, 12, { color: c.ink, size: 12, w: "600" });
    boxes.forEach((b, i) => {
      const { x, y } = bpos(i);
      ctx.save(); ctx.fillStyle = c.bg; ctx.strokeStyle = i === 3 && bad ? c.fa : c.line; ctx.lineWidth = i === 3 && bad ? 1.8 : 1; ctx.fillRect(x, y, bwx, bh); ctx.strokeRect(x, y, bwx, bh); ctx.restore();
      if (b.n) badge(ctx, x + 10, y + 12, b.n, c);
      fitTxt(ctx, b.t, x + (b.n ? 22 : 8), y + 17, bwx - (b.n ? 26 : 12), { color: c.ink, size: 11, w: "600" });
      fitTxt(ctx, b.v, x + 8, y + 39, bwx - 12, { color: b.col, size: 11.5, w: "700", mono: true });
      if (i === 3) return;
      const q = bpos(i + 1);
      if (q.y === y) arrow(ctx, x + bwx + 3, y + bh / 2, q.x - 3, y + bh / 2, c.muted, 1.4);
      else { const yy = y + bh + rg / 2; line(ctx, [[x + bwx / 2, y + bh + 2], [x + bwx / 2, yy], [q.x + bwx / 2, yy]], c.muted, 1.4); arrow(ctx, q.x + bwx / 2, yy, q.x + bwx / 2, q.y - 2, c.muted, 1.4); }
    });
    // 아래: R(λ) / below: R(λ)
    const box = { l: 52, t: by + stripH + 40, w: w - 72, h: h - (by + stripH + 40) - 40 };
    const { X, Y } = axes(ctx, c, box, [350, 1100], [0, 0.9], { xt: [400, 500, 600, 700, 800, 900, 1000, 1100], yt: [0, 0.2, 0.4, 0.6, 0.8], xlabel: "wavelength λ (nm)" });
    txt(ctx, "R (A/W)", box.l, box.t - 8, { color: c.vio, size: 11.5, w: "700" });
    const ideal = []; for (let nm = 350; nm <= 1100; nm += 10) ideal.push([X(nm), Y(nm / 1239.84)]);
    line(ctx, ideal, c.muted, 1.4, [5, 4]);
    txt(ctx, tr("이상적 (η = 1): R = λ/1239.84", "ideal (η = 1): R = λ/1239.84"), X(1095), Y(1095 / 1239.84) - 8, { color: c.muted, size: 10.8, align: "right" });
    line(ctx, RS.map(([nm, v]) => [X(nm), Y(v)]), c.vio, 2.4);
    badge(ctx, X(745), Y(R(800)) + 22, 2, c);
    txt(ctx, "PDA36A2 (Si): R(λ)", X(745) + 13, Y(R(800)) + 26, { color: c.vio, w: "600", size: 11.5 });
    // η = 곡선 ÷ 점선 (초록) / η = curve ÷ dashed line (green)
    const yi = Y(S.lam / 1239.84), yr = Y(r), eta = r * 1239.84 / S.lam;
    line(ctx, [[X(S.lam), Y(0)], [X(S.lam), yr]], c.muted, 1, [3, 3]);
    line(ctx, [[X(S.lam) - 5, yi], [X(S.lam) + 5, yi]], c.ok, 1.6); line(ctx, [[X(S.lam), yi], [X(S.lam), yr]], c.ok, 2);
    bgTxt(ctx, "η = " + eta.toFixed(2), X(S.lam) + (S.lam < 1000 ? 8 : -8), (yi + yr) / 2 + 4, { color: c.ok, size: 11, w: "700", align: S.lam < 1000 ? "left" : "right" }, c.bg);
    // 실제 λ (채운 점)와 설정 (빈 점) / real λ (filled dot) and setting (hollow dot)
    dot(ctx, X(S.lam), yr, 6.5, visible(S.lam) ? wlColor(S.lam) : c.vio, c.ink);
    /* 오른쪽 끝 (> 950 nm)에서는 이름을 점 왼쪽에 / near the right edge (> 950 nm) the label goes left of the dot */
    const rgt = S.lam > 950;
    bgTxt(ctx, "R(" + S.lam + ") = " + r.toFixed(3) + tr(" 실제", " real"), X(S.lam) + (rgt ? -10 : 10), yr + 16, { color: c.vio, size: 10.8, w: "600", align: rgt ? "right" : "left" }, c.bg);
    /* 설정 점의 이름: 실제 λ보다 길면 오른쪽 아래 (곡선이 오르는 쪽을 피함), 짧으면 왼쪽 위 / setting label: below-right when longer than the real λ (clear of the rising curve), above-left when shorter */
    if (st !== S.lam) { const rt = st > S.lam; dot(ctx, X(st), Y(rs), 6, null, c.vio); bgTxt(ctx, "R(" + st + ") = " + rs.toFixed(3) + tr(" 설정", " setting"), X(st) + (rt ? 8 : -8), Y(rs) + (rt ? 18 : -10), { color: c.vio, size: 10.8, w: "600", align: rt ? "left" : "right" }, c.bg); }
  });
  function upd() {
    const st = S.set === 0 ? S.lam : S.set, r = R(S.lam), eta = r * 1239.84 / S.lam, rd = r / R(st) * 100;
    $("r6").textContent = `λ = ${S.lam} nm: R = ${r.toFixed(3)} A/W → 1 mW ${tr("이면", "gives")} I_ph = ${r.toFixed(3)} mA, η = ${eta.toFixed(2)} (${tr("photon 100개 중", "of 100 photons,")} ${Math.round(eta * 100)}${tr("개가 전자 하나씩", " each give one electron")})\n` +
      tr(`meter 설정 ${st} nm → meter 값 = P × R(${S.lam})/R(${st}) = 실제 power의 ${rd.toFixed(0)}%`, `Meter set to ${st} nm → reading = P × R(${S.lam})/R(${st}) = ${rd.toFixed(0)}% of the true power`) + (Math.abs(rd - 100) > 5 ? tr("  ← wavelength 설정이 틀렸다!", "  ← wrong wavelength setting!") : "");
    paint(f);
  }
  bindRange("i6lam", "o6lam", v => v.toFixed(0) + " nm", v => { S.lam = v; upd(); });
  bindSeg("g6set", v => { S.set = +v; upd(); });
  S.lam = +$("i6lam").value; upd();
})();

/* ───────────── 5절: ND filter 쌓기 / §5 stacking ND filters ─────────────
   ND4 두 장은 예제의 측정 OD (예시 값 3.90, 4.10, 소수 둘째 자리로 표시), 나머지는 label 값. 번호 badge = 글의 1–4
   The two ND4 filters carry the example's measured ODs (example values 3.90, 4.10, shown to two decimals); the rest use their labels. Badges = text items 1–4 */
(function () {
  const FIL = [{ id: "n05", nm: "ND0.5", od: 0.5, meas: false }, { id: "n1", nm: "ND1", od: 1, meas: false }, { id: "n2", nm: "ND2", od: 2, meas: false },
    { id: "n3", nm: "ND3", od: 3, meas: false }, { id: "n4a", nm: "ND4 #1", od: 3.90, meas: true }, { id: "n4b", nm: "ND4 #2", od: 4.10, meas: true }];
  const S = { on: new Set(["n4a", "n4b"]) };
  const odSum = used => Math.round(used.reduce((s, F) => s + F.od, 0) * 100) / 100;
  /* 측정 OD는 소수 둘째 자리 (3.90), label은 그대로 (2); 측정 filter가 있으면 합도 둘째 자리
     Measured ODs to two decimals (3.90), labels as they are (2); the sum gets two decimals when a measured filter is in */
  const odTxt = F => (F.meas ? F.od.toFixed(2) : String(F.od));
  const sumTxt = used => (used.some(F => F.meas) ? odSum(used).toFixed(2) : String(odSum(used)));
  const zone = N => (N > 1e10 ? tr("power meter로 측정", "power meter can measure") : N > 3e6 ? tr("SPD 금지 (> 3×10⁶/s)", "no SPD (> 3×10⁶/s)") : N > 1e3 ? tr("SPD로 셀 수 있음", "SPD can count") : tr("배경 수준", "background level"));
  const f = fig("cv7", w => (w >= 640 ? 230 : 260), (ctx, w, h, c) => {
    const used = FIL.filter(F => S.on.has(F.id)), n = Math.max(1, used.length);
    const l = 14, r = w - 14, mid = 78, lx = l + 70, mx = r - 70;
    // laser
    ctx.save(); ctx.fillStyle = c.ink; ctx.fillRect(l, mid - 16, 60, 32); ctx.restore(); txt(ctx, "laser", l + 30, mid + 4, { color: c.bg, w: "700", size: 11, align: "center" });
    txt(ctx, "1 mW, 532 nm", l + 30, mid + 32, { color: c.muted, size: 10, align: "center" });
    // 단계별 beam과 power (④) / beam and power after each filter (④)
    let od = 0; const seg = (mx - lx) / (n + 1);
    for (let k = 0; k <= used.length; k++) {
      const x0 = lx + k * seg, x1 = k === used.length ? mx : x0 + seg;
      ctx.save(); ctx.fillStyle = wlColor(532, Math.max(0.06, 1 - od / 10)); ctx.fillRect(x0, mid - 5, x1 - x0, 10); ctx.restore();
      const last = k === used.length, P = 1e-3 * Math.pow(10, -od), xc = (x0 + x1) / 2 + (last ? 0 : -seg * 0.05);
      const wp = txtW(ctx, fmtP(P), { size: 10.5, mono: true });
      txt(ctx, fmtP(P), xc, mid - 18, { color: c.miss, size: 10.5, align: "center", mono: true, w: last ? "700" : "400" });
      if (last && used.length) badge(ctx, xc - wp / 2 - 12, mid - 22, 4, c);
      if (!last) {
        const F = used[k], fx = x0 + seg * 0.82, tw = Math.min(seg - 4, 86);
        ctx.save(); ctx.fillStyle = `rgba(40,40,40,${Math.min(0.92, 0.22 + F.od * 0.17)})`; ctx.fillRect(fx - 7, mid - 32, 14, 64); ctx.restore();
        fitTxt(ctx, F.nm, fx, mid + 46, tw, { color: c.ink, w: "700", size: 10.5, align: "center" });
        fitTxt(ctx, "OD " + odTxt(F) + (F.meas ? tr(" 측정", " meas.") : " label"), fx, mid + 60, tw, { color: c.fa, size: 10.3, align: "center", w: F.meas ? "700" : "400" });
        if (F.id === "n4a") badge(ctx, fx - 7, mid - 42, 3, c);
        od += F.od;
      }
    }
    ctx.save(); ctx.fillStyle = c.fa; ctx.globalAlpha = 0.85; ctx.fillRect(mx, mid - 22, 56, 44); ctx.restore();
    txt(ctx, "detector", mx + 28, mid + 4, { color: "#fff", w: "700", size: 10.5, align: "center" });
    const tot = odSum(used), N = 1e-3 * Math.pow(10, -tot) / photonJ(532);
    txt(ctx, sci(N) + "/s", mx + 28, mid + 36, { color: c.ink, size: 10.5, align: "center", mono: true });
    fitTxt(ctx, zone(N), mx + 28, mid + 50, 80, { color: c.muted, size: 10, align: "center" });
    // ① T (위)와 ② OD 합 (아래): 글의 순서 / ① T (top) and ② the OD sum (below), in the text's order
    const y2 = mid + 108;
    badge(ctx, l + 8, y2 - 4, 2, c);
    const sz = w >= 640 ? 11.5 : 10.5;
    runTxt(ctx, ["OD", ["total", "sub"], " = " + (used.length ? used.map(odTxt).join(" + ") + " = " + sumTxt(used) : "0") + tr("  (OD는 더한다)", "  (ODs add)")], l + 22, y2, { color: c.fa, size: sz, w: "700" });
    badge(ctx, l + 8, y2 - 24, 1, c);
    runTxt(ctx, ["T = 10", ["−OD", "sup"], " = " + sci(Math.pow(10, -tot)) + tr("  (T는 곱한다)", "  (transmissions multiply)")], l + 22, y2 - 20, { color: c.ok, size: sz, w: "700" });
  });
  function upd() {
    const used = FIL.filter(F => S.on.has(F.id)), od = odSum(used);
    const T = Math.pow(10, -od), P = 1e-3 * T, N = P / photonJ(532);
    $("r7").textContent = `${tr("넣은 filter", "Filters in")}: ${used.map(F => F.nm + " (OD " + odTxt(F) + ")").join(" + ") || tr("없음", "none")}\n` +
      `${tr("OD 합", "total OD")} = ${used.length ? sumTxt(used) : od} → T = ${sci(T)} (${(10 * od).toFixed(1)} dB) → P = ${fmtP(P)} → ${sci(N)} photon/s → ${zone(N)}`;
    paint(f);
  }
  document.querySelectorAll("#g7 button[data-v]").forEach(b => {
    setPressed(b, S.on.has(b.dataset.v));
    b.addEventListener("click", () => { const v = b.dataset.v; if (S.on.has(v)) S.on.delete(v); else S.on.add(v); setPressed(b, S.on.has(v)); upd(); });
  });
  upd();
})();

/* ───────────── 6절: thin lens / §6 thin lens ─────────────
   색 = 식의 색: 물체·s 초록, 상·s′ 빨강, f·F·F′ 파랑, D 주황; 광선 셋은 검정 + 짧은 이름. 번호 badge = 글의 1–3
   Colours = the equation's colours: object and s green, image and s′ red, f, F, F′ blue, D orange; the three rays are black with short names. Badges = text items 1–3 */
(function () {
  const S = { mode: "img", s: 75, fI: 50, fF: 25, D: 2 };
  /* spot 지름: 두 자리 (글의 8.5 µm와 같게) / spot diameter to two digits (matches the text's 8.5 µm) */
  const fmtSpot = v => { const u = v * 1e6; return (u >= 100 ? Math.round(u) : +u.toPrecision(2)) + " µm"; };
  const fNow = () => (S.mode === "img" ? S.fI : S.fF);
  let geo = null;
  /* 치수선: 양 끝 짧은 세로선 + 가운데 이름 / dimension line: short end ticks + a name in the middle */
  /* 치수선이 이름보다 짧으면 이름을 바깥에 둔다 (lens 왼쪽 치수는 왼쪽 바깥, 오른쪽 치수는 오른쪽 바깥) / if the line is shorter than its name, put the name outside (left of a span left of the lens, right of a span right of it) */
  function dim(ctx, c, x0, x1, y, col, lab, xLens) {
    line(ctx, [[x0, y], [x1, y]], col, 1.4); line(ctx, [[x0, y - 5], [x0, y + 5]], col, 1.4); line(ctx, [[x1, y - 5], [x1, y + 5]], col, 1.4);
    const o = { color: col, size: 11, w: "700" }, tw = txtW(ctx, lab, o);
    if (x1 - x0 >= tw + 14) bgTxt(ctx, lab, (x0 + x1) / 2, y + 4, Object.assign({ align: "center" }, o), c.bg);
    else if (x1 <= xLens + 1) bgTxt(ctx, lab, x0 - 6, y + 4, Object.assign({ align: "right" }, o), c.bg);
    else bgTxt(ctx, lab, x1 + 6, y + 4, Object.assign({ align: "left" }, o), c.bg);
  }
  const f = fig("cv8", w => (w >= 640 ? 330 : 300), (ctx, w, h, c) => {
    const l = 10, r = w - 10, mid = h / 2 + 22, F = fNow();
    const span = S.mode === "img" ? [-260, 360] : [-120, 220];
    const X = mm => l + (mm - span[0]) / (span[1] - span[0]) * (r - l), sc = (r - l) / (span[1] - span[0]);
    line(ctx, [[l, mid], [r, mid]], c.muted, 1, [6, 4]);
    // lens
    const lh = Math.min(100, h * 0.32);
    ctx.save(); ctx.fillStyle = c.sigwash; ctx.strokeStyle = c.sig; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(X(0), mid, 7, lh, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    [F, -F].forEach(v => { dot(ctx, X(v), mid, 3.5, c.sig); txt(ctx, v > 0 ? "F′" : "F", X(v), mid + 16, { color: c.sig, size: 11, align: "center", w: "600" }); });
    if (S.mode === "img") {
      const ho = 28, s = S.s, si = Math.abs(s - F) < 0.5 ? Infinity : 1 / (1 / F - 1 / s), M = -si / s, hi = M * ho;
      const k = Math.min(1.6, lh / 40), Yp = v => mid - v * k;
      txt(ctx, tr("물체 (초록 화살표)를 좌우로 끌어 보라", "Drag the object (green arrow) left and right"), l, 14, { color: c.muted, size: 11 });
      // 치수 두 줄: 위 = s와 real s′ (lens 양쪽), 또는 virtual s′; 아래 = f (오른쪽), virtual일 때는 s도 (왼쪽)
      // Two dimension rows: top = s and a real s′ (either side of the lens), or a virtual s′; bottom = f (right), plus s (left) when virtual
      const yA = 36, yB = 58, virt = isFinite(si) && si < 0, ys = virt ? yB : yA;
      dim(ctx, c, X(-s), X(0), ys, c.ok, "s = " + s.toFixed(0) + " mm", X(0));
      if (isFinite(si) && si > span[0] && si < span[1]) {
        dim(ctx, c, X(Math.min(0, si)), X(Math.max(0, si)), yA, c.fa, "s′ = " + si.toFixed(0) + " mm", X(0));
        line(ctx, [[X(si), yA + 5], [X(si), mid]], c.line, 1, [2, 3]);
      }
      dim(ctx, c, X(0), X(F), yB, c.sig, "f = " + F + " mm", X(0));
      [[X(-s), ys], [X(F), yB]].forEach(([x, y]) => line(ctx, [[x, y + 5], [x, mid]], c.line, 1, [2, 3]));
      arrow(ctx, X(-s), mid, X(-s), Yp(ho), c.ok, 3);
      txt(ctx, tr("물체", "object"), X(-s) - 6, Yp(ho) + 4, { color: c.ok, size: 11, align: "right", w: "600" });
      geo = { ox: X(-s), oy: Yp(ho), X, sc };
      // 광선 = (lens에서의 높이 yL, lens 뒤 기울기). 1 평행 → F′, 2 중심, 3 F를 지나 → 평행
      // Ray = (height at the lens yL, slope after the lens). 1 parallel → F′, 2 through the centre, 3 through F → parallel
      const rays = [{ yL: ho, slope: -ho / F, nm: tr("∥축 → F′", "parallel → F′") }, { yL: 0, slope: -ho / s, nm: tr("중심: 직진", "centre: straight") }];
      if (Math.abs(s - F) > 0.5) rays.push({ yL: -ho * F / (s - F), slope: 0, nm: tr("F 쪽 → ∥축", "via F → parallel") });
      ctx.save(); clipBox(ctx, { l, t: 70, w: r - l, h: h - 70 });
      rays.forEach(ry => {
        const yL = Math.max(-lh / k, Math.min(lh / k, ry.yL));
        line(ctx, [[X(-s), Yp(ho)], [X(0), Yp(yL)]], c.ink, 1.4);
        line(ctx, [[X(0), Yp(yL)], [X(span[1]), Yp(yL + ry.slope * span[1])]], c.ink, 1.4);
        if (si < 0) { const xb = Math.max(span[0], si * 1.3); line(ctx, [[X(0), Yp(yL)], [X(xb), Yp(yL + ry.slope * xb)]], c.muted, 1, [3, 3]); }
      });
      ctx.restore();
      /* 광선 이름: lens 바로 왼쪽, 축 위의 광선은 위에, 아래 광선은 아래에 (좁은 화면에서는 안내 글로) / ray names just left of the lens, above for rays above the axis, below for those below (on narrow screens the guide names them) */
      if (w >= 640) rays.forEach(ry => {
        const yL = Math.max(-lh / k, Math.min(lh / k, ry.yL)), xm = -12 / sc, y = ho + (yL - ho) * (xm + s) / s;
        bgTxt(ctx, ry.nm, X(0) - 12, Yp(y) + (y >= 0 ? -6 : 15), { color: c.ink, size: 10.3, align: "right" }, c.bg);
      });
      if (isFinite(si) && si > span[0] && si < span[1]) {
        const tipY = Yp(Math.max(-lh / k, Math.min(lh / k, hi))), real = si > 0;
        arrow(ctx, X(si), mid, X(si), tipY, c.fa, 3);
        const lab = real ? "real image, M = " + M.toFixed(2) : "virtual image, M = " + M.toFixed(2);
        /* real image는 오른쪽에, virtual image는 (물체와 겹치지 않게) 왼쪽에 이름 / name the real image on its right, the virtual one on its left (clear of the object) */
        const sd = real ? 1 : -1;
        /* 이름은 화살 끝 바로 아래 (광선 3이 끝을 수평으로 지나므로 그 선을 피한다) / label just past the arrow tip, off the horizontal ray 3 that runs through the tip */
        const ly = tipY + (hi < 0 ? 20 : -14);
        bgTxt(ctx, lab, X(si) + sd * 30, ly + 4, { color: c.fa, size: 11.5, w: "700", align: real ? "left" : "right" }, c.bg);
        badge(ctx, X(si) + sd * 18, ly, real ? 1 : 2, c);
      } else if (!isFinite(si)) {
        badge(ctx, X(90), mid - 60, 2, c);
        bgTxt(ctx, tr("s = f → s′ = ∞: 나가는 빛이 평행 (collimator)", "s = f → s′ = ∞: the light leaves parallel (collimator)"), X(90) + 13, mid - 56, { color: c.fa, size: 11.5, w: "700" }, c.bg);
      }
    } else {
      geo = null;
      const D = S.D, k = lh / 5, Yp = v => mid - v * k;
      txt(ctx, tr("평행 beam (s = ∞) → s′ = f. 세로는 과장해서 그림", "Parallel beam (s = ∞) → s′ = f. Vertical scale exaggerated"), l, 14, { color: c.muted, size: 11 });
      ctx.save(); ctx.fillStyle = wlColor(532, 0.35);
      ctx.beginPath(); ctx.moveTo(X(span[0]), Yp(D / 2)); ctx.lineTo(X(0), Yp(D / 2)); ctx.lineTo(X(F), mid - 1); ctx.lineTo(X(span[1]), Yp(-D / 2 * (span[1] - F) / F));
      ctx.lineTo(X(span[1]), Yp(D / 2 * (span[1] - F) / F)); ctx.lineTo(X(F), mid + 1); ctx.lineTo(X(0), Yp(-D / 2)); ctx.lineTo(X(span[0]), Yp(-D / 2)); ctx.closePath(); ctx.fill(); ctx.restore();
      line(ctx, [[X(span[0]), Yp(D / 2)], [X(0), Yp(D / 2)], [X(F), mid]], wlColor(532), 1.5);
      line(ctx, [[X(span[0]), Yp(-D / 2)], [X(0), Yp(-D / 2)], [X(F), mid]], wlColor(532), 1.5);
      // D (주황 세로 치수), f (파랑) / D (orange vertical dimension), f (blue)
      const xd = X(span[0]) + 24;
      line(ctx, [[xd, Yp(D / 2)], [xd, Yp(-D / 2)]], c.miss, 1.6); line(ctx, [[xd - 5, Yp(D / 2)], [xd + 5, Yp(D / 2)]], c.miss, 1.6); line(ctx, [[xd - 5, Yp(-D / 2)], [xd + 5, Yp(-D / 2)]], c.miss, 1.6);
      bgTxt(ctx, "D = " + D.toFixed(1) + " mm", xd + 8, Yp(D / 2) - 8, { color: c.miss, size: 11, w: "700" }, c.bg);
      dim(ctx, c, X(0), X(F), 40, c.sig, "f = " + F + " mm", X(0));
      line(ctx, [[X(F), 45], [X(F), mid]], c.line, 1, [2, 3]);
      const w0 = 4 * 532e-9 * F * 1e-3 / (Math.PI * D * 1e-3);
      badge(ctx, X(F) + 14, mid + 36, 3, c);
      bgTxt(ctx, "2w₀ = 4λf/(πD) = " + fmtSpot(w0), X(F) + 27, mid + 40, { color: c.ink, w: "700", size: 12 }, c.bg);
    }
  });
  function upd() {
    const F = fNow();
    if (S.mode === "img") {
      const s = S.s, si = Math.abs(s - F) < 0.5 ? Infinity : 1 / (1 / F - 1 / s);
      $("r8").textContent = isFinite(si) ? `f = ${F} mm, s = ${s.toFixed(0)} mm → 1/s′ = 1/f − 1/s → s′ = ${si.toFixed(0)} mm, M = −s′/s = ${(-si / s).toFixed(2)}\n→ ` +
        (si > 0 ? tr(`real image, ${-si / s < 0 ? "거꾸로" : "바로"} · ${Math.abs(si / s) > 1 ? "확대" : "축소"}`, `real, ${-si / s < 0 ? "inverted" : "upright"} · ${Math.abs(si / s) > 1 ? "magnified" : "reduced"}`) : tr("virtual image (돋보기처럼 바로 서고 커 보인다)", "virtual (upright and enlarged, like a magnifier)"))
        : tr(`s = f: 상이 무한히 멀리 → 나가는 빛이 평행 (collimator 원리)`, `s = f: the image is at infinity → the outgoing light is parallel (how a collimator works)`);
    } else {
      const w0 = 4 * 532e-9 * F * 1e-3 / (Math.PI * S.D * 1e-3);
      $("r8").textContent = `λ = 532 nm, f = ${F} mm, D = ${S.D.toFixed(1)} mm → 2w₀ = 4λf/(πD) = ${fmtSpot(w0)}\n` +
        tr(`1 mW를 이 spot에 모으면 세기 ${sci(1e-3 / (Math.PI * Math.pow(w0 * 100 / 2, 2)))} W/cm² (눈 속에서 빛이 모이는 것과 같은 원리, 아래)`, `1 mW in this spot gives ${sci(1e-3 / (Math.PI * Math.pow(w0 * 100 / 2, 2)))} W/cm² (the same physics as focusing in the eye, below)`);
    }
    document.querySelectorAll(".m8img").forEach(e => { e.hidden = S.mode !== "img"; });
    document.querySelectorAll(".m8foc").forEach(e => { e.hidden = S.mode !== "foc"; });
    paint(f);
  }
  /* 보기마다 그 예제의 f에서 시작 (상 맺기 50 mm, 모으기 25 mm) / each view starts at its example's f (imaging 50 mm, focusing 25 mm) */
  const fIn = bindRange("i8f", "o8f", v => v.toFixed(0) + " mm", v => { if (S.mode === "img") S.fI = v; else S.fF = v; upd(); });
  bindSeg("g8mode", v => { S.mode = v; fIn.value = fNow(); $("o8f").textContent = fNow() + " mm"; upd(); });
  const sIn = bindRange("i8s", "o8s", v => v.toFixed(0) + " mm", v => { S.s = v; upd(); });
  bindRange("i8d", "o8d", v => v.toFixed(1) + " mm", v => { S.D = v; upd(); });
  dragOn(f, (x, y) => (geo && Math.abs(x - geo.ox) < 26 ? 1 : null), (k, x) => {
    if (!geo) return;
    const mm = Math.round(-((x - 10) / geo.sc - 260));
    S.s = Math.max(+sIn.min, Math.min(+sIn.max, mm)); sIn.value = S.s; $("o8s").textContent = S.s + " mm"; upd();
  });
  S.s = +$("i8s").value; S.fI = +$("i8f").value; S.D = +$("i8d").value; upd();
})();

/* ───────────── 7절: transimpedance gain과 bandwidth / §7 transimpedance gain vs bandwidth ─────────────
   왼쪽 = 시간 신호 (V와 t_r 표시), 오른쪽 = R_f 넷의 신호 V와 f_3dB (번호 4: gain ↔ bandwidth)
   Left = the time signal (V and t_r marked), right = signal V and f_3dB for the four R_f values (badge 4: gain ↔ bandwidth) */
(function () {
  const CF = 10e-12, RESP532 = 0.202, VMAX = 10, RFS = [1e3, 1e4, 1e5, 1e6], RFN = ["1 kΩ", "10 kΩ", "100 kΩ", "1 MΩ"];
  const S = { rf: 1e4, fm: 1e5, lp: -3 };
  const fmtV = v => (v >= 1 ? +v.toFixed(2) + " V" : v >= 1e-3 ? +(v * 1e3).toPrecision(3) + " mV" : +(v * 1e6).toPrecision(3) + " µV");
  /* t_r: 0.1 µs–1 ms는 µs로 (글의 0.22 µs와 같게) / t_r in µs between 0.1 µs and 1 ms (matches the text's 0.22 µs) */
  const fmtTr = t => (t >= 1e-7 && t < 1e-3 ? +(t * 1e6).toPrecision(2) + " µs" : fmtT(t));
  const f = fig("cv9", w => (w >= 640 ? 290 : 500), (ctx, w, h, c) => {
    const wide = w >= 640, tau = S.rf * CF, P = Math.pow(10, S.lp), Vt = S.rf * RESP532 * P, T = 1 / S.fm, f3 = 1 / (2 * Math.PI * S.rf * CF);
    const A = wide ? { x: 0, y: 0, w: w * 0.66, h } : { x: 0, y: 0, w, h: 270 };
    const B = wide ? { x: w * 0.66 + 18, y: 0, w: w * 0.34 - 18, h } : { x: 0, y: 290, w, h: h - 290 };
    // 시간 신호 / time signal
    const box = { l: A.x + 52, t: A.y + 30, w: A.w - 62, h: A.h - 70 };
    const vMax = Math.max(Math.min(Vt, VMAX), 1e-9), e = Math.floor(LOG10(vMax)), mm = vMax / Math.pow(10, e);
    const stepV = (mm <= 1 ? 0.5 : mm <= 2 ? 1 : mm <= 5 ? 2 : 5) * Math.pow(10, e), top = Math.ceil(vMax * 1.25 / stepV) * stepV;
    const vt = []; for (let v = 0; v <= top + stepV / 2; v += stepV) vt.push([v, v === 0 ? "0" : fmtV(v)]);
    const tEnd = 3 * T;
    const { X, Y } = axes(ctx, c, box, [0, tEnd], [0, top], { xt: [0, 1, 2, 3].map(k => [k * T, fmtT(k * T)]), yt: vt, xlabel: tr("시간", "time"), ylabel: tr("출력 전압", "output voltage") });
    const n = 600, inp = [], out = []; let v = 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n * tEnd, on = (t % T) < T / 2, vin = on ? Math.min(Vt, VMAX) : 0;
      if (i) { const dt = tEnd / n; v += (vin - v) * (1 - Math.exp(-dt / tau)); }
      inp.push([X(t), Y(vin)]); out.push([X(t), Y(v)]);
    }
    line(ctx, inp, c.muted, 1.2, [4, 3]);
    line(ctx, out, c.sig, 2.4);
    if (Vt > VMAX) { line(ctx, [[box.l, Y(VMAX)], [box.l + box.w, Y(VMAX)]], c.fa, 1.2, [6, 3]); txt(ctx, tr("saturation 10 V", "saturates at 10 V"), box.l + box.w - 4, Y(VMAX) - 5, { color: c.fa, size: 11, align: "right", w: "600" }); }
    txt(ctx, tr("점선 = 들어오는 빛 (켜짐/꺼짐) · 파란 선 = 출력", "dashed = incoming light (on/off) · blue = output"), box.l + box.w, box.t - 8, { color: c.muted, size: 10.8, align: "right" });
    // V와 t_r 표시 / mark V and t_r
    bgTxt(ctx, "V = R_f·R·P = " + fmtV(Vt) + (Vt > VMAX ? tr(" (넘침)", " (over)") : ""), X(T * 0.06), Y(Math.min(Vt, VMAX)) + 16, { color: c.sig, size: 11, w: "700" }, c.bg);
    const t10 = -tau * Math.log(0.9), t90 = tau * Math.log(10), px = X(t90) - X(t10), yr = Y(Math.min(Vt, VMAX) * 0.5);
    if (t90 < T / 2) {
      if (px > 10) { line(ctx, [[X(t10), yr], [X(t90), yr]], c.ink, 1.4); line(ctx, [[X(t10), yr - 4], [X(t10), yr + 4]], c.ink, 1.4); line(ctx, [[X(t90), yr - 4], [X(t90), yr + 4]], c.ink, 1.4); }
      bgTxt(ctx, "t_r = " + fmtTr(2.2 * tau) + (px > 10 ? "" : tr(" (거의 수직)", " (nearly vertical)")), X(Math.max(t90, T * 0.02)) + 6, yr + 4, { color: c.ink, size: 10.8, w: "600" }, c.bg);
    } else bgTxt(ctx, "t_r = " + fmtTr(2.2 * tau) + tr(" > 반 주기: 못 따라간다", " > half period: cannot follow"), X(T * 0.06), Y(top) + 14, { color: c.fa, size: 10.8, w: "600" }, c.bg);
    // ④ gain ↔ bandwidth: R_f 넷 (log-log) / ④ gain ↔ bandwidth: the four R_f values (log–log)
    badge(ctx, B.x + 9, B.y + 11, 4, c);
    fitTxt(ctx, tr("R_f 10배 → V 10배, f_3dB 1/10", "R_f ×10 → V ×10, f_3dB ÷10"), B.x + 22, B.y + 15, B.w - 24, { color: c.ink, w: "600", size: 12 });
    const pb = { l: B.x + 50, t: B.y + 36, w: B.w - 68, h: B.h - 76 };
    const Vs = RFS.map(rf => rf * RESP532 * P), ly0 = Math.floor(LOG10(Vs[0])) , ly1 = Math.ceil(LOG10(Vs[3]));
    const XL = fq => pb.l + (LOG10(fq) - 4) / (8 - 4) * pb.w, YL = vv => pb.t + pb.h - (LOG10(vv) - ly0) / (ly1 - ly0) * pb.h;
    ctx.save(); ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pb.l, pb.t); ctx.lineTo(pb.l, pb.t + pb.h); ctx.lineTo(pb.l + pb.w, pb.t + pb.h); ctx.stroke(); ctx.restore();
    [[1e4, "10k"], [1e5, "100k"], [1e6, "1M"], [1e7, "10M"], [1e8, "100M"]].forEach(([fq, s]) => txt(ctx, s, XL(fq), pb.t + pb.h + 14, { color: c.muted, size: 9.8, align: "center", mono: true }));
    for (let k = ly0; k <= ly1; k++) txt(ctx, fmtV(Math.pow(10, k)), pb.l - 4, YL(Math.pow(10, k)) + 3.5, { color: c.muted, size: 9.8, align: "right", mono: true });
    txt(ctx, "bandwidth f_3dB (Hz)", pb.l + pb.w / 2, pb.t + pb.h + 30, { color: c.muted, size: 11, align: "center" });
    txt(ctx, tr("신호 V", "signal V"), pb.l, pb.t - 7, { color: c.muted, size: 11 });
    if (VMAX < Math.pow(10, ly1)) { line(ctx, [[pb.l, YL(VMAX)], [pb.l + pb.w, YL(VMAX)]], c.fa, 1, [5, 3]); txt(ctx, "10 V", pb.l + pb.w, YL(VMAX) - 4, { color: c.fa, size: 9.8, align: "right" }); }
    // 빛 깜빡임 frequency: 이보다 오른쪽 점만 신호를 따라간다 / chopping frequency: only points to its right follow the signal
    line(ctx, [[XL(S.fm), pb.t], [XL(S.fm), pb.t + pb.h]], c.muted, 1, [3, 3]);
    const rgt = S.fm >= 1e6;
    txt(ctx, tr("빛 깜빡임 ", "chop ") + fmtF(S.fm), XL(S.fm) + (rgt ? -3 : 3), pb.t + 10, { color: c.muted, size: 9.8, align: rgt ? "right" : "left" });
    line(ctx, RFS.map((rf, i) => [XL(1 / (2 * Math.PI * rf * CF)), YL(Vs[i])]), c.line, 1.4);
    RFS.forEach((rf, i) => {
      const x = XL(1 / (2 * Math.PI * rf * CF)), y = YL(Vs[i]), cur = rf === S.rf;
      dot(ctx, x, y, cur ? 6.5 : 4, cur ? c.sig : c.bg, cur ? c.ink : c.muted);
      txt(ctx, RFN[i], x + 8, y - 6, { color: cur ? c.sig : c.muted, size: 10, w: cur ? "700" : "400" });
    });
  });
  function upd() {
    const f3 = 1 / (2 * Math.PI * S.rf * CF), tr10 = 0.35 / f3, P = Math.pow(10, S.lp), Vt = S.rf * RESP532 * P;
    const follow = S.fm < f3 / 5 ? tr("신호를 잘 따라간다", "follows the signal well") : S.fm < f3 ? tr("모서리가 둥글어진다", "the edges round off") : tr("너무 느려서 신호가 뭉개진다", "too slow: the signal smears out");
    $("r9").textContent = `R_f = ${sci(S.rf)} Ω, C_f = 10 pF → f_3dB = 1/(2π·R_f·C_f) = ${fmtF(f3)}, ${tr("상승 시간", "rise time")} t_r ≈ 0.35/f_3dB = ${fmtTr(tr10)}\n` +
      `P = ${fmtP(P)} (532 nm, R = 0.202 A/W) → I_ph = ${sci(RESP532 * P)} A → V = R_f·I_ph = ${fmtV(Vt)}` + (Vt > VMAX ? tr(" → saturation! gain을 낮춘다", " → saturated! lower the gain") : "") + `\n` +
      `${tr("빛을", "Light chopped at")} ${fmtF(S.fm)}${tr("로 깜빡이면", ":")} ${follow}`;
    paint(f);
  }
  bindSeg("g9rf", v => { S.rf = +v; upd(); });
  bindSeg("g9fm", v => { S.fm = +v; upd(); });
  bindRange("i9p", "o9p", v => fmtP(Math.pow(10, v)), v => { S.lp = v; upd(); });
  S.lp = +$("i9p").value; upd();
})();

/* ───────────── 10절: 실제 Digilent 기록 / §10 real Digilent recordings ─────────────
   신호 = 빛 평균 − offset을 화살로, 확대 보기는 offset ± standard deviation 띠
   Signal = light mean − offset as an arrow; the zoomed view shows the offset ± standard-deviation band */
(function () {
  const B = CH01_DATA.blocked, Lg = CH01_DATA.light;
  const S = { view: "both" };
  const pts = d => d.mV.map((v, i) => [d.t0_ms + i * d.dt_ms, v]);
  const PB = pts(B), PL = pts(Lg), SIG = +(Lg.mean - B.mean).toFixed(2);
  const f = fig("cv10", w => (w >= 640 ? 260 : 270), (ctx, w, h, c) => {
    const zoom = S.view === "zoom";
    const box = { l: 52, t: 26, w: w - 72, h: h - 66 };
    const yr = zoom ? [0, 4] : [-5, 75];
    const { X, Y } = axes(ctx, c, box, [-10.24, 10.24], yr, { xt: [-10, -5, 0, 5, 10].map(v => [v, v + " ms"]), yt: zoom ? [0, 1, 2, 3, 4] : [0, 20, 40, 60], xlabel: tr("시간 (ms)", "time (ms)"), ylabel: "detector (mV)" });
    clipBox(ctx, box);
    if (zoom) { ctx.save(); ctx.fillStyle = c.fa; ctx.globalAlpha = 0.12; ctx.fillRect(box.l, Y(B.mean + B.sd), box.w, Y(B.mean - B.sd) - Y(B.mean + B.sd)); ctx.restore(); }
    if (!zoom) line(ctx, PL.map(([t, v]) => [X(t), Y(v)]), wlColor(532), 1.6);
    line(ctx, PB.map(([t, v]) => [X(t), Y(v)]), c.muted, zoom ? 1.2 : 1.6);
    ctx.restore();
    if (!zoom) {
      bgTxt(ctx, tr("빛 들어옴: 평균 ", "light in: mean ") + Lg.mean + " mV", X(-9.8), Y(Lg.mean) - 10, { color: c.ok, w: "600", size: 11.5 }, c.bg);
      bgTxt(ctx, tr("laser 막음 = offset: 평균 ", "laser blocked = offset: mean ") + B.mean + " mV", X(-9.8), Y(B.mean) - 10, { color: c.muted, w: "600", size: 11.5 }, c.bg);
      const xs = X(w >= 640 ? 4 : -6);
      arrow(ctx, xs, Y(B.mean) - 4, xs, Y(Lg.mean) + 6, c.sig, 2); arrow(ctx, xs, Y(Lg.mean) + 6, xs, Y(B.mean) - 4, c.sig, 2);
      bgTxt(ctx, tr("신호 = ", "signal = ") + Lg.mean + " − " + B.mean + " = " + SIG + " mV", xs + 8, (Y(B.mean) + Y(Lg.mean)) / 2 + 4, { color: c.sig, w: "700", size: 11.5 }, c.bg);
    } else {
      line(ctx, [[box.l, Y(B.mean)], [box.l + box.w, Y(B.mean)]], c.fa, 1.2, [5, 3]);
      bgTxt(ctx, tr("offset ", "offset ") + B.mean + tr(" mV, 붉은 띠 = ± standard deviation ", " mV, red band = ± standard deviation ") + B.sd + " mV = noise", box.l + 6, box.t + 12, { color: c.fa, w: "600", size: 11.5 }, c.bg);
    }
  });
  function upd() {
    $("r10").textContent = `${tr("기록: Digilent WaveForms, 400 kHz로 8192점 (20.5 ms). detector channel만 그림", "Recording: Digilent WaveForms, 8192 samples at 400 kHz (20.5 ms). Only the detector channel is shown")}\n` +
      `${tr("신호", "signal")} = ${Lg.mean} − ${B.mean} = ${SIG} mV · noise ≈ ${B.sd} mV → S/N = ${SIG} / ${B.sd} ≈ ${Math.round(SIG / B.sd / 10) * 10}`;
    paint(f);
  }
  bindSeg("g10", v => { S.view = v; upd(); });
  upd();
})();
