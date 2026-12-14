package com.kptl.entity;

import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "project_rules")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectRules extends Auditable {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID ruleId;

	@OneToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "project_id", nullable = false, unique = true)
	private ProjectMaster projectMaster;

	// Hard Rules
	@Builder.Default
	private Boolean requireSurveyDone = false;

	@Builder.Default
	private Boolean requireRowClearance = false;

	@Builder.Default
	private Boolean requireAccessClear = false;

	@Builder.Default
	private Boolean requireMaterialAvailable = false;

	@Builder.Default
	private Boolean requireFoundationBeforeErection = false;

	@Builder.Default
	private Boolean requireSectionErectionForStringing = false;

	// Soft Rules (Normalized Weights, Total = 100%)
	@Builder.Default
	private Double criticalPathWeight = 25.0;

	@Builder.Default
	private Double sectionReadinessWeight = 20.0;

	@Builder.Default
	private Double gangSkillWeight = 15.0;

	@Builder.Default
	private Double distanceTravelWeight = 10.0;

	@Builder.Default
	private Double weatherOpportunityWeight = 10.0;

	@Builder.Default
	private Double historicalProductivityWeight = 8.0;

	@Builder.Default
	private Double mobilizationCostWeight = 7.0;

	@Builder.Default
	private Double scheduleStabilityWeight = 5.0;
}
