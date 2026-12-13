package com.kptl.response.dto;

import java.math.BigDecimal;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class GangSkillResponseDto {

	private Long gangSkillId;
	private Long gangId;
	private Long activityTypeId;
	private String activityType;
	private Integer proficiencyScore;
	private Integer experienceMonths;
	private BigDecimal standardProductivity;
	private String productivityUnit;
	private Integer minimumManpower;
	private Boolean isPrimarySkill;
}
