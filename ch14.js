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
const MAT = { PLA: "fa", ABS: "ok", PET: "sig", "screw in": "vio", "screw half": "vio", cover: "muted" };

/* ───────────── 2절: standing wave / §2 standing waves ───────────── */
(function () {
  const S = { load: "open", R: 100, t: 0 };
  const G = () => (S.load === "open" ? 1 : S.load === "short" ? -1 : S.load === "load" ? 0 : (S.R - 50) / (S.R + 50));
  const f = fig("cv2", w => (w >= 640 ? 260 : 280), (ctx, w, h, c) => {
    const box = { l: 46, t: 24, w: w - 96, h: h - 62 }, g = G();
    const { X, Y } = axes(ctx, c, box, [2, 0], [-2.1, 2.1], { xt: [2, 1.5, 1, 0.5, 0].map(v => [v, v + "λ"]), yt: [-2, -1, 0, 1, 2], xlabel: tr("load에서 떨어진 거리 z", "distance from the load z"), ylabel: tr("전압 (incident wave = 1)", "voltage (incident wave = 1)") });
    const env = [], envm = [], inst = [];
    for (let i = 0; i <= 400; i++) { const z = 2 * i / 400, b = 2 * Math.PI * z, a = Math.abs(Math.hypot(1 + g * Math.cos(2 * b), -g * Math.sin(2 * b)));
      env.push([X(z), Y(a)]); envm.push([X(z), Y(-a)]); inst.push([X(z), Y(Math.cos(b + rad(S.t)) + g * Math.cos(-b + rad(S.t)))]); }
    line(ctx, env, c.fa, 2); line(ctx, envm, c.fa, 2); line(ctx, inst, c.sig, 1.8);
    ctx.fillStyle = c.ink; ctx.fillRect(X(0) + 2, Y(1.6), 12, Y(-1.6) - Y(1.6)); txt(ctx, "Z_L", X(0) + 8, Y(1.6) - 6, { color: c.ink, size: 11, align: "center", w: "700" });
    txt(ctx, tr("빨강 = standing wave 포락선, 파랑 = 순간 전압", "red = standing-wave envelope, blue = instantaneous voltage"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 });
  });
  function upd() { const g = G(), vs = Math.abs(g) < 1 ? ((1 + Math.abs(g)) / (1 - Math.abs(g))).toFixed(2) : "∞";
    $("r2").textContent = `Z_L = ${S.load === "open" ? "∞" : S.load === "short" ? "0" : S.load === "load" ? "50 Ω" : S.R.toFixed(0) + " Ω"} → Γ = ${g.toFixed(3)}, ${tr("반사 power", "reflected power")} |Γ|² = ${(100 * g * g).toFixed(1)}%, VSWR = ${vs}`; paint(f); }
  bindSeg("g2", v => { S.load = v; upd(); });
  bindRange("i2r", "o2r", v => (10 ** v).toFixed(0) + " Ω", v => { S.R = 10 ** v; if (S.load === "r") upd(); });
  bindRange("i2t", "o2t", v => v + "°", v => { S.t = v; upd(); });
  S.R = 10 ** +$("i2r").value; S.t = +$("i2t").value; upd();
})();

