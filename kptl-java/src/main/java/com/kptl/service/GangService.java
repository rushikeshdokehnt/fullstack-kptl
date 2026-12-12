package com.kptl.service;

import java.util.UUID;

import org.springframework.http.ResponseEntity;

import com.kptl.request.dto.AddGangDto;
import com.kptl.response.dto.ApiResponseDto;

public interface GangService {

	ResponseEntity<ApiResponseDto> addGang(AddGangDto addGangDto);

	ResponseEntity<ApiResponseDto> getGangs(UUID vendorId, int page, int size);
}
