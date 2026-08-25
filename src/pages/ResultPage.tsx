import type { CompleteResponse, StartResponseTeam } from "../api";
import { RUBRIC_CRITERIA } from "../data/teams";

interface Props {
  result: CompleteResponse;
  team: StartResponseTeam;
  onRetrySame: () => void;
  onRetryDifferent: () => void;
}

export function ResultPage({ result, team, onRetrySame, onRetryDifferent }: Props) {
  const style = {
    "--tc-primary": team.theme.primary,
    "--tc-secondary": team.theme.secondary,
    "--tc-soft": team.theme.bgSoft,
    "--tc-text": team.theme.text,
  } as React.CSSProperties;

  return (
    <div className="container" style={style}>
      <h1 className="page-title">{team.name} 섭외 협상 결과</h1>
      <p className="page-subtitle">계약 내용의 유불리가 아니라, 협상 과정을 기준으로 채점했습니다.</p>

      <div className="quote-box">
        <strong>{team.managerTitle}:</strong> {result.managerVerdict}
      </div>

      <h3 style={{ marginBottom: 6 }}>최종 합의 내용</h3>
      <p style={{ color: "var(--muted)", lineHeight: 1.6 }}>{result.agreementSummary}</p>
      <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
        사용 포인트: {result.totalCost} / {team.totalBudget}
      </p>

      <div style={{ margin: "22px 0 8px" }}>
        <span className="score-total">{result.score}</span>
        <span style={{ color: "var(--muted)", fontSize: 15 }}> / {result.maxScore}점</span>
      </div>

      <div className="score-grid">
        {RUBRIC_CRITERIA.map((c) => {
          const v = result.scoreBreakdown[c.id] ?? 0;
          return (
            <div className="score-row" key={c.id}>
              <span style={{ flex: "0 0 42%" }}>{c.label}</span>
              <span className="score-row__bar">
                <span className="score-row__fill" style={{ width: `${(v / 5) * 100}%` }} />
              </span>
              <span>{v}/5</span>
            </div>
          );
        })}
      </div>

      <div className="quote-box">{result.feedback}</div>

      <div className="two-col" style={{ marginTop: 20 }}>
        <button className="primary-btn" onClick={onRetrySame}>
          같은 가수 다시 섭외하기
        </button>
        <button className="secondary-btn" onClick={onRetryDifferent}>
          다른 가수 섭외하기
        </button>
      </div>
    </div>
  );
}
