import { NextRequest, NextResponse } from "next/server";
import { getDb, mapStudentRow } from "@/lib/db/client";
import { runMultiModuleCopilot } from "@/lib/engines/copilot";

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const studentId = Number(body.studentId || 1);
    const query = String(body.query || "Summarize academic risk, 12-month upside, and next career move.").trim();
    const mode = body.mode === "sop" || body.mode === "outreach" ? body.mode : "strategy";

    const db = getDb();
    const row = db.prepare("SELECT * FROM students WHERE id = ?").get(studentId) as Record<string, unknown> | undefined;
    if (!row) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }
    const student = mapStudentRow(row);
    const result = await runMultiModuleCopilot({
      student,
      query,
      mode,
      geminiApiKey: body.geminiApiKey,
    });

    return NextResponse.json({ student, ...result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Copilot failed" },
      { status: 400 }
    );
  }
}
