import "./Pagination.css";

function getPageItems(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i);
  }
  const items = [0];
  const start = Math.max(1, current - 1);
  const end = Math.min(total - 2, current + 1);

  if (start > 1) items.push("ellipsis-start");
  for (let i = start; i <= end; i++) items.push(i);
  if (end < total - 2) items.push("ellipsis-end");
  items.push(total - 1);
  return items;
}

export function Pagination({ page = 0, totalPages = 1, isLast = true, onPageChange }) {
  const safeTotal = Math.max(totalPages, 1);
  const items = getPageItems(page, safeTotal);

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

      {items.map((item) =>
        typeof item === "string" ? (
          <span key={item} style={{ padding: "0 6px", color: "#64748b", userSelect: "none" }}>
            ...
          </span>
        ) : (
          <button
            key={item}
            type="button"
            className={`ui-pagination__page ${item === page ? "ui-pagination__page--active" : ""}`}
            onClick={() => onPageChange(item)}
            aria-current={item === page ? "page" : undefined}
          >
            {item + 1}
          </button>
        )
      )}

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
