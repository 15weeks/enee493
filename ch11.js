/* 11장 QKD - I 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 11 QKD - I figures (shared by both languages). Load after assets/qlfig.js */
"use strict";
const D11 = CH11_DATA, rad = d => d * Math.PI / 180, pct = (v, d = 1) => (100 * v).toFixed(d) + "%";
/* polarization 기호: H 0°, V 90°, D 45°, A −45° / polarization glyphs */
const ANG = { H: 0, V: 90, D: 45, A: -45 };
function polGlyph(ctx, x, y, p, r, color) { const a = rad(ANG[p]); line(ctx, [[x - r * Math.cos(a), y + r * Math.sin(a)], [x + r * Math.cos(a), y - r * Math.sin(a)]], color, 2.4); }
/* 같은 basis 오류 (실제 data) / same-basis errors from the real data */
const C = D11.conf, HV = { ok: C[0][0] + C[1][1], bad: C[0][1] + C[1][0] }, DA = { ok: C[2][2] + C[3][3], bad: C[2][3] + C[3][2] };
HV.q = HV.bad / (HV.ok + HV.bad); DA.q = DA.bad / (DA.ok + DA.bad);

/* ───────────── 2절: BB84 한 줄씩 / §2 BB84 clock by clock ───────────── */
(function () {
  const S = { eve: false, seed: 11 };
  const st = (basis, bit) => (basis === 0 ? (bit ? "H" : "V") : (bit ? "D" : "A"));   // 강의 code 규칙 / course code rule
  function run(n, seed, eve) {
    const r = makeRng(seed), out = [];
    for (let i = 0; i < n; i++) {
      const ab = r.u() < 0.5 ? 1 : 0, aB = r.u() < 0.5 ? 1 : 0, ap = st(aB, ab);
      let ph = ap, eB = null;
      if (eve) { eB = r.u() < 0.5 ? 1 : 0; const eb = eB === aB ? ab : (r.u() < 0.5 ? 1 : 0); ph = st(eB, eb); }
      const pB = ph === "H" || ph === "V" ? 0 : 1, pb = ph === "H" || ph === "D" ? 1 : 0;
      const bB = r.u() < 0.5 ? 1 : 0, bb = bB === pB ? pb : (r.u() < 0.5 ? 1 : 0);
      out.push({ ab, aB, ap, eB, ph, bB, bb, bp: st(bB, bb), keep: bB === aB, err: bB === aB && bb !== ab });
    }
    return out;
  }
  const ncol = w => (w < 560 ? 10 : 16), LW = 104, RH = 26;
  const rowsOf = () => (S.eve ? ["ab", "aB", "ap", "eB", "ph", "bB", "bp", "bb", "keep"] : ["ab", "aB", "ap", "bB", "bp", "bb", "keep"]);
  const LAB = () => ({ ab: tr("Alice bit", "Alice bit"), aB: tr("Alice basis", "Alice basis"), ap: tr("보낸 photon", "photon sent"), eB: tr("Eve basis", "Eve basis"), ph: tr("Eve가 다시 보냄", "Eve resends"),
    bB: tr("Bob basis", "Bob basis"), bp: tr("Bob 결과", "Bob result"), bb: tr("Bob bit", "Bob bit"), keep: tr("남김?", "kept?") });
  const f = fig("cv2", () => rowsOf().length * RH + 34, (ctx, w, h, c) => {
    const n = ncol(w), rows = run(n, S.seed, S.eve), R = rowsOf(), L = LAB(), cw = (w - LW) / n;
    rows.forEach((d, j) => { const x = LW + j * cw;
      if (d.keep) { ctx.fillStyle = d.err ? "rgba(214,69,65,0.16)" : c.okwash; ctx.fillRect(x + 1, 4, cw - 2, R.length * RH); } });
    R.forEach((k, i) => { const y = 4 + i * RH + RH / 2;
      txt(ctx, L[k], 4, y + 4, { color: k === "eB" || k === "ph" ? c.fa : c.ink, size: 11, w: "600" });
      if (i) { ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(0, 4 + i * RH); ctx.lineTo(w, 4 + i * RH); ctx.stroke(); }
      rows.forEach((d, j) => { const x = LW + (j + 0.5) * cw;
        if (k === "ab" || k === "bb") { const show = k === "ab" || d.keep; txt(ctx, show ? String(d[k]) : "·", x, y + 5, { color: k === "bb" && d.err ? c.fa : c.ink, size: 13, align: "center", mono: true, w: "600" }); }
        else if (k === "aB" || k === "bB" || k === "eB") txt(ctx, d[k] === 0 ? "+" : "×", x, y + 5, { color: k === "eB" ? c.fa : d[k] === 0 ? c.sig : c.vio, size: 15, align: "center", w: "700" });
        else if (k === "ap" || k === "ph" || k === "bp") polGlyph(ctx, x, y, d[k], Math.min(9, cw * 0.3), k === "ph" ? c.fa : c.ink);
        else if (k === "keep") txt(ctx, d.keep ? (d.err ? "✗" : "✓") : "–", x, y + 5, { color: d.err ? c.fa : d.keep ? c.ok : c.muted, size: 13, align: "center", w: "700" }); });
    });
    txt(ctx, tr("+ = H/V basis, × = D/A basis · 초록 = basis가 같아 남김, 빨강 = 남겼는데 틀림", "+ = H/V basis, × = D/A basis · green = same basis, kept; red = kept but wrong"), 4, h - 8, { color: c.muted, size: 10.5 });
  });
  function upd() {
    const n = ncol(f.w || 800), rows = run(n, S.seed, S.eve), k = rows.filter(d => d.keep).length, e = rows.filter(d => d.err).length;
    const big = run(4000, S.seed + 7, S.eve), K = big.filter(d => d.keep).length, E = big.filter(d => d.err).length;
    $("r2").textContent = `${tr("이 표", "this table")}: ${tr(`${n}개 중 ${k}개 남김, 오류 ${e}개`, `${k} of ${n} kept, ${e} errors`)} · ${tr("4000 clock 모의", "4000-clock simulation")}: ${tr("남김", "kept")} ${pct(K / 4000)}, QBER ${pct(E / K)}` +
      (S.eve ? tr(" (Eve: 이론 25%)", " (Eve: theory 25%)") : tr(" (Eve 없음: 0%)", " (no Eve: 0%)"));
    paint(f);
  }
  $("b2new").addEventListener("click", () => { S.seed = newSeed(); upd(); });
  $("b2eve").addEventListener("click", e => { S.eve = !S.eve; setPressed(e.currentTarget, S.eve); resize(f); upd(); });
  new ResizeObserver(() => upd()).observe($("cv2"));
  upd();
})();

/* ───────────── 3절과 4절 공통: 재생 단추, 긴 글 줄바꿈 (ch12.js와 같다) / shared by §3 and §4: play button, label wrapping (same as ch12.js) ───────────── */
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

