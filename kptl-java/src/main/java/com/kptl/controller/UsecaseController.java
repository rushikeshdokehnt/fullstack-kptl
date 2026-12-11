package com.kptl.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.kptl.request.dto.UsecaseRequestDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.UsecaseService;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import static com.kptl.constant.ApiConstant.USECASE;

import java.util.List;

@RestController
@RequestMapping(USECASE)
@RequiredArgsConstructor
@Slf4j
public class UsecaseController {

	private final UsecaseService usecaseService;

	@PostMapping("/add")
	public ResponseEntity<ApiResponseDto> addUsecases(HttpServletRequest request,
			@RequestBody UsecaseRequestDto usecases) {
		log.info("UsecaseController: Request to addUsecases");
		return usecaseService.addUsecases(request, usecases);
	}
	
	@GetMapping("/list")
	public ResponseEntity<ApiResponseDto> usecasesList() {
		log.info("UsecaseController: Request to fetch usecasesList");
		return usecaseService.usecasesList();
	}
}
