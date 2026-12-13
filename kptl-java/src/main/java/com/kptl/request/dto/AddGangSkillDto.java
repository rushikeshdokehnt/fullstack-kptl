package com.kptl.request.dto;

import java.math.BigDecimal;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AddGangSkillDto {

	private Long gangId;
	private Long activityTypeId;
	private Integer proficiencyScore;
	private Integer experienceMonths;
	private BigDecimal standardProductivity;
	private String productivityUnit;
	private Integer minimumManpower;
	private Boolean isPrimarySkill;
}
