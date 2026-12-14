"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, Bot, Cpu, Layers, Send, Sparkles, TrendingUp } from "lucide-react";
import type { CopilotResponse, DigitalTwinSimulation, ModuleTab, StudentWithPrediction } from "@/lib/types";

interface Props {
  student: StudentWithPrediction;
  geminiKey: string;
  onNavigate: (tab: ModuleTab) => void;
}

export function DigitalTwinCopilot({ student, geminiKey, onNavigate }: Props) {
  const [extraHours, setExtraHours] = useState(4);
  const [sim, setSim] = useState<DigitalTwinSimulation | null>(null);
  const [mode, setMode] = useState<"strategy" | "sop" | "outreach">("strategy");
  const [query, setQuery] = useState("Analyze risk drivers, 12-month upside, and highest-ROI career move.");
  const [copilot, setCopilot] = useState<CopilotResponse | null>(null);
  const [loadingCopilot, setLoadingCopilot] = useState(false);

  useEffect(() => {
    fetch(`/api/trajectory?studentId=${student.id}&extraHours=${extraHours}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.simulation) setSim(d.simulation);
      });
  }, [student.id, extraHours]);

  async function runCopilot(selectedMode = mode, customQuery = query) {
    setLoadingCopilot(true);
    try {
      const res = await fetch("/api/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: student.id,
          mode: selectedMode,
          query: customQuery,
          geminiApiKey: geminiKey,
        }),
      });
      const data = await res.json();
      if (data.answer) setCopilot(data);
    } finally {
      setLoadingCopilot(false);
    }
  }

  useEffect(() => {
    runCopilot("strategy", "Analyze risk drivers, 12-month upside, and highest-ROI career move.");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [student.id]);

  // SVG Chart Geometry
  const W = 540;
  const H = 200;
  const padX = 36;
  const padY = 20;
  const plotW = W - padX * 2;
  const plotH = H - padY * 2;

  const toX = (idx: number, len: number) => padX + (idx / Math.max(1, len - 1)) * plotW;
  const toY = (score: number) => padY + ((100 - Math.max(20, Math.min(100, score))) / 80) * plotH;

  const pts = sim?.trajectory || [];
  const basePath = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${toX(i, pts.length)} ${toY(p.baselineScore)}`).join(" ");
  const optPath = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${toX(i, pts.length)} ${toY(p.optimizedScore)}`).join(" ");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            AI Digital Twin &amp; Multi-Engine Copilot
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            12-Month Trajectory Simulator &amp; Grounded Strategy Copilot
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Compares baseline trajectory vs. AI-optimized habits for{" "}
            <span className="font-semibold text-slate-800">{student.full_name}</span> and synthesizes evidence across all PathForge engines.
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs">
          Extra Study Effort:{" "}
          <span className="font-[family-name:var(--font-mono)] font-bold text-blue-700">+{extraHours} hrs/wk</span>
        </div>
      </div>

      {/* Top Row: 12-Month SVG Chart + ROI Matrix */}
      {sim && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  12-Month Score &amp; Placement Trajectory
                </h2>
                <p className="text-xs text-slate-500">
                  Projected lift: <span className="font-semibold text-emerald-700">+{sim.scoreGain} pts</span> ({sim.currentPredictedScore}% → {sim.projected12MoScore}%) · Risk {sim.currentRiskPct}% → {sim.projected12MoRiskPct}%
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1 text-slate-500">
                  <span className="inline-block w-3 h-0.5 bg-slate-400" /> Current Pace
                </span>
                <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                  <span className="inline-block w-3 h-0.5 bg-emerald-600" /> AI-Optimized
                </span>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-52">
                {[40, 60, 80, 100].map((val) => {
                  const y = toY(val);
                  return (
                    <g key={val}>
                      <line x1={padX} y1={y} x2={W - padX} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                      <text x={6} y={y + 4} className="fill-slate-400 text-[10px] font-mono">
                        {val}%
                      </text>
                    </g>
                  );
                })}
                {basePath && (
                  <path d={basePath} fill="none" stroke="#94a3b8" strokeWidth="2.2" strokeDasharray="5 4" />
                )}
                {optPath && <path d={optPath} fill="none" stroke="#059669" strokeWidth="3" />}
                {pts.map((p, i) => (
                  <g key={p.month}>
                    <circle cx={toX(i, pts.length)} cy={toY(p.baselineScore)} r="3.5" fill="#64748b" />
                    <circle cx={toX(i, pts.length)} cy={toY(p.optimizedScore)} r="4.5" fill="#059669" />
                    <text
                      x={toX(i, pts.length)}
                      y={H - 3}
                      textAnchor="middle"
                      className="fill-slate-500 text-[10px] font-mono"
                    >
                      {p.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg bg-slate-50 border border-slate-200 p-3">
              <div className="text-xs font-medium text-slate-700">
                Simulate Extra Weekly Focus: <span className="font-mono font-bold text-blue-700">+{extraHours} hrs/wk</span>
              </div>
              <input
                type="range"
                min={0}
                max={12}
                step={1}
                value={extraHours}
                onChange={(e) => setExtraHours(Number(e.target.value))}
                className="w-full sm:w-56 accent-blue-600 cursor-pointer"
              />
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <TrendingUp className="h-4 w-4 text-emerald-600" /> 3-Track Career ROI Comparison
            </div>
            <div className="space-y-2.5">
              {sim.roiMatrix.map((opt) => (
                <div key={opt.trackName} className="rounded-lg border border-slate-200 p-3 hover:border-blue-300 transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">{opt.trackName}</span>
                    <span className="font-[family-name:var(--font-mono)] text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                      {opt.readinessProbability}% Odds
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-600 font-medium">
                    {opt.projectedCompOrOutcome} · {opt.horizonMonths} mo · {opt.effortHoursPerWeek} hrs/wk
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">Unlock: {opt.keyUnlock}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Row: Multi-Module AI Strategy Copilot */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Bot className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">PathForge Multi-Engine AI Copilot</h2>
              <p className="text-xs text-slate-500">
                Orchestrates ML Predictor + Career Matcher + Admissions + Digital Twin before generating advice
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "strategy", label: "Executive Strategy", q: "Analyze risk drivers, 12-month upside, and highest-ROI career move." },
              { id: "sop", label: "Generate SOP Draft", q: "Write a tailored Statement of Purpose opening for my top-fit program." },
              { id: "outreach", label: "Recruiter Cold DM", q: "Draft a concise hiring manager outreach message." },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  const nextMode = m.id as "strategy" | "sop" | "outreach";
                  setMode(nextMode);
                  setQuery(m.q);
                  runCopilot(nextMode, m.q);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  mode === m.id ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCopilot(mode, query);
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask anything across academic risk, admissions, careers, or SOP generation..."
            className="flex-1 rounded-lg border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loadingCopilot}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {loadingCopilot ? "Synthesizing..." : "Run Copilot"}
          </button>
        </form>

        {copilot && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-900">
                  <Sparkles className="h-4 w-4 text-blue-600" /> Grounded Copilot Synthesis
                </span>
                <span className="text-[11px] font-[family-name:var(--font-mono)] text-slate-500">
                  {copilot.engine}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-slate-800 whitespace-pre-line">{copilot.answer}</p>
              <button
                onClick={() => onNavigate(copilot.suggestedAction.targetTab)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                {copilot.suggestedAction.label} <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <Layers className="h-4 w-4 text-emerald-600" /> Transparent Evidence Trace (4 Engines Consulted)
              </div>
              {copilot.evidenceTrace.map((ev) => (
                <div key={ev.engine} className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                    <Cpu className="h-3 w-3 text-blue-600" /> {ev.engine}
                  </div>
                  <div className="mt-0.5 text-slate-600">{ev.signal}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
