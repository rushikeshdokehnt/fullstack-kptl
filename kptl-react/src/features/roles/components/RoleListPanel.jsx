import { useState } from "react";
import { Card } from "../../../components/common/Card/Card";
import { Button } from "../../../components/common/Button/Button";

export function RoleListPanel({
  roles,
  isLoading,
  selectedRoleId,
  isAddMode,
  onSelectRole,
  onAddRoleClick,
}) {
  const [search, setSearch] = useState("");

  const filteredRoles = roles.filter((r) =>
    (r.role || r.roleName || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Card
      title={`Roles (${roles.length})`}
      className="ui-card--fill"
      action={<Button onClick={onAddRoleClick}>+ Add Role</Button>}
    >
      <input
        type="search"
        className="form-input rbac-search"
        placeholder="Search role..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {isLoading ? (
        <p className="rbac-empty">Loading roles...</p>
      ) : filteredRoles.length === 0 ? (
        <p className="rbac-empty">No roles found.</p>
      ) : (
        <div className="rbac-roles-list">
          {filteredRoles.map((role) => {
            const name = role.role || role.roleName;
            const isActive = !isAddMode && selectedRoleId === role.roleId;
            return (
              <button
                key={role.roleId}
                type="button"
                className={`rbac-role-item ${isActive ? "rbac-role-item--active" : ""}`}
                onClick={() => onSelectRole(role.roleId)}
              >
                <span className="rbac-role-name">{name}</span>
              </button>
            );
          })}
        </div>
      )}
    </Card>
  );
}
