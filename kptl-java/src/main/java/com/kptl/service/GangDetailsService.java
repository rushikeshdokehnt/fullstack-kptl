package com.kptl.service;

import java.util.UUID;

import org.springframework.http.ResponseEntity;

import com.kptl.request.dto.AddGangDetailsDto;
import com.kptl.response.dto.ApiResponseDto;

public interface GangDetailsService {

	ResponseEntity<ApiResponseDto> addGangDetails(AddGangDetailsDto dto);

	ResponseEntity<ApiResponseDto> getGangDetails(UUID vendorId, int page, int size);

	ResponseEntity<ApiResponseDto> getGangDetailsById(Long gangId);

	ResponseEntity<ApiResponseDto> updateGangDetails(Long gangId, AddGangDetailsDto dto);

	ResponseEntity<ApiResponseDto> deleteGangDetails(Long gangId);
}
