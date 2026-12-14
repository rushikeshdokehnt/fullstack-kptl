package com.kptl.controller;

import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.ApToApStringingService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/ap-to-ap-stringing")
@RequiredArgsConstructor
public class ApToApStringingController {

	private final ApToApStringingService apToApStringingService;

	@GetMapping
	public ResponseEntity<ApiResponseDto> getApToApSections(
			@RequestParam(required = false) UUID projectId,
			@RequestParam(defaultValue = "false") Boolean readyOnly,
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "10") int size) {
		return apToApStringingService.getApToApSections(projectId, readyOnly, page, size);
	}
}
