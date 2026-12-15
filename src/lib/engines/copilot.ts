import type { StudentRecord } from "@/lib/db/client";
import { predictStudentOutcome } from "@/lib/ml/predictor";
import { evaluateAdmissions } from "./admissions";
import { recommendCareersForStudent } from "./careers";
import { simulate12MonthTrajectory } from "./trajectory";
import { generateWithGemini } from "@/lib/ai/gemini";

export interface CopilotEvidenceStep {
  engine: string;
  signal: string;
}

export interface CopilotResponse {
  answer: string;
  engine: "gemini-4-hydrogen" | "gemini-3.8-flash" | "gemini-3.5-flash-lite" | "gemini-flash-latest" | "local-multi-engine-orchestrator";
  evidenceTrace: CopilotEvidenceStep[];
  suggestedAction: {
    label: string;
    targetTab: "learning-path" | "predictor" | "admissions" | "github-audit";
  };
}

export async function runMultiModuleCopilot(params: {
  student: StudentRecord;
  query: string;
  mode?: "strategy" | "sop" | "outreach";
  geminiApiKey?: string;
}): Promise<CopilotResponse> {
  const { student, query, mode = "strategy" } = params;

  const prediction = predictStudentOutcome(student);
  const topCareer = recommendCareersForStudent(student)[0];
  const topAdmission = evaluateAdmissions({
    stream: student.stream,
    gpa: student.prev_semester_gpa,
    mockAvg: student.mock_test_avg,
    attendancePct: student.attendance_pct,
    backlogs: student.backlogs_count,
    hasResume: true,
  })[0];
  const trajectory = simulate12MonthTrajectory(student, 4);

  const negativeDrivers = prediction.contributions.filter((c) => c.contribution < 0).slice(0, 2);
  const positiveDrivers = prediction.contributions.filter((c) => c.contribution > 0).slice(0, 2);

  const evidenceTrace: CopilotEvidenceStep[] = [
    {
      engine: "Ridge + Logistic ML",
      signal: `Score ${prediction.predictedScore}% (90% CI ${prediction.confidenceLow}-${prediction.confidenceHigh}%) · Risk ${prediction.riskLevel} (${Math.round(prediction.riskProbability * 100)}%)`,
    },
    {
      engine: "Career Matcher",
      signal: `#1 ${topCareer.track.title} (${topCareer.matchScore}% fit) · Gaps: ${topCareer.skillGaps.slice(0, 3).join(", ") || "None"}`,
    },
    {
      engine: "Admission Advisor",
      signal: `${topAdmission.program.title} (${topAdmission.admissionProbability}% fit, ${topAdmission.scholarshipTier})`,
    },
    {
      engine: "12-Mo Digital Twin",
      signal: `Projected score lift +${trajectory.scoreGain} pts -> ${trajectory.projected12MoScore}% with backlog/habit optimization`,
    },
  ];

  const contextSummary = evidenceTrace.map((e) => `[${e.engine}] ${e.signal}`).join("\n");

  const modeInstruction =
    mode === "sop"
      ? "Draft a crisp 130-word Statement of Purpose opening paragraph tailored strictly to the student's real GPA, stream, skills, and target admission program."
      : mode === "outreach"
        ? "Draft a concise 90-word cold outreach message to an engineering hiring manager or mentor highlighting the student's real skills, readiness score, and target role."
        : "Synthesize a sharp, data-backed 120-word executive strategy answering the user's question using exact metrics from the 4 engines provided.";

  const gemini = await generateWithGemini({
    systemInstruction: `You are PathForge's Multi-Module AI Copilot. ${modeInstruction} Never invent metrics not present in the context.`,
    prompt: `Student: ${student.full_name} (${student.stream}, Sem ${student.semester}, GPA ${student.prev_semester_gpa}, Backlogs ${student.backlogs_count}, Skills: ${student.skills.join(", ")}).\nVerified Engine Signals:\n${contextSummary}\nUser Prompt: ${query}`,
    apiKeyOverride: params.geminiApiKey,
  });

  if (gemini.text && gemini.engine !== "local-analytical-engine") {
    return {
      answer: gemini.text,
      engine: gemini.engine,
      evidenceTrace,
      suggestedAction:
        prediction.riskLevel === "High"
          ? { label: "Launch 4-Week Rescue Roadmap", targetTab: "learning-path" }
          : { label: "Verify GitHub Proof-of-Work", targetTab: "github-audit" },
    };
  }

  let localAnswer = "";
  if (mode === "sop") {
    localAnswer =
      `Statement of Purpose Draft for ${student.full_name}:\n` +
      `"As a Semester ${student.semester} ${student.stream} scholar maintaining a ${student.prev_semester_gpa.toFixed(2)} GPA and ${student.lab_engagement_score}% lab engagement, ` +
      `I am applying to ${topAdmission.program.title} to deepen my work in ${student.interests.join(" and ")}. ` +
      `My hands-on foundation across ${student.skills.slice(0, 4).join(", ")} directly prepares me for ${topAdmission.program.highlights[0]} while advancing toward my goal as a ${student.target_goal}."`;
  } else if (mode === "outreach") {
    localAnswer =
      `Recruiter / Mentor Outreach Draft:\n` +
      `"Hi [Name] — I'm ${student.full_name}, a ${student.stream} student (GPA ${student.prev_semester_gpa.toFixed(2)}) targeting ${topCareer.track.title} roles. ` +
      `I've built applied projects using ${student.skills.slice(0, 4).join(", ")} and am currently closing ${topCareer.skillGaps.slice(0, 2).join(" & ") || "production deployment"} benchmarks. ` +
      `Would love 10 minutes to share my portfolio and get brief feedback on my ${topCareer.track.category} roadmap."`;
  } else {
    const dragText =
      negativeDrivers.length > 0
        ? `Primary score drags: ${negativeDrivers.map((d) => `${d.label} (${d.contribution} pts)`).join(", ")}.`
        : `Top strengths: ${positiveDrivers.map((d) => `${d.label} (+${d.contribution} pts)`).join(", ")}.`;

    localAnswer =
      `Summary for ${student.full_name}: Our Ridge ML model predicts ${prediction.predictedScore}% (${prediction.riskLevel} risk, ${Math.round(prediction.riskProbability * 100)}%). ` +
      `${dragText} In the 12-month simulator (+4 study hrs/week and clearing backlogs), the score improves by +${trajectory.scoreGain} pts to ${trajectory.projected12MoScore}%. ` +
      `Top career match is ${topCareer.track.title} (${topCareer.matchScore}% match) — building projects in ${topCareer.skillGaps.slice(0, 2).join(" & ") || "testing"} helps both job prep and admission to ${topAdmission.program.title} (${topAdmission.scholarshipTier}).`;
  }

  return {
    answer: localAnswer,
    engine: "local-multi-engine-orchestrator",
    evidenceTrace,
    suggestedAction:
      prediction.riskLevel === "High" || student.backlogs_count > 0
        ? { label: "Generate 4-Week Rescue Plan", targetTab: "learning-path" }
        : { label: "Audit GitHub Proof-of-Work", targetTab: "github-audit" },
  };
}
