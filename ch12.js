/* 12장 QKD - II 그림 (한·영 두 page가 같이 쓴다). assets/qlfig.js 다음에 읽는다
   Chapter 12 QKD - II figures (shared by both languages). Load after assets/qlfig.js */
"use strict";
const D12 = CH12_DATA, rad = d => d * Math.PI / 180, pct = (v, d = 1) => (100 * v).toFixed(d) + "%", fmt = v => v.toLocaleString("en-US");
const H2 = q => (q <= 0 || q >= 1 ? 0 : -q * Math.log2(q) - (1 - q) * Math.log2(1 - q));
/* 실제 run (12절 2부): [이름, clock, single, keeper, BER1000, 짝, 같은 XOR, 새 key] / real runs (§12 part 2): [name, clocks, single, keepers, BER1000, pairs, common, new key] */
const RUNS = D12.runs.map(r => ({ nm: r[0], c: r[1], s: r[2], k: r[3], b: r[4], n: r[5], m: r[6], e: r[7] }));
const ANG = { 1: 0, 2: 90, 3: 45, 4: -45 };
function polGlyph(ctx, x, y, p, r, color) { const a = rad(ANG[p]); line(ctx, [[x - r * Math.cos(a), y + r * Math.sin(a)], [x + r * Math.cos(a), y - r * Math.sin(a)]], color, 2.4); }

/* ───────────── 2절 그림 1: sample이 무엇인가 (key 칸 그림) / §2 figure 1: what a sample is (key drawn as cells) ───────────── */
(function () {
  /* 교과서 예: key 400 bit, 다른 bit 2% (8개) 또는 Eve가 모두 가로챌 때 26% (104개). key는 고정, 다시 뽑으면 sample 자리만 바뀐다
     textbook example: a 400-bit key with 2% differing bits (8) or 26% with full intercept-resend (104). The key is fixed; a new draw changes only the sample positions */
  const NK = 400, S = { n: 40, eve: false, samp: [], hist: [] };
  const KEYS = { false: mkKey(0.02, 41), true: mkKey(0.26, 43) };
  function mkKey(p, seed) { const r = makeRng(seed), m = Math.round(p * NK), k = new Array(NK).fill(0); let c = 0; while (c < m) { const i = Math.floor(r.u() * NK); if (!k[i]) { k[i] = 1; c++; } } return k; }
  let rng = makeRng(77);
  function pick() { const idx = Array.from({ length: NK }, (_, i) => i); for (let i = 0; i < S.n; i++) { const j = i + Math.floor(rng.u() * (NK - i)); [idx[i], idx[j]] = [idx[j], idx[i]]; } S.samp = idx.slice(0, S.n); }
  const key = () => KEYS[S.eve], errs = () => S.samp.reduce((s, i) => s + key()[i], 0);
  function draw1() { pick(); S.hist.push(errs() / S.n); }
  /* 칸 크기와 그림 높이: 점 줄은 key 그림과 따로 높이를 잡아, 쌓인 점이 모두 보이게 한다
     cell size and canvas height: the dot strip gets its own height so every stacked dot stays visible */
  function geom(w) { const cols = w >= 640 ? 40 : 20, cs = Math.min(18, Math.floor((w - 24) / cols)), gy = 24; return { cols, cs, gy, ly: gy + (NK / cols) * cs + 18, strip: w >= 640 ? 220 : 200 }; }
  const f = fig("cvS", w => { const g = geom(w); return g.ly + 30 + g.strip + 40; }, (ctx, w, h, c) => {
    const { cols, cs, gy } = geom(w), rows = NK / cols, gx = Math.round((w - cols * cs) / 2);
    const inS = new Set(S.samp), K = key();
    txt(ctx, tr("key 400 bit (칸 하나 = bit 한 자리)", "400-bit key (one cell = one bit position)"), gx, gy - 8, { color: c.muted, size: 10.8 });
    for (let i = 0; i < NK; i++) {
      const x = gx + (i % cols) * cs, y = gy + Math.floor(i / cols) * cs;
      ctx.fillStyle = K[i] ? c.fa : c.line; ctx.globalAlpha = K[i] ? 0.85 : 0.45; ctx.fillRect(x + 1, y + 1, cs - 2, cs - 2); ctx.globalAlpha = 1;
      if (inS.has(i)) { ctx.strokeStyle = c.sig; ctx.lineWidth = 2.4; ctx.strokeRect(x + 1.5, y + 1.5, cs - 3, cs - 3); }
    }
    /* 범례 / legend */
    const ly = gy + rows * cs + 18; let lx = gx;
    [[c.line, 0.45, tr("같은 bit", "same bit"), false], [c.fa, 0.85, tr("다른 bit (오류)", "differing bit (error)"), false], [null, 1, tr("sample로 고른 자리", "sample position"), true]].forEach(([col_, a, s, outl]) => {
      if (outl) { ctx.strokeStyle = c.sig; ctx.lineWidth = 2.4; ctx.strokeRect(lx + 1, ly - 10, 12, 12); } else { ctx.fillStyle = col_; ctx.globalAlpha = a; ctx.fillRect(lx, ly - 11, 14, 14); ctx.globalAlpha = 1; }
      txt(ctx, s, lx + 20, ly, { color: c.ink, size: 11 }); lx += 20 + ctx.measureText(s).width + 26;
    });
    /* 점 줄: 뽑을 때마다 p̂ 하나 / dot strip: one p̂ per draw */
    const box = { l: 48, t: ly + 30, w: w - 72, h: h - ly - 30 - 40 }, xm = S.eve ? 0.5 : 0.2;
    /* 세로 = 같은 p̂가 나온 횟수. 점이 칸을 넘으면 간격을 좁혀 모두 그린다 (점은 하나도 잘리지 않음)
       vertical = how many times this p̂ came up. When a column outgrows the strip, the spacing shrinks so every dot is still drawn */
    const cnt = new Map(); S.hist.forEach(v => { const k = Math.round(v * 1000); cnt.set(k, (cnt.get(k) || 0) + 1); });
    const top = Math.max(0, ...cnt.values()), cap = Math.max(Math.floor(box.h / 9), Math.ceil(top * 1.08)), step = box.h / cap, r = Math.min(4, Math.max(2.2, step / 2 - 0.4)); /* 촘촘해지면 점이 겹쳐 기둥처럼 보인다 / when packed, dots overlap into a column */
    const { X, Y } = axes(ctx, c, box, [-0.025 * xm, xm], [0, cap], { xt: niceTicks(0, xm, 6, v => pct(v, 0)), yt: niceTicks(0, cap, 4, v => String(Math.round(v))), ylabel: tr("같은 p̂가 나온 횟수", "times this p̂ came up"), xlabel: tr("sample 하나로 측정한 p̂ (점 하나 = 한 번 뽑음)", "p̂ from one sample (one dot = one draw)") });
    const pTrue = K.reduce((s, v) => s + v, 0) / NK, stack = new Map();
    line(ctx, [[X(pTrue), box.t], [X(pTrue), box.t + box.h]], c.ink, 1.2, [4, 3]);
    txt(ctx, tr(`key 전체의 실제 값 ${pct(pTrue, 0)}`, `true value of the whole key ${pct(pTrue, 0)}`), X(pTrue) + 5, box.t + 10, { color: c.ink, size: 10.5 });
    S.hist.forEach((v, j) => { const k = Math.round(v * 1000), m = stack.get(k) || 0; stack.set(k, m + 1); dot(ctx, X(v), Y(m + 0.5), r, j === S.hist.length - 1 ? c.sig : c.muted); });
  });
  function upd() {
    const e = errs(), K = key(), kt = K.reduce((s, v) => s + v, 0), h = S.hist, m = h.reduce((s, v) => s + v, 0) / h.length, sd = h.length > 1 ? Math.sqrt(h.reduce((s, v) => s + (v - m) ** 2, 0) / (h.length - 1)) : NaN;
    $("rS").textContent = tr(`key 400 bit 중 다른 bit ${kt}개 (${pct(kt / NK, 1)})` + (S.eve ? " · Eve가 모두 가로챔" : " · Eve 없음") + `\n이번 sample ${S.n} bit 안의 다른 bit ${e}개 → p̂ = ${e}/${S.n} = ${pct(e / S.n, 1)}`,
      `${kt} of the 400 key bits differ (${pct(kt / NK, 1)})` + (S.eve ? " · Eve intercepts all" : " · no Eve") + `\nthis sample: ${e} differing bits in ${S.n} → p̂ = ${e}/${S.n} = ${pct(e / S.n, 1)}`) +
      (h.length > 1 ? tr(`\n지금까지 ${h.length}번 뽑음: p̂ 평균 ${pct(m, 1)}, 흔들림 ${pct(sd, 1)}`, `\n${h.length} draws so far: mean p̂ ${pct(m, 1)}, spread ${pct(sd, 1)}`) : "");
    paint(f);
  }
  const reset = () => { S.hist = []; draw1(); upd(); };
  bindSeg("gSn", v => { S.n = +v; reset(); });
  $("bSnew").addEventListener("click", () => { draw1(); upd(); });
  $("bS20").addEventListener("click", () => { for (let i = 0; i < 20; i++) draw1(); upd(); });
  $("bSeve").addEventListener("click", e => { S.eve = !S.eve; setPressed(e.currentTarget, S.eve); reset(); });
  reset();
})();

