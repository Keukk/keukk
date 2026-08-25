import type { Env } from "../../_lib/env";
import { listAttemptsForAdmin } from "../../_lib/db";
import { getTeamById } from "../../../src/data/teams";

interface AdminRow {
  classNo: string;
  studentName: string;
  attempt1?: { teamName: string; score: number | null; status: string };
  attempt2?: { teamName: string; score: number | null; status: string };
  [key: string]: unknown;
}

export const onRequestGet: PagesFunction<Env> = async (ctx) => {
  const url = new URL(ctx.request.url);
  const code = url.searchParams.get("code")?.trim();

  if (!code || code !== ctx.env.ADMIN_CODE) {
    return Response.json({ error: "관리자 코드가 올바르지 않습니다." }, { status: 403 });
  }

  const rows = await listAttemptsForAdmin(ctx.env.DB);

  const grouped = new Map<string, AdminRow>();
  for (const row of rows) {
    const key = `${row.class_no}__${row.student_name}`;
    if (!grouped.has(key)) {
      grouped.set(key, { classNo: row.class_no, studentName: row.student_name });
    }
    const entry = grouped.get(key)!;
    const teamName = getTeamById(row.team_id)?.name ?? row.team_id;
    const attemptData = { teamName, score: row.score, status: row.status };
    if (row.attempt_number === 1) entry.attempt1 = attemptData;
    else if (row.attempt_number === 2) entry.attempt2 = attemptData;
    else entry[`attempt${row.attempt_number}`] = attemptData;
  }

  return Response.json({ students: Array.from(grouped.values()) });
};
