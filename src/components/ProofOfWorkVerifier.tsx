"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, ExternalLink, GitBranch, Search, ShieldCheck, Star } from "lucide-react";
import type { GitHubAuditResult, StudentWithPrediction } from "@/lib/types";

interface Props {
  student: StudentWithPrediction;
}

const ROLES = [
  "AI/ML Engineer",
  "Full-Stack Developer",
  "Data Scientist",
  "Embedded Systems Engineer",
  "Product & Business Analyst",
  "Bioinformatics Analyst",
];

export function ProofOfWorkVerifier({ student }: Props) {
  const [username, setUsername] = useState("Ayushman-Choudhary622");
  const [targetRole, setTargetRole] = useState("AI/ML Engineer");
  const [audit, setAudit] = useState<GitHubAuditResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function runAudit(e?: React.FormEvent) {
    e?.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/github-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: student.id,
          username,
          targetRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Audit failed");
      setAudit(data.audit);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error verifying GitHub profile");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    runAudit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [student.id]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Live GitHub Proof-of-Work Verifier
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Code Evidence Audit: Resume Claims vs. Public Repositories
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Cross-checks claimed skills for <span className="font-semibold text-slate-800">{student.full_name}</span> against real GitHub repositories, languages, and commit documentation.
        </p>
      </div>

      <form
        onSubmit={runAudit}
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-5">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Public GitHub Username</label>
          <div className="relative">
            <GitBranch className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. Ayushman-Choudhary622"
              className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm"
            />
          </div>
        </div>
        <div className="sm:col-span-4">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Target Role Benchmark</label>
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
        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer disabled:opacity-50"
          >
            <Search className="h-4 w-4" />
            {loading ? "Auditing..." : "Verify GitHub"}
          </button>
        </div>
        {error && <p className="sm:col-span-12 text-xs text-red-600">{error}</p>}
      </form>

      {audit && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">Proof-of-Work Score</div>
              <div className="mt-1 font-[family-name:var(--font-mono)] text-2xl font-bold text-blue-700">
                {audit.proofOfWorkScore}/100
              </div>
              <div className="mt-1 text-[11px] font-mono text-slate-400">{audit.source}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">Public Repositories</div>
              <div className="mt-1 font-[family-name:var(--font-mono)] text-2xl font-bold text-slate-900">
                {audit.publicReposCount}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">{audit.profileName}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">Verified Claimed Skills</div>
              <div className="mt-1 font-[family-name:var(--font-mono)] text-2xl font-bold text-emerald-700">
                {audit.verifiedSkills.length}/{student.skills.length}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">Backed by repo evidence</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">Top Language</div>
              <div className="mt-1 text-xl font-bold text-slate-900">
                {audit.detectedLanguages[0]?.language || "TypeScript"}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                {audit.detectedLanguages.length} languages detected
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-emerald-600" /> Skill Verification Matrix
              </div>

              <div>
                <div className="text-xs font-medium text-emerald-700 mb-1.5 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Verified via Public Code ({audit.verifiedSkills.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {audit.verifiedSkills.length > 0 ? (
                    audit.verifiedSkills.map((sk) => (
                      <span
                        key={sk}
                        className="rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
                      >
                        {sk}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">No claimed skills matched public repos yet.</span>
                  )}
                </div>
              </div>

              <div>
                <div className="text-xs font-medium text-amber-700 mb-1.5 flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5" /> Unverified Resume Claims ({audit.unverifiedClaimedSkills.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {audit.unverifiedClaimedSkills.map((sk) => (
                    <span
                      key={sk}
                      className="rounded-md bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-medium text-amber-800"
                    >
                      Needs Repo Proof: {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-3.5 space-y-1.5">
                <div className="text-xs font-bold text-blue-900">AI-Recommended Next Capstone</div>
                <div className="text-xs font-semibold text-slate-900">{audit.recommendedCapstone.title}</div>
                <p className="text-xs text-slate-600">{audit.recommendedCapstone.why}</p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {audit.recommendedCapstone.stack.map((st) => (
                    <span key={st} className="rounded bg-white border border-blue-200 px-2 py-0.5 text-[11px] font-mono text-blue-800">
                      {st}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">Inspected Public Repositories</h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {audit.topRepositories.map((repo) => (
                  <a
                    key={repo.name}
                    href={repo.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-slate-200 p-3 hover:border-blue-400 hover:bg-blue-50/20 transition-colors block"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 truncate">{repo.name}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    </div>
                    <p className="mt-1 text-[11px] text-slate-600 line-clamp-2">{repo.description}</p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                      <span>{repo.language}</span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3 text-amber-500" /> {repo.stars} · {repo.updatedAt}
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
