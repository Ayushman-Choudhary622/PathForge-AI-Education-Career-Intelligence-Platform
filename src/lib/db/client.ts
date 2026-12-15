import fs from "node:fs";
import os from "node:os";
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

export interface DbStatementLike {
  get(...args: unknown[]): unknown;
  all(...args: unknown[]): unknown[];
  run(...args: unknown[]): { lastInsertRowid: number | bigint; changes: number | bigint };
}

export interface DbClientLike {
  exec(sql: string): void;
  prepare(sql: string): DbStatementLike;
}

let dbInstance: DbClientLike | null = null;

function resolveDbPath(): string {
  const configured = process.env.PATHFORGE_DB_PATH?.trim();
  if (configured) return configured;
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join(os.tmpdir(), "pathforge.db");
  }
  return path.join(process.cwd(), "data", "pathforge.db");
}

function initSchema(db: DbClientLike): void {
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

function seedIfEmpty(db: DbClientLike): void {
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

/**
 * Lightweight in-memory fallback if a serverless runtime lacks unflagged node:sqlite.
 */
function createMemoryFallbackDb(): DbClientLike {
  const students: Record<string, unknown>[] = [];
  const tasks: Record<string, unknown>[] = [];
  const interviews: Record<string, unknown>[] = [];
  const resumes: Record<string, unknown>[] = [];
  let seq = { students: 0, tasks: 0, interviews: 0, resumes: 0 };

  const db: DbClientLike = {
    exec() {},
    prepare(rawSql: string): DbStatementLike {
      const sql = rawSql.replace(/\s+/g, " ").trim();
      return {
        get(...args: unknown[]) {
          if (sql.includes("SELECT COUNT(*) AS studentCount FROM students")) {
            return { studentCount: students.length };
          }
          if (sql.includes("SELECT COUNT(*) AS count FROM students")) {
            return { count: students.length };
          }
          if (sql.includes("SELECT COUNT(*) AS c FROM students")) {
            return { c: students.length };
          }
          if (sql.includes("SELECT COUNT(*) AS c FROM resume_analyses WHERE student_id = ?")) {
            const sid = Number(args[0]);
            return { c: resumes.filter((r) => Number(r.student_id) === sid).length };
          }
          if (sql.includes("SELECT * FROM students WHERE id = ?")) {
            const id = Number(args[0]);
            return students.find((s) => Number(s.id) === id);
          }
          return undefined;
        },
        all(...args: unknown[]) {
          if (sql.includes("FROM students ORDER BY id ASC")) {
            return [...students];
          }
          if (sql.includes("FROM learning_tasks WHERE student_id = ?")) {
            const sid = Number(args[0]);
            return tasks
              .filter((t) => Number(t.student_id) === sid)
              .sort((a, b) => Number(a.week_number) - Number(b.week_number) || Number(a.id) - Number(b.id));
          }
          if (sql.includes("FROM interview_sessions ORDER BY id DESC")) {
            return [...interviews].reverse().slice(0, 10);
          }
          return [];
        },
        run(...args: unknown[]) {
          const now = new Date().toISOString();
          if (sql.startsWith("INSERT INTO students")) {
            const id = ++seq.students;
            students.push({
              id,
              code: args[0],
              full_name: args[1],
              email: args[2],
              stream: args[3],
              semester: args[4],
              target_goal: args[5],
              attendance_pct: args[6],
              weekly_study_hours: args[7],
              assignment_completion_pct: args[8],
              prev_semester_gpa: args[9],
              mock_test_avg: args[10],
              practice_problems_weekly: args[11],
              lab_engagement_score: args[12],
              sleep_hours_avg: args[13],
              extracurricular_hours: args[14],
              backlogs_count: args[15],
              skills_json: args[16],
              interests_json: args[17],
              created_at: now,
            });
            return { lastInsertRowid: id, changes: 1 };
          }
          if (sql.startsWith("UPDATE students SET")) {
            const id = Number(args[10]);
            const row = students.find((s) => Number(s.id) === id);
            if (row) {
              row.attendance_pct = args[0];
              row.weekly_study_hours = args[1];
              row.assignment_completion_pct = args[2];
              row.prev_semester_gpa = args[3];
              row.mock_test_avg = args[4];
              row.practice_problems_weekly = args[5];
              row.lab_engagement_score = args[6];
              row.sleep_hours_avg = args[7];
              row.extracurricular_hours = args[8];
              row.backlogs_count = args[9];
              return { lastInsertRowid: id, changes: 1 };
            }
            return { lastInsertRowid: 0, changes: 0 };
          }
          if (sql.startsWith("DELETE FROM students WHERE id = ?")) {
            const id = Number(args[0]);
            const idx = students.findIndex((s) => Number(s.id) === id);
            if (idx >= 0) students.splice(idx, 1);
            return { lastInsertRowid: 0, changes: idx >= 0 ? 1 : 0 };
          }
          if (sql.startsWith("DELETE FROM learning_tasks WHERE student_id = ?")) {
            const sid = Number(args[0]);
            for (let i = tasks.length - 1; i >= 0; i--) {
              if (Number(tasks[i].student_id) === sid) tasks.splice(i, 1);
            }
            return { lastInsertRowid: 0, changes: 1 };
          }
          if (sql.startsWith("INSERT INTO learning_tasks")) {
            const id = ++seq.tasks;
            tasks.push({
              id,
              student_id: args[0],
              week_number: args[1],
              title: args[2],
              subject: args[3],
              focus_type: args[4],
              estimated_mins: args[5],
              status: args[6] ?? "pending",
              created_at: now,
            });
            return { lastInsertRowid: id, changes: 1 };
          }
          if (sql.startsWith("UPDATE learning_tasks SET status = ? WHERE id = ?")) {
            const task = tasks.find((t) => Number(t.id) === Number(args[1]));
            if (task) task.status = args[0];
            return { lastInsertRowid: Number(args[1]), changes: task ? 1 : 0 };
          }
          if (sql.startsWith("INSERT INTO interview_sessions")) {
            const id = ++seq.interviews;
            interviews.push({
              id,
              student_id: args[0],
              target_role: args[1],
              question: args[2],
              answer: args[3],
              clarity_score: args[4],
              technical_score: args[5],
              structure_score: args[6],
              overall_score: args[7],
              feedback: args[8],
              created_at: now,
            });
            return { lastInsertRowid: id, changes: 1 };
          }
          if (sql.startsWith("INSERT INTO resume_analyses")) {
            const id = ++seq.resumes;
            resumes.push({
              id,
              student_id: args[0],
              target_role: args[1],
              overall_score: args[2],
              ats_score: args[3],
              impact_score: args[4],
              missing_skills_json: args[5],
              summary: args[6],
              created_at: now,
            });
            return { lastInsertRowid: id, changes: 1 };
          }
          return { lastInsertRowid: 0, changes: 0 };
        },
      };
    },
  };

  seedIfEmpty(db);
  return db;
}

export function getDb(): DbClientLike {
  if (dbInstance) return dbInstance;

  try {
    const dbPath = resolveDbPath();
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    const db = new DatabaseSync(dbPath) as unknown as DbClientLike;
    initSchema(db);
    seedIfEmpty(db);
    dbInstance = db;
    return db;
  } catch {
    dbInstance = createMemoryFallbackDb();
    return dbInstance;
  }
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
