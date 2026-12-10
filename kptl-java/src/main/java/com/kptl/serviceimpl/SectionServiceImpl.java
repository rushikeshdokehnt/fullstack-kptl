package com.kptl.serviceimpl;

import java.util.ArrayList;
import java.util.List;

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

}
