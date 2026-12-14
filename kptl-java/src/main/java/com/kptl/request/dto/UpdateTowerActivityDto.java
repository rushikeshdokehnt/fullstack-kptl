package com.kptl.request.dto;

import com.kptl.enums.ActivityStatus;
import com.kptl.enums.ActivityType;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateTowerActivityDto {

	private ActivityType activityType;
	private ActivityStatus status;
	private String remarks;
}
