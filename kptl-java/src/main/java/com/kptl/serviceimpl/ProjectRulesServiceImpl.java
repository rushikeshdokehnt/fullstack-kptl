package com.kptl.serviceimpl;

import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.kptl.entity.ProjectMaster;
import com.kptl.entity.ProjectRules;
import com.kptl.exception.ResourceNotFoundException;
import com.kptl.repository.ProjectMasterRepository;
import com.kptl.repository.ProjectRulesRepository;
import com.kptl.request.dto.ProjectRulesDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.ProjectRulesService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProjectRulesServiceImpl implements ProjectRulesService {

	private final ProjectRulesRepository projectRulesRepository;
	private final ProjectMasterRepository projectMasterRepository;

	@Override
	public ResponseEntity<ApiResponseDto> getRulesByProjectId(UUID projectId) {
		ProjectRules rules = projectRulesRepository
				.findByProjectMasterProjectIdAndDeletedDateIsNull(projectId)
				.orElseGet(() -> ProjectRules.builder().build());

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Project rules fetched successfully")
				.data(toDto(projectId, rules))
				.build());
	}

	@Override
	public ResponseEntity<ApiResponseDto> saveOrUpdateRules(UUID projectId, ProjectRulesDto dto) {
		ProjectMaster project = projectMasterRepository.findById(projectId)
				.orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + projectId));

		ProjectRules rules = projectRulesRepository
				.findByProjectMasterProjectIdAndDeletedDateIsNull(projectId)
				.orElseGet(() -> ProjectRules.builder().projectMaster(project).build());

		if (dto.getRequireSurveyDone() != null) rules.setRequireSurveyDone(dto.getRequireSurveyDone());
		if (dto.getRequireRowClearance() != null) rules.setRequireRowClearance(dto.getRequireRowClearance());
		if (dto.getRequireAccessClear() != null) rules.setRequireAccessClear(dto.getRequireAccessClear());
		if (dto.getRequireMaterialAvailable() != null) rules.setRequireMaterialAvailable(dto.getRequireMaterialAvailable());
		if (dto.getRequireFoundationBeforeErection() != null) rules.setRequireFoundationBeforeErection(dto.getRequireFoundationBeforeErection());
		if (dto.getRequireSectionErectionForStringing() != null) rules.setRequireSectionErectionForStringing(dto.getRequireSectionErectionForStringing());

		if (dto.getCriticalTowerWeight() != null) rules.setCriticalTowerWeight(dto.getCriticalTowerWeight());
		if (dto.getNearCompleteSectionWeight() != null) rules.setNearCompleteSectionWeight(dto.getNearCompleteSectionWeight());
		if (dto.getNearCompleteThresholdTowers() != null) rules.setNearCompleteThresholdTowers(dto.getNearCompleteThresholdTowers());
		if (dto.getPreferNearestGang() != null) rules.setPreferNearestGang(dto.getPreferNearestGang());

		projectRulesRepository.save(rules);

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Project rules saved successfully")
				.data(toDto(projectId, rules))
				.build());
	}

	private ProjectRulesDto toDto(UUID projectId, ProjectRules r) {
		return ProjectRulesDto.builder()
				.projectId(projectId)
				.requireSurveyDone(r.getRequireSurveyDone())
				.requireRowClearance(r.getRequireRowClearance())
				.requireAccessClear(r.getRequireAccessClear())
				.requireMaterialAvailable(r.getRequireMaterialAvailable())
				.requireFoundationBeforeErection(r.getRequireFoundationBeforeErection())
				.requireSectionErectionForStringing(r.getRequireSectionErectionForStringing())
				.criticalTowerWeight(r.getCriticalTowerWeight())
				.nearCompleteSectionWeight(r.getNearCompleteSectionWeight())
				.nearCompleteThresholdTowers(r.getNearCompleteThresholdTowers())
				.preferNearestGang(r.getPreferNearestGang())
				.build();
	}
}
