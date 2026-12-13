import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { towerService } from "../service/towerService";

export const TOWER_KEYS = {
  all: ["towers"],
  list: (sectionId, page, size) => ["towers", "list", { sectionId, page, size }],
};

export function useSectionTowers({ sectionId, page = 0, size = 10 } = {}) {
  return useQuery({
    queryKey: TOWER_KEYS.list(sectionId || "", page, size),
    queryFn: () => towerService.getSectionTowers({ sectionId, page, size }),
  });
}

export function useAddSectionTowers() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: towerService.addSectionTowers,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TOWER_KEYS.all }),
  });
}

export function useDeleteSectionTower() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: towerService.deleteSectionTower,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TOWER_KEYS.all }),
  });
}
