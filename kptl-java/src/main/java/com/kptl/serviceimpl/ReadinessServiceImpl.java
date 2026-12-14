package com.kptl.serviceimpl;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.kptl.entity.ProjectRules;
import com.kptl.entity.SectionTower;
import com.kptl.entity.TowerActivity;
import com.kptl.entity.TowerMaster;
import com.kptl.enums.ActivityStatus;
import com.kptl.enums.ActivityType;
import com.kptl.exception.BadRequestException;
import com.kptl.exception.ResourceNotFoundException;
import com.kptl.repository.ProjectRulesRepository;
import com.kptl.repository.SectionMasterRepository;
import com.kptl.repository.SectionTowerRepository;
import com.kptl.repository.TowerActivityRepository;
import com.kptl.repository.TowerMasterRepository;
import com.kptl.request.dto.UpdateTowerActivityDto;
import com.kptl.request.dto.UpdateTowerReadinessDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.response.dto.PagedResponseDto;
import com.kptl.response.dto.TowerReadinessResponseDto;
import com.kptl.service.ReadinessService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ReadinessServiceImpl implements ReadinessService {

	private final SectionTowerRepository sectionTowerRepository;
	private final SectionMasterRepository sectionMasterRepository;
	private final TowerMasterRepository towerMasterRepository;
	private final TowerActivityRepository towerActivityRepository;
	private final ProjectRulesRepository projectRulesRepository;

	@Override
	public ResponseEntity<ApiResponseDto> getReadiness(
			UUID projectId, UUID sectionId, String stage, int page, int size) {
		Pageable pageable = PageRequest.of(page, size, Sort.by("sequenceNumber").ascending());
		Page<SectionTower> towerPage;
		if (sectionId != null) {
			towerPage = sectionTowerRepository.findBySectionMasterSectionIdAndDeletedDateIsNull(sectionId, pageable);
		} else if (projectId != null) {
			towerPage = sectionTowerRepository
					.findBySectionMasterProjectMasterProjectIdAndDeletedDateIsNull(projectId, pageable);
		} else {
			towerPage = sectionTowerRepository.findByDeletedDateIsNull(pageable);
		}

		List<TowerReadinessResponseDto> content = towerPage.getContent().stream()
				.map(this::mapToReadinessDto)
				.filter(dto -> {
					if ("FOUNDATION".equalsIgnoreCase(stage)) {
						return Boolean.TRUE.equals(dto.getReady())
								&& !"COMPLETED".equalsIgnoreCase(dto.getFoundationStatus());
					}
					if ("ERECTION".equalsIgnoreCase(stage)) {
						return "COMPLETED".equalsIgnoreCase(dto.getFoundationStatus())
								&& !"COMPLETED".equalsIgnoreCase(dto.getErectionStatus());
					}
					return true;
				})
				.collect(Collectors.toList());

		PagedResponseDto<TowerReadinessResponseDto> paged = PagedResponseDto.<TowerReadinessResponseDto>builder()
				.content(content)
				.page(towerPage.getNumber())
				.size(towerPage.getSize())
				.totalElements(towerPage.getTotalElements())
				.totalPages(towerPage.getTotalPages())
				.last(towerPage.isLast())
				.build();

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Tower readiness fetched successfully")
				.data(paged)
				.build());
	}

	@Override
	public ResponseEntity<ApiResponseDto> updateTowerReadiness(UUID towerId, UpdateTowerReadinessDto dto) {
		TowerMaster tower = towerMasterRepository.findById(towerId)
				.orElseThrow(() -> new ResourceNotFoundException("Tower not found with id: " + towerId));

		if (dto.getSurveyStatus() != null) tower.setSurveyStatus(dto.getSurveyStatus());
		if (dto.getRowClearanceStatus() != null) tower.setRowClearanceStatus(dto.getRowClearanceStatus());
		if (dto.getAccessStatus() != null) tower.setAccessStatus(dto.getAccessStatus());
		if (dto.getMaterialAvailability() != null) tower.setMaterialAvailability(dto.getMaterialAvailability());
		if (dto.getIsCritical() != null) tower.setIsCritical(dto.getIsCritical());

		towerMasterRepository.save(tower);

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Tower readiness updated successfully")
				.build());
	}

	@Override
	public ResponseEntity<ApiResponseDto> updateTowerActivity(
			UUID towerId, UUID sectionId, UpdateTowerActivityDto dto) {
		TowerMaster tower = towerMasterRepository.findById(towerId)
				.orElseThrow(() -> new ResourceNotFoundException("Tower not found with id: " + towerId));

		if (dto.getActivityType() == null || dto.getStatus() == null) {
			throw new BadRequestException("activityType and status are required");
		}

		if (dto.getStatus() == ActivityStatus.IN_PROGRESS || dto.getStatus() == ActivityStatus.COMPLETED) {
			validateHardRules(tower, sectionId, dto.getActivityType());
		}

		TowerActivity activity = towerActivityRepository
				.findByTowerMasterTowerIdAndActivityTypeAndDeletedDateIsNull(towerId, dto.getActivityType())
				.orElseGet(() -> {
					TowerActivity ta = new TowerActivity();
					ta.setTowerMaster(tower);
					ta.setActivityType(dto.getActivityType());
					return ta;
				});

		activity.setActivityStatus(dto.getStatus());
		if (dto.getRemarks() != null) {
			activity.setRemarks(dto.getRemarks());
		}
		towerActivityRepository.save(activity);

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Tower activity updated successfully")
				.build());
	}

	private void validateHardRules(TowerMaster tower, UUID sectionId, ActivityType targetActivity) {
		UUID projectId = (sectionId != null)
				? sectionMasterRepository.findById(sectionId)
						.map(s -> s.getProjectMaster().getProjectId())
						.orElse(null)
				: null;
		ProjectRules rules = (projectId != null)
				? projectRulesRepository.findByProjectMasterProjectIdAndDeletedDateIsNull(projectId)
						.orElseGet(() -> ProjectRules.builder().build())
				: ProjectRules.builder().build();

		if (Boolean.TRUE.equals(rules.getRequireSurveyDone())
				&& !"DONE".equalsIgnoreCase(tower.getSurveyStatus())) {
			throw new BadRequestException("Hard Rule: Survey must be DONE before starting " + targetActivity);
		}
		if (Boolean.TRUE.equals(rules.getRequireRowClearance())
				&& !"APPROVED".equalsIgnoreCase(tower.getRowClearanceStatus())) {
			throw new BadRequestException("Hard Rule: ROW Clearance must be APPROVED before starting " + targetActivity);
		}
		if (Boolean.TRUE.equals(rules.getRequireAccessClear())
				&& !"CLEAR".equalsIgnoreCase(tower.getAccessStatus())) {
			throw new BadRequestException("Hard Rule: Access must be CLEAR before starting " + targetActivity);
		}
		if (Boolean.TRUE.equals(rules.getRequireMaterialAvailable())
				&& !"AVAILABLE".equalsIgnoreCase(tower.getMaterialAvailability())) {
			throw new BadRequestException("Hard Rule: Material must be AVAILABLE before starting " + targetActivity);
		}

		if (targetActivity == ActivityType.TOWER_ERECTION
				&& Boolean.TRUE.equals(rules.getRequireFoundationBeforeErection())) {
			boolean foundationDone = towerActivityRepository
					.findByTowerMasterTowerIdAndActivityTypeAndDeletedDateIsNull(
							tower.getTowerId(), ActivityType.FOUNDATION)
					.map(a -> a.getActivityStatus() == ActivityStatus.COMPLETED)
					.orElse(false);
			if (!foundationDone) {
				throw new BadRequestException("Hard Rule: FOUNDATION must be COMPLETED before TOWER_ERECTION");
			}
		}

		if (targetActivity == ActivityType.STRINGING
				&& Boolean.TRUE.equals(rules.getRequireSectionErectionForStringing())
				&& sectionId != null) {
			List<SectionTower> sectionTowers = sectionTowerRepository
					.findBySectionMasterSectionIdAndDeletedDateIsNull(sectionId);
			for (SectionTower st : sectionTowers) {
				boolean erectionDone = towerActivityRepository
						.findByTowerMasterTowerIdAndActivityTypeAndDeletedDateIsNull(
								st.getTowerMaster().getTowerId(), ActivityType.TOWER_ERECTION)
						.map(a -> a.getActivityStatus() == ActivityStatus.COMPLETED)
						.orElse(false);
				if (!erectionDone) {
					throw new BadRequestException(
							"Hard Rule: All towers in the section must complete TOWER_ERECTION before STRINGING");
				}
			}
		}
	}

	private TowerReadinessResponseDto mapToReadinessDto(SectionTower st) {
		TowerMaster tower = st.getTowerMaster();
		UUID projectId = st.getSectionMaster().getProjectMaster().getProjectId();
		ProjectRules rules = projectRulesRepository
				.findByProjectMasterProjectIdAndDeletedDateIsNull(projectId)
				.orElseGet(() -> ProjectRules.builder().build());

		List<String> blockers = new ArrayList<>();
		if (Boolean.TRUE.equals(rules.getRequireSurveyDone())
				&& !"DONE".equalsIgnoreCase(tower.getSurveyStatus())) {
			blockers.add("Survey Pending");
		}
		if (Boolean.TRUE.equals(rules.getRequireRowClearance())
				&& !"APPROVED".equalsIgnoreCase(tower.getRowClearanceStatus())) {
			blockers.add("ROW Pending");
		}
		if (Boolean.TRUE.equals(rules.getRequireAccessClear())
				&& !"CLEAR".equalsIgnoreCase(tower.getAccessStatus())) {
			blockers.add("Access Blocked");
		}
		if (Boolean.TRUE.equals(rules.getRequireMaterialAvailable())
				&& !"AVAILABLE".equalsIgnoreCase(tower.getMaterialAvailability())) {
			blockers.add("Material Unavailable");
		}

		Map<ActivityType, ActivityStatus> activityMap = towerActivityRepository
				.findByTowerMasterTowerIdAndDeletedDateIsNull(tower.getTowerId())
				.stream()
				.collect(Collectors.toMap(
						TowerActivity::getActivityType,
						TowerActivity::getActivityStatus,
						(a, b) -> b));

		return TowerReadinessResponseDto.builder()
				.towerId(tower.getTowerId())
				.sectionId(st.getSectionMaster().getSectionId())
				.sectionName(st.getSectionMaster().getSectionName())
				.projectId(projectId)
				.projectName(st.getSectionMaster().getProjectMaster().getProjectName())
				.towerNumber(tower.getTowerNumber())
				.towerName(tower.getTowerName())
				.sequenceNumber(st.getSequenceNumber())
				.surveyStatus(tower.getSurveyStatus() != null ? tower.getSurveyStatus() : "PENDING")
				.rowClearanceStatus(tower.getRowClearanceStatus())
				.accessStatus(tower.getAccessStatus())
				.materialAvailability(tower.getMaterialAvailability())
				.isCritical(Boolean.TRUE.equals(tower.getIsCritical()))
				.foundationStatus(activityMap.getOrDefault(ActivityType.FOUNDATION, ActivityStatus.NOT_STARTED).name())
				.erectionStatus(activityMap.getOrDefault(ActivityType.TOWER_ERECTION, ActivityStatus.NOT_STARTED).name())
				.stringingStatus(activityMap.getOrDefault(ActivityType.STRINGING, ActivityStatus.NOT_STARTED).name())
				.ready(blockers.isEmpty())
				.blockedReason(String.join(", ", blockers))
				.build();
	}
}
