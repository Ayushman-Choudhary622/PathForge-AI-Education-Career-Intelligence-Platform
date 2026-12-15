"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Clock, GraduationCap, Send, Sparkles } from "lucide-react";
import type { AdmissionEvaluation, StudentWithPrediction } from "@/lib/types";

interface Props {
  student: StudentWithPrediction;
  geminiKey: string;
}

export function AdmissionAssistant({ student, geminiKey }: Props) {
  const [evaluations, setEvaluations] = useState<AdmissionEvaluation[]>([]);
  const [question, setQuestion] = useState("What is my best-fit program and scholarship chance?");
  const [answer, setAnswer] = useState("");
  const [engine, setEngine] = useState("local-analytical-engine");
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    fetch(`/api/admissions?studentId=${student.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.evaluations) setEvaluations(d.evaluations);
      });
  }, [student.id]);

  async function askAdvisor(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim()) return;
    setAsking(true);
    try {
      const res = await fetch("/api/admissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: student.id, question, geminiApiKey: geminiKey }),
      });
      const data = await res.json();
      if (data.answer) {
        setAnswer(data.answer);
        setEngine(data.engine || "local-analytical-engine");
      }
    } finally {
      setAsking(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          College &amp; Scholarship Finder
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Check Program Eligibility, Cutoffs &amp; Scholarships
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Checks where <span className="font-semibold text-slate-800">{student.full_name}</span> ({student.stream}, GPA{" "}
          {student.prev_semester_gpa.toFixed(2)}, {student.backlogs_count} backlogs) qualifies across degree &amp; fellowship tracks.
        </p>
      </div>

      {/* Interactive Advisor Prompt */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Sparkles className="h-4 w-4 text-blue-600" /> Ask the Admission Advisor
          </div>
          <span className="text-[11px] font-[family-name:var(--font-mono)] text-slate-500">
            Engine: {engine}
          </span>
        </div>
        <form onSubmit={askAdvisor} className="flex flex-col gap-2 sm:flex-row">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about cutoffs, scholarships, backlog rules, or entrance timelines..."
            className="flex-1 rounded-lg border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={asking}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 cursor-pointer disabled:opacity-50"
          >
            <Send className="h-4 w-4" /> {asking ? "Evaluating..." : "Get Guidance"}
          </button>
        </form>
        {answer && (
          <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50/50 p-3.5 text-sm text-slate-700 leading-relaxed">
            {answer}
          </div>
        )}
      </div>

      {/* Program Evaluations Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {evaluations.map((ev) => (
          <div key={ev.program.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {ev.program.level} · {ev.program.institution}
                  </span>
                  <h2 className="mt-0.5 text-base font-bold text-slate-900">{ev.program.title}</h2>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    ev.eligibilityStatus === "Eligible"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : ev.eligibilityStatus === "Conditional"
                        ? "bg-amber-50 text-amber-700 border border-amber-200"
                        : "bg-red-50 text-red-700 border border-red-200"
                  }`}
                >
                  {ev.eligibilityStatus}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <div className="flex-1">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">Admission Fit Probability</span>
                    <span className="font-[family-name:var(--font-mono)] font-bold text-slate-900">
                      {ev.admissionProbability}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        ev.admissionProbability >= 70
                          ? "bg-emerald-500"
                          : ev.admissionProbability >= 45
                            ? "bg-blue-600"
                            : "bg-amber-500"
                      }`}
                      style={{ width: `${ev.admissionProbability}%` }}
                    />
                  </div>
                </div>
                <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                  {ev.scholarshipTier}
                </span>
              </div>

              <div className="mt-3 text-xs text-slate-600 space-y-1">
                <div>
                  <span className="font-semibold text-slate-700">Entrance:</span> {ev.program.entranceExam}
                </div>
                <div>
                  <span className="font-semibold text-slate-700">Deadline:</span> {ev.program.deadline} ·{" "}
                  <span className="text-slate-500">{ev.program.tuitionTier}</span>
                </div>
              </div>

              {ev.gaps.length > 0 && (
                <div className="mt-3 rounded-lg bg-amber-50/70 border border-amber-100 p-2.5 text-xs text-amber-900">
                  <span className="font-semibold">Gap Advisory:</span> {ev.gaps[0]}
                </div>
              )}
            </div>

            <div className="mt-4 border-t border-slate-100 pt-3">
              <div className="text-xs font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-blue-600" /> Readiness Checklist
              </div>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {ev.checklist.map((item) => (
                  <div key={item.item} className="flex items-center gap-1.5 text-xs text-slate-600">
                    {item.done ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    ) : (
                      <Clock className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                    )}
                    <span className="truncate">{item.item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
