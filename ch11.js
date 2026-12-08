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

/* ───────────── 3절: Eve의 흔적 / §3 Eve's fingerprint ───────────── */
(function () {
  const S = { f: 0.4, a: 0, p: 0 }, Q = p => 0.5 - Math.cos(rad(p)) ** 2 / 4;
  const normal = [[0.009, "run 1"], [0.013, "run 2"], [0.009, "run 5"], [D11.qberAll, "2025-10-27"]];
  const f = fig("cv3", w => (stacked(w, 240, 2, 24) ? 560 : 290), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 240);
    { const p = P[0], box = { l: p.x + 44, t: p.y + 24, w: p.w - 54, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [0, 1], [0, 0.3], { xt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), yt: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3].map(v => [v, pct(v, 0)]), xlabel: tr("가로챈 비율 f", "fraction intercepted f"), ylabel: "QBER" });
      line(ctx, [[box.l, Y(0.13)], [box.l + box.w, Y(0.13)]], c.fa, 1.4, [5, 4]); txt(ctx, tr("수업 경보 13%", "course alarm 13%"), box.l + box.w - 4, Y(0.13) - 5, { color: c.fa, size: 10, align: "right" });
      line(ctx, [[box.l, Y(0.11)], [box.l + box.w, Y(0.11)]], c.muted, 1.2, [2, 3]); txt(ctx, tr("교과서 한계 ~11%", "textbook limit ~11%"), box.l + box.w - 4, Y(0.11) + 13, { color: c.muted, size: 10, align: "right" });
      line(ctx, [[X(0), Y(0)], [X(1), Y(0.25)]], c.vio, 2.2);
      normal.forEach(([v]) => dot(ctx, X(0) + 6, Y(v), 4, c.ok, c.ink));
      dot(ctx, X(S.f), Y(S.f / 4), 6, c.vio, c.ink);
      txt(ctx, tr("초록 = 실제 정상 run", "green = real normal runs"), box.l + 14, box.t + 10, { color: c.muted, size: 10.5 }); }
    { const p = P[1], box = { l: p.x + 44, t: p.y + 24, w: p.w - 54, h: p.h - 64 };
      const { X, Y } = axes(ctx, c, box, [0, 90], [0, 0.55], { xt: [0, 15, 30, 45, 60, 75, 90].map(v => [v, v + "°"]), yt: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => [v, pct(v, 0)]), xlabel: tr("polarizer 상태의 위도 ψ", "latitude ψ of the polarizer state"), ylabel: "QBER" });
      line(ctx, [[box.l, Y(0.47)], [box.l + box.w, Y(0.47)]], c.fa, 1.4, [5, 4]); txt(ctx, tr("2025 가을 polarizer run 47%", "Fall 2025 polarizer run 47%"), box.l + 6, Y(0.47) - 5, { color: c.fa, size: 10 });
      const q = []; for (let i = 0; i <= 90; i++) q.push([X(i), Y(Q(i))]); line(ctx, q, c.vio, 2.2);
      line(ctx, [[box.l, Y(0.13)], [box.l + box.w, Y(0.13)]], c.fa, 1, [2, 3]); txt(ctx, tr("경보 13%", "alarm 13%"), box.l + box.w - 4, Y(0.13) - 5, { color: c.fa, size: 10, align: "right" });
      line(ctx, [[box.l, Y(0.25)], [box.l + box.w, Y(0.25)]], c.muted, 1, [2, 3]); txt(ctx, tr("25%: Alice 상태가 linear polarization일 때", "25%: Alice's states linear"), box.l + box.w - 4, Y(0.25) + 13, { color: c.muted, size: 10, align: "right" });
      dot(ctx, X(S.p), Y(Q(S.p)), 6, c.vio, c.ink); }
  });
  function upd() {
    const e = [Math.cos(rad(S.p)) * Math.cos(rad(2 * S.a)), Math.cos(rad(S.p)) * Math.sin(rad(2 * S.a))];
    const T = [(1 + e[0]) / 2, (1 - e[0]) / 2, (1 + e[1]) / 2, (1 - e[1]) / 2];
    $("r3").textContent = `${tr("가로채 다시 보내기", "intercept-resend")} f = ${S.f.toFixed(2)} → QBER ${pct(S.f / 4)} (${S.f / 4 > 0.13 ? tr("경보 13% 넘음", "above the 13% alarm") : tr("경보 13% 아래", "below the 13% alarm")})` +
      `\n${tr("polarizer", "polarizer")} α = ${S.a}°, ψ = ${S.p}° → QBER ${pct(Q(S.p))} · ${tr("통과", "passes")} H ${pct(T[0], 0)}, V ${pct(T[1], 0)}, D ${pct(T[2], 0)}, A ${pct(T[3], 0)}`;
    paint(f);
  }
  bindRange("i3f", "o3f", v => v.toFixed(2), v => { S.f = v; upd(); });
  bindRange("i3a", "o3a", v => v + "°", v => { S.a = v; upd(); });
  bindRange("i3b", "o3b", v => v + "°", v => { S.p = v; upd(); });
  S.f = +$("i3f").value; S.a = +$("i3a").value; S.p = +$("i3b").value; upd();
})();

/* ───────────── 4절: Poisson 통계 / §4 Poisson statistics ───────────── */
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

/* ───────────── 7절: 보낸 × 측정한 polarization 표 / §7 sent × detected table ───────────── */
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

/* ───────────── 11절: data 분석 / §11 data analysis ───────────── */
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
  document.querySelectorAll("#s11 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s11 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
