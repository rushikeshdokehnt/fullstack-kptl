import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { MainLayout } from "./components/layout/MainLayout";
import { PermissionGate } from "./components/common/PermissionGate/PermissionGate";
import { useAuth } from "./context/AuthContext";
import { LoginPage } from "./features/auth/pages/LoginPage";

const lazyNamed = (loader, name) => lazy(() => loader().then((m) => ({ default: m[name] })));

const ProjectManagePage = lazyNamed(() => import("./features/projects/pages/ProjectManagePage"), "ProjectManagePage");
const RoleManagementPage = lazyNamed(() => import("./features/roles/pages/RoleManagementPage"), "RoleManagementPage");
const VendorManagePage = lazyNamed(() => import("./features/vendors/pages/VendorManagePage"), "VendorManagePage");
const GangManagePage = lazyNamed(() => import("./features/gangs/pages/GangManagePage"), "GangManagePage");
const RuleEnginePage = lazyNamed(() => import("./features/rules/pages/RuleEnginePage"), "RuleEnginePage");
const SevenDayPlanPage = lazyNamed(() => import("./features/planning/pages/SevenDayPlanPage"), "SevenDayPlanPage");
const WeeklyBoardPage = lazyNamed(() => import("./features/planning/pages/WeeklyBoardPage"), "WeeklyBoardPage");
const BaselineImportPage = lazyNamed(() => import("./features/planning/pages/BaselineImportPage"), "BaselineImportPage");
const ChatWidget = lazyNamed(() => import("./components/common/ChatWidget/ChatWidget"), "ChatWidget");
const TowerMapDashboardPage = lazyNamed(() => import("./features/dashboard/pages/TowerMapDashboardPage"), "TowerMapDashboardPage");
const ReadinessPage = lazyNamed(() => import("./features/readiness/pages/ReadinessPage"), "ReadinessPage");
const ApToApStringingPage = lazyNamed(() => import("./features/stringing/pages/ApToApStringingPage"), "ApToApStringingPage");
const SectionManagePage = lazyNamed(() => import("./features/sections/pages/SectionManagePage"), "SectionManagePage");
const TowerManagePage = lazyNamed(() => import("./features/towers/pages/TowerManagePage"), "TowerManagePage");
const TowerStockPage = lazy(() => import("./features/towers/pages/TowerStockPage"));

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
      <Suspense fallback={<div style={{ padding: "24px", color: "#64748b" }}>Loading...</div>}>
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
      </Suspense>
    </MainLayout>
  );
}

export default App;
