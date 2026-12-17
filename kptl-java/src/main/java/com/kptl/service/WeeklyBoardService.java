package com.kptl.service;

import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;

import com.kptl.response.dto.ApiResponseDto;

import jakarta.servlet.http.HttpServletRequest;

public interface WeeklyBoardService {

    ResponseEntity<ApiResponseDto> getWeeklyBoard(UUID projectId, String activity);

    ResponseEntity<ApiResponseDto> updateDailyProgress(HttpServletRequest request, Map<String, Object> payload);
}
