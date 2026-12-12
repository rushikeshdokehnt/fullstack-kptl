export const SKILL_TYPES = [
  "Foundation",
  "Erection",
  "Stringing",
  "Civil",
  "Survey",
  "Testing & Commissioning",
];

export const INITIAL_GANG_FORM = {
  vendorId: "",
  gangName: "",
  gangCode: "",
  skillType: "Foundation",
  leaderName: "",
  leaderPhone: "",
  memberCount: "",
  status: "ACTIVE",
};

export function buildGangPayload(form) {
  return {
    ...form,
    gangName: form.gangName.trim(),
    gangCode: form.gangCode.trim(),
    memberCount: form.memberCount ? Number(form.memberCount) : null,
  };
}
