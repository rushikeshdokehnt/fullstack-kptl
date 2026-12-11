import { useState } from "react";
import { Modal } from "../../../components/common/Modal/Modal";
import { Button } from "../../../components/common/Button/Button";

export function RoleCreateModal({ isOpen, onClose, onSubmit, isPending, isError, error }) {
  const [roleName, setRoleName] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!roleName.trim()) return;
    onSubmit(
      { roleName: roleName.trim(), useCases: [] },
      {
        onSuccess: () => {
          setRoleName("");
          onClose();
        },
      }
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Role"
      subtitle="Add a role to configure RBAC permissions"
    >
      {isError && (
        <div className="alert-banner alert-banner--error">
          {error?.message || "Failed to create role."}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-field">
          <label className="form-label" htmlFor="newRoleName">
            Role Name *
          </label>
          <input
            id="newRoleName"
            className="form-input"
            placeholder="e.g. Site Engineer"
            value={roleName}
            onChange={(e) => setRoleName(e.target.value)}
            required
          />
        </div>

        <div className="form-actions">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Creating..." : "Create Role"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
