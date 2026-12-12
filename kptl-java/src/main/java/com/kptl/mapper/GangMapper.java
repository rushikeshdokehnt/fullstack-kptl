package com.kptl.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.kptl.entity.GangMaster;
import com.kptl.request.dto.AddGangDto;
import com.kptl.response.dto.GangResponseDto;

@Mapper(componentModel = "spring")
public interface GangMapper {

	GangMaster toGangMaster(AddGangDto addGangDto);

	@Mapping(source = "vendorMaster.vendorId", target = "vendorId")
	@Mapping(source = "vendorMaster.vendorName", target = "vendorName")
	GangResponseDto toGangResponseDto(GangMaster gangMaster);
}