/* ───────────── 3절: mutually unbiased basis 확률표와 Poincaré sphere / §3 probability table of unbiased bases and the Poincaré sphere ───────────── */
(function () {
  const R2 = Math.SQRT1_2, ALL = ["H", "V", "D", "A", "R", "L"];
  /* Jones vector [실수부, 허수부] (4장 규칙: R = (1, −i)/√2) / Jones vectors as [re, im] (chapter 4 convention: R = (1, −i)/√2) */
  const KET = { H: [[1, 0], [0, 0]], V: [[0, 0], [1, 0]], D: [[R2, 0], [R2, 0]], A: [[R2, 0], [-R2, 0]], R: [[R2, 0], [0, -R2]], L: [[R2, 0], [0, R2]] };
  const SV = { H: [1, 0, 0], V: [-1, 0, 0], D: [0, 1, 0], A: [0, -1, 0], R: [0, 0, 1], L: [0, 0, -1] };
  const KS = { H: "(1, 0)ᵀ", V: "(0, 1)ᵀ", D: "(1, 1)ᵀ/√2", A: "(1, −1)ᵀ/√2", R: "(1, −i)ᵀ/√2", L: "(1, i)ᵀ/√2" };
  const BS = { H: "(1 0)", V: "(0 1)", D: "(1 1)/√2", A: "(1 −1)/√2", R: "(1 i)/√2", L: "(1 −i)/√2" };
  const basisOf = s => (s === "H" || s === "V" ? 0 : s === "D" || s === "A" ? 1 : 2);
  /* ⟨b|a⟩ = Σ conj(b_k) a_k */
  const ip = (b, a) => { let re = 0, im = 0; for (let k = 0; k < 2; k++) { const [br, bi] = KET[b][k], [ar, ai] = KET[a][k]; re += br * ar + bi * ai; im += br * ai - bi * ar; } return [re, im]; };
  const P = (b, a) => { const [re, im] = ip(b, a); return re * re + im * im; };
  const z = v => (Math.abs(v) < 5e-10 ? 0 : v);
  const fmtC = ([re, im]) => { re = z(re); im = z(im); if (!im) return re.toFixed(3); if (!re) return (im < 0 ? "−" : "") + Math.abs(im).toFixed(3) + "i"; return `${re.toFixed(3)} ${im < 0 ? "−" : "+"} ${Math.abs(im).toFixed(3)}i`; };
  const fmtP = p => (Math.abs(p - 0.5) < 1e-9 ? "½" : p > 0.5 ? "1" : "0");
  const dot3 = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const S = { nb: 2, shown: new Set(), cur: [0, 2], k: 0, acc: 0 };
  const names = () => ALL.slice(0, 2 * S.nb);
  const showAll = () => { const N = names().length; for (let i = 0; i < N * N; i++) S.shown.add(i); S.k = N * N; };
  let geo = null;
  /* 구 투영 (4장 5절 그림과 같은 방향) / sphere projection (same view as the chapter 4 §5 figure) */
  const YAW = -0.6, PITCH = 0.35;
  function proj(p, cx, cy, R) {
    const [x, y, zz] = p, cw = Math.cos(YAW), sw = Math.sin(YAW), cp = Math.cos(PITCH), sp = Math.sin(PITCH);
    const x1 = x * cw - y * sw, y1 = x * sw + y * cw, y2 = y1 * cp - zz * sp, z2 = y1 * sp + zz * cp;
    return [cx + x1 * R, cy - z2 * R, y2];
  }
  const f = fig("cvU", w => (w >= 640 ? 390 : 730), (ctx, w, h, c) => {
    const wide = w >= 640, NM = names(), N = NM.length, BC = [c.sig, c.vio, c.miss];
    const T = wide ? { x: 0, y: 0, w: w * 0.56, h } : { x: 0, y: 0, w, h: 390 };
    const G = wide ? { x: w * 0.56 + 14, y: 0, w: w * 0.44 - 14, h } : { x: 0, y: 400, w, h: h - 400 };
    /* (가) 확률표 / (a) the probability table */
    const LW = 54, HD = 70, cs = Math.min((T.w - LW - 6) / N, (T.h - HD - 50) / N), x0 = T.x + LW, y0 = T.y + HD;
    geo = { x0, y0, cs, N };
    wrapTxt(ctx, tr("행 = Alice가 보낸 상태, 열 = Bob의 결과, 칸 = |⟨결과|보낸 상태⟩|²", "rows = state Alice sends, columns = Bob's result, cell = |⟨result|sent⟩|²"), T.x + 2, T.y + 13, T.w - 4, 14, { color: c.muted, size: 10.5 });
    for (let g = 0; g < S.nb; g++) {
      const gx = x0 + 2 * g * cs;
      txt(ctx, ["H/V", "D/A", "R/L"][g], gx + cs, y0 - 28, { color: BC[g], size: 11.5, align: "center", w: "700" });
      line(ctx, [[gx + 4, y0 - 22], [gx + 2 * cs - 4, y0 - 22]], BC[g], 1.5);
    }
    NM.forEach((s, j) => txt(ctx, s, x0 + (j + 0.5) * cs, y0 - 7, { color: c.ink, size: 12, align: "center", w: "700" }));
    NM.forEach((s, i) => txt(ctx, s, x0 - 12, y0 + (i + 0.5) * cs + 4.5, { color: BC[basisOf(s)], size: 12, align: "right", w: "700" }));
    for (let g = 0; g < S.nb; g++) { ctx.save(); ctx.globalAlpha = 0.1; ctx.fillStyle = BC[g]; ctx.fillRect(x0 + 2 * g * cs, y0 + 2 * g * cs, 2 * cs, 2 * cs); ctx.restore(); }
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const x = x0 + j * cs, y = y0 + i * cs, p = P(NM[j], NM[i]);
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, cs - 1, cs - 1);
      if (S.shown.has(i * N + j)) {
        if (p > 0.99 || (p > 0.01 && p < 0.99)) { ctx.save(); ctx.globalAlpha = p > 0.99 ? 0.55 : 0.22; ctx.fillStyle = p > 0.99 ? c.ok : c.muted; ctx.fillRect(x + 2, y + 2, cs - 4, cs - 4); ctx.restore(); }
        txt(ctx, fmtP(p), x + cs / 2, y + cs / 2 + 5, { color: c.ink, size: cs > 44 ? 16 : 13, align: "center", w: "600" });
      } else txt(ctx, "·", x + cs / 2, y + cs / 2 + 4, { color: c.muted, size: 12, align: "center" });
    }
    if (S.cur) { const [i, j] = S.cur; ctx.strokeStyle = c.fa; ctx.lineWidth = 2.5; ctx.strokeRect(x0 + j * cs + 1.5, y0 + i * cs + 1.5, cs - 3, cs - 3); }
    wrapTxt(ctx, tr("초록 1 = 결과 확실 · 빈칸 0 · 회색 ½ = 동전 던지기 · 칸을 눌러 보라", "green 1 = certain · blank 0 · grey ½ = coin flip · click a cell"), T.x + 2, y0 + N * cs + 18, T.w - 4, 14, { color: c.muted, size: 10.5 });
    /* (나) Poincaré sphere와 고른 칸의 두 점 / (b) the Poincaré sphere with the two states of the selected cell */
    const R = Math.min(G.w * 0.34, (G.h - 110) / 2.3), cx = G.x + G.w / 2, cy = G.y + 58 + R * 1.12;
    wrapTxt(ctx, tr("Poincaré sphere (4장 5절): basis = 반대쪽 두 점, unbiased = 직각인 축", "Poincaré sphere (chapter 4 §5): a basis = two opposite points; unbiased = perpendicular axes"), G.x + 2, G.y + 13, G.w - 4, 14, { color: c.muted, size: 10.5 });
    ctx.save(); const gr = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R); gr.addColorStop(0, c.sigwash); gr.addColorStop(1, c.wash); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
    const circ = (fn, col_) => { let prev = null; for (let k = 0; k <= 96; k++) { const t = k / 96 * 2 * Math.PI, p = proj(fn(t), cx, cy, R); if (prev) line(ctx, [[prev[0], prev[1]], [p[0], p[1]]], col_, p[2] > 0 ? 0.6 : 1.1, p[2] > 0 ? [3, 3] : null); prev = p; } };
    circ(t => [Math.cos(t), Math.sin(t), 0], c.muted); circ(t => [Math.cos(t), 0, Math.sin(t)], c.line); circ(t => [0, Math.cos(t), Math.sin(t)], c.line);
    [["H", "V", 0], ["D", "A", 1], ["R", "L", 2]].forEach(([a, b, g]) => { const on = g < S.nb, p1 = proj(SV[a], cx, cy, R), p2 = proj(SV[b], cx, cy, R);
      line(ctx, [[p1[0], p1[1]], [p2[0], p2[1]]], on ? BC[g] : c.line, on ? 1.4 : 0.8, [4, 3]);
      [a, b].forEach(s => { const q = proj(SV[s].map(v => v * 1.16), cx, cy, R); txt(ctx, s, q[0], q[1] + 4, { color: on ? BC[g] : c.muted, size: 12, w: "700", align: "center" }); }); });
    if (S.cur) {
      const a = NM[S.cur[0]], b = NM[S.cur[1]], va = SV[a], vb = SV[b], th = Math.acos(Math.max(-1, Math.min(1, dot3(va, vb))));
      const o = proj([0, 0, 0], cx, cy, R), pa = proj(va, cx, cy, R), pb = proj(vb, cx, cy, R);
      /* 두 점 사이 각의 호 / arc for the angle between the two points */
      if (th > 0.01) {
        const perp = Math.abs(th - Math.PI) < 0.01 ? (basisOf(a) === 2 ? [0, 1, 0] : [0, 0, 1]) : null, pts = [];
        for (let k = 0; k <= 40; k++) { const t = k / 40; let v;
          if (perp) v = va.map((x, m) => Math.cos(Math.PI * t) * x + Math.sin(Math.PI * t) * perp[m]);
          else v = va.map((x, m) => (Math.sin((1 - t) * th) * x + Math.sin(t * th) * vb[m]) / Math.sin(th));
          const q = proj(v.map(x => x * 0.42), cx, cy, R); pts.push([q[0], q[1]]); }
        line(ctx, pts, c.fa, 2);
        const mid = pts[20], dx = mid[0] - o[0], dy = mid[1] - o[1], dl = Math.hypot(dx, dy) || 1;
        txt(ctx, `${Math.round(th * 180 / Math.PI)}°`, mid[0] + dx / dl * 14, mid[1] + dy / dl * 14 + 4, { color: c.fa, size: 11.5, align: "center", w: "700", mono: true });
      }
      arrow(ctx, o[0], o[1], pa[0], pa[1], c.ink, 2.2); arrow(ctx, o[0], o[1], pb[0], pb[1], BC[basisOf(b)], 2.2);
      dot(ctx, pa[0], pa[1], 5, c.ink, c.bg); dot(ctx, pb[0], pb[1], 5, BC[basisOf(b)], c.bg);
      const p = P(b, a);
      txt(ctx, tr(`보낸 ${a} (검정), 결과 ${b} (색)`, `sent ${a} (black), result ${b} (colour)`), cx, cy + R * 1.12 + 22, { color: c.ink, size: 11, align: "center" });
      txt(ctx, `P = (1 + cos ${Math.round(th * 180 / Math.PI)}°)/2 = ${p.toFixed(3)}`, cx, cy + R * 1.12 + 40, { color: c.ink, size: 12, align: "center", mono: true, w: "600" });
    }
  });
  function upd(repaint = true) {
    const NM = names(), N = NM.length; let s = "";
    if (S.cur) {
      const a = NM[S.cur[0]], b = NM[S.cur[1]], v = ip(b, a), p = P(b, a), th = Math.round(Math.acos(Math.max(-1, Math.min(1, dot3(SV[a], SV[b])))) * 180 / Math.PI);
      const conj = b === "R" ? "−i → +i" : b === "L" ? "+i → −i" : "";
      s += `${tr(`보낸 상태 ${a}, Bob의 결과 ${b}`, `Alice sends ${a}, Bob's result ${b}`)}: ⟨${b}|${a}⟩ = ${BS[b]} · ${KS[a]} = ${fmtC(v)} → P = |${fmtC(v)}|² = ${p.toFixed(3)}` +
        (conj ? tr(` (bra = ket의 complex conjugate를 행으로: ${conj})`, ` (the bra is the ket's row, complex-conjugated: ${conj})`) : "") + "\n";
      s += `${tr(`구 위에서 ${a}–${b} 사이 각 ${th}°`, `On the sphere ${a} and ${b} are ${th}° apart`)} → (1 + cos ${th}°)/2 = ${((1 + Math.cos(th * Math.PI / 180)) / 2).toFixed(3)} · ` +
        (basisOf(a) === basisOf(b) ? tr("같은 basis: 결과가 확실하다", "same basis: the result is certain") : tr("다른 basis: 동전 던지기, Alice의 bit에 대한 정보 없음", "other basis: a coin flip, no information about Alice's bit")) + "\n";
    }
    s += S.nb === 2 ? tr("basis 2개 (BB84): 남김 ½ · sifting 전 오류 25% · basis를 찍는 Eve도 25% 틀림 · 모두 가로채 다시 보내면 QBER 25%", "2 bases (BB84): kept ½ · error before sifting 25% · Eve guessing bases is 25% wrong · full intercept-resend QBER 25%")
      : tr("basis 3개 (six-state): 남김 ⅓ · sifting 전 오류 33.3% · basis를 찍는 Eve는 33.3% 틀림 · 모두 가로채 다시 보내면 QBER 33.3%", "3 bases (six-state): kept ⅓ · error before sifting 33.3% · Eve guessing bases is 33.3% wrong · full intercept-resend QBER 33.3%");
    if (S.shown.size < N * N) s += `\n${tr("채운 칸", "cells filled")} ${S.shown.size} / ${N * N}`;
    $("rU").textContent = s; if (repaint) paint(f);
  }
  /* 다 채운 표에서 ▶을 누르면 비우고 다시 채운다 / pressing ▶ on a full table clears it and fills it again */
  const btn = $("bUplay");
  btn.addEventListener("click", () => { if (!pl.on && S.shown.size >= names().length ** 2) { S.shown.clear(); S.k = 0; S.acc = 0; S.cur = null; } });
  const pl = playLoop(f, btn, dt => {
    const N = names().length;
    if (REDUCED) { showAll(); S.cur = [0, 2]; upd(false); return false; }
    S.acc += dt;
    while (S.acc >= 0.3 && S.k < N * N) { S.acc -= 0.3; S.shown.add(S.k); S.cur = [Math.floor(S.k / N), S.k % N]; S.k++; }
    upd(false); return S.k < N * N;
  }, [tr("▶ 표 채우기", "▶ Fill the table"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  /* 칸을 누르면 그 칸의 계산 / click a cell for its arithmetic */
  f.cv.style.cursor = "pointer";
  f.cv.addEventListener("click", ev => {
    if (!geo) return; const r = f.cv.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    const j = Math.floor((x - geo.x0) / geo.cs), i = Math.floor((y - geo.y0) / geo.cs);
    if (i >= 0 && j >= 0 && i < geo.N && j < geo.N) { S.cur = [i, j]; S.shown.add(i * geo.N + j); upd(); }
  });
  bindSeg("gUb", v => { pl.stop(); S.nb = +v; S.shown.clear(); showAll(); S.cur = S.nb === 3 ? [2, 4] : [0, 2]; upd(); });
  showAll(); upd();
})();

/* ───────────── 4절 (1): H와 V를 복사하는 기계 / §4 (1) a machine that copies H and V ───────────── */
(function () {
  const S = { st: 4, th: 45, t: 1 };
  const amp = th => { const c_ = Math.cos(rad(th)), s_ = Math.sin(rad(th)); return { m: [c_, 0, 0, s_], q: [c_ * c_, c_ * s_, c_ * s_, s_ * s_], fj: (c_ ** 3 + s_ ** 3) ** 2, f1: c_ ** 4 + s_ ** 4 }; };
  const thOf = () => (S.st === 1 ? 0 : S.st === 2 ? 90 : S.st === 3 ? 45 : S.th);
  const z = v => (Math.abs(v) < 5e-4 ? 0 : v);
  const v4 = a => "(" + a.map(x => z(x).toFixed(3)).join(", ") + ")";
  let raf = 0;
  /* 5단계: Eve가 BB84에 이 기계를 쓸 때 / step 5: Eve uses the machine on BB84 */
  function drawEve(ctx, w, h, c, wide) {
    const L = wide ? { x: 0, y: 0, w: w * 0.56, h } : { x: 0, y: 0, w, h: 330 };
    const Rp = wide ? { x: w * 0.56 + 18, y: 0, w: w * 0.44 - 18, h } : { x: 0, y: 340, w, h: h - 340 };
    const cols = [tr("보냄", "sent"), tr("기계가 만듦", "machine makes"), tr("Bob의 photon만", "Bob's photon alone"), tr("Bob 오류", "Bob's error"), tr("Eve가 아는 것", "Eve learns")];
    const rows = [["H", "HH", "H", "0", tr("bit 그대로", "the bit")], ["V", "VV", "V", "0", tr("bit 그대로", "the bit")],
      ["D", "(DD + AA)/√2", tr("unpolarized", "unpolarized"), "½", tr("없음", "nothing")], ["A", "(DA + AD)/√2", tr("unpolarized", "unpolarized"), "½", tr("없음", "nothing")]];
    const cw = [0.11, 0.27, 0.24, 0.16, 0.22].map(v => v * (L.w - 8)), xs = []; let acc = L.x + 4; cw.forEach(v => { xs.push(acc); acc += v; });
    const top = L.y + 30, RH = 44;
    txt(ctx, tr("Eve는 photon 2를 갖고, photon 1을 Bob에게 보낸다", "Eve keeps photon 2 and sends photon 1 to Bob"), L.x + 4, L.y + 14, { color: c.muted, size: 10.5 });
    cols.forEach((s, k) => wrapTxt(ctx, s, xs[k] + 4, top + 12, cw[k] - 8, 13, { color: c.muted, size: 10.5, w: "600" }));
    rows.forEach((r, i) => { const y = top + 34 + i * RH, bad = i >= 2;
      ctx.fillStyle = bad ? "rgba(214,69,65,0.10)" : c.okwash; ctx.fillRect(L.x + 2, y, L.w - 4, RH - 4);
      r.forEach((s, k) => txt(ctx, s, xs[k] + 4, y + RH / 2 + 2, { color: k === 3 && bad ? c.fa : c.ink, size: k === 1 ? 10.5 : k === 3 ? 13 : 11.5, mono: k === 1, w: k === 0 || k === 3 ? "700" : "400" })); });
    wrapTxt(ctx, tr("D, A: 두 photon은 entangled. Bob의 photon만 보면 H/V 반반이라 D/A로 측정하면 절반이 틀린다.", "D, A: the two photons are entangled. Bob's photon alone is half H, half V, so in D/A he is wrong half the time."),
      L.x + 4, top + 34 + 4 * RH + 14, L.w - 8, 14, { color: c.muted, size: 10.5 });
    /* 막대: basis마다 Bob 오류와 Eve 정보 / bars: Bob's error and Eve's information per basis */
    const box = { l: Rp.x + 44, t: Rp.y + 40, w: Rp.w - 56, h: Rp.h - 40 - 62 };
    const { X, Y } = axes(ctx, c, box, [0, 2], [0, 1.05], { xt: [[0.5, tr("H/V bit", "H/V bits")], [1.5, tr("D/A bit", "D/A bits")]], yt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), grid: true });
    [[0, 1], [0.5, 0]].forEach(([e, k], g) => { const bw = box.w / 2 * 0.28;
      [[e, c.fa, X(g + 0.5) - bw - 3], [k, c.vio, X(g + 0.5) + 3]].forEach(([v, col_, x]) => { if (v > 0) { ctx.fillStyle = col_; ctx.globalAlpha = 0.85; ctx.fillRect(x, Y(v), bw, Y(0) - Y(v)); ctx.globalAlpha = 1; }
        txt(ctx, v === 0.5 ? "½" : String(v), x + bw / 2, Y(v) - 5, { color: col_, size: 13, align: "center", w: "700" }); }); });
    line(ctx, [[box.l, Y(0.25)], [box.l + box.w, Y(0.25)]], c.fa, 1.4, [5, 4]); line(ctx, [[box.l, Y(0.5)], [box.l + box.w, Y(0.5)]], c.vio, 1.4, [5, 4]);
    txt(ctx, "QBER 25%", box.l + box.w - 2, Y(0.25) + 13, { color: c.fa, size: 10.5, align: "right", w: "600" });
    txt(ctx, "I_AE = 0.5", box.l + box.w - 2, Y(0.5) - 5, { color: c.vio, size: 10.5, align: "right", w: "600" });
    wrapTxt(ctx, tr("빨강 = Bob의 오류 비율, 보라 = Eve가 아는 정보 (bit), 점선 = sifting한 key 평균", "red = Bob's error rate, violet = what Eve knows (bits), dashed = sifted-key average"), Rp.x + 4, Rp.y + 13, Rp.w - 8, 13, { color: c.muted, size: 10.5 });
  }
  const f = fig("cvK", w => (w >= 620 ? 370 : 700), (ctx, w, h, c) => {
    const wide = w >= 620;
    if (S.st === 5) { drawEve(ctx, w, h, c, wide); return; }
    const L = wide ? { x: 0, y: 0, w: w * 0.54, h } : { x: 0, y: 0, w, h: 360 };
    const Rp = wide ? { x: w * 0.54 + 18, y: 0, w: w * 0.46 - 18, h } : { x: 0, y: 370, w, h: h - 370 };
    const th = thOf(), A_ = amp(th);
    /* 위: 기계 그림 / top: the machine */
    const bx = L.x + L.w / 2, by = L.y + 44;
    ctx.fillStyle = c.wash; ctx.fillRect(bx - 38, by - 26, 76, 52); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.4; ctx.strokeRect(bx - 38, by - 26, 76, 52);
    txt(ctx, "Û", bx, by + 3, { color: c.ink, size: 18, align: "center", w: "700" });
    txt(ctx, tr("H, V 복사기", "H/V copier"), bx, by + 19, { color: c.muted, size: 9.5, align: "center" });
    const xi = Math.max(L.x + 40, bx - 150), xo = Math.min(L.x + L.w - 70, bx + 150);
    [[by - 13, "ψ"], [by + 13, "e"]].forEach(([y, s]) => { arrow(ctx, xi + 22, y, bx - 40, y, c.muted, 1.3); txt(ctx, s, xi - 4, y + 5, { color: c.ink, size: 13, align: "right", w: "700", mono: true }); });
    const gx = xi + 10, gy = by - 13, gr = 8, ga = rad(th); line(ctx, [[gx - gr * Math.cos(ga), gy + gr * Math.sin(ga)], [gx + gr * Math.cos(ga), gy - gr * Math.sin(ga)]], c.fa, 2.4);
    txt(ctx, `θ = ${th}°`, gx, by - 27, { color: c.fa, size: 10.5, align: "center", mono: true });
    txt(ctx, tr("빈 photon", "blank"), xi - 18, by + 17, { color: c.muted, size: 9.5, align: "right" });
    [[by - 13, "1"], [by + 13, "2"]].forEach(([y, s]) => { arrow(ctx, bx + 40, y, xo - 4, y, c.muted, 1.3); txt(ctx, "photon " + s, xo, y + 4, { color: c.ink, size: 10.5 }); });
    /* 막대: 기계가 만드는 것 vs 진짜 복사 / bars: what the machine makes vs two true copies */
    const box = { l: L.x + 42, t: L.y + 96, w: L.w - 52, h: L.h - 96 - 54 };
    const { X, Y } = axes(ctx, c, box, [0, 4], [-1, 1], { xt: [[0.5, "HH"], [1.5, "HV"], [2.5, "VH"], [3.5, "VV"]], yt: [-1, -0.5, 0, 0.5, 1].map(v => [v, v.toFixed(1)]), ylabel: "amplitude" });
    line(ctx, [[box.l, Y(0)], [box.l + box.w, Y(0)]], c.muted, 1);
    for (let k = 0; k < 4; k++) { const bw = box.w / 4 * 0.3, xm = X(k + 0.5);
      [[A_.m[k], c.miss, xm - bw - 2], [A_.q[k], c.sig, xm + 2]].forEach(([v, col_, x]) => { v = z(v); if (!v) return;
        ctx.fillStyle = col_; ctx.globalAlpha = 0.85; ctx.fillRect(x, Math.min(Y(v), Y(0)), bw, Math.abs(Y(v) - Y(0))); ctx.globalAlpha = 1;
        if (bw >= 15) txt(ctx, v.toFixed(2), x + bw / 2, v > 0 ? Y(v) - 4 : Y(v) + 12, { color: col_, size: 9.5, align: "center", mono: true }); }); }
    wrapTxt(ctx, tr("주황 = 기계가 만드는 것 · 파랑 = 진짜 복사 두 개 ψ⊗ψ", "orange = what the machine makes · blue = two true copies ψ⊗ψ"), L.x + 4, L.y + L.h - 14, L.w - 8, 13, { color: c.muted, size: 10.5 });
    /* 오른쪽: fidelity를 점으로, 4단계부터 곡선으로 / right: fidelity as points, as curves from step 4 */
    const bx2 = { l: Rp.x + 44, t: Rp.y + 56, w: Rp.w - 64, h: Rp.h - 56 - 54 };
    const g = axes(ctx, c, bx2, [0, 180], [0, 1.05], { xt: [[0, "0° H"], [45, "45° D"], [90, "90° V"], [135, "135° A"], [180, "180°"]], yt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), xlabel: tr("입력 각 θ", "input angle θ"), ylabel: "fidelity" });
    wrapTxt(ctx, tr("보라 = 두 photon이 ψ⊗ψ로 통과할 확률 · 회색 점선 = photon 하나씩 ψ로 통과할 확률", "violet = both photons pass as ψ⊗ψ · grey dashed = each photon alone passes as ψ"), Rp.x + 4, Rp.y + 13, Rp.w - 8, 13, { color: c.muted, size: 10.5 });
    if (S.st >= 4) {
      const tm = 180 * S.t, pj = [], p1 = [];
      for (let i = 0; i <= 360; i++) { const t = i / 2; if (t > tm) break; const a = amp(t); pj.push([g.X(t), g.Y(a.fj)]); p1.push([g.X(t), g.Y(a.f1)]); }
      if (pj.length > 1) { line(ctx, p1, c.muted, 1.6, [5, 4]); line(ctx, pj, c.vio, 2.4); }
      if (S.t >= 1) { dot(ctx, g.X(th), g.Y(A_.f1), 4.5, c.muted, c.ink); dot(ctx, g.X(th), g.Y(A_.fj), 6, c.vio, c.ink);
        const lo = A_.fj < 0.6; txt(ctx, A_.fj.toFixed(3), g.X(th) + (th > 140 ? -10 : 10), g.Y(A_.fj) + (lo ? 18 : -10), { color: c.vio, size: 11, mono: true, w: "700", align: th > 140 ? "right" : "left" }); }
    }
    [[0, 1, 1, "H: 1"], [90, 1, 2, "V: 1"], [45, 0.5, 3, "D: 0.5"]].forEach(([t, v, k, s]) => { if (S.st >= k) {
      ctx.fillStyle = c.vio; ctx.fillRect(g.X(t) - 5, g.Y(v) - 5, 10, 10); ctx.strokeStyle = c.ink; ctx.lineWidth = 1; ctx.strokeRect(g.X(t) - 5, g.Y(v) - 5, 10, 10);
      if (S.st <= 3) txt(ctx, s, g.X(t) + (t === 0 ? 9 : 0), g.Y(v) + (v > 0.9 ? 18 : -10), { color: c.vio, size: 11, mono: true, w: "700", align: t === 0 ? "left" : "center" }); } });
  });
  const STEP = {
    1: () => tr("1단계 · H 복사. 기계는 이렇게 만들어졌다: (1, 0) ⊗ (r, s) = (r, s, 0, 0) → (1, 0, 0, 0) = HH. 주황과 파랑 막대가 같다: fidelity 1.",
      "Step 1 · Copy H. The machine is built to do this: (1, 0) ⊗ (r, s) = (r, s, 0, 0) → (1, 0, 0, 0) = HH. Orange and blue bars agree: fidelity 1."),
    2: () => tr("2단계 · V 복사. (0, 1) ⊗ (r, s) = (0, 0, r, s) → (0, 0, 0, 1) = VV. 이것도 완벽하다. H와 V는 orthogonal이라 이런 기계가 있을 수 있다 (아래의 일반 증명).",
      "Step 2 · Copy V. (0, 1) ⊗ (r, s) = (0, 0, r, s) → (0, 0, 0, 1) = VV. Also perfect: H and V are orthogonal, so such a machine can exist (general proof below)."),
    3: () => tr("3단계 · D = (H + V)/√2를 넣는다. 기계는 matrix라 H와 V에 따로 작용한다: (HH + VV)/√2 = (0.707, 0, 0, 0.707). 진짜 복사는 D⊗D = (0.500, 0.500, 0.500, 0.500). 기계가 만든 것은 entangled pair (Bell state φ⁺)이지 D photon 두 개가 아니다: fidelity |⟨DD|out⟩|² = 0.500.",
      "Step 3 · Feed D = (H + V)/√2. The machine is a matrix, so it acts on H and V separately: (HH + VV)/√2 = (0.707, 0, 0, 0.707). Two copies would be D⊗D = (0.500, 0.500, 0.500, 0.500). It made an entangled pair (the Bell state φ⁺), not two D photons: fidelity |⟨DD|out⟩|² = 0.500."),
    4: () => { const th = S.th, a = amp(th);
      return tr(`4단계 · 아무 각 θ: ψ = (cos θ, sin θ). 기계: (cos θ, 0, 0, sin θ). 진짜 복사: (cos²θ, cos θ sin θ, cos θ sin θ, sin²θ). HV, VH 막대는 cos θ sin θ = 0, 즉 θ = 0°, 90°, 180°에서만 맞는다.`,
        `Step 4 · Any angle θ: ψ = (cos θ, sin θ). Machine: (cos θ, 0, 0, sin θ). Two copies: (cos²θ, cos θ sin θ, cos θ sin θ, sin²θ). The HV and VH bars can only agree where cos θ sin θ = 0: θ = 0°, 90°, 180°.`) +
        `\nθ = ${th}°: ${tr("기계", "machine")} ${v4(a.m)}, ${tr("복사", "copies")} ${v4(a.q)} → fidelity (cos³θ + sin³θ)² = ${a.fj.toFixed(3)}, ${tr("photon 하나씩", "each photon alone")} cos⁴θ + sin⁴θ = ${a.f1.toFixed(3)}` +
        (Math.abs(th - 135) < 0.5 ? tr(" · A: (HH − VV)/√2 = (DA + AD)/√2라 AA가 전혀 없다", " · A: (HH − VV)/√2 = (DA + AD)/√2 contains no AA at all") : ""); },
    5: () => tr("5단계 · Eve가 이 기계를 line에 넣고 photon 2를 갖는다. H, V: Bob의 photon은 그대로 (오류 0%), Eve의 복사는 완벽하다. D, A: Bob의 photon만 보면 unpolarized라 D/A에서 절반이 틀리고, Eve의 photon은 Alice의 bit에 대해 아무것도 알려 주지 않는다. sifting한 key: QBER = ½ × 0 + ½ × ½ = 25%, I_AE = ½ × 1 + ½ × 0 = 0.5 bit. 모두 가로채 다시 보내기와 같은 점이다 (12장 9절). 13% 경보가 울린다.",
      "Step 5 · Eve puts the machine on the line and keeps photon 2. H, V: Bob's photon is untouched (0% error) and Eve's copy is perfect. D, A: Bob's photon alone is unpolarized, so in D/A he is wrong half the time, and Eve's photon tells her nothing about Alice's bit. Sifted key: QBER = ½ × 0 + ½ × ½ = 25%, I_AE = ½ × 1 + ½ × 0 = 0.5 bit, the same point as full intercept-resend (chapter 12 §9). The 13% alarm goes off.")
  };
  function grow() { /* 4단계 곡선은 그려지듯 나타난다 / the step-4 curves appear as if being drawn */
    cancelAnimationFrame(raf); if (REDUCED || S.st !== 4) { S.t = 1; paint(f); return; }
    S.t = 0; const t0 = performance.now();
    const loop = t => { S.t = Math.min(1, (t - t0) / 1200); paint(f); if (S.t < 1) raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
  }
  function upd() { $("rK").textContent = STEP[S.st](); paint(f); }
  const syncSeg = () => document.querySelectorAll("#gKstep button").forEach(b => setPressed(b, +b.dataset.v === S.st));
  bindSeg("gKstep", v => { S.st = +v; upd(); grow(); });
  bindRange("iKt", "oKt", v => v + "°", v => { S.th = v; if (S.st !== 4) { S.st = 4; syncSeg(); S.t = 1; } upd(); });
  S.th = +$("iKt").value; upd();
})();

