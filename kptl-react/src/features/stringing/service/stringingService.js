import { apiClient } from "../../../api/apiClient";
import { ENDPOINTS } from "../../../api/endpoints";

export const stringingService = {
  getApToApSections: ({ projectId, readyOnly = false, page = 0, size = 10 } = {}) => {
    const params = new URLSearchParams({
      readyOnly: String(readyOnly),
      page: String(page),
      size: String(size),
    });
    if (projectId) params.set("projectId", projectId);
    return apiClient.get(`${ENDPOINTS.AP_TO_AP_STRINGING}?${params.toString()}`);
  },
};
