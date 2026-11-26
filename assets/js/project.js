/* Case-study page: project.html?p=<slug> */
(function () {
  const P = window.PROJECTS || [];
  const D = window.DASHBOARDS || [];
  const S = window.SITE || {};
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
  const prev = P[(i - 1 + P.length) % P.length];
  const next = P[(i + 1) % P.length];
  const dir = window.imgDir(p.slug);
  document.title = `${p.title} · Asfiya Tehmeen`;
  const md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute("content", `${p.title}: ${p.subtitle}. ${p.tagline}`);

  let n = 0;
  const head = (name) => { n += 1; return `<div class="frame-head"><span>Frame ${String(n).padStart(2, "0")} / ${esc(p.code)} / ${name}</span><span>Asfiya_Tehmeen · 2026</span></div>`; };
  const foot = () => `<div class="frame-foot"><span class="live">Live · Version ${esc(S.version)}</span><span>${esc(p.code)}</span></div>`;

  /* ---- hero ---- */
  const links = [
    p.repo ? `<a class="link-arrow" href="${esc(p.repo)}" target="_blank" rel="noopener">GitHub</a>` : "",
    p.report ? `<a class="link-arrow" href="${esc(p.report)}" target="_blank" rel="noopener">Full report</a>` : "",
    p.newsletter ? `<a class="link-arrow" href="${esc(S.newsletter)}" target="_blank" rel="noopener">Newsletter</a>` : ""
  ].join("");

  let html = `<section class="frame" aria-labelledby="cs-h">${head("Case_study")}
    <div class="cs-hero">
      <div>
        <span class="pill ${esc(p.color === "brick" ? "" : p.color)}">${esc(p.code)}</span> ${window.dataChip(p.data)} ${window.statusChip(p.status)}
        <h1 id="cs-h">${esc(p.title)}</h1>
        <div class="domain">${esc(p.domain)}</div>
        <p class="tagline">${esc(p.tagline)}</p>
        ${p.status !== "shipped" && p.statusNote ? `<div class="status-banner ${esc(p.status)}"><span class="pulse" aria-hidden="true"></span><div><b>${p.status === "running" ? "Evaluation running" : "Early build"}</b><span>${esc(p.statusNote)}</span></div></div>` : ""}
        <div class="cs-block"><div class="lab">The problem</div><p>${esc(p.problem)}</p></div>
        <div class="cs-block"><div class="lab">The data</div><p>${esc(p.dataNote)}</p></div>
        <div class="cs-block"><div class="lab">Stack</div><p class="stack">${p.stack.map(esc).join(" · ")}</p></div>
        <div class="cs-block"><div class="lab">Links</div><div class="cs-links">${links}</div></div>
      </div>
      <div class="result-col">
        <p class="eyebrow red" style="font-weight:600">The result</p>
        ${p.results.map((r) => `<div class="r"><b class="c-${esc(r.c)}">${esc(r.v)}</b><span>${esc(r.d)}</span></div>`).join("")}
      </div>
    </div>${foot()}</section>`;

  /* ---- architecture ---- */
  const flow = p.flow.map((f, k) => `
    ${k ? '<div class="arrow" aria-hidden="true">↓</div>' : ""}
    <div class="step${k === p.flow.length - 1 ? " sel" : ""}"><span class="n">${String(k + 1).padStart(2, "0")}</span><div><b>${esc(f[0])}</b><small>${esc(f[1])}</small></div></div>`).join("");

  let side = "";
  if (p.verdicts) {
    side = `<p class="eyebrow red" style="font-weight:600">Novel contribution: 4-verdict schema</p>
      <div class="table-wrap"><table class="t"><thead><tr><th>Verdict</th><th>Meaning</th></tr></thead><tbody>
      ${p.verdicts.map((v) => `<tr><td class="n"><span class="sw" style="background:var(--${v[0]})"></span><b class="mono">${esc(v[1])}</b></td><td>${esc(v[2])}</td></tr>`).join("")}
      </tbody></table></div>
      <p style="margin-top:14px">MISSING_DATA: missing patient info → suggested test or order → unlocks more trials.</p>`;
  } else if (p.table && p.table.head.length <= 4) {
    side = `<p class="eyebrow red" style="font-weight:600">Results table</p>${tableHtml(p.table)}`;
  }

  html += `<section class="frame" aria-label="Architecture">${head("Architecture")}
    <p class="eyebrow">The build</p>
    <h2 class="title wide">How it works</h2>
    <div class="arch${side ? "" : " solo"}"><div class="flow">${flow}</div>${side ? `<div>${side}</div>` : ""}</div>${foot()}</section>`;

  /* ---- artifact: verifier console ---- */
  if (p.verifierDemo) {
    html += `<section class="frame" aria-label="Verifier console">${head("Verifier_console")}
      <p class="eyebrow">Real model output · rejected by code</p>
      <h2 class="title wide">Watch the verifier say no.</h2>
      <p class="lede" style="max-width:72ch;margin:-10px 0 22px">These sentences were written by gpt-oss-20b about synthetic patients. Each one read fine. The deterministic verifier rejected every one, with a machine-readable reason, before it could reach a clinician.</p>
      <div class="console">
        <div class="term-bar"><i></i><i></i><i></i><span>fhirsum verify --explain</span><button type="button" class="replay" id="replay">▶ Replay</button></div>
        <ol class="vlog" id="vlog">${p.verifierDemo.map((c, k) => `<li data-k="${k}">
            <span class="claim">"${esc(c.t)}"</span>
            <span class="verdict"><span class="stamp">Rejected</span><code>${esc(c.r)}</code><span class="why">${esc(c.why)}</span></span>
          </li>`).join("")}</ol>
      </div>${foot()}</section>`;
  }

  /* ---- artifact: agent trace ---- */
  if (p.trace) {
    const t = p.trace;
    html += `<section class="frame" aria-label="Agent trace">${head("Agent_trace")}
      <p class="eyebrow">A real benchmark record</p>
      <h2 class="title wide">An answer that brings its receipt.</h2>
      <div class="console">
        <div class="term-bar"><i></i><i></i><i></i><span>biomed-bench · ${esc(t.meta)}</span></div>
        <div class="trace">
          <p><span class="tk">question</span>${esc(t.q)}</p>
          <p><span class="tk call">tool_call</span><code>${esc(t.call)}</code></p>
          <p><span class="tk ans">answer</span><b class="big">${esc(t.answer)}</b></p>
          <p><span class="tk">citation</span><code class="sha">sha256:${esc(t.cite)}</code></p>
        </div>
      </div>
      <p class="eyebrow" style="margin-top:10px;text-transform:none">The hash identifies the exact API response the answer came from, so the run can be replayed and checked.</p>
      ${foot()}</section>`;
  }

  /* ---- findings ---- */
  html += `<section class="frame" aria-label="Findings">${head("Findings")}
    <p class="eyebrow">Analysis / What the data says</p>
    <h2 class="title wide">Findings</h2>
    <ol class="findings">${p.findings.map((f) => `<li>${f}</li>`).join("")}</ol>
    ${p.table && (p.verdicts || p.table.head.length > 4) ? `<div style="margin-top:22px">${tableHtml(p.table)}</div>` : ""}
    ${foot()}</section>`;

  /* ---- dashboard ---- */
  const pbi = p.dashboard ? { type: "pbi", src: `assets/img/${dir}/${p.dashboard[0]}`, title: p.dashboard[1] } : null;
  const live = D.filter((d) => d.project === p.slug && d.type === "html");
  if (pbi) {
    html += `<section class="frame" aria-label="Dashboard">${head("Dashboard")}
      <p class="eyebrow">${esc(pbi.title)}</p>
      <h2 class="title wide">The dashboard</h2>
      <figure class="figure"><div class="img-wrap" data-zoom="${esc(pbi.src)}" data-title="${esc(pbi.title)}" role="button" tabindex="0" aria-label="Enlarge dashboard"><img src="${esc(pbi.src)}" alt="${esc(pbi.title)}"></div>
      <figcaption><span class="k">Power BI</span>Every measure on this page was checked against the project's SQL layer before publishing.</figcaption></figure>
      ${foot()}</section>`;
  }
  if (live.length) {
    html += `<section class="frame" aria-label="Live dashboards">${head("Live_dashboards")}
      <p class="eyebrow">${live.length} interactive dashboards</p>
      <h2 class="title wide">Explore the dashboards</h2>
      <div class="dash-filter" id="live-pick" role="group" aria-label="Choose dashboard">
        ${live.map((d, k) => `<button type="button" aria-pressed="${k === 0}" data-k="${k}">${esc(d.title)}</button>`).join("")}
      </div>
      <div class="embed-frame"><div class="bar"><span id="live-title">${esc(live[0].title)}</span><a class="link-arrow" id="live-open" href="${esc(live[0].src)}" target="_blank" rel="noopener">Open full page</a></div>
      <iframe id="live-frame" src="${esc(live[0].src)}" title="${esc(live[0].title)}" loading="lazy"></iframe></div>
      ${foot()}</section>`;
  }

  /* ---- figures ---- */
  if (p.figures && p.figures.length) {
    html += `<section class="frame" aria-label="Analysis figures">${head("Analysis")}
      <p class="eyebrow">Fig. ${String(1).padStart(2, "0")} → ${String(p.figures.length).padStart(2, "0")}</p>
      <h2 class="title wide">Analysis</h2>
      <div class="grid g2">${p.figures.map((f, k) => {
        const src = `assets/img/${dir}/${f[0]}`;
        return `<figure class="figure"><div class="img-wrap" data-zoom="${esc(src)}" data-title="${esc(f[1])}" role="button" tabindex="0" aria-label="Enlarge: ${esc(f[1])}"><img src="${esc(src)}" alt="${esc(f[1])}: ${esc(f[2])}" loading="lazy"></div>
          <figcaption><span class="k">Fig. ${String(k + 1).padStart(2, "0")} — ${esc(f[1])}</span>${esc(f[2])}</figcaption></figure>`;
      }).join("")}</div>${foot()}</section>`;
  }

  /* ---- limits + pager ---- */
  html += `<section class="frame" aria-label="Limits">${head("Limits")}
    <div class="split" style="align-items:start">
      <div><p class="eyebrow">Read before quoting</p><h2 class="title">What this does not show</h2>
        <p class="lede">Every project states which data is real and which is simulated, and reports results that didn't work.</p>
        <div class="cs-links" style="margin-top:14px">${links}</div></div>
      <div class="callout"><div class="lab">Limitations</div><ul>${p.limits.map((l) => `<li>${esc(l)}</li>`).join("")}</ul></div>
    </div>
    <div class="pager" style="margin-top:36px">
      <a href="project.html?p=${esc(prev.slug)}">← ${esc(prev.title)}</a>
      <a href="./#work">All projects</a>
      <a href="project.html?p=${esc(next.slug)}">${esc(next.title)} →</a>
    </div>
    ${foot()}</section>`;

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
      document.getElementById("live-frame").src = d.src;
      document.getElementById("live-frame").title = d.title;
      document.getElementById("live-title").textContent = d.title;
      document.getElementById("live-open").href = d.src;
    });
  }

  function tableHtml(t) {
    return `<div class="table-wrap"><table class="t"><thead><tr>${t.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
      <tbody>${t.rows.map((r) => `<tr>${r.map((c, k) => `<td class="${k ? "n" : ""}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      ${t.note ? `<p class="eyebrow" style="margin-top:8px;text-transform:none">${esc(t.note)}</p>` : ""}`;
  }
})();
