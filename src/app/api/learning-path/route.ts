import { NextRequest, NextResponse } from "next/server";
import { getDb, mapStudentRow, type LearningTaskRecord } from "@/lib/db/client";
import { generatePersonalizedRoadmap } from "@/lib/engines/learningPath";

export async function GET(req: NextRequest) {
  const studentId = Number(req.nextUrl.searchParams.get("studentId") || 1);
  const db = getDb();
  const row = db.prepare("SELECT * FROM students WHERE id = ?").get(studentId) as Record<string, unknown> | undefined;
  if (!row) {
    return NextResponse.json({ error: "Student not found" }, { status: 404 });
  }
  const student = mapStudentRow(row);
  const tasks = db
    .prepare("SELECT * FROM learning_tasks WHERE student_id = ? ORDER BY week_number ASC, id ASC")
    .all(studentId) as unknown as LearningTaskRecord[];

  const preview = generatePersonalizedRoadmap({
    student,
    weeklyHoursBudget: student.weekly_study_hours,
  });

  return NextResponse.json({
    student,
    tasks,
    priorityAlerts: preview.priorityAlerts,
    goalSummary: preview.goalSummary,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const studentId = Number(body.studentId || 1);
    const weeklyHoursBudget = Number(body.weeklyHoursBudget ?? 18);
    const focusGoal = body.focusGoal ? String(body.focusGoal) : undefined;

    const db = getDb();
    const row = db.prepare("SELECT * FROM students WHERE id = ?").get(studentId) as Record<string, unknown> | undefined;
    if (!row) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }
    const student = mapStudentRow(row);
    const roadmap = generatePersonalizedRoadmap({ student, weeklyHoursBudget, focusGoal });

    db.prepare("DELETE FROM learning_tasks WHERE student_id = ?").run(studentId);
    const insert = db.prepare(`
      INSERT INTO learning_tasks (student_id, week_number, title, subject, focus_type, estimated_mins, status)
      VALUES (?, ?, ?, ?, ?, ?, 'pending')
    `);
    for (const task of roadmap.tasks) {
      insert.run(studentId, task.week_number, task.title, task.subject, task.focus_type, task.estimated_mins);
    }

    const saved = db
      .prepare("SELECT * FROM learning_tasks WHERE student_id = ? ORDER BY week_number ASC, id ASC")
      .all(studentId) as unknown as LearningTaskRecord[];

    return NextResponse.json({
      tasks: saved,
      priorityAlerts: roadmap.priorityAlerts,
      goalSummary: roadmap.goalSummary,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate learning path" },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const taskId = Number(body.taskId);
    const status = body.status === "completed" ? "completed" : "pending";
    if (!taskId) {
      return NextResponse.json({ error: "taskId is required" }, { status: 400 });
    }
    const db = getDb();
    db.prepare("UPDATE learning_tasks SET status = ? WHERE id = ?").run(status, taskId);
    return NextResponse.json({ taskId, status });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update task" },
      { status: 400 }
    );
  }
}