/* ───────────── 2절 그림 2: 잘못된 경보와 놓친 Eve (binomial 언덕 둘) / §2 figure 2: false alarms and missed Eves (two binomial hills) ───────────── */
(function () {
  const S = { n: 1000, a: 0.13 }, P0 = 0.02, PE = 0.02 * 0.75 + 0.98 * 0.25; /* = 0.26 */
  /* log 공간에서 binomial 확률 (n ≤ 2000) / binomial probabilities in log space (n ≤ 2000) */
  function pmf(n, p) { const lf = [0]; for (let i = 1; i <= n; i++) lf.push(lf[i - 1] + Math.log(i)); const out = []; for (let k = 0; k <= n; k++) out.push(Math.exp(lf[n] - lf[k] - lf[n - k] + k * Math.log(p) + (n - k) * Math.log(1 - p))); return out; }
  let A = [], B = [];
  /* 경보: p̂ > a이면 울림 / alarm sounds when p̂ > a */
  const fals = () => A.reduce((s, v, k) => s + (k / S.n > S.a + 1e-12 ? v : 0), 0), miss = () => B.reduce((s, v, k) => s + (k / S.n <= S.a + 1e-12 ? v : 0), 0);
  const prob = v => (v < 1e-9 ? tr("사실상 0 (< 10⁻⁹)", "practically 0 (< 10⁻⁹)") : v < 1e-4 ? v.toExponential(1) : pct(v, v < 0.01 ? 2 : 1));
  const f = fig("cv3", w => (w >= 640 ? 300 : 330), (ctx, w, h, c) => {
    const xm = 0.45, box = { l: 48, t: 30, w: w - 64, h: h - 72 };
    /* 밀도 = 확률 × n (가로축 p̂ 단위당) / density = probability × n (per unit of p̂) */
    const dens = (arr, k) => arr[k] * S.n;
    let top = 0; for (let k = 0; k <= S.n; k++) top = Math.max(top, dens(A, k), dens(B, k)); top *= 1.18;
    const { X, Y } = axes(ctx, c, box, [0, xm], [0, top], { xt: niceTicks(0, xm, 9, v => pct(v, 0)), yt: [], xlabel: tr("sample 하나로 측정한 p̂", "p̂ measured from one sample"), ylabel: tr("얼마나 자주", "how often") });
    clipBox(ctx, box);
    const hill = (arr, col_, sideLeft) => {
      for (let k = 0; k <= S.n; k++) { const x = k / S.n; if (x > xm) break; const v = dens(arr, k); if (v < top * 1e-4) continue;
        const over = sideLeft ? x <= S.a + 1e-12 : x > S.a + 1e-12;
        ctx.fillStyle = col_; ctx.globalAlpha = over ? 0.95 : 0.35; const x0 = X(x - 0.5 / S.n), x1 = X(x + 0.5 / S.n);
        ctx.fillRect(x0, Y(v), Math.max(1, x1 - x0 - (S.n <= 200 ? 1 : 0)), Y(0) - Y(v)); ctx.globalAlpha = 1; }
    };
    hill(A, c.ok, false); hill(B, c.fa, true);
    ctx.restore();
    line(ctx, [[X(S.a), box.t - 6], [X(S.a), box.t + box.h]], c.ink, 1.6, [6, 4]);
    txt(ctx, tr(`경보 ${pct(S.a, 1)}: 넘으면 key를 버림`, `alarm ${pct(S.a, 1)}: above it, discard`), X(S.a) + 6, box.t - 12, { color: c.ink, size: 10.8, w: "600" });
    const pk = arr => { let m = 0, km = 0; arr.forEach((v, k) => { if (v > m) { m = v; km = k; } }); return [km / S.n, m * S.n]; };
    const [ax, ay] = pk(A), [bx, by] = pk(B);
    txt(ctx, tr("Eve 없음 (p = 2%)", "no Eve (p = 2%)"), X(ax) + 8, Math.max(box.t + 24, Y(ay) + 4), { color: c.ok, size: 11, w: "700" });
    txt(ctx, tr("Eve가 모두 가로챔 (p = 26%)", "Eve intercepts all (p = 26%)"), X(bx), Math.max(box.t + 24, Y(by) - 8), { color: c.fa, size: 11, w: "700", align: "center" });
    txt(ctx, tr("진한 색 = 실수: 초록은 잘못된 경보, 빨강은 놓친 Eve", "dark = mistakes: green false alarm, red missed Eve"), box.l + box.w, h - 6, { color: c.muted, size: 10.5, align: "right" });
  });
  function upd() {
    A = pmf(S.n, P0); B = pmf(S.n, PE);
    const s0 = Math.sqrt(P0 * (1 - P0) / S.n), sE = Math.sqrt(PE * (1 - PE) / S.n);
    /* 거리 = σ 몇 개: "경보 − 2% = 0.11 = 25σ" 꼴 (거리 ÷ σ = 개수) / distance = how many σ, as "alarm − 2% = 0.11 = 25σ" (distance ÷ σ = count) */
    const d0 = S.a - P0, dE = PE - S.a, sig = (d, s) => (d >= 0 ? "" : "−") + (Math.abs(d) / s).toFixed(1);
    $("r3").innerHTML = tr(
      `n = ${fmt(S.n)} bit, 경보 ${pct(S.a, 1)}\nEve 없음: σ = ${pct(s0, 2)}, 경보 − 2% = ${pct(d0, 1)} = ${sig(d0, s0)}σ → 잘못된 경보 ${prob(fals())}\nEve 있음: σ<sub>E</sub> = ${pct(sE, 2)}, 26% − 경보 = ${pct(dE, 1)} = ${sig(dE, sE)}σ<sub>E</sub> → 놓친 Eve ${prob(miss())}`,
      `n = ${fmt(S.n)} bits, alarm ${pct(S.a, 1)}\nno Eve: σ = ${pct(s0, 2)}, alarm − 2% = ${pct(d0, 1)} = ${sig(d0, s0)}σ → false alarm ${prob(fals())}\nEve: σ<sub>E</sub> = ${pct(sE, 2)}, 26% − alarm = ${pct(dE, 1)} = ${sig(dE, sE)}σ<sub>E</sub> → missed Eve ${prob(miss())}`);
    paint(f);
  }
  bindRange("i3n", "o3n", v => fmt(Math.round(10 ** v)), v => { S.n = Math.round(10 ** v); upd(); });
  bindRange("i3a", "o3a", v => pct(v, 1), v => { S.a = v; upd(); });
  S.n = Math.round(10 ** +$("i3n").value); S.a = +$("i3a").value; upd();
})();

/* ───────────── 6절, 7절, 8절 공통: 재생 button, 정보 곡선 / shared by §6, §7, §8: play button, information curves ───────────── */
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
/* txt가 그릴 글의 폭 (아래첨자 포함) / width of what txt draws (subscripts included) */
function txtW(ctx, s, o = {}) {
  const size = o.size || 11.5, w = o.w || "400", fam = o.mono ? FM : FS; let t = 0;
  ctx.save();
  symRuns(String(s)).forEach(r => { const sm = r.k === "sub" || r.k === "subit" || r.k === "sup"; ctx.font = (r.k === "it" || r.k === "subit" ? "italic " : "") + w + " " + (sm ? size * 0.72 : size) + "px " + fam; t += ctx.measureText(r.t).width; });
  ctx.restore(); return t;
}
/* I_AE^sup 다음에 글: 아래첨자 AE와 위첨자 sup을 같은 x에 쌓는다 (KaTeX의 I_{AE}^{opt}처럼). o.bg가 있으면 뒤에 바탕을 깐다. 그린 폭을 돌려준다
   I_AE^sup then text: subscript AE and superscript sup stacked at one x (like KaTeX I_{AE}^{opt}). o.bg lays a backing behind it. Returns the drawn width */
function ieTxt(ctx, sup, rest, x, y, o = {}) {
  const size = o.size || 11.5, w = o.w || "400", sm = size * 0.72;
  ctx.save();
  ctx.font = "italic " + w + " " + size + "px " + FS; const wI = ctx.measureText("I").width + 0.5;
  ctx.font = w + " " + sm + "px " + FS; const wS = Math.max(ctx.measureText("AE").width, ctx.measureText(sup).width) + 1;
  const tot = wI + wS + txtW(ctx, rest, o), al = o.align || "left", x0 = al === "center" ? x - tot / 2 : al === "right" ? x - tot : x;
  if (o.bg) { ctx.globalAlpha = 0.88; ctx.fillStyle = o.bg; ctx.fillRect(x0 - 3, y - size - 3, tot + 6, size * 1.6 + 5); ctx.globalAlpha = 1; }
  ctx.fillStyle = o.color || "#000"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  ctx.font = "italic " + w + " " + size + "px " + FS; ctx.fillText("I", x0, y);
  ctx.font = w + " " + sm + "px " + FS; ctx.fillText("AE", x0 + wI, y + size * 0.28); ctx.fillText(sup, x0 + wI, y - size * 0.45);
  ctx.restore();
  txt(ctx, rest, x0 + wI + wS, y, { ...o, align: "left" });
  return tot;
}
const IAB = q => 1 - H2(q);                                   /* Alice–Bob, BSC */
const PEbest = d => 0.5 - Math.sqrt(Math.max(0, d * (1 - d))); /* 최선 개별 공격에서 Eve 오류 / Eve's error, best individual attack */
const IOPT = d => 1 - H2(PEbest(d));
const QIR = 0.170536, QOPT = (2 - Math.SQRT2) / 4, QCOH = 0.110028;   /* tools/ch12_info_numbers.py */
const QEX = 0.02;                                             /* 이론 절의 교과서 예 q = 2% / textbook example q = 2% of the theory sections */

