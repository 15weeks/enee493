/* 12장 QKD - II 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 12 QKD - II figures (shared by both languages). Load after assets/qlfig.js */
"use strict";
const D12 = CH12_DATA, rad = d => d * Math.PI / 180, pct = (v, d = 1) => (100 * v).toFixed(d) + "%", fmt = v => v.toLocaleString("en-US");
/* 실제 key (AliceKeyMod, BobKeyMod) / the real keys */
const KA = Uint8Array.from(D12.amod, ch => +ch), KB = Uint8Array.from(D12.bmod, ch => +ch), NK = KA.length;
const H2 = q => (q <= 0 || q >= 1 ? 0 : -q * Math.log2(q) - (1 - q) * Math.log2(1 - q));
const pFromD = d => (1 - Math.sqrt(Math.max(0, 1 - 2 * d))) / 2, resid = p => p * p / (p * p + (1 - p) ** 2);
/* run: [이름, clock, single, keeper, BER1000, 짝, 같은 XOR, 새 key] / [name, clocks, single, keepers, BER1000, pairs, common, new key] */
const RUNS = D12.runs.map(r => ({ nm: r[0], c: r[1], s: r[2], k: r[3], b: r[4], n: r[5], m: r[6], e: r[7], p: pFromD(1 - r[6] / r[5]) }));
const runName = nm => nm.replace("Fall 2025", tr("2025 가을", "Fall 2025"));
const ANG = { 1: 0, 2: 90, 3: 45, 4: -45 }, PL = { 1: "H", 2: "V", 3: "D", 4: "A" };
function polGlyph(ctx, x, y, p, r, color) { const a = rad(ANG[p]); line(ctx, [[x - r * Math.cos(a), y + r * Math.sin(a)], [x + r * Math.cos(a), y - r * Math.sin(a)]], color, 2.4); }
/* 짝 XOR error correction (Step 9–11) / pairwise XOR correction */
function xorFix(a, b) {
  const n2 = Math.floor(a.length / 2), oa = [], ob = [];
  for (let i = 0; i < n2; i++) { const x = a[2 * i], y = a[2 * i + 1], u = b[2 * i], v = b[2 * i + 1]; if ((x ^ y) === (u ^ v)) { oa.push(x, y); ob.push(u, v); } }
  return [Uint8Array.from(oa), Uint8Array.from(ob)];
}
const toBytes = (bits, n) => { const out = new Uint8Array(n); for (let i = 0; i < n; i++) { let v = 0; for (let j = 0; j < 8; j++) v = (v << 1) | bits[8 * i + j]; out[i] = v; } return out; };

/* ───────────── 1절: bit 깔때기 / §1 bit funnel ───────────── */
(function () {
  const S = { r: 0 };
  const f = fig("cv1", 5 * 46 + 30, (ctx, w, h, c) => {
    const r = RUNS[S.r], st = [[tr("clock", "clocks"), r.c, c.muted], [tr("single detection", "single detections"), r.s, c.sig], [tr("sifting한 key", "sifted key"), r.k, c.vio], [tr("BER sample 1000 뺌", "minus 1000 BER bits"), r.k - 1000, c.vio], [tr("XOR 정정 뒤", "after XOR correction"), r.e, c.ok]];
    const L = Math.min(170, w * 0.34), W = w - L - 12, mx = RUNS[0].c * 1.05;
    st.forEach(([nm, v, col], i) => { const y = 10 + i * 46;
      txt(ctx, nm, L - 8, y + 21, { color: c.ink, size: 11.5, align: "right", w: "600" });
      ctx.fillStyle = col; ctx.globalAlpha = 0.8; ctx.fillRect(L, y + 6, Math.max(2, W * v / mx), 24); ctx.globalAlpha = 1;
      const lab = `${fmt(v)} · ${pct(v / r.c)}`, x = L + W * v / mx + 6, inside = x + 120 > w;
      txt(ctx, lab, inside ? L + W * v / mx - 6 : x, y + 23, { color: inside ? "#fff" : c.ink, size: 11, align: inside ? "right" : "left", mono: true, w: "600" }); });
    txt(ctx, tr("막대 = bit 수, % = clock 대비", "bars = bit counts, % = of all clocks"), L, h - 6, { color: c.muted, size: 10.5 });
  });
  function upd() { const r = RUNS[S.r];
    $("r1").textContent = `${runName(r.nm)}: sifted ${fmt(r.k)} / ${fmt(r.s)} = ${pct(r.k / r.s)} · BER(1000) ${pct(r.b)} · XOR ${tr("짝", "pairs")} ${fmt(r.n)} → ${tr("같음", "agree")} ${fmt(r.m)} → key ${fmt(r.e)} bits (${pct(r.e / (r.k - 1000))} ${tr("남음", "kept")})`; paint(f); }
  bindSeg("g1", v => { S.r = +v; upd(); });
  upd();
})();

/* ───────────── 2절: 실제 detection 표 / §2 real detection table ───────────── */
(function () {
  const S = { s: 0 }, N = 20, RH = 22, DT = D12.det;
  const row = d => { const [k, a, b] = d, keep = ((a - 1) >> 1) === ((b - 1) >> 1), ba = +(a === 1 || a === 3), bb = +(b === 1 || b === 3); return { k, a, b, keep, ba, bb, err: keep && ba !== bb }; };
  const R = DT.map(row);
  const f = fig("cv2", N * RH + 40, (ctx, w, h, c) => {
    const cols = [tr("clock k", "clock k"), "k mod 512", "Alice", "Bob", tr("basis", "basis"), "bit A", "bit B", ""], cw = w / cols.length;
    cols.forEach((t, j) => txt(ctx, t, (j + 0.5) * cw, 16, { color: c.muted, size: 10.5, align: "center", w: "600" }));
    for (let i = 0; i < N; i++) { const d = R[S.s + i]; if (!d) break; const y = 26 + i * RH;
      if (d.keep) { ctx.fillStyle = d.err ? "rgba(214,69,65,0.18)" : c.okwash; ctx.fillRect(0, y, w, RH - 2); }
      const cy = y + RH / 2;
      txt(ctx, fmt(d.k), 0.5 * cw, cy + 4, { color: c.ink, size: 11, align: "center", mono: true });
      txt(ctx, String(d.k % 512), 1.5 * cw, cy + 4, { color: c.muted, size: 11, align: "center", mono: true });
      polGlyph(ctx, 2.5 * cw - 8, cy, d.a, 7, c.ink); txt(ctx, PL[d.a], 2.5 * cw + 6, cy + 4, { color: c.ink, size: 10.5 });
      polGlyph(ctx, 3.5 * cw - 8, cy, d.b, 7, c.ink); txt(ctx, PL[d.b], 3.5 * cw + 6, cy + 4, { color: c.ink, size: 10.5 });
      txt(ctx, d.keep ? tr("같음", "same") : tr("다름", "differ"), 4.5 * cw, cy + 4, { color: d.keep ? c.ok : c.muted, size: 10.5, align: "center", w: d.keep ? "700" : "400" });
      txt(ctx, d.keep ? String(d.ba) : "·", 5.5 * cw, cy + 4, { color: c.ink, size: 12, align: "center", mono: true, w: "600" });
      txt(ctx, d.keep ? String(d.bb) : "·", 6.5 * cw, cy + 4, { color: d.err ? c.fa : c.ink, size: 12, align: "center", mono: true, w: "600" });
      txt(ctx, d.err ? tr("오류", "error") : d.keep ? "✓" : "", 7.5 * cw, cy + 4, { color: d.err ? c.fa : c.ok, size: 11, align: "center", w: "700" }); }
  });
  function upd() { const win = R.slice(S.s, S.s + N), k = win.filter(d => d.keep).length, e = win.filter(d => d.err).length, K = R.filter(d => d.keep).length, E = R.filter(d => d.err).length;
    $("r2").textContent = `${tr("이 20줄", "these 20 rows")}: ${tr("남김", "kept")} ${k}, ${tr("오류", "errors")} ${e} · ${tr("처음 400줄", "first 400 rows")}: ${K} ${tr("남김", "kept")}, ${E} ${tr("오류", "errors")} · ${tr("전체 file", "whole file")}: 17,941 / 35,505 ${tr("남김", "kept")}, 331 ${tr("오류", "errors")}`; paint(f); }
  const sl = bindRange("i2s", "o2s", v => String(v), v => { S.s = v; upd(); });
  $("b2err").addEventListener("click", () => { let i = R.findIndex((d, j) => j > S.s && d.err); if (i < 0) i = R.findIndex(d => d.err); if (i < 0) return; S.s = Math.max(0, Math.min(380, i - 3)); sl.value = S.s; $("o2s").textContent = S.s; upd(); });
  S.s = +$("i2s").value; upd();
})();

