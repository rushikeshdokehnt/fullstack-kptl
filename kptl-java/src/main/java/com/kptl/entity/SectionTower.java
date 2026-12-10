package com.kptl.entity;

import java.util.UUID;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(
    name = "section_towers",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_section_tower",
            columnNames = {"section_id", "tower_id"}
        ),
        @UniqueConstraint(
            name = "uk_section_sequence",
            columnNames = {"section_id", "sequence_number"}
        )
    }
)
@Getter
@Setter
public class SectionTower extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID mappingId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "section_id", nullable = false)
    private SectionMaster sectionMaster;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tower_id", nullable = false)
    private TowerMaster towerMaster;

    @Column(name = "sequence_number", nullable = false)
    private Integer sequenceNumber;

    @Column(name = "is_start_ap", nullable = false)
    private Boolean isStartAp = false;

    @Column(name = "is_end_ap", nullable = false)
    private Boolean isEndAp = false;
}