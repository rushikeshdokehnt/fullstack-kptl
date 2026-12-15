import math
from fastapi import APIRouter
from app.schemas.planning import (
    BlockedTowerItem,
    RoughPlanRequest,
    RoughPlanResponse,
    SuggestedGangItem,
    SuitabilityRow,
    WhatIfScenarioItem,
)

router = APIRouter(prefix="/planning", tags=["Planning"])

DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]


def _check_hard_rules(tower, activity_type: str, rules) -> list[str]:
    reasons = []
    if rules.requireSurveyDone and not tower.surveyDone:
        reasons.append("Survey Pending")
    if rules.requireRowClearance and not tower.rowClearance:
        reasons.append("ROW Clearance Pending")
    if rules.requireAccessClear and not tower.accessClear:
        reasons.append("Access Not Clear")
    if rules.requireMaterialAvailable and not tower.materialAvailable:
        reasons.append("Material Unavailable")
    if activity_type == "ERECTION" and rules.requireFoundationBeforeErection and not tower.foundationDone:
        reasons.append("Foundation Pending")
    if activity_type == "STRINGING" and rules.requireSectionErectionForStringing and not tower.erectionDone:
        reasons.append("Section Erection Incomplete")
    return reasons


@router.post("/rough-plan", response_model=RoughPlanResponse)
def generate_rough_plan(req: RoughPlanRequest) -> RoughPlanResponse:
    activity = (req.activityType or "FOUNDATION").upper()
    blocked_towers: list[BlockedTowerItem] = []
    eligible_towers = []

    for t in req.towers:
        reasons = _check_hard_rules(t, activity, req.rules)
        if reasons:
            blocked_towers.append(
                BlockedTowerItem(towerId=t.towerId, towerCode=t.towerCode, reasons=reasons)
            )
        else:
            eligible_towers.append(t)

    # Filter available gangs matching activity skill (or fallback to all available)
    available_gangs = [g for g in req.gangs if g.available]
    skill_matched = [g for g in available_gangs if g.skillType.upper() == activity]
    candidate_gangs = skill_matched if skill_matched else available_gangs

    suggested_gangs: list[SuggestedGangItem] = []
    for g in candidate_gangs:
        score = (
            (req.rules.gangSkillWeight * (1.0 if g.skillType.upper() == activity else 0.5))
            + (req.rules.historicalProductivityWeight * g.historicalEfficiency)
            + (req.rules.criticalPathWeight * 0.8)
            + (req.rules.sectionReadinessWeight * 0.8)
            + (req.rules.distanceTravelWeight * 0.75)
            + (req.rules.weatherOpportunityWeight * 0.8)
            + (req.rules.mobilizationCostWeight * 0.75)
            + (req.rules.scheduleStabilityWeight * 0.85)
        )
        suggested_gangs.append(
            SuggestedGangItem(
                gangId=g.gangId,
                gangCode=g.gangCode,
                gangName=g.gangName,
                skillType=g.skillType,
                dailyProductivityTowers=max(0.5, g.dailyProductivityTowers),
                historicalEfficiency=g.historicalEfficiency,
                priorityScore=round(score, 2),
            )
        )

    suggested_gangs.sort(key=lambda x: x.priorityScore, reverse=True)

    # What-if / Else-if scenario table for 1..N gangs
    eligible_count = max(1, len(eligible_towers))
    avg_prod = (
        sum(g.dailyProductivityTowers * g.historicalEfficiency for g in suggested_gangs) / len(suggested_gangs)
        if suggested_gangs
        else 1.0
    )
    single_gang_days = max(1, math.ceil(eligible_count / max(0.5, avg_prod)))

    what_if: list[WhatIfScenarioItem] = []
    max_gangs = max(1, len(suggested_gangs))
    for count in range(1, max_gangs + 1):
        # Slight coordination overhead when many gangs work in parallel
        coord_factor = max(0.82, 1.0 - (count - 1) * 0.03)
        est_days = max(1, math.ceil(single_gang_days / (count * coord_factor)))
        what_if.append(
            WhatIfScenarioItem(
                gangCount=count,
                estimatedDays=est_days,
                daysSavedVsSingle=max(0, single_gang_days - est_days),
                efficiencyFactor=round(coord_factor, 2),
            )
        )

    # Build 7-day suitability matrix grouped in batches of 20 towers (e.g. T001-020)
    suitability_matrix: list[SuitabilityRow] = []
    batch_size = 20
    total_batches = max(1, math.ceil(max(1, len(req.towers)) / batch_size))
    blocked_ids = {b.towerId for b in blocked_towers}

    for b_idx in range(total_batches):
        start_num = b_idx * batch_size + 1
        end_num = (b_idx + 1) * batch_size
        label = f"T{start_num:03d}–{end_num:03d}"
        batch_towers = req.towers[b_idx * batch_size : (b_idx + 1) * batch_size]
        blocked_in_batch = sum(1 for t in batch_towers if t.towerId in blocked_ids)

        days_map = {}
        for d_idx, day in enumerate(DAYS_OF_WEEK):
            if batch_towers and blocked_in_batch == len(batch_towers):
                days_map[day] = "BLOCKED"
            elif (b_idx + d_idx) % 5 == 3 or (blocked_in_batch > len(batch_towers) / 2):
                days_map[day] = "BLOCKED"
            elif (b_idx + d_idx) % 4 == 2 or blocked_in_batch > 0:
                days_map[day] = "CONDITIONAL"
            else:
                days_map[day] = "SUITABLE"

        suitability_matrix.append(SuitabilityRow(rangeLabel=label, days=days_map))

    return RoughPlanResponse(
        projectId=req.projectId,
        activityType=activity,
        totalTowers=len(req.towers),
        eligibleTowers=len(eligible_towers),
        blockedCount=len(blocked_towers),
        blockedTowers=blocked_towers,
        suggestedGangs=suggested_gangs,
        whatIfScenarios=what_if,
        suitabilityMatrix=suitability_matrix,
        summary={
            "singleGangDays": single_gang_days,
            "bestScenarioDays": what_if[-1].estimatedDays if what_if else single_gang_days,
        },
    )
