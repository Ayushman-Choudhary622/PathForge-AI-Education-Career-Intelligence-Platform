"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, Briefcase, CheckCircle2, TrendingUp } from "lucide-react";
import type { CareerRecommendation, ModuleTab, StudentWithPrediction } from "@/lib/types";

interface Props {
  student: StudentWithPrediction;
  onNavigate: (tab: ModuleTab, goalOverride?: string) => void;
}

export function CareerExplorer({ student, onNavigate }: Props) {
  const [recommendations, setRecommendations] = useState<CareerRecommendation[]>([]);

  useEffect(() => {
    fetch(`/api/careers?studentId=${student.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.recommendations) setRecommendations(d.recommendations);
      });
  }, [student.id]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Career Recommendation Engine
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Multi-Factor Career Fit & Skill-Gap Matrix
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Ranked tracks for <span className="font-semibold text-slate-800">{student.full_name}</span> combining current skills ({student.skills.join(", ")}), GPA ({student.prev_semester_gpa}), and lab readiness.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {recommendations.map((rec, index) => (
          <div
            key={rec.track.id}
            className={`rounded-xl border bg-white p-5 shadow-xs flex flex-col justify-between ${
              index === 0 ? "border-blue-300 ring-1 ring-blue-100" : "border-slate-200"
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      #{index + 1} · {rec.track.category}
                    </span>
                    {index === 0 && (
                      <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                        Top Match
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1 text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-blue-600 shrink-0" />
                    {rec.track.title}
                  </h2>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-[family-name:var(--font-mono)] text-2xl font-bold text-blue-700 tabular-nums">
                    {rec.matchScore}%
                  </div>
                  <div className="text-[11px] text-slate-500">Fit Score</div>
                </div>
              </div>

              <p className="mt-2 text-xs text-slate-600 leading-relaxed">{rec.track.summary}</p>

              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
                  <TrendingUp className="h-3.5 w-3.5" /> {rec.track.growthOutlook}
                </span>
                <span className="rounded-md bg-slate-100 px-2.5 py-1 font-[family-name:var(--font-mono)] font-medium text-slate-700">
                  {rec.track.entryCompensation}
                </span>
              </div>

              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">Required Skill Overlap</span>
                  <span className="font-[family-name:var(--font-mono)] font-semibold text-slate-900">
                    {rec.skillCoveragePct}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{ width: `${Math.max(6, rec.skillCoveragePct)}%` }}
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {rec.matchedSkills.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1 rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-medium text-emerald-800"
                    >
                      <CheckCircle2 className="h-3 w-3" /> {s}
                    </span>
                  ))}
                  {rec.skillGaps.map((s) => (
                    <span
                      key={s}
                      className="rounded bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                    >
                      Gap: {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 gap-3">
              <p className="text-xs text-slate-500">{rec.rationale}</p>
              <button
                onClick={() => onNavigate("learning-path", rec.track.title)}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 cursor-pointer"
              >
                Build Roadmap <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
