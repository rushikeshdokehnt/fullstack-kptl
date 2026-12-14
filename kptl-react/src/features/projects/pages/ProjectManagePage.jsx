import { useState } from "react";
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
import { SectionManagePage } from "../../sections/pages/SectionManagePage";
import { TowerManagePage } from "../../towers/pages/TowerManagePage";
import { useVendorDropdown } from "../../vendors/hooks/useVendors";
import { DEFAULT_PROJECT_RULES, HARD_RULE_OPTIONS } from "../../rules/utils/ruleUtils";
import {
  useAddProject,
  useDeleteProject,
  useProjects,
  useUpdateProject,
} from "../hooks/useProjects";
import { INITIAL_PROJECT_FORM, buildProjectPayload } from "../utils/projectUtils";

const STEPS = [
  { id: "projects", number: 1, label: "Projects" },
  { id: "sections", number: 2, label: "Sections" },
  { id: "towers", number: 3, label: "Towers" },
];

export function ProjectManagePage() {
  const [activeStep, setActiveStep] = useState("projects");
  const [showForm, setShowForm] = useState(false);
  const [viewingProject, setViewingProject] = useState(null);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({ ...INITIAL_PROJECT_FORM, rules: DEFAULT_PROJECT_RULES });
  const [page, setPage] = useState(0);
  const [feedback, setFeedback] = useState(null);

  const { mutate: addProject, isPending: adding } = useAddProject();
  const { mutate: updateProject, isPending: updating } = useUpdateProject();
  const { mutate: deleteProject, isPending: deleting } = useDeleteProject();
  const { data: projectsRes, isLoading: isLoadingProjects } = useProjects({ page, size: 10 });
  const { data: vendorDropdownRes } = useVendorDropdown();
  const vendorOptions = vendorDropdownRes?.data || [];

  const pagedData = projectsRes?.data;
  const projects = pagedData?.content || [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleVendor = (vendorId) => {
    setForm((prev) => {
      const current = prev.vendorIds || [];
      const exists = current.includes(vendorId);
      return {
        ...prev,
        vendorIds: exists ? current.filter((id) => id !== vendorId) : [...current, vendorId],
      };
    });
  };

  const openAdd = () => {
    setEditingProjectId(null);
    setForm({ ...INITIAL_PROJECT_FORM, rules: DEFAULT_PROJECT_RULES });
    setShowForm(true);
  };

  const openEdit = (p) => {
    setEditingProjectId(p.projectId);
    setForm({
      projectName: p.projectName || "",
      projectCode: p.projectCode || "",
      clientName: p.clientName || "",
      projectManagerName: p.projectManagerName || "",
      voltageLevel: p.voltageLevel ?? "",
      lengthInKm: p.lengthInKm ?? "",
      state: p.state || "",
      district: p.district || "",
      startDate: p.startDate ? p.startDate.slice(0, 10) : "",
      targetCompletionDate: p.targetCompletionDate ? p.targetCompletionDate.slice(0, 10) : "",
      projectStatus: p.projectStatus || "PLANNED",
      vendorIds: (p.vendors || []).map((v) => v.vendorId),
    });
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = buildProjectPayload(form);
    if (editingProjectId) {
      updateProject(
        { projectId: editingProjectId, payload },
        {
          onSuccess: () => {
            setShowForm(false);
            setFeedback({ type: "success", message: "Project updated successfully." });
          },
          onError: (err) => setFeedback({ type: "error", message: err.message }),
        }
      );
    } else {
      addProject(payload, {
        onSuccess: () => {
          setForm(INITIAL_PROJECT_FORM);
          setShowForm(false);
          setFeedback({ type: "success", message: "Project created successfully." });
        },
        onError: (err) => setFeedback({ type: "error", message: err.message }),
      });
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteProject(deleteTarget.projectId, {
      onSuccess: () => {
        setDeleteTarget(null);
        setFeedback({ type: "success", message: "Project deleted successfully." });
      },
      onError: (err) => {
        setDeleteTarget(null);
        setFeedback({ type: "error", message: err.message });
      },
    });
  };

  return (
    <div className="stack-gap">
      <div className="stepper" role="tablist" aria-label="Project workflow steps">
        {STEPS.map((step, index) => (
          <div key={step.id} className="stepper__slot">
            <button
              type="button"
              role="tab"
              aria-selected={activeStep === step.id}
              className={`stepper__item ${activeStep === step.id ? "stepper__item--active" : ""}`}
              onClick={() => setActiveStep(step.id)}
            >
              <span className="stepper__circle">{step.number}</span>
              <span className="stepper__label">{step.label}</span>
            </button>
            {index < STEPS.length - 1 && <div className="stepper__line" />}
          </div>
        ))}
      </div>

      {activeStep === "sections" && <SectionManagePage />}
      {activeStep === "towers" && <TowerManagePage />}

      {activeStep === "projects" && (
        <>
          <div className="page-header">
            <h1 className="page-header__title">Project Manage</h1>
            <p className="page-header__subtitle">
              Browse and create transmission line projects
            </p>
          </div>

          <Modal
            isOpen={showForm}
            onClose={() => setShowForm(false)}
            title={editingProjectId ? "Edit Project" : "Add New Project"}
            subtitle="Enter project specifications"
          >
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label" htmlFor="projectName">Project Name *</label>
                  <input
                    id="projectName"
                    name="projectName"
                    className="form-input"
                    value={form.projectName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="projectCode">Project Code *</label>
                  <input
                    id="projectCode"
                    name="projectCode"
                    className="form-input"
                    value={form.projectCode}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-field form-field--full">
                  <label className="form-label">Assign Vendors</label>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "10px",
                      padding: "10px 12px",
                      border: "1px solid var(--border-color)",
                      borderRadius: "var(--radius-sm)",
                      backgroundColor: "var(--bg-canvas)",
                    }}
                  >
                    {vendorOptions.length === 0 ? (
                      <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                        No vendors available
                      </span>
                    ) : (
                      vendorOptions.map((v) => (
                        <label
                          key={v.vendorId}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            fontSize: "13px",
                            cursor: "pointer",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={(form.vendorIds || []).includes(v.vendorId)}
                            onChange={() => toggleVendor(v.vendorId)}
                          />
                          <span>{v.vendorName}</span>
                        </label>
                      ))
                    )}
                  </div>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="clientName">Client Name</label>
                  <input
                    id="clientName"
                    name="clientName"
                    className="form-input"
                    value={form.clientName}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="projectManagerName">Project Manager</label>
                  <input
                    id="projectManagerName"
                    name="projectManagerName"
                    className="form-input"
                    value={form.projectManagerName}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="voltageLevel">Voltage Level (kV)</label>
                  <input
                    id="voltageLevel"
                    name="voltageLevel"
                    type="number"
                    className="form-input"
                    value={form.voltageLevel}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="lengthInKm">Length (km)</label>
                  <input
                    id="lengthInKm"
                    name="lengthInKm"
                    type="number"
                    step="0.01"
                    className="form-input"
                    value={form.lengthInKm}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="state">State</label>
                  <input
                    id="state"
                    name="state"
                    className="form-input"
                    value={form.state}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="district">District</label>
                  <input
                    id="district"
                    name="district"
                    className="form-input"
                    value={form.district}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="projectStatus">Status</label>
                  <select
                    id="projectStatus"
                    name="projectStatus"
                    className="form-select"
                    value={form.projectStatus}
                    onChange={handleChange}
                  >
                    <option value="PLANNED">PLANNED</option>
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="ON_HOLD">ON_HOLD</option>
                    <option value="COMPLETED">COMPLETED</option>
                  </select>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="startDate">Start Date</label>
                  <input
                    id="startDate"
                    name="startDate"
                    type="date"
                    className="form-input"
                    value={form.startDate}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="targetCompletionDate">Target Completion</label>
                  <input
                    id="targetCompletionDate"
                    name="targetCompletionDate"
                    type="date"
                    className="form-input"
                    value={form.targetCompletionDate}
                    onChange={handleChange}
                  />
                </div>

                {!editingProjectId && (
                  <div className="form-field form-field--full">
                    <label className="form-label">Project Hard Rules (Optional — editable later in Rule Engine)</label>
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "10px",
                        padding: "10px 12px",
                        border: "1px solid var(--border-color)",
                        borderRadius: "var(--radius-sm)",
                        backgroundColor: "var(--bg-canvas)",
                      }}
                    >
                      {HARD_RULE_OPTIONS.map((opt) => (
                        <label
                          key={opt.key}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            fontSize: "12.5px",
                            cursor: "pointer",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(form.rules?.[opt.key])}
                            onChange={(e) =>
                              setForm((prev) => ({
                                ...prev,
                                rules: { ...(prev.rules || DEFAULT_PROJECT_RULES), [opt.key]: e.target.checked },
                              }))
                            }
                          />
                          <span>{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="form-actions">
                <Button variant="secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={adding || updating}>
                  {adding || updating
                    ? "Saving..."
                    : editingProjectId
                      ? "Update Project"
                      : "Create Project"}
                </Button>
              </div>
            </form>
          </Modal>

          <Modal
            isOpen={Boolean(viewingProject)}
            onClose={() => setViewingProject(null)}
            title={viewingProject ? viewingProject.projectName : "Project Details"}
            subtitle={viewingProject?.projectCode ? `Code: ${viewingProject.projectCode}` : undefined}
          >
            {viewingProject && (
              <div className="gang-detail-grid">
                <div className="gang-detail-item">
                  <span className="gang-detail-label">Project Code</span>
                  <span className="gang-detail-value">{viewingProject.projectCode}</span>
                </div>
                <div className="gang-detail-item">
                  <span className="gang-detail-label">Project Name</span>
                  <span className="gang-detail-value">{viewingProject.projectName}</span>
                </div>
                <div className="gang-detail-item">
                  <span className="gang-detail-label">Client</span>
                  <span className="gang-detail-value">{viewingProject.clientName || "-"}</span>
                </div>
                <div className="gang-detail-item">
                  <span className="gang-detail-label">Project Manager</span>
                  <span className="gang-detail-value">{viewingProject.projectManagerName || "-"}</span>
                </div>
                <div className="gang-detail-item">
                  <span className="gang-detail-label">Voltage Level</span>
                  <span className="gang-detail-value">
                    {viewingProject.voltageLevel ? `${viewingProject.voltageLevel} kV` : "-"}
                  </span>
                </div>
                <div className="gang-detail-item">
                  <span className="gang-detail-label">Length</span>
                  <span className="gang-detail-value">
                    {viewingProject.lengthInKm ? `${viewingProject.lengthInKm} km` : "-"}
                  </span>
                </div>
                <div className="gang-detail-item">
                  <span className="gang-detail-label">Location</span>
                  <span className="gang-detail-value">
                    {viewingProject.district || "-"}, {viewingProject.state || "-"}
                  </span>
                </div>
                <div className="gang-detail-item">
                  <span className="gang-detail-label">Status</span>
                  <span className="gang-detail-value">{viewingProject.projectStatus || "-"}</span>
                </div>
                <div className="gang-detail-item">
                  <span className="gang-detail-label">Assigned Vendors</span>
                  <span className="gang-detail-value">
                    {(viewingProject.vendors || []).map((v) => v.vendorName).join(", ") || "-"}
                  </span>
                </div>
              </div>
            )}
          </Modal>

          <ConfirmModal
            isOpen={Boolean(deleteTarget)}
            title="Delete Project?"
            message={`Deleting "${deleteTarget?.projectName}" will also delete its respective Sections and Towers. Do you want to proceed?`}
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
            title="Projects"
            className="ui-card--fill"
            action={!showForm && <Button onClick={openAdd}>+ Add Project</Button>}
          >
            {isLoadingProjects ? (
              <p>Loading projects...</p>
            ) : projects.length === 0 ? (
              <p>No projects found.</p>
            ) : (
              <>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Code</th>
                        <th>Name</th>
                        <th>Client</th>
                        <th>Voltage (kV)</th>
                        <th>Length (km)</th>
                        <th>State</th>
                        <th>Status</th>
                        <th className="actions-col">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {projects.map((p) => (
                        <tr key={p.projectId}>
                          <td>{p.projectCode}</td>
                          <td>{p.projectName}</td>
                          <td>{p.clientName || "-"}</td>
                          <td>{p.voltageLevel ?? "-"}</td>
                          <td>{p.lengthInKm ?? "-"}</td>
                          <td>{p.state || "-"}</td>
                          <td>{p.projectStatus || "-"}</td>
                          <td className="actions-col">
                            <div className="action-icons">
                              <ViewIconButton onClick={() => setViewingProject(p)} />
                              <EditIconButton onClick={() => openEdit(p)} />
                              <DeleteIconButton onClick={() => setDeleteTarget(p)} />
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
        </>
      )}

      <Card className="stepper-footer">
        <div className="stepper-footer__actions">
          <Button
            variant="secondary"
            disabled={activeStep === "projects"}
            onClick={() => {
              const idx = STEPS.findIndex((s) => s.id === activeStep);
              if (idx > 0) setActiveStep(STEPS[idx - 1].id);
            }}
          >
            ← Previous
          </Button>
          <Button
            disabled={activeStep === "towers"}
            onClick={() => {
              const idx = STEPS.findIndex((s) => s.id === activeStep);
              if (idx < STEPS.length - 1) setActiveStep(STEPS[idx + 1].id);
            }}
          >
            Next →
          </Button>
        </div>
      </Card>
    </div>
  );
}
