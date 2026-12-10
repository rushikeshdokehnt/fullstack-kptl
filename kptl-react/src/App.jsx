import { useState } from "react";
import { MainLayout } from "./components/layout/MainLayout";
import { PermissionGate } from "./components/common/PermissionGate/PermissionGate";
import { ProjectManagePage } from "./features/projects/components/ProjectManagePage";
import { SectionManagePage } from "./features/sections/components/SectionManagePage";
import { TowerManagePage } from "./features/towers/components/TowerManagePage";

export function App() {
  const [activePage, setActivePage] = useState("project-manage");

  const renderPage = () => {
    switch (activePage) {
      case "section-manage":
        return (
          <PermissionGate permission="SECTION_MANAGE">
            <SectionManagePage />
          </PermissionGate>
        );
      case "tower-manage":
        return (
          <PermissionGate permission="TOWER_MANAGE">
            <TowerManagePage />
          </PermissionGate>
        );
      case "project-manage":
      default:
        return (
          <PermissionGate permission="PROJECT_MANAGE">
            <ProjectManagePage />
          </PermissionGate>
        );
    }
  };

  return (
    <MainLayout activePage={activePage} onSelectPage={setActivePage}>
      {renderPage()}
    </MainLayout>
  );
}

export default App;
