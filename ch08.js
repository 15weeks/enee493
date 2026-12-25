/* 8장 HOM - I 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 8 HOM - I figures (shared by both languages). Load after assets/qlfig.js
   색 하나에 뜻 하나 (장 전체): 보라 = 405 nm 빛 (pump, grating order, 정렬 beam arm 1), 분홍 = 정렬 beam arm 2, 빨강 = 810 nm SPDC photon (cone, pair, HOM dip),
   검정 = crystal·grating·거울·beam splitter·기준선, 회색 = 기준 길이·없는 영역, 파란 원 번호 = 글의 번호
   One meaning per colour (whole chapter): violet = 405 nm light (pump, grating orders, alignment beam arm 1), pink = alignment beam arm 2, red = 810 nm SPDC photons (cone, pair, HOM dip),
   black = crystal, grating, mirrors, beam splitter, reference lines, grey = reference lengths and empty regions, blue numbered circles = the numbers in the text */
"use strict";

/* ───────────── 공통 도구 / shared helpers ───────────── */
/* 파란 원 번호 (글의 번호와 같다, 13장 1절과 같은 모양) / blue numbered badge (same numbers as the text, as in chapter 13 §1) */
function badge(ctx, x, y, n, c) {
  dot(ctx, x, y, 8.5, c.sig);
  txt(ctx, String(n), x, y + 3.8, { color: "#fff", size: 10.5, w: "700", align: "center" });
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
  for (; size > 8; size -= 0.5) { ctx.font = (o.w || "400") + " " + size + "px " + (o.mono ? FM : FS); if (ctx.measureText(String(s).replace(/_/g, "")).width <= maxW) break; }
  ctx.restore(); txt(ctx, s, x, y, { ...o, size });
}
/* 글자 폭 (아래첨자 _ 는 빼고 계산한다) / text width (the subscript mark _ is not counted) */
function txtW(ctx, s, size = 11, w = "400") { ctx.save(); ctx.font = w + " " + size + "px " + FS; const v = ctx.measureText(String(s).replace(/_/g, "")).width; ctx.restore(); return v; }
/* 양 끝에 짧은 눈금이 있는 치수선 / a dimension line with short end ticks */
function dimLine(ctx, x0, y0, x1, y1, color, tick = 4) {
  line(ctx, [[x0, y0], [x1, y1]], color, 1.2);
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a) * tick, ny = Math.cos(a) * tick;
  line(ctx, [[x0 - nx, y0 - ny], [x0 + nx, y0 + ny]], color, 1.2); line(ctx, [[x1 - nx, y1 - ny], [x1 + nx, y1 + ny]], color, 1.2);
}
/* 거울 (검정 짧은 굵은 선, 각도 a 라디안) / mirror (short thick black line at angle a in radians) */
function mirror(ctx, x, y, a, len, c) { const dx = Math.cos(a) * len / 2, dy = Math.sin(a) * len / 2; line(ctx, [[x - dx, y - dy], [x + dx, y + dy]], c.ink, 3.2); }

/* BBO refractive index (Sellmeier 식) / BBO indices (Sellmeier equations) */
function bbo(lam) { const l2 = lam * lam; return [Math.sqrt(2.7359 + 0.01878 / (l2 - 0.01822) - 0.01354 * l2), Math.sqrt(2.3753 + 0.01224 / (l2 - 0.01667) - 0.01516 * l2)]; }
const neTheta = (no, ne, th) => 1 / Math.sqrt(Math.cos(th) ** 2 / (no * no) + Math.sin(th) ** 2 / (ne * ne));
const DEG = 180 / Math.PI, [NOP, NEP] = bbo(0.405), NOS = bbo(0.810)[0];
const TH0 = Math.asin(Math.sqrt((NOS ** -2 - NOP ** -2) / (NEP ** -2 - NOP ** -2)));
/* k_p / (2k_810) = n_e(θ, 405) / n_o(810) (1.4절의 식) / k_p / (2k_810) = n_e(θ, 405) / n_o(810) (equation (1.4)) */
const kRatio = d => neTheta(NOP, NEP, TH0 + d / DEG) / NOS;
/* Δθ(안, 도) → [α 안, α 밖] (도), cone이 없으면 null / Δθ (inside, deg) → [α inside, α outside] (deg), null when there is no cone */
function cone(d) { const c = kRatio(d); if (c > 1) return null; const a = Math.acos(c); return [a * DEG, Math.asin(Math.min(1, NOS * Math.sin(a))) * DEG]; }

/* ───────────── 1절: non-collinear cone / §1 the non-collinear cone ─────────────
   왼쪽 위 = crystal 안의 momentum 화살표 (badge 1–3), 왼쪽 아래 = crystal 밖의 cone과 pair (badge 4), 오른쪽 = Δθ에 따른 α_out (badge 5 = cone 없는 영역)
   top left = momentum arrows inside the crystal (badges 1–3), bottom left = the cone and the pair outside (badge 4), right = α_out versus Δθ (badge 5 = no-cone region) */
