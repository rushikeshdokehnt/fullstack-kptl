package com.kptl.response.dto;

import java.math.BigDecimal;
import java.util.UUID;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ApToApStringingResponseDto {

	private UUID sectionId;
	private String sectionName;
	private Integer sectionNumber;
	private UUID projectId;
	private String projectName;
	private BigDecimal sectionLengthKm;
	private int totalTowers;
	private int foundationPending;
	private int erectionPending;
	private String stringingStatus;
	private boolean readyForStringing;
}
