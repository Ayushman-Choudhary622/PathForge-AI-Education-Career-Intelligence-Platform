/**
 * End-to-end verification against a running PathForge Next.js server.
 * Usage: node tests/verify_engines.mjs [baseUrl]
 */

import assert from "node:assert/strict";

const BASE = process.argv[2] || "http://127.0.0.1:3000";

async function check(name, fn) {
  try {
    await fn();
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.error(`FAIL: ${name}`, err);
    process.exitCode = 1;
  }
}

async function main() {
  await check("GET /api/health returns ok + ML CV metrics", async () => {
    const res = await fetch(`${BASE}/api/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, "ok");
    assert.ok(data.students >= 8);
    assert.ok(data.mlModel.regressionR2 > 0.85);
    assert.ok(data.mlModel.classifierAccuracy > 0.9);
  });

  await check("GET /api/students returns seeded cohort with predictions", async () => {
    const res = await fetch(`${BASE}/api/students`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(Array.isArray(data.students) && data.students.length >= 8);
    assert.ok(typeof data.students[0].prediction.predictedScore === "number");
  });

  await check("POST /api/predict runs real ML inference", async () => {
    const res = await fetch(`${BASE}/api/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        attendance_pct: 92,
        weekly_study_hours: 24,
        assignment_completion_pct: 95,
        prev_semester_gpa: 9.0,
        mock_test_avg: 86,
        practice_problems_weekly: 35,
        lab_engagement_score: 90,
        sleep_hours_avg: 7.4,
        extracurricular_hours: 4,
        backlogs_count: 0,
      }),
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.prediction.predictedScore > 80);
    assert.equal(data.prediction.riskLevel, "Low");
    assert.equal(data.prediction.contributions.length, 10);
  });

  await check("GET & POST /api/admissions evaluate eligibility and answer query", async () => {
    const getRes = await fetch(`${BASE}/api/admissions?studentId=1`);
    assert.equal(getRes.status, 200);
    const getData = await getRes.json();
    assert.ok(getData.evaluations.length >= 5);

    const postRes = await fetch(`${BASE}/api/admissions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId: 1,
        question: "What scholarship tier do I qualify for?",
      }),
    });
    assert.equal(postRes.status, 200);
    const postData = await postRes.json();
    assert.ok(postData.answer.length > 30);
  });

  await check("POST /api/resume scores ATS keywords and returns rewrites", async () => {
    const res = await fetch(`${BASE}/api/resume`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId: 1,
        targetRole: "AI/ML Engineer",
        resumeText:
          "Summary: CS undergraduate. Education: B.Tech CS 8.8 GPA. Skills: Python, SQL, Scikit-learn, Git. Projects: Built a predictive model achieving 92% accuracy and reduced latency by 35%.",
      }),
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.analysis.overallScore >= 40);
    assert.ok(data.analysis.quantifiedMetricsCount >= 2);
    assert.ok(data.analysis.matchedSkills.includes("python"));
    assert.ok(data.analysis.missingSkills.length > 0);
  });

  await check("GET /api/careers returns ranked career matches", async () => {
    const res = await fetch(`${BASE}/api/careers?studentId=1`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.recommendations.length >= 6);
    assert.ok(data.recommendations[0].matchScore >= data.recommendations[1].matchScore);
  });

  await check("POST & PATCH /api/learning-path persist and toggle tasks", async () => {
    const postRes = await fetch(`${BASE}/api/learning-path`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId: 2, weeklyHoursBudget: 20, focusGoal: "Data Scientist" }),
    });
    assert.equal(postRes.status, 200);
    const postData = await postRes.json();
    assert.ok(postData.tasks.length >= 6);

    const taskId = postData.tasks[0].id;
    const patchRes = await fetch(`${BASE}/api/learning-path`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, status: "completed" }),
    });
    assert.equal(patchRes.status, 200);
  });

  await check("POST /api/interview evaluates response with rubric, WPM & follow-up", async () => {
    const res = await fetch(`${BASE}/api/interview`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId: 1,
        promptId: "aiml-overfit",
        elapsedSeconds: 40,
        answer:
          "First I check for data leakage and inspect 5-fold cross-validation learning curves. Then I add L2 regularization and prune noisy features.",
      }),
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.evaluation.overallScore > 45);
    assert.ok(data.evaluation.matchedConcepts.includes("regularization"));
    assert.ok(data.evaluation.followUpQuestion.length > 15);
    assert.ok(data.evaluation.estimatedWpm > 10);
  });

  await check("GET /api/trajectory simulates 12-month Digital Twin + ROI matrix", async () => {
    const res = await fetch(`${BASE}/api/trajectory?studentId=3&extraHours=5`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.simulation.trajectory.length === 7);
    assert.ok(data.simulation.scoreGain > 0);
    assert.ok(data.simulation.roiMatrix.length === 3);
  });

  await check("POST /api/github-audit audits repository proof-of-work", async () => {
    const res = await fetch(`${BASE}/api/github-audit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId: 1,
        username: "Ayushman-Choudhary622",
        targetRole: "AI/ML Engineer",
      }),
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.audit.proofOfWorkScore > 0);
    assert.ok(Array.isArray(data.audit.topRepositories));
  });

  await check("POST /api/copilot orchestrates multi-engine strategy & SOP", async () => {
    const res = await fetch(`${BASE}/api/copilot`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId: 1,
        mode: "strategy",
        query: "Analyze risk drivers and top ROI move.",
      }),
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.answer.length > 40);
    assert.equal(data.evidenceTrace.length, 4);
  });
}

main();
