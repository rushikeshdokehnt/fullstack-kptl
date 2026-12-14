import { useQuery } from "@tanstack/react-query";
import { stringingService } from "../service/stringingService";

export const STRINGING_KEYS = {
  list: (projectId, readyOnly, page, size) => [
    "ap-to-ap-stringing",
    { projectId, readyOnly, page, size },
  ],
};

export function useApToApStringing({
  projectId,
  readyOnly = false,
  page = 0,
  size = 10,
  enabled = true,
} = {}) {
  return useQuery({
    queryKey: STRINGING_KEYS.list(projectId || "", readyOnly, page, size),
    queryFn: () => stringingService.getApToApSections({ projectId, readyOnly, page, size }),
    enabled,
  });
}
