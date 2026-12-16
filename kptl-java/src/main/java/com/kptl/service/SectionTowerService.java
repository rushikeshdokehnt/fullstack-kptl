package com.kptl.service;

import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;

import com.kptl.request.dto.AddSectionTowersDto;
import com.kptl.response.dto.ApiResponseDto;

import jakarta.servlet.http.HttpServletRequest;

public interface SectionTowerService {

	ResponseEntity<ApiResponseDto> addSectionTowers(HttpServletRequest request, AddSectionTowersDto addSectionTowersDto);

	ResponseEntity<ApiResponseDto> getSectionTowers(UUID sectionId, int page, int size);

	ResponseEntity<ApiResponseDto> deleteSectionTower(UUID mappingId);

	ResponseEntity<byte[]> downloadTowerTemplate();

	ResponseEntity<ApiResponseDto> bulkImportSectionTowers(
			HttpServletRequest request, UUID projectId, UUID sectionId, MultipartFile file);

}
