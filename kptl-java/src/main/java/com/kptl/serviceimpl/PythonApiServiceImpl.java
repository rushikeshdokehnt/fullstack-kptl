package com.kptl.serviceimpl;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.kptl.entity.GangDetails;
import com.kptl.entity.ProjectMaster;
import com.kptl.entity.GangSkill;
import com.kptl.entity.ProjectRules;
import com.kptl.entity.ProjectVendor;
import com.kptl.entity.TowerMaster;
import com.kptl.enums.GangStatus;
import com.kptl.exception.ResourceNotFoundException;
import com.kptl.python.client.PythonPlanningClient;
import com.kptl.repository.GangDetailsRepository;
import com.kptl.repository.GangSkillRepository;
import com.kptl.repository.ProjectMasterRepository;
import com.kptl.repository.ProjectRulesRepository;
import com.kptl.repository.ProjectVendorRepository;
import com.kptl.repository.TowerMasterRepository;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.PythonApiService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PythonApiServiceImpl implements PythonApiService {

    private final PythonPlanningClient pythonPlanningClient;
    private final ProjectMasterRepository projectMasterRepository;
    private final ProjectRulesRepository projectRulesRepository;
    private final ProjectVendorRepository projectVendorRepository;
    private final GangDetailsRepository gangDetailsRepository;
    private final GangSkillRepository gangSkillRepository;
    private final TowerMasterRepository towerMasterRepository;

    @Override
    public ResponseEntity<ApiResponseDto> generateRoughPlan(UUID projectId, String activityType, String workStartDate) {
        ProjectMaster project = projectMasterRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + projectId));

        ProjectRules rules = projectRulesRepository
                .findByProjectMasterProjectIdAndDeletedDateIsNull(projectId)
                .orElseGet(() -> ProjectRules.builder().projectMaster(project).build());

        // 1. Get vendors assigned to this project
        List<ProjectVendor> projectVendors = projectVendorRepository.findAll().stream()
                .filter(pv -> pv.getProjectMaster() != null
                        && projectId.equals(pv.getProjectMaster().getProjectId())
                        && pv.getDeletedDate() == null)
                .toList();

        Set<UUID> assignedVendorIds = projectVendors.stream()
                .map(pv -> pv.getVendorMaster().getVendorId())
                .collect(Collectors.toSet());

        // 2. Get available gangs belonging to assigned vendors
        LocalDate today = LocalDate.now();
        List<Map<String, Object>> gangPayloads = gangDetailsRepository.findAll().stream()
                .filter(g -> g.getDeletedDate() == null
                        && g.getVendorMaster() != null
                        && assignedVendorIds.contains(g.getVendorMaster().getVendorId()))
                .filter(g -> g.getStartWorkUntil() == null || g.getStartWorkUntil().isBefore(today))
                .map(g -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("gangId", g.getGangId());
                    m.put("gangCode", g.getGangCode());
                    m.put("gangName", g.getGangName());
                    m.put("gangSize", g.getGangSize());
                    String targetSkill = activityType != null ? activityType.toUpperCase() : "FOUNDATION";
                    List<GangSkill> skills = gangSkillRepository.findAll().stream()
                            .filter(gs -> gs.getDeletedDate() == null
                                    && gs.getGangDetails() != null
                                    && g.getGangId().equals(gs.getGangDetails().getGangId()))
                            .toList();
                    String resolvedSkill = skills.stream()
                            .map(gs -> gs.getActivityTypeMaster() != null
                                    ? gs.getActivityTypeMaster().getActivityType().toUpperCase() : "")
                            .filter(s -> s.equals(targetSkill))
                            .findFirst()
                            .orElse(skills.stream()
                                    .map(gs -> gs.getActivityTypeMaster() != null
                                            ? gs.getActivityTypeMaster().getActivityType().toUpperCase() : "")
                                    .filter(s -> !s.isEmpty())
                                    .findFirst()
                                    .orElse("NONE"));
                    m.put("skillType", resolvedSkill);
                    m.put("dailyProductivityTowers", Math.max(0.5, g.getGangSize() * 0.25));
                    m.put("historicalEfficiency", 0.88);
                    m.put("available", true);
                    m.put("latitude", g.getGangLatitude());
                    m.put("longitude", g.getGangLongitude());
                    return m;
                })
                .toList();

        // 3. Get towers for this project
        List<Map<String, Object>> towerPayloads = towerMasterRepository.findAll().stream()
                .filter(t -> t.getDeletedDate() == null
                        && t.getProjectMaster() != null
                        && projectId.equals(t.getProjectMaster().getProjectId()))
                .map(t -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("towerId", String.valueOf(t.getTowerId()));
                    m.put("towerCode", t.getTowerNumber() != null ? t.getTowerNumber() : "T-" + t.getTowerId());
                    m.put("sequenceNumber", 0);
                    m.put("isCritical", Boolean.TRUE.equals(t.getIsCritical()));
                    m.put("surveyDone", true);
                    m.put("rowClearance", true);
                    m.put("accessClear", true);
                    m.put("materialAvailable", true);
                    m.put("foundationDone", false);
                    m.put("erectionDone", false);
                    m.put("stringingDone", false);
                    return m;
                })
                .toList();

        if (towerPayloads.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponseDto.builder()
                    .success(false)
                    .message("No towers found in this project to work on.")
                    .build());
        }

        Map<String, Object> rulesPayload = new HashMap<>();
        rulesPayload.put("requireSurveyDone", Boolean.TRUE.equals(rules.getRequireSurveyDone()));
        rulesPayload.put("requireRowClearance", Boolean.TRUE.equals(rules.getRequireRowClearance()));
        rulesPayload.put("requireAccessClear", Boolean.TRUE.equals(rules.getRequireAccessClear()));
        rulesPayload.put("requireMaterialAvailable", Boolean.TRUE.equals(rules.getRequireMaterialAvailable()));
        rulesPayload.put("requireFoundationBeforeErection", Boolean.TRUE.equals(rules.getRequireFoundationBeforeErection()));
        rulesPayload.put("requireSectionErectionForStringing", Boolean.TRUE.equals(rules.getRequireSectionErectionForStringing()));
        rulesPayload.put("criticalPathWeight", rules.getCriticalPathWeight());
        rulesPayload.put("sectionReadinessWeight", rules.getSectionReadinessWeight());
        rulesPayload.put("gangSkillWeight", rules.getGangSkillWeight());
        rulesPayload.put("distanceTravelWeight", rules.getDistanceTravelWeight());
        rulesPayload.put("weatherOpportunityWeight", rules.getWeatherOpportunityWeight());
        rulesPayload.put("historicalProductivityWeight", rules.getHistoricalProductivityWeight());
        rulesPayload.put("mobilizationCostWeight", rules.getMobilizationCostWeight());
        rulesPayload.put("scheduleStabilityWeight", rules.getScheduleStabilityWeight());

        Map<String, Object> pythonRequest = new HashMap<>();
        pythonRequest.put("projectId", projectId.toString());
        pythonRequest.put("projectName", project.getProjectName());
        pythonRequest.put("activityType", activityType != null ? activityType.toUpperCase() : "FOUNDATION");
        pythonRequest.put("workStartDate", workStartDate != null ? workStartDate : today.toString());
        pythonRequest.put("rules", rulesPayload);
        pythonRequest.put("towers", towerPayloads);
        pythonRequest.put("gangs", gangPayloads);

        Map<String, Object> pythonResponse = pythonPlanningClient.generateRoughPlan(pythonRequest);

        List<String> enabledHardRules = new ArrayList<>();
        if (Boolean.TRUE.equals(rules.getRequireSurveyDone())) enabledHardRules.add("Survey Done");
        if (Boolean.TRUE.equals(rules.getRequireRowClearance())) enabledHardRules.add("ROW Clearance");
        if (Boolean.TRUE.equals(rules.getRequireAccessClear())) enabledHardRules.add("Access Clear");
        if (Boolean.TRUE.equals(rules.getRequireMaterialAvailable())) enabledHardRules.add("Material Available");
        if (Boolean.TRUE.equals(rules.getRequireFoundationBeforeErection())) enabledHardRules.add("Foundation Before Erection");
        if (Boolean.TRUE.equals(rules.getRequireSectionErectionForStringing())) enabledHardRules.add("Section Erection for Stringing");

        Map<String, Object> planParameters = new HashMap<>();
        planParameters.put("projectName", project.getProjectName());
        planParameters.put("activityType", pythonRequest.get("activityType"));
        planParameters.put("workStartDate", pythonRequest.get("workStartDate"));
        planParameters.put("totalTowers", towerPayloads.size());
        planParameters.put("availableGangsCount", gangPayloads.size());
        planParameters.put("enabledHardRules", enabledHardRules);
        planParameters.put("softRuleWeights", Map.of(
                "Critical Path", rules.getCriticalPathWeight(),
                "Section Readiness", rules.getSectionReadinessWeight(),
                "Gang Skill", rules.getGangSkillWeight(),
                "Distance & Travel", rules.getDistanceTravelWeight(),
                "Weather Opportunity", rules.getWeatherOpportunityWeight(),
                "Historical Productivity", rules.getHistoricalProductivityWeight(),
                "Mobilization Cost", rules.getMobilizationCostWeight(),
                "Schedule Stability", rules.getScheduleStabilityWeight()
        ));
        pythonResponse.put("planParameters", planParameters);

        return ResponseEntity.ok(ApiResponseDto.builder()
                .success(true)
                .message("Rough plan generated successfully")
                .data(pythonResponse)
                .build());
    }

    @Override
    @Transactional
    @SuppressWarnings("unchecked")
    public ResponseEntity<ApiResponseDto> approvePlanAndAllocateGangs(Map<String, Object> approvalRequest) {
        List<Number> gangIds = (List<Number>) approvalRequest.getOrDefault("gangIds", List.of());
        String startDateStr = (String) approvalRequest.get("workStartDate");
        String endDateStr = (String) approvalRequest.get("expectedEndDate");

        LocalDate startDate = startDateStr != null ? LocalDate.parse(startDateStr) : LocalDate.now();
        LocalDate endDate = endDateStr != null ? LocalDate.parse(endDateStr) : startDate.plusDays(7);

        List<Long> allocatedIds = new ArrayList<>();
        for (Number idNum : gangIds) {
            Long gangId = idNum.longValue();
            GangDetails gang = gangDetailsRepository.findById(gangId)
                    .orElseThrow(() -> new ResourceNotFoundException("Gang not found with id: " + gangId));
            gang.setStartWorkFrom(startDate);
            gang.setStartWorkUntil(endDate);
            gangDetailsRepository.save(gang);
            allocatedIds.add(gangId);
        }

        return ResponseEntity.ok(ApiResponseDto.builder()
                .success(true)
                .message("Plan approved and gangs allocated until " + endDate)
                .data(Map.of(
                        "allocatedGangIds", allocatedIds,
                        "workStartDate", startDate.toString(),
                        "expectedEndDate", endDate.toString()
                ))
                .build());
    }

    @Override
    @Transactional
    @SuppressWarnings("unchecked")
    public ResponseEntity<ApiResponseDto> completeActivityAndReleaseGangs(Map<String, Object> completeRequest) {
        List<Number> gangIds = (List<Number>) completeRequest.getOrDefault("gangIds", List.of());
        List<Long> releasedIds = new ArrayList<>();

        for (Number idNum : gangIds) {
            Long gangId = idNum.longValue();
            GangDetails gang = gangDetailsRepository.findById(gangId)
                    .orElseThrow(() -> new ResourceNotFoundException("Gang not found with id: " + gangId));
            gang.setStartWorkFrom(null);
            gang.setStartWorkUntil(null);
            gangDetailsRepository.save(gang);
            releasedIds.add(gangId);
        }

        return ResponseEntity.ok(ApiResponseDto.builder()
                .success(true)
                .message("Activity completed and gangs marked available")
                .data(Map.of("releasedGangIds", releasedIds))
                .build());
    }
}
