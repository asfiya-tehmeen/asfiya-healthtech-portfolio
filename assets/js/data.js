/* ==========================================================================
   SITE CONTENT — edit this file to change projects, numbers and dashboards.
   Every number below comes from the project's own run outputs (reports/ in
   each repository). Keep it that way: do not add a number you have not run.
   ========================================================================== */

window.SITE = {
  name: "Asfiya Tehmeen",
  role: "Healthcare Data & AI Analyst",
  base: "Dubai, UAE",
  email: "asfiyatehmeen@gmail.com",
  linkedin: "https://www.linkedin.com/in/asfiya-tehmeen/",
  github: "https://github.com/asfiya-tehmeen",
  newsletter: "https://www.linkedin.com/newsletters/pharmadash-7459285177010364416",
  year: 2026,
  version: "03"
};

/* data: "real" = real public data, "sim" = simulated (calibrated), "ai" = AI system */
window.PROJECTS = [
  {
    slug: "denialguard",
    code: "PROJECT_001",
    color: "brick",
    title: "DenialGuard",
    subtitle: "Claims Denial Analytics for UAE Medical Insurance",
    domain: "Medical insurance / RCM / Analytics",
    data: "sim",
    dataNote: "Simulated claims in the published DHA eClaimLink format, with real CMS ICD-10-CM, NCCI and MUE edit files.",
    tagline: "Where does a hospital's revenue leak, and what does a model really add on top of a rule-based claim scrubber?",
    problem: "Every hospital already runs a claim scrubber. A revenue-cycle director needs to know where denied money goes, which claims coders should review today, and when a payer quietly changes its rules.",
    stack: ["Python", "DuckDB SQL", "LightGBM", "scikit-learn", "SHAP", "CUSUM", "pytest", "Power BI (DAX)"],
    repo: "https://github.com/asfiya-tehmeen/claims-denial-analysis",
    report: "https://github.com/asfiya-tehmeen/claims-denial-analysis/blob/main/reports/REPORT.md",
    headline: { v: "≈5%", d: "what ML adds over a good rule set, in AED per coder hour" },
    results: [
      { v: "AED 4.14M", d: "lost after resubmission (10.1% of AED 41.1M billed)", c: "navy" },
      { v: "+AED 19", d: "per coder hour from ML vs rules (95% CI +11 to +28)", c: "brick" },
      { v: "10 wks", d: "to catch a payer's authorisation-rule change, at 0.35 false alarms a month", c: "sage" },
      { v: "274 / 274", d: "Power BI values matching the SQL layer", c: "slate" }
    ],
    flow: [
      ["Claims simulator", "55,309 claims · 135,706 lines · eClaimLink fields"],
      ["Validation", "16 checks found every planted export problem"],
      ["Rule scrubber", "13 rules on real CMS NCCI / MUE edits"],
      ["SQL KPI layer", "DuckDB star schema: clean claim rate, first-pass yield, A/R days"],
      ["LightGBM + worklist", "time-based holdout · daily review list under fixed capacity"],
      ["Change detection", "binomial CUSUM on weekly authorisation denials"],
      ["Power BI", "RCM overview + payer scorecard · 25 DAX measures"]
    ],
    findings: [
      "<b>Revenue leakage:</b> 13.1% of net billed was denied initially and 10.1% (AED 4.14M of AED 41.1M) was still lost after resubmission. 86% of initially denied AED sat in avoidable categories.",
      "<b>Rules vs ML:</b> AUC rose from 0.846 (scrubber) to 0.902 (LightGBM) against a best achievable 0.916, yet AED recovered per coder hour moved only from AED 375 to AED 393. A good rule set already captures most of the money.",
      "<b>Payer behaviour:</b> the planted authorisation change was caught 10 weeks after it took effect (3 weeks after the first denied remittance arrived). A naive \"rate doubled\" rule raised 2.1 false alarms a month instead of 0.35.",
      "<b>Payment timeliness:</b> one payer settled only 37% of claims within the 45 days set by Dubai's PD-05-2025 directive (median 55 days).",
      "<b>Answer key:</b> 5 of 6 planted effects were recovered. The miss (a poorly documenting doctor masked by a facility effect) is explained in the memo, not tuned away."
    ],
    table: {
      head: ["Model (holdout months 19–24)", "AUC", "AUC-PR", "AED per coder hour"],
      rows: [
        ["Rule scrubber", "0.846", "0.496", "375 (CI 311–447)"],
        ["LightGBM", "0.902", "0.794", "393 (CI 330–465)"],
        ["Best achievable (true probabilities)", "0.916", "0.818", "—"]
      ]
    },
    figures: [
      ["aed-per-hour.png", "Rules vs ML", "AED recovered per coder hour at different review capacities."],
      ["change-detection.png", "Payer change detection", "Weekly authorisation denials with CUSUM alerts around the planted rule change."],
      ["shap.png", "Denial drivers", "SHAP summary of the LightGBM denial-risk model."],
      ["calibration.png", "Calibration", "Predicted vs observed denial rates by model."]
    ],
    limits: [
      "Claims are simulated (no public Gulf claim-level data exists) and every payer is fictional. Results show how well the method works, not real UAE denial rates.",
      "NCCI / MUE are US edits, used as a realistic stand-in for UAE payers' private edit sets.",
      "AED figures scale with the review assumptions (capacity, minutes per line, fix rates)."
    ]
  },
  {
    slug: "insurer-benchmark",
    code: "PROJECT_002",
    color: "navy",
    title: "KSA Health Insurer Benchmark",
    subtitle: "Medical-segment loss ratios from 30 financial filings",
    domain: "Medical insurance / Payer finance",
    data: "real",
    dataNote: "Real data: interim and annual filings of 7 Tadawul-listed insurers (2023–2025), cross-checked against Milliman KSA industry data.",
    tagline: "Whole-company ratios hide the health business. Pulling the medical segment out of each filing changes who looks good.",
    problem: "Only Bupa Arabia is a medical-only insurer. The other six also sell motor and property cover, so their headline loss ratios are not a health-insurance benchmark.",
    stack: ["Python", "pdfplumber", "RapidOCR", "DuckDB SQL", "pandas", "pytest", "Power BI (DAX)"],
    repo: "https://github.com/asfiya-tehmeen/ksa-insurer-benchmark",
    report: "https://github.com/asfiya-tehmeen/ksa-insurer-benchmark/blob/main/reports/REPORT.md",
    headline: { v: "58% → 119%", d: "Walaa's whole-company vs medical loss ratio" },
    results: [
      { v: "30", d: "filings extracted (OCR for scanned statements)", c: "navy" },
      { v: "0 / 52", d: "errors in a random audit of extracted values", c: "sage" },
      { v: "92–119%", d: "medical loss ratios vs 58–98% whole-company", c: "brick" },
      { v: "57", d: "periods where segment totals reconcile to the consolidated statements", c: "slate" }
    ],
    flow: [
      ["30 PDF filings", "Saudi Exchange + investor-relations pages"],
      ["Extraction", "pdfplumber text layer · RapidOCR for scanned pages"],
      ["Segment notes", "medical vs total, insurer × period × segment"],
      ["Reconcile + audit", "subtotals, segments = totals, Milliman cross-check, 10% audit"],
      ["DuckDB SQL views", "medical ratios · market share · period change · peer rank"],
      ["Power BI", "one-page benchmark, DAX matches SQL for all 7 insurers"]
    ],
    findings: [
      "<b>The segment split re-ranks the market.</b> Walaa looks like the best performer on whole-company loss ratio (58%), but its medical book runs at 119%.",
      "<b>Small medical books, weak medical results.</b> The three carriers with the smallest medical share (Walaa 18%, Al Rajhi Takaful 27%, GIG 28%) have the highest medical loss ratios (108–119%) and negative medical margins.",
      "<b>The leaders are close.</b> Tawuniya (91.5%) and Bupa Arabia (92.4%) both run medical service margins of about +7%.",
      "<b>The sample tracks the sector.</b> In FY2024 the six insurers with full-year filings covered 59.5% of sector medical revenue at a 97.0% loss ratio, against Milliman's 96.2% for the sector."
    ],
    table: {
      head: ["Insurer", "Medical share", "Medical loss ratio", "Medical margin", "Whole-company LR"],
      rows: [
        ["Tawuniya", "72%", "91.5%", "+7.7%", "83.5%"],
        ["Bupa Arabia", "100%", "92.4%", "+7.2%", "92.4%"],
        ["Malath", "49%", "97.0%", "+2.7%", "98.4%"],
        ["Medgulf", "80%", "98.5%", "+0.6%", "90.0%"],
        ["GIG (Saudi)", "28%", "108.0%", "−7.4%", "80.9%"],
        ["Al Rajhi Takaful", "27%", "112.8%", "−12.8%", "84.0%"],
        ["Walaa", "18%", "119.4%", "−19.3%", "58.4%"]
      ],
      note: "Pooled 2024Q1–2025Q2, printed quarters, gross of reinsurance. Loss ratio = insurance service expenses / insurance revenue (IFRS 17)."
    },
    dashboard: ["dashboard.jpg", "Power BI · Medical insurer benchmark"],
    figures: [
      ["medical-vs-total.png", "Medical vs whole-company", "Medical-segment loss ratio against the whole-company figure for each insurer."],
      ["quarterly-trend.png", "Quarterly trend", "Medical loss ratio by quarter and insurer."]
    ],
    limits: [
      "Few insurers and periods: intervals use n = 5 quarters and ignore autocorrelation.",
      "The loss ratio includes directly attributable expenses under IFRS 17, so it is not a pure claims ratio. Ratios are gross of reinsurance.",
      "UAE insurers were screened but none publishes a medical-only segment (Dubai Insurance reports \"Life and Medical\" together)."
    ]
  },
  {
    slug: "devicewatch",
    code: "PROJECT_003",
    color: "sage",
    title: "DeviceWatch",
    subtitle: "Would adverse-event signals have flagged device recalls early?",
    domain: "Medtech / Post-market surveillance",
    data: "real",
    dataNote: "Real data: openFDA MAUDE adverse-event reports and FDA device recalls (US), infusion pumps and ventilators / CPAP.",
    tagline: "An honest backtest: replay the data month by month, then ask whether the signals beat random dates.",
    problem: "Most MAUDE analyses quietly use reports that arrived after the event they claim to predict. A safety team needs to know how early a signal really fires, and how many false alarms it costs.",
    stack: ["Python", "DuckDB SQL", "SciPy", "rapidfuzz", "openFDA API", "pytest", "Power BI (DAX)"],
    repo: "https://github.com/asfiya-tehmeen/device-safety-signal-detection",
    report: "https://github.com/asfiya-tehmeen/device-safety-signal-detection/blob/main/reports/REPORT.md",
    headline: { v: "78% vs 75%", d: "recalls flagged in advance vs random dates (p = 0.08)" },
    results: [
      { v: "2.55M", d: "MAUDE reports processed (2015–2026)", c: "navy" },
      { v: "279", d: "FDA recall events used as ground truth", c: "brick" },
      { v: "72%", d: "of active firm-months where the PRR/ROR signal fires", c: "mustard" },
      { v: "25", d: "tests, incl. a no-future-data test that fails on an injected leak", c: "sage" }
    ],
    flow: [
      ["openFDA API", "monthly windows (API paging cap) · device events + recalls"],
      ["DuckDB raw → clean", "dedupe on report number, date checks, recall events"],
      ["Firm harmonisation", "rapidfuzz + manual overrides at parent level"],
      ["As-of signals", "PRR / ROR with 95% CI + Poisson trend, only data received by month M"],
      ["Backtest vs recalls", "hits, lead time, precision, false alarms per month"],
      ["Random-date null test", "200 random dates per recall"],
      ["Power BI", "method comparison dashboard"]
    ],
    findings: [
      "<b>The headline looks good.</b> The sensitive PRR/ROR rule flagged 78.1% of recalls in advance with a median lead of 23 months.",
      "<b>The null test says why not to trust it.</b> Moved to random dates, the same rule \"flags\" 75.3% of recalls (p = 0.08), because it fires in 72% of active firm-months. Timing carries almost no information.",
      "<b>A simple baseline does as well.</b> \"Count above the 12-month mean + 2 SD\" flagged 72.8% of recalls while firing in only 17% of firm-months, with the best precision (0.31 vs 0.26).",
      "<b>Case study:</b> for the June 2021 Philips CPAP recall, the strongest signal (DEGRADED, PRR 54.7) fired about 2 weeks before the recall, not months.",
      "<b>Data artefact found:</b> one manufacturer files 86% of general infusion-pump reports, including an unexplained surge of about 888k reports in 2022."
    ],
    table: {
      head: ["Method", "Recalls flagged early", "Median lead", "Precision", "Random-date rate"],
      rows: [
        ["PRR/ROR + trend, sensitive", "78.1%", "23.1 mo", "0.261", "75.3%"],
        ["PRR/ROR + trend, strict", "72.4%", "23.1 mo", "0.243", "70.0%"],
        ["Baseline: mean + 2 SD", "72.8%", "17.0 mo", "0.309", "71.6%"]
      ]
    },
    dashboard: ["dashboard.png", "Power BI · DeviceWatch"],
    figures: [
      ["null-test.png", "Real vs random dates", "Share of recalls flagged when each recall is moved to 200 random dates; the dot is the real dates."],
      ["monthly-reports.png", "Reporting surges", "Monthly MAUDE reports by product code, including the 2021–22 infusion-pump spike and post-recall CPAP reporting."],
      ["evaluation.png", "Method evaluation", "Recall rate, precision and false alarms by method and threshold."]
    ],
    limits: [
      "MAUDE is voluntary and unverified; FDA states it cannot give incidence rates or show causation.",
      "No sales denominator, so large firms report more simply from market share.",
      "US data only. A flagged device is not shown to be unsafe, and this is not FDA's or SFDA's actual signal process."
    ]
  },
  {
    slug: "fair-targets",
    code: "PROJECT_004",
    color: "mustard",
    title: "Fair Targets",
    subtitle: "Ramadan-aware forecasting and incentive fairness for a GCC pharma affiliate",
    domain: "Pharma commercial / Sales force effectiveness",
    data: "sim",
    dataNote: "Simulated affiliate (fictional \"Nakheel Pharma\") calibrated to public GASTAT, IDF and SFDA data. Results show method performance, not real outcomes.",
    tagline: "A target is fair when every rep has about the same probability of hitting it.",
    problem: "Ramadan moves about 11 days earlier every year, so a model that learns \"March is weak\" is wrong the next year. And \"last year + X%\" targets punish reps after a strong year.",
    stack: ["Python", "DuckDB SQL", "statsforecast", "LightGBM", "hijridate", "Monte Carlo", "pytest", "Power BI (DAX)"],
    repo: "https://github.com/asfiya-tehmeen/pharma-sales-forecast-incentives",
    report: "https://github.com/asfiya-tehmeen/pharma-sales-forecast-incentives/blob/main/reports/REPORT.md",
    headline: { v: "27.0% → 10.4%", d: "forecast error (WAPE), seasonal naive vs Hijri-aware LightGBM" },
    results: [
      { v: "10.4%", d: "WAPE for the Hijri-aware LightGBM (seasonal naive 27.0%)", c: "navy" },
      { v: "10.3%", d: "WAPE in Ramadan months vs 12.1% for a Gregorian-only model", c: "mustard" },
      { v: "5 / 6", d: "planted market effects recovered against a hidden answer key", c: "sage" },
      { v: "22 / 22", d: "Power BI validation checks against the warehouse", c: "slate" }
    ],
    flow: [
      ["Seeded generator", "40 reps · 3 products · 36 months · hidden answer key"],
      ["SQL validation", "29,134 rows: duplicates, restatements, valid returns"],
      ["Warehouse", "fact_sales, fact_targets, Hijri date dimension, KPI views"],
      ["Forecast ladder", "seasonal naive → ETS → LightGBM, rolling-origin backtest"],
      ["Fairness", "each target's percentile in its territory's forecast"],
      ["Incentive simulation", "two target rules × 10,000 Monte Carlo years"],
      ["Power BI", "fairness dashboard + territory drill-through"]
    ],
    findings: [
      "<b>The Hijri calendar matters.</b> The Hijri-aware LightGBM cut WAPE to 10.4% (seasonal naive 27.0%, ETS 12.5%) and to 10.3% in Ramadan/Eid months, against 12.1% for the same model with Gregorian features only.",
      "<b>The ledger rebuilds to the cent.</b> SQL validation quarantined 14 invalid rows, removed 200 duplicates, resolved 117 restatements and kept 4,034 valid negative returns.",
      "<b>Fairness flags: full recall, low precision.</b> All 5 planted unfair territories were flagged in the right direction, but with 22 flags in total (23% precision), because the forecast ranges were overconfident.",
      "<b>The \"obvious\" fix backfires.</b> A pure potential-based split raised payout inequality (Gini 0.37 vs 0.10) and zero-payout reps (25.2% vs 0.3%), so the memo recommends a corrected \"last year + X%\" rule."
    ],
    table: {
      head: ["Model", "WAPE", "Bias", "WAPE Feb–Apr 2025 (Ramadan/Eid)"],
      rows: [
        ["Seasonal naive", "27.0%", "+1.5%", "31.5%"],
        ["ETS", "12.5%", "+1.8%", "15.1%"],
        ["LightGBM, Gregorian only", "11.1%", "+1.3%", "12.1%"],
        ["LightGBM, Hijri-aware", "10.4%", "+2.2%", "10.3%"]
      ],
      note: "Rolling-origin backtest, 3,600 forecasts per model, 1–3 months ahead."
    },
    dashboard: ["dashboard.png", "Power BI · 2025 Targets, Fair or Not?"],
    figures: [
      ["national-sales.png", "National sales", "Monthly sales by product with launch, generic entry and stock-outs."],
      ["wape-by-model.png", "Forecast accuracy", "WAPE by model and product."],
      ["target-percentiles.png", "Target fairness", "Where each territory's target sits in its forecast distribution."],
      ["rule-comparison.png", "Incentive rules", "Payout cost and fairness under two target-setting rules."]
    ],
    limits: [
      "Everything is simulated; planted effects are cleaner than reality and an answer key makes recovery easier than in practice.",
      "Results are for one seed (42).",
      "The 12-month forecast intervals are too narrow, which is what limits fairness-flag precision."
    ]
  },
  {
    slug: "sfda-drug-prices",
    code: "PROJECT_005",
    color: "slate",
    title: "SFDA Drug Price Structure",
    subtitle: "How 8,171 Saudi-registered drugs are priced against their comparators",
    domain: "Pharma market access / Pricing",
    data: "real",
    dataNote: "Real data: the public SFDA Drugs List (Saudi Arabia), scraped 2026-11-09 with throttling. The raw data is not republished.",
    tagline: "Pricing teams compare a product with its comparators. This shows where each product sits.",
    problem: "Which registered drugs are priced out of line with comparable products, and does competition change the gap between unbranded and brand-named products?",
    stack: ["Python", "BeautifulSoup", "pandas", "DuckDB SQL", "SciPy", "statsmodels", "LightGBM", "SHAP", "pytest"],
    repo: "https://github.com/asfiya-tehmeen/sfda-drug-price-analysis",
    report: "https://github.com/asfiya-tehmeen/sfda-drug-price-analysis/blob/main/reports/REPORT.md",
    headline: { v: "0.95", d: "median unbranded vs brand-named price ratio, like for like" },
    results: [
      { v: "8,171", d: "products cleaned from 413 list pages (98.9% of strengths parsed)", c: "navy" },
      { v: "247", d: "like-for-like cells (molecule × form × strength)", c: "slate" },
      { v: "p = 0.996", d: "competition has no detectable effect on the price gap", c: "brick" },
      { v: "216", d: "products priced far from comparators, flagged for review", c: "mustard" }
    ],
    flow: [
      ["Throttled scraper", "460 pages · 1 request / 2.5 s · cached and resumable"],
      ["Parse + clean", "strength parsing, combinations, dosage groups, data-quality table"],
      ["Features", "unbranded flag, competitor counts per molecule"],
      ["Statistics", "bootstrap CIs · Spearman · Kruskal-Wallis with Holm correction"],
      ["Models", "OLS + LightGBM, GroupKFold by molecule, SHAP"],
      ["SQL reproduction", "DuckDB cleaning + aggregates reconciled with pandas row by row"]
    ],
    findings: [
      "<b>About 5% cheaper, like for like.</b> Unbranded products list at a median 0.95 of brand-named products of the same molecule, form and strength (95% bootstrap CI 0.95–1.00).",
      "<b>Competition does not move the gap.</b> Spearman rho 0.00 (p = 0.996); Kruskal-Wallis across competition bands p = 0.24.",
      "<b>The molecule is the price.</b> On molecules the model has never seen, LightGBM reaches RMSE 1.89 on the log scale vs 2.05 for a dosage-group baseline (R² 0.23 vs 0.09).",
      "<b>Gene and cell therapies are their own tier</b> (about 1.5M to 14.4M list price) and are excluded from the statistics.",
      "<b>A hand-check of my own flag</b> showed about two thirds of \"brand-named\" rows are branded generics, so this is not an originator-vs-generic comparison, and the report says so."
    ],
    figures: [
      ["price-by-brandtype.png", "Unbranded vs brand-named", "Price distribution by brand type (log scale)."],
      ["competition.png", "Competition", "Price ratio against the number of competing registrations."],
      ["price-by-form.png", "Dosage form", "Price distribution by dosage form."],
      ["shap.png", "Model drivers", "SHAP importance for the LightGBM price model."]
    ],
    limits: [
      "List prices, not tender or reimbursed prices; one snapshot; no sales volume.",
      "No pack size or strength unit in the list, so a flagged product is a question for review, not proof of overpricing.",
      "Saudi only (the UAE price list is not public)."
    ]
  },
  {
    slug: "clinical-trial-matching",
    code: "PROJECT_006",
    color: "brick",
    title: "Clinical Trial Patient Matching Agent",
    subtitle: "Criterion-by-criterion eligibility reasoning over live ClinicalTrials.gov data",
    domain: "Clinical trials / AI",
    data: "ai",
    dataNote: "Runs on de-identified synthetic patient notes and the live ClinicalTrials.gov v2 API.",
    tagline: "AI for connecting patients with potentially relevant clinical trials.",
    problem: "Trials are delayed by recruitment, while many eligible patients never hear about a trial they qualify for. Manually screening hundreds of eligibility criteria per patient is not feasible, and keyword search misses the reasoning.",
    stack: ["Python", "Llama 3.1 8B", "Llama 3.3 70B", "Groq", "OpenAI SDK", "ClinicalTrials.gov v2 API", "pandas"],
    repo: "https://github.com/asfiya-tehmeen/Clinical-Trial-Patient-Matching-Agent",
    headline: { v: "4 verdicts", d: "per criterion: PASS · FAIL · UNCERTAIN · MISSING_DATA" },
    results: [
      { v: "6", d: "pipeline stages, from free-text note to ranked trials", c: "navy" },
      { v: "4", d: "verdict types per criterion, with confidence and reasoning", c: "brick" },
      { v: "2", d: "LLMs: a small model for extraction, a large one for reasoning", c: "sage" },
      { v: "0", d: "LLM calls on trials removed by the age / sex / status pre-filter", c: "slate" }
    ],
    flow: [
      ["Patient note", "de-identified free-text EHR summary"],
      ["Profile extraction", "Llama 3.1 8B → structured JSON (Dx, biomarkers, labs, meds)"],
      ["Trial search", "ClinicalTrials.gov v2 API, recruiting trials"],
      ["Hard pre-filter", "age / sex / status, deterministic, no LLM cost"],
      ["Criteria reasoning", "Llama 3.3 70B, every inclusion and exclusion criterion"],
      ["Ranked trials", "match score + explanations + \"tests to order\" plan"]
    ],
    verdicts: [
      ["sage", "PASS", "patient clearly meets the criterion"],
      ["brick", "FAIL", "patient is excluded; the trial scores zero"],
      ["mustard", "UNCERTAIN", "ambiguous; flagged for physician review"],
      ["select", "MISSING_DATA", "a specific test is absent; suggests what to order to unlock eligibility"]
    ],
    findings: [
      "<b>MISSING_DATA turns gaps into actions.</b> Instead of silently excluding a patient when a result is absent, the agent aggregates missing items into a \"tests to order\" plan for the physician.",
      "<b>Transparent ranking.</b> The score is a documented formula: pass rate minus an uncertainty penalty, plus a phase 2/3 bonus, zeroed on any FAIL.",
      "<b>Cost-aware design.</b> A deterministic pre-filter removes trials the patient cannot enter before any per-trial LLM call.",
      "<b>Tested end to end</b> on 4 built-in synthetic patients (NSCLC, breast, colorectal, healthy volunteer)."
    ],
    limits: [
      "Not yet validated against clinician judgement; the next milestone is a clinician-reviewed evaluation set.",
      "Uses synthetic patient notes only. It supports, and never replaces, a physician's eligibility decision."
    ]
  },
  {
    slug: "pharmadash",
    code: "PROJECT_007",
    color: "navy",
    title: "PharmaDash",
    subtitle: "A pharma market-intelligence newsletter and the fact-checking agent behind it",
    domain: "Pharma intelligence / AI / BI",
    data: "ai",
    dataNote: "Public sources: news feeds, SEC EDGAR filings, openFDA and ClinicalTrials.gov. A human reviews and publishes every issue.",
    tagline: "Every number on a dashboard must trace to a source, or the dashboard is not built.",
    problem: "Pharma news moves fast and numbers get copied wrong. A newsletter that leads with dashboards needs a way to keep every figure traceable to a primary source.",
    stack: ["Python", "Groq (gpt-oss)", "typer", "httpx", "feedparser", "SEC EDGAR", "openFDA", "Playwright", "pytest", "HTML / SVG"],
    repo: "https://github.com/asfiya-tehmeen/PharmaDash-Newsletter",
    newsletter: true,
    headline: { v: "13", d: "interactive dashboards published across 7 newsletter issues" },
    results: [
      { v: "7", d: "newsletter issues published on LinkedIn", c: "navy" },
      { v: "7", d: "agent stages: discovery → research → SEC → competitors → dashboards → writer → verifier", c: "brick" },
      { v: "54", d: "pytest tests across 9 files", c: "sage" },
      { v: "$0", d: "LLM cost per run on the Groq free tier", c: "mustard" }
    ],
    flow: [
      ["Discover", "RSS feeds, SEC EDGAR, openFDA, ClinicalTrials.gov → ranked topics"],
      ["Human picks topics", "the only pause in the run"],
      ["Research → claims ledger", "every number: source, as-of date, status"],
      ["Dashboards", "standalone HTML/SVG; a figure missing from the ledger is rejected"],
      ["Writer", "article drafted only from the ledger"],
      ["Verifier", "code re-checks numbers, %, multipliers and deal wording"],
      ["Issue folder", "article, dashboards, fact-check report, sources; human publishes"]
    ],
    findings: [
      "<b>A claims ledger, not a prompt.</b> Every number carries a status (verified, single-source, conflict, unverified), and the fact-check report lists what needs attention first.",
      "<b>Code checks the AI.</b> Numbers, percentages, multipliers (\"tenfold\") and deal-value wording are re-checked in code, and flagged sentences go back for rewrite.",
      "<b>Coverage:</b> 21 watchlist companies and 8 news sources, with topic scoring weights set in YAML.",
      "<b>Nothing is auto-published.</b> The agent leaves drafts; I read the fact-check report, edit and post."
    ],
    limits: [
      "The verification layer is new; early issues were researched and built by hand before the agent existed."
    ]
  }
];

