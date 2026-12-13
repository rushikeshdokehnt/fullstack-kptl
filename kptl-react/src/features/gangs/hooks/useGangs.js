import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { gangService } from "../service/gangService";

export const GANG_KEYS = {
  all: ["gangs"],
  list: (vendorId, page, size) => ["gangs", "list", { vendorId, page, size }],
  availability: (gangId) => ["gangs", "availability", gangId],
  skills: (gangId) => ["gangs", "skills", gangId],
  activityTypes: ["gangs", "activity-types"],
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
    onSuccess: () => queryClient.invalidateQueries({ queryKey: GANG_KEYS.all }),
  });
}

export function useUpdateGang() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: gangService.updateGang,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: GANG_KEYS.all }),
  });
}

export function useDeleteGang() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: gangService.deleteGang,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: GANG_KEYS.all }),
  });
}

export function useGangAvailability(gangId) {
  return useQuery({
    queryKey: GANG_KEYS.availability(gangId),
    queryFn: () => gangService.getGangAvailability(gangId),
    enabled: Boolean(gangId),
  });
}

export function useAddGangAvailability(gangId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: gangService.addGangAvailability,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: GANG_KEYS.availability(gangId) }),
  });
}

export function useUpdateGangAvailability(gangId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: gangService.updateGangAvailability,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: GANG_KEYS.availability(gangId) }),
  });
}

export function useDeleteGangAvailability(gangId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: gangService.deleteGangAvailability,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: GANG_KEYS.availability(gangId) }),
  });
}

export function useGangSkills(gangId) {
  return useQuery({
    queryKey: GANG_KEYS.skills(gangId),
    queryFn: () => gangService.getGangSkills(gangId),
    enabled: Boolean(gangId),
  });
}

export function useAddGangSkill(gangId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: gangService.addGangSkill,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: GANG_KEYS.skills(gangId) }),
  });
}

export function useUpdateGangSkill(gangId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: gangService.updateGangSkill,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: GANG_KEYS.skills(gangId) }),
  });
}

export function useDeleteGangSkill(gangId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: gangService.deleteGangSkill,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: GANG_KEYS.skills(gangId) }),
  });
}

export function useActivityTypeDropdown() {
  return useQuery({
    queryKey: GANG_KEYS.activityTypes,
    queryFn: () => gangService.getActivityTypeDropdown(),
  });
}
