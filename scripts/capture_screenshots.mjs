import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const BASE = process.argv[2] || "http://127.0.0.1:3011";
const OUT_DIR = path.resolve("screenshots");
const DOCS_DIR = path.resolve("docs");

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

const ARCH_HTML = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  body { margin: 0; font-family: 'Segoe UI', system-ui, sans-serif; background: #ffffff; color: #0f172a; padding: 32px; }
  .wrap { width: 1320px; border: 1px solid #e2e8f0; border-radius: 16px; padding: 28px; background: #f8fafc; }
  h1 { margin: 0 0 4px; font-size: 22px; color: #0f172a; }
  p.sub { margin: 0 0 24px; font-size: 13px; color: #475569; }
  .grid { display: grid; grid-template-columns: 1fr 48px 1.15fr 48px 1fr; align-items: stretch; gap: 0; }
  .col { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 18px; }
  .col-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #2563eb; margin-bottom: 12px; }
  .box { border: 1px solid #e2e8f0; background: #f8fafc; border-radius: 8px; padding: 10px 12px; margin-bottom: 10px; }
  .box:last-child { margin-bottom: 0; }
  .box strong { display: block; font-size: 13px; color: #0f172a; }
  .box span { display: block; font-size: 11px; color: #475569; margin-top: 2px; }
  .arrow { display: flex; align-items: center; justify-content: center; font-size: 24px; color: #2563eb; font-weight: bold; }
  .footer { margin-top: 18px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
  .pill { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 10px 12px; font-size: 12px; color: #1e3a8a; }
</style>
</head>
<body>
<div class="wrap">
  <h1>PathForge — System Architecture (PS-01 Education &amp; Career Intelligence)</h1>
  <p class="sub">Zero-cost full-stack architecture uniting Next.js App Router, SQLite persistence, offline Python/NumPy ML weights, and optional Gemini 4 Hydrogen coaching.</p>
  <div class="grid">
    <div class="col">
      <div class="col-title">1. Presentation Tier (Next.js 16 + Tailwind)</div>
      <div class="box"><strong>Command Center Overview</strong><span>Cohort KPIs, SVG risk donut &amp; stream readiness</span></div>
      <div class="box"><strong>Student Management Console</strong><span>Search, stream filter, CRUD &amp; CSV report export</span></div>
      <div class="box"><strong>ML Predictor &amp; What-If UI</strong><span>10 live sliders + feature attribution bars</span></div>
      <div class="box"><strong>Career, Admission, Resume &amp; Interview Labs</strong><span>Interactive roadmaps, ATS audit &amp; STAR timer</span></div>
    </div>
    <div class="arrow">→</div>
    <div class="col">
      <div class="col-title">2. API &amp; Intelligence Tier (TypeScript)</div>
      <div class="box"><strong>/api/students &amp; /api/health</strong><span>CRUD operations, CSV readiness &amp; health telemetry</span></div>
      <div class="box"><strong>/api/predict (Inference Engine)</strong><span>Standardized Ridge Regression + Logistic Risk</span></div>
      <div class="box"><strong>/api/admissions &amp; /api/careers</strong><span>Cutoff probability &amp; multi-factor skill-gap matcher</span></div>
      <div class="box"><strong>/api/resume, /api/learning-path, /api/interview</strong><span>ATS parser, 4-week planner &amp; STAR rubric scorer</span></div>
    </div>
    <div class="arrow">→</div>
    <div class="col">
      <div class="col-title">3. Data, ML &amp; Generative Tier</div>
      <div class="box"><strong>SQLite (Node built-in node:sqlite)</strong><span>WAL mode tables: students, learning_tasks, interviews, resumes</span></div>
      <div class="box"><strong>Trained ML Artifacts (ml/artifacts/)</strong><span>1,500-row dataset -> 5-fold CV weights JSON</span></div>
      <div class="box"><strong>@google/genai (Optional Free Tier)</strong><span>gemini-4-hydrogen Interactions API + local fallback</span></div>
    </div>
  </div>
  <div class="footer">
    <div class="pill"><strong>Zero External Paid Infra:</strong> Runs cleanly on localhost or Vercel with zero credit card or paid DB.</div>
    <div class="pill"><strong>Explainable Predictions:</strong> Every predicted score returns exact point attribution per feature.</div>
    <div class="pill"><strong>Resilient Hybrid AI:</strong> Deterministic engines ensure 100% availability even without API keys.</div>
  </div>
</div>
</body>
</html>`;

const ML_HTML = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  body { margin: 0; font-family: 'Segoe UI', system-ui, sans-serif; background: #ffffff; color: #0f172a; padding: 32px; }
  .wrap { width: 1320px; border: 1px solid #e2e8f0; border-radius: 16px; padding: 28px; background: #f8fafc; }
  h1 { margin: 0 0 4px; font-size: 22px; }
  p.sub { margin: 0 0 24px; font-size: 13px; color: #475569; }
  .flow { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
  .card { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 16px; }
  .step { font-size: 11px; font-weight: 700; color: #059669; text-transform: uppercase; letter-spacing: 0.06em; }
  .card h2 { margin: 6px 0 8px; font-size: 15px; }
  .card p { margin: 0; font-size: 12px; color: #475569; line-height: 1.5; }
  .metrics { margin-top: 20px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
  .metric { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; }
  .metric .k { font-size: 11px; color: #64748b; text-transform: uppercase; }
  .metric .v { font-size: 24px; font-weight: 700; color: #2563eb; margin-top: 4px; font-family: Consolas, monospace; }
</style>
</head>
<body>
<div class="wrap">
  <h1>PathForge — Reproducible ML Training &amp; Inference Pipeline</h1>
  <p class="sub">Offline Python/NumPy training with 5-fold cross-validation exporting standardized weights for sub-millisecond TypeScript inference.</p>
  <div class="flow">
    <div class="card">
      <div class="step">Stage 1 · Dataset Generation</div>
      <h2>1,500 Student Records</h2>
      <p>Seeded simulation across 5 academic streams with 10 behavioral &amp; academic features (GPA, attendance, mocks, study hours, sleep, backlogs).</p>
    </div>
    <div class="card">
      <div class="step">Stage 2 · 5-Fold Cross-Validation</div>
      <h2>Ridge &amp; Logistic Training</h2>
      <p>Standardized Ridge Regression (L2 alpha=1.5) predicts exam score; L2 Logistic Classifier predicts early-warning risk probability.</p>
    </div>
    <div class="card">
      <div class="step">Stage 3 · Artifact Export</div>
      <h2>JSON Weight Serialization</h2>
      <p>Exports z-score means, stds, bias, coefficients, feature importance, and CV benchmarks into ml/artifacts/model_weights.json.</p>
    </div>
    <div class="card">
      <div class="step">Stage 4 · Live Inference &amp; XAI</div>
      <h2>Real-Time Feature Attribution</h2>
      <p>TypeScript predictor computes score, 90% confidence interval, risk tier, and exact per-feature point drivers in &lt;1ms.</p>
    </div>
  </div>
  <div class="metrics">
    <div class="metric"><div class="k">5-Fold CV R² (Score)</div><div class="v">0.8988</div></div>
    <div class="metric"><div class="k">5-Fold CV RMSE</div><div class="v">4.12 pts</div></div>
    <div class="metric"><div class="k">Risk Classifier Accuracy</div><div class="v">97.13%</div></div>
    <div class="metric"><div class="k">Risk Classifier F1-Score</div><div class="v">0.8429</div></div>
  </div>
</div>
</body>
</html>`;

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(DOCS_DIR, { recursive: true });

  const browser = await chromium.launch({
    executablePath: EDGE_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"],
  });

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // 1. Overview
  await page.goto(`${BASE}/?tab=overview`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT_DIR, "01_overview_dashboard.png") });

  // 2. Student Management
  await page.goto(`${BASE}/?tab=students`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT_DIR, "02_student_management.png") });

  // 3. Performance Predictor
  await page.goto(`${BASE}/?tab=predictor`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT_DIR, "03_performance_predictor.png") });

  // 4. Admission Assistant (trigger live advisor response!)
  await page.goto(`${BASE}/?tab=admissions`, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: /Get Guidance/i }).click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT_DIR, "04_admission_assistant.png") });

  // 5. Resume Analyzer (trigger ATS audit!)
  await page.goto(`${BASE}/?tab=resume`, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: /Run ATS & Impact Audit/i }).click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT_DIR, "05_resume_analyzer.png") });

  // 6. Career Recommendations
  await page.goto(`${BASE}/?tab=careers`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT_DIR, "06_career_recommendations.png") });

  // 7. Learning Path Generator
  await page.goto(`${BASE}/?tab=learning-path`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT_DIR, "07_learning_path_generator.png") });

  // 8. Interview Prep Studio (trigger rubric evaluation!)
  await page.goto(`${BASE}/?tab=interview`, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: /Evaluate Response/i }).click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT_DIR, "08_interview_prep_assistant.png") });

  // Render crisp architecture & ML pipeline diagrams for documentation
  const diagPage = await browser.newPage({ viewport: { width: 1400, height: 660 } });
  await diagPage.setContent(ARCH_HTML);
  await diagPage.waitForTimeout(200);
  await diagPage.screenshot({ path: path.join(DOCS_DIR, "architecture_diagram.png") });

  await diagPage.setContent(ML_HTML);
  await diagPage.waitForTimeout(200);
  await diagPage.screenshot({ path: path.join(DOCS_DIR, "ml_pipeline_diagram.png") });

  await browser.close();
  console.log("Captured 8 screenshots and 2 architecture diagrams successfully.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
