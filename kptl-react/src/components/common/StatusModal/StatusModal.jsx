import { Modal } from "../Modal/Modal";
import { Button } from "../Button/Button";
import "./StatusModal.css";

const ICON_MAP = {
  success: "✓",
  error: "✕",
  warning: "!",
};

const TITLE_MAP = {
  success: "Success",
  error: "Error",
  warning: "Warning",
};

export function StatusModal({ isOpen, type = "success", title, message, onClose }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title || TITLE_MAP[type]} size="sm">
      <div className="status-modal">
        <div className={`status-modal__icon status-modal__icon--${type}`}>
          {ICON_MAP[type] || ICON_MAP.success}
        </div>
        <h3 className="status-modal__title">{title || TITLE_MAP[type]}</h3>
        {message && <p className="status-modal__message">{message}</p>}
        <div className="status-modal__actions">
          <Button onClick={onClose}>OK</Button>
        </div>
      </div>
    </Modal>
  );
}
