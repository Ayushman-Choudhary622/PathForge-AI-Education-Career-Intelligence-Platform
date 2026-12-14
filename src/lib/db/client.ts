import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { INITIAL_STUDENTS } from "./seed";

export interface StudentRecord {
  id: number;
  code: string;
  full_name: string;
  email: string;
  stream: string;
  semester: number;
  target_goal: string;
  attendance_pct: number;
  weekly_study_hours: number;
  assignment_completion_pct: number;
  prev_semester_gpa: number;
  mock_test_avg: number;
  practice_problems_weekly: number;
  lab_engagement_score: number;
  sleep_hours_avg: number;
  extracurricular_hours: number;
  backlogs_count: number;
  skills: string[];
  interests: string[];
  created_at: string;
}

export interface LearningTaskRecord {
  id: number;
  student_id: number;
  week_number: number;
  title: string;
  subject: string;
  focus_type: string;
  estimated_mins: number;
  status: "pending" | "completed";
  created_at: string;
}

let dbInstance: DatabaseSync | null = null;

function resolveDbPath(): string {
  const configured = process.env.PATHFORGE_DB_PATH?.trim();
  if (configured) return configured;
  return path.join(process.cwd(), "data", "pathforge.db");
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      stream TEXT NOT NULL,
      semester INTEGER NOT NULL,
      target_goal TEXT NOT NULL,
      attendance_pct REAL NOT NULL,
      weekly_study_hours REAL NOT NULL,
      assignment_completion_pct REAL NOT NULL,
      prev_semester_gpa REAL NOT NULL,
      mock_test_avg REAL NOT NULL,
      practice_problems_weekly INTEGER NOT NULL,
      lab_engagement_score REAL NOT NULL,
      sleep_hours_avg REAL NOT NULL,
      extracurricular_hours REAL NOT NULL,
      backlogs_count INTEGER NOT NULL DEFAULT 0,
      skills_json TEXT NOT NULL DEFAULT '[]',
      interests_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS learning_tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      week_number INTEGER NOT NULL,
      title TEXT NOT NULL,
      subject TEXT NOT NULL,
      focus_type TEXT NOT NULL,
      estimated_mins INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS interview_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER,
      target_role TEXT NOT NULL,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      clarity_score INTEGER NOT NULL,
      technical_score INTEGER NOT NULL,
      structure_score INTEGER NOT NULL,
      overall_score INTEGER NOT NULL,
      feedback TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS resume_analyses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER,
      target_role TEXT NOT NULL,
      overall_score INTEGER NOT NULL,
      ats_score INTEGER NOT NULL,
      impact_score INTEGER NOT NULL,
      missing_skills_json TEXT NOT NULL,
      summary TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function seedIfEmpty(db: DatabaseSync): void {
  const row = db.prepare("SELECT COUNT(*) AS count FROM students").get() as { count: number };
  if (row.count > 0) return;

  const insertStudent = db.prepare(`
    INSERT INTO students (
      code, full_name, email, stream, semester, target_goal,
      attendance_pct, weekly_study_hours, assignment_completion_pct,
      prev_semester_gpa, mock_test_avg, practice_problems_weekly,
      lab_engagement_score, sleep_hours_avg, extracurricular_hours,
      backlogs_count, skills_json, interests_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertTask = db.prepare(`
    INSERT INTO learning_tasks (student_id, week_number, title, subject, focus_type, estimated_mins, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  for (const s of INITIAL_STUDENTS) {
    const res = insertStudent.run(
      s.code,
      s.full_name,
      s.email,
      s.stream,
      s.semester,
      s.target_goal,
      s.attendance_pct,
      s.weekly_study_hours,
      s.assignment_completion_pct,
      s.prev_semester_gpa,
      s.mock_test_avg,
      s.practice_problems_weekly,
      s.lab_engagement_score,
      s.sleep_hours_avg,
      s.extracurricular_hours,
      s.backlogs_count,
      JSON.stringify(s.skills),
      JSON.stringify(s.interests)
    );

    const studentId = Number(res.lastInsertRowid);
    if (studentId === 1) {
      insertTask.run(studentId, 1, "Review Linear Algebra & Matrix Calculus for ML", "Applied Math", "Concept Mastery", 75, "completed");
      insertTask.run(studentId, 1, "Implement Ridge & Logistic Regression from scratch", "Machine Learning", "Hands-on Lab", 90, "completed");
      insertTask.run(studentId, 2, "Solve 15 Graph & Dynamic Programming problems", "Algorithms", "Timed Practice", 120, "pending");
      insertTask.run(studentId, 2, "Draft Statement of Purpose & Research Summary", "Admissions", "Portfolio", 60, "pending");
    } else if (studentId === 3) {
      insertTask.run(studentId, 1, "Clear Unit 1-3 Discrete Mathematics Backlog Notes", "Backlog Recovery", "Foundation", 90, "pending");
      insertTask.run(studentId, 1, "Complete 2 timed JavaScript DOM & Async labs", "Web Engineering", "Hands-on Lab", 75, "pending");
      insertTask.run(studentId, 2, "Attend 100% of core lectures + weekly quiz check-in", "Habit Reset", "Accountability", 45, "pending");
    }
  }
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  const dbPath = resolveDbPath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  initSchema(db);
  seedIfEmpty(db);
  dbInstance = db;
  return db;
}

export function mapStudentRow(row: Record<string, unknown>): StudentRecord {
  return {
    id: Number(row.id),
    code: String(row.code),
    full_name: String(row.full_name),
    email: String(row.email),
    stream: String(row.stream),
    semester: Number(row.semester),
    target_goal: String(row.target_goal),
    attendance_pct: Number(row.attendance_pct),
    weekly_study_hours: Number(row.weekly_study_hours),
    assignment_completion_pct: Number(row.assignment_completion_pct),
    prev_semester_gpa: Number(row.prev_semester_gpa),
    mock_test_avg: Number(row.mock_test_avg),
    practice_problems_weekly: Number(row.practice_problems_weekly),
    lab_engagement_score: Number(row.lab_engagement_score),
    sleep_hours_avg: Number(row.sleep_hours_avg),
    extracurricular_hours: Number(row.extracurricular_hours),
    backlogs_count: Number(row.backlogs_count),
    skills: safeJsonArray(String(row.skills_json || "[]")),
    interests: safeJsonArray(String(row.interests_json || "[]")),
    created_at: String(row.created_at),
  };
}

function safeJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}