/* ───────────── 4절 (2): 일반 증명, overlap은 제곱이 될 수 없다 / §4 (2) the general proof: an overlap cannot become its square ───────────── */
(function () {
  const S = { d: 45, dir: 1 };
  const f = fig("cvP", w => (w >= 620 ? 340 : 640), (ctx, w, h, c) => {
    const wide = w >= 620, x = Math.cos(rad(S.d)), x2 = x * x, d2 = Math.acos(Math.min(1, x2)) * 180 / Math.PI;
    const L = wide ? { x: 0, y: 0, w: w * 0.44, h } : { x: 0, y: 0, w, h: 310 };
    const Rp = wide ? { x: w * 0.44 + 18, y: 0, w: w * 0.56 - 18, h } : { x: 0, y: 320, w, h: h - 320 };
    /* (가) 각도 그림 / (a) the angle picture */
    wrapTxt(ctx, tr("주황 = 어떤 unitary도 지키는 각 · 파랑 = 복사 두 개가 가져야 할 각", "orange = the angle any unitary keeps · blue = the angle two copies need"), L.x + 4, L.y + 13, L.w - 8, 13, { color: c.muted, size: 10.5 });
    const ox = L.x + 34, oy = L.y + L.h - 34, Rr = Math.min(L.w - 100, L.h - 92);
    ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(ox, oy, Rr, -Math.PI / 2 - 0.05, 0.03); ctx.stroke();
    line(ctx, [[ox, oy], [ox + Rr + 12, oy]], c.line, 1); line(ctx, [[ox, oy], [ox, oy - Rr - 12]], c.line, 1);
    const end = (deg, r) => [ox + r * Math.cos(rad(deg)), oy - r * Math.sin(rad(deg))];
    const arcA = (deg, r, col_) => { ctx.strokeStyle = col_; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(ox, oy, r, -rad(deg), 0); ctx.stroke(); };
    arcA(S.d, Rr * 0.3, c.miss); arcA(d2, Rr * 0.5, c.sig);
    const e1 = end(d2, Rr); line(ctx, [[ox, oy], e1], c.sig, 2, [6, 4]);
    arrow(ctx, ox, oy, ox + Rr, oy, c.ink, 2.2); const e0 = end(S.d, Rr); arrow(ctx, ox, oy, e0[0], e0[1], c.ink, 2.2);
    txt(ctx, "ψ, ψψ", ox + Rr + 6, oy - 6, { color: c.ink, size: 12, w: "700" });
    const lb = (deg, r, s, col_) => { const p = end(deg, r); txt(ctx, s, p[0], p[1] + 4, { color: col_, size: 12, w: "700", align: "center" }); };
    lb(S.d, Rr + 14, "φ", c.ink); if (d2 - S.d > 4) lb(d2, Rr + 16, "φφ", c.sig);
    /* 각의 값은 오른쪽 위 구석에 / angle values in the top-right corner */
    const ds = S.d.toFixed(S.d % 1 ? 1 : 0);
    txt(ctx, tr(`ψ와 φ: ${ds}°`, `ψ and φ: ${ds}°`), L.x + L.w - 4, L.y + 50, { color: c.miss, size: 11.5, w: "700", align: "right" });
    txt(ctx, tr(`복사 ψψ와 φφ: ${d2.toFixed(1)}°`, `copies ψψ and φφ: ${d2.toFixed(1)}°`), L.x + L.w - 4, L.y + 68, { color: c.sig, size: 11.5, w: "700", align: "right" });
    /* (나) 복사 뒤 overlap vs 복사 전 overlap / (b) overlap after versus overlap before */
    wrapTxt(ctx, tr("초록 원 = 복사할 수 있는 두 경우뿐: x = 0 (orthogonal), x = 1 (같은 상태)", "green circles = the only copyable pairs: x = 0 (orthogonal) and x = 1 (the same state)"), Rp.x + 4, Rp.y + 13, Rp.w - 8, 13, { color: c.muted, size: 10.5 });
    const box = { l: Rp.x + 46, t: Rp.y + 44, w: Rp.w - 60, h: Rp.h - 44 - 54 };
    const g = axes(ctx, c, box, [0, 1], [0, 1.02], { xt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), yt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), xlabel: tr("복사 전 overlap x = ⟨ψ|φ⟩", "overlap before, x = ⟨ψ|φ⟩"), ylabel: tr("뒤의 overlap", "overlap after") });
    line(ctx, [[g.X(0), g.Y(0)], [g.X(1), g.Y(1)]], c.miss, 2.4);
    const q = []; for (let i = 0; i <= 100; i++) { const u = i / 100; q.push([g.X(u), g.Y(u * u)]); } line(ctx, q, c.sig, 2.4);
    txt(ctx, tr("y = x: 어떤 unitary든", "y = x: any unitary"), g.X(0.04), g.Y(0.42), { color: c.miss, size: 11, w: "700" });
    txt(ctx, tr("y = x²: 복사 두 개", "y = x²: two copies"), g.X(0.97), g.Y(0.4), { color: c.sig, size: 11, w: "700", align: "right" });
    [[0, 0], [1, 1]].forEach(([u, v]) => { ctx.strokeStyle = c.ok; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(g.X(u), g.Y(v), 8, 0, 7); ctx.stroke(); });
    if (x - x2 > 0.004) line(ctx, [[g.X(x), g.Y(x)], [g.X(x), g.Y(x2)]], c.fa, 2.2);
    dot(ctx, g.X(x), g.Y(x), 6, c.miss, c.ink); dot(ctx, g.X(x), g.Y(x2), 6, c.sig, c.ink);
    txt(ctx, `${tr("차이", "gap")} x − x² = ${(x - x2).toFixed(3)}`, box.l + 8, box.t + 14, { color: c.fa, size: 11, mono: true, w: "700" });
  });
  function upd(repaint = true) {
    const x = Math.cos(rad(S.d)), x2 = x * x, d2 = Math.acos(Math.min(1, x2)) * 180 / Math.PI, ds = S.d.toFixed(S.d % 1 ? 1 : 0);
    let s = `${tr("두 상태 사이 각", "angle between the states")} ${ds}°: ${tr("복사 전", "before")} x = ⟨ψ|φ⟩ = cos ${ds}° = ${x.toFixed(3)}. ` +
      tr(`어떤 unitary를 지나도 두 출력의 overlap은 ${x.toFixed(3)} (각 ${ds}°) 그대로다. 복사 두 개라면 x² = ${x2.toFixed(3)} (각 ${d2.toFixed(1)}°)이어야 한다.`,
        `After any unitary the two outputs still overlap by ${x.toFixed(3)} (angle ${ds}°). Two copies would need x² = ${x2.toFixed(3)} (angle ${d2.toFixed(1)}°).`);
    s += "\n" + (x > 0.9995 ? tr("x = 1 = x²: 같은 상태. 이미 아는 상태는 얼마든지 복사할 수 있다.", "x = 1 = x²: the same state. A state you already know can be copied as often as you like.")
      : x < 0.0005 ? tr("x = 0 = x²: orthogonal 상태 (예: H와 V). 위 단계의 H/V 복사기가 바로 이것을 한다.", "x = 0 = x²: orthogonal states (e.g. H and V). The H/V copier in the steps above does exactly this.")
      : tr(`${x.toFixed(3)} ≠ ${x2.toFixed(3)}: 이 두 상태를 모두 복사하는 기계는 없다.`, `${x.toFixed(3)} ≠ ${x2.toFixed(3)}: no machine copies both of these states.`));
    $("rP").textContent = s; if (repaint) paint(f);
  }
  const sl = bindRange("iPd", "oPd", v => v.toFixed(1) + "°", v => { S.d = v; syncSeg(); upd(); });
  const syncSeg = () => document.querySelectorAll("#gPd button").forEach(b => setPressed(b, Math.abs(+b.dataset.v - S.d) < 1e-9));
  const setD = v => { S.d = v; sl.value = String(v); $("oPd").textContent = v.toFixed(1) + "°"; syncSeg(); };
  bindSeg("gPd", v => { pl.stop(); setD(+v); upd(); });
  /* ▶: 각을 0°와 90° 사이에서 오간다 (움직임 줄이기면 다음 짝으로) / ▶ sweeps the angle between 0° and 90° (reduced motion: jump to the next pair) */
  const pl = playLoop(f, $("bPplay"), dt => {
    if (REDUCED) { setD(S.d < 45 ? 45 : S.d < 90 ? 90 : 0); upd(false); return false; }
    let d = S.d + S.dir * 24 * dt; if (d >= 90) { d = 90; S.dir = -1; } if (d <= 0) { d = 0; S.dir = 1; }
    setD(d); upd(false); return true;
  }, [tr("▶ 각 훑기", "▶ Sweep"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  S.d = +sl.value; upd();
})();

/* ───────────── 5절: Eve의 흔적 / §5 Eve's fingerprint ───────────── */
(function () {
  const S = { f: 0.4, a: 0, p: 0 }, Q = p => 0.5 - Math.cos(rad(p)) ** 2 / 4;
  const normal = [[0.009, "run 1"], [0.013, "run 2"], [0.009, "run 5"], [D11.qberAll, "2025-10-27"]];
  /* basis마다 오류 (Intro slide 51; tools/ch11_theory_numbers.py) / error in each basis */
  const QHV = (a, p) => (1 - Math.cos(rad(p)) ** 2 * Math.cos(rad(2 * a)) ** 2) / 2, QDA = (a, p) => (1 - Math.cos(rad(p)) ** 2 * Math.sin(rad(2 * a)) ** 2) / 2;
  /* 넓으면 위 두 칸 + 아래 한 칸, 좁으면 세 칸을 위아래로 / wide: two panels on top and one below; narrow: three stacked */
  const f = fig("cv3", w => (stacked(w, 240, 2, 24) ? 840 : 550), (ctx, w, h, c) => {
    const P = stacked(w, 240, 2, 24) ? panels(w, h, 3, 24, 9999) : [...panels(w, 290, 2, 24, 240), { x: 0, y: 300, w, h: h - 300 }];
    { const p = P[0], box = { l: p.x + 44, t: p.y + 24, w: p.w - 62, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [0, 1], [0, 0.3], { xt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), yt: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3].map(v => [v, pct(v, 0)]), xlabel: tr("가로챈 비율 f", "fraction intercepted f"), ylabel: "QBER" });
      line(ctx, [[box.l, Y(0.13)], [box.l + box.w, Y(0.13)]], c.fa, 1.4, [5, 4]); txt(ctx, tr("수업 경보 13%", "course alarm 13%"), box.l + box.w - 4, Y(0.13) - 5, { color: c.fa, size: 10, align: "right" });
      line(ctx, [[box.l, Y(0.11)], [box.l + box.w, Y(0.11)]], c.muted, 1.2, [2, 3]); txt(ctx, tr("교과서 한계 ~11%", "textbook limit ~11%"), box.l + box.w - 4, Y(0.11) + 13, { color: c.muted, size: 10, align: "right" });
      line(ctx, [[X(0), Y(0)], [X(1), Y(0.25)]], c.vio, 2.2);
      normal.forEach(([v]) => dot(ctx, X(0) + 6, Y(v), 4, c.ok, c.ink));
      dot(ctx, X(S.f), Y(S.f / 4), 6, c.vio, c.ink);
      txt(ctx, tr("초록 = 실제 정상 run", "green = real normal runs"), box.l + 14, box.t + 10, { color: c.muted, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 24, w: p.w - 62, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [0, 90], [0, 0.55], { xt: [0, 15, 30, 45, 60, 75, 90].map(v => [v, v + "°"]), yt: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => [v, pct(v, 0)]), xlabel: tr("polarizer 상태의 위도 ψ", "latitude ψ of the polarizer state"), ylabel: "QBER" });
      line(ctx, [[box.l, Y(0.47)], [box.l + box.w, Y(0.47)]], c.fa, 1.4, [5, 4]); txt(ctx, tr("2025 가을 polarizer run 47%", "Fall 2025 polarizer run 47%"), box.l + 6, Y(0.47) - 5, { color: c.fa, size: 10 });
      const q = []; for (let i = 0; i <= 90; i++) q.push([X(i), Y(Q(i))]); line(ctx, q, c.vio, 2.2);
      line(ctx, [[box.l, Y(0.13)], [box.l + box.w, Y(0.13)]], c.fa, 1, [2, 3]); txt(ctx, tr("경보 13%", "alarm 13%"), box.l + box.w - 4, Y(0.13) - 5, { color: c.fa, size: 10, align: "right" });
      line(ctx, [[box.l, Y(0.25)], [box.l + box.w, Y(0.25)]], c.muted, 1, [2, 3]); txt(ctx, tr("25%: Alice 상태가 linear polarization일 때", "25%: Alice's states linear"), box.l + box.w - 4, Y(0.25) + 13, { color: c.muted, size: 10, align: "right" });
      dot(ctx, X(S.p), Y(Q(S.p)), 6, c.vio, c.ink); }
    /* 셋째 칸: polarizer 각에 따른 basis별 오류 / third panel: error in each basis versus polarizer angle */
    { const p = P[2];
      const nl = wrapTxt(ctx, tr(`polarizer 각 α에 따른 basis별 오류 (ψ = ${S.p}°) · 파랑 H/V basis, 보라 D/A basis, 점선 = 평균 (수업이 측정한 값)`, `error in each basis versus polarizer angle α (ψ = ${S.p}°) · blue H/V basis, violet D/A basis, dashed = mean (what the class measured)`), p.x + 4, p.y + 13, p.w - 8, 13, { color: c.muted, size: 10.5 });
      const bt = 13 * nl + 30, box = { l: p.x + 44, t: p.y + bt, w: p.w - 62, h: p.h - bt - 40 };
      const { X, Y } = axes(ctx, c, box, [0, 180], [0, 0.55], { xt: [[0, "0° H"], [45, "45° D"], [90, "90° V"], [135, "135° A"], [180, "180°"]], yt: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => [v, pct(v, 0)]), xlabel: tr("polarizer 각 α", "polarizer angle α"), ylabel: "QBER" });
      const hv = [], da = []; for (let i = 0; i <= 360; i++) { const a = i / 2; hv.push([X(a), Y(QHV(a, S.p))]); da.push([X(a), Y(QDA(a, S.p))]); }
      line(ctx, hv, c.sig, 2.2); line(ctx, da, c.vio, 2.2);
      line(ctx, [[X(0), Y(Q(S.p))], [X(180), Y(Q(S.p))]], c.ink, 1.4, [6, 4]);
      dot(ctx, X(S.a), Y(QHV(S.a, S.p)), 5.5, c.sig, c.ink); dot(ctx, X(S.a), Y(QDA(S.a, S.p)), 5.5, c.vio, c.ink); dot(ctx, X(S.a), Y(Q(S.p)), 4.5, c.bg, c.ink); }
  });
  function upd() {
    const e = [Math.cos(rad(S.p)) * Math.cos(rad(2 * S.a)), Math.cos(rad(S.p)) * Math.sin(rad(2 * S.a))];
    const T = [(1 + e[0]) / 2, (1 - e[0]) / 2, (1 + e[1]) / 2, (1 - e[1]) / 2];
    $("r3").textContent = `${tr("가로채 다시 보내기", "intercept-resend")} f = ${S.f.toFixed(2)} → QBER ${pct(S.f / 4)} (${S.f / 4 > 0.13 ? tr("경보 13% 넘음", "above the 13% alarm") : tr("경보 13% 아래", "below the 13% alarm")})` +
      `\n${tr("polarizer", "polarizer")} α = ${S.a}°, ψ = ${S.p}° → QBER ${pct(Q(S.p))} · ${tr("통과", "passes")} H ${pct(T[0], 0)}, V ${pct(T[1], 0)}, D ${pct(T[2], 0)}, A ${pct(T[3], 0)}` +
      `\n${tr("basis별", "per basis")}: H/V ${pct(QHV(S.a, S.p))}, D/A ${pct(QDA(S.a, S.p))} (${tr("평균", "mean")} ${pct(Q(S.p))}) · ${tr("네 상태 평균 통과율", "mean transmission of the four states")} ${pct((T[0] + T[1] + T[2] + T[3]) / 4, 0)}: ${tr("count rate가 절반으로", "the count rate halves")}`;
    paint(f);
  }
  bindRange("i3f", "o3f", v => v.toFixed(2), v => { S.f = v; upd(); });
  bindRange("i3a", "o3a", v => v + "°", v => { S.a = v; upd(); });
  bindRange("i3b", "o3b", v => v + "°", v => { S.p = v; upd(); });
  S.f = +$("i3f").value; S.a = +$("i3a").value; S.p = +$("i3b").value; upd();
})();

