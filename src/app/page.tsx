"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { OverviewDashboard } from "@/components/OverviewDashboard";
import { StudentManager } from "@/components/StudentManager";
import { PerformancePredictor } from "@/components/PerformancePredictor";
import { AdmissionAssistant } from "@/components/AdmissionAssistant";
import { ResumeAnalyzer } from "@/components/ResumeAnalyzer";
import { CareerExplorer } from "@/components/CareerExplorer";
import { LearningPathBuilder } from "@/components/LearningPathBuilder";
import { InterviewPrepStudio } from "@/components/InterviewPrepStudio";
import { DigitalTwinCopilot } from "@/components/DigitalTwinCopilot";
import { ProofOfWorkVerifier } from "@/components/ProofOfWorkVerifier";
import type { ModuleTab, StudentWithPrediction } from "@/lib/types";

const VALID_TABS: ModuleTab[] = [
  "overview",
  "digital-twin",
  "github-audit",
  "students",
  "predictor",
  "admissions",
  "resume",
  "careers",
  "learning-path",
  "interview",
];

function PathForgeWorkspace() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get("tab") as ModuleTab | null;
  const [activeTab, setActiveTab] = useState<ModuleTab>(
    initialParam && VALID_TABS.includes(initialParam) ? initialParam : "overview"
  );
  const [students, setStudents] = useState<StudentWithPrediction[]>([]);
  const [activeStudentId, setActiveStudentId] = useState<number>(1);
  const [goalOverride, setGoalOverride] = useState<string | undefined>(undefined);
  const [geminiKey, setGeminiKey] = useState<string>("");
  const [loading, setLoading] = useState(true);

  const loadStudents = useCallback(async () => {
    const res = await fetch("/api/students", { cache: "no-store" });
    const data = await res.json();
    if (Array.isArray(data.students) && data.students.length > 0) {
      setStudents(data.students);
      setActiveStudentId((prev) =>
        data.students.some((s: StudentWithPrediction) => s.id === prev) ? prev : data.students[0].id
      );
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  function handleNavigate(tab: ModuleTab, nextGoal?: string) {
    setGoalOverride(nextGoal);
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", tab);
      window.history.replaceState({}, "", url.toString());
    }
  }

  if (loading || students.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f6f8fb] text-sm text-slate-600">
        Initializing PathForge SQLite &amp; ML Engine...
      </div>
    );
  }

  const activeStudent = students.find((s) => s.id === activeStudentId) ?? students[0];

  return (
    <AppShell
      activeTab={activeTab}
      onTabChange={(t) => handleNavigate(t)}
      students={students}
      activeStudent={activeStudent}
      onSelectStudent={setActiveStudentId}
      geminiKey={geminiKey}
      onSaveGeminiKey={setGeminiKey}
    >
      {activeTab === "overview" && (
        <OverviewDashboard
          students={students}
          activeStudent={activeStudent}
          onSelectStudent={setActiveStudentId}
          onNavigate={(t) => handleNavigate(t)}
        />
      )}
      {activeTab === "digital-twin" && (
        <DigitalTwinCopilot
          student={activeStudent}
          geminiKey={geminiKey}
          onNavigate={(t) => handleNavigate(t)}
        />
      )}
      {activeTab === "github-audit" && <ProofOfWorkVerifier student={activeStudent} />}
      {activeTab === "students" && (
        <StudentManager
          students={students}
          activeStudentId={activeStudent.id}
          onSelectStudent={setActiveStudentId}
          onRefresh={loadStudents}
        />
      )}
      {activeTab === "predictor" && (
        <PerformancePredictor
          student={activeStudent}
          geminiKey={geminiKey}
          onRefresh={loadStudents}
        />
      )}
      {activeTab === "admissions" && (
        <AdmissionAssistant student={activeStudent} geminiKey={geminiKey} />
      )}
      {activeTab === "resume" && <ResumeAnalyzer student={activeStudent} geminiKey={geminiKey} />}
      {activeTab === "careers" && (
        <CareerExplorer
          student={activeStudent}
          onNavigate={(t, goal) => handleNavigate(t, goal)}
        />
      )}
      {activeTab === "learning-path" && (
        <LearningPathBuilder student={activeStudent} initialGoal={goalOverride} />
      )}
      {activeTab === "interview" && (
        <InterviewPrepStudio student={activeStudent} geminiKey={geminiKey} />
      )}
    </AppShell>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f6f8fb] text-sm text-slate-600">
          Loading PathForge AI...
        </div>
      }
    >
      <PathForgeWorkspace />
    </Suspense>
  );
}
