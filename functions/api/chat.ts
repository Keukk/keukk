import type { Env } from "../_lib/env";
import { getTeamById } from "../../src/data/teams";
import { getAttempt, updateTranscript, type ChatTurn } from "../_lib/db";
import { buildChatSystemPrompt, NEGOTIATION_TWIST_AT_TURN } from "../_lib/prompt";
import { callClaude } from "../_lib/claude";

interface ChatBody {
  attemptId?: string;
  message?: string;
}

export const onRequestPost: PagesFunction<Env> = async (ctx) => {
  const body = (await ctx.request.json().catch(() => null)) as ChatBody | null;
  const attemptId = body?.attemptId?.trim();
  const message = body?.message?.trim();

  if (!attemptId || !message) {
    return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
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

  const transcript: ChatTurn[] = JSON.parse(attempt.transcript);
  const userTurnCount = transcript.filter((t) => t.role === "user").length + 1;
  const alreadyTriggered = attempt.twist_triggered === 1;
  const triggerTwistNow = !alreadyTriggered && userTurnCount >= NEGOTIATION_TWIST_AT_TURN;

  transcript.push({ role: "user", content: message });

  const systemPrompt = buildChatSystemPrompt(team, triggerTwistNow);

  let reply: string;
  try {
    reply = await callClaude(ctx.env.ANTHROPIC_API_KEY, systemPrompt, transcript);
  } catch (err) {
    return Response.json({ error: `매니저와의 연결에 문제가 발생했습니다: ${(err as Error).message}` }, { status: 502 });
  }

  transcript.push({ role: "assistant", content: reply });

  await updateTranscript(ctx.env.DB, attemptId, transcript, alreadyTriggered || triggerTwistNow);

  return Response.json({
    reply,
    twistTriggered: triggerTwistNow,
    twist: triggerTwistNow ? team.twist : null,
  });
};
