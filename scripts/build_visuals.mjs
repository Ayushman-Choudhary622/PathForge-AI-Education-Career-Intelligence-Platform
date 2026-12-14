import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const DOCS_DIR = path.resolve("docs");
const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

const JOURNEY_FLOW_HTML = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font-family: 'Segoe UI', system-ui, sans-serif; background: #ffffff; color: #0f172a; padding: 24px; }
  .canvas { width: 1350px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 18px; padding: 28px; }
  .header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 22px; }
  h1 { margin: 0; font-size: 22px; font-weight: 800; color: #0f172a; }
  .sub { margin: 4px 0 0; font-size: 13px; color: #475569; }
  .badge { background: #dbeafe; color: #1d4ed8; font-size: 11px; font-weight: 700; padding: 6px 12px; border-radius: 999px; border: 1px solid #bfdbfe; }
  .row { display: grid; grid-template-columns: 1fr 44px 1fr 44px 1.25fr 44px 1fr; align-items: center; }
  .node { background: #ffffff; border: 2px solid #cbd5e1; border-radius: 14px; padding: 16px; min-height: 230px; display: flex; flex-direction: column; justify-content: space-between; }
  .node.blue { border-color: #3b82f6; background: #eff6ff; }
  .node.emerald { border-color: #10b981; background: #ecfdf5; }
  .node.amber { border-color: #f59e0b; background: #fffbeb; }
  .node.indigo { border-color: #6366f1; background: #eef2ff; }
  .step { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; }
  .blue .step { color: #1d4ed8; }
  .emerald .step { color: #047857; }
  .amber .step { color: #b45309; }
  .indigo .step { color: #4338ca; }
  .title { font-size: 16px; font-weight: 800; margin: 6px 0 10px; color: #0f172a; }
  .list { list-style: none; padding: 0; margin: 0; font-size: 12px; color: #334155; }
  .list li { background: rgba(255,255,255,0.88); border: 1px solid rgba(148,163,184,0.35); border-radius: 7px; padding: 6px 9px; margin-bottom: 6px; font-weight: 600; }
  .list li:last-child { margin-bottom: 0; }
  .arrow { text-align: center; font-size: 26px; font-weight: 900; color: #2563eb; }
  .loop { margin-top: 18px; background: #ffffff; border: 1px dashed #64748b; border-radius: 10px; padding: 10px 16px; display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: #334155; }
  .loop strong { color: #0f172a; }
</style>
</head>
<body>
<div class="canvas">
  <div class="header">
    <div>
      <h1>How PathForge AI Works — End-to-End Student &amp; Career Flow</h1>
      <p class="sub">One shared student record dynamically powers all 7 Problem Statement 01 intelligence modules.</p>
    </div>
    <div class="badge">CLOSED-LOOP INTELLIGENCE</div>
  </div>

  <div class="row">
    <div class="node blue">
      <div>
        <div class="step">Step 1 · Capture</div>
        <div class="title">Student Profile (SQLite)</div>
        <ul class="list">
          <li>GPA, Attendance &amp; Mock Scores</li>
          <li>Study Hours, Sleep &amp; Backlogs</li>
          <li>Technical Skills &amp; Interests</li>
          <li>CSV Cohort Export &amp; Search</li>
        </ul>
      </div>
    </div>

    <div class="arrow">➜</div>

    <div class="node emerald">
      <div>
        <div class="step">Step 2 · Predict</div>
        <div class="title">Explainable ML Engine</div>
        <ul class="list">
          <li>Ridge Regression (R² = 0.8988)</li>
          <li>Predicted Score + 90% CI</li>
          <li>Risk Classifier (97.1% Acc)</li>
          <li>Exact Point Drivers (+/- pts)</li>
        </ul>
      </div>
    </div>

    <div class="arrow">➜</div>

    <div class="node amber">
      <div>
        <div class="step">Step 3 · Verify &amp; Simulate</div>
        <div class="title">Standout AI Differentiators</div>
        <ul class="list">
          <li>12-Month Digital Twin &amp; ROI</li>
          <li>Live GitHub Proof-of-Work Audit</li>
          <li>Multi-Engine Copilot + SOP Draft</li>
          <li>Voice Mic, WPM &amp; STAR Probing</li>
        </ul>
      </div>
    </div>

    <div class="arrow">➜</div>

    <div class="node indigo">
      <div>
        <div class="step">Step 4 · Act</div>
        <div class="title">4-Week Adaptive Roadmap</div>
        <ul class="list">
          <li>Priority Backlog &amp; Weak Alerts</li>
          <li>Weekly Time-Budgeted Sprints</li>
          <li>Interactive Task Checklists</li>
          <li>Persisted Progress Tracking</li>
        </ul>
      </div>
    </div>
  </div>

  <div class="loop">
    <span><strong>Feedback Loop:</strong> Completing roadmap sprints or simulating higher mock scores updates predictions, admission fit, and career readiness immediately.</span>
    <span><strong>Cost: $0.00</strong> · Runs 100% offline or with free Gemini API</span>
  </div>
</div>
</body>
</html>`;

const AI_DECISION_FLOW_HTML = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font-family: 'Segoe UI', system-ui, sans-serif; background: #ffffff; color: #0f172a; padding: 24px; }
  .canvas { width: 1350px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 18px; padding: 28px; }
  h1 { margin: 0 0 4px; font-size: 22px; font-weight: 800; }
  .sub { margin: 0 0 22px; font-size: 13px; color: #475569; }
  .diagram { display: grid; grid-template-columns: 240px 44px 310px 44px 300px 44px 290px; align-items: center; }
  .box { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 12px; padding: 14px; }
  .box h3 { margin: 0 0 6px; font-size: 14px; color: #0f172a; }
  .box p { margin: 0; font-size: 12px; color: #475569; line-height: 1.45; }
  .tag { display: inline-block; font-size: 10px; font-weight: 700; text-transform: uppercase; padding: 3px 8px; border-radius: 999px; margin-bottom: 8px; }
  .t-blue { background: #dbeafe; color: #1e40af; }
  .t-green { background: #d1fae5; color: #065f46; }
  .t-purple { background: #e0e7ff; color: #3730a3; }
  .t-slate { background: #e2e8f0; color: #334155; }
  .arrow { text-align: center; font-size: 24px; font-weight: 800; color: #2563eb; }
  .split { display: flex; flex-direction: column; gap: 14px; }
  .branch-a { border-color: #6366f1; background: #eef2ff; }
  .branch-b { border-color: #10b981; background: #ecfdf5; }
</style>
</head>
<body>
<div class="canvas">
  <h1>Zero-Hallucination Hybrid AI Decision Flowchart</h1>
  <p class="sub">Every generative request is grounded in verified SQLite student records and deterministic ML / ATS outputs, with instant local fallback.</p>
  <div class="diagram">
    <div class="box">
      <span class="tag t-blue">1. User Action</span>
      <h3>Student Query / Audit</h3>
      <p>What-If slider, Admission question, Resume paste, or Mock Interview answer.</p>
    </div>
    <div class="arrow">➜</div>
    <div class="box">
      <span class="tag t-slate">2. Grounding Layer</span>
      <h3>SQLite + Deterministic ML</h3>
      <p>Fetches verified GPA, backlogs &amp; computes Ridge score, ATS match, or STAR rubric locally first.</p>
    </div>
    <div class="arrow">➜</div>
    <div class="split">
      <div class="box branch-a">
        <span class="tag t-purple">Path A · GEMINI_API_KEY Set</span>
        <h3>@google/genai (gemini-4-hydrogen)</h3>
        <p>Generates concise natural-language coaching strictly grounded in Step 2 metrics.</p>
      </div>
      <div class="box branch-b">
        <span class="tag t-green">Path B · No Key / Offline ($0)</span>
        <h3>Deterministic Analytical Advisor</h3>
        <p>Returns calibrated rule &amp; rubric guidance in &lt;5ms with zero API dependency.</p>
      </div>
    </div>
    <div class="arrow">➜</div>
    <div class="box">
      <span class="tag t-blue">4. Verified Output</span>
      <h3>Explainable UI + SQLite Log</h3>
      <p>Renders score, transparent attribution, engine badge, and persists session history.</p>
    </div>
  </div>
</div>
</body>
</html>`;

async function main() {
  fs.mkdirSync(DOCS_DIR, { recursive: true });
  const browser = await chromium.launch({
    executablePath: EDGE_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"],
  });

  const page = await browser.newPage({ viewport: { width: 1400, height: 520 } });
  await page.setContent(JOURNEY_FLOW_HTML);
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(DOCS_DIR, "flowchart_user_journey.png") });

  await page.setViewportSize({ width: 1400, height: 470 });
  await page.setContent(AI_DECISION_FLOW_HTML);
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(DOCS_DIR, "flowchart_ai_decision.png") });

  await browser.close();
  console.log("Generated flowchart_user_journey.png and flowchart_ai_decision.png");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
