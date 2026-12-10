import "./Pagination.css";

export function Pagination({ page = 0, totalPages = 1, isLast = true, onPageChange }) {
  const safeTotal = Math.max(totalPages, 1);
  const pages = Array.from({ length: safeTotal }, (_, i) => i);

  return (
    <div className="ui-pagination" role="navigation" aria-label="Table pagination">
      <button
        type="button"
        className="ui-pagination__arrow"
        disabled={page === 0}
        onClick={() => onPageChange(Math.max(0, page - 1))}
        aria-label="Previous page"
      >
        ‹
      </button>

      {pages.map((p) => (
        <button
          key={p}
          type="button"
          className={`ui-pagination__page ${p === page ? "ui-pagination__page--active" : ""}`}
          onClick={() => onPageChange(p)}
          aria-current={p === page ? "page" : undefined}
        >
          {p + 1}
        </button>
      ))}

      <button
        type="button"
        className="ui-pagination__arrow"
        disabled={isLast || page >= safeTotal - 1}
        onClick={() => onPageChange(page + 1)}
        aria-label="Next page"
      >
        ›
      </button>
    </div>
  );
}
