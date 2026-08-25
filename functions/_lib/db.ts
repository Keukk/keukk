export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface AttemptRow {
  id: string;
  class_no: string;
  student_name: string;
  team_id: string;
  attempt_number: number;
  status: "in_progress" | "completed";
  budget_remaining: number;
  twist_triggered: number;
  transcript: string;
  agreement_summary: string | null;
  score: number | null;
  score_breakdown: string | null;
  created_at: string;
  updated_at: string;
}

export async function getAttempt(db: D1Database, id: string): Promise<AttemptRow | null> {
  const row = await db.prepare("SELECT * FROM attempts WHERE id = ?").bind(id).first<AttemptRow>();
  return row ?? null;
}

export async function nextAttemptNumber(
  db: D1Database,
  classNo: string,
  studentName: string
): Promise<number> {
  const row = await db
    .prepare(
      "SELECT COALESCE(MAX(attempt_number), 0) as maxN FROM attempts WHERE class_no = ? AND student_name = ?"
    )
    .bind(classNo, studentName)
    .first<{ maxN: number }>();
  return (row?.maxN ?? 0) + 1;
}

export async function insertAttempt(
  db: D1Database,
  params: {
    id: string;
    classNo: string;
    studentName: string;
    teamId: string;
    attemptNumber: number;
    budgetRemaining: number;
  }
): Promise<void> {
  const now = new Date().toISOString();
  await db
    .prepare(
      `INSERT INTO attempts
        (id, class_no, student_name, team_id, attempt_number, status, budget_remaining, twist_triggered, transcript, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'in_progress', ?, 0, '[]', ?, ?)`
    )
    .bind(
      params.id,
      params.classNo,
      params.studentName,
      params.teamId,
      params.attemptNumber,
      params.budgetRemaining,
      now,
      now
    )
    .run();
}

export async function updateTranscript(
  db: D1Database,
  id: string,
  transcript: ChatTurn[],
  twistTriggered: boolean
): Promise<void> {
  await db
    .prepare("UPDATE attempts SET transcript = ?, twist_triggered = ?, updated_at = ? WHERE id = ?")
    .bind(JSON.stringify(transcript), twistTriggered ? 1 : 0, new Date().toISOString(), id)
    .run();
}

export async function completeAttempt(
  db: D1Database,
  id: string,
  params: {
    agreementSummary: string;
    score: number;
    scoreBreakdown: Record<string, number>;
  }
): Promise<void> {
  await db
    .prepare(
      `UPDATE attempts
       SET status = 'completed', agreement_summary = ?, score = ?, score_breakdown = ?, updated_at = ?
       WHERE id = ?`
    )
    .bind(
      params.agreementSummary,
      params.score,
      JSON.stringify(params.scoreBreakdown),
      new Date().toISOString(),
      id
    )
    .run();
}

export interface StudentSummaryRow {
  class_no: string;
  student_name: string;
  attempt_number: number;
  team_id: string;
  status: string;
  score: number | null;
}

export async function listAttemptsForAdmin(db: D1Database): Promise<StudentSummaryRow[]> {
  const { results } = await db
    .prepare(
      `SELECT class_no, student_name, attempt_number, team_id, status, score
       FROM attempts
       ORDER BY class_no ASC, student_name ASC, attempt_number ASC`
    )
    .all<StudentSummaryRow>();
  return results ?? [];
}
