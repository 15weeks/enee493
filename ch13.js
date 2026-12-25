/* 13장 NV Diamond 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 13 NV Diamond figures (shared by both languages). Load after assets/qlfig.js */
"use strict";
const D13 = CH13_DATA, GM = D13.G, rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI, fmt = (v, d = 1) => v.toFixed(d);
const SC = Object.fromEntries(D13.scans.map(s => [s.k, s]));
const DT = 2870;   /* 이론 절 그림의 교과서 D (MHz, E = 0); 실험 절 그림은 맞춘 D13.D, D13.E / textbook D for the theory figures; the lab figures use the fitted D13.D, D13.E */
const S2 = Math.SQRT2, r23 = Math.sqrt(2 / 3);
/* NV 네 축: NV1 = z = [111] / four NV axes: NV1 = z = [111] (same as tools/ch13_data.py) */
const NAX = [[0, 0, 1], [2 * S2 / 3, 0, -1 / 3], [-S2 / 3, r23, -1 / 3], [-S2 / 3, -r23, -1 / 3]];
/* NV1–4 색: 보라는 microwave 전용이라 NV4는 주황 / NV1–4 colours: violet is kept for microwaves, so NV4 is orange */
const NVCOL = c => [c.sig, c.fa, c.ok, c.miss];
/* 실대칭 3×3 eigenvalue (삼각 함수 방법) / eigenvalues of a real symmetric 3x3 (trigonometric method) */
function eig3(a) {
  const p1 = a[0][1] ** 2 + a[0][2] ** 2 + a[1][2] ** 2, q = (a[0][0] + a[1][1] + a[2][2]) / 3;
  if (p1 < 1e-12) return [a[0][0], a[1][1], a[2][2]].sort((x, y) => x - y);
  const p2 = (a[0][0] - q) ** 2 + (a[1][1] - q) ** 2 + (a[2][2] - q) ** 2 + 2 * p1, p = Math.sqrt(p2 / 6);
  const b = a.map((r, i) => r.map((v, j) => (v - (i === j ? q : 0)) / p));
  const det = b[0][0] * (b[1][1] * b[2][2] - b[1][2] * b[2][1]) - b[0][1] * (b[1][0] * b[2][2] - b[1][2] * b[2][0]) + b[0][2] * (b[1][0] * b[2][1] - b[1][1] * b[2][0]);
  const r = Math.max(-1, Math.min(1, det / 2)), ph = Math.acos(r) / 3;
  const e1 = q + 2 * p * Math.cos(ph), e3 = q + 2 * p * Math.cos(ph + 2 * Math.PI / 3);
  return [e3, 3 * q - e1 - e3, e1];
}
/* NV 하나: 축과 각 α인 B에서 두 전이 / one NV: the two transitions for B at angle α to its axis */
function nvPair(B, cosA, D = D13.D, E = D13.E) {
  const Bz = B * cosA, rr = GM * B * Math.sqrt(Math.max(0, 1 - cosA * cosA)) / S2;
  const ev = eig3([[D + GM * Bz, rr, E], [rr, 0, rr], [E, rr, D - GM * Bz]]);
  return [ev[1] - ev[0], ev[2] - ev[0]];
}
const bvec = (th, ph) => [Math.sin(rad(th)) * Math.cos(rad(ph)), Math.sin(rad(th)) * Math.sin(rad(ph)), Math.cos(rad(th))];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/* 네 방향의 선 [[f−, f+] × 4] / lines of the four orientations */
const nvLines = (B, th, ph, D, E) => { const b = bvec(th, ph); return NAX.map(n => nvPair(B, dot3(b, n), D, E)); };
const lor = (x, w) => 1 / (1 + (2 * x / w) ** 2);
const scanXY = s => ({ f: s.y.map((_, i) => s.f0 + i * s.df), y: s.y });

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
/* 파란 원 번호 (글의 번호와 같다, 1절 그림과 같은 모양) / blue numbered badge (same numbers as the text, same look as the §1 figure) */
function badge(ctx, x, y, n, c) { dot(ctx, x, y, 8.5, c.sig); txt(ctx, String(n), x, y + 3.8, { color: "#fff", size: 10.5, w: "700", align: "center" }); }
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
/* ───────────── 2절: orbital 배치 → NV level → 전이 한 바퀴 (Teaching msgs 1000, 1001, 2026-12-24) ─────────────
   왼쪽 = 전자 배치, 오른쪽 = 그 배치가 만드는 level. 5단계는 사다리 전체에서 점 하나가 빛의 길을 돈다
   §2: orbital configuration → NV levels → one optical cycle. Left = electron configuration, right = the levels it makes; step 5 runs a dot round the light cycle on the full ladder */
