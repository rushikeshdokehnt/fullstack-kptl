import { apiClient } from "../../../api/apiClient";
import { ENDPOINTS } from "../../../api/endpoints";

export const vendorService = {
  addVendor: (payload) => apiClient.post(ENDPOINTS.VENDORS.ADD, payload),
  getVendors: ({ page = 0, size = 10 } = {}) =>
    apiClient.get(`${ENDPOINTS.VENDORS.LIST}?page=${page}&size=${size}`),
  getVendorDropdown: () => apiClient.get(ENDPOINTS.VENDORS.DROPDOWN),
};