/* ───────────── 6절: Poisson 통계 / §6 Poisson statistics ───────────── */
(function () {
  const S = { run: 0, mu: 0.42 };
  const P0 = m => Math.exp(-m), P1 = m => m * Math.exp(-m), P2 = m => 1 - Math.exp(-m) * (1 + m);
  const R = () => { const [nm, c, n0, s, m] = D11.runs[S.run]; return { nm, c, p0: n0 / c, p1: s / c, p2: m / c, mu: -Math.log(n0 / c) }; };
  const f = fig("cv4", w => (stacked(w, 240, 2, 24) ? 560 : 290), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 240), r = R();
    { const p = P[0], box = { l: p.x + 44, t: p.y + 24, w: p.w - 54, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [0, 3], [0, 1], { xt: [[0.5, tr("0개", "none")], [1.5, tr("1개", "one")], [2.5, tr("2개 이상", "two or more")]], yt: [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => [v, pct(v, 0)]), grid: true, xlabel: tr("한 clock의 detection 수", "detections in one clock"), ylabel: tr("clock 비율", "fraction of clocks") });
      [[r.p0, P0(r.mu), c.muted], [r.p1, P1(r.mu), c.sig], [r.p2, P2(r.mu), c.fa]].forEach(([m, th, col], i) => {
        const bw = box.w / 3 * 0.5, x0 = X(i + 0.5) - bw / 2; ctx.fillStyle = col; ctx.globalAlpha = 0.75; ctx.fillRect(x0, Y(m), bw, Y(0) - Y(m)); ctx.globalAlpha = 1;
        txt(ctx, pct(m), X(i + 0.5), Y(m) - 6, { color: c.ink, size: 10.5, align: "center", mono: true });
        dot(ctx, X(i + 0.5) + bw / 2 + 8, Y(th), 5, c.bg, c.ink); });
      txt(ctx, `μ = ${r.mu.toFixed(2)} · ${tr("막대 측정, ○ Poisson", "bars measured, ○ Poisson")}`, box.l + box.w, box.t - 8, { color: c.muted, size: 10.5, align: "right" }); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 24, w: p.w - 54, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [0, 2], [0, 1], { xt: [0, 0.5, 1, 1.5, 2].map(v => [v, v.toFixed(1)]), yt: [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => [v, pct(v, 0)]), xlabel: tr("평균 detection 수 μ", "mean detections μ"), ylabel: tr("clock 비율", "fraction of clocks") });
      [[P0, c.muted], [P1, c.sig], [P2, c.fa]].forEach(([fn, col]) => { const q = []; for (let i = 0; i <= 200; i++) { const m = i / 100; q.push([X(m), Y(fn(m))]); } line(ctx, q, col, 2); });
      line(ctx, [[X(S.mu), box.t], [X(S.mu), box.t + box.h]], c.vio, 1.2, [4, 3]);
      [P0, P1, P2].forEach(fn => dot(ctx, X(S.mu), Y(fn(S.mu)), 4.5, c.vio));
      [[r.p0, c.muted], [r.p1, c.sig], [r.p2, c.fa]].forEach(([m, col]) => dot(ctx, X(r.mu), Y(m), 5.5, col, c.ink));
      txt(ctx, tr("회색 0개, 파랑 1개, 빨강 2개 이상", "grey none, blue one, red two or more"), box.l + box.w - 4, box.t + 10, { color: c.muted, size: 10.5, align: "right" }); }
  });
  function upd() {
    const r = R();
    $("r4").textContent = `${r.nm}: ${r.c.toLocaleString("en-US")} clocks · ${tr("측정", "measured")} ${pct(r.p0)} / ${pct(r.p1)} / ${pct(r.p2)} · μ = −ln P0 = ${r.mu.toFixed(3)} → Poisson ${pct(P1(r.mu))} / ${pct(P2(r.mu))}` +
      `\n${tr("model", "model")} μ = ${S.mu.toFixed(2)}: ${tr("0개", "none")} ${pct(P0(S.mu))}, ${tr("1개", "one")} ${pct(P1(S.mu))}, ${tr("2개 이상", "two or more")} ${pct(P2(S.mu))} · ${tr("검출된 clock 중 여러 개", "multiples among clocks with a detection")} ${pct(P2(S.mu) / (1 - P0(S.mu)))}`;
    paint(f);
  }
  bindSeg("g4", v => { S.run = +v; upd(); });
  bindRange("i4m", "o4m", v => v.toFixed(2), v => { S.mu = v; upd(); });
  S.mu = +$("i4m").value; upd();
})();

