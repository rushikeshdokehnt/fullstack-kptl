package com.kptl.service;

import org.springframework.http.ResponseEntity;

import com.kptl.request.dto.AddGangAvailabilityDto;
import com.kptl.response.dto.ApiResponseDto;

public interface GangAvailabilityService {

	ResponseEntity<ApiResponseDto> addAvailability(AddGangAvailabilityDto dto);

	ResponseEntity<ApiResponseDto> getAvailabilityByGangId(Long gangId);

	ResponseEntity<ApiResponseDto> updateAvailability(Long availabilityId, AddGangAvailabilityDto dto);

	ResponseEntity<ApiResponseDto> deleteAvailability(Long availabilityId);
}