(function () {
  const S = { d: 0.2 }, EX = 10; // 각도 ×10으로 과장 (Δθ < 0의 길이 차는 ×400) / angles exaggerated ×10 (length excess for Δθ < 0 ×400)
  const f = fig("cv1", w => (stacked(w, 280, 2, 20) ? 720 : 360), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 20, 280), r = cone(S.d), kr = kRatio(S.d);
    { const p = P[0];
      fitTxt(ctx, tr("위 = crystal 안, 아래 = crystal 밖 (각도 ×10, 길이 차는 더 크게 과장)", "top = inside the crystal, bottom = outside (angles ×10, length differences exaggerated more)"), p.x + 4, p.y + 13, p.w - 8, { color: c.muted, size: 10.5 });
      /* momentum 삼각형: |k_s| = |k_i| = K로 고정, k_p 길이 = 2K cos(10 α_in) / momentum triangle: |k_s| = |k_i| = K fixed, k_p length = 2K cos(10 α_in) */
      const x0 = p.x + 24, y0 = p.y + 108, K = Math.max(60, Math.min(150, (p.w - 60) / 2)), A = r ? EX * r[0] / DEG : 0;
      const Lp = 2 * K * (r ? Math.cos(A) : Math.min(1.12, 1 + 400 * (kr - 1)));
      badge(ctx, p.x + 13, p.y + 34, 1, c);
      fitTxt(ctx, tr("phase matching: k_p = k_s + k_i (화살표가 닫혀야 한다)", "phase matching: k_p = k_s + k_i (the arrows must close)"), p.x + 26, p.y + 38, p.w - 30, { color: c.ink, size: 11.5, w: "600" });
      /* 회색 기준: 2k_810 (collinear일 때 pump 길이) / grey reference: 2k_810 (the pump length when collinear) */
      const yr = y0 + 12; line(ctx, [[x0, yr], [x0 + 2 * K, yr]], c.muted, 1.3, [4, 3]); line(ctx, [[x0 + 2 * K, yr - 5], [x0 + 2 * K, yr + 5]], c.muted, 1.3);
      txt(ctx, "2\u2009k_810", x0 + 2 * K, yr + 16, { color: c.muted, size: 11, align: "right", w: "600" });
      badge(ctx, x0 + 2 * K - txtW(ctx, "2 k810", 11, "600") - 14, yr + 12, 2, c);
      arrow(ctx, x0, y0, x0 + Lp, y0, c.vio, 3);
      txt(ctx, "k_p (405 nm)", x0, yr + 16, { color: c.vio, size: 11, w: "600" });
      if (r) {
        const ax = x0 + K * Math.cos(A), ay = y0 - K * Math.sin(A);
        arrow(ctx, x0, y0, ax, ay, c.fa, 2.2); arrow(ctx, ax, ay, x0 + Lp, y0, c.fa, 2.2);
        txt(ctx, "k_s (810)", (x0 + ax) / 2 - 6, (y0 + ay) / 2 - 8, { color: c.fa, size: 11, w: "600", align: "right" });
        txt(ctx, "k_i (810)", (ax + x0 + Lp) / 2 + 6, (ay + y0) / 2 - 8, { color: c.fa, size: 11, w: "600" });
        if (A > 0.02) { ctx.save(); ctx.strokeStyle = c.fa; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x0, y0, 38, -A, 0); ctx.stroke(); ctx.restore();
          txt(ctx, "α_in", x0 + 44, y0 - 4, { color: c.fa, size: 11, w: "600" }); badge(ctx, x0 + 82, y0 - 8, 3, c); }
        else txt(ctx, tr("collinear: 두 화살표가 pump 위에 눕는다", "collinear: both arrows lie on the pump"), x0 + K, y0 - 12, { color: c.fa, size: 11, align: "center" });
      } else {
        line(ctx, [[x0, y0 - 9], [x0 + 2 * K, y0 - 9]], c.fa, 2, [6, 4]);
        fitTxt(ctx, tr("k_p > 2\u2009k_810: 810 + 810 화살표 짝이 닿지 않는다", "k_p > 2\u2009k_810: no 810 + 810 pair of arrows reaches it"), x0, y0 - 18, p.w - 30, { color: c.fa, size: 11, w: "600" });
        badge(ctx, p.x + p.w - 12, y0 - 22, 5, c);
      }
      /* crystal 밖: cone과 pair / outside the crystal: the cone and the pair */
      const yc = p.y + 262, chh = 92, cx0 = p.x + 18, cw = Math.min(110, p.w * 0.28), cx1 = cx0 + cw, xg = cx0 + cw * 0.45;
      ctx.save(); ctx.fillStyle = c.wash; ctx.fillRect(cx0, yc - chh / 2, cw, chh); ctx.restore();
      ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.3; ctx.strokeRect(cx0, yc - chh / 2, cw, chh); ctx.restore();
      txt(ctx, "BBO", cx0 + 4, yc - chh / 2 - 6, { color: c.ink, size: 11, w: "600" });
      line(ctx, [[p.x + 2, yc], [p.x + p.w - 4, yc]], c.vio, 2.4);
      txt(ctx, "pump", p.x + p.w - 6, yc + 16, { color: c.vio, size: 10.5, align: "right" });
      if (r && r[0] > 1e-3) {
        const Ai = EX * r[0] / DEG, Ao = EX * r[1] / DEG, yo = (cx1 - xg) * Math.tan(Ai);
        const room = 84 - yo, Lo = Math.min(p.x + p.w * 0.78 - cx1, room / Math.tan(Ao)), xe = cx1 + Lo, ye = yo + Lo * Math.tan(Ao);
        [-1, 1].forEach(s => line(ctx, [[xg, yc], [cx1, yc + s * yo], [xe, yc + s * ye]], c.fa, 2));
        /* 각 표시: 안은 pump에서, 밖은 출구 면의 normal (검은 점선)에서 측정한다 / angle marks: inside from the pump, outside from the exit-face normal (black dashed) */
        ctx.save(); ctx.strokeStyle = c.fa; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(xg, yc, 26, -Ai, 0); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx1, yc - yo, 30, -Ao, 0); ctx.stroke(); ctx.restore();
        line(ctx, [[cx1, yc - yo], [cx1 + 46, yc - yo]], c.ink, 1, [3, 3]);
        txt(ctx, "α_in", xg + 30, yc - 5, { color: c.fa, size: 11, w: "600" });
        txt(ctx, "α_out", cx1 + 34, yc - yo - 6, { color: c.fa, size: 11, w: "600" });
        ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = c.fa; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(xe, yc, Math.max(5, ye * 0.22), ye, 0, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
        dot(ctx, xe, yc - ye, 4.5, c.fa); dot(ctx, xe, yc + ye, 4.5, c.fa);
        const lx = xe + 10, lw = p.x + p.w - lx - 4;
        fitTxt(ctx, tr("photon → 위 거울", "photon → upper mirror"), lx, yc - ye + 4, lw, { color: c.fa, size: 10.5, w: "600" });
        fitTxt(ctx, tr("짝 → 아래 거울", "partner → lower mirror"), lx, yc + ye + 4, lw, { color: c.fa, size: 10.5, w: "600" });
        badge(ctx, cx1 + 8, yc + yo + 22, 4, c);
      } else if (r) {
        [-2, 2].forEach(s => line(ctx, [[xg, yc + s], [p.x + p.w * 0.78, yc + s]], c.fa, 1.6));
        txt(ctx, tr("pair가 pump 방향으로 (7장)", "pairs along the pump (chapter 7)"), cx1 + 8, yc - 10, { color: c.fa, size: 10.5 });
      } else {
        wrapTxt(ctx, tr("810 + 810 pair 없음. 다른 색 pair만 pump 방향 (7장 3절)", "no 810 + 810 pairs; only other colours along the pump (chapter 7 §3)"), cx1 + 10, yc - 22, p.x + p.w - cx1 - 16, 14, { color: c.fa, size: 10.5, w: "600" });
      }
    }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 26, w: p.w - 54, h: p.h - 66 };
      const { X, Y } = axes(ctx, c, box, [-0.2, 1], [0, 5], { xt: [-0.2, 0, 0.2, 0.4, 0.6, 0.8, 1].map(v => [v, (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1) + "°"]), yt: [0, 1, 2, 3, 4, 5].map(v => [v, v + "°"]), xlabel: tr("crystal 기울기 Δθ (안)", "crystal tilt Δθ (inside)"), ylabel: tr("cone half-angle α_out (밖)", "cone half-angle α_out (outside)") });
      /* Δθ < 0: cone이 없는 영역 / Δθ < 0: the region with no cone */
      ctx.save(); ctx.fillStyle = c.line; ctx.globalAlpha = 0.45; ctx.fillRect(X(-0.2), box.t, X(0) - X(-0.2), box.h); ctx.restore();
      badge(ctx, (X(-0.2) + X(0)) / 2, box.t + 16, 5, c);
      wrapTxt(ctx, tr("cone 없음", "no cone"), X(-0.2) + 4, box.t + 40, X(0) - X(-0.2) - 6, 13, { color: c.muted, size: 10.5 });
      const pts = []; for (let i = 0; i <= 240; i++) { const d = -0.2 + 1.2 * i / 240; const q = cone(d); if (q) pts.push([X(d), Y(q[1])]); }
      line(ctx, pts, c.fa, 2.2);
      line(ctx, [[box.l, Y(2.786)], [box.l + box.w, Y(2.786)]], c.ink, 1.1, [5, 4]);
      txt(ctx, tr("목표 2.8° (2절 grating)", "target 2.8° (§2 grating)"), box.l + box.w - 4, Y(2.786) - 6, { color: c.ink, size: 10.5, align: "right" });
      /* 29.2°로 자른 crystal의 수직 입사 (tools/ch08_theory_numbers.py 1번) / normal incidence for a crystal cut at 29.2° */
      const dc = 29.2 - TH0 * DEG, qc = cone(dc);
      if (qc) { dot(ctx, X(dc), Y(qc[1]), 5, c.bg, c.ink); txt(ctx, tr("29.2°로 자름 (수직 입사)", "cut at 29.2° (normal incidence)"), X(dc) + 9, Y(qc[1]) + 17, { color: c.ink, size: 10.5 }); }
      line(ctx, [[X(S.d), box.t + box.h], [X(S.d), r ? Y(r[1]) : box.t]], c.ink, 1, [3, 3]);
      if (r) dot(ctx, X(S.d), Y(r[1]), 6, c.fa, c.ink); }
  });
  function upd() {
    const r = cone(S.d), kr = kRatio(S.d), sg = v => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(3) + "°";
    $("r1").textContent = `Δθ = ${sg(S.d)} ${tr("(안)", "(inside)")} → k_p = 2\u2009k_810 × ${kr.toFixed(5)}` +
      (r ? ` → α_in = ${r[0].toFixed(3)}°, α_out = ${r[1].toFixed(3)}°` : tr(" > 2\u2009k_810: 810 + 810 pair 없음", " > 2\u2009k_810: no 810 + 810 pairs")) +
      `\n${tr("목표 2.8°", "target 2.8°")}: Δθ ≈ +0.363° · ${tr("29.2°로 자른 crystal (수직 입사)", "crystal cut at 29.2° (normal incidence)")}: Δθ = ${sg(29.2 - TH0 * DEG)}, α_out = ${cone(29.2 - TH0 * DEG)[1].toFixed(3)}°`;
    paint(f);
  }
  bindRange("i1d", "o1d", v => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(3) + "°", v => { S.d = v; upd(); });
  S.d = +$("i1d").value; upd();
})();

