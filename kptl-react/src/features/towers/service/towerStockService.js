import { apiClient, tokenStorage } from "../../../api/apiClient";
import { env } from "../../../config/env";
import { ENDPOINTS } from "../../../api/endpoints";

export const towerStockService = {
  getTowerStocks: ({ projectId, towerType, plant, search, page = 0, size = 20 } = {}) => {
    const params = new URLSearchParams({ page: String(page), size: String(size) });
    if (projectId) params.set("projectId", projectId);
    if (towerType) params.set("towerType", towerType);
    if (plant) params.set("plant", plant);
    if (search) params.set("search", search);
    return apiClient.get(`${ENDPOINTS.TOWER_STOCK.BASE}?${params.toString()}`);
  },

  getLookups: () => apiClient.get(ENDPOINTS.TOWER_STOCK.LOOKUPS),

  createTowerStock: (payload) => apiClient.post(ENDPOINTS.TOWER_STOCK.BASE, payload),

  updateTowerStock: (id, payload) =>
    apiClient.put(`${ENDPOINTS.TOWER_STOCK.BASE}/${id}`, payload),

  deleteTowerStock: (id) =>
    apiClient.delete(`${ENDPOINTS.TOWER_STOCK.BASE}/${id}`),

  downloadTemplate: async () => {
    const token = tokenStorage.get();
    const res = await fetch(`${env.API_BASE_URL}${ENDPOINTS.TOWER_STOCK.TEMPLATE}`, {
      method: "GET",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      throw new Error(`Failed to download template (${res.status})`);
    }
    return res.blob();
  },

  bulkImport: async (projectId, file) => {
    const token = tokenStorage.get();
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(
      `${env.API_BASE_URL}${ENDPOINTS.TOWER_STOCK.IMPORT}?projectId=${encodeURIComponent(projectId)}`,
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
