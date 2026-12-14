package com.kptl.request.dto;

import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectRulesDto {

	private UUID projectId;

	// Hard Rules
	private Boolean requireSurveyDone;
	private Boolean requireRowClearance;
	private Boolean requireAccessClear;
	private Boolean requireMaterialAvailable;
	private Boolean requireFoundationBeforeErection;
	private Boolean requireSectionErectionForStringing;

	// Soft Rules (Normalized Weights, Total = 100%)
	private Double criticalPathWeight;
	private Double sectionReadinessWeight;
	private Double gangSkillWeight;
	private Double distanceTravelWeight;
	private Double weatherOpportunityWeight;
	private Double historicalProductivityWeight;
	private Double mobilizationCostWeight;
	private Double scheduleStabilityWeight;
}
