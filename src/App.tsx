import { useState } from "react";
import { EntryPage } from "./pages/EntryPage";
import { NegotiationPage } from "./pages/NegotiationPage";
import { ResultPage } from "./pages/ResultPage";
import { AdminPage } from "./pages/AdminPage";
import type { StartResponse, StartResponseTeam, CompleteResponse } from "./api";
import { startSession } from "./api";

interface StudentInfo {
  classNo: string;
  studentName: string;
  classCode: string;
}

type View =
  | { name: "entry"; prefill?: StudentInfo }
  | { name: "negotiation"; attemptId: string; team: StartResponseTeam; student: StudentInfo }
  | { name: "result"; result: CompleteResponse; team: StartResponseTeam; student: StudentInfo };

function App() {
  const isAdminRoute = typeof window !== "undefined" && window.location.pathname.startsWith("/admin");

  const [view, setView] = useState<View>({ name: "entry" });
  const [retryError, setRetryError] = useState<string | null>(null);

  if (isAdminRoute) {
    return (
      <div className="app-shell">
        <TopBar />
        <AdminPage />
      </div>
    );
  }

  function handleStarted(res: StartResponse, student: StudentInfo) {
    setView({ name: "negotiation", attemptId: res.attemptId, team: res.team, student });
  }

  function handleComplete(result: CompleteResponse, team: StartResponseTeam) {
    if (view.name !== "negotiation") return;
    setView({ name: "result", result, team, student: view.student });
  }

  async function handleRetrySame() {
    if (view.name !== "result") return;
    setRetryError(null);
    try {
      const res = await startSession({
        classNo: view.student.classNo,
        studentName: view.student.studentName,
        classCode: view.student.classCode,
        teamId: view.team.id,
      });
      setView({ name: "negotiation", attemptId: res.attemptId, team: res.team, student: view.student });
    } catch (e) {
      setRetryError((e as Error).message);
    }
  }

  function handleRetryDifferent() {
    if (view.name !== "result") return;
    setView({ name: "entry", prefill: view.student });
  }

  return (
    <div className="app-shell">
      <TopBar />
      {retryError && (
        <div className="container" style={{ paddingBottom: 0 }}>
          <div className="error-box">{retryError}</div>
        </div>
      )}
      {view.name === "entry" && <EntryPage initial={view.prefill} onStarted={handleStarted} />}
      {view.name === "negotiation" && (
        <NegotiationPage attemptId={view.attemptId} team={view.team} onComplete={handleComplete} />
      )}
      {view.name === "result" && (
        <ResultPage
          result={view.result}
          team={view.team}
          onRetrySame={handleRetrySame}
          onRetryDifferent={handleRetryDifferent}
        />
      )}
    </div>
  );
}

function TopBar() {
  return (
    <div className="top-bar">
      <span className="top-bar__title">축제 섭외 협상 시뮬레이터</span>
      <a className="top-bar__link" href={window.location.pathname.startsWith("/admin") ? "/" : "/admin"}>
        {window.location.pathname.startsWith("/admin") ? "학생 화면으로" : "교사용 화면"}
      </a>
    </div>
  );
}

export default App;
