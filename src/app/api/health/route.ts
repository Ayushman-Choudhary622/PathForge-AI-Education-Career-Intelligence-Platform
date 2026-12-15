import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db/client";
import { getModelEvaluationMetrics } from "@/lib/ml/predictor";
import { generateWithGemini } from "@/lib/ai/gemini";

export async function GET(req: NextRequest) {
  try {
    const db = getDb();
    const row = db.prepare("SELECT COUNT(*) AS studentCount FROM students").get() as {
      studentCount: number;
    };
    const metrics = getModelEvaluationMetrics();

    const probeGemini = req.nextUrl.searchParams.get("probeGemini") === "1";
    let geminiProbe: unknown = undefined;
    if (probeGemini) {
      geminiProbe = await generateWithGemini({
        systemInstruction: "Reply with OK.",
        prompt: "Ping",
      });
    }

    return NextResponse.json({
      status: "ok",
      database: "sqlite (node:sqlite)",
      students: row.studentCount,
      geminiConfigured: Boolean((process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "").trim()),
      geminiProbe,
      mlModel: {
        regressionR2: metrics.regression.r2_mean,
        regressionRmse: metrics.regression.rmse_mean,
        classifierAccuracy: metrics.classification.accuracy_mean,
        datasetRows: metrics.dataset.rows,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { status: "error", message: err instanceof Error ? err.message : "Health check failed" },
      { status: 500 }
    );
  }
}
