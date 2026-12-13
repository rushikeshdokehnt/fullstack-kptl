package com.kptl.service;

import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;

import com.kptl.request.dto.AddSectionDto;
import com.kptl.response.dto.ApiResponseDto;

import jakarta.servlet.http.HttpServletRequest;

public interface SectionService {

	ResponseEntity<ApiResponseDto> addSection(HttpServletRequest request, List<AddSectionDto> addSectionDtos);

	ResponseEntity<ApiResponseDto> getSections(UUID projectId, int page, int size);

	ResponseEntity<ApiResponseDto> getSectionDropdown(UUID projectId);

	ResponseEntity<ApiResponseDto> updateSection(UUID sectionId, AddSectionDto addSectionDto);

	ResponseEntity<ApiResponseDto> deleteSection(UUID sectionId);

}
