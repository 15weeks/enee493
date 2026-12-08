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

/* ───────────── 4절: 보정 전후 / §4 raw vs calibrated ───────────── */
(function () {
  const S = { p: "21" }, o = SC14.open, F = o.udb.map((_, i) => o.f0s + i * o.dfs);
  const unwrap = a => { const u = [a[0]]; for (let i = 1; i < a.length; i++) { let x = a[i]; while (x - u[i - 1] > 180) x -= 360; while (x - u[i - 1] < -180) x += 360; u.push(x); } return u; };
  const f = fig("cv4", w => (stacked(w, 240, 2, 24) ? 560 : 290), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 240), cal = S.p === "21" ? o.db : o.s11db, raw = S.p === "21" ? o.udb : o.us11db, calp = S.p === "21" ? o.deg : o.s11deg, rawp = S.p === "21" ? o.udeg : o.us11deg;
    { const p = P[0], box = { l: p.x + 44, t: p.y + 24, w: p.w - 64, h: p.h - 64 }, lo = Math.min(...cal, ...raw) - 2;
      const { X, Y } = axes(ctx, c, box, [3700, 4300], [lo, 2], { xt: [3700, 3850, 4000, 4150, 4300].map(v => [v, v + ""]), yt: niceTicks(lo, 2, 5, v => v.toFixed(0)), xlabel: tr("frequency (MHz)", "frequency (MHz)"), ylabel: `|S${S.p}| (dB)` });
      line(ctx, F.map((x, i) => [X(x), Y(raw[i])]), c.muted, 1.6); line(ctx, F.map((x, i) => [X(x), Y(cal[i])]), c.sig, 2);
      txt(ctx, tr("회색 보정 전, 파랑 보정 후", "grey raw, blue calibrated"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 24, w: p.w - 64, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [3700, 4300], [-180, 180], { xt: [3700, 3850, 4000, 4150, 4300].map(v => [v, v + ""]), yt: [-180, -90, 0, 90, 180].map(v => [v, v + "°"]), xlabel: tr("frequency (MHz)", "frequency (MHz)"), ylabel: tr("phase", "phase") });
      F.forEach((x, i) => { dot(ctx, X(x), Y(rawp[i]), 1.4, c.muted); dot(ctx, X(x), Y(calp[i]), 1.6, c.sig); }); }
  });
  function upd() { const ur = unwrap(S.p === "21" ? o.udeg : o.us11deg), uc = unwrap(S.p === "21" ? o.deg : o.s11deg), sl = (ur[ur.length - 1] - ur[0]) / (F[F.length - 1] - F[0]);
    const cal = S.p === "21" ? o.db : o.s11db, raw = S.p === "21" ? o.udb : o.us11db, i0 = S.p === "21" ? cal.indexOf(Math.max(...cal)) : cal.indexOf(Math.min(...cal));
    $("r4").textContent = `S${S.p} ${tr("resonance에서", "at resonance")}: ${tr("보정 전", "raw")} ${raw[i0].toFixed(1)} dB → ${tr("보정 후", "calibrated")} ${cal[i0].toFixed(1)} dB (${(cal[i0] - raw[i0]).toFixed(1)} dB) · ${tr("보정 전 phase 기울기", "raw phase slope")} ${sl.toFixed(2)}°/MHz → τ = ${(-sl / 360 * 1e3).toFixed(2)} ns · ${tr("보정 후 phase 전체 변화", "calibrated phase total change")} ${(uc[uc.length - 1] - uc[0]).toFixed(0)}°`; paint(f); }
  bindSeg("g4", v => { S.p = v; upd(); });
  upd();
})();

/* ───────────── 5절: resonance, Q, 원 / §5 resonance, Q, circle ───────────── */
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

/* ───────────── 6절: coupling / §6 coupling ───────────── */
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

/* ───────────── 7절: 조율 / §7 tuning ───────────── */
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

