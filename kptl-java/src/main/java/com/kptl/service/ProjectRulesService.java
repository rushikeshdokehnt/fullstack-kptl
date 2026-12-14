package com.kptl.service;

import java.util.UUID;

import org.springframework.http.ResponseEntity;

import com.kptl.request.dto.ProjectRulesDto;
import com.kptl.response.dto.ApiResponseDto;

public interface ProjectRulesService {

	ResponseEntity<ApiResponseDto> getRulesByProjectId(UUID projectId);

	ResponseEntity<ApiResponseDto> saveOrUpdateRules(UUID projectId, ProjectRulesDto dto);
}
