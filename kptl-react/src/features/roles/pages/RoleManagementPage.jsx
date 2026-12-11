import { useEffect, useState } from "react";
import { Card } from "../../../components/common/Card/Card";
import { Button } from "../../../components/common/Button/Button";
import { StatusModal } from "../../../components/common/StatusModal/StatusModal";
import { RoleListPanel } from "../components/RoleListPanel";
import { UsecaseAccessTable } from "../components/UsecaseAccessTable";
import {
  useAddRoleUsecase,
  useRoleById,
  useRoles,
  useUpdateRoleUsecase,
} from "../hooks/useRoles";
import {
  buildAddRolePayload,
  buildUpdateRolePayload,
  createUncheckedUsecases,
  toggleAccessValue,
} from "../utils/roleUtils";
import "./RoleManagementPage.css";

export function RoleManagementPage() {
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [isAddMode, setIsAddMode] = useState(false);
  const [roleName, setRoleName] = useState("");
  const [editableUseCases, setEditableUseCases] = useState([]);

  const { data: rolesRes, isLoading: isLoadingRoles } = useRoles();
  const roles = Array.isArray(rolesRes?.data) ? rolesRes.data : [];

  // Default to first roleId when roles load
  useEffect(() => {
    if (!isAddMode && !selectedRoleId && roles.length > 0) {
      setSelectedRoleId(roles[0].roleId);
    }
  }, [roles, selectedRoleId, isAddMode]);

  const { data: roleDetailRes, isLoading: isLoadingDetail } = useRoleById(
    !isAddMode ? selectedRoleId : null
  );

  useEffect(() => {
    if (isAddMode) return;
    const detailList = Array.isArray(roleDetailRes?.data) ? roleDetailRes.data : [];
    const detail = detailList[0];
    if (detail) {
      setRoleName(detail.role || detail.roleName || "");
      setEditableUseCases(detail.useCases || []);
    }
  }, [roleDetailRes, isAddMode]);

  const {
    mutate: createRole,
    isPending: isCreating,
    isSuccess: isCreateSuccess,
    isError: isCreateError,
    error: createError,
    reset: resetCreate,
  } = useAddRoleUsecase();

  const {
    mutate: updateRole,
    isPending: isUpdating,
    isSuccess: isUpdateSuccess,
    isError: isUpdateError,
    error: updateError,
    reset: resetUpdate,
  } = useUpdateRoleUsecase();

  const handleSelectRole = (roleId) => {
    setIsAddMode(false);
    setSelectedRoleId(roleId);
    resetCreate();
    resetUpdate();
  };

  const handleAddRoleClick = () => {
    setIsAddMode(true);
    setRoleName("");
    const baseUsecases =
      editableUseCases.length > 0 ? editableUseCases : roles[0]?.useCases || [];
    setEditableUseCases(createUncheckedUsecases(baseUsecases));
    resetCreate();
    resetUpdate();
  };

  const handleCancel = () => {
    setIsAddMode(false);
    if (selectedRoleId) {
      const detailList = Array.isArray(roleDetailRes?.data) ? roleDetailRes.data : [];
      const detail = detailList[0];
      if (detail) {
        setRoleName(detail.role || detail.roleName || "");
        setEditableUseCases(detail.useCases || []);
      }
    }
    resetCreate();
    resetUpdate();
  };

  const handleToggle = (useCaseId, field) => {
    setEditableUseCases((prev) =>
      prev.map((uc) =>
        uc.useCaseId === useCaseId
          ? { ...uc, [field]: toggleAccessValue(uc[field]) }
          : uc
      )
    );
  };

  const handleToggleRow = (useCaseId, grantAll) => {
    const val = grantAll ? "Y" : "N";
    setEditableUseCases((prev) =>
      prev.map((uc) =>
        uc.useCaseId === useCaseId
          ? {
              ...uc,
              readAccess: val,
              writeAccess: val,
              editAccess: val,
              deleteAccess: val,
            }
          : uc
      )
    );
  };

  const handleToggleAll = (visibleIds, grantAll) => {
    const val = grantAll ? "Y" : "N";
    const idSet = new Set(visibleIds);
    setEditableUseCases((prev) =>
      prev.map((uc) =>
        idSet.has(uc.useCaseId)
          ? {
              ...uc,
              readAccess: val,
              writeAccess: val,
              editAccess: val,
              deleteAccess: val,
            }
          : uc
      )
    );
  };

  const handleSave = () => {
    if (isAddMode) {
      if (!roleName.trim()) return;
      createRole(buildAddRolePayload(roleName, editableUseCases), {
        onSuccess: () => {
          setIsAddMode(false);
        },
      });
      return;
    }

    if (!selectedRoleId) return;
    updateRole(buildUpdateRolePayload(selectedRoleId, roleName, editableUseCases));
  };

  const isSaving = isCreating || isUpdating;

  return (
    <div className="stack-gap">
      <div className="page-header">
        <h1 className="page-header__title">Role &amp; Access Management</h1>
        <p className="page-header__subtitle">
          Create roles, assign usecases, and manage permissions (Read, Write, Edit, Delete)
        </p>
      </div>

      <div className="rbac-layout">
        <RoleListPanel
          roles={roles}
          isLoading={isLoadingRoles}
          selectedRoleId={selectedRoleId}
          isAddMode={isAddMode}
          onSelectRole={handleSelectRole}
          onAddRoleClick={handleAddRoleClick}
        />

        <Card
          title={isAddMode ? "Create Role" : "Manage Role"}
          subtitle="Define role details and assign access to usecases."
          className="ui-card--fill"
          action={
            <div className="table-actions">
              <Button variant="secondary" onClick={handleCancel}>
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={isSaving || (isAddMode && !roleName.trim())}
              >
                {isSaving ? "Saving..." : "Save Role"}
              </Button>
            </div>
          }
        >
          <StatusModal
            isOpen={isCreateSuccess || isUpdateSuccess || isCreateError || isUpdateError}
            type={isCreateError || isUpdateError ? "error" : "success"}
            message={
              isCreateError || isUpdateError
                ? createError?.message || updateError?.message || "Failed to save role."
                : isCreateSuccess
                  ? "Role created successfully."
                  : "Role permissions updated successfully."
            }
            onClose={() => {
              resetCreate();
              resetUpdate();
            }}
          />

          <div className="rbac-form-row">
            <div className="form-field">
              <label className="form-label" htmlFor="rbac-role-name">
                Role Name *
              </label>
              <input
                id="rbac-role-name"
                className="form-input"
                placeholder="Enter role name"
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                required
              />
            </div>
          </div>

          <UsecaseAccessTable
            useCases={editableUseCases}
            isLoading={!isAddMode && isLoadingDetail}
            onToggle={handleToggle}
            onToggleRow={handleToggleRow}
            onToggleAll={handleToggleAll}
          />
        </Card>
      </div>
    </div>
  );
}
