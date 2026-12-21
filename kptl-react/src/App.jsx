import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { MainLayout } from "./components/layout/MainLayout";
import { PermissionGate } from "./components/common/PermissionGate/PermissionGate";
import { useAuth } from "./context/AuthContext";
import { LoginPage } from "./features/auth/pages/LoginPage";
import { ProjectManagePage } from "./features/projects/pages/ProjectManagePage";
import { RoleManagementPage } from "./features/roles/pages/RoleManagementPage";
import { VendorManagePage } from "./features/vendors/pages/VendorManagePage";
import { GangManagePage } from "./features/gangs/pages/GangManagePage";
import { RuleEnginePage } from "./features/rules/pages/RuleEnginePage";
import { SevenDayPlanPage } from "./features/planning/pages/SevenDayPlanPage";
import { WeeklyBoardPage } from "./features/planning/pages/WeeklyBoardPage";
import { BaselineImportPage } from "./features/planning/pages/BaselineImportPage";
import { ChatWidget } from "./components/common/ChatWidget/ChatWidget";
import { TowerMapDashboardPage } from "./features/dashboard/pages/TowerMapDashboardPage";
import { ReadinessPage } from "./features/readiness/pages/ReadinessPage";
import { ApToApStringingPage } from "./features/stringing/pages/ApToApStringingPage";
import { SectionManagePage } from "./features/sections/pages/SectionManagePage";
import { TowerManagePage } from "./features/towers/pages/TowerManagePage";
import TowerStockPage from "./features/towers/pages/TowerStockPage";

export function App() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const activePage = location.pathname.replace(/^\//, "") || "project-manage";

  const handleSelectPage = (pageId) => {
    navigate(`/${pageId}`);
  };

  return (
    <MainLayout activePage={activePage} onSelectPage={handleSelectPage}>
      <Routes>
        <Route path="/" element={<Navigate to="/project-manage" replace />} />
        <Route
          path="/project-manage"
          element={
            <PermissionGate permission="PROJECT_MANAGE">
              <ProjectManagePage />
            </PermissionGate>
          }
        />
        <Route
          path="/section-manage"
          element={
            <PermissionGate permission="SECTION_MANAGE">
              <SectionManagePage />
            </PermissionGate>
          }
        />
        <Route
          path="/tower-manage"
          element={
            <PermissionGate permission="TOWER_MANAGE">
              <TowerManagePage />
            </PermissionGate>
          }
        />
        <Route
          path="/tower-stock"
          element={
            <PermissionGate permission="TOWER_MANAGE">
              <TowerStockPage />
            </PermissionGate>
          }
        />
        <Route
          path="/vendor-manage"
          element={
            <PermissionGate permission="VENDOR_MANAGE">
              <VendorManagePage />
            </PermissionGate>
          }
        />
        <Route
          path="/gang-manage"
          element={
            <PermissionGate permission="GANG_MANAGE">
              <GangManagePage />
            </PermissionGate>
          }
        />
        <Route
          path="/rule-engine"
          element={
            <PermissionGate permission="RULE_ENGINE">
              <RuleEnginePage />
            </PermissionGate>
          }
        />
        <Route
          path="/seven-day-plan"
          element={
            <PermissionGate permission="RULE_ENGINE">
              <SevenDayPlanPage />
            </PermissionGate>
          }
        />
        <Route
          path="/weekly-board"
          element={
            <PermissionGate permission="RULE_ENGINE">
              <WeeklyBoardPage />
            </PermissionGate>
          }
        />
        <Route
          path="/baseline-import"
          element={
            <PermissionGate permission="RULE_ENGINE">
              <BaselineImportPage />
            </PermissionGate>
          }
        />
        <Route
          path="/tower-map-dashboard"
          element={
            <PermissionGate permission="PROJECT_MANAGE">
              <TowerMapDashboardPage />
            </PermissionGate>
          }
        />
        <Route
          path="/readiness"
          element={
            <PermissionGate permission="READINESS">
              <ReadinessPage />
            </PermissionGate>
          }
        />
        <Route
          path="/ap-to-ap-stringing"
          element={
            <PermissionGate permission="AP_TO_AP_STRINGING">
              <ApToApStringingPage />
            </PermissionGate>
          }
        />
        <Route
          path="/role-manage"
          element={
            <PermissionGate permission="ROLE_MANAGE">
              <RoleManagementPage />
            </PermissionGate>
          }
        />
        <Route path="*" element={<Navigate to="/project-manage" replace />} />
      </Routes>
      <ChatWidget />
    </MainLayout>
  );
}

export default App;
