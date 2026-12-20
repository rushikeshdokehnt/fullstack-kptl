package com.kptl.entity;

import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "baseline_foundation")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BaselineFoundation extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "baseline_foundation_id")
    private UUID baselineFoundationId;

    @Column(name = "activity_id", nullable = false)
    private Long activityId;

    @Column(name = "terrain_id", nullable = false)
    private Long terrainId;

    @Column(name = "soil_id", nullable = false)
    private Long soilId;

    @Column(name = "tower_id", nullable = false)
    private Long towerId;

    @Column(name = "no_of_days_per_gang_per_location", nullable = false)
    private Integer noOfDaysPerGangPerLocation;

    @Column(name = "terrain", length = 100)
    private String terrain;

    @Column(name = "soil", length = 150)
    private String soil;

    @Column(name = "tower", length = 50)
    private String tower;
}
