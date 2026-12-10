export const INITIAL_TOWER_FORM = {
  towerNumber: "",
  towerName: "",
  towerType: "",
  towerCategory: "",
  routeSequence: "",
  sequenceNumber: "",
  chainageKm: "",
  towerHeightM: "",
  foundationType: "",
  village: "",
  district: "",
  accessStatus: "CLEAR",
  rowClearanceStatus: "APPROVED",
  materialAvailability: "AVAILABLE",
  remarks: "",
};

export function buildSectionTowersPayload(sectionId, tower) {
  return {
    sectionId,
    towers: [
      {
        ...tower,
        routeSequence: tower.routeSequence ? Number(tower.routeSequence) : null,
        sequenceNumber: tower.sequenceNumber ? Number(tower.sequenceNumber) : null,
        chainageKm: tower.chainageKm ? Number(tower.chainageKm) : null,
        towerHeightM: tower.towerHeightM ? Number(tower.towerHeightM) : null,
      },
    ],
  };
}
