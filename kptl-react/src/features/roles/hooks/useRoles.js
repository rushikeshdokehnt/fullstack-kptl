import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { roleService } from "../service/roleService";

export const ROLE_KEYS = {
  all: ["roles"],
  detail: (roleId) => ["roles", "detail", roleId],
};

export function useRoles() {
  return useQuery({
    queryKey: ROLE_KEYS.all,
    queryFn: () => roleService.getRoleList(),
  });
}

export function useRoleById(roleId) {
  return useQuery({
    queryKey: ROLE_KEYS.detail(roleId),
    queryFn: () => roleService.getRoleUsecases(roleId),
    enabled: Boolean(roleId),
  });
}

export function useAddRoleUsecase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: roleService.addRoleUsecase,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ROLE_KEYS.all });
    },
  });
}

export function useUpdateRoleUsecase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: roleService.updateRoleUsecase,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ROLE_KEYS.all });
    },
  });
}
