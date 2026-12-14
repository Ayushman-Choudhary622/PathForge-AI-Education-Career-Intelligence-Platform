"""
Generates the official 12-section SVC Buildathon 2026 Project Documentation
in both DOCX (python-docx) and PDF (ReportLab) formats, under 10 MB each.
"""

import json
from pathlib import Path
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Image as RLImage,
    Table,
    TableStyle,
    PageBreak,
)

ROOT = Path(__file__).resolve().parent.parent
DOCS_DIR = ROOT / "docs"
SHOTS_DIR = ROOT / "screenshots"
METRICS_PATH = ROOT / "ml" / "artifacts" / "evaluation_metrics.json"

METRICS = json.loads(METRICS_PATH.read_text(encoding="utf-8"))

SCREENSHOTS = [
    ("01_overview_dashboard.png", "Figure 1: Cohort Intelligence Overview Dashboard — KPIs, Stream Readiness & Risk Donut"),
    ("02_ai_digital_twin_copilot.png", "Figure 2: AI Digital Twin & Multi-Engine Copilot — 12-Month Trajectory, ROI Matrix & Evidence Trace"),
    ("03_github_proof_of_work.png", "Figure 3: Live GitHub Proof-of-Work Verifier — Code Evidence Audit vs. Resume Claims"),
    ("04_performance_predictor.png", "Figure 4: Explainable ML Performance Predictor — Live What-If Sliders & Feature Attribution"),
    ("05_admission_assistant.png", "Figure 5: AI Admission Assistant — Program Cutoffs, Scholarship Waivers & Advisor Q&A"),
    ("06_resume_analyzer.png", "Figure 6: AI Resume & ATS Analyzer — Keyword Match, Impact Score & Bullet Rewrites"),
    ("07_learning_path_generator.png", "Figure 7: Personalized Learning Path Generator — Adaptive 4-Week Sprint & Task Checklists"),
    ("08_interview_prep_assistant.png", "Figure 8: AI Voice & Rubric Interview Lab — WPM Pacing, STAR Scoring & Follow-Up Probing"),
]