(function () {
  const S = { st: 1, prev: 1, u: 1, path: "0", t: 0, hold: 0 };
  const GREEN = "#3aa055";
  const ease = u => (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2);
  const lerp = (a, b, k) => a + (b - a) * k;
  const H = w => (w >= 640 ? 450 : 740);
  /* 사다리 판의 level 높이 (0..1, 눈금 아님) / level heights in the ladder panel (0..1, not to scale) */
  const YL = { E3: 0.12, A1: 0.38, E1: 0.62, A2: 0.88, MID: 0.62 };

  /* 막대 위에 서는 spin 화살 / spin arrow standing on a bar */
  function spin(ctx, x, y, up, len, color, wd) {
    const y0 = up ? y - 2 : y - len, y1 = up ? y - len : y - 2, hd = Math.max(3, len * 0.3), dir = up ? -1 : 1;
    line(ctx, [[x, y0], [x, y1 - dir * hd * 0.5]], color, wd);
    ctx.save(); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x - hd * 0.65, y1 - dir * hd); ctx.lineTo(x + hd * 0.65, y1 - dir * hd); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  /* 막대 하나의 전자: "", "↑", "↓", "↑↓" / electrons on one bar */
  function occ(ctx, cx, y, s, len, color, wd) {
    if (s === "↑↓") { spin(ctx, cx - len * 0.3, y, true, len, color, wd); spin(ctx, cx + len * 0.3, y, false, len, color, wd); }
    else if (s === "↑") spin(ctx, cx, y, true, len, color, wd);
    else if (s === "↓") spin(ctx, cx, y, false, len, color, wd);
  }
  /* e 한 쌍의 작은 그림 (왼쪽 막대 e_x, 오른쪽 e_y). 폭을 돌려준다 / mini picture of the e pair (left bar e_x, right e_y); returns its width */
  const miniW = sc => 39 * sc;
  function mini(ctx, x, y, sc, o, color) {
    const bw = 16 * sc, gap = 7 * sc, len = 13 * sc;
    [[o[0], x - gap / 2 - bw / 2], [o[1], x + gap / 2 + bw / 2]].forEach(([s, cx]) => {
      line(ctx, [[cx - bw / 2, y], [cx + bw / 2, y]], color, 1.6); occ(ctx, cx, y, s, len, color, 1.4);
    });
  }
  /* 작은 그림 묶음: [o1, 부호, o2] 또는 [o1]을 상자 안에 / a group of minis in a box: [o1, sign, o2] or [o1] */
  function group(ctx, x, y, sc, g, color, c) {
    const mw = miniW(sc), two = g.length === 3, w = two ? 2 * mw + 18 : mw, pad = 6;
    ctx.save(); ctx.strokeStyle = color; ctx.globalAlpha *= 0.5; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - pad, y - 22 * sc - 4, w + 2 * pad, 22 * sc + 12, 5) : ctx.rect(x - pad, y - 22 * sc - 4, w + 2 * pad, 22 * sc + 12); ctx.stroke(); ctx.restore();
    mini(ctx, x + mw / 2, y, sc, g[0], color);
    if (two) { txt(ctx, g[1], x + mw + 9, y - 4, { color: c.ink, size: 13, w: "700", align: "center" }); mini(ctx, x + mw + 18 + mw / 2, y, sc, g[2], color); }
    return w + 2 * pad;
  }
  /* 큰 orbital 사다리: a₁(1), a₁(2), e_x·e_y / large orbital ladder */
  function orbs(ctx, c, b, cf, o = {}) {
    const cx = b.x + b.w * 0.58, bw = Math.min(52, b.w * 0.3), len = Math.max(12, Math.min(20, b.h * 0.075));
    const y1 = b.y + b.h * 0.92, y2 = b.y + b.h * 0.64, ye = b.y + b.h * 0.3;
    const ebw = bw * 0.9, exX = cx - ebw / 2 - 5, eyX = cx + ebw / 2 + 5, ink = o.dim ? c.muted : c.ink, eC = o.eC || c.ink;
    line(ctx, [[cx - bw / 2, y1], [cx + bw / 2, y1]], ink, 2.2); occ(ctx, cx, y1, cf[0], len, ink, 1.8);
    line(ctx, [[cx - bw / 2, y2], [cx + bw / 2, y2]], ink, 2.2); occ(ctx, cx, y2, cf[1], len, ink, 1.8);
    [[exX, cf[2], "e_x"], [eyX, cf[3], "e_y"]].forEach(([x, s, nm]) => {
      line(ctx, [[x - ebw / 2, ye], [x + ebw / 2, ye]], eC, 2.6); occ(ctx, x, ye, s, len, eC, 1.8);
      txt(ctx, nm, x, ye + 15, { color: c.muted, size: 11, align: "center" });
    });
    txt(ctx, "a₁(1)", cx - bw / 2 - 6, y1 + 4, { color: c.muted, size: 11, align: "right" });
    txt(ctx, "a₁(2)", cx - bw / 2 - 6, y2 + 4, { color: c.muted, size: 11, align: "right" });
    if (o.axis) { arrow(ctx, b.x + 8, b.y + b.h, b.x + 8, b.y + b.h * 0.16, c.muted, 1.2); txt(ctx, "energy", b.x + 13, b.y + b.h * 0.16 + 6, { color: c.muted, size: 10.5 }); }
    return { cx, bw, y1, y2, ye, exX, eyX, ebw, len };
  }

  /* 왼쪽 판: 단계 1–4 / left panel: steps 1–4 */
  function drawLeft(ctx, c, L, st, side) {
    const top = L.y + 26, ph = L.h - 34;
    const TITLE = { 1: tr("1 · 출발 배치 (1절 그림)", "1 · Starting configuration (the §1 picture)"),
      2: tr("2 · e에 전자 2개를 넣는 6가지", "2 · Six ways to put 2 electrons into e"),
      3: tr("3 · Coulomb 반발이 6개를 3 + 2 + 1로 가른다 (모두 같은 배치 a₁² e²)", "3 · Coulomb repulsion splits the 6 into 3 + 2 + 1 (all the same configuration a₁² e²)"),
      4: tr("4 · 초록 photon: a₁(2)의 전자 하나가 e로", "4 · Green photon: one a₁(2) electron moves up to e") };
    fitTxt(ctx, TITLE[st], L.x + 6, L.y + 15, L.w - 10, { color: c.ink, size: 12.5, w: "700" });
    if (st === 1) {
      const g = orbs(ctx, c, { x: L.x, y: top, w: L.w * 0.5, h: ph }, ["↑↓", "↑↓", "", ""], { axis: true, eC: c.sig });
      dot(ctx, g.cx - 9, g.ye - g.len - 16, 4.5, c.sig); dot(ctx, g.cx + 9, g.ye - g.len - 16, 4.5, c.sig);
      txt(ctx, "?", g.cx + 22, g.ye - g.len - 11, { color: c.sig, size: 14, w: "700" });
      const bx = g.cx + g.bw / 2 + 8; line(ctx, [[bx, g.y2 - g.len - 2], [bx + 5, g.y2 - g.len - 2], [bx + 5, g.y1 + 2], [bx, g.y1 + 2]], c.muted, 1.2);
      const tx = L.x + L.w * 0.5 + 6, tw = L.w * 0.5 - 10;
      wrapTxt(ctx, tr("꽉 참 (↑↓): spin 합 0 → ³A₂·¹E·¹A₁이 갈리는 데는 관여하지 않는다. 그래도 모든 상태에 들어 있고, 4단계에서 빛이 a₁(2)의 전자 하나를 e로 올린다", "full (↑↓): spin sum 0 → no part in how ³A₂, ¹E, ¹A₁ split. Still part of every state; in step 4 light lifts one a₁(2) electron into e"), tx, (g.y1 + g.y2) / 2 - 18, tw, 15, { color: c.muted, size: 11.5 });
      wrapTxt(ctx, tr("남은 전자 2개 → e 한 쌍의 자리 4개 (e_x↑, e_x↓, e_y↑, e_y↓). 이 2개가 level을 정한다", "2 electrons left → 4 seats in the e pair (e_x↑, e_x↓, e_y↑, e_y↓). These 2 decide the levels"), tx, g.ye - g.len - 12, tw, 15, { color: c.sig, size: 11.5, w: "600" });
      return;
    }
    if (st === 4) {
      const bw = L.w * 0.42, bh = ph * 0.74;
      const g0 = orbs(ctx, c, { x: L.x, y: top, w: bw, h: bh }, ["↑↓", "↑↓", "↑", "↑"], { eC: c.sig, dim: true });
      const g1 = orbs(ctx, c, { x: L.x + L.w * 0.54, y: top, w: bw, h: bh }, ["↑↓", "↑", "↑↓", "↑"], { eC: c.sig });
      /* 빈 자리 (e_y의 ↓) / the empty seat (↓ in e_y) */
      ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = c.miss; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(g1.eyX + g1.len * 0.3, g1.ye - g1.len / 2, g1.len * 0.55, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
      txt(ctx, tr("빈 자리", "empty seat"), g1.eyX + g1.len * 0.3, g1.ye - g1.len * 1.1 - 8, { color: c.miss, size: 10.5, w: "600", align: "center" });
      /* 올라간 전자 / the electron that moved */
      ctx.save(); ctx.setLineDash([4, 3]); arrow(ctx, g1.cx + g1.len * 0.3 + 8, g1.y2 - 6, g1.exX + g1.len * 0.3 + 4, g1.ye + 6, GREEN, 1.8); ctx.restore();
      const ym = top + bh * 0.47; arrow(ctx, L.x + bw + 2, ym, L.x + L.w * 0.54 + 4, ym, GREEN, 3);
      fitTxt(ctx, tr("초록 photon", "green photon"), L.x + (bw + L.w * 0.54 + 6) / 2, ym - 8, L.w * 0.54 - bw - 6, { color: GREEN, size: 11, w: "700", align: "center" });
      wrapTxt(ctx, tr("전자 수 6개 그대로, 자리만 이동", "still 6 electrons, one moves seat"), L.x + bw + 6, ym + 16, L.w * 0.12 - 6, 13, { color: GREEN, size: 10, w: "600" });
      const yb = top + bh + 14;
      [[L.x, tr("출발 상태 ³A₂ = 이 사다리 전체", "start state ³A₂ = this whole ladder")], [L.x + L.w * 0.54, tr("도착 상태 ³E = 이 사다리 전체", "end state ³E = this whole ladder")]].forEach(([bx, lab]) => {
        ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = c.sig; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx + 2, top - 2, bw, bh + 6, 8) : ctx.rect(bx + 2, top - 2, bw, bh + 6); ctx.stroke(); ctx.restore();
        fitTxt(ctx, lab, bx + 8, top + 12, bw - 12, { color: c.sig, size: 11.5, w: "700" });
      });
      fitTxt(ctx, tr("배치 a₁² e²", "configuration a₁² e²"), L.x + bw * 0.58, yb, bw, { color: c.sig, size: 12, w: "700", align: "center" });
      wrapTxt(ctx, tr("2단계의 1번 ↑↑ = ³A₂의 m_s = +1. 늘 여기서 출발: ³A₂가 가장 낮고 ¹E, ¹A₁은 비어 있다", "pattern 1 of step 2 (↑↑) = ³A₂ with m_s = +1. Always the start: ³A₂ is lowest, ¹E and ¹A₁ are empty"), L.x + 4, yb + 18, L.w * 0.46, 14, { color: c.muted, size: 11 });
      fitTxt(ctx, tr("배치 a₁¹ e³", "configuration a₁¹ e³"), L.x + L.w * 0.54 + bw * 0.58, yb, bw, { color: c.sig, size: 12, w: "700", align: "center" });
      wrapTxt(ctx, tr("e의 ↑↑는 그대로, a₁(2)의 ↓가 e의 빈 ↓ 자리로. 남은 빈 자리가 e_x냐 e_y냐 → 2개 (E), spin 합 +1 그대로 → ³E", "the ↑↑ in e stay; the ↓ from a₁(2) takes the free ↓ seat in e. The remaining empty seat is in e_x or e_y → 2 (E); spin sum stays +1 → ³E"), L.x + L.w * 0.52, yb + 18, L.w * 0.48 - 4, 14, { color: c.muted, size: 11 });
      return;
    }
    /* 2, 3단계: 작은 사다리 (넓은 화면만) + 작은 그림들 / steps 2, 3: small ladder (wide screens only) + minis */
    let gx0 = L.x + 8, gw = L.w - 16;
    if (side) {
      const g = orbs(ctx, c, { x: L.x, y: top, w: L.w * 0.34, h: ph }, ["↑↓", "↑↓", "", ""], { axis: true, eC: c.sig });
      gx0 = L.x + L.w * 0.37; gw = L.w * 0.62;
      arrow(ctx, g.eyX + g.ebw / 2 + 4, g.ye - 6, gx0 - 2, st === 2 ? top + ph * 0.3 : top + ph * 0.42, c.sig, 1.3);
    }
    if (st === 2) {
      const sc = Math.min(1.3, gw / 3 / 56), list = [["↑", "↑"], ["↓", "↓"], ["↑", "↓"], ["↓", "↑"], ["↑↓", ""], ["", "↑↓"]];
      fitTxt(ctx, tr("왼쪽 막대 = e_x, 오른쪽 = e_y", "left bar = e_x, right bar = e_y"), gx0, top + 8, gw, { color: c.muted, size: 11 });
      list.forEach((o, i) => { const cx = gx0 + gw * (i % 3 + 0.5) / 3, cy = top + ph * (i < 3 ? 0.3 : 0.56); mini(ctx, cx, cy, sc, o, c.ink); txt(ctx, String(i + 1), cx, cy + 16, { color: c.muted, size: 10.5, align: "center" }); });
      wrapTxt(ctx, tr("자리 4개에서 2개 고르기 = (4 × 3) / 2 = 6. 전자끼리 밀지 않는다면 6개 모두 같은 에너지 → 오른쪽 회색 선 하나. a₁ 둘 (왼쪽 아래)은 6가지 모두에서 ↑↓ 그대로", "choose 2 of the 4 seats = (4 × 3) / 2 = 6. If the electrons did not repel, all 6 would have the same energy → one grey line on the right. Both a₁ (lower left) stay ↑↓ in all 6"), gx0, top + ph * 0.76, gw, 15, { color: c.ink, size: 11.5 });
      return;
    }
    /* 3단계: 에너지 순서로 세 줄 / step 3: three rows in energy order */
    const sc = Math.min(1.15, (gw - 70) / (4 * 39 + 60)), lx = gx0, bx0 = gx0 + 62;
    const ROWS = [
      { y: 0.2, name: "¹A₁", n: tr("1개", "1"), col: c.miss, gs: [[["↑↓", ""], "+", ["", "↑↓"]]], why: tr("두 전자가 같은 곳에 있을 확률이 가장 크다 → 맨 위", "the two electrons are most often at the same spot → top") },
      { y: 0.5, name: "¹E", n: tr("2개", "2"), col: c.miss, gs: [[["↑↓", ""], "−", ["", "↑↓"]], [["↑", "↓"], "−", ["↓", "↑"]]], why: tr("spin 반대 (singlet) → 같은 orbital에도 겹쳐 들어간다 → 반발 큼", "opposite spins (singlet) → may share an orbital → more repulsion") },
      { y: 0.8, name: "³A₂", n: tr("3개", "3"), col: c.sig, gs: [[["↑", "↑"]], [["↓", "↓"]], [["↑", "↓"], "+", ["↓", "↑"]]], why: tr("spin 나란함 (triplet) → Pauli: 같은 곳에 못 온다 → 반발 최소 → ground state", "parallel spins (triplet) → Pauli: never at the same spot → least repulsion → ground state") }];
    fitTxt(ctx, tr("상태마다 a₁(1), a₁(2)는 ↑↓ 그대로 (왼쪽 아래): 상자에는 e의 두 전자만", "in every state a₁(1) and a₁(2) stay ↑↓ (lower left): the boxes show only the two e electrons"), lx, top + ph * 0.99, gw, { color: c.muted, size: 10.5 });
    ROWS.forEach(r => {
      const y = top + ph * r.y;
      txt(ctx, r.name, lx, y - 2, { color: r.col, size: 15, w: "700" }); txt(ctx, r.n, lx + 30, y - 2, { color: r.col, size: 11.5, w: "600" });
      let x = bx0; r.gs.forEach(g => { x += group(ctx, x, y, sc, g, r.col, c) + 8; });
      fitTxt(ctx, r.why, lx, y + 24, gw, { color: c.muted, size: 10.5 });
    });
  }

  /* 오른쪽 판: 단계 1–4의 사다리 / right panel: the ladder of steps 1–4 */
  function drawLadder(ctx, c, P, st, k) {
    const Y = v => P.y + 26 + v * (P.h - 40), xt0 = P.x + P.w * 0.14, xt1 = P.x + P.w * 0.48, xs0 = P.x + P.w * 0.58, xs1 = P.x + P.w * 0.9;
    arrow(ctx, P.x + 5, Y(0.98), P.x + 5, Y(0.02), c.muted, 1.2);
    txt(ctx, tr("energy (눈금 아님)", "energy (not to scale)"), P.x + 11, P.y + 14, { color: c.muted, size: 10.5 });
    if (st === 1) { wrapTxt(ctx, tr("level은 왼쪽의 전자 배치에서 생긴다 → 2단계부터 하나씩", "the levels come from the electron configuration on the left → from step 2 on"), P.x + P.w * 0.12, Y(0.5), P.w * 0.82, 16, { color: c.muted, size: 12 }); return; }
    if (st === 2) {
      line(ctx, [[xt0, Y(YL.MID)], [xs1, Y(YL.MID)]], c.muted, 4);
      fitTxt(ctx, tr("e에 전자 2개: 6개 (반발 없을 때)", "2 electrons in e: 6 states (no repulsion)"), xt0, Y(YL.MID) - 9, xs1 - xt0, { color: c.ink, size: 12, w: "600" });
      return;
    }
    const k3 = st === 3 ? k : 1, yA2 = lerp(Y(YL.MID), Y(YL.A2), k3), yE1 = Y(YL.E1), yA1 = lerp(Y(YL.MID), Y(YL.A1), k3);
    line(ctx, [[xt0, yA2], [xt1, yA2]], c.sig, 4); line(ctx, [[xs0, yE1], [xs1, yE1]], c.miss, 4); line(ctx, [[xs0, yA1], [xs1, yA1]], c.miss, 4);
    txt(ctx, tr("³A₂ · 3개", "³A₂ · 3"), xt0, yA2 + 18, { color: c.sig, size: 13, w: "700" });
    txt(ctx, tr("¹E · 2개", "¹E · 2"), xs1, yE1 + 18, { color: c.miss, size: 13, w: "700", align: "right" });
    txt(ctx, tr("¹A₁ · 1개", "¹A₁ · 1"), xs1, yA1 - 8, { color: c.miss, size: 13, w: "700", align: "right" });
    if (k3 > 0.95) {
      const bx = P.x + P.w * 0.95; line(ctx, [[bx - 4, Y(YL.A1)], [bx, Y(YL.A1)], [bx, Y(YL.A2)], [bx - 4, Y(YL.A2)]], c.muted, 1.2);
      txt(ctx, tr("배치 a₁² e²", "config. a₁² e²"), bx - 2, Y(YL.A2) + 18, { color: c.muted, size: 10.5, align: "right" });
    }
    if (st >= 4) {
      ctx.save(); ctx.globalAlpha *= st === 4 ? k : 1;
      const yE3 = Y(YL.E3); line(ctx, [[xt0, yE3], [xt1, yE3]], c.sig, 4);
      txt(ctx, tr("³E · 6개 (배치 a₁¹ e³)", "³E · 6 (config. a₁¹ e³)"), xt0, yE3 - 8, { color: c.sig, size: 13, w: "700" });
      arrow(ctx, xt0 + 16, yA2 - 3, xt0 + 16, yE3 + 4, GREEN, 2.6); arrow(ctx, xt0 + 40, yE3 + 3, xt0 + 40, yA2 - 4, c.fa, 2.6);
      txt(ctx, tr("초록", "green"), xt0 + 12, (yA2 + yE3) / 2, { color: GREEN, size: 11, w: "700", align: "right" });
      txt(ctx, "637 nm", xt0 + 46, (yA2 + yE3) / 2, { color: c.fa, size: 11, w: "700", mono: true });
      ctx.restore();
    }
  }

  /* 5단계: 사다리 전체와 빛의 길 / step 5: the full ladder and the light paths */
  function geo5(P) {
    const Y = v => P.y + 40 + v * (P.h - 66), hw = Math.min(62, P.w * 0.085);
    const c1 = P.x + P.w * 0.22, cs = P.x + P.w * 0.5, c0 = P.x + P.w * 0.8, dG = Math.min(14, P.h * 0.03);
    return { Y, hw, c1, cs, c0, yE3: Y(YL.E3), yA1: Y(YL.A1), yE1: Y(YL.E1), yA0: Y(YL.A2), yA1g: Y(YL.A2) - dG };
  }
  /* 길: [x, y, 종류]. 종류 = 그 점까지 가는 구간 / path: [x, y, kind], kind = the leg that ends at that point */
  function route(G, p) {
    if (p === "0") return [[G.c0 - 14, G.yA0, ""], [G.c0 - 14, G.yE3, "green"], [G.c0 + 14, G.yE3, "hop"], [G.c0 + 14, G.yA0, "red"], [G.c0 - 14, G.yA0, "hop"]];
    return [[G.c1 - 14, G.yA1g, ""], [G.c1 - 14, G.yE3, "green"], [G.c1 + G.hw, G.yE3, "hop"], [G.cs - G.hw * 0.4, G.yA1, "isc"], [G.cs, G.yA1, "hop"], [G.cs, G.yE1, "ir"], [G.cs + G.hw * 0.4, G.yE1, "hop"], [G.c0 - G.hw * 0.5, G.yA0, "isc"], [G.c0 - 14, G.yA0, "hop"]];
  }
  const DUR = { green: 0.7, hop: 0.25, red: 0.7, isc: 1.3, ir: 0.6 };
  function drawFull(ctx, c, P) {
    const G = geo5(P), { Y, hw, c1, cs, c0 } = G;
    const bar = (x, y, col, wd = 4) => line(ctx, [[x - hw, y], [x + hw, y]], col, wd);
    fitTxt(ctx, tr("5 · 전이 한 바퀴: 점 = NV 하나가 밟는 길", "5 · One optical cycle: the dot = the path one NV takes"), P.x + 6, P.y + 15, P.w - 12, { color: c.ink, size: 12.5, w: "700" });
    bar(c1, G.yE3, c.sig); bar(c0, G.yE3, c.sig); bar(c1, G.yA1g, c.sig); bar(c0, G.yA0, c.sig); bar(cs, G.yA1, c.miss); bar(cs, G.yE1, c.miss);
    txt(ctx, "m_s = ±1", c1, G.yE3 - 12, { color: c.muted, size: 11.5, align: "center", w: "600" }); txt(ctx, "m_s = 0", c0, G.yE3 - 12, { color: c.muted, size: 11.5, align: "center", w: "600" });
    txt(ctx, "³E", c1 - hw - 6, G.yE3 + 5, { color: c.sig, size: 14, w: "700", align: "right" });
    txt(ctx, "³A₂", c1 - hw - 6, G.yA0 + 2, { color: c.sig, size: 14, w: "700", align: "right" });
    txt(ctx, "¹A₁", cs + hw + 6, G.yA1 + 5, { color: c.miss, size: 14, w: "700" }); txt(ctx, "¹E", cs + hw + 6, G.yE1 + 5, { color: c.miss, size: 14, w: "700" });
    fitTxt(ctx, tr("±1은 0보다 D = 2.87 GHz 위 (크게 그림)", "±1 sits D = 2.87 GHz above 0 (exaggerated)"), c1 - hw, G.yA0 + 20, P.w * 0.42, { color: c.muted, size: 10.5 });
    /* 빛 화살 / optical arrows */
    [c1, c0].forEach(x => { const ya = x === c1 ? G.yA1g : G.yA0; arrow(ctx, x - 14, ya - 3, x - 14, G.yE3 + 4, GREEN, 2); arrow(ctx, x + 14, G.yE3 + 3, x + 14, ya - 4, c.fa, 2); });
    txt(ctx, tr("초록", "green"), c1 - 20, (G.yA0 + G.yE3) / 2, { color: GREEN, size: 11, w: "700", align: "right" });
    txt(ctx, tr("빨강", "red"), c0 + 20, (G.yA0 + G.yE3) / 2 - 7, { color: c.fa, size: 11, w: "700" });
    txt(ctx, "637 nm", c0 + 20, (G.yA0 + G.yE3) / 2 + 8, { color: c.fa, size: 10.5, mono: true });
    /* ISC와 1042 nm / ISC and 1042 nm */
    line(ctx, [[c1 + hw, G.yE3 + 3], [cs - hw * 0.4, G.yA1 - 3]], c.ink, 2.2, [5, 4]);
    txt(ctx, tr("ISC (빛 없음)", "ISC (no light)"), (c1 + hw + cs) / 2 - 4, (G.yE3 + G.yA1) / 2 - 8, { color: c.ink, size: 11, w: "600", align: "center" });
    line(ctx, [[c0 - hw, G.yE3 + 3], [cs + hw * 0.4, G.yA1 - 3]], c.muted, 1, [3, 4]);
    txt(ctx, tr("거의 없음", "rare"), (c0 - hw + cs) / 2 + 6, (G.yE3 + G.yA1) / 2 - 6, { color: c.muted, size: 10.5, align: "center" });
    arrow(ctx, cs, G.yA1 + 3, cs, G.yE1 - 4, c.vio, 2);
    txt(ctx, "1042 nm", cs + 6, (G.yA1 + G.yE1) / 2 + 4, { color: c.vio, size: 10.5, mono: true });
    line(ctx, [[cs + hw * 0.4, G.yE1 + 3], [c0 - hw * 0.5, G.yA0 - 3]], c.ink, 2.2, [5, 4]);
    line(ctx, [[cs - hw * 0.4, G.yE1 + 3], [c1 + hw * 0.5, G.yA1g - 3]], c.muted, 1, [3, 4]);
    txt(ctx, tr("ISC: 0 쪽이 더 많다", "ISC: more go to 0"), (cs + c0) / 2 + 4, (G.yE1 + G.yA0) / 2 - 10, { color: c.ink, size: 10.5, align: "center" });
    /* 점과 지나온 길 / the dot and the path so far */
    const R = route(G, S.path), legs = R.slice(1), tot = legs.reduce((s, p) => s + DUR[p[2]], 0);
    let tt = S.t * tot, pos = [R[0][0], R[0][1]], red = 0, ir = 0;
    ctx.save(); ctx.globalAlpha *= 0.35;
    for (let i = 1; i < R.length && tt > 0; i++) {
      const d = DUR[R[i][2]], f = Math.min(1, tt / d), a = R[i - 1], b = R[i];
      pos = [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
      const colr = { green: GREEN, red: c.fa, isc: c.ink, ir: c.vio, hop: c.muted }[b[2]];
      line(ctx, [[a[0], a[1]], pos], colr, 7);
      if (b[2] === "red" && f > 0.3) red = 1; if (b[2] === "ir" && f > 0.3) ir = 1;
      tt -= d;
    }
    ctx.restore();
    const ph = S.path === "0" ? G.yA0 : G.yA1g;
    if (red) { const yy = (G.yE3 + ph) / 2 + 20; ctx.save(); ctx.strokeStyle = c.fa; ctx.lineWidth = 2; ctx.beginPath(); for (let s = 0; s <= 40; s++) ctx.lineTo(c0 + 32 + s * 1.2, yy + 30 + 4 * Math.sin(s / 2.5)); ctx.stroke(); ctx.restore(); txt(ctx, tr("빨간 photon (측정)", "red photon (detected)"), c0 + 30, (G.yE3 + ph) / 2 + 66, { color: c.fa, size: 10.5, w: "600" }); }
    if (ir) txt(ctx, tr("infrared: 측정 band 밖", "infrared: outside the detected band"), cs + 6, (G.yA1 + G.yE1) / 2 + 18, { color: c.vio, size: 10.5 });
    dot(ctx, pos[0], pos[1] - 6, 6.5, S.path === "0" ? c.sig : c.miss, c.bg);
    const res = S.path === "0" ? tr("한 바퀴에 빨간 photon 1개: 밝다, m_s = 0 그대로", "1 red photon per cycle: bright, stays m_s = 0")
      : tr("빨간 photon 0개: 어둡다 (readout), 끝은 m_s = 0 (초기화)", "0 red photons: dark (readout), ends in m_s = 0 (initialisation)");
    if (S.t >= 1 || REDUCED) fitTxt(ctx, res, P.x + 6, P.y + P.h - 6, P.w - 12, { color: S.path === "0" ? c.sig : c.miss, size: 12.5, w: "700" });
  }

  let raf = 0, raf5 = 0, vis = true, last5 = 0;
  const f = fig("cvSp", H, (ctx, w, h, c) => {
    const side = w >= 640, L = side ? { x: 0, y: 0, w: w * 0.56, h } : { x: 0, y: 0, w, h: 380 }, R = side ? { x: w * 0.56 + 14, y: 0, w: w * 0.44 - 14, h } : { x: 0, y: 392, w, h: h - 392 };
    const st = S.st, pv = S.prev, e = ease(S.u), full = { x: 0, y: 0, w, h };
    if (st === 5) {
      if (e < 1) { ctx.save(); ctx.globalAlpha = 1 - e; drawLeft(ctx, c, L, pv === 5 ? 4 : pv, side); drawLadder(ctx, c, R, pv === 5 ? 4 : pv, 1); ctx.restore(); }
      ctx.save(); ctx.globalAlpha = e; drawFull(ctx, c, full); ctx.restore();
      return;
    }
    if (pv === 5 && e < 1) { ctx.save(); ctx.globalAlpha = 1 - e; drawFull(ctx, c, full); ctx.restore(); }
    ctx.save(); ctx.globalAlpha = pv === st ? 1 : (pv === 5 ? e : Math.max(0.15, e)); drawLeft(ctx, c, L, st, side); ctx.restore();
    ctx.save(); if (pv === 5) ctx.globalAlpha = e; drawLadder(ctx, c, R, st, pv < st ? e : 1); ctx.restore();
  });
  const STEP = {
    1: tr("1단계 · 소문자 a₁, e_x, e_y = orbital (전자 하나가 들어갈 자리). 대문자 ³A₂, ¹E, ¹A₁, ³E = 상태 (전자 6개 전체가 어떻게 들어가 있나).\n· a₁(1), a₁(2)는 꽉 차서 (↑↓) spin 합이 0이다 → 상태가 갈리는 데는 관여하지 않지만, 모든 상태에 들어 있다.\n· 갈림을 정하는 것은 에너지가 같은 e 한 쌍 (e_x, e_y)에 들어갈 남은 전자 2개다.",
          "Step 1 · Lower case a₁, e_x, e_y = orbitals (a seat for one electron). Upper case ³A₂, ¹E, ¹A₁, ³E = states (how all 6 electrons sit in those seats).\n· a₁(1) and a₁(2) are full (↑↓), spin sum 0 → no part in how the states split, but part of every state.\n· What sets the split is the 2 remaining electrons in the e pair (e_x, e_y), which have the same energy."),
    2: tr("2단계 · 자리 4개 (e_x↑, e_x↓, e_y↑, e_y↓)에 전자 2개 → 6가지.\n· 전자끼리 밀지 않는다면 6개는 모두 같은 에너지다 (오른쪽 회색 선 하나).",
          "Step 2 · 2 electrons in 4 seats (e_x↑, e_x↓, e_y↑, e_y↓) → 6 ways.\n· If the electrons did not repel, all 6 would have the same energy (one grey line on the right)."),
    3: tr("3단계 · 전자끼리 미는 힘 (Coulomb)이 6개를 셋으로 가른다: 6 = 3 + 2 + 1.\n· ³A₂ (spin 나란함, triplet): 두 전자가 같은 곳에 올 수 없어 반발이 가장 작다 → ground state.\n· ¹E, ¹A₁ (spin 반대, singlet): 같은 orbital에도 겹쳐 들어가 반발이 크다 → 위. 같은 곳에 있을 확률이 가장 큰 ¹A₁이 맨 위.\n· 상자 속 + 와 − 는 두 배치를 섞는 방법이다.",
          "Step 3 · The repulsion between the electrons (Coulomb) splits the 6 into three: 6 = 3 + 2 + 1.\n· ³A₂ (parallel spins, triplet): the two electrons can never be at the same spot, so the repulsion is smallest → ground state.\n· ¹E, ¹A₁ (opposite spins, singlet): they may share an orbital, so the repulsion is larger → higher. ¹A₁, where they are most often at the same spot, is on top.\n· The + and − inside a box say how two configurations are mixed."),
    4: tr("4단계 · 출발은 늘 ³A₂다: 6개 중 가장 낮고, ¹E, ¹A₁은 상온 열 에너지 (0.026 eV)의 열 배 넘게 위라 비어 있다. 그림 왼쪽 = 2단계의 1번 ↑↑ (³A₂의 m_s = +1).\n· ³A₂, ¹E, ¹A₁은 같은 배치 a₁² e² (e에 2개)에서 나온 형제이고, ³E는 다른 배치 a₁¹ e³다.\n· 초록 photon이 a₁(2)의 전자 하나를 e로 올린다. 전자 수는 6개 그대로 (a₁ 3 + e 3): 에너지가 오르는 까닭은 전자가 늘어서가 아니라 하나가 낮은 a₁(2)에서 높은 e로 옮겨 가서다. 빛은 spin을 바꾸지 않는다 → ³A₂의 m_s = 0, −1도 같은 m_s의 ³E로 간다.\n· e에는 빈 자리가 하나 남는다: e_x냐 e_y냐 → orbital 상태 2개 (E). spin은 triplet 그대로 → ³E (2 × 3 = 6개).\n· 돌아올 때 빨간 빛을 낸다: zero-phonon line 637 nm = 1.946 eV.",
          "Step 4 · The start is always ³A₂: the lowest of the 6; ¹E and ¹A₁ lie more than ten times the room-temperature thermal energy (0.026 eV) above it and are empty. Left of the figure = pattern 1 of step 2, ↑↑ (³A₂ with m_s = +1).\n· ³A₂, ¹E and ¹A₁ are siblings from the same configuration a₁² e² (2 in e); ³E is a different configuration, a₁¹ e³.\n· A green photon lifts one a₁(2) electron into e. Still 6 electrons (a₁ 3 + e 3): the energy rises not because an electron is added but because one moves from the low a₁(2) to the higher e. Light does not change the spin → the m_s = 0 and −1 states of ³A₂ go to ³E with the same m_s.\n· e is left with one empty seat: in e_x or in e_y → 2 orbital states (E). The spin stays a triplet → ³E (2 × 3 = 6 states).\n· Coming back it gives off red light: zero-phonon line 637 nm = 1.946 eV.")
  };
  const STEP5 = {
    "0": tr("5단계 · m_s = 0에서 출발: 초록으로 ³E (m_s = 0)에 올라가고, 빨간 photon을 내며 ³A₂ (m_s = 0)로 돌아온다.\n· ¹A₁로 새는 일 (ISC)이 거의 없어 주기마다 빛난다: 밝은 길.",
            "Step 5 · Start in m_s = 0: green lifts it to ³E (m_s = 0); it returns to ³A₂ (m_s = 0) giving off a red photon.\n· It almost never leaks to ¹A₁ (ISC), so it shines every cycle: the bright path."),
    "1": tr("5단계 · m_s = ±1에서 출발: ³E (±1)로 올라간 뒤 상당 부분이 빨간 빛 없이 ¹A₁로 샌다 (ISC). spin–orbit coupling이 ±1과 ¹A₁을 이어 주기 때문이다. 점은 이 새는 경우를 보여 준다 (나머지는 빨간 빛을 내고 ±1로 돌아온다).\n· ¹A₁ → ¹E: 1042 nm (1.190 eV) infrared, 측정하는 빨간 band 밖.\n· ¹E → ³A₂: 다시 ISC, m_s = 0 쪽이 더 많다.\n· 그래서 ±1은 덜 빛나고 (readout), 한 바퀴 뒤 0이 된다 (초기화, 5절).",
            "Step 5 · Start in m_s = ±1: after the lift to ³E (±1) a good part leaks to ¹A₁ with no red light (ISC), because spin–orbit coupling links ±1 to ¹A₁. The dot shows this leak (the rest give off red light and return to ±1).\n· ¹A₁ → ¹E: 1042 nm (1.190 eV) infrared, outside the detected red band.\n· ¹E → ³A₂: ISC again, more of them land in m_s = 0.\n· So ±1 shines less (readout) and ends up in 0 after one cycle (initialisation, §5).")
  };
  function upd() { $("rSp").textContent = S.st === 5 ? STEP5[S.path] : STEP[S.st]; $("gSpPath").style.display = S.st === 5 ? "" : "none"; }
  /* 5단계의 점: 화면에 보이고 5단계일 때만 돈다 / the step-5 dot runs only on screen and in step 5 */
  function tick(t) {
    const dt = Math.min(0.05, Math.max(0, (t - last5) / 1000)); last5 = t;
    if (S.hold > 0) { S.hold -= dt; if (S.hold <= 0) S.t = 0; }
    else { const tot = route(geo5({ x: 0, y: 0, w: 1, h: 1 }), S.path).slice(1).reduce((s, p) => s + DUR[p[2]], 0); S.t = Math.min(1, S.t + dt / tot); if (S.t >= 1) S.hold = 1.4; }
    paint(f); raf5 = S.st === 5 && vis ? requestAnimationFrame(tick) : 0;
  }
  function start5() { if (REDUCED) { S.t = 1; paint(f); return; } if (!raf5 && S.st === 5 && vis) { last5 = performance.now(); raf5 = requestAnimationFrame(tick); } }
  if ("IntersectionObserver" in window) new IntersectionObserver(es => es.forEach(en => { vis = en.isIntersecting; start5(); })).observe(f.cv);
  function animTo(v) {
    cancelAnimationFrame(raf); S.prev = S.st; S.st = v; S.t = 0; S.hold = 0; upd();
    if (REDUCED) { S.u = 1; S.t = 1; paint(f); return; }
    S.u = 0; const t0 = performance.now();
    const loop = t => { S.u = Math.min(1, (t - t0) / 700); if (!raf5) paint(f); if (S.u < 1) raf = requestAnimationFrame(loop); else if (S.st === 5) start5(); };
    raf = requestAnimationFrame(loop);
  }
  bindSeg("gSpStep", v => animTo(+v));
  bindSeg("gSpPath", v => { S.path = v; S.t = 0; S.hold = 0; upd(); if (REDUCED) S.t = 1; paint(f); start5(); });
  upd();
})();

