package com.kptl.controller;

import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.PythonApiService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/python")
@RequiredArgsConstructor
public class PythonApiController {

    private final PythonApiService pythonApiService;

    @PostMapping("/rough-plan")
    public ResponseEntity<ApiResponseDto> generateRoughPlan(
            @RequestParam UUID projectId,
            @RequestParam(defaultValue = "FOUNDATION") String activityType,
            @RequestParam(required = false) String workStartDate) {
        return pythonApiService.generateRoughPlan(projectId, activityType, workStartDate);
    }

    @PostMapping("/approve-plan")
    public ResponseEntity<ApiResponseDto> approvePlan(@RequestBody Map<String, Object> approvalRequest) {
        return pythonApiService.approvePlanAndAllocateGangs(approvalRequest);
    }

    @PostMapping("/complete-activity")
    public ResponseEntity<ApiResponseDto> completeActivity(@RequestBody Map<String, Object> completeRequest) {
        return pythonApiService.completeActivityAndReleaseGangs(completeRequest);
    }
}
