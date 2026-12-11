import { apiClient } from "../../../api/apiClient";
import { ENDPOINTS } from "../../../api/endpoints";

export const authService = {
  login: (credentials) => apiClient.post(ENDPOINTS.AUTH.LOGIN, credentials),
};
