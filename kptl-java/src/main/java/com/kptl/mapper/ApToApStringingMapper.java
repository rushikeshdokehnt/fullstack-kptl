package com.kptl.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.kptl.entity.SectionMaster;
import com.kptl.response.dto.ApToApStringingResponseDto;

@Mapper(componentModel = "spring")
public interface ApToApStringingMapper {

	@Mapping(source = "projectMaster.projectId", target = "projectId")
	@Mapping(source = "projectMaster.projectName", target = "projectName")
	@Mapping(target = "totalTowers", ignore = true)
	@Mapping(target = "foundationPending", ignore = true)
	@Mapping(target = "erectionPending", ignore = true)
	@Mapping(target = "readyForStringing", ignore = true)
	ApToApStringingResponseDto toResponseDto(SectionMaster sectionMaster);
}
