package com.kptl.request.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class AddSectionDto {

	private UUID projectId;

	private String sectionName;

	private Integer sectionNumber;

	private UUID fromApId;

	private UUID toApId;

	private BigDecimal sectionLengthKm;

	private Instant plannedStartDate;

	private Instant plannedEndDate;

	private Integer priority;

	private String stringingStatus;

	private String remark;
}
