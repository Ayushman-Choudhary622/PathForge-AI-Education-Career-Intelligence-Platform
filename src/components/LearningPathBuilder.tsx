"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, CheckSquare, Compass, RefreshCw, Square } from "lucide-react";
import type { LearningTaskRecord, StudentWithPrediction } from "@/lib/types";

interface Props {
  student: StudentWithPrediction;
  initialGoal?: string;
}

export function LearningPathBuilder({ student, initialGoal }: Props) {
  const [tasks, setTasks] = useState<LearningTaskRecord[]>([]);
  const [alerts, setAlerts] = useState<string[]>([]);
  const [goal, setGoal] = useState(initialGoal || student.target_goal);
  const [hoursBudget, setHoursBudget] = useState(Math.max(10, Math.round(student.weekly_study_hours)));
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    setGoal(initialGoal || student.target_goal);
    setHoursBudget(Math.max(10, Math.round(student.weekly_study_hours)));
    fetch(`/api/learning-path?studentId=${student.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.tasks) setTasks(d.tasks);
        if (d.priorityAlerts) setAlerts(d.priorityAlerts);
      });
  }, [student, initialGoal]);

  async function regeneratePlan() {
    setGenerating(true);
    try {
      const res = await fetch("/api/learning-path", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: student.id,
          weeklyHoursBudget: hoursBudget,
          focusGoal: goal,
        }),
      });
      const data = await res.json();
      if (data.tasks) setTasks(data.tasks);
      if (data.priorityAlerts) setAlerts(data.priorityAlerts);
    } finally {
      setGenerating(false);
    }
  }

  async function toggleTask(task: LearningTaskRecord) {
    const nextStatus = task.status === "completed" ? "pending" : "completed";
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t)));
    await fetch("/api/learning-path", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId: task.id, status: nextStatus }),
    });
  }

  const completedCount = tasks.filter((t) => t.status === "completed").length;
  const completionPct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;
  const weeks = [1, 2, 3, 4];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Personalized Learning Path Generator
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Adaptive 4-Week Study & Skill-Bridge Roadmap
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Generated for <span className="font-semibold text-slate-800">{student.full_name}</span> based on ML weak-spot diagnostics and target career milestones.
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs">
          Roadmap Completion:{" "}
          <span className="font-[family-name:var(--font-mono)] font-bold text-blue-700">{completionPct}%</span> (
          {completedCount}/{tasks.length})
        </div>
      </div>

      {/* Controls */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-6">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Target Career / Exam Goal</label>
            <input
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Weekly Study Budget ({hoursBudget} hrs)
            </label>
            <input
              type="range"
              min={8}
              max={36}
              value={hoursBudget}
              onChange={(e) => setHoursBudget(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>
          <div className="sm:col-span-3">
            <button
              onClick={regeneratePlan}
              disabled={generating}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${generating ? "animate-spin" : ""}`} />
              {generating ? "Building..." : "Generate Adaptive Plan"}
            </button>
          </div>
        </div>

        {alerts.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {alerts.map((a) => (
              <div
                key={a}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-900"
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                {a}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Roadmap Weeks */}
      {tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Compass className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-2 text-sm font-semibold text-slate-800">No saved roadmap yet for {student.full_name}</p>
          <p className="mt-1 text-xs text-slate-500">Click &quot;Generate Adaptive Plan&quot; above to build and persist a tailored 4-week sprint.</p>
          <button
            onClick={regeneratePlan}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            Generate 4-Week Roadmap
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {weeks.map((wk) => {
            const weekTasks = tasks.filter((t) => t.week_number === wk);
            if (weekTasks.length === 0) return null;
            return (
              <div key={wk} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <h2 className="text-sm font-bold text-slate-900">Week {wk} Sprint</h2>
                  <span className="text-xs font-[family-name:var(--font-mono)] text-slate-500">
                    {weekTasks.reduce((s, t) => s + t.estimated_mins, 0)} mins total
                  </span>
                </div>
                <div className="space-y-2.5">
                  {weekTasks.map((task) => {
                    const done = task.status === "completed";
                    return (
                      <button
                        key={task.id}
                        onClick={() => toggleTask(task)}
                        className={`w-full text-left flex items-start gap-2.5 rounded-lg border p-3 transition-colors cursor-pointer ${
                          done
                            ? "border-emerald-200 bg-emerald-50/40"
                            : "border-slate-200 hover:border-blue-300 hover:bg-slate-50"
                        }`}
                      >
                        {done ? (
                          <CheckSquare className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                        ) : (
                          <Square className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <div className={`text-xs font-semibold ${done ? "line-through text-slate-500" : "text-slate-900"}`}>
                            {task.title}
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium">{task.subject}</span>
                            <span>{task.focus_type}</span>
                            <span className="font-[family-name:var(--font-mono)]">· {task.estimated_mins}m</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