/* ───────────── 8절: variance 읽기 / §8 dispersive readout ───────────── */
(function () {
  const S = { k: "sout", chi: 2.25, p: 0 };
  const st = (ft, df, chi) => cdiv([ft.A, 0], [1, 2 * ft.Q * (df + chi) / ft.f0]);   // df = f − f0
  const f = fig("cv8", w => (stacked(w, 240, 2, 24) ? 580 : 300), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 240), ft = SC14[S.k].fit;
    { const p = P[0], box = { l: p.x + 44, t: p.y + 24, w: p.w - 64, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [-15, 15], [0, 1], { xt: [-15, -10, -5, 0, 5, 10, 15].map(v => [v, v + ""]), yt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), xlabel: tr("f − f₀ (MHz)", "f − f₀ (MHz)"), ylabel: "|S21|" });
      [[-S.chi, c.sig], [S.chi, c.fa]].forEach(([ch, col]) => { const m = []; for (let i = 0; i <= 300; i++) { const d = -15 + i / 10; m.push([X(d), Y(cabs(st(ft, d, ch)))]); } line(ctx, m, col, 2); });
      const m0 = []; for (let i = 0; i <= 300; i++) { const d = -15 + i / 10; m0.push([X(d), Y(cabs(st(ft, d, 0)))]); } line(ctx, m0, c.muted, 1.2, [4, 3]);
      line(ctx, [[X(S.p), box.t], [X(S.p), box.t + box.h]], c.vio, 1.4, [4, 3]);
      txt(ctx, tr("파랑 |g⟩ (f₀ + χ), 빨강 |e⟩ (f₀ − χ), 점선 빈 cavity", "blue |g⟩ (f₀ + χ), red |e⟩ (f₀ − χ), dashed empty"), box.l + 6, box.t + 10, { color: c.muted, size: 10.5 }); }
    { const p = P[1], A = ft.A, sz = Math.min(p.w - 60, p.h - 60), box = { l: p.x + (p.w - sz) / 2 + 14, t: p.y + 22, w: sz, h: sz };
      const { X, Y } = axes(ctx, c, box, [-0.1 * A, 1.1 * A], [-0.6 * A, 0.6 * A], { xt: [0, A / 2, A].map(v => [v, v.toFixed(2)]), yt: [-A / 2, 0, A / 2].map(v => [v, v.toFixed(2)]), xlabel: "I", ylabel: "Q" });
      const m = []; for (let i = 0; i <= 360; i++) { const a = rad(i); m.push([X(A / 2 + A / 2 * Math.cos(a)), Y(A / 2 * Math.sin(a))]); } line(ctx, m, c.muted, 1.4);
      const g = st(ft, S.p, -S.chi), e = st(ft, S.p, S.chi); line(ctx, [[X(g[0]), Y(g[1])], [X(e[0]), Y(e[1])]], c.vio, 2);
      dot(ctx, X(g[0]), Y(g[1]), 6, c.sig, c.ink); dot(ctx, X(e[0]), Y(e[1]), 6, c.fa, c.ink); txt(ctx, "|g⟩", X(g[0]) + 8, Y(g[1]) - 6, { color: c.sig, size: 11, w: "700" }); txt(ctx, "|e⟩", X(e[0]) + 8, Y(e[1]) + 14, { color: c.fa, size: 11, w: "700" }); }
  });
  function upd() { const ft = SC14[S.k].fit, g = st(ft, S.p, -S.chi), e = st(ft, S.p, S.chi), d = cabs([g[0] - e[0], g[1] - e[1]]), kap = ft.f0 / ft.Q;
    $("r8").textContent = `κ = ${kap.toFixed(2)} MHz, χ = ${S.chi.toFixed(2)} MHz (χ/κ = ${(S.chi / kap).toFixed(2)}), ${tr("probe", "probe")} f₀ ${S.p >= 0 ? "+" : "−"} ${Math.abs(S.p).toFixed(1)} MHz → |S_e − S_g| = ${d.toFixed(3)} (= ${(d / ft.A).toFixed(2)} A) · |S_g| ${cabs(g).toFixed(3)}, |S_e| ${cabs(e).toFixed(3)}, ${tr("phase difference", "phase difference")} ${Math.abs(deg(Math.atan2(g[1], g[0]) - Math.atan2(e[1], e[0]))).toFixed(1)}°`; paint(f); }
  bindSeg("g8", v => { S.k = v; upd(); });
  bindRange("i8c", "o8c", v => v.toFixed(2) + " MHz", v => { S.chi = v; upd(); });
  bindRange("i8p", "o8p", v => (v >= 0 ? "+" : "") + v.toFixed(1) + " MHz", v => { S.p = v; upd(); });
  S.chi = +$("i8c").value; S.p = +$("i8p").value; upd();
})();

/* ───────────── 11절: data 분석 / §11 data analysis ───────────── */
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
    $("r11").textContent = out.join("\n");
  }
  document.querySelectorAll("#s11 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s11 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