/* ───────────── 3절: spin level과 두 전이 (그림의 badge ①–⑤ = 글의 '식 읽기' 1–5) ─────────────
   왼쪽 = level (B = 0 기둥과 고른 B 기둥), 오른쪽 = 두 전이 frequency f₊, f₋를 B에 따라. 색: 파랑 m_s = 0, 빨강 +1, 주황 −1
   §3 spin levels and the two transitions (badges ①–⑤ = items 1–5 of 'Reading the equations').
   Left = levels (a B = 0 column and a column at the chosen B), right = the two transition frequencies f₊, f₋ versus B. Colours: blue m_s = 0, red +1, orange −1 */
(function () {
  const S = { a: 0, B: 1 };
  /* 3×3 정확한 level (MHz, 순서 m_s = +1, 0, −1, E = 0) / exact 3×3 levels */
  const lev = (B, a) => { const bz = GM * B * Math.cos(rad(a)), r = GM * B * Math.sin(rad(a)) / S2; return eig3([[DT + bz, r, 0], [r, 0, r], [0, r, DT - bz]]); };
  const f = fig("cv2", w => (w >= 640 ? 392 : 740), (ctx, w, h, c) => {
    const side = w >= 640, L = side ? { x: 0, y: 0, w: w * 0.44, h } : { x: 0, y: 0, w, h: 380 }, R = side ? { x: w * 0.44 + 22, y: 0, w: w * 0.56 - 22, h } : { x: 0, y: 392, w, h: h - 392 };
    const ev = lev(S.B, S.a), cosA = Math.cos(rad(S.a)), bz = GM * S.B * cosA;
    /* (가) level / (a) levels */
    fitTxt(ctx, tr("³A₂의 spin level (energy/h, MHz)", "spin levels of ³A₂ (energy/h, MHz)"), L.x + 4, L.y + 14, L.w - 8, { color: c.ink, size: 12.5, w: "700" });
    const yU0 = L.y + 50, yU1 = L.y + L.h - 112, yb = L.y + L.h - 64, sc = (yU1 - yU0) / 380;
    const Yu = e => yU0 + (3060 - e) * sc, Y0 = e => yb - e * sc;
    const xA = L.x + L.w * 0.38, xB = L.x + L.w * 0.7, hw = Math.min(38, L.w * 0.1);
    txt(ctx, "B = 0", xA, yU0 - 14, { color: c.muted, size: 11, align: "center", w: "600" });
    fitTxt(ctx, `B = ${fmt(S.B, 2)} mT, α = ${S.a}°`, xB - hw - 6, yU0 - 14, L.w - (xB - hw - 6) + L.x - 2, { color: c.muted, size: 11, w: "600" });
    /* 축 끊김 / axis break */
    const yBr = (yU1 + yb) / 2 - 4;
    [xA - hw, xB - hw].forEach(x0 => { ctx.save(); ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0 - 6, yBr + 3); ctx.lineTo(x0 + 6, yBr - 3); ctx.moveTo(x0 - 6, yBr + 9); ctx.lineTo(x0 + 6, yBr + 3); ctx.stroke(); ctx.restore(); });
    /* 기준 점선: D / reference dashes: D */
    line(ctx, [[xA - hw, Yu(DT)], [xB + hw + 8, Yu(DT)]], c.line, 1, [3, 3]);
    /* B = 0 기둥: m_s = 0 (파랑), ±1 함께 (빨강 + 주황) / B = 0 column */
    line(ctx, [[xA - hw, yb], [xA + hw, yb]], c.sig, 4);
    line(ctx, [[xA - hw, Yu(DT)], [xA, Yu(DT)]], c.fa, 4); line(ctx, [[xA, Yu(DT)], [xA + hw, Yu(DT)]], c.miss, 4);
    txt(ctx, "m_s = ±1", xA, Yu(DT) - 9, { color: c.ink, size: 11, align: "center" });
    txt(ctx, "m_s = 0", xA, yb + 16, { color: c.sig, size: 11, align: "center", w: "600" });
    /* ② D 괄호 / ② the D bracket */
    const bxk = xA - hw - 12; line(ctx, [[bxk + 4, Yu(DT)], [bxk, Yu(DT)], [bxk, yb], [bxk + 4, yb]], c.ink, 1.3);
    const yD = Math.min(yU1 - 30, Yu(DT) + 40);
    badge(ctx, L.x + 12, yD, 2, c);
    wrapTxt(ctx, "D = 2870 MHz (zero-field splitting)", L.x + 24, yD + 4, Math.max(40, bxk - L.x - 28), 13, { color: c.ink, size: 10.5, w: "600" });
    /* 고른 B 기둥 / column at the chosen B */
    const cols = [c.sig, c.miss, c.fa], names = ["m_s = 0", "m_s = −1", "m_s = +1"], ys = [Y0(ev[0]), Yu(ev[1]), Yu(ev[2])];
    if (Math.abs(ys[2] - ys[1]) < 14) { const m = (ys[1] + ys[2]) / 2; ys[1] = Math.max(ys[1], m + 7); ys[2] = Math.min(ys[2], m - 7); }
    line(ctx, [[xA + hw, yb], [xB - hw, Y0(ev[0])]], c.muted, 1, [2, 3]);
    line(ctx, [[xA + hw, Yu(DT)], [xB - hw, Yu(ev[1])]], c.muted, 1, [2, 3]); line(ctx, [[xA + hw, Yu(DT)], [xB - hw, Yu(ev[2])]], c.muted, 1, [2, 3]);
    [Y0(ev[0]), Yu(ev[1]), Yu(ev[2])].forEach((y, i) => line(ctx, [[xB - hw, y], [xB + hw, y]], cols[i], 4));
    const nm = i => (S.a <= 0.5 ? names[i] : i === 0 || S.a < 45 ? "≈ " + names[i] : i === 2 ? tr("+1, −1 섞임 (위)", "+1, −1 mixed (upper)") : tr("+1, −1 섞임 (아래)", "+1, −1 mixed (lower)"));
    [1, 2].forEach(i => txt(ctx, nm(i), xB + hw + 6, ys[i] + 4, { color: cols[i], size: 11, w: "600" }));
    txt(ctx, nm(0), xB + hw + 6, Y0(ev[0]) + 4, { color: cols[0], size: 11, w: "600" });
    /* ① m_s 이름 / ① m_s labels */
    badge(ctx, xA - hw + 8, yb + 34, 1, c); fitTxt(ctx, tr("level 이름 = m_s = S_z의 대각 (+1, 0, −1)", "level names = m_s = the diagonal of S_z (+1, 0, −1)"), xA - hw + 20, yb + 38, L.x + L.w - (xA - hw + 20), { color: c.muted, size: 10.5 });
    /* ③ ±γB∥ 화살 / ③ ±γB∥ arrows */
    const xg = xB - hw - 10;
    if (Math.abs(bz) > 2) { arrow(ctx, xg, Yu(DT), xg, Yu(DT + bz) + (bz > 0 ? 3 : -3), c.fa, 1.6); arrow(ctx, xg, Yu(DT), xg, Yu(DT - bz) + (bz > 0 ? -3 : 3), c.miss, 1.6); }
    const y3 = Yu(DT + Math.abs(bz)) - 14;
    badge(ctx, xA + hw + 14, y3 - 4, 3, c);
    txt(ctx, `±γB∥ = ±${fmt(Math.abs(bz), 1)} MHz`, xA + hw + 26, y3, { color: c.ink, size: 10.5, w: "600" });
    /* 전이 화살 f₋, f₊ / transition arrows */
    const xt = xB + hw - 10;
    arrow(ctx, xt - 10, Y0(ev[0]) - 3, xt - 10, Yu(ev[1]) + 4, c.miss, 1.8); arrow(ctx, xt, Y0(ev[0]) - 3, xt, Yu(ev[2]) + 4, c.fa, 1.8);
    txt(ctx, "f₋", xt - 14, yBr + 4, { color: c.miss, size: 11.5, w: "700", align: "right" }); txt(ctx, "f₊", xt + 4, yBr + 4, { color: c.fa, size: 11.5, w: "700" });
    /* ④ 가로 component / ④ the transverse part */
    const y4 = yD + 56;
    badge(ctx, L.x + 12, y4, 4, c);
    wrapTxt(ctx, S.a > 0.5 ? tr(`B⊥가 섞는다: 0은 ${fmt(-ev[0], 2)} MHz 내려가고 ±1은 올라간다`, `B⊥ mixes: 0 goes ${fmt(-ev[0], 2)} MHz down, ±1 go up`) : tr("α > 0으로 놓으면 B⊥가 level을 섞는다", "set α > 0: B⊥ mixes the levels"), L.x + 24, y4 + 4, Math.max(40, bxk - L.x - 28), 13, { color: S.a > 0.5 ? c.ink : c.muted, size: 10.5 });
    /* ⑤ E / ⑤ E */
    badge(ctx, xA - hw + 8, yb + 52, 5, c); fitTxt(ctx, tr("E = 0으로 둔 그림 (strain E는 B = 0의 ±1을 2E 나눈다)", "E = 0 here (strain E would split ±1 by 2E at B = 0)"), xA - hw + 20, yb + 56, L.x + L.w - (xA - hw + 20), { color: c.muted, size: 10.5 });
    /* (나) 전이 frequency / (b) transition frequencies */
    const box = { l: R.x + 50, t: R.y + 34, w: R.w - 60, h: R.h - 78 };
    fitTxt(ctx, tr("두 전이: f₊ = 0 ↔ +1, f₋ = 0 ↔ −1", "the two transitions: f₊ = 0 ↔ +1, f₋ = 0 ↔ −1"), R.x + 4, R.y + 14, R.w - 8, { color: c.ink, size: 12.5, w: "700" });
    const { X, Y } = axes(ctx, c, box, [0, 6], [2680, 3060], { xt: [0, 1, 2, 3, 4, 5, 6].map(v => [v, v + ""]), yt: [2700, 2800, 2870, 2900, 3000].map(v => [v, v + ""]), xlabel: tr("magnetic field B (mT)", "field B (mT)"), ylabel: "MHz" });
    const lo = [], hi = [], llo = [], lhi = [];
    for (let i = 0; i <= 240; i++) { const B = i / 40, [a, b] = nvPair(B, cosA, DT, 0); lo.push([X(B), Y(a)]); hi.push([X(B), Y(b)]); llo.push([X(B), Y(DT - GM * B * cosA)]); lhi.push([X(B), Y(DT + GM * B * cosA)]); }
    line(ctx, llo, c.muted, 1.3, [5, 4]); line(ctx, lhi, c.muted, 1.3, [5, 4]); line(ctx, lo, c.miss, 2.4); line(ctx, hi, c.fa, 2.4);
    const [fa_, fb_] = nvPair(6, cosA, DT, 0); let ya = Y(fa_), yb2 = Y(fb_); if (ya - yb2 < 14) { const m = (ya + yb2) / 2; ya = m + 7; yb2 = m - 7; }
    txt(ctx, "f₊", X(6) - 4, yb2 - 6, { color: c.fa, size: 12, w: "700", align: "right" }); txt(ctx, "f₋", X(6) - 4, ya + 14, { color: c.miss, size: 12, w: "700", align: "right" });
    dot(ctx, X(0), Y(DT), 4.5, c.ink); badge(ctx, X(0) + 14, Y(DT) - 16, 2, c);
    { const yy = Y(nvPair(2.4, cosA, DT, 0)[1]) + 20; badge(ctx, X(2.4), yy - 4, 3, c); txt(ctx, tr(`기울기 ±γ cos α = ±${fmt(GM * cosA, 1)} MHz/mT`, `slope ±γ cos α = ±${fmt(GM * cosA, 1)} MHz/mT`), X(2.4) + 12, yy, { color: c.ink, size: 10.5 }); }
    txt(ctx, tr("점선 = 선형 규칙 D ± γB cos α, 실선 = 3×3 정확", "dashed = linear rule D ± γB cos α, solid = exact 3×3"), box.l + 6, box.t + box.h - 8, { color: c.muted, size: 10.5 });
    if (S.a > 0.5) { const q = nvPair(3, cosA, DT, 0)[1]; badge(ctx, X(3), Y(q) - 20, 4, c); txt(ctx, tr("실선이 점선 위: 둘 다 오른다", "solid above dashed: both rise"), X(3) + 12, Y(q) - 16, { color: c.ink, size: 10.5 }); }
    const [a, b] = nvPair(S.B, cosA, DT, 0);
    line(ctx, [[X(S.B), box.t], [X(S.B), box.t + box.h]], c.muted, 1.2, [4, 3]); dot(ctx, X(S.B), Y(a), 5, c.miss, c.ink); dot(ctx, X(S.B), Y(b), 5, c.fa, c.ink);
  });
  function upd() { const [a, b] = nvPair(S.B, Math.cos(rad(S.a)), DT, 0);
    $("r2").textContent = `α = ${S.a}°, B = ${fmt(S.B, 2)} mT: f₋ = ${fmt(a, 1)}, f₊ = ${fmt(b, 1)} MHz, Δf = ${fmt(b - a, 1)} MHz` +
      `\n· ${tr("선형 규칙", "linear rule")} 2γB cos α = ${fmt(2 * GM * S.B * Math.cos(rad(S.a)), 1)} MHz · ${tr("가운데", "midpoint")} ${fmt((a + b) / 2, 1)} MHz (D = 2870, E = 0)` + so2(); paint(f); }
  /* 2차 estimate (3절 예제): 축 방향 component가 충분하면 D ± γB∥ + 3(γB⊥)²/2D, 완전히 가로면 D + (γB)²/D, D + 2(γB)²/D
     second-order estimate (§3 example): with enough axial field D ± γB∥ + 3(γB⊥)²/2D; fully across, D + (γB)²/D and D + 2(γB)²/D */
  function so2() { const bz = GM * S.B * Math.cos(rad(S.a)), bp = GM * S.B * Math.sin(rad(S.a)), x = bp * bp / 2870;
    if (S.a >= 89.5) return `\n· ${tr("2차 estimate", "2nd-order estimate")}: D + (γB)²/D = ${fmt(2870 + x, 1)}, D + 2(γB)²/D = ${fmt(2870 + 2 * x, 1)} MHz`;
    if (bz > 3 * x) return `\n· ${tr("2차 estimate", "2nd-order estimate")}: D ± γB∥ + 3(γB⊥)²/2D = ${fmt(2870 - bz + 1.5 * x, 1)} / ${fmt(2870 + bz + 1.5 * x, 1)} MHz`;
    return `\n· ${tr("2차 estimate는 여기서 맞지 않는다 (γB∥가 (γB⊥)²/D보다 충분히 크지 않음)", "2nd-order estimate not valid here (γB∥ not much larger than (γB⊥)²/D)")}`; }
  bindRange("i2a", "o2a", v => v + "°", v => { S.a = v; upd(); });
  bindRange("i2b", "o2b", v => v.toFixed(2) + " mT", v => { S.B = v; upd(); });
  S.a = +$("i2a").value; S.B = +$("i2b").value; upd();
})();