/* ───────────── 3절: BER sample의 퍼짐 / §3 spread of the BER sample ───────────── */
(function () {
  const S = { n: 1000, eve: false, seed: 31 }, M = 400;
  let est = [];
  function draw() { const r = makeRng(S.seed); est = [];
    for (let t = 0; t < M; t++) { let e = 0; for (let i = 0; i < S.n; i++) { const j = Math.floor(r.u() * NK); let x = KA[j] ^ KB[j]; if (S.eve && r.u() < 0.25) x ^= 1; e += x; } est.push(e / S.n); } }
  const f = fig("cv3", w => (w >= 640 ? 290 : 310), (ctx, w, h, c) => {
    const xm = S.eve ? 0.4 : 0.14, nb = 56, bw = xm / nb, cnt = new Array(nb).fill(0);
    est.forEach(v => { const k = Math.min(nb - 1, Math.floor(v / bw)); cnt[k]++; });
    const p = est.reduce((s, v) => s + v, 0) / M, sg = Math.sqrt(p * (1 - p) / S.n), pk = Math.max(...cnt, M * bw / (sg * Math.sqrt(2 * Math.PI)));
    const box = { l: 48, t: 24, w: w - 64, h: h - 62 };
    const { X, Y } = axes(ctx, c, box, [0, xm], [0, pk * 1.15], { xt: niceTicks(0, xm, 7, v => pct(v, 0)), yt: niceTicks(0, pk * 1.15, 4, v => v.toFixed(0)), xlabel: tr("sample로 측정한 BER", "BER estimated from the sample"), ylabel: tr("sample 수", "samples") });
    cnt.forEach((v, k) => { if (!v) return; ctx.fillStyle = S.eve ? c.fa : c.sig; ctx.globalAlpha = 0.7; ctx.fillRect(X(k * bw) + 0.5, Y(v), X(bw) - X(0) - 1, Y(0) - Y(v)); ctx.globalAlpha = 1; });
    const g = []; for (let i = 0; i <= 300; i++) { const x = i / 300 * xm; g.push([X(x), Y(M * bw * Math.exp(-((x - p) ** 2) / (2 * sg * sg)) / (sg * Math.sqrt(2 * Math.PI)))]); } line(ctx, g, c.ink, 1.6);
    line(ctx, [[X(0.13), box.t], [X(0.13), box.t + box.h]], c.fa, 1.5, [5, 4]); txt(ctx, tr("경보 13%", "alarm 13%"), X(0.13) + 5, box.t + 10, { color: c.fa, size: 10.5 });
    txt(ctx, tr(`검은 선: binomial distribution (σ = ${pct(sg, 2)})`, `black: binomial (σ = ${pct(sg, 2)})`), box.l + box.w, box.t - 8, { color: c.muted, size: 10.5, align: "right" });
  });
  function upd() { draw(); const p = est.reduce((s, v) => s + v, 0) / M, sd = Math.sqrt(est.reduce((s, v) => s + (v - p) ** 2, 0) / (M - 1)), th = Math.sqrt(p * (1 - p) / S.n), hi = est.filter(v => v > 0.13).length;
    $("r3").textContent = `n = ${fmt(S.n)} bits, ${M} ${tr("sample", "samples")}: ${tr("평균", "mean")} ${pct(p, 2)}, ${tr("퍼짐", "spread")} ${pct(sd, 2)} (${tr("이론", "theory")} σ = ${pct(th, 2)}) · 13% ${tr("넘은 sample", "above")}: ${hi}/${M}` + (S.eve ? tr(" · Eve: 1.85% + 25% 뒤집기", " · Eve: 1.85% plus 25% flips") : ""); paint(f); }
  bindRange("i3n", "o3n", v => fmt(Math.round(10 ** v)), v => { S.n = Math.round(10 ** v); upd(); });
  $("b3eve").addEventListener("click", e => { S.eve = !S.eve; setPressed(e.currentTarget, S.eve); upd(); });
  $("b3new").addEventListener("click", () => { S.seed = newSeed(); upd(); });
  S.n = Math.round(10 ** +$("i3n").value); upd();
})();

/* ───────────── 4절: 실제 key로 one-time pad / §4 one-time pad with the real keys ───────────── */
(function () {
  const S = { key: "raw", e: 0 };
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const show = v => (v >= 32 && v <= 126 ? String.fromCharCode(v) : "·");
  function upd() {
    const msg = Array.from($("i4m").value).map(ch => (ch.charCodeAt(0) < 128 ? ch : "?")).join(""), m = Uint8Array.from(msg, ch => ch.charCodeAt(0));
    // Eve의 오류를 Bob의 key에 더한다 (고정 seed) / add Eve's errors to Bob's key (fixed seed)
    const r = makeRng(4242), kb = Uint8Array.from(KB, v => (r.u() < S.e ? v ^ 1 : v));
    const [ka, kbb] = S.key === "ec" ? xorFix(KA, kb) : [KA, kb];
    const n = Math.min(m.length, Math.floor(ka.length / 8)), A = toBytes(ka, n), B = toBytes(kbb, n);
    let html = "", bad = 0, wb = 0;
    for (let i = 0; i < n; i++) { const cph = m[i] ^ A[i], d = cph ^ B[i]; for (let j = 0; j < 8; j++) wb += ka[8 * i + j] !== kbb[8 * i + j] ? 1 : 0;
      if (d !== m[i]) { bad++; html += `<span style="background: var(--fa); color: #fff; border-radius: 2px">${esc(show(d))}</span>`; } else html += esc(show(d)); }
    $("t4").innerHTML = (tr("Bob이 읽는 글: ", "Bob reads: ")) + html;
    const p = n ? wb / (8 * n) : 0, cph = Array.from(m.slice(0, 8), (v, i) => (v ^ A[i]).toString(16).padStart(2, "0")).join(" ");
    $("r4").textContent = `${tr("Alice의 ciphertext", "Alice's ciphertext")}: ${cph} … · ${tr("쓴 key bit", "key bits used")} ${8 * n}, ${tr("그중 틀린 것", "wrong")} ${wb} (${pct(p, 2)}) · ${tr("틀린 글자", "wrong characters")} ${bad}/${n} = ${pct(n ? bad / n : 0)} (${tr("예측", "predicted")} 1 − (1−p)⁸ = ${pct(1 - (1 - p) ** 8)})` + (S.key === "ec" ? ` · ${tr("고친 key 길이", "corrected key length")} ${fmt(ka.length)}` : "");
  }
  $("i4m").addEventListener("input", upd);
  bindSeg("g4", v => { S.key = v; upd(); });
  bindRange("i4e", "o4e", v => pct(v, 0), v => { S.e = v; upd(); });
  S.e = +$("i4e").value; upd();
})();

/* ───────────── 5절: XOR 짝 / §5 XOR pairs ───────────── */
(function () {
  const S = { s: 0 }, NP = Math.floor(NK / 2);
  const pair = i => { const a = [KA[2 * i], KA[2 * i + 1]], b = [KB[2 * i], KB[2 * i + 1]]; return { a, b, xa: a[0] ^ a[1], xb: b[0] ^ b[1], ne: (a[0] !== b[0]) + (a[1] !== b[1]) }; };
  const ncol = w => (w < 560 ? 7 : 12), RH = 28;
  const f = fig("cv5", 6 * RH + 34, (ctx, w, h, c) => {
    const n = ncol(w), LW = 92, cw = (w - LW) / n;
    const lab = [tr("짝 번호", "pair #"), tr("Alice bit", "Alice bits"), tr("Bob bit", "Bob bits"), "XOR A", "XOR B", tr("남김?", "kept?")];
    lab.forEach((t, i) => txt(ctx, t, 4, 6 + i * RH + RH / 2 + 4, { color: c.ink, size: 11, w: "600" }));
    for (let j = 0; j < n; j++) { const i = S.s + j; if (i >= NP) break; const d = pair(i), x = LW + (j + 0.5) * cw, keep = d.xa === d.xb;
      ctx.fillStyle = !keep ? "rgba(214,69,65,0.16)" : d.ne === 2 ? "rgba(214,69,65,0.30)" : c.okwash; ctx.fillRect(LW + j * cw + 1, 6, cw - 2, 6 * RH);
      const cy = k => 6 + k * RH + RH / 2 + 4;
      txt(ctx, String(i + 1), x, cy(0), { color: c.muted, size: 10.5, align: "center", mono: true });
      txt(ctx, `${d.a[0]} ${d.a[1]}`, x, cy(1), { color: c.ink, size: 13, align: "center", mono: true, w: "600" });
      [0, 1].forEach(k => txt(ctx, String(d.b[k]), x + (k ? 7.8 : -7.8), cy(2), { color: d.b[k] !== d.a[k] ? c.fa : c.ink, size: 13, align: "center", mono: true, w: "700" }));
      txt(ctx, String(d.xa), x, cy(3), { color: c.sig, size: 13, align: "center", mono: true, w: "600" });
      txt(ctx, String(d.xb), x, cy(4), { color: d.xa !== d.xb ? c.fa : c.sig, size: 13, align: "center", mono: true, w: "600" });
      txt(ctx, keep ? (d.ne === 2 ? "✓!" : "✓") : "✗", x, cy(5), { color: keep ? (d.ne === 2 ? c.fa : c.ok) : c.fa, size: 13, align: "center", w: "700" }); }
    txt(ctx, tr("빨간 숫자 = Bob의 틀린 bit · ✗ = XOR가 달라 버림 · ✓! = 둘 다 틀려 못 찾고 남김", "red digit = Bob's wrong bit · ✗ = XORs differ, dropped · ✓! = both wrong, undetected, kept"), 4, h - 6, { color: c.muted, size: 10.5 });
  });
  let cnt = [0, 0, 0]; for (let i = 0; i < NP; i++) cnt[pair(i).ne]++;
  function upd() { $("r5").textContent = `${tr("전체", "all")} ${fmt(NP)} ${tr("짝", "pairs")}: ${tr("오류 0개", "0 errors")} ${fmt(cnt[0])}, ${tr("1개 (버림)", "1 error (dropped)")} ${fmt(cnt[1])}, ${tr("2개 (남음)", "2 errors (kept)")} ${fmt(cnt[2])} → ${tr("남은 key", "key left")} ${fmt(2 * (cnt[0] + cnt[2]))} ${tr("bit", "bits")}, ${tr("틀린 bit", "wrong bits")} ${2 * cnt[2]}`; paint(f); }
  const sl = bindRange("i5s", "o5s", v => String(v + 1), v => { S.s = v; upd(); });
  const go = i => { if (i < 0) return; S.s = Math.max(0, Math.min(NP - 12, i - 2)); sl.value = S.s; $("o5s").textContent = S.s + 1; upd(); };
  $("b5next").addEventListener("click", () => { let i = -1; for (let k = S.s + 3; k < NP; k++) if (pair(k).xa !== pair(k).xb) { i = k; break; } if (i < 0) for (let k = 0; k < NP; k++) if (pair(k).xa !== pair(k).xb) { i = k; break; } go(i); });
  $("b5dbl").addEventListener("click", () => { for (let k = 0; k < NP; k++) if (pair(k).ne === 2) { go(k); break; } });
  S.s = +$("i5s").value; upd();
})();

