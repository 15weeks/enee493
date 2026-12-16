/* 8장 HOM - I 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 8 HOM - I figures (shared by both languages). Load after assets/qlfig.js */
"use strict";

/* BBO refractive index (BBO_index.m과 같은 coefficient) / BBO indices (same coefficients as BBO_index.m) */
function bbo(lam) { const l2 = lam * lam; return [Math.sqrt(2.7359 + 0.01878 / (l2 - 0.01822) - 0.01354 * l2), Math.sqrt(2.3753 + 0.01224 / (l2 - 0.01667) - 0.01516 * l2)]; }
const neTheta = (no, ne, th) => 1 / Math.sqrt(Math.cos(th) ** 2 / (no * no) + Math.sin(th) ** 2 / (ne * ne));
const DEG = 180 / Math.PI, [NOP, NEP] = bbo(0.405), NOS = bbo(0.810)[0];
const TH0 = Math.asin(Math.sqrt((NOS ** -2 - NOP ** -2) / (NEP ** -2 - NOP ** -2)));
/* Δθ(안, 도) → [α 안, α 밖] (도), 원뿔이 없으면 null / Δθ (inside, deg) → [α inside, α outside] (deg), null when there is no cone */
function cone(d) { const c = neTheta(NOP, NEP, TH0 + d / DEG) / NOS; if (c > 1) return null; const a = Math.acos(c); return [a * DEG, Math.asin(Math.min(1, NOS * Math.sin(a))) * DEG]; }

/* ───────────── 1절: 비공선 원뿔 / §1 the non-collinear cone ───────────── */
(function () {
  const S = { d: 0.2 };
  const f = fig("cv1", w => (stacked(w, 260, 2, 20) ? 560 : 280), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 20, 260), r = cone(S.d);
    { const p = P[0], x0 = p.x + 30, y0 = p.y + p.h / 2, L = p.w - 60, a = r ? r[0] * 10 / DEG : 0;
      arrow(ctx, x0, y0, x0 + L, y0, c.vio, 3);
      txt(ctx, "k_p (405)", x0 + L / 2, y0 + 22, { color: c.vio, size: 11, align: "center", w: "600", mono: true });
      if (r) { const ks = L / 2 / Math.cos(a);
        arrow(ctx, x0, y0, x0 + ks * Math.cos(a), y0 - ks * Math.sin(a), c.fa, 2.2); arrow(ctx, x0 + ks * Math.cos(a), y0 - ks * Math.sin(a), x0 + L, y0, c.fa, 2.2);
        txt(ctx, "k_s", x0 + ks * Math.cos(a) / 2, y0 - ks * Math.sin(a) / 2 - 8, { color: c.fa, size: 11, w: "600", mono: true });
        txt(ctx, "k_i", x0 + L - ks * Math.cos(a) / 2, y0 - ks * Math.sin(a) / 2 - 8, { color: c.fa, size: 11, w: "600", mono: true, align: "right" });
      } else txt(ctx, tr("맞는 화살표 짝이 없다", "no pair of arrows fits"), x0 + L / 2, y0 - 30, { color: c.fa, size: 11.5, align: "center", w: "600" });
      txt(ctx, tr("운동량 화살표 (각도 ×10으로 과장)", "momentum arrows (angles exaggerated ×10)"), p.x + 6, p.y + 14, { color: c.muted, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 22, w: p.w - 54, h: p.h - 60 };
      const { X, Y } = axes(ctx, c, box, [-0.1, 1], [0, 5], { xt: [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => [v, v.toFixed(1) + "°"]), yt: [0, 1, 2, 3, 4, 5].map(v => [v, v + "°"]), xlabel: tr("crystal 기울기 Δθ (안)", "crystal tilt Δθ (inside)"), ylabel: tr("원뿔 반각 α (밖)", "cone half-angle α (outside)") });
      const pts = []; for (let i = 0; i <= 220; i++) { const d = -0.1 + i / 200; const q = cone(d); if (q) pts.push([X(d), Y(q[1])]); }
      line(ctx, pts, c.fa, 2.2);
      line(ctx, [[box.l, Y(2.786)], [box.l + box.w, Y(2.786)]], c.ok, 1.2, [5, 4]); txt(ctx, "2.8° (Ronchi ±3)", box.l + box.w - 4, Y(2.786) - 5, { color: c.ok, size: 10.5, align: "right" });
      /* 29.2°로 자른 crystal의 수직 입사 (tools/ch08_theory_numbers.py 1번) / normal incidence for a crystal cut at 29.2° */
      const dc = 29.2 - TH0 * DEG, qc = cone(dc);
      if (qc) { dot(ctx, X(dc), Y(qc[1]), 5, c.bg, c.ink); txt(ctx, tr("29.2°로 자름 (수직 입사)", "cut 29.2° (normal incidence)"), X(dc) + 9, Y(qc[1]) + 17, { color: c.ink, size: 10.5 }); }
      if (r) dot(ctx, X(S.d), Y(r[1]), 6, c.fa, c.ink); }
  });
  function upd() {
    const r = cone(S.d);
    $("r1").textContent = `Δθ = ${S.d >= 0 ? "+" : ""}${S.d.toFixed(3)}° ${tr("(안)", "(inside)")}: ` + (r ? `α ${tr("안", "inside")} ${r[0].toFixed(3)}°, ${tr("밖", "outside")} ${r[1].toFixed(3)}°` : tr("degenerate pair 없음 (원뿔이 닫힘보다 더 닫힘)", "no degenerate pairs (the cone cannot open)")) +
      `\n${tr("collinear 각", "collinear angle")} θ = ${(TH0 * DEG).toFixed(2)}° · 2.8° ${tr("원뿔에는", "cone needs")} Δθ ≈ +0.363° · ${tr("29.2°로 자른 crystal의 수직 입사", "29.2° cut at normal incidence")}: Δθ = +${(29.2 - TH0 * DEG).toFixed(3)}°, α ${cone(29.2 - TH0 * DEG)[0].toFixed(3)}° ${tr("안", "inside")}, ${cone(29.2 - TH0 * DEG)[1].toFixed(3)}° ${tr("밖", "outside")}`;
    paint(f);
  }
  bindRange("i1d", "o1d", v => (v >= 0 ? "+" : "") + v.toFixed(3) + "°", v => { S.d = v; upd(); });
  S.d = +$("i1d").value; upd();
})();

