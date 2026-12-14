"""
Generates a reproducible 1,500-row synthetic educational and career dataset
for training PathForge's performance prediction and academic risk models.
"""

import csv
import math
import random
from pathlib import Path

SEED = 42
NUM_RECORDS = 1500

STREAMS = ["Computer Science", "Data Science", "Electronics", "Commerce & FinTech", "Biotech & Health"]


def clamp(value: float, low: float, high: float) -> float:
    return max(low, min(high, value))


def build_dataset(output_path: Path) -> None:
    rng = random.Random(SEED)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    fieldnames = [
        "student_id",
        "stream",
        "attendance_pct",
        "weekly_study_hours",
        "assignment_completion_pct",
        "prev_semester_gpa",
        "mock_test_avg",
        "practice_problems_weekly",
        "lab_engagement_score",
        "sleep_hours_avg",
        "extracurricular_hours",
        "backlogs_count",
        "final_exam_score",
        "at_risk_flag",
        "career_readiness_tier",
    ]

    with output_path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames)
        writer.writeheader()

        for idx in range(1, NUM_RECORDS + 1):
            stream = rng.choice(STREAMS)
            # Latent student consistency factor creates realistic correlations across features
            consistency = clamp(rng.gauss(0.68, 0.16), 0.18, 0.98)

            attendance_pct = round(clamp(55 + consistency * 42 + rng.gauss(0, 5.5), 42, 100), 1)
            weekly_study_hours = round(clamp(4 + consistency * 26 + rng.gauss(0, 3.8), 2, 42), 1)
            assignment_completion_pct = round(clamp(45 + consistency * 52 + rng.gauss(0, 6.5), 25, 100), 1)
            prev_semester_gpa = round(clamp(4.4 + consistency * 5.2 + rng.gauss(0, 0.55), 3.8, 10.0), 2)
            mock_test_avg = round(clamp(32 + consistency * 58 + rng.gauss(0, 7.2), 20, 99), 1)
            practice_problems_weekly = int(clamp(round(4 + consistency * 42 + rng.gauss(0, 6)), 0, 70))
            lab_engagement_score = round(clamp(40 + consistency * 56 + rng.gauss(0, 7.0), 25, 100), 1)
            sleep_hours_avg = round(clamp(rng.gauss(6.9, 0.95), 4.5, 9.5), 1)
            extracurricular_hours = round(clamp(rng.gauss(4.2, 2.4), 0, 14), 1)
            backlogs_count = 0
            if consistency < 0.45:
                backlogs_count = rng.choices([0, 1, 2, 3], weights=[0.25, 0.35, 0.25, 0.15])[0]
            elif consistency < 0.62:
                backlogs_count = rng.choices([0, 1, 2], weights=[0.72, 0.22, 0.06])[0]

            # Nonlinear academic performance equation + realistic noise
            sleep_bonus = 3.2 if 6.5 <= sleep_hours_avg <= 8.2 else -2.5 * abs(sleep_hours_avg - 7.3)
            overload_penalty = max(0.0, extracurricular_hours - 9.0) * 0.85

            raw_score = (
                0.22 * attendance_pct
                + 0.36 * mock_test_avg
                + 0.17 * assignment_completion_pct
                + 1.95 * prev_semester_gpa
                + 0.32 * weekly_study_hours
                + 0.11 * practice_problems_weekly
                + 0.08 * lab_engagement_score
                + sleep_bonus
                - 4.6 * backlogs_count
                - overload_penalty
                - 11.5
                + rng.gauss(0, 2.8)
            )
            final_exam_score = round(clamp(raw_score, 18.0, 99.4), 1)

            # Risk probability increases sharply under low attendance, weak mocks, or active backlogs
            risk_logit = (
                -0.085 * (final_exam_score - 56.0)
                - 0.045 * (attendance_pct - 72.0)
                + 0.85 * backlogs_count
            )
            risk_prob = 1.0 / (1.0 + math.exp(-risk_logit))
            at_risk_flag = 1 if (final_exam_score < 54.0 or (risk_prob > 0.52 and rng.random() < 0.88)) else 0

            if final_exam_score >= 82 and backlogs_count == 0:
                readiness = "High"
            elif final_exam_score >= 64:
                readiness = "Moderate"
            else:
                readiness = "Developing"

            writer.writerow(
                {
                    "student_id": f"STU-{idx:04d}",
                    "stream": stream,
                    "attendance_pct": attendance_pct,
                    "weekly_study_hours": weekly_study_hours,
                    "assignment_completion_pct": assignment_completion_pct,
                    "prev_semester_gpa": prev_semester_gpa,
                    "mock_test_avg": mock_test_avg,
                    "practice_problems_weekly": practice_problems_weekly,
                    "lab_engagement_score": lab_engagement_score,
                    "sleep_hours_avg": sleep_hours_avg,
                    "extracurricular_hours": extracurricular_hours,
                    "backlogs_count": backlogs_count,
                    "final_exam_score": final_exam_score,
                    "at_risk_flag": at_risk_flag,
                    "career_readiness_tier": readiness,
                }
            )


if __name__ == "__main__":
    target = Path(__file__).resolve().parent / "student_career_dataset.csv"
    build_dataset(target)
    print(f"Generated dataset at {target}")