/* ───────────── 6절 (1): 정보량과 binary entropy / §6 (1) information and binary entropy ───────────── */
(function () {
  const S = { p: 0.2 };
  const L2 = v => Math.log2(1 / v);
  const f = fig("cvH", w => (w >= 640 ? 320 : 600), (ctx, w, h, c) => {
    const P = panels(w, h, 2, 26, 300), p = S.p, YM = 10;
    /* 왼쪽: 두 결과의 정보량 막대 / left: information bars of the two outcomes */
    const a = P[0], box = { l: a.x + 46, t: a.y + 60, w: a.w - 60, h: a.h - 104 };
    const { X: _x, Y } = axes(ctx, c, box, [0, 1], [0, YM], { xt: [], yt: [0, 2, 4, 6, 8, 10].map(v => [v, String(v)]), ylabel: tr("bit", "bits") });
    const bars = [[tr("드문 결과", "rare outcome"), p, c.miss], [tr("흔한 결과", "common outcome"), 1 - p, c.sig]];
    bars.forEach(([nm, pr, col_], i) => {
      const bw = box.w * 0.26, x0 = box.l + box.w * (0.14 + 0.46 * i), inf = L2(pr), top = Math.min(inf, YM), share = pr * inf;
      ctx.fillStyle = col_; ctx.globalAlpha = 0.22; ctx.fillRect(x0, Y(top), bw, Y(0) - Y(top)); ctx.globalAlpha = 0.95;
      ctx.fillRect(x0, Y(Math.min(share, YM)), bw, Y(0) - Y(Math.min(share, YM))); ctx.globalAlpha = 1;
      if (inf > YM) { arrow(ctx, x0 + bw / 2, Y(YM) + 18, x0 + bw / 2, Y(YM) - 2, col_, 2); }
      txt(ctx, `log₂(1/p) = ${inf >= 100 ? inf.toFixed(0) : inf.toFixed(2)}`, x0 + bw / 2, Y(top) - 6 + (inf > YM ? 22 : 0), { color: c.ink, size: 10.5, align: "center", mono: true });
      txt(ctx, `${nm}`, x0 + bw / 2, Y(0) + 15, { color: c.ink, size: 11, align: "center", w: "600" });
      txt(ctx, `p = ${pr < 0.01 ? pr.toExponential(1) : pr.toFixed(3)}`, x0 + bw / 2, Y(0) + 29, { color: c.muted, size: 10.5, align: "center", mono: true });
    });
    wrapTxt(ctx, tr("연한 막대 = 그 결과 하나의 정보량, 진한 부분 = p × 정보량 (평균에 보태는 몫)", "light bar = information of one outcome, dark part = p × information (its share of the average)"), a.x + 4, a.y + 13, a.w - 8, 14, { color: c.muted, size: 10.5 });
    /* 오른쪽: h(p) 곡선 / right: the curve h(p) */
    const b = P[1], bx = { l: b.x + 44, t: b.y + 60, w: b.w - 58, h: b.h - 104 };
    const g = axes(ctx, c, bx, [0, 1], [0, 1.05], { xt: [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => [v, v.toFixed(1)]), yt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), xlabel: tr("한 결과의 확률 p", "probability p of one outcome"), ylabel: tr("H (bit)", "H (bits)") });
    const pts = []; for (let i = 0; i <= 400; i++) { const x = i / 400; pts.push([g.X(x), g.Y(H2(x))]); } line(ctx, pts, c.ink, 2);
    const s1 = p * L2(p), s2 = (1 - p) * L2(1 - p);
    ctx.lineWidth = 6; ctx.lineCap = "butt";
    line(ctx, [[g.X(p), g.Y(0)], [g.X(p), g.Y(s2)]], c.sig, 6); line(ctx, [[g.X(p), g.Y(s2)], [g.X(p), g.Y(s1 + s2)]], c.miss, 6);
    dot(ctx, g.X(p), g.Y(H2(p)), 5.5, c.ink, c.bg);
    txt(ctx, `H = ${H2(p).toFixed(3)} bit`, Math.min(g.X(p) + 10, bx.l + bx.w - 90), Math.max(g.Y(H2(p)) - 8, bx.t + 10), { color: c.ink, size: 12, mono: true, w: "600" });
    wrapTxt(ctx, tr("세로 막대: 주황 = 드문 결과의 몫, 파랑 = 흔한 결과의 몫", "vertical bar: orange = rare outcome's share, blue = common outcome's share"), b.x + 4, b.y + 13, b.w - 8, 14, { color: c.muted, size: 10.5 });
  });
  function upd() { const p = S.p, a = Math.log2(1 / p), b2 = Math.log2(1 / (1 - p));
    $("rH").textContent = `p = ${p.toFixed(4)}: ${tr("드문 결과", "rare outcome")} ${a.toFixed(2)} bit × ${p.toFixed(4)} = ${(p * a).toFixed(3)} · ${tr("흔한 결과", "common outcome")} ${b2.toFixed(3)} bit × ${(1 - p).toFixed(4)} = ${((1 - p) * b2).toFixed(3)}\n` +
      `H = h(p) = ${H2(p).toFixed(3)} bit ${tr("(공정한 동전 1 bit; 0.2/0.8은 0.722 bit)", "(fair coin 1 bit; 0.2/0.8 gives 0.722 bit)")}`;
    paint(f); }
  const sl = bindRange("iHp", "oHp", v => v.toFixed(3), v => { S.p = v; document.querySelectorAll("#gHp button").forEach(b => setPressed(b, Math.abs(+b.dataset.v - v) < 1e-9)); upd(); });
  bindSeg("gHp", v => { S.p = +v; sl.value = v; $("oHp").textContent = (+v).toFixed(3); upd(); });
  S.p = +sl.value; upd();
})();

/* ───────────── 6절 (2): BSC, entropy 원, 시뮬레이션 / §6 (2) BSC, entropy circles, simulation ───────────── */
(function () {
  const S = { q: QEX, n: [[0, 0], [0, 0]], rng: makeRng(8121) };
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
    /* 초승달 이름: 아래에 쓰고 초승달 가운데로 지시선 / crescent names written below, with leader lines to the crescent middles */
    const ly = cy + r + 22;
    line(ctx, [[cx - r, cy], [b.x + 34, ly - 12]], c.miss, 1, [3, 2]); line(ctx, [[cx + r, cy], [b.x + b.w - 34, ly - 12]], c.sig, 1, [3, 2]);
    txt(ctx, tr(`Alice만: H(A|B) = ${H2(q).toFixed(3)}`, `Alice only: H(A|B) = ${H2(q).toFixed(3)}`), b.x + 4, ly, { color: c.miss, size: 10.5, mono: true, w: "600" });
    txt(ctx, tr(`Bob만: H(B|A) = ${H2(q).toFixed(3)}`, `Bob only: H(B|A) = ${H2(q).toFixed(3)}`), b.x + b.w - 4, ly + 16, { color: c.sig, size: 10.5, mono: true, w: "600", align: "right" });
    txt(ctx, tr("겹친 곳 = I(A;B), 초승달 = 상대의 bit를 보고도 남은 불확실성", "overlap = I(A;B), crescent = doubt left after seeing the other's bit"), cx, ly + 36, { color: c.muted, size: 10, align: "center" });
    /* (다) 곡선과 시뮬레이션 점 / (c) the curve and the simulated point */
    const e = P[2], bx = { l: e.x + 44, t: e.y + 30, w: e.w - 56, h: e.h - 74 };
    const g = axes(ctx, c, bx, [0, 0.5], [0, 1.02], { xt: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => [v, pct(v, 0)]), yt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), xlabel: tr("오류 확률 q", "error probability q"), ylabel: "I(A;B) (bit)" });
    const pts = []; for (let i = 0; i <= 300; i++) { const x = i / 600; pts.push([g.X(x), g.Y(IAB(x))]); } line(ctx, pts, c.sig, 2.2);
    line(ctx, [[g.X(QEX), g.Y(0)], [g.X(QEX), g.Y(IAB(QEX))]], c.muted, 1.2, [3, 3]);
    txt(ctx, tr("예: q = 2%", "example q = 2%"), g.X(QEX) + 4, g.Y(0.06), { color: c.muted, size: 10.5 });
    dot(ctx, g.X(q), g.Y(IAB(q)), 5.5, c.sig, c.bg);
    if (n) { const qe = (S.n[0][1] + S.n[1][0]) / n, Ie = Iemp(); dot(ctx, g.X(qe), g.Y(Ie), 5, c.ink, c.bg); }
    txt(ctx, tr("파랑 = 1 − h(q), 검정 점 = 센 수로 계산", "blue = 1 − h(q), black dot = from the counts"), bx.l + bx.w, bx.t - 8, { color: c.muted, size: 10.5, align: "right" });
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

/* ───────────── 7절 두 그래프의 점 설명 / §7 notes at the points of both graphs ───────────── */
/* Eve 점: 확실히 아는 bit의 비율과 "어느 것인지 안다". Bob 점: 맞은 비율과 "어느 것이 틀렸는지 모른다". 간격 r와 key 가능 여부
   Eve's point: the fraction she knows for certain, and that she knows which bits. Bob's point: the fraction right, and that he cannot tell which are wrong. The gap r and whether a key is possible */
const intPct = v => Math.abs(100 * v - Math.round(100 * v)) < 1e-6;
function noteEve(ae, f) { const p = pct(ae, intPct(ae) ? 0 : 1), fs = pct(f, intPct(f) ? 0 : 1);
  const it = f === 1 ? tr("모두 intercept", "intercepts all") : tr(`photon ${fs} intercept`, `intercepts ${fs}`);
  return { c: "fa", t: `Eve ${ae.toFixed(2)} bit${f > 0 ? " · " + it : ""}`, b: f > 0 ? tr(`bit의 ${p}를 확실히 안다. 어느 것인지도 안다 (basis\u00a0공개)`, `knows ${p} of the bits for certain, and which ones (basis\u00a0announcement)`) : tr("intercept하지 않아 아는 bit가 없다", "does not intercept, so knows no bits") }; }
function noteBob(ab, q) { const d = intPct(q) ? 0 : 1, qr = +(100 * q).toFixed(d);   /* 두 비율의 합이 100%가 되게 / the two shares add up to 100% */
  return { c: "sig", t: `Bob ${ab.toFixed(2)} bit`, b: q > 0 ? tr(`${(100 - qr).toFixed(d)}% 맞지만, 어느 ${qr.toFixed(d)}%가 틀렸는지 모른다`, `${(100 - qr).toFixed(d)}% right, but cannot tell which ${qr.toFixed(d)}% are wrong`) : tr("모두 맞다 (오류 없음)", "all right (no errors)") }; }
function noteGap(ab, ae) { /* 보이는 두 값의 차 / the difference of the two values shown */
  const a = +ab.toFixed(2), e = +ae.toFixed(2), m = +(a - e).toFixed(2), eq = Math.abs(ab - ae) < 0.005, d = (m < 0 ? "−" : "") + Math.abs(m).toFixed(2);
  const k = eq ? "ink" : ab > ae ? "ok" : "fa", v = eq ? tr("같은 양 → key 0", "equal → no key left") : ab > ae ? tr("Bob이 더 안다 → key 가능", "Bob knows more → key") : tr("Eve가 더 안다 → key 없음", "Eve knows more → no key");
  return { c: k, t: `${tr("간격", "gap")} r ≈ ${a.toFixed(2)} − ${e.toFixed(2)} = ${d}`, b: v, d, v, vs: eq ? tr("key 0", "no key left") : ab > ae ? tr("key 가능", "key") : tr("key 없음", "no key") }; }
/* 폭에 맞게 줄 나누기, 설명 card / wrap to a width; a note card */
function wrapLines(ctx, s, mw, o = {}) { ctx.save(); ctx.font = (o.w || "400") + " " + (o.size || 11.5) + "px " + FS; const out = []; let cur = "";
  s.split(" ").forEach(wd => { const t = cur ? cur + " " + wd : wd; if (cur && ctx.measureText(t).width > mw) { out.push(cur); cur = wd; } else cur = t; });
  if (cur) out.push(cur); ctx.restore(); return out; }
