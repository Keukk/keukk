import type { Env } from "../../_lib/env";
import { getTeamById, TOTAL_BUDGET } from "../../../src/data/teams";
import { insertAttempt, nextAttemptNumber } from "../../_lib/db";

interface StartBody {
  classNo?: string;
  studentName?: string;
  teamId?: string;
  classCode?: string;
}

export const onRequestPost: PagesFunction<Env> = async (ctx) => {
  const body = (await ctx.request.json().catch(() => null)) as StartBody | null;
  if (!body) {
    return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }

  const classNo = (body.classNo ?? "").trim();
  const studentName = (body.studentName ?? "").trim();
  const teamId = (body.teamId ?? "").trim();
  const classCode = (body.classCode ?? "").trim();

  if (!classNo || !studentName || !teamId || !classCode) {
    return Response.json({ error: "학반번호, 이름, 아티스트, 참여 코드를 모두 입력하세요." }, { status: 400 });
  }

  if (classCode !== ctx.env.CLASS_CODE) {
    return Response.json({ error: "수업 참여 코드가 올바르지 않습니다." }, { status: 403 });
  }

  const team = getTeamById(teamId);
  if (!team) {
    return Response.json({ error: "존재하지 않는 아티스트입니다." }, { status: 400 });
  }

  const attemptNumber = await nextAttemptNumber(ctx.env.DB, classNo, studentName);
  const id = crypto.randomUUID();

  await insertAttempt(ctx.env.DB, {
    id,
    classNo,
    studentName,
    teamId,
    attemptNumber,
    budgetRemaining: TOTAL_BUDGET,
  });

  return Response.json({
    attemptId: id,
    attemptNumber,
    team: {
      id: team.id,
      name: team.name,
      tagline: team.tagline,
      description: team.description,
      managerTitle: team.managerTitle,
      theme: team.theme,
      negotiationItems: team.negotiationItems,
      budgetItems: team.budgetItems,
      totalBudget: TOTAL_BUDGET,
    },
  });
};
