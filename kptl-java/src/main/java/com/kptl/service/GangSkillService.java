package com.kptl.service;

import org.springframework.http.ResponseEntity;

import com.kptl.request.dto.AddGangSkillDto;
import com.kptl.response.dto.ApiResponseDto;

public interface GangSkillService {

	ResponseEntity<ApiResponseDto> addSkill(AddGangSkillDto dto);

	ResponseEntity<ApiResponseDto> getSkillsByGangId(Long gangId);

	ResponseEntity<ApiResponseDto> getActivityTypeDropdown();

	ResponseEntity<ApiResponseDto> updateSkill(Long gangSkillId, AddGangSkillDto dto);

	ResponseEntity<ApiResponseDto> deleteSkill(Long gangSkillId);
}
