import weights from "../../../ml/artifacts/model_weights.json";
import metrics from "../../../ml/artifacts/evaluation_metrics.json";

export interface StudentMetricsInput {
  attendance_pct: number;
  weekly_study_hours: number;
  assignment_completion_pct: number;
  prev_semester_gpa: number;
  mock_test_avg: number;
  practice_problems_weekly: number;
  lab_engagement_score: number;
  sleep_hours_avg: number;
  extracurricular_hours: number;
  backlogs_count: number;
}

export interface FeatureContribution {
  key: string;
  label: string;
  value: number;
  contribution: number;
  importance: number;
}

export interface PredictionResult {
  predictedScore: number;
  confidenceLow: number;
  confidenceHigh: number;
  riskProbability: number;
  riskLevel: "Low" | "Moderate" | "High";
  readinessTier: "High" | "Moderate" | "Developing";
  contributions: FeatureContribution[];
  recommendations: string[];
  modelMetrics: typeof metrics;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function sigmoid(z: number): number {
  const clipped = clamp(z, -30, 30);
  return 1 / (1 + Math.exp(-clipped));
}

export function getModelEvaluationMetrics() {
  return metrics;
}

export function predictStudentOutcome(input: StudentMetricsInput): PredictionResult {
  const cols = weights.feature_columns;
  const labels = weights.feature_labels as Record<string, string>;
  const ridge = weights.ridge_regression;
  const logistic = weights.logistic_risk;
  const importanceMap = ridge.feature_importance as Record<string, number>;

  const vector = cols.map((col) => Number(input[col as keyof StudentMetricsInput] ?? 0));

  let score = ridge.bias;
  const contributions: FeatureContribution[] = [];

  for (let i = 0; i < cols.length; i++) {
    const col = cols[i];
    const standardized = (vector[i] - ridge.mean[i]) / ridge.std[i];
    const delta = standardized * ridge.coefficients[i];
    score += delta;
    contributions.push({
      key: col,
      label: labels[col] ?? col,
      value: vector[i],
      contribution: Number(delta.toFixed(2)),
      importance: importanceMap[col] ?? 0,
    });
  }

  let riskLogit = logistic.bias;
  for (let i = 0; i < cols.length; i++) {
    const standardized = (vector[i] - logistic.mean[i]) / logistic.std[i];
    riskLogit += standardized * logistic.coefficients[i];
  }

  const predictedScore = Number(clamp(score, 15, 99.5).toFixed(1));
  const margin = 1.645 * metrics.regression.rmse_mean;
  const confidenceLow = Number(clamp(predictedScore - margin, 0, 100).toFixed(1));
  const confidenceHigh = Number(clamp(predictedScore + margin, 0, 100).toFixed(1));
  const riskProbability = Number(clamp(sigmoid(riskLogit), 0.01, 0.99).toFixed(3));

  const riskLevel: "Low" | "Moderate" | "High" =
    riskProbability >= 0.55 || predictedScore < 55
      ? "High"
      : riskProbability >= 0.25 || predictedScore < 70
        ? "Moderate"
        : "Low";

  const readinessTier: "High" | "Moderate" | "Developing" =
    predictedScore >= 82 && input.backlogs_count === 0
      ? "High"
      : predictedScore >= 64
        ? "Moderate"
        : "Developing";

  contributions.sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));

  const recommendations: string[] = [];
  if (input.mock_test_avg < 70) {
    recommendations.push(
      `Raise mock test average from ${input.mock_test_avg}% toward 75%+ with timed weekly diagnostic drills (+3.5 to +6.0 score impact).`
    );
  }
  if (input.attendance_pct < 80) {
    recommendations.push(
      `Improve class/lab attendance from ${input.attendance_pct}% to at least 85% to lower academic risk probability.`
    );
  }
  if (input.backlogs_count > 0) {
    recommendations.push(
      `Prioritize clearing ${input.backlogs_count} pending backlog(s) first — each backlog strongly penalizes projected score and readiness.`
    );
  }
  if (input.weekly_study_hours < 16) {
    recommendations.push(
      `Increase structured self-study from ${input.weekly_study_hours} hrs/week to 18-22 hrs/week using 90-minute focus blocks.`
    );
  }
  if (input.sleep_hours_avg < 6.5 || input.sleep_hours_avg > 8.5) {
    recommendations.push(
      `Stabilize sleep schedule near 7.0-7.5 hrs/night (currently ${input.sleep_hours_avg} hrs) for better recall retention.`
    );
  }
  if (recommendations.length === 0) {
    recommendations.push(
      "Strong academic trajectory. Shift 20% of weekly hours into portfolio projects, competitive mocks, and interview drills."
    );
  }

  return {
    predictedScore,
    confidenceLow,
    confidenceHigh,
    riskProbability,
    riskLevel,
    readinessTier,
    contributions,
    recommendations,
    modelMetrics: metrics,
  };
}
