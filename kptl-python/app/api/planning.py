import json
import math
import urllib.request
from fastapi import APIRouter
from datetime import date, timedelta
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
    candidate_gangs = skill_matched

    tower_coords = [
        (float(t.latitude), float(t.longitude))
        for t in (eligible_towers or req.towers)
        if getattr(t, "latitude", None) is not None and getattr(t, "longitude", None) is not None
    ]
    target_lat = sum(c[0] for c in tower_coords) / len(tower_coords) if tower_coords else None
    target_lng = sum(c[1] for c in tower_coords) / len(tower_coords) if tower_coords else None

    road_metrics = _fetch_osrm_distances(candidate_gangs, target_lat, target_lng)
    weather_by_date = _fetch_weather_forecast(target_lat, target_lng)

    suggested_gangs: list[SuggestedGangItem] = []
    for g in candidate_gangs:
        dist_km, travel_min = road_metrics.get(g.gangId, (None, None))
        distance_factor = max(0.1, 1.0 - min(dist_km, 200.0) / 200.0) if dist_km is not None else 0.75
        reason_parts = [f"Skill match: {g.skillType}"]
        if dist_km is not None:
            reason_parts.append(f"Road: {dist_km} km" + (f" (~{int(travel_min)} min)" if travel_min is not None else ""))
        else:
            reason_parts.append("Location not set")
        reason_parts.append(f"Efficiency: {int(g.historicalEfficiency * 100)}%")
        score = (
            (req.rules.gangSkillWeight * (1.0 if g.skillType.upper() == activity else 0.5))
            + (req.rules.historicalProductivityWeight * g.historicalEfficiency)
            + (req.rules.criticalPathWeight * 0.8)
            + (req.rules.sectionReadinessWeight * 0.8)
            + (req.rules.distanceTravelWeight * distance_factor)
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
                roadDistanceKm=dist_km,
                travelMinutes=travel_min,
                suggestionReason=" • ".join(reason_parts),
            )
        )

    suggested_gangs.sort(key=lambda x: x.priorityScore, reverse=True)
    suggested_gangs = suggested_gangs[:5]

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
        batch_towers = req.towers[b_idx * batch_size : (b_idx + 1) * batch_size]
        if batch_towers:
            first_no = batch_towers[0].towerCode
            last_no = batch_towers[-1].towerCode
            label = f"{first_no}–{last_no}" if first_no != last_no else first_no
        else:
            start_num = b_idx * batch_size + 1
            end_num = (b_idx + 1) * batch_size
            label = f"T{start_num:03d}–{end_num:03d}"
        blocked_in_batch = sum(1 for t in batch_towers if t.towerId in blocked_ids)
        eligible_in_batch = max(0, len(batch_towers) - blocked_in_batch)
        days_needed = math.ceil(eligible_in_batch / max(0.5, avg_prod)) if eligible_in_batch > 0 else 0
        scheduled_days = 0

        try:
            start_dt = date.fromisoformat(str(req.workStartDate)[:10]) if req.workStartDate else date.today()
        except ValueError:
            start_dt = date.today()
        days_map = {}
        reasons_map = {}
        for d_idx, day in enumerate(DAYS_OF_WEEK):
            day_date = start_dt + timedelta(days=d_idx)
            date_str = day_date.isoformat()
            month = day_date.month
            is_monsoon = month in (6, 7, 8, 9)  # India rainy/monsoon season (Jun-Sep)
            is_peak_summer = month == 5           # India peak heatwave (May)
            fc = weather_by_date.get(date_str)
            rain_mm = fc.get("rain_mm", 0.0) if fc else 0.0
            wind_kmh = fc.get("wind_kmh", 0.0) if fc else 0.0
            heavy_weather = fc is not None and (rain_mm >= 20.0 or wind_kmh >= 45.0)
            warn_weather = fc is not None and (rain_mm >= 5.0 or wind_kmh >= 30.0)

            if eligible_in_batch == 0:
                days_map[day] = "BLOCKED"
                reasons_map[day] = "Not ready: all towers in batch blocked by hard rules (not sent to plan)"
            elif heavy_weather:
                days_map[day] = "BLOCKED"
                w_parts = []
                if rain_mm >= 20.0:
                    w_parts.append(f"Heavy rain forecast ({rain_mm:.1f} mm)")
                if wind_kmh >= 45.0:
                    w_parts.append(f"High wind forecast ({wind_kmh:.0f} km/h)")
                reasons_map[day] = "; ".join(w_parts)
            elif scheduled_days >= days_needed:
                days_map[day] = "IDLE"
                reasons_map[day] = f"Work finishes in {days_needed} working day(s); no work needed on {day}"
            elif blocked_in_batch > 0 or warn_weather or is_monsoon or is_peak_summer:
                scheduled_days += 1
                days_map[day] = "CONDITIONAL"
                parts = [f"Working Day {scheduled_days}/{days_needed}"]
                if blocked_in_batch > 0:
                    parts.append(f"{blocked_in_batch} tower(s) excluded")
                if warn_weather:
                    if rain_mm >= 5.0:
                        parts.append(f"Rain forecast ({rain_mm:.1f} mm)")
                    if wind_kmh >= 30.0:
                        parts.append(f"Moderate wind ({wind_kmh:.0f} km/h)")
                if is_monsoon and not warn_weather:
                    parts.append("India Monsoon / Rainy season (Jun-Sep)")
                if is_peak_summer:
                    parts.append("India Peak Summer heatwave (May)")
                reasons_map[day] = "; ".join(parts)
            else:
                scheduled_days += 1
                days_map[day] = "SUITABLE"
                if fc is not None:
                    reasons_map[day] = f"Working Day {scheduled_days}/{days_needed} • Clear forecast (Rain: {rain_mm:.1f} mm, Wind: {wind_kmh:.0f} km/h)"
                else:
                    reasons_map[day] = f"Working Day {scheduled_days}/{days_needed} • Clear weather & eligible"

        suitability_matrix.append(SuitabilityRow(rangeLabel=label, days=days_map, reasons=reasons_map))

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


