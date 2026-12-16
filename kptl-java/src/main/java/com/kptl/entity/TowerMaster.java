package com.kptl.entity;

import java.math.BigDecimal;
import java.util.UUID;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(
    name = "towers",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_project_tower_number",
            columnNames = {"project_id", "tower_number"}
        )
    }
)
@Getter
@Setter
public class TowerMaster extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID towerId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private ProjectMaster projectMaster;

    @Column(name = "tower_number", nullable = false)
    private String towerNumber;

    private String towerName;

    private String towerType;

    private String towerCategory;

    @Column(name = "is_angle_point", nullable = false)
    private Boolean isAnglePoint = false;

    private String anglePointNumber;

    @Column(precision = 8, scale = 4)
    private BigDecimal deviationAngle;

    private Integer routeSequence;

    @Column(precision = 10, scale = 7)
    private BigDecimal latitude;

    @Column(precision = 10, scale = 7)
    private BigDecimal longitude;

    @Column(precision = 10, scale = 3)
    private BigDecimal elevationM;

    @Column(precision = 10, scale = 3)
    private BigDecimal chainageKm;

    @Column(precision = 10, scale = 3)
    private BigDecimal towerHeightM;

    private String foundationType;

    private String village;

    private String district;

    private String accessStatus;

    private String rowClearanceStatus;

    private String materialAvailability;

    private String surveyStatus = "PENDING";

    private Boolean isCritical = false;

    @Column(columnDefinition = "TEXT")
    private String remarks;

    private String soilType;

    @Column(precision = 10, scale = 3)
    private BigDecimal spanM;

    private String locationCharacteristics;

    private String windZone;

    private String terrainType;

    private String coastalType;
}