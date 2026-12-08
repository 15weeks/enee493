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
  if (e >= -2 && e <= 3) { const s = v.toPrecision(d + 1); return s.includes(".") && !s.includes("e") ? s.replace(/\.?0+$/, "") : s; }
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

/* ───────────── 1절: photon 사다리와 photon 흐름 / §1 photon ladder and stream ───────────── */
(function () {
  const S = { od: 8, lam: 532, play: true, xs: [], gap: 0, Lw: 30, run: 0 };
  const rng = makeRng(2026);
  const rate = () => 1e-3 * Math.pow(10, -S.od) / photonJ(S.lam);
  const expGap = dz => -dz * Math.log(1 - rng.u());
  // 창 길이: 평균 간격의 약 12배를 보기 좋은 숫자로
  // Window length: about 12 mean spacings, rounded to a nice number
  function niceLen(x) { const e = Math.floor(LOG10(x)), m = x / Math.pow(10, e); return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * Math.pow(10, e); }
  function reset() {
    const dz = PL_C / rate();
    S.Lw = niceLen(dz * 12); S.xs = [];
    if (dz < S.Lw / 400) return;
    let x = expGap(dz); while (x < S.Lw) { S.xs.push(x); x += expGap(dz); }
    S.gap = expGap(dz); S.run = 0;
  }
  function step(dt) {
    if (!S.play) return;
    const dz = PL_C / rate(); if (dz < S.Lw / 400) return;
    const v = S.Lw / 5; // 화면을 5초에 지난다 / crosses the window in 5 s
    S.xs = S.xs.map(x => x + v * dt).filter(x => x < S.Lw);
    S.run += v * dt;
    while (S.run >= S.gap) { S.run -= S.gap; S.xs.push(S.run); S.gap = expGap(dz); }
  }
  const zones = () => [
    { a: 10, b: 16.5, c: "--sigwash", t: tr("classical detector: power meter, photodiode (대략 nW 이상)", "Classical detectors: power meter, photodiode (roughly nW and up)") },
    { a: LOG10(3e6), b: 10, c: "fa", t: tr("SPD에 너무 많음: 3×10⁶/s 넘으면 즉시 끈다", "Too much for the SPD: switch off above 3×10⁶/s") },
    { a: 6, b: LOG10(3e6), c: "miss", t: tr("SPD 한계 근처", "Near the SPD limit") },
    { a: 3, b: 6, c: "--okwash", t: tr("SPD로 photon 하나씩 센다 (10³–10⁶/s)", "SPD counts photons one by one (10³–10⁶/s)") },
    { a: 0, b: 3, c: "--wash", t: tr("laser를 막았을 때의 배경 (< 10³/s 이어야)", "Background with the laser blocked (should be < 10³/s)") }
  ];
  const f = fig("cv1", w => (w >= 640 ? 320 : 470), (ctx, w, h, c) => {
    const wide = w >= 640, N = rate(), dz = PL_C / N;
    const L = wide ? { x: 0, y: 0, w: w * 0.42, h } : { x: 0, y: 0, w, h: 280 };
    const R = wide ? { x: w * 0.42 + 16, y: 0, w: w * 0.58 - 16, h } : { x: 0, y: 292, w, h: h - 292 };
    // 사다리 / ladder
    const box = { l: L.x + 46, t: L.y + 22, w: L.w - 56, h: L.h - 44 };
    const { Y } = axes(ctx, c, box, [0, 1], [0, 16.5], { yt: [0, 3, 6, 9, 12, 15].map(v => [v, "10" + String(v).split("").map(ch => SUP[ch]).join("")]), grid: false, ylabel: tr("photon / s", "photons / s") });
    zones().forEach(z => {
      const fill = z.c.startsWith("--") ? c[z.c === "--sigwash" ? "sigwash" : z.c === "--okwash" ? "okwash" : "wash"] : c[z.c];
      ctx.save(); ctx.globalAlpha = z.c.startsWith("--") ? 1 : 0.18; ctx.fillStyle = fill; ctx.fillRect(box.l + 1, Y(z.b), box.w - 1, Y(z.a) - Y(z.b)); ctx.restore();
      const words = z.t; const yy = (Y(z.a) + Y(z.b)) / 2 + 4;
      if (Y(z.a) - Y(z.b) > 13) txt(ctx, words, box.l + 6, yy, { color: c.ink, size: wide ? 10.3 : 10.8 });
    });
    const yN = Y(Math.min(16.4, Math.max(0, LOG10(N))));
    line(ctx, [[box.l, yN], [box.l + box.w, yN]], wlColor(S.lam), 3);
    dot(ctx, box.l + box.w, yN, 5, wlColor(S.lam), c.ink);
    txt(ctx, tr("지금", "now") + " " + sci(N) + "/s", box.l + box.w - 4, yN - 6, { color: c.ink, w: "700", align: "right", size: 11.5 });
    // 흐름 / stream
    const sb = { l: R.x + 8, t: R.y + 40, w: R.w - 16, h: R.h - 96 };
    txt(ctx, tr("광선 한 토막을 멈춰 놓고 본 photon들 (slow motion)", "A stretch of the beam, frozen in slow motion"), R.x + 8, R.y + 16, { color: c.ink, w: "600", size: 12.5 });
    const mid = sb.t + sb.h / 2;
    ctx.save(); ctx.fillStyle = c.wash; ctx.fillRect(sb.l, sb.t, sb.w, sb.h); ctx.restore();
    if (dz < S.Lw / 400) {
      const g = ctx.createLinearGradient(0, sb.t, 0, sb.t + sb.h);
      g.addColorStop(0, wlColor(S.lam, 0)); g.addColorStop(0.5, wlColor(S.lam, 0.9)); g.addColorStop(1, wlColor(S.lam, 0));
      ctx.fillStyle = g; ctx.fillRect(sb.l, mid - 16, sb.w, 32);
      txt(ctx, tr("photon 간격 ", "Photon spacing ") + fmtL(dz) + tr(" → 너무 촘촘해서 연속된 beam", " → so dense it is a continuous beam"), sb.l + sb.w / 2, sb.t + 22, { color: c.ink, align: "center", size: 12 });
    } else {
      line(ctx, [[sb.l, mid], [sb.l + sb.w, mid]], c.line, 1, [4, 4]);
      const X = x => sb.l + x / S.Lw * sb.w;
      S.xs.forEach(x => {
        const px = X(x);
        if (!visible(S.lam)) { dot(ctx, px, mid, 6, null, wlColor(S.lam)); ctx.save(); ctx.setLineDash([2, 2]); dot(ctx, px, mid, 9, null, wlColor(S.lam)); ctx.restore(); }
        else { const g = ctx.createRadialGradient(px, mid, 0, px, mid, 11); g.addColorStop(0, wlColor(S.lam, 1)); g.addColorStop(1, wlColor(S.lam, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, mid, 11, 0, 7); ctx.fill(); dot(ctx, px, mid, 3.5, wlColor(S.lam)); }
      });
      // 0.2 m interferometer 크기 / 0.2 m interferometer size
      const wI = Math.max(3, Math.min(0.2 / S.Lw * sb.w, sb.w - 4));
      ctx.save(); ctx.fillStyle = c.vio; ctx.globalAlpha = 0.12; ctx.fillRect(sb.l + 2, sb.t + 6, wI, sb.h - 12); ctx.globalAlpha = 1; ctx.strokeStyle = c.vio; ctx.lineWidth = 1.5; ctx.strokeRect(sb.l + 2, sb.t + 6, wI, sb.h - 12); ctx.restore();
      txt(ctx, tr("← interferometer 0.2 m", "← 0.2 m interferometer") + (0.2 / S.Lw * sb.w < 6 ? tr(" (이 축척에서는 얇은 선)", " (a thin line at this scale)") : ""), sb.l + wI + 8, sb.t + sb.h - 10, { color: c.vio, size: 10.5, w: "600" });
    }
    // 자 / ruler
    const ry = sb.t + sb.h + 18; line(ctx, [[sb.l, ry], [sb.l + sb.w, ry]], c.muted, 1.2);
    for (let i = 0; i <= 5; i++) { const x = sb.l + i / 5 * sb.w; line(ctx, [[x, ry - 4], [x, ry + 4]], c.muted, 1.2); txt(ctx, fmtL(S.Lw * i / 5), x, ry + 16, { color: c.muted, align: i === 0 ? "left" : i === 5 ? "right" : "center", mono: true, size: 10.5 }); }
    txt(ctx, tr("빛은 이 길이를 ", "Light crosses this in ") + fmtT(S.Lw / PL_C) + tr("에 지난다", ""), sb.l + sb.w, sb.t - 8, { color: c.muted, align: "right", size: 10.8 });
  });
  const an = animate(f, step, () => S.play);
  function upd() {
    const N = rate(), P = 1e-3 * Math.pow(10, -S.od), dz = PL_C / N;
    let st;
    if (N > 1e10) st = tr("→ power meter나 photodiode로 측정한다", "→ measure with a power meter or photodiode");
    else if (N > 3e6) st = tr("→ classical detector에는 너무 약하고 SPD에는 너무 많다. SPD를 켜면 안 된다 (3×10⁶/s 넘음)", "→ too weak for classical detectors, too much for the SPD. Do not switch the SPD on (above 3×10⁶/s)");
    else if (N > 1e6) st = tr("→ SPD 한계 근처: 더 줄이는 것이 안전", "→ near the SPD limit: dim further to be safe");
    else if (N > 1e3) st = tr("→ SPD로 photon을 하나씩 센다", "→ the SPD counts photons one by one");
    else st = tr("→ 배경(dark count, 새는 빛)과 비슷하다", "→ comparable to the background (dark counts, stray light)");
    $("r1").textContent = `OD ${S.od} → ${tr("투과", "transmission")} ${sci(Math.pow(10, -S.od))} · power ${fmtP(P)} (${tr("1 mW에서 시작", "starting from 1 mW")})\n` +
      `${tr("photon 수", "photon rate")} ${sci(N)} /s · ${tr("평균 간격", "mean spacing")} ${fmtT(1 / N)} = ${fmtL(dz)}\n` +
      `${tr("0.2 m 경로 안의 평균 photon 수", "mean photons inside a 0.2 m path")} ${sci(0.2 / dz)}\n${st}`;
    reset(); paint(f); an.kick();
  }
  bindRange("i1od", "o1od", v => v.toFixed(1), v => { S.od = v; upd(); });
  bindSeg("g1lam", v => { S.lam = +v; upd(); });
  $("b1play").addEventListener("click", e => { S.play = !S.play; setPressed(e.currentTarget, !S.play); e.currentTarget.textContent = S.play ? tr("멈춤", "Pause") : tr("재생", "Play"); an.kick(); });
  S.od = +$("i1od").value; upd();
})();

/* ───────────── 2절: laser cavity와 L–I 곡선 / §2 laser cavity and L–I curve ───────────── */
(function () {
  // 예시 model: threshold 30 mA, slope 1 mW/mA, threshold 아래 자발 방출 0.0015 mW/mA
  // Illustrative model: threshold 30 mA, slope 1 mW/mA, spontaneous emission 0.0015 mW/mA below threshold
  const ITH = 30, SLOPE = 1.0, SP = 0.0015, LAM = 405;
  const S = { I: 20, ph: [], sp: [], atoms: [], t: 0 };
  const rng = makeRng(7);
  const P = I => SP * Math.min(I, ITH) + Math.max(0, I - ITH) * SLOPE;
  for (let i = 0; i < 26; i++) S.atoms.push({ x: 0.12 + 0.76 * rng.u(), y: 0.15 + 0.7 * rng.u(), ex: rng.u() < 0.3 });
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
  const f = fig("cv2", w => (w >= 640 ? 270 : 470), (ctx, w, h, c) => {
    const wide = w >= 640;
    const A = wide ? { x: 0, y: 0, w: w * 0.5 - 8, h } : { x: 0, y: 0, w, h: 210 };
    const B = wide ? { x: w * 0.5 + 8, y: 0, w: w * 0.5 - 8, h } : { x: 0, y: 222, w, h: h - 222 };
    // cavity
    const cx = A.x + 34, cw = A.w - 110, cy = A.y + 44, ch = A.h - 92;
    txt(ctx, tr("laser 속 (cavity)", "Inside the laser (cavity)"), A.x + 4, A.y + 16, { color: c.ink, w: "600", size: 12.5 });
    ctx.save(); ctx.fillStyle = c.wash; ctx.fillRect(cx, cy, cw, ch); ctx.restore();
    ctx.save(); ctx.fillStyle = c.muted; ctx.fillRect(cx - 10, cy - 6, 8, ch + 12); ctx.globalAlpha = 0.55; ctx.fillRect(cx + cw + 2, cy - 6, 8, ch + 12); ctx.restore();
    txt(ctx, tr("HR 거울", "HR mirror"), cx - 12, cy + ch + 22, { color: c.muted, size: 10.5 });
    txt(ctx, tr("OC 거울 (일부 투과)", "OC mirror (partly transmits)"), cx + cw + 10, cy + ch + 22, { color: c.muted, size: 10.5, align: "right" });
    txt(ctx, tr("gain medium (전류로 들뜸)", "gain medium (pumped by current)"), cx + cw / 2, cy - 10, { color: c.muted, size: 10.5, align: "center" });
    S.atoms.forEach(a => { const x = cx + a.x * cw, y = cy + a.y * ch; dot(ctx, x, y, 4.2, a.ex ? c.sig : null, a.ex ? null : c.muted); });
    S.sp.forEach(s => { const r = 6 + s.life * 40, x = cx + s.x * cw + Math.cos(s.a) * r, y = cy + s.y * ch + Math.sin(s.a) * r; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - s.life / 0.9); dot(ctx, x, y, 2.6, wlColor(LAM)); ctx.restore(); });
    S.ph.forEach(p => { const x = cx + p.x * cw, y = cy + p.y * ch; ctx.save(); ctx.strokeStyle = wlColor(LAM); ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k <= 14; k++) { const xx = x - p.d * k, yy = y + 3 * Math.sin(k * 0.9 + S.t * 18); k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); ctx.restore(); });
    const pw = P(S.I), above = S.I > ITH;
    if (above) { const g = ctx.createLinearGradient(cx + cw + 10, 0, A.x + A.w, 0); g.addColorStop(0, wlColor(LAM, Math.min(1, 0.25 + pw / 25))); g.addColorStop(1, wlColor(LAM, 0.15)); ctx.fillStyle = g; ctx.fillRect(cx + cw + 10, cy + ch / 2 - 6, A.x + A.w - cx - cw - 10, 12); }
    txt(ctx, above ? tr("유도 방출 → 한 방향, 한 색의 beam", "Stimulated emission → one direction, one colour") : tr("자발 방출 → 사방으로 조금 (LED처럼)", "Spontaneous emission → a little, in all directions (like an LED)"), A.x + 4, A.y + A.h - 8, { color: above ? c.ok : c.muted, w: "600", size: 11.3 });
    // L–I
    const box = { l: B.x + 44, t: B.y + 24, w: B.w - 60, h: B.h - 64 };
    const { X, Y } = axes(ctx, c, box, [0, 60], [0, 30], { xt: [0, 10, 20, 30, 40, 50, 60], yt: [0, 10, 20, 30], xlabel: tr("전류 I (mA)", "current I (mA)"), ylabel: tr("출력 P (mW)", "output P (mW)"), title: tr("L–I 곡선 (예시 model)", "L–I curve (illustrative model)") });
    const pts = []; for (let i = 0; i <= 120; i++) { const I = i / 2; pts.push([X(I), Y(P(I))]); }
    line(ctx, pts, c.sig, 2.2);
    line(ctx, [[X(ITH), Y(0)], [X(ITH), Y(30)]], c.fa, 1, [4, 4]);
    txt(ctx, "I_th = 30 mA", X(ITH) + 4, Y(27), { color: c.fa, size: 11, mono: true });
    dot(ctx, X(S.I), Y(Math.min(30, pw)), 6, c.miss, c.ink);
  });
  const an = animate(f, step);
  function upd() {
    const pw = P(S.I);
    $("r2").textContent = `I = ${S.I.toFixed(0)} mA → P = ${pw < 0.1 ? pw.toFixed(3) : pw.toFixed(1)} mW\n` +
      (S.I > ITH ? tr(`threshold 위: 전류 1 mA마다 ${SLOPE} mW씩 는다 (slope efficiency). 50 mA면 약 20 mW = Lab 2.3의 HOM pump`, `Above threshold: each extra mA adds ${SLOPE} mW (slope efficiency). 50 mA gives about 20 mW = the HOM pump in Lab 2.3`)
        : tr("threshold 아래: 빛이 아주 조금 (Lab 2.1: 20 mA 근처에서 card에 희미하게 보인다)", "Below threshold: very little light (Lab 2.1: faintly visible on a card near 20 mA)"));
    paint(f); an.kick();
  }
  bindRange("i2I", "o2I", v => v.toFixed(0) + " mA", v => { S.I = v; upd(); });
  S.I = +$("i2I").value; upd();
})();