/* ───────────── 8절: λ/2 plate + PBS = D/A analyzer / §8 a half-wave plate in front of a PBS analyzes D/A ───────────── */
(function () {
  const S = { th: 22.5, inp: "D" }, PHI = { H: 0, V: 90, D: 45, A: -45 };
  const norm = a => { let x = ((a % 180) + 180) % 180; if (x > 90) x -= 180; return x; };   /* 선의 방향은 180° 주기 / a line's direction repeats every 180° */
  const outA = () => norm(2 * S.th - PHI[S.inp]);
  const f = fig("cvW", w => (w >= 600 ? 300 : 540), (ctx, w, h, c) => {
    const wide = w >= 600, L = wide ? { x: 0, y: 0, w: w * 0.48, h } : { x: 0, y: 0, w, h: 290 };
    const R = wide ? { x: w * 0.48 + 16, y: 0, w: w * 0.52 - 16, h } : { x: 0, y: 300, w, h: h - 300 };
    const out = outA(), phi = PHI[S.inp];
    /* (가) polarization 방향 그림 / (a) polarization dial */
    const cx = L.x + L.w / 2, cy = L.y + L.h / 2 + 8, r = Math.min(L.w, L.h) * 0.34;
    const dir = (deg, rr) => [cx + rr * Math.cos(rad(deg)), cy - rr * Math.sin(rad(deg))];
    const dl = (deg, rr, col_, wd, dash) => line(ctx, [dir(deg + 180, rr), dir(deg, rr)], col_, wd, dash);
    ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
    dl(0, r, c.sig, 1, [3, 3]); dl(90, r, c.sig, 1, [3, 3]); dl(45, r, c.vio, 1, [3, 3]); dl(-45, r, c.vio, 1, [3, 3]);
    [["H", 0, c.sig], ["V", 90, c.sig], ["D", 45, c.vio], ["A", -45, c.vio]].forEach(([s, a, col_]) => { const p = dir(a, r + 13); txt(ctx, s, p[0], p[1] + 4, { color: col_, size: 12, w: "700", align: "center" }); });
    dl(S.th, r * 1.08, c.fa, 2, [7, 5]);
    dl(phi, r * 0.78, c.ink, 3.2); dl(out, r * 0.9, c.miss, 3.2);
    const lt = (deg, rr, s, col_) => { const p = dir(deg, rr); txt(ctx, s, p[0], p[1] + 4, { color: col_, size: 11, w: "700", align: p[0] < cx - 4 ? "right" : p[0] > cx + 4 ? "left" : "center" }); };
    lt(S.th + 180, r * 1.08 + 6, tr(`축 ${S.th}°`, `axis ${S.th}°`), c.fa);
    wrapTxt(ctx, tr("검정 = 들어오는 photon, 빨강 점선 = λ/2 빠른 축, 주황 = 나가는 방향 (축에 대해 거울상)", "black = incoming photon, red dashed = λ/2 fast axis, orange = outgoing direction (mirror image about the axis)"), L.x + 4, L.y + 13, L.w - 8, 13, { color: c.muted, size: 10.5 });
    /* (나) PBS와 두 출구 / (b) the PBS and its two ports */
    const pH = Math.cos(rad(out)) ** 2, pV = 1 - pH, daIn = S.inp === "D" || S.inp === "A";
    const bx = R.x + 20, by = R.y + 54, bs = 40;
    ctx.fillStyle = c.wash; ctx.fillRect(bx, by, bs, bs); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.4; ctx.strokeRect(bx, by, bs, bs); line(ctx, [[bx, by + bs], [bx + bs, by]], c.ink, 1.2);
    txt(ctx, "PBS", bx + bs / 2, by - 6, { color: c.ink, size: 11, w: "700", align: "center" });
    const rows = [[tr("H 출구 → D detector (ch3)", "H port → D detector (ch3)"), pH, S.inp === "D"], [tr("V 출구 → A detector (ch4)", "V port → A detector (ch4)"), pV, S.inp === "A"]];
    const x0 = bx + bs + 14, bw = R.w - (x0 - R.x) - 70;
    rows.forEach(([s, p, right], i) => { const y = by + 4 + i * 62;
      txt(ctx, s, x0, y + 8, { color: c.ink, size: 11 });
      ctx.fillStyle = c.wash; ctx.fillRect(x0, y + 16, bw, 20);
      ctx.fillStyle = !daIn ? c.muted : right ? c.ok : c.fa; ctx.globalAlpha = 0.85; ctx.fillRect(x0, y + 16, bw * p, 20); ctx.globalAlpha = 1;
      txt(ctx, pct(p), x0 + bw + 8, y + 31, { color: c.ink, size: 12, mono: true, w: "600" }); });
    wrapTxt(ctx, daIn ? tr(`${S.inp}로 보낸 photon: 초록 = 맞는 detector, 빨강 = 틀린 detector`, `photon sent as ${S.inp}: green = right detector, red = wrong detector`) : tr(`${S.inp}는 H/V basis의 상태: 이 arm에서는 동전 던지기이고, sifting에서 버린다`, `${S.inp} belongs to the H/V basis: a coin flip in this arm, discarded in sifting`), R.x + 4, by + 140, R.w - 8, 14, { color: c.muted, size: 10.5 });
  });
  function upd() {
    const out = outA(), phi = PHI[S.inp], pH = Math.cos(rad(out)) ** 2, off = Math.abs(S.th - 22.5);
    let s = tr(`λ/2 축 θ = ${S.th}°: 입력 ${S.inp} (${phi}°) → 출력 2θ − φ = ${out.toFixed(1)}° → PBS: H 출구 (D detector) ${pct(pH)}, V 출구 (A detector) ${pct(1 - pH)}`,
      `λ/2 axis θ = ${S.th}°: input ${S.inp} (${phi}°) → output 2θ − φ = ${out.toFixed(1)}° → PBS: H port (D detector) ${pct(pH)}, V port (A detector) ${pct(1 - pH)}`);
    if ((S.inp === "D" || S.inp === "A") && off > 0.01) s += "\n" + tr(`축이 22.5°에서 ${off.toFixed(1)}° 벗어나 출력이 ${(2 * off).toFixed(1)}° 틀어진다 → 틀린 detector sin²(${(2 * off).toFixed(1)}°) = ${pct(Math.sin(rad(2 * off)) ** 2, 2)}: calibration 오류 sin²δ`,
      `The axis is ${off.toFixed(1)}° off 22.5°, so the output is ${(2 * off).toFixed(1)}° off → wrong detector sin²(${(2 * off).toFixed(1)}°) = ${pct(Math.sin(rad(2 * off)) ** 2, 2)}: the sin²δ calibration error`);
    else if (S.inp === "D" || S.inp === "A") s += "\n" + tr("22.5°: D → H, A → V. 같은 PBS가 이제 D와 A를 가른다.", "22.5°: D → H and A → V. The same PBS now sorts D from A.");
    $("rW").textContent = s; paint(f);
  }
  bindRange("iWt", "oWt", v => v.toFixed(1) + "°", v => { S.th = v; upd(); });
  bindSeg("gWi", v => { S.inp = v; upd(); });
  S.th = +$("iWt").value; upd();
})();

