/* 14장 VNA 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 14 VNA figures (shared by both languages). Load after assets/qlfig.js */
"use strict";
const D14 = CH14_DATA, SC14 = Object.fromEntries(D14.scans.map(s => [s.k, s])), rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const fmt = (v, d = 1) => v.toFixed(d), lin = db => 10 ** (db / 20), dB = x => 20 * Math.log10(Math.max(1e-9, x));
/* 복소수 / complex numbers as [re, im] */
const cx = (r, i) => [r, i], cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cabs = a => Math.hypot(a[0], a[1]);
const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const cexp = p => [Math.cos(p), Math.sin(p)], polar = (db, dg) => { const m = lin(db); return [m * Math.cos(rad(dg)), m * Math.sin(rad(dg))]; };
const wrap = d => ((d + 180) % 360 + 360) % 360 - 180;
const freqs = s => s.db.map((_, i) => s.f0s + i * s.dfs);
/* 맞춘 model (상수 phase와 지연을 뺀 꼴) / fitted model in canonical form (constant phase and delay removed) */
const canon = (s, f, z) => cmul(z, cexp(-rad(s.fit.ph) + 2 * Math.PI * f / 1000 * s.fit.tau));
const gCan = (ft, f) => cdiv([ft.A, 0], [1, 2 * ft.Q * (f - ft.f0) / ft.f0]);

/* 번호 badge (10장, 13장과 같은 모양) / number badge (same look as chapters 10 and 13) */
function badge14(ctx, x, y, n, c) {
  dot(ctx, x, y, 8.5, c.sig);
  txt(ctx, String(n), x, y + 3.8, { color: "#fff", size: 10.5, w: "700", align: "center" });
}
/* 글자를 폭에 맞게 줄여 한 줄로 / shrink a label until it fits on one line */
function fitTxt14(ctx, s, x, y, maxW, o = {}) {
  let size = o.size || 11;
  for (; size > 8; size -= 0.5) { ctx.save(); ctx.font = (o.w || "400") + " " + size + "px " + (o.mono ? FM : FS); const ok = ctx.measureText(s).width <= maxW; ctx.restore(); if (ok) break; }
  txt(ctx, s, x, y, { ...o, size });
}
/* 그림 위 범례 한 줄 (넘치면 다음 줄): 항목 = {n: badge 번호, k: 모양, col, s: 글}
   one legend row above a plot (wraps): item = {n: badge number, k: mark kind, col, s: text} */
function legend14(ctx, c, items, x0, y0, maxW) {
  let x = x0, y = y0;
  const wOf = t => { ctx.save(); ctx.font = "400 11px " + FS; const v = ctx.measureText(t).width; ctx.restore(); return v; };
  items.forEach(it => {
    const tw = wOf(it.s), iw = (it.n ? 22 : 0) + 30 + tw + 16;
    if (x > x0 && x + iw > x0 + maxW) { x = x0; y += 20; }
    if (it.n) { badge14(ctx, x + 8.5, y, it.n, c); x += 22; }
    if (it.k === "R") arrow(ctx, x, y, x + 24, y, it.col, 1.8);
    else if (it.k === "L") arrow(ctx, x + 24, y, x, y, it.col, 1.8);
    else if (it.k === "band") { ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = c.line; ctx.fillRect(x, y - 6, 24, 12); ctx.restore(); line(ctx, [[x, y], [x + 24, y]], it.col, 2.2); }
    else if (it.k === "dot") dot(ctx, x + 12, y, 4, it.col, c.ink);
    else line(ctx, [[x, y], [x + 24, y]], it.col, 2.2, it.dash);
    txt(ctx, it.s, x + 30, y + 4, { color: it.tc || c.ink, size: 11 });
    x += 30 + tw + 16;
  });
  return y + 10;
}
/* 가로 bracket (끝에 짧은 세로선) / horizontal bracket with end ticks */
function hbr14(ctx, x0, x1, y, col, up) {
  const d = up ? 5 : -5;
  line(ctx, [[x0, y + d], [x0, y], [x1, y], [x1, y + d]], col, 1.4);
}

/* ───────────── 2절: standing wave / §2 standing waves ───────────── */
(function () {
  const S = { load: "open", R: 100, t: 0 };
  const G = () => (S.load === "open" ? 1 : S.load === "short" ? -1 : S.load === "load" ? 0 : (S.R - 50) / (S.R + 50));
  const lamTxt = z => (Math.abs(z - 0.25) < 1e-6 ? "λ/4" : z.toFixed(2) + "λ");
  const f = fig("cv2", w => (w >= 640 ? 330 : 380), (ctx, w, h, c) => {
    const g = G(), ag = Math.abs(g), th = g < 0 ? Math.PI : 0, wt = rad(S.t);
    /* 범례 = 글의 2, 3, 4 / legend = items 2, 3, 4 of the text */
    const lb = legend14(ctx, c, [
      { n: 2, k: "R", col: c.sig, s: tr("incident wave (load 쪽으로)", "incident wave (toward the load)") },
      { n: 3, k: "L", col: c.fa, s: tr("reflected wave = Γ × incident", "reflected wave = Γ × incident") },
      { n: 4, k: "band", col: c.ink, s: tr("검정 = 합 (실제 전압), 회색 = envelope", "black = sum (actual voltage), grey = envelope") }], 4, 12, w - 8);
    const box = { l: 52, t: lb + 24, w: w - 176, h: h - lb - 24 - 46 };
    const { X, Y } = axes(ctx, c, box, [2, 0], [-2.9, 2.4], { xt: [2, 1.5, 1, 0.5, 0].map(v => [v, v + "λ"]), yt: [-2, -1, 0, 1, 2], xlabel: tr("load에서 떨어진 거리 z (λ 단위)", "distance from the load z (in λ)"), ylabel: tr("전압 (incident amplitude = 1)", "voltage (incident amplitude = 1)") });
    const N = 400, up = [], dn = [], inc = [], ref = [], sum = [];
    for (let i = 0; i <= N; i++) {
      const z = 2 * i / N, b = 2 * Math.PI * z, a = Math.hypot(1 + g * Math.cos(2 * b), -g * Math.sin(2 * b));
      up.push([X(z), Y(a)]); dn.push([X(z), Y(-a)]);
      inc.push([X(z), Y(Math.cos(wt + b))]); ref.push([X(z), Y(g * Math.cos(wt - b))]); sum.push([X(z), Y(Math.cos(wt + b) + g * Math.cos(wt - b))]);
    }
    /* envelope 띠 / envelope band */
    ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = c.line; ctx.beginPath();
    up.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); dn.slice().reverse().forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.fill(); ctx.restore();
    line(ctx, inc, c.sig, 1.4); if (ag > 0.005) line(ctx, ref, c.fa, 1.4); line(ctx, sum, c.ink, 2.4);
    /* 최대·최소 선 / max and min lines */
    line(ctx, [[box.l, Y(1 + ag)], [box.l + box.w, Y(1 + ag)]], c.muted, 1, [4, 3]);
    if (ag > 0.005) line(ctx, [[box.l, Y(1 - ag)], [box.l + box.w, Y(1 - ag)]], c.muted, 1, [4, 3]);
    /* load Z_L와 오른쪽 글 / the load Z_L and the labels on the right */
    const xz = X(0); ctx.fillStyle = c.ink; ctx.fillRect(xz + 4, Y(1.6), 10, Y(-1.6) - Y(1.6));
    txt(ctx, "Z_L", xz + 9, Y(1.6) - 6, { color: c.ink, size: 11, align: "center", w: "700" });
    const xl = xz + 22, ym = Y(1), vs = ag < 1 ? ((1 + ag) / (1 - ag)).toFixed(2) : "∞";
    if (ag < 0.005) txt(ctx, tr("|Γ| = 0: 평평", "|Γ| = 0: flat"), xl, ym + 4, { color: c.ink, size: 10.5 });
    else {
      txt(ctx, `1 + |Γ| = ${(1 + ag).toFixed(2)}`, xl, Math.min(Y(1 + ag) + 4, ym - 4), { color: c.ink, size: 10.5 });
      txt(ctx, `1 − |Γ| = ${(1 - ag).toFixed(2)}`, xl, Math.max(Y(1 - ag) + 4, ym + 14), { color: c.ink, size: 10.5 });
    }
    txt(ctx, `Γ = ${g.toFixed(2)}`, xl, Y(-0.8), { color: c.fa, size: 10.5, w: "700" });
    txt(ctx, `VSWR = ${vs}`, xl, Y(-0.8) + 15, { color: c.ink, size: 10.5 });
    /* node와 간격 / nodes and spacing */
    const yb = Y(-2.35);
    if (ag > 0.02) {
      const z0 = ((th + Math.PI) / (4 * Math.PI)) % 0.5, nodes = [];
      for (let z = z0; z <= 2.0001; z += 0.5) nodes.push(z);
      nodes.forEach(z => dot(ctx, X(z), Y(0), 3.6, c.bg, c.ink));
      const za = nodes.find(z => z >= 0.99), zb = za + 0.5;
      hbr14(ctx, X(zb), X(za), yb, c.ink, false);
      txt(ctx, tr("λ/2 (node 사이)", "λ/2 (between nodes)"), X(zb), yb + 15, { color: c.ink, size: 10.5, w: "600" });
      badge14(ctx, X(zb) - 13, yb, 5, c);
      if (nodes[0] > 0.01) { hbr14(ctx, X(nodes[0]), xz, yb, c.ink, false); txt(ctx, `${tr("첫 node", "first node")} ${lamTxt(nodes[0])}`, (X(nodes[0]) + xz) / 2, yb + 14, { color: c.ink, size: 10.5, align: "center" }); }
      else txt(ctx, tr("load = node", "load = node"), xz - 4, yb + 4, { color: c.ink, size: 10.5, align: "right" });
    } else { badge14(ctx, X(1.6), yb, 5, c); txt(ctx, tr("반사가 없다 → node 없음", "no reflection → no nodes"), X(1.6) + 14, yb + 4, { color: c.ink, size: 10.5 }); }
    badge14(ctx, X(1.75), box.t + box.h + 11, 1, c);
  });
  function upd() {
    const g = G(), ag = Math.abs(g), vs = ag < 1 ? ((1 + ag) / (1 - ag)).toFixed(2) : "∞";
    $("i2r").closest("label").style.display = S.load === "r" ? "" : "none";
    $("r2").textContent = `Z_L = ${S.load === "open" ? "∞" : S.load === "short" ? "0" : S.load === "load" ? "50 Ω" : S.R.toFixed(0) + " Ω"} → Γ = ${g.toFixed(3)}, ${tr("반사 power", "reflected power")} |Γ|² = ${(100 * g * g).toFixed(1)}%\n` +
      `${tr("최대", "max")} 1 + |Γ| = ${(1 + ag).toFixed(2)}, ${tr("최소", "min")} 1 − |Γ| = ${(1 - ag).toFixed(2)} → VSWR = ${vs}`;
    paint(f);
  }
  bindSeg("g2", v => { S.load = v; upd(); });
  bindRange("i2r", "o2r", v => (10 ** v).toFixed(0) + " Ω", v => { S.R = 10 ** v; if (S.load === "r") upd(); });
  bindRange("i2t", "o2t", v => v + "°", v => { S.t = v; upd(); });
  S.R = 10 ** +$("i2r").value; S.t = +$("i2t").value; upd();
})();

/* ───────────── 새 이론 절 공통: 재생 button, 글 줄바꿈, 복소수 / shared by the new theory sections: play button, wrapped text, complex numbers ───────────── */
/* 누르면 돌고 다시 누르면 멈춘다. 화면에서 벗어나면 쉰다. 움직임 줄이기 설정이면 한 번에 많이 계산한다 (12장 playLoop와 같다)
   Press to run, press again to pause; rests while off screen; with reduced motion one big step instead (same as playLoop of chapter 12) */
function playLoop14(f, btn, step, labels) {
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
function wrapTxt14(ctx, s, x, y, maxW, lh, o = {}) {
  ctx.save(); ctx.font = (o.w || "400") + " " + (o.size || 11.5) + "px " + (o.mono ? FM : FS);
  const words = s.split(" "); let cur = "", n = 0;
  words.forEach(wd => { const t = cur ? cur + " " + wd : wd; if (ctx.measureText(t).width > maxW && cur) { txt(ctx, cur, x, y + n * lh, o); n++; cur = wd; } else cur = t; });
  if (cur) { txt(ctx, cur, x, y + n * lh, o); n++; }
  ctx.restore(); return n;
}
/* 복소수 더하기, 빼기, 실수배, 각(도), 극형식, 글자 / complex add, subtract, real scale, angle (degrees), polar form, text */
const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]], csub = (a, b) => [a[0] - b[0], a[1] - b[1]], csc = (a, k) => [a[0] * k, a[1] * k];
const cang = a => deg(Math.atan2(a[1], a[0])), cpol = (m, dg) => [m * Math.cos(rad(dg)), m * Math.sin(rad(dg))];
const cfmt = (a, d = 3) => `${cabs(a).toFixed(d)}∠${(Math.abs(cang(a)) < 0.05 ? 0 : cang(a)).toFixed(1)}°`;