/* ───────────── 2절: DPSS laser 안의 빛 / §2 light inside a DPSS laser ───────────── */
(function () {
  const S = { ir: true, bp: false, ph: [], t: 0 };
  const rng = makeRng(11);
  const GREEN = 0.884, LEAK = 1.6, TBP = 0.97;
  const stages = () => [
    { nm: 808, t: tr("pump laser diode", "pump laser diode"), s: "808 nm" },
    { nm: 1064, t: "Nd:YVO₄", s: "808 → 1064 nm" },
    { nm: 532, t: "KTP", s: tr("1064 → 532 nm (2배)", "1064 → 532 nm (doubling)") },
    { nm: 0, t: tr("IR filter", "IR filter"), s: tr("IR 막기", "blocks IR") }
  ];
  function step(dt) {
    S.t += dt;
    if (rng.u() < dt * 18) S.ph.push({ x: 0, y: 0.5 + (rng.u() - 0.5) * 0.4, k: rng.u() });
    S.ph.forEach(p => { p.x += dt * 0.22; });
    S.ph = S.ph.filter(p => p.x < 1.02);
  }
  // 위치 x(0–1)에서 photon의 wavelength: pump → crystal → KTP → filter
  // Wavelength of a photon at position x (0–1): pump → crystal → KTP → filter
  function nmAt(p) {
    if (p.x < 0.27) return 808;
    if (p.x < 0.45) return p.k < 0.15 ? 808 : 1064;
    if (p.x < 0.63) return p.k < 0.15 ? 808 : p.k < 0.55 ? 1064 : 532;
    if (!S.ir && p.x >= 0.63) return p.k < 0.15 ? 808 : p.k < 0.55 ? 1064 : 532;
    return p.k < 0.55 ? null : 532;
  }
  const f = fig("cv3", w => (w >= 640 ? 230 : 300), (ctx, w, h, c) => {
    const l = 10, r = w - 10, mid = 74, W = r - l;
    const xs = [0.13, 0.36, 0.54, 0.7], bw = Math.max(54, W * 0.11);
    line(ctx, [[l, mid], [r - 70, mid]], c.line, 1, [3, 4]);
    S.ph.forEach(p => {
      const nm = nmAt(p); if (!nm) return;
      const x = l + p.x * (W - 70), y = mid + (p.y - 0.5) * 50;
      if (nm === 532) dot(ctx, x, y, 3.6, wlColor(532)); else { ctx.save(); ctx.setLineDash([2, 2]); dot(ctx, x, y, 3.8, null, nm === 808 ? "#b84a3a" : "#7a2020"); ctx.restore(); }
    });
    stages().forEach((s, i) => {
      if (i === 3 && !S.ir) return;
      const x = l + xs[i] * (W - 70) - bw / 2;
      ctx.save(); ctx.fillStyle = c.bg; ctx.strokeStyle = i === 3 ? c.fa : c.muted; ctx.lineWidth = 1.3; ctx.globalAlpha = 0.92; ctx.fillRect(x, mid - 30, bw, 60); ctx.globalAlpha = 1; ctx.strokeRect(x, mid - 30, bw, 60); ctx.restore();
      txt(ctx, s.t, x + bw / 2, mid - 4, { color: c.ink, w: "600", size: 11, align: "center" });
      txt(ctx, s.s, x + bw / 2, mid + 50, { color: c.muted, size: 10.3, align: "center" });
    });
    if (!S.ir) txt(ctx, tr("IR filter 없음!", "No IR filter!"), l + xs[3] * (W - 70), mid - 38, { color: c.fa, w: "700", size: 11.5, align: "center" });
    // 측정 / measurement
    const mx = r - 62;
    if (S.bp) { ctx.save(); ctx.fillStyle = wlColor(532, 0.35); ctx.fillRect(mx - 16, mid - 24, 8, 48); ctx.restore(); txt(ctx, tr("532 nm filter", "532 nm filter"), mx - 12, mid - 30, { color: c.ok, size: 10, align: "center" }); }
    ctx.save(); ctx.fillStyle = c.fa; ctx.globalAlpha = 0.85; ctx.fillRect(mx, mid - 26, 52, 52); ctx.restore();
    txt(ctx, tr("power", "power"), mx + 26, mid - 6, { color: "#fff", w: "700", size: 10.5, align: "center" }); txt(ctx, tr("meter", "meter"), mx + 26, mid + 8, { color: "#fff", w: "700", size: 10.5, align: "center" });
    // 범례 / legend
    const ly = h - 22; let x = l;
    [[532, tr("532 nm 초록 (보임)", "532 nm green (visible)")], [1064, tr("1064 nm IR (안 보임)", "1064 nm IR (invisible)")], [808, tr("808 nm IR (안 보임)", "808 nm IR (invisible)")]].forEach(([nm, s]) => {
      if (nm === 532) dot(ctx, x + 5, ly - 4, 4, wlColor(532)); else { ctx.save(); ctx.setLineDash([2, 2]); dot(ctx, x + 5, ly - 4, 4.2, null, nm === 808 ? "#b84a3a" : "#7a2020"); ctx.restore(); }
      txt(ctx, s, x + 14, ly, { color: c.muted, size: 10.8 }); x += Math.min(190, (w - 20) / 3);
    });
  });
  const an = animate(f, step);
  function upd() {
    const ir = S.ir ? 0 : LEAK, noBp = GREEN + ir, withBp = GREEN * TBP, rd = S.bp ? withBp : noBp, ch = (noBp - withBp) / noBp * 100;
    $("r3").textContent = `${tr("meter 읽음", "meter reads")} ${rd.toFixed(3)} mW  (${tr("532 nm filter", "532 nm filter")} ${S.bp ? tr("있음", "in") : tr("없음", "out")})\n` +
      `${tr("filter를 넣으면 읽음이", "Adding the filter changes the reading by")} ${ch.toFixed(0)} %${tr(" 바뀐다", "")} → ` +
      (ch < 5 ? tr("5% 미만: 순수한 532 nm. 써도 된다", "under 5%: pure 532 nm. OK to use") : tr("5% 넘음: 안 보이는 IR이 섞였다. 이 laser는 쓰지 않는다", "over 5%: invisible IR is mixed in. Do not use this laser")) +
      `\n${tr("(예시 값: 초록 0.884 mW, 새는 IR 1.6 mW, filter 투과 97%. meter가 모든 wavelength를 같게 잰다고 단순화)", "(Example values: green 0.884 mW, leaking IR 1.6 mW, filter transmission 97%. Simplified: the meter reads all wavelengths equally)")}`;
    paint(f); an.kick();
  }
  $("b3ir").addEventListener("click", e => { S.ir = !S.ir; setPressed(e.currentTarget, !S.ir); upd(); });
  $("b3bp").addEventListener("click", e => { S.bp = !S.bp; setPressed(e.currentTarget, S.bp); upd(); });
  upd();
})();