/* ───────────── 2절: Ronchi grating / §2 Ronchi grating ───────────── */
(function () {
  const S = { N: 40, lam: 405 };
  const rel = n => (n === 0 ? 1 : (Math.sin(n * Math.PI / 2) / (n * Math.PI / 2)) ** 2);
  const f = fig("cv2", w => (w >= 640 ? 280 : 300), (ctx, w, h, c) => {
    const d = 1000 / S.N, gx = 40, gy = h / 2 - 4, sc = 5; // 각도 ×5로 과장 / angles exaggerated ×5
    const amax = Math.max(2.786 / DEG, Math.asin(Math.min(0.99, 3 * S.lam * 1e-3 / d))) * sc, R = Math.max(80, Math.min(w - 250, (gy - 30) / Math.sin(amax)));
    ctx.fillStyle = c.muted; ctx.fillRect(gx - 3, gy - 40, 6, 80);
    txt(ctx, tr("grating", "grating"), gx, gy + 56, { color: c.muted, size: 10.5, align: "center" });
    line(ctx, [[10, gy], [gx, gy]], wlColor(S.lam), 3);
    [-1, 1].forEach(s => { const a = s * 2.786 / DEG * sc; line(ctx, [[gx, gy], [gx + R * Math.cos(a), gy - R * Math.sin(a)]], c.fa, 1.4, [6, 4]); });
    txt(ctx, tr("빨간 점선 = SPDC 원뿔 ±2.8°", "red dashed = SPDC cone ±2.8°"), gx + 8, 16, { color: c.fa, size: 10.5 });
    for (let n = -3; n <= 3; n++) { const s = n * S.lam * 1e-3 / d; if (Math.abs(s) >= 1) continue; const a = Math.asin(s) * sc, I = rel(n); if (I < 1e-6) continue;
      ctx.save(); ctx.globalAlpha = 0.45 + 0.55 * Math.sqrt(I); line(ctx, [[gx, gy], [gx + R * Math.cos(a), gy - R * Math.sin(a)]], wlColor(S.lam), Math.abs(n) === 3 ? 3 : 1.2 + 3 * Math.sqrt(I)); ctx.restore();
      txt(ctx, (n > 0 ? "+" : "") + n, gx + (R + 12) * Math.cos(a), gy - (R + 12) * Math.sin(a) + 4, { color: c.ink, size: 10.5, align: "center", mono: true }); }
    txt(ctx, tr("각도 ×5로 과장", "angles exaggerated ×5"), gx + 8, h - 10, { color: c.muted, size: 10 });
    const bx = { l: w - 190, t: 30, w: 170, h: h - 80 };
    const { X, Y } = axes(ctx, c, bx, [-0.5, 4.5], [0, 1.05], { xt: [0, 1, 2, 3, 4].map(v => [v, "±" + v]), yt: [0, 0.5, 1], xlabel: tr("차수 n", "order n"), ylabel: "I_n / I_0" });
    for (let n = 0; n <= 4; n++) { const I = rel(n); ctx.fillStyle = n === 3 ? c.vio : c.muted; ctx.fillRect(X(n) - 10, Y(I), 20, Y(0) - Y(I)); if (I > 0) txt(ctx, I.toFixed(3), X(n), Y(I) - 4, { color: c.ink, size: 9.5, align: "center", mono: true }); }
  });
  function upd() {
    const d = 1000 / S.N, list = [1, 2, 3].map(n => { const s = n * S.lam * 1e-3 / d; return `±${n}: ${(Math.asin(Math.min(1, s)) * DEG).toFixed(2)}°`; });
    $("r2").textContent = `d = 1/${S.N} mm = ${d.toFixed(1)} µm, λ = ${S.lam} nm → ${list.join(" · ")}\n${tr("±2차는 50% Ronchi에서 0", "±2 vanish for a 50% Ronchi")} · SPDC ${tr("원뿔", "cone")} 2.79°: ` + (Math.abs(Math.asin(3 * S.lam * 1e-3 / d) * DEG - 2.786) < 0.05 ? tr("±3차가 딱 맞는다", "the ±3rd orders match") : tr("±3차가 맞지 않는다", "the ±3rd orders do not match"));
    paint(f);
  }
  bindRange("i2N", "o2N", v => v + " /mm", v => { S.N = v; upd(); });
  bindSeg("g2", v => { S.lam = +v; upd(); });
  S.N = +$("i2N").value; upd();
})();

