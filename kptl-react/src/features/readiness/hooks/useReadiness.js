import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { readinessService } from "../service/readinessService";

export const READINESS_KEYS = {
  all: ["readiness"],
  list: (projectId, sectionId, stage, page, size) => [
    "readiness",
    "list",
    { projectId, sectionId, stage, page, size },
  ],
};

export function useReadiness({ projectId, sectionId, stage = "ALL", page = 0, size = 10 } = {}) {
  return useQuery({
    queryKey: READINESS_KEYS.list(projectId || "", sectionId || "", stage, page, size),
    queryFn: () => readinessService.getReadiness({ projectId, sectionId, stage, page, size }),
  });
}

export function useUpdateTowerReadiness() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: readinessService.updateTowerReadiness,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: READINESS_KEYS.all }),
  });
}

export function useUpdateTowerActivity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: readinessService.updateTowerActivity,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: READINESS_KEYS.all }),
  });
}
