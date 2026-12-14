"use client";

import React, { useEffect, useState } from "react";
import { Cpu, RotateCcw, Save, Sparkles } from "lucide-react";
import type { PredictionResult, StudentWithPrediction } from "@/lib/types";

interface Props {
  student: StudentWithPrediction;
  geminiKey: string;
  onRefresh: () => Promise<void>;
}

const SLIDERS = [
  { key: "mock_test_avg", label: "Mock Test Average (%)", min: 20, max: 100, step: 0.5 },
  { key: "attendance_pct", label: "Attendance (%)", min: 40, max: 100, step: 0.5 },
  { key: "prev_semester_gpa", label: "Previous Semester GPA", min: 3.5, max: 10, step: 0.05 },
  { key: "assignment_completion_pct", label: "Assignment Completion (%)", min: 25, max: 100, step: 1 },
  { key: "weekly_study_hours", label: "Weekly Study Hours", min: 2, max: 40, step: 0.5 },
  { key: "practice_problems_weekly", label: "Weekly Practice Problems", min: 0, max: 70, step: 1 },
  { key: "lab_engagement_score", label: "Lab / Project Engagement", min: 25, max: 100, step: 1 },
  { key: "sleep_hours_avg", label: "Average Sleep (hrs/night)", min: 4.5, max: 9.5, step: 0.1 },
  { key: "backlogs_count", label: "Pending Backlogs", min: 0, max: 5, step: 1 },
] as const;

