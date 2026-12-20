/**
 * Sidebar navigation configuration.
 * Each item supports an optional `permission` key for future backend RBAC filtering.
 */
export const NAVIGATION_GROUPS = [
  {
    groupLabel: "1. MONITOR",
    items: [
      {
        id: "tower-map-dashboard",
        label: "Overview",
        permission: "PROJECT_MANAGE",
      },
    ],
  },
  {
    groupLabel: "2. PROJECT SETUP",
    items: [
      {
        id: "project-manage",
        label: "Project & Sections",
        permission: "PROJECT_MANAGE",
      },
      {
        id: "vendor-manage",
        label: "Vendor Manage",
        permission: "VENDOR_MANAGE",
      },
      {
        id: "gang-manage",
        label: "Gang Manage",
        permission: "GANG_MANAGE",
      },
      {
        id: "rule-engine",
        label: "Rule Engine",
        permission: "RULE_ENGINE",
      },
    ],
  },
  {
    groupLabel: "3. INVENTORY & READINESS",
    items: [
      {
        id: "tower-stock",
        label: "Tower Stock",
        permission: "TOWER_MANAGE",
      },
      {
        id: "baseline-import",
        label: "Baseline Data Import",
        permission: "RULE_ENGINE",
      },
      {
        id: "readiness",
        label: "Readiness (Survey / ROW / Access / Material)",
        permission: "READINESS",
      },
    ],
  },
  {
    groupLabel: "4. PLANNING & EXECUTION",
    items: [
      {
        id: "seven-day-plan",
        label: "7-Day Plan",
        permission: "RULE_ENGINE",
      },
      {
        id: "weekly-board",
        label: "Weekly Board",
        permission: "RULE_ENGINE",
      },
      {
        id: "ap-to-ap-stringing",
        label: "AP to AP Stringing",
        permission: "AP_TO_AP_STRINGING",
      },
    ],
  },
  {
    groupLabel: "ADMIN",
    items: [
      {
        id: "role-manage",
        label: "Role Management",
        permission: "ROLE_MANAGE",
      },
    ],
  },
];
