package com.kptl.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.kptl.request.dto.AddSectionDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.SectionService;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/v1")
@Slf4j
@RequiredArgsConstructor
public class SectionController {

	private final SectionService sectionService;

	@PostMapping("/add-section")
	public ResponseEntity<ApiResponseDto> addSection(
			HttpServletRequest request,
			@RequestBody List<AddSectionDto> addSectionDtos) {
		log.info("Called SectionController | addSection");
		return sectionService.addSection(request, addSectionDtos);
	}
}
