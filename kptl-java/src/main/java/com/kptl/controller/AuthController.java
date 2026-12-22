package com.kptl.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.kptl.request.dto.LoginRequest;
import com.kptl.request.dto.RefreshTokenRequest;
import com.kptl.request.dto.RegisterRequestDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.AuthService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import static com.kptl.constant.ApiConstant.AUTH;
import static com.kptl.constant.ApiConstant.REGISTER;
import static com.kptl.constant.ApiConstant.LOGIN;

@RestController
@RequestMapping(AUTH)
@Slf4j
@RequiredArgsConstructor
public class AuthController {

	private final AuthService authService;

	@PostMapping(REGISTER)
	public ResponseEntity<ApiResponseDto> register(@RequestBody RegisterRequestDto req) {
		log.info("[AuthController] register called for email: {}", req.getEmail());
		return authService.register(req);

	}
	
	
	@PostMapping(LOGIN)
	public ResponseEntity<ApiResponseDto> login(@RequestBody LoginRequest loginRequest){
		log.info("Request to login user");
		return authService.login(loginRequest);
	}

	@PostMapping("/refresh")
	public ResponseEntity<ApiResponseDto> refreshToken(@RequestBody RefreshTokenRequest request) {
		return authService.refreshToken(request);
	}

	@PostMapping("/logout")
	public ResponseEntity<ApiResponseDto> logout(@RequestBody(required = false) RefreshTokenRequest request) {
		return authService.logout(request);
	}
}
