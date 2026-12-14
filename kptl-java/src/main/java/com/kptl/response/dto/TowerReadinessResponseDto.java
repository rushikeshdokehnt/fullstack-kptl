package com.kptl.response.dto;

import java.util.UUID;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class TowerReadinessResponseDto {

	private UUID towerId;
	private UUID sectionId;
	private String sectionName;
	private UUID projectId;
	private String projectName;
	private String towerNumber;
	private String towerName;
	private Integer sequenceNumber;
	private String surveyStatus;
	private String rowClearanceStatus;
	private String accessStatus;
	private String materialAvailability;
	private Boolean isCritical;
	private String foundationStatus;
	private String erectionStatus;
	private String stringingStatus;
	private Boolean ready;
	private String blockedReason;
}