/* ───────────── 4절: coupler, receiver, I/Q / §4 couplers, receivers, I/Q ───────────── */
(function () {
  const S = { dir: "fwd", df: 0, dr: 0, t: 0 };
  /* 예시 값: f0 = 4000 MHz, Q_L = 110, κ1/κ = 0.27, κ2/κ = 0.66 (κi/κ = 0.07) / EXAMPLE VALUES */
  const o = { f0: 4000, Q: 110, k1: 0.27, k2: 0.66 }, kap = o.f0 / o.Q, k1 = o.k1 * kap, k2 = o.k2 * kap;
  /* coupler: 16 dB → amplitude 0.158, 10 dB → 0.316; main line 0.987, 0.949; test/ref = 1.87 S (tools/ch14_theory_numbers.py) */
  const KR = 10 ** (-16 / 20), KT = 10 ** (-10 / 20), T16 = Math.sqrt(1 - 10 ** -1.6), T10 = Math.sqrt(1 - 0.1), KTT = KT * T16 * T10, KF = KTT / KR;
  /* 장치: 예시 값 κ1, κ2, κi로 만든 overcoupled cavity (10절과 같은 model) / device: an overcoupled cavity from the example κ1, κ2, κi (same model as §10) */
  const dev = df => { const den = [kap / 2, df], r1 = cdiv([k1, 0], den), r2 = cdiv([k2, 0], den), t = cdiv([Math.sqrt(k1 * k2), 0], den);
    return { s11: [1 - r1[0], -r1[1]], s22: [1 - r2[0], -r2[1]], s21: t, s12: t }; };
  /* receiver의 복소 amplitude (source amplitude 1) / complex amplitudes at the receivers (source amplitude 1) */
  function rx() {
    const d = dev(S.df), src = cpol(1, S.dr), fw = S.dir === "fwd";
    return { d, fw, ref: csc(src, KR), t1: cmul(csc(src, KTT), fw ? d.s11 : d.s12), t2: cmul(csc(src, KTT), fw ? d.s21 : d.s22) };
  }
  /* 선분을 따라 움직이는 점, 크기 ∝ √amplitude / dots moving along a segment, size ∝ √amplitude */
  function flow(ctx, x0, y0, x1, y1, amp, color, t) {
    const L = Math.hypot(x1 - x0, y1 - y0), sp = 20, v = 44, r = Math.max(1.3, 4.2 * Math.sqrt(Math.min(1, amp)));
    for (let s = (v * t) % sp; s < L; s += sp) { const u = s / L; dot(ctx, x0 + u * (x1 - x0), y0 + u * (y1 - y0), r, color); }
  }
  function block(ctx, c, P, R) {
    const fw = R.fw, d = R.d, t = S.t, yM = P.y + Math.round(P.h * 0.52), yR = yM - 96, yS = yM + 76, mx = P.x + 16, Mx = P.x + P.w - 16, cx0 = P.x + P.w / 2, dw = Math.min(96, P.w * 0.2);
    const xDl = cx0 - dw / 2, xDr = cx0 + dw / 2, gl = xDl - mx, gr = Mx - xDr;
    const xC = [mx + gl * 0.28, mx + gl * 0.74, xDr + gr * 0.26, xDr + gr * 0.72], rw = Math.min(62, gl * 0.44 - 6);
    const colT1 = fw ? c.fa : c.ok, colT2 = fw ? c.ok : c.fa;
    const nT = wrapTxt14(ctx, fw ? tr("FWD: port 1이 보내고 port 2는 받기만 한다", "FWD: port 1 drives, port 2 only receives") : tr("REV: port 2가 보내고 port 1은 받기만 한다", "REV: port 2 drives, port 1 only receives"), P.x + 4, P.y + 14, P.w - 8, 15, { color: c.ink, size: 12, w: "600" });
    legend14(ctx, c, [{ k: "dot", col: c.sig, s: tr("incident a", "incident a") }, { k: "dot", col: c.fa, s: tr("reflected b", "reflected b") }, { k: "dot", col: c.ok, s: tr("transmitted b", "transmitted b") }], P.x + 4, P.y + 22 + 15 * nT, P.w - 8);
    /* main line, 장치 / main line and device */
    line(ctx, [[mx, yM], [xDl, yM]], c.ink, 1.6); line(ctx, [[xDr, yM], [Mx, yM]], c.ink, 1.6);
    ctx.fillStyle = c.wash; ctx.fillRect(xDl, yM - 28, dw, 56); ctx.strokeStyle = c.vio; ctx.lineWidth = 1.6; ctx.strokeRect(xDl, yM - 28, dw, 56);
    txt(ctx, "cavity", cx0, yM - 4, { color: c.ink, size: 11.5, align: "center", w: "600" }); txt(ctx, "MODEL", cx0, yM + 12, { color: c.muted, size: 9.5, align: "center" });
    txt(ctx, "port 1", xDl - 3, yM + 42, { color: c.muted, size: 10, align: "right" }); txt(ctx, "port 2", xDr + 3, yM + 42, { color: c.muted, size: 10 });
    /* source와 switch / source and switch */
    const act = fw ? mx : Mx, idl = fw ? Mx : mx;
    line(ctx, [[cx0, yS], [act, yS], [act, yM]], c.ink, 1.6);
    line(ctx, [[cx0, yS], [idl, yS], [idl, yM]], c.muted, 1.2, [4, 4]);
    dot(ctx, cx0, yS, 13, c.bg, c.ink); txt(ctx, "~", cx0, yS + 5, { color: c.ink, size: 16, align: "center", w: "700" });
    txt(ctx, tr("source + switch", "source + switch"), cx0, yS + 28, { color: c.ink, size: 10.5, align: "center", w: "600" });
    badge14(ctx, cx0 - 58, yS + 24, 5, c);
    txt(ctx, "receiver", cx0, yR - 4, { color: c.muted, size: 10, align: "center" }); txt(ctx, "× LO → IF", cx0, yR + 10, { color: c.muted, size: 10, align: "center", mono: true });
    txt(ctx, tr("50 Ω (쉼)", "50 Ω (idle)"), (cx0 + idl) / 2, yS - 5, { color: c.muted, size: 9.5, align: "center" });
    /* coupler와 receiver / couplers and receivers */
    const names = [["ref 1", "a₁"], ["test 1", "b₁"], ["test 2", "b₂"], ["ref 2", "a₂"]], use = fw ? [1, 1, 1, 0] : [0, 1, 1, 1];
    xC.forEach((x, i) => {
      ctx.fillStyle = c.wash; ctx.fillRect(x - 15, yM - 9, 30, 18); ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.strokeRect(x - 15, yM - 9, 30, 18);
      line(ctx, [[x - 11, yM - 4], [x + 11, yM - 4]], c.muted, 1.2);
      line(ctx, [[x, yM - 9], [x, yR + 17]], use[i] ? c.ink : c.line, 1.1);
      txt(ctx, i === 0 || i === 3 ? "16 dB" : "10 dB", x, yM + 24, { color: c.muted, size: 9.5, align: "center", mono: true });
      if (i === 0) badge14(ctx, x - 30, yM + 20, 1, c);
      ctx.fillStyle = use[i] ? c.bg : c.wash; ctx.fillRect(x - rw / 2, yR - 17, rw, 34); ctx.strokeStyle = use[i] ? c.ink : c.line; ctx.lineWidth = 1.2; ctx.strokeRect(x - rw / 2, yR - 17, rw, 34);
      txt(ctx, names[i][0], x, yR - 3, { color: use[i] ? c.ink : c.muted, size: 10, align: "center", w: "600" });
      txt(ctx, names[i][1], x, yR + 12, { color: use[i] ? (i === 1 ? colT1 : i === 2 ? colT2 : c.sig) : c.muted, size: 11, align: "center", w: "700" });
    });
    /* 움직이는 파: 파랑 들어감, 빨강 반사, 초록 투과 / moving waves: blue incident, red reflected, green transmitted */
    const a1 = T16 * T10;
    if (fw) {
      flow(ctx, mx, yM - 5, xDl, yM - 5, 1, c.sig, t); flow(ctx, xC[0], yM - 10, xC[0], yR + 18, KR, c.sig, t);
      flow(ctx, xDl, yM + 5, mx, yM + 5, cabs(d.s11) * a1, c.fa, t); flow(ctx, xC[1], yM - 10, xC[1], yR + 18, KTT * cabs(d.s11), c.fa, t);
      flow(ctx, xDr, yM - 5, Mx, yM - 5, cabs(d.s21) * a1, c.ok, t); flow(ctx, xC[2], yM - 10, xC[2], yR + 18, KTT * cabs(d.s21), c.ok, t);
    } else {
      flow(ctx, Mx, yM - 5, xDr, yM - 5, 1, c.sig, t); flow(ctx, xC[3], yM - 10, xC[3], yR + 18, KR, c.sig, t);
      flow(ctx, xDr, yM + 5, Mx, yM + 5, cabs(d.s22) * a1, c.fa, t); flow(ctx, xC[2], yM - 10, xC[2], yR + 18, KTT * cabs(d.s22), c.fa, t);
      flow(ctx, xDl, yM - 5, mx, yM - 5, cabs(d.s12) * a1, c.ok, t); flow(ctx, xC[1], yM - 10, xC[1], yR + 18, KTT * cabs(d.s12), c.ok, t);
    }
  }
  function ifPanel(ctx, c, P, R) {
    const box = { l: P.x + 40, t: P.y + 30, w: P.w - 50, h: P.h - 64 }, colT1 = R.fw ? c.fa : c.ok, colT2 = R.fw ? c.ok : c.fa;
    const { X, Y } = axes(ctx, c, box, [0, 2], [-0.35, 0.35], { xt: [0, 0.5, 1, 1.5, 2].map(v => [v, String(v)]), yt: [-0.3, 0, 0.3].map(v => [v, v.toFixed(1)]), xlabel: tr("시간 (IF 주기)", "time (IF periods)") });
    badge14(ctx, P.x + 12, P.y + 10, 2, c);
    let x = P.x + 26; const lab = [[tr("IF 신호: ", "IF signals: "), c.ink], [R.fw ? "a₁ " : "a₂ ", c.sig], ["b₁ ", colT1], ["b₂", colT2]];
    ctx.save(); ctx.font = "600 11.5px " + FS; lab.forEach(([s, col_]) => { txt(ctx, s, x, P.y + 14, { color: col_, size: 11.5, w: "600" }); x += ctx.measureText(s).width + 2; }); ctx.restore();
    const tc = (S.t * 0.35) % 2;
    [[R.ref, c.sig], [R.t1, colT1], [R.t2, colT2]].forEach(([z, col_]) => {
      const m = cabs(z), p = Math.atan2(z[1], z[0]), pts = [];
      for (let i = 0; i <= 200; i++) { const tt = 2 * i / 200; pts.push([X(tt), Y(m * Math.cos(2 * Math.PI * tt + p))]); }
      line(ctx, pts, col_, 1.8); dot(ctx, X(tc), Y(m * Math.cos(2 * Math.PI * tc + p)), 3.5, col_);
    });
    line(ctx, [[X(tc), box.t], [X(tc), box.t + box.h]], c.muted, 1, [3, 3]);
  }
  function iqPanel(ctx, c, P, R) {
    const sz = Math.max(80, Math.min(P.w - 56, P.h - 90)), box = { l: P.x + (P.w - sz) / 2 + 12, t: P.y + 46, w: sz, h: sz }, colT1 = R.fw ? c.fa : c.ok, colT2 = R.fw ? c.ok : c.fa;
    const { X, Y } = axes(ctx, c, box, [-0.35, 0.35], [-0.35, 0.35], { xt: [-0.3, 0, 0.3].map(v => [v, v.toFixed(1)]), yt: [-0.3, 0, 0.3].map(v => [v, v.toFixed(1)]), xlabel: "X (I)" });
    badge14(ctx, P.x + 12, P.y + 10, 3, c); fitTxt14(ctx, tr("receiver마다 X + iY 화살 하나", "one X + iY arrow per receiver"), P.x + 26, P.y + 14, P.w - 30, { color: c.ink, size: 11.5, w: "600" });
    badge14(ctx, P.x + 12, P.y + 30, 4, c); fitTxt14(ctx, tr("화살 사이의 각과 길이 비 → S", "angle between arrows and length ratio → S"), P.x + 26, P.y + 34, P.w - 30, { color: c.ink, size: 11 });
    txt(ctx, "Y (Q)", box.l + 4, box.t + 12, { color: c.muted, size: 10.5 });
    line(ctx, [[X(0), box.t], [X(0), box.t + box.h]], c.line, 1); line(ctx, [[box.l, Y(0)], [box.l + box.w, Y(0)]], c.line, 1);
    /* reference 화살에서 test 화살까지의 각 (호) / angle from the reference arrow to each test arrow (arcs) */
    const aR = Math.atan2(R.ref[1], R.ref[0]);
    [[R.t1, colT1, 20], [R.t2, colT2, 32]].forEach(([z, col_, rr]) => {
      if (cabs(z) < 0.004) return;
      const d = rad(wrap(deg(Math.atan2(z[1], z[0]) - aR))), pts = [];
      for (let i = 0; i <= 40; i++) { const a = aR + d * i / 40; pts.push([X(0) + rr * Math.cos(a), Y(0) - rr * Math.sin(a)]); }
      line(ctx, pts, col_, 1.3, [3, 2]);
    });
    [[R.ref, c.sig, R.fw ? "a₁" : "a₂"], [R.t1, colT1, "b₁"], [R.t2, colT2, "b₂"]].forEach(([z, col_, lb]) => {
      if (cabs(z) < 0.004) { dot(ctx, X(0), Y(0), 3, col_); return; }
      arrow(ctx, X(0), Y(0), X(z[0]), Y(z[1]), col_, 2.2);
      const u = csc(z, 1 / cabs(z)); txt(ctx, lb, X(z[0]) + 12 * u[0], Y(z[1]) - 12 * u[1] + 4, { color: col_, size: 11.5, align: "center", w: "700" });
    });
  }
  const f = fig("cvNa", w => (w >= 700 ? 430 : 780), (ctx, w, h, c) => {
    const R = rx(), wide = w >= 700;
    const P0 = wide ? { x: 0, y: 0, w: w * 0.6 - 10, h } : { x: 0, y: 0, w, h: 330 };
    const P1 = wide ? { x: w * 0.6 + 10, y: 0, w: w * 0.4 - 10, h: 160 } : { x: 0, y: 340, w, h: 160 };
    const P2 = wide ? { x: w * 0.6 + 10, y: 170, w: w * 0.4 - 10, h: h - 170 } : { x: 0, y: 510, w, h: 270 };
    block(ctx, c, P0, R); ifPanel(ctx, c, P1, R); iqPanel(ctx, c, P2, R);
  });
  function upd() {
    const R = rx(), fw = R.fw, A = fw ? "a₁" : "a₂", s1 = fw ? "S11" : "S12", s2 = fw ? "S21" : "S22", q1 = cdiv(R.t1, R.ref), q2 = cdiv(R.t2, R.ref);
    $("rNa").textContent =
      `${fw ? tr("FWD: port 1이 보냄", "FWD: port 1 drives") : tr("REV: port 2가 보냄", "REV: port 2 drives")} · probe f₀ ${S.df >= 0 ? "+" : "−"} ${Math.abs(S.df).toFixed(1)} MHz · ${tr("source 흔들림", "source drift")} ${S.dr}°\n` +
      `b₁/${A} = ${cfmt(q1)} = 1.87 × ${s1} → ${s1} = ${cfmt(csc(q1, 1 / KF))} · b₂/${A} = ${cfmt(q2)} = 1.87 × ${s2} → ${s2} = ${cfmt(csc(q2, 1 / KF))}\n` +
      tr("source 흔들림: 화살이 모두 같은 각만큼 돈다 → 비는 그대로.", "source drift: all arrows turn by the same angle → the ratios stay.");
    paint(f);
  }
  bindSeg("gNa", v => { S.dir = v; upd(); });
  bindRange("iNaF", "oNaF", v => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1) + " MHz", v => { S.df = v; upd(); });
  bindRange("iNaS", "oNaS", v => v + "°", v => { S.dr = v; upd(); });
  playLoop14(f, $("bNaPlay"), dt => { S.t += dt; return true; }, [tr("▶ 파 보내기", "▶ Send waves"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  S.df = +$("iNaF").value; S.dr = +$("iNaS").value; upd();
})();

/* ───────────── 6절: 1-port error box를 한 단계씩 / §6 the one-port error box, step by step ───────────── */
(function () {
  /* 예시 값 (tools/ch14_theory_numbers.py): e00 = 0.05∠30°, e11 = 0.10∠−60°, e10e01 = 0.90∠−120°, 장치 0.5∠45° */
  /* EXAMPLE VALUES (tools/ch14_theory_numbers.py): e00 = 0.05∠30°, e11 = 0.10∠−60°, e10e01 = 0.90∠−120°, device 0.5∠45° */
  const S = { st: 6, p: 1, tm: 0.9, tp: -120, dm: 0.05, mm: 0.1, g: cpol(0.5, 45) };
  const PD = 30, PM = -60;
  const STEP = {
    1: tr("1 · 이상적인 VNA: Γ_M = Γ (short −1, open +1, load 0)", "1 · Ideal VNA: Γ_M = Γ (short −1, open +1, load 0)"),
    2: tr("2 · reflection tracking e10e01: 모든 Γ에 곱해져 그림이 줄고 돈다", "2 · Reflection tracking e10e01: multiplies every Γ, the picture shrinks and turns"),
    3: tr("3 · directivity e00: 모든 측정에 더해진다 → load가 e00으로 읽힌다", "3 · Directivity e00: added to every reading → the load reads e00"),
    4: tr("4 · source match e11: 1 − e11Γ로 나눈다 → 가장자리 점이 가장 많이 움직인다", "4 · Source match e11: divides by 1 − e11Γ → points near the edge move most"),
    5: tr("5 · 풀기: 측정 셋 (■ S, O, L) → e00, e11, e10e01", "5 · Solve: three readings (■ S, O, L) → e00, e11, e10e01"),
    6: tr("6 · 바로잡기: 보라 화살이 측정을 참 Γ로 되돌린다 (보라 고리를 끌어 보라)", "6 · Correct: the violet arrow takes the reading back to the true Γ (drag the violet ring)")
  };

  let raf = 0, geo = null;
  /* 단계 st, 진행 p에서 쓰는 오차 항 / error terms in use at step st and progress p */
  function terms(st = S.st, p = S.p) {
    const T = cpol(S.tm, S.tp), D = cpol(S.dm, PD), M = cpol(S.mm, PM);
    const t = st < 2 ? [1, 0] : st === 2 ? cpol(1 + p * (S.tm - 1), p * S.tp) : T;
    const d = st < 3 ? [0, 0] : st === 3 ? csc(D, p) : D;
    const m = st < 4 ? [0, 0] : st === 4 ? csc(M, p) : M;
    return { t, d, m };
  }
  const meas = (G, e) => cadd(e.d, cdiv(cmul(e.t, G), csub([1, 0], cmul(e.m, G))));
  /* 이상적인 표준 (−1, +1, 0)으로 손으로 푼 해 / closed-form solve with ideal standards (−1, +1, 0) */
  function solve() {
    const e = terms(6, 1), MS = meas([-1, 0], e), MO = meas([1, 0], e), ML = meas([0, 0], e);
    const e00 = ML, e11 = cdiv(csub(cadd(MS, MO), csc(e00, 2)), csub(MO, MS)), De = csub(cadd(e00, cmul(MO, e11)), MO);
    return { e00, e11, De, t: csub(cmul(e00, e11), De) };
  }
  const corr = (GM, s) => { const x = csub(GM, s.e00); return cdiv(x, cadd(s.t, cmul(s.e11, x))); };
  /* 가운데에 화살촉이 있는 선 / a line with an arrowhead in the middle */
  function mid(ctx, x0, y0, x1, y1, col_, wd, dash) {
    line(ctx, [[x0, y0], [x1, y1]], col_, wd, dash);
    const a = Math.atan2(y1 - y0, x1 - x0), xm = (x0 + x1) / 2 + 5 * Math.cos(a), ym = (y0 + y1) / 2 + 5 * Math.sin(a), L = 9;
    ctx.save(); ctx.fillStyle = col_; ctx.beginPath(); ctx.moveTo(xm, ym); ctx.lineTo(xm - L * Math.cos(a - 0.45), ym - L * Math.sin(a - 0.45)); ctx.lineTo(xm - L * Math.cos(a + 0.45), ym - L * Math.sin(a + 0.45)); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function plane(ctx, c, P) {
    const R = 1.25, m = 36, sz = Math.min(P.w - m - 10, P.h - 60), box = { l: P.x + m, t: P.y + 24, w: sz, h: sz };
    const { X, Y } = axes(ctx, c, box, [-R, R], [-R, R], { xt: [-1, -0.5, 0, 0.5, 1].map(v => [v, String(v)]), yt: [-1, -0.5, 0, 0.5, 1].map(v => [v, String(v)]) });
    geo = { box, R };
    txt(ctx, tr("Γ 평면 (가로 Re, 세로 Im)", "Γ plane (Re across, Im up)"), box.l, P.y + 13, { color: c.ink, size: 11.5, w: "600" });
    line(ctx, [[X(0), box.t], [X(0), box.t + box.h]], c.line, 1); line(ctx, [[box.l, Y(0)], [box.l + box.w, Y(0)]], c.line, 1);
    const e = terms(), ring = r => { const pts = []; for (let i = 0; i <= 240; i++) { const z = meas(cpol(r, i * 1.5), e); pts.push([X(z[0]), Y(z[1])]); } return pts; };
    const uc = []; for (let i = 0; i <= 240; i++) { const a = rad(i * 1.5); uc.push([X(Math.cos(a)), Y(Math.sin(a))]); }
    line(ctx, uc, c.muted, 1.2, [4, 4]); line(ctx, ring(0.5), c.ink, 1, [2, 3]); line(ctx, ring(1), c.ink, 2.2);
    badge14(ctx, X(-0.71) - 12, Y(0.71) - 12, 1, c);
    [[[-1, 0], "S"], [[1, 0], "O"], [[0, 0], "L"]].forEach(([G, k]) => {
      const z = meas(G, e); dot(ctx, X(G[0]), Y(G[1]), 4, null, c.muted); line(ctx, [[X(G[0]), Y(G[1])], [X(z[0]), Y(z[1])]], c.muted, 1, [2, 2]);
      ctx.fillStyle = c.ink; ctx.fillRect(X(z[0]) - 5, Y(z[1]) - 5, 10, 10); txt(ctx, k, X(z[0]) + 8, Y(z[1]) - 7, { color: c.ink, size: 12, w: "700" });
      if (k === "S" && S.st >= 5) badge14(ctx, X(z[0]) + 30, Y(z[1]) - 11, 5, c);
    });
    const GM = meas(S.g, e);
    dot(ctx, X(S.g[0]), Y(S.g[1]), 7, null, c.vio); txt(ctx, "Γ", X(S.g[0]) + 10, Y(S.g[1]) + 4, { color: c.vio, size: 12, w: "700" });
    if (S.st < 6) { dot(ctx, X(GM[0]), Y(GM[1]), 6, c.vio, c.ink); txt(ctx, "Γ_M", X(GM[0]) + 9, Y(GM[1]) + 15, { color: c.vio, size: 11.5, w: "700" }); }
    else {
      const so = solve(), Gc = corr(GM, so), q = REDUCED ? 1 : S.p, Gp = cadd(csc(GM, 1 - q), csc(Gc, q));
      dot(ctx, X(GM[0]), Y(GM[1]), 5.5, c.bg, c.vio); txt(ctx, "Γ_M", X(GM[0]) + 9, Y(GM[1]) + 15, { color: c.vio, size: 11.5, w: "700" });
      if (cabs(csub(Gp, GM)) > 0.03) arrow(ctx, X(GM[0]), Y(GM[1]), X(Gp[0]), Y(Gp[1]), c.vio, 1.6);
      dot(ctx, X(Gp[0]), Y(Gp[1]), 5, c.vio, c.ink); badge14(ctx, X(Gp[0]) - 22, Y(Gp[1]) - 10, 6, c);
    }
  }
  function graph(ctx, c, P) {
    const e = terms(), st = S.st, x1 = P.x + Math.min(P.w - 20, 360), xa = P.x + 34, xd = xa + 40, xn = x1 - 52, xe = xn - 44, xg = xn + 30, yA = P.y + 56, yB = P.y + 150;
    txt(ctx, tr("1-port signal-flow graph", "one-port signal-flow graph"), P.x + 4, P.y + 13, { color: c.ink, size: 11.5, w: "600" });
    ctx.fillStyle = c.wash; ctx.fillRect(xn + 10, yA - 16, 42, yB - yA + 32); txt(ctx, tr("장치", "device"), xn + 31, yA - 22, { color: c.muted, size: 10, align: "center" });
    const on = (k, col_) => (st >= k ? col_ : c.line);
    mid(ctx, xa, yA, xn, yA, on(2, c.ok), st >= 2 ? 2.6 : 1.4); mid(ctx, xn, yB, xa, yB, on(2, c.ok), st >= 2 ? 2.6 : 1.4);
    mid(ctx, xd, yA, xd, yB, on(3, c.sig), st >= 3 ? 2.6 : 1.2, st >= 3 ? null : [3, 3]);
    mid(ctx, xe, yB, xe, yA, on(4, c.fa), st >= 4 ? 2.6 : 1.2, st >= 4 ? null : [3, 3]);
    line(ctx, [[xn, yA], [xg, yA]], c.vio, 2); line(ctx, [[xn, yB], [xg, yB]], c.vio, 2); mid(ctx, xg, yA, xg, yB, c.vio, 2.4);
    [[xa, yA], [xa, yB], [xd, yA], [xd, yB], [xe, yA], [xe, yB], [xn, yA], [xn, yB]].forEach(([x, y]) => dot(ctx, x, y, 3.2, c.ink));
    txt(ctx, "a₀", xa - 8, yA + 4, { color: c.ink, size: 12, align: "right", w: "600" }); txt(ctx, "b₀", xa - 8, yB + 4, { color: c.ink, size: 12, align: "right", w: "600" });
    txt(ctx, "a₁", xn, yA - 8, { color: c.ink, size: 12, align: "center", w: "600" }); txt(ctx, "b₁", xn, yB + 18, { color: c.ink, size: 12, align: "center", w: "600" });
    txt(ctx, "e₁₀", (xa + xn) / 2, yA - 9, { color: on(2, c.ok), size: 12, align: "center", w: "700" }); txt(ctx, "e₀₁", (xa + xn) / 2, yB + 18, { color: on(2, c.ok), size: 12, align: "center", w: "700" });
    txt(ctx, "e₀₀", xd + 7, (yA + yB) / 2 + 4, { color: on(3, c.sig), size: 12, w: "700" }); txt(ctx, "e₁₁", xe - 7, (yA + yB) / 2 + 4, { color: on(4, c.fa), size: 12, align: "right", w: "700" });
    txt(ctx, "Γ", xg + 8, (yA + yB) / 2 + 4, { color: c.vio, size: 12, w: "700" });
    badge14(ctx, (xa + xn) / 2 - 28, yA - 13, 2, c); badge14(ctx, xd + 46, (yA + yB) / 2, 3, c); badge14(ctx, xe - 46, (yA + yB) / 2, 4, c);
    let y = yB + 46; const W = P.w - 8;
    txt(ctx, "Γ_M = e₀₀ + e₁₀e₀₁Γ / (1 − e₁₁Γ)", P.x + 4, y, { color: c.ink, size: 12, mono: true }); y += 20;
    txt(ctx, `e₀₀ = ${cfmt(e.d)}`, P.x + 4, y, { color: on(3, c.sig), size: 11.5, mono: true }); y += 17;
    txt(ctx, `e₁₁ = ${cfmt(e.m)}`, P.x + 4, y, { color: on(4, c.fa), size: 11.5, mono: true }); y += 17;
    txt(ctx, `e₁₀e₀₁ = ${cfmt(e.t)}`, P.x + 4, y, { color: on(2, c.ok), size: 11.5, mono: true }); y += 22;
    wrapTxt14(ctx, tr("회색 점선 원과 ○: 참 (|Γ| = 1, 이상적인 표준) · 검은 원과 ■ S, O, L: VNA가 읽는 곳 · 보라: 장치 (고리 = 참, 점 = 측정)", "grey dashed circle and ○: true (|Γ| = 1, ideal standards) · black circle and ■ S, O, L: where the VNA reads them · violet: the device (ring = true, dot = measured)"), P.x + 4, y, W, 14, { color: c.muted, size: 10.5 });
  }
  const dims = w => { const wide = w >= 640, sz = wide ? Math.min(420, Math.round(w * 0.56)) : Math.min(w, 420); return { wide, sz }; };
  const f = fig("cvCs", w => { const { wide, sz } = dims(w); return wide ? sz + 26 : sz + 26 + 330; }, (ctx, w, h, c) => {
    const { wide, sz } = dims(w);
    plane(ctx, c, { x: 0, y: 0, w: sz, h: sz + 26 });
    graph(ctx, c, wide ? { x: sz + 24, y: 0, w: w - sz - 24, h } : { x: 0, y: sz + 30, w, h: 320 });
  });
  function upd() {
    const e = terms(), MS = meas([-1, 0], e), MO = meas([1, 0], e), ML = meas([0, 0], e), GM = meas(S.g, e);
    [["iCsT", 2], ["iCsP", 2], ["iCsD", 3], ["iCsM", 4]].forEach(([id, k]) => { $(id).closest("label").style.display = S.st >= k ? "" : "none"; });
    let s = STEP[S.st] + `\nshort → ${cfmt(MS)}, open → ${cfmt(MO)}, load → ${cfmt(ML)} · ${tr("장치", "device")} Γ = ${cfmt(S.g)} → Γ_M = ${cfmt(GM)}`;
    if (S.st >= 5) { const so = solve();
      s += `\n${tr("풀이", "solved")}: e00 = Γ_ML = ${cfmt(so.e00)}, e11 = ${cfmt(so.e11)}, e10e01 = ${cfmt(so.t)}`;
      if (S.st === 6) s += `\n${tr("바로잡은", "corrected")} Γ = ${cfmt(corr(GM, so))} (${tr("참값", "true")} ${cfmt(S.g)})`; }
    $("rCs").textContent = s; paint(f);
  }
  function grow() {
    cancelAnimationFrame(raf); if (REDUCED || S.st === 1 || S.st === 5) { S.p = 1; upd(); return; }
    S.p = 0; const t0 = performance.now();
    const loop = t => { S.p = Math.min(1, (t - t0) / 1200); upd(); if (S.p < 1) raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
  }
  const live = fn => v => { cancelAnimationFrame(raf); fn(v); S.p = 1; upd(); };
  bindSeg("gCs", v => { S.st = +v; grow(); });
  bindRange("iCsT", "oCsT", v => v.toFixed(2), live(v => { S.tm = v; }));
  bindRange("iCsP", "oCsP", v => v + "°", live(v => { S.tp = v; }));
  bindRange("iCsD", "oCsD", v => v.toFixed(3), live(v => { S.dm = v; }));
  bindRange("iCsM", "oCsM", v => v.toFixed(2), live(v => { S.mm = v; }));
  dragOn(f, (x, y) => { if (!geo) return null; const b = geo.box; return x >= b.l && x <= b.l + b.w && y >= b.t && y <= b.t + b.h ? 0 : null; },
    (k, x, y) => { const b = geo.box, R = geo.R; let g = [(x - b.l) / b.w * 2 * R - R, R - (y - b.t) / b.h * 2 * R]; const m = cabs(g); if (m > 0.98) g = csc(g, 0.98 / m); S.g = g; cancelAnimationFrame(raf); S.p = 1; upd(); });
  S.tm = +$("iCsT").value; S.tp = +$("iCsP").value; S.dm = +$("iCsD").value; S.mm = +$("iCsM").value; upd();
})();

/* ───────────── 7절: 사슬과 왕복 반사 / §7 chains and bounces ───────────── */
(function () {
  const S = { pre: "ser", bl: 45, n: 0, u: 1 }, NMAX = 8;
  /* 2×2 복소 matrix (원소 [re, im]) / 2×2 complex matrices (entries [re, im]) */
  const mm = (A, B) => [[cadd(cmul(A[0][0], B[0][0]), cmul(A[0][1], B[1][0])), cadd(cmul(A[0][0], B[0][1]), cmul(A[0][1], B[1][1]))],
                        [cadd(cmul(A[1][0], B[0][0]), cmul(A[1][1], B[1][0])), cadd(cmul(A[1][0], B[0][1]), cmul(A[1][1], B[1][1]))]];
  const det = A => csub(cmul(A[0][0], A[1][1]), cmul(A[0][1], A[1][0])), Re = v => [v, 0], Im = v => [0, v];
  /* ABCD → S (Pozar 표 4.2, Z0 = 50 Ω), S → T, T → S / ABCD → S (Pozar Table 4.2), S → T, T → S */
  function a2s(M) {
    const [A, B, C, D] = [M[0][0], M[0][1], M[1][0], M[1][1]], Bz = csc(B, 1 / 50), Cz = csc(C, 50), dd = cadd(cadd(A, Bz), cadd(Cz, D));
    return [[cdiv(csub(cadd(A, Bz), cadd(Cz, D)), dd), cdiv(csc(det(M), 2), dd)], [cdiv(Re(2), dd), cdiv(cadd(csub(Bz, A), csub(D, Cz)), dd)]];
  }
  const s2t = s => { const k = cdiv(Re(1), s[1][0]); return [[cmul(csc(det(s), -1), k), cmul(s[0][0], k)], [cmul(csc(s[1][1], -1), k), k]]; };
  const t2s = t => { const k = cdiv(Re(1), t[1][1]); return [[cmul(t[0][1], k), cmul(det(t), k)], [k, cmul(csc(t[1][0], -1), k)]]; };
  const SER = [[Re(1), Re(50)], [Re(0), Re(1)]], LINE = b => [[Re(Math.cos(b)), Im(50 * Math.sin(b))], [Im(Math.sin(b) / 50), Re(Math.cos(b))]];
  const PS = 10 ** (-3 / 20), PAD = [[Re(0), Re(PS)], [Re(PS), Re(0)]], THRU = [[Re(0), Re(1)], [Re(1), Re(0)]];
  const nSer = () => tr("직렬 50 Ω", "series 50 Ω");
  function chain() {
    if (S.pre === "pad") return { A: PAD, B: PAD, nA: "3 dB pad", nB: "3 dB pad" };
    if (S.pre === "line") return { A: a2s(SER), B: a2s(mm(LINE(rad(S.bl)), SER)), nA: nSer(), nB: tr(`line (βl = ${S.bl}°) + 직렬 50 Ω`, `line (βl = ${S.bl}°) + series 50 Ω`) };
    if (S.pre === "thru") return { A: THRU, B: a2s(SER), nA: "thru", nB: nSer() };
    return { A: a2s(SER), B: a2s(SER), nA: nSer(), nB: nSer() };
  }
  function calc() {
    const ch = chain(), TA = s2t(ch.A), TB = s2t(ch.B), St = t2s(mm(TA, TB)), Sw = mm(ch.A, ch.B), lg = cmul(ch.A[1][1], ch.B[0][0]);
    const terms = []; let p = cmul(ch.A[1][0], ch.B[1][0]); for (let k = 0; k <= NMAX; k++) { terms.push(p); p = cmul(p, lg); }
    const sums = []; terms.reduce((a, t) => { const s = cadd(a, t); sums.push(s); return s; }, [0, 0]);
    return { ...ch, TA, TB, St, Sw, lg, terms, sums };
  }
  const num = z => (Math.abs(z[1]) < 1e-9 ? z[0].toFixed(4) : cfmt(z));
  /* 상자 안의 짧은 꼴 / short form inside the boxes */
  const num2 = z => (Math.abs(z[1]) < 1e-9 ? z[0].toFixed(3) : `${cabs(z).toFixed(2)}∠${Math.round(cang(z))}°`);
  function chainPanel(ctx, c, P, C) {
    const yM = P.y + 104, bw = Math.min(118, (P.w - 120) / 3), xA0 = P.x + 34, xA1 = xA0 + bw, xB1 = P.x + P.w - 34, xB0 = xB1 - bw, k = S.n;
    badge14(ctx, P.x + 12, P.y + 9, 1, c); txt(ctx, tr("block 둘 사이를 튀는 파", "a wave bouncing between two blocks"), P.x + 26, P.y + 13, { color: c.ink, size: 11.5, w: "600" });
    arrow(ctx, P.x + 4, yM, xA0, yM, c.muted, 1.4); arrow(ctx, xB1, yM, P.x + P.w - 2, yM, c.muted, 1.4);
    [[xA0, C.A, C.nA, "A"], [xB0, C.B, C.nB, "B"]].forEach(([x, s, nm, lb]) => {
      ctx.fillStyle = c.wash; ctx.fillRect(x, yM - 30, bw, 60); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.3; ctx.strokeRect(x, yM - 30, bw, 60);
      wrapTxt14(ctx, `${lb}: ${nm}`, x, yM - 58, bw + 30, 13, { color: c.ink, size: 10.5, w: "600" });
      txt(ctx, `S11 ${num2(s[0][0])}`, x + 5, yM - 8, { color: c.ink, size: 9.5, mono: true }); txt(ctx, `S21 ${num2(s[1][0])}`, x + 5, yM + 12, { color: c.ink, size: 9.5, mono: true });
    });
    /* k번째 경로: 틈에서 2k + 1 다리 / path k: 2k + 1 legs in the gap */
    const legs = 2 * k + 1, top = yM - 22, span = 44, pts = [[xA1, legs === 1 ? yM : top]];
    for (let i = 0; i < legs; i++) { const y = legs === 1 ? yM : top + span * i / (legs - 1), x = i % 2 === 0 ? xB0 : xA1; pts.push([x, y]); if (i < legs - 1) pts.push([x, top + span * (i + 1) / (legs - 1)]); }
    line(ctx, pts, c.vio, 2);
    /* 움직이는 점 / moving dot */
    const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); L += d; }
    let s = S.u * L, i = 0; while (i < segs.length - 1 && s > segs[i]) { s -= segs[i]; i++; }
    const q = segs[i] ? s / segs[i] : 0, px = pts[i][0] + q * (pts[i + 1][0] - pts[i][0]), py = pts[i][1] + q * (pts[i + 1][1] - pts[i][1]);
    dot(ctx, px, py, 5, c.vio, c.ink);
    let y = yM + 56; const W = P.w - 30;
    badge14(ctx, P.x + 12, y - 4, k === 0 ? 2 : 3, c);
    y += 15 * wrapTxt14(ctx, k === 0 ? tr("경로 0: 곧장 지나감 = S21A × S21B", "path 0: straight through = S21A × S21B") : tr(`경로 ${k}: 틈에서 ${k}번 왕복 = S21A (S22A S11B)^${k} S21B`, `path ${k}: ${k} round trip${k > 1 ? "s" : ""} in the gap = S21A (S22A S11B)^${k} S21B`), P.x + 26, y, W, 15, { color: c.vio, size: 11, w: "600" });
    y += 15 * wrapTxt14(ctx, `= ${num(C.terms[k])} · ${tr("loop gain", "loop gain")} S22A·S11B = ${num(C.lg)}`, P.x + 26, y, W, 15, { color: c.ink, size: 11, mono: true });
    wrapTxt14(ctx, `${tr("경로 0…" + k + "의 합", "sum of paths 0…" + k)} = ${num(C.sums[k])}`, P.x + 26, y + 4, W, 15, { color: c.ink, size: 11, mono: true });
  }
  /* convergence: 경로 수에 따른 |합| / convergence: |sum| versus the number of paths */
  function convPanel(ctx, c, P, C) {
    const vT = cabs(C.St[1][0]), vW = cabs(C.Sw[1][0]), top = 1.18 * Math.max(0.3, vT, vW, ...C.sums.map(cabs)), box = { l: P.x + 44, t: P.y + 24, w: P.w - 56, h: P.h - 56 };
    const { X, Y } = axes(ctx, c, box, [-0.3, NMAX + 0.3], [0, top], { xt: [0, 2, 4, 6, 8].map(v => [v, String(v)]), yt: niceTicks(0, top, 3, v => v.toFixed(2)), xlabel: tr("더한 경로의 마지막 번호", "last path added") });
    txt(ctx, tr("|S21|: 경로를 더할수록", "|S21| as paths are added"), P.x + 4, P.y + 13, { color: c.ink, size: 11.5, w: "600" });
    line(ctx, [[box.l, Y(vT)], [box.l + box.w, Y(vT)]], c.ink, 2, [6, 4]); line(ctx, [[box.l, Y(vW)], [box.l + box.w, Y(vW)]], c.miss, 2, [2, 3]);
    txt(ctx, `${tr("T 곱", "T product")} ${vT.toFixed(3)}`, box.l + 4, Y(vT) - 5, { color: c.ink, size: 10.5, w: "700" });
    txt(ctx, `S·S ${tr("(틀림)", "(wrong)")} ${vW.toFixed(3)}`, box.l + box.w - 4, Y(vW) + 13 > box.t + box.h - 4 ? Y(vW) - 5 : Y(vW) + 13, { color: c.miss, size: 10.5, w: "700", align: "right" });
    const pts = C.sums.slice(0, S.n + 1).map((z, k) => [X(k), Y(cabs(z))]);
    line(ctx, pts, c.vio, 1.6); pts.forEach(([x, y]) => dot(ctx, x, y, 3.6, c.vio, c.ink));
  }
  function planePanel(ctx, c, P, C) {
    const pts = [[0, 0], C.St[1][0], C.Sw[1][0], ...C.sums.slice(0, S.n + 1)];
    const E = 1.18 * Math.max(0.3, ...pts.map(z => Math.max(Math.abs(z[0]), Math.abs(z[1]))));
    const sz = Math.min(P.w - 56, P.h - 56), box = { l: P.x + 44 + Math.max(0, (P.w - 56 - sz) / 2), t: P.y + 24, w: sz, h: sz };
    const tk = niceTicks(-E, E, 6, v => v.toFixed(1));
    const { X, Y } = axes(ctx, c, box, [-E, E], [-E, E], { xt: tk, yt: tk, xlabel: "Re S21" });
    txt(ctx, tr("S21 평면: 경로를 꼬리에 이어 더함", "S21 plane: paths added tip to tail"), P.x + 4, P.y + 13, { color: c.ink, size: 11.5, w: "600" });
    line(ctx, [[X(0), box.t], [X(0), box.t + box.h]], c.line, 1); line(ctx, [[box.l, Y(0)], [box.l + box.w, Y(0)]], c.line, 1);
    let a = [0, 0];
    for (let k = 0; k <= S.n; k++) { const b = C.sums[k]; if (cabs(csub(b, a)) * box.w / (2 * E) > 3) arrow(ctx, X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), c.vio, k === S.n ? 2.4 : 1.4); a = b; }
    const St = C.St[1][0], Sw = C.Sw[1][0];
    dot(ctx, X(St[0]), Y(St[1]), 8, null, c.ink);
    if (box.l + box.w - X(St[0]) > 104) { txt(ctx, tr("T 곱", "T product"), X(St[0]) + 12, Y(St[1]) - 8, { color: c.ink, size: 11, w: "700" }); ctx.save(); ctx.font = "700 11px " + FS; const lw = ctx.measureText(tr("T 곱", "T product")).width; ctx.restore(); badge14(ctx, X(St[0]) + 24 + lw, Y(St[1]) - 12, 4, c); }
    else { txt(ctx, tr("T 곱", "T product"), X(St[0]), Y(St[1]) - 14, { color: c.ink, size: 11, align: "center", w: "700" }); badge14(ctx, X(St[0]) - 44, Y(St[1]) - 18, 4, c); }
    ctx.save(); ctx.strokeStyle = c.miss; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(X(Sw[0]) - 6, Y(Sw[1]) - 6); ctx.lineTo(X(Sw[0]) + 6, Y(Sw[1]) + 6); ctx.moveTo(X(Sw[0]) + 6, Y(Sw[1]) - 6); ctx.lineTo(X(Sw[0]) - 6, Y(Sw[1]) + 6); ctx.stroke(); ctx.restore();
    txt(ctx, tr("S·S (틀림)", "S·S (wrong)"), X(Sw[0]) - 10, Y(Sw[1]) + 16, { color: c.miss, size: 11, align: "right", w: "700" });
    badge14(ctx, X(Sw[0]) + 4, Y(Sw[1]) + 20, 5, c);
    dot(ctx, X(a[0]), Y(a[1]), 4.5, c.vio, c.ink);
  }
  const f = fig("cvCh", w => (w >= 680 ? 450 : 780), (ctx, w, h, c) => {
    const C = calc(), wide = w >= 680;
    chainPanel(ctx, c, wide ? { x: 0, y: 0, w: w * 0.55 - 12, h: 250 } : { x: 0, y: 0, w, h: 250 }, C);
    convPanel(ctx, c, wide ? { x: 0, y: 250, w: w * 0.55 - 12, h: 200 } : { x: 0, y: 255, w, h: 180 }, C);
    planePanel(ctx, c, wide ? { x: w * 0.55 + 12, y: 0, w: w * 0.45 - 12, h } : { x: 0, y: 440, w, h: 340 }, C);
  });
  function setRead() {
    const C = calc(), k = S.n, A = C.A, B = C.B, St = C.St, Sw = C.Sw;
    $("iChL").closest("label").style.display = S.pre === "line" ? "" : "none";
    let s = `T_A·T_B → S21 = ${num(St[1][0])}, S11 = ${num(St[0][0])}` + (S.pre === "ser" ? tr(" (100 Ω 저항 하나와 같다)", " (the same as one 100 Ω resistor)") : S.pre === "pad" ? " (−6.0 dB)" : "") + "\n" +
      `${tr("S matrix를 곱하면 (틀림)", "multiplying the S matrices (wrong)")}: (2,1) = ${num(Sw[1][0])}, (1,1) = ${num(Sw[0][0])}\n` +
      `${tr("경로 0…" + k, "paths 0…" + k)}: ${C.terms.slice(0, Math.min(k, 4) + 1).map(num).join(" + ")}${k > 4 ? " + …" : ""} = ${num(C.sums[k])}`;
    if (S.pre === "thru") s += "\n" + tr("thru: T = I → 사슬이 B 하나와 같다 (그래서 thru의 측정은 T_A T_C)", "thru: T = I → the chain equals B alone (so measuring the thru gives T_A T_C)");
    if (S.pre === "pad") s += "\n" + tr("matched pad: S11 = S22 = 0 → 왕복 반사 없음, 경로 0이 전부", "matched pads: S11 = S22 = 0 → no bounces, path 0 is everything");
    $("rCh").textContent = s;
  }
  function upd() { setRead(); paint(f); }
  bindSeg("gCh", v => { S.pre = v; S.n = 0; S.u = 1; upd(); });
  bindRange("iChL", "oChL", v => v + "°", v => { S.bl = v; if (S.pre === "line") upd(); });
  playLoop14(f, $("bChPlay"), dt => {
    if (S.n >= NMAX && S.u >= 1) { S.n = 0; S.u = 0; setRead(); }
    S.u += dt / 1.1;
    if (S.u >= 1) { if (S.n >= NMAX) { S.u = 1; return false; } S.n++; S.u = 0; setRead(); }
    return true;
  }, [tr("▶ 왕복 반사 더하기", "▶ Add bounces"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  $("bChReset").addEventListener("click", () => { S.n = 0; S.u = 1; upd(); });
  S.bl = +$("iChL").value; upd();
})();

/* ───────────── 8절: 단순 model / §8 the simple model ───────────── */
(function () {
  /* 예시 값 ω0 = 100, γ = 10 (Q = 10), F = 1 (tools/ch14_theory_numbers.py) / example values ω0 = 100, γ = 10, F = 1 */
  const S = { m: "x", lq: 1, u: 0.5 }, W0 = 100;
  const Qv = () => 10 ** S.lq, gam = () => W0 / Qv();
  const amp = (w, g) => cdiv([1, 0], [W0 * W0 - w * w, g * w]), cur = (w, g) => cmul([0, w], amp(w, g));
  const resp = (w, g) => (S.m === "x" ? amp(w, g) : cur(w, g));
  const span = g => { const hw = Math.min(W0, 10 * g); return [Math.max(0.5, W0 - hw), W0 + hw]; };
  /* |z|²의 반값 폭 / full width at half maximum of |z|² */
  function fwhm(g) {
    const wp = S.m === "x" && W0 * W0 > g * g / 2 ? Math.sqrt(W0 * W0 - g * g / 2) : W0, half = cabs(resp(wp, g)) ** 2 / 2, F = w => cabs(resp(w, g)) ** 2 - half;
    const bis = (a, b) => { for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if ((F(m) > 0) === (F(a) > 0)) a = m; else b = m; } return (a + b) / 2; };
    return F(1e-6) > 0 ? NaN : bis(wp, 1e4) - bis(1e-6, wp);
  }
  /* |z|²가 peak의 절반인 두 ω / the two ω where |z|² is half its peak */
  function halfPts(g) {
    const wp = S.m === "x" && W0 * W0 > g * g / 2 ? Math.sqrt(W0 * W0 - g * g / 2) : W0, half = cabs(resp(wp, g)) ** 2 / 2, F = w => cabs(resp(w, g)) ** 2 - half;
    const bis = (a, b) => { for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if ((F(m) > 0) === (F(a) > 0)) a = m; else b = m; } return (a + b) / 2; };
    return F(1e-6) > 0 ? null : { wp, l: bis(1e-6, wp), r: bis(wp, 1e4) };
  }
  /* 판 제목: badge + 글 / panel title: badge + text */
  const ptitle = (ctx, c, p, n, s_) => { if (n) badge14(ctx, p.x + 12, p.y + 10, n, c); fitTxt14(ctx, s_, p.x + (n ? 26 : 4), p.y + 14, p.w - 30, { color: c.ink, size: 11.5, w: "600" }); };
  const f = fig("cvOs", w => (w >= 760 ? 340 : stacked(w, 220, 2, 20) ? 900 : 640), (ctx, w, h, c) => {
    const g = gam(), [lo, hi] = span(g), N = 700, ws = Array.from({ length: N + 1 }, (_, i) => lo + (hi - lo) * i / N), zs = ws.map(x => resp(x, g));
    const wd = Math.max(lo, Math.min(hi, W0 + S.u * g)), zd = resp(wd, g), hp = halfPts(g);
    let P; if (w >= 760) P = panels(w, h, 3, 20, 220); else if (stacked(w, 220, 2, 20)) P = [0, 1, 2].map(i => ({ x: 0, y: i * h / 3, w, h: h / 3 }));
    else { const t = panels(w, h * 0.5, 2, 20, 220); P = [t[0], t[1], { x: w / 2 - Math.min(w, h * 0.5) / 2, y: h * 0.5, w: Math.min(w, h * 0.5), h: h * 0.5 }]; }
    const xt = niceTicks(lo, hi, 4, v => (hi - lo < 20 ? v.toFixed(1) : v.toFixed(0)));
    const mag = Math.max(...zs.map(cabs)) * 1.18;
    /* 크기: 검정 곡선, 초록 ω0, 빨강 FWHM = γ / size: black curve, green ω0, red FWHM = γ */
    { const p = P[0], box = { l: p.x + 68, t: p.y + 42, w: p.w - 80, h: p.h - 80 };
      ptitle(ctx, c, p, 0, tr("크기: Lorentzian", "size: a Lorentzian"));
      const { X, Y } = axes(ctx, c, box, [lo, hi], [0, mag], { xt, yt: niceTicks(0, mag, 4, v => sci(v, 1)), xlabel: "ω", ylabel: S.m === "x" ? tr("|A| (변위)", "|A| (displacement)") : tr("|iωA| (전류)", "|iωA| (current)") });
      line(ctx, [[X(W0), box.t], [X(W0), box.t + box.h]], c.ok, 1.2, [5, 4]);
      clipBox(ctx, box); line(ctx, ws.map((x, i) => [X(x), Y(cabs(zs[i]))]), c.ink, 2); ctx.restore();
      if (hp) { const yh = Y(cabs(resp(hp.wp, g)) / Math.SQRT2); hbr14(ctx, X(hp.l), X(hp.r), yh, c.fa, true);
        const lbl = `FWHM = γ`; txt(ctx, lbl, X(hp.r) + 6, yh + 4, { color: c.fa, size: 10.5, w: "700" });
        ctx.save(); ctx.font = "700 10.5px " + FS; const lw = ctx.measureText(lbl).width; ctx.restore(); badge14(ctx, X(hp.r) + 18 + lw, yh, 4, c); }
      txt(ctx, "ω₀", X(W0) + 4, box.t + 10, { color: c.ok, size: 10.5, w: "700" });
      line(ctx, [[X(wd), box.t], [X(wd), box.t + box.h]], c.vio, 1.2, [4, 3]); dot(ctx, X(wd), Y(cabs(zd)), 5.5, c.vio, c.ink); }
    /* phase: 왼쪽 끝, ω0, 오른쪽 끝에 badge 1–3 / phase: badges 1–3 at the left end, ω0, the right end */
    { const p = P[1], box = { l: p.x + 50, t: p.y + 42, w: p.w - 64, h: p.h - 80 }, pr = S.m === "x" ? [-200, 20] : [-110, 110];
      ptitle(ctx, c, p, 0, tr("phase: 180° 회전", "phase: a 180° turn"));
      const { X, Y } = axes(ctx, c, box, [lo, hi], pr, { xt, yt: (S.m === "x" ? [0, -90, -180] : [90, 0, -90]).map(v => [v, v + "°"]), xlabel: "ω", ylabel: "phase" });
      const ph = z => cang(z) + (S.m === "x" && cang(z) > 5 ? -360 : 0);
      line(ctx, [[X(W0), box.t], [X(W0), box.t + box.h]], c.ok, 1.2, [5, 4]);
      clipBox(ctx, box); line(ctx, ws.map((x, i) => [X(x), Y(ph(zs[i]))]), c.ink, 2); ctx.restore();
      const p0 = ph(zs[0]), p1 = ph(zs[N]), pm = ph(resp(W0, g));
      badge14(ctx, X(lo) + 14, Y(p0) + 16, 1, c); badge14(ctx, X(W0) + 16, Y(pm) - 10, 2, c); badge14(ctx, X(hi) - 14, Y(p1) - 16, 3, c);
      line(ctx, [[X(wd), box.t], [X(wd), box.t + box.h]], c.vio, 1.2, [4, 3]); dot(ctx, X(wd), Y(ph(zd)), 5.5, c.vio, c.ink); }
    /* complex plane: 원 (점선)과 응답, ω0 = 먼 점 / complex plane: circle (dashed) and response, ω0 = the far point */
    { const p = P[2], all = zs.concat([[0, 0]]), x0 = Math.min(...all.map(z => z[0])), x1 = Math.max(...all.map(z => z[0])), y0 = Math.min(...all.map(z => z[1])), y1 = Math.max(...all.map(z => z[1]));
      const half = 0.58 * Math.max(x1 - x0, y1 - y0), cx_ = (x0 + x1) / 2, cy_ = (y0 + y1) / 2, sz = Math.min(p.w - 64, p.h - 80), box = { l: p.x + (p.w - sz) / 2 + 18, t: p.y + 42, w: sz, h: sz };
      ptitle(ctx, c, p, S.m === "x" ? 5 : 6, S.m === "x" ? tr("변위 x: 원에 가깝기만", "displacement x: only roughly a circle") : tr("전류 ẋ: 정확한 원", "current ẋ: an exact circle"));
      const tx = niceTicks(cx_ - half, cx_ + half, 3, v => sci(v, 1)), ty = niceTicks(cy_ - half, cy_ + half, 3, v => sci(v, 1));
      const { X, Y } = axes(ctx, c, box, [cx_ - half, cx_ + half], [cy_ - half, cy_ + half], { xt: tx, yt: ty, xlabel: "Re", ylabel: "Im" });
      line(ctx, [[X(0), box.t], [X(0), box.t + box.h]], c.line, 1); line(ctx, [[box.l, Y(0)], [box.l + box.w, Y(0)]], c.line, 1);
      const zc = resp(W0, g), cc = csc(zc, 0.5), rr = cabs(cc), circ = [];
      for (let i = 0; i <= 240; i++) { const a = rad(i * 1.5); circ.push([X(cc[0] + rr * Math.cos(a)), Y(cc[1] + rr * Math.sin(a))]); }
      line(ctx, circ, c.muted, 1.2, [4, 4]);
      clipBox(ctx, box); line(ctx, zs.map(z => [X(z[0]), Y(z[1])]), c.ink, 2); ctx.restore();
      dot(ctx, X(zc[0]), Y(zc[1]), 5, c.ok, c.ink); txt(ctx, "ω₀", X(zc[0]) + (S.m === "x" ? 10 : -10), Y(zc[1]) + (S.m === "x" ? 4 : -8), { color: c.ok, size: 11, w: "700", align: S.m === "x" ? "left" : "right" });
      dot(ctx, X(0), Y(0), 3.5, c.ink); txt(ctx, tr("원점: ω → 0, ∞", "origin: ω → 0, ∞"), X(0) + 6, Y(0) + (S.m === "x" ? -8 : 16), { color: c.muted, size: 10 });
      line(ctx, [[X(0), Y(0)], [X(zd[0]), Y(zd[1])]], c.vio, 1.4); dot(ctx, X(zd[0]), Y(zd[1]), 5.5, c.vio, c.ink);
      txt(ctx, "+", X(cc[0]), Y(cc[1]) + 4, { color: c.muted, size: 13, align: "center" }); }
  });
  function upd() {
    const g = gam(), Q = Qv(), [lo, hi] = span(g), wd = Math.max(lo, Math.min(hi, W0 + S.u * g)), z = resp(wd, g), fw = fwhm(g);
    let circ;
    if (S.m === "x") { const c0 = csc(amp(W0, g), 0.5), ds = []; for (let i = 0; i <= 2000; i++) { const x = lo + (hi - lo) * i / 2000; ds.push(cabs(csub(amp(x, g), c0))); }
      circ = tr(`변위의 원: 중심 A(ω₀)/2까지 거리 ${sci(Math.min(...ds), 2)} – ${sci(Math.max(...ds), 2)}, 반지름 ${sci(cabs(c0), 2)} (근사적인 원)`, `displacement curve: distance from the centre A(ω₀)/2 runs ${sci(Math.min(...ds), 2)} – ${sci(Math.max(...ds), 2)} around a radius ${sci(cabs(c0), 2)} (roughly a circle)`); }
    else circ = tr(`전류: 정확한 원, 중심 1/2γ = ${sci(0.5 / g, 3)}, 반지름 ${sci(0.5 / g, 3)}`, `current: exact circle, centre 1/2γ = ${sci(0.5 / g, 3)}, radius ${sci(0.5 / g, 3)}`);
    let s = `Q = ${Q.toFixed(Q < 100 ? 1 : 0)} (γ = ${g.toPrecision(3)}), ω₀ = 100: ω = ${wd.toFixed(2)} → ${S.m === "x" ? "|A|" : "|iωA|"} = ${sci(cabs(z), 3)}, phase ${cang(z).toFixed(1)}°\n` +
      `${tr("|z|²의 FWHM", "FWHM of |z|²")} = ${isNaN(fw) ? "–" : fw.toPrecision(4)} (γ = ${g.toPrecision(4)}) · ${circ}`;
    $("rOs").textContent = s; paint(f);
  }
  const qs = bindRange("iOsQ", "oOsQ", v => (10 ** v).toFixed(10 ** v < 100 ? 1 : 0), v => { S.lq = v; upd(); });
  bindRange("iOsW", "oOsW", v => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2) + " γ", v => { S.u = v; upd(); });
  bindSeg("gOsM", v => { S.m = v; upd(); });
  const wsl = $("iOsW");
  playLoop14(f, $("bOsPlay"), dt => { S.u += dt * 1.6; if (S.u > 5) S.u = -5; wsl.value = S.u; $("oOsW").textContent = (S.u >= 0 ? "+" : "−") + Math.abs(S.u).toFixed(2) + " γ"; upd(); return true; }, [tr("▶ ω 훑기", "▶ Sweep ω"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  S.lq = +qs.value; S.u = +wsl.value; upd();
})();

/* ───────────── 9절: resonance의 세 모습 (MODEL, 예시 값) / §9 three views of one resonance (MODEL, example values) ───────────── */
(function () {
  /* 예시 값: 9절 예제와 같다 f0 = 4000 MHz, Q_L = 400 (FWHM 10 MHz), A = 1
     EXAMPLE VALUES, the same as the §9 worked example: f0 = 4000 MHz, Q_L = 400 (FWHM 10 MHz), A = 1 */
  const F0 = 4000, QL = 400, HW = F0 / QL / 2, XR = 30, S = { tau: 0 };
  /* df = f − f0 (MHz), τ (ns): 지연은 e^{−i2π df τ}로 f0 둘레에서 돈다 / the delay turns by e^{−i2π df τ} around f0 */
  const s21 = (df, tau) => cmul(cdiv([1, 0], [1, 2 * QL * df / F0]), cexp(-2 * Math.PI * df * tau * 1e-3));
  const ph = z => cang(z);
  const ttl = (ctx, c, p, n, t_) => { badge14(ctx, p.x + 12, p.y + 10, n, c); fitTxt14(ctx, t_, p.x + 26, p.y + 14, p.w - 30, { color: c.ink, size: 11.5, w: "600" }); };
  const f = fig("cv9", w => (w >= 760 ? 330 : stacked(w, 220, 2, 20) ? 900 : 640), (ctx, w, h, c) => {
    const N = 600, ds = Array.from({ length: N + 1 }, (_, i) => -XR + 2 * XR * i / N), zs = ds.map(d => s21(d, S.tau)), z0s = ds.map(d => s21(d, 0));
    let P; if (w >= 760) P = panels(w, h, 3, 20, 220); else if (stacked(w, 220, 2, 20)) P = [0, 1, 2].map(i => ({ x: 0, y: i * h / 3, w, h: h / 3 }));
    else { const t = panels(w, h * 0.5, 2, 20, 220); P = [t[0], t[1], { x: w / 2 - Math.min(w, h * 0.5) / 2, y: h * 0.5, w: Math.min(w, h * 0.5), h: h * 0.5 }]; }
    const xt = [-30, -15, 0, 15, 30].map(v => [v, (v > 0 ? "+" : "") + v]);
    const zl = s21(-HW, S.tau), zr = s21(HW, S.tau), zc = s21(0, S.tau);
    /* 크기 / size */
    { const p = P[0], box = { l: p.x + 46, t: p.y + 42, w: p.w - 58, h: p.h - 80 };
      ttl(ctx, c, p, 1, tr("크기: f₀에서 peak A", "size: peak A at f₀"));
      const { X, Y } = axes(ctx, c, box, [-XR, XR], [0, 1.15], { xt, yt: [0, 0.5, 0.707, 1].map(v => [v, String(v)]), xlabel: "f − f₀ (MHz)", ylabel: "|S21| / A" });
      line(ctx, ds.map((d, i) => [X(d), Y(cabs(zs[i]))]), c.ok, 2.2);
      const yh = Y(Math.SQRT1_2); hbr14(ctx, X(-HW), X(HW), yh, c.sig, true);
      dot(ctx, X(-HW), yh, 4.5, c.sig, c.ink); dot(ctx, X(HW), yh, 4.5, c.sig, c.ink); dot(ctx, X(0), Y(1), 5, c.ok, c.ink);
      txt(ctx, "FWHM = 10 MHz", X(HW) + 8, yh + 4, { color: c.sig, size: 10.5, w: "700" });
      ctx.save(); ctx.font = "700 10.5px " + FS; const lw = ctx.measureText("FWHM = 10 MHz").width; ctx.restore(); badge14(ctx, X(HW) + 20 + lw, yh, 2, c); }
    /* phase / phase */
    { const p = P[1], big = S.tau >= 5, pr = big ? [-200, 200] : [-110, 110], box = { l: p.x + 50, t: p.y + 42, w: p.w - 62, h: p.h - 80 };
      ttl(ctx, c, p, 3, tr("phase: +90° → −90°, f₀에서 가장 빨리", "phase: +90° → −90°, fastest at f₀"));
      const { X, Y } = axes(ctx, c, box, [-XR, XR], pr, { xt, yt: (big ? [180, 90, 0, -90, -180] : [90, 45, 0, -45, -90]).map(v => [v, v + "°"]), xlabel: "f − f₀ (MHz)", ylabel: "phase" });
      if (S.tau > 0) line(ctx, ds.map((d, i) => [X(d), Y(ph(z0s[i]))]), c.muted, 1.2, [4, 3]);
      /* phase는 이어지게 펼친다 / unwrap the phase so it stays continuous */
      let prev = null; const uw = ds.map((d, i) => { let v = ph(zs[i]); if (prev !== null) { while (v - prev > 180) v -= 360; while (v - prev < -180) v += 360; } prev = v; return v; });
      const off = ph(s21(0, S.tau)) - uw[N / 2], pts = ds.map((d, i) => [X(d), Y(uw[i] + off)]);
      clipBox(ctx, box); line(ctx, pts, c.ok, 2.2); ctx.restore();
      const pl = ph(zl), pc = ph(zc), pr_ = ph(zr);
      dot(ctx, X(-HW), Y(pl), 4.5, c.sig, c.ink); dot(ctx, X(HW), Y(pr_), 4.5, c.sig, c.ink); dot(ctx, X(0), Y(pc), 5, c.ok, c.ink);
      txt(ctx, `${pl >= 0 ? "+" : "−"}${Math.abs(pl).toFixed(0)}°`, X(-HW) - 8, Y(pl) + 4, { color: c.sig, size: 10.5, w: "700", align: "right" });
      txt(ctx, `${pr_ >= 0 ? "+" : "−"}${Math.abs(pr_).toFixed(0)}°`, X(HW) + 8, Y(pr_) + 4, { color: c.sig, size: 10.5, w: "700" }); }
    /* IQ 원 / IQ circle */
    { const p = P[2], sz = Math.min(p.w - 60, p.h - 80), box = { l: p.x + (p.w - sz) / 2 + 16, t: p.y + 42, w: sz, h: sz };
      ttl(ctx, c, p, 4, tr("IQ: 원점을 지나는 원", "IQ: a circle through the origin"));
      const tk = [-0.5, 0, 0.5, 1].map(v => [v, String(v)]);
      const { X, Y } = axes(ctx, c, box, [-0.65, 1.15], [-0.9, 0.9], { xt: tk, yt: [-0.5, 0, 0.5].map(v => [v, String(v)]), xlabel: "I = Re S21", ylabel: "Q = Im S21" });
      line(ctx, [[X(0), box.t], [X(0), box.t + box.h]], c.line, 1); line(ctx, [[box.l, Y(0)], [box.l + box.w, Y(0)]], c.line, 1);
      if (S.tau > 0) line(ctx, z0s.map(z => [X(z[0]), Y(z[1])]), c.muted, 1.2, [4, 3]);
      clipBox(ctx, box); line(ctx, zs.map(z => [X(z[0]), Y(z[1])]), c.ok, 2.2); ctx.restore();
      dot(ctx, X(0), Y(0), 3.5, c.ink);
      dot(ctx, X(zc[0]), Y(zc[1]), 5, c.ok, c.ink); txt(ctx, "f₀", X(zc[0]) - 8, Y(zc[1]) - 8, { color: c.ok, size: 11, w: "700", align: "right" });
      dot(ctx, X(zl[0]), Y(zl[1]), 4.5, c.sig, c.ink); txt(ctx, "f₀ − 5", X(zl[0]) + 8, Y(zl[1]) - 6, { color: c.sig, size: 10.5, w: "700" });
      dot(ctx, X(zr[0]), Y(zr[1]), 4.5, c.sig, c.ink); txt(ctx, "f₀ + 5", X(zr[0]) + 8, Y(zr[1]) + 14, { color: c.sig, size: 10.5, w: "700" });
      badge14(ctx, box.l + 10, box.t + box.h - 12, 5, c);
      txt(ctx, `τ = ${S.tau} ns${S.tau > 0 ? tr(" (회색 = 0 ns)", " (grey = 0 ns)") : ""}`, box.l + 22, box.t + box.h - 8, { color: c.ink, size: 10.5 }); }
  });
  function upd() {
    const zl = s21(-HW, S.tau), zr = s21(HW, S.tau), sg = v => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1);
    $("r9").textContent = `f₀ = 4000 MHz, Q_L = 400 → FWHM = 10.0 MHz · f₀ ∓ 5 MHz: |S21|/A = ${cabs(zl).toFixed(3)}, phase ${sg(cang(zl))}°, ${sg(cang(zr))}°\n` +
      (S.tau > 0 ? tr(`남은 지연 τ = ${S.tau} ns: phase가 10 MHz마다 ${(3.6 * S.tau).toFixed(1)}° 더 줄고, 원이 돌며 비틀린다`, `residual delay τ = ${S.tau} ns: the phase falls by a further ${(3.6 * S.tau).toFixed(1)}° per 10 MHz, and the circle turns and twists`) : tr("τ = 0: 이상적인 꼴 (반값 점에서 ±45°, 원의 맨 위와 맨 아래)", "τ = 0: the ideal shape (±45° at the half-power points, top and bottom of the circle)"));
    paint(f);
  }
  bindSeg("g9", v => { S.tau = +v; upd(); });
  upd();
})();

/* ───────────── 10절: coupling과 S11 원 / §10 coupling and the S11 circle ───────────── */
(function () {
  /* 예시 값: f0 = 4000 MHz, Q_i = 2000, Q_e2 = 6000, Q_e1을 바꿈 (tools/ch14_theory_numbers.py)
     EXAMPLE VALUES: f0 = 4000 MHz, Q_i = 2000, Q_e2 = 6000, Q_e1 varied */
  const F0 = 4000, QI = 2000, QE2 = 6000, X0 = 30, S = { qe1: 1500 };
  /* attenuation rate (MHz): κ = f0/Q / decay rates in MHz: κ = f0/Q */
  const rates = () => { const k1 = F0 / S.qe1, k2 = F0 / QE2, ki = F0 / QI; return { k1, k2, ki, K: k1 + k2 + ki }; };
  /* df = f − f0 (MHz): S11 = 1 − κ1/(κ/2 + i df), S21 = √(κ1κ2)/(κ/2 + i df) */
  const sp = (r, df) => { const den = [r.K / 2, df], a = cdiv([r.k1, 0], den); return { s11: [1 - a[0], -a[1]], s21: cdiv([Math.sqrt(r.k1 * r.k2), 0], den) }; };
  const regime = r => { const x = r.k1 / r.K; return Math.abs(x - 0.5) < 0.004 ? "crit" : x < 0.5 ? "under" : "over"; };
  /* κ 몫 막대: 위 bracket = port 1의 비교, 아래 bracket = cavity 전체의 비교 / κ share bar: upper bracket = the port-1 comparison, lower = the whole-cavity comparison */
  function shareBar(ctx, c, P, r) {
    const x0 = P.x + 30, x1 = P.x + P.w - 10, W = x1 - x0, yb = P.y + 36, bh = 18, a1 = r.k1 / r.K, a2 = r.k2 / r.K, xa = x0 + W * a1, xb = xa + W * a2;
    badge14(ctx, P.x + 12, yb + bh / 2, 1, c);
    [[x0, xa, c.sig, "κ₁ (port 1)", a1], [xa, xb, c.vio, "κ₂", a2], [xb, x1, c.miss, tr("κᵢ (벽)", "κᵢ (walls)"), 1 - a1 - a2]].forEach(([u, v, col_, lb, fr]) => {
      ctx.fillStyle = col_; ctx.fillRect(u, yb, v - u, bh);
      const t_ = `${lb} ${fr.toFixed(2)}`; ctx.save(); ctx.font = "700 10.5px " + FS; const tw = ctx.measureText(t_).width; ctx.restore();
      if (tw < v - u - 6) txt(ctx, t_, (u + v) / 2, yb + 13, { color: "#fff", size: 10.5, w: "700", align: "center" });
      else txt(ctx, `${fr.toFixed(2)}`, (u + v) / 2, yb + 13, { color: "#fff", size: 9.5, w: "700", align: "center" });
    });
    /* 위: κ1 대 κ2 + κi / above: κ1 against κ2 + κi */
    hbr14(ctx, x0, xa - 2, yb - 6, c.sig, true); hbr14(ctx, xa + 2, x1, yb - 6, c.ink, true);
    const g = r.k1 / r.K, rel = Math.abs(g - 0.5) < 0.004 ? "=" : g < 0.5 ? "<" : ">";
    badge14(ctx, x0 + 9, yb - 22, 6, c);
    fitTxt14(ctx, tr(`port 1에서 보면: κ₁ ${rel} κ₂ + κᵢ → ${rel === "=" ? "critical" : rel === "<" ? "undercoupled" : "overcoupled"}`, `seen from port 1: κ₁ ${rel} κ₂ + κᵢ → ${rel === "=" ? "critical" : rel === "<" ? "undercoupled" : "overcoupled"}`), x0 + 24, yb - 18, W - 30, { color: c.ink, size: 11, w: "600" });
    /* 아래: port 둘 대 벽 / below: the two ports against the walls */
    hbr14(ctx, x0, xb - 2, yb + bh + 6, c.ink, false); hbr14(ctx, xb + 2, x1, yb + bh + 6, c.miss, false);
    const ov = r.k1 + r.k2 > r.ki;
    badge14(ctx, x0 + 9, yb + bh + 22, 3, c);
    fitTxt14(ctx, tr(`cavity 전체: port 둘 κ₁ + κ₂ ${ov ? ">" : "<"} 벽 κᵢ → ${ov ? "overcoupled" : "undercoupled"} · 합 κ = FWHM = ${r.K.toFixed(2)} MHz`, `whole cavity: two ports κ₁ + κ₂ ${ov ? ">" : "<"} walls κᵢ → ${ov ? "overcoupled" : "undercoupled"} · sum κ = FWHM = ${r.K.toFixed(2)} MHz`), x0 + 24, yb + bh + 26, W - 30, { color: c.ink, size: 11 });
  }
  const f = fig("cv6", w => (stacked(w, 240, 2, 24) ? 620 : 320) + 100, (ctx, w, h, c) => {
    const P = panels(w, h - 100, 2, 24, 240), r = rates(), z = sp(r, 0);
    shareBar(ctx, c, { x: 0, y: h - 96, w, h: 96 }, r);
    { const p = P[0], box = { l: p.x + 44, t: p.y + 40, w: p.w - 64, h: p.h - 80 };
      const { X, Y } = axes(ctx, c, box, [-X0, X0], [0, 1.05], { xt: [-30, -20, -10, 0, 10, 20, 30].map(v => [v, v + ""]), yt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), xlabel: tr("f − f₀ (MHz)", "f − f₀ (MHz)"), ylabel: tr("크기 (선형)", "magnitude (linear)") });
      [["s11", c.fa], ["s21", c.ok]].forEach(([k, col]) => { const m = []; for (let i = 0; i <= 400; i++) { const d = -X0 + 2 * X0 * i / 400; m.push([X(d), Y(cabs(sp(r, d)[k]))]); } line(ctx, m, col, 2); });
      dot(ctx, X(0), Y(cabs(z.s11)), 4.5, c.fa, c.ink); dot(ctx, X(0), Y(cabs(z.s21)), 4.5, c.ok, c.ink);
      badge14(ctx, X(0) + 16, Y(Math.max(cabs(z.s11), cabs(z.s21))) - 12, 2, c);
      legend14(ctx, c, [{ col: c.fa, s: "|S11|" }, { col: c.ok, s: "|S21|" }, { k: "dot", col: c.bg, s: tr("점 = f₀", "dots = f₀") }], p.x + 4, p.y + 10, p.w - 8); }
    { const p = P[1], sz = Math.min(p.w - 60, p.h - 56), box = { l: p.x + (p.w - sz) / 2 + 14, t: p.y + 22, w: sz, h: sz };
      const { X, Y } = axes(ctx, c, box, [-1.1, 1.1], [-1.1, 1.1], { xt: [-1, -0.5, 0, 0.5, 1].map(v => [v, String(v)]), yt: [-1, -0.5, 0, 0.5, 1].map(v => [v, String(v)]), xlabel: "Re S", ylabel: "Im S" });
      line(ctx, [[X(0), box.t], [X(0), box.t + box.h]], c.line, 1); line(ctx, [[box.l, Y(0)], [box.l + box.w, Y(0)]], c.line, 1);
      const uc = []; for (let i = 0; i <= 360; i++) uc.push([X(Math.cos(rad(i))), Y(Math.sin(rad(i)))]); line(ctx, uc, c.muted, 1, [4, 4]);
      /* S11 원: 중심 1 − κ1/κ, 반지름 κ1/κ; S21 원: 중심 = 반지름 = √(κ1κ2)/κ / S11 circle: centre 1 − κ1/κ, radius κ1/κ; S21 circle: centre = radius = √(κ1κ2)/κ */
      const a = r.k1 / r.K, t = Math.sqrt(r.k1 * r.k2) / r.K, c11 = [], c21 = [];
      for (let i = 0; i <= 360; i++) { const q = rad(i); c11.push([X(1 - a + a * Math.cos(q)), Y(a * Math.sin(q))]); c21.push([X(t + t * Math.cos(q)), Y(t * Math.sin(q))]); }
      line(ctx, c21, c.ok, 2); line(ctx, c11, c.fa, 2.4);
      dot(ctx, X(0), Y(0), 3.5, c.ink); dot(ctx, X(1), Y(0), 3, c.fa);
      dot(ctx, X(z.s11[0]), Y(z.s11[1]), 5.5, c.fa, c.ink); dot(ctx, X(z.s21[0]), Y(z.s21[1]), 5.5, c.ok, c.ink);
      txt(ctx, "S11", X(1 - a), Y(a) - 7, { color: c.fa, size: 11.5, align: "center", w: "700" }); badge14(ctx, X(1 - a) + 26, Y(a) - 11, 5, c);
      txt(ctx, "S21", X(t), Y(-t) + 16, { color: c.ok, size: 11.5, align: "center", w: "700" }); badge14(ctx, X(t) + 26, Y(-t) + 12, 4, c);
      txt(ctx, tr("(1, 0) = f₀에서 먼 곳", "(1, 0) = far from f₀"), X(1.08), Y(-1.03), { color: c.muted, size: 10, align: "right" }); }
  });
  function upd() {
    const r = rates(), z = sp(r, 0), g = regime(r);
    const RG = {
      under: tr("port 1 undercoupled (κ1 < κ2 + κi): S11 원이 원점을 비켜 가고 phase는 앞뒤로만 흔들린다", "port 1 undercoupled (κ1 < κ2 + κi): the S11 circle misses the origin and its phase only swings"),
      crit: tr("critical coupling (κ1 = κ2 + κi): S11 원이 원점을 지나고 f₀에서 반사가 없다", "critical coupling (κ1 = κ2 + κi): the S11 circle passes through the origin, no reflection at f₀"),
      over: tr("port 1 overcoupled (κ1 > κ2 + κi): S11 원이 원점을 품고 phase가 360° 돈다", "port 1 overcoupled (κ1 > κ2 + κi): the S11 circle encloses the origin and its phase turns by 360°") };
    $("r6").textContent = `Q_e1 = ${S.qe1.toFixed(0)}, Q_e2 = ${QE2}, Q_i = ${QI} → Q_L = ${(F0 / r.K).toFixed(0)} (FWHM ${r.K.toFixed(2)} MHz) · κ1 : κ2 : κi = ${(r.k1 / r.K).toFixed(2)} : ${(r.k2 / r.K).toFixed(2)} : ${(r.ki / r.K).toFixed(2)}\n` +
      `${tr("f₀에서", "at f₀")}: S11 = ${(z.s11[0] >= 0 ? "+" : "−") + Math.abs(z.s11[0]).toFixed(3)}, |S21| = ${cabs(z.s21).toFixed(3)} · ${RG[g]}`;
    paint(f);
  }
  const sl = bindRange("i6e", "o6e", v => (10 ** v).toFixed(0), v => { S.qe1 = 10 ** v; document.querySelectorAll("#g6 button").forEach(b => setPressed(b, Math.abs(+b.dataset.v - S.qe1) < 0.5)); upd(); });
  bindSeg("g6", v => { S.qe1 = +v; sl.value = Math.log10(+v); $("o6e").textContent = v; upd(); });
  sl.value = Math.log10(S.qe1); $("o6e").textContent = S.qe1.toFixed(0); upd();
})();

/* ───────────── 11절: λ/4 cavity를 회로로 / §11 the λ/4 cavity as a circuit ───────────── */
(function () {
  /* 예시 값 (tools/ch14_theory_numbers.py): 50 Ω 공기 coax 위의 15.0 mm 기둥, f0 = 4.00 GHz → βl = 72.0°, C_tip = 0.258 pF, C_eq = 0.682 pF;
     구멍 반지름 4 mm (기둥 반지름 1.74 mm), 끝 위 빈 구멍 10 mm, TM01 1/α = 1.68 mm
     EXAMPLE VALUES: a 15.0 mm post on a 50 Ω air line, f0 = 4.00 GHz; bore radius 4 mm (post radius 1.74 mm), 10 mm of empty bore above the tip */
  const S = { k: "none", dC: 0, gap: 2, bare: false };
  const CL = PL_C, LP = 15.0, l = LP * 1e-3, Z0 = 50, RB = 4, RP = RB / Math.exp(Z0 / 60), f0 = 4.00e9, w0 = 2 * Math.PI * f0, bl0 = w0 * l / CL;
  /* 단면의 높이 (mm): 바닥 0–4, 기둥 4–19, 빈 구멍 19–29, 덮개 29–32; 반폭: 구멍 4, 벽 바깥 9, connector 13
     heights in the cut (mm): floor 0–4, post 4–19, empty bore 19–29, cover 29–32; half widths: bore 4, outer wall 9, connector 13 */
  const FL = 4, TIP = FL + LP, BT = TIP + 10, CV = BT + 3, WO = RB + 5, CN = WO + 4;
  const Ct = 1 / (w0 * Z0 * Math.tan(bl0)), Ceq = 0.5 * (Ct + (l / CL) / (Z0 * Math.sin(bl0) ** 2)), Leq = 1 / (w0 * w0 * Ceq), fq = CL / (4 * l);
  const fcTM = 2.404826 * CL / (2 * Math.PI * RB * 1e-3), alpha = 2 * Math.PI / CL * Math.sqrt(fcTM ** 2 - f0 ** 2), amm = alpha / 1000, bmm = bl0 / LP;
  /* sample의 ΔC: 그 frequency가 되게 끝-부하 line을 정확히 푼 값 / a sample's ΔC from the exact tip-loaded line at the target frequency */
  const dCat = fHz => { const wk = 2 * Math.PI * fHz; return 1 / (wk * Z0 * Math.tan(wk * l / CL)) - Ct; };
  const SMP = { none: 0, s50: dCat(3.95e9), s100: dCat(3.90e9) }, TARGET = { s50: 3950, s100: 3900 };
  const NAME = { none: tr("빈 cavity", "empty cavity"), s50: "sample −50 MHz", s100: "sample −100 MHz", custom: tr("직접 고른 ΔC", "chosen ΔC") };
  function fres(C) {
    if (C <= 0) return fq; let lo = 1e8, hi = fq * (1 - 1e-12);
    for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2, v = 2 * Math.PI * m * C * Z0 * Math.tan(2 * Math.PI * m * l / CL) - 1; if (v < 0) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  const Ctot = () => (S.bare ? 0 : Ct + S.dC);
  /* 단면: x −13…13 mm (connector 포함), y 0…32 mm (덮개 포함) / cut: x −13…13 mm with connectors, y 0…32 mm with the cover */
  function cavity(ctx, c, P) {
    const sc = Math.max(3, Math.min((P.w - 170) / (2 * CN), (P.h - 44) / CV)), cx = P.x + CN * sc + 8, top = P.y + 30;
    const X = x => cx + x * sc, Y = y => top + (CV - y) * sc;
    txt(ctx, tr("단면: |E| 색 지도 (MODEL)", "cut: |E| colour map (MODEL)"), P.x + 4, P.y + 13, { color: c.ink, size: 11.5, w: "600" });
    ctx.fillStyle = c.wash; ctx.fillRect(X(-WO), Y(BT), 2 * WO * sc, BT * sc); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.4; ctx.strokeRect(X(-WO), Y(BT), 2 * WO * sc, BT * sc);
    ctx.fillStyle = c.bg; ctx.fillRect(X(-RB), Y(BT), 2 * RB * sc, (BT - FL) * sc);
    /* 장 지도 / field map */
    const d = 0.25;
    ctx.save(); ctx.fillStyle = c.fa;
    for (let y = FL; y < BT; y += d) for (let x = -RB; x < RB; x += d) {
      const xm = x + d / 2, ym = y + d / 2, r = Math.abs(xm); let E;
      if (ym <= TIP) { if (r < RP) continue; E = Math.sin(bmm * (ym - FL)) / Math.sin(bl0) * (RP / r); }
      else E = (r <= RP ? 0.9 : 0.9 * RP / r) * Math.exp(-amm * (ym - TIP));
      ctx.globalAlpha = Math.min(0.85, 0.04 + 0.8 * Math.pow(Math.max(0, E), 0.7)); ctx.fillRect(X(x), Y(y + d), d * sc + 0.6, d * sc + 0.6);
    }
    ctx.restore();
    line(ctx, [[X(-RB), Y(BT)], [X(-RB), Y(FL)], [X(RB), Y(FL)], [X(RB), Y(BT)]], c.ink, 1.4);
    /* 기둥 / post */
    ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = c.muted; ctx.fillRect(X(-RP), Y(TIP), 2 * RP * sc, LP * sc); ctx.restore();
    ctx.strokeStyle = c.ink; ctx.lineWidth = 1.2; ctx.strokeRect(X(-RP), Y(TIP), 2 * RP * sc, LP * sc);
    /* coupling pin: 기둥 끝 높이 / coupling pins at the height of the post tip */
    [-1, 1].forEach(sg => { ctx.fillStyle = c.miss; ctx.fillRect(sg < 0 ? X(-CN) : X(WO), Y(TIP + 1.2), 4 * sc, 2.4 * sc); line(ctx, [[X(WO * sg), Y(TIP)], [X((RB + 0.6) * sg), Y(TIP)]], c.miss, 2.2); });
    badge14(ctx, X(-CN) + 9, Y(TIP + 1.2) - 13, 5, c);
    /* C_tip: 끝 모서리에서 벽까지 (파랑) / C_tip: from the tip corners to the wall (blue) */
    [-1, 1].forEach(sg => { ctx.save(); ctx.strokeStyle = c.sig; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(X(RP * sg), Y(TIP)); ctx.quadraticCurveTo(X((RP + RB) / 2 * sg), Y(TIP + 2.4), X(RB * sg), Y(TIP + 1.6)); ctx.stroke(); ctx.restore(); });
    /* 덮개와 rod (MODEL) / cover and rod (MODEL) */
    ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = c.muted; ctx.strokeRect(X(-WO), Y(CV), 2 * WO * sc, 3 * sc); ctx.restore();
    const yr = TIP + S.gap; ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = c.vio; ctx.fillRect(X(-1), Y(CV - 0.5), 2 * sc, (CV - 0.5 - yr) * sc); ctx.restore();
    ctx.strokeStyle = c.vio; ctx.lineWidth = 1.4; ctx.strokeRect(X(-1), Y(CV - 0.5), 2 * sc, (CV - 0.5 - yr) * sc);
    /* 오른쪽 label / labels on the right */
    const lx = X(CN) + 8, lw = P.x + P.w - lx - 4, lab = (y, s, col_, n) => { if (n) badge14(ctx, lx + 8, Y(y), n, c); return wrapTxt14(ctx, s, lx + (n ? 20 : 0), Y(y) + 4, lw - (n ? 20 : 0), 13, { color: col_, size: 10.5 }); };
    lab(CV - 0.4, tr("덮개 (rod가 달림)", "cover (holds the rod)"), c.muted);
    lab(TIP + 6.3, tr("끝 위: cutoff 아래, 장이 줄어듦", "above the tip: below cutoff, field decays"), c.ink, 7);
    lab(TIP + 3.2, tr("파랑 = C_tip (끝 ↔ 벽)", "blue = C_tip (tip ↔ wall)"), c.sig, 4);
    lab(TIP + 0.3, tr("E 가장 셈 (끝)", "E strongest (tip)"), c.fa, 2);
    lab(FL + 8, tr("15.0 mm 기둥 = 50 Ω 공기 coax", "15.0 mm post = 50 Ω air coax"), c.ink, 1);
    lab(FL + 1.6, tr("바닥 단락: H (전류) 가장 셈", "shorted base: H (current) strongest"), c.ink);
    const pct = 100 * Math.exp(-2 * alpha * S.gap * 1e-3);
    line(ctx, [[X(-RB), Y(yr)], [X(RB), Y(yr)]], c.vio, 1, [3, 3]);
    /* 퍼센트 글자 뒤에 바탕을 깔아 벽 선 위에서도 읽히게 / a backing box so the percentage stays readable over the wall line */
    const pl = `${pct.toFixed(pct < 10 ? 1 : 0)}%`; ctx.save(); ctx.font = "700 10.5px " + FS; const tw = ctx.measureText(pl).width; ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = c.bg; ctx.fillRect(X(-1) - 6 - tw, Y(yr) - 15, tw + 4, 13); ctx.restore();
    txt(ctx, pl, X(-1) - 4, Y(yr) - 4, { color: c.vio, size: 10.5, align: "right", w: "700" });
  }
  /* 그림 풀이: line reactance = 끝 reactance / graphical solution: line reactance = tip reactance */
  function graph(ctx, c, P) {
    const lb = legend14(ctx, c, [{ n: 3, col: c.ink, s: tr("line Z₀ tan βl (inductor)", "line Z₀ tan βl (an inductor)") }, { n: 4, col: c.sig, s: tr("끝 1/ωC_tip (capacitor)", "tip 1/ωC_tip (a capacitor)") }, { col: c.vio, s: tr("+ sample ΔC", "+ sample ΔC") }], P.x + 4, P.y + 10, P.w - 8);
    const box = { l: P.x + 50, t: lb + 24, w: P.w - 62, h: P.y + P.h - lb - 24 - 38 }, Xmax = 600, C = Ctot(), fr = fres(C);
    const { X, Y } = axes(ctx, c, box, [2, 5.2], [0, Xmax], { xt: [2, 2.5, 3, 3.5, 4, 4.5, 5].map(v => [v, v.toFixed(1)]), yt: [0, 100, 200, 300, 400, 500, 600].map(v => [v, String(v)]), xlabel: "frequency (GHz)", ylabel: tr("reactance (Ω)", "reactance (Ω)") });
    clipBox(ctx, box);
    const red = []; for (let i = 0; i <= 600; i++) { const fg = 2 + 3.2 * i / 600, f = fg * 1e9; if (f >= fq) break; red.push([X(fg), Y(Math.min(Xmax * 1.2, Z0 * Math.tan(2 * Math.PI * f * l / CL)))]); }
    line(ctx, red, c.ink, 2.2);
    const tipC = (CC, col_, wd, dash) => { const m = []; for (let i = 0; i <= 300; i++) { const fg = 2 + 3.2 * i / 300; m.push([X(fg), Y(Math.min(Xmax * 1.2, 1 / (2 * Math.PI * fg * 1e9 * CC)))]); } line(ctx, m, col_, wd, dash); };
    if (!S.bare) { const hasS = S.dC > 1e-16; tipC(Ct, c.sig, hasS ? 1.4 : 2.2, hasS ? [5, 4] : null); if (hasS) tipC(C, c.vio, 2.2); }
    ctx.restore();
    line(ctx, [[X(fq / 1e9), box.t], [X(fq / 1e9), box.t + box.h]], c.muted, 1.2, [5, 4]);
    txt(ctx, `λ/4: ${(fq / 1e6).toFixed(0)} MHz`, X(fq / 1e9) - 4, Y(40), { color: c.muted, size: 10.5, align: "right" });
    dot(ctx, X(fq / 2e9), Y(Z0), 4, c.ink, c.ink); txt(ctx, "λ/8: X = Z₀", X(fq / 2e9) + 8, Y(Z0) + 16, { color: c.ink, size: 10.5 });
    badge14(ctx, box.l + 14, box.t + 12, 6, c); txt(ctx, tr(`f₀ 근처: C_eq ${(Ceq * 1e12).toFixed(3)} pF ∥ L_eq ${(Leq * 1e9).toFixed(2)} nH`, `near f₀: C_eq ${(Ceq * 1e12).toFixed(3)} pF ∥ L_eq ${(Leq * 1e9).toFixed(2)} nH`), box.l + 28, box.t + 16, { color: c.ink, size: 10.5 });
    if (TARGET[S.k] && !S.bare) { const fm = TARGET[S.k] / 1000; ctx.fillStyle = c.ink; ctx.beginPath(); ctx.moveTo(X(fm), box.t + box.h - 1); ctx.lineTo(X(fm) - 5, box.t + box.h - 10); ctx.lineTo(X(fm) + 5, box.t + box.h - 10); ctx.closePath(); ctx.fill(); }
    const xr = C > 0 ? 1 / (2 * Math.PI * fr * C) : Xmax;
    line(ctx, [[X(fr / 1e9), Y(Math.min(xr, Xmax))], [X(fr / 1e9), box.t + box.h]], c.ink, 1.4, [3, 3]);
    if (C > 0) dot(ctx, X(fr / 1e9), Y(xr), 6, c.bg, c.ink);
    const yl = Math.min(box.t + box.h - 6, Y(Math.min(xr, Xmax)) + 22), right = X(fr / 1e9) < box.l + box.w - 150;
    txt(ctx, `${tr("만나는 점", "crossing")} f = ${(fr / 1e6).toFixed(1)} MHz`, X(fr / 1e9) + (right ? 10 : -10), yl, { color: c.ink, size: 11, align: right ? "left" : "right", w: "700" });
  }
  const f = fig("cvLc", w => (w >= 680 ? 420 : 760), (ctx, w, h, c) => {
    const wide = w >= 680;
    cavity(ctx, c, wide ? { x: 0, y: 0, w: w * 0.47 - 10, h } : { x: 0, y: 0, w, h: 380 });
    graph(ctx, c, wide ? { x: w * 0.47 + 10, y: 0, w: w * 0.53 - 10, h } : { x: 0, y: 390, w, h: 370 });
  });
  function upd() {
    const C = Ctot(), fr = fres(C), pct = 100 * Math.exp(-2 * alpha * S.gap * 1e-3);
    let s = S.bare ? tr(`끝 capacitance 없음 → f = c/4l = ${(fq / 1e6).toFixed(0)} MHz (λ/4, βl = 90°)`, `no tip capacitance → f = c/4l = ${(fq / 1e6).toFixed(0)} MHz (λ/4, βl = 90°)`)
      : `${NAME[S.k]}: C_tip = ${(Ct * 1e12).toFixed(3)} pF + ΔC ${(S.dC * 1e12).toFixed(4)} pF → f = ${(fr / 1e6).toFixed(1)} MHz (βl = ${deg(2 * Math.PI * fr * l / CL).toFixed(1)}°)`;
    s += `\nC_eq = ${(Ceq * 1e12).toFixed(3)} pF, L_eq = ${(Leq * 1e9).toFixed(2)} nH` + (S.bare ? "" : ` · ΔC/C_eq = ${(100 * S.dC / Ceq).toFixed(2)}% · ${tr("LC 식", "LC formula")} C_eq[(f₀/f)² − 1] = ${(Ceq * ((f0 / fr) ** 2 - 1) * 1e12).toFixed(4)} pF`);
    s += `\n${tr("rod 끝이 기둥 끝 위", "rod end")} ${S.gap.toFixed(1)} mm${tr("", " above the tip")}: ${tr("에너지 밀도가 끝의", "energy density")} ${pct.toFixed(pct < 10 ? 1 : 0)}%${tr("", " of the tip value")} (TM01, 1/α = ${(1e3 / alpha).toFixed(2)} mm, MODEL)`;
    $("rLc").textContent = s; paint(f);
  }
  const cs = bindRange("iLcC", "oLcC", v => v.toFixed(4) + " pF", v => { S.dC = v * 1e-12; S.bare = false; S.k = "custom"; document.querySelectorAll("#gLc button").forEach(b => setPressed(b, false)); upd(); });
  bindRange("iLcR", "oLcR", v => v.toFixed(1) + " mm", v => { S.gap = v; upd(); });
  bindSeg("gLc", v => { if (v === "bare") S.bare = true; else { S.bare = false; S.k = v; S.dC = SMP[v]; cs.value = (S.dC * 1e12).toFixed(4); $("oLcC").textContent = (S.dC * 1e12).toFixed(4) + " pF"; } upd(); });
  S.gap = +$("iLcR").value; upd();
})();

/* ───────────── 12절: dispersive readout / §12 dispersive readout ───────────── */
(function () {
  /* 예시 값: 좁은 선 (Q_L 1000, κ 4 MHz, A 0.4)과 넓은 선 (Q_L 100, κ 40 MHz, A 0.8), f0 = 4000 MHz (tools/ch14_theory_numbers.py) */
  /* EXAMPLE VALUES: a narrow line (Q_L 1000, κ 4 MHz, A 0.4) and a wide one (Q_L 100, κ 40 MHz, A 0.8), f0 = 4000 MHz */
  const TB14 = { narrow: { f0: 4000, Q: 1000, A: 0.4 }, wide: { f0: 4000, Q: 100, A: 0.8 } };
  const S = { k: "narrow", chi: 2, p: 0 };
  const st = (ft, df, chi) => cdiv([ft.A, 0], [1, 2 * ft.Q * (df + chi) / ft.f0]);   // df = f − f0
  const f = fig("cv8", w => (stacked(w, 240, 2, 24) ? 640 : 330), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 240), ft = TB14[S.k], A = ft.A, kap = ft.f0 / ft.Q;
    { const p = P[0];
      const lb = legend14(ctx, c, [{ col: c.sig, s: "|g⟩: f₀ + χ" }, { col: c.fa, s: "|e⟩: f₀ − χ" }, { col: c.muted, dash: [4, 3], s: tr("qubit 없음", "no qubit") }, { col: c.vio, dash: [4, 3], s: "probe f" }], p.x + 4, p.y + 10, p.w - 8);
      const box = { l: p.x + 44, t: lb + 22, w: p.w - 60, h: p.y + p.h - lb - 22 - 40 };
      const { X, Y } = axes(ctx, c, box, [-15, 15], [0, 1], { xt: [-15, -10, -5, 0, 5, 10, 15].map(v => [v, v + ""]), yt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), xlabel: tr("f − f₀ (MHz)", "f − f₀ (MHz)"), ylabel: "|S21|" });
      const cur = (ch, col_, wd, dash) => { const m = []; for (let i = 0; i <= 300; i++) { const d = -15 + i / 10; m.push([X(d), Y(cabs(st(ft, d, ch)))]); } line(ctx, m, col_, wd, dash); };
      cur(0, c.muted, 1.2, [4, 3]); cur(-S.chi, c.sig, 2); cur(S.chi, c.fa, 2);
      line(ctx, [[X(S.p), box.t], [X(S.p), box.t + box.h]], c.vio, 1.4, [4, 3]);
      /* ±χ 화살 (badge 1) / ±χ arrows (badge 1) */
      const ya = Y(A) - 12;
      if (S.chi > 0.3) { arrow(ctx, X(0), ya, X(S.chi), ya, c.sig, 1.8); arrow(ctx, X(0), ya, X(-S.chi), ya, c.fa, 1.8);
        txt(ctx, "+χ", X(S.chi) + 4, ya - 4, { color: c.sig, size: 10.5, w: "700" }); txt(ctx, "−χ", X(-S.chi) - 4, ya - 4, { color: c.fa, size: 10.5, w: "700", align: "right" }); }
      badge14(ctx, X(-Math.max(S.chi, 0.5)) - 30, ya, 1, c);
      /* κ bracket: |g⟩ 선의 반값 폭 (badge 3) / κ bracket: half-power width of the |g⟩ line (badge 3) */
      const yk = Y(A / Math.SQRT2), xl = X(Math.max(-15, S.chi - kap / 2)), xr = X(Math.min(15, S.chi + kap / 2));
      hbr14(ctx, xl, xr, yk, c.ink, true); txt(ctx, `κ = ${kap.toFixed(0)} MHz`, xr + 6, yk + 4, { color: c.ink, size: 10.5, w: "700" });
      ctx.save(); ctx.font = "700 10.5px " + FS; const kw = ctx.measureText(`κ = ${kap.toFixed(0)} MHz`).width; ctx.restore();
      if (xr + 26 + kw < box.l + box.w) badge14(ctx, xr + 18 + kw, yk, 3, c); else badge14(ctx, xl - 14, yk, 3, c); }
    { const p = P[1], sz = Math.min(p.w - 60, p.h - 74), box = { l: p.x + (p.w - sz) / 2 + 14, t: p.y + 40, w: sz, h: sz };
      badge14(ctx, p.x + 12, p.y + 10, 2, c); fitTxt14(ctx, tr("probe f에서 IQ 두 점: 거리 = 신호", "two IQ points at the probe f: distance = signal"), p.x + 26, p.y + 14, p.w - 30, { color: c.ink, size: 11.5, w: "600" });
      const { X, Y } = axes(ctx, c, box, [-0.1 * A, 1.1 * A], [-0.6 * A, 0.6 * A], { xt: [0, A / 2, A].map(v => [v, v.toFixed(2)]), yt: [-A / 2, 0, A / 2].map(v => [v, v.toFixed(2)]), xlabel: "I", ylabel: "Q" });
      line(ctx, [[X(0), box.t], [X(0), box.t + box.h]], c.line, 1); line(ctx, [[box.l, Y(0)], [box.l + box.w, Y(0)]], c.line, 1);
      const m = []; for (let i = 0; i <= 360; i++) { const a_ = rad(i); m.push([X(A / 2 + A / 2 * Math.cos(a_)), Y(A / 2 * Math.sin(a_))]); } line(ctx, m, c.muted, 1.4);
      const g = st(ft, S.p, -S.chi), e = st(ft, S.p, S.chi);
      /* θ 호: I 축에서 각 점까지 / θ arcs from the I axis to each point */
      const pxR = 0.28 * A * box.w / (1.2 * A);
      [[g, c.sig], [e, c.fa]].forEach(([z, col_]) => { const th = Math.atan2(z[1], z[0]), pts = []; for (let i = 0; i <= 30; i++) { const a_ = th * i / 30; pts.push([X(0) + pxR * Math.cos(a_), Y(0) - pxR * Math.sin(a_)]); } line(ctx, pts, col_, 1.4); });
      line(ctx, [[X(0), Y(0)], [X(g[0]), Y(g[1])]], c.sig, 1, [2, 3]); line(ctx, [[X(0), Y(0)], [X(e[0]), Y(e[1])]], c.fa, 1, [2, 3]);
      const thg = deg(Math.atan2(g[1], g[0])), the = deg(Math.atan2(e[1], e[0])), atF0 = Math.abs(S.p) < 0.05;
      const tl = atF0 ? `±θ₀ = ±${thg.toFixed(1)}°` : `θ_g ${thg >= 0 ? "+" : "−"}${Math.abs(thg).toFixed(0)}°, θ_e ${the >= 0 ? "+" : "−"}${Math.abs(the).toFixed(0)}°`;
      badge14(ctx, box.l + 10, box.t + box.h - 10, 4, c); txt(ctx, tl, box.l + 22, box.t + box.h - 6, { color: c.ink, size: 10.5, w: "700" });
      line(ctx, [[X(g[0]), Y(g[1])], [X(e[0]), Y(e[1])]], c.vio, 2.2);
      dot(ctx, X(g[0]), Y(g[1]), 6, c.sig, c.ink); dot(ctx, X(e[0]), Y(e[1]), 6, c.fa, c.ink);
      txt(ctx, "|g⟩", X(g[0]) + 8, Y(g[1]) - 6, { color: c.sig, size: 11, w: "700" }); txt(ctx, "|e⟩", X(e[0]) + 8, Y(e[1]) + 14, { color: c.fa, size: 11, w: "700" });
      const mx = (X(g[0]) + X(e[0])) / 2, my = (Y(g[1]) + Y(e[1])) / 2;
      if (cabs(csub(g, e)) > 0.05 * A) txt(ctx, tr("신호", "signal"), mx + 8, my + 4, { color: c.vio, size: 11, w: "700" }); }
  });
  function upd() { const ft = TB14[S.k], g = st(ft, S.p, -S.chi), e = st(ft, S.p, S.chi), d = cabs([g[0] - e[0], g[1] - e[1]]), kap = ft.f0 / ft.Q;
    $("r8").textContent = `κ = ${kap.toFixed(2)} MHz, χ = ${S.chi.toFixed(2)} MHz (χ/κ = ${(S.chi / kap).toFixed(2)}), ${tr("probe", "probe")} f₀ ${S.p >= 0 ? "+" : "−"} ${Math.abs(S.p).toFixed(1)} MHz → |S_e − S_g| = ${d.toFixed(3)} (= ${(d / ft.A).toFixed(2)} A) · |S_g| ${cabs(g).toFixed(3)}, |S_e| ${cabs(e).toFixed(3)}, ${tr("phase difference", "phase difference")} ${Math.abs(deg(Math.atan2(g[1], g[0]) - Math.atan2(e[1], e[0]))).toFixed(1)}°`; paint(f); }
  bindSeg("g8", v => { S.k = v; upd(); });
  bindRange("i8c", "o8c", v => v.toFixed(2) + " MHz", v => { S.chi = v; upd(); });
  bindRange("i8p", "o8p", v => (v >= 0 ? "+" : "") + v.toFixed(1) + " MHz", v => { S.p = v; upd(); });
  S.chi = +$("i8c").value; S.p = +$("i8p").value; upd();
})();

