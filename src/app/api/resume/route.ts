import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db/client";
import { analyzeResumeText, ROLE_SKILL_PROFILES } from "@/lib/engines/resume";
import { generateWithGemini } from "@/lib/ai/gemini";

export const maxDuration = 30;

export async function GET() {
  return NextResponse.json({ roles: Object.keys(ROLE_SKILL_PROFILES) });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const resumeText = String(body.resumeText || "").trim();
    const targetRole = String(body.targetRole || "AI/ML Engineer");
    const studentId = body.studentId ? Number(body.studentId) : null;

    if (resumeText.length < 40) {
      return NextResponse.json(
        { error: "Please paste at least 40 characters of resume text to analyze." },
        { status: 400 }
      );
    }

    const analysis = analyzeResumeText(resumeText, targetRole);

    const gemini = await generateWithGemini({
      systemInstruction:
        "You are an ATS technical recruiter. Provide 2 concise, high-impact rewritten resume bullets and 1 prioritization tip for the target role based on the candidate's missing skills.",
      prompt: `Target Role: ${targetRole}. Overall ATS Score: ${analysis.overallScore}/100. Missing skills: ${analysis.missingSkills.join(", ")}. Resume text:\n${resumeText.slice(0, 2200)}`,
      apiKeyOverride: body.geminiApiKey,
    });

    const db = getDb();
    db.prepare(`
      INSERT INTO resume_analyses (student_id, target_role, overall_score, ats_score, impact_score, missing_skills_json, summary)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      studentId,
      targetRole,
      analysis.overallScore,
      analysis.atsScore,
      analysis.impactScore,
      JSON.stringify(analysis.missingSkills),
      gemini.text || analysis.improvements[0] || "Analyzed locally."
    );

    return NextResponse.json({
      analysis,
      aiCoachNote: gemini.text,
      engine: gemini.engine,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Resume analysis failed" },
      { status: 400 }
    );
  }
}
