import { apiClient } from "../../../api/apiClient";
import { ENDPOINTS } from "../../../api/endpoints";

export const readinessService = {
  getReadiness: ({ projectId, sectionId, stage = "ALL", page = 0, size = 10 } = {}) => {
    const params = new URLSearchParams({
      stage,
      page: String(page),
      size: String(size),
    });
    if (projectId) params.set("projectId", projectId);
    if (sectionId) params.set("sectionId", sectionId);
    return apiClient.get(`${ENDPOINTS.READINESS}?${params.toString()}`);
  },
  updateTowerReadiness: ({ towerId, payload }) =>
    apiClient.put(`${ENDPOINTS.READINESS}/tower/${towerId}`, payload),
  updateTowerActivity: ({ towerId, sectionId, payload }) => {
    const query = sectionId ? `?sectionId=${encodeURIComponent(sectionId)}` : "";
    return apiClient.put(`${ENDPOINTS.READINESS}/tower/${towerId}/activity${query}`, payload);
  },
};
