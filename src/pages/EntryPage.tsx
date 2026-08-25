import { useState } from "react";
import { TEAMS } from "../data/teams";
import { TeamCard } from "../components/TeamCard";
import { startSession } from "../api";
import type { StartResponse } from "../api";

interface Props {
  initial?: { classNo: string; studentName: string; classCode: string };
  onStarted: (
    res: StartResponse,
    student: { classNo: string; studentName: string; classCode: string }
  ) => void;
}

export function EntryPage({ initial, onStarted }: Props) {
  const [classNo, setClassNo] = useState(initial?.classNo ?? "");
  const [studentName, setStudentName] = useState(initial?.studentName ?? "");
  const [classCode, setClassCode] = useState(initial?.classCode ?? "");
  const [teamId, setTeamId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = classNo.trim() && studentName.trim() && classCode.trim() && teamId && !loading;

  async function handleSubmit() {
    if (!teamId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await startSession({
        classNo: classNo.trim(),
        studentName: studentName.trim(),
        classCode: classCode.trim(),
        teamId,
      });
      onStarted(res, { classNo: classNo.trim(), studentName: studentName.trim(), classCode: classCode.trim() });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <h1 className="page-title">학교 축제에 초대할 아티스트를 선택하세요</h1>
      <p className="page-subtitle">
        오늘 우리 학교 축제에 단 한 팀만 부를 수 있습니다. 학반번호와 이름을 입력한 후, 직접 섭외할
        아티스트를 선택하세요.
      </p>

      {error && <div className="error-box">{error}</div>}

      <div className="two-col">
        <div className="field-group">
          <label htmlFor="classNo">학반번호</label>
          <input
            id="classNo"
            placeholder="예: 2701"
            value={classNo}
            onChange={(e) => setClassNo(e.target.value)}
          />
        </div>
        <div className="field-group">
          <label htmlFor="studentName">이름</label>
          <input
            id="studentName"
            placeholder="예: 김학생"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
          />
        </div>
      </div>

      <div className="field-group">
        <label htmlFor="classCode">수업 참여 코드</label>
        <input
          id="classCode"
          placeholder="선생님께 안내받은 코드를 입력하세요"
          value={classCode}
          onChange={(e) => setClassCode(e.target.value)}
        />
      </div>

      <div className="team-grid">
        {TEAMS.map((team) => (
          <TeamCard key={team.id} team={team} selected={teamId === team.id} onSelect={setTeamId} />
        ))}
      </div>

      <button className="primary-btn" disabled={!canSubmit} onClick={handleSubmit}>
        {loading ? "섭외 준비 중..." : "섭외 작전 시작하기"}
      </button>
    </div>
  );
}
