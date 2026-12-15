import { NextRequest, NextResponse } from "next/server";
import { predictStudentOutcome, type StudentMetricsInput } from "@/lib/ml/predictor";
import { generateWithGemini } from "@/lib/ai/gemini";

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const input: StudentMetricsInput = {
      attendance_pct: Number(body.attendance_pct ?? 80),
      weekly_study_hours: Number(body.weekly_study_hours ?? 16),
      assignment_completion_pct: Number(body.assignment_completion_pct ?? 82),
      prev_semester_gpa: Number(body.prev_semester_gpa ?? 7.8),
      mock_test_avg: Number(body.mock_test_avg ?? 72),
      practice_problems_weekly: Number(body.practice_problems_weekly ?? 20),
      lab_engagement_score: Number(body.lab_engagement_score ?? 80),
      sleep_hours_avg: Number(body.sleep_hours_avg ?? 7.0),
      extracurricular_hours: Number(body.extracurricular_hours ?? 4.0),
      backlogs_count: Number(body.backlogs_count ?? 0),
    };

    const prediction = predictStudentOutcome(input);

    let aiSummary: string | null = null;
    let engine = "local-ml-ridge-logistic";
    if (body.includeAiBrief) {
      const topDrivers = prediction.contributions
        .slice(0, 3)
        .map((c) => `${c.label}: ${c.contribution >= 0 ? "+" : ""}${c.contribution}`)
        .join(", ");

      const gemini = await generateWithGemini({
        systemInstruction:
          "You are an academic performance mentor. Give a concise 3-sentence action brief grounded strictly in the provided ML prediction and feature drivers.",
        prompt: `Predicted exam score: ${prediction.predictedScore}% (Risk: ${prediction.riskLevel}, ${(prediction.riskProbability * 100).toFixed(0)}%). Top drivers: ${topDrivers}. Metrics: ${JSON.stringify(input)}`,
        apiKeyOverride: body.geminiApiKey,
      });
      if (gemini.text) {
        aiSummary = gemini.text;
        engine = gemini.engine;
      }
    }

    return NextResponse.json({
      prediction,
      aiSummary: aiSummary ?? prediction.recommendations.slice(0, 2).join(" "),
      engine,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Prediction failed" },
      { status: 400 }
    );
  }
}
