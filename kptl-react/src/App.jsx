import { useState } from "react";
import { MainLayout } from "./components/layout/MainLayout";
import { PermissionGate } from "./components/common/PermissionGate/PermissionGate";
import { useAuth } from "./context/AuthContext";
import { LoginPage } from "./features/auth/pages/LoginPage";
import { ProjectManagePage } from "./features/projects/pages/ProjectManagePage";
import { RoleManagementPage } from "./features/roles/pages/RoleManagementPage";
import { VendorManagePage } from "./features/vendors/pages/VendorManagePage";
import { GangManagePage } from "./features/gangs/pages/GangManagePage";
import { RuleEnginePage } from "./features/rules/pages/RuleEnginePage";
import { ReadinessPage } from "./features/readiness/pages/ReadinessPage";
import { SectionManagePage } from "./features/sections/pages/SectionManagePage";
import { TowerManagePage } from "./features/towers/pages/TowerManagePage";

export function App() {
  const { isAuthenticated } = useAuth();
  const [activePage, setActivePage] = useState("project-manage");

  if (!isAuthenticated) {
    return <LoginPage />;
  }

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
      case "vendor-manage":
        return (
          <PermissionGate permission="VENDOR_MANAGE">
            <VendorManagePage />
          </PermissionGate>
        );
      case "gang-manage":
        return (
          <PermissionGate permission="GANG_MANAGE">
            <GangManagePage />
          </PermissionGate>
        );
      case "rule-engine":
        return (
          <PermissionGate permission="RULE_ENGINE">
            <RuleEnginePage />
          </PermissionGate>
        );
      case "readiness":
        return (
          <PermissionGate permission="READINESS">
            <ReadinessPage />
          </PermissionGate>
        );
      case "role-manage":
        return (
          <PermissionGate permission="ROLE_MANAGE">
            <RoleManagementPage />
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
