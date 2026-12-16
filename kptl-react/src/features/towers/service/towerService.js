import { apiClient, tokenStorage } from "../../../api/apiClient";
import { env } from "../../../config/env";
import { ENDPOINTS } from "../../../api/endpoints";

export const towerService = {
  addSectionTowers: (payload) =>
    apiClient.post(ENDPOINTS.TOWERS.ADD_SECTION_TOWERS, payload),

  getSectionTowers: ({ sectionId, page = 0, size = 10 } = {}) => {
    const params = new URLSearchParams({ page: String(page), size: String(size) });
    if (sectionId) params.set("sectionId", sectionId);
    return apiClient.get(`${ENDPOINTS.TOWERS.LIST}?${params.toString()}`);
  },

  deleteSectionTower: (mappingId) =>
    apiClient.delete(`${ENDPOINTS.TOWERS.LIST}/${mappingId}`),

  downloadTemplate: async () => {
    const token = tokenStorage.get();
    const res = await fetch(`${env.API_BASE_URL}${ENDPOINTS.TOWERS.TEMPLATE}`, {
      method: "GET",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      throw new Error(`Failed to download template (${res.status})`);
    }
    return res.blob();
  },

  bulkImport: async (projectId, sectionId, file) => {
    const token = tokenStorage.get();
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(
      `${env.API_BASE_URL}${ENDPOINTS.TOWERS.IMPORT}?projectId=${encodeURIComponent(projectId)}&sectionId=${encodeURIComponent(sectionId)}`,
      {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      }
    );
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.message || `Import failed (${res.status})`);
    }
    return data;
  },
};
