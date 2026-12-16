package com.kptl.request.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class AddSectionTowersDto {

	private UUID projectId;

	private UUID sectionId;

	private List<SectionTowerItemDto> towers;

	@Setter
	@Getter
	public static class SectionTowerItemDto {
		private String towerNumber;
		private String towerName;
		private String towerType;
		private String towerCategory;
		private Boolean isAnglePoint;
		private String anglePointNumber;
		private BigDecimal deviationAngle;
		private Integer routeSequence;
		private BigDecimal latitude;
		private BigDecimal longitude;
		private BigDecimal elevationM;
		private BigDecimal chainageKm;
		private BigDecimal towerHeightM;
		private String foundationType;
		private String village;
		private String district;
		private String accessStatus;
		private String rowClearanceStatus;
		private String materialAvailability;
		private String remarks;

		private String soilType;
		private BigDecimal spanM;
		private String locationCharacteristics;
		private String windZone;
		private String terrainType;
		private String coastalType;

		private Integer sequenceNumber;
		private Boolean isStartAp;
		private Boolean isEndAp;
	}
}
