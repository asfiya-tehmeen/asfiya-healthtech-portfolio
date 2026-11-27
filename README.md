# Asfiya Tehmeen · Portfolio

Healthcare data and AI portfolio: medical insurance, pharma commercial, medtech safety and clinical-trial AI. Plain HTML, CSS and JavaScript, so there is no build step.

## Pages

| Page | What it is |
|---|---|
| `index.html` | Home, laid out as numbered "frames" (cover, about, problems, experience, impact, work, dashboards, healthcare journey, notes, toolkit, contact) |
| `project.html?p=<slug>` | Case study for each project: problem, architecture, results, findings, dashboard, analysis figures, limits |
| `dashboards.html` | All 16 dashboards: Power BI screenshots and live, interactive PharmaDash HTML dashboards |
| `notes.html` | "My notes": reads the Obsidian vaults directly from GitHub |

## Edit content

- **Projects, numbers, dashboards, links:** `assets/js/data.js`. Every page reads from this one file.
  - Each project has a `track` (`ai` or `analytics`), a `status` (`running`, `early` or `shipped`) with an optional `statusNote`, and a `question` / `answer` pair shown in the comment threads on the homepage. When a running evaluation finishes, update its numbers and set `status: "shipped"`.
  - **Build log (Lab notebook):** add a line to the top of `window.BUILDLOG` at the end of `data.js`, e.g. `{ d: "2026-11-30", p: "pv-intake-agent", tag: "eval", t: "What happened, with the real number." }`. Tags: `fix`, `run`, `eval`, `data`, `build`, `ship`. The homepage counters update automatically.
  - Optional case-study artifacts: `verifierDemo` (claims the verifier rejected) and `trace` (one agent tool call with its citation).
  - The GitHub buttons use each project's `repo` URL.
- **Case-study write-ups:** `assets/js/casestudies.js`, one entry per project slug, rendered in this order: 01 Executive summary · 02 Context & problem (with baseline metrics) · 03 Constraints & requirements · 04 Solution architecture (diagram built from the project's `flow`) · 05 Trade-offs & decisions · 06 Implementation & delivery · 07 Measurable impact (baseline → result table, plus dashboards, figures and artifacts) · 08 Lessons learned (what worked, what I'd change, roadmap).
- **Homepage text (about, experience, toolkit):** `index.html`.
- **Images:** `assets/img/<project>/`. **PharmaDash dashboards:** `dashboards/pharmadash/`.
- **Design tokens (colours, fonts):** top of `assets/css/style.css`.

## Connect the notes vaults

The notes page reads public GitHub repositories at page load, so a new note pushed to the vault appears on the site without redeploying.

1. Push each Obsidian vault to its own **public** GitHub repository.
2. Open `assets/js/notes.js` and set `owner` and `repo` for each entry in `NOTES_CONFIG.vaults`. Use `root` if the vault sits in a sub-folder.
3. Folders matching `NOTES_CONFIG.exclude` (by default interview prep, target companies, portfolio planning, hidden folders and Obsidian's `Welcome.md`) are hidden from the site. They are still public in the repository, so remove anything private from the repo itself.

Supported Obsidian syntax: `[[wikilinks]]` and `[[note|alias]]`, `![[image.png]]` embeds, callouts (`> [!note]`), `#tags`, front matter (hidden), and `%% comments %%` (hidden). Anonymous GitHub API calls are limited to 60 per hour per visitor; the site makes one or two per vault and caches the index for the session.

## After changing CSS or JavaScript

Every page loads its scripts and stylesheet with a version tag, e.g. `assets/js/main.js?v=20261127a`. When you change any file in `assets/`, bump that tag in all five HTML files (`index`, `project`, `dashboards`, `notes`, `404`) so returning visitors get the new files. `vercel.json` also tells browsers to re-check `assets/` on every visit.

## Run locally

```bash
python -m http.server 8000      # then open http://localhost:8000
```

Open it through a local server rather than double-clicking the file, so the notes and embedded dashboards load.

## Deploy on Vercel

1. Push this folder to a GitHub repository (it can be the repository root).
2. On vercel.com: **Add New → Project → Import** the repository. Framework preset: **Other**. Leave the build command empty and set the output directory to the repo root (or to `portfolio/` if this folder sits inside a larger repo).
3. Deploy. `vercel.json` enables clean URLs (`/dashboards`, `/notes`, `/project?p=denialguard`).

## Data honesty

Every number on the site comes from the projects' own run outputs (`reports/` in each repository). Projects on simulated data are labelled **Simulated**, and their pages say so before showing results.
