import { useState } from "react";
import { Card } from "../../../components/common/Card/Card";
import { Button } from "../../../components/common/Button/Button";
import { Modal } from "../../../components/common/Modal/Modal";
import { StatusModal } from "../../../components/common/StatusModal/StatusModal";
import { Pagination } from "../../../components/common/Pagination/Pagination";
import { useProjectDropdown } from "../../projects/hooks/useProjects";
import { useAddSection, useSections } from "../hooks/useSections";
import { INITIAL_SECTION_FORM, buildSectionPayload } from "../utils/sectionUtils";

export function SectionManagePage() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(INITIAL_SECTION_FORM);
  const [filterProjectId, setFilterProjectId] = useState("");
  const [page, setPage] = useState(0);

  const { data: projectDropdownRes } = useProjectDropdown();
  const projectOptions = projectDropdownRes?.data || [];

  const { mutate, isPending, isSuccess, isError, error, reset } = useAddSection();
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

  const handleSubmit = (e) => {
    e.preventDefault();
    mutate(buildSectionPayload(form), {
      onSuccess: () => {
        setForm(INITIAL_SECTION_FORM);
        setShowForm(false);
      },
    });
  };

  return (
    <div className="stack-gap">
      <div className="page-header">
        <h1 className="page-header__title">Section Manage</h1>
        <p className="page-header__subtitle">
          Add and browse sections under a project
        </p>
      </div>

      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          reset();
        }}
        title="Add New Section"
        subtitle="Choose a project and enter section details"
      >
          {isError && (
            <div className="alert-banner alert-banner--error">
              {error?.message || "Failed to create section."}
            </div>
          )}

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
            <Button
              variant="secondary"
              onClick={() => {
                setForm(INITIAL_SECTION_FORM);
                reset();
              }}
            >
              Reset
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Create Section"}
            </Button>
          </div>
        </form>
      </Modal>

      <StatusModal
        isOpen={isSuccess || isError}
        type={isError ? "error" : "success"}
        message={
          isError
            ? error?.message || "Failed to create section."
            : "Section created successfully."
        }
        onClose={reset}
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
            {!showForm && (
              <Button onClick={() => setShowForm(true)}>+ Add Section</Button>
            )}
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
