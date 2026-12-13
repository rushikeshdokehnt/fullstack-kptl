import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { projectService } from "../service/projectService";

export const PROJECT_KEYS = {
  all: ["projects"],
  list: (page, size) => ["projects", "list", { page, size }],
  dropdown: ["projects", "dropdown"],
};

export function useProjects({ page = 0, size = 10 } = {}) {
  return useQuery({
    queryKey: PROJECT_KEYS.list(page, size),
    queryFn: () => projectService.getProjects({ page, size }),
  });
}

export function useProjectDropdown() {
  return useQuery({
    queryKey: PROJECT_KEYS.dropdown,
    queryFn: () => projectService.getProjectDropdown(),
  });
}

export function useAddProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: projectService.addProject,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PROJECT_KEYS.all }),
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: projectService.updateProject,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PROJECT_KEYS.all }),
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: projectService.deleteProject,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PROJECT_KEYS.all }),
  });
}
