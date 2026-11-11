/* ==========================================================================
   MY NOTES — reads Obsidian vaults straight from public GitHub repositories.
   Edit NOTES_CONFIG to point at your vault repos. Nothing else needs changing.
   Push a note to the vault repo and it appears here on the next page load.
   ========================================================================== */
const NOTES_CONFIG = {
  vaults: [
    // owner/repo of each public vault on GitHub. branch "" = the repo's default branch.
    // root = sub-folder inside the repo that holds the vault ("" = repo root).
    { id: "healthcare", label: "Healthcare & Pharma", owner: "asfiya-tehmeen", repo: "healthcare-industry-notes-obsidian-vault", branch: "", root: "" },
    { id: "insurance", label: "Medical Insurance", owner: "asfiya-tehmeen", repo: "medical-insurance-industry-notes-obsidian-vault", branch: "", root: "" }
  ],
  // Paths matching any of these are hidden from the site (they stay in the repo).
  exclude: [/(^|\/)\./, /(^|\/)Welcome\.md$/i, /Interview-Prep/i, /Target-Companies/i, /Portfolio-Projects/i, /(^|\/)templates?\//i]
};

(function () {
  const esc = window.esc;
  const $ = (id) => document.getElementById(id);
  const vaultBar = $("vaults"), treeNav = $("tree-nav"), noteEl = $("note"), search = $("tree-search"), countEl = $("tree-count");
  const cache = {};               // vault id -> { files, branch }
  let current = null;             // { vault, files, branch }
  let activePath = null;

  const pretty = (s) => s.replace(/\.md$/i, "").replace(/^\d+[\s._-]+/, "").replace(/[-_]+/g, " ").trim();
  const ghTree = (v) => `https://github.com/${v.owner}/${v.repo}`;

  function store(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function load(k) { try { return JSON.parse(sessionStorage.getItem(k) || "null"); } catch (e) { return null; } }

  async function getJSON(url) {
    const r = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
    if (!r.ok) throw new Error(r.status === 403 ? "rate" : String(r.status));
    return r.json();
  }

  async function loadVault(v) {
    if (cache[v.id]) return cache[v.id];
    const ck = `vault:${v.owner}/${v.repo}`;
    const saved = load(ck);
    if (saved) return (cache[v.id] = saved);
    let branch = v.branch;
    if (!branch) branch = (await getJSON(`https://api.github.com/repos/${v.owner}/${v.repo}`)).default_branch;
    const tree = await getJSON(`https://api.github.com/repos/${v.owner}/${v.repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`);
    const prefix = v.root ? v.root.replace(/\/?$/, "/") : "";
    const all = tree.tree.filter((t) => t.type === "blob");
    const files = all
      .filter((t) => /\.md$/i.test(t.path) && t.path.startsWith(prefix))
      .map((t) => t.path)
      .filter((p) => !NOTES_CONFIG.exclude.some((rx) => rx.test(p)))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    const assets = all.filter((t) => /\.(png|jpe?g|gif|svg|webp)$/i.test(t.path)).map((t) => t.path);
    const data = { files, assets, branch, prefix };
    store(ck, data);
    return (cache[v.id] = data);
  }

  function buildTree(files, prefix, filter) {
    const f = (filter || "").toLowerCase();
    const shown = files.filter((p) => !f || p.toLowerCase().includes(f));
    countEl.textContent = `${shown.length} notes`;
    const groups = {};
    shown.forEach((p) => {
      const rel = p.slice(prefix.length);
      const parts = rel.split("/");
      const g = parts.length > 1 ? parts[0] : "";
      (groups[g] = groups[g] || []).push({ p, rel, name: parts[parts.length - 1], sub: parts.slice(1, -1).join(" / ") });
    });
    const keys = Object.keys(groups).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    if (!keys.length) { treeNav.innerHTML = '<p class="notes-empty" style="padding:8px">No notes match.</p>'; return; }
    treeNav.innerHTML = keys.map((g) => {
      const links = groups[g].map((n) => `<a href="#/${encodeURI(n.p)}" data-path="${esc(n.p)}"${n.p === activePath ? ' aria-current="true"' : ""}>${n.sub ? `<span class="mono" style="font-size:11px;color:var(--muted)">${esc(n.sub)} / </span>` : ""}${esc(pretty(n.name))}</a>`).join("");
      if (!g) return links;
      const open = f || (activePath && activePath.startsWith(prefix + g + "/"));
      return `<details${open ? " open" : ""}><summary>${esc(pretty(g))}</summary>${links}</details>`;
    }).join("");
  }

  /* resolve an Obsidian [[link]] to a path in the vault */
  function resolve(target) {
    const t = target.split("#")[0].trim().toLowerCase();
    if (!t) return null;
    const files = current.files;
    return files.find((p) => p.toLowerCase() === (t.endsWith(".md") ? t : t + ".md"))
      || files.find((p) => p.toLowerCase().endsWith("/" + (t.endsWith(".md") ? t : t + ".md")))
      || files.find((p) => pretty(p.split("/").pop()).toLowerCase() === pretty(t).toLowerCase())
      || null;
  }
  function assetUrl(name) {
    const n = name.trim().toLowerCase();
    const a = (current.assets || []).find((p) => p.toLowerCase() === n || p.toLowerCase().endsWith("/" + n));
    if (!a) return null;
    const v = current.vault;
    return `https://raw.githubusercontent.com/${v.owner}/${v.repo}/${current.branch}/${a.split("/").map(encodeURIComponent).join("/")}`;
  }

  function preprocess(md) {
    md = md.replace(/^---\n[\s\S]*?\n---\n/, "");                                  // front matter
    md = md.replace(/%%[\s\S]*?%%/g, "");                                            // obsidian comments
    md = md.replace(/!\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g, (m, f) => {                   // embeds
      const u = assetUrl(f);
      if (u) return `![${f}](${u})`;
      const p = resolve(f);
      return p ? `[↪ ${pretty(f)}](#/${encodeURI(p)})` : "";
    });
    md = md.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, target, alias) => {   // wikilinks
      const p = resolve(target);
      const label = alias || target.split("#")[0];
      return p ? `<a class="wikilink" href="#/${encodeURI(p)}">${esc(label)}</a>` : `<a class="wikilink missing">${esc(label)}</a>`;
    });
    return md;
  }
  function postprocess(container) {
    container.querySelectorAll("blockquote").forEach((bq) => {                       // callouts
      const first = bq.querySelector("p");
      if (!first) return;
      const m = first.innerHTML.match(/^\[!(\w+)\][+-]?\s*(.*)/);
      if (!m) return;
      bq.classList.add("callout-box");
      first.innerHTML = first.innerHTML.replace(/^\[!(\w+)\][+-]?\s*([^<\n]*)/, (x, type, title) => `<div class="callout-title">${esc(title || type)}</div>`);
    });
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);       // #tags
    const nodes = [];
    while (walker.nextNode()) { const n = walker.currentNode; if (/(^|\s)#[A-Za-z][\w/-]+/.test(n.nodeValue) && !n.parentElement.closest("code,pre,a")) nodes.push(n); }
    nodes.forEach((n) => {
      const span = document.createElement("span");
      span.innerHTML = esc(n.nodeValue).replace(/(^|\s)(#[A-Za-z][\w/-]+)/g, '$1<span class="tag">$2</span>');
      n.replaceWith(span);
    });
    container.querySelectorAll('a[href^="http"]').forEach((a) => { a.target = "_blank"; a.rel = "noopener"; });
  }

  async function showNote(path) {
    activePath = path;
    treeNav.querySelectorAll("a[data-path]").forEach((a) => a.toggleAttribute("aria-current", a.getAttribute("data-path") === path));
    const v = current.vault;
    noteEl.innerHTML = `<p class="notes-empty">Loading…</p>`;
    try {
      const url = `https://raw.githubusercontent.com/${v.owner}/${v.repo}/${current.branch}/${path.split("/").map(encodeURIComponent).join("/")}`;
      const r = await fetch(url);
      if (!r.ok) throw new Error(r.status);
      const md = (await r.text()).replace(/\r\n?/g, "\n");
      const htmlRaw = window.marked.parse(preprocess(md), { gfm: true, breaks: false });
      const clean = window.DOMPurify.sanitize(htmlRaw, { ADD_ATTR: ["target"] });
      const crumbs = path.slice(current.prefix.length).split("/").map(pretty).join(" / ");
      noteEl.innerHTML = `<div class="crumb">${esc(v.label)} / ${esc(crumbs)}</div>
        <article class="prose">${/^\s*#\s/.test(md.replace(/^---\n[\s\S]*?\n---\n/, "")) ? "" : `<h1>${esc(pretty(path.split("/").pop()))}</h1>`}${clean}</article>
        <p style="margin-top:28px"><a class="link-arrow" href="https://github.com/${esc(v.owner)}/${esc(v.repo)}/blob/${esc(current.branch)}/${esc(path.split("/").map(encodeURIComponent).join("/"))}" target="_blank" rel="noopener">View on GitHub</a></p>`;
      postprocess(noteEl.querySelector(".prose"));
      document.title = `${pretty(path.split("/").pop())} · My notes · Asfiya Tehmeen`;
      if (window.innerWidth < 900) noteEl.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e) {
      noteEl.innerHTML = `<p class="notes-empty">Couldn't load this note. <a href="${ghTree(v)}" target="_blank" rel="noopener">Open the vault on GitHub</a>.</p>`;
    }
  }

  function homeOf(files, prefix) {
    const rx = [/(^|\/)README\.md$/i, /home\.md$/i, /start[- ]?here/i, /index\.md$/i];
    for (const r of rx) { const hit = files.find((p) => r.test(p.slice(prefix.length))); if (hit) return hit; }
    return files[0];
  }

  async function selectVault(id, notePath) {
    const v = NOTES_CONFIG.vaults.find((x) => x.id === id) || NOTES_CONFIG.vaults[0];
    vaultBar.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === v.id)));
    $("vault-link").href = ghTree(v);
    treeNav.innerHTML = `<p class="notes-empty" style="padding:8px">Loading vault…</p>`;
    noteEl.innerHTML = "";
    try {
      const data = await loadVault(v);
      current = { vault: v, ...data };
      if (!data.files.length) throw new Error("empty");
      buildTree(data.files, data.prefix, search.value);
      const target = notePath && data.files.includes(notePath) ? notePath : homeOf(data.files, data.prefix);
      if (location.hash !== `#/${encodeURI(target)}`) history.replaceState(null, "", `#/${encodeURI(target)}`);
      showNote(target);
      try { localStorage.setItem("notes-vault", v.id); } catch (e) {}
    } catch (e) {
      current = null;
      countEl.textContent = "";
      treeNav.innerHTML = "";
      const why = e.message === "rate" ? "GitHub's hourly limit for anonymous requests was reached. Try again in a few minutes."
        : "This vault isn't connected yet, or the repository is private.";
      noteEl.innerHTML = `<div class="crumb">${esc(v.label)}</div><h2 style="font-size:28px;margin-bottom:10px">Notes are syncing.</h2>
        <p class="notes-empty" style="font-size:14px">${esc(why)}</p>
        <p><a class="link-arrow" href="${ghTree(v)}" target="_blank" rel="noopener">Open on GitHub</a></p>`;
    }
  }

  /* ---- init ---- */
  vaultBar.innerHTML = NOTES_CONFIG.vaults.map((v) => `<button type="button" data-id="${esc(v.id)}" aria-pressed="false">${esc(v.label)}</button>`).join("");
  vaultBar.addEventListener("click", (e) => { const b = e.target.closest("button[data-id]"); if (b) { search.value = ""; selectVault(b.dataset.id); } });
  search.addEventListener("input", () => { if (current) buildTree(current.files, current.prefix, search.value); });

  window.addEventListener("hashchange", () => {
    const p = decodeURI(location.hash.replace(/^#\//, ""));
    if (current && current.files.includes(p) && p !== activePath) { showNote(p); buildTree(current.files, current.prefix, search.value); }
  });

  const initialPath = decodeURI(location.hash.replace(/^#\//, ""));
  let initialVault = null;
  try { initialVault = localStorage.getItem("notes-vault"); } catch (e) {}
  // a deep link wins: pick the vault whose files contain it once loaded
  selectVault(initialVault || NOTES_CONFIG.vaults[0].id, initialPath || null);
})();
