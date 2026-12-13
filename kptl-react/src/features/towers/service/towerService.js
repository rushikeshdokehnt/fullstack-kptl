import { apiClient } from "../../../api/apiClient";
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
};
