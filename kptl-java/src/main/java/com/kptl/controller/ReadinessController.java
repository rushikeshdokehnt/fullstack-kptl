package com.kptl.controller;

import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.kptl.request.dto.UpdateTowerActivityDto;
import com.kptl.request.dto.UpdateTowerReadinessDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.ReadinessService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/readiness")
@RequiredArgsConstructor
public class ReadinessController {

	private final ReadinessService readinessService;

	@GetMapping
	public ResponseEntity<ApiResponseDto> getReadiness(
			@RequestParam(required = false) UUID projectId,
			@RequestParam(required = false) UUID sectionId,
			@RequestParam(defaultValue = "ALL") String stage,
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "10") int size) {
		return readinessService.getReadiness(projectId, sectionId, stage, page, size);
	}

	@PutMapping("/tower/{towerId}")
	public ResponseEntity<ApiResponseDto> updateTowerReadiness(
			@PathVariable UUID towerId,
			@RequestBody UpdateTowerReadinessDto dto) {
		return readinessService.updateTowerReadiness(towerId, dto);
	}

	@PutMapping("/tower/{towerId}/activity")
	public ResponseEntity<ApiResponseDto> updateTowerActivity(
			@PathVariable UUID towerId,
			@RequestParam(required = false) UUID sectionId,
			@RequestBody UpdateTowerActivityDto dto) {
		return readinessService.updateTowerActivity(towerId, sectionId, dto);
	}
}
