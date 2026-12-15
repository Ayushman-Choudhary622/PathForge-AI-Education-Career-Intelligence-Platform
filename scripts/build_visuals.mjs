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
      <h1>How PathForge Works (From Student Marks to Career Plan)</h1>
      <p class="sub">One student profile stored in SQLite connects all 7 tools so advice stays accurate and personal.</p>
    </div>
    <div class="badge">FULL STUDENT WORKFLOW</div>
  </div>

  <div class="row">
    <div class="node blue">
      <div>
        <div class="step">Step 1 · Save Profile</div>
        <div class="title">Student Data (SQLite)</div>
        <ul class="list">
          <li>GPA, Attendance &amp; Mock Tests</li>
          <li>Study Hours, Sleep &amp; Backlogs</li>
          <li>Skills &amp; Career Interests</li>
          <li>Search, Filter &amp; CSV Export</li>
        </ul>
      </div>
    </div>

    <div class="arrow">➜</div>

    <div class="node emerald">
      <div>
        <div class="step">Step 2 · Predict</div>
        <div class="title">Marks &amp; Risk ML Model</div>
        <ul class="list">
          <li>Ridge Regression (R² = 0.8988)</li>
          <li>Expected Score Range</li>
          <li>Risk Warning (97.1% Acc)</li>
          <li>What Helps vs. Hurts (+/- pts)</li>
        </ul>
      </div>
    </div>

    <div class="arrow">➜</div>

    <div class="node amber">
      <div>
        <div class="step">Step 3 · Check &amp; Practice</div>
        <div class="title">Career &amp; Skill Tools</div>
        <ul class="list">
          <li>12-Month Goal Simulator</li>
          <li>GitHub Code Proof Checker</li>
          <li>College Cutoffs &amp; Resume Audit</li>
          <li>Voice &amp; Speed Interview Prep</li>
        </ul>
      </div>
    </div>

    <div class="arrow">➜</div>

    <div class="node indigo">
      <div>
        <div class="step">Step 4 · Take Action</div>
        <div class="title">4-Week Study Plan</div>
        <ul class="list">
          <li>Alerts for Weak Areas</li>
          <li>Weekly Study Hour Budget</li>
          <li>Interactive Task Checkboxes</li>
          <li>Saved Progress in Database</li>
        </ul>
      </div>
    </div>
  </div>

  <div class="loop">
    <span><strong>Closed Loop:</strong> When you tick off study tasks or raise mock test scores, your predicted marks, college chances, and career fit update automatically.</span>
    <span><strong>Free to Run ($0)</strong> · Works offline + optional Gemini key</span>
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
  <h1>How the AI Stays Accurate (No Guesswork or Fake Numbers)</h1>
  <p class="sub">Instead of asking an LLM to guess from scratch, PathForge calculates real numbers first and uses AI only to explain and coach.</p>
  <div class="diagram">
    <div class="box">
      <span class="tag t-blue">1. Student Input</span>
      <h3>Action or Question</h3>
      <p>Move sliders, ask about college cutoffs, paste a resume, or answer an interview question.</p>
    </div>
    <div class="arrow">➜</div>
    <div class="box">
      <span class="tag t-slate">2. Real Math &amp; DB Check</span>
      <h3>SQLite + ML + Rule Checks</h3>
      <p>Reads actual GPA &amp; backlogs from SQLite and runs Ridge ML, ATS match, or rubric scoring locally.</p>
    </div>
    <div class="arrow">➜</div>
    <div class="split">
      <div class="box branch-a">
        <span class="tag t-purple">If Gemini Key Added</span>
        <h3>Gemini 4 Hydrogen (@google/genai)</h3>
        <p>Turns those exact numbers into clear, friendly coaching tips and SOP drafts.</p>
      </div>
      <div class="box branch-b">
        <span class="tag t-green">If No Key / Offline (₹0)</span>
        <h3>Built-In Local Advisor</h3>
        <p>Uses smart rule-based templates to give fast, accurate feedback offline at zero cost.</p>
      </div>
    </div>
    <div class="arrow">➜</div>
    <div class="box">
      <span class="tag t-blue">4. Clear Output</span>
      <h3>Result + Evidence Shown</h3>
      <p>Shows the score, why you got it, which engine ran, and saves history to SQLite.</p>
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
  console.log("Generated updated student-friendly flowcharts.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
