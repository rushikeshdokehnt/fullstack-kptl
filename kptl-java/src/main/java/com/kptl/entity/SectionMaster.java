package com.kptl.entity;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "section_master")
@Setter
@Getter
public class SectionMaster extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID sectionId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private ProjectMaster projectMaster;

    @Column(nullable = false)
    private String sectionName;

    private Integer sectionNumber;

    private UUID fromApId;

    private UUID toApId;

    @Column(precision = 10, scale = 3)
    private BigDecimal sectionLengthKm;

    private Instant plannedStartDate;

    private Instant plannedEndDate;

    private Integer priority;

    private String stringingStatus;

    @Column(length = 1000)
    private String remark;
}