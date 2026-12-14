import { NextRequest, NextResponse } from "next/server";
import { getDb, mapStudentRow } from "@/lib/db/client";
import { auditGitHubPortfolio } from "@/lib/engines/githubVerifier";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const username = String(body.username || "").trim();
    const targetRole = String(body.targetRole || "AI/ML Engineer");
    const studentId = Number(body.studentId || 1);

    if (!username) {
      return NextResponse.json({ error: "GitHub username is required." }, { status: 400 });
    }

    const db = getDb();
    const row = db.prepare("SELECT * FROM students WHERE id = ?").get(studentId) as Record<string, unknown> | undefined;
    const claimedSkills = row ? mapStudentRow(row).skills : ["Python", "TypeScript", "SQL"];

    const audit = await auditGitHubPortfolio({
      username,
      claimedSkills,
      targetRole,
    });

    return NextResponse.json({ audit });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "GitHub audit failed" },
      { status: 400 }
    );
  }
}
