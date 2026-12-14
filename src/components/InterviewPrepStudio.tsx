"use client";

import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, MessageSquareCode, Mic, MicOff, Play, Sparkles, Timer } from "lucide-react";
import type { InterviewEvaluation, InterviewPrompt, StudentWithPrediction } from "@/lib/types";

interface Props {
  student: StudentWithPrediction;
  geminiKey: string;
}

interface SessionHistoryItem {
  id: number;
  target_role: string;
  question: string;
  overall_score: number;
  created_at: string;
}

const SAMPLE_ANSWER =
  "First, I would check for data leakage and confirm whether any target-derived features entered the training split. Second, I would inspect learning curves across stratified 5-fold cross-validation to confirm variance. Then I would apply L2 regularization (Ridge or weight decay), prune noisy features, and evaluate Precision, Recall, and F1 rather than relying on raw accuracy alone.";

export function InterviewPrepStudio({ student, geminiKey }: Props) {
  const [prompts, setPrompts] = useState<InterviewPrompt[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [answer, setAnswer] = useState(SAMPLE_ANSWER);
  const [evaluation, setEvaluation] = useState<InterviewEvaluation | null>(null);
  const [engine, setEngine] = useState("local-analytical-engine");
  const [history, setHistory] = useState<SessionHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [timerActive, setTimerActive] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState("");
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    fetch("/api/interview")
      .then((r) => r.json())
      .then((d) => {
        if (d.prompts?.length) {
          setPrompts(d.prompts);
          setSelectedId(d.prompts[0].id);
        }
        if (d.history) setHistory(d.history);
      });
  }, []);

  useEffect(() => {
    if (!timerActive || secondsLeft <= 0) return;
    const id = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [timerActive, secondsLeft]);

  const activePrompt = prompts.find((p) => p.id === selectedId) ?? prompts[0];

  function toggleVoiceDictation() {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const w = window as unknown as Record<string, unknown>;
    const SpeechRec = (w.SpeechRecognition || w.webkitSpeechRecognition) as
      | (new () => {
          continuous: boolean;
          interimResults: boolean;
          lang: string;
          onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
          onerror: () => void;
          onend: () => void;
          start: () => void;
          stop: () => void;
        })
      | undefined;

    if (!SpeechRec) {
      setVoiceNote("Browser SpeechRecognition unavailable here — type directly or use Chrome/Edge.");
      return;
    }

    const rec = new SpeechRec();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = "en-US";
    rec.onresult = (ev) => {
      const lastIdx = ev.results.length - 1;
      const transcript = ev.results[lastIdx][0].transcript;
      setAnswer((prev) => (prev ? `${prev.trim()} ${transcript}` : transcript));
    };
    rec.onerror = () => {
      setListening(false);
      setVoiceNote("Microphone permission denied or unavailable.");
    };
    rec.onend = () => setListening(false);
    rec.start();
    recognitionRef.current = rec;
    setVoiceNote("Listening via browser Web Speech API...");
    setListening(true);
    if (!timerActive) setTimerActive(true);
  }

  async function submitResponse(e?: React.FormEvent) {
    e?.preventDefault();
    if (!activePrompt) return;
    setLoading(true);
    setTimerActive(false);
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
    }

    const elapsedSeconds = 180 - secondsLeft > 5 ? 180 - secondsLeft : 38;
    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: student.id,
          promptId: activePrompt.id,
          answer,
          elapsedSeconds,
          geminiApiKey: geminiKey,
        }),
      });
      const data = await res.json();
      if (data.evaluation) {
        setEvaluation(data.evaluation);
        setEngine(data.engine || "local-analytical-engine");
      }
      if (data.history) setHistory(data.history);
    } finally {
      setLoading(false);
    }
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            AI Voice &amp; Rubric Interview Lab
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Mock Technical &amp; STAR Behavioral Interview Studio
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Includes browser voice dictation, speaking pace (WPM) &amp; filler-word detection, STAR scoring, and follow-up probing.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleVoiceDictation}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
              listening
                ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            {listening ? "Stop Mic" : "Voice Dictate"}
          </button>
          <button
            onClick={() => {
              setSecondsLeft(180);
              setTimerActive((v) => !v);
            }}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              timerActive
                ? "border-rose-300 bg-rose-50 text-rose-700"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Timer className="h-4 w-4" />
            <span className="font-[family-name:var(--font-mono)] tabular-nums">
              {mm}:{ss}
            </span>
            {timerActive ? "Pause Timer" : "Start 3m Drill"}
          </button>
        </div>
      </div>

      {voiceNote && <p className="text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">{voiceNote}</p>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {prompts.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedId(p.id);
                    setEvaluation(null);
                  }}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                    p.id === activePrompt?.id
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {p.role} · {p.category}
                </button>
              ))}
            </div>

            {activePrompt && (
              <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-4">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-blue-700">
                  <span>{activePrompt.category}</span>
                  <span>Difficulty: {activePrompt.difficulty}</span>
                </div>
                <p className="mt-1.5 text-base font-semibold text-slate-900 leading-snug">
                  {activePrompt.question}
                </p>
              </div>
            )}

            <form onSubmit={submitResponse} className="space-y-3">
              <textarea
                rows={7}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Speak via Voice Dictate or structure your answer using First/Second/Then or STAR..."
                className="w-full rounded-lg border border-slate-200 p-3 text-sm leading-relaxed focus:border-blue-500 focus:outline-none"
              />
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setAnswer(SAMPLE_ANSWER)}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Load Example Answer
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer disabled:opacity-50"
                >
                  <Play className="h-4 w-4" />
                  {loading ? "Evaluating..." : "Evaluate Response"}
                </button>
              </div>
            </form>
          </div>

          {history.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2.5">
                Recent Persisted Mock Sessions
              </h3>
              <div className="space-y-2">
                {history.slice(0, 3).map((h) => (
                  <div key={h.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
                    <span className="truncate font-medium text-slate-700 max-w-md">{h.question}</span>
                    <span className="font-[family-name:var(--font-mono)] font-bold text-blue-700 shrink-0 ml-2">
                      {h.overall_score}/100
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-4">
          {!evaluation ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <MessageSquareCode className="mx-auto h-10 w-10 text-slate-300" />
              <h3 className="mt-3 text-sm font-semibold text-slate-800">Instant Rubric &amp; Pace Feedback</h3>
              <p className="mt-1 text-xs text-slate-500">
                Submit your response to analyze Clarity, Technical Depth, STAR Structure, WPM pacing, filler words, and a follow-up probing question.
              </p>
              <button
                onClick={() => submitResponse()}
                className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                Evaluate Current Answer
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-xs text-slate-500">Composite Interview Score</span>
                  <div className="font-[family-name:var(--font-mono)] text-3xl font-bold text-blue-700">
                    {evaluation.overallScore}/100
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-[family-name:var(--font-mono)] text-slate-500 bg-slate-100 px-2 py-1 rounded">
                    {engine}
                  </span>
                  <div className="mt-1 text-[11px] font-mono text-slate-500">
                    {evaluation.wordCount} words {evaluation.estimatedWpm ? `· ~${evaluation.estimatedWpm} WPM` : ""}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                  <div className="text-slate-500">Clarity</div>
                  <div className="font-[family-name:var(--font-mono)] font-bold text-slate-900 mt-0.5">
                    {evaluation.clarityScore}%
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                  <div className="text-slate-500">Technical</div>
                  <div className="font-[family-name:var(--font-mono)] font-bold text-slate-900 mt-0.5">
                    {evaluation.technicalScore}%
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                  <div className="text-slate-500">STAR Struct.</div>
                  <div className="font-[family-name:var(--font-mono)] font-bold text-slate-900 mt-0.5">
                    {evaluation.structureScore}%
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-3 text-xs text-slate-700 leading-relaxed">
                <div className="font-semibold text-blue-900 flex items-center gap-1.5 mb-1">
                  <Sparkles className="h-3.5 w-3.5 text-blue-600" /> Interviewer Coaching
                </div>
                {evaluation.feedback}
              </div>

              <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
                <span className="font-bold">Next AI Probe:</span> {evaluation.followUpQuestion.replace(/^Follow-up Probe:\s*/i, "")}
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-700 mb-1.5">Key Concepts Covered</div>
                <div className="flex flex-wrap gap-1.5">
                  {evaluation.matchedConcepts.map((c) => (
                    <span
                      key={c}
                      className="inline-flex items-center gap-1 rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] text-emerald-800"
                    >
                      <CheckCircle2 className="h-3 w-3" /> {c}
                    </span>
                  ))}
                  {evaluation.missingConcepts.slice(0, 4).map((c) => (
                    <span
                      key={c}
                      className="rounded bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] text-amber-800"
                    >
                      Add: {c}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700">
                <div className="font-semibold text-slate-900 mb-1">High-Scoring Answer Blueprint</div>
                {evaluation.improvedStructure}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