/* ───────────── 2절: Ronchi grating / §2 Ronchi grating ─────────────
   왼쪽 = pump → BBO → grating → order 부채, 빨간 점선 = SPDC cone, 끝의 거울; 오른쪽 (좁으면 아래) = order마다의 세기. badge 1–5 = 글의 번호.
   "grating 뺌"이면 부채가 사라지고 보이지 않는 810 nm pair가 같은 길로 같은 거울에 간다 (badge 5)
   left = pump → BBO → grating → fan of orders, red dashed = SPDC cone, mirrors at the ends; right (below when narrow) = intensity per order. Badges 1–5 = the text's numbers.
   With "grating out" the fan disappears and the invisible 810 nm pair takes the same paths to the same mirrors (badge 5) */
(function () {
  const S = { N: 40, lam: 405, out: false }, CONE = 2.786, SC = 5; // 각도 ×5로 과장 / angles exaggerated ×5
  const rel = n => (n === 0 ? 1 : (Math.sin(n * Math.PI / 2) / (n * Math.PI / 2)) ** 2);
  const wide = w => w >= 640;
  const f = fig("cv2", w => (wide(w) ? 320 : 500), (ctx, w, h, c) => {
    const W = wide(w), fh = W ? h : 330, fanR = W ? w - 220 : w - 10;
    const d = 1000 / S.N, gx = 74, gy = fh / 2 + 4, col = S.lam === 405 ? c.vio : c.fa;
    const aC = CONE / DEG * SC, R = Math.max(90, Math.min(fanR - gx - 64, (gy - 40) / Math.sin(aC)));
    txt(ctx, tr("빨간 점선 = SPDC cone ±2.8° (810 nm photon의 길)", "red dashed = SPDC cone ±2.8° (the 810 nm photon paths)"), 8, 16, { color: c.fa, size: 10.5 });
    txt(ctx, tr("각도 ×5로 과장", "angles exaggerated ×5"), 8, 30, { color: c.muted, size: 10 });
    /* pump와 BBO / pump and BBO */
    line(ctx, [[4, gy], [gx, gy]], c.vio, 3);
    ctx.save(); ctx.fillStyle = c.wash; ctx.fillRect(24, gy - 15, 22, 30); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.2; ctx.strokeRect(24, gy - 15, 22, 30); ctx.restore();
    txt(ctx, "BBO", 35, gy - 20, { color: c.ink, size: 10.5, align: "center", w: "600" });
    /* SPDC cone (빨간 점선)과 끝의 거울 / SPDC cone (red dashed) and the mirrors at its ends */
    [-1, 1].forEach(s => { const a = s * aC, ex = gx + R * Math.cos(a), ey = gy - R * Math.sin(a);
      line(ctx, [[gx, gy], [ex, ey]], c.fa, S.out ? 2.2 : 1.4, S.out ? null : [6, 4]);
      mirror(ctx, ex + 4, ey, a + Math.PI / 2 + s * 0.5, 22, c); });
    const mx = gx + R * Math.cos(aC), my = gy - R * Math.sin(aC);
    const ml = tr("거울 → collimator", "mirror → collimator");
    txt(ctx, ml, mx, my - 18, { color: c.ink, size: 10.5, align: "right", w: "600" });
    badge(ctx, mx - txtW(ctx, ml, 10.5, "600") - 14, my - 22, 5, c);
    if (S.out) {
      /* grating을 뺐다: pump는 곧장, pair는 같은 길로 / grating out: the pump goes straight, the pair takes the same paths */
      ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.strokeRect(gx - 3, gy - 44, 6, 88); ctx.restore();
      txt(ctx, tr("grating 뺌", "grating out"), gx, gy + 60, { color: c.muted, size: 10.5, align: "center" });
      line(ctx, [[gx, gy], [gx + R + 10, gy]], c.vio, 3);
      txt(ctx, tr("pump (곧장, 막는다)", "pump (straight on, blocked)"), gx + R * 0.55, gy + 16, { color: c.vio, size: 10.5, align: "center" });
      wrapTxt(ctx, tr("810 nm pair: 눈에 안 보이지만 같은 길로 같은 거울에 간다", "810 nm pair: invisible, but the same paths to the same mirrors"), gx + 40, 56, Math.min(R * 0.7, 330), 14, { color: c.fa, size: 10.5, w: "600" });
    } else {
      ctx.fillStyle = c.ink; ctx.fillRect(gx - 3, gy - 44, 6, 88);
      txt(ctx, "grating", gx, gy + 58, { color: c.ink, size: 10.5, align: "center" });
      /* order 부채 / the fan of orders */
      for (let n = -3; n <= 3; n++) { const s = n * S.lam * 1e-3 / d; if (Math.abs(s) >= 1) continue; const I = rel(n); if (I < 1e-6) continue;
        const a = Math.asin(s) * SC, Rn = Math.min(R, (gy - 20) / Math.max(1e-6, Math.abs(Math.sin(a))));
        ctx.save(); ctx.globalAlpha = 0.45 + 0.55 * Math.sqrt(I); line(ctx, [[gx, gy], [gx + Rn * Math.cos(a), gy - Rn * Math.sin(a)]], col, Math.abs(n) === 3 ? 3 : 1.2 + 3 * Math.sqrt(I)); ctx.restore();
        txt(ctx, (n > 0 ? "+" : "") + n, gx + (Rn + 22) * Math.cos(a), gy - (Rn + 22) * Math.sin(a) + 4, { color: c.ink, size: 10.5, align: "center", mono: true }); }
      badge(ctx, gx + 26, gy - 30, 2, c);
      /* ±3 order가 빨간 점선 위에 오는 곳 / where the ±3 order lies on the red dashed line */
      const a3 = Math.asin(Math.min(0.99, 3 * S.lam * 1e-3 / d)) * SC;
      badge(ctx, gx + R * 0.62 * Math.cos(a3) - 6, gy - R * 0.62 * Math.sin(a3) - 14, 3, c);
      /* grating 확대: 검은 줄과 투명한 줄, 주기 d, 투명한 폭 a = d/2 / zoom on the grating: black and clear lines, period d, clear width a = d/2 */
      const zx = 8, zy = fh - 40, pw = 26, zh = 22;
      line(ctx, [[gx, gy + 44], [zx + pw * 2, zy - 16]], c.muted, 1, [2, 3]);
      for (let k = 0; k < 4; k++) { ctx.fillStyle = c.ink; ctx.fillRect(zx + k * pw, zy, pw / 2, zh); }
      ctx.save(); ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.strokeRect(zx, zy, pw * 4, zh); ctx.restore();
      dimLine(ctx, zx + pw / 2, zy - 7, zx + pw * 1.5, zy - 7, c.ink, 3);
      txt(ctx, `d = ${d.toFixed(1)} µm`, zx + pw * 1.5 + 6, zy - 3, { color: c.ink, size: 10.5, w: "600" });
      txt(ctx, tr("a = d/2 투명", "a = d/2 clear"), zx + pw * 4 + 6, zy + zh - 3, { color: c.muted, size: 10 });
      badge(ctx, zx + pw * 4 + 14, zy - 8, 1, c);
    }
    /* order마다의 세기 / intensity per order */
    const bx = W ? { l: w - 180, t: 44, w: 162, h: h - 96 } : { l: 46, t: fh + 30, w: w - 66, h: h - fh - 76 };
    const { X, Y } = axes(ctx, c, bx, [-0.5, 4.5], [0, 1.1], { xt: [0, 1, 2, 3, 4].map(v => [v, "±" + v]), yt: [0, 0.5, 1], xlabel: tr("order m", "order m"), ylabel: "I_m / I_0" });
    if (S.out) txt(ctx, tr("grating 없음", "no grating"), bx.l + bx.w / 2, bx.t + bx.h / 2, { color: c.muted, size: 11, align: "center" });
    else {
      for (let n = 0; n <= 4; n++) { const I = rel(n); ctx.fillStyle = n === 3 ? col : c.muted; ctx.fillRect(X(n) - 9, Y(I), 18, Y(0) - Y(I)); txt(ctx, I < 1e-6 ? "0" : I.toFixed(3), X(n), Y(I) - 4, { color: c.ink, size: 9.5, align: "center", mono: true }); }
      badge(ctx, X(2), Y(0) - 32, 4, c);
    }
  });
  function upd() {
    const d = 1000 / S.N, list = [1, 3].map(n => { const s = n * S.lam * 1e-3 / d; return `±${n}: ${(Math.asin(Math.min(1, s)) * DEG).toFixed(2)}°`; });
    $("lab2N").style.display = S.out ? "none" : ""; $("g2").style.display = S.out ? "none" : "";
    $("r2").textContent = S.out ? tr("grating 뺌: pump는 곧장 지나가 막히고, 보이지 않는 810 nm pair가 ±2.79°의 같은 길로 같은 거울에 간다", "grating out: the pump goes straight on to a block, and the invisible 810 nm pair takes the same ±2.79° paths to the same mirrors")
      : `d = 1/${S.N} mm = ${d.toFixed(1)} µm, λ = ${S.lam} nm → ${list.join(" · ")} · ${tr("±2: 0 (a/d = ½)", "±2: 0 (a/d = ½)")}\nSPDC cone 2.79°: ` + (Math.abs(Math.asin(3 * S.lam * 1e-3 / d) * DEG - CONE) < 0.05 ? tr("±3 order가 딱 맞는다", "the ±3 orders match") : tr("±3 order가 맞지 않는다", "the ±3 orders do not match"));
    paint(f);
  }
  bindRange("i2N", "o2N", v => v + " /mm", v => { S.N = v; upd(); });
  bindSeg("g2", v => { S.lam = +v; upd(); });
  bindSeg("g2out", v => { S.out = v === "out"; upd(); });
  S.N = +$("i2N").value; upd();
})();

