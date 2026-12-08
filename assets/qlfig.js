/* ENEE493 Quantum Lab: 2장부터 쓰는 공통 그림 도구 (1장 ch01.js의 앞부분과 같다)
   ENEE493 Quantum Lab: shared figure helpers from chapter 2 on (same as the top of ch01.js) */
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

/* 보기 좋은 눈금 (1, 2, 5 × 10ⁿ)
   Nice ticks (1, 2, 5 × 10ⁿ) */
function niceStep(range, n) { const r = range / n, e = Math.pow(10, Math.floor(LOG10(r))), k = r / e; return (k <= 1 ? 1 : k <= 2 ? 2 : k <= 5 ? 5 : 10) * e; }
function niceTicks(a, b, n, fmt = v => String(+v.toFixed(6))) { const st = niceStep(b - a, n), out = []; for (let v = Math.ceil(a / st - 1e-9) * st; v <= b + 1e-9; v += st) out.push([v, fmt(v)]); return out; }
/* 켜고 끄는 button 묶음 (여러 개 선택)
   Group of on/off toggle buttons (multi-select) */
function bindToggles(id, on) {
  document.querySelectorAll("#" + id + " button[data-v]").forEach(b => b.addEventListener("click", () => { setPressed(b, b.getAttribute("aria-pressed") !== "true"); on(b.dataset.v, b.getAttribute("aria-pressed") === "true"); }));
}
const pressed = id => [...document.querySelectorAll("#" + id + " button[aria-pressed=true]")].map(b => b.dataset.v);
