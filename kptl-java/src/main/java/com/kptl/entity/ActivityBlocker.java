package com.kptl.entity;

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
@Table(name = "activity_blockers")
@Getter
@Setter
public class ActivityBlocker extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID blockerId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "activity_id", nullable = false)
    private TowerActivity towerActivity;

    @Column(nullable = false)
    private String blockerType;

    @Column(nullable = false) 
    private String status = "OPEN"; 

    @Column(nullable = false)
    private LocalDate reportedDate;

    private LocalDate expectedResolutionDate;

    private LocalDate resolvedDate;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String resolutionRemarks;
}