def _haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return r * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def _fetch_osrm_distances(gangs, target_lat, target_lng):
    metrics = {}
    if target_lat is None or target_lng is None:
        return metrics

    with_coords = [g for g in gangs if g.latitude is not None and g.longitude is not None]
    if not with_coords:
        return metrics

    # Haversine fallback * 1.3 road factor
    for g in with_coords:
        hk = _haversine_km(float(g.latitude), float(g.longitude), target_lat, target_lng) * 1.3
        metrics[g.gangId] = (round(hk, 1), round(hk * 1.5, 0))

    try:
        coords_str = ";".join(f"{float(g.longitude)},{float(g.latitude)}" for g in with_coords)
        coords_str += f";{target_lng},{target_lat}"
        sources = ";".join(str(i) for i in range(len(with_coords)))
        dest = str(len(with_coords))
        url = (
            f"https://router.project-osrm.org/table/v1/driving/{coords_str}"
            f"?sources={sources}&destinations={dest}&annotations=distance,duration"
        )
        req = urllib.request.Request(url, headers={"User-Agent": "kptl-planner/1.0"})
        with urllib.request.urlopen(req, timeout=2.5) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        distances = data.get("distances") or []
        durations = data.get("durations") or []
        for idx, g in enumerate(with_coords):
            d_m = distances[idx][0] if idx < len(distances) and distances[idx] else None
            t_s = durations[idx][0] if idx < len(durations) and durations[idx] else None
            if d_m is not None:
                metrics[g.gangId] = (
                    round(d_m / 1000.0, 1),
                    round(t_s / 60.0, 0) if t_s is not None else None,
                )
    except Exception:
        pass
    return metrics


def _fetch_weather_forecast(target_lat, target_lng):
    forecast = {}
    if target_lat is None or target_lng is None:
        return forecast
    try:
        url = (
            f"https://api.open-meteo.com/v1/forecast"
            f"?latitude={target_lat}&longitude={target_lng}"
            f"&daily=precipitation_sum,wind_speed_10m_max&timezone=Asia%2FKolkata&forecast_days=7"
        )
        req = urllib.request.Request(url, headers={"User-Agent": "kptl-planner/1.0"})
        with urllib.request.urlopen(req, timeout=2.5) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        daily = data.get("daily") or {}
        dates = daily.get("time") or []
        rains = daily.get("precipitation_sum") or []
        winds = daily.get("wind_speed_10m_max") or []
        for idx, d_str in enumerate(dates):
            forecast[d_str] = {
                "rain_mm": float(rains[idx]) if idx < len(rains) and rains[idx] is not None else 0.0,
                "wind_kmh": float(winds[idx]) if idx < len(winds) and winds[idx] is not None else 0.0,
            }
    except Exception:
        pass
    return forecast
