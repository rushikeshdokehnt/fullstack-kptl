import { apiClient } from "../../../api/apiClient";
import { ENDPOINTS } from "../../../api/endpoints";

export const ruleService = {
  getRules: (projectId) => apiClient.get(`${ENDPOINTS.PROJECT_RULES}/${projectId}`),
  saveRules: ({ projectId, payload }) =>
    apiClient.put(`${ENDPOINTS.PROJECT_RULES}/${projectId}`, payload),
};
