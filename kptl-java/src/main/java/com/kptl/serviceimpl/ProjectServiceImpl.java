package com.kptl.serviceimpl;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.kptl.entity.ProjectMaster;
import com.kptl.entity.ProjectVendor;
import com.kptl.entity.VendorMaster;
import com.kptl.exception.DuplicateResourceException;
import com.kptl.mapper.ProjectMapper;
import com.kptl.repository.ProjectMasterRepository;
import com.kptl.repository.ProjectVendorRepository;
import com.kptl.repository.VendorMasterRepository;
import com.kptl.request.dto.AddProjectDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.response.dto.PagedResponseDto;
import com.kptl.response.dto.ProjectDropdownDto;
import com.kptl.response.dto.ProjectResponseDto;
import com.kptl.response.dto.VendorDropdownDto;
import com.kptl.service.ProjectRulesService;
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

	private final ProjectVendorRepository projectVendorRepository;

	private final VendorMasterRepository vendorMasterRepository;

	private final ProjectRulesService projectRulesService;
	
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

	    ProjectMaster savedProject = projectMasterRepository.save(projectMaster);
	    syncProjectVendors(savedProject, addProjectDto.getVendorIds());
	    if (addProjectDto.getRules() != null) {
	        projectRulesService.saveOrUpdateRules(savedProject.getProjectId(), addProjectDto.getRules());
	    }

	    ApiResponseDto response = ApiResponseDto.builder()
	            .success(true)
	            .message("Project created successfully")
	            .build();

	    return ResponseEntity.status(HttpStatus.CREATED).body(response);
	}

	@Override
	public ResponseEntity<ApiResponseDto> getProjects(int page, int size) {
		Pageable pageable = PageRequest.of(page, size, Sort.by("createdDate").descending());
		Page<ProjectMaster> projectPage = projectMasterRepository.findByDeletedDateIsNull(pageable);

		List<ProjectResponseDto> projectResponseDto = projectPage.getContent().stream()
				.map(p -> {
					ProjectResponseDto dto = projectMapper.toProjectResponseDto(p);
					List<VendorDropdownDto> vendors = projectVendorRepository
							.findByProjectMasterProjectIdAndDeletedDateIsNull(p.getProjectId())
							.stream()
							.map(pv -> new VendorDropdownDto(
									pv.getVendorMaster().getVendorId(),
									pv.getVendorMaster().getVendorName()))
							.collect(Collectors.toList());
					dto.setVendors(vendors);
					return dto;
				})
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
		List<ProjectDropdownDto> dropdown = projectMasterRepository.findByDeletedDateIsNull(Sort.by("projectName").ascending())
				.stream()
				.map(projectMapper::toProjectDropdownDto)
				.collect(Collectors.toList());

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Project dropdown fetched successfully")
				.data(dropdown)
				.build());
	}

	@Override
	public ResponseEntity<ApiResponseDto> updateProject(UUID projectId, AddProjectDto dto) {
		ProjectMaster project = projectMasterRepository.findById(projectId)
				.orElseThrow(() -> new com.kptl.exception.ResourceNotFoundException("Project not found with id: " + projectId));

		if (dto.getProjectName() != null) project.setProjectName(dto.getProjectName());
		if (dto.getProjectCode() != null) project.setProjectCode(dto.getProjectCode());
		project.setClientName(dto.getClientName());
		project.setProjectManagerName(dto.getProjectManagerName());
		project.setVoltageLevel(dto.getVoltageLevel());
		project.setLengthInKm(dto.getLengthInKm());
		project.setState(dto.getState());
		project.setDistrict(dto.getDistrict());
		project.setStartDate(dto.getStartDate());
		project.setTargetCompletionDate(dto.getTargetCompletionDate());
		if (dto.getProjectStatus() != null) project.setProjectStatus(dto.getProjectStatus());

		projectMasterRepository.save(project);
		if (dto.getVendorIds() != null) {
			syncProjectVendors(project, dto.getVendorIds());
		}

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Project updated successfully")
				.build());
	}

	@Override
	public ResponseEntity<ApiResponseDto> deleteProject(UUID projectId) {
		ProjectMaster project = projectMasterRepository.findById(projectId)
				.orElseThrow(() -> new com.kptl.exception.ResourceNotFoundException("Project not found with id: " + projectId));
		Instant now = Instant.now();
		project.setDeletedDate(now);
		projectMasterRepository.save(project);

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Project and its child records deleted successfully")
				.build());
	}

	private void syncProjectVendors(ProjectMaster project, List<UUID> vendorIds) {
		List<ProjectVendor> existing = projectVendorRepository
				.findByProjectMasterProjectIdAndDeletedDateIsNull(project.getProjectId());

		Instant now = Instant.now();
		for (ProjectVendor pv : existing) {
			if (vendorIds == null || !vendorIds.contains(pv.getVendorMaster().getVendorId())) {
				pv.setDeletedDate(now);
				projectVendorRepository.save(pv);
			}
		}

		if (vendorIds == null || vendorIds.isEmpty()) {
			return;
		}

		List<UUID> existingVendorIds = existing.stream()
				.filter(pv -> pv.getDeletedDate() == null)
				.map(pv -> pv.getVendorMaster().getVendorId())
				.toList();

		for (UUID vendorId : vendorIds) {
			if (!existingVendorIds.contains(vendorId)) {
				VendorMaster vendor = vendorMasterRepository.findById(vendorId)
						.orElseThrow(() -> new com.kptl.exception.ResourceNotFoundException(
								"Vendor not found with id: " + vendorId));
				projectVendorRepository.save(ProjectVendor.builder()
						.projectMaster(project)
						.vendorMaster(vendor)
						.status("ACTIVE")
						.build());
			}
		}
	}

}
