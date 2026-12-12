package com.kptl.entity;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

import com.kptl.enums.AllocationSource;
import com.kptl.enums.AllocationStatus;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "gang_allocation", indexes = {
    @Index(
        name = "idx_allocation_gang_dates",
        columnList = "gang_id,expected_start_date,expected_end_date"
    ),
    @Index(
        name = "idx_allocation_activity",
        columnList = "tower_activity_id"
    )
})
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GangAllocation extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "allocation_id")
    private Long allocationId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tower_activity_id", nullable = false)
    private TowerActivity towerActivity;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "gang_id", nullable = false)
    private GangDetails gangDetails;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "plan_version_id")
    private PlanningVersion planningVersion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "previous_allocation_id")
    private GangAllocation previousAllocation;

    @Column(name = "expected_start_date", nullable = false)
    private LocalDate expectedStartDate;

    @Column(name = "expected_end_date", nullable = false)
    private LocalDate expectedEndDate;

    @Column(name = "actual_start_date")
    private LocalDate actualStartDate;

    @Column(name = "actual_end_date")
    private LocalDate actualEndDate;

    @Column(name = "estimated_distance_km",
            precision = 10, scale = 3)
    private BigDecimal estimatedDistanceKm;

    @Column(name = "estimated_mobilization_cost",
            precision = 15, scale = 2)
    private BigDecimal estimatedMobilizationCost;

    @Column(name = "predicted_duration_days",
            precision = 8, scale = 2)
    private BigDecimal predictedDurationDays;

    @Column(name = "allocation_score",
            precision = 6, scale = 3)
    private BigDecimal allocationScore;

    @Enumerated(EnumType.STRING)
    @Column(name = "allocation_source", nullable = false)
    private AllocationSource allocationSource;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    @Builder.Default
    private AllocationStatus status =
            AllocationStatus.PROPOSED;

    @Column(name = "allocation_reason", columnDefinition = "TEXT")
    private String allocationReason;

    @Column(name = "approved_by")
    private Long approvedBy;

    @Column(name = "approved_at")
    private Instant approvedAt;

    @Column(name = "cancellation_reason", columnDefinition = "TEXT")
    private String cancellationReason;

    @Version
    private Long version;
}