/* ───────────── 4절: 두 beam의 near field와 far field / §4 near field and far field of two beams ───────────── */
(function () {
  const S = { tx: 1, ty: 0, ox: 0, drift: false, ph: 0 }, LAM = 0.405e-3; // mm
  const off = document.createElement("canvas"), NX = 160, NY = 120; off.width = NX; off.height = NY;
  const octx = off.getContext("2d"), img = octx.createImageData(NX, NY);
  function render() {
    const W = 6, Hh = 4.5, wb = 1.0;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const x = (i / (NX - 1) - 0.5) * W, y = (j / (NY - 1) - 0.5) * Hh;
      const a1 = Math.exp(-(x * x + y * y) / (wb * wb)), a2 = Math.exp(-((x - S.ox) ** 2 + y * y) / (wb * wb));
      const ph = 2 * Math.PI / LAM * (S.tx * 1e-3 * x + S.ty * 1e-3 * y) + S.ph;
      const I = (a1 * a1 + a2 * a2 + 2 * a1 * a2 * Math.cos(ph)) / 4, k = (j * NX + i) * 4;
      img.data[k] = Math.min(255, 40 + 330 * I); img.data[k + 1] = Math.min(255, 10 + 160 * I); img.data[k + 2] = Math.min(255, 70 + 600 * I); img.data[k + 3] = 255;
    }
    octx.putImageData(img, 0, 0);
  }
  const f = fig("cv4", w => (stacked(w, 240, 2, 20) ? 520 : 260), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 20, 240);
    render();
    { const p = P[0], bw = Math.min(p.w, (p.h - 30) * 4 / 3), bh = bw * 3 / 4, x = p.x + (p.w - bw) / 2, y = p.y + 22;
      ctx.imageSmoothingEnabled = true; ctx.drawImage(off, x, y, bw, bh);
      ctx.strokeStyle = "rgba(120,220,220,0.7)"; ctx.lineWidth = 1; [0.25, 0.5].forEach(r => { ctx.beginPath(); ctx.arc(x + bw / 2, y + bh / 2, r * bh, 0, 2 * Math.PI); ctx.stroke(); });
      txt(ctx, tr("near field (camera, 6 mm 폭)", "near field (camera, 6 mm wide)"), p.x + p.w / 2, p.y + 14, { color: c.ink, size: 11, align: "center", w: "600" }); }
    { const p = P[1], bw = Math.min(p.w, (p.h - 30) * 4 / 3), bh = bw * 3 / 4, x = p.x + (p.w - bw) / 2, y = p.y + 22, cx = x + bw / 2, cy = y + bh / 2, k = bw * 0.2;
      ctx.fillStyle = "#08061a"; ctx.fillRect(x, y, bw, bh);
      [[0, 0, "#9a7bff"], [S.tx, S.ty, "#ff8cf0"]].forEach(([tx, ty, col]) => { const gx = cx + tx * k, gy = cy - ty * k, g = ctx.createRadialGradient(gx, gy, 0, gx, gy, 14); g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(gx, gy, 14, 0, 2 * Math.PI); ctx.fill(); });
      ctx.strokeStyle = "rgba(120,220,220,0.7)"; ctx.beginPath(); ctx.moveTo(cx - bw / 2, cy); ctx.lineTo(cx + bw / 2, cy); ctx.moveTo(cx, y); ctx.lineTo(cx, y + bh); ctx.stroke();
      txt(ctx, tr("far field (lens 초점, 각도 → 위치)", "far field (lens focus, angle → position)"), p.x + p.w / 2, p.y + 14, { color: c.ink, size: 11, align: "center", w: "600" }); }
  });
  function upd() {
    const th = Math.hypot(S.tx, S.ty), L = th > 1e-6 ? LAM / (th * 1e-3) : Infinity, n = th > 1e-6 ? 2 / L : 0;
    $("r4").textContent = `${tr("두 beam 사이 각", "angle between the beams")} ${th.toFixed(2)} mrad → ${tr("fringe 간격", "fringe spacing")} Λ = λ/θ = ${isFinite(L) ? L.toFixed(2) + " mm" : "∞"} · ${tr("2 mm spot을 가로지르는 fringe", "fringes across a 2 mm spot")} ${n.toFixed(1)}` +
      `\n${tr("위치 어긋남", "offset")} ${S.ox.toFixed(2)} mm · ` + (n < 1 && Math.abs(S.ox) < 0.15 ? tr("zero fringe: 겹치고 나란하다", "zero fringe: overlapped and parallel") : n >= 1 ? tr("beam splitter 가까운 거울로 각도를 줄인다", "reduce the angle (mirrors close to the beam splitter)") : tr("beam splitter에서 먼 거울로 위치를 맞춘다", "match the positions (mirrors far from the beam splitter)"));
    paint(f);
  }
  const A = animate(f, dt => { S.ph += 2.2 * dt; }, () => S.drift);
  bindRange("i4tx", "o4tx", v => v.toFixed(2) + " mrad", v => { S.tx = v; upd(); });
  bindRange("i4ty", "o4ty", v => v.toFixed(2) + " mrad", v => { S.ty = v; upd(); });
  bindRange("i4ox", "o4ox", v => v.toFixed(2) + " mm", v => { S.ox = v; upd(); });
  $("b4drift").addEventListener("click", e => { S.drift = !S.drift; setPressed(e.currentTarget, S.drift); A.kick(); });
  S.tx = +$("i4tx").value; S.ty = +$("i4ty").value; S.ox = +$("i4ox").value; upd();
})();

