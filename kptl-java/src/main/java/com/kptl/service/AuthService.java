package com.kptl.service;

import org.springframework.http.ResponseEntity;

import com.kptl.request.dto.LoginRequest;
import com.kptl.request.dto.RegisterRequestDto;
import com.kptl.response.dto.ApiResponseDto;

public interface AuthService {

	ResponseEntity<ApiResponseDto> register(RegisterRequestDto req);

	ResponseEntity<ApiResponseDto> login(LoginRequest loginRequest);

	
}
