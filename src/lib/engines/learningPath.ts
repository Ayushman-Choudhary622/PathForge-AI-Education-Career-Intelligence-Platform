import type { StudentRecord } from "@/lib/db/client";
import { recommendCareersForStudent } from "./careers";

export interface GeneratedStudyTask {
  week_number: number;
  title: string;
  subject: string;
  focus_type: string;
  estimated_mins: number;
}

export function generatePersonalizedRoadmap(params: {
  student: StudentRecord;
  weeklyHoursBudget: number;
  focusGoal?: string;
}): {
  goalSummary: string;
  weeklyHoursBudget: number;
  priorityAlerts: string[];
  tasks: GeneratedStudyTask[];
} {
  const { student, weeklyHoursBudget } = params;
  const topCareer = recommendCareersForStudent(student)[0];
  const goalSummary = params.focusGoal?.trim() || student.target_goal || topCareer.track.title;

  const priorityAlerts: string[] = [];
  if (student.backlogs_count > 0) {
    priorityAlerts.push(`Backlog Priority: Allocate 35% of Week 1-2 blocks to clearing ${student.backlogs_count} pending credit(s).`);
  }
  if (student.mock_test_avg < 68) {
    priorityAlerts.push(`Diagnostic Gap: Mock test average (${student.mock_test_avg}%) needs timed weekly practice sets.`);
  }
  if (student.attendance_pct < 78) {
    priorityAlerts.push(`Attendance Guardrail: Raise attendance from ${student.attendance_pct}% to >=85% to eliminate eligibility risk.`);
  }
  if (topCareer.skillGaps.length > 0) {
    priorityAlerts.push(`Career Skill Bridge (${topCareer.track.title}): Focus on ${topCareer.skillGaps.slice(0, 3).join(", ")}.`);
  }

  const baseMinutes = Math.max(45, Math.round((weeklyHoursBudget * 60) / 3));
  const gap1 = topCareer.skillGaps[0] || "System Design";
  const gap2 = topCareer.skillGaps[1] || "Applied Projects";

  const tasks: GeneratedStudyTask[] = [
    {
      week_number: 1,
      title:
        student.backlogs_count > 0
          ? `Clear Core Backlog Module 1 & Past Paper Walkthrough`
          : `Audit ${student.stream} Core Concepts & Error Log`,
      subject: student.backlogs_count > 0 ? "Backlog Recovery" : student.stream,
      focus_type: "Foundation",
      estimated_mins: baseMinutes,
    },
    {
      week_number: 1,
      title: `Hands-on Lab Sprint: Build a Mini Module in ${gap1}`,
      subject: gap1,
      focus_type: "Skill Bridge",
      estimated_mins: Math.round(baseMinutes * 1.1),
    },
    {
      week_number: 2,
      title: `Timed 45-Minute Diagnostic Mock + Root-Cause Review`,
      subject: "Assessment Readiness",
      focus_type: "Timed Practice",
      estimated_mins: 75,
    },
    {
      week_number: 2,
      title: `Deep-Dive Practice: ${Math.max(15, student.practice_problems_weekly + 8)} Curated Problems`,
      subject: goalSummary,
      focus_type: "Problem Solving",
      estimated_mins: baseMinutes,
    },
    {
      week_number: 3,
      title: `Spaced Repetition Checkpoint + ${gap2} Integration Project`,
      subject: gap2,
      focus_type: "Portfolio",
      estimated_mins: Math.round(baseMinutes * 1.15),
    },
    {
      week_number: 3,
      title: `Update Resume Bullets with Quantified Outcomes & Run ATS Scan`,
      subject: "Career Readiness",
      focus_type: "Career Polish",
      estimated_mins: 60,
    },
    {
      week_number: 4,
      title: `Full-Length Simulation Exam + Weak-Topic Revision`,
      subject: "Final Readiness",
      focus_type: "Simulation",
      estimated_mins: 90,
    },
    {
      week_number: 4,
      title: `Mock Technical & STAR Behavioral Interview Drill (${topCareer.track.title})`,
      subject: "Interview Prep",
      focus_type: "Communication",
      estimated_mins: 60,
    },
  ];

  return {
    goalSummary,
    weeklyHoursBudget,
    priorityAlerts,
    tasks,
  };
}
