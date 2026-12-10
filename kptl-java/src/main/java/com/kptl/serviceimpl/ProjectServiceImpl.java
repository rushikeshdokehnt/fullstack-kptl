package com.kptl.serviceimpl;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.kptl.entity.ProjectMaster;
import com.kptl.exception.DuplicateResourceException;
import com.kptl.mapper.ProjectMapper;
import com.kptl.repository.ProjectMasterRepository;
import com.kptl.request.dto.AddProjectDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.ProjectService;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class ProjectServiceImpl implements ProjectService {

	private final ProjectMapper projectMapper;
	
	private final ProjectMasterRepository projectMasterRepository;
	
	@Override
	public ResponseEntity<ApiResponseDto> addProject(
	        HttpServletRequest request,
	        AddProjectDto addProjectDto) {

	    if (projectMasterRepository.existsByProjectCode(
	            addProjectDto.getProjectCode())) {

	        throw new DuplicateResourceException(
	                "Project code already exists"
	        );
	    }

	    ProjectMaster projectMaster =
	            projectMapper.toProjectMaster(addProjectDto);

	    projectMasterRepository.save(projectMaster);

	    ApiResponseDto response = ApiResponseDto.builder()
	            .success(true)
	            .message("Project created successfully")
	            .build();

	    return ResponseEntity.status(HttpStatus.CREATED).body(response);
	}
	

}
