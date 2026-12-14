import { useState } from "react";
import { Card } from "../../../components/common/Card/Card";
import { Pagination } from "../../../components/common/Pagination/Pagination";
import { useProjectDropdown } from "../../projects/hooks/useProjects";
import { useApToApStringing } from "../hooks/useStringing";

export function ApToApStringingPage() {
  const [projectId, setProjectId] = useState("");
  const [readyOnly, setReadyOnly] = useState(false);
  const [page, setPage] = useState(0);

  const { data: projectsRes } = useProjectDropdown();
  const projectOptions = projectsRes?.data || [];

  const { data: stringingRes, isLoading } = useApToApStringing({
    projectId: projectId || undefined,
    readyOnly,
    page,
    size: 10,
  });

  const pagedData = stringingRes?.data;
  const sections = pagedData?.content || [];

  return (
    <div className="stack-gap">
      <div className="page-header">
        <h1 className="page-header__title">AP to AP Stringing</h1>
        <p className="page-header__subtitle">
          Track section-level readiness for stringing (Foundation &amp; Erection completion)
        </p>
      </div>

      <Card
        title="AP-to-AP Sections"
        className="ui-card--fill"
        action={
          <div className="table-actions">
            <select
              className="form-select table-filter-select"
              aria-label="Filter by stringing readiness"
              value={readyOnly ? "READY" : "ALL"}
              onChange={(e) => {
                setReadyOnly(e.target.value === "READY");
                setPage(0);
              }}
            >
              <option value="ALL">All Sections</option>
              <option value="READY">Ready for Stringing</option>
            </select>
            <select
              className="form-select table-filter-select"
              aria-label="Filter by project"
              value={projectId}
              onChange={(e) => {
                setProjectId(e.target.value);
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
          </div>
        }
      >
        {isLoading ? (
          <p>Loading sections...</p>
        ) : sections.length === 0 ? (
          <p>No sections found.</p>
        ) : (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Section</th>
                    <th>Project</th>
                    <th>Length (km)</th>
                    <th>Total Towers</th>
                    <th>Foundation Pending</th>
                    <th>Erection Pending</th>
                    <th>Stringing Readiness</th>
                  </tr>
                </thead>
                <tbody>
                  {sections.map((sec) => (
                    <tr key={sec.sectionId}>
                      <td>{sec.sectionName}</td>
                      <td>{sec.projectName || "-"}</td>
                      <td>{sec.sectionLengthKm ?? "-"}</td>
                      <td>{sec.totalTowers}</td>
                      <td>{sec.foundationPending}</td>
                      <td>{sec.erectionPending}</td>
                      <td>
                        {sec.readyForStringing ? "Ready for Stringing" : "Pending Erection"}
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