function cardSize(ctx, n, mw, s) { const p = 7, lh = s + 3.5, tl = wrapLines(ctx, n.t, mw - 2 * p, { size: s + 0.5, w: "700" }), bl = wrapLines(ctx, n.b, mw - 2 * p, { size: s - 0.5 });
  let wd = 0; ctx.save(); ctx.font = "700 " + (s + 0.5) + "px " + FS; tl.forEach(t => { wd = Math.max(wd, ctx.measureText(t).width); }); ctx.font = "400 " + (s - 0.5) + "px " + FS; bl.forEach(t => { wd = Math.max(wd, ctx.measureText(t).width); }); ctx.restore();
  return { w: Math.min(mw, Math.ceil(wd) + 2 * p + 1), h: 2 * p + lh * (tl.length + bl.length) - 4, tl, bl, p, lh }; }
function drawCard(ctx, c, n, x, y, z, s) {
  ctx.save(); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, z.w, z.h, 6) : ctx.rect(x, y, z.w, z.h); ctx.fillStyle = c.bg; ctx.fill(); ctx.strokeStyle = c[n.c]; ctx.lineWidth = 1.3; ctx.stroke(); ctx.restore();
  let yy = y + z.p + s - 1.5; z.tl.forEach(t => { txt(ctx, t, x + z.p, yy, { color: c[n.c], size: s + 0.5, w: "700" }); yy += z.lh; });
  z.bl.forEach(t => { txt(ctx, t, x + z.p, yy, { color: c.ink, size: s - 0.5 }); yy += z.lh; }); }
const gapCol = (c, ab, ae) => (Math.abs(ab - ae) < 0.005 ? c.ink : ab > ae ? c.ok : c.fa);
function sq2(ctx, x, y, r, fill, stroke) { ctx.save(); if (fill) { ctx.fillStyle = fill; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.6; ctx.strokeRect(x - r, y - r, 2 * r, 2 * r); } ctx.restore(); }

/* ───────────── 7절 (1): I/R 그래프, 점마다 설명 (1–5단계는 그리는 순서) / §7 (1) the I/R graph with a note at each point (steps 1–5 build it) ───────────── */
(function () {
  const S = { st: 6, f: 1, t: 1 };
  const STEP = {
    1: tr("1단계 · 축. 가로 = Alice와 Bob이 sifting한 key에서 측정하는 오류 확률 q (0%: 같은 key, 50%: Bob의 bit가 동전 던지기). 세로 = sifting한 bit 하나에서 아는 양 (0: 없음, 1 bit: 전부).",
          "Step 1 · Axes. x = the error probability q that Alice and Bob measure on the sifted key (0%: identical keys, 50%: Bob's bits are coin flips). y = how much is known about one sifted bit (0: nothing, 1 bit: all of it)."),
    2: tr("2단계 · Bob이 아는 양 I_AB = 1 − h(q) (6절 ④). q = 0% → 1, 5% → 0.71, 10% → 0.53, 25% → 0.19, 50% → 0. 오류의 원인은 묻지 않는다.",
          "Step 2 · What Bob knows, I_AB = 1 − h(q) (§6 ④). q = 0% → 1, 5% → 0.71, 10% → 0.53, 25% → 0.19, 50% → 0. The curve does not ask what caused the errors."),
    3: tr("3단계 · Eve가 아는 양. photon의 비율 f를 가로채면 q = f/4, I_AE = f/2 (③)라서 직선 I_AE = 2q가 된다. f = 0, ¼, ½, ¾, 1 → (0%, 0), (6.25%, 0.125), (12.5%, 0.25), (18.75%, 0.375), (25%, 0.5). 모든 photon보다 더 가로챌 수 없으니 q = 25%에서 끝난다.",
          "Step 3 · What Eve knows. Intercepting a fraction f of the photons gives q = f/4 and I_AE = f/2 (③), the straight line I_AE = 2q. f = 0, ¼, ½, ¾, 1 → (0%, 0), (6.25%, 0.125), (12.5%, 0.25), (18.75%, 0.375), (25%, 0.5). She cannot intercept more than every photon, so the line ends at q = 25%."),
    4: tr("4단계 · 두 점. f를 움직이면 두 네모가 q = f/4에서 함께 움직이고, 옆의 설명도 바뀐다. f = 1에서는 둘 다 Alice와 75% 같지만, Eve는 어느 bit가 맞는지 알아서 0.5 bit, Bob은 몰라서 약 0.19 bit를 안다 (③ 예제).",
          "Step 4 · Two points. Move f: both squares move together at q = f/4 and the notes change with them. At f = 1 both agree with Alice on 75% of the bits, but Eve knows which bits are right (0.5 bit) and Bob does not (about 0.19 bit; the example in ③)."),
    5: tr("5단계 · 교차. 간격 r = I_AB − I_AE가 양수면 한쪽 방향 공개 대화로 비밀 key를 만들 수 있다 (④). 두 선은 q ≈ 17.05% (f ≈ 68%)에서 만난다 (⑤). 이것은 intercept-resend Eve에 대해서만이다: 더 강한 Eve의 선은 파란 곡선과 더 일찍 만난다 (8절).",
          "Step 5 · Crossing. While the gap r = I_AB − I_AE is positive, a secret key can be made with one-way public discussion (④). The lines meet at q ≈ 17.05% (f ≈ 68%) (⑤). This holds only against an intercept-resend Eve: a stronger Eve's line meets the blue curve earlier (§8)."),
    6: tr("전체. 초록 = Bob이 더 안다 (key 가능), 빨강 = Eve가 더 안다 (key 없음). 예시 key (q = 2%)는 왼쪽 끝이다: 오류가 모두 intercept-resend 때문이라 해도 간격이 bit당 약 0.82 bit다. f를 움직이면 두 네모와 설명이 함께 바뀐다.",
          "Everything. Green = Bob knows more (a key is possible), red = Eve knows more (no key). The example key (q = 2%) is at the far left: even if every error came from intercept-resend, the gap is about 0.82 bit per bit. Move f: both squares and the notes change together.")
  };
  let raf = 0;
  const f = fig("cvR", w => (w >= 640 ? 410 : 430), (ctx, w, h, c) => {
    const wide = w >= 640, box = { l: 48, t: 26, w: w - 70, h: h - 74 }, st = S.st, T = S.t, s = wide ? 11.5 : 10.5;
    const { X, Y } = axes(ctx, c, box, [0, 0.5], [0, 1], { xt: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => [v, pct(v, 0)]), yt: [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => [v, v.toFixed(1)]), xlabel: tr("Alice와 Bob이 측정하는 오류 q", "error q that Alice and Bob measure"), ylabel: tr("아는 양 (bit, sifting한 bit 하나당)", "information known (bits per sifted bit)") });
    if (st >= 5) { /* 영역 / regions */
      ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = c.okwash; ctx.fillRect(X(0), box.t, X(QIR) - X(0), box.h);
      ctx.globalAlpha = 1; ctx.fillStyle = "rgba(214,69,65,0.08)"; ctx.fillRect(X(QIR), box.t, X(0.5) - X(QIR), box.h); ctx.restore();
      line(ctx, [[X(QIR), box.t], [X(QIR), box.t + box.h]], c.ink, 1.2, [4, 4]);
      txt(ctx, wide ? tr("Bob이 더 안다 → key 가능", "Bob knows more → key") : tr("Bob이 더 안다", "Bob knows more"), X(0.045), Y(0.955), { color: c.ok, size: s + 0.5, w: "700" });
      txt(ctx, tr("Eve가 더 안다 → key 없음", "Eve knows more → no key"), X(QIR) + 8, Y(0.955), { color: c.fa, size: s + 0.5, w: "700" });
      txt(ctx, tr("17.05%: 둘이 아는 양이 같다", "17.05%: both know the same amount"), X(QIR) + 8, Y(0.955) + s + 5, { color: c.ink, size: s - 0.5 });
    }
    if (st >= 2) { /* Bob이 아는 양 / what Bob knows */
      const qmax = st === 2 ? 0.5 * T : 0.5, pts = [];
      for (let i = 0; i <= 300; i++) { const x = i / 300 * qmax; pts.push([X(x), Y(IAB(x))]); }
      line(ctx, pts, c.sig, 2.6);
      if (st === 2) [0, 0.05, 0.1, 0.25, 0.5].forEach(x => { if (x > qmax + 1e-9) return; const e = x === 0.5;
        dot(ctx, X(x), Y(IAB(x)), 4.2, c.sig, c.bg); txt(ctx, IAB(x).toFixed(2), X(x) + (e ? -6 : 7), Y(IAB(x)) - 7, { color: c.sig, size: 11, mono: true, align: e ? "right" : "left" }); });
      if (st > 2 || T >= 1) txt(ctx, "Bob: I_AB = 1 − h(q)", box.l + box.w - 6, Y(0.08), { color: c.sig, size: s + 0.5, w: "700", align: "right" });
    }
    if (st >= 3) { /* Eve가 아는 양 / what Eve knows */
      const fm = st === 3 ? T : 1;
      line(ctx, [[X(0), Y(0)], [X(fm / 4), Y(fm / 2)]], c.fa, 2.4, [8, 6]);
      if (st === 3) [0, 0.25, 0.5, 0.75, 1].forEach(fr => { if (fr > fm + 1e-9) return; sq2(ctx, X(fr / 4), Y(fr / 2), 3.5, c.fa);
        if (fr) txt(ctx, `f = ${fr}`, X(fr / 4) - 8, Y(fr / 2) - 9, { color: c.fa, size: 10.5, mono: true, align: "right" }); });
      txt(ctx, wide ? "Eve: I_AE = 2q" : "Eve: 2q", X(0.085), Y(0.03), { color: c.fa, size: s + 0.5, w: "700" });
    }
    if (st >= 6 && S.f / 4 > (wide ? 0.1 : 0.16)) { /* 예시 key 2% (지금 점과 겹치지 않을 때만) / the example key at 2% (only while it does not overlap the current point) */
      const x = X(QEX), a = IAB(QEX), y2 = Y(wide ? 0.43 : 0.33);
      line(ctx, [[x, Y(2 * QEX)], [x, Y(a)]], c.ok, 1.8); dot(ctx, x, Y(a), 4, c.sig, c.bg); dot(ctx, x, Y(2 * QEX), 4, c.fa, c.bg);
      txt(ctx, wide ? tr("예시 key, q = 2%", "example key, q = 2%") : tr("예시 2%", "example 2%"), x + 8, y2 - s - 3, { color: c.ok, size: s, w: "700" });
      txt(ctx, tr("간격 0.82 → key", "gap 0.82 → key"), x + 8, y2, { color: c.ok, size: s });
    }
    if (st >= 3) { /* 지금의 f: Eve 네모, Bob 네모, 간격 / current f: Eve's square, Bob's square, the gap */
      const q = S.f / 4, ab = IAB(q), ae = S.f / 2, x = X(q);
      line(ctx, [[x, Y(ab)], [x, Y(ae)]], gapCol(c, ab, ae), 2.6);
      if (st >= 4) { /* 오른쪽 설명 card 세 개: 위 = 더 많이 아는 쪽 / three note cards on the right: the one who knows more on top */
        const nx = X(0.285), mw = box.l + box.w - nx - 4, B = { ...noteBob(ab, q), y: Y(ab) }, E = { ...noteEve(ae, S.f), y: Y(ae) }, G = { ...noteGap(ab, ae), y: (Y(ab) + Y(ae)) / 2 };
        const L = ab >= ae ? [B, G, E] : [E, G, B], z = L.map(n => cardSize(ctx, n, mw, s)), top = [];
        let yb = Y(0.16); for (let i = 2; i >= 0; i--) { top[i] = yb - z[i].h; yb = top[i] - 8; }
        L.forEach((n, i) => line(ctx, [[nx, top[i] + Math.min(14, z[i].h / 2)], [x + (i === 1 ? 1 : 0), n.y]], c.muted, 1, i === 1 ? [3, 3] : null));
        L.forEach((n, i) => drawCard(ctx, c, n, nx, top[i], z[i], s));
      }
      sq2(ctx, x, Y(ae), 6, c.fa, c.bg); sq2(ctx, x, Y(ab), 6, c.sig, c.bg);
      const qt = pct(q, intPct(q) ? 0 : 1), ya = box.t + box.h; /* 가로축에 지금 q / the current q on the axis */
      ctx.save(); ctx.font = "700 11px " + FM; const tw = ctx.measureText(qt).width; ctx.fillStyle = c.bg; ctx.fillRect(x - tw / 2 - 3, ya + 4, tw + 6, 14); ctx.restore();
      line(ctx, [[x, ya - 5], [x, ya + 4]], c.ink, 2); txt(ctx, qt, x, ya + 14, { color: c.ink, size: 11, mono: true, w: "700", align: "center" });
    }
    txt(ctx, st === 6 ? tr("전체", "everything") : tr(`${st}단계 / 5`, `step ${st} of 5`), box.l + box.w, box.t - 8, { color: c.muted, size: 10.5, align: "right" });
  });
  function grow() { /* 2, 3단계는 그려지듯 나타난다 / steps 2 and 3 appear as if being drawn */
    cancelAnimationFrame(raf); if (REDUCED || (S.st !== 2 && S.st !== 3)) { S.t = 1; paint(f); return; }
    S.t = 0; const t0 = performance.now();
    const loop = t => { S.t = Math.min(1, (t - t0) / 1400); paint(f); if (S.t < 1) raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
  }
  function upd() { const q = S.f / 4, ab = IAB(q), ae = S.f / 2, m = ab - ae;
    $("rR").textContent = STEP[S.st] + `\n\nf = ${S.f.toFixed(2)} → q = ${pct(q, 2)}, I_AB ≈ ${ab.toFixed(3)}, I_AE = ${ae.toFixed(3)} → r = I_AB − I_AE ≈ ${m < 0 ? "−" : ""}${Math.abs(m).toFixed(3)} ` +
      (m > 0 ? tr("(key 가능)", "(key possible)") : tr("(key 없음)", "(no key)"));
    paint(f); }
  bindSeg("gRstep", v => { S.st = +v; upd(); grow(); });
  bindRange("iRf", "oRf", v => v.toFixed(2), v => { S.f = v; upd(); });
  S.f = +$("iRf").value; upd();
})();

