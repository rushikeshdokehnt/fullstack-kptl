/**
 * Sidebar navigation configuration.
 * Each item supports an optional `permission` key for future backend RBAC filtering.
 */
export const NAVIGATION_GROUPS = [
  {
    groupLabel: "MAIN MENU",
    items: [
      {
        id: "project-manage",
        label: "Project Manage",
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
      {
        id: "seven-day-plan",
        label: "7-Day Plan",
        permission: "RULE_ENGINE",
      },
      {
        id: "tower-map-dashboard",
        label: "Tower Map",
        permission: "PROJECT_MANAGE",
      },
      {
        id: "tower-manage",
        label: "Tower Manage",
        permission: "TOWER_MANAGE",
      },
      {
        id: "tower-stock",
        label: "Tower Stock",
        permission: "TOWER_MANAGE",
      },
      {
        id: "readiness",
        label: "Readiness",
        permission: "READINESS",
      },
      {
        id: "ap-to-ap-stringing",
        label: "AP to AP Stringing",
        permission: "AP_TO_AP_STRINGING",
      },
      {
        id: "role-manage",
        label: "Role Management",
        permission: "ROLE_MANAGE",
      },
    ],
  },
];
