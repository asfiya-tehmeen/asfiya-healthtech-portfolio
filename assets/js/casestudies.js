/* ==========================================================================
   CASE-STUDY OUTLINE — one entry per project slug, rendered in this order:
   01 Executive summary · 02 Context & problem · 03 Constraints & requirements
   04 Solution architecture · 05 Trade-offs & decisions · 06 Implementation & delivery
   07 Measurable impact · 08 Lessons learned
   Rule: every number comes from the project's own results. Baselines are the
   method the project had to beat, not invented industry figures.
   ========================================================================== */
window.CASESTUDIES = {

  "pv-intake-agent": {
    summary: "Independent project, built solo. I built an AI case-intake agent that reads free-text vaccine adverse-event reports (real VAERS narratives), turns each into a structured, coded safety case with evidence quotes, and routes uncertain cases to a human. The headline result so far is the baseline the agent must beat: keyword rules miss 38% of serious cases, while a logistic-regression triage layer reaches 0.985 recall on 2,000 test cases. The agent's own test run is in progress.",
    context: {
      text: "Pharmacovigilance teams code every incoming report (products, events, seriousness) before running disproportionality statistics. It is slow, manual work, and errors are not harmless: a mis-coded event can create a false safety signal or hide a real one. The question was whether an LLM can do first-pass coding well enough, and whether its errors would change the signals a safety team sees.",
      baseline: [
        ["Reports to code (2023–2024)", "158,521 after duplicate-ID removal"],
        ["Keyword-rule triage", "recall 0.624: misses 38% of serious cases"],
        ["Dictionary event coding", "micro-F1 0.360"],
        ["Distinct official coded terms", "8,535"]
      ]
    },
    constraints: [
      ["Safety first", "Triage must be recall-first: missing a serious case is worse than reviewing an extra one."],
      ["Evidence", "Every extracted field needs a verbatim quote from the narrative, or it is dropped."],
      ["Budget", "$0: Groq free tier, about 200K tokens per day per model, at about 1.75K tokens per case."],
      ["Data terms", "VAERS files need a manual (CAPTCHA) download; terms of use checked in notes/data-terms.md."],
      ["Claims", "No causal claims: VAERS cannot show that a vaccine causes an event."]
    ],
    archNote: "One LLM call per case sits between deterministic layers: rules and retrieval before it, a span verifier and routing after it.",
    decisions: [
      { t: "One LLM call per case, not a multi-step agent", chose: "Extraction, coding and seriousness in a single structured call.", cost: "Less room for step-by-step reasoning, but it fits the free tier and keeps every case's cost predictable." },
      { t: "Serious = LLM OR rules", chose: "The deterministic layer can only add recall, never remove it.", cost: "More cases flagged for human review (higher workload) in exchange for fewer missed serious cases." },
      { t: "Retrieval-constrained coding", chose: "The model picks coded terms from a retrieved candidate list.", cost: "Recall is capped by retrieval (0.556 of official terms), but invented terms are impossible." },
      { t: "Signal impact by simulation", chose: "Apply the agent's measured per-term error rates to all reports, over 5 seeds.", cost: "It is a model of the agent's errors, not the agent run on all 148,701 usable reports, which the free tier cannot afford." }
    ],
    delivery: [
      "Phased: data load and de-duplication, then a frozen 5,000-case split (3,000 dev / 2,000 test), then free baselines, then the LLM. Prompts are tuned on dev only; test is touched only for reported numbers.",
      "Every LLM response is cached and the client stops cleanly at the daily token budget, so a multi-day run resumes the next day at no extra cost.",
      "16 offline tests run on a synthetic fixture with a fake LLM, so the pipeline is checked without spending quota.",
      "A Streamlit review queue records human decisions next to each run."
    ],
    impact: {
      head: ["Measure", "Baseline", "Result"],
      rows: [
        ["Serious-case recall (2,000 test cases)", "Keyword rules: 0.624", "TF-IDF logistic regression: 0.985 (AUROC 0.979)"],
        ["Share of official terms the LLM can be offered", "First retrieval: 0.35", "Retrieval + frequent terms: 0.556"],
        ["Robustness of rules (typos / lay language)", "Clean text: recall 0.650", "Typos 0.615 · lay language 0.650"],
        ["Agent coding F1 vs official terms", "Dictionary: 0.360", "Running on the 300-case test split"]
      ],
      note: "Agent numbers are published only when the full test run finishes."
    },
    lessons: {
      worked: ["Building free baselines first: they showed that rules alone are unsafe before any LLM was involved.", "Caching every response: it made a multi-day free-tier evaluation practical."],
      change: ["Check outputs by hand earlier. Two bugs (non-deterministic candidate order, a loop body moved out of its loop) were found by inspection, not by tests."],
      next: ["Finish the 300-case test run and the signal-impact comparison.", "Wire in the Arabic translation round-trip test.", "Add MedDRA roll-ups once licensing allows."]
    }
  },

  "fhir-summariser": {
    summary: "Independent project, built solo. I built a clinical summariser on FHIR records in which the model writes structured claims instead of prose, and deterministic code accepts or rejects every claim against the record. Early result on 17 synthetic patients: 0.98 first-pass precision for clinician handoffs, at a reading level of grade 6.7 instead of 11.5 for a template.",
    context: {
      text: "LLM summaries of patient records read well, but they can misread a lab value, invent a trend or claim an allergy is absent. In a handoff, one wrong sentence is a safety problem. Most summarisers check outputs loosely or not at all, so the goal was a summary where every sentence is traceable to a FHIR resource and checked by code.",
      baseline: [
        ["Template summary (no model)", "grade level 11.5"],
        ["Model without verification", "precision 0.98, trend accuracy 0.961"],
        ["Verifier before calibration", "first-pass precision 0.964"],
        ["MIMIC-IV demo prompts", "median 33K characters per patient"]
      ]
    },
    constraints: [
      ["Data", "Synthetic and de-identified only (generated traps, Synthea, MIMIC-IV demo under ODbL). No real patient data."],
      ["Safety", "Every number, date and trend must be sourced; critical facts (allergies, high-risk medicines) may never be silently dropped."],
      ["Security", "Notes are untrusted: instruction-like text must be quarantined (prompt injection)."],
      ["Budget", "Groq free tier: about 8K tokens per patient including repair, so about 25 patients a day."],
      ["Standards", "SMART on FHIR launch from the public sandbox; works with HAPI, Synthea and MIMIC sources."]
    ],
    archNote: "The model never writes free text that reaches the reader. It writes claims with references; code decides what survives.",
    decisions: [
      { t: "Structured claims, not prose", chose: "The model outputs JSON claims {kind, text, refs, value, unit, date, trend, quote}.", cost: "Less fluent output and a stricter prompt, in exchange for claims a machine can check." },
      { t: "A deterministic verifier, not an LLM judge", chose: "Code checks refs, values, units, dates, trend direction, absences and quotes.", cost: "The verifier needs its own calibration: 7 false positives were found and fixed." },
      { t: "Code backfill for critical facts", chose: "If the model omits an allergy or high-risk medicine, code adds it, labelled as code.", cost: "Slightly less natural summaries, but omission attacks can't remove critical facts." }
    ],
    delivery: [
      "Harness first: a MockLLM test double with planted errors proved the evaluation end to end before any real model ran. Its numbers are never reported.",
      "34 offline tests; 59 generated trap bundles, each paired with a clean twin.",
      "A daily routine runs the stages in priority order on the free tier; cached answers are re-scored offline at no cost.",
      "Every verifier change is logged with the false positive that caused it, then checked on fresh seeds before numbers are reported."
    ],
    impact: {
      head: ["Measure", "Baseline", "Result"],
      rows: [
        ["Reading grade level (handoff)", "Template: 11.5", "Model: 6.7"],
        ["Claim precision after verification", "Model alone: 0.98", "Model + verifier: 1.0"],
        ["Trend accuracy", "Model alone: 0.961", "Model + verifier: 1.0"],
        ["First-pass precision (verifier calibration)", "Before: 0.964", "After: 0.98"]
      ],
      note: "gpt-oss-20b, n = 17 synthetic patients. Early numbers, not a headline."
    },
    lessons: {
      worked: ["Treating the verifier as a system with its own error rate: logging each false positive made the numbers trustworthy.", "Clean twins for every trap: they separate a model's mistakes from trap effects."],
      change: ["Make the injection set harder from day one: 0 of 3 succeeded even without the sanitiser, which says the attacks were too easy."],
      next: ["Run gpt-oss-120b, med-rec and prompt v2; grow n with new seeds.", "Scope MIMIC summaries to one admission to test recall.", "Hand-audit 50 verified claims to measure what slips past the verifier."]
    }
  },

  "label-intelligence": {
    summary: "Independent project, built solo. I built a system that reads real US drug-label versions, finds safety-relevant changes and scores itself against FDA's own record of safety labeling changes, plus a US-vs-EU comparison. Result so far: a structure-aware diff recovers 0.90 of 5,121 verified label changes across 725 version pairs, which sets the ceiling the LLM step must keep while cutting false alarms.",
    context: {
      text: "Drug labels are revised many times. Regulatory and safety teams must spot the edits that matter (boxed warnings, contraindications, warnings) and keep them aligned across markets. A plain text diff finds edits but cannot tell a safety change from a typo fix, and most tools have no answer key to measure against.",
      baseline: [
        ["Plain diff + rules (B0)", "unit recall 0.784"],
        ["False alarms of the plain diff", "2.97 flags per negative-control pair"],
        ["Gold units before self-check", "7,088"],
        ["Cohort", "68 molecules, 725 label-version pairs"]
      ]
    },
    constraints: [
      ["Real data only", "DailyMed SPL XML, FDA SrLC (2016 onward) and EMA product information. Nothing in the evaluation is synthetic."],
      ["Polite crawling", "1 request per second, cached; the first cohort build takes 2–3 hours."],
      ["Budget", "One free LLM key (Groq or Gemini) or local Ollama."],
      ["Honest scoring", "SrLC lists only changes FDA processed as safety changes, so precision can only be a lower bound."]
    ],
    archNote: "One-variable ablation: B0 → B1 isolates document structure; B1 → A1 isolates the LLM.",
    decisions: [
      { t: "Fragment-level answer key", chose: "Each underlined paragraph on an SrLC page becomes a gold unit.", cost: "Harder to build than section-level labels, but recall is measured per paragraph, not just per section." },
      { t: "Self-check the gold set", chose: "A gold unit counts only if its text is in the 'after' label and not identical in 'before'.", cost: "1,967 of 7,088 units are excluded or flagged, so the evaluation set is smaller but trustworthy." },
      { t: "Diff first, LLM second (cross-market)", chose: "Fuzzy-align US and EU sentences; only unmatched sentences go to the LLM.", cost: "A sentence aligned wrongly never reaches review, but LLM cost stays within the free tier." }
    ],
    delivery: [
      "Cohort built from ~80 seed brands across 7 therapeutic areas, kept only with a qualifying SrLC change and at least 4 DailyMed versions.",
      "61 negative-control pairs (no SrLC entry within 120 days) measure false alarms.",
      "Shared labels de-duplicated (one SPL often covers several NDAs).",
      "Cached, budgeted LLM client resumes across days; a Streamlit app shows any pair's gold units next to its diff."
    ],
    impact: {
      head: ["Measure", "Baseline", "Result"],
      rows: [
        ["Unit recall vs FDA SrLC", "Plain diff (B0): 0.784", "Structure-aware, flag all (B1-all): 0.900"],
        ["Section recall", "B0: 0.917", "B1-all: 0.979"],
        ["Flags per negative-control pair", "B0: 2.97", "B1-all: 9.16 (the noise the LLM must remove)"],
        ["Gold units usable for scoring", "Raw from SrLC: 7,088", "Verified against DailyMed: 5,121"]
      ],
      note: "The LLM system (A1) is running; its row is added when it finishes."
    },
    lessons: {
      worked: ["Checking the answer key itself: linking FDA's database to DailyMed turned out to be a data-quality problem worth reporting.", "Negative controls: they show what recall costs in false alarms."],
      change: ["Record DailyMed set-ID re-issues (ownership changes) up front; labels like Singulair lost their history."],
      next: ["Finish the A1 run and a hand-checked precision sample.", "Extend the US–EU comparison beyond Xeljanz with blinded review."]
    }
  },

  "biomedical-mcp": {
    summary: "Independent project, built solo. I built five MCP servers over public biomedical APIs (ClinicalTrials.gov, FDA labels, openFDA, PubMed, RxNorm) where every tool response carries its source, query, timestamp and SHA-256 hash, plus a 167-question benchmark with programmatically computed answers. The servers work in Claude Desktop today; benchmark experiments are running.",
    context: {
      text: "AI agents increasingly answer biomedical questions by calling APIs, but the answer usually arrives without its source, the exact query, or when it was retrieved. That makes it impossible to audit or reproduce. Benchmarks that use hand-written answers also go stale as the APIs change.",
      baseline: [
        ["Provenance in a raw API answer", "none attached"],
        ["Reproducibility of live-API benchmarks", "answers drift as data changes"],
        ["Benchmark size", "167 questions (24 multi-hop, 6 unanswerable)"]
      ]
    },
    constraints: [
      ["Standard", "Model Context Protocol over stdio, so any MCP client (Claude Desktop, custom agents) can use it."],
      ["Reproducibility", "Benchmark runs must replay frozen snapshots, not live APIs."],
      ["Budget", "Groq free tier: one 167-question pass costs about 4–7 days per model and setting."],
      ["Rate limits", "Optional NCBI and openFDA keys; everything is cached."]
    ],
    archNote: "Every response = provenance + result. Frozen snapshots replay for reproducible benchmarks.",
    decisions: [
      { t: "Provenance envelope on every tool", chose: "{source, source_url, query, retrieved_at, sha256, from_cache, frozen} wraps every result.", cost: "Larger responses and more tokens per call, in exchange for auditable answers." },
      { t: "Five small servers, not one", chose: "One server per source (trials, labels, openfda, pubmed, rxnorm).", cost: "More config, but tool-count experiments and failure isolation become possible." },
      { t: "Computed answers + frozen snapshots", chose: "Oracle tools generate answers live once, then the snapshot is frozen and replayed.", cost: "Answers reflect the snapshot date, not today's data." }
    ],
    delivery: [
      "Shared core layer first (client, cache, provenance), then the five servers, each verified over stdio.",
      "13 offline tests on a mock transport; no network needed.",
      "A script writes the Claude Desktop config for all servers, backing up the existing file first.",
      "Quota-aware, resumable benchmark runner; a 20-question stratified pass on gpt-oss-120b was used to debug the harness before any result."
    ],
    impact: {
      head: ["Measure", "Before", "After"],
      rows: [
        ["Tools returning provenance + result", "0", "18 of 18"],
        ["Benchmark answers", "hand-written, drift over time", "computed from oracle tools, frozen"],
        ["Example trace", "an answer with no receipt", "answer 5, citing sha256:326132f5…"],
        ["Experiment results (tool count, descriptions, injection)", "—", "Running"]
      ]
    },
    lessons: {
      worked: ["Debugging the harness on a small stratified pass before running the full grid."],
      change: ["Budget the free tier per experiment up front: 4–8K tokens per question makes full passes slow."],
      next: ["Run the tool-count, description and injection grids and write the report.", "Reuse the RxNorm and trials tools in the prior-authorization agent."]
    }
  },

  "prior-auth-agent": {
    summary: "Independent project, built solo. I built a prior-authorization agent inspired by the Da Vinci CRD/DTR/PAS patterns: it answers a coverage policy's questions from FHIR records, cites the exact resource for every answer, and can only approve or escalate, never deny. Early result on synthetic cases: 0 wrong auto-approvals across 40 cases with 8 planted trap types, while automating 50% of cases.",
    context: {
      text: "Prior authorization delays care and costs providers and payers hours per request. Much of the evidence (failed physiotherapy, symptom onset, previous imaging) sits in clinical notes rather than coded data, so rules miss it. A wrong denial harms a patient, so automation has to be one-sided.",
      baseline: [
        ["Structured-data extractor (300 cases)", "field accuracy 0.925"],
        ["Cases automated by rules alone", "39.7%"],
        ["Evidence only in notes", "rules abstain or answer zero"]
      ]
    },
    constraints: [
      ["Safety", "Never auto-deny. Only fully met criteria with clean evidence may be auto-approved; everything else goes to a human."],
      ["Evidence", "Every LLM answer must quote text that exists in the cited FHIR resource."],
      ["Security", "Injection-like notes are quarantined."],
      ["Data", "Synthetic FHIR R4 bundles with exact ground truth; the policy is illustrative, not a real coverage policy yet."],
      ["Audit", "Every decision is written to a JSONL audit log."]
    ],
    archNote: "Structured data first; the LLM reads notes only for evidence the structured data lacks.",
    decisions: [
      { t: "Three-valued verdicts", chose: "MET / NOT_MET / INSUFFICIENT_EVIDENCE for every criterion.", cost: "More cases escalated instead of decided, in exchange for explicit uncertainty." },
      { t: "Structured-first, LLM as fallback", chose: "Rules answer coded data; the LLM only reads notes.", cost: "Two code paths to maintain, but cheaper and more predictable." },
      { t: "Approve-or-escalate router", chose: "No path to an automatic denial.", cost: "Lower automation ceiling, but no automated harm." }
    ],
    delivery: [
      "One policy end to end first (lumbar MRI), then the evaluation harness, then a real model.",
      "Generator plants traps: note-only evidence, conflicting onset dates, an old-MRI distractor, a negated NSAID mention, physio planned but not done, prompt injection.",
      "A mock LLM checked the harness; its numbers are not reported as results."
    ],
    impact: {
      head: ["Measure", "Structured baseline (300)", "gpt-oss-120b over notes (40)"],
      rows: [
        ["Field accuracy", "0.925", "1.0"],
        ["Cases automated", "39.7%", "50%"],
        ["Citation validity", "1.0", "1.0"],
        ["Wrong auto-approvals (8 trap types)", "0", "0"]
      ],
      note: "Different case counts; the generator is clean and traps are few, so these say nothing about real-world accuracy yet."
    },
    lessons: {
      worked: ["Making denial impossible by design, rather than trying to make it rare."],
      change: ["Start from a real coverage policy instead of an illustrative one."],
      next: ["Summarise 3–5 real Medicare coverage policies (after checking licence terms).", "Switch to Synthea records with harder traps.", "Add a reviewer UI and terminology lookup from the MCP suite."]
    }
  },

  "clinical-trial-matching": {
    summary: "Independent project, built solo. I built an LLM pipeline that reads a de-identified patient note, searches recruiting trials on ClinicalTrials.gov and reasons over every inclusion and exclusion criterion, returning ranked trials with a verdict per criterion. Its key idea is a MISSING_DATA verdict that turns absent results into a list of tests the physician could order.",
    context: {
      text: "Trial recruitment is a major bottleneck in drug development. The project README cites sources (Tufts CSDD, NIH) estimating that 85% of trials are delayed by recruitment and that most eligible patients never enrol. Keyword search over trials can't reason about individual eligibility criteria, and manual screening across many trials per patient is not feasible.",
      baseline: [
        ["Typical approach", "keyword search over trial records"],
        ["Missing patient data", "usually silent exclusion"],
        ["Evaluation against clinicians", "not yet done"]
      ]
    },
    constraints: [
      ["Data", "De-identified synthetic patient notes only."],
      ["Cost", "One free API key (Groq); deterministic pre-filtering before any per-trial LLM call."],
      ["Role", "Decision support for physicians, never an eligibility decision on its own."],
      ["Transparency", "Every score must be explainable criterion by criterion."]
    ],
    archNote: "A small model extracts the profile; a large model reasons over criteria; code filters and scores.",
    decisions: [
      { t: "Criterion-level reasoning", chose: "Evaluate each criterion separately with a four-value verdict.", cost: "Many more LLM calls per patient than ranking by similarity." },
      { t: "Two model sizes", chose: "Llama 3.1 8B for extraction, Llama 3.3 70B for reasoning.", cost: "Two prompts to maintain, but cheaper extraction." },
      { t: "Documented scoring formula", chose: "Pass rate minus an uncertainty penalty plus a phase 2/3 bonus, zeroed on any FAIL.", cost: "Less adaptive than a learned ranker, but every rank can be explained." }
    ],
    delivery: [
      "Packaged as a command-line tool (ctmatch) and a notebook, runnable with one free key.",
      "Four built-in synthetic patients (NSCLC, breast, colorectal, healthy volunteer) run end to end."
    ],
    impact: {
      head: ["Measure", "Before", "After"],
      rows: [
        ["Eligibility output", "match / no match", "PASS · FAIL · UNCERTAIN · MISSING_DATA per criterion"],
        ["Missing data", "silent exclusion", "a 'tests to order' plan"],
        ["LLM calls on trials the patient cannot enter", "one per trial", "0 (deterministic pre-filter)"],
        ["Clinician-judged accuracy", "—", "Not measured yet"]
      ]
    },
    lessons: {
      worked: ["Making uncertainty explicit: MISSING_DATA is the most useful verdict for a physician."],
      change: ["Add tests and a measured evaluation from the start; the repo has neither yet."],
      next: ["Build a clinician-reviewed evaluation set.", "Measure how many trials the pre-filter removes."]
    }
  },

  "pharmadash": {
    summary: "Independent project, built solo. PharmaDash is my bi-weekly pharma market-intelligence newsletter on LinkedIn, plus the Python agent I built to research, draft and fact-check it. Seven issues and 13 interactive dashboards have been published; the agent keeps every number in a claims ledger and refuses to build a dashboard with a figure that isn't in it.",
    context: {
      text: "Pharma news moves fast and numbers get copied wrong between articles. A newsletter that leads with dashboards needs every figure traceable to a source, and drafting an issue by hand is slow.",
      baseline: [
        ["Number checking", "by hand"],
        ["Dashboard figures", "no link to a source"],
        ["Issues published", "7, with 13 dashboards"]
      ]
    },
    constraints: [
      ["Never auto-publish", "The agent leaves drafts; a human reads the fact-check report and posts."],
      ["Traceability", "Every number needs a source link, an as-of date and a status."],
      ["Budget", "$0: Groq free tier across 3 models with token budgeting."],
      ["Sources", "Public only: RSS feeds, SEC EDGAR, openFDA, ClinicalTrials.gov."]
    ],
    archNote: "A claims ledger sits at the centre: research writes to it; dashboards and the article read from it; code checks against it.",
    decisions: [
      { t: "Ledger over prompt instructions", chose: "Numbers are data with a status (verified, single-source, conflict, unverified).", cost: "More plumbing than asking the model to 'be accurate', but checkable." },
      { t: "Code checks the AI", chose: "Numbers, percentages, multipliers and deal wording are re-checked in code.", cost: "Rewrites slow the run down, but flagged sentences can't slip through." },
      { t: "Standalone HTML dashboards", chose: "Self-contained HTML/SVG files instead of a BI tool.", cost: "No live data refresh, but they embed anywhere, including this site." }
    ],
    delivery: [
      "typer CLI: discover, produce, verify, dashboard, with --resume after quota stops.",
      "54 tests across 9 pytest files, with fixture-based dry runs that use no quota.",
      "Playwright screenshots at 3 viewport widths (1060, 780, 390 px) check every dashboard."
    ],
    impact: {
      head: ["Measure", "Before", "After"],
      rows: [
        ["Dashboard figures traced to a ledger claim", "no check", "required; otherwise the dashboard is rejected"],
        ["LLM cost per run", "—", "$0 on the free tier (≈ $0.07 at paid rates for a 345,589-token run)"],
        ["Published output", "—", "7 issues · 13 interactive dashboards"],
        ["Automated tests", "0", "54"]
      ]
    },
    lessons: {
      worked: ["Treating numbers as data with statuses rather than text."],
      change: ["The first real run produced no ledger claims, so the research step needs more work before it can be trusted unattended."],
      next: ["Improve research recall, then measure time saved per issue."]
    }
  },

  "denialguard": {
    summary: "Independent project, built solo. I built a denial-prevention analytics system for simulated UAE hospital claims: a SQL revenue-cycle KPI layer, a 13-rule claim scrubber against a LightGBM model, a payer change detector and a 2-page Power BI dashboard. The headline result: machine learning adds only about 5% over a good rule set, measured in AED recovered per coder hour.",
    context: {
      text: "Every hospital already runs a claim scrubber. A revenue-cycle director needs to know where denied money goes, which claims coders should review today, and when a payer quietly changes its rules. Most portfolio projects report only an AUC, which doesn't answer any of those questions.",
      baseline: [
        ["Net billed (simulated, 24 months)", "AED 41.1M"],
        ["Initially denied", "13.1% of net billed"],
        ["Rule scrubber", "AUC 0.846, AED 375 per coder hour"],
        ["Naive change rule", "2.1 false alarms a month"]
      ]
    },
    constraints: [
      ["Data", "No public Gulf claim-level data exists, so claims are simulated in the published DHA eClaimLink format."],
      ["Licensing", "CMS NCCI / MUE files contain AMA-licensed CPT codes: downloaded at run time, never committed."],
      ["Regulation", "Payment timeliness checked against Dubai's PD-05-2025 directive (archived official text)."],
      ["Timeline", "A 6-day core build."]
    ],
    archNote: "SQL is the core: KPIs, leakage and payer scorecards live in DuckDB; models and Power BI read from it.",
    decisions: [
      { t: "Measure in AED, not AUC", chose: "The headline is AED recovered per coder hour under a fixed review capacity.", cost: "Depends on review assumptions (minutes per line, fix rates), which are stated." },
      { t: "Line-level simulation with a sealed answer key", chose: "Real payers deny lines, not claims; only the scoring step reads the key.", cost: "A heavier generator, but a known best-achievable AUC (0.916)." },
      { t: "Cut the extras", chose: "Dropped survival models, decoys and a Streamlit app to ship the core.", cost: "Less breadth; median days to payment in SQL instead." }
    ],
    delivery: [
      "One command rebuilds everything in about 75 seconds; two full runs agree on all 713 metrics.",
      "39 tests, including a leakage test (features unchanged when outcomes are flipped) and an answer-key isolation test.",
      "Power BI built on an 8-table star schema; 274 of 274 DAX values matched the SQL layer."
    ],
    impact: {
      head: ["Measure", "Baseline", "Result"],
      rows: [
        ["AED recovered per coder hour", "Rules: 375", "LightGBM: 393 (+19, CI +11 to +28)"],
        ["Denial-risk AUC (holdout)", "Rules: 0.846", "LightGBM: 0.902 (best achievable 0.916)"],
        ["False alarms per month, payer change", "Naive rule: 2.1", "CUSUM: 0.35"],
        ["Revenue still lost after resubmission", "—", "AED 4.14M (10.1%), 86% avoidable"]
      ]
    },
    lessons: {
      worked: ["Reporting a small ML uplift honestly: it is the finding."],
      change: ["The missed effect (a poorly documenting doctor) was masked by a facility effect; compare clinicians within facilities."],
      next: ["Resubmission prioritisation model; Kitagawa decomposition; a pre-submission checker app."]
    }
  },

  "insurer-benchmark": {
    summary: "Independent project, built solo. I built a medical-segment benchmark of 7 Saudi health insurers from 30 financial filings, using PDF extraction, OCR for scanned pages, reconciliation, DuckDB SQL views and a Power BI dashboard. The headline: segment figures re-rank the market, and Walaa goes from a 58% whole-company loss ratio to 119% on its medical book.",
    context: {
      text: "Only Bupa Arabia is a medical-only insurer; the others also sell motor and property cover. Comparing whole-company loss ratios therefore isn't a health-insurance benchmark, yet those are the numbers most commonly quoted.",
      baseline: [
        ["Whole-company loss ratios", "58% to 98%"],
        ["Medical-only insurers in the group", "1 of 7"],
        ["Filings to extract", "30 (some scanned images)"]
      ]
    },
    constraints: [
      ["Traceability", "Every value must trace to a file and page."],
      ["No estimation", "If a filing has no medical segment, the insurer stays whole-company only."],
      ["Access", "Filings downloaded by hand; exchange and IR pages block scripted downloads."],
      ["Accounting", "All periods under IFRS 17; ratio definitions documented per insurer."]
    ],
    archNote: "Extraction feeds a long table of values with source pages; SQL views and Power BI read only from that.",
    decisions: [
      { t: "Medical segment over whole company", chose: "Built the panel at insurer × period × segment.", cost: "No medical expense or combined ratio, because insurers don't allocate other expenses to segments." },
      { t: "Cut the heavy statistics", chose: "Dropped panel regression, structural-break tests and clustering.", cost: "Less 'advanced', but appropriate for 7 insurers and few periods." },
      { t: "No-estimate rule for UAE", chose: "UAE insurers without a medical-only segment were screened, not added.", cost: "No UAE coverage yet." }
    ],
    delivery: [
      "One script (run_all.ps1) rebuilds every output and runs the tests; a full rebuild reproduced the panel identically.",
      "OCR results cached so later runs are fast.",
      "Power BI DAX results checked against the SQL views for all 7 insurers."
    ],
    impact: {
      head: ["Measure", "Before", "After"],
      rows: [
        ["Walaa loss ratio", "Whole company: 58.4%", "Medical: 119.4%"],
        ["Extraction errors in a random audit", "—", "0 of 52 (95% upper bound 6.9%)"],
        ["Segment totals reconciled to statements", "—", "57 periods"],
        ["Full-year figures matching Milliman", "—", "24 of 24"]
      ]
    },
    lessons: {
      worked: ["Reconciliation tests caught extraction issues before they reached the numbers."],
      change: ["Collect more periods per insurer; Tawuniya's missing full-year filings blocked a forecast."],
      next: ["Screen more UAE insurers (Daman, Orient) for medical segments."]
    }
  },

  "devicewatch": {
    summary: "Independent project, built solo. I built a DuckDB pipeline over 2.55 million FDA device adverse-event reports and replayed safety signals month by month, using only data available at the time, against 279 recalls. The headline is a negative result: the signals flag recalls early about as often as they flag random dates.",
    context: {
      text: "Post-market surveillance teams want early warning of device problems. Many adverse-event analyses quietly use reports that arrived after the event they claim to predict, which overstates how early a signal fires.",
      baseline: [
        ["Simple rule: count above 12-month mean + 2 SD", "flags 72.8% of recalls, precision 0.309"],
        ["Reports processed", "2,548,521 (2015–2026)"],
        ["Recall events", "279"]
      ]
    },
    constraints: [
      ["No hindsight", "Each month uses only reports received by then; a test proves it."],
      ["API limits", "openFDA caps paging, so data is pulled in monthly windows."],
      ["Data quality", "MAUDE is voluntary and has no usage denominator."],
      ["Timeline", "A 4-day core build."]
    ],
    archNote: "Raw → clean → signal → backtest, all in SQL, with a random-date null test at the end.",
    decisions: [
      { t: "As-of replay", chose: "Recompute every statistic as of each month.", cost: "Far more computation and complexity than a one-off analysis." },
      { t: "Random-date null test", chose: "Move every recall to 200 random dates to test timing.", cost: "It deflated the headline result, which is the point." },
      { t: "Ship the core", chose: "Dropped the LLM narrative classifier and app.", cost: "No failure-mode text analysis yet." }
    ],
    delivery: [
      "One command rebuilds the database from raw data in about 1.5 minutes.",
      "25 tests, including a no-future-data test that fails on an injected leak.",
      "Counts reconcile to the live API within 30 reports per product code."
    ],
    impact: {
      head: ["Measure", "Baseline (2-SD rule)", "PRR/ROR signals"],
      rows: [
        ["Recalls flagged in advance", "72.8%", "78.1%"],
        ["Same, on random dates (null)", "71.6%", "75.3% (p = 0.08)"],
        ["Share of firm-months firing", "17%", "72%"],
        ["Precision of matured alerts", "0.309", "0.261"]
      ]
    },
    lessons: {
      worked: ["The null test: without it the 78% headline would have been misleading."],
      change: ["One firm files 86% of infusion-pump reports, so comparing against competitors breaks; compare each firm with its own history."],
      next: ["Negative-binomial trend test and CUSUM; exclude the unknown-firm group."]
    }
  },

  "fair-targets": {
    summary: "Independent project, built solo. I built a simulated GCC pharma affiliate (calibrated to public data) to test Ramadan-aware forecasting and whether sales targets are fair. A Hijri-calendar LightGBM cut forecast error from 27.0% to 10.4% WAPE, and a probability-based fairness test flagged all 5 planted unfair territories.",
    context: {
      text: "Ramadan moves about 11 days earlier each Gregorian year, so a model that learns 'March is weak' is wrong the next year. 'Last year + X%' targets punish reps after a strong year. Rep-level data is confidential everywhere, so the methods are tested on a calibrated simulation.",
      baseline: [
        ["Seasonal naive forecast", "27.0% WAPE"],
        ["Gregorian-only LightGBM in Ramadan months", "12.1% WAPE"],
        ["Raw distributor feed", "29,134 messy rows"]
      ]
    },
    constraints: [
      ["Data honesty", "Everything simulated, calibrated to GASTAT, IDF and SFDA data; stated on line one."],
      ["Blind scoring", "Only the final step may read the hidden answer key; a test enforces it."],
      ["Reproducibility", "One seed reproduces every number."],
      ["Timeline", "A 5-day plan."]
    ],
    archNote: "A seeded generator feeds a SQL warehouse; forecasts drive target percentiles; a scorecard grades it all.",
    decisions: [
      { t: "Simulate, calibrated", chose: "A fictional affiliate built on real population, prevalence and price data.", cost: "Results show method performance, not real-world accuracy." },
      { t: "Fairness as probability", chose: "A target is fair if each rep has a similar chance of hitting it.", cost: "Depends on calibrated forecast ranges, which turned out too narrow." },
      { t: "Budget scaling added after run 1", chose: "Scaled forecasts to the national budget.", cost: "A change made after seeing results, so it is disclosed in the memo." }
    ],
    delivery: [
      "Runs end to end in about a minute; 51 tests.",
      "SQL validation proved the fact table equals the true ledger to the cent.",
      "Power BI dashboard passed 22 of 22 checks against the warehouse."
    ],
    impact: {
      head: ["Measure", "Baseline", "Result"],
      rows: [
        ["Forecast WAPE (1–3 months)", "Seasonal naive: 27.0%", "Hijri-aware LightGBM: 10.4%"],
        ["WAPE in Ramadan / Eid months", "Gregorian-only: 12.1%", "Hijri-aware: 10.3%"],
        ["Planted unfair territories flagged", "First run: 1 of 5", "With budget scaling: 5 of 5 (23% precision)"],
        ["Planted effects recovered", "—", "5 of 6"]
      ]
    },
    lessons: {
      worked: ["A hidden answer key made 'did the model find it?' a measurable question."],
      change: ["Calibrate 12-month forecast intervals: only 15% of actuals fell inside P10–P90."],
      next: ["Results across several seeds; hierarchical reconciliation."]
    }
  },

  "sfda-drug-prices": {
    summary: "Independent project, built solo. I scraped, cleaned and modelled the list prices of 8,171 drugs registered with Saudi Arabia's SFDA, reproduced the cleaning in SQL, and tested what drives price differences. The headline: unbranded drugs list about 5% below brand-named equivalents, and competition doesn't change that gap.",
    context: {
      text: "Pricing and market-access teams compare a product with its comparators. The SFDA list is public but only as paginated web pages, with no pack size or manufacturer in the list view.",
      baseline: [
        ["Dosage-group median price model", "RMSE 2.05 (log), R² 0.09"],
        ["List pages", "460 (413 returned data)"],
        ["Rows parsed", "8,246"]
      ]
    },
    constraints: [
      ["Site terms", "Terms are ambiguous on automated access: throttled, cached, private analysis; raw data not republished."],
      ["Politeness", "One request every 2.5 seconds."],
      ["Data gaps", "No pack size, strength unit, manufacturer or ATC class in the list."]
    ],
    archNote: "Scrape → parse → clean → features → statistics → models, with SQL reproducing the cleaning.",
    decisions: [
      { t: "Validate on unseen molecules", chose: "GroupKFold by molecule.", cost: "Lower scores (R² 0.23) than random folds allow (a molecule-median baseline reaches 0.72 there), but honest about pricing a new molecule." },
      { t: "Like-for-like ratio over regression coefficient", chose: "Compare within molecule, form and strength.", cost: "Fewer usable cells (247), but no confounding across molecules." },
      { t: "Skip JavaScript detail pages", chose: "List pages only.", cost: "No pack size, so per-pack prices can mislead." }
    ],
    delivery: [
      "Resumable scraper with caching; 47 tests including SQL-vs-pandas reconciliation.",
      "A data-quality table logs every dropped row."
    ],
    impact: {
      head: ["Measure", "Baseline", "Result"],
      rows: [
        ["Price model on unseen molecules (log RMSE)", "Dosage-group median: 2.05", "LightGBM: 1.89"],
        ["Variance explained (R²)", "0.09", "0.23"],
        ["Unbranded vs brand-named, like for like", "—", "median ratio 0.95 (CI 0.95–1.00)"],
        ["Effect of competition on the gap", "—", "none (Spearman p = 0.996)"]
      ]
    },
    lessons: {
      worked: ["A hand-check of my own flag, which showed most 'brand-named' rows are branded generics."],
      change: ["Scrape detail pages for pack size to price per unit."],
      next: ["Add manufacturer and ATC class; separate originators properly."]
    }
  }
};
