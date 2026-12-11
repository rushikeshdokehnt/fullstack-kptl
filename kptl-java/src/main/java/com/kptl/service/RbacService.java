package com.kptl.service;

import org.springframework.http.ResponseEntity;

import com.kptl.request.dto.RoleUsecasesRequestDto;
import com.kptl.request.dto.UpdateRoleUsecasesRequestDto;
import com.kptl.response.dto.ApiResponseDto;

import jakarta.servlet.http.HttpServletRequest;

public interface RbacService {

	ResponseEntity<ApiResponseDto> addRoleUsecase(HttpServletRequest request,
			RoleUsecasesRequestDto roleUsecasesRequestDto);

	ResponseEntity<ApiResponseDto> getRoleUsecase(Long roleId);

	ResponseEntity<ApiResponseDto> updateRoleUsecase(HttpServletRequest request,
			UpdateRoleUsecasesRequestDto updateRoleUsecasesRequestDto);

	ResponseEntity<ApiResponseDto> getRoleList();

}
