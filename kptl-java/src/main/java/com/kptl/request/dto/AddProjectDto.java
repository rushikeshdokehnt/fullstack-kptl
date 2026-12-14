package com.kptl.request.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import jakarta.persistence.Column;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class AddProjectDto {

	private String projectName;
	
	private String projectCode;
	
	private String clientName;

	private String projectManagerName;

	private Integer voltageLevel;

	private BigDecimal lengthInKm;

	private String state;

	private String district;

	private Instant startDate;

	private Instant targetCompletionDate;

	private String projectStatus;

	private List<UUID> vendorIds;

	private ProjectRulesDto rules;
}
