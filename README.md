# PathForge AI — Education & Career Intelligence Platform

**SVC Buildathon 2026 | Problem Statement 01 (AI-Powered Education & Career Intelligence Platform)**

PathForge AI is a full-stack academic analytics, machine learning prediction, and career readiness platform. It unifies seven core PS-01 capabilities into a single workspace backed by a relational SQLite database (`node:sqlite`), a 5-fold cross-validated Python/NumPy ML pipeline, and optional Google Gemini (`@google/genai` `gemini-4-hydrogen`) generative coaching.

---

## Core Modules (PS-01 Coverage)

1. **Cohort Overview & Early-Warning Command Center**: Real-time KPIs, stream-wise predicted readiness bars, risk distribution donut chart, and priority intervention queue.
2. **Smart Student Management**: Searchable, stream-filterable student directory with persistent enrollment, metric updates, risk badges, and CSV cohort export.
3. **Explainable Student Performance Prediction**: Live What-If simulator running sub-millisecond inference from 5-fold cross-validated **Ridge Regression** (`R² = 0.8988`, `RMSE = 4.1168`) and **L2 Logistic Risk Classifier** (`Accuracy = 97.13%`, `F1 = 0.8429`), complete with per-feature point attributions.
4. **AI Admission Assistant**: Evaluates eligibility, admission probability, scholarship waiver tiers, and document readiness checklists across 6 academic/fellowship tracks, paired with a grounded Q&A advisor.
5. **AI Resume & ATS Analyzer**: Audits resumes across 6 target roles for ATS keyword coverage, strong action verbs, and quantified impact metrics, returning concrete bullet rewrites.
6. **Career Recommendation Engine**: Multi-factor fit scoring combining technical skill overlap (42%), GPA readiness (24%), stream alignment (20%), and lab/mock engagement (14%).
7. **Personalized Learning Path Generator**: Adaptive 4-week study and skill-bridge sprint persisted in SQLite with interactive task completion tracking.
8. **AI Interview Preparation Lab**: Timed 3-minute mock technical and STAR behavioral drills evaluated across Clarity, Technical Depth, and Structure rubrics.

---

## Architecture & Tech Stack

- **Frontend**: Next.js 16.5 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend & Persistence**: Next.js Route Handlers + Node.js built-in `node:sqlite` (`DatabaseSync` in WAL mode)
- **ML Pipeline**: Python 3.12 + NumPy (`ml/generate_dataset.py`, `ml/train_models.py`) exporting standardized weights & CV metrics to `ml/artifacts/`
- **Generative AI (Optional Free Tier)**: `@google/genai` (`gemini-4-hydrogen` via Interactions API) with automatic deterministic fallback when no API key is configured

---

## Quick Start (Zero Cost, Zero External Setup)

### 1. Prerequisites
- **Node.js** `>= 22.x` (tested on Node v26.13.0)
- **Python** `>= 3.10` with `numpy` (only needed if you want to retrain ML weights or rebuild docs)

### 2. Install & Run
```bash
npm install
cp .env.example .env.local   # Optional: add free Google AI Studio GEMINI_API_KEY
npm run dev
```
Open **http://localhost:3000** in your browser. On first request, PathForge automatically initializes `data/pathforge.db` and seeds 8 realistic student profiles and study tasks.

### 3. Production Build & Verification
```bash
npm run build
npm run start
```
To run the automated end-to-end API verification suite against a running server:
```bash
node tests/verify_engines.mjs http://127.0.0.1:3000
```

### 4. Re-train ML Models & Dataset (Optional)
```bash
npm run ml:train
```
This regenerates the 1,500-row dataset (`ml/student_career_dataset.csv`), runs 5-fold cross-validation, and updates `ml/artifacts/model_weights.json` and `ml/artifacts/evaluation_metrics.json`.

---

## Project Deliverables Included

- **Source Code**: `src/`, `ml/`, `tests/`, `package.json`, `requirements.txt`, `.env.example`
- **12-Section Documentation (< 10 MB)**:
  - `docs/PathForge_SVC_Buildathon_2026_Documentation.docx`
  - `docs/PathForge_SVC_Buildathon_2026_Documentation.pdf`
- **8 Application Screenshots (< 5 MB each)**:
  - `screenshots/01_overview_dashboard.png` through `screenshots/08_interview_prep_assistant.png`
