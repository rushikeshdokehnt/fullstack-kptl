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
        id: "role-manage",
        label: "Role Management",
        permission: "ROLE_MANAGE",
      },
    ],
  },
];
