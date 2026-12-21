export const ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
  },
  PROJECTS: {
    ADD: "/add-project",
    LIST: "/projects",
    DROPDOWN: "/projects/dropdown",
  },
  SECTIONS: {
    ADD: "/add-section",
    LIST: "/sections",
    DROPDOWN: "/sections/dropdown",
  },
  TOWERS: {
    ADD_SECTION_TOWERS: "/add-section-towers",
    LIST: "/section-towers",
    TEMPLATE: "/section-towers/template",
    IMPORT: "/section-towers/import",
  },
  TOWER_STOCK: {
    BASE: "/tower-stock",
    LOOKUPS: "/tower-stock/lookups",
    TEMPLATE: "/tower-stock/template",
    IMPORT: "/tower-stock/import",
  },
  RBAC: {
    ROLE_LIST: "/rbac/role-list",
    LIST: "/rbac/role-usecase",
    ADD: "/rbac/add-role-usecase",
    UPDATE: "/rbac/update-role-usecase",
  },
  VENDORS: {
    ADD: "/vendors/add",
    LIST: "/vendors",
    DROPDOWN: "/vendors/dropdown",
  },
  GANGS: {
    ADD: "/gang-details/add",
    LIST: "/gang-details",
  },
  GANG_AVAILABILITY: {
    ADD: "/gang-availability/add",
    BY_GANG: "/gang-availability",
  },
  GANG_SKILLS: {
    ADD: "/gang-skills/add",
    BY_GANG: "/gang-skills",
    ACTIVITY_TYPES: "/gang-skills/activity-types/dropdown",
  },
  PROJECT_RULES: "/project-rules",
  READINESS: "/readiness",
  AP_TO_AP_STRINGING: "/ap-to-ap-stringing",
  WEEKLY_BOARD: {
    BASE: "/weekly-board",
    PROGRESS: "/weekly-board/progress",
  },
  EXCEL_IMPORT: {
    BASELINE: "/excel-import/baseline",
  },
  CHAT: {
    STREAM: "/chat/stream",
    SESSIONS: "/chat/sessions",
    SESSION_MESSAGES: (id) => `/chat/sessions/${id}/messages`,
    SESSION_RENAME: (id) => `/chat/sessions/${id}/rename`,
    SESSION_PIN: (id) => `/chat/sessions/${id}/pin`,
    SESSION_DELETE: (id) => `/chat/sessions/${id}`,
  },
};
