import { apiClient } from "../../../api/apiClient";
import { ENDPOINTS } from "../../../api/endpoints";

export const gangService = {
  addGang: (payload) => apiClient.post(ENDPOINTS.GANGS.ADD, payload),
  getGangs: ({ vendorId, page = 0, size = 10 } = {}) => {
    const params = new URLSearchParams({ page: String(page), size: String(size) });
    if (vendorId) params.set("vendorId", vendorId);
    return apiClient.get(`${ENDPOINTS.GANGS.LIST}?${params.toString()}`);
  },
  updateGang: ({ gangId, payload }) =>
    apiClient.put(`${ENDPOINTS.GANGS.LIST}/${gangId}`, payload),
  deleteGang: (gangId) => apiClient.delete(`${ENDPOINTS.GANGS.LIST}/${gangId}`),

  getGangAvailability: (gangId) =>
    apiClient.get(`${ENDPOINTS.GANG_AVAILABILITY.BY_GANG}/${gangId}`),
  addGangAvailability: (payload) =>
    apiClient.post(ENDPOINTS.GANG_AVAILABILITY.ADD, payload),
  updateGangAvailability: ({ availabilityId, payload }) =>
    apiClient.put(`${ENDPOINTS.GANG_AVAILABILITY.BY_GANG}/${availabilityId}`, payload),
  deleteGangAvailability: (availabilityId) =>
    apiClient.delete(`${ENDPOINTS.GANG_AVAILABILITY.BY_GANG}/${availabilityId}`),

  getGangSkills: (gangId) => apiClient.get(`${ENDPOINTS.GANG_SKILLS.BY_GANG}/${gangId}`),
  addGangSkill: (payload) => apiClient.post(ENDPOINTS.GANG_SKILLS.ADD, payload),
  updateGangSkill: ({ gangSkillId, payload }) =>
    apiClient.put(`${ENDPOINTS.GANG_SKILLS.BY_GANG}/${gangSkillId}`, payload),
  deleteGangSkill: (gangSkillId) =>
    apiClient.delete(`${ENDPOINTS.GANG_SKILLS.BY_GANG}/${gangSkillId}`),
  getActivityTypeDropdown: () => apiClient.get(ENDPOINTS.GANG_SKILLS.ACTIVITY_TYPES),
};
