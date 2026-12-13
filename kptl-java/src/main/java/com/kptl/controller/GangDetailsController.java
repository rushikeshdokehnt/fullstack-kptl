package com.kptl.controller;

import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.kptl.request.dto.AddGangDetailsDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.GangDetailsService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/gang-details")
@RequiredArgsConstructor
public class GangDetailsController {

	private final GangDetailsService gangDetailsService;

	@PostMapping("/add")
	public ResponseEntity<ApiResponseDto> addGangDetails(@RequestBody AddGangDetailsDto dto) {
		return gangDetailsService.addGangDetails(dto);
	}

	@GetMapping
	public ResponseEntity<ApiResponseDto> getGangDetails(
			@RequestParam(required = false) UUID vendorId,
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "10") int size) {
		return gangDetailsService.getGangDetails(vendorId, page, size);
	}

	@GetMapping("/{gangId}")
	public ResponseEntity<ApiResponseDto> getGangDetailsById(@PathVariable Long gangId) {
		return gangDetailsService.getGangDetailsById(gangId);
	}

	@PutMapping("/{gangId}")
	public ResponseEntity<ApiResponseDto> updateGangDetails(
			@PathVariable Long gangId,
			@RequestBody AddGangDetailsDto dto) {
		return gangDetailsService.updateGangDetails(gangId, dto);
	}

	@DeleteMapping("/{gangId}")
	public ResponseEntity<ApiResponseDto> deleteGangDetails(@PathVariable Long gangId) {
		return gangDetailsService.deleteGangDetails(gangId);
	}
}