/* ───────────── 5절: optical pumping, 한 주기씩 / §5 optical pumping, cycle by cycle ───────────── */
(function () {
  const GREEN = "#3aa055";   /* 초록 빛 (2절과 같은 색) / green light (same colour as §2) */
  const ND = 24, NMAX = 16, TC = 1.7, R_MW = 0.5;   /* NV 점 수, 최대 주기, 한 주기 초, microwave 섞임 / dots, max cycles, seconds per cycle, microwave mixing */
  const S = { q: 0.3, p: 0.03, mw: false, n: 0, t: 0, busy: false, dots: [], rng: makeRng(5151), pop: [1 / 3, 1 / 3, 1 / 3], hist: [], last: null };
  /* toy model 한 주기 (tools/ch13_theory_numbers.py의 pump와 같다) / one toy-model cycle (same as pump in tools/ch13_theory_numbers.py) */
  function cycleModel(P, q, p, mw) {
    let [P0, Pm, Pp] = P;
    if (mw) { const x = R_MW * (P0 - Pm) / 2; P0 -= x; Pm += x; }
    const PL = P0 + (1 - q) * (Pm + Pp);
    return { P: [P0 * (1 - p) + q * (Pm + Pp), Pm * (1 - q) + p * P0 / 2, Pp * (1 - q) + p * P0 / 2], PL };
  }
  function steady(q, p, mw) { let P = [1 / 3, 1 / 3, 1 / 3], PL = 0; for (let i = 0; i < 600; i++) { const r = cycleModel(P, q, p, mw); P = r.P; PL = r.PL; } return { P, PL }; }
  function reset() {
    S.dots = Array.from({ length: ND }, (_, i) => ({ m: [0, -1, 1][i % 3], plan: null }));
    S.n = 0; S.t = 0; S.busy = false; S.pop = [1 / 3, 1 / 3, 1 / 3]; S.hist = [{ n: 0, P0: 1 / 3, P0s: 1 / 3, PL: NaN, PLs: NaN, mw: false }]; S.last = null; S.rng = makeRng(newSeed());
  }
  /* 주기의 계획: microwave 뒤집기, 빨간 길 또는 우회로, 끝 상태 / plan a cycle: microwave flip, red path or detour, final state */
  function plan() {
    const R = S.rng;
    S.dots.forEach(d => {
      let m1 = d.m, flip = false;
      if (S.mw && (m1 === 0 || m1 === -1) && R.u() < R_MW / 2) { m1 = m1 === 0 ? -1 : 0; flip = true; }
      let m2 = m1, red = true, isc = false;
      if (m1 === 0) { if (R.u() < S.p) m2 = R.u() < 0.5 ? -1 : 1; }
      else if (R.u() < S.q) { isc = true; red = false; m2 = 0; }
      d.plan = { m0: d.m, m1, m2, flip, red, isc };
    });
    S.cyc = { q: S.q, p: S.p, mw: S.mw };
  }
  function finish() {
    S.dots.forEach(d => { d.m = d.plan.m2; });
    const r = cycleModel(S.pop, S.cyc.q, S.cyc.p, S.cyc.mw); S.pop = r.P; S.n++;
    const nRed = S.dots.filter(d => d.plan.red).length, n0 = S.dots.filter(d => d.m === 0).length;
    S.last = { red: nRed, zero: n0 };
    S.hist.push({ n: S.n, P0: S.pop[0], P0s: n0 / ND, PL: r.PL, PLs: nRed / ND, mw: S.cyc.mw });
    S.dots.forEach(d => { d.plan = null; });
  }
  /* 시간 dt만큼 진행; 주기가 끝나면 true / advance by dt; true when a cycle ends */
  function advance(dt) {
    if (S.n >= NMAX) return false;
    if (!S.dots[0].plan) { plan(); S.t = 0; }
    S.t += REDUCED ? 1 : dt / TC;
    if (S.t >= 1) { finish(); S.t = 0; upd(false); return true; }
    return false;
  }
  const H = w => (w >= 640 ? 380 : 680);
  const f = fig("cvPu", H, (ctx, w, h, c) => {
    const side = w >= 640, A = side ? { x: 0, y: 0, w: w * 0.55, h } : { x: 0, y: 0, w, h: 360 }, B = side ? { x: w * 0.55 + 18, y: 0, w: w * 0.45 - 18, h } : { x: 0, y: 374, w, h: h - 374 };
    /* (가) level 그림과 점 / (a) level diagram and dots */
    const tx0 = A.x + 64, tx1 = A.x + A.w * 0.6, sx0 = A.x + A.w * 0.72, sx1 = A.x + A.w - 12, xd1 = tx1 - 46;
    const yE1 = A.y + 40, yE0 = yE1 + 16, yA = A.y + A.h * 0.38, yS = A.y + A.h * 0.56, yG1 = A.y + A.h - 84, yG0 = yG1 + 22;
    const gy = m => (m === 0 ? yG0 : yG1), ey = m => (m === 0 ? yE0 : yE1);
    [[yE1, "±1"], [yE0, "0"], [yG1, "±1"], [yG0, "0"]].forEach(([y, s]) => { line(ctx, [[tx0, y], [tx1, y]], c.ink, 2); txt(ctx, s, tx0 - 6, y + 4, { color: c.muted, size: 10.5, mono: true, align: "right" }); });
    line(ctx, [[sx0, yA], [sx1, yA]], c.ink, 2); line(ctx, [[sx0, yS], [sx1, yS]], c.ink, 2);
    txt(ctx, tr("³E (excited)", "³E (excited)"), tx0, yE1 - 8, { color: c.ink, size: 12.5, w: "700" }); txt(ctx, tr("³A₂ (ground)", "³A₂ (ground)"), tx0, yG0 + 16, { color: c.ink, size: 12.5, w: "700" });
    txt(ctx, "¹A₁", sx1, yA - 6, { color: c.ink, size: 12.5, w: "700", align: "right" }); txt(ctx, "¹E", sx1, yS + 16, { color: c.ink, size: 12.5, w: "700", align: "right" });
    txt(ctx, "m_s", A.x + 4, A.y + 14, { color: c.muted, size: 10.5, mono: true });
    ctx.save(); ctx.setLineDash([3, 3]); line(ctx, [[(sx0 + sx1) / 2, yA + 3], [(sx0 + sx1) / 2, yS - 3]], c.muted, 1.4); ctx.restore();
    txt(ctx, "1042 nm", (sx0 + sx1) / 2 - 4, (yA + yS) / 2 + 4, { color: c.muted, size: 10, mono: true, align: "right" });
    /* 고정된 길 (badge ① ③ ④ ⑥ = 글의 1, 3, 4, 6) / fixed paths (badges ① ③ ④ ⑥ = items 1, 3, 4, 6 of the text) */
    const xg = tx1 - 30, xr = tx1 - 16;
    ctx.save(); ctx.globalAlpha = 0.7; arrow(ctx, xg, yG0 - 2, xg, yE0 + 4, GREEN, 2); arrow(ctx, xr, yE0 + 2, xr, yG0 - 4, c.fa, 2); ctx.restore();
    badge(ctx, xg - 16, (yE0 + yG1) / 2 - 10, 1, c);
    txt(ctx, tr("빛: m_s 그대로", "light keeps m_s"), xg - 26, (yE0 + yG1) / 2 + 12, { color: c.ink, size: 10.5, align: "right" });
    line(ctx, [[tx1 + 2, yE1], [sx0 - 2, yA - 2]], c.muted, 1.6, [5, 4]); arrow(ctx, sx0 - 12, yA - 2 - (yA - yE1) * 10 / (sx0 - tx1), sx0 - 2, yA - 2, c.muted, 1.6);
    const m3x = (tx1 + sx0) / 2, m3y = (yE1 + yA) / 2;
    badge(ctx, m3x + 10, m3y - 14, 3, c); txt(ctx, `q = ${S.q.toFixed(2)} (ISC)`, m3x + 22, m3y - 10, { color: c.ink, size: 10.5 });
    line(ctx, [[sx0 - 2, yS + 2], [tx1 + 4, yG0 - 2]], c.muted, 1.6, [5, 4]); arrow(ctx, tx1 + 4 + 10 * (sx0 - tx1) / Math.hypot(sx0 - tx1, yG0 - yS), yG0 - 2 - 10 * (yG0 - yS) / Math.hypot(sx0 - tx1, yG0 - yS), tx1 + 4, yG0 - 2, c.muted, 1.6);
    const m4x = (tx1 + sx0) / 2, m4y = (yS + yG0) / 2;
    badge(ctx, m4x + 14, m4y + 4, 4, c); txt(ctx, tr("주로 m_s = 0으로", "mostly to m_s = 0"), m4x + 26, m4y + 8, { color: c.ink, size: 10.5 });
    const xm = A.x + 30;
    ctx.save(); ctx.globalAlpha = S.mw ? 1 : 0.35; arrow(ctx, xm, yG0 - 2, xm, yG1 + 2, c.vio, S.mw ? 2.6 : 1.6); arrow(ctx, xm, yG1 + 2, xm, yG0 - 2, c.vio, S.mw ? 2.6 : 1.6); ctx.restore();
    badge(ctx, A.x + 12, (yG0 + yG1) / 2, 6, c);
    txt(ctx, S.mw ? tr("microwave 켬", "microwaves on") : tr("microwave 끔", "microwaves off"), A.x + 4, yG1 - 14, { color: c.vio, size: 10.5, w: S.mw ? "700" : "400" });
    const t = S.t, xs = i => tx0 + (i + 0.5) / ND * (xd1 - tx0), xi = i => sx0 + 6 + (i % 12) / 12 * (sx1 - sx0 - 12);
    const lerp = (a, b, u) => a + (b - a) * Math.max(0, Math.min(1, u));
    S.dots.forEach((d, i) => {
      const pl = d.plan, x0 = xs(i);
      let x = x0, y = gy(d.m), m = d.m, tone = null;
      if (pl && t > 0) {
        if (t < 0.12) { y = pl.flip ? lerp(gy(pl.m0), gy(pl.m1), t / 0.12) : gy(pl.m0); m = pl.flip && t > 0.06 ? pl.m1 : pl.m0; if (pl.flip) tone = c.vio; }
        else if (t < 0.4) { m = pl.m1; y = lerp(gy(pl.m1), ey(pl.m1), (t - 0.12) / 0.28); tone = "#3aa055"; }
        else if (pl.red) { m = t < 0.62 ? pl.m1 : pl.m2; y = lerp(ey(pl.m1), gy(pl.m2), (t - 0.4) / 0.22); tone = t < 0.62 ? c.fa : null; }
        else if (t < 0.55) { m = pl.m1; x = lerp(x0, xi(i), (t - 0.4) / 0.15); y = lerp(ey(pl.m1), yA, (t - 0.4) / 0.15); tone = c.muted; }
        else if (t < 0.68) { m = pl.m1; x = xi(i); y = lerp(yA, yS, (t - 0.55) / 0.13); tone = c.muted; }
        else { m = t < 0.95 ? pl.m1 : 0; x = lerp(xi(i), x0, (t - 0.68) / 0.27); y = lerp(yS, gy(0), (t - 0.68) / 0.27); tone = c.muted; }
      }
      if (tone) { ctx.save(); ctx.globalAlpha = 0.5; line(ctx, [[x, y], [x, y + (tone === "#3aa055" ? 9 : -9)]], tone, 2); ctx.restore(); }
      const col_ = m === 0 ? c.sig : c.miss;
      ctx.beginPath(); ctx.arc(x, y - 5, 3.6, 0, 2 * Math.PI);
      if (m === -1) { ctx.fillStyle = c.bg; ctx.fill(); ctx.strokeStyle = col_; ctx.lineWidth = 1.6; ctx.stroke(); } else { ctx.fillStyle = col_; ctx.fill(); }
      if (pl && pl.red && t >= 0.4 && t < 0.55) { ctx.save(); ctx.strokeStyle = c.fa; ctx.lineWidth = 1.4; ctx.beginPath(); for (let k = 0; k <= 10; k++) { const xx = x + 5 + k * 1.4, yy = y - 5 + 2.2 * Math.sin(k * 1.6); k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); ctx.restore(); }
    });
    const lg = tr("파랑 = m_s 0, 주황 = ±1 (속 빈 것 −1) · 초록 위 = 520 nm, 빨강 아래 = 637–800 nm, 회색 = singlet을 거치는 ISC 경로, 보라 = microwave",
      "blue = m_s 0, orange = ±1 (hollow = −1) · green up = 520 nm, red down = 637–800 nm, grey = singlet detour, violet = microwaves");
    wrapTxt(ctx, lg, A.x + 4, yG0 + 36, A.w - 8, 13, { color: c.muted, size: 10.5 });
    /* (나) 주기에 따른 P0와 빨간 빛 / (b) P0 and red light versus cycle */
    const box = { l: B.x + 40, t: B.y + 62, w: B.w - 52, h: B.h - 104 };
    const { X, Y } = axes(ctx, c, box, [0, NMAX], [0, 1.05], { xt: [0, 4, 8, 12, 16].map(v => [v, String(v)]), yt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), xlabel: tr("초록 빛 주기 n", "green cycle n"), ylabel: tr("NV의 비율", "fraction of NVs") });
    S.hist.forEach((hh, k) => { if (k && hh.mw) { ctx.save(); ctx.fillStyle = c.vio; ctx.globalAlpha = 0.1; ctx.fillRect(X(hh.n - 1), box.t, X(hh.n) - X(hh.n - 1), box.h); ctx.restore(); } });
    if (S.q + S.p > 0) { const ss = steady(S.q, S.p, false).P[0]; line(ctx, [[box.l, Y(ss)], [box.l + box.w, Y(ss)]], c.sig, 1, [4, 4]); txt(ctx, "q/(q + p)", box.l + box.w - 2, Y(ss) - 5, { color: c.sig, size: 10.5, align: "right" }); badge(ctx, box.l + box.w * 0.5, Y(ss) - 10, 5, c);
      if (S.mw) { const sm = steady(S.q, S.p, true).P[0]; line(ctx, [[box.l, Y(sm)], [box.l + box.w, Y(sm)]], c.vio, 1, [4, 4]); txt(ctx, tr("microwave 켠 limit", "limit, microwaves on"), box.l + box.w - 2, Y(sm) + 13, { color: c.vio, size: 10.5, align: "right" }); } }
    line(ctx, [[box.l, Y(1 / 3)], [box.l + box.w, Y(1 / 3)]], c.muted, 1, [2, 4]);
    badge(ctx, box.l + 16, Y(1 / 3) + 14, 2, c); txt(ctx, tr("1/3: q = 0이면 여기 머문다", "1/3: with q = 0 it stays here"), box.l + 28, Y(1 / 3) + 18, { color: c.muted, size: 10.5 });
    line(ctx, S.hist.map(hh => [X(hh.n), Y(hh.P0)]), c.sig, 2.2);
    const pr = S.hist.filter(hh => isFinite(hh.PL)); if (pr.length) line(ctx, pr.map(hh => [X(hh.n), Y(hh.PL)]), c.fa, 2.2);
    S.hist.forEach(hh => { dot(ctx, X(hh.n), Y(hh.P0s), 3.6, null, c.sig); if (isFinite(hh.PLs)) dot(ctx, X(hh.n), Y(hh.PLs), 3.6, null, c.fa); });
    wrapTxt(ctx, tr("파랑 = m_s 0의 비율 P₀, 빨강 = 주기당 빨간 photon (선 = model, 원 = 점 24개)", "blue = P₀ (fraction in m_s 0), red = red photons per NV per cycle (line = model, circles = the 24 dots)"), B.x + 4, B.y + 12, B.w - 8, 13, { color: c.muted, size: 10.5 });
  });
  const pl = playLoop(f, $("bPuPlay"), dt => { advance(dt); return S.n < NMAX; }, [tr("▶ 주기 돌리기", "▶ Run cycles"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  let raf1 = 0;
  $("bPuStep").addEventListener("click", () => {
    if (pl.on || S.n >= NMAX) return;
    if (REDUCED) { advance(1); paint(f); return; }
    cancelAnimationFrame(raf1); let last = performance.now();
    const loop = tt => { const dt = Math.min(0.05, (tt - last) / 1000); last = tt; const done = advance(dt); paint(f); if (!done && S.n < NMAX) raf1 = requestAnimationFrame(loop); };
    raf1 = requestAnimationFrame(loop);
  });
  $("bPuReset").addEventListener("click", () => { pl.stop(); cancelAnimationFrame(raf1); reset(); upd(); });
  $("bPuMw").addEventListener("click", () => { S.mw = !S.mw; setPressed($("bPuMw"), S.mw); upd(); });
  function upd(repaint = true) {
    const hh = S.hist[S.hist.length - 1], st = steady(S.q, S.p, false), sm = steady(S.q, S.p, true), lim = S.q + S.p > 0 ? (S.q / (S.q + S.p)).toFixed(3) : "–";
    let s = tr(`주기 n = ${S.n}: model P₀ = ${hh.P0.toFixed(3)} (처음 0.333, limit q/(q + p) = ${lim}) · m_s 0의 점 ${S.dots.filter(d => d.m === 0).length}/${ND}`,
      `cycle n = ${S.n}: model P₀ = ${hh.P0.toFixed(3)} (start 0.333, limit q/(q + p) = ${lim}) · dots in m_s 0: ${S.dots.filter(d => d.m === 0).length}/${ND}`);
    if (S.last) s += tr(` · 지난 주기의 빨간 photon ${S.last.red}/${ND} (model ${hh.PL.toFixed(3)} per NV)`, ` · red photons last cycle ${S.last.red}/${ND} (model ${hh.PL.toFixed(3)} per NV)`);
    s += "\n" + tr(`limit에서 주기당 빨간 빛: microwave 끔 ${st.PL.toFixed(3)}, 켬 ${sm.PL.toFixed(3)} → 이 toy model의 dip ${(100 * (1 - sm.PL / st.PL)).toFixed(1)}% (실제 ensemble은 몇 %)`,
      `steady red per cycle: microwaves off ${st.PL.toFixed(3)}, on ${sm.PL.toFixed(3)} → dip in this toy ${(100 * (1 - sm.PL / st.PL)).toFixed(1)}% (real ensembles: a few %)`);
    if (S.q === 0) s += "\n" + tr("q = 0: ISC 경로가 없으니 모든 m_s가 똑같이 빛나고 아무것도 m_s 0으로 모이지 않는다.", "q = 0: no detour, so every m_s glows the same and nothing is pumped into m_s 0.");
    if (S.n >= NMAX) s += "\n" + tr(`${NMAX}주기를 다 보였다: "처음부터 (thermal)"을 누르라.`, `${NMAX} cycles shown: press "Start again (thermal)".`);
    $("rPu").textContent = s; if (repaint) paint(f);
  }
  bindRange("iPuQ", "oPuQ", v => v.toFixed(2), v => { S.q = v; upd(); });
  bindRange("iPuP", "oPuP", v => v.toFixed(3), v => { S.p = v; upd(); });
  S.q = +$("iPuQ").value; S.p = +$("iPuP").value; reset(); upd();
})();

/* ───────────── 13절: 커서로 Δf 측정하기 (REAL DATA, 실험 절; badge ①–④ = '실제 결과'의 1–4) / §13: measure Δf with cursors (REAL DATA, lab section; badges ①–④ = items 1–4 of 'Real result') ─────────────
   검정 = 측정한 빨간 빛, 회색 = 끌 수 있는 커서 둘, 색 눈금 = 여덟 dip 맞춤의 선 자리 (길이 = 맞춘 깊이, NV 색)
   black = measured red light, grey = the two draggable cursors, coloured ticks = line positions of the eight-dip fit (length = fitted depth, NV colours) */
(function () {
  const S = { k: "a1", c: { a1: [2839.5, 2899.0], t2: [2828.5, 2912.5] } };
  let Xf = null, Xi = null;
  const f = fig("cv4", w => (w >= 640 ? 380 : 470), (ctx, w, h, c) => {
    const sc = SC[S.k], ft = sc.fit, { f: F, y } = scanXY(sc), ymin = Math.min(...y), col = NVCOL(c), side = w >= 640;
    const [a, b] = S.c[S.k], d = Math.abs(b - a);
    /* 위 글 띠: 색 뜻, 그리고 badge ①–④ (축 방향 scan만 ②–④) / caption band: colour key, then badges ①–④ (②–④ for the axial scan only) */
    fitTxt(ctx, tr("검정 = 측정한 빨간 빛 · 회색 = 커서 · 색 눈금 = 여덟 dip 맞춤의 선 (길이 = 맞춘 깊이): NV1 파랑, NV2 빨강, NV3 초록, NV4 주황", "black = measured red light · grey = cursors · coloured ticks = lines of the eight-dip fit (length = fitted depth): NV1 blue, NV2 red, NV3 green, NV4 orange"), 4, 14, w - 8, { color: c.muted, size: 10.5 });
    const caps = [[1, `Δf = ${fmt(d, 1)} MHz → B∥ = ${(d / (2 * GM)).toFixed(2)} mT ` + tr("(커서)", "(cursors)")]];
    if (S.k === "a1") caps.push([2, tr("coil 식 (10절): 1.08 mT", "coil formula (§10): 1.08 mT")], [3, tr("NV1 짝: 약 0.1% 깊이 (구동 약함)", "NV1 pair: about 0.1% deep (weakly driven)")], [4, tr(`맞춤: |B| = ${ft.B.toFixed(2)} mT, NV1에서 약 10°`, `fit: |B| = ${ft.B.toFixed(2)} mT, about 10° from NV1`)]);
    caps.forEach(([n, t], i) => { const col2 = side ? i % 2 : 0, row = side ? Math.floor(i / 2) : i, x = 4 + col2 * (w / 2), yy = 36 + 18 * row;
      badge(ctx, x + 8, yy - 4, n, c); fitTxt(ctx, t, x + 20, yy, (side ? w / 2 : w) - 26, { color: c.ink, size: 10.5, w: n === 1 ? "700" : "400" }); });
    const bandH = side ? 2 : 4, box = { l: 54, t: 36 + 18 * bandH + 30, w: w - 70, h: h - (36 + 18 * bandH + 30) - 40 }, yhi = 1 + 0.5 * (1 - ymin);
    const { X, Y } = axes(ctx, c, box, [F[0], F[F.length - 1]], [ymin - 0.002, yhi], { xt: niceTicks(F[0], F[F.length - 1], 6, v => v.toFixed(0)), yt: niceTicks(ymin - 0.002, 1.0, 4, v => v.toFixed(3)), xlabel: "microwave frequency (MHz)", ylabel: tr("빨간 빛 (REAL DATA)", "red PL (REAL DATA)") });
    Xf = X; Xi = px => F[0] + (px - box.l) / box.w * (F[F.length - 1] - F[0]);
    /* 맞춤의 선 자리와 깊이 / fitted line positions and depths */
    const L = nvLines(ft.B, ft.th, ft.ph, D13.D, D13.E), amax = Math.max(...ft.a);
    L.forEach(([p, q], i) => [p, q].forEach(v => { const len = 4 + 22 * ft.a[i] / amax, x = X(v) + (i - 1.5) * 2; line(ctx, [[x, box.t], [x, box.t + len]], col[i], 3); }));
    line(ctx, F.map((x, i) => [X(x), Y(y[i])]), c.ink, 1.4);
    /* 커서 / cursors */
    [a, b].forEach((v, i) => { line(ctx, [[X(v), box.t - 6], [X(v), box.t + box.h]], c.muted, 2); ctx.fillStyle = c.muted; ctx.fillRect(X(v) - 6, box.t - 16, 12, 10); txt(ctx, i ? "f₊" : "f₋", X(v), box.t - 20, { color: c.ink, size: 11, align: "center", w: "700" }); });
    const ym = Y(ymin - 0.001); arrow(ctx, X(Math.min(a, b)), ym, X(Math.max(a, b)), ym, c.ink, 1.4); arrow(ctx, X(Math.max(a, b)), ym, X(Math.min(a, b)), ym, c.ink, 1.4);
    badge(ctx, X((a + b) / 2), ym, 1, c);
    if (S.k === "a1") { const [o1, o2] = L[0]; badge(ctx, X(o2) + 16, box.t + 10, 3, c); badge(ctx, X((L[2][0] + L[2][1]) / 2), box.t + 12, 4, c); }
  });
  dragOn(f, (x) => { if (!Xf) return null; const [a, b] = S.c[S.k]; const da = Math.abs(x - Xf(a)), db = Math.abs(x - Xf(b)); return Math.min(da, db) < 24 ? (da < db ? 0 : 1) : null; },
    (i, x) => { const s = SC[S.k], lo = s.f0, hi = s.f0 + (s.y.length - 1) * s.df; S.c[S.k][i] = Math.max(lo, Math.min(hi, Math.round(Xi(x) * 2) / 2)); upd(); });
  function upd() { const [a, b] = S.c[S.k], d = Math.abs(b - a);
    $("r4").textContent = `f₋ = ${fmt(Math.min(a, b), 1)}, f₊ = ${fmt(Math.max(a, b), 1)} MHz → Δf = ${fmt(d, 1)} MHz → B∥ = Δf / 2γ = ${(d / (2 * GM)).toFixed(3)} mT · ${tr("가운데", "midpoint")} ${fmt((a + b) / 2, 1)} MHz`; paint(f); }
  bindSeg("g4", v => { S.k = v; upd(); });
  upd();
})();

/* ───────────── 7절: 네 방향 (그림의 badge ①–④ = 글의 1–4) / §7 four orientations (badges ①–④ = items 1–4 of the text) ─────────────
   왼쪽 = 네 NV 축과 B, 오른쪽 = 빨간 빛 spectrum (검정, model)과 그 아래 NV 방향별 선 (NV 색)
   Left = the four NV axes and B, right = the red-light spectrum (black, model) and below it the lines of each orientation (NV colours) */
(function () {
  const S = { B: 1, th: 0, ph: 0 };
  /* [100]: NV1에서 54.74°, NV2 축의 투영과 같은 φ = 0 (그래야 네 cos가 모두 ±1/√3) / [100]: 54.74° from NV1 at φ = 0, the direction of NV2's projection (then all four cosines are ±1/√3) */
  const PRE = { ax: [0, 0], tr: [90, 0], c: [54.74, 0] };
  const which = () => (S.th === 0 ? "ax" : S.th === 90 ? "tr" : S.th === 54.74 && S.ph === 0 ? "c" : "");
  const f = fig("cv5", w => (stacked(w, 230, 2, 24) ? 640 : 330), (ctx, w, h, c) => {
    const side = !stacked(w, 230, 2, 24), lw = Math.min(260, w * 0.34), P = side ? [{ x: 0, y: 0, w: lw, h }, { x: lw + 24, y: 0, w: w - lw - 24, h }] : panels(w, h, 2, 24, 230), col = NVCOL(c);
    const b = bvec(S.th, S.ph), L = nvLines(S.B, S.th, S.ph, DT, 0);
    { const p = P[0], cx = p.x + p.w / 2, cy = p.y + p.h / 2 + 6, R = Math.min(p.w, p.h) * 0.34, az = rad(-10), el = rad(10);   /* 네 축이 서로 33° 넘게 떨어져 보이는 방향 / view in which the four axes stay more than 33° apart */
      const pr = v => { const X = v[0] * Math.cos(az) - v[1] * Math.sin(az), Yp = v[0] * Math.sin(az) + v[1] * Math.cos(az); return [cx + R * X, cy - R * (v[2] * Math.cos(el) - Yp * Math.sin(el))]; };
      ctx.strokeStyle = c.line; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.stroke();
      NAX.forEach((n, i) => { const [x, y] = pr(n), [x2, y2] = pr(n.map(v => -v)); line(ctx, [[x2, y2], [x, y]], col[i], 2.4); txt(ctx, "NV" + (i + 1), x + 4, y - 4, { color: col[i], size: 11, w: "700" }); });
      const [bx, by] = pr(b); arrow(ctx, cx, cy, cx + (bx - cx) * 1.15, cy + (by - cy) * 1.15, c.ink, 2.6); txt(ctx, "B", cx + (bx - cx) * 1.22 + 4, cy + (by - cy) * 1.22, { color: c.ink, size: 13, w: "700" });
      txt(ctx, tr("NV1 = beam 축 [111]", "NV1 = beam axis [111]"), p.x + 4, p.y + 14, { color: c.muted, size: 10.5 });
      badge(ctx, p.x + 12, p.y + p.h - 34, 1, c);
      wrapTxt(ctx, tr("NV마다 자기 축 방향 component B·n̂ᵢ만 본다 (cos 값은 아래 숫자)", "each NV sees only its own component B·n̂ᵢ (cosines in the readout below)"), p.x + 24, p.y + p.h - 30, p.w - 26, 13, { color: c.ink, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 46, t: p.y + 40, w: p.w - 56, h: p.h - 80 };
      const { X, Y } = axes(ctx, c, box, [2700, 3040], [-1.0, 1.08], { xt: [2700, 2750, 2800, 2850, 2900, 2950, 3000].map(v => [v, v + ""]), yt: [], xlabel: "microwave frequency (MHz)", ylabel: tr("빨간 빛 (model)", "red light (model)") });
      /* spectrum = 1 − dip 합 (dip마다 깊이 0.2, w = 6 MHz) / spectrum = 1 − sum of dips (each 0.2 deep, w = 6 MHz) */
      const m = []; for (let i = 0; i <= 680; i++) { const x = 2700 + i / 2; m.push([X(x), Y(1 - 0.2 * L.reduce((s, [a, bb]) => s + lor(x - a, 6) + lor(x - bb, 6), 0))]); }
      line(ctx, m, c.ink, 2);
      /* NV 방향별 선: 한 줄에 하나 / lines per orientation: one row each */
      L.forEach(([a, bb], i) => { const y = Y(-0.2 - 0.2 * i); line(ctx, [[box.l, y], [box.l + box.w, y]], c.line, 1); txt(ctx, "NV" + (i + 1), box.l + 4, y + 4, { color: col[i], size: 10.5, w: "700" }); [a, bb].forEach(v => { line(ctx, [[X(v), Y(0.98)], [X(v), y]], col[i], 0.8, [2, 3]); dot(ctx, X(v), y, 4.5, col[i]); }); });
      txt(ctx, tr("검정 = 빨간 빛 (dip 합), 아래 줄 = NV 방향별 선 (w = 6 MHz)", "black = red light (sum of dips), rows = the lines of each orientation (w = 6 MHz)"), box.l, p.y + 14, { color: c.muted, size: 10.5 });
      /* 고른 preset의 badge / badge of the chosen preset */
      const k = which(), yl = Y(1.04);
      if (k === "ax") { badge(ctx, X(2870) - 70, yl - 4, 2, c); txt(ctx, tr("바깥 짝 = NV1, 안쪽 짝 = NV2–4 (3개 겹침)", "outer pair = NV1, inner pair = NV2–4 (3 overlap)"), X(2870) - 58, yl, { color: c.ink, size: 10.5, w: "600" }); }
      else if (k === "tr") { badge(ctx, X(2870) - 70, yl - 4, 3, c); txt(ctx, tr("가운데 dip = NV1 (안 나뉨), 나머지는 φ에 따라", "central dip = NV1 (no splitting), the others depend on φ"), X(2870) - 58, yl, { color: c.ink, size: 10.5, w: "600" }); }
      else if (k === "c") { badge(ctx, X(2870) - 70, yl - 4, 4, c); txt(ctx, tr("네 방향 모두 1/√3: 한 짝으로 겹침", "all four see 1/√3: one pair"), X(2870) - 58, yl, { color: c.ink, size: 10.5, w: "600" }); } }
  });
  function upd() { const b = bvec(S.th, S.ph), L = nvLines(S.B, S.th, S.ph, DT, 0);
    $("r5").textContent = NAX.map((n, i) => `NV${i + 1}: cos = ${dot3(b, n).toFixed(3)} (${fmt(deg(Math.acos(Math.min(1, Math.abs(dot3(b, n))))), 1)}°) → ${fmt(L[i][0], 1)} / ${fmt(L[i][1], 1)} MHz`).join("\n"); paint(f); }
  const sb = bindRange("i5b", "o5b", v => v.toFixed(2) + " mT", v => { S.B = v; upd(); }), st = bindRange("i5t", "o5t", v => v + "°", v => { S.th = v; upd(); }), sp = bindRange("i5p", "o5p", v => v + "°", v => { S.ph = v; upd(); });
  bindSeg("g5", v => { [S.th, S.ph] = PRE[v]; st.value = S.th; sp.value = S.ph; $("o5t").textContent = S.th + "°"; $("o5p").textContent = S.ph + "°"; upd(); });
  S.B = +sb.value; S.th = +st.value; S.ph = +sp.value; upd();
})();

/* ───────────── 8절: 구동 각 model (이론, 예시 값) / §8 drive-angle model (theory, EXAMPLE VALUES) ───────────── */
(function () {
  const S = { st: 1, tm: 0 }, S0 = 2, C0 = 0.02, W0 = 4, B0 = 1, ET = 3, EQ = C0 / 4;   /* 예시 값: 선 하나 2%, 폭 4 MHz, NV1 방향 1 mT, E = 3 MHz / EXAMPLE VALUES */
  function drive(tm) {
    const b = bvec(tm, 0), sb = NAX.map(n => Math.sqrt(Math.max(0, 1 - dot3(b, n) ** 2)));
    const sh = sb.map(v => S0 * v * v / (1 + S0 * v * v)), tot = sh.reduce((a, v) => a + v, 0) || 1;
    return { sb, a: sh.map(v => v / tot * C0) };
  }
  const cfg = () => (S.st === 1 ? { B: 0, a: [EQ, EQ, EQ, EQ] } : S.st === 2 ? { B: B0, a: [EQ, EQ, EQ, EQ] } : { B: B0, a: drive(S.tm).a });
  const f = fig("cvDr", w => (w >= 640 ? 330 : 580), (ctx, w, h, c) => {
    const side = w >= 640, Lp = side ? { x: 0, y: 0, w: Math.min(300, w * 0.38), h } : { x: 0, y: 0, w, h: 250 };
    const Rp = side ? { x: Lp.w + 18, y: 0, w: w - Lp.w - 18, h } : { x: 0, y: 262, w, h: h - 262 };
    const col = NVCOL(c), C = cfg(), st = S.st;
    /* (가) NV 네 축, B (NV1 방향), B_mw / (a) four NV axes, B along NV1, B_mw */
    const vh = Lp.h * 0.6, cx = Lp.x + Lp.w / 2, cy = Lp.y + vh / 2 + 10, Rr = Math.min(Lp.w * 0.34, vh * 0.36), az = rad(-10), el = rad(10);   /* 7절과 같은 방향 / same view as §7 */
    const pr = v => { const X = v[0] * Math.cos(az) - v[1] * Math.sin(az), Yp = v[0] * Math.sin(az) + v[1] * Math.cos(az); return [cx + Rr * X, cy - Rr * (v[2] * Math.cos(el) - Yp * Math.sin(el))]; };
    ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, Rr, 0, 2 * Math.PI); ctx.stroke();
    NAX.forEach((n, i) => { const [x, y] = pr(n), [x2, y2] = pr(n.map(v => -v)); line(ctx, [[x2, y2], [x, y]], col[i], 2.2); txt(ctx, "NV" + (i + 1), x + 4, y - 4, { color: col[i], size: 11, w: "700" }); });
    if (C.B > 0) { const [bx, by] = pr(bvec(0, 0)); arrow(ctx, cx, cy, cx + (bx - cx) * 1.2, cy + (by - cy) * 1.2, c.ink, 2.4); txt(ctx, "B", cx + (bx - cx) * 1.3 - 16, cy + (by - cy) * 1.3 + 8, { color: c.ink, size: 13, w: "700" }); }
    if (st === 3) { const [mx, my] = pr(bvec(S.tm, 0)); arrow(ctx, cx, cy, cx + (mx - cx) * 0.85, cy + (my - cy) * 0.85, c.vio, 2.4); txt(ctx, "B_mw", cx + (mx - cx) * 0.85 + 6, cy + (my - cy) * 0.85 + 12, { color: c.vio, size: 11.5, w: "700" });
      /* ② B_mw의 축에 수직인 component만 구동 / ② only the part of B_mw perpendicular to an axis drives */
      badge(ctx, Lp.x + 12, cy + Rr + 14, 2, c); fitTxt(ctx, tr("축에 수직인 B_mw만 spin을 뒤집는다", "only B_mw ⊥ an axis flips its spin"), Lp.x + 24, cy + Rr + 18, Lp.w - 26, { color: c.vio, size: 10.5, w: "600" }); }
    txt(ctx, tr("MODEL · B는 NV1 방향", "MODEL · B along NV1"), Lp.x + 4, Lp.y + 13, { color: c.muted, size: 10.5 });
    /* 방향마다 깊이 막대 / one depth bar per orientation */
    const by0 = Lp.y + Lp.h - 22, bh = Lp.h - vh - 46, top = 0.8, bx0 = Lp.x + 30, bw = (Lp.w - 40) / 4;
    line(ctx, [[bx0 - 4, by0], [Lp.x + Lp.w - 6, by0]], c.muted, 1);
    const ye = by0 - EQ * 100 / top * bh; line(ctx, [[bx0 - 4, ye], [Lp.x + Lp.w - 6, ye]], c.muted, 1, [3, 3]);
    txt(ctx, tr("같을 때", "equal"), Lp.x + 2, ye + 12, { color: c.muted, size: 9.5 });
    C.a.forEach((v, i) => { const hh = Math.min(1, v * 100 / top) * bh, x = bx0 + i * bw + bw * 0.2;
      ctx.fillStyle = col[i]; ctx.globalAlpha = 0.75; ctx.fillRect(x, by0 - hh, bw * 0.6, hh); ctx.globalAlpha = 1;
      txt(ctx, (100 * v).toFixed(2), x + bw * 0.3, by0 - hh - 3, { color: c.ink, size: 10, mono: true, align: "center" });
      txt(ctx, "NV" + (i + 1), x + bw * 0.3, by0 + 13, { color: col[i], size: 10, w: "700", align: "center" }); });
    txt(ctx, tr("깊이 (%, model)", "depth (%, model)"), Lp.x + 4, by0 - bh - 6, { color: c.muted, size: 10.5 });
    if (st === 3) { badge(ctx, Lp.x + Lp.w - 14, by0 - bh - 10, 3, c); txt(ctx, "a ∝ s/(1 + s)", Lp.x + Lp.w - 26, by0 - bh - 6, { color: c.ink, size: 10.5, align: "right" }); }
    /* (나) model spectrum / (b) model spectrum */
    const L = nvLines(C.B, 0, 0, DT, ET), x0 = 2830, x1 = 2910;
    const model = x => 1 - C.a.reduce((s, a, i) => s + a * (lor(x - L[i][0], W0) + lor(x - L[i][1], W0)), 0);
    let ymin = 1; for (let i = 0; i <= 400; i++) ymin = Math.min(ymin, model(x0 + (x1 - x0) * i / 400));
    const box = { l: Rp.x + 50, t: Rp.y + 40, w: Rp.w - 62, h: Rp.h - 80 };
    const ylo = Math.min(0.97, ymin - 0.002), yhi = 1 + 0.4 * (1 - ylo);   /* 위에 글자 자리 / room for labels on top */
    const { X, Y } = axes(ctx, c, box, [x0, x1], [ylo, yhi], { xt: niceTicks(x0, x1, 5, v => v.toFixed(0)), yt: niceTicks(ylo, 1.0, 4, v => v.toFixed(3)), xlabel: tr("microwave frequency (MHz)", "microwave frequency (MHz)"), ylabel: tr("빨간 빛 (기준선 = 1)", "red PL (baseline = 1)") });
    const m = []; for (let i = 0; i <= 400; i++) { const x = x0 + (x1 - x0) * i / 400; m.push([X(x), Y(model(x))]); } line(ctx, m, c.ink, 2.2);
    /* 선 자리: NV 색 눈금 (겹치면 옆으로 조금 비킴) / line positions: ticks in NV colours (shifted a little when they overlap) */
    L.forEach(([a, b], i) => [a, b].forEach(v => { if (v >= x0 && v <= x1) line(ctx, [[X(v) + (i - 1.5) * 3, Y(yhi)], [X(v) + (i - 1.5) * 3, Y(yhi) + 11]], col[i], 2.4); }));
    const yb = box.t + box.h - 8;
    if (st === 1) { badge(ctx, X(DT), Y(yhi) + 26, 1, c); txt(ctx, tr("dip 하나 = NV1 + NV2 + NV3 + NV4", "each dip = NV1 + NV2 + NV3 + NV4"), X(DT), Y(yhi) + 46, { color: c.ink, size: 10.5, align: "center" }); }
    else { const [o1, o2] = L[0], [i1] = L[1];
      txt(ctx, tr("바깥 짝 (NV1)", "outer pair (NV1)"), X(o1) + 4, Y(yhi) + 26, { color: col[0], size: 10.5, w: "600" });
      txt(ctx, tr("안쪽 짝 (NV2–4)", "inner pair (NV2–4)"), X(DT), Y(yhi) + 26, { color: c.ink, size: 10.5, w: "600", align: "center" });
      if (st === 2) { badge(ctx, X(DT) - 60, Y(yhi) + 42, 1, c); txt(ctx, tr("줄마다 자기 방향 몫만", "each line keeps only its own share"), X(DT) - 48, Y(yhi) + 46, { color: c.ink, size: 10.5 }); }
      if (st === 3 && C.a[0] < 1e-5) { badge(ctx, X(o1) + 10, Y(yhi) + 42, 4, c); txt(ctx, tr("NV1이 구동되지 않아 사라짐", "gone: NV1 not driven"), X(o1) + 22, Y(yhi) + 46, { color: c.ink, size: 10.5 }); } }
    wrapTxt(ctx, tr(`MODEL, 예시 값: D = ${DT}, E = ${ET} MHz, w = ${W0} MHz${C.B ? ", NV1 방향 1 mT" : ", magnetic field 0"}`, `MODEL, EXAMPLE VALUES: D = ${DT}, E = ${ET} MHz, w = ${W0} MHz${C.B ? ", 1 mT along NV1" : ", zero field"}`), Rp.x + 4, Rp.y + 12, Rp.w - 8, 13, { color: c.muted, size: 10.5 });
    if (st >= 2) { const r = (C.a[1] + C.a[2] + C.a[3]) / C.a[0];
      txt(ctx, tr(`안쪽/바깥 = ${isFinite(r) && r < 1e3 ? r.toFixed(1) : "∞"}`, `inner/outer = ${isFinite(r) && r < 1e3 ? r.toFixed(1) : "∞"}`), box.l + box.w - 4, box.t + box.h - 8, { color: c.ink, size: 12, mono: true, w: "600", align: "right" }); }
  });
  function upd() {
    const C = cfg(), d = drive(S.tm), pc = v => (100 * v).toFixed(2), r = (C.a[1] + C.a[2] + C.a[3]) / C.a[0], rs = isFinite(r) && r < 1e3 ? r.toFixed(2) : "∞";
    const T = {
      1: tr(`1단계 · magnetic field 0. 네 방향 모두 D ± E = ${DT - ET}, ${DT + ET} MHz에서 흡수하므로 dip 둘이 저마다 넷을 다 담는다: 선 하나 ${pc(C0)}%, 넷이 같다면 방향 하나 ${pc(EQ)}%.`,
            `Step 1 · Zero field. All four orientations absorb at D ± E = ${DT - ET} and ${DT + ET} MHz, so each of the two dips holds all four: ${pc(C0)}% per line, ${pc(EQ)}% per orientation if equal.`),
      2: tr(`2단계 · NV1 방향 1 mT, 같은 깊이. NV1이 바깥 짝, NV2–4가 안쪽 짝을 만든다. 저마다 ${pc(EQ)}%이면 안쪽 dip은 바깥의 3배 (${pc(3 * EQ)}% 대 ${pc(EQ)}%).`,
            `Step 2 · 1 mT along NV1, equal depths. NV1 makes the outer pair, NV2–4 share the inner one. With ${pc(EQ)}% each the inner dip is 3 × the outer (${pc(3 * EQ)}% vs ${pc(EQ)}%).`),
      3: tr(`3단계 · 구동 각. B_mw가 NV1에서 NV2 쪽으로 ${S.tm}° 기울면 sin β = ${d.sb.map(v => v.toFixed(3)).join(", ")} → 깊이 ${d.a.map(pc).join(", ")}% (s₀ = ${S0}, 합은 ${pc(C0)}%로 둠) → 안쪽/바깥 = ${rs}. 0°: NV1이 구동되지 않아 바깥 짝이 사라진다. 109.5°: B_mw가 NV2 방향이라 비는 2.`,
            `Step 3 · Drive angle. B_mw tilted ${S.tm}° from NV1 toward NV2: sin β = ${d.sb.map(v => v.toFixed(3)).join(", ")} → depths ${d.a.map(pc).join(", ")}% (s₀ = ${S0}, total kept at ${pc(C0)}%) → inner/outer = ${rs}. At 0° NV1 is not driven and the outer pair vanishes; at 109.5° B_mw lies along NV2 and the ratio is 2.`)
    };
    $("rDr").textContent = T[S.st]; paint(f);
  }
  /* 기울기 slider는 3단계에서만 보인다 / the tilt slider shows only in step 3 */
  bindSeg("gDrStep", v => { S.st = +v; $("lDrT").hidden = S.st !== 3; upd(); });
  $("lDrT").hidden = true;
  bindRange("iDrT", "oDrT", v => v + "°", v => { S.tm = v; upd(); });
  S.tm = +$("iDrT").value; upd();
})();

/* ───────────── 10절: coil의 magnetic field와 그것이 주는 dip (MODEL, 예시 값; 그림의 badge ①–⑤ = 글의 1–5) / §10 a coil's field and the dips it gives (MODEL, EXAMPLE VALUES; badges ①–⑤ = items 1–5) ─────────────
   왼쪽 위 = coil 단면 (위쪽 절반, 가로세로 같은 축척)과 diamond에서 두 끝을 보는 각 θ₁, θ₂; 왼쪽 아래 = 축 위의 B(z); 오른쪽 = 전류에 따른 dip 위치
   Top left = coil cross-section (upper half, same scale both ways) and the angles θ₁, θ₂ from the diamond to the two ends; bottom left = B(z) on the axis; right = dip positions versus current */
(function () {
  const S = { I: 0.5, r: 0 }, mu0 = 4e-7 * Math.PI, NT = 100, AC = 10, LC = 20;   /* 예시 coil: 100회, 반지름 10 mm, 길이 20 mm (tools/ch13_theory_numbers.py) / example coil */
  const nT = NT / (LC * 1e-3);                                                       /* m당 감은 수 / turns per metre */
  const cosEnds = r => { const l = LC / 2; return [(r + l) / Math.hypot(r + l, AC), -(r - l) / Math.hypot(r - l, AC)]; };   /* cos θ₁, cos θ₂ */
  const Bat = (r, I) => { const [c1, c2] = cosEnds(r); return mu0 * nT * I / 2 * (c1 + c2) * 1e3; };   /* mT, r in mm */
  const Binf = I => mu0 * nT * I * 1e3;                                              /* 긴 coil μ0 n I (mT) / long coil */
  /* 점선 하나를 색 셋으로 번갈아 (NV2–4가 겹친 안쪽 짝) / one dashed line in three alternating colours (the inner pair where NV2–4 overlap) */
  const tri = (ctx, pts, cols) => cols.forEach((cl, k) => { ctx.save(); ctx.strokeStyle = cl; ctx.lineWidth = 2.4; ctx.setLineDash([5, 10]); ctx.lineDashOffset = -5 * k; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.restore(); });
  const f = fig("cv7", w => (stacked(w, 240, 2, 24) ? 800 : 410), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 240), col = NVCOL(c);
    /* (가) coil 단면과 B(z) / (a) coil cross-section and B(z) */
    { const p = P[0], box = { l: p.x + 46, t: p.y + 162, w: p.w - 58, h: p.h - 204 }, Xs = z => box.l + (z + 40) / 80 * box.w, k = box.w / 80, l = LC / 2;
      const yax = p.y + 112, ytop = yax - AC * k, xr = Xs(S.r);   /* 단면의 축 높이 / axis height of the cross-section */
      fitTxt(ctx, tr("coil 단면 (위쪽 절반, 눈금 그대로): 2l = 20 mm, a = 10 mm, 100회", "coil cross-section (upper half, to scale): 2l = 20 mm, a = 10 mm, 100 turns"), p.x + 4, p.y + 12, p.w - 8, { color: c.ink, size: 11, w: "700" });
      line(ctx, [[box.l, yax], [box.l + box.w, yax]], c.muted, 1, [4, 3]); txt(ctx, tr("coil 축 z", "coil axis z"), box.l + box.w, yax + 14, { color: c.muted, size: 10, align: "right" });
      ctx.save(); ctx.fillStyle = c.wash; ctx.fillRect(Xs(-l), ytop, Xs(l) - Xs(-l), yax - ytop); ctx.restore();
      for (let i = 0; i < 10; i++) { const x = Xs(-l + (i + 0.5) * LC / 10); ctx.beginPath(); ctx.arc(x, ytop, 3, 0, 2 * Math.PI); ctx.fillStyle = c.ink; ctx.fill(); }
      txt(ctx, "2l", Xs(0), ytop - 8, { color: c.ink, size: 10.5, align: "center" }); txt(ctx, "a", Xs(-l) - 6, (ytop + yax) / 2 + 4, { color: c.ink, size: 10.5, align: "right" });
      /* diamond에서 두 끝으로 / from the diamond to the two ends */
      line(ctx, [[xr, yax], [Xs(-l), ytop]], c.sig, 1.4); line(ctx, [[xr, yax], [Xs(l), ytop]], c.sig, 1.4);
      const a1 = Math.atan2(ytop - yax, Xs(-l) - xr), a2 = Math.atan2(ytop - yax, Xs(l) - xr);
      ctx.save(); ctx.strokeStyle = c.sig; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(xr, yax, 22, Math.PI, a1 < 0 ? a1 + 2 * Math.PI : a1); ctx.stroke(); ctx.beginPath(); ctx.arc(xr, yax, 30, a2, 0); ctx.stroke(); ctx.restore();
      txt(ctx, "θ₁", xr - 34, yax - 6, { color: c.sig, size: 11, w: "700", align: "right" }); txt(ctx, "θ₂", xr + 34, yax - 8, { color: c.sig, size: 11, w: "700" });
      dot(ctx, xr, yax, 5, c.ink); txt(ctx, tr("diamond (r)", "diamond (r)"), xr, yax + 16, { color: c.ink, size: 10.5, align: "center", w: "600" });
      const [c1, c2] = cosEnds(S.r);
      badge(ctx, p.x + 12, p.y + 32, 1, c); fitTxt(ctx, `B = (μ₀nI/2)(cos θ₁ + cos θ₂) = (μ₀nI/2)(${c1.toFixed(3)} + ${c2.toFixed(3)})`, p.x + 24, p.y + 36, p.w - 26, { color: c.sig, size: 10.5, w: "600" });
      const { X, Y } = axes(ctx, c, box, [-40, 40], [0, 7], { xt: [-40, -20, -10, 0, 10, 20, 40].map(v => [v, v + ""]), yt: [0, 2, 4, 6].map(v => [v, v + ""]), xlabel: tr("coil 축 위 위치 z (mm)", "position on the coil axis z (mm)"), ylabel: "B (mT)" });
      ctx.save(); ctx.fillStyle = c.wash; ctx.fillRect(X(-l), box.t, X(l) - X(-l), box.h); ctx.restore();
      const yi = Binf(S.I); if (yi <= 7) { line(ctx, [[box.l, Y(yi)], [box.l + box.w, Y(yi)]], c.muted, 1.2, [5, 4]); badge(ctx, box.l + 12, Y(yi) - 9, 2, c); txt(ctx, tr(`긴 coil μ₀nI = ${yi.toFixed(2)} mT`, `long coil μ₀nI = ${yi.toFixed(2)} mT`), box.l + 24, Y(yi) - 5, { color: c.muted, size: 10 }); }
      const m = []; for (let i = 0; i <= 320; i++) { const z = -40 + i / 4; m.push([X(z), Y(Bat(z, S.I))]); } line(ctx, m, c.ink, 2.4);
      badge(ctx, X(-36), Y(1.6 * S.I / 0.5 + 0.2) - 4, 3, c); txt(ctx, tr("coil 밖: 빨리 준다", "outside: falls fast"), X(-36) + 12, Y(1.6 * S.I / 0.5 + 0.2), { color: c.ink, size: 10.5 });
      line(ctx, [[X(S.r), box.t], [X(S.r), box.t + box.h]], c.muted, 1.2, [4, 3]); dot(ctx, X(S.r), Y(Bat(S.r, S.I)), 5.5, c.ink);
      txt(ctx, `${Bat(S.r, S.I).toFixed(2)} mT`, Math.min(X(S.r) + 8, box.l + box.w - 50), Y(Bat(S.r, S.I)) - 8, { color: c.ink, size: 10.5, w: "600" }); }
    /* (나) 전류에 따른 dip 위치 (NV1 방향 magnetic field) / (b) dip positions versus current (field along NV1) */
    { const p = P[1], box = { l: p.x + 50, t: p.y + 80, w: p.w - 60, h: p.h - 122 };
      fitTxt(ctx, tr("diamond의 dip 위치: B는 I에 비례 (NV1 방향)", "dips at the diamond: B is proportional to I (along NV1)"), p.x + 4, p.y + 12, p.w - 8, { color: c.ink, size: 11, w: "700" });
      const { X, Y } = axes(ctx, c, box, [0, 1], [2700, 3040], { xt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v + ""]), yt: [2700, 2800, 2870, 2950, 3040].map(v => [v, v + ""]), xlabel: tr("coil 전류 I (A)", "coil current I (A)"), ylabel: "dip frequency (MHz)" });
      const o = [[], []], n = [[], []];
      for (let i = 0; i <= 100; i++) { const I = i / 100, B = Bat(S.r, I), a = nvPair(B, 1, DT, 0), b = nvPair(B, 1 / 3, DT, 0); o[0].push([X(I), Y(a[0])]); o[1].push([X(I), Y(a[1])]); n[0].push([X(I), Y(b[0])]); n[1].push([X(I), Y(b[1])]); }
      o.forEach(q => line(ctx, q, col[0], 2.4)); n.forEach(q => tri(ctx, q, [col[1], col[2], col[3]]));
      const B = Bat(S.r, S.I), a = nvPair(B, 1, DT, 0), b = nvPair(B, 1 / 3, DT, 0);
      line(ctx, [[X(S.I), box.t], [X(S.I), box.t + box.h]], c.muted, 1.2, [4, 3]);
      [...a].forEach(v => dot(ctx, X(S.I), Y(v), 5, col[0], c.ink)); [...b].forEach(v => dot(ctx, X(S.I), Y(v), 5, c.surface, c.ink));
      badge(ctx, p.x + 12, p.y + 32, 5, c);
      txt(ctx, tr("바깥 짝 (NV1): 2γB", "outer pair (NV1): 2γB"), p.x + 24, p.y + 36, { color: col[0], size: 10.5, w: "600" });
      txt(ctx, tr("안쪽 짝 (NV2–4 겹침, 색 셋의 점선): 그 1/3", "inner pair (NV2–4 overlap, three-colour dashes): a third of it"), p.x + 24, p.y + 51, { color: c.ink, size: 10.5, w: "600" });
      { const y4 = Y(nvPair(Bat(S.r, 0.62), 1, DT, 0)[1]); badge(ctx, X(0.62), y4 + 16, 4, c); txt(ctx, tr("I에 비례해 벌어진다", "opens in step with I"), X(0.62) + 12, y4 + 20, { color: c.ink, size: 10.5 }); } }
  });
  function upd() { const B = Bat(S.r, S.I), a = nvPair(B, 1, DT, 0), b = nvPair(B, 1 / 3, DT, 0);
    $("r7").textContent = `I = ${S.I.toFixed(2)} A, r = ${S.r} mm: B = ${B.toFixed(3)} mT (${tr("긴 coil", "long coil")} μ₀nI = ${Binf(S.I).toFixed(3)} mT)` +
      `\n${tr("바깥 짝", "outer pair")} ${fmt(a[0])} / ${fmt(a[1])} MHz (Δf = ${fmt(a[1] - a[0])} MHz) · ${tr("안쪽 짝", "inner pair")} ${fmt(b[0])} / ${fmt(b[1])} MHz (Δf = ${fmt(b[1] - b[0])} MHz) · Δf/2γ = ${((a[1] - a[0]) / (2 * GM)).toFixed(3)} mT`; paint(f); }
  bindRange("i7i", "o7i", v => v.toFixed(2) + " A", v => { S.I = v; upd(); });
  bindRange("i7r", "o7r", v => v + " mm", v => { S.r = v; upd(); });
  S.I = +$("i7i").value; S.r = +$("i7r").value; upd();
})();

