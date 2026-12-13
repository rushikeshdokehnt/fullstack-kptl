import { apiClient } from "../../../api/apiClient";
import { ENDPOINTS } from "../../../api/endpoints";

export const vendorService = {
  addVendor: (payload) => apiClient.post(ENDPOINTS.VENDORS.ADD, payload),
  getVendors: ({ page = 0, size = 10 } = {}) =>
    apiClient.get(`${ENDPOINTS.VENDORS.LIST}?page=${page}&size=${size}`),
  getVendorDropdown: () => apiClient.get(ENDPOINTS.VENDORS.DROPDOWN),
  updateVendor: ({ vendorId, payload }) =>
    apiClient.put(`${ENDPOINTS.VENDORS.LIST}/${vendorId}`, payload),
  deleteVendor: (vendorId) => apiClient.delete(`${ENDPOINTS.VENDORS.LIST}/${vendorId}`),
};
