package com.kptl.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.kptl.entity.SectionMaster;
import com.kptl.request.dto.AddSectionDto;
import com.kptl.response.dto.SectionDropdownDto;
import com.kptl.response.dto.SectionResponseDto;

@Mapper(componentModel = "spring")
public interface SectionMapper {

	SectionMaster toSectionMaster(AddSectionDto addSectionDto);

	@Mapping(source = "projectMaster.projectId", target = "projectId")
	@Mapping(source = "projectMaster.projectName", target = "projectName")
	SectionResponseDto toSectionResponseDto(SectionMaster sectionMaster);

	SectionDropdownDto toSectionDropdownDto(SectionMaster sectionMaster);
}
