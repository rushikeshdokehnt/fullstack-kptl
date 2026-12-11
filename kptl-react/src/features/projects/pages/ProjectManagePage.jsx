import { useState } from "react";
import { Card } from "../../../components/common/Card/Card";
import { Button } from "../../../components/common/Button/Button";
import { Modal } from "../../../components/common/Modal/Modal";
import { StatusModal } from "../../../components/common/StatusModal/StatusModal";
import { Pagination } from "../../../components/common/Pagination/Pagination";
import { SectionManagePage } from "../../sections/pages/SectionManagePage";
import { TowerManagePage } from "../../towers/pages/TowerManagePage";
import { useAddProject, useProjects } from "../hooks/useProjects";
import { INITIAL_PROJECT_FORM, buildProjectPayload } from "../utils/projectUtils";

const STEPS = [
  { id: "projects", number: 1, label: "Projects" },
  { id: "sections", number: 2, label: "Sections" },
  { id: "towers", number: 3, label: "Towers" },
];

export function ProjectManagePage() {
  const [activeStep, setActiveStep] = useState("projects");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(INITIAL_PROJECT_FORM);
  const [page, setPage] = useState(0);

  const { mutate, isPending, isSuccess, isError, error, reset } = useAddProject();
  const { data: projectsRes, isLoading: isLoadingProjects } = useProjects({ page, size: 10 });

  const pagedData = projectsRes?.data;
  const projects = pagedData?.content || [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    mutate(buildProjectPayload(form), {
      onSuccess: () => {
        setForm(INITIAL_PROJECT_FORM);
        setShowForm(false);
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
            onClose={() => {
              setShowForm(false);
              reset();
            }}
            title="Add New Project"
            subtitle="Enter project specifications"
          >
              {isError && (
                <div className="alert-banner alert-banner--error">
                  {error?.message || "Failed to create project."}
                </div>
              )}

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
                </div>

                <div className="form-actions">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setForm(INITIAL_PROJECT_FORM);
                      reset();
                    }}
                  >
                    Reset
                  </Button>
                  <Button type="submit" disabled={isPending}>
                    {isPending ? "Saving..." : "Create Project"}
                  </Button>
                </div>
              </form>
            </Modal>

          <StatusModal
            isOpen={isSuccess || isError}
            type={isError ? "error" : "success"}
            message={
              isError
                ? error?.message || "Failed to create project."
                : "Project created successfully."
            }
            onClose={reset}
          />

          <Card
            title="Projects"
            className="ui-card--fill"
            action={
              !showForm && (
                <Button onClick={() => setShowForm(true)}>+ Add Project</Button>
              )
            }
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
