package com.kptl.controller;

import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.WeeklyBoardService;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/weekly-board")
@RequiredArgsConstructor
public class WeeklyBoardController {

    private final WeeklyBoardService weeklyBoardService;

    @GetMapping
    public ResponseEntity<ApiResponseDto> getWeeklyBoard(
            @RequestParam(required = false) UUID projectId,
            @RequestParam(required = false) String activity) {
        return weeklyBoardService.getWeeklyBoard(projectId, activity);
    }

    @PostMapping("/progress")
    public ResponseEntity<ApiResponseDto> updateDailyProgress(
            HttpServletRequest request,
            @RequestBody Map<String, Object> payload) {
        return weeklyBoardService.updateDailyProgress(request, payload);
    }
}