/* ───────────── 9절: 보낸 × 측정한 polarization 표 / §9 sent × detected table ───────────── */
(function () {
  const S = { mode: "n", d: 10 }, L = ["H", "V", "D", "A"];
  const f = fig("cv7", w => (stacked(w, 260, 2, 24) ? 600 : 300), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 260);
    { const p = P[0], cell = Math.min((p.w - 70) / 4, (p.h - 70) / 4), x0 = p.x + 54, y0 = p.y + 42;
      txt(ctx, tr("측정한 polarization (Bob)", "detected (Bob)"), x0 + 2 * cell, y0 - 26, { color: c.muted, size: 10.5, align: "center" });
      txt(ctx, tr("보냄", "sent"), p.x + 4, y0 - 8, { color: c.muted, size: 10.5 });
      for (let i = 0; i < 4; i++) {
        txt(ctx, L[i], x0 + (i + 0.5) * cell, y0 - 8, { color: c.ink, size: 12, align: "center", w: "700" });
        txt(ctx, L[i], x0 - 10, y0 + (i + 0.5) * cell + 4, { color: c.ink, size: 12, align: "right", w: "700" });
        const rs = C[i].reduce((s, v) => s + v, 0);
        for (let j = 0; j < 4; j++) { const v = C[i][j], fr = v / rs, sameB = (i >> 1) === (j >> 1), x = x0 + j * cell, y = y0 + i * cell;
          ctx.fillStyle = !sameB ? c.muted : i === j ? c.ok : c.fa; ctx.globalAlpha = !sameB ? 0.08 + 0.3 * fr : 0.12 + 0.75 * Math.min(1, fr * 1.4); ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4); ctx.globalAlpha = 1;
          txt(ctx, S.mode === "n" ? v.toLocaleString("en-US") : pct(fr), x + cell / 2, y + cell / 2 + 4, { color: c.ink, size: cell > 60 ? 12 : 10.5, align: "center", mono: true, w: "600" }); }
      }
      ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.strokeRect(x0 + 1, y0 + 1, 2 * cell - 2, 2 * cell - 2); ctx.strokeRect(x0 + 2 * cell + 1, y0 + 2 * cell + 1, 2 * cell - 2, 2 * cell - 2);
      txt(ctx, tr("굵은 칸 = 같은 basis (남김) · 초록 맞음, 빨강 오류, 회색 버림", "bold boxes = same basis (kept) · green right, red error, grey discarded"), p.x + 4, y0 + 4 * cell + 22, { color: c.muted, size: 10 }); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 24, w: p.w - 54, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [0, 20], [0, 0.12], { xt: [0, 5, 10, 15, 20].map(v => [v, v + "°"]), yt: [0, 0.02, 0.04, 0.06, 0.08, 0.1, 0.12].map(v => [v, pct(v, 0)]), xlabel: tr("남은 회전 δ", "residual rotation δ"), ylabel: tr("같은 basis 오류", "same-basis error") });
      const q = []; for (let i = 0; i <= 200; i++) { const d = i / 10; q.push([X(d), Y(Math.sin(rad(d)) ** 2)]); } line(ctx, q, c.vio, 2.2);
      [[HV.q, "H/V", c.sig], [DA.q, "D/A", c.ok]].forEach(([e, nm, col]) => { const d = Math.asin(Math.sqrt(e)) * 180 / Math.PI;
        line(ctx, [[box.l, Y(e)], [X(d), Y(e)], [X(d), Y(0)]], col, 1.3, [4, 3]); dot(ctx, X(d), Y(e), 5, col, c.ink); txt(ctx, `${nm} ${pct(e)} → δ ≈ ${d.toFixed(1)}°`, box.l + 6, Y(e) - 5, { color: col, size: 10.5, w: "600" }); });
      const em = Math.sin(rad(S.d)) ** 2; if (em <= 0.12) dot(ctx, X(S.d), Y(em), 6, c.vio, c.ink); }
  });
  function upd() {
    const e = Math.sin(rad(S.d)) ** 2, dHV = Math.asin(Math.sqrt(HV.q)) * 180 / Math.PI, dDA = Math.asin(Math.sqrt(DA.q)) * 180 / Math.PI;
    $("r7").textContent = `${tr("model", "model")} δ = ${S.d}° → sin²δ = ${pct(e, 2)} · ${tr("측정", "measured")} (2025-10-27): H/V ${HV.bad}/${HV.ok + HV.bad} = ${pct(HV.q, 2)} → δ ≈ ${dHV.toFixed(1)}°, D/A ${DA.bad}/${DA.ok + DA.bad} = ${pct(DA.q, 2)} → δ ≈ ${dDA.toFixed(1)}° · ${tr("전체", "all")} QBER ${pct(D11.qberAll, 2)}`;
    paint(f);
  }
  bindSeg("g7", v => { S.mode = v; upd(); });
  bindRange("i7d", "o7d", v => v + "°", v => { S.d = v; upd(); });
  S.d = +$("i7d").value; upd();
})();