/* Dashboards gallery. type: "pbi" (Power BI screenshot) or "html" (live, interactive) */
window.DASHBOARDS = [
  { type: "pbi", src: "assets/img/fairtargets/dashboard.png", title: "2025 Targets, Fair or Not?", project: "fair-targets", group: "Pharma commercial", desc: "KPI cards, target-fairness dot plot, attainment by territory and forecast vs actual with Ramadan shaded." },
  { type: "pbi", src: "assets/img/insurers/dashboard.jpg", title: "Medical Insurer Benchmark", project: "insurer-benchmark", group: "Medical insurance", desc: "Medical loss ratio by insurer, quarterly trend, peer table and medical share of revenue." },
  { type: "pbi", src: "assets/img/devicewatch/dashboard.png", title: "DeviceWatch Signal Review", project: "devicewatch", group: "Medtech safety", desc: "Recall rate, lead time, precision and false alarms by method, plus real vs random-date comparison." },
  { type: "html", src: "dashboards/pharmadash/oral-glp1-launch-race.html", title: "The Oral GLP-1 Launch Race", project: "pharmadash", group: "PharmaDash", desc: "Issue 2 · Novo's Wegovy pill vs Lilly's Foundayo, week by week from US launch." },
  { type: "html", src: "dashboards/pharmadash/growth-divergence.html", title: "Two Giants, Opposite Directions", project: "pharmadash", group: "PharmaDash", desc: "Issue 2 · Lilly guides to its biggest year as Novo braces for decline: same drug class, opposite trajectories." },
  { type: "html", src: "dashboards/pharmadash/ma-supercycle-chart.html", title: "The M&A Supercycle", project: "pharmadash", group: "PharmaDash", desc: "Issue 3 · dealmaking roars back; 2026 on pace for the biggest year since 2019." },
  { type: "html", src: "dashboards/pharmadash/patent-cliff-timeline.html", title: "The Patent Cliff", project: "pharmadash", group: "PharmaDash", desc: "Issue 3 · the wall of blockbuster patent expirations to 2030, sized by annual revenue." },
  { type: "html", src: "dashboards/pharmadash/billion-dollar-deals.html", title: "2026's Billion-Dollar Deals", project: "pharmadash", group: "PharmaDash", desc: "Issue 3 · 2026's major acquisitions, sized by deal value and grouped by therapeutic area." },
  { type: "html", src: "dashboards/pharmadash/ai-clinical-funnel.html", title: "AI vs Traditional in the Clinic", project: "pharmadash", group: "PharmaDash", desc: "Issue 4 · AI-discovered vs traditional molecules at each stage of clinical trials." },
  { type: "html", src: "dashboards/pharmadash/pharma-ai-network.html", title: "The Pharma–AI Web", project: "pharmadash", group: "PharmaDash", desc: "Issue 4 · drugmakers and the AI platforms they partner with, as a network." },
  { type: "html", src: "dashboards/pharmadash/china-licensing-takeoff.html", title: "China's Licensing Takeoff", project: "pharmadash", group: "PharmaDash", desc: "Issue 5 · the value of drugs Western pharma licenses out of China, by year." },
  { type: "html", src: "dashboards/pharmadash/deal-structure-anatomy.html", title: "Anatomy of a Biobucks Deal", project: "pharmadash", group: "PharmaDash", desc: "Issue 5 · how a headline licensing deal splits into upfront cash and contingent biobucks." },
  { type: "html", src: "dashboards/pharmadash/negotiated-price-cuts.html", title: "Medicare's Price Cuts", project: "pharmadash", group: "PharmaDash", desc: "Issue 6 · the first 10 IRA-negotiated Medicare prices vs list price (official CMS figures)." },
  { type: "html", src: "dashboards/pharmadash/reshoring-map.html", title: "The Reshoring Map", project: "pharmadash", group: "PharmaDash", desc: "Issue 6 · where pharma's pledged US manufacturing plants are landing, and who is spending most." },
  { type: "html", src: "dashboards/pharmadash/market-strategy-quadrant.html", title: "The Market Strategy Map", project: "pharmadash", group: "PharmaDash", desc: "Issue 7 · markets by spend per person vs growth, sized by population." },
  { type: "html", src: "dashboards/pharmadash/value-vs-volume.html", title: "Value vs Volume", project: "pharmadash", group: "PharmaDash", desc: "Issue 7 · the US buys about half the world's medicine by value but a fifth of its doses." }
];

/* Other healthcare work (links only) */
window.ARCHIVE = [
  { k: "Healthcare analytics", t: "Payer Claims Risk Stratification", u: "https://github.com/asfiya-tehmeen/payer-claims-risk-stratification", stage: 2 },
  { k: "Regulatory", t: "EU vs GCC CTD comparison (Paracetamol)", u: "https://github.com/asfiya-tehmeen/Comparative-Development-of-CTD-for-Paracetamol-EU-and-GCC-Regulatory-Submissions", stage: 3 },
  { k: "Computational biology", t: "IL-17A drug discovery: 120+ compounds screened", u: "https://github.com/asfiya-tehmeen/ComputationalDrugDiscovery_Arthritis_docking_resources", stage: 1 }
];
