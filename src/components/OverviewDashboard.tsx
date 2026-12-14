"use client";

import React from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  Compass,
  Cpu,
  FileSearch,
  GraduationCap,
  MessageSquareCode,
  Users,
} from "lucide-react";
import type { ModuleTab, StudentWithPrediction } from "@/lib/types";

interface Props {
  students: StudentWithPrediction[];
  activeStudent: StudentWithPrediction;
  onSelectStudent: (id: number) => void;
  onNavigate: (tab: ModuleTab) => void;
}

export function OverviewDashboard({ students, activeStudent, onSelectStudent, onNavigate }: Props) {
  const total = students.length || 1;
  const avgPredicted = (students.reduce((acc, s) => acc + s.prediction.predictedScore, 0) / total).toFixed(1);
  const avgGpa = (students.reduce((acc, s) => acc + s.prev_semester_gpa, 0) / total).toFixed(2);
  const highRiskCount = students.filter((s) => s.prediction.riskLevel === "High").length;
  const moderateRiskCount = students.filter((s) => s.prediction.riskLevel === "Moderate").length;
  const lowRiskCount = students.filter((s) => s.prediction.riskLevel === "Low").length;
  const highReadinessCount = students.filter((s) => s.prediction.readinessTier === "High").length;

  const modelMetrics = activeStudent.prediction.modelMetrics;

  const streamGroups = Object.entries(
    students.reduce<Record<string, { count: number; sumScore: number }>>((acc, s) => {
      if (!acc[s.stream]) acc[s.stream] = { count: 0, sumScore: 0 };
      acc[s.stream].count += 1;
      acc[s.stream].sumScore += s.prediction.predictedScore;
      return acc;
    }, {})
  ).map(([stream, info]) => ({
    stream,
    count: info.count,
    avgScore: Number((info.sumScore / info.count).toFixed(1)),
  }));

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const lowPct = lowRiskCount / total;
  const modPct = moderateRiskCount / total;
  const highPct = highRiskCount / total;

  const modules: { id: ModuleTab; title: string; desc: string; icon: React.ReactNode; badge: string }[] = [
    {
      id: "students",
      title: "Smart Student Management",
      desc: "Cohort records, academic telemetry & risk triage",
      icon: <Users className="h-4 w-4 text-blue-600" />,
      badge: `${students.length} Active`,
    },
    {
      id: "predictor",
      title: "Performance Prediction",
      desc: "Ridge + Logistic ML what-if simulator & drivers",
      icon: <Activity className="h-4 w-4 text-emerald-600" />,
      badge: `R² ${modelMetrics.regression.r2_mean}`,
    },
    {
      id: "admissions",
      title: "AI Admission Assistant",
      desc: "Program cutoffs, waivers & admission advisor",
      icon: <GraduationCap className="h-4 w-4 text-indigo-600" />,
      badge: "6 Programs",
    },
    {
      id: "resume",
      title: "AI Resume Analyzer",
      desc: "ATS keyword parser, impact score & bullet rewrites",
      icon: <FileSearch className="h-4 w-4 text-amber-600" />,
      badge: "ATS Audit",
    },
    {
      id: "careers",
      title: "Career Recommendations",
      desc: "Multi-factor skill & GPA career fit engine",
      icon: <Briefcase className="h-4 w-4 text-sky-600" />,
      badge: "7 Tracks",
    },
    {
      id: "learning-path",
      title: "Learning Path Generator",
      desc: "4-week adaptive study roadmap & checklists",
      icon: <Compass className="h-4 w-4 text-teal-600" />,
      badge: "Adaptive",
    },
    {
      id: "interview",
      title: "AI Interview Prep",
      desc: "Timed mock Q&A with STAR & technical rubric",
      icon: <MessageSquareCode className="h-4 w-4 text-rose-600" />,
      badge: "Mock Lab",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Cohort Intelligence Overview
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Education & Career Readiness Command Center
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Live SQLite cohort analytics backed by a 5-fold cross-validated ML pipeline ({modelMetrics.dataset.rows.toLocaleString()} training records).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate("digital-twin")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer"
          >
            AI Digital Twin &amp; Copilot <ArrowUpRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => onNavigate("predictor")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors cursor-pointer"
          >
            Run What-If Simulator <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium uppercase tracking-wide">Managed Students</span>
            <Users className="h-4 w-4 text-blue-600" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-[family-name:var(--font-mono)] text-2xl font-bold text-slate-900 tabular-nums">
              {students.length}
            </span>
            <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              Avg GPA {avgGpa}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Persisted across 5 academic streams</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium uppercase tracking-wide">Mean Predicted Score</span>
            <Award className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-[family-name:var(--font-mono)] text-2xl font-bold text-slate-900 tabular-nums">
              {avgPredicted}%
            </span>
            <span className="text-xs font-medium text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
              {highReadinessCount} High-Ready
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Ridge Regression (RMSE {modelMetrics.regression.rmse_mean})</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium uppercase tracking-wide">At-Risk Alerts</span>
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-[family-name:var(--font-mono)] text-2xl font-bold text-slate-900 tabular-nums">
              {highRiskCount + moderateRiskCount}
            </span>
            <span className="text-xs font-medium text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">
              {highRiskCount} High Priority
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Logistic Classifier ({(modelMetrics.classification.accuracy_mean * 100).toFixed(1)}% CV Acc)</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium uppercase tracking-wide">Active Focus Profile</span>
            <BookOpen className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="truncate text-base font-bold text-slate-900">{activeStudent.full_name}</span>
            <span className="font-[family-name:var(--font-mono)] text-sm font-semibold text-indigo-700 tabular-nums">
              {activeStudent.prediction.predictedScore}%
            </span>
          </div>
          <p className="mt-1 truncate text-xs text-slate-500">{activeStudent.target_goal}</p>
        </div>
      </div>

      {/* Charts + Active Student Snapshot */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Stream Readiness Bar Chart */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Stream-Wise Predicted Readiness</h2>
              <p className="text-xs text-slate-500">Average ML projected exam score by academic stream</p>
            </div>
            <Cpu className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-5 space-y-3.5">
            {streamGroups.map((grp) => (
              <div key={grp.stream}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700">
                    {grp.stream} <span className="text-slate-400">({grp.count})</span>
                  </span>
                  <span className="font-[family-name:var(--font-mono)] font-semibold text-slate-900 tabular-nums">
                    {grp.avgScore}%
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      grp.avgScore >= 80
                        ? "bg-emerald-500"
                        : grp.avgScore >= 68
                          ? "bg-blue-600"
                          : "bg-amber-500"
                    }`}
                    style={{ width: `${Math.min(100, grp.avgScore)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cohort Risk Donut */}
        <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Risk Distribution</h2>
            <p className="text-xs text-slate-500">Early-warning classifier tiers</p>
          </div>
          <div className="my-4 flex items-center justify-center">
            <svg width="136" height="136" viewBox="0 0 136 136" className="-rotate-90">
              <circle cx="68" cy="68" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="14" />
              <circle
                cx="68"
                cy="68"
                r={radius}
                fill="none"
                stroke="#10b981"
                strokeWidth="14"
                strokeDasharray={`${lowPct * circumference} ${circumference}`}
                strokeDashoffset={0}
              />
              <circle
                cx="68"
                cy="68"
                r={radius}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="14"
                strokeDasharray={`${modPct * circumference} ${circumference}`}
                strokeDashoffset={-(lowPct * circumference)}
              />
              <circle
                cx="68"
                cy="68"
                r={radius}
                fill="none"
                stroke="#ef4444"
                strokeWidth="14"
                strokeDasharray={`${highPct * circumference} ${circumference}`}
                strokeDashoffset={-((lowPct + modPct) * circumference)}
              />
              <text
                x="68"
                y="68"
                textAnchor="middle"
                dominantBaseline="central"
                transform="rotate(90 68 68)"
                className="fill-slate-900 text-lg font-bold"
              >
                {students.length}
              </text>
            </svg>
          </div>
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> On Track (Low Risk)
              </span>
              <span className="font-[family-name:var(--font-mono)] font-semibold">{lowRiskCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Watchlist (Moderate)
              </span>
              <span className="font-[family-name:var(--font-mono)] font-semibold">{moderateRiskCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500" /> Intervention Needed
              </span>
              <span className="font-[family-name:var(--font-mono)] font-semibold">{highRiskCount}</span>
            </div>
          </div>
        </div>

        {/* Priority Intervention Queue */}
        <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Student Priority Watchlist</h2>
              <p className="text-xs text-slate-500">Click any student to inspect in AI tools</p>
            </div>
            <button
              onClick={() => onNavigate("students")}
              className="text-xs font-medium text-blue-600 hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>
          <div className="space-y-2.5">
            {[...students]
              .sort((a, b) => b.prediction.riskProbability - a.prediction.riskProbability)
              .slice(0, 4)
              .map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    onSelectStudent(s.id);
                    onNavigate("predictor");
                  }}
                  className={`w-full text-left rounded-lg border p-2.5 transition-colors cursor-pointer ${
                    s.id === activeStudent.id
                      ? "border-blue-300 bg-blue-50/50"
                      : "border-slate-100 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900">{s.full_name}</span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        s.prediction.riskLevel === "High"
                          ? "bg-red-50 text-red-700"
                          : s.prediction.riskLevel === "Moderate"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {s.prediction.riskLevel} Risk
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                    <span>{s.stream} · Sem {s.semester}</span>
                    <span className="font-[family-name:var(--font-mono)] tabular-nums">
                      Pred: {s.prediction.predictedScore}%
                    </span>
                  </div>
                </button>
              ))}
          </div>
        </div>
      </div>

      {/* Complete 7-Module PS-01 Launchpad */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              PS-01 Platform Capabilities (7 Integrated AI Modules)
            </h2>
            <p className="text-xs text-slate-500">
              Every module shares real-time SQLite student state and trained ML weights
            </p>
          </div>
          <span className="text-xs font-[family-name:var(--font-mono)] text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
            SVC Buildathon 2026 · Track PS-01
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {modules.map((m) => (
            <button
              key={m.id}
              onClick={() => onNavigate(m.id)}
              className="group text-left rounded-lg border border-slate-200 p-3.5 hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50 border border-slate-200 group-hover:bg-white">
                  {m.icon}
                </div>
                <span className="text-[11px] font-[family-name:var(--font-mono)] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                  {m.badge}
                </span>
              </div>
              <h3 className="mt-2.5 text-sm font-semibold text-slate-900 group-hover:text-blue-700">
                {m.title}
              </h3>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">{m.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