/* ───────────── 13절: data 분석 / §13 data analysis ───────────── */
(function () {
  const num = id => { const v = $(id).value.trim(); return v === "" ? NaN : parseFloat(v); };
  function upd() {
    const out = [], c = num("a_c"), n0 = num("a_0"), n1 = num("a_1"), n2 = num("a_2");
    if ([c, n0].every(isFinite) && c > 0 && n0 > 0 && n0 <= c) { const mu = -Math.log(n0 / c), p1 = mu * Math.exp(-mu), p2 = 1 - Math.exp(-mu) * (1 + mu);
      $("a_mu").textContent = mu.toFixed(3); $("a_p1").textContent = pct(p1); $("a_p2").textContent = pct(p2);
      if ([n1, n2].every(isFinite)) out.push(`A. ${tr("측정", "measured")} P(1) = ${pct(n1 / c)}, P(≥2) = ${pct(n2 / c)} vs Poisson ${pct(p1)}, ${pct(p2)} · ${tr("합 확인", "sum check")}: ${(n0 + n1 + n2).toLocaleString("en-US")} / ${c.toLocaleString("en-US")}`); }
    else ["a_mu", "a_p1", "a_p2"].forEach(id => { $(id).textContent = "–"; });
    const q = [];
    for (let i = 0; i < 2; i++) { const r = num("b_r" + i), w = num("b_w" + i);
      if ([r, w].every(isFinite) && r + w > 0) { const e = w / (r + w); q[i] = [e, r + w, w]; $("b_e" + i).textContent = `${pct(e, 2)} ± ${pct(Math.sqrt(e * (1 - e) / (r + w)), 2)}`; $("b_d" + i).textContent = (Math.asin(Math.sqrt(e)) * 180 / Math.PI).toFixed(1) + "°"; }
      else { $("b_e" + i).textContent = "–"; $("b_d" + i).textContent = "–"; } }
    if (q[0] && q[1]) { const N = q[0][1] + q[1][1], W = q[0][2] + q[1][2]; out.push(`B. ${tr("전체 QBER", "overall QBER")} = ${W.toLocaleString("en-US")} / ${N.toLocaleString("en-US")} = ${pct(W / N, 2)} · ${W / N > 0.13 ? tr("13% 넘음: 안전하지 않음", "above 13%: not secure") : tr("13% 아래", "below 13%")}`); }
    $("r11").textContent = out.join("\n");
  }
  document.querySelectorAll("#s13 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s13 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
