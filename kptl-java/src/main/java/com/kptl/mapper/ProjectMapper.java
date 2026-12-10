package com.kptl.mapper;

import org.mapstruct.Mapper;

import com.kptl.entity.ProjectMaster;
import com.kptl.request.dto.AddProjectDto;

@Mapper(componentModel = "spring")
public interface ProjectMapper {

	ProjectMaster toProjectMaster(AddProjectDto addProjectDto);
}
