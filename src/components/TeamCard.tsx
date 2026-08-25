import type { TeamConfig } from "../data/teams";

interface Props {
  team: TeamConfig;
  selected: boolean;
  onSelect: (teamId: string) => void;
}

export function TeamCard({ team, selected, onSelect }: Props) {
  const style = {
    "--tc-primary": team.theme.primary,
    "--tc-secondary": team.theme.secondary,
    "--tc-soft": team.theme.bgSoft,
    "--tc-text": team.theme.text,
  } as React.CSSProperties;

  return (
    <button
      type="button"
      className={`team-card${selected ? " team-card--selected" : ""}`}
      style={style}
      onClick={() => onSelect(team.id)}
    >
      <span className="team-card__badge">{team.category}</span>
      <p className="team-card__name">{team.name}</p>
      <p className="team-card__tagline">{team.tagline}</p>
      <span className="team-card__pick">{selected ? "선택됨" : "이 팀 섭외하기"}</span>
    </button>
  );
}