/* ───────────── 7절 (2): photon 하나씩 I/R 시뮬레이션 / §7 (2) intercept-resend, photon by photon ───────────── */
(function () {
  const S = { f: 1, rng: makeRng(9091), rows: [], sent: 0, sift: 0, err: 0, know: 0, acc: 0 };
  const POL = (basis, bit) => (basis === 0 ? (bit ? 1 : 2) : (bit ? 3 : 4)); /* H=1, V=0, D=1, A=0 (1절의 bit 규칙 / the bit rule of §1) */
  function photon() { const R = S.rng;
    const aB = R.u() < 0.5 ? 0 : 1, aBit = R.u() < 0.5 ? 0 : 1, eve = R.u() < S.f;
    let ph = [aB, aBit], eB = -1, eBit = -1;
    if (eve) { eB = R.u() < 0.5 ? 0 : 1; eBit = eB === aB ? aBit : (R.u() < 0.5 ? 0 : 1); ph = [eB, eBit]; }
    const bB = R.u() < 0.5 ? 0 : 1, bBit = bB === ph[0] ? ph[1] : (R.u() < 0.5 ? 0 : 1);
    const keep = aB === bB, err = keep && bBit !== aBit, know = keep && eve && eB === aB;
    S.sent++; if (keep) { S.sift++; if (err) S.err++; if (know) S.know++; }
    S.rows.push({ k: S.sent, aB, aBit, eve, eB, eBit, bB, bBit, keep, err, know }); if (S.rows.length > 10) S.rows.shift(); }
  const f = fig("cvM", w => (w >= 760 ? 336 : 690), (ctx, w, h, c) => {
    const side = w >= 760, A = side ? { x: 0, y: 0, w: w * 0.56, h } : { x: 0, y: 0, w, h: 336 }, B = side ? { x: w * 0.56 + 14, y: 0, w: w * 0.44 - 14, h } : { x: 0, y: 350, w, h: h - 350 };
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
    txt(ctx, tr("줄 바탕: 초록 = sifting에서 남음, 빨강 = 남았는데 Bob 오류", "row tint: green = kept by sifting, red = kept but Bob is wrong"), A.x + 4, A.y + 24 + 10 * RH + 12, { color: c.muted, size: 10.5 });
    txt(ctx, tr("Eve 칸: 초록 = Alice와 같은 basis, 빨강 = 다른 basis", "Eve column: green = same basis as Alice, red = other basis"), A.x + 4, A.y + 24 + 10 * RH + 27, { color: c.muted, size: 10.5 });
    /* 그래프: 채운 네모 = 측정, 빈 네모 = 이론, 오른쪽 위에 두 점의 설명 / graph: filled squares = measured, hollow = theory, notes on both points at top right */
    const box2 = { l: B.x + 44, t: B.y + 38, w: B.w - 56, h: B.h - 80 };
    const { X, Y } = axes(ctx, c, box2, [0, 0.3], [0, 1], { xt: [0, 0.1, 0.2, 0.3].map(v => [v, pct(v, 0)]), yt: [0, 0.25, 0.5, 0.75, 1].map(v => [v, v.toFixed(2)]), xlabel: tr("측정한 오류 q", "measured error q"), ylabel: tr("아는 양 (bit)", "information (bits)") });
    const pts = []; for (let i = 0; i <= 200; i++) { const x = i / 200 * 0.3; pts.push([X(x), Y(IAB(x))]); } line(ctx, pts, c.sig, 2);
    line(ctx, [[X(0), Y(0)], [X(0.25), Y(0.5)]], c.fa, 2, [7, 5]);
    txt(ctx, "Bob: 1 − h(q)", X(0.035), Y(IAB(0.035)) - 8, { color: c.sig, size: 10.5, w: "600" });
    txt(ctx, "Eve: 2q", X(0.1), Y(0.1), { color: c.fa, size: 10.5, w: "600" });
    const q0 = S.f / 4, k0 = S.f / 2, use = S.sift >= 50, q = use ? S.err / S.sift : q0, k = use ? S.know / S.sift : k0, ab = IAB(q);
    clipBox(ctx, box2); /* 처음 몇 photon은 q가 그래프 밖일 수 있다 / the first few photons can put q off the graph */
    if (S.sift) { const qm = S.err / S.sift, km = S.know / S.sift, sq = Math.sqrt(qm * (1 - qm) / S.sift), sk = Math.sqrt(km * (1 - km) / S.sift);
      line(ctx, [[X(qm), Y(km)], [X(qm), Y(IAB(qm))]], gapCol(c, IAB(qm), km), 1.8);
      line(ctx, [[X(qm - sq), Y(km)], [X(qm + sq), Y(km)]], c.ink, 1.2); line(ctx, [[X(qm), Y(km - sk)], [X(qm), Y(km + sk)]], c.ink, 1.2);
      sq2(ctx, X(qm), Y(km), 5, c.fa); sq2(ctx, X(qm), Y(IAB(qm)), 5, c.sig); }
    else line(ctx, [[X(q0), Y(k0)], [X(q0), Y(IAB(q0))]], gapCol(c, IAB(q0), k0), 1.4, [4, 4]);
    ctx.restore();
    sq2(ctx, X(q0), Y(k0), 6.5, null, c.fa); sq2(ctx, X(q0), Y(IAB(q0)), 6.5, null, c.sig);
    /* 점 설명 / notes on the points */
    const ex = X(0.113), ew = box2.l + box2.w - ex - 7, s = 10.5, lh = 13.5, G = noteGap(ab, k), rows = [];
    [noteEve(k, S.f), noteBob(ab, q)].forEach(n => { rows.push(["■ " + n.t, { color: c[n.c], size: s + 0.5, w: "700" }]); wrapLines(ctx, n.b, ew, { size: s }).forEach(t => rows.push([t, { color: c.ink, size: s }])); });
    rows.push([`${tr("간격", "gap")} ${G.d} → ${G.vs}`, { color: c[G.c], size: s + 0.5, w: "700" }]);
    let rw = 0; ctx.save(); rows.forEach(([t, o]) => { ctx.font = (o.w || "400") + " " + o.size + "px " + FS; rw = Math.max(rw, ctx.measureText(t).width); });
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(ex - 6, box2.t + 1, Math.ceil(rw) + 12, rows.length * lh + 8, 6) : ctx.rect(ex - 6, box2.t + 1, Math.ceil(rw) + 12, rows.length * lh + 8);
    ctx.fillStyle = c.bg; ctx.fill(); ctx.strokeStyle = c[G.c]; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore();
    rows.forEach(([t, o], i) => txt(ctx, t, ex, box2.t + 14 + i * lh, o));
    txt(ctx, use ? tr("채운 네모 = 측정 (십자 ±1σ) · 빈 네모 = 이론", "filled = measured (cross ±1σ) · hollow = theory") : tr("빈 네모 = 이론 (지금의 f)", "hollow squares = theory (current f)"), box2.l + box2.w, B.y + 16, { color: c.muted, size: 10.5, align: "right" });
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

/* ───────────── 8절 (1): probe를 각 θ만큼 돌리는 copier / §8 (1) the copier that rotates the probe by θ ─────────────
   U|D⟩|0⟩ = |D⟩|0⟩, U|A⟩|0⟩ = |A⟩|θ⟩ → Pe_B = (1 − cos θ)/2, Pe_E = (1 − sin θ)/2: 점이 원 위를 움직인다 / the point moves on the circle
   θ는 오른쪽 (좁으면 아래)의 probe 그림에만 그린다 / θ is drawn only in the probe drawing at the right (below when narrow) */
(function () {
  const S = { t: 16.3 }, D2R = Math.PI / 180;
  const f = fig("cvT", w => (w >= 640 ? 400 : Math.min(w, 420) + 150), (ctx, w, h, c) => {
    const wide = w >= 640;
    const s = wide ? Math.min(w - 90, h - 74) : Math.min(w - 90, h - 150 - 74), box = { l: 58, t: 26, w: s, h: s };
    const { X, Y } = axes(ctx, c, box, [0, 0.5], [0, 0.5], { xt: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => [v, v.toFixed(1)]), yt: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => [v, v.toFixed(1)]), xlabel: tr("Bob의 오류 Pe_B (Z basis photon에서)", "Bob's error Pe_B (on Z-basis photons)"), ylabel: tr("Eve의 오류 Pe_E (X basis bit 추측)", "Eve's error Pe_E (guessing X-basis bits)") });
    /* 금지 영역 (원 밖) / forbidden region (outside the circle) */
    ctx.save(); clipBox(ctx, box); ctx.beginPath(); ctx.rect(box.l, box.t, box.w, box.h); ctx.moveTo(X(0.5) + (X(0.5) - X(0)), Y(0.5)); ctx.arc(X(0.5), Y(0.5), X(0.5) - X(0), 0, 2 * Math.PI, true);
    ctx.fillStyle = "rgba(214,69,65,0.10)"; ctx.fill("evenodd"); ctx.restore(); ctx.restore();
    const arc = []; for (let i = 0; i <= 200; i++) { const d = i / 200 * 0.5; arc.push([X(d), Y(PEbest(d))]); } line(ctx, arc, c.vio, 2.6);
    txt(ctx, tr("quantum mechanics가 금지", "forbidden by quantum mechanics"), X(0.012), Y(0.02), { color: c.fa, size: 11, w: "600" });
    line(ctx, [[X(0), Y(0.5)], [X(0.25), Y(0.25)]], c.fa, 2.2, [7, 5]);
    const th = S.t * D2R, q = (1 - Math.cos(th)) / 2, pe = (1 - Math.sin(th)) / 2;
    line(ctx, [[X(q), Y(pe)], [X(q), Y(0)]], c.vio, 1, [3, 3]); line(ctx, [[X(q), Y(pe)], [X(0), Y(pe)]], c.vio, 1, [3, 3]);
    if (q <= 0.25) { dot(ctx, X(q), Y(0.5 - q), 5.5, c.fa, c.ink); line(ctx, [[X(q), Y(0.5 - q) + 6], [X(q), Y(pe) - 7]], c.ink, 1, [2, 3]); }
    dot(ctx, X(q), Y(pe), 6.5, c.vio, c.ink);
    /* 설명과 probe 그림: 넓으면 오른쪽, 좁으면 아래 / notes and the probe drawing: right when wide, below when narrow */
    const lx = wide ? box.l + box.w + 26 : 8, ly = wide ? box.t + 4 : box.t + box.h + 56, lw = wide ? w - lx - 6 : w / 2 - 14;
    txt(ctx, "(Pe_B − ½)² + (Pe_E − ½)² ≤ ¼", lx, ly + 10, { color: c.ink, size: 11, mono: true });
    [[tr("copier: θ를 바꾸면 원 위를 움직인다", "copier: moves along the circle as θ changes"), c.vio, null], [tr("intercept-resend (7절)", "intercept-resend (§7)"), c.fa, [7, 5]]].forEach(([tx, col_, dash], i) => {
      const y = ly + 34 + 30 * i; line(ctx, [[lx, y - 4], [lx + 20, y - 4]], col_, 2.4, dash); wrapTxt(ctx, tx, lx + 26, y, lw - 26, 14, { color: c.ink, size: 10.5 }); });
    const R0 = wide ? 92 : 74, ox = wide ? lx + 14 : w / 2 + 14, oy = wide ? ly + 112 + R0 : ly + 22 + R0;
    txt(ctx, tr("Eve의 probe 두 상태", "Eve's two probe states"), ox - 4, oy - R0 - 22, { color: c.ink, size: 11, w: "700" });
    ctx.save(); ctx.strokeStyle = c.grid || "#ddd"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(ox, oy, R0, -Math.PI / 2, 0); ctx.stroke(); ctx.restore();
    arrow(ctx, ox, oy, ox + R0, oy, c.ink, 2);
    arrow(ctx, ox, oy, ox + R0 * Math.cos(th), oy - R0 * Math.sin(th), c.vio, 2);
    if (S.t > 2) { ctx.save(); ctx.strokeStyle = c.vio; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(ox, oy, 26, -th, 0); ctx.stroke(); ctx.restore();
      txt(ctx, "θ", ox + 36 * Math.cos(th / 2), oy - 36 * Math.sin(th / 2) + 4, { color: c.vio, size: 12, w: "700", align: "center" }); }
    txt(ctx, "|0⟩: D, bit 1", ox + R0 + 6, oy + 4, { color: c.ink, size: 10.5, w: "600" });
    /* |θ⟩ 이름: 작은 θ에서는 |0⟩ 이름 위로, 큰 θ에서는 화살 끝 오른쪽으로 / the |θ⟩ label: above the |0⟩ label for small θ, right of the tip for large θ */
    const tx_ = ox + R0 * Math.cos(th), ty_ = oy - R0 * Math.sin(th);
    txt(ctx, "|θ⟩: A, bit 0", tx_ + 8, S.t > 55 ? ty_ + 12 : Math.min(ty_ - 4, oy - 18), { color: c.vio, size: 10.5, w: "600" });
    wrapTxt(ctx, tr(`θ = ${S.t.toFixed(1)}°: Eve는 ${pct(pe, 1)} 틀리고, Bob에게 오류 ${pct(q, 1)}`, `θ = ${S.t.toFixed(1)}°: Eve errs ${pct(pe, 1)}, Bob gets ${pct(q, 1)} errors`), wide ? lx : 8, oy + 26, wide ? lw : w / 2 - 14, 15, { color: c.vio, size: 11.5, w: "700" });
  });
  function upd() { const th = S.t * D2R, q = (1 - Math.cos(th)) / 2, pe = (1 - Math.sin(th)) / 2, ie = IOPT(q);
    let s = `θ = ${S.t.toFixed(1)}°: ${tr("Bob의 오류", "Bob's error")} Pe_B = (1 − cos θ)/2 = ${q.toFixed(3)} · ${tr("Eve의 오류", "Eve's error")} Pe_E = (1 − sin θ)/2 = ${pe.toFixed(3)} → I_AE = 1 − h(Pe_E) = ${ie.toFixed(3)}`;
    if (q <= 0.25) s += `\n${tr("같은 Bob 오류의 intercept-resend", "intercept-resend with the same Bob error")}: Pe_E = ½ − Pe_B = ${(0.5 - q).toFixed(3)}, I_AE = 2q = ${(2 * q).toFixed(3)}`;
    $("rT").textContent = s; paint(f); }
  bindRange("iTt", "oTt", v => v.toFixed(1) + "°", v => { S.t = v; upd(); });
  S.t = +$("iTt").value; upd();
})();

/* ───────────── 8절 (2): 세 Eve의 곡선 / §8 (2) three Eves on one graph ───────────── */
(function () {
  const S = { q: 0.13, on: { ir: true, opt: true, coh: true } };
  /* 곡선 옆에 식을 쓰려면 폭이 780 px 이상이어야 한다. 그보다 좁으면 x축 아래에 식 칸 (LEG px)을 둔다
     Formulas beside the curves need a width of 780 px or more; when narrower, a formula legend (LEG px) goes below the x axis */
  const INL = 780, LEG = 62;
  const f = fig("cvA", w => (w >= INL ? 410 : (w >= 640 ? 410 : 430) + LEG), (ctx, w, h, c) => {
    const wide = w >= 640, inl = w >= INL, box = { l: 48, t: 26, w: w - 70, h: h - 74 - (inl ? 0 : LEG) }, q = S.q, ab = IAB(q), s = wide ? 11.5 : 10.5;
    const { X, Y } = axes(ctx, c, box, [0, 0.5], [0, 1], { xt: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => [v, pct(v, 0)]), yt: [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => [v, v.toFixed(1)]), xlabel: tr("Alice와 Bob이 측정하는 오류 q", "error q that Alice and Bob measure"), ylabel: tr("아는 양 (bit, sifting한 bit 하나당)", "information known (bits per sifted bit)") });
    const curve = (fn, a, b, col_, wd, dash) => { const p = []; for (let i = 0; i <= 300; i++) { const x = a + (b - a) * i / 300; p.push([X(x), Y(Math.min(1, fn(x)))]); } line(ctx, p, col_, wd, dash); };
    line(ctx, [[X(0.13), box.t], [X(0.13), box.t + box.h]], c.muted, 1, [2, 4]); txt(ctx, tr("경보선 13% (2절)", "alarm line 13% (§2)"), X(0.13) + 5, Y(0.97), { color: c.muted, size: 10.5 });
    line(ctx, [[X(QEX), Y(0)], [X(QEX), Y(0.05)]], c.ok, 2); txt(ctx, "2%", X(QEX) + 5, Y(0.02), { color: c.ok, size: 10.5, w: "600" });
    curve(IAB, 0, 0.5, c.sig, 2.8);
    /* Eve: [이름, 색, 아는 양, 한계 q, 한계 글, 곡선 옆 이름·식 자리 [q, 이름 y, 식 y (null = 이름과 한 줄)], 식의 위첨자, 식의 나머지]
       Eve: [name, colour, what she knows, limit q, limit text, name/formula spot beside the curve [q, name y, formula y (null = on the name's line)], formula superscript, rest of the formula]
       식: ① 2q (7절), ② 1 − h(Pe_E), Pe_E = ½ − √(q(1−q)) ((8.8)–(8.9)), ③ h(q) = 1 − I_AB ((8.19))
       formulas: ① 2q (§7), ② 1 − h(Pe_E), Pe_E = ½ − √(q(1−q)) ((8.8)–(8.9)), ③ h(q) = 1 − I_AB ((8.19)) */
    const E = [["ir", wide ? "① intercept-resend" : "① I/R", c.fa, x => (x <= 0.25 + 1e-9 ? 2 * x : NaN), QIR, "17.05%", [0.258, 0.565, null], "I/R", " = 2q"],
      ["opt", wide ? tr("② 최선 copier", "② best copier") : "② copier", c.vio, IOPT, QOPT, "14.6%", [0.345, 0.76, 0.70], "opt", " = 1 − h(½ − √(q(1−q)))"],
      ["coh", "③ coherent", c.miss, H2, QCOH, "11%", [0.14, 0.915, 0.855], "coh", " = h(q) = 1 − I_AB"]].filter(e => S.on[e[0]]);
    E.forEach(([k, , col_, fn]) => curve(fn, 0, k === "ir" ? 0.25 : 0.5, col_, 2.2, k === "ir" ? [8, 6] : null));
    if (inl) E.forEach(([, nm, col_, , , , at, sup, rest]) => {
      const o = { color: col_, size: s, w: "700" };
      if (at[2] === null) { const nw = txtW(ctx, nm + ": ", o); ctx.save(); ctx.globalAlpha = 0.88; ctx.fillStyle = c.bg; ctx.fillRect(X(at[0]) - 3, Y(at[1]) - s - 3, nw + 6, s * 1.6 + 5); ctx.restore();
        txt(ctx, nm + ":", X(at[0]), Y(at[1]), o); ieTxt(ctx, sup, rest, X(at[0]) + nw, Y(at[1]), { ...o, w: "600", bg: c.bg }); }
      else { txt(ctx, nm, X(at[0]), Y(at[1]), o); ieTxt(ctx, sup, rest, X(at[0]), Y(at[2]), { ...o, w: "600", bg: c.bg }); } });
    else { /* 좁을 때: x축 아래 식 칸 / narrow: the formula legend below the x axis */
      const y0 = box.t + box.h + 52, lh = 19;
      E.forEach(([k, nm, col_, , , , , sup, rest], i) => { const y = y0 + lh * i, o = { color: col_, size: s, w: "700" };
        line(ctx, [[box.l - 30, y - 4], [box.l - 8, y - 4]], col_, 2.4, k === "ir" ? [6, 4] : null);
        txt(ctx, nm + ":", box.l - 2, y, o); ieTxt(ctx, sup, rest, box.l - 2 + txtW(ctx, nm + ": ", o), y, { ...o, w: "600" }); }); }
    E.forEach(([k, , col_, , qx, lab]) => { const y = Y(IAB(qx)); line(ctx, [[X(qx), y], [X(qx), Y(0)]], col_, 1, [3, 3]); dot(ctx, X(qx), y, 5, col_, c.ink);
      const o = { color: col_, size: 11, mono: true, w: "700" };
      if (k === "coh") txt(ctx, lab, X(qx) - 9, y + 4, { ...o, align: "right" });
      else if (k === "opt") txt(ctx, lab, X(qx), y - (wide ? 16 : 30), { ...o, align: "center" });
      else txt(ctx, lab, X(qx) + 6, Y(wide ? 0.2 : 0.15), o); });
    txt(ctx, "Bob: I_AB = 1 − h(q)", box.l + box.w - 6, Y(0.08), { color: c.sig, size: s, w: "700", align: "right" });
    /* 지금 q: 세로선, 곡선 위 네모, 표 / the current q: a vertical line, squares on the curves, a table */
    line(ctx, [[X(q), box.t], [X(q), box.t + box.h]], c.ink, 1.2);
    const rows = [["Bob", c.sig, ab, null]].concat(E.map(([, nm, col_, fn]) => { const v = fn(q), k = Number.isNaN(v) ? [tr("q > 25% 불가", "not for q > 25%"), c.muted] : v > ab + 5e-4 ? [tr("key 없음", "no key"), c.fa] : v < ab - 5e-4 ? [tr("key 가능", "key"), c.ok] : [tr("key 0", "no key left"), c.ink]; return [nm, col_, v, k]; }));
    rows.forEach(([, col_, v]) => { if (!Number.isNaN(v)) sq2(ctx, X(q), Y(v), 5, col_, c.bg); });
    rows.sort((a, b) => (Number.isNaN(b[2]) ? -1 : b[2]) - (Number.isNaN(a[2]) ? -1 : a[2]));
    const fz = (st, w_, mono) => { ctx.font = w_ + " " + s + "px " + (mono ? FM : FS); return ctx.measureText(st).width; };
    ctx.save(); const c1 = Math.max(...rows.map(r => fz(r[0], "700"))) + 10, c2 = fz("0.000", "600", true) + 12, c3 = wide ? Math.max(...rows.map(r => (r[3] ? fz(r[3][0], "700") : 0))) : 0;
    const hd = `q = ${pct(q, intPct(q) ? 0 : 2)}`, ft = wide ? tr("● 오른쪽 q에서는 그 Eve에게 key가 없다", "right of ●: no key against that Eve") : tr("초록 = key 가능, 빨강 = key 없음", "green = key, red = no key"), pd = 9, lh = s + 5, mw = box.l + box.w - X(wide ? 0.31 : 0.285) - 2;
    const ftl = wrapLines(ctx, ft, mw - 2 * pd, { size: s - 1 }), cw = Math.min(mw, Math.max(c1 + c2 + c3, fz(hd, "700") + 8 + fz(tr("에서 아는 양 (bit)", "what each knows (bits)"), "400"), ...ftl.map(t => fz(t, "400"))) + 2 * pd), ch = pd * 2 + lh * (1 + rows.length + ftl.length) - 3;
    const cx = X(wide ? 0.31 : 0.285), cy = Math.min(Y(0.46), Y(0.15) - ch); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx, cy, cw, ch, 6) : ctx.rect(cx, cy, cw, ch); ctx.fillStyle = c.bg; ctx.fill(); ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
    let yy = cy + pd + s - 2; txt(ctx, hd, cx + pd, yy, { color: c.ink, size: s, w: "700" }); ctx.save(); const hw = (ctx.font = "700 " + s + "px " + FS, ctx.measureText(hd).width); ctx.restore();
    txt(ctx, tr("에서 아는 양 (bit)", "what each knows (bits)"), cx + pd + hw + (LANG === "en" ? 7 : 0), yy, { color: c.muted, size: s }); yy += lh;
    rows.forEach(([nm, col_, v, k]) => { txt(ctx, nm, cx + pd, yy, { color: col_, size: s, w: "700" }); txt(ctx, Number.isNaN(v) ? "—" : v.toFixed(3), cx + pd + c1 + c2 - 12, yy, { color: !wide && k ? k[1] : c.ink, size: s, mono: true, w: "600", align: "right" }); if (k && wide) txt(ctx, k[0], cx + pd + c1 + c2, yy, { color: k[1], size: s, w: "700" }); yy += lh; });
    ftl.forEach(t => { txt(ctx, t, cx + pd, yy, { color: c.muted, size: s - 1 }); yy += lh; });
  });
  function upd() { const q = S.q, ab = IAB(q), m = (nm, v) => `${nm} ${v.toFixed(3)} → ${ab - v >= 0 ? "+" : ""}${(ab - v).toFixed(3)} ${ab - v > 0 ? tr("(key 가능)", "(key)") : tr("(key 불가)", "(no key)")}`;
    const parts = [];
    if (S.on.ir) parts.push(q <= 0.25 ? m("I/R", 2 * q) : tr("I/R: q > 25%는 만들 수 없음", "I/R: cannot reach q > 25%"));
    if (S.on.opt) parts.push(m(tr("최선 individual", "best individual"), IOPT(q)));
    if (S.on.coh) parts.push(m("coherent", H2(q)));
    $("rA").textContent = `q = ${pct(q, 2)}: I_AB ≈ ${ab.toFixed(3)}\n` + tr("I_AE와 여유 I_AB − I_AE · ", "I_AE and margin I_AB − I_AE · ") + parts.join(" · ");
    paint(f); }
  bindRange("iAq", "oAq", v => pct(v, 2), v => { S.q = v; upd(); });
  bindToggles("gA", (v, on) => { S.on[v] = on; upd(); });
  S.q = +$("iAq").value; upd();
})();

