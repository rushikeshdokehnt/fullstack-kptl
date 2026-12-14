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

	// Soft Rules
	private Integer criticalTowerWeight;
	private Integer nearCompleteSectionWeight;
	private Integer nearCompleteThresholdTowers;
	private Boolean preferNearestGang;
}
