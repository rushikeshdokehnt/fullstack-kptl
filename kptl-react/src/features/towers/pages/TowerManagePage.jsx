import { useEffect, useState } from "react";
import { apiClient } from "../../../api/apiClient";
import { ENDPOINTS } from "../../../api/endpoints";
import { towerService } from "../service/towerService";
import { Card } from "../../../components/common/Card/Card";
import { Button } from "../../../components/common/Button/Button";
import { Modal } from "../../../components/common/Modal/Modal";
import { StatusModal } from "../../../components/common/StatusModal/StatusModal";
import { ConfirmModal } from "../../../components/common/ConfirmModal/ConfirmModal";
import { Pagination } from "../../../components/common/Pagination/Pagination";
import {
  DeleteIconButton,
  EditIconButton,
  ViewIconButton,
} from "../../../components/common/ActionIcons/ActionIcons";
import { useSectionDropdown } from "../../sections/hooks/useSections";
import {
  useAddSectionTowers,
  useDeleteSectionTower,
  useSectionTowers,
} from "../hooks/useTowers";
import { INITIAL_TOWER_FORM, buildSectionTowersPayload } from "../utils/towerUtils";

export function TowerManagePage() {
  const [showForm, setShowForm] = useState(false);
  const [editingMappingId, setEditingMappingId] = useState(null);
  const [viewingTower, setViewingTower] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [projectId, setProjectId] = useState("");
  const [projects, setProjects] = useState([]);
  const [sectionId, setSectionId] = useState("");
  const [filterSectionId, setFilterSectionId] = useState("");
  const [showImportModal, setShowImportModal] = useState(false);
  const [importProjectId, setImportProjectId] = useState("");
  const [importSectionId, setImportSectionId] = useState("");
  const [importFile, setImportFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [page, setPage] = useState(0);
  const [tower, setTower] = useState(INITIAL_TOWER_FORM);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    apiClient
      .get(ENDPOINTS.PROJECTS.DROPDOWN)
      .then((res) => {
        const list = res?.data?.content || res?.data || [];
        setProjects(Array.isArray(list) ? list : []);
      })
      .catch(() => {});
  }, []);

  const { data: sectionDropdownRes } = useSectionDropdown(projectId || undefined);
  const sectionOptions = sectionDropdownRes?.data || [];

  const { data: importSectionDropdownRes } = useSectionDropdown(importProjectId || undefined);
  const importSectionOptions = importSectionDropdownRes?.data || [];

  const { mutate: addTower, isPending: adding } = useAddSectionTowers();
  const { mutate: deleteTower, isPending: deleting } = useDeleteSectionTower();
  const { data: towersRes, isLoading: isLoadingTowers } = useSectionTowers({
    sectionId: filterSectionId || undefined,
    page,
    size: 10,
  });

  const pagedData = towersRes?.data;
  const towers = pagedData?.content || [];

  const handleTowerChange = (e) => {
    const { name, value } = e.target;
    setTower((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    addTower(buildSectionTowersPayload(projectId, sectionId, tower), {
      onSuccess: () => {
        setTower(INITIAL_TOWER_FORM);
        setShowForm(false);
        setFeedback({ type: "success", message: "Tower added to section successfully." });
      },
      onError: (err) => setFeedback({ type: "error", message: err.message }),
    });
  };

  const openEdit = (t) => {
    setEditingMappingId(t.mappingId);
    setSectionId(t.sectionId || "");
    setTower({
      towerNumber: t.towerNumber || "",
      towerName: t.towerName || "",
      towerType: t.towerType || "",
      towerCategory: t.towerCategory || "",
      isAnglePoint: Boolean(t.isAnglePoint),
      anglePointNumber: t.anglePointNumber || "",
      deviationAngle: t.deviationAngle ?? "",
      routeSequence: t.routeSequence ?? "",
      latitude: t.latitude ?? "",
      longitude: t.longitude ?? "",
      elevationM: t.elevationM ?? "",
      sequenceNumber: t.sequenceNumber ?? "",
      chainageKm: t.chainageKm ?? "",
      towerHeightM: t.towerHeightM ?? "",
      foundationType: t.foundationType || "",
      village: t.village || "",
      district: t.district || "",
      accessStatus: t.accessStatus || "Clear",
      rowClearanceStatus: t.rowClearanceStatus || "Approved",
      materialAvailability: t.materialAvailability || "Available",
      remarks: "",
      isStartAp: Boolean(t.isStartAp),
      isEndAp: Boolean(t.isEndAp),
    });
    setShowForm(true);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteTower(deleteTarget.mappingId, {
      onSuccess: () => {
        setDeleteTarget(null);
        setFeedback({ type: "success", message: "Tower removed from section successfully." });
      },
      onError: (err) => {
        setDeleteTarget(null);
        setFeedback({ type: "error", message: err.message });
      },
    });
  };

  return (
    <div className="stack-gap">
      <div className="page-header">
        <h1 className="page-header__title">Tower Manage</h1>
        <p className="page-header__subtitle">Add and browse towers in a section</p>
      </div>

      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title="Add Section Tower"
        subtitle="Choose a section and enter tower details"
      >
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="projectId">Project *</label>
              <select
                id="projectId"
                name="projectId"
                className="form-select"
                value={projectId}
                onChange={(e) => {
                  setProjectId(e.target.value);
                  setSectionId("");
                }}
                required
              >
                <option value="">Select Project</option>
                {projects.map((p) => (
                  <option key={p.projectId} value={p.projectId}>
                    {p.projectName}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="sectionId">Section *</label>
              <select
                id="sectionId"
                name="sectionId"
                className="form-select"
                value={sectionId}
                onChange={(e) => setSectionId(e.target.value)}
                disabled={!projectId}
                required
              >
                <option value="">
                  {projectId ? "Select Section" : "Select a Project first"}
                </option>
                {sectionOptions.map((s) => (
                  <option key={s.sectionId} value={s.sectionId}>
                    {s.sectionName}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="towerNumber">Tower Number *</label>
              <input
                id="towerNumber"
                name="towerNumber"
                className="form-input"
                value={tower.towerNumber}
                onChange={handleTowerChange}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="towerName">Tower Name</label>
              <input
                id="towerName"
                name="towerName"
                className="form-input"
                value={tower.towerName}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="towerType">Tower Type</label>
              <input
                id="towerType"
                name="towerType"
                className="form-input"
                value={tower.towerType}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="towerCategory">Tower Category</label>
              <input
                id="towerCategory"
                name="towerCategory"
                className="form-input"
                value={tower.towerCategory}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="sequenceNumber">Sequence Number</label>
              <input
                id="sequenceNumber"
                name="sequenceNumber"
                type="number"
                className="form-input"
                value={tower.sequenceNumber}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="chainageKm">Chainage (km)</label>
              <input
                id="chainageKm"
                name="chainageKm"
                type="number"
                step="0.01"
                className="form-input"
                value={tower.chainageKm}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="towerHeightM">Height (m)</label>
              <input
                id="towerHeightM"
                name="towerHeightM"
                type="number"
                step="0.01"
                className="form-input"
                value={tower.towerHeightM}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="foundationType">Foundation Type</label>
              <input
                id="foundationType"
                name="foundationType"
                className="form-input"
                value={tower.foundationType}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="village">Village</label>
              <input
                id="village"
                name="village"
                className="form-input"
                value={tower.village}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="district">District</label>
              <input
                id="district"
                name="district"
                className="form-input"
                value={tower.district}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="accessStatus">Access Status</label>
              <select
                id="accessStatus"
                name="accessStatus"
                className="form-select"
                value={tower.accessStatus}
                onChange={handleTowerChange}
              >
                <option value="Clear">Clear</option>
                <option value="Blocked">Blocked</option>
                <option value="Restricted">Restricted</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="rowClearanceStatus">ROW Clearance</label>
              <select
                id="rowClearanceStatus"
                name="rowClearanceStatus"
                className="form-select"
                value={tower.rowClearanceStatus}
                onChange={handleTowerChange}
              >
                <option value="Approved">Approved</option>
                <option value="Pending">Pending</option>
                <option value="Blocked">Blocked</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="materialAvailability">Material Availability</label>
              <select
                id="materialAvailability"
                name="materialAvailability"
                className="form-select"
                value={tower.materialAvailability}
                onChange={handleTowerChange}
              >
                <option value="Available">Available</option>
                <option value="Unavailable">Unavailable</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="routeSequence">Route Sequence</label>
              <input
                id="routeSequence"
                name="routeSequence"
                type="number"
                className="form-input"
                value={tower.routeSequence}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="anglePointNumber">Angle Point No</label>
              <input
                id="anglePointNumber"
                name="anglePointNumber"
                className="form-input"
                value={tower.anglePointNumber}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="deviationAngle">Deviation Angle</label>
              <input
                id="deviationAngle"
                name="deviationAngle"
                type="number"
                step="0.0001"
                className="form-input"
                value={tower.deviationAngle}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="latitude">Latitude</label>
              <input
                id="latitude"
                name="latitude"
                type="number"
                step="0.0000001"
                className="form-input"
                value={tower.latitude}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="longitude">Longitude</label>
              <input
                id="longitude"
                name="longitude"
                type="number"
                step="0.0000001"
                className="form-input"
                value={tower.longitude}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="elevationM">Elevation (m)</label>
              <input
                id="elevationM"
                name="elevationM"
                type="number"
                step="0.001"
                className="form-input"
                value={tower.elevationM}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field form-field--full">
              <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", paddingTop: "4px" }}>
                <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px" }}>
                  <input
                    type="checkbox"
                    checked={Boolean(tower.isAnglePoint)}
                    disabled={Boolean(editingMappingId)}
                    onChange={(e) => setTower((p) => ({ ...p, isAnglePoint: e.target.checked }))}
                  />
                  <span>Angle Point</span>
                </label>
                <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px" }}>
                  <input
                    type="checkbox"
                    checked={Boolean(tower.isStartAp)}
                    disabled={Boolean(editingMappingId)}
                    onChange={(e) => setTower((p) => ({ ...p, isStartAp: e.target.checked }))}
                  />
                  <span>Start AP</span>
                </label>
                <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px" }}>
                  <input
                    type="checkbox"
                    checked={Boolean(tower.isEndAp)}
                    disabled={Boolean(editingMappingId)}
                    onChange={(e) => setTower((p) => ({ ...p, isEndAp: e.target.checked }))}
                  />
                  <span>End AP</span>
                </label>
              </div>
            </div>

            <div className="form-field form-field--full">
              <label className="form-label" htmlFor="remarks">Remarks</label>
              <input
                id="remarks"
                name="remarks"
                className="form-input"
                value={tower.remarks}
                onChange={handleTowerChange}
              />
            </div>
          </div>

          <div className="form-actions">
            <Button variant="secondary" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={adding}>
              {adding ? "Saving..." : "Add Tower"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(viewingTower)}
        onClose={() => setViewingTower(null)}
        title={viewingTower ? `Tower ${viewingTower.towerNumber}` : "Tower Details"}
        subtitle={viewingTower?.sectionName ? `Section: ${viewingTower.sectionName}` : undefined}
      >
        {viewingTower && (
          <div className="gang-detail-grid">
            <div className="gang-detail-item">
              <span className="gang-detail-label">Tower Number</span>
              <span className="gang-detail-value">{viewingTower.towerNumber}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Tower Name</span>
              <span className="gang-detail-value">{viewingTower.towerName || "-"}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Type / Category</span>
              <span className="gang-detail-value">
                {viewingTower.towerType || "-"} / {viewingTower.towerCategory || "-"}
              </span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Sequence</span>
              <span className="gang-detail-value">{viewingTower.sequenceNumber ?? "-"}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Chainage (km)</span>
              <span className="gang-detail-value">{viewingTower.chainageKm ?? "-"}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Height (m)</span>
              <span className="gang-detail-value">{viewingTower.towerHeightM ?? "-"}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Foundation</span>
              <span className="gang-detail-value">{viewingTower.foundationType || "-"}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Location</span>
              <span className="gang-detail-value">
                {viewingTower.village || "-"}, {viewingTower.district || "-"}
              </span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Access Status</span>
              <span className="gang-detail-value">{viewingTower.accessStatus || "-"}</span>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Remove Tower?"
        message={`Are you sure you want to remove tower "${deleteTarget?.towerNumber}" from this section?`}
        isPending={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <StatusModal
        isOpen={Boolean(feedback)}
        type={feedback?.type || "success"}
        message={feedback?.message}
        onClose={() => setFeedback(null)}
      />

      <Card
        title="Section Towers"
        className="ui-card--fill"
        action={
          <div className="table-actions">
            <select
              className="form-select table-filter-select"
              aria-label="Filter towers by section"
              value={filterSectionId}
              onChange={(e) => {
                setFilterSectionId(e.target.value);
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
            {!showForm && (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={async () => {
                    try {
                      const blob = await towerService.downloadTemplate();
                      const url = window.URL.createObjectURL(blob);
                      const link = document.createElement("a");
                      link.href = url;
                      link.setAttribute("download", "section_towers_template.xlsx");
                      document.body.appendChild(link);
                      link.click();
                      link.remove();
                      window.URL.revokeObjectURL(url);
                    } catch (err) {
                      setFeedback({
                        type: "error",
                        message: err.message || "Failed to download template",
                      });
                    }
                  }}
                >
                  Download Template
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setImportProjectId(projectId || "");
                    setImportSectionId("");
                    setImportFile(null);
                    setShowImportModal(true);
                  }}
                >
                  Bulk Import
                </Button>
                <Button
                  onClick={() => {
                    setEditingMappingId(null);
                    setTower(INITIAL_TOWER_FORM);
                    setShowForm(true);
                  }}
                >
                  + Add Tower
                </Button>
              </>
            )}
          </div>
        }
      >
        {isLoadingTowers ? (
          <p>Loading towers...</p>
        ) : towers.length === 0 ? (
          <p>No towers found.</p>
        ) : (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Seq</th>
                    <th>Tower No</th>
                    <th>Tower Name</th>
                    <th>Section</th>
                    <th>Type</th>
                    <th>Village</th>
                    <th>Access</th>
                    <th className="actions-col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {towers.map((t) => (
                    <tr key={t.mappingId}>
                      <td>{t.sequenceNumber ?? "-"}</td>
                      <td>{t.towerNumber}</td>
                      <td>{t.towerName || "-"}</td>
                      <td>{t.sectionName || "-"}</td>
                      <td>{t.towerType || "-"}</td>
                      <td>{t.village || "-"}</td>
                      <td>{t.accessStatus || "-"}</td>
                      <td className="actions-col">
                        <div className="action-icons">
                          <ViewIconButton onClick={() => setViewingTower(t)} />
                          <EditIconButton onClick={() => openEdit(t)} />
                          <DeleteIconButton onClick={() => setDeleteTarget(t)} />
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

      {showImportModal && (
        <Modal
          isOpen={showImportModal}
          title="Bulk Import Section Towers"
          onClose={() => setShowImportModal(false)}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!importProjectId || !importSectionId || !importFile) {
                setFeedback({
                  type: "error",
                  message: "Please select Project, Section, and an Excel/CSV file.",
                });
                return;
              }
              setImporting(true);
              try {
                const res = await towerService.bulkImport(
                  importProjectId,
                  importSectionId,
                  importFile
                );
                setShowImportModal(false);
                setFeedback({
                  type: "success",
                  message: res?.message || "Towers imported successfully.",
                });
              } catch (err) {
                setFeedback({
                  type: "error",
                  message: err?.message || "Bulk import failed. All changes rolled back.",
                });
              } finally {
                setImporting(false);
              }
            }}
            style={{ display: "flex", flexDirection: "column", gap: "14px" }}
          >
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
                1. Project *
              </label>
              <select
                required
                value={importProjectId}
                onChange={(e) => {
                  setImportProjectId(e.target.value);
                  setImportSectionId("");
                }}
                style={{ width: "100%", padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
              >
                <option value="">Select Project</option>
                {projects.map((p) => (
                  <option key={p.projectId} value={p.projectId}>
                    {p.projectName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
                2. Section *
              </label>
              <select
                required
                disabled={!importProjectId}
                value={importSectionId}
                onChange={(e) => setImportSectionId(e.target.value)}
                style={{ width: "100%", padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
              >
                <option value="">
                  {importProjectId ? "Select Section" : "Select a Project first"}
                </option>
                {importSectionOptions.map((s) => (
                  <option key={s.sectionId} value={s.sectionId}>
                    {s.sectionName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
                3. Excel / CSV File (.xlsx, .csv) *
              </label>
              <input
                type="file"
                accept=".xlsx,.csv"
                required
                onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "8px" }}>
              <Button type="button" variant="secondary" onClick={() => setShowImportModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={importing}>
                {importing ? "Importing..." : "Start Import"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