SECTIONS = [
    (
        "1. Project Overview",
        [
            "PathForge AI is a unified, zero-cost AI-Powered Education & Career Intelligence Platform engineered for SVC Buildathon 2026 (Problem Statement 01). Rather than acting as a single-purpose chatbot wrapper, PathForge connects student academic records, explainable machine learning inference, admission advising, ATS resume evaluation, career matching, adaptive study roadmaps, and mock interview coaching inside one cohesive workspace.",
            "Every student profile persisted in the local SQLite database dynamically drives downstream modules: adjusting a student's attendance, mock test average, or pending backlogs immediately updates predicted exam scores, academic risk alerts, admission cutoffs, career recommendations, and weekly study sprints.",
            "The platform is built for zero-barrier accessibility with zero paid infrastructure requirements—running locally via Node.js built-in SQLite (node:sqlite) and offline-trained NumPy ML weights, while optionally connecting to Google's free-tier Gemini API (gemini-4-hydrogen via @google/genai) when an API key is supplied.",
        ],
    ),
    (
        "2. Problem Statement",
        [
            "Students across colleges and universities routinely navigate fragmented tools for academic tracking, exam preparation, higher-education admissions, resume writing, and interview readiness. Academic advisors lack early-warning visibility into which behavioral habits (low attendance, declining mock scores, sleep disruption, or pending backlogs) are actively pushing a student toward academic risk.",
            "At the same time, career guidance and resume screening tools often provide generic advice disconnected from a student's actual GPA, coursework stream, and technical skill gaps. SVC Buildathon 2026 Problem Statement 01 challenges teams to unify seven capabilities—AI Admission Assistant, Smart Student Management, Student Performance Prediction, AI Resume Analyzer, Career Recommendation Engine, Personalized Learning Path Generator, and AI Interview Preparation Assistant—into a single intelligent platform.",
        ],
    ),
    (
        "3. Proposed Solution",
        [
            "PathForge AI solves this fragmentation through a closed-loop student intelligence pipeline:",
            "1) Smart Student Management: Centralizes cohort academic records, behavioral metrics, skills, and interests in SQLite with stream filtering, enrollment modals, and one-click CSV reporting.",
            "2) Explainable Performance Prediction: Runs sub-millisecond inference using 5-fold cross-validated Ridge Regression (predicting final exam score + 90% confidence interval) and an L2 Logistic Risk Classifier, displaying exact per-feature point contributions and interactive What-If sliders.",
            "3) AI Admission Assistant: Evaluates student eligibility, admission probability, scholarship waiver tiers, and document readiness across 6 academic/fellowship tracks, paired with a grounded Q&A advisor.",
            "4) AI Resume Analyzer: Audits resume text for ATS keyword coverage across 6 technical roles, detects strong action verbs and quantified impact metrics, highlights missing skills, and rewrites weak bullets.",
            "5) Career Recommendation Engine: Computes multi-factor career fit across 7 industry roles (42% skill overlap, 24% GPA readiness, 20% stream fit, 14% lab/mock engagement) and links directly to roadmap generation.",
            "6) Personalized Learning Path Generator: Synthesizes an interactive 4-week study and skill-bridge sprint persisted in SQLite with completion tracking.",
            "7) AI Voice & Rubric Interview Lab: Provides timed 3-minute mock technical and STAR behavioral drills with browser Web Speech dictation, speaking pace (WPM) & filler-word detection, and dynamic follow-up probing questions.",
            "8) 12-Month AI Digital Twin & Multi-Engine Copilot: Simulates baseline vs. optimized 12-month score & placement curves, compares 3-track career ROI, drafts tailored SOPs and recruiter outreach, and displays an explicit 4-engine evidence trace.",
            "9) Live GitHub Proof-of-Work Verifier: Queries the GitHub public REST API to verify claimed resume skills against real repositories, commit activity, and languages, recommending concrete capstone projects to close unverified gaps.",
        ],
    ),
    (
        "4. System Architecture",
        [
            "PathForge uses a modular three-tier full-stack architecture designed for zero-cost deployment, deterministic reliability, and clear separation between offline ML training and online TypeScript inference.",
            "Presentation Tier: Next.js 16 (App Router, React 19, TypeScript) styled with Tailwind CSS v4 and custom SVG data visualizations (cohort risk donut, stream readiness bars, and feature attribution bars).",
            "Application & Intelligence Tier: Eight REST API routes (/api/health, /api/students, /api/predict, /api/admissions, /api/resume, /api/careers, /api/learning-path, /api/interview) orchestrating ML inference, rule/vector engines, and optional generative coaching.",
            "Persistence & ML Tier: Node.js built-in ACID SQLite database (node:sqlite in WAL mode) for zero-setup persistence across four relational tables (students, learning_tasks, interview_sessions, resume_analyses), paired with serialized JSON weights exported from the Python/NumPy training pipeline.",
        ],
    ),
    (
        "5. Technologies and Tools Used",
        [
            "Frontend Framework: Next.js 16.5 (App Router, Turbopack), React 19, TypeScript 5, Tailwind CSS v4, Lucide Icons.",
            "Backend & Persistence: Next.js Route Handlers, Node.js v26 built-in node:sqlite (DatabaseSync with WAL mode).",
            "Machine Learning & Data Pipeline: Python 3.12, NumPy (standardized Ridge Regression & L2 Logistic Regression with 5-fold cross-validation).",
            "Generative AI SDK: Official @google/genai SDK (Interactions API targeting gemini-4-hydrogen) with automatic deterministic analytical fallback.",
            "Testing & Documentation Tooling: Node native test assertions, Playwright-core with headless Edge for automated UI verification, python-docx & ReportLab.",
        ],
    ),
    (
        "6. Implementation Methodology",
        [
            "The project was engineered in four iterative phases:",
            "Phase 1 — Reproducible Dataset & ML Training: Built ml/generate_dataset.py (seed=42, 1,500 records) and ml/train_models.py to run 5-fold cross-validation, compute feature importances, and serialize model_weights.json and evaluation_metrics.json.",
            "Phase 2 — Relational Schema & Domain Engines: Designed the SQLite schema in src/lib/db/client.ts with realistic initial cohort seeding (8 diverse students across 5 academic streams) and implemented modular TypeScript engines for ML inference, admissions, ATS resume parsing, career matching, learning paths, and interview scoring.",
            "Phase 3 — Interactive UI & API Integration: Built 8 responsive workspace modules sharing an active student context and supporting direct URL deep-linking (?tab=...).",
            "Phase 4 — Verification & Automated QA: Executed production builds (next build), automated API integration assertions across all 8 endpoints, and live headless browser verification.",
        ],
    ),
    (
        "7. AI/ML Model Details",
        [
            f"Score Predictor — Standardized Ridge Regression (L2 alpha=1.5): Trained on 10 z-score standardized student features to predict final exam score (0-100) while preventing coefficient explosion under correlated study habits. Across 5-fold cross-validation, the model achieved R² = {METRICS['regression']['r2_mean']}, RMSE = {METRICS['regression']['rmse_mean']} points, and MAE = {METRICS['regression']['mae_mean']} points.",
            f"At-Risk Early-Warning Classifier — L2-Regularized Logistic Regression: Trained via gradient descent (900 epochs, lr=0.12, L2=0.01) to estimate academic risk probability P(at_risk). Across 5-fold cross-validation, the classifier achieved Accuracy = {METRICS['classification']['accuracy_mean']*100:.2f}%, Precision = {METRICS['classification']['precision_mean']:.4f}, Recall = {METRICS['classification']['recall_mean']:.4f}, and F1 = {METRICS['classification']['f1_mean']:.4f}.",
            "Explainable Feature Attribution: During inference in TypeScript, each feature contribution is computed as coef_i * ((x_i - mean_i) / std_i), showing advisors and students the exact point gain or penalty from each habit.",
            "Generative Hybrid Layer: When GEMINI_API_KEY is active, @google/genai calls gemini-4-hydrogen with strict grounding context; when absent, deterministic analytical advisors ensure uninterrupted 100% availability.",
        ],
    ),
    (
        "8. Dataset Information",
        [
            f"Dataset File: ml/student_career_dataset.csv ({METRICS['dataset']['rows']:,} synthetic student records across {METRICS['dataset']['features']} numeric predictive features plus academic stream and target outcomes).",
            "Feature Schema: attendance_pct (42-100%), weekly_study_hours (2-42 hrs), assignment_completion_pct (25-100%), prev_semester_gpa (3.8-10.0), mock_test_avg (20-99%), practice_problems_weekly (0-70), lab_engagement_score (25-100), sleep_hours_avg (4.5-9.5 hrs), extracurricular_hours (0-14 hrs), and backlogs_count (0-3).",
            f"Target Distributions: Mean final exam score = {METRICS['dataset']['score_mean']}% (std = {METRICS['dataset']['score_std']}); at-risk positive rate = {METRICS['dataset']['at_risk_positive_rate']*100:.2f}%. Stream distribution: Computer Science (323), Commerce & FinTech (303), Data Science (300), Biotech & Health (296), Electronics (278).",
            "Privacy & Ethics: All cohort records and training rows are synthetically generated with realistic statistical correlations, ensuring zero exposure of real student PII.",
        ],
    ),
    (
        "9. API Integrations",
        [
            "GET /api/health: Reports SQLite connectivity, active student count, Gemini configuration status, and loaded ML CV metrics.",
            "GET / POST / PATCH / DELETE /api/students: Full student cohort CRUD with automatic ML score & risk prediction enrichment.",
            "POST /api/predict: Real-time 10-feature ML inference returning predicted score, 90% confidence interval, risk tier, feature attributions, and optional Gemini action brief.",
            "GET / POST /api/admissions: Evaluates eligibility across 6 programs and answers natural-language admission/scholarship questions.",
            "GET / POST /api/resume: Parses resume text for ATS skill coverage across 6 target roles, logs results to SQLite, and generates bullet rewrites.",
            "GET /api/careers: Computes ranked career recommendations, skill coverage percentages, and gap lists for the selected student.",
            "GET / POST / PATCH /api/learning-path: Generates and persists 4-week study sprints in SQLite and toggles task completion state.",
            "GET / POST /api/interview: Serves role-specific technical/STAR prompts, computes WPM pacing, filler words, 3-dimension rubric scores, and follow-up probing questions.",
            "GET /api/trajectory: Simulates 12-month Digital Twin academic/placement curves and 3-track Career ROI comparisons.",
            "POST /api/github-audit: Queries GitHub public repositories to audit proof-of-work vs. claimed resume skills and suggest capstones.",
            "POST /api/copilot: Orchestrates ML Predictor, Career Matcher, Admissions, and Digital Twin to synthesize grounded strategy, SOPs, or recruiter outreach.",
        ],
    ),
    (
        "10. Screenshots of the Application",
        [
            "Below are eight high-resolution screenshots captured directly from the live production Next.js application running against the SQLite database and trained ML inference engine.",
        ],
    ),
    (
        "11. Challenges Faced",
        [
            "1) Zero-Cost Local Persistence Without Native Build Failures: Many SQLite Node libraries require C++ node-gyp toolchains that fail on Windows environments. Using Node.js v26's built-in node:sqlite (DatabaseSync) with Next.js serverExternalPackages resolved this cleanly with zero external cost.",
            "2) Eliminating Hallucinations in AI Advising: Pure LLM wrappers risk inventing cutoffs or fake metrics. We solved this by grounding every generative prompt in SQL-backed student records and deterministic ML/rubric outputs, with clean local fallbacks when no API key is present.",
            "3) Balancing Predictive Accuracy with Interpretability: Rather than shipping a black-box neural network, standardized Ridge and Logistic models achieved strong CV performance (R²=0.8988, Accuracy=97.13%) while exposing exact per-feature point contributions to students.",
        ],
    ),
    (
        "12. Future Enhancements",
        [
            "1) LMS & University ERP Sync: Import real attendance, assignment grades, and quiz telemetry from Moodle, Canvas, or Google Classroom APIs.",
            "2) Voice-Enabled Mock Interviews: Add real-time audio transcription and speech pacing analysis using Gemini Live / TTS-STT pipelines.",
            "3) PDF/DOCX Resume Upload Parser: Support direct drag-and-drop PDF resume parsing alongside plain-text input.",
            "4) Longitudinal Outcome Calibration: Retrain regression and risk thresholds automatically against real semester outcomes across institutional cohorts.",
        ],
    ),
]


