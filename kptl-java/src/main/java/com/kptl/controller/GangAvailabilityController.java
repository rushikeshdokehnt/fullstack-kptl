package com.kptl.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.kptl.request.dto.AddGangAvailabilityDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.GangAvailabilityService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/gang-availability")
@RequiredArgsConstructor
public class GangAvailabilityController {

	private final GangAvailabilityService gangAvailabilityService;

	@PostMapping("/add")
	public ResponseEntity<ApiResponseDto> addAvailability(@RequestBody AddGangAvailabilityDto dto) {
		return gangAvailabilityService.addAvailability(dto);
	}

	@GetMapping("/{gangId}")
	public ResponseEntity<ApiResponseDto> getAvailabilityByGangId(@PathVariable Long gangId) {
		return gangAvailabilityService.getAvailabilityByGangId(gangId);
	}

	@PutMapping("/{availabilityId}")
	public ResponseEntity<ApiResponseDto> updateAvailability(
			@PathVariable Long availabilityId,
			@RequestBody AddGangAvailabilityDto dto) {
		return gangAvailabilityService.updateAvailability(availabilityId, dto);
	}

	@DeleteMapping("/{availabilityId}")
	public ResponseEntity<ApiResponseDto> deleteAvailability(@PathVariable Long availabilityId) {
		return gangAvailabilityService.deleteAvailability(availabilityId);
	}
}
