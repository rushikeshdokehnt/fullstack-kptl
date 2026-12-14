import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ruleService } from "../service/ruleService";

export const RULE_KEYS = {
  byProject: (projectId) => ["project-rules", projectId],
};

export function useProjectRules(projectId) {
  return useQuery({
    queryKey: RULE_KEYS.byProject(projectId),
    queryFn: () => ruleService.getRules(projectId),
    enabled: Boolean(projectId),
  });
}

export function useSaveProjectRules() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ruleService.saveRules,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: RULE_KEYS.byProject(variables.projectId) });
    },
  });
}
