export const SOFT_RULE_FACTORS = [
  { key: "criticalPathWeight", label: "Critical path priority", defaultWeight: 25 },
  { key: "sectionReadinessWeight", label: "Section readiness contribution", defaultWeight: 20 },
  { key: "gangSkillWeight", label: "Gang skill suitability", defaultWeight: 15 },
  { key: "distanceTravelWeight", label: "Distance and travel time", defaultWeight: 10 },
  { key: "weatherOpportunityWeight", label: "Weather opportunity", defaultWeight: 10 },
  { key: "historicalProductivityWeight", label: "Historical productivity", defaultWeight: 8 },
  { key: "mobilizationCostWeight", label: "Execution and mobilization cost", defaultWeight: 7 },
  { key: "scheduleStabilityWeight", label: "Schedule stability", defaultWeight: 5 },
];

export const DEFAULT_SOFT_RULE_WEIGHTS = SOFT_RULE_FACTORS.reduce((acc, factor) => {
  acc[factor.key] = factor.defaultWeight;
  return acc;
}, {});

export const DEFAULT_PROJECT_RULES = {
  requireSurveyDone: false,
  requireRowClearance: false,
  requireAccessClear: false,
  requireMaterialAvailable: false,
  requireFoundationBeforeErection: false,
  requireSectionErectionForStringing: false,
  ...DEFAULT_SOFT_RULE_WEIGHTS,
};

export const HARD_RULE_OPTIONS = [
  { key: "requireSurveyDone", label: "Require Survey Done" },
  { key: "requireRowClearance", label: "Require ROW Clearance" },
  { key: "requireAccessClear", label: "Require Access Clear" },
  { key: "requireMaterialAvailable", label: "Require Material Available" },
  { key: "requireFoundationBeforeErection", label: "Require Foundation Before Erection" },
  { key: "requireSectionErectionForStringing", label: "Require Section Erection for Stringing" },
];

/**
 * Rebalances all soft-rule weights so that when one factor changes,
 * the remaining factors scale proportionally and the total remains 100%.
 */
export function rebalanceWeights(currentRules, changedKey, rawNewValue) {
  const clamped = Math.max(0, Math.min(100, Number(rawNewValue) || 0));
  const newValue = Math.round(clamped * 10) / 10;
  const remaining = Math.round((100 - newValue) * 10) / 10;

  const otherKeys = SOFT_RULE_FACTORS.map((f) => f.key).filter((k) => k !== changedKey);
  const otherSum = otherKeys.reduce((sum, k) => sum + (Number(currentRules[k]) || 0), 0);

  const updated = { ...currentRules, [changedKey]: newValue };

  if (otherSum <= 0) {
    const evenShare = Math.round((remaining / otherKeys.length) * 10) / 10;
    otherKeys.forEach((k) => {
      updated[k] = evenShare;
    });
  } else {
    otherKeys.forEach((k) => {
      const ratio = (Number(currentRules[k]) || 0) / otherSum;
      updated[k] = Math.round(remaining * ratio * 10) / 10;
    });
  }

  // Fix any rounding drift so the sum is exactly 100.0
  const total = SOFT_RULE_FACTORS.reduce((sum, f) => sum + (Number(updated[f.key]) || 0), 0);
  const drift = Math.round((100 - total) * 10) / 10;
  if (drift !== 0 && otherKeys.length > 0) {
    const adjustKey = otherKeys.reduce((best, k) =>
      updated[k] > updated[best] ? k : best
    , otherKeys[0]);
    updated[adjustKey] = Math.max(0, Math.round((updated[adjustKey] + drift) * 10) / 10);
  }

  return updated;
}