/* ───────────── 5절: 경로 길이와 가시도 / §5 path length and visibility ───────────── */
(function () {
  const S = { src: "above", x: 0.2, zoom: "wide", dw: 0.03 };
  // 경로 차 = 2 × stage 이동 (거울이 beam을 되돌린다고 가정) / path difference = 2 × stage motion (mirror folds the beam back)
  const modesAbove = () => { const dl = 405 * 405 / (2 * 1.2e6), out = []; [-2, -1, 0, 1, 2].forEach((k, i) => out.push([405 + k * dl, [0.25, 0.6, 1, 0.7, 0.3][i]])); return out; };
  function vis(xmm) {
    const D = 2 * xmm * 1e6; // nm
    if (S.src === "above") { let re = 0, im = 0, t = 0; modesAbove().forEach(([l, I]) => { re += I * Math.cos(2 * Math.PI * D / l); im += I * Math.sin(2 * Math.PI * D / l); t += I; }); return Math.hypot(re, im) / t; }
    const lc = S.src === "below" ? 405 * 405 / 2.0 : 810 * 810 / 20; // nm
    if (S.src === "spdc") return Math.exp(-((D / lc) ** 2) * 2.77);
    /* threshold 아래: 같은 mode 빗 (2nL마다 되살아남) × 선 하나의 coherence e^(−πδλ|D|/λ²); δλ는 slider 값 (tools/ch08_theory_numbers.py 2번)
       below threshold: the same mode comb (revivals every 2nL) × one line's coherence e^(−πδλ|D|/λ²); δλ comes from the slider */
    let v = 0; for (let m = -3; m <= 3; m++) { const Dm = m * 2.4e6; v += Math.exp(-(((D - Dm) / lc) ** 2) * 2.77) * Math.exp(-Math.PI * S.dw * Math.abs(Dm) / (405 * 405)); }
    return Math.min(1, v);
  }
  const f = fig("cv5", w => (w >= 640 ? 300 : 320), (ctx, w, h, c) => {
    const half = S.zoom === "wide" ? 1.5 : 0.1, box = { l: 48, t: 22, w: w - 64, h: h - 120 };
    const { X, Y } = axes(ctx, c, box, [-half, half], [0, 1.08], { xt: niceTicks(-half, half, 6, v => (Math.abs(v) < 1e-9 ? "0" : v.toFixed(half < 1 ? 2 : 1))), yt: [0, 0.5, 1], xlabel: tr("stage 위치 x − x₀ (mm)", "stage position x − x₀ (mm)"), ylabel: S.src === "spdc" ? tr("HOM dip 깊이 (미리 보기)", "HOM dip depth (preview)") : tr("fringe 가시도", "fringe visibility") });
    const pts = []; for (let i = 0; i <= 1200; i++) { const x = -half + i / 1200 * 2 * half; pts.push([X(x), Y(vis(x))]); }
    clipBox(ctx, box); line(ctx, pts, S.src === "spdc" ? c.fa : c.vio, 1.8); ctx.restore();
    if (Math.abs(S.x) <= half) { line(ctx, [[X(S.x), box.t], [X(S.x), box.t + box.h]], c.ink, 1, [3, 3]); dot(ctx, X(S.x), Y(vis(S.x)), 5.5, c.miss, c.ink); }
    const sy = box.t + box.h + 42, sh = 40, sx = box.l, sw = box.w, V = vis(S.x);
    if (S.src === "spdc") txt(ctx, tr("한 photon fringe는 없다: coincidence를 본다 (9장)", "no single-photon fringes: watch the coincidences (chapter 9)"), sx + sw / 2, sy + sh / 2, { color: c.muted, size: 11, align: "center" });
    else for (let i = 0; i < sw; i += 2) { const u = (i / sw - 0.5) * 6, env = Math.exp(-u * u / 2), I = env * (1 + V * Math.cos(2 * Math.PI * u / 0.6)) / 2; ctx.fillStyle = `rgba(${Math.round(60 + 190 * I)},${Math.round(20 + 90 * I)},${Math.round(120 + 135 * I)},1)`; ctx.fillRect(sx + i, sy, 2, sh); }
    txt(ctx, tr("camera에서 본 fringe (지금 위치)", "fringes on the camera (current position)"), sx, sy - 6, { color: c.muted, size: 10.5 });
  });
  function upd() {
    const v = vis(S.x);
    $("r5").textContent = `x − x₀ = ${S.x >= 0 ? "+" : ""}${S.x.toFixed(3)} mm (${tr("경로 차", "path difference")} ${(2 * S.x).toFixed(3)} mm) · ${S.src === "spdc" ? tr("dip 깊이", "dip depth") : tr("가시도", "visibility")} ${v.toFixed(2)}\n` +
      (S.src === "above" ? tr("mode 간격 0.068 nm (nL = 1.2 mm) → 1.2 mm마다 되살아남", "mode spacing 0.068 nm (nL = 1.2 mm) → revival every 1.2 mm") : S.src === "below" ? tr(`폭 2 nm → peak 폭 l_c ≈ 82 µm (경로) = 41 µm (stage); line width ${S.dw.toFixed(3)} nm → ±1.2 mm 되살아남 ${Math.exp(-Math.PI * S.dw * 2.4e6 / (405 * 405)).toFixed(2)}, ±2.4 mm ${Math.exp(-2 * Math.PI * S.dw * 2.4e6 / (405 * 405)).toFixed(2)}`, `2 nm wide → peak width l_c ≈ 82 µm (path) = 41 µm (stage); line width ${S.dw.toFixed(3)} nm → revivals ${Math.exp(-Math.PI * S.dw * 2.4e6 / (405 * 405)).toFixed(2)} at ±1.2 mm, ${Math.exp(-2 * Math.PI * S.dw * 2.4e6 / (405 * 405)).toFixed(2)} at ±2.4 mm`) : tr("20 nm filter → l_c ≈ 33 µm (경로) ≈ 16 µm (stage)", "20 nm filter → l_c ≈ 33 µm (path) ≈ 16 µm (stage)"));
    paint(f);
  }
  bindSeg("g5", v => { S.src = v; upd(); });
  bindSeg("g5z", v => { S.zoom = v; upd(); });
  bindRange("i5x", "o5x", v => (v >= 0 ? "+" : "") + v.toFixed(3) + " mm", v => { S.x = v; upd(); });
  bindRange("i5w", "o5w", v => v.toFixed(3) + " nm", v => { S.dw = v; upd(); });
  S.x = +$("i5x").value; S.dw = +$("i5w").value; upd();
})();

