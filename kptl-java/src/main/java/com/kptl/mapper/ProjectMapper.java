package com.kptl.mapper;

import org.mapstruct.Mapper;

import com.kptl.entity.ProjectMaster;
import com.kptl.request.dto.AddProjectDto;
import com.kptl.response.dto.ProjectDropdownDto;
import com.kptl.response.dto.ProjectResponseDto;

@Mapper(componentModel = "spring")
public interface ProjectMapper {

	ProjectMaster toProjectMaster(AddProjectDto addProjectDto);

	ProjectResponseDto toProjectResponseDto(ProjectMaster projectMaster);

	ProjectDropdownDto toProjectDropdownDto(ProjectMaster projectMaster);
}
