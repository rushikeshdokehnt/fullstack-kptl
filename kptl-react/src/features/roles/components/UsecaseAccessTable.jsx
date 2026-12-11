import { useState } from "react";
import { getPermissionSummary, isAccessGranted } from "../utils/roleUtils";

const ACCESS_COLUMNS = [
  { key: "readAccess", label: "Read" },
  { key: "writeAccess", label: "Write" },
  { key: "editAccess", label: "Edit" },
  { key: "deleteAccess", label: "Delete" },
];

function isRowAllGranted(uc) {
  return ACCESS_COLUMNS.every((col) => isAccessGranted(uc[col.key]));
}

export function UsecaseAccessTable({
  useCases,
  isLoading,
  onToggle,
  onToggleRow,
  onToggleAll,
}) {
  const [search, setSearch] = useState("");

  const filtered = useCases.filter((uc) =>
    (uc.useCases || uc.useCaseName || "").toLowerCase().includes(search.toLowerCase())
  );

  const allSelected = filtered.length > 0 && filtered.every(isRowAllGranted);
  const summary = getPermissionSummary(useCases);

  return (
    <div className="rbac-usecase-section">
      <div className="rbac-usecase-toolbar">
        <h3 className="rbac-usecase-heading">Usecase Access</h3>
        <input
          type="search"
          className="form-input rbac-usecase-search"
          placeholder="Search usecase..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <p className="rbac-empty">Loading usecases...</p>
      ) : filtered.length === 0 ? (
        <p className="rbac-empty">No usecases found.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>
                  <label className="rbac-usecase-cell">
                    <input
                      type="checkbox"
                      className="rbac-checkbox"
                      checked={allSelected}
                      onChange={() => onToggleAll(filtered.map((uc) => uc.useCaseId), !allSelected)}
                      aria-label="Select all usecases"
                    />
                    <span>Usecase</span>
                  </label>
                </th>
                {ACCESS_COLUMNS.map((col) => (
                  <th key={col.key} className="rbac-th-center">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((uc) => {
                const rowChecked = isRowAllGranted(uc);
                const label = uc.useCases || uc.useCaseName || `UseCase #${uc.useCaseId}`;
                return (
                  <tr key={uc.useCaseId}>
                    <td>
                      <label className="rbac-usecase-cell">
                        <input
                          type="checkbox"
                          className="rbac-checkbox"
                          checked={rowChecked}
                          onChange={() => onToggleRow(uc.useCaseId, !rowChecked)}
                          aria-label={`Select all permissions for ${label}`}
                        />
                        <span>{label}</span>
                      </label>
                    </td>
                    {ACCESS_COLUMNS.map((col) => (
                      <td key={col.key} className="rbac-td-center">
                        <input
                          type="checkbox"
                          className="rbac-checkbox"
                          checked={isAccessGranted(uc[col.key])}
                          onChange={() => onToggle(uc.useCaseId, col.key)}
                          aria-label={`${label} ${col.label}`}
                        />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="rbac-summary-bar">
        <span>
          Selected Usecases: <strong className="rbac-summary-count">{summary.selected}</strong>
        </span>
        <div className="rbac-summary-pills">
          <span className="rbac-perm-pill">R:{summary.read}</span>
          <span className="rbac-perm-pill">W:{summary.write}</span>
          <span className="rbac-perm-pill">E:{summary.edit}</span>
          <span className="rbac-perm-pill">D:{summary.del}</span>
        </div>
      </div>
    </div>
  );
}
