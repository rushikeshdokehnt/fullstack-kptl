import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { gangService } from "../service/gangService";

export const GANG_KEYS = {
  all: ["gangs"],
  list: (vendorId, page, size) => ["gangs", "list", { vendorId, page, size }],
};

export function useGangs({ vendorId, page = 0, size = 10 } = {}) {
  return useQuery({
    queryKey: GANG_KEYS.list(vendorId || "", page, size),
    queryFn: () => gangService.getGangs({ vendorId, page, size }),
  });
}

export function useAddGang() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: gangService.addGang,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: GANG_KEYS.all });
    },
  });
}
