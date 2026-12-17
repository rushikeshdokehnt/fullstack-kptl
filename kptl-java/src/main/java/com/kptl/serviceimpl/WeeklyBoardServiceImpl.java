package com.kptl.serviceimpl;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.kptl.entity.DailyProgressReport;
import com.kptl.entity.GangAllocation;
import com.kptl.entity.TowerActivity;
import com.kptl.enums.ActivityStatus;
import com.kptl.enums.AllocationStatus;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.WeeklyBoardService;

import jakarta.persistence.EntityManager;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class WeeklyBoardServiceImpl implements WeeklyBoardService {

    private final EntityManager entityManager;

    @Override
    public ResponseEntity<ApiResponseDto> getWeeklyBoard(UUID projectId, String activity) {
        String jpql = """
                SELECT ga FROM GangAllocation ga
                JOIN FETCH ga.gangDetails g
                LEFT JOIN FETCH g.vendorMaster v
                JOIN FETCH ga.towerActivity ta
                JOIN FETCH ta.towerMaster t
                WHERE ga.deletedDate IS NULL
                  AND g.deletedDate IS NULL
                  AND (:projectId IS NULL OR t.projectMaster.projectId = :projectId)
                  AND (:activity IS NULL OR :activity = '' OR UPPER(CAST(ta.activityType AS string)) LIKE UPPER(CONCAT('%', :activity, '%')))
                ORDER BY g.gangName, ga.expectedStartDate
                """;

        List<GangAllocation> allocations = entityManager.createQuery(jpql, GangAllocation.class)
                .setParameter("projectId", projectId)
                .setParameter("activity", activity)
                .getResultList();

        Map<Long, Map<String, Object>> gangRows = new LinkedHashMap<>();
        Instant latestUpdate = null;

        for (GangAllocation ga : allocations) {
            Long gangId = ga.getGangDetails().getGangId();
            TowerActivity ta = ga.getTowerActivity();
            Map<String, Object> row = gangRows.computeIfAbsent(gangId, id -> {
                Map<String, Object> r = new HashMap<>();
                r.put("gangId", id);
                r.put("gangName", ga.getGangDetails().getGangName());
                r.put("vendorName", ga.getGangDetails().getVendorMaster() != null
                        ? ga.getGangDetails().getVendorMaster().getVendorName() : "");
                r.put("activity", ta.getActivityType() != null ? ta.getActivityType().name() : "GENERAL");
                r.put("items", new ArrayList<Map<String, Object>>());
                return r;
            });

            if (ta.getUpdatedDate() != null && (latestUpdate == null || ta.getUpdatedDate().isAfter(latestUpdate))) {
                latestUpdate = ta.getUpdatedDate();
            }

            Map<String, Object> cell = new HashMap<>();
            cell.put("allocationId", ga.getAllocationId());
            cell.put("towerId", ta.getTowerMaster().getTowerId());
            cell.put("tower", ta.getTowerMaster().getTowerNumber());
            cell.put("activityId", ta.getActivityId());
            cell.put("date", ga.getExpectedStartDate() != null
                    ? ga.getExpectedStartDate().toString() : LocalDate.now().toString());
            cell.put("status", ta.getActivityStatus() != null ? ta.getActivityStatus().name() : "NOT_STARTED");
            cell.put("pct", ta.getProgressPercentage() != null ? ta.getProgressPercentage().intValue() : 0);
            cell.put("remarks", "");

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> items = (List<Map<String, Object>>) row.get("items");
            items.add(cell);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("rows", new ArrayList<>(gangRows.values()));
        result.put("lastUpdated", latestUpdate != null ? latestUpdate.toString() : Instant.now().toString());

        return ResponseEntity.ok(ApiResponseDto.builder()
                .success(true)
                .message("Weekly board fetched successfully")
                .data(result)
                .build());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<ApiResponseDto> updateDailyProgress(
            HttpServletRequest request, Map<String, Object> payload) {
        Long allocationId = payload.get("allocationId") != null
                ? Long.valueOf(payload.get("allocationId").toString()) : null;
        UUID activityId = payload.get("activityId") != null
                ? UUID.fromString(payload.get("activityId").toString()) : null;
        String statusStr = payload.get("status") != null ? payload.get("status").toString() : "IN_PROGRESS";
        int pct = payload.get("pct") != null ? Integer.parseInt(payload.get("pct").toString()) : 0;
        String remarks = payload.get("remarks") != null ? payload.get("remarks").toString() : "";

        TowerActivity ta = null;
        if (activityId != null) {
            ta = entityManager.find(TowerActivity.class, activityId);
        }
        if (allocationId != null) {
            GangAllocation ga = entityManager.find(GangAllocation.class, allocationId);
            if (ga != null) {
                if (ta == null) {
                    ta = ga.getTowerActivity();
                }
                if ("COMPLETED".equalsIgnoreCase(statusStr) || pct >= 100) {
                    ga.setStatus(AllocationStatus.COMPLETED);
                }
                ga.setUpdatedDate(Instant.now());
                entityManager.merge(ga);
            }
        }

        // Update readiness (TowerActivity) & log DailyProgressReport
        if (ta != null) {
            ActivityStatus newStatus = parseActivityStatus(statusStr, pct);
            ta.setActivityStatus(newStatus);
            ta.setProgressPercentage(BigDecimal.valueOf(newStatus == ActivityStatus.COMPLETED ? 100 : pct));
            if (newStatus == ActivityStatus.COMPLETED && ta.getActualEndDate() == null) {
                ta.setActualEndDate(Instant.now());
            } else if (newStatus == ActivityStatus.IN_PROGRESS && ta.getActualStartDate() == null) {
                ta.setActualStartDate(Instant.now());
            }
            ta.setUpdatedDate(Instant.now());
            entityManager.merge(ta);

            DailyProgressReport dpr = new DailyProgressReport();
            dpr.setTowerActivity(ta);
            dpr.setReportDate(LocalDate.now());
            dpr.setProgressDelta(BigDecimal.valueOf(pct));
            dpr.setRemarks(remarks);
            entityManager.persist(dpr);
        }

        return ResponseEntity.ok(ApiResponseDto.builder()
                .success(true)
                .message("Daily progress updated and synced with readiness")
                .data(Instant.now().toString())
                .build());
    }

    private ActivityStatus parseActivityStatus(String statusStr, int pct) {
        if ("COMPLETED".equalsIgnoreCase(statusStr) || pct >= 100) {
            return ActivityStatus.COMPLETED;
        }
        if ("BLOCKED".equalsIgnoreCase(statusStr)) {
            return ActivityStatus.BLOCKED;
        }
        if ("IN_PROGRESS".equalsIgnoreCase(statusStr) || pct > 0) {
            return ActivityStatus.IN_PROGRESS;
        }
        return ActivityStatus.NOT_STARTED;
    }
}
