package com.kptl.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.kptl.request.dto.AddGangSkillDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.GangSkillService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/gang-skills")
@RequiredArgsConstructor
public class GangSkillController {

	private final GangSkillService gangSkillService;

	@PostMapping("/add")
	public ResponseEntity<ApiResponseDto> addSkill(@RequestBody AddGangSkillDto dto) {
		return gangSkillService.addSkill(dto);
	}

	@GetMapping("/{gangId}")
	public ResponseEntity<ApiResponseDto> getSkillsByGangId(@PathVariable Long gangId) {
		return gangSkillService.getSkillsByGangId(gangId);
	}

	@GetMapping("/activity-types/dropdown")
	public ResponseEntity<ApiResponseDto> getActivityTypeDropdown() {
		return gangSkillService.getActivityTypeDropdown();
	}

	@PutMapping("/{gangSkillId}")
	public ResponseEntity<ApiResponseDto> updateSkill(
			@PathVariable Long gangSkillId,
			@RequestBody AddGangSkillDto dto) {
		return gangSkillService.updateSkill(gangSkillId, dto);
	}

	@DeleteMapping("/{gangSkillId}")
	public ResponseEntity<ApiResponseDto> deleteSkill(@PathVariable Long gangSkillId) {
		return gangSkillService.deleteSkill(gangSkillId);
	}
}
