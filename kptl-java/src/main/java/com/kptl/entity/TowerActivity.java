package com.kptl.entity;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

import com.kptl.enums.ActivityType;
import com.kptl.enums.ActivityStatus;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(
    name = "tower_activities",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_tower_activity_type",
            columnNames = {"tower_id", "activity_type"}
        )
    }
)
@Getter
@Setter
public class TowerActivity extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID activityId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tower_id", nullable = false)
    private TowerMaster towerMaster;

    @Enumerated(EnumType.STRING)
    @Column(name = "activity_type", nullable = false)
    private ActivityType activityType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ActivityStatus activityStatus =
            ActivityStatus.NOT_STARTED;

    @Column(precision = 5, scale = 2, nullable = false)
    private BigDecimal progressPercentage = BigDecimal.ZERO;

    private Instant plannedStartDate;

    private Instant plannedEndDate;

    private Instant actualStartDate;

    private Instant actualEndDate;

    private Integer estimatedDurationDays;

    private String assignedContractor;

    private String assignedTeam;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dependency_activity_id")
    private TowerActivity dependencyActivity;

    @Column(columnDefinition = "TEXT")
    private String blockingReason;

    @Column(columnDefinition = "TEXT")
    private String remarks;
}