package com.kptl.serviceimpl;

import java.util.ArrayList;
import java.time.Instant;
import java.util.List;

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
import com.kptl.entity.SectionMaster;
import com.kptl.exception.DuplicateResourceException;
import com.kptl.exception.ResourceNotFoundException;
import com.kptl.mapper.SectionMapper;
import com.kptl.repository.ProjectMasterRepository;
import com.kptl.repository.SectionMasterRepository;
import com.kptl.request.dto.AddSectionDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.response.dto.PagedResponseDto;
import com.kptl.response.dto.SectionDropdownDto;
import com.kptl.response.dto.SectionResponseDto;
import com.kptl.service.SectionService;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class SectionServiceImpl implements SectionService {

	private final SectionMapper sectionMapper;

	private final SectionMasterRepository sectionMasterRepository;

	private final ProjectMasterRepository projectMasterRepository;

	@Override
	public ResponseEntity<ApiResponseDto> addSection(
			HttpServletRequest request,
			List<AddSectionDto> addSectionDtos) {

		List<SectionMaster> sections = new ArrayList<>();

		for (AddSectionDto addSectionDto : addSectionDtos) {
			ProjectMaster projectMaster = projectMasterRepository.findById(addSectionDto.getProjectId())
					.orElseThrow(() -> new ResourceNotFoundException("Project not found"));

			if (sectionMasterRepository.existsByProjectMasterProjectIdAndSectionName(
					addSectionDto.getProjectId(),
					addSectionDto.getSectionName())) {

				throw new DuplicateResourceException(
						"Section name already exists for this project: " + addSectionDto.getSectionName()
				);
			}

			SectionMaster sectionMaster = sectionMapper.toSectionMaster(addSectionDto);
			sectionMaster.setProjectMaster(projectMaster);
			sections.add(sectionMaster);
		}

		sectionMasterRepository.saveAll(sections);

		ApiResponseDto response = ApiResponseDto.builder()
				.success(true)
				.message("Sections created successfully")
				.build();

		return ResponseEntity.status(HttpStatus.CREATED).body(response);
	}

	@Override
	public ResponseEntity<ApiResponseDto> getSections(UUID projectId, int page, int size) {
		Pageable pageable = PageRequest.of(page, size, Sort.by("sectionNumber").ascending());
		Page<SectionMaster> sectionPage = (projectId != null)
				? sectionMasterRepository.findByProjectMasterProjectIdAndDeletedDateIsNull(projectId, pageable)
				: sectionMasterRepository.findByDeletedDateIsNull(pageable);

		List<SectionResponseDto> content = sectionPage.getContent().stream()
				.map(sectionMapper::toSectionResponseDto)
				.collect(Collectors.toList());

		PagedResponseDto<SectionResponseDto> pagedResponse = PagedResponseDto.<SectionResponseDto>builder()
				.content(content)
				.page(sectionPage.getNumber())
				.size(sectionPage.getSize())
				.totalElements(sectionPage.getTotalElements())
				.totalPages(sectionPage.getTotalPages())
				.last(sectionPage.isLast())
				.build();

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Sections fetched successfully")
				.data(pagedResponse)
				.build());
	}

	@Override
	public ResponseEntity<ApiResponseDto> getSectionDropdown(UUID projectId) {
		List<SectionMaster> sections = (projectId != null)
				? sectionMasterRepository.findByProjectMasterProjectIdAndDeletedDateIsNullOrderBySectionNumberAsc(projectId)
				: sectionMasterRepository.findByDeletedDateIsNullOrderBySectionNumberAsc();

		List<SectionDropdownDto> dropdown = sections.stream()
				.map(sectionMapper::toSectionDropdownDto)
				.collect(Collectors.toList());

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Section dropdown fetched successfully")
				.data(dropdown)
				.build());
	}

	@Override
	public ResponseEntity<ApiResponseDto> updateSection(UUID sectionId, AddSectionDto dto) {
		SectionMaster section = sectionMasterRepository.findById(sectionId)
				.orElseThrow(() -> new com.kptl.exception.ResourceNotFoundException("Section not found with id: " + sectionId));

		if (dto.getSectionName() != null) section.setSectionName(dto.getSectionName());
		section.setSectionNumber(dto.getSectionNumber());
		section.setSectionLengthKm(dto.getSectionLengthKm());
		section.setPlannedStartDate(dto.getPlannedStartDate());
		section.setPlannedEndDate(dto.getPlannedEndDate());
		section.setPriority(dto.getPriority());
		section.setStringingStatus(dto.getStringingStatus());
		section.setRemark(dto.getRemark());

		sectionMasterRepository.save(section);

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Section updated successfully")
				.build());
	}

	@Override
	public ResponseEntity<ApiResponseDto> deleteSection(UUID sectionId) {
		SectionMaster section = sectionMasterRepository.findById(sectionId)
				.orElseThrow(() -> new com.kptl.exception.ResourceNotFoundException("Section not found with id: " + sectionId));
		section.setDeletedDate(Instant.now());
		sectionMasterRepository.save(section);

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Section deleted successfully")
				.build());
	}

}
