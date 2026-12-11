export function isAccessGranted(value) {
  return value === true || value === "Y" || value === "YES";
}

export function toggleAccessValue(value) {
  return isAccessGranted(value) ? "N" : "Y";
}

export function createUncheckedUsecases(useCases = []) {
  return useCases.map((uc) => ({
    useCaseId: uc.useCaseId,
    useCases: uc.useCases || uc.useCaseName,
    readAccess: "N",
    writeAccess: "N",
    editAccess: "N",
    deleteAccess: "N",
  }));
}

export function buildAddRolePayload(roleName, useCases = []) {
  return {
    roleName: roleName.trim(),
    useCases: useCases.map((uc) => ({
      useCaseId: uc.useCaseId,
      readAccess: isAccessGranted(uc.readAccess) ? "Y" : "N",
      writeAccess: isAccessGranted(uc.writeAccess) ? "Y" : "N",
      editAccess: isAccessGranted(uc.editAccess) ? "Y" : "N",
      deleteAccess: isAccessGranted(uc.deleteAccess) ? "Y" : "N",
    })),
  };
}

export function buildUpdateRolePayload(roleId, roleName, useCases = []) {
  return {
    roleId,
    roleName: roleName ? roleName.trim() : undefined,
    useCases: useCases.map((uc) => ({
      useCaseId: uc.useCaseId,
      readAccess: isAccessGranted(uc.readAccess) ? "Y" : "N",
      writeAccess: isAccessGranted(uc.writeAccess) ? "Y" : "N",
      editAccess: isAccessGranted(uc.editAccess) ? "Y" : "N",
      deleteAccess: isAccessGranted(uc.deleteAccess) ? "Y" : "N",
    })),
  };
}

export function getPermissionSummary(useCases = []) {
  let selected = 0;
  let read = 0;
  let write = 0;
  let edit = 0;
  let del = 0;

  for (const uc of useCases) {
    const r = isAccessGranted(uc.readAccess);
    const w = isAccessGranted(uc.writeAccess);
    const e = isAccessGranted(uc.editAccess);
    const d = isAccessGranted(uc.deleteAccess);
    if (r || w || e || d) selected += 1;
    if (r) read += 1;
    if (w) write += 1;
    if (e) edit += 1;
    if (d) del += 1;
  }

  return { selected, read, write, edit, del };
}
