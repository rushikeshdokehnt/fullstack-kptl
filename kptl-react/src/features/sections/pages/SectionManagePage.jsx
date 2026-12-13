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
import { useProjectDropdown } from "../../projects/hooks/useProjects";
import {
  useAddSection,
  useDeleteSection,
  useSections,
  useUpdateSection,
} from "../hooks/useSections";
import { INITIAL_SECTION_FORM, buildSectionPayload } from "../utils/sectionUtils";

export function SectionManagePage() {
  const [showForm, setShowForm] = useState(false);
  const [viewingSection, setViewingSection] = useState(null);
  const [editingSectionId, setEditingSectionId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(INITIAL_SECTION_FORM);
  const [filterProjectId, setFilterProjectId] = useState("");
  const [page, setPage] = useState(0);
  const [feedback, setFeedback] = useState(null);

  const { data: projectDropdownRes } = useProjectDropdown();
  const projectOptions = projectDropdownRes?.data || [];

  const { mutate: addSection, isPending: adding } = useAddSection();
  const { mutate: updateSection, isPending: updating } = useUpdateSection();
  const { mutate: deleteSection, isPending: deleting } = useDeleteSection();
  const { data: sectionsRes, isLoading: isLoadingSections } = useSections({
    projectId: filterProjectId || undefined,
    page,
    size: 10,
  });

  const pagedData = sectionsRes?.data;
  const sections = pagedData?.content || [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const openAdd = () => {
    setEditingSectionId(null);
    setForm(INITIAL_SECTION_FORM);
    setShowForm(true);
  };

  const openEdit = (s) => {
    setEditingSectionId(s.sectionId);
    setForm({
      projectId: s.projectId || "",
      sectionName: s.sectionName || "",
      sectionNumber: s.sectionNumber ?? "",
      fromApId: s.fromApId || "",
      toApId: s.toApId || "",
      sectionLengthKm: s.sectionLengthKm ?? "",
      plannedStartDate: s.plannedStartDate ? s.plannedStartDate.slice(0, 10) : "",
      plannedEndDate: s.plannedEndDate ? s.plannedEndDate.slice(0, 10) : "",
      priority: s.priority ?? "",
      stringingStatus: s.stringingStatus || "NOT_STARTED",
      remark: s.remark || "",
    });
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingSectionId) {
      const payload = buildSectionPayload(form)[0];
      updateSection(
        { sectionId: editingSectionId, payload },
        {
          onSuccess: () => {
            setShowForm(false);
            setFeedback({ type: "success", message: "Section updated successfully." });
          },
          onError: (err) => setFeedback({ type: "error", message: err.message }),
        }
      );
    } else {
      addSection(buildSectionPayload(form), {
        onSuccess: () => {
          setForm(INITIAL_SECTION_FORM);
          setShowForm(false);
          setFeedback({ type: "success", message: "Section created successfully." });
        },
        onError: (err) => setFeedback({ type: "error", message: err.message }),
      });
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteSection(deleteTarget.sectionId, {
      onSuccess: () => {
        setDeleteTarget(null);
        setFeedback({ type: "success", message: "Section deleted successfully." });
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
        <h1 className="page-header__title">Section Manage</h1>
        <p className="page-header__subtitle">Add and browse sections under a project</p>
      </div>

      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title={editingSectionId ? "Edit Section" : "Add New Section"}
        subtitle="Choose a project and enter section details"
      >
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="projectId">Project *</label>
              <select
                id="projectId"
                name="projectId"
                className="form-select"
                value={form.projectId}
                onChange={handleChange}
                disabled={Boolean(editingSectionId)}
                required
              >
                <option value="">Select Project</option>
                {projectOptions.map((p) => (
                  <option key={p.projectId} value={p.projectId}>
                    {p.projectName}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="sectionName">Section Name *</label>
              <input
                id="sectionName"
                name="sectionName"
                className="form-input"
                value={form.sectionName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="sectionNumber">Section Number</label>
              <input
                id="sectionNumber"
                name="sectionNumber"
                type="number"
                className="form-input"
                value={form.sectionNumber}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="sectionLengthKm">Section Length (km)</label>
              <input
                id="sectionLengthKm"
                name="sectionLengthKm"
                type="number"
                step="0.01"
                className="form-input"
                value={form.sectionLengthKm}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="priority">Priority</label>
              <input
                id="priority"
                name="priority"
                type="number"
                className="form-input"
                value={form.priority}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="stringingStatus">Stringing Status</label>
              <select
                id="stringingStatus"
                name="stringingStatus"
                className="form-select"
                value={form.stringingStatus}
                onChange={handleChange}
              >
                <option value="NOT_STARTED">NOT_STARTED</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="COMPLETED">COMPLETED</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="plannedStartDate">Planned Start Date</label>
              <input
                id="plannedStartDate"
                name="plannedStartDate"
                type="date"
                className="form-input"
                value={form.plannedStartDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="plannedEndDate">Planned End Date</label>
              <input
                id="plannedEndDate"
                name="plannedEndDate"
                type="date"
                className="form-input"
                value={form.plannedEndDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-field form-field--full">
              <label className="form-label" htmlFor="remark">Remark</label>
              <textarea
                id="remark"
                name="remark"
                rows={2}
                className="form-textarea"
                value={form.remark}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-actions">
            <Button variant="secondary" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={adding || updating}>
              {adding || updating
                ? "Saving..."
                : editingSectionId
                  ? "Update Section"
                  : "Create Section"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(viewingSection)}
        onClose={() => setViewingSection(null)}
        title={viewingSection ? viewingSection.sectionName : "Section Details"}
        subtitle={viewingSection?.projectName ? `Project: ${viewingSection.projectName}` : undefined}
      >
        {viewingSection && (
          <div className="gang-detail-grid">
            <div className="gang-detail-item">
              <span className="gang-detail-label">Section Number</span>
              <span className="gang-detail-value">{viewingSection.sectionNumber ?? "-"}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Section Name</span>
              <span className="gang-detail-value">{viewingSection.sectionName}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Project</span>
              <span className="gang-detail-value">{viewingSection.projectName || "-"}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Length</span>
              <span className="gang-detail-value">
                {viewingSection.sectionLengthKm ? `${viewingSection.sectionLengthKm} km` : "-"}
              </span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Priority</span>
              <span className="gang-detail-value">{viewingSection.priority ?? "-"}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Stringing Status</span>
              <span className="gang-detail-value">{viewingSection.stringingStatus || "-"}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Remark</span>
              <span className="gang-detail-value">{viewingSection.remark || "-"}</span>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Section?"
        message={`Deleting "${deleteTarget?.sectionName}" will also delete its respective Towers. Do you want to proceed?`}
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
        title="Sections"
        className="ui-card--fill"
        action={
          <div className="table-actions">
            <select
              className="form-select table-filter-select"
              aria-label="Filter sections by project"
              value={filterProjectId}
              onChange={(e) => {
                setFilterProjectId(e.target.value);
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
            {!showForm && <Button onClick={openAdd}>+ Add Section</Button>}
          </div>
        }
      >
        {isLoadingSections ? (
          <p>Loading sections...</p>
        ) : sections.length === 0 ? (
          <p>No sections found.</p>
        ) : (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Section Name</th>
                    <th>Project</th>
                    <th>Length (km)</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th className="actions-col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sections.map((s) => (
                    <tr key={s.sectionId}>
                      <td>{s.sectionNumber ?? "-"}</td>
                      <td>{s.sectionName}</td>
                      <td>{s.projectName || "-"}</td>
                      <td>{s.sectionLengthKm ?? "-"}</td>
                      <td>{s.priority ?? "-"}</td>
                      <td>{s.stringingStatus || "-"}</td>
                      <td className="actions-col">
                        <div className="action-icons">
                          <ViewIconButton onClick={() => setViewingSection(s)} />
                          <EditIconButton onClick={() => openEdit(s)} />
                          <DeleteIconButton onClick={() => setDeleteTarget(s)} />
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
