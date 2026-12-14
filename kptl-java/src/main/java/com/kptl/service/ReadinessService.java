package com.kptl.service;

import java.util.UUID;

import org.springframework.http.ResponseEntity;

import com.kptl.request.dto.UpdateTowerActivityDto;
import com.kptl.request.dto.UpdateTowerReadinessDto;
import com.kptl.response.dto.ApiResponseDto;

public interface ReadinessService {

	ResponseEntity<ApiResponseDto> getReadiness(UUID projectId, UUID sectionId, String stage, int page, int size);

	ResponseEntity<ApiResponseDto> updateTowerReadiness(UUID towerId, UpdateTowerReadinessDto dto);

	ResponseEntity<ApiResponseDto> updateTowerActivity(UUID towerId, UUID sectionId, UpdateTowerActivityDto dto);
}
