import type { StudentRecord, LearningTaskRecord } from "@/lib/db/client";
import type { PredictionResult } from "@/lib/ml/predictor";
import type { AdmissionEvaluation } from "@/lib/engines/admissions";
import type { ResumeAnalysisResult } from "@/lib/engines/resume";
import type { CareerRecommendation } from "@/lib/engines/careers";
import type { InterviewEvaluation, InterviewPrompt } from "@/lib/engines/interview";

import type { GitHubAuditResult } from "@/lib/engines/githubVerifier";
import type { DigitalTwinSimulation } from "@/lib/engines/trajectory";
import type { CopilotResponse } from "@/lib/engines/copilot";

export type ModuleTab =
  | "overview"
  | "digital-twin"
  | "github-audit"
  | "students"
  | "predictor"
  | "admissions"
  | "resume"
  | "careers"
  | "learning-path"
  | "interview";

export interface StudentWithPrediction extends StudentRecord {
  prediction: PredictionResult;
}

export type {
  LearningTaskRecord,
  PredictionResult,
  AdmissionEvaluation,
  ResumeAnalysisResult,
  CareerRecommendation,
  InterviewEvaluation,
  InterviewPrompt,
  GitHubAuditResult,
  DigitalTwinSimulation,
  CopilotResponse,
};
