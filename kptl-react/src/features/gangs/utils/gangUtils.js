export const INITIAL_GANG_FORM = {
  vendorId: "",
  gangCode: "",
  gangName: "",
  gangSize: "",
  supervisorName: "",
  supervisorContact: "",
  gangLatitude: "",
  gangLongitude: "",
};

export function buildGangPayload(form) {
  return {
    ...form,
    gangCode: form.gangCode.trim(),
    gangName: form.gangName.trim(),
    gangSize: form.gangSize ? Number(form.gangSize) : 1,
    gangLatitude: form.gangLatitude ? Number(form.gangLatitude) : null,
    gangLongitude: form.gangLongitude ? Number(form.gangLongitude) : null,
  };
}
