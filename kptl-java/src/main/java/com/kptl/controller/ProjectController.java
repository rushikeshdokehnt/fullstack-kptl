package com.kptl.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.kptl.request.dto.AddProjectDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.ProjectService;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/v1")
@Slf4j
@RequiredArgsConstructor
public class ProjectController {
	
	private final ProjectService projectService;

	@PostMapping("/add-project")
	public ResponseEntity<ApiResponseDto> addProject(HttpServletRequest request,@RequestBody AddProjectDto addProjectDto){
		log.info("Called ProjectController  | addProject");
	    return projectService.addProject(request,addProjectDto);
	}

	@GetMapping("/projects")
	public ResponseEntity<ApiResponseDto> getProjects(
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "10") int size) {
		return projectService.getProjects(page, size);
	}

	@GetMapping("/projects/dropdown")
	public ResponseEntity<ApiResponseDto> getProjectDropdown() {
		return projectService.getProjectDropdown();
	}
}
