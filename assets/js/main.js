/* Shared behaviour: nav, links, lightbox, project cards, dashboard gallery. */
(function () {
  const S = window.SITE || {};
  const P = window.PROJECTS || [];
  const D = window.DASHBOARDS || [];
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  window.esc = esc;

  /* ---- mobile nav ---- */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", (e) => {
      if (e.target.tagName === "A") { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
    });
  }

  /* ---- data-href links (single source of truth in data.js) ---- */
  document.querySelectorAll("[data-href]").forEach((a) => {
    const k = a.getAttribute("data-href");
    if (k === "email") { a.href = "mailto:" + S.email; if (!a.textContent.trim()) a.textContent = S.email; }
    else if (S[k]) a.href = S[k];
  });

  /* ---- lightbox ---- */
  const lb = document.getElementById("lightbox");
  let lastFocus = null;
  function openLightbox(item) {
    if (!lb) return;
    lastFocus = document.activeElement;
    const isHtml = item.type === "html";
    const body = isHtml
      ? `<iframe src="${esc(item.src)}" title="${esc(item.title)}" loading="lazy"></iframe>`
      : `<img src="${esc(item.src)}" alt="${esc(item.title)}">`;
    lb.innerHTML = `
      <div class="lb-bar"><span>${esc(item.title)}</span>
        <span style="display:flex;gap:8px">${isHtml ? `<a href="${esc(item.src)}" target="_blank" rel="noopener">Open full page</a>` : `<a href="${esc(item.src)}" target="_blank" rel="noopener">Full size</a>`}
        <button type="button" data-close>Close ✕</button></span></div>
      <div class="lb-body">${body}</div>`;
    lb.classList.add("open");
    document.body.style.overflow = "hidden";
    lb.querySelector("[data-close]").focus();
  }
  function closeLightbox() {
    if (!lb || !lb.classList.contains("open")) return;
    lb.classList.remove("open"); lb.innerHTML = ""; document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  if (lb) {
    lb.addEventListener("click", (e) => { if (e.target === lb || e.target.hasAttribute("data-close") || e.target.classList.contains("lb-body")) closeLightbox(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });
  }
  window.openLightbox = openLightbox;

  /* ---- helpers ---- */
  const chip = (d) => d === "real" ? '<span class="data-chip real">Real data</span>'
    : d === "sim" ? '<span class="data-chip sim">Simulated</span>' : '<span class="data-chip ai">AI system</span>';
  window.dataChip = chip;
  const thumbFor = (p) => {
    const dash = D.find((d) => d.project === p.slug && d.type === "pbi");
    if (dash) return dash.src;
    if (p.figures && p.figures.length) return `assets/img/${imgDir(p.slug)}/${p.figures[0][0]}`;
    return null;
  };
  function imgDir(slug) {
    return ({ "denialguard": "denialguard", "insurer-benchmark": "insurers", "devicewatch": "devicewatch", "fair-targets": "fairtargets", "sfda-drug-prices": "sfda" })[slug] || slug;
  }
  window.imgDir = imgDir;

  /* ---- project grid (index) ---- */
  const grid = document.getElementById("project-grid");
  if (grid) {
    grid.innerHTML = P.map((p) => {
      const t = thumbFor(p);
      const visual = t
        ? `<div class="thumb"><img src="${esc(t)}" alt="" loading="lazy"></div>`
        : `<div class="flow-mini" aria-hidden="true">${p.flow.slice(0, 3).map((f) => `<div>${esc(f[0])}</div>`).join("")}</div>`;
      return `<a class="proj-card" href="project.html?p=${esc(p.slug)}">
        <div class="row"><span class="c-${esc(p.color)}">${esc(p.code)}</span>${chip(p.data)}</div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.subtitle)}</p>
        ${visual}
        <div class="stat"><b>${esc(p.headline.v)}</b><span>${esc(p.headline.d)}</span></div>
        <span class="link-arrow go">Case study</span>
      </a>`;
    }).join("");
  }

  /* ---- dashboard cards ---- */
  function dashCard(d, i) {
    const p = P.find((x) => x.slug === d.project);
    const shot = d.type === "html"
      ? `<iframe src="${esc(d.src)}" title="" tabindex="-1" aria-hidden="true" loading="lazy" scrolling="no"></iframe>`
      : `<img src="${esc(d.src)}" alt="${esc(d.title)} dashboard" loading="lazy">`;
    return `<article class="dash" data-group="${esc(d.group)}">
      <div class="shot">${shot}</div>
      <div class="meta">
        <div class="row"><span>${d.type === "html" ? "Interactive · HTML" : "Power BI"}</span><span>${esc(d.group)}</span></div>
        <h4>${esc(d.title)}</h4>
        <p>${esc(d.desc)}</p>
        <div class="acts">
          <button class="link-arrow" type="button" data-open="${i}">${d.type === "html" ? "Open live" : "View"}</button>
          ${p ? `<a class="link-arrow" href="project.html?p=${esc(p.slug)}">Case study</a>` : ""}
        </div>
      </div>
    </article>`;
  }
  function bindOpen(root) {
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-open]");
      if (b) openLightbox(D[Number(b.getAttribute("data-open"))]);
    });
  }

  const preview = document.getElementById("dash-preview");
  if (preview) {
    const pick = [0, 1, 2, 3, 12, 9].filter((i) => D[i]);
    preview.innerHTML = pick.map((i) => dashCard(D[i], i)).join("");
    bindOpen(preview);
  }

  const all = document.getElementById("dash-all");
  if (all) {
    const groups = ["All", ...Array.from(new Set(D.map((d) => d.group)))];
    const bar = document.getElementById("dash-filter");
    let current = "All";
    try { const saved = localStorage.getItem("dash-filter"); if (saved && groups.includes(saved)) current = saved; } catch (e) {}
    function render() {
      bar.innerHTML = groups.map((g) => `<button type="button" aria-pressed="${g === current}" data-g="${esc(g)}">${esc(g)} (${g === "All" ? D.length : D.filter((d) => d.group === g).length})</button>`).join("");
      all.innerHTML = D.map((d, i) => (current === "All" || d.group === current) ? dashCard(d, i) : "").join("");
    }
    bar.addEventListener("click", (e) => {
      const b = e.target.closest("[data-g]"); if (!b) return;
      current = b.getAttribute("data-g");
      try { localStorage.setItem("dash-filter", current); } catch (e2) {}
      render();
    });
    bindOpen(all);
    render();
  }

  /* ---- journey (index) ---- */
  const journey = document.getElementById("journey");
  if (journey) {
    const A = window.ARCHIVE || [];
    const proj = (slug, k) => { const p = P.find((x) => x.slug === slug); return p ? `<a class="item" href="project.html?p=${p.slug}"><span class="k">${esc(k)}</span>${esc(p.title)}</a>` : ""; };
    const arch = (st) => A.filter((a) => a.stage === st).map((a) => `<a class="item" href="${esc(a.u)}" target="_blank" rel="noopener"><span class="k">${esc(a.k)}</span>${esc(a.t)} ↗</a>`).join("");
    const stages = [
      ["navy", "Stage_01", "Research", arch(1)],
      ["brick", "Stage_02", "Clinical", proj("clinical-trial-matching", "Clinical AI") + arch(2)],
      ["mustard", "Stage_03", "Regulatory & Safety", proj("devicewatch", "Post-market surveillance") + proj("sfda-drug-prices", "Pricing & market access") + arch(3)],
      ["sage", "Stage_04", "Payers & Commercial", proj("denialguard", "Claims & RCM") + proj("insurer-benchmark", "Payer finance") + proj("fair-targets", "Sales force effectiveness") + proj("pharmadash", "Pharma intelligence")]
    ];
    journey.innerHTML = stages.map(([c, k, h, items]) => `<div class="stage-col"><div class="bar"><i style="background:var(--${c})"></i></div><p class="eyebrow">${k}</p><h3>${esc(h)}</h3>${items}</div>`).join("");
  }
})();