/* ───────────── 3절: laser class 지도 / §3 laser-class map ───────────── */
(function () {
  const LAS = [
    { id: "g532", nm: 532, P: 1e-3, name: tr("532 nm 초록 pointer (DPSS)", "532 nm green pointer (DPSS)"), cls: "2", info: tr("Class 2 (보이는 빛, ≤ 1 mW). 눈 깜빡임(약 0.25 s)이 보호해 준다. 그래도 일부러 보지 말고, 반사면에 겨누지 않는다. 쓰는 곳: Lab 1.1–1.4.", "Class 2 (visible, ≤ 1 mW). The blink reflex (about 0.25 s) protects you. Still, never stare and never aim at reflective surfaces. Used in Labs 1.1–1.4.") },
    { id: "ff650", nm: 650, P: 1e-3, name: tr("650 nm fault finder (빨간 정렬용)", "650 nm fault finder (red, for alignment)"), cls: "2–3R", info: tr("Class 2 또는 3R. fiber 끝을 들여다보지 않는다. fiber에 꽂은 뒤 켜고, 끈 뒤 뺀다. 쓰는 곳: collimator 정렬.", "Class 2 or 3R. Never look into a fiber end. Connect before switching on; switch off before disconnecting. Used to align collimators.") },
    { id: "g520", nm: 520, P: 5e-3, name: tr("520 nm 초록 (< 5 mW)", "520 nm green (< 5 mW)"), cls: "3R", info: tr("Class 3R (1–5 mW). 눈에 바로 들어가면 위험할 수 있다. 직접 보지 않는다.", "Class 3R (1–5 mW). Can be hazardous straight into the eye. Avoid direct exposure.") },
    { id: "v405", nm: 405, P: 20e-3, name: tr("405 nm 보라 diode (< 20 mW)", "405 nm violet diode (< 20 mW)"), cls: "3B", info: tr("Class 3B (5–500 mW). 직접 빛과 거울 반사 모두 눈을 다치게 한다. 정렬은 1 mW 이하로 낮춰서 하고, 20 mW로 올릴 때는 상자를 닫는다(Lab 2.3). 쓰는 곳: SHG 정렬, SPDC pump.", "Class 3B (5–500 mW). Direct and mirror-reflected beams injure the eye. Align below 1 mW; close the box before raising to 20 mW (Lab 2.3). Used for SHG alignment and as the SPDC pump.") },
    { id: "ir810", nm: 810, P: 20e-3, name: tr("810 nm 근적외선 diode (< 20 mW)", "810 nm near-IR diode (< 20 mW)"), cls: tr("3B, 안 보임", "3B, invisible"), info: tr("Class 3B이고 눈에 안 보인다. 그래서 눈을 감는 반사가 일어나지 않는다. card(IR viewer)나 camera로 경로를 확인한다. 쓰는 곳: SHG pump (Lab 2.1).", "Class 3B and invisible, so the blink reflex never triggers. Track it with a viewer card or a camera. Used as the SHG pump (Lab 2.1).") },
    { id: "q800", nm: 800, P: 3e-3, name: tr("QKD 800 nm (fiber 안, 수 mW)", "QKD 800 nm (in fiber, a few mW)"), cls: tr("fiber 안", "in fiber"), info: tr("모든 빛이 fiber 안에 있다. air gap attenuator에서만 빠르게 퍼지는 약한 빛이 나온다(눈에 안전한 수준). 켜진 fiber 끝을 몇 inch 안에서 보지 않는다. 쓰는 곳: Lab 3.", "All light stays in fiber; only the air-gap attenuator exposes a fast-diverging, eye-safe beam. Do not view a live fiber end from closer than a few inches. Used in Lab 3.") }
  ];
  const S = { sel: "v405" };
  const ZONES = [
    { a: -7, b: LOG10(0.4e-6), k: "1", c: "muted" }, { a: LOG10(0.4e-6), b: -3, k: "2", c: "ok" }, { a: -3, b: LOG10(5e-3), k: "3R", c: "miss" },
    { a: LOG10(5e-3), b: LOG10(0.5), k: "3B", c: "fa" }, { a: LOG10(0.5), b: 0, k: "4", c: "vio" }
  ];
  const f = fig("cv4", w => (w >= 640 ? 280 : 330), (ctx, w, h, c) => {
    const box = { l: 18, t: 40, w: w - 36, h: 40 };
    const X = v => box.l + (v + 7) / 7 * box.w;
    txt(ctx, tr("laser class (ANSI Z136.1), CW 출력 기준", "Laser class (ANSI Z136.1), by CW output power"), box.l, 18, { color: c.ink, w: "600", size: 12.5 });
    ZONES.forEach(z => { ctx.save(); ctx.globalAlpha = 0.2; ctx.fillStyle = c[z.c]; ctx.fillRect(X(z.a), box.t, X(z.b) - X(z.a), box.h); ctx.restore(); txt(ctx, "Class " + z.k, (X(z.a) + X(z.b)) / 2, box.t + 25, { color: c[z.c], w: "700", size: X(z.b) - X(z.a) > 60 ? 12 : 10.5, align: "center" }); });
    [[-6, "1 µW"], [-5, "10 µW"], [-4, "0.1 mW"], [-3, "1 mW"], [-2, "10 mW"], [-1, "0.1 W"], [0, "1 W"]].forEach(([v, s]) => { line(ctx, [[X(v), box.t + box.h], [X(v), box.t + box.h + 5]], c.muted, 1); txt(ctx, s, X(v), box.t + box.h + 17, { color: c.muted, align: "center", mono: true, size: 10.3 }); });
    // laser 표시 / laser markers
    LAS.forEach((L, i) => {
      const x = X(LOG10(L.P)), y = box.t + box.h + 34 + i * (w >= 640 ? 26 : 30), on = L.id === S.sel;
      line(ctx, [[x, box.t + box.h], [x, y - 8]], on ? c.ink : c.line, on ? 2 : 1);
      dot(ctx, x, y - 4, on ? 7 : 5, visible(L.nm) ? wlColor(L.nm) : null, visible(L.nm) ? (on ? c.ink : null) : wlColor(L.nm));
      const right = x < w * 0.6;
      txt(ctx, L.name, x + (right ? 10 : -10), y, { color: on ? c.ink : c.muted, w: on ? "700" : "400", size: 11, align: right ? "left" : "right" });
      L._hit = { x, y: y - 4 };
    });
  });
  function upd() {
    const L = LAS.find(x => x.id === S.sel);
    $("r4").textContent = `${L.name} → ${tr("class", "class")} ${L.cls}\n${L.info}`;
    paint(f);
    document.querySelectorAll("#g4 button").forEach(b => setPressed(b, b.dataset.v === S.sel));
  }
  bindSeg("g4", v => { S.sel = v; upd(); });
  f.cv.addEventListener("click", ev => {
    const r = f.cv.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    let best = null, bd = 400; LAS.forEach(L => { if (!L._hit) return; const d = (L._hit.x - x) ** 2 + (L._hit.y - y) ** 2; if (d < bd) { bd = d; best = L; } });
    if (best) { S.sel = best.id; upd(); }
  });
  upd();
})();

