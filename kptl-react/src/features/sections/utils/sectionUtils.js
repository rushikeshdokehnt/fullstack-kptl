export const INITIAL_SECTION_FORM = {
  projectId: "",
  sectionName: "",
  sectionNumber: "",
  fromApId: "",
  toApId: "",
  sectionLengthKm: "",
  plannedStartDate: "",
  plannedEndDate: "",
  priority: "",
  stringingStatus: "NOT_STARTED",
  remark: "",
};

export function buildSectionPayload(form) {
  return [
    {
      ...form,
      sectionNumber: form.sectionNumber ? Number(form.sectionNumber) : null,
      sectionLengthKm: form.sectionLengthKm ? Number(form.sectionLengthKm) : null,
      priority: form.priority ? Number(form.priority) : null,
      fromApId: form.fromApId || null,
      toApId: form.toApId || null,
      plannedStartDate: form.plannedStartDate
        ? new Date(form.plannedStartDate).toISOString()
        : null,
      plannedEndDate: form.plannedEndDate ? new Date(form.plannedEndDate).toISOString() : null,
    },
  ];
}
