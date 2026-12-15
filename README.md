# PathForge — Student Marks Predictor, GitHub Checker & Career Planner

> **Live App:** https://path-forge-ai-education-career-inte.vercel.app/  
> Built for **SVC Buildathon 2026 (Problem Statement 01: AI-Powered Education & Career Intelligence Platform)** by Ayushman Choudhary.

![PathForge Visual Overview](docs/pathforge_hero_visual.jpg)

## Why I Built This
Students usually have to jump between 5 different apps just to figure out what to study, whether they are at risk of failing, if their resume is actually good, or which career suits their marks. Most hackathon projects just wrap a single ChatGPT prompt around a form — I wanted to build something that **actually does real math on student data, checks real GitHub code, and works completely free (₹0 / $0)** even without a paid cloud database or paid API key.

---

## Understand the Whole Project in 5 Seconds

![How PathForge Works](docs/flowchart_user_journey.png)

![How the AI Stays Accurate](docs/flowchart_ai_decision.png)

```mermaid
flowchart LR
  A["Student Record (SQLite)"] --> B["Marks & Risk ML Model<br/>Ridge R2=0.8988 | Acc=97.1%"]
  B --> C1["12-Month Goal Simulator"]
  B --> C2["GitHub Code Checker"]
  B --> C3["College Cutoffs & Resume"]
  B --> C4["Voice Interview Practice"]
  C1 & C2 & C3 & C4 --> D["4-Week Study Plan"]
  D -. "Completed tasks update readiness" .-> A
```

---

## What Makes PathForge Unique
1. **12-Month Goal Simulator & Smart Advisor** (`/api/trajectory`, `/api/copilot`):
   Shows a side-by-side graph comparing *"where you'll be in 12 months if you keep your current pace"* vs. *"if you clear backlogs and add extra study hours"*, compares Career vs. Higher Studies vs. Internship odds, and drafts SOP intros or recruiter messages backed by real numbers from 4 tools.
2. **Live GitHub Code Checker** (`/api/github-audit`):
   Anyone can write "Python, ML, Docker" on a resume. PathForge calls GitHub's public API for any username, checks their real repositories and languages, spots which claimed skills lack code proof, and suggests a concrete project to build next.
3. **Voice & Speed Interview Practice** (`/api/interview`):
   Supports browser mic voice dictation (`SpeechRecognition`), calculates speaking pace (`WPM`), catches filler words (`um`, `like`, `basically`), scores Clarity/Technical/STAR structure, and asks a follow-up question based on what you missed.
4. **Real ML Models Trained in Python** (`ml/train_models.py`):
   Uses a 1,500-row dataset and 5-fold cross-validation in NumPy to train a **Ridge Regression** score predictor (`R² = 0.8988`, `RMSE = 4.1168`) and a **Logistic Risk Classifier** (`97.13% accuracy`). The UI sliders explain *exactly* how many points each habit adds or removes.

---

## All Features Inside the App
- **Dashboard**: Total students, average predicted marks, stream breakdown, and at-risk watchlist.
- **Students List**: Add/edit/delete students, filter by stream, and export a CSV report.
- **Marks Predictor**: 10 interactive habit sliders + real-time score, risk %, and per-feature point drivers.
- **College & Cutoffs**: Eligibility check, cutoff match %, scholarship waivers, and Q&A advisor.
- **Resume Checker**: ATS keyword audit across 6 roles, metric counter, and improved bullet suggestions.
- **Career Matches**: Ranks 7 career tracks by skill overlap, GPA, and lab engagement.
- **4-Week Study Plan**: Generates a weekly task checklist saved permanently in SQLite.

---

## Tech Stack (Zero-Cost Setup)
- **Frontend**: Next.js 16.5 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Database**: Node.js built-in SQLite (`node:sqlite` in WAL mode — zero external DB server needed)
- **ML Pipeline**: Python 3.12 + NumPy (`ml/generate_dataset.py`, `ml/train_models.py`)
- **AI Layer**: `@google/genai` (`gemini-4-hydrogen`) when `GEMINI_API_KEY` is provided, with built-in local fallback when offline

![System Architecture](docs/architecture_diagram.png)

---

## How to Run Locally

### 1. Requirements
- Node.js `>= 22.x` (tested on Node v26.13.0)
- Python `>= 3.10` with `numpy` (optional, only if re-training ML weights or rebuilding docs)

### 2. Install and Start
```bash
npm install
cp .env.example .env.local   # Optional: paste a free Gemini key from Google AI Studio
npm run dev
```
Open **http://localhost:3000**. On first run, `data/pathforge.db` is created and seeded automatically with 8 sample student profiles.

### 3. Production Build & Tests
```bash
npm run build
npm run start
node tests/verify_engines.mjs http://127.0.0.1:3000
```

### 4. Re-train ML Models (Optional)
```bash
npm run ml:train
```

### 5. Deploy Free on Vercel (Zero Credit Card)
1. Import this GitHub repository in Vercel (Hobby tier — free, no credit card).
2. Optionally add `GEMINI_API_KEY` from Google AI Studio (free tier, no credit card) under Project Environment Variables.
3. Click **Deploy** — PathForge automatically stores SQLite in `/tmp/pathforge.db` (with an automatic in-memory fallback) so all routes work on serverless.

---

## App Screenshots

| Student Dashboard | 12-Month Goal Simulator & Advisor |
|---|---|
| ![Dashboard](screenshots/01_overview_dashboard.png) | ![Simulator](screenshots/02_ai_digital_twin_copilot.png) |

| GitHub Code Checker | Marks & Risk Predictor |
|---|---|
| ![GitHub](screenshots/03_github_proof_of_work.png) | ![Predictor](screenshots/04_performance_predictor.png) |

| College & Cutoffs | Resume Checker |
|---|---|
| ![Admissions](screenshots/05_admission_assistant.png) | ![Resume](screenshots/06_resume_analyzer.png) |

| 4-Week Study Plan | Interview Practice |
|---|---|
| ![Study Plan](screenshots/07_learning_path_generator.png) | ![Interview](screenshots/08_interview_prep_assistant.png) |

---

## Included Submission Files
- **12-Section Documentation (< 10 MB)**: `docs/PathForge_SVC_Buildathon_2026_Documentation.pdf` & `.docx`
- **8 App Screenshots (< 5 MB each)**: `screenshots/01_overview_dashboard.png` .. `08_interview_prep_assistant.png`
