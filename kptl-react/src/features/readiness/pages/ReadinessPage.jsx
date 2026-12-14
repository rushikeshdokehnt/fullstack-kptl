import { useState } from "react";
import { Card } from "../../../components/common/Card/Card";
import { Button } from "../../../components/common/Button/Button";
import { Modal } from "../../../components/common/Modal/Modal";
import { StatusModal } from "../../../components/common/StatusModal/StatusModal";
import { Pagination } from "../../../components/common/Pagination/Pagination";
import { EditIconButton } from "../../../components/common/ActionIcons/ActionIcons";
import { useProjectDropdown } from "../../projects/hooks/useProjects";
import { useSectionDropdown } from "../../sections/hooks/useSections";
import { useActivityTypeDropdown } from "../../gangs/hooks/useGangs";
import {
  useReadiness,
  useUpdateTowerActivity,
  useUpdateTowerReadiness,
} from "../hooks/useReadiness";

export function ReadinessPage() {
  const [projectId, setProjectId] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [stageFilter, setStageFilter] = useState("ALL");
  const [page, setPage] = useState(0);
  const [editingTower, setEditingTower] = useState(null);
  const [readinessForm, setReadinessForm] = useState({});
  const [activityType, setActivityType] = useState("FOUNDATION");
  const [activityStatus, setActivityStatus] = useState("IN_PROGRESS");
  const [feedback, setFeedback] = useState(null);

  const { data: projectsRes } = useProjectDropdown();
  const projectOptions = projectsRes?.data || [];

  const { data: sectionsRes } = useSectionDropdown(projectId || undefined);
  const sectionOptions = sectionsRes?.data || [];

  const { data: activityTypesRes } = useActivityTypeDropdown();
  const activityTypeOptions = activityTypesRes?.data || [];

  const { data: readinessRes, isLoading } = useReadiness({
    projectId: projectId || undefined,
    sectionId: sectionId || undefined,
    stage: stageFilter,
    page,
    size: 10,
  });

  const { mutate: updateReadiness, isPending: savingReadiness } = useUpdateTowerReadiness();
  const { mutate: updateActivity, isPending: savingActivity } = useUpdateTowerActivity();

  const pagedData = readinessRes?.data;
  const towers = pagedData?.content || [];

  const sectionSummary = Object.values(
    towers.reduce((acc, t) => {
      const key = t.sectionId || t.sectionName;
      if (!acc[key]) {
        acc[key] = {
          sectionId: t.sectionId,
          sectionName: t.sectionName,
          totalTowers: 0,
          foundationPending: 0,
          erectionPending: 0,
        };
      }
      acc[key].totalTowers += 1;
      if (t.foundationStatus !== "COMPLETED") acc[key].foundationPending += 1;
      if (t.erectionStatus !== "COMPLETED") acc[key].erectionPending += 1;
      return acc;
    }, {})
  );

  const openEdit = (t) => {
    setEditingTower(t);
    setReadinessForm({
      surveyStatus: t.surveyStatus || "PENDING",
      rowClearanceStatus: t.rowClearanceStatus || "PENDING",
      accessStatus: t.accessStatus || "CLEAR",
      materialAvailability:
        t.materialAvailability?.toLowerCase() === "unavailable" ? "Unavailable" : "Available",
      isCritical: Boolean(t.isCritical),
    });
    setActivityType("FOUNDATION");
    setActivityStatus(t.foundationStatus || "NOT_STARTED");
  };

  const handleSaveReadiness = (e) => {
    e.preventDefault();
    if (!editingTower) return;
    updateReadiness(
      { towerId: editingTower.towerId, payload: readinessForm },
      {
        onSuccess: () => {
          setEditingTower(null);
          setFeedback({ type: "success", message: "Tower readiness updated successfully." });
        },
        onError: (err) => setFeedback({ type: "error", message: err.message }),
      }
    );
  };

  const normalizeActivityType = (val) => {
    const upper = String(val || "").trim().toUpperCase().replace(/\s+/g, "_");
    if (upper === "ERECTION") return "TOWER_ERECTION";
    return upper;
  };

  const handleSaveActivity = () => {
    if (!editingTower) return;
    updateActivity(
      {
        towerId: editingTower.towerId,
        sectionId: editingTower.sectionId,
        payload: { activityType: normalizeActivityType(activityType), status: activityStatus },
      },
      {
        onSuccess: () => {
          setEditingTower(null);
          setFeedback({ type: "success", message: "Tower activity updated successfully." });
        },
        onError: (err) => setFeedback({ type: "error", message: err.message }),
      }
    );
  };

  return (
    <div className="stack-gap">
      <div className="page-header">
        <h1 className="page-header__title">Readiness &amp; Execution</h1>
        <p className="page-header__subtitle">
          Track tower survey, clearances, criticality, and activity progress
        </p>
      </div>

      <Modal
        isOpen={Boolean(editingTower)}
        onClose={() => setEditingTower(null)}
        title={editingTower ? `Tower ${editingTower.towerNumber}` : "Update Tower"}
        subtitle={editingTower ? `${editingTower.projectName} — ${editingTower.sectionName}` : ""}
      >
        <form onSubmit={handleSaveReadiness}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Survey Status</label>
              <select
                className="form-select"
                value={readinessForm.surveyStatus || "PENDING"}
                onChange={(e) =>
                  setReadinessForm((p) => ({ ...p, surveyStatus: e.target.value }))
                }
              >
                <option value="PENDING">PENDING</option>
                <option value="DONE">DONE</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">ROW Clearance</label>
              <select
                className="form-select"
                value={readinessForm.rowClearanceStatus || "PENDING"}
                onChange={(e) =>
                  setReadinessForm((p) => ({ ...p, rowClearanceStatus: e.target.value }))
                }
              >
                <option value="PENDING">PENDING</option>
                <option value="APPROVED">APPROVED</option>
                <option value="BLOCKED">BLOCKED</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Access Status</label>
              <select
                className="form-select"
                value={readinessForm.accessStatus || "CLEAR"}
                onChange={(e) =>
                  setReadinessForm((p) => ({ ...p, accessStatus: e.target.value }))
                }
              >
                <option value="CLEAR">CLEAR</option>
                <option value="BLOCKED">BLOCKED</option>
                <option value="RESTRICTED">RESTRICTED</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Material Availability</label>
              <select
                className="form-select"
                value={readinessForm.materialAvailability || "Available"}
                onChange={(e) =>
                  setReadinessForm((p) => ({ ...p, materialAvailability: e.target.value }))
                }
              >
                <option value="Available">Available</option>
                <option value="Unavailable">Unavailable</option>
              </select>
            </div>

            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                paddingTop: "20px",
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={Boolean(readinessForm.isCritical)}
                onChange={(e) =>
                  setReadinessForm((p) => ({ ...p, isCritical: e.target.checked }))
                }
              />
              <span>Mark as Critical Tower</span>
            </label>
          </div>

          <div className="form-actions">
            <Button type="submit" disabled={savingReadiness}>
              {savingReadiness ? "Saving..." : "Save Readiness"}
            </Button>
          </div>
        </form>

        <hr style={{ margin: "18px 0", border: "none", borderTop: "1px solid var(--border-color)" }} />

        <div className="form-grid">
          <div className="form-field">
            <label className="form-label">Activity</label>
            <select
              className="form-select"
              value={activityType}
              onChange={(e) => setActivityType(e.target.value)}
            >
              {activityTypeOptions.length > 0 ? (
                activityTypeOptions.map((at) => (
                  <option key={at.activityTypeId} value={at.activityType}>
                    {at.activityType}
                  </option>
                ))
              ) : (
                <>
                  <option value="FOUNDATION">FOUNDATION</option>
                  <option value="TOWER_ERECTION">TOWER_ERECTION</option>
                  <option value="STRINGING">STRINGING</option>
                </>
              )}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label">Activity Status</label>
            <select
              className="form-select"
              value={activityStatus}
              onChange={(e) => setActivityStatus(e.target.value)}
            >
              <option value="NOT_STARTED">NOT_STARTED</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="BLOCKED">BLOCKED</option>
            </select>
          </div>
          <div className="form-field" style={{ justifyContent: "flex-end" }}>
            <Button type="button" onClick={handleSaveActivity} disabled={savingActivity}>
              {savingActivity ? "Updating..." : "Update Activity"}
            </Button>
          </div>
        </div>
      </Modal>

      <StatusModal
        isOpen={Boolean(feedback)}
        type={feedback?.type || "success"}
        message={feedback?.message}
        onClose={() => setFeedback(null)}
      />

      <Card
        title="Tower Readiness"
        className="ui-card--fill"
        action={
          <div className="table-actions">
            <select
              className="form-select table-filter-select"
              aria-label="Filter by stage"
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
            >
              <option value="ALL">All Towers</option>
              <option value="FOUNDATION">Foundation Ready</option>
              <option value="ERECTION">Erection Ready</option>
              <option value="SECTIONS">Sections (Stringing)</option>
            </select>
            <select
              className="form-select table-filter-select"
              aria-label="Filter by project"
              value={projectId}
              onChange={(e) => {
                setProjectId(e.target.value);
                setSectionId("");
                setPage(0);
              }}
            >
              <option value="">All Projects</option>
              {projectOptions.map((p) => (
                <option key={p.projectId} value={p.projectId}>
                  {p.projectName}
                </option>
              ))}
            </select>
            <select
              className="form-select table-filter-select"
              aria-label="Filter by section"
              value={sectionId}
              onChange={(e) => {
                setSectionId(e.target.value);
                setPage(0);
              }}
            >
              <option value="">All Sections</option>
              {sectionOptions.map((s) => (
                <option key={s.sectionId} value={s.sectionId}>
                  {s.sectionName}
                </option>
              ))}
            </select>
          </div>
        }
      >
        {isLoading ? (
          <p>Loading readiness...</p>
        ) : stageFilter === "SECTIONS" ? (
          sectionSummary.length === 0 ? (
            <p>No sections found.</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Section</th>
                    <th>Total Towers</th>
                    <th>Foundation Pending</th>
                    <th>Erection Pending</th>
                    <th>Stringing Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sectionSummary.map((sec) => (
                    <tr key={sec.sectionId || sec.sectionName}>
                      <td>{sec.sectionName}</td>
                      <td>{sec.totalTowers}</td>
                      <td>{sec.foundationPending}</td>
                      <td>{sec.erectionPending}</td>
                      <td>
                        {sec.totalTowers > 0 && sec.erectionPending === 0
                          ? "Ready for Stringing"
                          : "Pending Erection"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : towers.length === 0 ? (
          <p>No towers found.</p>
        ) : (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Tower</th>
                    <th>Section</th>
                    <th>Survey</th>
                    <th>ROW</th>
                    <th>Access</th>
                    <th>Material</th>
                    <th>Critical</th>
                    <th>Foundation</th>
                    <th>Erection</th>
                    <th>Stringing</th>
                    <th>Readiness</th>
                    <th className="actions-col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {towers.map((t) => (
                    <tr key={t.towerId}>
                      <td>{t.towerNumber}</td>
                      <td>{t.sectionName}</td>
                      <td>{t.surveyStatus}</td>
                      <td>{t.rowClearanceStatus || "-"}</td>
                      <td>{t.accessStatus || "-"}</td>
                      <td>{t.materialAvailability || "-"}</td>
                      <td>{t.isCritical ? "Yes" : "No"}</td>
                      <td>{t.foundationStatus}</td>
                      <td>{t.erectionStatus}</td>
                      <td>{t.stringingStatus}</td>
                      <td>{t.ready ? "Ready" : t.blockedReason || "Blocked"}</td>
                      <td className="actions-col">
                        <div className="action-icons">
                          <EditIconButton onClick={() => openEdit(t)} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              page={pagedData?.page ?? page}
              totalPages={pagedData?.totalPages ?? 1}
              isLast={pagedData?.last ?? true}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>
    </div>
  );
}
