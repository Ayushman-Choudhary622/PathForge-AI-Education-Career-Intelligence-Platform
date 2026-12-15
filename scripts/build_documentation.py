"""
Generates the 12-section SVC Buildathon 2026 Project Documentation
in both DOCX (python-docx) and PDF (ReportLab) formats, written in a clear student-builder voice.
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
    ("01_overview_dashboard.png", "Figure 1: Student Dashboard — Cohort stats, stream readiness bars, risk circle chart, and watchlist"),
    ("02_ai_digital_twin_copilot.png", "Figure 2: 12-Month Goal Simulator & Smart Advisor — Score projection curve, 3-track ROI & evidence check"),
    ("03_github_proof_of_work.png", "Figure 3: GitHub Code Checker — Checking claimed resume skills against live public GitHub repositories"),
    ("04_performance_predictor.png", "Figure 4: Marks & Risk Predictor — Live habit sliders and exact point breakdown (+ / - pts)"),
    ("05_admission_assistant.png", "Figure 5: College & Cutoffs Finder — Program eligibility, scholarship tier & Q&A advisor"),
    ("06_resume_analyzer.png", "Figure 6: Resume Checker — Missing skill tags, metric count & improved bullet suggestions"),
    ("07_learning_path_generator.png", "Figure 7: 4-Week Study Plan — Personalized weekly tasks with saved SQLite checkboxes"),
    ("08_interview_prep_assistant.png", "Figure 8: Mock Interview Practice — Voice dictation, WPM pace, STAR score & follow-up question"),
]

SECTIONS = [
    (
        "1. Project Overview",
        [
            "PathForge is a full-stack student study, marks prediction, and career planning web app built for SVC Buildathon 2026 (Problem Statement 01). My goal was to avoid building another simple ChatGPT wrapper and instead build an actual working tool that connects real student records, trained Machine Learning models, live GitHub repository checks, and practical study planning in one place.",
            "Everything runs off one shared SQLite database. When a student's attendance, mock test average, or pending backlogs change, their predicted final marks, academic risk warning, college eligibility, career fit, 12-month goal projection, and 4-week study plan all update together.",
            "Just as importantly, PathForge costs zero rupees to run. It uses Node.js's built-in SQLite engine and local ML weights exported from Python/NumPy so anyone can clone and run it offline—and if a free Google AI Studio GEMINI_API_KEY is added, it automatically enables Gemini (gemini-4-hydrogen) for extra coaching.",
        ],
    ),
    (
        "2. Problem Statement",
        [
            "Students trying to plan their studies and future careers usually jump across five disconnected websites: one for attendance/marks, another for college cutoffs, another for resume checks, and random videos for interview prep. Most students also find out too late—right before final exams—that dropping attendance, poor mock scores, or an active backlog put them in danger of failing or losing scholarship eligibility.",
            "Meanwhile, recruiters and college reviewers don't trust resumes that just list keywords like 'Python' or 'Machine Learning' without real code proof. SVC Buildathon 2026 Problem Statement 01 asks for a platform uniting seven tools—Admission Assistant, Student Management, Performance Prediction, Resume Analyzer, Career Recommendations, Personalized Learning Paths, and Interview Preparation.",
        ],
    ),
    (
        "3. Proposed Solution",
        [
            "PathForge brings all seven requested tools together—plus three extra features I added so the project stands out in real-world usefulness:",
            "1) Student Dashboard & Students List: Stores student profiles (GPA, attendance, study hours, sleep, backlogs, skills) in SQLite with stream filtering, enrollment forms, and CSV report downloads.",
            "2) Marks & Risk Predictor: Uses a 5-fold cross-validated Ridge Regression model and Logistic Classifier to predict final marks (with a 90% confidence range) and risk level, while showing exact point gains/losses per habit.",
            "3) 12-Month Goal Simulator & Smart Advisor: Compares 'keeping current pace' vs. 'clearing backlogs and adding study hours' over 12 months, compares 3 career/higher-study paths, and checks 4 tools before writing advice, SOP intros, or recruiter messages.",
            "4) GitHub Code Checker: Calls the live GitHub public API for any username to verify whether skills claimed on a resume actually show up in real repositories, then suggests the next capstone project to build.",
            "5) College & Cutoffs Finder: Checks eligibility, admission fit %, and scholarship waiver tiers across 6 programs with a Q&A advisor.",
            "6) Resume Checker: Scans resume text against 6 job roles, counts quantified metrics (%, x, ms), flags missing keywords, and rewrites weak bullet points.",
            "7) Career Matches & 4-Week Study Plan: Ranks 7 careers by skill/GPA overlap and builds an interactive 4-week task checklist saved in SQLite.",
            "8) Voice & Speed Interview Practice: Lets students practice with a 3-minute timer or browser mic dictation, checks speaking pace (WPM) and filler words ('um', 'like'), scores STAR structure, and asks a follow-up question on missed concepts.",
        ],
    ),
    (
        "4. System Architecture",
        [
            "I organized PathForge into three clean layers so the ML math, database storage, and UI stay easy to maintain and debug:",
            "Frontend (Next.js 16 + React 19 + Tailwind CSS v4): Single workspace shell with 10 clean views, custom SVG charts (risk donut, stream bars, 12-month dual-line graph), and browser Web Speech API mic input.",
            "Backend APIs (11 Next.js Route Handlers in TypeScript): Handles student CRUD (/api/students), ML inference (/api/predict), 12-month simulation (/api/trajectory), multi-tool advice (/api/copilot), live GitHub checks (/api/github-audit), admissions (/api/admissions), resume audits (/api/resume), careers (/api/careers), study plans (/api/learning-path), and interviews (/api/interview).",
            "Storage & ML Weights: Uses Node.js built-in node:sqlite (DatabaseSync in WAL mode) for zero-setup storage, JSON weights exported from Python/NumPy, and optional @google/genai (gemini-4-hydrogen) calls.",
        ],
    ),
    (
        "5. Technologies and Tools Used",
        [
            "Frontend: Next.js 16.5 (App Router, Turbopack), React 19, TypeScript 5, Tailwind CSS v4, Lucide Icons.",
            "Backend & Database: Next.js Route Handlers, Node.js v26 built-in node:sqlite (DatabaseSync).",
            "Machine Learning & Dataset: Python 3.12, NumPy (standardized Ridge Regression & L2 Logistic Regression trained with 5-fold cross-validation).",
            "External & AI APIs: GitHub Public REST API (unauthenticated repo checks) + @google/genai SDK (Interactions API with gemini-4-hydrogen and local fallback).",
            "Testing & Docs: Node assert integration tests (11/11 checks passing), Playwright-core with headless Edge for screenshots, python-docx & ReportLab.",
        ],
    ),
    (
        "6. Implementation Methodology",
        [
            "Step 1 — Dataset & ML Training: Wrote ml/generate_dataset.py (seed=42) to create 1,500 realistic student records and ml/train_models.py to train and cross-validate both models in NumPy, saving weights and metrics as JSON.",
            "Step 2 — Database & Core Engines: Set up 4 SQLite tables (students, learning_tasks, interview_sessions, resume_analyses) with automatic seeding for 8 sample students, and built modular TypeScript files for each engine.",
            "Step 3 — Standout Features & UI: Built the interactive dashboard, 12-month simulator SVG graph, live GitHub verifier, voice interview studio, and optional Gemini API key modal.",
            "Step 4 — Testing & Bug Fixing: Ran TypeScript checks (tsc --noEmit), Next.js production builds, and 11 automated API tests against the live server, fixing real bugs found during visual checks.",
        ],
    ),
    (
        "7. AI/ML Model Details",
        [
            f"1) Final Score Predictor — Standardized Ridge Regression (L2 alpha=1.5): Uses 10 z-score standardized inputs (attendance, study hours, assignments, GPA, mock average, weekly practice problems, lab score, sleep, extracurriculars, and backlogs). On 5-fold cross-validation across 1,500 rows, it achieved R² = {METRICS['regression']['r2_mean']}, RMSE = {METRICS['regression']['rmse_mean']} marks, and MAE = {METRICS['regression']['mae_mean']} marks.",
            f"2) Academic Risk Warning — L2 Logistic Regression: Trained for 900 gradient-descent steps (lr=0.12, L2=0.01) to output risk probability between 0 and 1. Across 5-fold CV, it achieved {METRICS['classification']['accuracy_mean']*100:.2f}% accuracy, Precision = {METRICS['classification']['precision_mean']:.4f}, Recall = {METRICS['classification']['recall_mean']:.4f}, and F1 = {METRICS['classification']['f1_mean']:.4f}.",
            "3) Explainable Point Breakdown: Because the linear weights act on standardized features, the backend computes coef_i * ((x_i - mean_i) / std_i) for each slider so students see the exact +/- points contributed by each habit.",
            "4) Grounded Generative AI: When GEMINI_API_KEY is supplied, @google/genai calls gemini-4-hydrogen with strict context from SQLite and the ML models so the AI explains real numbers instead of guessing.",
        ],
    ),
    (
        "8. Dataset Information",
        [
            f"File: ml/student_career_dataset.csv containing {METRICS['dataset']['rows']:,} synthetic student rows and {METRICS['dataset']['features']} numeric input features across 5 streams (Computer Science: 323, Commerce & FinTech: 303, Data Science: 300, Biotech & Health: 296, Electronics: 278).",
            "Columns: student_id, stream, attendance_pct, weekly_study_hours, assignment_completion_pct, prev_semester_gpa, mock_test_avg, practice_problems_weekly, lab_engagement_score, sleep_hours_avg, extracurricular_hours, backlogs_count, final_exam_score, at_risk_flag, and career_readiness_tier.",
            f"Summary Stats: Mean final score = {METRICS['dataset']['score_mean']}% (std = {METRICS['dataset']['score_std']}); at-risk class rate = {METRICS['dataset']['at_risk_positive_rate']*100:.2f}%. All data is synthetic so no real student privacy is exposed.",
        ],
    ),
    (
        "9. API Integrations",
        [
            "GET /api/health: Returns database status, student count, Gemini key status, and ML CV scores.",
            "GET / POST / PATCH / DELETE /api/students: Full student CRUD enriched with live ML predictions.",
            "POST /api/predict: Runs Ridge + Logistic inference and returns confidence range + per-feature points.",
            "GET /api/trajectory: Computes the 12-month baseline vs. improved score curve and 3-track career ROI.",
            "POST /api/github-audit: Fetches public GitHub repositories via api.github.com and compares against claimed skills.",
            "POST /api/copilot: Combines ML, Career, Admission, and Digital Twin outputs to generate strategy, SOPs, or outreach.",
            "GET / POST /api/admissions, POST /api/resume, GET /api/careers, GET / POST / PATCH /api/learning-path, GET / POST /api/interview: Powers college cutoffs, ATS resume parsing, career matching, saved study plans, and WPM/STAR interview grading.",
        ],
    ),
    (
        "10. Screenshots of the Application",
        [
            "These eight screenshots were captured directly from the live PathForge web app running on Next.js + SQLite:",
        ],
    ),
    (
        "11. Challenges Faced",
        [
            "1) SQLite Native Build Errors on Windows: Standard SQLite npm packages often fail to compile C++ binaries on Windows without Visual Studio Build Tools. Switching to Node v26's built-in node:sqlite (with serverExternalPackages in next.config.ts) solved persistence cleanly with zero extra installs.",
            "2) Regex Bug in Resume Metric Counting: My first ATS regex used a trailing word boundary (\\b) after '%' (like '97%' or '42%'), which failed because '%' isn't a word character and caused Metrics Found to show 0. Visual inspection caught it, and switching to a clean lookahead fixed metric detection.",
            "3) Program Ranking Bias in Admissions: Initially, a high-GPA student (8.85) scored 97% on an 'Academic Recovery Bridge Track' because their GPA was far above the low 5.5 minimum. Adding a bridge penalty for already-eligible students and a primary-stream bonus fixed the ranking order.",
            "4) Stopping AI Hallucinations: Pure LLM prompts can invent fake cutoff percentages or fake study stats. Grounding every prompt on pre-calculated SQLite and ML numbers (with a local fallback) keeps advice accurate.",
        ],
    ),
    (
        "12. Future Enhancements",
        [
            "1) Direct PDF Resume Upload: Extract text automatically from uploaded .pdf/.docx files instead of pasting plain text.",
            "2) School / College Attendance Sync: Connect Google Classroom or Moodle exports to pull quiz marks and attendance automatically.",
            "3) Multi-User Login & Mentor Notes: Add separate student and teacher/mentor views so teachers can leave comments on at-risk student watchlists.",
            "4) Automatic Model Retraining: Let admins upload real end-of-semester results to recalibrate Ridge and Logistic weights over time.",
        ],
    ),
]


def build_docx(output_path: Path):
    doc = Document()

    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(10.5)
    normal.font.color.rgb = RGBColor(0x1E, 0x29, 0x3B)

    title = doc.add_heading("PathForge — Student Marks Predictor, GitHub Checker & Career Hub", level=0)
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER

    subtitle = doc.add_paragraph(
        "SVC BUILDATHON 2026 | Problem Statement 01: AI-Powered Education & Career Intelligence Platform\n"
        "Project Documentation (12 Required Sections) — Built by Ayushman Choudhary"
    )
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER

    table = doc.add_table(rows=6, cols=2)
    table.style = "Table Grid"
    meta_rows = [
        ("Project Name", "PathForge"),
        ("Live Demo URL", "https://path-forge-ai-education-career-inte.vercel.app/"),
        ("Problem Statement", "PS 01 — AI-Powered Education & Career Intelligence Platform"),
        ("Tech Stack", "Next.js 16 (TypeScript), Tailwind CSS v4, node:sqlite, Python/NumPy ML, GitHub API, @google/genai"),
        ("ML Accuracy (5-Fold CV)", f"Ridge R² = {METRICS['regression']['r2_mean']} (RMSE {METRICS['regression']['rmse_mean']}) | Risk Acc = {METRICS['classification']['accuracy_mean']*100:.2f}%"),
        ("Dataset Size", f"{METRICS['dataset']['rows']:,} Student Records across 5 Streams & 10 Features"),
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
                cap = doc.add_paragraph("Overview Visual: How PathForge Connects Marks, Admissions, Resumes & Career Paths")
                cap.alignment = WD_ALIGN_PARAGRAPH.CENTER

        if heading.startswith("3."):
            flow_img = DOCS_DIR / "flowchart_user_journey.png"
            if flow_img.exists():
                doc.add_picture(str(flow_img), width=Inches(6.3))
                cap = doc.add_paragraph("Flowchart 1: End-to-End Student Workflow (From Marks to 4-Week Study Plan)")
                cap.alignment = WD_ALIGN_PARAGRAPH.CENTER

        if heading.startswith("4."):
            arch_img = DOCS_DIR / "architecture_diagram.png"
            if arch_img.exists():
                doc.add_picture(str(arch_img), width=Inches(6.3))
                cap = doc.add_paragraph("Diagram 1: PathForge System Architecture")
                cap.alignment = WD_ALIGN_PARAGRAPH.CENTER

        if heading.startswith("7."):
            ml_img = DOCS_DIR / "ml_pipeline_diagram.png"
            if ml_img.exists():
                doc.add_picture(str(ml_img), width=Inches(6.3))
                cap = doc.add_paragraph("Diagram 2: 5-Fold Cross-Validation Training & Inference Pipeline")
                cap.alignment = WD_ALIGN_PARAGRAPH.CENTER

        if heading.startswith("9."):
            ai_flow_img = DOCS_DIR / "flowchart_ai_decision.png"
            if ai_flow_img.exists():
                doc.add_picture(str(ai_flow_img), width=Inches(6.3))
                cap = doc.add_paragraph("Flowchart 2: How the AI Stays Accurate (Math + SQLite First, AI Coaching Second)")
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
        fontSize=21,
        leading=25,
        textColor=colors.HexColor("#0f172a"),
        spaceAfter=10,
    )
    sub_style = ParagraphStyle(
        "DocSub",
        parent=styles["Normal"],
        fontSize=10.5,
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
    story.append(Paragraph("PathForge — Student Marks Predictor, GitHub Checker & Career Hub", title_style))
    story.append(
        Paragraph(
            "SVC BUILDATHON 2026 | Problem Statement 01<br/>Complete 12-Section Project Documentation — Ayushman Choudhary",
            sub_style,
        )
    )

    meta_data = [
        ["Project Title", "PathForge"],
        ["Live Demo URL", "https://path-forge-ai-education-career-inte.vercel.app/"],
        ["Problem Statement", "PS 01 — AI-Powered Education & Career Intelligence Platform"],
        ["Tech Stack", "Next.js 16 (TypeScript), Tailwind v4, node:sqlite, Python/NumPy ML, GitHub API, @google/genai"],
        [
            "ML Accuracy (5-Fold CV)",
            f"Ridge R² = {METRICS['regression']['r2_mean']}, RMSE = {METRICS['regression']['rmse_mean']} | Risk Acc = {METRICS['classification']['accuracy_mean']*100:.2f}%",
        ],
        ["Dataset", f"{METRICS['dataset']['rows']:,} Student Records, 10 Features, 5 Streams"],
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
                story.append(Paragraph("Overview Visual: How PathForge Connects Marks, Admissions, Resumes & Career Paths", cap_style))

        if heading.startswith("3."):
            flow_img = DOCS_DIR / "flowchart_user_journey.png"
            if flow_img.exists():
                story.append(Spacer(1, 6))
                story.append(RLImage(str(flow_img), width=6.6 * inch, height=2.45 * inch))
                story.append(Paragraph("Flowchart 1: End-to-End Student Workflow (From Marks to 4-Week Study Plan)", cap_style))

        if heading.startswith("4."):
            arch_img = DOCS_DIR / "architecture_diagram.png"
            if arch_img.exists():
                story.append(Spacer(1, 6))
                story.append(RLImage(str(arch_img), width=6.6 * inch, height=3.11 * inch))
                story.append(Paragraph("Diagram 1: PathForge System Architecture", cap_style))

        if heading.startswith("7."):
            ml_img = DOCS_DIR / "ml_pipeline_diagram.png"
            if ml_img.exists():
                story.append(Spacer(1, 6))
                story.append(RLImage(str(ml_img), width=6.6 * inch, height=3.11 * inch))
                story.append(Paragraph("Diagram 2: 5-Fold Cross-Validation Training & Inference Pipeline", cap_style))

        if heading.startswith("9."):
            ai_flow_img = DOCS_DIR / "flowchart_ai_decision.png"
            if ai_flow_img.exists():
                story.append(Spacer(1, 6))
                story.append(RLImage(str(ai_flow_img), width=6.6 * inch, height=2.22 * inch))
                story.append(Paragraph("Flowchart 2: How the AI Stays Accurate (Math + SQLite First, AI Coaching Second)", cap_style))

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
