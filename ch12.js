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

/* ───────────── 8절: 비밀 비율 / §8 secret fraction ───────────── */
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

/* ───────────── 11절: data 분석 / §11 data analysis ───────────── */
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
  document.querySelectorAll("#s11 input").forEach(el => el.addEventListener("input", upd));
  $("b11reset").addEventListener("click", () => { document.querySelectorAll("#s11 input").forEach(el => { el.value = el.defaultValue; }); upd(); });
  upd();
})();
