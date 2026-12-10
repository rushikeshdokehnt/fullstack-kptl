package com.kptl.response.dto;

import java.math.BigDecimal;
import java.util.UUID;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SectionTowerResponseDto {

	private UUID mappingId;
	private UUID sectionId;
	private String sectionName;
	private UUID towerId;
	private String towerNumber;
	private String towerName;
	private String towerType;
	private String towerCategory;
	private Integer routeSequence;
	private Integer sequenceNumber;
	private BigDecimal chainageKm;
	private BigDecimal towerHeightM;
	private String foundationType;
	private String village;
	private String district;
	private String accessStatus;
	private String rowClearanceStatus;
	private String materialAvailability;
	private Boolean isStartAp;
	private Boolean isEndAp;
}
