import type { BudgetItem, TeamTheme } from "./data/teams";

export interface StartResponseTeam {
  id: string;
  name: string;
  tagline: string;
  description: string;
  managerTitle: string;
  theme: TeamTheme;
  negotiationItems: string[];
  budgetItems: BudgetItem[];
  totalBudget: number;
}

export interface StartResponse {
  attemptId: string;
  attemptNumber: number;
  team: StartResponseTeam;
}

export interface ChatResponse {
  reply: string;
  twistTriggered: boolean;
  twist: { description: string; newOptions: string[] } | null;
  limitReached: boolean;
  turnsUsed: number;
  maxTurns: number;
}

export interface CompleteResponse {
  agreementSummary: string;
  totalCost: number;
  score: number;
  maxScore: number;
  scoreBreakdown: Record<string, number>;
  feedback: string;
  managerVerdict: string;
}

export interface AdminAttemptCell {
  teamName: string;
  score: number | null;
  status: string;
}

export interface AdminStudentRow {
  classNo: string;
  studentName: string;
  attempt1?: AdminAttemptCell;
  attempt2?: AdminAttemptCell;
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error((data as { error?: string }).error ?? "요청 처리 중 오류가 발생했습니다.");
  }
  return data as T;
}

export function startSession(params: {
  classNo: string;
  studentName: string;
  teamId: string;
  classCode: string;
}): Promise<StartResponse> {
  return postJson("/api/session/start", params);
}

export function sendChat(attemptId: string, message: string): Promise<ChatResponse> {
  return postJson("/api/chat", { attemptId, message });
}

export function completeSession(
  attemptId: string,
  selectedItemIds: string[]
): Promise<CompleteResponse> {
  return postJson("/api/session/complete", { attemptId, selectedItemIds });
}

export async function fetchAdminStudents(code: string): Promise<AdminStudentRow[]> {
  const res = await fetch(`/api/admin/students?code=${encodeURIComponent(code)}`);
  const data = await res.json();
  if (!res.ok) {
    throw new Error((data as { error?: string }).error ?? "조회 중 오류가 발생했습니다.");
  }
  return (data as { students: AdminStudentRow[] }).students;
}
