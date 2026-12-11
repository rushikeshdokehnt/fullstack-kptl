package com.kptl.service;

import java.util.List;

import org.springframework.http.ResponseEntity;

import com.kptl.request.dto.UsecaseRequestDto;
import com.kptl.response.dto.ApiResponseDto;

import jakarta.servlet.http.HttpServletRequest;

public interface UsecaseService {

	ResponseEntity<ApiResponseDto> addUsecases(HttpServletRequest request,UsecaseRequestDto usecases);

	ResponseEntity<ApiResponseDto> usecasesList();

}
