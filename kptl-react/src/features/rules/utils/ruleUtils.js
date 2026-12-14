export const DEFAULT_PROJECT_RULES = {
  requireSurveyDone: false,
  requireRowClearance: false,
  requireAccessClear: false,
  requireMaterialAvailable: false,
  requireFoundationBeforeErection: false,
  requireSectionErectionForStringing: false,
  criticalTowerWeight: 10,
  nearCompleteSectionWeight: 8,
  nearCompleteThresholdTowers: 3,
  preferNearestGang: false,
};

export const HARD_RULE_OPTIONS = [
  { key: "requireSurveyDone", label: "Require Survey Done" },
  { key: "requireRowClearance", label: "Require ROW Clearance" },
  { key: "requireAccessClear", label: "Require Access Clear" },
  { key: "requireMaterialAvailable", label: "Require Material Available" },
  { key: "requireFoundationBeforeErection", label: "Require Foundation Before Erection" },
  { key: "requireSectionErectionForStringing", label: "Require Section Erection for Stringing" },
];
