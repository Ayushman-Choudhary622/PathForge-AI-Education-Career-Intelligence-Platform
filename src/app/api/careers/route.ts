import { NextRequest, NextResponse } from "next/server";
import { getDb, mapStudentRow } from "@/lib/db/client";
import { recommendCareersForStudent } from "@/lib/engines/careers";

export async function GET(req: NextRequest) {
  const studentId = Number(req.nextUrl.searchParams.get("studentId") || 1);
  const db = getDb();
  const row = db.prepare("SELECT * FROM students WHERE id = ?").get(studentId) as Record<string, unknown> | undefined;
  if (!row) {
    return NextResponse.json({ error: "Student not found" }, { status: 404 });
  }
  const student = mapStudentRow(row);
  const recommendations = recommendCareersForStudent(student);
  return NextResponse.json({ student, recommendations });
}