/* ───────────── 9절: 감도와 hyperfine (MODEL, 예시 값; 그림의 badge ①–⑤ = 글의 1–5) / §9 sensitivity and hyperfine (MODEL, EXAMPLE VALUES; badges ①–⑤ = items 1–5) ─────────────
   왼쪽 = dip 하나 (C = 2%, noise σ = 0.1%, 가장 가파른 점과 tangent), 오른쪽 = ¹⁴N hyperfine 세 선 (같은 w)
   Left = one dip (C = 2%, noise σ = 0.1%, the steepest point and its tangent), right = the three ¹⁴N hyperfine lines (same w) */
(function () {
  const S = { w: 4 }, HF = 2.16, SIG = 0.001, CC = 0.02, K = 5;   /* 예시 값: σ = 0.1%, C = 2%; 삼각형은 K = 5배로 그린다 / EXAMPLE VALUES; the triangle is drawn K = 5 times larger */
  const f = fig("cv8", w => (w >= 640 ? 320 : 640), (ctx, w, h, c) => {
    const side = w >= 640, P = side ? [{ x: 0, y: 0, w: w * 0.52, h }, { x: w * 0.52 + 24, y: 0, w: w * 0.48 - 24, h }] : [{ x: 0, y: 0, w, h: h / 2 - 8 }, { x: 0, y: h / 2 + 8, w, h: h / 2 - 8 }];
    /* (가) dip 하나와 감도 / (a) one dip and the sensitivity */
    { const p = P[0], box = { l: p.x + 50, t: p.y + 56, w: p.w - 60, h: p.h - 98 }, W = S.w;
      const { X, Y } = axes(ctx, c, box, [-10, 10], [1 - CC * 1.12, 1 + 0.004], { xt: [-10, -5, 0, 5, 10].map(v => [v, v + ""]), yt: [[0.98, "0.98"], [0.99, "0.99"], [1, "1.00"]], xlabel: tr("선 중심에서 떨어진 frequency (MHz)", "offset from the line centre (MHz)"), ylabel: "y" });
      fitTxt(ctx, tr("dip 하나: 깊이 C = 2%, noise σ = 0.1% (예시 값)", "one dip: depth C = 2%, noise σ = 0.1% (example values)"), p.x + 4, p.y + 12, p.w - 8, { color: c.ink, size: 11.5, w: "700" });
      const yv = x => 1 - CC * lor(x, W), up = [], dn = [];
      for (let i = 0; i <= 400; i++) { const x = -10 + i / 20; up.push([X(x), Y(yv(x) + SIG)]); dn.push([X(x), Y(yv(x) - SIG)]); }
      ctx.save(); ctx.fillStyle = c.muted; ctx.globalAlpha = 0.22; ctx.beginPath(); up.concat(dn.reverse()).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); ctx.restore();
      const m = []; for (let i = 0; i <= 400; i++) { const x = -10 + i / 20; m.push([X(x), Y(yv(x))]); } line(ctx, m, c.ink, 2.2);
      /* ① σ 띠 / ① the σ band */
      badge(ctx, X(6.5), Y(1 + SIG) - 12, 1, c); txt(ctx, tr("회색 띠 = ±σ", "grey band = ±σ"), X(6.5) + 12, Y(1 + SIG) - 8, { color: c.ink, size: 10.5 });
      /* ④ 깊이 C와 폭 w / ④ depth C and width w */
      arrow(ctx, X(0), Y(1), X(0), Y(1 - CC) + 2, c.ink, 1.2); txt(ctx, "C", X(0) + 5, Y(1 - CC * 0.3) + 4, { color: c.ink, size: 11.5, w: "700" });
      const yh = Y(1 - CC / 2); line(ctx, [[X(-W / 2), yh], [X(W / 2), yh]], c.ink, 1, [3, 2]); txt(ctx, "w", X(W / 2) + 8, yh + 4, { color: c.ink, size: 11.5, w: "700" });
      badge(ctx, X(0) + 22, Y(1 - CC) + 10, 4, c); txt(ctx, tr("깊고 좁을수록 가파르다", "deeper, narrower → steeper"), X(0) + 34, Y(1 - CC) + 14, { color: c.ink, size: 10.5 });
      /* ③ 가장 가파른 점 x₀ = −w/(2√3), 기울기 1.299 C/w / ③ steepest point and slope */
      const x0 = -W / (2 * Math.sqrt(3)), y0 = yv(x0), sl = 1.299 * CC / W;   /* sl = |dy/df| (1/MHz) */
      const tl = Math.min(0.006, y0 - (1 - CC) - 0.0005);   /* tangent 길이 (dip 바닥 아래로 나가지 않게) / tangent half-length (stays above the dip floor) */
      line(ctx, [[X(x0 - 0.008 / sl), Y(y0 + 0.008)], [X(x0 + tl / sl), Y(y0 - tl)]], c.sig, 1.4);
      dot(ctx, X(x0), Y(y0), 4.5, c.sig, c.ink);
      badge(ctx, p.x + 12, p.y + 30, 3, c); fitTxt(ctx, tr(`가장 가파른 점 (파란 점): 중심에서 w/(2√3), 기울기 1.299 C/w = ${(100 * sl).toFixed(2)}%/MHz`, `steepest point (blue dot): w/(2√3) from the centre, slope 1.299 C/w = ${(100 * sl).toFixed(2)}%/MHz`), p.x + 24, p.y + 34, p.w - 26, { color: c.sig, size: 10.5 });
      /* ② 삼각형: Kσ (세로) ↔ Kδf (가로), tangent 위에 / ② triangle: Kσ (vertical) ↔ Kδf (horizontal) on the tangent */
      const dfK = K * SIG / sl, xa = x0 - dfK / 2, ya = y0 + K * SIG / 2, xb = x0 + dfK / 2;
      line(ctx, [[X(xa), Y(ya)], [X(xa), Y(ya - K * SIG)], [X(xb), Y(ya - K * SIG)]], c.sig, 1.6);
      txt(ctx, `${K}σ`, X(xa) - 4, Y(ya - K * SIG / 2) + 4, { color: c.sig, size: 10.5, w: "700", align: "right" });
      txt(ctx, `${K} δf`, (X(xa) + X(xb)) / 2, Y(ya - K * SIG) + 14, { color: c.sig, size: 10.5, w: "700", align: "center" });
      badge(ctx, X(xa) - 34, Y(ya - K * SIG / 2) - 16, 2, c); }
    /* (나) ¹⁴N hyperfine 세 선 / (b) the three ¹⁴N hyperfine lines */
    { const p = P[1], box = { l: p.x + 40, t: p.y + 56, w: p.w - 50, h: p.h - 98 }, W = S.w;
      const { X, Y } = axes(ctx, c, box, [-8, 8], [-0.05, 1.3], { xt: [-8, -4, -2.16, 0, 2.16, 4, 8].map(v => [v, Math.abs(v) === 2.16 ? (v > 0 ? "+2.16" : "−2.16") : v + ""]), yt: [], xlabel: tr("선 중심에서 떨어진 frequency (MHz)", "offset from the line centre (MHz)"), ylabel: tr("빨간 빛 (model)", "red light (model)") });
      fitTxt(ctx, tr("¹⁴N hyperfine: 한 선 → 2.16 MHz 간격의 세 선 (같은 w)", "¹⁴N hyperfine: one line → three lines 2.16 MHz apart (same w)"), p.x + 4, p.y + 12, p.w - 8, { color: c.ink, size: 11.5, w: "700" });
      let mx = 0; const sum = []; for (let i = 0; i <= 320; i++) { const x = -8 + i / 20, v = [-HF, 0, HF].reduce((t, c0) => t + lor(x - c0, W), 0); mx = Math.max(mx, v); sum.push([x, v]); }
      /* dip으로 그린다: 기준선 1.1에서 아래로 / drawn as dips: down from the baseline 1.1 */
      [-HF, 0, HF].forEach((c0, k) => { const q = []; for (let i = 0; i <= 320; i++) { const x = -8 + i / 20; q.push([X(x), Y(1.1 - lor(x - c0, W) / mx)]); } line(ctx, q, c.muted, 1.1, [3, 3]); txt(ctx, `m_I = ${["−1", "0", "+1"][k]}`, X(c0) + [-14, 0, 14][k], Y(1.22) + (k === 1 ? -6 : 6), { color: c.muted, size: 10.5, align: "center" }); });
      line(ctx, sum.map(([x, v]) => [X(x), Y(1.1 - v / mx)]), c.ink, 2.4);
      badge(ctx, p.x + 12, p.y + 30, 5, c);
      fitTxt(ctx, W < 2.7 ? tr("w < 2.7 MHz: 세 선이 보인다", "w < 2.7 MHz: three lines visible") : tr("w > 2.7 MHz: 한 덩어리로 보인다", "w > 2.7 MHz: blended into one dip"), p.x + 24, p.y + 34, p.w - 26, { color: c.ink, size: 10.5, w: "600" }); }
  });
  function upd() { const df = SIG * S.w / (1.299 * CC), dB = df / GM * 1e3;
    const xs = []; for (let i = 0; i <= 2000; i++) xs.push(i / 2000 * HF); const sv = xs.map(x => [-HF, 0, HF].reduce((t, c0) => t + lor(x - c0, S.w), 0)), vis = Math.min(...sv) < Math.min(sv[0], sv[sv.length - 1]) - 1e-9;
    $("r8").textContent = `w = ${S.w.toFixed(1)} MHz: δf = σw / (1.299 C) = ${(1e3 * df).toFixed(0)} kHz → δB = δf/γ = ${dB.toFixed(2)} µT ${tr("(σ = 0.1%, C = 2%, 예시 값)", "(σ = 0.1%, C = 2%, example values)")}` +
      `\n${tr("hyperfine", "hyperfine")}: ${vis ? tr("세 선이 보인다", "three lines visible") : tr("한 덩어리로 보인다", "blended into one dip")}`; paint(f); }
  bindRange("i8w", "o8w", v => v.toFixed(1) + " MHz", v => { S.w = v; upd(); });
  S.w = +$("i8w").value; upd();
})();
