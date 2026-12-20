import { useEffect, useState } from "react";
import { Card } from "../../../components/common/Card/Card";
import { Button } from "../../../components/common/Button/Button";
import { StatusModal } from "../../../components/common/StatusModal/StatusModal";
import { useProjectDropdown } from "../../projects/hooks/useProjects";
import { pythonPlanService } from "../service/pythonPlanService";

export function SevenDayPlanPage() {
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [activityType, setActivityType] = useState("FOUNDATION");
  const [workStartDate, setWorkStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [roughPlan, setRoughPlan] = useState(null);
  const [selectedGangIds, setSelectedGangIds] = useState([]);
  const [planLoading, setPlanLoading] = useState(false);
  const [allocatedGangIds, setAllocatedGangIds] = useState([]);
  const [feedback, setFeedback] = useState(null);

  const { data: projectsRes } = useProjectDropdown();
  const projectOptions = projectsRes?.data || [];

  useEffect(() => {
    if (!selectedProjectId && projectOptions.length > 0) {
      setSelectedProjectId(projectOptions[0].projectId);
    }
  }, [projectOptions, selectedProjectId]);

  const handleGenerateRoughPlan = async () => {
    if (!selectedProjectId) return;
    setPlanLoading(true);
    try {
      const res = await pythonPlanService.generateRoughPlan({
        projectId: selectedProjectId,
        activityType,
        workStartDate,
      });
      if (res?.success === false) {
        setRoughPlan(null);
        setFeedback({ type: "error", message: res.message || "No towers found in this project to work on." });
        return;
      }
      const planData = res?.data?.suitabilityMatrix ? res.data : res?.suitabilityMatrix ? res : res?.data || null;
      if (!planData || planData.totalTowers === 0) {
        setRoughPlan(null);
        setFeedback({ type: "error", message: "No towers found in this project to work on." });
        return;
      }
      setRoughPlan(planData);
      const suggested = planData?.suggestedGangs || [];
      setSelectedGangIds(suggested.slice(0, Math.min(3, suggested.length)).map((g) => g.gangId));
    } catch (err) {
      setFeedback({ type: "error", message: err?.message || "Failed to generate rough plan." });
    } finally {
      setPlanLoading(false);
    }
  };

  const selectedGangs = (roughPlan?.suggestedGangs || []).filter((g) =>
    selectedGangIds.includes(g.gangId)
  );

  const toggleGangSelection = (gangId) => {
    setSelectedGangIds((prev) =>
      prev.includes(gangId) ? prev.filter((id) => id !== gangId) : [...prev, gangId]
    );
  };

  // Else-If dynamic calculation based on selected gangs
  const singleGangDays = roughPlan?.summary?.singleGangDays || 1;
  const estimatedDays = (() => {
    if (!roughPlan || selectedGangs.length === 0) return 0;
    const eligible = Math.max(1, roughPlan.eligibleTowers || 1);
    const totalDailyProd = selectedGangs.reduce(
      (sum, g) => sum + (Number(g.dailyProductivityTowers) || 1) * (Number(g.historicalEfficiency) || 0.85),
      0
    );
    const coordFactor = Math.max(0.82, 1.0 - (selectedGangs.length - 1) * 0.03);
    return Math.max(1, Math.ceil(eligible / Math.max(0.5, totalDailyProd * coordFactor)));
  })();

  const daysSavedVsSingle = selectedGangs.length > 0 ? Math.max(0, singleGangDays - estimatedDays) : 0;

  const expectedEndDate = (() => {
    if (!workStartDate || !estimatedDays) return "";
    const d = new Date(workStartDate);
    d.setDate(d.getDate() + Number(estimatedDays));
    return d.toISOString().slice(0, 10);
  })();

  const handleApprovePlan = async () => {
    if (!selectedGangs.length) return;
    try {
      const gangIds = selectedGangs.map((g) => g.gangId);
      await pythonPlanService.approvePlan({
        projectId: selectedProjectId,
        activityType,
        workStartDate,
        expectedEndDate,
        gangIds,
      });
      setAllocatedGangIds(gangIds);
      setFeedback({
        type: "success",
        message: `Approved! ${gangIds.length} gang(s) allocated from ${workStartDate} to ${expectedEndDate}.`,
      });
    } catch (err) {
      setFeedback({ type: "error", message: err?.message || "Failed to approve plan." });
    }
  };

  const handleCompleteActivity = async () => {
    if (!allocatedGangIds.length) return;
    try {
      await pythonPlanService.completeActivity({ gangIds: allocatedGangIds });
      setAllocatedGangIds([]);
      setFeedback({
        type: "success",
        message: "Activity marked complete. Allocated gangs are now available again.",
      });
    } catch (err) {
      setFeedback({ type: "error", message: err?.message || "Failed to complete activity." });
    }
  };

  return (
    <div
      className="stack-gap"
      style={{ maxHeight: "calc(100vh - 80px)", overflowY: "auto", paddingRight: "6px" }}
    >
      <div className="page-header">
        <h1 className="page-header__title">7-Day Plan</h1>
        <p className="page-header__subtitle">
          Simulate What-If gang scenarios, review 7-day execution suitability, and allocate available vendor gangs
        </p>
      </div>

      <StatusModal
        isOpen={Boolean(feedback)}
        type={feedback?.type || "success"}
        message={feedback?.message}
        onClose={() => setFeedback(null)}
      />

      <Card
        title="Rough Plan & What-If Simulator"
        action={
          <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "nowrap" }}>
            <select
              className="form-select table-filter-select"
              style={{ width: "auto", minWidth: "150px" }}
              aria-label="Select project for 7-day plan"
              value={selectedProjectId}
              onChange={(e) => {
                setSelectedProjectId(e.target.value);
                setRoughPlan(null);
                setSelectedGangIds([]);
              }}
            >
              <option value="">Select Project</option>
              {projectOptions.map((p) => (
                <option key={p.projectId} value={p.projectId}>
                  {p.projectName}
                </option>
              ))}
            </select>
            <select
              className="form-select"
              style={{ width: "auto" }}
              aria-label="Activity type"
              value={activityType}
              onChange={(e) => setActivityType(e.target.value)}
            >
              <option value="FOUNDATION">Foundation</option>
              <option value="ERECTION">Erection</option>
              <option value="STRINGING">Stringing</option>
            </select>
            <input
              type="date"
              className="form-input"
              aria-label="Work start date"
              value={workStartDate}
              onChange={(e) => setWorkStartDate(e.target.value)}
            />
            <Button
              type="button"
              onClick={handleGenerateRoughPlan}
              disabled={!selectedProjectId || planLoading}
            >
              {planLoading ? "Generating..." : "Generate Rough Plan"}
            </Button>
          </div>
        }
      >
        {!roughPlan ? (
          <p style={{ fontSize: "13px", color: "var(--text-muted, #6b7280)" }}>
            Select a project, activity, and start date, then click <strong>Generate Rough Plan</strong>.
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {roughPlan.planParameters && (
              <div
                style={{
                  padding: "12px 14px",
                  border: "1px solid var(--border-color)",
                  borderRadius: "8px",
                  background: "var(--bg-subtle, #f9fafb)",
                  fontSize: "12px",
                }}
              >
                <div style={{ fontWeight: 600, fontSize: "13px", marginBottom: "6px" }}>
                  Plan Parameters Considered
                </div>
                <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
                  <span><strong>Project:</strong> {roughPlan.planParameters.projectName}</span>
                  <span><strong>Activity:</strong> {roughPlan.planParameters.activityType}</span>
                  <span><strong>Start Date:</strong> {roughPlan.planParameters.workStartDate}</span>
                  <span><strong>Towers:</strong> {roughPlan.planParameters.totalTowers}</span>
                  <span><strong>Available Vendor Gangs:</strong> {roughPlan.planParameters.availableGangsCount}</span>
                </div>
                {Array.isArray(roughPlan.planParameters.enabledHardRules) &&
                  roughPlan.planParameters.enabledHardRules.length > 0 && (
                    <div style={{ marginTop: "6px" }}>
                      <strong>Hard Rules:</strong> {roughPlan.planParameters.enabledHardRules.join(", ")}
                    </div>
                  )}
              </div>
            )}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: "12px",
                padding: "14px",
                border: "1px solid var(--border-color)",
                borderRadius: "var(--radius-sm, 8px)",
              }}
            >
              <div>
                <div style={{ fontSize: "12px", color: "var(--text-muted, #6b7280)" }}>
                  Selected Gangs
                </div>
                <div style={{ fontSize: "18px", fontWeight: 700 }}>
                  {selectedGangs.length} of {roughPlan.suggestedGangs?.length || 0}
                </div>
                <div style={{ fontSize: "11px", color: "var(--text-muted, #6b7280)" }}>
                  Check single or multiple gangs below
                </div>
              </div>
              <div>
                <div style={{ fontSize: "12px", color: "var(--text-muted, #6b7280)" }}>Estimated Duration</div>
                <div style={{ fontSize: "18px", fontWeight: 700 }}>
                  {estimatedDays} days
                </div>
                <div style={{ fontSize: "11px", color: "#16a34a" }}>
                  Saves {daysSavedVsSingle} days vs 1 gang
                </div>
              </div>
              <div>
                <div style={{ fontSize: "12px", color: "var(--text-muted, #6b7280)" }}>Expected End Date</div>
                <div style={{ fontSize: "18px", fontWeight: 700 }}>{expectedEndDate || "-"}</div>
                <div style={{ fontSize: "11px", color: "var(--text-muted, #6b7280)" }}>
                  Eligible: {roughPlan.eligibleTowers} | Blocked: {roughPlan.blockedCount}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <Button type="button" onClick={handleApprovePlan} disabled={!selectedGangs.length}>
                  Approve & Allocate
                </Button>
                {allocatedGangIds.length > 0 && (
                  <Button type="button" variant="secondary" onClick={handleCompleteActivity}>
                    Mark Complete
                  </Button>
                )}
              </div>
            </div>

            {/* Gang Selection Board (Single or Multiple) */}
            {Array.isArray(roughPlan.suggestedGangs) && roughPlan.suggestedGangs.length > 0 && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <h4 style={{ fontSize: "14px", fontWeight: 600, margin: 0 }}>
                    Suggested Gangs (Select Single or Multiple)
                  </h4>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setSelectedGangIds(roughPlan.suggestedGangs.map((g) => g.gangId))}
                    >
                      Select All
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setSelectedGangIds([])}
                    >
                      Clear
                    </Button>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "10px" }}>
                  {roughPlan.suggestedGangs.map((g) => {
                    const checked = selectedGangIds.includes(g.gangId);
                    return (
                      <label
                        key={g.gangId}
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: "10px",
                          padding: "10px 12px",
                          border: checked ? "2px solid var(--primary-color, #2563eb)" : "1px solid var(--border-color)",
                          borderRadius: "8px",
                          cursor: "pointer",
                          background: checked ? "rgba(37, 99, 235, 0.04)" : "transparent",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleGangSelection(g.gangId)}
                          style={{ marginTop: "3px" }}
                        />
                        <div style={{ fontSize: "12px" }}>
                          <div style={{ fontWeight: 600, fontSize: "13px" }}>
                            {g.gangName} ({g.gangCode})
                            {g.suggestionReason && (
                              <div style={{ fontSize: "11px", color: "#4f46e5", marginTop: "2px" }}>
                                {g.suggestionReason}
                              </div>
                            )}
                          </div>
                          <div style={{ color: "var(--text-muted, #6b7280)" }}>
                            Productivity: {g.dailyProductivityTowers}/day • Score: {g.priorityScore}
                            {g.roadDistanceKm != null && (
                              <div>
                                Road: {g.roadDistanceKm} km
                                {g.travelMinutes != null ? ` (~${g.travelMinutes} min)` : ""}
                                {g.suggestionReason && (
                              <div style={{ fontSize: "11px", color: "#4f46e5", marginTop: "2px" }}>
                                {g.suggestionReason}
                              </div>
                            )}
                          </div>
                            )}
                            {g.suggestionReason && (
                              <div style={{ fontSize: "11px", color: "#4f46e5", marginTop: "2px" }}>
                                {g.suggestionReason}
                              </div>
                            )}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {Array.isArray(roughPlan.suitabilityMatrix) && roughPlan.suitabilityMatrix.length > 0 && (
              <div>
                <h4 style={{ fontSize: "14px", fontWeight: 600, marginBottom: "10px" }}>
                  7-Day Execution Suitability
                </h4>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ borderCollapse: "separate", borderSpacing: "8px", width: "100%" }}>
                    <thead>
                      <tr>
                        <th style={{ textAlign: "left", fontSize: "13px", fontWeight: 600 }}>Towers</th>
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                          <th key={d} style={{ textAlign: "center", fontSize: "13px", fontWeight: 600 }}>
                            {d}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {roughPlan.suitabilityMatrix.map((row) => (
                        <tr key={row.rangeLabel}>
                          <td style={{ fontSize: "13px", fontWeight: 500, whiteSpace: "nowrap" }}>
                            {row.rangeLabel}
                          </td>
                          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => {
                            const status = row.days?.[day] || "SUITABLE";
                            const reason = row.reasons?.[day] || "";
                            const bg =
                              status === "SUITABLE"
                                ? "#34a853"
                                : status === "CONDITIONAL"
                                  ? "#eab308"
                                  : status === "IDLE"
                                    ? "#e2e8f0"
                                    : "#dc2626";
                            const lowerReason = reason.toLowerCase();
                            const symbol =
                              lowerReason.includes("rain") || lowerReason.includes("monsoon")
                                ? "🌧"
                                : lowerReason.includes("wind")
                                  ? "💨"
                                  : lowerReason.includes("summer") || lowerReason.includes("heat")
                                    ? "☀"
                                    : status === "SUITABLE"
                                      ? "✓"
                                      : status === "CONDITIONAL"
                                        ? "!"
                                        : status === "IDLE"
                                          ? "—"
                                          : "✕";
                            return (
                              <td key={day} style={{ textAlign: "center" }}>
                                <div
                                  title={`${row.rangeLabel} (${day}): ${status}${reason ? ` — ${reason}` : ""}`}
                                  style={{
                                    background: bg,
                                    color: "#fff",
                                    borderRadius: "8px",
                                    height: "36px",
                                    minWidth: "42px",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontWeight: 700,
                                    fontSize: "15px",
                                  }}
                                >
                                  {symbol}
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div style={{ display: "flex", gap: "16px", fontSize: "12px", marginTop: "8px" }}>
                  <span><strong style={{ color: "#34a853" }}>●</strong> Suitable</span>
                  <span><strong style={{ color: "#eab308" }}>●</strong> Conditional</span>
                  <span><strong style={{ color: "#dc2626" }}>●</strong> Blocked</span>
                </div>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