/* ───────────── 10절: fiber coupling (2025) / §10 fiber coupling (2025) ───────────── */
(function () {
  const S = { view: "raw" }, D = { right: { amb: 4, in: 30, ambOut: 1.3, out: 6.8 }, left: { amb: 4, in: 48, ambOut: 0.6, out: 10.5 } };
  const f = fig("cv7", w => (w >= 640 ? 250 : 270), (ctx, w, h, c) => {
    const box = { l: 50, t: 24, w: w - 66, h: h - 64 }, sub = S.view === "sub";
    const { X, Y } = axes(ctx, c, box, [0, 2], [0, 56], { xt: [], yt: [0, 10, 20, 30, 40, 50].map(v => [v, v + ""]), ylabel: "µW" });
    ["right", "left"].forEach((k, i) => { const d = D[k], bars = sub ? [[tr("collimator 앞", "before coll."), d.in - d.amb, c.vio], [tr("fiber 뒤", "after fiber"), d.out - d.ambOut, c.ok]] : [[tr("주변 빛", "ambient"), d.amb, c.muted], [tr("collimator 앞", "before coll."), d.in, c.vio], [tr("fiber 뒤 주변", "amb. after fiber"), d.ambOut, c.line], [tr("fiber 뒤", "after fiber"), d.out, c.ok]];
      const bw = (X(1) - X(0)) * 0.8 / bars.length;
      bars.forEach(([nm, v, col], j) => { const x = X(i) + (X(1) - X(0)) * 0.1 + j * bw; ctx.fillStyle = col; ctx.fillRect(x + 2, Y(v), bw - 4, Y(0) - Y(v)); txt(ctx, v.toFixed(1), x + bw / 2, Y(v) - 4, { color: c.ink, size: 10, align: "center", mono: true }); txt(ctx, nm, x + bw / 2, Y(0) + 13, { color: c.muted, size: 9.5, align: "center" }); });
      txt(ctx, k === "right" ? tr("오른쪽 팔", "right arm") : tr("왼쪽 팔", "left arm"), X(i + 0.5), Y(0) + 30, { color: c.ink, size: 11.5, align: "center", w: "700" }); });
  });
  function upd() {
    const e = k => { const d = D[k]; return S.view === "sub" ? (d.out - d.ambOut) / (d.in - d.amb) : d.out / d.in; };
    $("r7").textContent = `${tr("coupling 효율", "coupling")}: ${tr("오른쪽", "right")} ${(e("right") * 100).toFixed(1)}%, ${tr("왼쪽", "left")} ${(e("left") * 100).toFixed(1)}% (${S.view === "sub" ? tr("주변 빛을 뺌", "ambient subtracted") : tr("측정값 그대로의 비", "plain ratio of the readings")})`;
    paint(f);
  }
  bindSeg("g7", v => { S.view = v; upd(); });
  upd();
})();