export function PerformancePredictor({ student, geminiKey, onRefresh }: Props) {
  const [metrics, setMetrics] = useState({
    attendance_pct: student.attendance_pct,
    weekly_study_hours: student.weekly_study_hours,
    assignment_completion_pct: student.assignment_completion_pct,
    prev_semester_gpa: student.prev_semester_gpa,
    mock_test_avg: student.mock_test_avg,
    practice_problems_weekly: student.practice_problems_weekly,
    lab_engagement_score: student.lab_engagement_score,
    sleep_hours_avg: student.sleep_hours_avg,
    extracurricular_hours: student.extracurricular_hours,
    backlogs_count: student.backlogs_count,
  });

  const [prediction, setPrediction] = useState<PredictionResult>(student.prediction);
  const [aiBrief, setAiBrief] = useState<string>("");
  const [engineUsed, setEngineUsed] = useState<string>("local-ml-ridge-logistic");
  const [loadingBrief, setLoadingBrief] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setMetrics({
      attendance_pct: student.attendance_pct,
      weekly_study_hours: student.weekly_study_hours,
      assignment_completion_pct: student.assignment_completion_pct,
      prev_semester_gpa: student.prev_semester_gpa,
      mock_test_avg: student.mock_test_avg,
      practice_problems_weekly: student.practice_problems_weekly,
      lab_engagement_score: student.lab_engagement_score,
      sleep_hours_avg: student.sleep_hours_avg,
      extracurricular_hours: student.extracurricular_hours,
      backlogs_count: student.backlogs_count,
    });
    setPrediction(student.prediction);
    setAiBrief(student.prediction.recommendations.slice(0, 2).join(" "));
  }, [student]);

  async function runInference(nextMetrics: typeof metrics, includeAiBrief = false) {
    if (includeAiBrief) setLoadingBrief(true);
    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...nextMetrics, includeAiBrief, geminiApiKey: geminiKey }),
      });
      const data = await res.json();
      if (data.prediction) {
        setPrediction(data.prediction);
        if (data.aiSummary) setAiBrief(data.aiSummary);
        if (data.engine) setEngineUsed(data.engine);
      }
    } finally {
      if (includeAiBrief) setLoadingBrief(false);
    }
  }

  function handleSliderChange(key: keyof typeof metrics, value: number) {
    const next = { ...metrics, [key]: value };
    setMetrics(next);
    runInference(next, false);
  }

  async function saveToStudentRecord() {
    setSaving(true);
    try {
      await fetch("/api/students", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: student.id, ...metrics }),
      });
      await onRefresh();
    } finally {
      setSaving(false);
    }
  }

  const cv = prediction.modelMetrics;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Explainable Student Performance Prediction
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            ML Score Predictor & Intervention Simulator
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Adjust study habits and metrics for <span className="font-semibold text-slate-800">{student.full_name}</span> to simulate score & risk shifts in real time.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleSliderChange("mock_test_avg", student.mock_test_avg)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          <button
            onClick={saveToStudentRecord}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 cursor-pointer disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" /> {saving ? "Saving..." : "Save Metrics to DB"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Interactive What-If Sliders */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-semibold text-slate-900">What-If Feature Controls</h2>
            <span className="text-xs font-[family-name:var(--font-mono)] text-slate-500">
              10-Feature Standardized Vector
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {SLIDERS.map((s) => (
              <div key={s.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">{s.label}</span>
                  <span className="font-[family-name:var(--font-mono)] font-semibold text-blue-700 tabular-nums">
                    {metrics[s.key]}
                  </span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={metrics[s.key]}
                  onChange={(e) => handleSliderChange(s.key, Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                <Cpu className="h-4 w-4 text-blue-600" />
                5-Fold Cross-Validation Benchmark ({cv.dataset.rows} rows)
              </div>
              <span className="text-[11px] font-[family-name:var(--font-mono)] text-slate-500">
                NumPy Ridge + Logistic
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
              <div className="rounded bg-white p-2 border border-slate-200">
                <div className="text-slate-500">Ridge R²</div>
                <div className="font-[family-name:var(--font-mono)] font-bold text-slate-900">
                  {cv.regression.r2_mean}
                </div>
              </div>
              <div className="rounded bg-white p-2 border border-slate-200">
                <div className="text-slate-500">RMSE</div>
                <div className="font-[family-name:var(--font-mono)] font-bold text-slate-900">
                  {cv.regression.rmse_mean}
                </div>
              </div>
              <div className="rounded bg-white p-2 border border-slate-200">
                <div className="text-slate-500">Risk Acc</div>
                <div className="font-[family-name:var(--font-mono)] font-bold text-slate-900">
                  {(cv.classification.accuracy_mean * 100).toFixed(1)}%
                </div>
              </div>
              <div className="rounded bg-white p-2 border border-slate-200">
                <div className="text-slate-500">Risk F1</div>
                <div className="font-[family-name:var(--font-mono)] font-bold text-slate-900">
                  {cv.classification.f1_mean}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Prediction Output & Feature Contributions */}
        <div className="lg:col-span-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="text-xs font-medium text-slate-500">Predicted Final Score</div>
              <div className="mt-1 font-[family-name:var(--font-mono)] text-3xl font-bold text-slate-900 tabular-nums">
                {prediction.predictedScore}%
              </div>
              <div className="mt-1 text-xs text-slate-500 font-[family-name:var(--font-mono)]">
                90% CI: {prediction.confidenceLow}–{prediction.confidenceHigh}%
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="text-xs font-medium text-slate-500">Academic Risk Prob.</div>
              <div
                className={`mt-1 font-[family-name:var(--font-mono)] text-3xl font-bold tabular-nums ${
                  prediction.riskLevel === "High"
                    ? "text-red-600"
                    : prediction.riskLevel === "Moderate"
                      ? "text-amber-600"
                      : "text-emerald-600"
                }`}
              >
                {Math.round(prediction.riskProbability * 100)}%
              </div>
              <div className="mt-1 text-xs font-semibold text-slate-600">{prediction.riskLevel} Risk Tier</div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="text-xs font-medium text-slate-500">Career Readiness</div>
              <div className="mt-1 text-2xl font-bold text-blue-700">{prediction.readinessTier}</div>
              <div className="mt-1 text-xs text-slate-500">Eligibility & placement index</div>
            </div>
          </div>

          {/* Feature Contributions (Explainable AI) */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-semibold text-slate-900">
              Model Feature Attribution (Points vs. Cohort Mean)
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              Exact standardized Ridge coefficient contribution pushing the score up or down
            </p>
            <div className="space-y-2.5">
              {prediction.contributions.slice(0, 7).map((item) => {
                const positive = item.contribution >= 0;
                const widthPct = Math.min(100, Math.abs(item.contribution) * 8.5);
                return (
                  <div key={item.key}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-700 font-medium">{item.label}</span>
                      <span
                        className={`font-[family-name:var(--font-mono)] font-semibold tabular-nums ${
                          positive ? "text-emerald-700" : "text-red-600"
                        }`}
                      >
                        {positive ? "+" : ""}
                        {item.contribution} pts
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${positive ? "bg-emerald-500" : "bg-red-500"}`}
                        style={{ width: `${Math.max(4, widthPct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Brief */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-900">
                <Sparkles className="h-4 w-4 text-blue-600" />
                Intervention Advisor ({engineUsed})
              </div>
              <button
                onClick={() => runInference(metrics, true)}
                disabled={loadingBrief}
                className="rounded-md bg-white border border-blue-200 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 cursor-pointer"
              >
                {loadingBrief ? "Generating..." : "Refresh AI Brief"}
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">{aiBrief}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
