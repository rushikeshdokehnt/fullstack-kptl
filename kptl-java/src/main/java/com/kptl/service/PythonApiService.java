package com.kptl.service;

import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;

import com.kptl.response.dto.ApiResponseDto;

public interface PythonApiService {

    ResponseEntity<ApiResponseDto> generateRoughPlan(UUID projectId, String activityType, String workStartDate);

    ResponseEntity<ApiResponseDto> approvePlanAndAllocateGangs(Map<String, Object> approvalRequest);

    ResponseEntity<ApiResponseDto> completeActivityAndReleaseGangs(Map<String, Object> completeRequest);
}