/* ───────────── 11절: data 분석 / §11 data analysis ───────────── */
(function () {
  const num = id => { const v = $(id).value.trim(); return v === "" ? NaN : parseFloat(v); };
  function upd() {
    const out = [];
    for (let i = 0; i < 2; i++) { const a = num("a_a" + i), b = num("a_b" + i), cc = num("a_c" + i), d = num("a_d" + i), e = (d - cc) / (b - a);
      $("a_e" + i).textContent = isFinite(e) ? (e * 100).toFixed(1) + "%" : "–"; if (isFinite(e)) out.push(`A${i + 1}. ${i ? tr("왼쪽", "left") : tr("오른쪽", "right")}: (${d} − ${cc})/(${b} − ${a}) = ${(e * 100).toFixed(1)}%`); }
    const N = num("b_N"), l = num("b_l"), n = num("b_n"), z = num("b_z");
    if ([N, l, n].every(isFinite)) { const s = n * l * 1e-6 * N; if (Math.abs(s) < 1) { const t = Math.asin(s); $("b_t").textContent = (t * DEG).toFixed(3) + "°"; $("b_s").textContent = isFinite(z) ? (2 * z * Math.tan(t) * 100).toFixed(1) + " cm" : "–"; out.push(`B. θ${n} = ${(t * DEG).toFixed(3)}° ${tr("(SPDC 원뿔 2.79°와 비교)", "(compare with the 2.79° SPDC cone)")}`); } else { $("b_t").textContent = "–"; $("b_s").textContent = "–"; } }
    const cl = num("c_l"), fr = num("c_f"), sw = num("c_w");
    if ([cl, fr, sw].every(isFinite) && sw > 0) { const th = fr * cl * 1e-6 / sw; $("c_a").textContent = (th * 1e3).toFixed(2) + " mrad"; out.push(`C. ${fr} ${tr("fringe / ", "fringes / ")}${sw} mm → θ = ${(th * 1e3).toFixed(2)} mrad = ${(th * DEG).toFixed(4)}°`); } else $("c_a").textContent = "–";
    const dl0 = num("d_l"), dw = num("d_dl"), st = num("d_st");
    if ([dl0, dw].every(isFinite) && dw > 0) { const lc = dl0 * dl0 / dw / 1000; $("d_lc").textContent = lc.toFixed(1) + " µm"; $("d_np").textContent = isFinite(st) && st > 0 ? (lc / (2 * st)).toFixed(0) : "–"; out.push(`D. l_c = λ²/Δλ = ${lc.toFixed(1)} µm · ${tr("stage 한 걸음 = 경로", "one stage step = path")} ${isFinite(st) ? (2 * st).toFixed(1) : "–"} µm`); } else { $("d_lc").textContent = "–"; $("d_np").textContent = "–"; }
    $("r11").textContent = out.join("\n");
  }
  document.querySelectorAll("#s11 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s11 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
