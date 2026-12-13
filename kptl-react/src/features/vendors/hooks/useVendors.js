import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { vendorService } from "../service/vendorService";

export const VENDOR_KEYS = {
  all: ["vendors"],
  list: (page, size) => ["vendors", "list", { page, size }],
  dropdown: ["vendors", "dropdown"],
};

export function useVendors({ page = 0, size = 10 } = {}) {
  return useQuery({
    queryKey: VENDOR_KEYS.list(page, size),
    queryFn: () => vendorService.getVendors({ page, size }),
  });
}

export function useVendorDropdown() {
  return useQuery({
    queryKey: VENDOR_KEYS.dropdown,
    queryFn: () => vendorService.getVendorDropdown(),
  });
}

export function useAddVendor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: vendorService.addVendor,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: VENDOR_KEYS.all }),
  });
}

export function useUpdateVendor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: vendorService.updateVendor,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: VENDOR_KEYS.all }),
  });
}

export function useDeleteVendor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: vendorService.deleteVendor,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: VENDOR_KEYS.all }),
  });
}
