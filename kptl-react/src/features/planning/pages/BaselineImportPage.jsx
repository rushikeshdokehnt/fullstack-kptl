import { useEffect, useState } from "react";
import { apiClient, tokenStorage } from "../../../api/apiClient";
import { env } from "../../../config/env";
import { ENDPOINTS } from "../../../api/endpoints";

export function BaselineImportPage() {
  const [activityType, setActivityType] = useState("FOUNDATION");
  const [file, setFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [status, setStatus] = useState(null);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRows = (type) => {
    setLoading(true);
    apiClient
      .get(`${ENDPOINTS.EXCEL_IMPORT.BASELINE}?activityType=${type}`)
      .then((res) => setRows(Array.isArray(res?.data) ? res.data : []))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRows(activityType);
  }, [activityType]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setImporting(true);
    setStatus(null);
    try {
      const token = tokenStorage.get();
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(
        `${env.API_BASE_URL}${ENDPOINTS.EXCEL_IMPORT.BASELINE}?activityType=${encodeURIComponent(activityType)}`,
        {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || `Import failed (${res.status})`);
      }
      setStatus({ type: "success", message: data?.message || "Imported successfully" });
      setFile(null);
      fetchRows(activityType);
    } catch (err) {
      setStatus({ type: "error", message: err?.message || "Import failed" });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: "14px" }}>
      <div>
        <h1 style={{ fontSize: "22px", fontWeight: 700, color: "#1e293b", margin: 0 }}>
          Baseline Data Import
        </h1>
        <p style={{ fontSize: "13px", color: "#64748b", margin: "4px 0 0 0" }}>
          Import Foundation or Erection baseline productivity norms (.xlsx or .csv)
        </p>
      </div>

      <form
        onSubmit={handleUpload}
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "10px",
          padding: "16px",
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          alignItems: "flex-end",
        }}
      >
        <div>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
            Activity Type *
          </label>
          <select
            value={activityType}
            onChange={(e) => {
              setActivityType(e.target.value);
              setStatus(null);
            }}
            style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", minWidth: "180px" }}
          >
            <option value="FOUNDATION">Foundation</option>
            <option value="ERECTION">Erection</option>
          </select>
        </div>

        <div style={{ flex: 1, minWidth: "240px" }}>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
            Excel / CSV File *
          </label>
          <input
            type="file"
            accept=".xlsx,.csv"
            required
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            style={{ width: "100%", padding: "6px 10px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
          />
        </div>

        <button
          type="button"
          onClick={async () => {
            try {
              const token = tokenStorage.get();
              const res = await fetch(
                `${env.API_BASE_URL}${ENDPOINTS.EXCEL_IMPORT.BASELINE}/template?activityType=${encodeURIComponent(activityType)}`,
                { headers: token ? { Authorization: `Bearer ${token}` } : {} }
              );
              if (!res.ok) throw new Error("Failed to download template");
              const blob = await res.blob();
              const url = window.URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;
              link.setAttribute("download", `baseline_${activityType.toLowerCase()}_template.xlsx`);
              document.body.appendChild(link);
              link.click();
              link.remove();
              window.URL.revokeObjectURL(url);
            } catch (err) {
              setStatus({ type: "error", message: err?.message || "Template download failed" });
            }
          }}
          style={{
            padding: "9px 14px",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
            background: "#ffffff",
            color: "#334155",
            fontWeight: 500,
            cursor: "pointer",
          }}
        >
          Download Template (.xlsx)
        </button>

        <button
          type="submit"
          disabled={importing}
          style={{
            padding: "9px 18px",
            borderRadius: "8px",
            border: "none",
            background: "#6d28d9",
            color: "#ffffff",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {importing ? "Importing..." : `Import ${activityType}`}
        </button>
      </form>

      {status && (
        <div
          style={{
            padding: "10px 14px",
            borderRadius: "8px",
            fontSize: "13px",
            background: status.type === "success" ? "#f0fdf4" : "#fef2f2",
            color: status.type === "success" ? "#166534" : "#991b1b",
            border: `1px solid ${status.type === "success" ? "#bbf7d0" : "#fecaca"}`,
          }}
        >
          {status.message}
        </div>
      )}

      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "10px",
          maxHeight: "calc(100vh - 300px)",
          overflow: "auto",
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px", textAlign: "left" }}>
          <thead style={{ background: "#f8fafc", position: "sticky", top: 0 }}>
            <tr>
              <th style={{ padding: "10px 12px" }}>Activity ID</th>
              <th style={{ padding: "10px 12px" }}>Terrain</th>
              <th style={{ padding: "10px 12px" }}>
                {activityType === "FOUNDATION" ? "Soil" : "Tower Extension"}
              </th>
              <th style={{ padding: "10px 12px" }}>Tower</th>
              <th style={{ padding: "10px 12px" }}>Days / Gang / Location</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} style={{ padding: "24px", textAlign: "center", color: "#64748b" }}>
                  Loading...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: "24px", textAlign: "center", color: "#64748b" }}>
                  No {activityType.toLowerCase()} baseline records imported yet.
                </td>
              </tr>
            ) : (
              rows.slice(0, 100).map((r, idx) => (
                <tr key={r.baselineFoundationId || r.baselineErectionId || idx} style={{ borderTop: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "8px 12px" }}>{r.activityId}</td>
                  <td style={{ padding: "8px 12px" }}>{r.terrain || r.terrainId}</td>
                  <td style={{ padding: "8px 12px" }}>
                    {activityType === "FOUNDATION"
                      ? r.soil || r.soilId
                      : r.towerExtension || r.towerExtensionId}
                  </td>
                  <td style={{ padding: "8px 12px" }}>{r.tower || r.towerId}</td>
                  <td style={{ padding: "8px 12px", fontWeight: 600 }}>
                    {r.noOfDaysPerGangPerLocation}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
