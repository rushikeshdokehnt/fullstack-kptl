import { apiClient } from "../../../api/apiClient";
import { ENDPOINTS } from "../../../api/endpoints";

export const sectionService = {
  addSection: (payload) => apiClient.post(ENDPOINTS.SECTIONS.ADD, payload),
  getSections: ({ projectId, page = 0, size = 10 } = {}) => {
    const params = new URLSearchParams({ page: String(page), size: String(size) });
    if (projectId) params.set("projectId", projectId);
    return apiClient.get(`${ENDPOINTS.SECTIONS.LIST}?${params.toString()}`);
  },
  getSectionDropdown: (projectId) => {
    const query = projectId ? `?projectId=${encodeURIComponent(projectId)}` : "";
    return apiClient.get(`${ENDPOINTS.SECTIONS.DROPDOWN}${query}`);
  },
  updateSection: ({ sectionId, payload }) =>
    apiClient.put(`${ENDPOINTS.SECTIONS.LIST}/${sectionId}`, payload),
  deleteSection: (sectionId) =>
    apiClient.delete(`${ENDPOINTS.SECTIONS.LIST}/${sectionId}`),
};
