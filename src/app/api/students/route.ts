import { NextRequest, NextResponse } from "next/server";
import { getDb, mapStudentRow } from "@/lib/db/client";
import { predictStudentOutcome } from "@/lib/ml/predictor";

export async function GET() {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM students ORDER BY id ASC").all() as Record<string, unknown>[];
  const students = rows.map((row) => {
    const student = mapStudentRow(row);
    const prediction = predictStudentOutcome(student);
    return { ...student, prediction };
  });
  return NextResponse.json({ students });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const db = getDb();

    const countRow = db.prepare("SELECT COUNT(*) AS c FROM students").get() as { c: number };
    const code = body.code?.trim() || `PF-2026-${String(countRow.c + 1).padStart(2, "0")}`;
    const fullName = String(body.full_name || "").trim();
    const email = String(body.email || "").trim() || `${fullName.toLowerCase().replace(/\s+/g, ".")}@campus.edu`;
    if (!fullName) {
      return NextResponse.json({ error: "Student full_name is required." }, { status: 400 });
    }

    const skills = Array.isArray(body.skills)
      ? body.skills
      : String(body.skills || "Python, SQL")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
    const interests = Array.isArray(body.interests)
      ? body.interests
      : String(body.interests || "Applied AI, Software Systems")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    const stmt = db.prepare(`
      INSERT INTO students (
        code, full_name, email, stream, semester, target_goal,
        attendance_pct, weekly_study_hours, assignment_completion_pct,
        prev_semester_gpa, mock_test_avg, practice_problems_weekly,
        lab_engagement_score, sleep_hours_avg, extracurricular_hours,
        backlogs_count, skills_json, interests_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const info = stmt.run(
      code,
      fullName,
      email,
      String(body.stream || "Computer Science"),
      Number(body.semester ?? 4),
      String(body.target_goal || "AI/ML Engineer"),
      Number(body.attendance_pct ?? 82),
      Number(body.weekly_study_hours ?? 16),
      Number(body.assignment_completion_pct ?? 80),
      Number(body.prev_semester_gpa ?? 7.8),
      Number(body.mock_test_avg ?? 72),
      Number(body.practice_problems_weekly ?? 18),
      Number(body.lab_engagement_score ?? 78),
      Number(body.sleep_hours_avg ?? 7.0),
      Number(body.extracurricular_hours ?? 4.0),
      Number(body.backlogs_count ?? 0),
      JSON.stringify(skills),
      JSON.stringify(interests)
    );

    const inserted = db.prepare("SELECT * FROM students WHERE id = ?").get(Number(info.lastInsertRowid)) as Record<
      string,
      unknown
    >;
    const student = mapStudentRow(inserted);
    return NextResponse.json({ student: { ...student, prediction: predictStudentOutcome(student) } }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create student" },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const id = Number(body.id);
    if (!id) {
      return NextResponse.json({ error: "Student id is required." }, { status: 400 });
    }

    const db = getDb();
    const existing = db.prepare("SELECT * FROM students WHERE id = ?").get(id) as Record<string, unknown> | undefined;
    if (!existing) {
      return NextResponse.json({ error: "Student not found." }, { status: 404 });
    }

    db.prepare(`
      UPDATE students SET
        attendance_pct = ?,
        weekly_study_hours = ?,
        assignment_completion_pct = ?,
        prev_semester_gpa = ?,
        mock_test_avg = ?,
        practice_problems_weekly = ?,
        lab_engagement_score = ?,
        sleep_hours_avg = ?,
        extracurricular_hours = ?,
        backlogs_count = ?
      WHERE id = ?
    `).run(
      Number(body.attendance_pct ?? existing.attendance_pct),
      Number(body.weekly_study_hours ?? existing.weekly_study_hours),
      Number(body.assignment_completion_pct ?? existing.assignment_completion_pct),
      Number(body.prev_semester_gpa ?? existing.prev_semester_gpa),
      Number(body.mock_test_avg ?? existing.mock_test_avg),
      Number(body.practice_problems_weekly ?? existing.practice_problems_weekly),
      Number(body.lab_engagement_score ?? existing.lab_engagement_score),
      Number(body.sleep_hours_avg ?? existing.sleep_hours_avg),
      Number(body.extracurricular_hours ?? existing.extracurricular_hours),
      Number(body.backlogs_count ?? existing.backlogs_count),
      id
    );

    const updated = mapStudentRow(
      db.prepare("SELECT * FROM students WHERE id = ?").get(id) as Record<string, unknown>
    );
    return NextResponse.json({ student: { ...updated, prediction: predictStudentOutcome(updated) } });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update student" },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const idParam = req.nextUrl.searchParams.get("id");
  const id = Number(idParam);
  if (!id) {
    return NextResponse.json({ error: "Query param id is required." }, { status: 400 });
  }
  const db = getDb();
  db.prepare("DELETE FROM students WHERE id = ?").run(id);
  return NextResponse.json({ deleted: id });
}
