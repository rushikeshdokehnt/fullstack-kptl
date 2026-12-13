package com.kptl.service;

import java.util.UUID;

import org.springframework.http.ResponseEntity;

import com.kptl.request.dto.AddProjectDto;
import com.kptl.response.dto.ApiResponseDto;

import jakarta.servlet.http.HttpServletRequest;

public interface ProjectService {

	ResponseEntity<ApiResponseDto> addProject(HttpServletRequest request, AddProjectDto addProjectDto);

	ResponseEntity<ApiResponseDto> getProjects(int page, int size);

	ResponseEntity<ApiResponseDto> getProjectDropdown();

	ResponseEntity<ApiResponseDto> updateProject(UUID projectId, AddProjectDto addProjectDto);

	ResponseEntity<ApiResponseDto> deleteProject(UUID projectId);

}
