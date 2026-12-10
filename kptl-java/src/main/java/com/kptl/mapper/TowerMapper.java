package com.kptl.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.kptl.entity.SectionTower;
import com.kptl.response.dto.SectionTowerResponseDto;

@Mapper(componentModel = "spring")
public interface TowerMapper {

	@Mapping(source = "sectionMaster.sectionId", target = "sectionId")
	@Mapping(source = "sectionMaster.sectionName", target = "sectionName")
	@Mapping(source = "towerMaster.towerId", target = "towerId")
	@Mapping(source = "towerMaster.towerNumber", target = "towerNumber")
	@Mapping(source = "towerMaster.towerName", target = "towerName")
	@Mapping(source = "towerMaster.towerType", target = "towerType")
	@Mapping(source = "towerMaster.towerCategory", target = "towerCategory")
	@Mapping(source = "towerMaster.routeSequence", target = "routeSequence")
	@Mapping(source = "towerMaster.chainageKm", target = "chainageKm")
	@Mapping(source = "towerMaster.towerHeightM", target = "towerHeightM")
	@Mapping(source = "towerMaster.foundationType", target = "foundationType")
	@Mapping(source = "towerMaster.village", target = "village")
	@Mapping(source = "towerMaster.district", target = "district")
	@Mapping(source = "towerMaster.accessStatus", target = "accessStatus")
	@Mapping(source = "towerMaster.rowClearanceStatus", target = "rowClearanceStatus")
	@Mapping(source = "towerMaster.materialAvailability", target = "materialAvailability")
	SectionTowerResponseDto toSectionTowerResponseDto(SectionTower sectionTower);
}
