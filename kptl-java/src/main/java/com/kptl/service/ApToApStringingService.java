package com.kptl.service;

import java.util.UUID;

import org.springframework.http.ResponseEntity;

import com.kptl.response.dto.ApiResponseDto;

public interface ApToApStringingService {

	ResponseEntity<ApiResponseDto> getApToApSections(UUID projectId, Boolean readyOnly, int page, int size);
}
