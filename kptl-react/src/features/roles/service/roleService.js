import { apiClient } from "../../../api/apiClient";
import { ENDPOINTS } from "../../../api/endpoints";

export const roleService = {
  getRoleList: () => apiClient.get(ENDPOINTS.RBAC.ROLE_LIST),
  getRoleUsecases: (roleId) => {
    const path = roleId ? `${ENDPOINTS.RBAC.LIST}/${roleId}` : ENDPOINTS.RBAC.LIST;
    return apiClient.get(path);
  },
  addRoleUsecase: (payload) => apiClient.post(ENDPOINTS.RBAC.ADD, payload),
  updateRoleUsecase: (payload) => apiClient.put(ENDPOINTS.RBAC.UPDATE, payload),
};