def build_docx(output_path: Path):
    doc = Document()

    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(10.5)
    normal.font.color.rgb = RGBColor(0x1E, 0x29, 0x3B)

    title = doc.add_heading("PathForge AI — Education & Career Intelligence Platform", level=0)
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER

    subtitle = doc.add_paragraph(
        "SVC BUILDATHON 2026 | Problem Statement 01: AI-Powered Education & Career Intelligence Platform\n"
        "Technical Project Documentation (All 12 Mandatory Sections)"
    )
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER

    # Summary Table on Cover
    table = doc.add_table(rows=5, cols=2)
    table.style = "Table Grid"
    meta_rows = [
        ("Project Name", "PathForge AI"),
        ("Track", "PS 01 — AI-Powered Education & Career Intelligence Platform"),
        ("Core Stack", "Next.js 16 (TypeScript), Tailwind CSS v4, Node SQLite, Python/NumPy ML, @google/genai"),
        ("ML Benchmarks (5-Fold CV)", f"Ridge R² = {METRICS['regression']['r2_mean']} (RMSE {METRICS['regression']['rmse_mean']}) | Risk Classifier Acc = {METRICS['classification']['accuracy_mean']*100:.2f}%"),
        ("Dataset Size", f"{METRICS['dataset']['rows']:,} Student Records across 5 Streams & 10 Predictive Features"),
    ]
    for i, (k, v) in enumerate(meta_rows):
        table.rows[i].cells[0].text = k
        table.rows[i].cells[1].text = v

    doc.add_page_break()

    for heading, paragraphs in SECTIONS:
        h = doc.add_heading(heading, level=1)
        for run in h.runs:
            run.font.color.rgb = RGBColor(0x1D, 0x4E, 0xD8)

        for p in paragraphs:
            doc.add_paragraph(p)

        if heading.startswith("1."):
            hero_img = DOCS_DIR / "pathforge_hero_visual.jpg"
            if hero_img.exists():
                doc.add_picture(str(hero_img), width=Inches(6.3))
                cap = doc.add_paragraph("Overview Visual: PathForge Unified AI Education & Career Intelligence Hub")
                cap.alignment = WD_ALIGN_PARAGRAPH.CENTER

        if heading.startswith("3."):
            flow_img = DOCS_DIR / "flowchart_user_journey.png"
            if flow_img.exists():
                doc.add_picture(str(flow_img), width=Inches(6.3))
                cap = doc.add_paragraph("Flowchart 1: End-to-End Student & Career Intelligence Closed Loop")
                cap.alignment = WD_ALIGN_PARAGRAPH.CENTER

        if heading.startswith("4."):
            arch_img = DOCS_DIR / "architecture_diagram.png"
            if arch_img.exists():
                doc.add_picture(str(arch_img), width=Inches(6.3))
                cap = doc.add_paragraph("Diagram 1: PathForge Three-Tier System Architecture")
                cap.alignment = WD_ALIGN_PARAGRAPH.CENTER

        if heading.startswith("7."):
            ml_img = DOCS_DIR / "ml_pipeline_diagram.png"
            if ml_img.exists():
                doc.add_picture(str(ml_img), width=Inches(6.3))
                cap = doc.add_paragraph("Diagram 2: Reproducible 5-Fold Cross-Validation Training & Inference Pipeline")
                cap.alignment = WD_ALIGN_PARAGRAPH.CENTER

        if heading.startswith("9."):
            ai_flow_img = DOCS_DIR / "flowchart_ai_decision.png"
            if ai_flow_img.exists():
                doc.add_picture(str(ai_flow_img), width=Inches(6.3))
                cap = doc.add_paragraph("Flowchart 2: Zero-Hallucination Hybrid AI Decision & Fallback Pipeline")
                cap.alignment = WD_ALIGN_PARAGRAPH.CENTER

        if heading.startswith("10."):
            for fname, caption in SCREENSHOTS:
                img_path = SHOTS_DIR / fname
                if img_path.exists():
                    doc.add_picture(str(img_path), width=Inches(6.3))
                    cap = doc.add_paragraph(caption)
                    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER

    doc.save(str(output_path))


