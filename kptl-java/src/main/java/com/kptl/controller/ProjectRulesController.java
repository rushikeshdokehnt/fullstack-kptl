package com.kptl.controller;

import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.kptl.request.dto.ProjectRulesDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.ProjectRulesService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/project-rules")
@RequiredArgsConstructor
public class ProjectRulesController {

	private final ProjectRulesService projectRulesService;

	@GetMapping("/{projectId}")
	public ResponseEntity<ApiResponseDto> getRulesByProjectId(@PathVariable UUID projectId) {
		return projectRulesService.getRulesByProjectId(projectId);
	}

	@PutMapping("/{projectId}")
	public ResponseEntity<ApiResponseDto> saveOrUpdateRules(
			@PathVariable UUID projectId,
			@RequestBody ProjectRulesDto dto) {
		return projectRulesService.saveOrUpdateRules(projectId, dto);
	}
}
