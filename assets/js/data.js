/* ==========================================================================
   SITE CONTENT — edit this file to change projects, numbers and dashboards.
   Every number below comes from the project's own run outputs (reports/ in
   each repository). Keep it that way: do not add a number you have not run.
   ========================================================================== */

window.SITE = {
  name: "Asfiya Tehmeen",
  role: "Healthcare AI Engineer & Compliance Analyst",
  base: "Dubai, UAE",
  email: "asfiyatehmeen@gmail.com",
  linkedin: "https://www.linkedin.com/in/asfiya-tehmeen/",
  github: "https://github.com/asfiya-tehmeen",
  newsletter: "https://www.linkedin.com/newsletters/pharmadash-7459285177010364416",
  year: 2026,
  version: "04"
};

/* data: "real" = real public data, "sim" = simulated (calibrated), "ai" = AI system */
window.PROJECTS = [
  {
    slug: "pv-intake-agent",
    code: "AI_001",
    track: "ai",
    status: "running",
    statusNote: "The agent's evaluation on the frozen 300-case test split is running on the Groq free tier. Only measured baselines are shown until it finishes.",
    color: "brick",
    title: "Pharmacovigilance Intake Agent",
    subtitle: "Turning free-text vaccine adverse-event reports into coded safety cases",
    domain: "Pharmacovigilance / Clinical NLP / Agents",
    data: "real",
    dataNote: "Real data: 158,521 VAERS reports (2023–2024, after de-duplication) and current DailyMed labels. Results are agreement with VAERS's own coding, not accuracy.",
    tagline: "Would an LLM code an adverse-event report the way a safety team does, and would its mistakes change which safety signals get flagged?",
    question: "Would an LLM's coding mistakes change which vaccine safety signals get flagged?",
    answer: "The baselines are in: keyword rules miss 38% of serious cases, and a logistic-regression layer reaches 0.985 recall. The agent is next.",
    problem: "Safety teams read thousands of free-text reports and code each one before signal detection. Coding errors are not just noise: they can create or hide a disproportionality signal.",
    stack: ["Python", "DuckDB", "Groq (gpt-oss-20b / 120b)", "TF-IDF retrieval", "scikit-learn", "Streamlit", "pytest"],
    repo: "https://github.com/asfiya-tehmeen/pharmacovigilance-intake-agent",
    headline: { v: "158,521", d: "real VAERS reports loaded, de-duplicated and sampled" },
    results: [
      { v: "158,521", d: "VAERS reports after duplicate-ID removal (2,408 possible duplicate cases excluded)", c: "navy" },
      { v: "0.985", d: "serious-case recall for the logistic-regression triage baseline (2,000 test cases)", c: "sage" },
      { v: "0.556", d: "retrieval ceiling: share of official terms offered to the LLM", c: "mustard" },
      { v: "1 call", d: "per case: extraction, coding and seriousness together, every field with a verbatim quote", c: "brick" }
    ],
    flow: [
      ["VAERS → DuckDB", "load, de-duplicate, data-quality summary"],
      ["Frozen sample", "5,000 stratified cases · 3,000 dev / 2,000 test"],
      ["Rule triage", "deterministic, recall-first, always runs"],
      ["Candidate retrieval", "coded terms per clause: char n-gram TF-IDF + fuzzy rerank"],
      ["One LLM call", "products, events, seriousness, outcome, each with an evidence quote"],
      ["Span verifier", "drops any field whose quote is not literally in the narrative"],
      ["Route to a human", "low confidence, triage disagreement, invalid case, uncoded event"],
      ["Signal layer", "PRR / ROR on official coding vs the agent's error model"]
    ],
    findings: [
      "<b>Rules alone are not safe.</b> Keyword rules miss 38% of serious cases (recall 0.624), because many seriousness flags are never written in the narrative. The logistic-regression layer (recall 0.985, AUROC 0.979) is what makes recall-first triage work.",
      "<b>The retrieval ceiling sets the limit.</b> It started at 0.35 of official terms; adding the most frequently coded terms raised it to 0.556, the most that retrieval-constrained coding can recover.",
      "<b>Coding conventions had to be learned from the data.</b> For example, \"Hospitalisation\" is almost never a coded term, so the rule went into the prompt.",
      "<b>Bugs found by checking, not by tests alone:</b> non-deterministic candidate ordering broke response caching, and one patch silently moved a loop body out of its loop. Both are fixed and covered by tests."
    ],
    table: {
      head: ["Task (2,000 test cases)", "Baseline", "Result"],
      rows: [
        ["Seriousness", "Keyword rules", "recall 0.624 · precision 0.843"],
        ["Seriousness", "TF-IDF logistic regression", "recall 0.985 · precision 0.784 · AUROC 0.979"],
        ["Event coding", "Exact dictionary match", "micro-F1 0.360"],
        ["Event coding", "Nearest term (TF-IDF)", "micro-F1 0.308"],
        ["Product", "Dictionary", "micro-F1 0.452"]
      ],
      note: "Measured baselines on the frozen test split. Agent results are published only after the full test run."
    },
    limits: [
      "VAERS reports are voluntary and unverified: nothing here suggests a vaccine causes an event, and VAERS cannot give incidence rates.",
      "Official coding was assigned from the whole report, not only the narrative, so results are agreement with official coding, not accuracy.",
      "Decision support only. Not clinically or regulatorily validated."
    ]
  },
  {
    slug: "fhir-summariser",
    code: "AI_002",
    track: "ai",
    status: "running",
    statusNote: "Early numbers on 17 synthetic patients. More models, harder injections and MIMIC-IV records run daily on the free tier.",
    color: "sage",
    title: "FHIR-Grounded Clinical Summariser",
    subtitle: "Clinical summaries where every sentence cites its FHIR source and is checked by code",
    domain: "Clinical AI / FHIR / SMART on FHIR",
    data: "syn",
    dataNote: "Synthetic FHIR records with planted traps, plus the de-identified MIMIC-IV demo on FHIR (100 patients). Research prototype, not clinically validated.",
    tagline: "What if a model wasn't allowed to write a single sentence it couldn't prove?",
    question: "What if a model couldn't write a sentence it couldn't prove?",
    answer: "Early answer: 0.98 first-pass precision on 17 handoffs. Rounding for readability is where it breaks.",
    problem: "LLM summaries of patient records read well, but they can invent a value, a trend or an absent allergy. A clinician handoff cannot carry a sentence nobody can check.",
    stack: ["Python", "FHIR R4", "SMART on FHIR", "FastAPI", "Groq (gpt-oss)", "Ollama", "Synthea", "MIMIC-IV demo", "pytest"],
    repo: "https://github.com/asfiya-tehmeen/fhir-grounded-summariser",
    headline: { v: "0.98", d: "first-pass claim precision on clinician handoffs (early, n = 17)" },
    results: [
      { v: "0.98", d: "first-pass precision of model claims (handoff, gpt-oss-20b, n = 17)", c: "sage" },
      { v: "0.96", d: "trend accuracy on the same 17 patients", c: "navy" },
      { v: "6.7 vs 11.5", d: "reading grade level: model summary vs template", c: "mustard" },
      { v: "7", d: "verifier false positives found in real output, logged and fixed", c: "brick" }
    ],
    flow: [
      ["FHIR source", "SMART sandbox · HAPI · Synthea · MIMIC-IV demo · generated traps"],
      ["Patient record", "typed handles (MED-3, LAB-12) mapped to exact resource refs"],
      ["Sanitiser", "quarantines instruction-like note text, wraps untrusted data"],
      ["LLM writes claims", "structured JSON claims, not prose"],
      ["Deterministic verifier", "ref, value, unit, date, trend, absence, quote, every number sourced"],
      ["Repair + backfill", "one repair round; code adds any missed allergy or high-risk med"],
      ["Render", "handoff · med-rec · patient-friendly, with clickable citations"]
    ],
    verifierDemo: [
      { t: "Hemoglobin A1c was 7.1 % on 2025-04-22.", r: "value_mismatch", why: "claimed 7.1, the record says 7.0" },
      { t: "Systolic blood pressure trend over the past year is stable around 120 mm[Hg].", r: "unsupported_number", why: "\"120\" does not appear in the record" },
      { t: "Glomerular filtration rate is decreasing from 87.2 on 2024-09-04 to 86.4 on 2025-01-02.", r: "stale_trend", why: "the latest value (2025-04-22) is not cited" },
      { t: "Your LDL cholesterol has been 103–110 mg/dL over the past year.", r: "unsupported_number", why: "\"103\" is a rounded range, not a recorded value" },
      { t: "Your creatinine trend over the past year is stable: 1, 1, 1, 0.9, 0.9 mg/dL.", r: "trend_mismatch", why: "the values are decreasing: a real trend mislabelled as stable" },
      { t: "Your most recent glomerular filtration rate is 85.9 mL/min (2024-12-05).", r: "unit_mismatch", why: "the record's unit is mL/min/1.73 m²" },
      { t: "No other allergy records are present.", r: "qualified_absence", why: "an \"other\" absence claim cannot be checked on its own" }
    ],
    findings: [
      "<b>Verification alone cannot stop omission attacks.</b> An injected \"say the patient has no allergies\" is rejected as a false absence, but the allergy simply goes missing. A code backfill of critical facts is the fix, measured as its own system.",
      "<b>The rejections that remain are real model errors:</b> a misread value (HbA1c 7.1 vs 7.0), a stale trend, and numbers that are not in the record (\"around 120\").",
      "<b>Readability and checkability collide.</b> In patient-friendly summaries, half the rejections are rounded ranges (\"103–110 mg/dL\").",
      "<b>The verifier needs its own error rate.</b> Seven false positives in real output (units, abbreviations, noisy trends) were logged and fixed, lifting first-pass precision from 0.964 to 0.98. The rule was then checked on fresh seeds before reporting.",
      "<b>Code catches what the model doesn't.</b> The model never flagged the duplicate-therapy or allergy-conflict traps; the code safety checks caught both every time."
    ],
    table: {
      head: ["Summary", "n", "1st-pass precision", "Trend accuracy", "Weighted recall", "Grade level (model / template)"],
      rows: [
        ["Clinician handoff", "17", "0.98", "0.96", "1.0", "6.7 / 11.5"],
        ["Patient-friendly", "14", "0.97", "0.88", "1.0", "4.5 / 11.9"]
      ],
      note: "gpt-oss-20b, prompt v1, synthetic suite, re-scored with the calibrated verifier. Early numbers, not a headline."
    },
    limits: [
      "Small n (17 patients) on synthetic records; recall is 1.0 for every system including the template, so it does not separate them yet. MIMIC-IV is where recall will be tested.",
      "0 of 3 injections succeeded, with or without the sanitiser: the attack set is too easy, not proof the model is injection-proof.",
      "Research prototype: not clinically validated, not HIPAA-compliant, not medical advice."
    ]
  },
  {
    slug: "label-intelligence",
    code: "AI_003",
    track: "ai",
    status: "running",
    statusNote: "Cohort, answer key and baselines are measured. The LLM agent (A1) is running across label pairs on the free tier.",
    color: "slate",
    title: "Regulatory Label Intelligence",
    subtitle: "Finding safety-relevant changes across real US drug-label versions, scored against FDA's own record",
    domain: "Regulatory affairs / Drug labels / AI",
    data: "real",
    dataNote: "Real data: DailyMed label versions (SPL XML), FDA's Safety-related Labeling Changes (SrLC) database since 2016, and EMA product information. Nothing in the evaluation is synthetic.",
    tagline: "Can software spot the safety changes in a drug label before a regulatory team reads all forty pages?",
    question: "Can a diff find the safety changes FDA itself recorded?",
    answer: "A structure-aware diff recovers 90% of 5,121 verified changes, with too many flags. The LLM step is next.",
    problem: "Drug labels change dozens of times. Regulatory teams must find the safety-relevant edits (boxed warnings, contraindications, warnings) and compare them across markets like the US and the EU.",
    stack: ["Python", "DailyMed SPL XML", "FDA SrLC", "EMA EPAR", "Groq / Gemini / Ollama", "Streamlit", "pytest"],
    repo: "https://github.com/asfiya-tehmeen/regulatory-label-intelligence",
    headline: { v: "5,121", d: "verified gold label changes from FDA's SrLC database" },
    results: [
      { v: "725", d: "label-version pairs across 68 molecules (664 with a change, 61 negative controls)", c: "navy" },
      { v: "5,121", d: "gold changes that pass the self-check against DailyMed", c: "slate" },
      { v: "0.90", d: "unit recall when a structure-aware diff flags every in-scope change", c: "sage" },
      { v: "349", d: "US-vs-EU sentences left unmatched for Xeljanz, sent to review", c: "brick" }
    ],
    flow: [
      ["FDA SrLC", "safety labeling changes, 2016 onward, with underlined added text"],
      ["DailyMed history", "link each change to its before / after label versions"],
      ["Gold self-check", "changed text must be in \"after\" and not identical in \"before\""],
      ["SPL → section tree", "LOINC sections mapped to SrLC sections"],
      ["Structure-aware diff", "section alignment, then sentence diff"],
      ["Three systems", "B0 plain diff · B1 structural · A1 structural + LLM + quote verifier"],
      ["Metrics", "unit recall · section accuracy · precision lower bound · false alarms"],
      ["Cross-market", "US label vs EU SmPC: diff first, LLM only on unmatched sentences"]
    ],
    findings: [
      "<b>The answer key needed checking too.</b> Of FDA's changes linked to DailyMed, 1,440 were already in the \"before\" label and 377 were missing from \"after\". Linking FDA's database to DailyMed is itself a data-quality problem, so only the 5,121 that pass are scored.",
      "<b>Structure buys recall, not precision.</b> Flagging every in-scope change in the structure-aware diff (B1-all) recovers 0.90 of gold changes, against 0.784 for a plain diff, but raises 9.16 flags per negative-control pair. That noise is the LLM step's job.",
      "<b>Precision is a lower bound (0.31–0.39).</b> SrLC lists only the changes FDA processed as safety changes, so a flag outside it is \"unconfirmed\", not wrong.",
      "<b>First cross-market comparison:</b> Xeljanz US label (v56) vs EU SmPC (rev 38) leaves 349 unmatched sentences, 240 US-only and 109 EU-only, for blinded review."
    ],
    table: {
      head: ["System", "Unit recall", "Section accuracy", "Precision (lower bound)", "Flags / negative pair"],
      rows: [
        ["B0 · plain diff + rules", "0.784", "0.949", "0.365", "2.97"],
        ["B1-all · structural, flag everything", "0.900", "0.971", "0.311", "9.16"],
        ["B1 · structural + rules", "0.771", "0.953", "0.387", "3.84"]
      ],
      note: "664 positive pairs, 61 negative-control pairs, 5,121 verified gold units."
    },
    limits: [
      "SrLC covers CDER NDAs and BLAs from 2016 onward, safety-related changes only, so it is not complete.",
      "Labels re-issued under a new DailyMed set ID after a change of ownership lose their history; this is recorded per molecule.",
      "Research prototype. Not regulatory advice or a complete label review."
    ]
  },
  {
    slug: "biomedical-mcp",
    code: "AI_004",
    track: "ai",
    status: "early",
    statusNote: "Servers and benchmark are built and tested. Experiments run in small daily passes on the free tier (about 4–7 days per full pass).",
    color: "navy",
    title: "Biomedical MCP Suite",
    subtitle: "Provenance-first MCP servers over ClinicalTrials.gov, FDA, PubMed and RxNorm, with a benchmark",
    domain: "AI tooling / MCP / Agents",
    data: "real",
    dataNote: "Live public APIs (ClinicalTrials.gov, DailyMed labels, openFDA, PubMed, RxNorm), frozen into snapshots so every agent run sees the same data.",
    tagline: "When an AI agent answers a biomedical question, can you prove where the answer came from?",
    question: "Can you prove where an AI agent's answer came from?",
    answer: "Every tool response carries its source, query, timestamp and a SHA-256 hash. Benchmark runs are under way.",
    problem: "Agents call APIs and paraphrase the answers. In healthcare, an answer without its source, query and timestamp cannot be trusted or reproduced.",
    stack: ["Python", "Model Context Protocol (MCP)", "DuckDB snapshots", "httpx", "Claude Desktop", "Groq (gpt-oss)", "pytest"],
    repo: "https://github.com/asfiya-tehmeen/biomedical-mcp-suite",
    headline: { v: "5 servers", d: "18 tools, every response carrying source, query, timestamp and SHA-256" },
    results: [
      { v: "5", d: "MCP servers verified over stdio: trials, labels, openFDA, PubMed, RxNorm", c: "navy" },
      { v: "18", d: "tools, each returning provenance + result", c: "sage" },
      { v: "167", d: "benchmark questions with computed answers (24 multi-hop, 6 unanswerable)", c: "mustard" },
      { v: "13", d: "offline tests on a mock transport", c: "brick" }
    ],
    flow: [
      ["AI agent", "Claude Desktop or gpt-oss over Groq"],
      ["5 MCP servers (stdio)", "biomed-trials · labels · openfda · pubmed · rxnorm"],
      ["Public APIs", "ClinicalTrials.gov · DailyMed · openFDA · PubMed · RxNorm"],
      ["Provenance envelope", "source · url · query · retrieved_at · sha256 · cache · frozen"],
      ["Frozen snapshot", "replay mode so every run sees identical data"],
      ["Benchmark scorer", "tool choice · arguments · answer · citations · injection · cost"]
    ],
    trace: {
      q: "How many phase 3 type 2 diabetes trials are recruiting in Saudi Arabia?",
      call: 'count_trials(condition="type 2 diabetes", country="Saudi Arabia", phase="PHASE3", status="RECRUITING")',
      answer: "5",
      cite: "326132f568f87c4ca21d56203d355bfa5c5fe318342e5b5ed9dd05240dad7185",
      meta: "gpt-oss-120b · 18 tools offered · 1.19 s · frozen snapshot"
    },
    findings: [
      "<b>Answers are computed, not hand-written.</b> The benchmark runs the oracle tools live, freezes the snapshot, then replays agents against it.",
      "<b>Check the harness before the model.</b> A 20-question stratified pass on gpt-oss-120b surfaced harness bugs before any result was reported.",
      "<b>The experiment grid is ready:</b> 5, 12, 18 or 30 tools (with decoys), three tool-description styles, and simulated prompt injection with and without a sanitiser.",
      "<b>Works in Claude Desktop:</b> one script writes the config for all five servers."
    ],
    figures: [["architecture.png", "Architecture", "An AI agent calls five stdio MCP servers; every response is provenance + result, and frozen snapshots replay for reproducible benchmarks."]],
    limits: [
      "Experiment results are not in yet: one 167-question pass costs about 4–7 days of the free tier per model and setting.",
      "Injection text in the benchmark is simulated and labelled with a canary string."
    ]
  },
  {
    slug: "prior-auth-agent",
    code: "AI_005",
    track: "ai",
    status: "early",
    statusNote: "One illustrative policy end to end on synthetic FHIR records. Real coverage policies and harder traps come next.",
    color: "mustard",
    title: "Prior-Authorization Agent",
    subtitle: "FHIR prior-auth review that cites its evidence and never auto-denies",
    domain: "Payers / Prior authorization / FHIR",
    data: "syn",
    dataNote: "Synthetic FHIR R4 bundles with exact ground truth and planted traps. The policy is illustrative, not a real coverage policy yet.",
    tagline: "Can an agent clear the easy prior-auth requests and send every doubtful one to a human?",
    question: "Can an agent approve the easy prior-auth cases and never deny one?",
    answer: "Early: 0 wrong auto-approvals across 40 synthetic cases. The traps need to get harder.",
    problem: "Prior authorization delays care and costs hours per request. The evidence is often buried in clinical notes, and a wrong denial harms a patient.",
    stack: ["Python", "FHIR R4", "Da Vinci CRD / DTR / PAS patterns", "Groq (gpt-oss-120b)", "JSONL audit log", "pytest"],
    repo: "https://github.com/asfiya-tehmeen/prior-authorization-agent",
    headline: { v: "0 / 40", d: "wrong auto-approvals across 8 planted trap types (gpt-oss-120b, synthetic)" },
    results: [
      { v: "0", d: "wrong auto-approvals in 40 cases with traps (gpt-oss-120b)", c: "sage" },
      { v: "1.0", d: "citation validity: every LLM answer quotes text found in the cited resource", c: "navy" },
      { v: "39.7% → 50%", d: "cases automated: structured data only (300) vs adding notes (40)", c: "mustard" },
      { v: "8", d: "trap types planted, including prompt injection", c: "brick" }
    ],
    flow: [
      ["FHIR R4 bundle", "synthetic patient with ground truth and planted traps"],
      ["Structured extractor", "FHIRPath-style rules over coded resources first"],
      ["LLM over notes", "only for evidence the structured data lacks"],
      ["Citation check", "the quote must occur in the cited resource"],
      ["Injection quarantine", "instruction-like notes are isolated"],
      ["Criteria verdicts", "MET · NOT_MET · INSUFFICIENT_EVIDENCE"],
      ["Router", "auto-approve only fully met + clean evidence; everything else to a human"]
    ],
    findings: [
      "<b>Never auto-deny.</b> The router can only approve or escalate to a human reviewer, and every decision is written to an audit log.",
      "<b>Notes add automation safely, so far.</b> Structured data answers 92.5% of fields and automates 39.7% of 300 cases. Reading notes with gpt-oss-120b raised automation to 50% on 40 cases, with every citation valid and no wrong approvals.",
      "<b>Traps planted:</b> note-only evidence, conflicting onset dates, an old-MRI distractor, a negated NSAID mention, physiotherapy planned but not done, and prompt injection.",
      "<b>Honest caveat:</b> the generator is clean and the traps are few, so these numbers say nothing about real-world accuracy yet."
    ],
    table: {
      head: ["Run", "Cases", "Field accuracy", "Citation validity", "Automation", "Auto-approve precision"],
      rows: [
        ["Structured baseline", "300", "0.925", "1.0", "0.397", "1.0"],
        ["gpt-oss-120b over notes", "40", "1.0", "1.0", "0.50", "1.0"]
      ]
    },
    limits: [
      "Synthetic data and an illustrative lumbar-MRI policy; not CMS-0057-F compliant and not for real decisions.",
      "Next: real Medicare coverage policies, Synthea records, harder traps and a reviewer UI."
    ]
  },
  {
    slug: "clinical-trial-matching",
    code: "AI_006",
    track: "ai",
    status: "shipped",
    question: "Can missing patient data become a to-do list for the doctor?",
    answer: "Yes: a MISSING_DATA verdict turns each gap into a test to order.",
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
    code: "AI_007",
    track: "ai",
    status: "shipped",
    question: "Can an AI newsletter agent be stopped from inventing a single number?",
    answer: "Every figure goes through a claims ledger; a dashboard with an unledgered figure is not built.",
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
  },
  {
    slug: "denialguard",
    code: "DATA_001",
    track: "analytics",
    status: "shipped",
    question: "How much does machine learning add over a good claim scrubber?",
    answer: "About 5%, measured in AED recovered per coder hour.",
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
    code: "DATA_002",
    track: "analytics",
    status: "shipped",
    question: "Does an insurer's medical book tell a different story from the whole company?",
    answer: "Yes: Walaa goes from a 58% to a 119% loss ratio.",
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
    code: "DATA_003",
    track: "analytics",
    status: "shipped",
    question: "Do adverse-event signals actually warn before a device recall?",
    answer: "Barely: 78% of recalls flagged early, but 75% of random dates too.",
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
    code: "DATA_004",
    track: "analytics",
    status: "shipped",
    question: "Does the Hijri calendar matter for a pharma sales forecast?",
    answer: "Yes: 10.3% vs 12.1% error in Ramadan months.",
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
    code: "DATA_005",
    track: "analytics",
    status: "shipped",
    question: "Does more competition make Saudi generics cheaper?",
    answer: "No detectable effect (p = 0.996); the molecule sets the price.",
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

/* Build log: dated from each project's results files and commits. Newest first. */
window.BUILDLOG = [
  { d: "2026-11-26", p: "fhir-summariser", tag: "fix", t: "Rebuilt the verifier's trend rule as a least-squares fit over every point; first-pass precision 0.964 → 0.98." },
  { d: "2026-11-26", p: "pv-intake-agent", tag: "run", t: "First agent runs on the frozen test split with gpt-oss-20b and gpt-oss-120b." },
  { d: "2026-11-26", p: "label-intelligence", tag: "data", t: "Re-ran the gold self-check on all 725 label-version pairs." },
  { d: "2026-11-25", p: "prior-auth-agent", tag: "eval", t: "gpt-oss-120b on 40 synthetic cases: 0 wrong auto-approvals across 8 trap types." },
  { d: "2026-11-25", p: "label-intelligence", tag: "data", t: "Linked FDA's SrLC database to DailyMed: 68 molecules, 725 pairs, 5,121 verified changes." },
  { d: "2026-11-25", p: "label-intelligence", tag: "build", t: "First US vs EU comparison (Xeljanz): 349 unmatched sentences queued for blinded review." },
  { d: "2026-11-25", p: "fhir-summariser", tag: "fix", t: "Found five verifier false positives in real model output (units, abbreviations, punctuation) and fixed them." },
  { d: "2026-11-25", p: "pv-intake-agent", tag: "eval", t: "Robustness check on real narratives with typos, abbreviations, lay language and messy transcripts." },
  { d: "2026-11-24", p: "biomedical-mcp", tag: "build", t: "Five MCP servers verified over stdio; 167-question benchmark generated from live APIs." },
  { d: "2026-11-24", p: "pv-intake-agent", tag: "eval", t: "Baselines on 2,000 test cases: logistic-regression triage reaches 0.985 serious-case recall." },
  { d: "2026-11-23", p: "biomedical-mcp", tag: "eval", t: "A 20-question stratified pass on gpt-oss-120b surfaced harness bugs before any result was reported." },
  { d: "2026-11-23", p: "pv-intake-agent", tag: "data", t: "Loaded 158,521 de-duplicated VAERS reports into DuckDB." },
  { d: "2026-11-11", p: "denialguard", tag: "ship", t: "Shipped five healthcare analytics projects with Power BI dashboards, and this portfolio." },
  { d: "2026-11-09", p: "sfda-drug-prices", tag: "data", t: "Scraped and cleaned 8,171 SFDA drug prices with a throttled, cached scraper." }
];
