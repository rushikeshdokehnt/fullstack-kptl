import { Modal } from "../Modal/Modal";
import { Button } from "../Button/Button";
import "../StatusModal/StatusModal.css";

export function ConfirmModal({
  isOpen,
  title = "Confirm Delete",
  message,
  confirmLabel = "Delete",
  isPending = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onCancel} title={title} size="sm">
      <div className="status-modal">
        <div className="status-modal__icon status-modal__icon--warning">!</div>
        <h3 className="status-modal__title">{title}</h3>
        {message && <p className="status-modal__message">{message}</p>}
        <div className="form-actions" style={{ justifyContent: "center" }}>
          <Button variant="secondary" onClick={onCancel} disabled={isPending}>
            Cancel
          </Button>
          <Button onClick={onConfirm} disabled={isPending}>
            {isPending ? "Deleting..." : confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
