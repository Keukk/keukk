import type { Env } from "../../_lib/env";
import { getTeamById, TOTAL_BUDGET } from "../../../src/data/teams";
import { getAttempt, completeAttempt, type ChatTurn } from "../../_lib/db";
import { buildEvalSystemPrompt, type EvalResult } from "../../_lib/prompt";
import { callClaude } from "../../_lib/claude";

interface CompleteBody {
  attemptId?: string;
  selectedItemIds?: string[];
}

function parseEvalJson(raw: string): Omit<EvalResult, "total"> | null {
  const cleaned = raw.trim().replace(/^```(json)?/i, "").replace(/```$/, "").trim();
  try {
    const parsed = JSON.parse(cleaned);
    if (!parsed.scores || typeof parsed.scores !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

export const onRequestPost: PagesFunction<Env> = async (ctx) => {
  const body = (await ctx.request.json().catch(() => null)) as CompleteBody | null;
  const attemptId = body?.attemptId?.trim();
  const selectedItemIds = body?.selectedItemIds ?? [];

  if (!attemptId || selectedItemIds.length === 0) {
    return Response.json({ error: "최종 제안 항목을 선택해주세요." }, { status: 400 });
  }

  const attempt = await getAttempt(ctx.env.DB, attemptId);
  if (!attempt) {
    return Response.json({ error: "협상 세션을 찾을 수 없습니다." }, { status: 404 });
  }
  if (attempt.status === "completed") {
    return Response.json({ error: "이미 종료된 협상입니다." }, { status: 400 });
  }

  const team = getTeamById(attempt.team_id);
  if (!team) {
    return Response.json({ error: "아티스트 정보를 찾을 수 없습니다." }, { status: 500 });
  }

  if (!selectedItemIds.includes("base_fee")) {
    return Response.json({ error: "출연료 항목은 반드시 포함되어야 합니다." }, { status: 400 });
  }

  const selectedItems = team.budgetItems.filter((b) => selectedItemIds.includes(b.id));
  const totalCost = selectedItems.reduce((sum, b) => sum + b.cost, 0);

  if (totalCost > TOTAL_BUDGET) {
    return Response.json(
      { error: `예산 초과입니다. 사용 포인트: ${totalCost} / ${TOTAL_BUDGET}` },
      { status: 400 }
    );
  }

  const agreementSummary = selectedItems.map((b) => b.label).join(", ");
  const transcript: ChatTurn[] = JSON.parse(attempt.transcript);
  const transcriptText = transcript
    .map((t) => `${t.role === "user" ? "학생" : team.managerTitle}: ${t.content}`)
    .join("\n");

  const evalSystem = buildEvalSystemPrompt(team);
  const evalUser = `[협상 대화 기록]\n${transcriptText}\n\n[학생의 최종 제안]\n${agreementSummary}\n(총 사용 포인트: ${totalCost} / ${TOTAL_BUDGET})`;

  let evalRaw: string;
  try {
    evalRaw = await callClaude(ctx.env.ANTHROPIC_API_KEY, evalSystem, [{ role: "user", content: evalUser }], 800);
  } catch (err) {
    return Response.json({ error: `채점 중 문제가 발생했습니다: ${(err as Error).message}` }, { status: 502 });
  }

  const parsed = parseEvalJson(evalRaw);
  if (!parsed) {
    return Response.json({ error: "채점 결과를 해석할 수 없습니다. 다시 시도해주세요." }, { status: 502 });
  }

  const scores = parsed.scores as Record<string, number>;
  const total = Object.values(scores).reduce((s, v) => s + (Number(v) || 0), 0);

  await completeAttempt(ctx.env.DB, attemptId, {
    agreementSummary,
    score: total,
    scoreBreakdown: scores,
  });

  return Response.json({
    agreementSummary,
    totalCost,
    score: total,
    maxScore: 30,
    scoreBreakdown: scores,
    feedback: parsed.feedback,
    managerVerdict: parsed.managerVerdict,
  });
};
