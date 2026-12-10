import { useState } from "react";
import kptlLogo from "../../../assets/logo/KptlLogo.png";
import { NAVIGATION_GROUPS } from "../../../config/navigation";
import { useAuth } from "../../../context/AuthContext";
import "./Sidebar.css";

export function Sidebar({ activePage, onSelectPage, isOpen, onClose }) {
  const { hasPermission } = useAuth();
  const [expandedGroups, setExpandedGroups] = useState({
    "project-manage": true,
  });

  const toggleExpand = (id) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelect = (id) => {
    onSelectPage(id);
    onClose?.();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? "sidebar-backdrop--open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? "sidebar--open" : ""}`}>
        <div className="sidebar__brand">
          <div className="sidebar__logo-wrap">
            <img src={kptlLogo} alt="KPTL Logo" className="sidebar__logo" />
          </div>
          <button
            type="button"
            className="sidebar__close-btn"
            onClick={onClose}
            aria-label="Close navigation"
          >
            ✕
          </button>
        </div>

        <nav className="sidebar__nav" aria-label="Main navigation">
          {NAVIGATION_GROUPS.map((group) => (
            <div key={group.groupLabel} className="sidebar__group">
              <div className="sidebar__group-label">{group.groupLabel}</div>

              {group.items
                .filter((item) => hasPermission(item.permission))
                .map((item) => {
                  const hasChildren = Array.isArray(item.children) && item.children.length > 0;
                  const isExpanded = !!expandedGroups[item.id];
                  const isActive = activePage === item.id;

                  return (
                    <div key={item.id}>
                      <button
                        type="button"
                        className={`sidebar__item-btn ${
                          isActive ? "sidebar__item-btn--active" : ""
                        }`}
                        onClick={() => {
                          handleSelect(item.id);
                          if (hasChildren && !isExpanded) {
                            toggleExpand(item.id);
                          }
                        }}
                      >
                        <span>{item.label}</span>
                        {hasChildren && (
                          <span
                            className={`sidebar__chevron ${
                              isExpanded ? "sidebar__chevron--open" : ""
                            }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleExpand(item.id);
                            }}
                          >
                            ▶
                          </span>
                        )}
                      </button>

                      {hasChildren && isExpanded && (
                        <div className="sidebar__children">
                          {item.children
                            .filter((child) => hasPermission(child.permission))
                            .map((child) => (
                              <button
                                key={child.id}
                                type="button"
                                className={`sidebar__child-btn ${
                                  activePage === child.id ? "sidebar__child-btn--active" : ""
                                }`}
                                onClick={() => handleSelect(child.id)}
                              >
                                {child.label}
                              </button>
                            ))}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