/* ───────────── 3절: 넓은 scan / §3 wide scan ───────────── */
(function () {
  const W = D14.wide, F = W.s21.map((_, i) => W.f0 + i * W.df);
  const loss = F.map((_, i) => 1 - lin(W.s11[i]) ** 2 - lin(W.s21[i]) ** 2);
  const f = fig("cv3", w => (stacked(w, 240, 2, 24) ? 560 : 290), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 240);
    { const p = P[0], box = { l: p.x + 44, t: p.y + 24, w: p.w - 64, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [1000, 6000], [-70, 5], { xt: [1000, 2000, 3000, 4000, 5000, 6000].map(v => [v, v / 1000 + ""]), yt: [-60, -40, -20, 0].map(v => [v, v + ""]), xlabel: tr("frequency (GHz)", "frequency (GHz)"), ylabel: "dB" });
      line(ctx, F.map((x, i) => [X(x), Y(W.s21[i])]), c.sig, 1.5); line(ctx, F.map((x, i) => [X(x), Y(W.s11[i])]), c.fa, 1.5);
      txt(ctx, "S21", X(4300), Y(-8), { color: c.sig, size: 11, w: "700" }); txt(ctx, "S11", X(1200), Y(-6), { color: c.fa, size: 11, w: "700" }); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 24, w: p.w - 64, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [3500, 4500], [0, 0.4], { xt: [3500, 3750, 4000, 4250, 4500].map(v => [v, v + ""]), yt: [0, 0.1, 0.2, 0.3, 0.4].map(v => [v, v.toFixed(1)]), xlabel: tr("frequency (MHz)", "frequency (MHz)"), ylabel: tr("잃은 몫 1 − |S11|² − |S21|²", "lost fraction 1 − |S11|² − |S21|²") });
      line(ctx, F.map((x, i) => [X(x), Y(Math.max(0, loss[i]))]).filter((_, i) => F[i] >= 3500 && F[i] <= 4500), c.vio, 2); }
  });
  const i0 = W.s21.indexOf(Math.max(...W.s21));
  $("r3").textContent = `${tr("resonance", "resonance")} ${F[i0].toFixed(0)} MHz: |S21| = ${lin(W.s21[i0]).toFixed(3)} (${W.s21[i0].toFixed(1)} dB), |S11| = ${lin(W.s11[i0]).toFixed(3)} (${W.s11[i0].toFixed(1)} dB) → ${tr("잃은 몫", "lost")} ${(100 * loss[i0]).toFixed(1)}% · ${tr("resonance 밖", "off resonance")}: S21 ${W.s21[0].toFixed(0)} dB (1 GHz), S11 ${W.s11[0].toFixed(1)} dB`;
  paint(f);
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
  const o = SC14.open.fit, kap = o.f0 / o.Q, k1 = o.k1 * kap, k2 = o.k2 * kap;
  /* coupler: 16 dB → amplitude 0.158, 10 dB → 0.316; main line 0.987, 0.949; test/ref = 1.87 S (tools/ch14_theory_numbers.py) */
  const KR = 10 ** (-16 / 20), KT = 10 ** (-10 / 20), T16 = Math.sqrt(1 - 10 ** -1.6), T10 = Math.sqrt(1 - 0.1), KTT = KT * T16 * T10, KF = KTT / KR;
  /* 장치: 맞춘 κ1, κ2, κi로 만든 screw 없는 cavity (10절과 같은 model) / device: the no-screw cavity from the fitted κ1, κ2, κi (same model as §10) */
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
    wrapTxt14(ctx, tr("점 = 움직이는 파 (크기 ∝ √amplitude): 파랑 incident wave a, 빨강 reflected wave b, 초록 transmitted wave b. coupler는 한 방향의 파만 receiver로 복사한다.", "dots = moving waves (size ∝ √amplitude): blue incident a, red reflected b, green transmitted b. Each coupler copies only one direction to its receiver."), P.x + 4, P.y + 18 + 15 * nT, P.w - 8, 14, { color: c.muted, size: 10.5 });
    /* main line, 장치 / main line and device */
    line(ctx, [[mx, yM], [xDl, yM]], c.ink, 1.6); line(ctx, [[xDr, yM], [Mx, yM]], c.ink, 1.6);
    ctx.fillStyle = c.sigwash; ctx.fillRect(xDl, yM - 28, dw, 56); ctx.strokeStyle = c.sig; ctx.lineWidth = 1.4; ctx.strokeRect(xDl, yM - 28, dw, 56);
    txt(ctx, "cavity", cx0, yM - 4, { color: c.ink, size: 11.5, align: "center", w: "600" }); txt(ctx, "MODEL", cx0, yM + 12, { color: c.muted, size: 9.5, align: "center" });
    txt(ctx, "port 1", xDl - 3, yM + 42, { color: c.muted, size: 10, align: "right" }); txt(ctx, "port 2", xDr + 3, yM + 42, { color: c.muted, size: 10 });
    /* source와 switch / source and switch */
    const act = fw ? mx : Mx, idl = fw ? Mx : mx;
    line(ctx, [[cx0, yS], [act, yS], [act, yM]], c.ink, 1.6);
    line(ctx, [[cx0, yS], [idl, yS], [idl, yM]], c.muted, 1.2, [4, 4]);
    dot(ctx, cx0, yS, 13, c.bg, c.ink); txt(ctx, "~", cx0, yS + 5, { color: c.ink, size: 16, align: "center", w: "700" });
    txt(ctx, tr("source + switch", "source + switch"), cx0, yS + 28, { color: c.muted, size: 10, align: "center" });
    txt(ctx, tr("50 Ω (쉼)", "50 Ω (idle)"), (cx0 + idl) / 2, yS - 5, { color: c.muted, size: 9.5, align: "center" });
    /* coupler와 receiver / couplers and receivers */
    const names = [["ref 1", "a₁"], ["test 1", "b₁"], ["test 2", "b₂"], ["ref 2", "a₂"]], use = fw ? [1, 1, 1, 0] : [0, 1, 1, 1];
    xC.forEach((x, i) => {
      ctx.fillStyle = c.wash; ctx.fillRect(x - 15, yM - 9, 30, 18); ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.strokeRect(x - 15, yM - 9, 30, 18);
      line(ctx, [[x - 11, yM - 4], [x + 11, yM - 4]], c.muted, 1.2);
      line(ctx, [[x, yM - 9], [x, yR + 17]], use[i] ? c.ink : c.line, 1.1);
      txt(ctx, i === 0 || i === 3 ? "16 dB" : "10 dB", x, yM + 24, { color: c.muted, size: 9.5, align: "center", mono: true });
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
    let x = P.x + 4; const lab = [[tr("IF 신호: ", "IF signals: "), c.ink], [R.fw ? "a₁ " : "a₂ ", c.sig], ["b₁ ", colT1], ["b₂", colT2]];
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
    const sz = Math.max(80, Math.min(P.w - 56, P.h - 72)), box = { l: P.x + (P.w - sz) / 2 + 12, t: P.y + 28, w: sz, h: sz }, colT1 = R.fw ? c.fa : c.ok, colT2 = R.fw ? c.ok : c.fa;
    const { X, Y } = axes(ctx, c, box, [-0.35, 0.35], [-0.35, 0.35], { xt: [-0.3, 0, 0.3].map(v => [v, v.toFixed(1)]), yt: [-0.3, 0, 0.3].map(v => [v, v.toFixed(1)]), xlabel: "X (I)" });
    txt(ctx, tr("detector 출력 (phasor)", "detector output (phasors)"), P.x + 4, P.y + 14, { color: c.ink, size: 11.5, w: "600" });
    txt(ctx, "Y (Q)", box.l + 4, box.t + 12, { color: c.muted, size: 10.5 });
    line(ctx, [[X(0), box.t], [X(0), box.t + box.h]], c.line, 1); line(ctx, [[box.l, Y(0)], [box.l + box.w, Y(0)]], c.line, 1);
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
      `ref ${fw ? 1 : 2}: ${A} = 0.158 × source = ${cfmt(R.ref)} · test 1: b₁ = 0.296 × ${s1} = ${cfmt(R.t1)} · test 2: b₂ = 0.296 × ${s2} = ${cfmt(R.t2)}\n` +
      `b₁/${A} = ${cfmt(q1)} = 1.87 × ${s1} → ${s1} = ${cfmt(csc(q1, 1 / KF))} · b₂/${A} = ${cfmt(q2)} = 1.87 × ${s2} → ${s2} = ${cfmt(csc(q2, 1 / KF))}\n` +
      tr("source 흔들림은 ref와 test phasor를 같은 각만큼 돌린다: 비는 변하지 않는다.", "The source drift turns the ref and test phasors by the same angle: the ratios do not change.");
    paint(f);
  }
  bindSeg("gNa", v => { S.dir = v; upd(); });
  bindRange("iNaF", "oNaF", v => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1) + " MHz", v => { S.df = v; upd(); });
  bindRange("iNaS", "oNaS", v => v + "°", v => { S.dr = v; upd(); });
  playLoop14(f, $("bNaPlay"), dt => { S.t += dt; return true; }, [tr("▶ 파 보내기", "▶ Send waves"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  S.df = +$("iNaF").value; S.dr = +$("iNaS").value; upd();
})();

/* ───────────── 5절: 보정 전후 / §5 raw vs calibrated ───────────── */
(function () {
  const S = { p: "21" }, o = SC14.open, F = o.udb.map((_, i) => o.f0s + i * o.dfs);
  const unwrap = a => { const u = [a[0]]; for (let i = 1; i < a.length; i++) { let x = a[i]; while (x - u[i - 1] > 180) x -= 360; while (x - u[i - 1] < -180) x += 360; u.push(x); } return u; };
  /* S12 보기: 보정 전후의 S21과 S12를 함께 (reciprocity) / S12 view: raw and calibrated S21 and S12 together (reciprocity) */
  const SER = () => (S.p === "12"
    ? [[o.udb, o.udeg, "muted", [5, 4]], [o.us12db, o.us12deg, "miss", null], [o.db, o.deg, "sig", [5, 4]], [o.s12db, o.s12deg, "vio", null]]
    : S.p === "21" ? [[o.udb, o.udeg, "muted", null], [o.db, o.deg, "sig", null]] : [[o.us11db, o.us11deg, "muted", null], [o.s11db, o.s11deg, "sig", null]]);
  const f = fig("cv4", w => (stacked(w, 240, 2, 24) ? 560 : 290), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 240), L = SER();
    { const p = P[0], box = { l: p.x + 44, t: p.y + 24, w: p.w - 64, h: p.h - 64 }, lo = Math.min(...L.flatMap(q => q[0])) - 2;
      const { X, Y } = axes(ctx, c, box, [3700, 4300], [lo, 2], { xt: [3700, 3850, 4000, 4150, 4300].map(v => [v, v + ""]), yt: niceTicks(lo, 2, 5, v => v.toFixed(0)), xlabel: tr("frequency (MHz)", "frequency (MHz)"), ylabel: S.p === "12" ? "|S21|, |S12| (dB)" : `|S${S.p}| (dB)` });
      L.forEach(([db, , k, dash]) => line(ctx, F.map((x, i) => [X(x), Y(db[i])]), c[k], k === "muted" || k === "miss" ? 1.6 : 2, dash));
      txt(ctx, S.p === "12" ? tr("점선 S21, 실선 S12 · 회색·주황 보정 전, 파랑·보라 보정 후", "dashed S21, solid S12 · grey/orange raw, blue/violet calibrated") : tr("회색 보정 전, 파랑 보정 후", "grey raw, blue calibrated"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 24, w: p.w - 64, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [3700, 4300], [-180, 180], { xt: [3700, 3850, 4000, 4150, 4300].map(v => [v, v + ""]), yt: [-180, -90, 0, 90, 180].map(v => [v, v + "°"]), xlabel: tr("frequency (MHz)", "frequency (MHz)"), ylabel: tr("phase", "phase") });
      L.forEach(([, dg, k]) => F.forEach((x, i) => dot(ctx, X(x), Y(dg[i]), k === "muted" || k === "miss" ? 1.4 : 1.6, c[k]))); }
  });
  function upd() {
    if (S.p === "12") {
      const i0 = F.reduce((b, x, i) => (Math.abs(x - o.fit.f0) < Math.abs(F[b] - o.fit.f0) ? i : b), 0), dph = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
      $("r4").textContent = `${F[i0].toFixed(1)} MHz: ${tr("보정 전", "raw")} S21 ${o.udb[i0].toFixed(1)} dB, S12 ${o.us12db[i0].toFixed(1)} dB, ${tr("phase 차", "phases")} ${dph(o.udeg[i0], o.us12deg[i0]).toFixed(1)}°${tr("", " apart")} → ${tr("보정 후", "calibrated")} |S21| ${lin(o.db[i0]).toFixed(3)}, |S12| ${lin(o.s12db[i0]).toFixed(3)}, ${tr("phase 차", "phases")} ${dph(o.deg[i0], o.s12deg[i0]).toFixed(1)}°${tr("", " apart")}` +
        `\n${tr("보정 전 forward와 reverse 경로는 다른 hardware다. 보정 후 둘이 겹친다: 수동 cavity는 reciprocal (S12 = S21).", "The raw forward and reverse paths are different hardware. After calibration the two coincide: a passive cavity is reciprocal (S12 = S21).")}`;
      paint(f); return;
    }
    const ur = unwrap(S.p === "21" ? o.udeg : o.us11deg), uc = unwrap(S.p === "21" ? o.deg : o.s11deg), sl = (ur[ur.length - 1] - ur[0]) / (F[F.length - 1] - F[0]);
    const cal = S.p === "21" ? o.db : o.s11db, raw = S.p === "21" ? o.udb : o.us11db, i0 = S.p === "21" ? cal.indexOf(Math.max(...cal)) : cal.indexOf(Math.min(...cal));
    $("r4").textContent = `S${S.p} ${tr("resonance에서", "at resonance")}: ${tr("보정 전", "raw")} ${raw[i0].toFixed(1)} dB → ${tr("보정 후", "calibrated")} ${cal[i0].toFixed(1)} dB (${(cal[i0] - raw[i0]).toFixed(1)} dB) · ${tr("보정 전 phase 기울기", "raw phase slope")} ${sl.toFixed(2)}°/MHz → τ = ${(-sl / 360 * 1e3).toFixed(2)} ns · ${tr("보정 후 phase 전체 변화", "calibrated phase total change")} ${(uc[uc.length - 1] - uc[0]).toFixed(0)}°`; paint(f); }
  bindSeg("g4", v => { S.p = v; upd(); });
  upd();
})();

