import "./Card.css";

export function Card({ title, subtitle, action, children, className = "" }) {
  return (
    <section className={`ui-card ${className}`.trim()}>
      {(title || action) && (
        <header className="ui-card__header">
          <div>
            {title && <h2 className="ui-card__title">{title}</h2>}
            {subtitle && <p className="ui-card__subtitle">{subtitle}</p>}
          </div>
          {action && <div className="ui-card__action">{action}</div>}
        </header>
      )}
      <div className="ui-card__body">{children}</div>
    </section>
  );
}