def build_pdf(output_path: Path):
    doc = SimpleDocTemplate(
        str(output_path),
        pagesize=A4,
        leftMargin=0.65 * inch,
        rightMargin=0.65 * inch,
        topMargin=0.65 * inch,
        bottomMargin=0.65 * inch,
    )
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "DocTitle",
        parent=styles["Title"],
        fontSize=22,
        leading=26,
        textColor=colors.HexColor("#0f172a"),
        spaceAfter=10,
    )
    sub_style = ParagraphStyle(
        "DocSub",
        parent=styles["Normal"],
        fontSize=11,
        leading=15,
        textColor=colors.HexColor("#475569"),
        alignment=1,
        spaceAfter=18,
    )
    h1_style = ParagraphStyle(
        "SectionH1",
        parent=styles["Heading1"],
        fontSize=14,
        leading=18,
        textColor=colors.HexColor("#1d4ed8"),
        spaceBefore=12,
        spaceAfter=6,
    )
    body_style = ParagraphStyle(
        "Body",
        parent=styles["Normal"],
        fontSize=10,
        leading=14.5,
        textColor=colors.HexColor("#1e293b"),
        spaceAfter=6,
    )
    cap_style = ParagraphStyle(
        "Caption",
        parent=styles["Normal"],
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor("#475569"),
        alignment=1,
        spaceBefore=4,
        spaceAfter=12,
    )

    story = []
    story.append(Spacer(1, 0.5 * inch))
    story.append(Paragraph("PathForge AI — Education & Career Intelligence Platform", title_style))
    story.append(
        Paragraph(
            "SVC BUILDATHON 2026 | Problem Statement 01<br/>Complete 12-Section Engineering Documentation",
            sub_style,
        )
    )

    meta_data = [
        ["Project Title", "PathForge AI"],
        ["Problem Statement", "PS 01 — AI-Powered Education & Career Intelligence Platform"],
        ["Core Stack", "Next.js 16 (TypeScript), Tailwind v4, SQLite (node:sqlite), Python/NumPy ML, @google/genai"],
        [
            "ML Benchmarks (5-Fold CV)",
            f"Ridge R² = {METRICS['regression']['r2_mean']}, RMSE = {METRICS['regression']['rmse_mean']} | Risk Acc = {METRICS['classification']['accuracy_mean']*100:.2f}%",
        ],
        ["Dataset", f"{METRICS['dataset']['rows']:,} Student Records, 10 Features, 5 Academic Streams"],
    ]
    tbl = Table(meta_data, colWidths=[1.8 * inch, 4.9 * inch])
    tbl.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#eff6ff")),
                ("TEXTCOLOR", (0, 0), (0, -1), colors.HexColor("#1e3a8a")),
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#cbd5e1")),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("PADDING", (0, 0), (-1, -1), 7),
            ]
        )
    )
    story.append(tbl)
    story.append(PageBreak())

    for heading, paragraphs in SECTIONS:
        story.append(Paragraph(heading, h1_style))
        for p in paragraphs:
            story.append(Paragraph(p, body_style))

        if heading.startswith("1."):
            hero_img = DOCS_DIR / "pathforge_hero_visual.jpg"
            if hero_img.exists():
                story.append(Spacer(1, 6))
                story.append(RLImage(str(hero_img), width=6.4 * inch, height=3.6 * inch))
                story.append(Paragraph("Overview Visual: PathForge Unified AI Education & Career Intelligence Hub", cap_style))

        if heading.startswith("3."):
            flow_img = DOCS_DIR / "flowchart_user_journey.png"
            if flow_img.exists():
                story.append(Spacer(1, 6))
                story.append(RLImage(str(flow_img), width=6.6 * inch, height=2.45 * inch))
                story.append(Paragraph("Flowchart 1: End-to-End Student & Career Intelligence Closed Loop", cap_style))

        if heading.startswith("4."):
            arch_img = DOCS_DIR / "architecture_diagram.png"
            if arch_img.exists():
                story.append(Spacer(1, 6))
                story.append(RLImage(str(arch_img), width=6.6 * inch, height=3.11 * inch))
                story.append(Paragraph("Diagram 1: PathForge Three-Tier System Architecture", cap_style))

        if heading.startswith("7."):
            ml_img = DOCS_DIR / "ml_pipeline_diagram.png"
            if ml_img.exists():
                story.append(Spacer(1, 6))
                story.append(RLImage(str(ml_img), width=6.6 * inch, height=3.11 * inch))
                story.append(Paragraph("Diagram 2: Reproducible 5-Fold CV Training & Inference Pipeline", cap_style))

        if heading.startswith("9."):
            ai_flow_img = DOCS_DIR / "flowchart_ai_decision.png"
            if ai_flow_img.exists():
                story.append(Spacer(1, 6))
                story.append(RLImage(str(ai_flow_img), width=6.6 * inch, height=2.22 * inch))
                story.append(Paragraph("Flowchart 2: Zero-Hallucination Hybrid AI Decision & Fallback Pipeline", cap_style))

        if heading.startswith("10."):
            for fname, caption in SCREENSHOTS:
                img_path = SHOTS_DIR / fname
                if img_path.exists():
                    story.append(RLImage(str(img_path), width=6.4 * inch, height=4.0 * inch))
                    story.append(Paragraph(caption, cap_style))

    doc.build(story)


def main():
    DOCS_DIR.mkdir(parents=True, exist_ok=True)
    docx_out = DOCS_DIR / "PathForge_SVC_Buildathon_2026_Documentation.docx"
    pdf_out = DOCS_DIR / "PathForge_SVC_Buildathon_2026_Documentation.pdf"
    build_docx(docx_out)
    build_pdf(pdf_out)
    print(f"DOCX written: {docx_out} ({docx_out.stat().st_size / 1024:.1f} KB)")
    print(f"PDF written:  {pdf_out} ({pdf_out.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
