import { useState } from "react";
import aiIcon from "../../../assets/icons/AIIcon.png";
import notificationBell from "../../../assets/icons/NotificationBell.png";
import { useAuth } from "../../../context/AuthContext";
import { useProjectDropdown } from "../../../features/projects/hooks/useProjects";
import "./Navbar.css";

export function Navbar({ onOpenSidebar }) {
  const { user, logout } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const { data: projectDropdownRes } = useProjectDropdown();
  const projects = projectDropdownRes?.data || [];

  return (
    <header className="navbar">
      <div className="navbar__left">
        <button
          type="button"
          className="navbar__menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation"
        >
          ☰
        </button>

        <select className="navbar__context-select" aria-label="Project scope" defaultValue="all">
          <option value="all">All Active Projects</option>
          {projects.map((p) => (
            <option key={p.projectId} value={p.projectId}>
              {p.projectName}
            </option>
          ))}
        </select>

        <input
          type="search"
          className="navbar__search"
          placeholder="Search project, section, tower..."
          aria-label="Search"
        />
      </div>

      <div className="navbar__right">
        <span className="navbar__status-pill">
          <span className="navbar__status-dot" />
          Local API Connected
        </span>

        <button
          type="button"
          className="navbar__icon-btn"
          title="AI Assistant"
          aria-label="AI Assistant"
          onClick={() => window.dispatchEvent(new CustomEvent("open-ai-chat"))}
        >
          <img src={aiIcon} alt="AI" className="navbar__icon-img" />
        </button>

        <button
          type="button"
          className="navbar__icon-btn"
          title="Notifications"
          aria-label="Notifications"
        >
          <img src={notificationBell} alt="Notifications" className="navbar__icon-img" />
        </button>

        <div className="navbar__user">
          <div className="navbar__avatar">{user.initials}</div>
          <span className="navbar__user-name">{user.name}</span>
          <button
            type="button"
            className="navbar__icon-btn"
            onClick={() => setShowLogoutConfirm(true)}
            title="Logout"
            aria-label="Logout"
          >
            ⏻
          </button>
        </div>
      </div>

      {showLogoutConfirm && (
        <div className="navbar__logout-backdrop" onClick={() => setShowLogoutConfirm(false)}>
          <div className="navbar__logout-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="navbar__logout-title">Are you sure you want to logout?</h3>
            <p className="navbar__logout-quote">“Wishing you a happy and productive day ahead!”</p>
            <div className="navbar__logout-actions">
              <button type="button" className="navbar__logout-cancel" onClick={() => setShowLogoutConfirm(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="navbar__logout-confirm"
                onClick={() => {
                  setShowLogoutConfirm(false);
                  logout();
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
