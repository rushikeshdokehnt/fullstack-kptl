export const INITIAL_VENDOR_FORM = {
  vendorName: "",
  vendorCode: "",
  contactPerson: "",
  phone: "",
  email: "",
  gstNumber: "",
  address: "",
  status: "ACTIVE",
};

export function buildVendorPayload(form) {
  return {
    ...form,
    vendorName: form.vendorName.trim(),
    vendorCode: form.vendorCode.trim(),
  };
}