/* ───────────── 9절: bit 하나를 나눈 막대와 비밀 비율 / §9 one bit split into shares, and the secret fraction ───────────── */
(function () {
  const S = { q: 0.02 };
  /* 글의 번호와 같은 파란 badge / blue badge with the number used in the text */
  const bdg = (ctx, x, y, n, c) => { dot(ctx, x, y, 8, c.sig, null); txt(ctx, String(n), x, y + 4, { color: "#fff", size: 10.5, align: "center", w: "700" }); };
  /* 손잡이 넷 (글의 ②–⑤) / the four levers (②–⑤ of the text) */
  const LEV = () => [[2, tr("privacy amplification: 빨강 (Eve의 몫)만큼 key를 줄여 Eve가 아는 것을 지운다", "privacy amplification: shortens the key by the red share, erasing what Eve knows")],
    [3, tr("좋은 error correction: 주황을 최소 h(q)에 가깝게 (실제 code는 10–20% 더 공개)", "good error correction: keeps orange near the minimum h(q) (real codes reveal 10–20% more)")],
    [4, tr("좋은 장비로 q를 낮춘다: 아래 곡선의 점이 왼쪽 위로 간다", "better equipment lowers q: the dot on the curve below moves up and left")],
    [5, tr("양방향 짝 비교: key가 가능한 한계가 11%에서 18.9%로", "two-way pair check: the limit for a key moves from 11% to 18.9%")]];
  const f = fig("cv8", w => (w >= 640 ? 440 : 540), (ctx, w, h, c) => {
    const hq = H2(S.q), r = Math.max(0, 1 - 2 * hq), L = 48, W = w - 64;
    /* 위: sifting한 key bit 하나 (1 bit)를 세 몫으로 / top: one sifted key bit (1 bit) in three shares */
    txt(ctx, tr("sifting한 key bit 하나 (1 bit) =", "one sifted key bit (1 bit) ="), L, 16, { color: c.ink, size: 11, w: "600" });
    const segs = [[Math.min(hq, 1), c.miss, tr("error correction 공개", "revealed by error correction")], [Math.min(hq, Math.max(0, 1 - hq)), c.fa, tr("Eve가 channel에서", "Eve, from the channel")], [r, c.ok, tr("비밀 r", "secret r")]];
    let x0 = L; const by = 26, bh = 26;
    segs.forEach(([v, col_, nm], i) => { const ww = W * v; if (ww <= 0) return;
      ctx.fillStyle = col_; ctx.globalAlpha = 0.8; ctx.fillRect(x0, by, ww, bh); ctx.globalAlpha = 1;
      const lab = `${v.toFixed(3)}`;
      if (ww > 46) txt(ctx, lab, x0 + ww / 2, by + 17, { color: "#fff", size: 11, align: "center", mono: true, w: "700" });
      /* 비밀 r의 이름은 막대 오른쪽 끝에 (앞 이름과 겹치지 않게) / the secret r label sits at the bar's right end (clear of the first label) */
      if (i === 2) txt(ctx, nm, x0 + ww - 4, by + bh + 14, { color: col_, size: 10.5, w: "600", align: "right" });
      else { /* 주황 = ③, 빨강 = ② (글의 번호) / orange = ③, red = ② (the text's numbers) */
        const yy = by + bh + 14 + (i === 1 ? 16 : 0); bdg(ctx, x0 + 8, yy - 4, i === 0 ? 3 : 2, c);
        txt(ctx, nm, x0 + 19, yy, { color: col_, size: 10.5, w: "600" }); }
      x0 += ww; });
    ctx.strokeStyle = c.ink; ctx.lineWidth = 1; ctx.strokeRect(L, by, W, bh);
    /* 가운데: 손잡이 넷 / middle: the four levers */
    let ly = 112;
    txt(ctx, tr("Alice와 Bob이 손댈 수 있는 것 (글의 ②–⑤):", "what Alice and Bob can change (②–⑤ of the text):"), 4, ly, { color: c.ink, size: 11, w: "600" }); ly += 19;
    LEV().forEach(([n, s]) => { bdg(ctx, 12, ly - 4, n, c); ly += 15 * wrapTxt(ctx, s, 26, ly, w - 30, 15, { color: c.ink, size: 10.5 }) + 4; });
    /* 아래: r = 1 − 2h(q) 곡선 / bottom: the curve r = 1 − 2h(q) */
    const bt = ly + 14, box = { l: L, t: bt, w: W, h: h - bt - 38 };
    const { X, Y } = axes(ctx, c, box, [0, 0.15], [0, 1], { xt: [0, 0.025, 0.05, 0.075, 0.1, 0.125, 0.15].map(v => [v, pct(v, 1)]), yt: [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => [v, v.toFixed(1)]), xlabel: tr("오류 확률 q (QBER)", "error probability q (QBER)"), ylabel: tr("비밀 비율 r = 1 − 2h(q)", "secret fraction r = 1 − 2h(q)") });
    const pts = []; for (let i = 0; i <= 300; i++) { const x = i / 300 * 0.15; pts.push([X(x), Y(Math.max(0, 1 - 2 * H2(x)))]); } line(ctx, pts, c.ok, 2.2);
    line(ctx, [[X(QCOH), box.t], [X(QCOH), box.t + box.h]], c.fa, 1.4, [5, 4]); txt(ctx, tr("11%: r = 0", "11%: r = 0"), X(QCOH) + 5, box.t + 12, { color: c.fa, size: 10.5 });
    /* ⑤ 양방향이면 한계가 그래프 오른쪽 밖 18.9%로 / ⑤ two-way moves the limit off the right edge, to 18.9% */
    bdg(ctx, X(QCOH) + 13, box.t + 27, 5, c); txt(ctx, tr("18.9%까지 →", "up to 18.9% →"), X(QCOH) + 24, box.t + 31, { color: c.ink, size: 10.5 });
    const nt = r > 0.0005 ? tr(`q = ${pct(S.q, intPct(S.q) ? 0 : 1)}: key bit 하나 중 ${r.toFixed(3)} bit가 비밀`, `q = ${pct(S.q, intPct(S.q) ? 0 : 1)}: ${r.toFixed(3)} bit of each key bit stays secret`) : tr("비밀로 남는 bit가 없다", "no secret bit is left"), lim = X(0.108);
    ctx.save(); ctx.font = "700 11.5px " + FS; const nw = ctx.measureText(nt).width; ctx.restore();
    if (r <= 0.0005) wrapLines(ctx, nt, X(0.15) - X(0.112) - 6, { size: 11.5, w: "700" }).forEach((l, i) => txt(ctx, l, X(0.112) + 4, Y(0.35) + 15 * i, { color: c.fa, size: 11.5, w: "700" }));
    else if (X(S.q) + 14 + nw < lim) txt(ctx, nt, X(S.q) + 12, Y(r) - 9, { color: c.ok, size: 11.5, w: "700" });
    else { /* 오른쪽 자리가 모자라면 곡선 위쪽에 두고 선으로 잇는다 / no room on the right: above the curve with a leader */
      const ql = (lim - nw - box.l) / box.w * 0.15, ny = Y(Math.min(0.92, Math.max(r, 1 - 2 * H2(Math.max(ql, 0.001))) + 0.08));
      line(ctx, [[X(S.q), Y(r)], [lim - 20, ny + 4]], c.muted, 1); txt(ctx, nt, lim, ny, { color: c.ok, size: 11.5, w: "700", align: "right" }); }
    /* ④ q를 낮추면 점이 왼쪽 위로: badge는 점 왼쪽 아래 (곡선 아래 빈 곳) / ④ lowering q moves the dot up-left: badge below-left of the dot (empty area under the curve) */
    bdg(ctx, Math.max(box.l + 10, X(S.q) - 14), Math.min(box.t + box.h - 10, Y(r) + 16), 4, c);
    dot(ctx, X(S.q), Y(r), 6, c.ok, c.ink);
  });
  function upd() { const hq = H2(S.q), r = Math.max(0, 1 - 2 * hq);
    $("r8").textContent = `q = ${pct(S.q, 2)}: h(q) = ${hq.toFixed(3)}\n` + tr(`1 bit ≈ ${hq.toFixed(3)} (error correction 공개) + ${hq.toFixed(3)} (Eve가 channel에서 알 수 있는 최대) + ${r.toFixed(3)} (비밀 r)`, `1 bit ≈ ${hq.toFixed(3)} (revealed by error correction) + ${hq.toFixed(3)} (most Eve can learn from the channel) + ${r.toFixed(3)} (secret r)`) +
      (1 - 2 * hq < 0 ? tr(" → 2h(q) > 1: 비밀 없음", " → 2h(q) > 1: nothing secret") : "") + `\n${tr("10,000 bit key 중 비밀 bit", "secret bits from a 10,000-bit key")}: ${fmt(Math.round(r * 10000))}`; paint(f); }
  bindRange("i8q", "o8q", v => pct(v, 1), v => { S.q = v; upd(); });
  S.q = +$("i8q").value; upd();
})();

