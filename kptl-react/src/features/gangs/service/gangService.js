import { apiClient } from "../../../api/apiClient";
import { ENDPOINTS } from "../../../api/endpoints";

export const gangService = {
  addGang: (payload) => apiClient.post(ENDPOINTS.GANGS.ADD, payload),
  getGangs: ({ vendorId, page = 0, size = 10 } = {}) => {
    const params = new URLSearchParams({ page: String(page), size: String(size) });
    if (vendorId) params.set("vendorId", vendorId);
    return apiClient.get(`${ENDPOINTS.GANGS.LIST}?${params.toString()}`);
  },
};
