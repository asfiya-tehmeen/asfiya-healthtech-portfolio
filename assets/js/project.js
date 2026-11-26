/* Case-study page: project.html?p=<slug>
   Outline: 01 Executive summary · 02 Context & problem · 03 Constraints · 04 Architecture
            05 Trade-offs · 06 Delivery · 07 Measurable impact · 08 Lessons learned */
(function () {
  const P = window.PROJECTS || [];
  const D = window.DASHBOARDS || [];
  const S = window.SITE || {};
  const CS = window.CASESTUDIES || {};
  const esc = window.esc;
  const root = document.getElementById("case");
  const slug = new URLSearchParams(location.search).get("p");
  const i = P.findIndex((x) => x.slug === slug);

  if (i < 0) {
    root.innerHTML = `<section class="frame"><div class="frame-head"><span>Frame / 404</span><span>Asfiya_Tehmeen · 2026</span></div>
      <h1 class="title">Project not found.</h1><p><a class="link-arrow" href="./#work">All projects</a></p></section>`;
    return;
  }

  const p = P[i];
  const c = CS[p.slug] || {};
  const prev = P[(i - 1 + P.length) % P.length];
  const next = P[(i + 1) % P.length];
  const dir = window.imgDir(p.slug);
  document.title = `${p.title} · Case study · Asfiya Tehmeen`;
  const md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute("content", c.summary || `${p.title}: ${p.subtitle}.`);

  const SECTIONS = [
    ["summary", "Executive summary", "The TL;DR"],
    ["context", "Context & problem", "Why it matters"],
    ["constraints", "Constraints & requirements", "The guardrails"],
    ["architecture", "Solution architecture", "How it works"],
    ["decisions", "Trade-offs & decisions", "Why this path"],
    ["delivery", "Implementation & delivery", "Execution"],
    ["impact", "Measurable impact", "Proof"],
    ["lessons", "Lessons learned", "Retrospective"]
  ];
  const foot = () => `<div class="frame-foot"><span class="live">Live · Version ${esc(S.version)}</span><span>${esc(p.code)}</span></div>`;
  const open = (k) => {
    const idx = SECTIONS.findIndex((s) => s[0] === k);
    const [id, name, kicker] = SECTIONS[idx];
    const num = String(idx + 1).padStart(2, "0");
    return `<section class="frame cs-sec" id="${id}" aria-labelledby="${id}-h">
      <div class="frame-head"><span>Section ${num} / ${esc(p.code)} / ${esc(name.replace(/ /g, "_"))}</span><span>Asfiya_Tehmeen · 2026</span></div>
      <p class="eyebrow">${num} · ${esc(kicker)}</p>
      <h2 class="title wide" id="${id}-h"><span class="sec-num">${num}</span>${esc(name)}</h2>`;
  };
  const close = () => `${foot()}</section>`;

  /* links */
  const links = [
    p.repo ? window.ghLink(p.repo, "View repository", true) : "",
    p.report ? `<a class="link-arrow" href="${esc(p.report)}" target="_blank" rel="noopener">Full report</a>` : "",
    p.newsletter ? `<a class="link-arrow" href="${esc(S.newsletter)}" target="_blank" rel="noopener">Newsletter</a>` : ""
  ].join("");

  /* ---- hero ---- */
  let html = `<section class="frame" aria-labelledby="cs-h">
    <div class="frame-head"><span>Frame 00 / ${esc(p.code)} / Case_study</span><span>Asfiya_Tehmeen · 2026</span></div>
    <div class="cs-hero">
      <div>
        <span class="pill ${esc(p.color === "brick" ? "" : p.color)}">${esc(p.code)}</span> ${window.dataChip(p.data)} ${window.statusChip(p.status)}
        <h1 id="cs-h">${esc(p.title)}</h1>
        <div class="domain">${esc(p.domain)}</div>
        <p class="tagline">${esc(p.tagline)}</p>
        ${p.status !== "shipped" && p.statusNote ? `<div class="status-banner ${esc(p.status)}"><span class="pulse" aria-hidden="true"></span><div><b>${p.status === "running" ? "Evaluation running" : "Early build"}</b><span>${esc(p.statusNote)}</span></div></div>` : ""}
        <div class="cs-links hero-links">${links}</div>
      </div>
      <div class="result-col">
        <p class="eyebrow red" style="font-weight:600">Headline results</p>
        ${p.results.map((r) => `<div class="r"><b class="c-${esc(r.c)}">${esc(r.v)}</b><span>${esc(r.d)}</span></div>`).join("")}
      </div>
    </div>
    <nav class="toc" aria-label="Case study outline">
      ${SECTIONS.map(([id, name], k) => `<a href="#${id}"><span>${String(k + 1).padStart(2, "0")}</span>${esc(name)}</a>`).join("")}
    </nav>
    ${foot()}</section>`;

  /* ---- 01 executive summary ---- */
  html += open("summary") + `
    <div class="exec">
      <p class="exec-text">${esc(c.summary || p.tagline)}</p>
      <dl class="glance">
        <div><dt>Team</dt><dd>Independent project · built solo</dd></div>
        <div><dt>Domain</dt><dd>${esc(p.domain)}</dd></div>
        <div><dt>Status</dt><dd>${window.statusChip(p.status)}</dd></div>
        <div><dt>Data</dt><dd>${window.dataChip(p.data)}</dd></div>
        <div><dt>Headline</dt><dd><b>${esc(p.headline.v)}</b> ${esc(p.headline.d)}</dd></div>
      </dl>
    </div>` + close();

  /* ---- 02 context & problem ---- */
  const ctx = c.context || {};
  html += open("context") + `
    <div class="split" style="align-items:start">
      <div>
        <p class="lede" style="max-width:62ch">${esc(ctx.text || p.problem)}</p>
      </div>
      ${ctx.baseline && ctx.baseline.length ? `<div class="baseline">
        <div class="head"><span>Baseline / Starting point</span></div>
        <ul>${ctx.baseline.map(([k, v]) => `<li><span>${esc(k)}</span><b>${esc(v)}</b></li>`).join("")}</ul>
      </div>` : ""}
    </div>` + close();

  /* ---- 03 constraints ---- */
  html += open("constraints") + `
    <div class="grid g3 constraints">
      ${(c.constraints || []).map(([k, v], n) => `<div class="card guard"><div class="num"><span class="sw ${["navy", "brick", "mustard", "sage", "slate"][n % 5]}"></span>${esc(k)}</div><p>${esc(v)}</p></div>`).join("")}
    </div>
    <div class="callout" style="margin-top:18px"><div class="lab">Data</div><p style="margin:0">${esc(p.dataNote)}</p></div>` + close();

  /* ---- 04 architecture ---- */
  const kind = (name, k, last) => k === 0 ? "in" : k === last ? "out" : /llm|model|agent|lightgbm|reasoning|forecast|writer|claims|classif/i.test(name) ? "ai" : "proc";
  const last = p.flow.length - 1;
  const diagram = `<ol class="diagram" aria-label="Architecture diagram">${p.flow.map((f, k) => `
      <li class="node ${kind(f[0], k, last)}"><span class="n">${String(k + 1).padStart(2, "0")}</span><b>${esc(f[0])}</b><small>${esc(f[1])}</small></li>`).join("")}</ol>
    <div class="legend" aria-hidden="true"><span><i class="in"></i>Input</span><span><i class="proc"></i>Deterministic code</span><span><i class="ai"></i>Model / AI step</span><span><i class="out"></i>Output</span></div>`;
  const archFig = (p.figures || []).filter((f) => /architecture/i.test(f[0]));
  let verdicts = "";
  if (p.verdicts) {
    verdicts = `<h3 class="sub-h">Novel contribution: a 4-verdict schema</h3>
      <div class="table-wrap"><table class="t"><thead><tr><th>Verdict</th><th>Meaning</th></tr></thead><tbody>
      ${p.verdicts.map((v) => `<tr><td class="n"><span class="sw" style="background:var(--${v[0]})"></span><b class="mono">${esc(v[1])}</b></td><td>${esc(v[2])}</td></tr>`).join("")}
      </tbody></table></div>`;
  }
  html += open("architecture") + `
    ${c.archNote ? `<p class="lede" style="max-width:72ch;margin:-8px 0 20px">${esc(c.archNote)}</p>` : ""}
    ${diagram}
    ${archFig.map((f) => figure(f, 0, "Diagram")).join("")}
    ${verdicts}
    <h3 class="sub-h">Tech stack</h3>
    <ul class="stack-chips">${p.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` + close();

  /* ---- 05 decisions ---- */
  html += open("decisions") + `
    <div class="decisions">
      ${(c.decisions || []).map((d, k) => `<article class="decision">
        <div class="dn">D${String(k + 1).padStart(2, "0")}</div>
        <h3>${esc(d.t)}</h3>
        <p><span class="tag-chose">Chose</span>${esc(d.chose)}</p>
        <p><span class="tag-cost">Gave up</span>${esc(d.cost)}</p>
      </article>`).join("")}
    </div>` + close();

  /* ---- 06 delivery ---- */
  html += open("delivery") + `
    <ol class="steps">${(c.delivery || []).map((d) => `<li>${esc(d)}</li>`).join("")}</ol>` + close();

  /* ---- 07 impact ---- */
  const imp = c.impact;
  let impact = "";
  if (imp) {
    impact += `<div class="table-wrap impact-t"><table class="t"><thead><tr>${imp.head.map((h, k) => `<th class="${k === 2 ? "after" : ""}">${esc(h)}</th>`).join("")}</tr></thead>
      <tbody>${imp.rows.map((r) => `<tr><td>${esc(r[0])}</td><td class="before">${esc(r[1])}</td><td class="after">${esc(r[2])}</td></tr>`).join("")}</tbody></table></div>
      ${imp.note ? `<p class="eyebrow" style="margin-top:8px;text-transform:none">${esc(imp.note)}</p>` : ""}`;
  }
  impact += `<h3 class="sub-h">What the data says</h3><ol class="findings">${p.findings.map((f) => `<li>${f}</li>`).join("")}</ol>`;
  if (p.table) impact += `<h3 class="sub-h">Results table</h3>${tableHtml(p.table)}`;

  if (p.verifierDemo) {
    impact += `<h3 class="sub-h">Watch the verifier say no</h3>
      <p style="max-width:72ch">These sentences were written by gpt-oss-20b about synthetic patients. Each read fine; the deterministic verifier rejected every one, with a machine-readable reason, before it could reach a clinician.</p>
      <div class="console">
        <div class="term-bar"><i></i><i></i><i></i><span>fhirsum verify --explain</span><button type="button" class="replay" id="replay">▶ Replay</button></div>
        <ol class="vlog" id="vlog">${p.verifierDemo.map((v, k) => `<li data-k="${k}">
            <span class="claim">"${esc(v.t)}"</span>
            <span class="verdict"><span class="stamp">Rejected</span><code>${esc(v.r)}</code><span class="why">${esc(v.why)}</span></span>
          </li>`).join("")}</ol>
      </div>`;
  }
  if (p.trace) {
    const t = p.trace;
    impact += `<h3 class="sub-h">An answer that brings its receipt</h3>
      <div class="console">
        <div class="term-bar"><i></i><i></i><i></i><span>biomed-bench · ${esc(t.meta)}</span></div>
        <div class="trace">
          <p><span class="tk">question</span>${esc(t.q)}</p>
          <p><span class="tk call">tool_call</span><code>${esc(t.call)}</code></p>
          <p><span class="tk ans">answer</span><b class="big">${esc(t.answer)}</b></p>
          <p><span class="tk">citation</span><code class="sha">sha256:${esc(t.cite)}</code></p>
        </div>
      </div>
      <p class="eyebrow" style="margin-top:8px;text-transform:none">The hash identifies the exact API response the answer came from, so the run can be replayed and checked.</p>`;
  }
  const pbi = p.dashboard ? { src: `assets/img/${dir}/${p.dashboard[0]}`, title: p.dashboard[1] } : null;
  if (pbi) {
    impact += `<h3 class="sub-h">The dashboard</h3>
      <figure class="figure"><div class="img-wrap" data-zoom="${esc(pbi.src)}" data-title="${esc(pbi.title)}" role="button" tabindex="0" aria-label="Enlarge dashboard"><img src="${esc(pbi.src)}" alt="${esc(pbi.title)}"></div>
      <figcaption><span class="k">${esc(pbi.title)}</span>Every measure on this page was checked against the project's SQL layer before publishing.</figcaption></figure>`;
  }
  const live = D.filter((d) => d.project === p.slug && d.type === "html");
  if (live.length) {
    impact += `<h3 class="sub-h">${live.length} live dashboards</h3>
      <div class="dash-filter" id="live-pick" role="group" aria-label="Choose dashboard">
        ${live.map((d, k) => `<button type="button" aria-pressed="${k === 0}" data-k="${k}">${esc(d.title)}</button>`).join("")}
      </div>
      <div class="embed-frame"><div class="bar"><span id="live-title">${esc(live[0].title)}</span><a class="link-arrow" id="live-open" href="${esc(live[0].src)}" target="_blank" rel="noopener">Open full page</a></div>
      <iframe id="live-frame" src="${esc(live[0].src)}" title="${esc(live[0].title)}" loading="lazy"></iframe></div>`;
  }
  const figs = (p.figures || []).filter((f) => !/architecture/i.test(f[0]));
  if (figs.length) impact += `<h3 class="sub-h">Analysis figures</h3><div class="grid g2">${figs.map((f, k) => figure(f, k, "Fig")).join("")}</div>`;
  html += open("impact") + impact + close();

  /* ---- 08 lessons ---- */
  const L = c.lessons || {};
  const col = (cls, title, items) => items && items.length ? `<div class="lesson ${cls}"><div class="head">${title}</div><ul>${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "";
  html += open("lessons") + `
    <div class="grid g3 lessons">
      ${col("worked", "What worked", L.worked)}
      ${col("change", "What I'd change", L.change)}
      ${col("next", "Roadmap", L.next)}
    </div>
    <div class="callout" style="margin-top:18px"><div class="lab">Limitations · read before quoting</div><ul>${p.limits.map((l) => `<li>${esc(l)}</li>`).join("")}</ul></div>
    <div class="cs-links" style="margin-top:22px">${links}</div>
    <div class="pager" style="margin-top:30px">
      <a href="project.html?p=${esc(prev.slug)}">← ${esc(prev.title)}</a>
      <a href="./#work">All projects</a>
      <a href="project.html?p=${esc(next.slug)}">${esc(next.title)} →</a>
    </div>` + close();

  root.innerHTML = html;

  /* zoomable figures */
  root.addEventListener("click", (e) => {
    const z = e.target.closest("[data-zoom]");
    if (z) window.openLightbox({ type: "pbi", src: z.getAttribute("data-zoom"), title: z.getAttribute("data-title") });
  });
  root.addEventListener("keydown", (e) => {
    const z = e.target.closest && e.target.closest("[data-zoom]");
    if (z && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); z.click(); }
  });

  /* verifier console: reveal claims one by one, then stamp the verdict */
  const vlog = document.getElementById("vlog");
  if (vlog) {
    const items = Array.from(vlog.children);
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timers = [];
    const play = () => {
      timers.forEach(clearTimeout); timers = [];
      items.forEach((li) => li.classList.remove("on", "judged"));
      items.forEach((li, k) => {
        timers.push(setTimeout(() => li.classList.add("on"), k * 900));
        timers.push(setTimeout(() => li.classList.add("judged"), k * 900 + 500));
      });
    };
    if (reduce || !("IntersectionObserver" in window)) items.forEach((li) => li.classList.add("on", "judged"));
    else {
      const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { play(); io.disconnect(); } }, { threshold: 0.3 });
      io.observe(vlog);
    }
    document.getElementById("replay").addEventListener("click", play);
  }

  /* live dashboard picker */
  const pick = document.getElementById("live-pick");
  if (pick) {
    pick.addEventListener("click", (e) => {
      const b = e.target.closest("[data-k]"); if (!b) return;
      const d = live[Number(b.getAttribute("data-k"))];
      pick.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      const fr = document.getElementById("live-frame");
      fr.src = d.src; fr.title = d.title;
      document.getElementById("live-title").textContent = d.title;
      document.getElementById("live-open").href = d.src;
    });
  }

  /* highlight the current section in the outline */
  if ("IntersectionObserver" in window) {
    const toc = root.querySelectorAll(".toc a");
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) toc.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + en.target.id));
    }), { rootMargin: "-40% 0px -55% 0px" });
    root.querySelectorAll(".cs-sec").forEach((s) => io.observe(s));
  }

  function figure(f, k, label) {
    const src = `assets/img/${dir}/${f[0]}`;
    return `<figure class="figure"><div class="img-wrap" data-zoom="${esc(src)}" data-title="${esc(f[1])}" role="button" tabindex="0" aria-label="Enlarge: ${esc(f[1])}"><img src="${esc(src)}" alt="${esc(f[1])}: ${esc(f[2])}" loading="lazy"></div>
      <figcaption><span class="k">${label} ${String(k + 1).padStart(2, "0")} — ${esc(f[1])}</span>${esc(f[2])}</figcaption></figure>`;
  }
  function tableHtml(t) {
    return `<div class="table-wrap"><table class="t"><thead><tr>${t.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
      <tbody>${t.rows.map((r) => `<tr>${r.map((v, k) => `<td class="${k ? "n" : ""}">${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      ${t.note ? `<p class="eyebrow" style="margin-top:8px;text-transform:none">${esc(t.note)}</p>` : ""}`;
  }
})();
