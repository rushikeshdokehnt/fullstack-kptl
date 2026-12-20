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
@Table(name = "baseline_erection")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BaselineErection extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "baseline_erection_id")
    private UUID baselineErectionId;

    @Column(name = "activity_id", nullable = false)
    private Long activityId;

    @Column(name = "terrain_id", nullable = false)
    private Long terrainId;

    @Column(name = "tower_id")
    private Long towerId;

    @Column(name = "tower_extension_id", nullable = false)
    private Long towerExtensionId;

    @Column(name = "no_of_days_per_gang_per_location", nullable = false)
    private Integer noOfDaysPerGangPerLocation;

    @Column(name = "terrain", length = 100)
    private String terrain;

    @Column(name = "tower", length = 50)
    private String tower;

    @Column(name = "tower_extension", length = 50)
    private String towerExtension;
}
