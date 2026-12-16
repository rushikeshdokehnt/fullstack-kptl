package com.kptl.serviceimpl;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.kptl.entity.TowerActivity;
import com.kptl.entity.TowerMaster;
import com.kptl.repository.TowerActivityRepository;
import com.kptl.repository.TowerMasterRepository;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.DashboardService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final TowerMasterRepository towerMasterRepository;
    private final TowerActivityRepository towerActivityRepository;

    @Override
    public ResponseEntity<ApiResponseDto> getProjectTowersForMap(UUID projectId) {
        List<TowerMaster> towers = towerMasterRepository.findAll().stream()
                .filter(t -> t.getDeletedDate() == null
                        && (projectId == null
                        || (t.getProjectMaster() != null
                        && projectId.equals(t.getProjectMaster().getProjectId()))))
                .toList();

        List<Map<String, Object>> result = towers.stream()
                .filter(t -> t.getLatitude() != null && t.getLongitude() != null)
                .map(t -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("towerId", t.getTowerId());
                    m.put("projectId", t.getProjectMaster() != null ? t.getProjectMaster().getProjectId() : null);
                    m.put("towerNumber", t.getTowerNumber());
                    m.put("towerName", t.getTowerName());
                    m.put("latitude", t.getLatitude());
                    m.put("longitude", t.getLongitude());
                    m.put("isCritical", Boolean.TRUE.equals(t.getIsCritical()));
                    m.put("status", resolveStatus(t));
                    m.put("remarks", t.getRemarks());
                    return m;
                })
                .toList();

        return ResponseEntity.ok(ApiResponseDto.builder()
                .success(true)
                .message("Project towers fetched for map")
                .data(result)
                .build());
    }

    private String resolveStatus(TowerMaster t) {
        List<TowerActivity> activities = towerActivityRepository.findAll().stream()
                .filter(a -> a.getDeletedDate() == null
                        && a.getTowerMaster() != null
                        && t.getTowerId().equals(a.getTowerMaster().getTowerId()))
                .toList();

        boolean anyBlocked = activities.stream().anyMatch(a -> "BLOCKED".equalsIgnoreCase(String.valueOf(a.getActivityStatus())));
        if (anyBlocked) return "BLOCKED";

        boolean anyInProgress = activities.stream().anyMatch(a -> "IN_PROGRESS".equalsIgnoreCase(String.valueOf(a.getActivityStatus())));
        if (anyInProgress) return "IN_PROGRESS";

        boolean foundationDone = false;
        boolean erectionDone = false;
        boolean stringingDone = false;

        for (TowerActivity a : activities) {
            String type = a.getActivityType() != null
                    ? String.valueOf(a.getActivityType()).toUpperCase()
                    : "";
            boolean completed = "COMPLETED".equalsIgnoreCase(String.valueOf(a.getActivityStatus()));
            if (type.contains("FOUNDATION") && completed) foundationDone = true;
            if (type.contains("ERECTION") && completed) erectionDone = true;
            if (type.contains("STRINGING") && completed) stringingDone = true;
        }

        if (stringingDone) return "COMPLETED";
        if (erectionDone) return "STRINGING_PENDING";
        if (foundationDone) return "ERECTION_PENDING";
        return "FOUNDATION_PENDING";
    }
}