/* ───────────── 4절: photon 하나의 에너지 / §4 energy of one photon ───────────── */
(function () {
  const S = { lam: 532, lp: -3 };
  const MARK = [405, 520, 532, 650, 810, 1064, 1550];
  const f = fig("cv5", w => (w >= 640 ? 250 : 290), (ctx, w, h, c) => {
    const l = 46, r = w - 14, X = nm => l + (nm - 350) / (1600 - 350) * (r - l);
    // 띠 / strip
    for (let nm = 350; nm < 1600; nm += 2) { ctx.fillStyle = nm > 700 ? `rgba(110,30,30,${Math.max(0.12, 0.6 - (nm - 700) / 1800)})` : nm < 380 ? "rgba(90,40,140,0.35)" : wlColor(nm); ctx.fillRect(X(nm), 16, X(nm + 2) - X(nm) + 0.6, 18); }
    txt(ctx, tr("보이는 빛", "visible"), X(550), 12, { color: c.muted, size: 10.5, align: "center" });
    txt(ctx, tr("근적외선 (안 보임)", "near infrared (invisible)"), X(1100), 12, { color: c.muted, size: 10.5, align: "center" });
    MARK.forEach(nm => { line(ctx, [[X(nm), 34], [X(nm), 40]], c.ink, 1); txt(ctx, String(nm), X(nm), 50, { color: c.muted, size: 9.8, align: "center", mono: true }); });
    // 에너지 곡선 / energy curve
    const box = { l, t: 72, w: r - l, h: h - 112 };
    const { X: XX, Y } = axes(ctx, c, box, [350, 1600], [0, 3.6], { xt: [400, 600, 800, 1000, 1200, 1400, 1600], yt: [0, 1, 2, 3], xlabel: tr("wavelength λ (nm)", "wavelength λ (nm)"), ylabel: tr("photon 에너지 (eV)", "photon energy (eV)") });
    const pts = []; for (let nm = 350; nm <= 1600; nm += 5) pts.push([XX(nm), Y(1239.84 / nm)]);
    line(ctx, pts, c.sig, 2.2);
    const E = 1239.84 / S.lam;
    line(ctx, [[XX(S.lam), Y(0)], [XX(S.lam), Y(E)]], c.miss, 1, [3, 3]);
    dot(ctx, XX(S.lam), Y(E), 6, visible(S.lam) ? wlColor(S.lam) : c.fa, c.ink);
    line(ctx, [[X(S.lam), 12], [X(S.lam), 38]], c.ink, 2.5);
    txt(ctx, E.toFixed(2) + " eV", XX(S.lam) + (S.lam < 1300 ? 9 : -9), Y(E) - 8, { color: c.ink, w: "700", size: 12, align: S.lam < 1300 ? "left" : "right", mono: true });
  });
  function upd() {
    const E = photonJ(S.lam), P = Math.pow(10, S.lp), N = P / E, N532 = P / photonJ(532);
    $("r5").textContent = `λ = ${S.lam} nm → E = hc/λ = ${sci(E)} J = ${(E / PL_Q).toFixed(3)} eV\n` +
      `P = ${fmtP(P)} → ${tr("photon 수", "photon rate")} = P/E = ${sci(N)} /s\n` +
      `${tr("같은 power의 532 nm보다", "Compared with 532 nm at the same power:")} ×${(N / N532).toFixed(2)}${tr(" 배", "")}`;
    paint(f);
  }
  bindRange("i5lam", "o5lam", v => v.toFixed(0) + " nm", v => { S.lam = v; upd(); });
  bindRange("i5p", "o5p", v => fmtP(Math.pow(10, v)), v => { S.lp = v; upd(); });
  S.lam = +$("i5lam").value; S.lp = +$("i5p").value; upd();
})();

