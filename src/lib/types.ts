import type { StudentRecord, LearningTaskRecord } from "@/lib/db/client";
import type { PredictionResult } from "@/lib/ml/predictor";
import type { AdmissionEvaluation } from "@/lib/engines/admissions";
import type { ResumeAnalysisResult } from "@/lib/engines/resume";
import type { CareerRecommendation } from "@/lib/engines/careers";
import type { InterviewEvaluation, InterviewPrompt } from "@/lib/engines/interview";

export type ModuleTab =
  | "overview"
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
};
