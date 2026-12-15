import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db/client";
import { evaluateInterviewAnswer, INTERVIEW_BANK } from "@/lib/engines/interview";
import { generateWithGemini } from "@/lib/ai/gemini";

export const maxDuration = 30;

export async function GET() {
  const db = getDb();
  const history = db
    .prepare("SELECT * FROM interview_sessions ORDER BY id DESC LIMIT 10")
    .all();
  return NextResponse.json({ prompts: INTERVIEW_BANK, history });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const promptId = String(body.promptId || "");
    const answer = String(body.answer || "").trim();
    const studentId = body.studentId ? Number(body.studentId) : null;
    const elapsedSeconds = body.elapsedSeconds ? Number(body.elapsedSeconds) : undefined;

    const prompt = INTERVIEW_BANK.find((p) => p.id === promptId) ?? INTERVIEW_BANK[0];
    if (answer.length < 15) {
      return NextResponse.json(
        { error: "Please write at least 15 characters for your mock interview answer." },
        { status: 400 }
      );
    }

    const evaluation = evaluateInterviewAnswer(prompt, answer, elapsedSeconds);

    const gemini = await generateWithGemini({
      systemInstruction:
        "You are a senior technical interviewer. Give concise, constructive coaching (max 90 words) identifying what the candidate nailed and 1 concrete way to sharpen their response.",
      prompt: `Question (${prompt.role} - ${prompt.category}): ${prompt.question}\nCandidate Answer: ${answer}\nRubric Overall Score: ${evaluation.overallScore}/100. Missing Concepts: ${evaluation.missingConcepts.join(", ")}`,
      apiKeyOverride: body.geminiApiKey,
    });

    const finalFeedback = gemini.text || evaluation.feedback;

    const db = getDb();
    db.prepare(`
      INSERT INTO interview_sessions (
        student_id, target_role, question, answer, clarity_score, technical_score, structure_score, overall_score, feedback
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      studentId,
      prompt.role,
      prompt.question,
      answer,
      evaluation.clarityScore,
      evaluation.technicalScore,
      evaluation.structureScore,
      evaluation.overallScore,
      finalFeedback
    );

    const history = db
      .prepare("SELECT * FROM interview_sessions ORDER BY id DESC LIMIT 10")
      .all();

    return NextResponse.json({
      evaluation: { ...evaluation, feedback: finalFeedback },
      engine: gemini.engine,
      history,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to evaluate interview response" },
      { status: 400 }
    );
  }
}
