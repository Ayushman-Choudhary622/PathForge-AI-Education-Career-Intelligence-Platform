import { NextRequest, NextResponse } from "next/server";
import { getDb, mapStudentRow } from "@/lib/db/client";
import { buildLocalAdmissionAdvice, evaluateAdmissions } from "@/lib/engines/admissions";
import { generateWithGemini } from "@/lib/ai/gemini";

export const maxDuration = 30;

export async function GET(req: NextRequest) {
  const studentId = Number(req.nextUrl.searchParams.get("studentId") || 1);
  const db = getDb();
  const row = db.prepare("SELECT * FROM students WHERE id = ?").get(studentId) as Record<string, unknown> | undefined;
  if (!row) {
    return NextResponse.json({ error: "Student not found" }, { status: 404 });
  }
  const student = mapStudentRow(row);
  const resumeCount = (
    db.prepare("SELECT COUNT(*) AS c FROM resume_analyses WHERE student_id = ?").get(student.id) as { c: number }
  ).c;

  const evaluations = evaluateAdmissions({
    stream: student.stream,
    gpa: student.prev_semester_gpa,
    mockAvg: student.mock_test_avg,
    attendancePct: student.attendance_pct,
    backlogs: student.backlogs_count,
    hasResume: resumeCount > 0,
  });

  return NextResponse.json({ student, evaluations });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const studentId = Number(body.studentId || 1);
    const question = String(body.question || "").trim();
    if (!question) {
      return NextResponse.json({ error: "Admission question is required." }, { status: 400 });
    }

    const db = getDb();
    const row = db.prepare("SELECT * FROM students WHERE id = ?").get(studentId) as Record<string, unknown> | undefined;
    if (!row) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }
    const student = mapStudentRow(row);
    const evaluations = evaluateAdmissions({
      stream: student.stream,
      gpa: student.prev_semester_gpa,
      mockAvg: student.mock_test_avg,
      attendancePct: student.attendance_pct,
      backlogs: student.backlogs_count,
      hasResume: true,
    });

    const topProgramsContext = evaluations
      .slice(0, 3)
      .map(
        (e) =>
          `${e.program.title} (${e.eligibilityStatus}, ${e.admissionProbability}% fit, ${e.scholarshipTier}, deadline ${e.program.deadline})`
      )
      .join(" | ");

    const gemini = await generateWithGemini({
      systemInstruction:
        "You are PathForge's AI Admission Advisor. Give specific, grounded, practical guidance referencing only the student's real academic record and the matched programs provided. Keep answers under 120 words.",
      prompt: `Student: ${student.full_name}, Stream: ${student.stream}, Sem: ${student.semester}, GPA: ${student.prev_semester_gpa}, MockAvg: ${student.mock_test_avg}%, Backlogs: ${student.backlogs_count}. Top matched programs: ${topProgramsContext}. Student question: ${question}`,
      apiKeyOverride: body.geminiApiKey,
    });

    const answer =
      gemini.text ||
      buildLocalAdmissionAdvice({
        question,
        studentName: student.full_name,
        stream: student.stream,
        gpa: student.prev_semester_gpa,
        backlogs: student.backlogs_count,
        topMatch: evaluations[0],
      });

    return NextResponse.json({
      answer,
      engine: gemini.engine,
      topProgram: evaluations[0].program.title,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to answer admission query" },
      { status: 400 }
    );
  }
}
