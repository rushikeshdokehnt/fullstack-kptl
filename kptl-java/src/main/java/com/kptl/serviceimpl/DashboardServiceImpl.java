package com.kptl.serviceimpl;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.kptl.entity.GangDetails;
import com.kptl.entity.TowerActivity;
import com.kptl.entity.TowerMaster;
import com.kptl.repository.TowerActivityRepository;
import com.kptl.repository.TowerMasterRepository;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.DashboardService;

import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final TowerMasterRepository towerMasterRepository;
    private final TowerActivityRepository towerActivityRepository;
    private final EntityManager entityManager;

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

    @Override
    public ResponseEntity<ApiResponseDto> getProjectGangsForMap(UUID projectId) {
        String jpql = """
                SELECT DISTINCT g FROM GangDetails g
                JOIN ProjectVendor pv ON pv.vendorMaster.vendorId = g.vendorMaster.vendorId
                WHERE g.deletedDate IS NULL
                  AND pv.deletedDate IS NULL
                  AND g.gangLatitude IS NOT NULL
                  AND g.gangLongitude IS NOT NULL
                  AND (:projectId IS NULL OR pv.projectMaster.projectId = :projectId)
                """;
        List<GangDetails> gangs = entityManager.createQuery(jpql, GangDetails.class)
                .setParameter("projectId", projectId)
                .getResultList();

        List<Map<String, Object>> payload = gangs.stream().map(g -> {
            Map<String, Object> m = new HashMap<>();
            m.put("gangId", g.getGangId());
            m.put("gangName", g.getGangName());
            m.put("vendorName", g.getVendorMaster() != null ? g.getVendorMaster().getVendorName() : "");
            m.put("latitude", g.getGangLatitude());
            m.put("longitude", g.getGangLongitude());
            m.put("status", g.getStatus());
            return m;
        }).toList();

        return ResponseEntity.ok(ApiResponseDto.builder()
                .success(true)
                .message("Map gangs fetched successfully")
                .data(payload)
                .build());
    }

    @Override
    public ResponseEntity<ApiResponseDto> getLifecycleSummary(UUID projectId) {
        Long totalProjects = entityManager.createQuery(
                "SELECT COUNT(p) FROM ProjectMaster p WHERE p.deletedDate IS NULL", Long.class)
                .getSingleResult();
        Long completedProjects = entityManager.createQuery(
                "SELECT COUNT(p) FROM ProjectMaster p WHERE p.deletedDate IS NULL AND UPPER(CAST(p.projectStatus AS string)) = 'COMPLETED'", Long.class)
                .getSingleResult();
        Long activeProjects = entityManager.createQuery(
                "SELECT COUNT(p) FROM ProjectMaster p WHERE p.deletedDate IS NULL AND UPPER(CAST(p.projectStatus AS string)) IN ('ACTIVE', 'ONGOING', 'IN_PROGRESS')", Long.class)
                .getSingleResult();
        Long pendingProjects = Math.max(0L, totalProjects - completedProjects - activeProjects);

        List<TowerMaster> towers = towerMasterRepository.findAll().stream()
                .filter(t -> t.getDeletedDate() == null
                        && (projectId == null || (t.getProjectMaster() != null && projectId.equals(t.getProjectMaster().getProjectId()))))
                .toList();

        long surveyDone = towers.stream().filter(t -> "DONE".equalsIgnoreCase(t.getSurveyStatus()) || "COMPLETED".equalsIgnoreCase(t.getSurveyStatus())).count();
        long rowClear = towers.stream().filter(t -> "APPROVED".equalsIgnoreCase(t.getRowClearanceStatus()) || "CLEAR".equalsIgnoreCase(t.getRowClearanceStatus())).count();
        long accessClear = towers.stream().filter(t -> "CLEAR".equalsIgnoreCase(t.getAccessStatus())).count();
        long materialAvail = towers.stream().filter(t -> "AVAILABLE".equalsIgnoreCase(t.getMaterialAvailability())).count();

        Long allocatedGangs = entityManager.createQuery(
                "SELECT COUNT(DISTINCT ga.gangDetails.gangId) FROM GangAllocation ga WHERE ga.deletedDate IS NULL AND (:projectId IS NULL OR ga.towerActivity.towerMaster.projectMaster.projectId = :projectId)",
                Long.class)
                .setParameter("projectId", projectId)
                .getSingleResult();

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalProjects", totalProjects);
        summary.put("activeProjects", activeProjects);
        summary.put("completedProjects", completedProjects);
        summary.put("pendingProjects", pendingProjects);
        summary.put("totalTowers", towers.size());
        summary.put("surveyDone", surveyDone);
        summary.put("rowClear", rowClear);
        summary.put("accessClear", accessClear);
        summary.put("materialAvail", materialAvail);
        summary.put("allocatedGangs", allocatedGangs);

        return ResponseEntity.ok(ApiResponseDto.builder()
                .success(true)
                .message("Lifecycle summary fetched successfully")
                .data(summary)
                .build());
    }

    @Override
    public ResponseEntity<ApiResponseDto> getProgressBreakdown(UUID projectId, UUID sectionId) {
        List<TowerMaster> towers;
        if (sectionId != null) {
            towers = entityManager.createQuery(
                    "SELECT st.towerMaster FROM SectionTower st WHERE st.deletedDate IS NULL AND st.sectionMaster.sectionId = :sectionId AND st.towerMaster.deletedDate IS NULL ORDER BY st.sequenceNumber",
                    TowerMaster.class)
                    .setParameter("sectionId", sectionId)
                    .getResultList();
        } else {
            towers = towerMasterRepository.findAll().stream()
                    .filter(t -> t.getDeletedDate() == null
                            && (projectId == null || (t.getProjectMaster() != null && projectId.equals(t.getProjectMaster().getProjectId()))))
                    .toList();
        }

        double fSum = 0, eSum = 0, sSum = 0;
        List<Map<String, Object>> towerRows = new java.util.ArrayList<>();

        for (TowerMaster t : towers) {
            List<TowerActivity> acts = towerActivityRepository.findByTowerMasterTowerIdAndDeletedDateIsNull(t.getTowerId());
            double f = 0, e = 0, s = 0;
            for (TowerActivity a : acts) {
                double pct = "COMPLETED".equalsIgnoreCase(String.valueOf(a.getActivityStatus()))
                        ? 100.0
                        : (a.getProgressPercentage() != null ? a.getProgressPercentage().doubleValue() : 0);
                String type = a.getActivityType() != null ? a.getActivityType().name() : "";
                if (type.contains("FOUNDATION")) f = pct;
                else if (type.contains("ERECTION")) e = pct;
                else if (type.contains("STRINGING")) s = pct;
            }
            fSum += f;
            eSum += e;
            sSum += s;

            if (sectionId != null) {
                Map<String, Object> row = new HashMap<>();
                row.put("towerId", t.getTowerId());
                row.put("towerNumber", t.getTowerNumber());
                row.put("foundationPct", Math.round(f));
                row.put("erectionPct", Math.round(e));
                row.put("stringingPct", Math.round(s));
                row.put("overallPct", Math.round((f + e + s) / 3.0));
                towerRows.add(row);
            }
        }

        int n = Math.max(1, towers.size());
        long fPct = Math.round(fSum / n);
        long ePct = Math.round(eSum / n);
        long sPct = Math.round(sSum / n);
        long overallPct = Math.round((fPct + ePct + sPct) / 3.0);

        Map<String, Object> data = new HashMap<>();
        data.put("overallPct", overallPct);
        data.put("foundationPct", fPct);
        data.put("erectionPct", ePct);
        data.put("stringingPct", sPct);
        data.put("towerCount", towers.size());
        data.put("towers", towerRows);

        return ResponseEntity.ok(ApiResponseDto.builder()
                .success(true)
                .message("Progress breakdown fetched successfully")
                .data(data)
                .build());
    }
}
