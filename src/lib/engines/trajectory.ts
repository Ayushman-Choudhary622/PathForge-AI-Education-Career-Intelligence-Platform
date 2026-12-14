import type { StudentRecord } from "@/lib/db/client";
import { predictStudentOutcome } from "@/lib/ml/predictor";
import { recommendCareersForStudent } from "./careers";

export interface TrajectoryPoint {
  month: number;
  label: string;
  baselineScore: number;
  optimizedScore: number;
  baselinePlacementOdds: number;
  optimizedPlacementOdds: number;
}

export interface PathRoiOption {
  trackName: string;
  horizonMonths: number;
  readinessProbability: number;
  projectedCompOrOutcome: string;
  effortHoursPerWeek: number;
  keyUnlock: string;
}

export interface DigitalTwinSimulation {
  currentPredictedScore: number;
  projected12MoScore: number;
  scoreGain: number;
  currentRiskPct: number;
  projected12MoRiskPct: number;
  trajectory: TrajectoryPoint[];
  roiMatrix: PathRoiOption[];
  leverageActions: { action: string; scoreLift: string }[];
}

export function simulate12MonthTrajectory(
  student: StudentRecord,
  extraWeeklyHours = 4
): DigitalTwinSimulation {
  const baseline = predictStudentOutcome(student);

  // Optimized 12-month target state after sustained intervention
  const optimizedEnd = predictStudentOutcome({
    ...student,
    attendance_pct: Math.min(97, student.attendance_pct + 12),
    weekly_study_hours: Math.min(30, student.weekly_study_hours + extraWeeklyHours),
    assignment_completion_pct: Math.min(98, student.assignment_completion_pct + 14),
    mock_test_avg: Math.min(94, student.mock_test_avg + 16),
    practice_problems_weekly: Math.min(55, student.practice_problems_weekly + 14),
    lab_engagement_score: Math.min(96, student.lab_engagement_score + 10),
    sleep_hours_avg: 7.3,
    backlogs_count: 0,
  });

  const milestones = [0, 2, 4, 6, 8, 10, 12];
  const trajectory: TrajectoryPoint[] = milestones.map((month) => {
    const t = month / 12;
    // Concave learning curve (faster early gains from clearing backlogs & habit reset)
    const curve = 1 - Math.pow(1 - t, 1.55);
    const baselineDrift = baseline.riskLevel === "High" ? -1.8 * t : 1.2 * t;

    const baselineScore = Number(Math.max(20, Math.min(99, baseline.predictedScore + baselineDrift)).toFixed(1));
    const optimizedScore = Number(
      (baseline.predictedScore + (optimizedEnd.predictedScore - baseline.predictedScore) * curve).toFixed(1)
    );

    const baselinePlacementOdds = Math.max(12, Math.min(95, Math.round(baselineScore * 0.92 - student.backlogs_count * 9)));
    const optimizedPlacementOdds = Math.max(
      18,
      Math.min(98, Math.round(optimizedScore * 0.98 - (month < 3 ? student.backlogs_count * 4 : 0)))
    );

    return {
      month,
      label: month === 0 ? "Now" : `M${month}`,
      baselineScore,
      optimizedScore,
      baselinePlacementOdds,
      optimizedPlacementOdds,
    };
  });

  const topCareer = recommendCareersForStudent(student)[0];
  const roiMatrix: PathRoiOption[] = [
    {
      trackName: `Industry Track: ${topCareer.track.title}`,
      horizonMonths: 6,
      readinessProbability: Math.min(96, Math.round(0.55 * optimizedEnd.predictedScore + 0.45 * topCareer.matchScore)),
      projectedCompOrOutcome: topCareer.track.entryCompensation,
      effortHoursPerWeek: Math.round(student.weekly_study_hours + extraWeeklyHours),
      keyUnlock: `Close ${topCareer.skillGaps.slice(0, 2).join(" & ") || "system design"} + ship 2 verified GitHub repos`,
    },
    {
      trackName: "Postgraduate / MS Research Track",
      horizonMonths: 12,
      readinessProbability: Math.min(95, Math.round(optimizedEnd.predictedScore * 0.92 - student.backlogs_count * 8)),
      projectedCompOrOutcome: "Merit 25–50% Tuition Waiver / Stipend",
      effortHoursPerWeek: Math.round(student.weekly_study_hours + extraWeeklyHours + 2),
      keyUnlock: "Maintain GPA >= 8.2, 0 backlogs & publish 1 capstone benchmark",
    },
    {
      trackName: "Fast-Track Product Internship Sprint",
      horizonMonths: 3,
      readinessProbability: Math.min(92, Math.round(0.6 * topCareer.skillCoveragePct + 0.4 * student.lab_engagement_score)),
      projectedCompOrOutcome: "Paid Co-op -> PPO Conversion",
      effortHoursPerWeek: Math.round(student.weekly_study_hours + 3),
      keyUnlock: "ATS score >= 80% + 4 timed STAR/technical mock drills",
    },
  ];

  const leverageActions: { action: string; scoreLift: string }[] = [];
  if (student.backlogs_count > 0) {
    leverageActions.push({
      action: `Clear ${student.backlogs_count} pending backlog credit(s) in Weeks 1–4`,
      scoreLift: `+${(student.backlogs_count * 4.5).toFixed(1)} pts`,
    });
  }
  leverageActions.push({
    action: "Raise mock test average via weekly 45m timed diagnostics",
    scoreLift: "+4.2 to +7.8 pts",
  });
  leverageActions.push({
    action: "Boost attendance >= 88% & assignment completion >= 92%",
    scoreLift: "+2.4 to +5.1 pts",
  });

  return {
    currentPredictedScore: baseline.predictedScore,
    projected12MoScore: optimizedEnd.predictedScore,
    scoreGain: Number((optimizedEnd.predictedScore - baseline.predictedScore).toFixed(1)),
    currentRiskPct: Math.round(baseline.riskProbability * 100),
    projected12MoRiskPct: Math.round(optimizedEnd.riskProbability * 100),
    trajectory,
    roiMatrix,
    leverageActions,
  };
}