/* ───────────── 5절: responsivity / §5 responsivity ───────────── */
(function () {
  const RS = CH01_DATA.resp;
  const R = nm => { if (nm <= RS[0][0]) return RS[0][1]; for (let i = 1; i < RS.length; i++) if (nm <= RS[i][0]) { const [a, ra] = RS[i - 1], [b, rb] = RS[i]; return ra + (rb - ra) * (nm - a) / (b - a); } return RS[RS.length - 1][1]; };
  const S = { lam: 405, set: 532 };
  const f = fig("cv6", w => (w >= 640 ? 280 : 300), (ctx, w, h, c) => {
    const box = { l: 52, t: 26, w: w - 72, h: h - 66 };
    const { X, Y } = axes(ctx, c, box, [350, 1100], [0, 0.9], { xt: [400, 500, 600, 700, 800, 900, 1000, 1100], yt: [0, 0.2, 0.4, 0.6, 0.8], xlabel: tr("wavelength λ (nm)", "wavelength λ (nm)"), ylabel: "R (A/W)" });
    const ideal = []; for (let nm = 350; nm <= 1100; nm += 10) ideal.push([X(nm), Y(nm / 1239.84)]);
    line(ctx, ideal, c.muted, 1.4, [5, 4]);
    txt(ctx, tr("이상적 (η = 1)", "ideal (η = 1)"), X(1000), Y(1000 / 1239.84) - 8, { color: c.muted, size: 10.8, align: "right" });
    line(ctx, RS.map(([nm, r]) => [X(nm), Y(r)]), c.sig, 2.4);
    txt(ctx, "PDA36A2 (Si)", X(700), Y(R(700)) - 12, { color: c.sig, w: "600", size: 11.5 });
    const st = S.set === 0 ? S.lam : S.set;
    line(ctx, [[X(S.lam), Y(0)], [X(S.lam), Y(R(S.lam))]], c.ok, 1, [3, 3]);
    dot(ctx, X(S.lam), Y(R(S.lam)), 6.5, visible(S.lam) ? wlColor(S.lam) : c.ok, c.ink);
    txt(ctx, tr("실제 빛", "real light"), X(S.lam) + 10, Y(R(S.lam)) - 8, { color: c.ok, size: 10.8, align: "left", w: "600" });
    if (st !== S.lam) { dot(ctx, X(st), Y(R(st)), 6, null, c.miss); txt(ctx, tr("meter 설정", "meter setting"), X(st), Y(R(st)) - 12, { color: c.miss, size: 10.8, align: "center", w: "600" }); }
  });
  function upd() {
    const st = S.set === 0 ? S.lam : S.set, r = R(S.lam), eta = r * 1239.84 / S.lam, rd = r / R(st) * 100;
    $("r6").textContent = `λ = ${S.lam} nm: R = ${r.toFixed(3)} A/W → 1 mW ${tr("이면 전류", "gives")} ${r.toFixed(3)} mA, ${tr("quantum efficiency", "quantum efficiency")} η = ${eta.toFixed(2)} (${tr("photon 100개 중", "of 100 photons,")} ${Math.round(eta * 100)}${tr("개가 전자 하나씩", " each give one electron")})\n` +
      tr(`meter를 ${st} nm에 맞추면 읽음 = 실제 power의 ${rd.toFixed(0)}%`, `Meter set to ${st} nm → reading = ${rd.toFixed(0)}% of the true power`) + (Math.abs(rd - 100) > 5 ? tr("  ← wavelength 설정이 틀렸다!", "  ← wrong wavelength setting!") : "");
    paint(f);
  }
  bindRange("i6lam", "o6lam", v => v.toFixed(0) + " nm", v => { S.lam = v; upd(); });
  bindSeg("g6set", v => { S.set = +v; upd(); });
  S.lam = +$("i6lam").value; upd();
})();

