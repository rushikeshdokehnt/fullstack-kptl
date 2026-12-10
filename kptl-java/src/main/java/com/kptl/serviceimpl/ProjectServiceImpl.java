package com.kptl.serviceimpl;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.kptl.entity.ProjectMaster;
import com.kptl.exception.DuplicateResourceException;
import com.kptl.mapper.ProjectMapper;
import com.kptl.repository.ProjectMasterRepository;
import com.kptl.request.dto.AddProjectDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.response.dto.PagedResponseDto;
import com.kptl.response.dto.ProjectDropdownDto;
import com.kptl.response.dto.ProjectResponseDto;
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

	@Override
	public ResponseEntity<ApiResponseDto> getProjects(int page, int size) {
		Pageable pageable = PageRequest.of(page, size, Sort.by("createdDate").descending());
		Page<ProjectMaster> projectPage = projectMasterRepository.findAll(pageable);

		List<ProjectResponseDto> projectResponseDto = projectPage.getContent().stream()
				.map(projectMapper::toProjectResponseDto)
				.collect(Collectors.toList());

		PagedResponseDto<ProjectResponseDto> pagedResponse = PagedResponseDto.<ProjectResponseDto>builder()
				.content(projectResponseDto)
				.page(projectPage.getNumber())
				.size(projectPage.getSize())
				.totalElements(projectPage.getTotalElements())
				.totalPages(projectPage.getTotalPages())
				.last(projectPage.isLast())
				.build();

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Projects fetched successfully")
				.data(pagedResponse)
				.build());
	}

	@Override
	public ResponseEntity<ApiResponseDto> getProjectDropdown() {
		List<ProjectDropdownDto> dropdown = projectMasterRepository.findAll(Sort.by("projectName").ascending())
				.stream()
				.map(projectMapper::toProjectDropdownDto)
				.collect(Collectors.toList());

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Project dropdown fetched successfully")
				.data(dropdown)
				.build());
	}

}
