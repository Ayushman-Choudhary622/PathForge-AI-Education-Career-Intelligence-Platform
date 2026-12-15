"use client";

import React, { useState } from "react";
import {
  Activity,
  Bot,
  Briefcase,
  Compass,
  FileSearch,
  GitBranch,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  MessageSquareCode,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import type { ModuleTab, StudentWithPrediction } from "@/lib/types";

interface Props {
  activeTab: ModuleTab;
  onTabChange: (tab: ModuleTab) => void;
  students: StudentWithPrediction[];
  activeStudent: StudentWithPrediction;
  onSelectStudent: (id: number) => void;
  geminiKey: string;
  onSaveGeminiKey: (key: string) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: ModuleTab; label: string; icon: React.ReactNode }[] = [
  { id: "overview", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: "digital-twin", label: "Goal Simulator & AI", icon: <Bot className="h-4 w-4" /> },
  { id: "github-audit", label: "GitHub Code Check", icon: <GitBranch className="h-4 w-4" /> },
  { id: "students", label: "Students List", icon: <Users className="h-4 w-4" /> },
  { id: "predictor", label: "Marks Predictor", icon: <Activity className="h-4 w-4" /> },
  { id: "admissions", label: "College & Cutoffs", icon: <GraduationCap className="h-4 w-4" /> },
  { id: "resume", label: "Resume Checker", icon: <FileSearch className="h-4 w-4" /> },
  { id: "careers", label: "Career Matches", icon: <Briefcase className="h-4 w-4" /> },
  { id: "learning-path", label: "4-Week Study Plan", icon: <Compass className="h-4 w-4" /> },
  { id: "interview", label: "Interview Practice", icon: <MessageSquareCode className="h-4 w-4" /> },
];

export function AppShell({
  activeTab,
  onTabChange,
  students,
  activeStudent,
  onSelectStudent,
  geminiKey,
  onSaveGeminiKey,
  children,
}: Props) {
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [draftKey, setDraftKey] = useState(geminiKey);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#f6f8fb]">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 lg:shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 bg-white flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white font-bold text-sm shadow-xs">
                PF
              </div>
              <div>
                <div className="text-sm font-bold tracking-tight text-slate-900">PathForge</div>
                <div className="text-[11px] text-slate-500">Student Career & Study Hub</div>
              </div>
            </div>
          </div>

          <nav className="p-3 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-blue-50 text-blue-700 font-semibold border border-blue-200/80"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <span className={active ? "text-blue-600" : "text-slate-400"}>{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-slate-100 space-y-2.5">
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
            <div className="flex items-center justify-between font-semibold text-slate-800">
              <span>ML Engine Status</span>
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
            </div>
            <div className="text-[11px] text-slate-500 font-[family-name:var(--font-mono)]">
              R² {activeStudent.prediction.modelMetrics.regression.r2_mean} · Acc{" "}
              {(activeStudent.prediction.modelMetrics.classification.accuracy_mean * 100).toFixed(1)}%
            </div>
          </div>
          <button
            onClick={() => setShowKeyModal(true)}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <KeyRound className="h-3.5 w-3.5 text-slate-500" />
            {geminiKey ? "Gemini Key Active" : "Configure Gemini Key"}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 backdrop-blur px-6 py-3">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-800">SVC Buildathon 2026</span>
            <span>/</span>
            <span>Problem Statement 01</span>
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ml-1">
              <Sparkles className="h-3 w-3" /> SQLite + ML Ready
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <label htmlFor="active-student-select" className="text-xs font-medium text-slate-500">
              Active Student:
            </label>
            <select
              id="active-student-select"
              value={activeStudent.id}
              onChange={(e) => onSelectStudent(Number(e.target.value))}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.full_name} ({s.stream})
                </option>
              ))}
            </select>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {/* Optional Gemini Key Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900">Optional Free Gemini API Key</h2>
              <button onClick={() => setShowKeyModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-600 leading-relaxed">
              PathForge works 100% locally with trained ML models and built-in rules at zero cost. Optionally paste a free Gemini API key (<code className="font-[family-name:var(--font-mono)]">AIza...</code> from AI Studio or <code className="font-[family-name:var(--font-mono)]">AQ....</code> Vertex Express key) for live coaching.
            </p>
            <input
              type="password"
              value={draftKey}
              onChange={(e) => setDraftKey(e.target.value)}
              placeholder="AIza... or AQ...."
              className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-[family-name:var(--font-mono)]"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => {
                  setDraftKey("");
                  onSaveGeminiKey("");
                  setShowKeyModal(false);
                }}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
              >
                Clear
              </button>
              <button
                onClick={() => {
                  onSaveGeminiKey(draftKey.trim());
                  setShowKeyModal(false);
                }}
                className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                Apply for Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
