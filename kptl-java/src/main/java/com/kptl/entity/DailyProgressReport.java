package com.kptl.entity;

import java.math.BigDecimal;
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
@Table(name = "daily_progress_reports")
@Getter
@Setter
public class DailyProgressReport extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID dprId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "activity_id", nullable = false)
    private TowerActivity towerActivity;

    @Column(name = "report_date", nullable = false)
    private LocalDate reportDate;

    @Column(precision = 5, scale = 2, nullable = false)
    private BigDecimal progressDelta = BigDecimal.ZERO;

    private Integer manpowerCount;

    private String reportedBy;

    @Column(columnDefinition = "TEXT")
    private String remarks;
}
