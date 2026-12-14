import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const BASE = process.argv[2] || "http://127.0.0.1:3000";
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
  <p class="sub">Zero-cost full-stack architecture uniting Next.js App Router, SQLite, offline Python/NumPy ML, live GitHub Proof-of-Work audit, 12-month Digital Twin, and optional Gemini 4 Hydrogen.</p>
  <div class="grid">
    <div class="col">
      <div class="col-title">1. Presentation Tier (Next.js 16 + Tailwind)</div>
      <div class="box"><strong>Overview &amp; Student Management</strong><span>Cohort KPIs, SVG risk donut, CRUD &amp; CSV export</span></div>
      <div class="box"><strong>AI Digital Twin &amp; Multi-Engine Copilot</strong><span>12-month trajectory chart, ROI matrix &amp; SOP/Outreach draft</span></div>
      <div class="box"><strong>GitHub Proof-of-Work &amp; ATS Resume Lab</strong><span>Live repo audit vs. claimed skills &amp; bullet rewriter</span></div>
      <div class="box"><strong>Predictor, Admissions, Careers &amp; Voice Lab</strong><span>What-If sliders, Web Speech mic, WPM &amp; STAR probing</span></div>
    </div>
    <div class="arrow">→</div>
    <div class="col">
      <div class="col-title">2. API &amp; Intelligence Tier (11 REST Routes)</div>
      <div class="box"><strong>/api/copilot &amp; /api/trajectory</strong><span>Multi-engine reasoning trace &amp; 12-month curve simulation</span></div>
      <div class="box"><strong>/api/github-audit &amp; /api/careers</strong><span>Live GitHub REST verification &amp; multi-factor skill fit</span></div>
      <div class="box"><strong>/api/predict &amp; /api/admissions</strong><span>Standardized Ridge + Logistic inference &amp; cutoff advisor</span></div>
      <div class="box"><strong>/api/resume, /api/learning-path, /api/interview</strong><span>ATS parser, 4-week roadmap &amp; WPM/filler/STAR scorer</span></div>
    </div>
    <div class="arrow">→</div>
    <div class="col">
      <div class="col-title">3. Data, ML &amp; External Integration Tier</div>
      <div class="box"><strong>SQLite (Node built-in node:sqlite)</strong><span>WAL mode tables: students, learning_tasks, interviews, resumes</span></div>
      <div class="box"><strong>Trained ML Artifacts (ml/artifacts/)</strong><span>1,500-row dataset -> 5-fold CV weights JSON</span></div>
      <div class="box"><strong>GitHub Public API + @google/genai</strong><span>Live repo proof-of-work + gemini-4-hydrogen with $0 fallback</span></div>
    </div>
  </div>
  <div class="footer">
    <div class="pill"><strong>Proof-of-Work Verification:</strong> Cross-checks claimed resume skills against real public GitHub repositories.</div>
    <div class="pill"><strong>12-Month Digital Twin:</strong> Simulates score lift, risk reduction &amp; 3-track career ROI curves.</div>
    <div class="pill"><strong>Grounded Multi-Engine Copilot:</strong> Exposes an explicit 4-engine evidence trace on every recommendation.</div>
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

  // 2. AI Digital Twin & Multi-Engine Copilot (standout!)
  await page.goto(`${BASE}/?tab=digital-twin`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(OUT_DIR, "02_ai_digital_twin_copilot.png") });

  // 3. GitHub Proof-of-Work Verifier (standout!)
  await page.goto(`${BASE}/?tab=github-audit`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1800);
  await page.screenshot({ path: path.join(OUT_DIR, "03_github_proof_of_work.png") });

  // 4. Explainable Performance Predictor
  await page.goto(`${BASE}/?tab=predictor`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT_DIR, "04_performance_predictor.png") });

  // 5. Admission Assistant (live Q&A)
  await page.goto(`${BASE}/?tab=admissions`, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: /Get Guidance/i }).click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT_DIR, "05_admission_assistant.png") });

  // 6. Resume Analyzer (live ATS audit)
  await page.goto(`${BASE}/?tab=resume`, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: /Run ATS & Impact Audit/i }).click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT_DIR, "06_resume_analyzer.png") });

  // 7. Learning Path Generator
  await page.goto(`${BASE}/?tab=learning-path`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT_DIR, "07_learning_path_generator.png") });

  // 8. Voice & Rubric Interview Prep (live evaluation with WPM + follow-up probe!)
  await page.goto(`${BASE}/?tab=interview`, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: /Evaluate Response/i }).click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT_DIR, "08_interview_prep_assistant.png") });

  // Remove old retired filenames if present
  for (const oldName of ["02_student_management.png", "06_career_recommendations.png"]) {
    const oldPath = path.join(OUT_DIR, oldName);
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
  }

  // Re-render updated architecture diagram
  const diagPage = await browser.newPage({ viewport: { width: 1400, height: 660 } });
  await diagPage.setContent(ARCH_HTML);
  await diagPage.waitForTimeout(200);
  await diagPage.screenshot({ path: path.join(DOCS_DIR, "architecture_diagram.png") });

  await browser.close();
  console.log("Captured 8 updated standout screenshots and architecture diagram.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