/* ───────────── 15절: 측정한 resonance, 맞춤과 원 (REAL DATA, 실험 scan) / §15 the measured resonance, fit and circle (REAL DATA, lab scans) ───────────── */
(function () {
  const S = { k: "open", m: 0.5 }, BH = 74;
  const NAME = { open: tr("cavity 1 (screw 없음)", "cavity 1 (no screw)"), sout: tr("cavity 2, screw 뺌", "cavity 2, screw out"), sin: tr("cavity 2, screw 넣음", "cavity 2, screw in") };
  const ttl = (ctx, c, p, n, t_) => { if (n) badge14(ctx, p.x + 12, p.y + 10, n, c); fitTxt14(ctx, t_, p.x + (n ? 26 : 4), p.y + 14, p.w - 30, { color: c.ink, size: 11.5, w: "600" }); };
  /* 맞춘 κ의 몫 막대 (badge 2) / bar of the fitted κ shares (badge 2) */
  function bar(ctx, c, P, ft) {
    const x0 = P.x + 30, W = Math.min(P.w - 40, 520), yb = P.y + 26, bh = 18, sh = [[ft.k1, c.sig, "κ₁"], [ft.k2, c.vio, "κ₂"], [ft.ki, c.miss, "κᵢ"]];
    badge14(ctx, P.x + 12, yb + bh / 2, 2, c);
    txt(ctx, tr("맞춘 값에서 나온 κ의 몫", "shares of κ from the fit"), x0, yb - 8, { color: c.ink, size: 11, w: "600" });
    let x = x0; sh.forEach(([fr, col_, lb]) => { const ww = W * fr; ctx.fillStyle = col_; ctx.fillRect(x, yb, ww, bh);
      const t_ = `${lb} ${fr.toFixed(2)}`; ctx.save(); ctx.font = "700 10.5px " + FS; const tw = ctx.measureText(t_).width; ctx.restore();
      if (tw < ww - 6) txt(ctx, t_, x + ww / 2, yb + 13, { color: "#fff", size: 10.5, w: "700", align: "center" }); x += ww; });
    const q = `Qᵢ = ${ft.Qi.toFixed(0)}, Q_e1 = ${ft.Qe1.toFixed(0)}, Q_e2 = ${ft.Qe2.toFixed(0)} · ${tr("port κ₁ + κ₂ 대 벽 κᵢ", "ports κ₁ + κ₂ vs walls κᵢ")} = ${((ft.k1 + ft.k2) / ft.ki).toFixed(1)}`;
    if (x0 + W + 16 + 330 < P.x + P.w) txt(ctx, q, x0 + W + 12, yb + 13, { color: c.ink, size: 10.5 });
    else fitTxt14(ctx, q, x0, yb + bh + 16, P.w - 40, { color: c.ink, size: 10.5 });
  }
  const f = fig("cv5", w => (w >= 760 ? 320 : stacked(w, 220, 2, 20) ? 860 : 600) + BH + (w < 900 ? 16 : 0), (ctx, w, h, c) => {
    const BHx = BH + (w < 900 ? 16 : 0); h -= BHx; bar(ctx, c, { x: 0, y: h, w, h: BHx }, SC14[S.k].fit);
    const s = SC14[S.k], ft = s.fit, kap = ft.f0 / ft.Q, F = freqs(s), sel = F.map((x, i) => [x, i]).filter(([x]) => Math.abs(x - ft.f0) < 3.5 * kap);
    const z = sel.map(([x, i]) => canon(s, x, polar(s.db[i], s.deg[i]))), mf = ft.f0 + S.m * kap, mz = gCan(ft, mf);
    let P; if (w >= 760) P = panels(w, h, 3, 20, 220); else if (stacked(w, 220, 2, 20)) P = [0, 1, 2].map(i => ({ x: 0, y: i * h / 3, w, h: h / 3 })); else { const t = panels(w, h * 0.5, 2, 20, 220); P = [t[0], t[1], { x: w / 2 - Math.min(w, h * 0.5) / 2, y: h * 0.5, w: Math.min(w, h * 0.5), h: h * 0.5 }]; }
    const x0 = ft.f0 - 3.5 * kap, x1 = ft.f0 + 3.5 * kap, xt = niceTicks(x0, x1, 4, v => v.toFixed(0));
    { const p = P[0], box = { l: p.x + 44, t: p.y + 40, w: p.w - 64, h: p.h - 78 };
      ttl(ctx, c, p, 1, tr("|S21|: 초록 점 = data, 검은 선 = fit", "|S21|: green dots = data, black line = fit"));
      const { X, Y } = axes(ctx, c, box, [x0, x1], [0, ft.A * 1.12], { xt, yt: niceTicks(0, ft.A * 1.12, 4, v => v.toFixed(2)), xlabel: tr("frequency (MHz)", "frequency (MHz)"), ylabel: "|S21|" });
      z.forEach((q, j) => dot(ctx, X(sel[j][0]), Y(cabs(q)), 2, c.ok));
      const m = []; for (let i = 0; i <= 300; i++) { const x = x0 + i / 300 * (x1 - x0); m.push([X(x), Y(cabs(gCan(ft, x)))]); } line(ctx, m, c.ink, 1.8);
      badge14(ctx, X(ft.f0) - 12, Y(ft.A) - 10, 3, c); txt(ctx, `f₀ = ${ft.f0.toFixed(1)} MHz`, X(ft.f0) + 2, Y(ft.A) - 6, { color: c.ink, size: 10.5, w: "700" });
      line(ctx, [[X(mf), box.t], [X(mf), box.t + box.h]], c.vio, 1.2, [4, 3]); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 40, w: p.w - 64, h: p.h - 78 };
      ttl(ctx, c, p, 0, tr("phase: 180° 회전", "phase: a 180° turn"));
      const { X, Y } = axes(ctx, c, box, [x0, x1], [-100, 100], { xt, yt: [-90, -45, 0, 45, 90].map(v => [v, v + "°"]), xlabel: tr("frequency (MHz)", "frequency (MHz)"), ylabel: tr("phase (상수·지연 뺌)", "phase (constant, delay removed)") });
      z.forEach((q, j) => dot(ctx, X(sel[j][0]), Y(wrap(deg(Math.atan2(q[1], q[0])))), 2, c.ok));
      const m = []; for (let i = 0; i <= 300; i++) { const x = x0 + i / 300 * (x1 - x0), q = gCan(ft, x); m.push([X(x), Y(deg(Math.atan2(q[1], q[0])))]); } line(ctx, m, c.ink, 1.8);
      line(ctx, [[X(mf), box.t], [X(mf), box.t + box.h]], c.vio, 1.2, [4, 3]); }
    { const p = P[2], R = ft.A * 0.6, sz = Math.min(p.w - 60, p.h - 76), box = { l: p.x + (p.w - sz) / 2 + 14, t: p.y + 40, w: sz, h: sz };
      ttl(ctx, c, p, 0, tr("IQ: 원점을 지나는 원", "IQ: a circle through the origin"));
      const { X, Y } = axes(ctx, c, box, [-0.1 * ft.A, 1.1 * ft.A], [-R, R], { xt: [0, ft.A / 2, ft.A].map(v => [v, v.toFixed(2)]), yt: [-ft.A / 2, 0, ft.A / 2].map(v => [v, v.toFixed(2)]), xlabel: "I = Re S21′", ylabel: "Q = Im S21′" });
      z.forEach(q => dot(ctx, X(q[0]), Y(q[1]), 2, c.ok));
      const m = []; for (let i = 0; i <= 360; i++) { const a = rad(i); m.push([X(ft.A / 2 + ft.A / 2 * Math.cos(a)), Y(ft.A / 2 * Math.sin(a))]); } line(ctx, m, c.ink, 1.8);
      dot(ctx, X(mz[0]), Y(mz[1]), 6, c.vio, c.ink); line(ctx, [[X(0), Y(0)], [X(mz[0]), Y(mz[1])]], c.vio, 1.2); }
  });
  function upd() { const s = SC14[S.k], ft = s.fit, mz = gCan(ft, ft.f0 + S.m * ft.f0 / ft.Q);
    $("r5").textContent = `${NAME[S.k]}: f₀ = ${ft.f0.toFixed(2)} MHz, Q_L = ${ft.Q.toFixed(0)}, FWHM = ${(ft.f0 / ft.Q).toFixed(2)} MHz, |S21|max = ${ft.A.toFixed(3)} (${dB(ft.A).toFixed(1)} dB), τ = ${ft.tau.toFixed(2)} ns, ${tr("남은 차이", "residual")} ${(100 * ft.res).toFixed(2)}%` +
      `\n${tr("표시", "marker")} f₀ ${S.m >= 0 ? "+" : "−"} ${Math.abs(S.m).toFixed(2)} × FWHM: |S21| = ${cabs(mz).toFixed(3)}, ${tr("phase", "phase")} ${deg(Math.atan2(mz[1], mz[0])).toFixed(1)}°`; paint(f); }
  bindSeg("g5", v => { S.k = v; upd(); });
  bindRange("i5m", "o5m", v => (v >= 0 ? "+" : "") + v.toFixed(2), v => { S.m = v; upd(); });
  S.m = +$("i5m").value; upd();
})();