/* ───────────── 6절: 1-port error box를 한 단계씩 / §6 the one-port error box, step by step ───────────── */
(function () {
  /* 예시 값 (tools/ch14_theory_numbers.py): e00 = 0.05∠30°, e11 = 0.10∠−60°, e10e01 = 0.90∠−120°, 장치 0.5∠45° */
  /* EXAMPLE VALUES (tools/ch14_theory_numbers.py): e00 = 0.05∠30°, e11 = 0.10∠−60°, e10e01 = 0.90∠−120°, device 0.5∠45° */
  const S = { st: 6, p: 1, tm: 0.9, tp: -120, dm: 0.05, mm: 0.1, g: cpol(0.5, 45) };
  const PD = 30, PM = -60;
  const STEP = {
    1: tr("1단계 · 이상적인 VNA. Γ_M = Γ: short는 −1, open은 +1, load는 0에 있고, 점선 단위원이 모든 수동 Γ다.", "Step 1 · Ideal VNA. Γ_M = Γ: the short sits at −1, the open at +1, the load at 0, and the dashed unit circle holds every passive Γ."),
    2: tr("2단계 · reflection tracking e10e01. 모든 Γ에 e10e01을 곱한다: 그림이 줄고 돈다 (cable을 지나 갔다 오는 loss와 지연).", "Step 2 · Reflection tracking e10e01. Every Γ is multiplied by e10e01: the picture shrinks and turns (loss and delay of the cables, there and back)."),
    3: tr("3단계 · directivity e00. coupler를 바로 건너 새는 신호가 모든 측정에 e00을 더한다: 이제 load가 0이 아니라 e00으로 읽힌다.", "Step 3 · Directivity e00. Leakage straight across the coupler adds e00 to every reading: the load now reads e00 instead of 0."),
    4: tr("4단계 · source match e11. VNA 쪽에서 다시 반사된 파 때문에 1 − e11Γ로 나눈다: 가장자리 점이 가장 많이 움직이고, 단위원은 옮겨진 같은 원이 아니라 다른 원이 된다.", "Step 4 · Source match e11. Waves re-reflected by the VNA side divide by 1 − e11Γ: points near the edge move most, and the unit circle becomes another circle, not a shifted copy."),
    5: tr("5단계 · 풀기. 보정 전 측정 셋 (S, O, L)이 e00, e11, Δe = e00e11 − e10e01에 대한 1차 방정식 셋을 준다. 그 해가 세 항을 정확히 돌려준다.", "Step 5 · Solve. The three raw readings (S, O, L) give three linear equations in e00, e11 and Δe = e00e11 − e10e01; the solution returns the three terms exactly."),
    6: tr("6단계 · 바로잡기. Γ = (Γ_M − e00)/(e10e01 + e11(Γ_M − e00))가 장치를 제자리로 돌린다. 보라색 장치 점을 끌어 보라.", "Step 6 · Correct. Γ = (Γ_M − e00)/(e10e01 + e11(Γ_M − e00)) puts the device back in its place. Drag the violet device point.")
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
    line(ctx, uc, c.muted, 1.2, [4, 4]); line(ctx, ring(0.5), c.sig, 1, [2, 3]); line(ctx, ring(1), c.sig, 2.2);
    [[[-1, 0], "S"], [[1, 0], "O"], [[0, 0], "L"]].forEach(([G, k]) => {
      const z = meas(G, e); dot(ctx, X(G[0]), Y(G[1]), 4, null, c.muted); line(ctx, [[X(G[0]), Y(G[1])], [X(z[0]), Y(z[1])]], c.muted, 1, [2, 2]);
      ctx.fillStyle = c.ink; ctx.fillRect(X(z[0]) - 5, Y(z[1]) - 5, 10, 10); txt(ctx, k, X(z[0]) + 8, Y(z[1]) - 7, { color: c.ink, size: 12, w: "700" });
    });
    const GM = meas(S.g, e);
    dot(ctx, X(S.g[0]), Y(S.g[1]), 7, null, c.vio); txt(ctx, "Γ", X(S.g[0]) + 10, Y(S.g[1]) + 4, { color: c.vio, size: 12, w: "700" });
    if (S.st < 6) { dot(ctx, X(GM[0]), Y(GM[1]), 6, c.vio, c.ink); txt(ctx, "Γ_M", X(GM[0]) + 9, Y(GM[1]) + 15, { color: c.vio, size: 11.5, w: "700" }); }
    else {
      const so = solve(), Gc = corr(GM, so), q = REDUCED ? 1 : S.p, Gp = cadd(csc(GM, 1 - q), csc(Gc, q));
      dot(ctx, X(GM[0]), Y(GM[1]), 5.5, c.bg, c.vio); txt(ctx, "Γ_M", X(GM[0]) + 9, Y(GM[1]) + 15, { color: c.vio, size: 11.5, w: "700" });
      if (cabs(csub(Gp, GM)) > 0.03) arrow(ctx, X(GM[0]), Y(GM[1]), X(Gp[0]), Y(Gp[1]), c.vio, 1.6);
      dot(ctx, X(Gp[0]), Y(Gp[1]), 5, c.vio, c.ink);
    }
  }
  function graph(ctx, c, P) {
    const e = terms(), st = S.st, x1 = P.x + Math.min(P.w - 20, 360), xa = P.x + 34, xd = xa + 40, xn = x1 - 52, xe = xn - 44, xg = xn + 30, yA = P.y + 56, yB = P.y + 150;
    txt(ctx, tr("1-port signal-flow graph", "one-port signal-flow graph"), P.x + 4, P.y + 13, { color: c.ink, size: 11.5, w: "600" });
    ctx.fillStyle = c.sigwash; ctx.fillRect(xn + 10, yA - 16, 42, yB - yA + 32); txt(ctx, tr("장치", "device"), xn + 31, yA - 22, { color: c.muted, size: 10, align: "center" });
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
    let y = yB + 46; const W = P.w - 8;
    txt(ctx, "Γ_M = e₀₀ + e₁₀e₀₁Γ / (1 − e₁₁Γ)", P.x + 4, y, { color: c.ink, size: 12, mono: true }); y += 20;
    txt(ctx, `e₀₀ = ${cfmt(e.d)}`, P.x + 4, y, { color: on(3, c.sig), size: 11.5, mono: true }); y += 17;
    txt(ctx, `e₁₁ = ${cfmt(e.m)}`, P.x + 4, y, { color: on(4, c.fa), size: 11.5, mono: true }); y += 17;
    txt(ctx, `e₁₀e₀₁ = ${cfmt(e.t)}`, P.x + 4, y, { color: on(2, c.ok), size: 11.5, mono: true }); y += 22;
    wrapTxt14(ctx, tr("점선 원: 참 |Γ| = 1, 파란 원: VNA가 그것을 읽는 곳, ■: 표준 S, O, L, 보라: 장치 (고리 = 참, 점 = 측정).", "dashed circle: true |Γ| = 1; blue circle: where the VNA reads it; ■: the standards S, O, L; violet: the device (ring = true, dot = measured)."), P.x + 4, y, W, 14, { color: c.muted, size: 10.5 });
  }
  const dims = w => { const wide = w >= 640, sz = wide ? Math.min(420, Math.round(w * 0.56)) : Math.min(w, 420); return { wide, sz }; };
  const f = fig("cvCs", w => { const { wide, sz } = dims(w); return wide ? sz + 26 : sz + 26 + 330; }, (ctx, w, h, c) => {
    const { wide, sz } = dims(w);
    plane(ctx, c, { x: 0, y: 0, w: sz, h: sz + 26 });
    graph(ctx, c, wide ? { x: sz + 24, y: 0, w: w - sz - 24, h } : { x: 0, y: sz + 30, w, h: 320 });
  });
  function upd() {
    const e = terms(), MS = meas([-1, 0], e), MO = meas([1, 0], e), ML = meas([0, 0], e), GM = meas(S.g, e);
    let s = STEP[S.st] + `\n\nshort → ${cfmt(MS)}, open → ${cfmt(MO)}, load → ${cfmt(ML)} · ${tr("장치", "device")} Γ = ${cfmt(S.g)} → Γ_M = ${cfmt(GM)}`;
    if (S.st >= 4) { const k = 1 - cabs(e.m) ** 2, cen = cadd(e.d, csc(cmul(e.t, [e.m[0], -e.m[1]]), 1 / k));
      s += `\n${tr("단위원 → 원, 중심", "unit circle → circle with centre")} ${cfmt(cen)}, ${tr("반지름", "radius")} |e10e01|/(1 − |e11|²) = ${(cabs(e.t) / k).toFixed(3)}`; }
    if (S.st >= 5) { const so = solve();
      s += `\n${tr("풀이", "solved")}: e00 = Γ_ML = ${cfmt(so.e00)}, e11 = (Γ_MS + Γ_MO − 2e00)/(Γ_MO − Γ_MS) = ${cfmt(so.e11)}, e10e01 = ${cfmt(so.t)}`;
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

/* ───────────── 7절: 사슬과 튐 / §7 chains and bounces ───────────── */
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
    txt(ctx, tr("block 둘 사이를 튀는 파", "a wave bouncing between two blocks"), P.x + 4, P.y + 13, { color: c.ink, size: 11.5, w: "600" });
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
    let y = yM + 56; const W = P.w - 8;
    y += 15 * wrapTxt14(ctx, k === 0 ? tr("경로 0: 곧장 지나감 = S21A × S21B", "path 0: straight through = S21A × S21B") : tr(`경로 ${k}: 틈에서 ${k}번 왕복 = S21A (S22A S11B)^${k} S21B`, `path ${k}: ${k} round trip${k > 1 ? "s" : ""} in the gap = S21A (S22A S11B)^${k} S21B`), P.x + 4, y, W, 15, { color: c.vio, size: 11, w: "600" });
    y += 15 * wrapTxt14(ctx, `= ${num(C.terms[k])} · ${tr("한 바퀴 gain", "loop gain")} S22A·S11B = ${num(C.lg)}`, P.x + 4, y, W, 15, { color: c.ink, size: 11, mono: true });
    wrapTxt14(ctx, `${tr("경로 0…" + k + "의 합", "sum of paths 0…" + k)} = ${num(C.sums[k])}`, P.x + 4, y + 4, W, 15, { color: c.ink, size: 11, mono: true });
  }
  /* convergence: 경로 수에 따른 |합| / convergence: |sum| versus the number of paths */
  function convPanel(ctx, c, P, C) {
    const vT = cabs(C.St[1][0]), vW = cabs(C.Sw[1][0]), top = 1.18 * Math.max(0.3, vT, vW, ...C.sums.map(cabs)), box = { l: P.x + 44, t: P.y + 24, w: P.w - 56, h: P.h - 56 };
    const { X, Y } = axes(ctx, c, box, [-0.3, NMAX + 0.3], [0, top], { xt: [0, 2, 4, 6, 8].map(v => [v, String(v)]), yt: niceTicks(0, top, 3, v => v.toFixed(2)), xlabel: tr("더한 경로의 마지막 번호", "last path added") });
    txt(ctx, tr("|S21|: 경로를 더할수록", "|S21| as paths are added"), P.x + 4, P.y + 13, { color: c.ink, size: 11.5, w: "600" });
    line(ctx, [[box.l, Y(vT)], [box.l + box.w, Y(vT)]], c.ok, 2, [6, 4]); line(ctx, [[box.l, Y(vW)], [box.l + box.w, Y(vW)]], c.fa, 2, [2, 3]);
    txt(ctx, `${tr("T 곱", "T product")} ${vT.toFixed(3)}`, box.l + 4, Y(vT) - 5, { color: c.ok, size: 10.5, w: "700" });
    txt(ctx, `S·S ${tr("(틀림)", "(wrong)")} ${vW.toFixed(3)}`, box.l + box.w - 4, Y(vW) + 13 > box.t + box.h - 4 ? Y(vW) - 5 : Y(vW) + 13, { color: c.fa, size: 10.5, w: "700", align: "right" });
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
    dot(ctx, X(St[0]), Y(St[1]), 8, null, c.ok);
    if (box.l + box.w - X(St[0]) > 84) txt(ctx, tr("T 곱", "T product"), X(St[0]) + 12, Y(St[1]) - 8, { color: c.ok, size: 11, w: "700" });
    else txt(ctx, tr("T 곱", "T product"), X(St[0]), Y(St[1]) - 14, { color: c.ok, size: 11, align: "center", w: "700" });
    ctx.save(); ctx.strokeStyle = c.fa; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(X(Sw[0]) - 6, Y(Sw[1]) - 6); ctx.lineTo(X(Sw[0]) + 6, Y(Sw[1]) + 6); ctx.moveTo(X(Sw[0]) + 6, Y(Sw[1]) - 6); ctx.lineTo(X(Sw[0]) - 6, Y(Sw[1]) + 6); ctx.stroke(); ctx.restore();
    txt(ctx, tr("S·S (틀림)", "S·S (wrong)"), X(Sw[0]) - 10, Y(Sw[1]) + 16, { color: c.fa, size: 11, align: "right", w: "700" });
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
    let s = `${tr("사슬", "chain")}: A = ${C.nA} (S11 ${num(A[0][0])}, S21 ${num(A[1][0])}) → B = ${C.nB} (S11 ${num(B[0][0])}, S21 ${num(B[1][0])})\n` +
      `T_A·T_B → S21 = ${num(St[1][0])}, S11 = ${num(St[0][0])}` + (S.pre === "ser" ? tr(" (100 Ω 저항 하나와 같다)", " (the same as one 100 Ω resistor)") : S.pre === "pad" ? " (−6.0 dB)" : "") + "\n" +
      `${tr("S matrix를 곱하면 (틀림)", "multiplying the S matrices (wrong)")}: (2,1) = ${num(Sw[1][0])}, (1,1) = ${num(Sw[0][0])}\n` +
      `${tr("경로 0…" + k, "paths 0…" + k)}: ${C.terms.slice(0, Math.min(k, 4) + 1).map(num).join(" + ")}${k > 4 ? " + …" : ""} = ${num(C.sums[k])}`;
    if (S.pre === "thru") s += "\n" + tr("thru: T = [[1, 0], [0, 1]] = I → 사슬이 B 하나와 같다. 그래서 thru의 측정은 T_A T_C, 즉 두 error box만 남는다.", "thru: T = [[1, 0], [0, 1]] = I → the chain equals B alone. That is why measuring the thru leaves T_A T_C, the two error boxes alone.");
    if (S.pre === "pad") s += "\n" + tr("정합된 pad는 반사가 없어 (S11 = S22 = 0) 튐이 없다: 경로 0이 전부다.", "Matched pads reflect nothing (S11 = S22 = 0), so there are no bounces: path 0 is everything.");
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
  }, [tr("▶ 튐 더하기", "▶ Add bounces"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  $("bChReset").addEventListener("click", () => { S.n = 0; S.u = 1; upd(); });
  S.bl = +$("iChL").value; upd();
})();

/* ───────────── 8절: 단순 model / §8 the simple model ───────────── */
(function () {
  /* 예시 값 ω0 = 100, γ = 10 (Q = 10), F = 1 (tools/ch14_theory_numbers.py) / example values ω0 = 100, γ = 10, F = 1 */
  const S = { m: "x", lq: 1, d: "none", u: 0.5 }, W0 = 100;
  const Qv = () => 10 ** S.lq, gam = () => W0 / Qv();
  const amp = (w, g) => cdiv([1, 0], [W0 * W0 - w * w, g * w]), cur = (w, g) => cmul([0, w], amp(w, g));
  const resp = (w, g) => (S.m === "x" ? amp(w, g) : cur(w, g));
  const span = g => { const hw = Math.min(W0, 10 * g); return [Math.max(0.5, W0 - hw), W0 + hw]; };
  /* 측정 S21 (9절의 꼴: 상수 phase와 지연을 뺌), peak = 1/γ가 되게 맞춤 / measured S21 in the §9 form, scaled so the peak is 1/γ */
  function dataPts(g) {
    if (S.d === "none") return [];
    const s = SC14[S.d], ft = s.fit, k = (1 / g) / ft.A;
    return freqs(s).map((fr, i) => [W0 * fr / ft.f0, csc(canon(s, fr, polar(s.db[i], s.deg[i])), k)]);
  }
  /* |z|²의 반값 폭 / full width at half maximum of |z|² */
  function fwhm(g) {
    const wp = S.m === "x" && W0 * W0 > g * g / 2 ? Math.sqrt(W0 * W0 - g * g / 2) : W0, half = cabs(resp(wp, g)) ** 2 / 2, F = w => cabs(resp(w, g)) ** 2 - half;
    const bis = (a, b) => { for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if ((F(m) > 0) === (F(a) > 0)) a = m; else b = m; } return (a + b) / 2; };
    return F(1e-6) > 0 ? NaN : bis(wp, 1e4) - bis(1e-6, wp);
  }
  const f = fig("cvOs", w => (w >= 760 ? 310 : stacked(w, 220, 2, 20) ? 860 : 600), (ctx, w, h, c) => {
    const g = gam(), [lo, hi] = span(g), N = 700, ws = Array.from({ length: N + 1 }, (_, i) => lo + (hi - lo) * i / N), zs = ws.map(x => resp(x, g));
    const D = dataPts(g).filter(p => p[0] >= lo && p[0] <= hi), wd = Math.max(lo, Math.min(hi, W0 + S.u * g)), zd = resp(wd, g);
    let P; if (w >= 760) P = panels(w, h, 3, 20, 220); else if (stacked(w, 220, 2, 20)) P = [0, 1, 2].map(i => ({ x: 0, y: i * h / 3, w, h: h / 3 }));
    else { const t = panels(w, h * 0.5, 2, 20, 220); P = [t[0], t[1], { x: w / 2 - Math.min(w, h * 0.5) / 2, y: h * 0.5, w: Math.min(w, h * 0.5), h: h * 0.5 }]; }
    const xt = niceTicks(lo, hi, 4, v => (hi - lo < 20 ? v.toFixed(1) : v.toFixed(0)));
    const mag = Math.max(...zs.map(cabs), ...D.map(p => cabs(p[1]))) * 1.12;
    { const p = P[0], box = { l: p.x + 68, t: p.y + 26, w: p.w - 80, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [lo, hi], [0, mag], { xt, yt: niceTicks(0, mag, 4, v => sci(v, 1)), xlabel: "ω", ylabel: S.m === "x" ? tr("|A| (변위)", "|A| (displacement)") : tr("|iωA| (전류)", "|iωA| (current)") });
      clipBox(ctx, box); D.forEach(q => dot(ctx, X(q[0]), Y(cabs(q[1])), 1.8, c.sig)); line(ctx, ws.map((x, i) => [X(x), Y(cabs(zs[i]))]), c.fa, 2); ctx.restore();
      line(ctx, [[X(wd), box.t], [X(wd), box.t + box.h]], c.vio, 1.2, [4, 3]); dot(ctx, X(wd), Y(cabs(zd)), 5.5, c.vio, c.ink); }
    { const p = P[1], box = { l: p.x + 50, t: p.y + 26, w: p.w - 64, h: p.h - 64 }, pr = S.m === "x" ? [-190, 10] : [-100, 100];
      const { X, Y } = axes(ctx, c, box, [lo, hi], pr, { xt, yt: (S.m === "x" ? [0, -45, -90, -135, -180] : [90, 45, 0, -45, -90]).map(v => [v, v + "°"]), xlabel: "ω", ylabel: "phase" });
      const ph = z => cang(z) + (S.m === "x" && cang(z) > 5 ? -360 : 0);
      clipBox(ctx, box); D.forEach(q => dot(ctx, X(q[0]), Y(cang(q[1])), 1.8, c.sig)); line(ctx, ws.map((x, i) => [X(x), Y(ph(zs[i]))]), c.fa, 2); ctx.restore();
      line(ctx, [[X(wd), box.t], [X(wd), box.t + box.h]], c.vio, 1.2, [4, 3]); dot(ctx, X(wd), Y(ph(zd)), 5.5, c.vio, c.ink); }
    { const p = P[2], all = zs.concat(D.map(q => q[1]), [[0, 0]]), x0 = Math.min(...all.map(z => z[0])), x1 = Math.max(...all.map(z => z[0])), y0 = Math.min(...all.map(z => z[1])), y1 = Math.max(...all.map(z => z[1]));
      const half = 0.56 * Math.max(x1 - x0, y1 - y0), cx_ = (x0 + x1) / 2, cy_ = (y0 + y1) / 2, sz = Math.min(p.w - 64, p.h - 64), box = { l: p.x + (p.w - sz) / 2 + 18, t: p.y + 26, w: sz, h: sz };
      const tx = niceTicks(cx_ - half, cx_ + half, 3, v => sci(v, 1)), ty = niceTicks(cy_ - half, cy_ + half, 3, v => sci(v, 1));
      const { X, Y } = axes(ctx, c, box, [cx_ - half, cx_ + half], [cy_ - half, cy_ + half], { xt: tx, yt: ty, xlabel: "Re", ylabel: "Im" });
      line(ctx, [[X(0), box.t], [X(0), box.t + box.h]], c.line, 1); line(ctx, [[box.l, Y(0)], [box.l + box.w, Y(0)]], c.line, 1);
      clipBox(ctx, box); D.forEach(q => dot(ctx, X(q[1][0]), Y(q[1][1]), 1.8, c.sig)); line(ctx, zs.map(z => [X(z[0]), Y(z[1])]), c.fa, 2); ctx.restore();
      line(ctx, [[X(0), Y(0)], [X(zd[0]), Y(zd[1])]], c.vio, 1.4); dot(ctx, X(zd[0]), Y(zd[1]), 5.5, c.vio, c.ink);
      const cc = S.m === "x" ? csc(amp(W0, g), 0.5) : [0.5 / g, 0]; txt(ctx, "+", X(cc[0]), Y(cc[1]) + 4, { color: c.muted, size: 13, align: "center" }); }
  });
  function upd() {
    const g = gam(), Q = Qv(), [lo, hi] = span(g), wd = Math.max(lo, Math.min(hi, W0 + S.u * g)), z = resp(wd, g), fw = fwhm(g);
    let circ;
    if (S.m === "x") { const c0 = csc(amp(W0, g), 0.5), ds = []; for (let i = 0; i <= 2000; i++) { const x = lo + (hi - lo) * i / 2000; ds.push(cabs(csub(amp(x, g), c0))); }
      circ = tr(`변위의 원: 중심 A(ω₀)/2까지 거리 ${sci(Math.min(...ds), 2)} – ${sci(Math.max(...ds), 2)}, 반지름 ${sci(cabs(c0), 2)} (근사적인 원)`, `displacement curve: distance from the centre A(ω₀)/2 runs ${sci(Math.min(...ds), 2)} – ${sci(Math.max(...ds), 2)} around a radius ${sci(cabs(c0), 2)} (roughly a circle)`); }
    else circ = tr(`전류: 정확한 원, 중심 1/2γ = ${sci(0.5 / g, 3)}, 반지름 ${sci(0.5 / g, 3)}`, `current: exact circle, centre 1/2γ = ${sci(0.5 / g, 3)}, radius ${sci(0.5 / g, 3)}`);
    let s = `Q = ${Q.toFixed(Q < 100 ? 1 : 0)} (γ = ${g.toPrecision(3)}), ω₀ = 100: ω = ${wd.toFixed(2)} → ${S.m === "x" ? "|A|" : "|iωA|"} = ${sci(cabs(z), 3)}, phase ${cang(z).toFixed(1)}°\n` +
      `${tr("|z|²의 FWHM", "FWHM of |z|²")} = ${isNaN(fw) ? "–" : fw.toPrecision(4)} (γ = ${g.toPrecision(4)}) · ${circ}`;
    if (S.d !== "none") { const ft = SC14[S.d].fit; s += `\n${S.d === "open" ? tr("screw 없음", "no screw") : tr("screw 뺌", "screw out")} data: f₀ = ${ft.f0.toFixed(2)} MHz, Q_L = ${ft.Q.toFixed(1)}, ${tr("맞춤 남은 차이", "fit residual")} ${(100 * ft.res).toFixed(3)}% · ${tr("점이 전류 model의 원 위에 놓인다", "the dots sit on the current model's circle")}`; }
    $("rOs").textContent = s; paint(f);
  }
  const qs = bindRange("iOsQ", "oOsQ", v => (10 ** v).toFixed(10 ** v < 100 ? 1 : 0), v => { S.lq = v; S.d = "none"; document.querySelectorAll("#gOsD button").forEach(b => setPressed(b, b.dataset.v === "none")); upd(); });
  bindRange("iOsW", "oOsW", v => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2) + " γ", v => { S.u = v; upd(); });
  bindSeg("gOsM", v => { S.m = v; if (v === "x" && S.d !== "none") { S.d = "none"; document.querySelectorAll("#gOsD button").forEach(b => setPressed(b, b.dataset.v === "none")); } upd(); });
  bindSeg("gOsD", v => { S.d = v; if (v !== "none") { S.lq = Math.log10(SC14[v].fit.Q); qs.value = S.lq; $("oOsQ").textContent = SC14[v].fit.Q.toFixed(0); S.m = "v"; document.querySelectorAll("#gOsM button").forEach(b => setPressed(b, b.dataset.v === "v")); } upd(); });
  const wsl = $("iOsW");
  playLoop14(f, $("bOsPlay"), dt => { S.u += dt * 1.6; if (S.u > 5) S.u = -5; wsl.value = S.u; $("oOsW").textContent = (S.u >= 0 ? "+" : "−") + Math.abs(S.u).toFixed(2) + " γ"; upd(); return true; }, [tr("▶ ω 훑기", "▶ Sweep ω"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  S.lq = +qs.value; S.u = +wsl.value; upd();
})();

/* ───────────── 9절: resonance, Q, 원 / §9 resonance, Q, circle ───────────── */
(function () {
  const S = { k: "open", m: 0.5 };
  const f = fig("cv5", w => (w >= 760 ? 300 : stacked(w, 220, 2, 20) ? 820 : 560), (ctx, w, h, c) => {
    const s = SC14[S.k], ft = s.fit, kap = ft.f0 / ft.Q, F = freqs(s), sel = F.map((x, i) => [x, i]).filter(([x]) => Math.abs(x - ft.f0) < 3.5 * kap);
    const z = sel.map(([x, i]) => canon(s, x, polar(s.db[i], s.deg[i]))), mf = ft.f0 + S.m * kap, mz = gCan(ft, mf);
    let P; if (w >= 760) P = panels(w, h, 3, 20, 220); else if (stacked(w, 220, 2, 20)) P = [0, 1, 2].map(i => ({ x: 0, y: i * h / 3, w, h: h / 3 })); else { const t = panels(w, h * 0.5, 2, 20, 220); P = [t[0], t[1], { x: w / 2 - Math.min(w, h * 0.5) / 2, y: h * 0.5, w: Math.min(w, h * 0.5), h: h * 0.5 }]; }
    const x0 = ft.f0 - 3.5 * kap, x1 = ft.f0 + 3.5 * kap, xt = niceTicks(x0, x1, 4, v => v.toFixed(0));
    { const p = P[0], box = { l: p.x + 44, t: p.y + 24, w: p.w - 64, h: p.h - 62 };
      const { X, Y } = axes(ctx, c, box, [x0, x1], [0, ft.A * 1.12], { xt, yt: niceTicks(0, ft.A * 1.12, 4, v => v.toFixed(2)), xlabel: tr("frequency (MHz)", "frequency (MHz)"), ylabel: "|S21|" });
      z.forEach((q, j) => dot(ctx, X(sel[j][0]), Y(cabs(q)), 2, c.sig));
      const m = []; for (let i = 0; i <= 300; i++) { const x = x0 + i / 300 * (x1 - x0); m.push([X(x), Y(cabs(gCan(ft, x)))]); } line(ctx, m, c.fa, 2);
      line(ctx, [[X(mf), box.t], [X(mf), box.t + box.h]], c.vio, 1.2, [4, 3]); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 24, w: p.w - 64, h: p.h - 62 };
      const { X, Y } = axes(ctx, c, box, [x0, x1], [-100, 100], { xt, yt: [-90, -45, 0, 45, 90].map(v => [v, v + "°"]), xlabel: tr("frequency (MHz)", "frequency (MHz)"), ylabel: tr("phase (상수·지연 뺌)", "phase (constant, delay removed)") });
      z.forEach((q, j) => dot(ctx, X(sel[j][0]), Y(wrap(deg(Math.atan2(q[1], q[0])))), 2, c.sig));
      const m = []; for (let i = 0; i <= 300; i++) { const x = x0 + i / 300 * (x1 - x0), q = gCan(ft, x); m.push([X(x), Y(deg(Math.atan2(q[1], q[0])))]); } line(ctx, m, c.fa, 2);
      line(ctx, [[X(mf), box.t], [X(mf), box.t + box.h]], c.vio, 1.2, [4, 3]); }
    { const p = P[2], R = ft.A * 0.6, sz = Math.min(p.w - 60, p.h - 60), box = { l: p.x + (p.w - sz) / 2 + 14, t: p.y + 22, w: sz, h: sz };
      const { X, Y } = axes(ctx, c, box, [-0.1 * ft.A, 1.1 * ft.A], [-R, R], { xt: [0, ft.A / 2, ft.A].map(v => [v, v.toFixed(2)]), yt: [-ft.A / 2, 0, ft.A / 2].map(v => [v, v.toFixed(2)]), xlabel: "I = Re S21′", ylabel: "Q = Im S21′" });
      z.forEach(q => dot(ctx, X(q[0]), Y(q[1]), 2, c.sig));
      const m = []; for (let i = 0; i <= 360; i++) { const a = rad(i); m.push([X(ft.A / 2 + ft.A / 2 * Math.cos(a)), Y(ft.A / 2 * Math.sin(a))]); } line(ctx, m, c.fa, 1.8);
      dot(ctx, X(mz[0]), Y(mz[1]), 6, c.vio, c.ink); line(ctx, [[X(0), Y(0)], [X(mz[0]), Y(mz[1])]], c.vio, 1.2); }
  });
  function upd() { const s = SC14[S.k], ft = s.fit, mz = gCan(ft, ft.f0 + S.m * ft.f0 / ft.Q);
    $("r5").textContent = `${s.lab}: f₀ = ${ft.f0.toFixed(2)} MHz, Q_L = ${ft.Q.toFixed(0)}, FWHM = ${(ft.f0 / ft.Q).toFixed(2)} MHz, |S21|max = ${ft.A.toFixed(3)} (${dB(ft.A).toFixed(1)} dB), τ = ${ft.tau.toFixed(2)} ns, ${tr("남은 차이", "residual")} ${(100 * ft.res).toFixed(2)}%` +
      `\n${tr("표시", "marker")} f₀ ${S.m >= 0 ? "+" : "−"} ${Math.abs(S.m).toFixed(2)} × FWHM: |S21| = ${cabs(mz).toFixed(3)}, ${tr("phase", "phase")} ${deg(Math.atan2(mz[1], mz[0])).toFixed(1)}°`; paint(f); }
  bindSeg("g5", v => { S.k = v; upd(); });
  bindRange("i5m", "o5m", v => (v >= 0 ? "+" : "") + v.toFixed(2), v => { S.m = v; upd(); });
  S.m = +$("i5m").value; upd();
})();

/* ───────────── 10절: coupling / §10 coupling ───────────── */
(function () {
  const S = { k: "open", v: 0 };
  const model = (ft, sc, df) => { const kap = ft.f0 / ft.Q, k1 = ft.k1 * kap / sc, k2 = ft.k2 * kap / sc, ki = ft.ki * kap, K = k1 + k2 + ki, den = [K / 2, df];
    return { s21: cabs(cdiv([Math.sqrt(k1 * k2), 0], den)), s11: cabs([1 - cdiv([k1, 0], den)[0], -cdiv([k1, 0], den)[1]]), s22: cabs([1 - cdiv([k2, 0], den)[0], -cdiv([k2, 0], den)[1]]), K, k1, k2, ki }; };
  const f = fig("cv6", w => (stacked(w, 240, 2, 24) ? 560 : 290), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 240), s = SC14[S.k], ft = s.fit, kap = ft.f0 / ft.Q, F = freqs(s), sc = 10 ** S.v;
    { const p = P[0], box = { l: p.x + 44, t: p.y + 24, w: p.w - 64, h: p.h - 64 }, x0 = -3 * kap, x1 = 3 * kap;
      const { X, Y } = axes(ctx, c, box, [x0, x1], [0, 1.05], { xt: niceTicks(x0, x1, 5, v => v.toFixed(0)), yt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), xlabel: tr("f − f₀ (MHz)", "f − f₀ (MHz)"), ylabel: tr("크기 (선형)", "magnitude (linear)") });
      F.forEach((x, i) => { const d = x - ft.f0; if (Math.abs(d) > 3 * kap) return; dot(ctx, X(d), Y(lin(s.db[i])), 1.8, c.sig); dot(ctx, X(d), Y(lin(s.s11[i])), 1.8, c.fa); dot(ctx, X(d), Y(lin(s.s22[i])), 1.8, c.ok); });
      [["s21", c.sig], ["s11", c.fa], ["s22", c.ok]].forEach(([k, col]) => { const m = []; for (let i = 0; i <= 300; i++) { const d = x0 + i / 300 * (x1 - x0); m.push([X(d), Y(model(ft, sc, d)[k])]); } line(ctx, m, col, 2); });
      txt(ctx, tr("파랑 S21, 빨강 S11, 초록 S22 · 점 측정, 선 model", "blue S21, red S11, green S22 · dots data, lines model"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
    { const p = P[1], m0 = model(ft, sc, 0), sh = [[m0.k1 / m0.K, "κ1 (port 1)", c.sig], [m0.k2 / m0.K, "κ2 (port 2)", c.ok], [m0.ki / m0.K, tr("κi (내부)", "κi (internal)"), c.fa]];
      const bx = p.x + 20, bw = p.w - 40; let x = bx; const y = p.y + 60;
      txt(ctx, tr("attenuation rate κ의 몫", "shares of the decay rate κ"), bx, p.y + 40, { color: c.ink, size: 11.5, w: "600" });
      sh.forEach(([v, lab, col], i) => { ctx.fillStyle = col; ctx.globalAlpha = 0.8; ctx.fillRect(x, y, bw * v, 34); ctx.globalAlpha = 1; if (bw * v > 30) txt(ctx, (100 * v).toFixed(0) + "%", x + bw * v / 2, y + 22, { color: "#fff", size: 11, align: "center", w: "700" }); txt(ctx, lab + ": " + (100 * v).toFixed(0) + "%", bx, y + 62 + i * 18, { color: col, size: 11, w: "600" }); x += bw * v; });
      const QL = ft.f0 / m0.K; txt(ctx, `Q_L = ${QL.toFixed(0)}, Q_i = ${(ft.f0 / m0.ki).toFixed(0)}, Q_e1 = ${(ft.f0 / m0.k1).toFixed(0)}, Q_e2 = ${(ft.f0 / m0.k2).toFixed(0)}`, bx, y + 132, { color: c.ink, size: 11, mono: true });
      txt(ctx, m0.k1 + m0.k2 > m0.ki ? tr("overcoupled: port가 지배", "overcoupled: ports dominate") : tr("undercoupled: 내부 loss가 지배", "undercoupled: internal loss dominates"), bx, y + 154, { color: c.muted, size: 11 }); }
  });
  function upd() { const ft = SC14[S.k].fit, m0 = model(ft, 10 ** S.v, 0);
    $("r6").textContent = `${SC14[S.k].lab}: ${tr("측정", "measured")} |S21| ${ft.A.toFixed(3)}, |S11| ${ft.s11.toFixed(3)}, |S22| ${ft.s22.toFixed(3)} → κ1 : κ2 : κi = ${ft.k1.toFixed(2)} : ${ft.k2.toFixed(2)} : ${ft.ki.toFixed(2)} (${tr("확인 오차", "check error")} ${ft.chk.toFixed(3)})` +
      `\nQ_e × ${(10 ** S.v).toFixed(2)}: ${tr("resonance에서", "at resonance")} |S21| ${m0.s21.toFixed(3)}, |S11| ${m0.s11.toFixed(3)}, |S22| ${m0.s22.toFixed(3)}, ${tr("line width", "linewidth")} ${m0.K.toFixed(2)} MHz`; paint(f); }
  bindSeg("g6", v => { S.k = v; upd(); });
  bindRange("i6e", "o6e", v => "× " + (10 ** v).toFixed(2), v => { S.v = v; upd(); });
  S.v = +$("i6e").value; upd();
})();

/* ───────────── 11절: λ/4 cavity를 회로로 / §11 the λ/4 cavity as a circuit ───────────── */
(function () {
  /* 도면 (Ø4 × 16.5 mm 기둥, Ø10 × 28 mm 구멍)과 tools/ch14_theory_numbers.py: Z0 = 54.98 Ω, βl = 79.0°, C_tip = 0.142 pF, C_eq = 0.590 pF, TM01 1/α = 2.11 mm
     Drawing (Ø4 × 16.5 mm post, Ø10 × 28 mm bore) and tools/ch14_theory_numbers.py: the same numbers */
  const S = { k: "none", dC: 0, gap: 2, bare: false };
  const CL = PL_C, l = 16.5e-3, Z0 = 60 * Math.log(2.5), f0 = SC14.open.fit.f0 * 1e6, w0 = 2 * Math.PI * f0, bl0 = w0 * l / CL;
  const Ct = 1 / (w0 * Z0 * Math.tan(bl0)), Ceq = 0.5 * (Ct + (l / CL) / (Z0 * Math.sin(bl0) ** 2)), Leq = 1 / (w0 * w0 * Ceq), fq = CL / (4 * l);
  const fcTM = 2.404826 * CL / (2 * Math.PI * 5e-3), alpha = 2 * Math.PI / CL * Math.sqrt(fcTM ** 2 - f0 ** 2), amm = alpha / 1000, bmm = bl0 / 16.5;
  /* sample의 ΔC: 측정한 f에서 끝-부하 line을 정확히 푼 값 / a sample's ΔC from the exact tip-loaded line at the measured f */
  const dCof = k => { const wk = 2 * Math.PI * SC14[k].fit.f0 * 1e6; return 1 / (wk * Z0 * Math.tan(wk * l / CL)) - Ct; };
  const SMP = { none: 0, r6: dCof("r6"), pet: dCof("pet"), r4: dCof("r4"), r2: dCof("r2") };
  const NAME = { none: tr("빈 cavity", "empty cavity"), r6: "ABS rod 6", pet: "PET", r4: "PLA rod 4", r2: "PLA rod 2", custom: tr("직접 고른 ΔC", "chosen ΔC") };
  function fres(C) {
    if (C <= 0) return fq; let lo = 1e8, hi = fq * (1 - 1e-12);
    for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2, v = 2 * Math.PI * m * C * Z0 * Math.tan(2 * Math.PI * m * l / CL) - 1; if (v < 0) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  const Ctot = () => (S.bare ? 0 : Ct + S.dC);
  /* 단면: x −14…14 mm (connector 포함), y 0…35 mm (덮개 포함) / cut: x −14…14 mm with connectors, y 0…35 mm with the cover */
  function cavity(ctx, c, P) {
    const sc = Math.max(3, Math.min((P.w - 170) / 28, (P.h - 44) / 35)), cx = P.x + 14 * sc + 8, top = P.y + 30;
    const X = x => cx + x * sc, Y = y => top + (35 - y) * sc;
    txt(ctx, tr("단면: |E| 색 지도 (MODEL)", "cut: |E| colour map (MODEL)"), P.x + 4, P.y + 13, { color: c.ink, size: 11.5, w: "600" });
    ctx.fillStyle = c.wash; ctx.fillRect(X(-10), Y(32), 20 * sc, 32 * sc); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.4; ctx.strokeRect(X(-10), Y(32), 20 * sc, 32 * sc);
    ctx.fillStyle = c.bg; ctx.fillRect(X(-5), Y(32), 10 * sc, 28 * sc);
    /* 장 지도 / field map */
    const d = 0.25;
    ctx.save(); ctx.fillStyle = c.fa;
    for (let y = 4; y < 32; y += d) for (let x = -5; x < 5; x += d) {
      const xm = x + d / 2, ym = y + d / 2, r = Math.abs(xm); let E;
      if (ym <= 20.5) { if (r < 2) continue; E = Math.sin(bmm * (ym - 4)) / Math.sin(bl0) * (2 / r); }
      else E = (r <= 2 ? 0.9 : 0.9 * 2 / r) * Math.exp(-amm * (ym - 20.5));
      ctx.globalAlpha = Math.min(0.85, 0.04 + 0.8 * Math.pow(Math.max(0, E), 0.7)); ctx.fillRect(X(x), Y(y + d), d * sc + 0.6, d * sc + 0.6);
    }
    ctx.restore();
    line(ctx, [[X(-5), Y(32)], [X(-5), Y(4)], [X(5), Y(4)], [X(5), Y(32)]], c.ink, 1.4);
    /* 기둥 / post */
    ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = c.muted; ctx.fillRect(X(-2), Y(20.5), 4 * sc, 16.5 * sc); ctx.restore();
    ctx.strokeStyle = c.ink; ctx.lineWidth = 1.2; ctx.strokeRect(X(-2), Y(20.5), 4 * sc, 16.5 * sc);
    /* SMA pin: 기둥 끝 높이 / SMA pins at the height of the post tip */
    [-1, 1].forEach(sg => { ctx.fillStyle = c.miss; ctx.fillRect(sg < 0 ? X(-14) : X(10), Y(21.7), 4 * sc, 2.4 * sc); line(ctx, [[X(10 * sg), Y(20.5)], [X(5.6 * sg), Y(20.5)]], c.miss, 2.2); });
    /* 덮개와 rod (MODEL) / cover and rod (MODEL) */
    ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = c.muted; ctx.strokeRect(X(-10), Y(35), 20 * sc, 3 * sc); ctx.restore();
    const yr = 20.5 + S.gap; ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = c.sig; ctx.fillRect(X(-1), Y(34.5), 2 * sc, (34.5 - yr) * sc); ctx.restore();
    ctx.strokeStyle = c.sig; ctx.lineWidth = 1.4; ctx.strokeRect(X(-1), Y(34.5), 2 * sc, (34.5 - yr) * sc);
    /* 오른쪽 label / labels on the right */
    const lx = X(14) + 8, lw = P.x + P.w - lx - 4, lab = (y, s, col_) => wrapTxt14(ctx, s, lx, Y(y) + 4, lw, 13, { color: col_, size: 10.5 });
    lab(34.6, tr("덮개 (rod가 달림)", "cover (holds the rod)"), c.muted);
    lab(28.5, tr("끝 위 11.5 mm: cutoff 아래, 장이 줄어듦", "11.5 mm above the tip: below cutoff, the field decays"), c.ink);
    lab(21.6, tr("E가 가장 셈 (끝), SMA pin", "E strongest at the tip; SMA pins"), c.fa);
    lab(13, tr("16.5 mm 기둥, 55 Ω 공기 coax", "16.5 mm post: 55 Ω air coax"), c.ink);
    lab(5.6, tr("바닥 단락: H (전류)가 가장 셈", "shorted base: H (current) strongest"), c.ink);
    const pct = 100 * Math.exp(-2 * alpha * S.gap * 1e-3);
    line(ctx, [[X(-5), Y(yr)], [X(5), Y(yr)]], c.sig, 1, [3, 3]);
    txt(ctx, `${pct.toFixed(pct < 10 ? 1 : 0)}%`, X(-1) - 4, Y(yr) - 4, { color: c.sig, size: 10.5, align: "right", w: "700" });
  }
  /* 그림 풀이: line reactance = 끝 reactance / graphical solution: line reactance = tip reactance */
  function graph(ctx, c, P) {
    const box = { l: P.x + 50, t: P.y + 58, w: P.w - 62, h: P.h - 96 }, Xmax = 600, C = Ctot(), fr = fres(C);
    const { X, Y } = axes(ctx, c, box, [2, 5.2], [0, Xmax], { xt: [2, 2.5, 3, 3.5, 4, 4.5, 5].map(v => [v, v.toFixed(1)]), yt: [0, 100, 200, 300, 400, 500, 600].map(v => [v, String(v)]), xlabel: "frequency (GHz)", ylabel: tr("reactance (Ω)", "reactance (Ω)") });
    wrapTxt14(ctx, tr("빨강: 단락된 line Z₀ tan βl (inductor) · 파랑: 끝 1/ωC (capacitor) · 만나는 곳 = resonance", "red: shorted line Z₀ tan βl (an inductor) · blue: tip 1/ωC (a capacitor) · crossing = resonance"), P.x + 4, P.y + 13, P.w - 8, 13, { color: c.ink, size: 10.5, w: "600" });
    clipBox(ctx, box);
    const red = []; for (let i = 0; i <= 600; i++) { const fg = 2 + 3.2 * i / 600, f = fg * 1e9; if (f >= fq) break; red.push([X(fg), Y(Math.min(Xmax * 1.2, Z0 * Math.tan(2 * Math.PI * f * l / CL)))]); }
    line(ctx, red, c.fa, 2.2);
    if (C > 0) { const blue = []; for (let i = 0; i <= 300; i++) { const fg = 2 + 3.2 * i / 300; blue.push([X(fg), Y(Math.min(Xmax * 1.2, 1 / (2 * Math.PI * fg * 1e9 * C)))]); } line(ctx, blue, c.sig, 2.2); }
    ctx.restore();
    line(ctx, [[X(fq / 1e9), box.t], [X(fq / 1e9), box.t + box.h]], c.muted, 1.2, [5, 4]);
    txt(ctx, `λ/4: ${(fq / 1e6).toFixed(0)} MHz`, X(fq / 1e9) + 4, box.t + 12, { color: c.muted, size: 10.5 });
    dot(ctx, X(fq / 2e9), Y(Z0), 4, c.fa, c.ink); txt(ctx, "λ/8: X = Z₀", X(fq / 2e9) + 8, Y(Z0) + 16, { color: c.fa, size: 10.5 });
    if (S.k !== "none" && S.k !== "custom" && !S.bare) { const fm = SC14[S.k].fit.f0 / 1000; ctx.fillStyle = c.ink; ctx.beginPath(); ctx.moveTo(X(fm), box.t + box.h - 1); ctx.lineTo(X(fm) - 5, box.t + box.h - 10); ctx.lineTo(X(fm) + 5, box.t + box.h - 10); ctx.closePath(); ctx.fill(); }
    const xr = C > 0 ? 1 / (2 * Math.PI * fr * C) : Xmax;
    line(ctx, [[X(fr / 1e9), Y(Math.min(xr, Xmax))], [X(fr / 1e9), box.t + box.h]], c.ok, 1.4, [3, 3]);
    if (C > 0) dot(ctx, X(fr / 1e9), Y(xr), 6, c.ok, c.ink);
    txt(ctx, `f = ${(fr / 1e6).toFixed(1)} MHz`, X(fr / 1e9) - 6, Y(18), { color: c.ok, size: 11, align: "right", w: "700" });
  }
  const f = fig("cvLc", w => (w >= 680 ? 410 : 720), (ctx, w, h, c) => {
    const wide = w >= 680;
    cavity(ctx, c, wide ? { x: 0, y: 0, w: w * 0.47 - 10, h } : { x: 0, y: 0, w, h: 380 });
    graph(ctx, c, wide ? { x: w * 0.47 + 10, y: 0, w: w * 0.53 - 10, h } : { x: 0, y: 390, w, h: 330 });
  });
  function upd() {
    const C = Ctot(), fr = fres(C), pct = 100 * Math.exp(-2 * alpha * S.gap * 1e-3);
    let s = S.bare ? tr(`끝 capacitance 없음 → f = c/4l = ${(fq / 1e6).toFixed(0)} MHz (λ/4, βl = 90°)`, `no tip capacitance → f = c/4l = ${(fq / 1e6).toFixed(0)} MHz (λ/4, βl = 90°)`)
      : `${NAME[S.k]}: C_tip = ${(Ct * 1e12).toFixed(3)} pF + ΔC ${(S.dC * 1e12).toFixed(4)} pF → f = ${(fr / 1e6).toFixed(1)} MHz (βl = ${deg(2 * Math.PI * fr * l / CL).toFixed(1)}°)` +
        (SC14[S.k] ? ` · ${tr("측정", "measured")} ${SC14[S.k].fit.f0.toFixed(1)} MHz` : "");
    s += `\nC_eq = ${(Ceq * 1e12).toFixed(3)} pF, L_eq = ${(Leq * 1e9).toFixed(2)} nH` + (S.bare ? "" : ` · ΔC/C_eq = ${(100 * S.dC / Ceq).toFixed(2)}% · ${tr("LC 식", "LC formula")} C_eq[(f₀/f)² − 1] = ${(Ceq * ((f0 / fr) ** 2 - 1) * 1e12).toFixed(4)} pF`);
    s += `\n${tr("rod 끝이 기둥 끝 위", "rod end")} ${S.gap.toFixed(1)} mm${tr("", " above the tip")}: ${tr("에너지 밀도가 끝의", "energy density")} ${pct.toFixed(pct < 10 ? 1 : 0)}%${tr("", " of the tip value")} (TM01, 1/α = ${(1e3 / alpha).toFixed(2)} mm, MODEL)`;
    $("rLc").textContent = s; paint(f);
  }
  const cs = bindRange("iLcC", "oLcC", v => v.toFixed(4) + " pF", v => { S.dC = v * 1e-12; S.bare = false; S.k = "custom"; document.querySelectorAll("#gLc button").forEach(b => setPressed(b, false)); upd(); });
  bindRange("iLcR", "oLcR", v => v.toFixed(1) + " mm", v => { S.gap = v; upd(); });
  bindSeg("gLc", v => { if (v === "bare") S.bare = true; else { S.bare = false; S.k = v; S.dC = SMP[v]; cs.value = (S.dC * 1e12).toFixed(4); $("oLcC").textContent = (S.dC * 1e12).toFixed(4) + " pF"; } upd(); });
  S.gap = +$("iLcR").value; upd();
})();

/* ───────────── 15절: 조율 / §15 tuning ───────────── */
(function () {
  const S = { k: "r1" }, ref = k => (k.startsWith("s") && k !== "sin" ? "sout" : k === "sin" ? "sout" : "open");
  const pts = D14.scans.filter(s => !["open", "sout", "cov"].includes(s.k)).map(s => { const r = SC14[ref(s.k)].fit; return { k: s.k, kind: s.kind, df: s.fit.f0 - r.f0, dl: 1e4 * (1 / s.fit.Qi - 1 / r.Qi), cav: ref(s.k) }; });
  const f = fig("cv7", w => (stacked(w, 240, 2, 24) ? 560 : 290), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 240), s = SC14[S.k], r = SC14[ref(S.k)], F = freqs(r), Fs = freqs(s);
    { const p = P[0], box = { l: p.x + 44, t: p.y + 24, w: p.w - 64, h: p.h - 64 }, lo = Math.min(...r.db, ...s.db);
      const { X, Y } = axes(ctx, c, box, [3700, 4300], [Math.max(-60, lo), 1], { xt: [3700, 3850, 4000, 4150, 4300].map(v => [v, v + ""]), yt: niceTicks(Math.max(-60, lo), 1, 5, v => v.toFixed(0)), xlabel: tr("frequency (MHz)", "frequency (MHz)"), ylabel: "|S21| (dB)" });
      line(ctx, F.map((x, i) => [X(x), Y(Math.max(-60, r.db[i]))]), c.muted, 1.6); line(ctx, Fs.map((x, i) => [X(x), Y(Math.max(-60, s.db[i]))]), c[MAT[s.kind] || "fa"], 2);
      txt(ctx, tr(`회색 ${ref(S.k) === "open" ? "빈 cavity" : "screw 뺀 cavity"}, 색 = ${s.lab}`, `grey ${ref(S.k) === "open" ? "empty cavity" : "screw out"}, colour = ${s.lab}`), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 48, t: p.y + 24, w: p.w - 58, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [0, 13], [-230, 10], { xt: [0, 2, 4, 6, 8, 10, 12].map(v => [v, v + ""]), yt: [-200, -150, -100, -50, 0].map(v => [v, v + ""]), xlabel: tr("더해진 내부 loss Δ(1/Q_i) × 10⁴", "added internal loss Δ(1/Q_i) × 10⁴"), ylabel: "Δf (MHz)" });
      pts.forEach(q => { const col = c[MAT[q.kind] || "fa"]; if (q.cav === "sout") { ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.strokeRect(X(q.dl) - 4, Y(q.df) - 4, 8, 8); } else dot(ctx, X(q.dl), Y(q.df), q.k === S.k ? 7 : 4.5, col, q.k === S.k ? c.ink : null); if (q.k === S.k && q.cav === "sout") { ctx.strokeStyle = c.ink; ctx.strokeRect(X(q.dl) - 6, Y(q.df) - 6, 12, 12); } });
      txt(ctx, tr("빨강 PLA, 초록 ABS, 파랑 PET, 보라 screw · ● 빈 cavity, □ screw cavity", "red PLA, green ABS, blue PET, violet screw · ● no-screw cavity, □ screw cavity"), box.l + box.w - 4, box.t + 10, { color: c.muted, size: 10, align: "right" }); }
  });
  function upd() { const s = SC14[S.k], r = SC14[ref(S.k)];
    $("r7").textContent = `${s.lab}: f₀ ${s.fit.f0.toFixed(1)} MHz (Δf = ${(s.fit.f0 - r.fit.f0).toFixed(1)} MHz, ${(100 * (s.fit.f0 / r.fit.f0 - 1)).toFixed(2)}%), Q_L ${s.fit.Q.toFixed(0)} (${tr("기준", "ref.")} ${r.fit.Q.toFixed(0)}), Q_i ${s.fit.Qi} (${tr("기준", "ref.")} ${r.fit.Qi})`; paint(f); }
  bindSeg("g7", v => { S.k = v; upd(); });
  upd();
})();

/* ───────────── 12절: dispersive readout / §12 dispersive readout ───────────── */
(function () {
  /* 예시 값: 좁은 선 (Q_L 1000, κ 4 MHz, A 0.4)과 넓은 선 (Q_L 100, κ 40 MHz, A 0.8), f0 = 4000 MHz (tools/ch14_theory_numbers.py) */
  /* EXAMPLE VALUES: a narrow line (Q_L 1000, κ 4 MHz, A 0.4) and a wide one (Q_L 100, κ 40 MHz, A 0.8), f0 = 4000 MHz */
  const TB14 = { narrow: { f0: 4000, Q: 1000, A: 0.4 }, wide: { f0: 4000, Q: 100, A: 0.8 } };
  const S = { k: "narrow", chi: 2, p: 0 };
  const st = (ft, df, chi) => cdiv([ft.A, 0], [1, 2 * ft.Q * (df + chi) / ft.f0]);   // df = f − f0
  const f = fig("cv8", w => (stacked(w, 240, 2, 24) ? 580 : 300), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 240), ft = TB14[S.k];
    { const p = P[0], box = { l: p.x + 44, t: p.y + 24, w: p.w - 64, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [-15, 15], [0, 1], { xt: [-15, -10, -5, 0, 5, 10, 15].map(v => [v, v + ""]), yt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), xlabel: tr("f − f₀ (MHz)", "f − f₀ (MHz)"), ylabel: "|S21|" });
      [[-S.chi, c.sig], [S.chi, c.fa]].forEach(([ch, col]) => { const m = []; for (let i = 0; i <= 300; i++) { const d = -15 + i / 10; m.push([X(d), Y(cabs(st(ft, d, ch)))]); } line(ctx, m, col, 2); });
      const m0 = []; for (let i = 0; i <= 300; i++) { const d = -15 + i / 10; m0.push([X(d), Y(cabs(st(ft, d, 0)))]); } line(ctx, m0, c.muted, 1.2, [4, 3]);
      line(ctx, [[X(S.p), box.t], [X(S.p), box.t + box.h]], c.vio, 1.4, [4, 3]);
      txt(ctx, tr("파랑 |g⟩ (f₀ + χ), 빨강 |e⟩ (f₀ − χ), 점선 qubit 없음", "blue |g⟩ (f₀ + χ), red |e⟩ (f₀ − χ), dashed no qubit"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
    { const p = P[1], A = ft.A, sz = Math.min(p.w - 60, p.h - 60), box = { l: p.x + (p.w - sz) / 2 + 14, t: p.y + 22, w: sz, h: sz };
      const { X, Y } = axes(ctx, c, box, [-0.1 * A, 1.1 * A], [-0.6 * A, 0.6 * A], { xt: [0, A / 2, A].map(v => [v, v.toFixed(2)]), yt: [-A / 2, 0, A / 2].map(v => [v, v.toFixed(2)]), xlabel: "I", ylabel: "Q" });
      const m = []; for (let i = 0; i <= 360; i++) { const a = rad(i); m.push([X(A / 2 + A / 2 * Math.cos(a)), Y(A / 2 * Math.sin(a))]); } line(ctx, m, c.muted, 1.4);
      const g = st(ft, S.p, -S.chi), e = st(ft, S.p, S.chi); line(ctx, [[X(g[0]), Y(g[1])], [X(e[0]), Y(e[1])]], c.vio, 2);
      dot(ctx, X(g[0]), Y(g[1]), 6, c.sig, c.ink); dot(ctx, X(e[0]), Y(e[1]), 6, c.fa, c.ink); txt(ctx, "|g⟩", X(g[0]) + 8, Y(g[1]) - 6, { color: c.sig, size: 11, w: "700" }); txt(ctx, "|e⟩", X(e[0]) + 8, Y(e[1]) + 14, { color: c.fa, size: 11, w: "700" }); }
  });
  function upd() { const ft = TB14[S.k], g = st(ft, S.p, -S.chi), e = st(ft, S.p, S.chi), d = cabs([g[0] - e[0], g[1] - e[1]]), kap = ft.f0 / ft.Q;
    $("r8").textContent = `κ = ${kap.toFixed(2)} MHz, χ = ${S.chi.toFixed(2)} MHz (χ/κ = ${(S.chi / kap).toFixed(2)}), ${tr("probe", "probe")} f₀ ${S.p >= 0 ? "+" : "−"} ${Math.abs(S.p).toFixed(1)} MHz → |S_e − S_g| = ${d.toFixed(3)} (= ${(d / ft.A).toFixed(2)} A) · |S_g| ${cabs(g).toFixed(3)}, |S_e| ${cabs(e).toFixed(3)}, ${tr("phase difference", "phase difference")} ${Math.abs(deg(Math.atan2(g[1], g[0]) - Math.atan2(e[1], e[0]))).toFixed(1)}°`; paint(f); }
  bindSeg("g8", v => { S.k = v; upd(); });
  bindRange("i8c", "o8c", v => v.toFixed(2) + " MHz", v => { S.chi = v; upd(); });
  bindRange("i8p", "o8p", v => (v >= 0 ? "+" : "") + v.toFixed(1) + " MHz", v => { S.p = v; upd(); });
  S.chi = +$("i8c").value; S.p = +$("i8p").value; upd();
})();

/* ───────────── 16절: data 분석 / §16 data analysis ───────────── */
(function () {
  const num = id => { const v = $(id).value.trim(); return v === "" ? NaN : parseFloat(v); };
  function upd() {
    const out = [], f0 = num("a_f"), w = num("a_w"), s21 = lin(num("a_21")), s11 = lin(num("a_11")), s22 = lin(num("a_22"));
    if ([f0, w].every(isFinite) && w > 0) { const Q = f0 / w; $("a_q").textContent = Q.toFixed(0);
      let best = null; for (const k1 of [0.5 * (1 - s11), 0.5 * (1 + s11)]) for (const k2 of [0.5 * (1 - s22), 0.5 * (1 + s22)]) { const ki = 1 - k1 - k2; if (ki < 0) continue; const e = Math.abs(2 * Math.sqrt(k1 * k2) - s21); if (!best || e < best[0]) best = [e, k1, k2, ki]; }
      if (best && [s21, s11, s22].every(isFinite)) { const [e, k1, k2, ki] = best; $("a_k").textContent = `${(Q / ki).toFixed(0)}, ${(Q / k1).toFixed(0)}, ${(Q / k2).toFixed(0)}`;
        out.push(`A. Q_L = ${f0} / ${w} = ${Q.toFixed(1)} · κ1 : κ2 : κi = ${k1.toFixed(2)} : ${k2.toFixed(2)} : ${ki.toFixed(2)} → Q_i ${(Q / ki).toFixed(0)}, Q_e1 ${(Q / k1).toFixed(0)}, Q_e2 ${(Q / k2).toFixed(0)} (${tr("확인 오차", "check error")} ${e.toFixed(3)})`); }
      else $("a_k").textContent = "–"; }
    else ["a_q", "a_k"].forEach(id => { $(id).textContent = "–"; });
    const f1 = num("b_f1"), p1 = num("b_p1"), f2 = num("b_f2"), p2 = num("b_p2");
    if ([f1, p1, f2, p2].every(isFinite) && f2 !== f1) { const tau = -(p2 - p1) / (360 * (f2 - f1)) * 1e3; $("b_t").textContent = tau.toFixed(2) + " ns"; $("b_l").textContent = (tau * 1e-9 * 0.69 * 2.998e8).toFixed(2) + " m"; out.push(`B. τ = −Δφ / (360° Δf) = ${tau.toFixed(2)} ns`); }
    else ["b_t", "b_l"].forEach(id => { $(id).textContent = "–"; });
    const c0 = num("c_f0"), c1 = num("c_f1"), er = num("c_e");
    if ([c0, c1, er].every(isFinite) && c0 > 0 && er > 1) { const r = c1 / c0 - 1, eta = 2 * Math.abs(r) / (er - 1); $("c_d").textContent = (100 * r).toFixed(2) + "%"; $("c_h").textContent = (100 * eta).toFixed(1) + "%"; out.push(`C. η = 2|Δf/f| / (ε_r − 1) = ${(100 * eta).toFixed(1)}% ${tr("(ε_r는 가정 값)", "(ε_r assumed)")}`); }
    else ["c_d", "c_h"].forEach(id => { $(id).textContent = "–"; });
    /* D: 이동 → 더해진 capacitance, ΔC = C_eq[(f0/f)² − 1] (11절) / D: shift → added capacitance (§11) */
    const d0 = num("d_f0"), d1 = num("d_f1"), dc = num("d_c");
    if ([d0, d1, dc].every(isFinite) && d1 > 0 && dc > 0) { const r = (d0 / d1) ** 2 - 1; $("d_r").textContent = r.toFixed(4); $("d_dc").textContent = (dc * r).toFixed(4); out.push(`D. ΔC = C_eq[(f₀/f)² − 1] = ${dc} × ${r.toFixed(4)} = ${(dc * r).toFixed(4)} pF ${tr("(C_eq는 11절의 회로 model)", "(C_eq from the circuit model of §11)")}`); }
    else ["d_r", "d_dc"].forEach(id => { $(id).textContent = "–"; });
    $("r11").textContent = out.join("\n");
  }
  document.querySelectorAll("#s16 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s16 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
