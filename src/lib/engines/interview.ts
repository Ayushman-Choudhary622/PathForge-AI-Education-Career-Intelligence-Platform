export interface InterviewPrompt {
  id: string;
  role: string;
  difficulty: "Core" | "Intermediate" | "Senior";
  category: "Technical" | "System Design" | "Behavioral (STAR)";
  question: string;
  expectedConcepts: string[];
  modelOutline: string;
}

export interface InterviewEvaluation {
  clarityScore: number;
  technicalScore: number;
  structureScore: number;
  overallScore: number;
  matchedConcepts: string[];
  missingConcepts: string[];
  feedback: string;
  improvedStructure: string;
}

export const INTERVIEW_BANK: InterviewPrompt[] = [
  {
    id: "aiml-overfit",
    role: "AI/ML Engineer",
    difficulty: "Core",
    category: "Technical",
    question:
      "You observe 97% training accuracy on a student risk classifier, but validation accuracy drops to 68%. How do you diagnose and fix this?",
    expectedConcepts: ["overfitting", "regularization", "cross-validation", "leakage", "features", "dropout", "l2"],
    modelOutline:
      "1) Confirm data leakage or class imbalance first; 2) Inspect train/val learning curves; 3) Apply L2 regularization (Ridge/Weight Decay), cross-validation, early stopping, or feature pruning; 4) Re-evaluate using F1 / PR-AUC.",
  },
  {
    id: "aiml-rag",
    role: "AI/ML Engineer",
    difficulty: "Intermediate",
    category: "System Design",
    question:
      "Design an academic advising assistant that answers student policy and cutoff questions without hallucinating outdated numbers.",
    expectedConcepts: ["retrieval", "embeddings", "grounding", "metadata", "citations", "evaluation", "latency"],
    modelOutline:
      "1) Separate structured SQL rules/cutoffs from unstructured handbook chunks; 2) Hybrid retrieval with source citations; 3) Fallback refusal when confidence is low; 4) Track groundedness & latency metrics.",
  },
  {
    id: "fullstack-perf",
    role: "Full-Stack Developer",
    difficulty: "Intermediate",
    category: "Technical",
    question:
      "A student analytics dashboard slows down noticeably when filtering 50,000 records. Walk through how you profile and optimize both backend and UI.",
    expectedConcepts: ["index", "pagination", "cache", "sql", "memoization", "debounce", "query"],
    modelOutline:
      "1) Measure query latency and network payload; 2) Add composite SQL indexes and server-side pagination/filtering; 3) Debounce search inputs and cache read-heavy aggregates; 4) Virtualize long tables on the client.",
  },
  {
    id: "ds-imbalance",
    role: "Data Scientist",
    difficulty: "Core",
    category: "Technical",
    question:
      "Only 8% of students in your dataset are at academic risk. Why is raw accuracy misleading, and which evaluation metrics should you prioritize?",
    expectedConcepts: ["precision", "recall", "f1", "threshold", "imbalance", "roc", "false negative"],
    modelOutline:
      "1) A dummy all-negative model gets 92% accuracy while missing every at-risk student; 2) Prioritize Recall and F1-score (plus PR-AUC) because false negatives carry high intervention cost; 3) Tune decision threshold with domain advisors.",
  },
  {
    id: "analyst-drop",
    role: "Product & Business Analyst",
    difficulty: "Intermediate",
    category: "System Design",
    question:
      "Weekly active usage of your learning path planner dropped 18% after a UI redesign. How do you investigate the root cause using cohort metrics?",
    expectedConcepts: ["funnel", "cohort", "segmentation", "retention", "a/b", "hypothesis", "baseline"],
    modelOutline:
      "1) Check telemetry/instrumentation integrity first; 2) Segment drop by device, user tenure, and onboarding funnel step; 3) Compare returning vs new cohorts; 4) Ship a targeted A/B test to validate recovery.",
  },
  {
    id: "behavioral-star",
    role: "All Roles",
    difficulty: "Core",
    category: "Behavioral (STAR)",
    question:
      "Tell me about a time a technical project hit a major blocker or deadline risk. What actions did you take and what was the measurable outcome?",
    expectedConcepts: ["situation", "task", "action", "result", "tradeoff", "metric", "team"],
    modelOutline:
      "Situation: Brief context & deadline. Task: Your specific ownership. Action: Scope triage, root-cause fix, and communication. Result: Quantified delivery impact and lesson learned.",
  },
];

export function evaluateInterviewAnswer(prompt: InterviewPrompt, answer: string): InterviewEvaluation {
  const clean = answer.trim();
  const lower = clean.toLowerCase();
  const words = clean.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const matchedConcepts = prompt.expectedConcepts.filter((c) => lower.includes(c));
  const missingConcepts = prompt.expectedConcepts.filter((c) => !lower.includes(c));

  const structureSignals = ["first", "second", "then", "finally", "because", "result", "therefore", "1)", "2)", "step"];
  const structureHits = structureSignals.filter((s) => lower.includes(s)).length;

  const clarityScore = Math.min(
    100,
    Math.round((wordCount >= 45 && wordCount <= 260 ? 68 : wordCount >= 20 ? 45 : 22) + Math.min(structureHits, 4) * 8)
  );
  const technicalScore = Math.min(
    100,
    Math.round((matchedConcepts.length / Math.max(1, prompt.expectedConcepts.length * 0.65)) * 88 + (wordCount > 30 ? 12 : 0))
  );
  const structureScore = Math.min(
    100,
    Math.round(35 + Math.min(structureHits, 4) * 14 + (clean.includes("\n") || clean.includes(",") ? 10 : 0))
  );

  const overallScore = Math.round(0.3 * clarityScore + 0.45 * technicalScore + 0.25 * structureScore);

  const feedbackParts: string[] = [];
  if (overallScore >= 78) {
    feedbackParts.push("Strong, well-structured response covering core engineering trade-offs.");
  } else if (overallScore >= 55) {
    feedbackParts.push("Solid foundation, though adding clearer step-by-step reasoning and concrete metrics will elevate your score.");
  } else {
    feedbackParts.push("Response is currently too brief or missing core technical anchors. Expand using numbered steps.");
  }

  if (missingConcepts.length > 0) {
    feedbackParts.push(`Consider weaving in: ${missingConcepts.slice(0, 4).join(", ")}.`);
  }

  return {
    clarityScore,
    technicalScore,
    structureScore,
    overallScore,
    matchedConcepts,
    missingConcepts,
    feedback: feedbackParts.join(" "),
    improvedStructure: prompt.modelOutline,
  };
}
