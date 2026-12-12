package com.kptl.controller;

import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.kptl.request.dto.AddGangDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.GangService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/gangs")
@RequiredArgsConstructor
public class GangController {

	private final GangService gangService;

	@PostMapping("/add")
	public ResponseEntity<ApiResponseDto> addGang(@RequestBody AddGangDto addGangDto) {
		return gangService.addGang(addGangDto);
	}

	@GetMapping
	public ResponseEntity<ApiResponseDto> getGangs(
			@RequestParam(required = false) UUID vendorId,
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "10") int size) {
		return gangService.getGangs(vendorId, page, size);
	}
}
