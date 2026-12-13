package com.kptl.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.kptl.request.dto.AddSectionDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.SectionService;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/v1")
@Slf4j
@RequiredArgsConstructor
public class SectionController {

	private final SectionService sectionService;

	@PostMapping("/add-section")
	public ResponseEntity<ApiResponseDto> addSection(
			HttpServletRequest request,
			@RequestBody List<AddSectionDto> addSectionDtos) {
		log.info("Called SectionController | addSection");
		return sectionService.addSection(request, addSectionDtos);
	}

	@GetMapping("/sections")
	public ResponseEntity<ApiResponseDto> getSections(
			@RequestParam(required = false) UUID projectId,
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "10") int size) {
		return sectionService.getSections(projectId, page, size);
	}

	@GetMapping("/sections/dropdown")
	public ResponseEntity<ApiResponseDto> getSectionDropdown(
			@RequestParam(required = false) UUID projectId) {
		return sectionService.getSectionDropdown(projectId);
	}

	@PutMapping("/sections/{sectionId}")
	public ResponseEntity<ApiResponseDto> updateSection(
			@PathVariable UUID sectionId,
			@RequestBody AddSectionDto addSectionDto) {
		return sectionService.updateSection(sectionId, addSectionDto);
	}

	@DeleteMapping("/sections/{sectionId}")
	public ResponseEntity<ApiResponseDto> deleteSection(@PathVariable UUID sectionId) {
		return sectionService.deleteSection(sectionId);
	}
}