/* ───────────── 12절 1부: 보낸 × 측정한 polarization 표 (run A) / §12 part 1: sent × detected table (run A) ───────────── */
(function () {
  /* 같은 basis 오류 (실제 data, assets/data/ch11_data.js) / same-basis errors from the real data */
  const D11 = CH11_DATA, C = D11.conf, HV = { ok: C[0][0] + C[1][1], bad: C[0][1] + C[1][0] }, DA = { ok: C[2][2] + C[3][3], bad: C[2][3] + C[3][2] };
  HV.q = HV.bad / (HV.ok + HV.bad); DA.q = DA.bad / (DA.ok + DA.bad);
  const S = { mode: "n", d: 10 }, L = ["H", "V", "D", "A"];
  const f = fig("cvL1", w => (stacked(w, 260, 2, 24) ? 600 : 300), (ctx, w, h, c) => {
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
      [[HV.q, "H/V", c.sig], [DA.q, "D/A", c.miss]].forEach(([e, nm, col]) => { const d = Math.asin(Math.sqrt(e)) * 180 / Math.PI;
        line(ctx, [[box.l, Y(e)], [X(d), Y(e)], [X(d), Y(0)]], col, 1.3, [4, 3]); dot(ctx, X(d), Y(e), 5, col, c.ink); txt(ctx, `${nm} ${pct(e)} → δ ≈ ${d.toFixed(1)}°`, box.l + 6, Y(e) - 5, { color: col, size: 10.5, w: "600" }); });
      const em = Math.sin(rad(S.d)) ** 2; if (em <= 0.12) dot(ctx, X(S.d), Y(em), 6, c.vio, c.ink); }
  });
  function upd() {
    const e = Math.sin(rad(S.d)) ** 2, dHV = Math.asin(Math.sqrt(HV.q)) * 180 / Math.PI, dDA = Math.asin(Math.sqrt(DA.q)) * 180 / Math.PI;
    $("rL1").textContent = `${tr("model", "model")} δ = ${S.d}° → sin²δ = ${pct(e, 2)} · ${tr("측정", "measured")} (run A): H/V ${HV.bad}/${HV.ok + HV.bad} = ${pct(HV.q, 2)} → δ ≈ ${dHV.toFixed(1)}°, D/A ${DA.bad}/${DA.ok + DA.bad} = ${pct(DA.q, 2)} → δ ≈ ${dDA.toFixed(1)}° · ${tr("전체", "all")} QBER ${pct(D11.qberAll, 2)}`;
    paint(f);
  }
  bindSeg("gL1", v => { S.mode = v; upd(); });
  bindRange("iL1d", "oL1d", v => v + "°", v => { S.d = v; upd(); });
  S.d = +$("iL1d").value; upd();
})();

/* ───────────── 12절 2부: 실제 run의 bit 깔때기 / §12 part 2: bit funnel of the real runs ───────────── */
(function () {
  const S = { r: 0 };
  const f = fig("cvL2", 5 * 46 + 30, (ctx, w, h, c) => {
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
    $("rL2").textContent = `${r.nm}: sifted ${fmt(r.k)} / ${fmt(r.s)} = ${pct(r.k / r.s)} · BER(1000) ${pct(r.b)} · XOR ${tr("짝", "pairs")} ${fmt(r.n)} → ${tr("같음", "agree")} ${fmt(r.m)} → key ${fmt(r.e)} ${tr("bit", "bits")} (${pct(r.e / (r.k - 1000))} ${tr("남음", "kept")})`; paint(f); }
  bindSeg("gL2", v => { S.r = +v; upd(); });
  upd();
})();
