package com.kptl.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.kptl.request.dto.AddSectionTowersDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.SectionTowerService;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/v1")
@Slf4j
@RequiredArgsConstructor
public class SectionTowerController {

	private final SectionTowerService sectionTowerService;

	@PostMapping("/add-section-towers")
	public ResponseEntity<ApiResponseDto> addSectionTowers(
			HttpServletRequest request,
			@RequestBody AddSectionTowersDto addSectionTowersDto) {
		log.info("Called SectionTowerController | addSectionTowers");
		return sectionTowerService.addSectionTowers(request, addSectionTowersDto);
	}
}