/* ───────────── 4절: 두 beam의 near field와 far field / §4 near field and far field of two beams ─────────────
   위 = 장치 (arm 1 보라, arm 2 분홍, arm 2의 거울 둘, beam splitter, NF camera, lens와 FF camera), 아래 = 두 camera 화면. badge 1–5 = 글의 번호
   top = the setup (arm 1 violet, arm 2 pink, the two arm-2 mirrors, beam splitter, NF camera, lens and FF camera), bottom = the two camera screens. Badges 1–5 = the text's numbers */
(function () {
  const S = { tx: 1, ty: 0, ox: 0, drift: false, ph: 0 }, LAM = 0.405e-3; // mm
  const PINK = "#d0509f", VIO_HI = "#a58bff", PINK_HI = "#ff8cf0", BAND = 198, F_MM = 200;
  const off = document.createElement("canvas"), NX = 160, NY = 120; off.width = NX; off.height = NY;
  const octx = off.getContext("2d"), img = octx.createImageData(NX, NY);
  function render() {
    const W = 6, Hh = 4.5, wb = 1.0;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const x = (i / (NX - 1) - 0.5) * W, y = (0.5 - j / (NY - 1)) * Hh; // y는 위로 (far field와 같게) / y points up (as in the far field)
      const a1 = Math.exp(-(x * x + y * y) / (wb * wb)), a2 = Math.exp(-((x - S.ox) ** 2 + y * y) / (wb * wb));
      const ph = 2 * Math.PI / LAM * (S.tx * 1e-3 * x + S.ty * 1e-3 * y) + S.ph;
      const I = (a1 * a1 + a2 * a2 + 2 * a1 * a2 * Math.cos(ph)) / 4, k = (j * NX + i) * 4;
      img.data[k] = Math.min(255, 40 + 330 * I); img.data[k + 1] = Math.min(255, 10 + 160 * I); img.data[k + 2] = Math.min(255, 70 + 600 * I); img.data[k + 3] = 255;
    }
    octx.putImageData(img, 0, 0);
  }
  /* 장치 띠 / the setup strip */
  function band(ctx, c, w) {
    const yA = 34, yc = 92, yL = 146, xMf = 18, xb = Math.max(118, 0.2 * w), xN = Math.max(xb + 76, 0.25 * w);
    const xF = Math.min(w - 60, Math.max(0.75 * w, xN + 190)), xLn = xF - Math.max(84, 0.16 * w);
    const lgx = Math.max(xMf + 70, w - 300);
    wrapTxt(ctx, tr("보라 = arm 1, 분홍 = arm 2 (둘 다 405 nm 정렬 빛, 2절의 ±3 order)", "violet = arm 1, pink = arm 2 (both 405 nm alignment light, the ±3 orders of §2)"), lgx, 13, w - lgx - 4, 12, { color: c.muted, size: 10.5 });
    line(ctx, [[xMf, 2], [xMf, yA], [xb, yA], [xb, yc]], PINK, 2.4);
    line(ctx, [[4, yc], [xb, yc]], c.vio, 2.4);
    line(ctx, [[xb - 1.5, yc], [xb - 1.5, yL + 1.5], [xF, yL + 1.5]], c.vio, 1.6); line(ctx, [[xb + 1.5, yc], [xb + 1.5, yL - 1.5], [xF, yL - 1.5]], PINK, 1.6);
    line(ctx, [[xb, yc - 1.5], [xN, yc - 1.5]], c.vio, 1.6); line(ctx, [[xb, yc + 1.5], [xN, yc + 1.5]], PINK, 1.6);
    mirror(ctx, xMf, yA, Math.PI / 4, 20, c); mirror(ctx, xb, yA, Math.PI / 4, 20, c); mirror(ctx, xb, yL, Math.PI / 4, 20, c);
    line(ctx, [[xb - 13, yc - 13], [xb + 13, yc + 13]], c.ink, 2);
    txt(ctx, "arm 2", xMf + 8, 14, { color: PINK, size: 11, w: "600" });
    txt(ctx, "arm 1", 8, yc - 8, { color: c.vio, size: 11, w: "600" });
    wrapTxt(ctx, tr("먼 거울 = 위치", "far mirror = position"), xMf + 8, yA + 18, xb - xMf - 26, 13, { color: c.ink, size: 10.5, w: "600" });
    const mn = tr("가까운 거울 = 각도", "near mirror = angle");
    txt(ctx, mn, xb + 16, yA + 4, { color: c.ink, size: 10.5, w: "600" }); badge(ctx, xb + 30 + txtW(ctx, mn, 10.5, "600"), yA, 5, c);
    txt(ctx, "beam splitter", xb - 18, yc + 24, { color: c.ink, size: 10.5, align: "right" }); badge(ctx, xb - 30 - txtW(ctx, "beam splitter", 10.5), yc + 20, 1, c);
    ctx.fillStyle = c.ink; ctx.fillRect(xN, yc - 13, 9, 26); ctx.fillRect(xF, yL - 13, 9, 26);
    badge(ctx, xN + 22, yc - 4, 2, c); fitTxt(ctx, tr("NF camera (BS 바로 뒤)", "NF camera (just after the BS)"), xN + 34, yc, w - xN - 38, { color: c.ink, size: 10.5, w: "600" });
    ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(xLn, yL, 4, 15, 0, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
    txt(ctx, tr("lens f = 200 mm", "lens f = 200 mm"), xLn, yL - 21, { color: c.ink, size: 10.5, align: "center" });
    const fl = tr("FF camera (focal plane)", "FF camera (focal plane)"), fr = Math.min(w - 4, xF + 70);
    txt(ctx, fl, fr, yL + 32, { color: c.ink, size: 10.5, w: "600", align: "right" }); badge(ctx, fr - txtW(ctx, fl, 10.5, "600") - 13, yL + 28, 3, c);
  }
  const f = fig("cv4", w => BAND + (w >= 640 ? 270 : 500), (ctx, w, h, c) => {
    band(ctx, c, w);
    line(ctx, [[0, BAND - 6], [w, BAND - 6]], c.line, 1);
    const P = panels(w, h - BAND, 2, 20, 310); P.forEach(p => { p.y += BAND; });
    render();
    { const p = P[0], bw = Math.min(p.w, (p.h - 30) * 4 / 3), bh = bw * 3 / 4, x = p.x + (p.w - bw) / 2, y = p.y + 22;
      const MX = mx => x + (mx / 6 + 0.5) * bw, MY = my => y + (0.5 - my / 4.5) * bh, pmm = bw / 6;
      ctx.imageSmoothingEnabled = true; ctx.drawImage(off, x, y, bw, bh);
      /* 두 beam의 spot (지름 2 mm = 1/e² 세기) / the two beams' spots (2 mm diameter = 1/e² intensity) */
      ctx.save(); ctx.setLineDash([4, 3]); ctx.lineWidth = 1.3;
      ctx.strokeStyle = VIO_HI; ctx.beginPath(); ctx.arc(MX(0), MY(0), pmm, 0, 2 * Math.PI); ctx.stroke();
      ctx.strokeStyle = PINK_HI; ctx.beginPath(); ctx.arc(MX(S.ox), MY(0), pmm, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
      txt(ctx, tr("점선 원 = spot 지름 2 mm", "dashed circles = 2 mm spots"), x + 6, y + bh - 8, { color: "#e8e0ff", size: 10 });
      badge(ctx, p.x + p.w / 2 - 98, p.y + 10, 2, c);
      fitTxt(ctx, tr("near field = 위치 (camera, 6 mm 폭)", "near field = position (camera, 6 mm wide)"), p.x + p.w / 2 - 86, p.y + 14, p.w / 2 + 80, { color: c.ink, size: 11, w: "600" });
      /* fringe 간격 Λ 치수선 / fringe-spacing Λ dimension line */
      const th = Math.hypot(S.tx, S.ty), Lm = th > 1e-6 ? LAM / (th * 1e-3) : Infinity;
      if (Lm <= 2.5) {
        const ux = S.tx / th, uy = S.ty / th, m0 = Math.ceil(S.ph / (2 * Math.PI) - 0.5), s0 = (m0 - S.ph / (2 * Math.PI)) * Lm, nx = uy * 1.5, ny = -ux * 1.5;
        const a0 = [MX(s0 * ux + nx), MY(s0 * uy + ny)], a1 = [MX((s0 + Lm) * ux + nx), MY((s0 + Lm) * uy + ny)];
        dimLine(ctx, a0[0], a0[1], a1[0], a1[1], "#ffffff", 4);
        const lx = Math.max(a0[0], a1[0]) + 8, ly = (a0[1] + a1[1]) / 2 + 4;
        txt(ctx, `Λ = ${Lm.toFixed(2)} mm`, lx, ly, { color: "#ffffff", size: 10.5, w: "600" }); badge(ctx, lx + txtW(ctx, `Λ = ${Lm.toFixed(2)} mm`, 10.5, "600") + 12, ly - 4, 4, c);
      } else { txt(ctx, tr("zero fringe: Λ가 spot보다 넓다", "zero fringe: Λ wider than the spot"), x + bw / 2, y + 16, { color: "#ffffff", size: 10.5, w: "600", align: "center" }); badge(ctx, x + 14, y + 12, 4, c); }
    }
    { const p = P[1], bw = Math.min(p.w, (p.h - 30) * 4 / 3), bh = bw * 3 / 4, x = p.x + (p.w - bw) / 2, y = p.y + 22, cx = x + bw / 2, cy = y + bh / 2, k = bw * 0.2;
      ctx.fillStyle = "#08061a"; ctx.fillRect(x, y, bw, bh);
      ctx.strokeStyle = "rgba(160,160,190,0.5)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - bw / 2, cy); ctx.lineTo(cx + bw / 2, cy); ctx.moveTo(cx, y); ctx.lineTo(cx, y + bh); ctx.stroke();
      [[0, 0, VIO_HI], [S.tx, S.ty, PINK_HI]].forEach(([tx, ty, cl]) => { const gx = cx + tx * k, gy = cy - ty * k, g = ctx.createRadialGradient(gx, gy, 0, gx, gy, 12); g.addColorStop(0, cl); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(gx, gy, 12, 0, 2 * Math.PI); ctx.fill(); });
      const th = Math.hypot(S.tx, S.ty);
      if (th > 0.12) { const ex = cx + S.tx * k, ey = cy - S.ty * k; dimLine(ctx, cx, cy + 18, ex, ey + 18, "#ffffff", 3);
        txt(ctx, `fθ = ${(F_MM * th).toFixed(0)} µm`, (cx + ex) / 2, Math.max(cy, ey) + 34, { color: "#ffffff", size: 10.5, align: "center", w: "600" }); }
      else txt(ctx, tr("점 둘이 겹친다: 나란하다", "the two spots overlap: parallel"), cx, y + bh - 10, { color: "#ffffff", size: 10.5, align: "center" });
      txt(ctx, tr("어긋남은 여기서 안 보인다", "an offset does not show here"), x + 6, y + 14, { color: "#c8c0e8", size: 10 });
      badge(ctx, p.x + p.w / 2 - 98, p.y + 10, 3, c);
      fitTxt(ctx, tr("far field = 방향 (lens focal plane)", "far field = direction (lens focal plane)"), p.x + p.w / 2 - 86, p.y + 14, p.w / 2 + 80, { color: c.ink, size: 11, w: "600" }); }
  });
  function upd() {
    const th = Math.hypot(S.tx, S.ty), L = th > 1e-6 ? LAM / (th * 1e-3) : Infinity, n = th > 1e-6 ? 2 / L : 0;
    $("r4").textContent = `θ = ${th.toFixed(2)} mrad → Λ = λ/θ = ${isFinite(L) ? L.toFixed(2) + " mm" : "∞"} · ${tr("2 mm spot 안의 fringe", "fringes across a 2 mm spot")} ${n.toFixed(1)} · FF: fθ = ${(F_MM * th).toFixed(0)} µm` +
      `\n${tr("어긋남", "offset")} ${S.ox.toFixed(2)} mm → ` + (n < 1 && Math.abs(S.ox) < 0.15 ? tr("zero fringe: 겹치고 나란하다", "zero fringe: overlapped and parallel") : n >= 1 ? tr("가까운 거울로 각도를 줄인다", "reduce the angle with the near mirror") : tr("먼 거울로 위치를 맞춘다", "match the positions with the far mirror"));
    paint(f);
  }
  const A = animate(f, dt => { S.ph += 2.2 * dt; }, () => S.drift);
  bindRange("i4tx", "o4tx", v => v.toFixed(2) + " mrad", v => { S.tx = v; upd(); });
  bindRange("i4ty", "o4ty", v => v.toFixed(2) + " mrad", v => { S.ty = v; upd(); });
  bindRange("i4ox", "o4ox", v => v.toFixed(2) + " mm", v => { S.ox = v; upd(); });
  $("b4drift").addEventListener("click", e => { S.drift = !S.drift; setPressed(e.currentTarget, S.drift); A.kick(); });
  S.tx = +$("i4tx").value; S.ty = +$("i4ty").value; S.ox = +$("i4ox").value; upd();
})();

/* ───────────── 5절: 경로 길이와 visibility / §5 path length and visibility ─────────────
   왼쪽 (좁으면 위) = spectrum (원인), 오른쪽 = stage 위치에 따른 visibility (결과). badge 1–4 = 글의 번호: 1 mode 간격 ↔ revival, 2 spectrum 폭 ↔ peak 폭,
   3 선 하나의 폭 δλ ↔ revival 높이, 4 SPDC 20 nm ↔ HOM dip 폭
   left (top when narrow) = spectrum (the cause), right = visibility versus stage position (the result). Badges 1–4 = the text's numbers: 1 mode spacing ↔ revivals,
   2 spectrum width ↔ peak width, 3 single-line width δλ ↔ revival height, 4 SPDC 20 nm ↔ HOM dip width */
(function () {
  const S = { src: "above", x: 0.2, zoom: "wide", dw: 0.03 };
  const DLM = 405 * 405 / (2 * 1.2e6), AMP = [0.25, 0.6, 1, 0.7, 0.3]; // mode 간격 (nm), mode 세기 / mode spacing (nm), mode strengths
  // 경로 차 = 2 × stage 이동 (거울이 beam을 되돌린다고 가정) / path difference = 2 × stage motion (mirror folds the beam back)
  function vis(xmm) {
    const D = 2 * xmm * 1e6; // nm
    if (S.src === "above") { let re = 0, im = 0, t = 0; AMP.forEach((I, i) => { const l = 405 + (i - 2) * DLM; re += I * Math.cos(2 * Math.PI * D / l); im += I * Math.sin(2 * Math.PI * D / l); t += I; }); return Math.hypot(re, im) / t; }
    const lc = S.src === "below" ? 405 * 405 / 2.0 : 810 * 810 / 20; // nm
    if (S.src === "spdc") return Math.exp(-((D / (0.441 * lc)) ** 2) * 2.77); // HOM dip FWHM = 0.441 l_c (Gaussian spectrum, 9장 8절 / chapter 9 §8)
    /* threshold 아래: 같은 mode comb (2nL마다 revival) × 선 하나의 coherence e^(−πδλ|D|/λ²); δλ는 slider 값 (tools/ch08_theory_numbers.py 2번)
       below threshold: the same mode comb (revivals every 2nL) × one line's coherence e^(−πδλ|D|/λ²); δλ comes from the slider */
    let v = 0; for (let m = -3; m <= 3; m++) { const Dm = m * 2.4e6; v += Math.exp(-(((D - Dm) / lc) ** 2) * 2.77) * Math.exp(-Math.PI * S.dw * Math.abs(Dm) / (405 * 405)); }
    return Math.min(1, v);
  }
  /* 바탕을 깐 글 (곡선 위에서도 읽히게) / a label on a background (readable over the curve) */
  function lab(ctx, c, s, x, y, o) { const wd = txtW(ctx, s, o.size || 10.5, o.w || "600"), x0 = o.align === "right" ? x - wd : x;
    ctx.save(); ctx.fillStyle = c.bg; ctx.globalAlpha = 0.85; ctx.fillRect(x0 - 2, y - 11, wd + 4, 15); ctx.restore(); txt(ctx, s, x, y, { size: 10.5, w: "600", ...o }); return wd; }
  const f = fig("cv5", w => (w >= 640 ? 350 : 560), (ctx, w, h, c) => {
    const W = w >= 640, SP = W ? { x: 0, y: 0, w: Math.max(210, Math.round(w * 0.3)), h } : { x: 0, y: 0, w, h: 210 };
    const VP = W ? { x: SP.w + 18, y: 0, w: w - SP.w - 18, h } : { x: 0, y: 222, w, h: h - 222 };
    const spdc = S.src === "spdc", col = spdc ? c.fa : c.vio;
    /* ── spectrum (원인) / spectrum (the cause) ── */
    txt(ctx, tr("spectrum (원인)", "spectrum (the cause)"), SP.x + 4, SP.y + 14, { color: c.ink, size: 12, w: "700" });
    const tb = { l: SP.x + 14, t: SP.y + 30, w: SP.w - 28, h: Math.round((SP.h - 30) * 0.30) };
    const xr = spdc ? 30 : 3, Xt = v => tb.l + (v + xr) / (2 * xr) * tb.w, Yt = v => tb.t + tb.h - v * tb.h * 0.92;
    line(ctx, [[tb.l, tb.t + tb.h], [tb.l + tb.w, tb.t + tb.h]], c.muted, 1);
    [-xr, 0, xr].forEach(v => txt(ctx, (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v), Xt(v), tb.t + tb.h + 13, { color: c.muted, size: 10, align: "center", mono: true }));
    txt(ctx, spdc ? tr("λ − 810 nm (nm)", "λ − 810 nm (nm)") : tr("λ − 405 nm (nm)", "λ − 405 nm (nm)"), tb.l + tb.w, tb.t + tb.h + 26, { color: c.muted, size: 10, align: "right" });
    if (S.src === "above") {
      AMP.forEach((I, i) => line(ctx, [[Xt((i - 2) * DLM), Yt(0)], [Xt((i - 2) * DLM), Yt(I)]], col, 1.4));
      lab(ctx, c, tr("mode 5개 (폭 0.27 nm)", "5 modes (0.27 nm wide)"), Xt(0) + 8, Yt(0.8), { color: col });
    } else {
      const sig = spdc ? 20 : 2, g = v => Math.exp(-4 * Math.LN2 * v * v / (sig * sig));
      if (!spdc) for (let v = -xr; v <= xr; v += DLM) line(ctx, [[Xt(v), Yt(0)], [Xt(v), Yt(g(v))]], col, 0.7);
      const pts = []; for (let i = 0; i <= 200; i++) { const v = -xr + 2 * xr * i / 200; pts.push([Xt(v), Yt(g(v))]); }
      if (spdc) { ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.moveTo(Xt(-xr), Yt(0)); pts.forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineTo(Xt(xr), Yt(0)); ctx.fill(); ctx.restore(); }
      line(ctx, pts, col, 1.6);
      dimLine(ctx, Xt(-sig / 2), Yt(0.5), Xt(sig / 2), Yt(0.5), c.ink, 3);
      const s = spdc ? tr("filter 20 nm", "filter 20 nm") : "Δλ = 2 nm", lx = Xt(sig / 2) + 6;
      const wd = lab(ctx, c, s, lx, Yt(0.5) + 4, { color: c.ink }); badge(ctx, lx + wd + 12, Yt(0.5), spdc ? 4 : 2, c);
    }
    /* 확대 / zoom */
    const zb = { l: tb.l, t: tb.t + tb.h + 50, w: tb.w, h: SP.y + SP.h - (tb.t + tb.h + 50) - 30 }, zr = 0.17;
    const Xz = v => zb.l + (v + zr) / (2 * zr) * zb.w, Yz = v => zb.t + zb.h - v * zb.h * 0.68;
    txt(ctx, tr("확대: ±0.17 nm", "zoom: ±0.17 nm"), zb.l, zb.t - 6, { color: c.muted, size: 10.5 });
    if (!spdc) { line(ctx, [[zb.l, zb.t + zb.h], [zb.l + zb.w, zb.t + zb.h]], c.muted, 1);
      [-0.1, 0, 0.1].forEach(v => txt(ctx, (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v), Xz(v), zb.t + zb.h + 13, { color: c.muted, size: 10, align: "center", mono: true })); }
    if (S.src === "above") {
      AMP.forEach((I, i) => line(ctx, [[Xz((i - 2) * DLM), Yz(0)], [Xz((i - 2) * DLM), Yz(I)]], col, 2));
      const yd = Yz(1) - 8; dimLine(ctx, Xz(0), yd, Xz(DLM), yd, c.ink, 3);
      const s = "Δλ_mode = 0.068 nm", wd = txtW(ctx, s, 10.5, "600"), lx = Math.max(zb.l + 18, Math.min(zb.l + zb.w - wd, Xz(DLM / 2) - wd / 2));
      lab(ctx, c, s, lx, yd - 8, { color: c.ink }); badge(ctx, lx - 11, yd - 12, 1, c);
    } else if (S.src === "below") {
      /* 같은 comb의 Lorentzian 선 (폭 δλ), 가장 높은 곳 = 1로 / Lorentzian lines of the same comb (width δλ), tallest point scaled to 1 */
      const L0 = v => { let s = 0; for (let k = -3; k <= 3; k++) s += 1 / (1 + (2 * (v - k * DLM) / S.dw) ** 2); return s; }, Lmax = L0(0), L = v => L0(v) / Lmax;
      const pts = []; for (let i = 0; i <= 400; i++) { const v = -zr + 2 * zr * i / 400; pts.push([Xz(v), Yz(L(v))]); }
      ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.2; ctx.beginPath(); ctx.moveTo(Xz(-zr), Yz(0)); pts.forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineTo(Xz(zr), Yz(0)); ctx.fill(); ctx.restore();
      line(ctx, pts, col, 1.6);
      dimLine(ctx, Xz(-S.dw / 2), Yz(0.5), Xz(S.dw / 2), Yz(0.5), c.ink, 3);
      const s = `δλ = ${S.dw.toFixed(3)} nm`, wd = txtW(ctx, s, 10.5, "600"), lx = Xz(0) - wd / 2 + 6;
      lab(ctx, c, s, lx, Yz(1) - 8, { color: c.ink }); badge(ctx, lx - 11, Yz(1) - 12, 3, c);
      txt(ctx, tr("같은 comb, 간격 0.068 nm", "same comb, 0.068 nm apart"), zb.l + zb.w, zb.t - 6, { color: c.muted, size: 10, align: "right" });
    } else wrapTxt(ctx, tr("연속 spectrum: mode가 없다 → revival 없음", "continuous spectrum: no modes → no revivals"), zb.l + 4, zb.t + zb.h / 2, zb.w - 8, 14, { color: c.muted, size: 10.5 });
    /* ── visibility (결과) / visibility (the result) ── */
    const half = S.zoom === "wide" ? 2.6 : 0.1, box = { l: VP.x + 46, t: VP.y + 26, w: VP.w - 58, h: VP.h - 128 };
    txt(ctx, tr("결과", "result"), VP.x + VP.w - 4, VP.y + 14, { color: c.ink, size: 12, w: "700", align: "right" });
    const { X, Y } = axes(ctx, c, box, [-half, half], [0, 1.1], { xt: niceTicks(-half, half, 6, v => (Math.abs(v) < 1e-9 ? "0" : v.toFixed(half < 1 ? 2 : 1))), yt: [0, 0.5, 1], xlabel: tr("stage 위치 x − x₀ (mm)", "stage position x − x₀ (mm)"), ylabel: spdc ? tr("HOM dip 깊이 (미리 보기)", "HOM dip depth (preview)") : tr("fringe visibility V", "fringe visibility V") });
    const N = 2400, pts = []; for (let i = 0; i <= N; i++) { const x = -half + i / N * 2 * half; pts.push([X(x), Y(vis(x))]); }
    clipBox(ctx, box); line(ctx, pts, col, 1.8); ctx.restore();
    /* 곡선 위 badge / badges on the curve */
    if (S.src === "above" && half > 1.3) { const y1 = Y(vis(1.2)); badge(ctx, X(1.2), y1 - 14, 1, c); lab(ctx, c, tr("1.2 mm마다 revival", "a revival every 1.2 mm"), X(1.2) - 14, y1 - 10, { color: col, align: "right" }); }
    if (S.src === "below") { badge(ctx, X(0) - 14, Y(1) + 14, 2, c); lab(ctx, c, tr("peak 폭 41 µm (stage)", "peak 41 µm wide (stage)"), X(0) + 8, Y(0.97), { color: col });
      if (half > 1.3) { const y1 = Y(vis(1.2)); badge(ctx, X(1.2), y1 - 16, 3, c); lab(ctx, c, `V = ${vis(1.2).toFixed(2)}`, X(1.2) + 12, y1 - 12, { color: col }); } }
    if (spdc) { badge(ctx, X(0) - 14, Y(1) + 14, 4, c); lab(ctx, c, tr("dip FWHM 7.2 µm (stage)", "dip FWHM 7.2 µm (stage)"), X(0) + 8, Y(0.97), { color: col }); }
    if (Math.abs(S.x) <= half) { line(ctx, [[X(S.x), box.t], [X(S.x), box.t + box.h]], c.ink, 1, [3, 3]); dot(ctx, X(S.x), Y(vis(S.x)), 5.5, col, c.ink); }
    const sy = box.t + box.h + 50, sh = 34, sx = box.l, sw = box.w, V = vis(S.x);
    if (spdc) txt(ctx, tr("한 photon fringe는 없다: coincidence를 본다 (9장)", "no single-photon fringes: watch the coincidences (chapter 9)"), sx + sw / 2, sy + sh / 2, { color: c.muted, size: 11, align: "center" });
    else for (let i = 0; i < sw; i += 2) { const u = (i / sw - 0.5) * 6, env = Math.exp(-u * u / 2), I = env * (1 + V * Math.cos(2 * Math.PI * u / 0.6)) / 2; ctx.fillStyle = `rgba(${Math.round(60 + 190 * I)},${Math.round(20 + 90 * I)},${Math.round(120 + 135 * I)},1)`; ctx.fillRect(sx + i, sy, 2, sh); }
    txt(ctx, tr("camera에서 본 fringe (지금 위치)", "fringes on the camera (current position)"), sx, sy - 6, { color: c.muted, size: 10.5 });
  });
  function upd() {
    const v = vis(S.x), r1 = Math.exp(-Math.PI * S.dw * 2.4e6 / (405 * 405));
    $("i5w").closest("label").style.display = S.src === "below" ? "" : "none";
    $("r5").textContent = `x − x₀ = ${S.x >= 0 ? "+" : ""}${S.x.toFixed(3)} mm (${tr("경로 차", "path difference")} ${(2 * S.x).toFixed(3)} mm) · ${S.src === "spdc" ? tr("dip 깊이", "dip depth") : "V"} = ${v.toFixed(2)}\n` +
      (S.src === "above" ? tr("mode 간격 0.068 nm (nL = 1.2 mm) → stage 1.2 mm마다 똑같이 센 revival: 어느 것이 0인지 모른다", "mode spacing 0.068 nm (nL = 1.2 mm) → equally strong revivals every 1.2 mm of stage: which one is zero is unknown")
        : S.src === "below" ? tr(`폭 2 nm → peak 폭 l_c ≈ 82 µm (경로), 41 µm (stage) · δλ = ${S.dw.toFixed(3)} nm → revival V: ±1.2 mm ${r1.toFixed(2)}, ±2.4 mm ${(r1 * r1).toFixed(2)}`, `2 nm wide → peak width l_c ≈ 82 µm (path), 41 µm (stage) · δλ = ${S.dw.toFixed(3)} nm → revival V: ${r1.toFixed(2)} at ±1.2 mm, ${(r1 * r1).toFixed(2)} at ±2.4 mm`)
        : tr("20 nm filter → l_c ≈ 33 µm, dip FWHM ≈ 0.441 l_c ≈ 14.5 µm (경로), 7.2 µm (stage)", "20 nm filter → l_c ≈ 33 µm, dip FWHM ≈ 0.441 l_c ≈ 14.5 µm (path), 7.2 µm (stage)"));
    paint(f);
  }
  bindSeg("g5", v => { S.src = v; upd(); });
  bindSeg("g5z", v => { S.zoom = v; upd(); });
  bindRange("i5x", "o5x", v => (v >= 0 ? "+" : "") + v.toFixed(3) + " mm", v => { S.x = v; upd(); });
  bindRange("i5w", "o5w", v => v.toFixed(3) + " nm", v => { S.dw = v; upd(); });
  S.x = +$("i5x").value; S.dw = +$("i5w").value; upd();
})();