/* ───────────── 6절: ND filter 쌓기 / §6 stacking ND filters ───────────── */
(function () {
  const FIL = [{ id: "n05", od: 0.5 }, { id: "n1", od: 1 }, { id: "n2", od: 2 }, { id: "n3", od: 3 }, { id: "n4a", od: 4 }, { id: "n4b", od: 4 }];
  const S = { on: new Set(["n4a", "n4b"]) };
  const f = fig("cv7", w => (w >= 640 ? 210 : 250), (ctx, w, h, c) => {
    const used = FIL.filter(F => S.on.has(F.id)), n = Math.max(1, used.length);
    const l = 14, r = w - 14, mid = 92, lx = l + 70, mx = r - 70;
    // laser
    ctx.save(); ctx.fillStyle = c.ink; ctx.fillRect(l, mid - 16, 60, 32); ctx.restore(); txt(ctx, "laser", l + 30, mid + 4, { color: c.bg, w: "700", size: 11, align: "center" });
    txt(ctx, "1 mW, 532 nm", l + 30, mid + 32, { color: c.muted, size: 10, align: "center" });
    // 단계별 beam / beam after each filter
    let od = 0; const seg = (mx - lx) / (n + 1);
    for (let k = 0; k <= used.length; k++) {
      const x0 = lx + k * seg, x1 = k === used.length ? mx : x0 + seg;
      const a = Math.max(0.06, 1 - od / 10);
      ctx.save(); ctx.fillStyle = wlColor(532, a); ctx.fillRect(x0, mid - 5, x1 - x0, 10); ctx.restore();
      const P = 1e-3 * Math.pow(10, -od);
      txt(ctx, fmtP(P), (x0 + x1) / 2 + (k < used.length ? -seg * 0.05 : 0), mid - 18, { color: c.ink, size: 10.5, align: "center", mono: true });
      if (k < used.length) {
        const F = used[k], fx = x0 + seg * 0.82;
        ctx.save(); ctx.fillStyle = `rgba(40,40,40,${Math.min(0.92, 0.22 + F.od * 0.17)})`; ctx.fillRect(fx - 7, mid - 32, 14, 64); ctx.restore();
        txt(ctx, "ND" + F.od, fx, mid + 48, { color: c.ink, w: "700", size: 10.5, align: "center" });
        od += F.od;
      }
    }
    ctx.save(); ctx.fillStyle = c.fa; ctx.globalAlpha = 0.85; ctx.fillRect(mx, mid - 22, 56, 44); ctx.restore();
    txt(ctx, tr("detector", "detector"), mx + 28, mid + 4, { color: "#fff", w: "700", size: 10.5, align: "center" });
    txt(ctx, tr("OD는 더하고, transmittance는 곱한다", "ODs add; transmissions multiply"), l, h - 12, { color: c.muted, size: 11 });
  });
  function upd() {
    let od = 0; FIL.forEach(F => { if (S.on.has(F.id)) od += F.od; });
    const T = Math.pow(10, -od), P = 1e-3 * T, N = P / photonJ(532);
    let st = N > 3e6 ? tr("SPD 금지 (> 3×10⁶/s)", "SPD not allowed (> 3×10⁶/s)") : N > 1e3 ? tr("SPD로 셀 수 있음", "countable with the SPD") : tr("배경 수준", "background level");
    if (N > 1e10) st = tr("power meter로 측정할 수 있음", "measurable with a power meter");
    $("r7").textContent = `${tr("넣은 filter", "Filters in")}: ${FIL.filter(F => S.on.has(F.id)).map(F => "ND" + F.od).join(" + ") || tr("없음", "none")}\n` +
      `OD ${od} → T = 10^-OD = ${sci(T)} (${(10 * od).toFixed(0)} dB) → P = ${fmtP(P)} → ${sci(N)} photon/s → ${st}`;
    paint(f);
  }
  document.querySelectorAll("#g7 button[data-v]").forEach(b => {
    setPressed(b, S.on.has(b.dataset.v));
    b.addEventListener("click", () => { const v = b.dataset.v; if (S.on.has(v)) S.on.delete(v); else S.on.add(v); setPressed(b, S.on.has(v)); upd(); });
  });
  upd();
})();

