-- 협상 시뮬레이터 D1 스키마

CREATE TABLE IF NOT EXISTS attempts (
  id TEXT PRIMARY KEY,
  class_no TEXT NOT NULL,
  student_name TEXT NOT NULL,
  team_id TEXT NOT NULL,
  attempt_number INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'in_progress', -- in_progress | completed
  budget_remaining INTEGER NOT NULL DEFAULT 300,
  twist_triggered INTEGER NOT NULL DEFAULT 0,
  transcript TEXT NOT NULL DEFAULT '[]',
  agreement_summary TEXT,
  score INTEGER,
  score_breakdown TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_attempts_student
  ON attempts (class_no, student_name);
