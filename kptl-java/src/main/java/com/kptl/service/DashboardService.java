package com.kptl.service;

import java.util.UUID;

import org.springframework.http.ResponseEntity;

import com.kptl.response.dto.ApiResponseDto;

public interface DashboardService {

    ResponseEntity<ApiResponseDto> getProjectTowersForMap(UUID projectId);

    ResponseEntity<ApiResponseDto> getProjectGangsForMap(UUID projectId);

    ResponseEntity<ApiResponseDto> getLifecycleSummary(UUID projectId);

    ResponseEntity<ApiResponseDto> getProgressBreakdown(UUID projectId, UUID sectionId);
}
