package com.kptl.service;

import org.springframework.http.ResponseEntity;

import com.kptl.request.dto.AddSectionTowersDto;
import com.kptl.response.dto.ApiResponseDto;

import jakarta.servlet.http.HttpServletRequest;

public interface SectionTowerService {

	ResponseEntity<ApiResponseDto> addSectionTowers(HttpServletRequest request, AddSectionTowersDto addSectionTowersDto);

}
