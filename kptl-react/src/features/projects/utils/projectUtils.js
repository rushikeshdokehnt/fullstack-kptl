export const INITIAL_PROJECT_FORM = {
  projectName: "",
  projectCode: "",
  clientName: "",
  projectManagerName: "",
  voltageLevel: "",
  lengthInKm: "",
  state: "",
  district: "",
  startDate: "",
  targetCompletionDate: "",
  projectStatus: "PLANNED",
  vendorIds: [],
};

export function buildProjectPayload(form) {
  return {
    ...form,
    voltageLevel: form.voltageLevel ? Number(form.voltageLevel) : null,
    lengthInKm: form.lengthInKm ? Number(form.lengthInKm) : null,
    startDate: form.startDate ? new Date(form.startDate).toISOString() : null,
    targetCompletionDate: form.targetCompletionDate
      ? new Date(form.targetCompletionDate).toISOString()
      : null,
  };
}
