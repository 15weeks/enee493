/* 차례 page: 15장 지도와 접히는 장 계획을 plan.js에서 그린다 (한·영 같은 code)
   Home page: draw the 15-chapter map and the collapsible chapter plan from plan.js (same code for both languages) */
"use strict";
(function () {
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const byN = Object.fromEntries(QL_PLAN.map(c => [c.n, c]));

  // 지도: Part마다 한 열, 장마다 상자 하나
  // Map: one column per part, one box per chapter
  const colW = 178, gapX = 14, x0 = 12, boxH = 30, stepY = 36, top = 50;
  let svg = `<svg viewBox="0 0 780 286" role="img" aria-label="${esc(tr("15장의 지도", "Map of the 15 chapters"))}" style="font-family: var(--sans);">`;
  svg += `<defs><marker id="mh-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--muted)"/></marker></defs>`;
  QL_PARTS.forEach((p, i) => {
    const x = x0 + i * (colW + gapX), lines = p[LANG].split("|");
    svg += `<text x="${x}" y="16" font-size="11" font-weight="700" fill="var(--sig)">${esc(lines[0])}</text>`;
    svg += `<text x="${x}" y="32" font-size="11.5" font-weight="700" fill="var(--ink)">${esc(lines[1] || "")}</text>`;
    p.ch.forEach((n, k) => {
      const c = byN[n], y = top + k * stepY, href = c.ready ? pageFile(c.file) : `#ch-${n}`;
      svg += `<a href="${href}"><rect x="${x}" y="${y}" width="${colW}" height="${boxH}" rx="6" fill="var(${c.ready ? "--sigwash" : "--surface"})" stroke="var(${c.ready ? "--sig" : "--line"})" stroke-width="${c.ready ? 1.5 : 1}"/>`;
      svg += `<text x="${x + 8}" y="${y + 19.5}" font-size="11.3" font-weight="${c.ready ? 600 : 400}" fill="var(${c.ready ? "--ink" : "--muted"})">${n} ${esc(c.name[LANG])}</text><title>${esc(c.topic[LANG])}</title></a>`;
    });
    if (i < QL_PARTS.length - 1) svg += `<path d="M${x + colW + 1} ${top + boxH / 2}H${x + colW + gapX - 1}" fill="none" stroke="var(--muted)" stroke-width="1.3" marker-end="url(#mh-arrow)"/>`;
  });
  svg += `<rect x="12" y="242" width="756" height="30" rx="6" fill="var(--wash)"/>`;
  svg += `<text x="390" y="262" font-size="11.3" text-anchor="middle" fill="var(--muted)">${esc(tr("파란 상자 = 만든 장 (누르면 열린다) · 회색 = 계획 (누르면 아래 계획으로) · 장마다 이론 + 실험", "Blue = written (click to open) · grey = planned (click for the plan below) · every chapter = theory + experiment"))}</text></svg>`;
  document.getElementById("homeMap").innerHTML = svg;

  // 장 계획: 장마다 접히는 상자 하나
  // Chapter plan: one collapsible box per chapter
  const list = document.getElementById("planList");
  QL_PLAN.forEach(c => {
    const d = document.createElement("details"); d.id = `ch-${c.n}`; if (c.ready) d.open = true;
    let h = `<summary><span class="n">${c.n}</span><span class="t">${esc(c.name[LANG])} <span class="badge ${c.ready ? "ready" : "todo"}">${c.ready ? tr("완성", "ready") : tr("계획", "planned")}</span></span></summary><div class="body">`;
    h += `<p class="lab">${tr("다루는 것", "COVERS")}</p><p>${esc(c.topic[LANG])}</p><p class="lab">${tr("목표", "GOAL")}</p><p>${esc(c.goal[LANG])}</p>`;
    h += `<p class="lab">${tr("실험", "EXPERIMENT")}</p><p>${esc(c.lab[LANG])}</p>`;
    if (c.ready) h += `<p><a class="open-link" href="${pageFile(c.file)}">${tr("이 장 열기 →", "Open this chapter →")}</a></p>`;
    h += `<p class="lab">${tr("절", "SECTIONS")}</p><ol>` + c.sections.map(s => `<li>${esc(s[LANG === "en" ? 1 : 0])}</li>`).join("") + `</ol>`;
    if (c.figures.length) h += `<p class="lab">${tr("interactive 그림", "INTERACTIVE FIGURES")}</p><ul>` + c.figures.map(s => `<li>${esc(s[LANG === "en" ? 1 : 0])}</li>`).join("") + `</ul>`;
    h += `<p class="lab">${tr("원본 자료 (ENEE493 - Quantum 폴더)", "SOURCE MATERIAL (ENEE493 - Quantum folder)")}</p><ul>` + c.src.map(s => `<li><code>${esc(s)}</code></li>`).join("") + `</ul>`;
    d.innerHTML = h + `</div>`;
    list.appendChild(d);
  });
  const btn = document.getElementById("toggleAll");
  btn.addEventListener("click", () => {
    const all = [...list.querySelectorAll("details")], open = !all.every(x => x.open);
    all.forEach(x => { x.open = open; });
    btn.textContent = open ? tr("모두 접기", "Collapse all") : tr("모두 펼치기", "Expand all");
  });
})();
