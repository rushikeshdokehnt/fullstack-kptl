import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../../api/apiClient";
import { ENDPOINTS } from "../../../api/endpoints";
import "./WeeklyBoardPage.css";

export function WeeklyBoardPage() {
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [activityFilter, setActivityFilter] = useState("");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("-");
  const [editingCell, setEditingCell] = useState(null);

  useEffect(() => {
    apiClient
      .get(ENDPOINTS.PROJECTS.DROPDOWN)
      .then((res) => {
        const list = res?.data?.content || res?.data || [];
        setProjects(Array.isArray(list) ? list : []);
      })
      .catch(() => {});
  }, []);

  const fetchBoard = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (projectId) params.set("projectId", projectId);
    if (activityFilter) params.set("activity", activityFilter);
    const qs = params.toString();
    apiClient
      .get(`${ENDPOINTS.WEEKLY_BOARD.BASE}${qs ? `?${qs}` : ""}`)
      .then((res) => {
        const data = res?.data || {};
        setRows(Array.isArray(data.rows) ? data.rows : []);
        if (data.lastUpdated) {
          setLastUpdated(new Date(data.lastUpdated).toLocaleString("en-IN"));
        }
      })
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBoard();
  }, [projectId, activityFilter]);

  const dateColumns = useMemo(() => {
    const set = new Set();
    rows.forEach((r) => (r.items || []).forEach((it) => set.add(it.date)));
    return Array.from(set).sort();
  }, [rows]);

  const overallProgress = useMemo(() => {
    let total = 0;
    let sum = 0;
    rows.forEach((r) =>
      (r.items || []).forEach((it) => {
        total += 1;
        sum += Number(it.pct || 0);
      })
    );
    return total ? Math.round(sum / total) : 0;
  }, [rows]);

  const handleSaveProgress = async (e) => {
    e.preventDefault();
    if (!editingCell) return;
    setSaving(true);
    try {
      await apiClient.post(ENDPOINTS.WEEKLY_BOARD.PROGRESS, {
        allocationId: editingCell.allocationId,
        towerId: editingCell.towerId,
        activityId: editingCell.activityId,
        status: editingCell.status,
        pct: Number(editingCell.pct),
        remarks: editingCell.remarks || "",
      });
      setEditingCell(null);
      fetchBoard();
    } catch (err) {
      alert(err?.message || "Failed to update progress");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="wb-page">
      <div className="wb-header">
        <h1 className="wb-title">Weekly Execution Board</h1>
        <span className="wb-last-updated">Last Updated: {lastUpdated}</span>
      </div>

      <div className="wb-summary-card">
        <div className="wb-progress-wrap">
          <div className="wb-progress-top">
            <span>Weekly Plan Progress</span>
            <span>{overallProgress}%</span>
          </div>
          <div className="wb-progress-bg">
            <div className="wb-progress-fill" style={{ width: `${overallProgress}%` }} />
          </div>
        </div>

        <div className="wb-filters">
          <select
            className="wb-select"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
          >
            <option value="">All Projects</option>
            {projects.map((p) => (
              <option key={p.projectId} value={p.projectId}>
                {p.projectName}
              </option>
            ))}
          </select>

          <select
            className="wb-select"
            value={activityFilter}
            onChange={(e) => setActivityFilter(e.target.value)}
          >
            <option value="">All Activities</option>
            <option value="FOUNDATION">Foundation</option>
            <option value="ERECTION">Erection</option>
            <option value="STRINGING">Stringing</option>
          </select>
        </div>
      </div>

      <div className="wb-board-wrap">
        <table className="wb-table">
          <thead>
            <tr>
              <th>Gang / Vendor</th>
              {dateColumns.length === 0 ? (
                <th>Assigned Tasks</th>
              ) : (
                dateColumns.map((d) => <th key={d}>{d}</th>)
              )}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={Math.max(2, dateColumns.length + 1)} style={{ textAlign: "center", padding: "28px" }}>
                  Loading weekly board...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={Math.max(2, dateColumns.length + 1)} style={{ textAlign: "center", padding: "28px", color: "#64748b" }}>
                  No gang allocations found for the selected filters.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.gangId}>
                  <td className="wb-gang-cell">
                    <div className="wb-gang-name">{row.gangName}</div>
                    <div className="wb-gang-meta">
                      {row.vendorName} • {row.activity}
                    </div>
                  </td>
                  {dateColumns.map((d) => {
                    const dayItems = (row.items || []).filter((it) => it.date === d);
                    return (
                      <td key={d}>
                        {dayItems.length === 0 ? (
                          <span style={{ color: "#cbd5e1", fontSize: "12px" }}>—</span>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                            {dayItems.map((cell) => (
                              <div
                                key={cell.allocationId}
                                className="wb-day-card"
                                onClick={() =>
                                  setEditingCell({
                                    ...cell,
                                    gangName: row.gangName,
                                  })
                                }
                              >
                                <div className="wb-day-tower">{cell.tower}</div>
                                <span className={`wb-day-status wb-status-${cell.status}`}>
                                  {cell.status.replace("_", " ")} ({cell.pct}%)
                                </span>
                                <div className="wb-mini-bar-bg">
                                  <div className="wb-mini-bar-fill" style={{ width: `${cell.pct}%` }} />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editingCell && (
        <div className="wb-modal-backdrop" onClick={() => setEditingCell(null)}>
          <form
            className="wb-modal"
            onSubmit={handleSaveProgress}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ margin: 0, fontSize: "18px", color: "#1e293b" }}>
              Update Daily Progress
            </h3>
            <div style={{ fontSize: "12px", color: "#64748b" }}>
              {editingCell.gangName} • {editingCell.date} • <strong>{editingCell.tower}</strong>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
                Progress ({editingCell.pct}%)
              </label>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={editingCell.pct}
                onChange={(e) =>
                  setEditingCell({
                    ...editingCell,
                    pct: e.target.value,
                    status: Number(e.target.value) === 100 ? "COMPLETED" : "IN_PROGRESS",
                  })
                }
                style={{ width: "100%" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
                Status
              </label>
              <select
                className="wb-select"
                style={{ width: "100%" }}
                value={editingCell.status}
                onChange={(e) => setEditingCell({ ...editingCell, status: e.target.value })}
              >
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="BLOCKED">Blocked</option>
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
                Remarks / Hindrance
              </label>
              <input
                type="text"
                value={editingCell.remarks || ""}
                onChange={(e) => setEditingCell({ ...editingCell, remarks: e.target.value })}
                placeholder="Optional daily note or blocker"
                style={{ width: "100%", padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", boxSizing: "border-box" }}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "6px" }}>
              <button
                type="button"
                onClick={() => setEditingCell(null)}
                style={{ padding: "8px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer" }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                style={{ padding: "8px 14px", borderRadius: "8px", border: "none", background: "#6d28d9", color: "#fff", cursor: "pointer", fontWeight: 600 }}
              >
                {saving ? "Saving..." : "Save Progress"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