/* ───────────── 7절: thin lens / §7 thin lens ───────────── */
(function () {
  const S = { mode: "img", s: 75, f: 50, D: 2 };
  let geo = null;
  const f = fig("cv8", w => (w >= 640 ? 300 : 280), (ctx, w, h, c) => {
    const l = 10, r = w - 10, mid = h / 2 + 6;
    const span = S.mode === "img" ? [-260, 360] : [-120, 220];
    const X = mm => l + (mm - span[0]) / (span[1] - span[0]) * (r - l), sc = (r - l) / (span[1] - span[0]);
    line(ctx, [[l, mid], [r, mid]], c.muted, 1, [6, 4]);
    // lens
    const lh = Math.min(110, h * 0.4);
    ctx.save(); ctx.fillStyle = c.sigwash; ctx.strokeStyle = c.sig; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(X(0), mid, 7, lh, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    [S.f, -S.f].forEach(v => { dot(ctx, X(v), mid, 3.5, c.vio); txt(ctx, v > 0 ? "F′" : "F", X(v), mid + 16, { color: c.vio, size: 11, align: "center", w: "600" }); });
    if (S.mode === "img") {
      const ho = 28, s = S.s, si = Math.abs(s - S.f) < 0.5 ? Infinity : 1 / (1 / S.f - 1 / s), M = -si / s, hi = M * ho;
      const k = Math.min(1.6, lh / 40), Yp = v => mid - v * k;
      arrow(ctx, X(-s), mid, X(-s), Yp(ho), c.ok, 3);
      txt(ctx, tr("물체", "object"), X(-s), Yp(ho) - 8, { color: c.ok, size: 11, align: "center", w: "600" });
      geo = { ox: X(-s), oy: Yp(ho), X, sc };
      // 광선 = (lens에서의 높이 yL, lens 뒤 기울기). 1 평행 → F′, 2 중심, 3 F를 지나 → 평행
      // Ray = (height at the lens yL, slope after the lens). 1 parallel → F′, 2 through the centre, 3 through F → parallel
      const rays = [{ yL: ho, slope: -ho / S.f }, { yL: 0, slope: -ho / s }];
      if (Math.abs(s - S.f) > 0.5) rays.push({ yL: -ho * S.f / (s - S.f), slope: 0 });
      const colors = [c.fa, c.sig, c.miss];
      rays.forEach((ry, i) => {
        const yL = Math.max(-lh / k, Math.min(lh / k, ry.yL));
        line(ctx, [[X(-s), Yp(ho)], [X(0), Yp(yL)]], colors[i], 1.6);
        line(ctx, [[X(0), Yp(yL)], [X(span[1]), Yp(yL + ry.slope * span[1])]], colors[i], 1.6);
        if (si < 0) { const xb = Math.max(span[0], si * 1.3); line(ctx, [[X(0), Yp(yL)], [X(xb), Yp(yL + ry.slope * xb)]], colors[i], 1, [3, 3]); }
      });
      if (isFinite(si) && si > span[0] && si < span[1]) {
        const tipY = Yp(Math.max(-lh / k, Math.min(lh / k, hi)));
        arrow(ctx, X(si), mid, X(si), tipY, si > 0 ? c.fa : c.vio, 3);
        txt(ctx, si > 0 ? tr("실상", "real image") : tr("허상", "virtual image"), X(si) + 8, tipY + (hi < 0 ? 4 : 10), { color: si > 0 ? c.fa : c.vio, size: 11.5, align: "left", w: "700" });
      }
      txt(ctx, tr("물체(초록 화살표)를 좌우로 끌어 보세요", "Drag the object (green arrow) left and right"), l, 16, { color: c.muted, size: 11 });
    } else {
      geo = null;
      const D = S.D, k = lh / 5, Yp = v => mid - v * k;
      ctx.save(); ctx.fillStyle = wlColor(532, 0.35);
      ctx.beginPath(); ctx.moveTo(X(span[0]), Yp(D / 2)); ctx.lineTo(X(0), Yp(D / 2)); ctx.lineTo(X(S.f), mid - 1); ctx.lineTo(X(span[1]), Yp(-D / 2 * (span[1] - S.f) / S.f));
      ctx.lineTo(X(span[1]), Yp(D / 2 * (span[1] - S.f) / S.f)); ctx.lineTo(X(S.f), mid + 1); ctx.lineTo(X(0), Yp(-D / 2)); ctx.lineTo(X(span[0]), Yp(-D / 2)); ctx.closePath(); ctx.fill(); ctx.restore();
      line(ctx, [[X(span[0]), Yp(D / 2)], [X(0), Yp(D / 2)], [X(S.f), mid]], wlColor(532), 1.5);
      line(ctx, [[X(span[0]), Yp(-D / 2)], [X(0), Yp(-D / 2)], [X(S.f), mid]], wlColor(532), 1.5);
      const w0 = 4 * 532e-9 * S.f * 1e-3 / (Math.PI * D * 1e-3);
      txt(ctx, tr("초점 spot 지름 ", "focal spot diameter ") + fmtL(w0), X(S.f), mid - lh - 4, { color: c.ink, w: "700", size: 12, align: "center" });
      txt(ctx, "D = " + D.toFixed(1) + " mm", X(span[0]) + 8, Yp(D / 2) - 8, { color: c.muted, size: 11 });
      txt(ctx, tr("세로는 과장해서 그림", "vertical scale exaggerated"), l, 16, { color: c.muted, size: 11 });
    }
  });
  function upd() {
    if (S.mode === "img") {
      const s = S.s, si = Math.abs(s - S.f) < 0.5 ? Infinity : 1 / (1 / S.f - 1 / s);
      $("r8").textContent = isFinite(si) ? `f = ${S.f} mm, s = ${s.toFixed(0)} mm → s′ = ${si.toFixed(0)} mm, M = −s′/s = ${(-si / s).toFixed(2)} → ` +
        (si > 0 ? tr(`실상, ${-si / s < 0 ? "거꾸로" : "바로"} · ${Math.abs(si / s) > 1 ? "확대" : "축소"}`, `real, ${-si / s < 0 ? "inverted" : "upright"} · ${Math.abs(si / s) > 1 ? "magnified" : "reduced"}`) : tr("허상 (돋보기처럼 바로 서고 커 보인다)", "virtual (upright and enlarged, like a magnifier)"))
        : tr(`s = f: 상이 무한히 멀리 → 나가는 빛이 평행 (collimator 원리)`, `s = f: the image is at infinity → the outgoing light is parallel (how a collimator works)`);
    } else {
      const w0 = 4 * 532e-9 * S.f * 1e-3 / (Math.PI * S.D * 1e-3), zr = Math.PI * Math.pow(w0 / 2, 2) / 532e-9;
      $("r8").textContent = `λ = 532 nm, f = ${S.f} mm, D = ${S.D.toFixed(1)} mm → 2w₀ = 4λf/(πD) = ${fmtL(w0)}, ${tr("초점 깊이", "depth of focus")} 2z_R = ${fmtL(2 * zr)}\n` +
        tr(`power 1 mW를 이 spot에 모으면 세기 ${sci(1e-3 / (Math.PI * Math.pow(w0 * 100 / 2, 2)))} W/cm² (§3의 눈과 같은 원리)`, `1 mW in this spot gives ${sci(1e-3 / (Math.PI * Math.pow(w0 * 100 / 2, 2)))} W/cm² (same physics as the eye in §3)`);
    }
    document.querySelectorAll(".m8img").forEach(e => { e.hidden = S.mode !== "img"; });
    document.querySelectorAll(".m8foc").forEach(e => { e.hidden = S.mode !== "foc"; });
    paint(f);
  }
  bindSeg("g8mode", v => { S.mode = v; upd(); });
  const sIn = bindRange("i8s", "o8s", v => v.toFixed(0) + " mm", v => { S.s = v; upd(); });
  bindRange("i8f", "o8f", v => v.toFixed(0) + " mm", v => { S.f = v; upd(); });
  bindRange("i8d", "o8d", v => v.toFixed(1) + " mm", v => { S.D = v; upd(); });
  dragOn(f, (x, y) => (geo && Math.abs(x - geo.ox) < 26 ? 1 : null), (k, x) => {
    if (!geo) return;
    const mm = Math.round(-((x - 10) / geo.sc - 260));
    S.s = Math.max(+sIn.min, Math.min(+sIn.max, mm)); sIn.value = S.s; $("o8s").textContent = S.s + " mm"; upd();
  });
  S.s = +$("i8s").value; S.f = +$("i8f").value; S.D = +$("i8d").value; upd();
})();

/* ───────────── 8절: transimpedance gain과 bandwidth / §8 transimpedance gain vs bandwidth ───────────── */
(function () {
  const CF = 10e-12, RESP532 = 0.202, VMAX = 10;
  const S = { rf: 1e4, fm: 1e5, lp: -4 };
  const f = fig("cv9", w => (w >= 640 ? 260 : 280), (ctx, w, h, c) => {
    const tau = S.rf * CF, Vt = S.rf * RESP532 * Math.pow(10, S.lp), T = 1 / S.fm;
    const box = { l: 52, t: 26, w: w - 72, h: h - 66 };
    // 보기 좋은 세로 눈금 (1, 2, 5 × 10ⁿ) / nice vertical ticks (1, 2, 5 × 10ⁿ)
    const vMax = Math.max(Math.min(Vt, VMAX), 1e-9), e = Math.floor(LOG10(vMax)), mm = vMax / Math.pow(10, e);
    const stepV = (mm <= 1 ? 0.5 : mm <= 2 ? 1 : mm <= 5 ? 2 : 5) * Math.pow(10, e), top = Math.ceil(vMax * 1.15 / stepV) * stepV;
    const vt = []; for (let v = 0; v <= top + stepV / 2; v += stepV) vt.push([v, v === 0 ? "0" : v >= 1 ? +v.toFixed(2) + " V" : v >= 1e-3 ? +(v * 1e3).toFixed(2) + " mV" : +(v * 1e6).toFixed(2) + " µV"]);
    const tEnd = 3 * T;
    const { X, Y } = axes(ctx, c, box, [0, tEnd], [0, top], { xt: [0, 1, 2, 3].map(k => [k * T, fmtT(k * T)]), yt: vt, xlabel: tr("시간", "time"), ylabel: tr("출력 전압", "output voltage") });
    // 들어오는 빛 (회색, 같은 높이로 그림) / incoming light (grey, drawn to the target height)
    const n = 600, inp = [], out = []; let v = 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n * tEnd, on = (t % T) < T / 2, vin = on ? Math.min(Vt, VMAX) : 0;
      if (i) { const dt = tEnd / n; v += (vin - v) * (1 - Math.exp(-dt / tau)); }
      inp.push([X(t), Y(vin)]); out.push([X(t), Y(v)]);
    }
    line(ctx, inp, c.muted, 1.2, [4, 3]);
    line(ctx, out, c.sig, 2.4);
    if (Vt > VMAX) { line(ctx, [[box.l, Y(VMAX)], [box.l + box.w, Y(VMAX)]], c.fa, 1.2, [6, 3]); txt(ctx, tr("포화 10 V", "saturates at 10 V"), box.l + box.w - 4, Y(VMAX) - 5, { color: c.fa, size: 11, align: "right", w: "600" }); }
    txt(ctx, tr("점선 = 들어오는 빛 (켜짐/꺼짐) · 파란 선 = 출력", "dashed = incoming light (on/off) · blue = output"), box.l + box.w, box.t - 8, { color: c.muted, size: 10.8, align: "right" });
  });
  function upd() {
    const f3 = 1 / (2 * Math.PI * S.rf * CF), tr10 = 0.35 / f3, P = Math.pow(10, S.lp), Vt = S.rf * RESP532 * P;
    const follow = S.fm < f3 / 5 ? tr("신호를 잘 따라간다", "follows the signal well") : S.fm < f3 ? tr("모서리가 둥글어진다", "the edges round off") : tr("너무 느려서 신호가 뭉개진다", "too slow: the signal smears out");
    $("r9").textContent = `R_f = ${sci(S.rf)} Ω, C_f = 10 pF → f_3dB = 1/(2πR_fC_f) = ${fmtF(f3)}, ${tr("상승 시간", "rise time")} ≈ 0.35/f_3dB = ${fmtT(tr10)}\n` +
      `P = ${fmtP(P)} (532 nm, R = 0.20 A/W) → I = ${sci(RESP532 * P)} A → V = R_f·I = ${Vt >= 1 ? Vt.toFixed(2) + " V" : (Vt * 1e3).toPrecision(3) + " mV"}` + (Vt > VMAX ? tr(" → 포화! gain을 낮춘다", " → saturated! lower the gain") : "") + `\n` +
      `${tr("빛을", "Light chopped at")} ${fmtF(S.fm)}${tr("로 깜빡이면", ":")} ${follow}`;
    paint(f);
  }
  bindSeg("g9rf", v => { S.rf = +v; upd(); });
  bindSeg("g9fm", v => { S.fm = +v; upd(); });
  bindRange("i9p", "o9p", v => fmtP(Math.pow(10, v)), v => { S.lp = v; upd(); });
  S.lp = +$("i9p").value; upd();
})();

