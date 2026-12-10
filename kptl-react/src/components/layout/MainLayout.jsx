import { useState } from "react";
import { Sidebar } from "./Sidebar/Sidebar";
import { Navbar } from "./Navbar/Navbar";
import "./MainLayout.css";

export function MainLayout({ activePage, onSelectPage, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onSelectPage={onSelectPage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="app-shell__main">
        <Navbar onOpenSidebar={() => setSidebarOpen(true)} />
        <main className="app-shell__content">{children}</main>
      </div>
    </div>
  );
}
