from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class ProjectRulesInput(BaseModel):
    requireSurveyDone: bool = False
    requireRowClearance: bool = False
    requireAccessClear: bool = False
    requireMaterialAvailable: bool = False
    requireFoundationBeforeErection: bool = False
    requireSectionErectionForStringing: bool = False
    criticalPathWeight: float = 25.0
    sectionReadinessWeight: float = 20.0
    gangSkillWeight: float = 15.0
    distanceTravelWeight: float = 10.0
    weatherOpportunityWeight: float = 10.0
    historicalProductivityWeight: float = 8.0
    mobilizationCostWeight: float = 7.0
    scheduleStabilityWeight: float = 5.0


class TowerInput(BaseModel):
    towerId: str
    towerCode: str
    sequenceNumber: Optional[int] = 0
    sectionName: Optional[str] = "Default"
    isCritical: bool = False
    surveyDone: bool = True
    rowClearance: bool = True
    accessClear: bool = True
    materialAvailable: bool = True
    foundationDone: bool = False
    erectionDone: bool = False
    stringingDone: bool = False
    latitude: Optional[float] = None
    longitude: Optional[float] = None


class GangInput(BaseModel):
    gangId: int
    gangCode: str
    gangName: str
    gangSize: int = 1
    skillType: str = "FOUNDATION"
    dailyProductivityTowers: float = 1.0
    historicalEfficiency: float = 0.85
    available: bool = True
    latitude: Optional[float] = None
    longitude: Optional[float] = None


class RoughPlanRequest(BaseModel):
    projectId: str
    projectName: Optional[str] = None
    activityType: str = "FOUNDATION"
    workStartDate: Optional[str] = None
    rules: ProjectRulesInput = Field(default_factory=ProjectRulesInput)
    towers: List[TowerInput] = Field(default_factory=list)
    gangs: List[GangInput] = Field(default_factory=list)


class BlockedTowerItem(BaseModel):
    towerId: str
    towerCode: str
    reasons: List[str]


class SuggestedGangItem(BaseModel):
    gangId: int
    gangCode: str
    gangName: str
    skillType: str
    dailyProductivityTowers: float
    historicalEfficiency: float
    priorityScore: float
    roadDistanceKm: Optional[float] = None
    travelMinutes: Optional[float] = None
    suggestionReason: Optional[str] = None


class WhatIfScenarioItem(BaseModel):
    gangCount: int
    estimatedDays: int
    daysSavedVsSingle: int
    efficiencyFactor: float


class SuitabilityRow(BaseModel):
    rangeLabel: str
    days: Dict[str, str]
    reasons: Dict[str, str] = Field(default_factory=dict)  # Mon..Sun -> SUITABLE | CONDITIONAL | BLOCKED


class RoughPlanResponse(BaseModel):
    projectId: str
    activityType: str
    totalTowers: int
    eligibleTowers: int
    blockedCount: int
    blockedTowers: List[BlockedTowerItem]
    suggestedGangs: List[SuggestedGangItem]
    whatIfScenarios: List[WhatIfScenarioItem]
    suitabilityMatrix: List[SuitabilityRow]
    summary: Dict[str, Any] = Field(default_factory=dict)
