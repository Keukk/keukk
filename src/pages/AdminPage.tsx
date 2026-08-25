import { useState } from "react";
import { fetchAdminStudents } from "../api";
import type { AdminStudentRow } from "../api";

export function AdminPage() {
  const [code, setCode] = useState("");
  const [rows, setRows] = useState<AdminStudentRow[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLoad() {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminStudents(code.trim());
      setRows(data);
    } catch (e) {
      setError((e as Error).message);
      setRows(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <h1 className="page-title">교사용 관리 화면</h1>
      <p className="page-subtitle">관리자 코드를 입력하면 학생별 섭외 결과를 확인할 수 있습니다.</p>

      <div className="two-col" style={{ alignItems: "end" }}>
        <div className="field-group" style={{ marginBottom: 0 }}>
          <label htmlFor="admin-code">관리자 코드</label>
          <input
            id="admin-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleLoad();
            }}
          />
        </div>
        <button className="primary-btn" disabled={!code.trim() || loading} onClick={handleLoad}>
          {loading ? "조회 중..." : "결과 조회하기"}
        </button>
      </div>

      {error && (
        <div className="error-box" style={{ marginTop: 16 }}>
          {error}
        </div>
      )}

      {rows && (
        <div className="table-scroll" style={{ marginTop: 20 }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>학반번호</th>
                <th>이름</th>
                <th>1차 섭외</th>
                <th>1차 점수</th>
                <th>2차 섭외</th>
                <th>2차 점수</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", color: "var(--muted)" }}>
                    아직 제출된 협상이 없습니다.
                  </td>
                </tr>
              )}
              {rows.map((r) => (
                <tr key={`${r.classNo}-${r.studentName}`}>
                  <td>{r.classNo}</td>
                  <td>{r.studentName}</td>
                  <td>{r.attempt1?.teamName ?? "-"}</td>
                  <td>{r.attempt1 ? (r.attempt1.status === "completed" ? r.attempt1.score : "진행 중") : "-"}</td>
                  <td>{r.attempt2?.teamName ?? "-"}</td>
                  <td>{r.attempt2 ? (r.attempt2.status === "completed" ? r.attempt2.score : "진행 중") : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
