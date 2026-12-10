package com.kptl.response.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SectionResponseDto {

	private UUID sectionId;
	private UUID projectId;
	private String projectName;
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
