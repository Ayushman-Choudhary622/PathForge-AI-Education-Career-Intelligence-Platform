"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, FileSearch, Sparkles, Wand2 } from "lucide-react";
import type { ResumeAnalysisResult, StudentWithPrediction } from "@/lib/types";

interface Props {
  student: StudentWithPrediction;
  geminiKey: string;
}

const ROLES = [
  "AI/ML Engineer",
  "Full-Stack Developer",
  "Data Scientist",
  "Embedded Systems Engineer",
  "Product & Business Analyst",
  "Bioinformatics Analyst",
];

const SAMPLE_RESUME = `Aarav Deshmukh — B.Tech Computer Science (CGPA: 8.85/10)
SUMMARY
Final-year Computer Science undergraduate focused on applied machine learning, backend APIs, and scalable educational analytics.

EDUCATION
B.Tech in Computer Science, National Technological Institute (2023 - 2027)

TECHNICAL SKILLS
Python, TypeScript, SQL, Machine Learning, Scikit-learn, React, Git, Data Structures

EXPERIENCE & PROJECTS
- Built an automated academic risk classifier in Python and Scikit-learn on 1,500 student records achieving 97% accuracy.
- Developed a full-stack student analytics portal with SQLite and REST APIs, reducing reporting query latency by 42%.
- Worked on a team hackathon prototype for study planning and exam prep.`;

export function ResumeAnalyzer({ student, geminiKey }: Props) {
  const [targetRole, setTargetRole] = useState("AI/ML Engineer");
  const [resumeText, setResumeText] = useState(SAMPLE_RESUME);
  const [analysis, setAnalysis] = useState<ResumeAnalysisResult | null>(null);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [engine, setEngine] = useState("local-analytical-engine");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleAnalyze(e?: React.FormEvent) {
    e?.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: student.id,
          targetRole,
          resumeText,
          geminiApiKey: geminiKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setAnalysis(data.analysis);
      setAiNote(data.aiCoachNote || null);
      setEngine(data.engine || "local-analytical-engine");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error analyzing resume");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            AI Resume & ATS Analyzer
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            ATS Keyword Audit, Impact Scoring & Bullet Rewriter
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Paste a student resume below to benchmark ATS match, quantified impact, and missing role competencies.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setResumeText(SAMPLE_RESUME)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          Load Sample CS Resume
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Input Form */}
        <form
          onSubmit={handleAnalyze}
          className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Target Career Role
            </label>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white"
            >
              {ROLES.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Resume Content (Plain Text)
            </label>
            <textarea
              rows={12}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste resume summary, education, skills, projects, and internship bullets..."
              className="w-full rounded-lg border border-slate-200 p-3 text-xs font-[family-name:var(--font-mono)] leading-relaxed focus:border-blue-500 focus:outline-none"
            />
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer disabled:opacity-50"
          >
            <FileSearch className="h-4 w-4" />
            {loading ? "Analyzing Resume..." : "Run ATS & Impact Audit"}
          </button>
        </form>

        {/* Right: Results */}
        <div className="lg:col-span-7 space-y-5">
          {!analysis ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <FileSearch className="mx-auto h-10 w-10 text-slate-300" />
              <h3 className="mt-3 text-sm font-semibold text-slate-800">Ready to Audit</h3>
              <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
                Click &quot;Run ATS &amp; Impact Audit&quot; to score keyword coverage against {targetRole}, detect weak verbs, and generate stronger bullet points.
              </p>
              <button
                onClick={() => handleAnalyze()}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                <Wand2 className="h-3.5 w-3.5" /> Analyze Sample Now
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="text-xs text-slate-500">Overall Score</div>
                  <div className="mt-1 font-[family-name:var(--font-mono)] text-2xl font-bold text-blue-700">
                    {analysis.overallScore}/100
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="text-xs text-slate-500">ATS Match</div>
                  <div className="mt-1 font-[family-name:var(--font-mono)] text-2xl font-bold text-slate-900">
                    {analysis.atsScore}%
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="text-xs text-slate-500">Impact Score</div>
                  <div className="mt-1 font-[family-name:var(--font-mono)] text-2xl font-bold text-emerald-700">
                    {analysis.impactScore}%
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="text-xs text-slate-500">Metrics Found</div>
                  <div className="mt-1 font-[family-name:var(--font-mono)] text-2xl font-bold text-slate-900">
                    {analysis.quantifiedMetricsCount}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900">Skill Keyword Coverage ({analysis.targetRole})</h3>
                  <span className="text-[11px] font-[family-name:var(--font-mono)] text-slate-500">{engine}</span>
                </div>
                <div>
                  <div className="text-xs font-medium text-emerald-700 mb-1.5 flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Matched Keywords ({analysis.matchedSkills.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.matchedSkills.map((sk) => (
                      <span
                        key={sk}
                        className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-xs font-medium text-emerald-800"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-amber-700 mb-1.5 flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" /> Missing High-Value Keywords ({analysis.missingSkills.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.missingSkills.map((sk) => (
                      <span
                        key={sk}
                        className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-xs font-medium text-amber-800"
                      >
                        + {sk}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">Actionable Improvements & Bullet Rewrites</h3>
                <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
                  {analysis.improvements.map((imp) => (
                    <li key={imp}>{imp}</li>
                  ))}
                </ul>
                {analysis.rewrittenBullets.map((b, i) => (
                  <div key={i} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1.5">
                    <div className="text-slate-500">
                      <span className="font-semibold text-slate-700">Original:</span> {b.original}
                    </div>
                    <div className="text-blue-900 bg-blue-50/70 rounded p-2 border border-blue-100">
                      <span className="font-semibold text-blue-700">Upgraded:</span> {b.improved}
                    </div>
                  </div>
                ))}
                {aiNote && (
                  <div className="rounded-lg border border-indigo-200 bg-indigo-50/60 p-3 text-xs text-indigo-950">
                    <div className="font-semibold flex items-center gap-1 mb-1">
                      <Sparkles className="h-3.5 w-3.5 text-indigo-600" /> Gemini Recruiter Note
                    </div>
                    {aiNote}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