/* ───────────── 6절: key 재사용 / §6 key reuse ───────────── */
(function () {
  const S = { run: "a" };
  const hb = h => Array.from({ length: h.length / 2 }, (_, i) => parseInt(h.substr(2 * i, 2), 16));
  const RUN = { a: { m1: D12.m7, m2: D12.m12, c1: hb(D12.c7), c2: hb(D12.c12) }, b: { m1: D12.m09, m2: D12.m09, c1: hb(D12.c09[0]), c2: hb(D12.c09[1]) } };
  const f = fig("cv6", 6 * 26 + 34, (ctx, w, h, c) => {
    const R = RUN[S.run], LW = Math.min(150, w * 0.3), n = Math.max(6, Math.min(16, Math.floor((w - LW) / 34))), cw = (w - LW) / n;
    const m1 = Array.from(R.m1, ch => ch.charCodeAt(0)), m2 = Array.from(R.m2, ch => ch.charCodeAt(0));
    const rows = [[tr("메시지 1 (Step 7)", "message 1 (Step 7)"), i => R.m1[i], false], [tr("ciphertext 1", "ciphertext 1"), i => R.c1[i].toString(16).padStart(2, "0"), true],
      [tr("ciphertext 2", "ciphertext 2"), i => R.c2[i].toString(16).padStart(2, "0"), true], [tr("메시지 2 (Step 12)", "message 2 (Step 12)"), i => R.m2[i], false],
      ["c₁ ⊕ c₂", i => (R.c1[i] ^ R.c2[i]).toString(16).padStart(2, "0"), true], ["m₁ ⊕ m₂", i => (m1[i] ^ m2[i]).toString(16).padStart(2, "0"), true]];
    rows.forEach(([nm, fn, mono], r) => { const y = 6 + r * 26;
      txt(ctx, nm, 4, y + 17, { color: c.ink, size: 11, w: "600" });
      for (let i = 0; i < n; i++) { const x = LW + i * cw, same = R.c1[i] === R.c2[i], keyEq = (R.c1[i] ^ R.c2[i]) === (m1[i] ^ m2[i]);
        if ((r === 1 || r === 2) && same) { ctx.fillStyle = c.okwash; ctx.fillRect(x + 1, y, cw - 2, 24); }
        if (r >= 4 && keyEq) { ctx.fillStyle = c.sigwash; ctx.fillRect(x + 1, y, cw - 2, 24); }
        const s = fn(i); txt(ctx, s === " " ? "␣" : s, x + cw / 2, y + 17, { color: c.ink, size: mono ? 11 : 12.5, align: "center", mono: true }); } });
    txt(ctx, tr("초록 = 두 ciphertext가 같은 byte · 파랑 = c₁ ⊕ c₂ = m₁ ⊕ m₂ (같은 key byte)", "green = identical ciphertext bytes · blue = c₁ ⊕ c₂ = m₁ ⊕ m₂ (same key byte)"), 4, h - 6, { color: c.muted, size: 10.5 });
  });
  function upd() { const R = RUN[S.run]; let k = 0; while (k < R.c1.length && R.c1[k] === R.c2[k]) k++;
    let q = 0; for (let i = 0; i < R.c1.length; i++) if ((R.c1[i] ^ R.c2[i]) === (R.m1.charCodeAt(i) ^ R.m2.charCodeAt(i))) q++; else break;
    $("r6").textContent = `${tr("처음", "first")} ${k} ${tr("byte가 같다", "bytes identical")} ("${R.m1.slice(0, k)}") · ${tr("key가 같은 byte", "key bytes equal")}: ${tr("처음", "first")} ${q} · ${tr("메시지 길이", "message length")} ${R.c1.length}`; paint(f); }
  bindSeg("g6", v => { S.run = v; upd(); });
  upd();
})();

/* ───────────── 7절: 짝 비율로 BER, Eve / §7 BER from the pair fraction, Eve ───────────── */
(function () {
  const S = { p: 0.0185 };
  const f = fig("cv7", w => (stacked(w, 240, 2, 24) ? 600 : 310), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 24, 240);
    [[P[0], 0.05, [0, 0.01, 0.02, 0.03, 0.04, 0.05], 0.1], [P[1], 0.5, [0, 0.1, 0.2, 0.3, 0.4, 0.5], 0.55]].forEach(([p, xm, xt, ym]) => {
      const box = { l: p.x + 46, t: p.y + 44, w: p.w - 56, h: p.h - 84 };
      const { X, Y } = axes(ctx, c, box, [0, xm], [0, ym], { xt: xt.map(v => [v, pct(v, 0)]), yt: niceTicks(0, ym, 5, v => pct(v, 0)), xlabel: tr("실제 BER p", "true BER p"), ylabel: tr("비율", "fraction") });
      const a = [], b = [], r = [];
      for (let i = 0; i <= 200; i++) { const x = i / 200 * xm, d = 2 * x * (1 - x); a.push([X(x), Y(d)]); b.push([X(x), Y(d / 2)]); r.push([X(x), Y(resid(x))]); }
      line(ctx, a, c.fa, 2.2); line(ctx, b, c.muted, 1.6, [5, 4]); line(ctx, r, c.ok, 2.2);
      RUNS.forEach(u => { if (u.p <= xm) { const d = 1 - u.m / u.n; dot(ctx, X(u.p), Y(d), 5, c.fa, c.ink); if (xm > 0.1 || u.nm === "2025-10-27") txt(ctx, xm > 0.1 && u.p > 0.1 ? tr("polarizer", "polarizer") : "", X(u.p) - 6, Y(d) - 8, { color: c.fa, size: 10.5, align: "right" }); } });
      if (S.p <= xm) { line(ctx, [[X(S.p), box.t], [X(S.p), box.t + box.h]], c.vio, 1.2, [4, 3]); dot(ctx, X(S.p), Y(2 * S.p * (1 - S.p)), 4.5, c.vio); dot(ctx, X(S.p), Y(resid(S.p)), 4.5, c.vio); }
      txt(ctx, xm < 0.1 ? tr("확대: 0–5%", "zoom: 0–5%") : tr("전체: 0–50%", "full: 0–50%"), box.l + box.w, box.t - 8, { color: c.muted, size: 10.5, align: "right" });
    });
    txt(ctx, tr("빨강 d = 2p(1−p) · 점선 d/2 · 초록 정정 뒤 오류 · 점 = 실제 run", "red d = 2p(1−p) · dashed d/2 · green error after correction · dots = real runs"), 4, 12, { color: c.muted, size: 10.5 });
  });
  function upd() { const d = 2 * S.p * (1 - S.p);
    $("r7").textContent = `p = ${pct(S.p, 1)} → d = ${pct(d, 2)}, d/2 = ${pct(d / 2, 2)}, ${tr("정정 뒤", "after correction")} ${pct(resid(S.p), 3)}, ${tr("남는 bit", "bits kept")} ${pct(1 - d, 1)}\n` +
      RUNS.map(u => `${runName(u.nm)}: d ${pct(1 - u.m / u.n, 1)} → p ${pct(u.p, 1)}`).join(" · "); paint(f); }
  bindRange("i7p", "o7p", v => pct(v, 1), v => { S.p = v; upd(); });
  S.p = +$("i7p").value; upd();
})();

/* ───────────── 8–10절 공통: 재생 단추, 정보 곡선 / §8–10 shared: play button, information curves ───────────── */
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
const IAB = q => 1 - H2(q);                                   /* Alice–Bob, BSC */
const PEbest = d => 0.5 - Math.sqrt(Math.max(0, d * (1 - d))); /* 최선 개별 공격에서 Eve 오류 / Eve's error, best individual attack */
const IOPT = d => 1 - H2(PEbest(d));
const QIR = 0.170536, QOPT = (2 - Math.SQRT2) / 4, QCOH = 0.110028;   /* tools/ch12_info_numbers.py */
const QKEY = 313 / 16941;                                     /* 16,941-bit key, §5 */

/* ───────────── 8절 (1): 정보량과 binary entropy / §8 (1) information and binary entropy ───────────── */
(function () {
  const S = { p: 0.2 };
  const L2 = v => Math.log2(1 / v);
  const f = fig("cvH", w => (w >= 640 ? 320 : 600), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 26, 300), p = S.p, YM = 10;
    /* 왼쪽: 두 기호의 정보량 막대 / left: information bars of the two symbols */
    const a = P[0], box = { l: a.x + 46, t: a.y + 60, w: a.w - 60, h: a.h - 104 };
    const { X: _x, Y } = axes(ctx, c, box, [0, 1], [0, YM], { xt: [], yt: [0, 2, 4, 6, 8, 10].map(v => [v, String(v)]), ylabel: tr("bit", "bits") });
    const bars = [[tr("드문 기호", "rare symbol"), p, c.miss], [tr("흔한 기호", "common symbol"), 1 - p, c.sig]];
    bars.forEach(([nm, pr, col_], i) => {
      const bw = box.w * 0.26, x0 = box.l + box.w * (0.14 + 0.46 * i), inf = L2(pr), top = Math.min(inf, YM), share = pr * inf;
      ctx.fillStyle = col_; ctx.globalAlpha = 0.22; ctx.fillRect(x0, Y(top), bw, Y(0) - Y(top)); ctx.globalAlpha = 0.95;
      ctx.fillRect(x0, Y(Math.min(share, YM)), bw, Y(0) - Y(Math.min(share, YM))); ctx.globalAlpha = 1;
      if (inf > YM) { arrow(ctx, x0 + bw / 2, Y(YM) + 18, x0 + bw / 2, Y(YM) - 2, col_, 2); }
      txt(ctx, `log₂(1/p) = ${inf >= 100 ? inf.toFixed(0) : inf.toFixed(2)}`, x0 + bw / 2, Y(top) - 6 + (inf > YM ? 22 : 0), { color: c.ink, size: 10.5, align: "center", mono: true });
      txt(ctx, `${nm}`, x0 + bw / 2, Y(0) + 15, { color: c.ink, size: 11, align: "center", w: "600" });
      txt(ctx, `p = ${pr < 0.01 ? pr.toExponential(1) : pr.toFixed(3)}`, x0 + bw / 2, Y(0) + 29, { color: c.muted, size: 10.5, align: "center", mono: true });
    });
    wrapTxt(ctx, tr("연한 막대 = 그 기호 하나의 정보량, 진한 부분 = p × 정보량 (평균에 보태는 몫)", "light bar = information of one symbol, dark part = p × information (its share of the average)"), a.x + 4, a.y + 13, a.w - 8, 14, { color: c.muted, size: 10.5 });
    /* 오른쪽: h(p) 곡선 / right: the curve h(p) */
    const b = P[1], bx = { l: b.x + 44, t: b.y + 60, w: b.w - 58, h: b.h - 104 };
    const g = axes(ctx, c, bx, [0, 1], [0, 1.05], { xt: [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => [v, v.toFixed(1)]), yt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), xlabel: tr("한 기호의 확률 p", "probability p of one symbol"), ylabel: tr("H (bit/기호)", "H (bits per symbol)") });
    const pts = []; for (let i = 0; i <= 400; i++) { const x = i / 400; pts.push([g.X(x), g.Y(H2(x))]); } line(ctx, pts, c.ink, 2);
    const s1 = p * L2(p), s2 = (1 - p) * L2(1 - p);
    ctx.lineWidth = 6; ctx.lineCap = "butt";
    line(ctx, [[g.X(p), g.Y(0)], [g.X(p), g.Y(s2)]], c.sig, 6); line(ctx, [[g.X(p), g.Y(s2)], [g.X(p), g.Y(s1 + s2)]], c.miss, 6);
    dot(ctx, g.X(p), g.Y(H2(p)), 5.5, c.ink, c.bg);
    txt(ctx, `H = ${H2(p).toFixed(3)} bit`, Math.min(g.X(p) + 10, bx.l + bx.w - 90), Math.max(g.Y(H2(p)) - 8, bx.t + 10), { color: c.ink, size: 12, mono: true, w: "600" });
    wrapTxt(ctx, tr("세로 막대: 주황 = 드문 기호의 몫, 파랑 = 흔한 기호의 몫", "vertical bar: orange = rare symbol's share, blue = common symbol's share"), b.x + 4, b.y + 13, b.w - 8, 14, { color: c.muted, size: 10.5 });
  });
  function upd() { const p = S.p, a = Math.log2(1 / p), b2 = Math.log2(1 / (1 - p));
    $("rH").textContent = `p = ${p.toFixed(4)}: ${tr("드문 기호", "rare symbol")} ${a.toFixed(2)} bit × ${p.toFixed(4)} = ${(p * a).toFixed(3)} · ${tr("흔한 기호", "common symbol")} ${b2.toFixed(3)} bit × ${(1 - p).toFixed(4)} = ${((1 - p) * b2).toFixed(3)}\n` +
      `H = h(p) = ${H2(p).toFixed(3)} bit ${tr("(공정한 동전 1 bit; 0.2/0.8은 0.722 bit)", "(fair coin 1 bit; 0.2/0.8 gives 0.722 bit)")}`;
    paint(f); }
  const sl = bindRange("iHp", "oHp", v => v.toFixed(3), v => { S.p = v; document.querySelectorAll("#gHp button").forEach(b => setPressed(b, Math.abs(+b.dataset.v - v) < 1e-9)); upd(); });
  bindSeg("gHp", v => { S.p = +v; sl.value = v; $("oHp").textContent = (+v).toFixed(3); upd(); });
  S.p = +sl.value; upd();
})();

