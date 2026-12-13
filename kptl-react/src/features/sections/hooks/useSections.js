import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { sectionService } from "../service/sectionService";

export const SECTION_KEYS = {
  all: ["sections"],
  list: (projectId, page, size) => ["sections", "list", { projectId, page, size }],
  dropdown: (projectId) => ["sections", "dropdown", { projectId }],
};

export function useSections({ projectId, page = 0, size = 10 } = {}) {
  return useQuery({
    queryKey: SECTION_KEYS.list(projectId || "", page, size),
    queryFn: () => sectionService.getSections({ projectId, page, size }),
  });
}

export function useSectionDropdown(projectId) {
  return useQuery({
    queryKey: SECTION_KEYS.dropdown(projectId || ""),
    queryFn: () => sectionService.getSectionDropdown(projectId),
  });
}

export function useAddSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sectionService.addSection,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SECTION_KEYS.all }),
  });
}

export function useUpdateSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sectionService.updateSection,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SECTION_KEYS.all }),
  });
}

export function useDeleteSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sectionService.deleteSection,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SECTION_KEYS.all }),
  });
}
