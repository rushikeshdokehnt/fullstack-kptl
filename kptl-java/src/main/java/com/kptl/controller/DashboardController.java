package com.kptl.controller;

import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.DashboardService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/towers")
    public ResponseEntity<ApiResponseDto> getProjectTowersForMap(
            @RequestParam(required = false) UUID projectId) {
        return dashboardService.getProjectTowersForMap(projectId);
    }

    @GetMapping("/gangs")
    public ResponseEntity<ApiResponseDto> getProjectGangsForMap(
            @RequestParam(required = false) UUID projectId) {
        return dashboardService.getProjectGangsForMap(projectId);
    }

    @GetMapping("/summary")
    public ResponseEntity<ApiResponseDto> getLifecycleSummary(
            @RequestParam(required = false) UUID projectId) {
        return dashboardService.getLifecycleSummary(projectId);
    }

    @GetMapping("/progress")
    public ResponseEntity<ApiResponseDto> getProgressBreakdown(
            @RequestParam(required = false) UUID projectId,
            @RequestParam(required = false) UUID sectionId) {
        return dashboardService.getProgressBreakdown(projectId, sectionId);
    }
}
