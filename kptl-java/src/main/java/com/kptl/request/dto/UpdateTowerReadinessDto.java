package com.kptl.request.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateTowerReadinessDto {

	private String surveyStatus;
	private String rowClearanceStatus;
	private String accessStatus;
	private String materialAvailability;
	private Boolean isCritical;
}
