import { apiClient } from "../../../api/apiClient";
import { ENDPOINTS } from "../../../api/endpoints";

export const projectService = {
  addProject: (payload) => apiClient.post(ENDPOINTS.PROJECTS.ADD, payload),
  getProjects: ({ page = 0, size = 10 } = {}) =>
    apiClient.get(`${ENDPOINTS.PROJECTS.LIST}?page=${page}&size=${size}`),
  getProjectDropdown: () => apiClient.get(ENDPOINTS.PROJECTS.DROPDOWN),
  updateProject: ({ projectId, payload }) =>
    apiClient.put(`${ENDPOINTS.PROJECTS.LIST}/${projectId}`, payload),
  deleteProject: (projectId) =>
    apiClient.delete(`${ENDPOINTS.PROJECTS.LIST}/${projectId}`),
};