/* ───────────── 8절: 실제 Digilent 기록 / §8 real Digilent recordings ───────────── */
(function () {
  const B = CH01_DATA.blocked, Lg = CH01_DATA.light;
  const S = { view: "both" };
  const pts = d => d.mV.map((v, i) => [d.t0_ms + i * d.dt_ms, v]);
  const PB = pts(B), PL = pts(Lg);
  const f = fig("cv10", w => (w >= 640 ? 250 : 260), (ctx, w, h, c) => {
    const zoom = S.view === "zoom";
    const box = { l: 52, t: 26, w: w - 72, h: h - 66 };
    const yr = zoom ? [0, 4] : [-5, 75];
    const { X, Y } = axes(ctx, c, box, [-10.24, 10.24], yr, { xt: [-10, -5, 0, 5, 10].map(v => [v, v + " ms"]), yt: zoom ? [0, 1, 2, 3, 4] : [0, 20, 40, 60], xlabel: tr("시간 (ms)", "time (ms)"), ylabel: "detector (mV)" });
    clipBox(ctx, box);
    if (!zoom) line(ctx, PL.map(([t, v]) => [X(t), Y(v)]), wlColor(532), 1.6);
    line(ctx, PB.map(([t, v]) => [X(t), Y(v)]), c.muted, zoom ? 1.2 : 1.6);
    ctx.restore();
    if (!zoom) {
      txt(ctx, tr("빛 들어옴: 평균 ", "light in: mean ") + Lg.mean + " mV", X(-9.8), Y(Lg.mean) - 10, { color: c.ok, w: "600", size: 11.5 });
      txt(ctx, tr("laser 막음: 평균 ", "laser blocked: mean ") + B.mean + " mV", X(-9.8), Y(B.mean) - 10, { color: c.muted, w: "600", size: 11.5 });
    } else {
      line(ctx, [[box.l, Y(B.mean)], [box.l + box.w, Y(B.mean)]], c.fa, 1.2, [5, 3]);
      txt(ctx, tr("평균 ", "mean ") + B.mean + tr(" mV, 흔들림(standard deviation) ", " mV, spread (SD) ") + B.sd + " mV", box.l + 6, box.t + 12, { color: c.fa, w: "600", size: 11.5 });
    }
  });
  function upd() {
    $("r10").textContent = `${tr("기록: Digilent WaveForms, 2026-07-07, 400 kHz로 8192점 (20.5 ms). 1장에서는 detector channel만 그림", "Recording: Digilent WaveForms, 2026-07-07, 8192 samples at 400 kHz (20.5 ms). Only the detector channel is shown")}\n` +
      `${tr("빛 신호", "light signal")} = ${Lg.mean} − ${B.mean} = ${(Lg.mean - B.mean).toFixed(2)} mV · ${tr("noise", "noise")} ≈ ${B.sd} mV → ${tr("신호 대 noise", "signal-to-noise")} ≈ ${Math.round((Lg.mean - B.mean) / B.sd)}`;
    paint(f);
  }
  bindSeg("g10", v => { S.view = v; upd(); });
  upd();
})();

/* ───────────── 11절: data 분석 계산기 / §11 data-analysis calculator ───────────── */
(function () {
  const num = id => parseFloat($(id).value);
  const rowsND = ["a", "b", "c"];
  const rowsV = [0, 1, 2, 3, 4];
  function fit(xs, ys) {
    const n = xs.length, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
    let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; }
    const m = sxy / sxx, b = my - m * mx; return { m, b, r2: sxy * sxy / (sxx * syy) };
  }
  let F = null;
  const f = fig("cv11", w => (w >= 640 ? 240 : 230), (ctx, w, h, c) => {
    if (!F) return;
    const box = { l: 52, t: 22, w: w - 72, h: h - 62 };
    const xmax = Math.max(...F.xs, 1) * 1.1, ymax = Math.max(...F.ys, 1) * 1.15;
    // 1, 2, 5 × 10ⁿ 눈금 / ticks at 1, 2, 5 × 10ⁿ
    const nice = (m, n) => { const r = m / n, e = Math.pow(10, Math.floor(Math.log10(r))), k = r / e; return (k <= 1 ? 1 : k <= 2 ? 2 : k <= 5 ? 5 : 10) * e; };
    const ticks = (m, n) => { const st = nice(m, n), out = []; for (let v = 0; v <= m + 1e-9; v += st) out.push([v, +v.toFixed(6) + ""]); return out; };
    const { X, Y } = axes(ctx, c, box, [0, xmax], [0, ymax], { xt: ticks(xmax, 5), yt: ticks(ymax, 4), xlabel: "P (µW)", ylabel: "V (mV)" });
    line(ctx, [[X(0), Y(F.fit.b)], [X(xmax), Y(F.fit.b + F.fit.m * xmax)]], c.sig, 1.8);
    F.xs.forEach((x, i) => dot(ctx, X(x), Y(F.ys[i]), 5, c.miss, c.ink));
  });
  function upd() {
    // A. ND 보정 / ND calibration
    let ods = [];
    rowsND.forEach(k => {
      const pin = num("nd_in_" + k), pout = num("nd_out_" + k), T = pout / pin, od = -Math.log10(T);
      $("nd_T_" + k).textContent = isFinite(T) && T > 0 ? sci(T) : "–";
      $("nd_od_" + k).textContent = isFinite(od) ? od.toFixed(2) : "–";
      ods.push(isFinite(od) ? od : NaN);
    });
    // B. 예측 / prediction
    const lam = num("pr_lam"), P = num("pr_p") * 1e-6, eff = num("pr_eff"), odSum = ods[0] + ods[1];
    const Pf = P * Math.pow(10, -odSum) * eff, N = Pf / photonJ(lam);
    $("pr_od").textContent = isFinite(odSum) ? odSum.toFixed(2) : "–";
    $("pr_out").textContent = isFinite(N) ? `${fmtP(Pf)} → ${sci(N)} /s` : "–";
    $("pr_st").textContent = !isFinite(N) ? "" : N > 3e6 ? tr("SPD 금지: 더 줄인다", "SPD not allowed: dim further") : N > 1e6 ? tr("한계 근처", "near the limit") : tr("SPD로 셀 수 있음", "countable with the SPD");
    // C. photodiode 직선성 / photodiode linearity
    const xs = [], ys = [];
    rowsV.forEach(i => { const x = num("lv_p_" + i), y = num("lv_v_" + i); if (isFinite(x) && isFinite(y)) { xs.push(x); ys.push(y); } });
    if (xs.length >= 2) {
      const ft = fit(xs, ys); F = { xs, ys, fit: ft };
      $("r11").textContent = `${tr("직선 맞춤", "Line fit")}: V = ${ft.m.toFixed(3)} mV/µW × P + ${ft.b.toFixed(2)} mV, R² = ${ft.r2.toFixed(4)}\n` +
        `${tr("기울기", "slope")} ${ft.m.toFixed(3)} mV/µW = ${(ft.m * 1e3).toFixed(0)} V/W · ${tr("절편 = 빛이 없을 때의 offset", "intercept = offset with no light")}\n` +
        `${tr("R(532 nm) = 0.20 A/W로 나누면 transimpedance gain", "Divide by R(532 nm) = 0.20 A/W → transimpedance gain")} ≈ ${(ft.m * 1e3 / 0.202).toFixed(0)} V/A`;
    }
    paint(f);
  }
  document.querySelectorAll("#s11 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s11 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
