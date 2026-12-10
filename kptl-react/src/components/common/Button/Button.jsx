import "./Button.css";

export function Button({
  variant = "primary",
  type = "button",
  disabled = false,
  onClick,
  children,
  className = "",
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`ui-btn ui-btn--${variant} ${className}`.trim()}
    >
      {children}
    </button>
  );
}
