package com.kptl.mapper;

import org.mapstruct.Mapper;

import com.kptl.entity.SectionMaster;
import com.kptl.request.dto.AddSectionDto;

@Mapper(componentModel = "spring")
public interface SectionMapper {

	SectionMaster toSectionMaster(AddSectionDto addSectionDto);
}
