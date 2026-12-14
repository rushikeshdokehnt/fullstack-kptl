export const INITIAL_TOWER_FORM = {
  towerNumber: "",
  towerName: "",
  towerType: "",
  towerCategory: "",
  isAnglePoint: false,
  anglePointNumber: "",
  deviationAngle: "",
  routeSequence: "",
  latitude: "",
  longitude: "",
  elevationM: "",
  chainageKm: "",
  towerHeightM: "",
  foundationType: "",
  village: "",
  district: "",
  accessStatus: "Clear",
  rowClearanceStatus: "Approved",
  materialAvailability: "Available",
  remarks: "",
  sequenceNumber: "",
  isStartAp: false,
  isEndAp: false,
};

export function buildSectionTowersPayload(sectionId, tower) {
  return {
    sectionId,
    towers: [
      {
        ...tower,
        isAnglePoint: Boolean(tower.isAnglePoint),
        anglePointNumber: tower.anglePointNumber || null,
        deviationAngle: tower.deviationAngle ? Number(tower.deviationAngle) : null,
        routeSequence: tower.routeSequence ? Number(tower.routeSequence) : null,
        latitude: tower.latitude ? Number(tower.latitude) : null,
        longitude: tower.longitude ? Number(tower.longitude) : null,
        elevationM: tower.elevationM ? Number(tower.elevationM) : null,
        chainageKm: tower.chainageKm ? Number(tower.chainageKm) : null,
        towerHeightM: tower.towerHeightM ? Number(tower.towerHeightM) : null,
        sequenceNumber: tower.sequenceNumber ? Number(tower.sequenceNumber) : null,
        isStartAp: Boolean(tower.isStartAp),
        isEndAp: Boolean(tower.isEndAp),
      },
    ],
  };
}
