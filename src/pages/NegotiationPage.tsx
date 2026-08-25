import { useEffect, useRef, useState } from "react";
import type { StartResponseTeam, CompleteResponse } from "../api";
import { sendChat, completeSession } from "../api";
import { NEGOTIATION_MAX_TURNS } from "../data/teams";

interface Msg {
  role: "user" | "assistant" | "twist";
  content: string;
}

interface Props {
  attemptId: string;
  team: StartResponseTeam;
  onComplete: (result: CompleteResponse, team: StartResponseTeam) => void;
}

export function NegotiationPage({ attemptId, team, onComplete }: Props) {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content: `안녕하세요, 저는 ${team.managerTitle}입니다. ${team.tagline} 축제 섭외 관련해서 이야기 나눠볼까요? 궁금하신 점부터 편하게 물어보세요.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [turnsUsed, setTurnsUsed] = useState(0);
  const limitReached = turnsUsed >= NEGOTIATION_MAX_TURNS;

  const [selectedItemIds, setSelectedItemIds] = useState<string[]>(["base_fee"]);
  const [finalizing, setFinalizing] = useState(false);
  const [finalizeError, setFinalizeError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const style = {
    "--tc-primary": team.theme.primary,
    "--tc-secondary": team.theme.secondary,
    "--tc-soft": team.theme.bgSoft,
    "--tc-text": team.theme.text,
  } as React.CSSProperties;

  const totalCost = team.budgetItems
    .filter((b) => selectedItemIds.includes(b.id))
    .reduce((s, b) => s + b.cost, 0);
  const overBudget = totalCost > team.totalBudget;

  function toggleItem(id: string) {
    if (id === "base_fee") return;
    setSelectedItemIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function handleSend() {
    const text = input.trim();
    if (!text || sending || limitReached) return;
    setInput("");
    setChatError(null);
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setSending(true);
    try {
      const res = await sendChat(attemptId, text);
      setTurnsUsed(res.turnsUsed);
      if (res.twistTriggered && res.twist) {
        setMessages((prev) => [
          ...prev,
          { role: "twist", content: `돌발 상황: ${res.twist!.description}` },
          { role: "assistant", content: res.reply },
        ]);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: res.reply }]);
      }
    } catch (e) {
      setChatError((e as Error).message);
    } finally {
      setSending(false);
    }
  }

  async function handleFinalize() {
    setFinalizing(true);
    setFinalizeError(null);
    try {
      const res = await completeSession(attemptId, selectedItemIds);
      onComplete(res, team);
    } catch (e) {
      setFinalizeError((e as Error).message);
    } finally {
      setFinalizing(false);
    }
  }

  return (
    <div className="container" style={style}>
      <div className="neg-header">
        <div className="neg-header__role">{team.managerTitle}</div>
        <div className="neg-header__name">{team.name} 섭외 협상</div>
        <div className="neg-header__items">
          {team.negotiationItems.map((item) => (
            <span className="chip" key={item}>
              {item}
            </span>
          ))}
          <span className="chip">대화 {turnsUsed}/{NEGOTIATION_MAX_TURNS}회 사용</span>
        </div>
      </div>

      <div className="neg-layout">
        <div className="chat-panel">
          <div className="chat-scroll" ref={scrollRef}>
            {messages.map((m, i) => (
              <div key={i} className={`bubble bubble--${m.role}`}>
                {m.content}
              </div>
            ))}
            {sending && <div className="loading-dot">매니저가 입력 중...</div>}
          </div>
          <div className="chat-input-row">
            <input
              placeholder={limitReached ? "대화 횟수를 모두 사용했습니다. 최종 제안을 제출해주세요." : "메시지를 입력하세요"}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSend();
              }}
              disabled={sending || limitReached}
            />
            <button onClick={handleSend} disabled={sending || limitReached || !input.trim()}>
              전송
            </button>
          </div>
          {chatError && <div className="error-box" style={{ margin: 12 }}>{chatError}</div>}
          {limitReached && (
            <div className="error-box" style={{ margin: 12, background: "var(--tc-soft, var(--bg-soft))", color: "var(--tc-text, var(--text))" }}>
              대화 가능 횟수를 모두 사용했습니다. 지금까지의 대화를 바탕으로 오른쪽에서 최종 제안을 정리해 제출해주세요.
            </div>
          )}
        </div>

        <div className="budget-panel">
          <h3>축제 예산 협상표</h3>
          <div className="budget-total">
            사용 포인트: <strong>{totalCost}</strong> / {team.totalBudget}
            {overBudget && <div style={{ color: "#b3261e", marginTop: 4 }}>예산을 초과했습니다.</div>}
          </div>
          {team.budgetItems.map((item) => (
            <label
              className={`budget-item${item.id === "base_fee" ? " budget-item--required" : ""}`}
              key={item.id}
            >
              <input
                type="checkbox"
                checked={selectedItemIds.includes(item.id)}
                disabled={item.id === "base_fee"}
                onChange={() => toggleItem(item.id)}
              />
              <span className="budget-item__label">
                {item.label}
                {item.note && <div className="budget-item__note">{item.note}</div>}
              </span>
              <span className="budget-item__cost">{item.cost > 0 ? `${item.cost}P` : item.cost === 0 ? "0P" : `${item.cost}P`}</span>
            </label>
          ))}

          {!confirmOpen ? (
            <button className="finalize-btn" onClick={() => setConfirmOpen(true)}>
              협상 종료하고 최종 제안 제출하기
            </button>
          ) : (
            <div style={{ marginTop: 14 }}>
              <p style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 10 }}>
                선택한 조건으로 최종 제안을 제출하면 되돌릴 수 없습니다. 계속할까요?
              </p>
              {finalizeError && <div className="error-box">{finalizeError}</div>}
              <button className="finalize-btn" disabled={overBudget || finalizing} onClick={handleFinalize}>
                {finalizing ? "제출 중..." : "최종 제출하기"}
              </button>
              <button
                className="secondary-btn"
                style={{ marginTop: 8 }}
                disabled={finalizing}
                onClick={() => setConfirmOpen(false)}
              >
                취소
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
