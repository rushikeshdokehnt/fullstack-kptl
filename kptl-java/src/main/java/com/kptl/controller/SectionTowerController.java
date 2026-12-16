package com.kptl.controller;

import java.util.UUID;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.kptl.request.dto.AddSectionTowersDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.SectionTowerService;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/v1")
@Slf4j
@RequiredArgsConstructor
public class SectionTowerController {

	private final SectionTowerService sectionTowerService;

	@PostMapping("/add-section-towers")
	public ResponseEntity<ApiResponseDto> addSectionTowers(
			HttpServletRequest request,
			@RequestBody AddSectionTowersDto addSectionTowersDto) {
		log.info("Called SectionTowerController | addSectionTowers");
		return sectionTowerService.addSectionTowers(request, addSectionTowersDto);
	}

	@GetMapping("/section-towers")
	public ResponseEntity<ApiResponseDto> getSectionTowers(
			@RequestParam(required = false) UUID sectionId,
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "10") int size) {
		return sectionTowerService.getSectionTowers(sectionId, page, size);
	}

	@DeleteMapping("/section-towers/{mappingId}")
	public ResponseEntity<ApiResponseDto> deleteSectionTower(@PathVariable UUID mappingId) {
		return sectionTowerService.deleteSectionTower(mappingId);
	}

	@GetMapping("/section-towers/template")
	public ResponseEntity<byte[]> downloadTowerTemplate() {
		return sectionTowerService.downloadTowerTemplate();
	}

	@PostMapping(value = "/section-towers/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<ApiResponseDto> bulkImportSectionTowers(
			HttpServletRequest request,
			@RequestParam UUID projectId,
			@RequestParam UUID sectionId,
			@RequestParam("file") MultipartFile file) {
		return sectionTowerService.bulkImportSectionTowers(request, projectId, sectionId, file);
	}
}
