"use client";

import React, { useState } from "react";
import { Download, Plus, Search, Trash2, UserCheck, X } from "lucide-react";
import type { StudentWithPrediction } from "@/lib/types";

interface Props {
  students: StudentWithPrediction[];
  activeStudentId: number;
  onSelectStudent: (id: number) => void;
  onRefresh: () => Promise<void>;
}

const STREAMS = [
  "All",
  "Computer Science",
  "Data Science",
  "Electronics",
  "Commerce & FinTech",
  "Biotech & Health",
];

export function StudentManager({ students, activeStudentId, onSelectStudent, onRefresh }: Props) {
  const [query, setQuery] = useState("");
  const [streamFilter, setStreamFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    stream: "Computer Science",
    semester: 4,
    target_goal: "AI/ML Engineer",
    attendance_pct: 84,
    weekly_study_hours: 18,
    assignment_completion_pct: 85,
    prev_semester_gpa: 8.1,
    mock_test_avg: 76,
    practice_problems_weekly: 22,
    lab_engagement_score: 82,
    sleep_hours_avg: 7.2,
    extracurricular_hours: 4,
    backlogs_count: 0,
    skills: "Python, SQL, Machine Learning, TypeScript",
    interests: "Applied AI, Backend Systems",
  });

  const filtered = students.filter((s) => {
    const matchesStream = streamFilter === "All" || s.stream === streamFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.full_name.toLowerCase().includes(q) ||
      s.code.toLowerCase().includes(q) ||
      s.target_goal.toLowerCase().includes(q);
    return matchesStream && matchesQuery;
  });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add student");
      await onRefresh();
      if (data.student?.id) onSelectStudent(data.student.id);
      setShowModal(false);
      setForm({ ...form, full_name: "", email: "" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error adding student");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (students.length <= 1) return;
    await fetch(`/api/students?id=${id}`, { method: "DELETE" });
    await onRefresh();
  }

  function exportCsv() {
    const headers = [
      "Code",
      "Name",
      "Stream",
      "Semester",
      "GPA",
      "Attendance%",
      "MockAvg%",
      "Backlogs",
      "PredictedScore%",
      "RiskLevel",
    ];
    const rows = filtered.map((s) => [
      s.code,
      `"${s.full_name}"`,
      `"${s.stream}"`,
      s.semester,
      s.prev_semester_gpa,
      s.attendance_pct,
      s.mock_test_avg,
      s.backlogs_count,
      s.prediction.predictedScore,
      s.prediction.riskLevel,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pathforge_cohort_report.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Smart Student Management
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Student Academic Records & Risk Directory
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Add, search, benchmark, and export student profiles backed by real-time ML readiness scoring.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add Student
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by student name, ID code, or career goal..."
            className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {STREAMS.map((st) => (
            <button
              key={st}
              onClick={() => setStreamFilter(st)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                streamFilter === st
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Student Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Stream & Sem</th>
                <th className="px-4 py-3 font-semibold">GPA</th>
                <th className="px-4 py-3 font-semibold">Attendance</th>
                <th className="px-4 py-3 font-semibold">Mock Avg</th>
                <th className="px-4 py-3 font-semibold">ML Predicted</th>
                <th className="px-4 py-3 font-semibold">Risk Tier</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => {
                const isSelected = s.id === activeStudentId;
                return (
                  <tr key={s.id} className={isSelected ? "bg-blue-50/40" : "hover:bg-slate-50/80"}>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{s.full_name}</div>
                      <div className="text-xs text-slate-500">
                        <span className="font-[family-name:var(--font-mono)]">{s.code}</span> · {s.target_goal}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <div>{s.stream}</div>
                      <div className="text-xs text-slate-500">Semester {s.semester}</div>
                    </td>
                    <td className="px-4 py-3 font-[family-name:var(--font-mono)] font-semibold tabular-nums">
                      {s.prev_semester_gpa.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 font-[family-name:var(--font-mono)] tabular-nums">
                      {s.attendance_pct}%
                    </td>
                    <td className="px-4 py-3 font-[family-name:var(--font-mono)] tabular-nums">
                      {s.mock_test_avg}%
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-[family-name:var(--font-mono)] font-bold text-slate-900 tabular-nums">
                        {s.prediction.predictedScore}%
                      </span>
                      <span className="ml-1.5 text-xs text-slate-400">
                        ({s.prediction.readinessTier})
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          s.prediction.riskLevel === "High"
                            ? "bg-red-50 text-red-700 border border-red-200"
                            : s.prediction.riskLevel === "Moderate"
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}
                      >
                        {s.prediction.riskLevel} ({Math.round(s.prediction.riskProbability * 100)}%)
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => onSelectStudent(s.id)}
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                            isSelected
                              ? "bg-blue-600 text-white"
                              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <UserCheck className="h-3.5 w-3.5" />
                          {isSelected ? "Active" : "Set Active"}
                        </button>
                        {students.length > 1 && (
                          <button
                            onClick={() => handleDelete(s.id)}
                            title="Remove student"
                            className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Student Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">Enroll New Student Profile</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              {error && <p className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700">{error}</p>}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
                  <input
                    required
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    placeholder="e.g. Priya Sharma"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Academic Stream</label>
                  <select
                    value={form.stream}
                    onChange={(e) => setForm({ ...form, stream: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    {STREAMS.filter((x) => x !== "All").map((st) => (
                      <option key={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Target Career Goal</label>
                  <input
                    value={form.target_goal}
                    onChange={(e) => setForm({ ...form, target_goal: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Semester</label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={form.semester}
                    onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Previous GPA (0-10)</label>
                  <input
                    type="number"
                    step="0.1"
                    min={0}
                    max={10}
                    value={form.prev_semester_gpa}
                    onChange={(e) => setForm({ ...form, prev_semester_gpa: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Attendance (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={form.attendance_pct}
                    onChange={(e) => setForm({ ...form, attendance_pct: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Mock Test Avg (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={form.mock_test_avg}
                    onChange={(e) => setForm({ ...form, mock_test_avg: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Pending Backlogs</label>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={form.backlogs_count}
                    onChange={(e) => setForm({ ...form, backlogs_count: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Skills (comma-separated)</label>
                <input
                  value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 cursor-pointer disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save to Cohort"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