/* ───────────── 8절 (2): BSC, entropy 원, 시뮬레이션 / §8 (2) BSC, entropy circles, simulation ───────────── */
(function () {
  const S = { q: QKEY, n: [[0, 0], [0, 0]], rng: makeRng(8121) };
  const N = () => S.n[0][0] + S.n[0][1] + S.n[1][0] + S.n[1][1];
  function Iemp() { const n = N(); if (!n) return NaN; let I = 0;
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const pab = S.n[a][b] / n, pa = (S.n[a][0] + S.n[a][1]) / n, pb = (S.n[0][b] + S.n[1][b]) / n; if (pab > 0) I += pab * Math.log2(pab / (pa * pb)); }
    return I; }
  /* 반지름 1인 두 원의 겹친 넓이가 전체의 frac이 되는 거리 / distance at which two unit circles overlap by the fraction frac of one area */
  function lensD(frac) { if (frac >= 1) return 0; if (frac <= 0) return 2; let a = 0, b = 2;
    const area = d => 2 * Math.acos(d / 2) - (d / 2) * Math.sqrt(4 - d * d);
    for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (area(m) / Math.PI > frac) a = m; else b = m; } return (a + b) / 2; }
  /* 넓으면 위: channel | 원, 아래: 곡선. 좁으면 세 칸을 위아래로 / wide: channel | circles on top, curve below; narrow: three stacked panels */
  const f = fig("cvC", w => (w >= 600 ? 540 : 840), (ctx, w, h, c) => {
    const q = S.q, n = N();
    const P = w >= 600 ? [{ x: 0, y: 0, w: w * 0.52 - 8, h: 270 }, { x: w * 0.52 + 8, y: 0, w: w * 0.48 - 8, h: 270 }, { x: 0, y: 280, w, h: 260 }] : panels(w, h, 3, 18, 9999);
    /* (가) channel 그림과 2×2 표 / (a) channel diagram and the 2×2 table */
    const a = P[0];
    txt(ctx, tr("binary symmetric channel", "binary symmetric channel"), a.x + 4, a.y + 14, { color: c.ink, size: 12, w: "600" });
    const xl = a.x + 34, xr = a.x + a.w - 34, y0 = a.y + 44, y1 = a.y + 112;
    const wk = v => 0.8 + 7 * v;
    line(ctx, [[xl + 10, y0], [xr - 10, y0]], c.ok, wk(1 - q)); line(ctx, [[xl + 10, y1], [xr - 10, y1]], c.ok, wk(1 - q));
    line(ctx, [[xl + 10, y0], [xr - 10, y1]], c.fa, wk(q)); line(ctx, [[xl + 10, y1], [xr - 10, y0]], c.fa, wk(q));
    [[xl, y0, "0"], [xl, y1, "1"], [xr, y0, "0"], [xr, y1, "1"]].forEach(([x, y, s]) => { dot(ctx, x, y, 11, c.bg, c.ink); txt(ctx, s, x, y + 4.5, { color: c.ink, size: 12.5, align: "center", mono: true, w: "600" }); });
    txt(ctx, "Alice", xl, y0 - 16, { color: c.muted, size: 11, align: "center" }); txt(ctx, "Bob", xr, y0 - 16, { color: c.muted, size: 11, align: "center" });
    txt(ctx, `1 − q = ${(1 - q).toFixed(3)}`, (xl + xr) / 2, y0 - 6, { color: c.ok, size: 10.5, align: "center", mono: true });
    txt(ctx, `q = ${q.toFixed(3)}`, (xl + xr) / 2, (y0 + y1) / 2 - 6, { color: c.fa, size: 10.5, align: "center", mono: true });
    const tx = a.x + 30, ty = a.y + 142, cw = (a.w - 60) / 3, rh = 30;
    txt(ctx, tr("센 수 (A행, B열)", "counts (row A, column B)"), tx, ty - 6, { color: c.muted, size: 10.5 });
    ["", "B = 0", "B = 1"].forEach((s, j) => txt(ctx, s, tx + (j + 0.5) * cw, ty + 14, { color: c.muted, size: 10.5, align: "center" }));
    for (let i = 0; i < 2; i++) { const y = ty + 20 + i * rh;
      txt(ctx, `A = ${i}`, tx + 0.5 * cw, y + 19, { color: c.muted, size: 10.5, align: "center" });
      for (let j = 0; j < 2; j++) { const x = tx + (j + 1) * cw; ctx.fillStyle = i === j ? c.okwash : "rgba(214,69,65,0.14)"; ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
        txt(ctx, n ? fmt(S.n[i][j]) : "·", x + cw / 2, y + 19, { color: i === j ? c.ink : c.fa, size: 12, align: "center", mono: true, w: "600" }); } }
    txt(ctx, `N = ${fmt(n)}`, tx, ty + 20 + 2 * rh + 16, { color: c.ink, size: 11, mono: true });
    /* (나) entropy 원 / (b) entropy circles */
    const b = P[1], I = IAB(q), r = Math.min(b.w / 4.4, (b.h - 70) / 2.3), d = lensD(I) * r, cx = b.x + b.w / 2, cy = b.y + 34 + r * 1.1;
    txt(ctx, tr("entropy 원 (넓이 = bit)", "entropy circles (area = bits)"), b.x + 4, b.y + 14, { color: c.ink, size: 12, w: "600" });
    ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = c.miss; ctx.beginPath(); ctx.arc(cx - d / 2, cy, r, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = c.sig; ctx.beginPath(); ctx.arc(cx + d / 2, cy, r, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(cx - d / 2, cy, r, 0, 2 * Math.PI); ctx.clip(); ctx.globalAlpha = 0.55; ctx.fillStyle = c.sig; ctx.beginPath(); ctx.arc(cx + d / 2, cy, r, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
    ctx.strokeStyle = c.ink; ctx.lineWidth = 1.2; [cx - d / 2, cx + d / 2].forEach(x => { ctx.beginPath(); ctx.arc(x, cy, r, 0, 2 * Math.PI); ctx.stroke(); });
    txt(ctx, "H(A) = 1", cx - d / 2 - r * 0.55, cy - r - 6, { color: c.ink, size: 11, align: "center", mono: true });
    txt(ctx, "H(B) = 1", cx + d / 2 + r * 0.55, cy - r - 6, { color: c.ink, size: 11, align: "center", mono: true });
    if (I > 0.03) txt(ctx, `I = ${I.toFixed(3)}`, cx, cy + 4, { color: c.ink, size: 12, align: "center", mono: true, w: "700" });
    txt(ctx, `H(A|B) = h(q) = ${H2(q).toFixed(3)}`, cx, cy + r + 22, { color: c.muted, size: 10.5, align: "center", mono: true });
    txt(ctx, tr("겹친 곳 = mutual information", "overlap = mutual information"), cx, cy + r + 38, { color: c.muted, size: 10.5, align: "center" });
    /* (다) 곡선과 시뮬레이션 점 / (c) the curve and the simulated point */
    const e = P[2], bx = { l: e.x + 44, t: e.y + 30, w: e.w - 56, h: e.h - 74 };
    const g = axes(ctx, c, bx, [0, 0.5], [0, 1.02], { xt: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => [v, pct(v, 0)]), yt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), xlabel: tr("오류 확률 q", "error probability q"), ylabel: "I(A;B) (bit)" });
    const pts = []; for (let i = 0; i <= 300; i++) { const x = i / 600; pts.push([g.X(x), g.Y(IAB(x))]); } line(ctx, pts, c.sig, 2.2);
    line(ctx, [[g.X(QKEY), g.Y(0)], [g.X(QKEY), g.Y(IAB(QKEY))]], c.ok, 1.2, [3, 3]);
    txt(ctx, tr("우리 key 1.85%", "our key 1.85%"), g.X(QKEY) + 4, g.Y(0.06), { color: c.ok, size: 10.5 });
    dot(ctx, g.X(q), g.Y(IAB(q)), 5.5, c.sig, c.bg);
    if (n) { const qe = (S.n[0][1] + S.n[1][0]) / n, Ie = Iemp(); dot(ctx, g.X(qe), g.Y(Ie), 5, c.miss, c.ink); }
    txt(ctx, tr("파랑 = 1 − h(q), 주황 = 센 수로 계산", "blue = 1 − h(q), orange = from the counts"), bx.l + bx.w, bx.t - 8, { color: c.muted, size: 10.5, align: "right" });
  });
  const pl = playLoop(f, $("bCplay"), () => { for (let k = 0; k < 60; k++) { const a = S.rng.u() < 0.5 ? 0 : 1, b = S.rng.u() < S.q ? 1 - a : a; S.n[a][b]++; } upd(false); return N() < 200000; }, [tr("▶ bit 보내기", "▶ Send bits"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  function upd(repaint = true) { const n = N(), I = IAB(S.q);
    let s = `q = ${pct(S.q, 2)}: ${tr("이론", "theory")} I(A;B) = 1 − h(q) = ${I.toFixed(3)} bit ${tr("(bit당)", "per bit")}`;
    if (n) { const e = S.n[0][1] + S.n[1][0]; s += `\n${tr("시뮬레이션", "simulation")}: N = ${fmt(n)}, ${tr("오류", "errors")} ${fmt(e)} (${pct(e / n, 2)}) → ${tr("표에서 계산한", "from the table")} I = ${Iemp().toFixed(3)} bit`;
      /* 센 수로 entropy들 / entropies from the counts */
      const Hs = ps => -ps.reduce((t, v) => t + (v > 0 ? v * Math.log2(v) : 0), 0);
      const HA = Hs([(S.n[0][0] + S.n[0][1]) / n, (S.n[1][0] + S.n[1][1]) / n]), HB = Hs([(S.n[0][0] + S.n[1][0]) / n, (S.n[0][1] + S.n[1][1]) / n]), HAB = Hs([S.n[0][0] / n, S.n[0][1] / n, S.n[1][0] / n, S.n[1][1] / n]);
      s += `\nH(A) = ${HA.toFixed(3)}, H(B) = ${HB.toFixed(3)}, H(A,B) = ${HAB.toFixed(3)} → H(A|B) = H(A,B) − H(B) = ${(HAB - HB).toFixed(3)} → I = H(A) − H(A|B) = ${(HA - HAB + HB).toFixed(3)} bit`; }
    else s += `\nH(A) = 1, H(A|B) = h(q) = ${H2(S.q).toFixed(3)} → I = H(A) − H(A|B) = ${I.toFixed(3)} bit`;
    $("rC").textContent = s; if (repaint) paint(f); }
  bindRange("iCq", "oCq", v => pct(v, 2), v => { S.q = v; S.n = [[0, 0], [0, 0]]; upd(); });
  $("bCreset").addEventListener("click", () => { S.n = [[0, 0], [0, 0]]; S.rng = makeRng(newSeed()); upd(); });
  S.q = +$("iCq").value; upd();
})();

/* ───────────── 9절 (1): I/R 그래프를 한 단계씩 / §9 (1) the I/R graph, step by step ───────────── */
(function () {
  const S = { st: 6, f: 1, t: 1 };
  const STEP = {
    1: tr("1단계 · 축. 가로 = Alice와 Bob이 sifting한 key에서 재는 오류 확률 q (0: 같은 key, 50%: Bob의 bit가 동전 던지기). 세로 = sifting한 bit 하나에 담긴 mutual information (0: 공통 정보 없음, 1: 완전히 같음).",
          "Step 1 · Axes. x = the error probability q that Alice and Bob measure on the sifted key (0: identical keys, 50%: Bob's bits are coin flips). y = mutual information per sifted bit (0: nothing in common, 1: identical)."),
    2: tr("2단계 · Alice–Bob 곡선. 오류가 무작위이고 대칭이면 A→B는 BSC이고 I_AB = 1 − h(q) (8절). 점 다섯: q = 0 → 1, 5% → 0.71, 10% → 0.53, 25% → 0.19, 50% → 0. 이어 그리면 검은 곡선. 오류의 원인은 묻지 않는다.",
          "Step 2 · Alice–Bob curve. With random, symmetric errors A→B is a BSC and I_AB = 1 − h(q) (§8). Five points: q = 0 → 1, 5% → 0.71, 10% → 0.53, 25% → 0.19, 50% → 0. Join them: the solid curve. It does not ask what caused the errors."),
    3: tr("3단계 · Eve의 점. Eve가 비율 f를 가로챈다. 맞는 basis (½): bit를 정확히 알고 Bob 오류 없음. 틀린 basis (½): 아무것도 모르고 Bob이 절반 틀림. 그래서 q = f/4, I_AE = f/2. f = 0, ¼, ½, ¾, 1 → (0, 0), (6.25%, 0.125), (12.5%, 0.25), (18.75%, 0.375), (25%, 0.5): 직선 I_AE = 2q. 모든 photon보다 더 가로챌 수 없으니 q = 25%에서 끝난다.",
          "Step 3 · Eve's points. Eve intercepts a fraction f. Right basis (½): she knows the bit, Bob has no error. Wrong basis (½): she knows nothing, Bob is wrong half the time. So q = f/4 and I_AE = f/2. f = 0, ¼, ½, ¾, 1 → (0, 0), (6.25%, 0.125), (12.5%, 0.25), (18.75%, 0.375), (25%, 0.5): the straight line I_AE = 2q. It ends at q = 25% because she cannot intercept more than every photon."),
    4: tr("4단계 · 왜 0.5인가. Alice가 basis를 공개하면 Eve는 자기 bit 중 어느 절반이 정확한지 안다 (erasure channel). 모른다면 Alice와 75%만 같은 BSC가 되어 1 − h(0.25) = 0.19 bit뿐이다. f = 1에서 I_AB = 0.19 < I_AE = 0.5: 비밀 key를 만들 수 없다.",
          "Step 4 · Why 0.5. Once Alice announces her bases, Eve knows which half of her bits are exact (an erasure channel). If she did not, her bits would agree with Alice's 75% of the time, a BSC worth only 1 − h(0.25) = 0.19 bit. At f = 1, I_AB = 0.19 < I_AE = 0.5: no secret key."),
    5: tr("5단계 · 교차와 규칙. 한쪽 방향 공개 대화로 비밀 key를 만들 수 있는 조건은 I_AB > I_AE (Csiszár–Körner), 그 차이가 bit당 key 길이의 한계다 (slide 26). 두 선은 q* = 17.05% (f = 68%, I = 0.34)에서 만난다. 왼쪽 초록 = key 가능, 오른쪽 빨강 = 불가능.",
          "Step 5 · Crossing and rule. With one-way public discussion a secret key can be distilled when I_AB > I_AE (Csiszár–Körner), and the difference bounds the key length per bit (slide 26). The lines cross at q* = 17.05% (f = 68%, I = 0.34). Green left = key possible, red right = not."),
    6: tr("6단계 · 실제 run. 2025-10-27 (q = 1.8%)은 I_AB = 0.87. 오류가 모두 I/R 때문이라고 해도 f = 7.4%, I_AE = 0.037이라 bit당 0.83 bit까지 비밀. polarizer run (47%)은 I_AB = 0.003: 남는 것이 없다. Eve가 더 잘할 수 있나? → 10절.",
          "Step 6 · Real runs. 2025-10-27 (q = 1.8%) has I_AB = 0.87. Even if every error were Eve's I/R, f = 7.4% and I_AE = 0.037, so up to 0.83 secret bit per bit. The polarizer run (47%) has I_AB = 0.003: nothing left. Can Eve do better? → §10.")
  };
  let raf = 0;
  const f = fig("cvR", w => (w >= 640 ? 390 : 380), (ctx, w, h, c) => {
    const box = { l: 54, t: 26, w: w - 76, h: h - 74 }, st = S.st, T = S.t;
    const { X, Y } = axes(ctx, c, box, [0, 0.5], [0, 1], { xt: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => [v, v.toFixed(1)]), yt: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map(v => [v, v.toFixed(1)]), xlabel: tr("오류 확률 q (QBER)", "probability of error q (QBER)"), ylabel: tr("mutual information (sifting한 bit당 bit)", "mutual information in bits (per sifted bit)") });
    if (st >= 5) { /* 영역 / regions */
      ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = c.okwash; ctx.fillRect(X(0), box.t, X(QIR) - X(0), box.h);
      ctx.fillStyle = "rgba(214,69,65,0.10)"; ctx.fillRect(X(QIR), box.t, X(0.5) - X(QIR), box.h); ctx.restore();
      txt(ctx, tr("비밀 key 가능", "secret key possible"), X(0.035), Y(0.955), { color: c.ok, size: 11.5, w: "700" });
      txt(ctx, tr("비밀 key 불가능 (I_AB < I_AE)", "no secret key (I_AB < I_AE)"), X(0.31), Y(0.62), { color: c.fa, size: 11.5, w: "700" });
      line(ctx, [[X(QIR), box.t], [X(QIR), box.t + box.h]], c.ink, 1.2, [4, 4]);
      txt(ctx, `q* = ${pct(QIR, 2)}`, X(QIR) + 4, box.t + 12, { color: c.ink, size: 11, mono: true, w: "600" });
      dot(ctx, X(QIR), Y(2 * QIR), 5, c.ink, c.bg);
    }
    if (st >= 2) { /* Alice–Bob 곡선 / Alice–Bob curve */
      const qmax = st === 2 ? 0.5 * T : 0.5, pts = [];
      for (let i = 0; i <= 300; i++) { const x = i / 300 * qmax; pts.push([X(x), Y(IAB(x))]); }
      line(ctx, pts, c.sig, 2.6);
      [0, 0.05, 0.1, 0.25, 0.5].forEach(x => { if (x <= qmax + 1e-9) { dot(ctx, X(x), Y(IAB(x)), 4.2, c.sig, c.bg); if (st === 2) txt(ctx, IAB(x).toFixed(2), X(x) + 6, Y(IAB(x)) - 6, { color: c.sig, size: 10.5, mono: true }); } });
      txt(ctx, "I_AB = 1 − h(q)", X(0.09), Y(0.72), { color: c.sig, size: 12, mono: true, w: "600" });
    }
    if (st >= 3) { /* Eve 선 / Eve's line */
      const fm = st === 3 ? T : 1, pts = [[X(0), Y(0)], [X(fm / 4), Y(fm / 2)]];
      line(ctx, pts, c.fa, 2.4, [8, 6]);
      [0, 0.25, 0.5, 0.75, 1].forEach(fr => { if (fr <= fm + 1e-9) { ctx.fillStyle = c.fa; ctx.globalAlpha = 0.85; ctx.fillRect(X(fr / 4) - 3.5, Y(fr / 2) - 3.5, 7, 7); ctx.globalAlpha = 1;
        if (st === 3) txt(ctx, `f = ${fr}`, X(fr / 4) - 8, Y(fr / 2) - 9, { color: c.fa, size: 10, mono: true, align: "right" }); } });
      txt(ctx, "I_AE = f/2 = 2q", X(0.03), Y(0.3), { color: c.fa, size: 12, mono: true, w: "600" });
      /* 지금의 f / current f */
      const q = S.f / 4;
      line(ctx, [[X(q), Y(IAB(q))], [X(q), Y(S.f / 2)]], IAB(q) > S.f / 2 ? c.ok : c.fa, 2);
      ctx.fillStyle = c.fa; ctx.fillRect(X(q) - 6, Y(S.f / 2) - 6, 12, 12); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.2; ctx.strokeRect(X(q) - 6, Y(S.f / 2) - 6, 12, 12);
      ctx.fillStyle = c.sig; ctx.fillRect(X(q) - 6, Y(IAB(q)) - 6, 12, 12); ctx.strokeRect(X(q) - 6, Y(IAB(q)) - 6, 12, 12);
      txt(ctx, "I_AE", X(q) + 10, Y(S.f / 2) - 8, { color: c.fa, size: 11.5, mono: true, w: "700" });
      txt(ctx, "I_AB", X(q) + 10, Y(IAB(q)) + 16, { color: c.sig, size: 11.5, mono: true, w: "700" });
    }
    if (st === 4) { /* 0.5와 0.19 / 0.5 versus 0.19 */
      const x = X(0.25) + 14, tx = x + 14, mw = box.l + box.w - tx - 4;
      line(ctx, [[x, Y(0.5)], [x + 8, Y(0.5)], [x + 8, Y(0.189)], [x, Y(0.189)]], c.ink, 1.6);
      let yy = Y(0.47);
      yy += 15 * wrapTxt(ctx, tr("I_AB < I_AE: 비밀 key 없음", "I_AB < I_AE: no secret key"), tx, yy, mw, 15, { color: c.ink, size: 11.5, w: "700" }) + 4;
      yy += 14 * wrapTxt(ctx, tr("Eve가 좋은 bit를 모른다면 BSC 25% → 0.19 bit", "if Eve could not tell her good bits: BSC 25% → 0.19 bit"), tx, yy, mw, 14, { color: c.muted, size: 10.5 }) + 4;
      wrapTxt(ctx, tr("basis 공개 뒤 Eve는 어느 bit가 맞는지 안다 → 0.5 bit", "after the basis announcement she knows which bits are right → 0.5 bit"), tx, yy, mw, 14, { color: c.muted, size: 10.5 });
    }
    if (st >= 6) { /* 실제 run / real runs */
      RUNS.forEach((r, i) => { const q = Math.min(r.b, 0.5); dot(ctx, X(q), Y(IAB(q)), 5, c.ok, c.ink);
        if (i === 0) txt(ctx, `2025-10-27: ${pct(r.b, 1)}`, X(q) + 14, Y(IAB(q)) - 4, { color: c.ok, size: 10.5, w: "600" });
        if (r.b > 0.4) txt(ctx, tr("polarizer run 47%", "polarizer run 47%"), X(q) - 6, Y(IAB(q)) - 10, { color: c.ok, size: 10.5, align: "right", w: "600" }); });
    }
    txt(ctx, tr(`${S.st}단계 / 6`, `step ${S.st} of 6`), box.l + box.w, box.t - 8, { color: c.muted, size: 10.5, align: "right" });
  });
  function grow() { /* 새 단계는 그려지듯 나타난다 / a new step appears as if being drawn */
    cancelAnimationFrame(raf); if (REDUCED || (S.st !== 2 && S.st !== 3)) { S.t = 1; paint(f); return; }
    S.t = 0; const t0 = performance.now();
    const loop = t => { S.t = Math.min(1, (t - t0) / 1400); paint(f); if (S.t < 1) raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
  }
  function upd() { const q = S.f / 4, ab = IAB(q), ae = S.f / 2, m = ab - ae;
    $("rR").textContent = STEP[S.st] + `\n\nf = ${S.f.toFixed(2)} → q = ${pct(q, 2)}, I_AB = ${ab.toFixed(3)}, I_AE = ${ae.toFixed(3)} → I_AB − I_AE = ${m >= 0 ? "+" : ""}${m.toFixed(3)} ` +
      (m > 0 ? tr("(비밀 key 가능)", "(secret key possible)") : tr("(비밀 key 불가능)", "(no secret key)"));
    paint(f); }
  bindSeg("gRstep", v => { S.st = +v; upd(); grow(); });
  bindRange("iRf", "oRf", v => v.toFixed(2), v => { S.f = v; upd(); });
  S.f = +$("iRf").value; upd();
})();

/* ───────────── 9절 (2): photon 하나씩 I/R 시뮬레이션 / §9 (2) intercept-resend, photon by photon ───────────── */
(function () {
  const S = { f: 1, rng: makeRng(9091), rows: [], sent: 0, sift: 0, err: 0, know: 0, acc: 0 };
  const POL = (basis, bit) => (basis === 0 ? (bit ? 1 : 2) : (bit ? 3 : 4)); /* H=1, V=0, D=1, A=0 (BobExtractKey.py) */
  function photon() { const R = S.rng;
    const aB = R.u() < 0.5 ? 0 : 1, aBit = R.u() < 0.5 ? 0 : 1, eve = R.u() < S.f;
    let ph = [aB, aBit], eB = -1, eBit = -1;
    if (eve) { eB = R.u() < 0.5 ? 0 : 1; eBit = eB === aB ? aBit : (R.u() < 0.5 ? 0 : 1); ph = [eB, eBit]; }
    const bB = R.u() < 0.5 ? 0 : 1, bBit = bB === ph[0] ? ph[1] : (R.u() < 0.5 ? 0 : 1);
    const keep = aB === bB, err = keep && bBit !== aBit, know = keep && eve && eB === aB;
    S.sent++; if (keep) { S.sift++; if (err) S.err++; if (know) S.know++; }
    S.rows.push({ k: S.sent, aB, aBit, eve, eB, eBit, bB, bBit, keep, err, know }); if (S.rows.length > 10) S.rows.shift(); }
  const f = fig("cvM", w => (w >= 760 ? 330 : 680), (ctx, w, h, c) => {
    const side = w >= 760, A = side ? { x: 0, y: 0, w: w * 0.56, h } : { x: 0, y: 0, w, h: 330 }, B = side ? { x: w * 0.56 + 14, y: 0, w: w * 0.44 - 14, h } : { x: 0, y: 340, w, h: h - 340 };
    /* 표 / table */
    const cols = ["#", "Alice", "Eve", tr("Bob basis", "Bob basis"), "Bob", tr("남김", "kept"), tr("오류", "error"), tr("Eve 앎", "Eve knows")], cw = A.w / cols.length, RH = 27;
    cols.forEach((t, j) => txt(ctx, t, A.x + (j + 0.5) * cw, A.y + 16, { color: c.muted, size: 10.5, align: "center", w: "600" }));
    S.rows.forEach((r, i) => { const y = A.y + 24 + i * RH, cy = y + RH / 2;
      if (r.keep) { ctx.fillStyle = r.err ? "rgba(214,69,65,0.16)" : c.okwash; ctx.fillRect(A.x, y, A.w, RH - 2); }
      txt(ctx, fmt(r.k), A.x + 0.5 * cw, cy + 4, { color: c.muted, size: 10.5, align: "center", mono: true });
      polGlyph(ctx, A.x + 1.5 * cw - 9, cy, POL(r.aB, r.aBit), 7, c.ink); txt(ctx, String(r.aBit), A.x + 1.5 * cw + 6, cy + 4, { color: c.ink, size: 11, mono: true });
      if (r.eve) { polGlyph(ctx, A.x + 2.5 * cw - 9, cy, POL(r.eB, r.eBit), 7, r.eB === r.aB ? c.ok : c.fa); txt(ctx, String(r.eBit), A.x + 2.5 * cw + 6, cy + 4, { color: r.eB === r.aB ? c.ok : c.fa, size: 11, mono: true }); }
      else txt(ctx, "—", A.x + 2.5 * cw, cy + 4, { color: c.muted, size: 11, align: "center" });
      txt(ctx, r.bB === 0 ? "+" : "×", A.x + 3.5 * cw, cy + 4, { color: c.ink, size: 13, align: "center", mono: true });
      txt(ctx, String(r.bBit), A.x + 4.5 * cw, cy + 4, { color: r.err ? c.fa : c.ink, size: 11.5, align: "center", mono: true, w: "600" });
      txt(ctx, r.keep ? "✓" : "·", A.x + 5.5 * cw, cy + 4, { color: r.keep ? c.ok : c.muted, size: 12, align: "center" });
      txt(ctx, r.err ? "✗" : "", A.x + 6.5 * cw, cy + 4, { color: c.fa, size: 12, align: "center", w: "700" });
      txt(ctx, r.know ? "✓" : "", A.x + 7.5 * cw, cy + 4, { color: c.fa, size: 12, align: "center", w: "700" }); });
    if (!S.rows.length) txt(ctx, tr("▶을 누르면 photon이 하나씩 지나간다", "Press ▶ to send photons one by one"), A.x + A.w / 2, A.y + 80, { color: c.muted, size: 12, align: "center" });
    txt(ctx, tr("Eve 칸: 초록 = Alice와 같은 basis, 빨강 = 다른 basis", "Eve column: green = same basis as Alice, red = other basis"), A.x + 4, A.y + 24 + 10 * RH + 16, { color: c.muted, size: 10.5 });
    /* 그래프 / graph */
    const box = { l: B.x + 44, t: B.y + 24, w: B.w - 56, h: B.h - 66 };
    const box2 = { ...box, t: box.t + 14, h: box.h - 14 };
    const { X, Y } = axes(ctx, c, box2, [0, 0.3], [0, 1], { xt: [0, 0.1, 0.2, 0.3].map(v => [v, pct(v, 0)]), yt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), xlabel: tr("측정한 오류 q", "measured error q"), ylabel: tr("bit / sifting한 bit", "bits per sifted bit") });
    const pts = []; for (let i = 0; i <= 200; i++) { const x = i / 200 * 0.3; pts.push([X(x), Y(IAB(x))]); } line(ctx, pts, c.sig, 2);
    line(ctx, [[X(0), Y(0)], [X(0.25), Y(0.5)]], c.fa, 2, [7, 5]);
    if (S.sift) { const q = S.err / S.sift, k = S.know / S.sift, sq = Math.sqrt(q * (1 - q) / S.sift), sk = Math.sqrt(k * (1 - k) / S.sift);
      line(ctx, [[X(q - sq), Y(k)], [X(q + sq), Y(k)]], c.ink, 1.2); line(ctx, [[X(q), Y(k - sk)], [X(q), Y(k + sk)]], c.ink, 1.2);
      ctx.fillStyle = c.fa; ctx.fillRect(X(q) - 5, Y(k) - 5, 10, 10);
      ctx.fillStyle = c.sig; ctx.fillRect(X(q) - 5, Y(IAB(q)) - 5, 10, 10); }
    txt(ctx, tr("빨강 ■ = 잰 Eve 정보 · 파랑 ■ = 1 − h(잰 q)", "red ■ = measured Eve information · blue ■ = 1 − h(measured q)"), box.l + box.w, box.t - 8, { color: c.muted, size: 10.5, align: "right" });
  });
  /* 처음 30개는 초당 5개 (표를 읽을 수 있게), 300개까지 초당 60개, 그다음 초당 1500개
     First 30 photons at 5 per second (readable table), then 60 per second up to 300, then 1500 per second */
  const pl = playLoop(f, $("bMplay"), dt => { const rate = S.sent < 30 ? 5 : S.sent < 300 ? 60 : 1500;
    S.acc += REDUCED ? 400 : dt * rate; const n = Math.floor(S.acc); S.acc -= n; for (let i = 0; i < n; i++) photon(); upd(false); return S.sent < 200000; }, [tr("▶ photon 보내기", "▶ Send photons"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  function upd(repaint = true) {
    let s = `f = ${S.f.toFixed(2)}: ${tr("이론", "theory")} q = f/4 = ${pct(S.f / 4, 1)}, I_AE = f/2 = ${(S.f / 2).toFixed(3)}`;
    if (S.sent) s += `\n${tr("보냄", "sent")} ${fmt(S.sent)} → ${tr("sifting", "sifted")} ${fmt(S.sift)} → ${tr("오류", "errors")} ${fmt(S.err)} (${pct(S.err / Math.max(1, S.sift), 1)}) · ${tr("Eve가 정확히 아는 bit", "bits Eve knows exactly")} ${fmt(S.know)} (${(S.know / Math.max(1, S.sift)).toFixed(3)})`;
    $("rM").textContent = s; if (repaint) paint(f); }
  const reset = () => { S.rows = []; S.sent = S.sift = S.err = S.know = 0; S.acc = 0; S.rng = makeRng(newSeed()); upd(); };
  bindRange("iMf", "oMf", v => v.toFixed(2), v => { S.f = v; reset(); });
  $("bMreset").addEventListener("click", reset);
  S.f = +$("iMf").value; upd();
})();

/* ───────────── 10절 (1): random U로 부등식 시험 / §10 (1) testing the inequality with random U ───────────── */
(function () {
  const S = { d: 0.1, dots: [], max: 0, rng: makeRng(10101) };
  /* Haar random 4×4 unitary: 복소 Gauss 행렬의 Gram–Schmidt / Gram–Schmidt of a complex Gaussian matrix */
  function randU() { const R = S.rng, cols = [];
    for (let j = 0; j < 4; j++) { let v = Array.from({ length: 4 }, () => [R.n(), R.n()]);
      cols.forEach(u => { let re = 0, im = 0; for (let i = 0; i < 4; i++) { re += u[i][0] * v[i][0] + u[i][1] * v[i][1]; im += u[i][0] * v[i][1] - u[i][1] * v[i][0]; }
        v = v.map((x, i) => [x[0] - (re * u[i][0] - im * u[i][1]), x[1] - (re * u[i][1] + im * u[i][0])]); });
      const nr = Math.sqrt(v.reduce((s, x) => s + x[0] * x[0] + x[1] * x[1], 0)); cols.push(v.map(x => [x[0] / nr, x[1] / nr])); }
    return cols; /* cols[j][i] = U[i][j] */ }
  /* 기저 |b e⟩ = 2b + e. 입력 |0⟩_A|0⟩_E = 0번 열, |1⟩_A|0⟩_E = 2번 열 / basis |b e⟩ = 2b + e; inputs are columns 0 and 2 */
  function trial() { const U = randU(), c0 = U[0], c2 = U[2], a2 = x => x[0] * x[0] + x[1] * x[1];
    let peb = 0.5 * (a2(c0[2]) + a2(c0[3]) + a2(c2[0]) + a2(c2[1]));
    peb = Math.min(peb, 1 - peb);   /* Bob은 자기 bit를 늘 뒤집어 쓸 수 있다 (원 식은 x → 1 − x에 대칭) / Bob can always flip his bits (the circle is symmetric under x → 1 − x) */
    const plus = c0.map((x, i) => [(x[0] + c2[i][0]) / Math.SQRT2, (x[1] + c2[i][1]) / Math.SQRT2]), minus = c0.map((x, i) => [(x[0] - c2[i][0]) / Math.SQRT2, (x[1] - c2[i][1]) / Math.SQRT2]);
    const rhoE = v => { const r = [[0, [0, 0]], [[0, 0], 0]]; let r00 = 0, r11 = 0, re = 0, im = 0;
      for (let b = 0; b < 2; b++) { const x = v[2 * b], y = v[2 * b + 1]; r00 += a2(x); r11 += a2(y); re += x[0] * y[0] + x[1] * y[1]; im += x[1] * y[0] - x[0] * y[1]; }
      return [r00, r11, re, im]; };
    const p = rhoE(plus), m = rhoE(minus), dd = (p[0] - m[0] - (p[1] - m[1])) / 2, ore = p[2] - m[2], oim = p[3] - m[3];
    const pee = 0.5 - 0.5 * Math.sqrt(dd * dd + ore * ore + oim * oim);   /* ½ − ¼‖ρ₊ − ρ₋‖₁ */
    S.dots.push([peb, pee]); S.max = Math.max(S.max, (peb - 0.5) ** 2 + (pee - 0.5) ** 2); }
  const f = fig("cvT", w => (w >= 640 ? 400 : Math.min(w, 420)), (ctx, w, h, c) => {
    const s = Math.min(w - 90, h - (w >= 640 ? 74 : 92)), box = { l: 58, t: 26, w: s, h: s };
    const { X, Y } = axes(ctx, c, box, [0, 0.5], [0, 0.5], { xt: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => [v, v.toFixed(1)]), yt: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => [v, v.toFixed(1)]), xlabel: tr("Bob의 오류 Pe_B (Z basis)", "Bob's error Pe_B (Z basis)"), ylabel: tr("Eve의 오류 Pe_E (X basis, 최선 추측)", "Eve's error Pe_E (X basis, best guess)") });
    /* 금지 영역 (원 밖) / forbidden region (outside the circle) */
    ctx.save(); clipBox(ctx, box); ctx.beginPath(); ctx.rect(box.l, box.t, box.w, box.h); ctx.moveTo(X(0.5) + (X(0.5) - X(0)), Y(0.5)); ctx.arc(X(0.5), Y(0.5), X(0.5) - X(0), 0, 2 * Math.PI, true);
    ctx.fillStyle = "rgba(214,69,65,0.10)"; ctx.fill("evenodd"); ctx.restore(); ctx.restore();
    clipBox(ctx, box); S.dots.forEach(([x, y]) => { ctx.fillStyle = c.sig; ctx.globalAlpha = 0.45; ctx.fillRect(X(x) - 1.6, Y(y) - 1.6, 3.2, 3.2); }); ctx.globalAlpha = 1; ctx.restore();
    const arc = []; for (let i = 0; i <= 200; i++) { const d = i / 200 * 0.5; arc.push([X(d), Y(PEbest(d))]); } line(ctx, arc, c.vio, 2.6);
    txt(ctx, tr("quantum mechanics가 금지", "forbidden by quantum mechanics"), X(0.012), Y(0.02), { color: c.fa, size: 11, w: "600" });
    line(ctx, [[X(0), Y(0.5)], [X(0.25), Y(0.25)]], c.fa, 2.2, [7, 5]);
    const d = S.d, pe = PEbest(d);
    dot(ctx, X(d), Y(pe), 6.5, c.vio, c.ink);
    if (d <= 0.25) { dot(ctx, X(d), Y(0.5 - d), 5.5, c.fa, c.ink); line(ctx, [[X(d), Y(0.5 - d) + 6], [X(d), Y(pe) - 7]], c.ink, 1, [3, 3]); }
    /* 오른쪽 설명 / legend at the right */
    const lx = box.l + box.w + 16;
    const LG = [[tr("최선의 copier (원 위)", "best copiers (on the circle)"), c.vio, null], [tr("intercept-resend (모든 bit를 추측)", "intercept-resend (guessing every bit)"), c.fa, [7, 5]], [tr("random U 하나 = 점 하나", "one random U = one dot"), c.sig, "dot"]];
    if (w - lx > 150) { const mw = w - lx - 4;
      txt(ctx, "(Pe_B − ½)² + (Pe_E − ½)² ≤ ¼", lx, box.t + 14, { color: c.ink, size: 11, mono: true });
      LG.forEach(([t, col_, dash], i) => { const y = box.t + 40 + 20 * i;
        if (dash === "dot") { ctx.fillStyle = col_; ctx.globalAlpha = 0.6; ctx.fillRect(lx + 8, y - 4, 4, 4); ctx.globalAlpha = 1; } else line(ctx, [[lx, y - 2], [lx + 20, y - 2]], col_, 2.4, dash);
        wrapTxt(ctx, t, lx + 26, y + 2, mw - 26, 14, { color: c.ink, size: 10.5 }); });
      txt(ctx, tr(`random U: ${fmt(S.dots.length)}개`, `random U tried: ${fmt(S.dots.length)}`), lx, box.t + 124, { color: c.sig, size: 11 });
      txt(ctx, tr(`최대 좌변 = ${S.max.toFixed(4)}`, `largest left side = ${S.max.toFixed(4)}`), lx, box.t + 142, { color: c.ink, size: 11, mono: true }); }
    else { txt(ctx, tr("보라 = 최선의 copier, 빨강 점선 = intercept-resend", "violet = best copiers, red dashed = intercept-resend"), box.l, box.t + box.h + 44, { color: c.muted, size: 10.5 }); }
  });
  const pl = playLoop(f, $("bTplay"), () => { for (let i = 0; i < 40; i++) trial(); upd(false); return S.dots.length < 4000; }, [tr("▶ random U 해 보기", "▶ Try random U"), tr("❚❚ 멈춤", "❚❚ Pause")]);
  function upd(repaint = true) { const d = S.d, pe = PEbest(d);
    let s = `Pe_B = ${d.toFixed(3)}: ${tr("최선의 Eve", "best Eve")} Pe_E = ½ − √(Pe_B(1 − Pe_B)) = ${pe.toFixed(3)} → I_AE = 1 − h = ${IOPT(d).toFixed(3)} · I_AB = ${IAB(d).toFixed(3)}`;
    if (d <= 0.25) s += `\n${tr("같은 Pe_B의 intercept-resend", "intercept-resend at the same Pe_B")}: f = ${(4 * d).toFixed(2)}, Pe_E = ${(0.5 - d).toFixed(3)}, I_AE = 2q = ${(2 * d).toFixed(3)} → ${tr("최선의 Eve가 더 안다", "the best Eve knows more")} (${IOPT(d).toFixed(3)} ${IOPT(d) >= 2 * d ? ">" : "<"} ${(2 * d).toFixed(3)})`;
    if (S.dots.length) s += `\nrandom U ${fmt(S.dots.length)}${tr("개: 모두 원 안", ": all inside the circle")} · ${tr("최대", "largest")} (Pe_B − ½)² + (Pe_E − ½)² = ${S.max.toFixed(4)} (${tr("한계", "bound")} 0.25)`;
    $("rT").textContent = s; if (repaint) paint(f); }
  bindRange("iTd", "oTd", v => v.toFixed(3), v => { S.d = v; upd(); });
  $("bTreset").addEventListener("click", () => { S.dots = []; S.max = 0; S.rng = makeRng(newSeed()); upd(); });
  S.d = +$("iTd").value; upd();
})();

/* ───────────── 10절 (2): 세 Eve의 곡선 / §10 (2) three Eves on one graph ───────────── */
(function () {
  const S = { q: 0.13, on: { ir: true, opt: true, coh: true } };
  const f = fig("cvA", w => (w >= 640 ? 380 : 370), (ctx, w, h, c) => {
    const box = { l: 54, t: 26, w: w - 76, h: h - 74 };
    const { X, Y } = axes(ctx, c, box, [0, 0.5], [0, 1], { xt: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => [v, pct(v, 0)]), yt: [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => [v, v.toFixed(1)]), xlabel: tr("오류 확률 q", "probability of error q"), ylabel: tr("mutual information (bit)", "mutual information (bits)") });
    const curve = (fn, a, b, col_, wd, dash) => { const p = []; for (let i = 0; i <= 300; i++) { const x = a + (b - a) * i / 300; p.push([X(x), Y(Math.min(1, fn(x)))]); } line(ctx, p, col_, wd, dash); };
    line(ctx, [[X(0.13), box.t], [X(0.13), box.t + box.h]], c.muted, 1, [2, 4]); txt(ctx, tr("수업 경보 13%", "course alarm 13%"), X(0.13) + 4, Y(0.97), { color: c.muted, size: 10.5 });
    line(ctx, [[X(QKEY), Y(0)], [X(QKEY), Y(0.08)]], c.ok, 2); txt(ctx, tr("우리 run", "our run"), X(QKEY) + 4, Y(0.03), { color: c.ok, size: 10.5 });
    curve(IAB, 0, 0.5, c.sig, 2.8);
    const cross = [];
    if (S.on.ir) { curve(x => 2 * x, 0, 0.25, c.fa, 2.2, [8, 6]); cross.push([QIR, c.fa, "17.05%"]); }
    if (S.on.opt) { curve(IOPT, 0, 0.5, c.vio, 2.2); cross.push([QOPT, c.vio, "14.64%"]); }
    if (S.on.coh) { curve(H2, 0, 0.5, c.miss, 2.2); cross.push([QCOH, c.miss, "11.00%"]); }
    cross.forEach(([x, col_, lab], i) => { dot(ctx, X(x), Y(IAB(x)), 5, col_, c.ink); line(ctx, [[X(x), Y(IAB(x))], [X(x), Y(0)]], col_, 1, [3, 3]);
      txt(ctx, lab, X(x) + 4, Y(0) - 8 - 14 * i, { color: col_, size: 10.5, mono: true, w: "600" }); });
    line(ctx, [[X(S.q), box.t], [X(S.q), box.t + box.h]], c.ink, 1.2);
    /* 범례 / legend */
    const L = [["I_AB = 1 − h(q)", c.sig, true]].concat(S.on.ir ? [[tr("I/R: 2q", "I/R: 2q"), c.fa, true]] : [], S.on.opt ? [[tr("최선 개별: 1 − h(½ − √(q(1−q)))", "best individual: 1 − h(½ − √(q(1−q)))"), c.vio, true]] : [], S.on.coh ? [[tr("coherent: h(q)", "coherent: h(q)"), c.miss, true]] : []);
    const lx = Math.max(X(0.27), box.l + box.w - 262), ly = Y(0.58);
    L.forEach(([t, col_], i) => { line(ctx, [[lx, ly + 16 * i], [lx + 22, ly + 16 * i]], col_, 2.4); txt(ctx, t, lx + 28, ly + 4 + 16 * i, { color: c.ink, size: 10.5, mono: true }); });
  });
  function upd() { const q = S.q, ab = IAB(q), m = (nm, v) => `${nm} ${v.toFixed(3)} → ${ab - v >= 0 ? "+" : ""}${(ab - v).toFixed(3)} ${ab - v > 0 ? tr("(key 가능)", "(key)") : tr("(key 불가)", "(no key)")}`;
    const parts = [];
    if (S.on.ir) parts.push(q <= 0.25 ? m("I/R", 2 * q) : tr("I/R: q > 25%는 만들 수 없음", "I/R: cannot reach q > 25%"));
    if (S.on.opt) parts.push(m(tr("최선 개별", "best individual"), IOPT(q)));
    if (S.on.coh) parts.push(m("coherent", H2(q)));
    $("rA").textContent = `q = ${pct(q, 2)}: I_AB = ${ab.toFixed(3)}\n` + tr("I_AE와 여유 I_AB − I_AE · ", "I_AE and margin I_AB − I_AE · ") + parts.join(" · ");
    paint(f); }
  bindRange("iAq", "oAq", v => pct(v, 2), v => { S.q = v; upd(); });
  bindToggles("gA", (v, on) => { S.on[v] = on; upd(); });
  S.q = +$("iAq").value; upd();
})();

/* ───────────── 11절: 비밀 비율 / §11 secret fraction ───────────── */
(function () {
  const S = { q: 0.0187 };
  const f = fig("cv8", w => (w >= 640 ? 290 : 310), (ctx, w, h, c) => {
    const box = { l: 48, t: 24, w: w - 64, h: h - 62 };
    const { X, Y } = axes(ctx, c, box, [0, 0.15], [0, 1], { xt: [0, 0.025, 0.05, 0.075, 0.1, 0.125, 0.15].map(v => [v, pct(v, 1)]), yt: [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => [v, v.toFixed(1)]), xlabel: "QBER Q", ylabel: tr("비밀 비율 r = 1 − 2h(Q)", "secret fraction r = 1 − 2h(Q)") });
    const q = []; for (let i = 0; i <= 300; i++) { const x = i / 300 * 0.15; q.push([X(x), Y(Math.max(0, 1 - 2 * H2(x)))]); } line(ctx, q, c.vio, 2.2);
    line(ctx, [[X(0.11), box.t], [X(0.11), box.t + box.h]], c.fa, 1.4, [5, 4]); txt(ctx, tr("11%: r = 0", "11%: r = 0"), X(0.11) + 5, box.t + 12, { color: c.fa, size: 10.5 });
    RUNS.filter(u => u.p < 0.15).forEach(u => dot(ctx, X(u.p), Y(1 - 2 * H2(u.p)), 5, c.ok, c.ink));
    dot(ctx, X(S.q), Y(Math.max(0, 1 - 2 * H2(S.q))), 6, c.vio, c.ink);
    txt(ctx, tr("초록 = 실제 정상 run (XOR로 측정한 p)", "green = real normal runs (p from XOR)"), box.l + box.w, box.t - 8, { color: c.muted, size: 10.5, align: "right" });
  });
  function upd() { const r = Math.max(0, 1 - 2 * H2(S.q));
    $("r8").textContent = `Q = ${pct(S.q, 2)}: h(Q) = ${H2(S.q).toFixed(3)}, r = ${r.toFixed(3)} → ${tr("2025-10-27 key 16,941 bit 중 비밀", "secret bits from the 16,941-bit key")}: ${fmt(Math.round(r * 16941))}`; paint(f); }
  bindRange("i8q", "o8q", v => pct(v, 1), v => { S.q = v; upd(); });
  S.q = +$("i8q").value; upd();
})();

/* ───────────── 14절: data 분석 / §14 data analysis ───────────── */
(function () {
  const num = id => { const v = $(id).value.trim(); return v === "" ? NaN : parseFloat(v); };
  function upd() {
    const out = [], s = num("a_s"), k = num("a_k"), e = num("a_e");
    let p1 = NaN;
    if ([s, k].every(isFinite) && s > 0) $("a_f").textContent = pct(k / s); else $("a_f").textContent = "–";
    if (isFinite(e) && e >= 0 && e <= 1000) { p1 = e / 1000; $("a_b").textContent = `${pct(p1, 1)} ± ${pct(Math.sqrt(p1 * (1 - p1) / 1000), 1)}`; } else $("a_b").textContent = "–";
    const n = num("b_n"), m = num("b_c");
    let p2 = NaN;
    if ([n, m].every(isFinite) && n > 0 && m <= n) { const d = 1 - m / n; p2 = pFromD(d); $("b_d").textContent = pct(d, 2); $("b_p").textContent = pct(p2, 2) + (d > 0.5 ? " (d > ½)" : ""); $("b_a").textContent = pct(resid(p2), 3); $("b_r").textContent = Math.max(0, 1 - 2 * H2(p2)).toFixed(3); }
    else ["b_d", "b_p", "b_a", "b_r"].forEach(id => { $(id).textContent = "–"; });
    if (isFinite(p1) && isFinite(p2)) out.push(`${tr("BER 두 번", "BER twice")}: ${tr("1000 bit sample", "1000-bit sample")} ${pct(p1, 2)} vs XOR ${pct(p2, 2)} → ${tr("차이", "difference")} ${((p2 - p1) / Math.max(1e-9, Math.sqrt(p1 * (1 - p1) / 1000))).toFixed(1)} σ` + (p1 > 0.13 ? tr(" · 13% 넘음: 안전하지 않음", " · above 13%: not secure") : ""));
    const cn = num("c_n"), cw = num("c_w"), cx = num("c_x"), pp = isFinite(p2) ? p2 : p1;
    if ([cn, cw].every(isFinite) && cn > 0) { $("c_m").textContent = pct(cw / cn) + (isFinite(cx) ? ` → ${pct(cx / cn)}` : ""); } else $("c_m").textContent = "–";
    $("c_p").textContent = isFinite(pp) ? `${pct(1 - (1 - pp) ** 8)} → ${pct(1 - (1 - resid(pp)) ** 8, 2)}` : "–";
    $("r11").textContent = out.join("\n");
  }
  document.querySelectorAll("#s14 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s14 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
