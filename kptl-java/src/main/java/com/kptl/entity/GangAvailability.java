package com.kptl.entity;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "gang_availability")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GangAvailability extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long availabilityId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "gang_id", nullable = false)
    private GangDetails gangDetails;

    @Column(name = "available_from", nullable = false)
    private LocalDate availableFrom;

    @Column(name = "available_until", nullable = false)
    private LocalDate availableUntil;

    @Column(name = "available_manpower")
    private Integer availableManpower;

    @Column(name = "working_hours_per_day",
            precision = 4, scale = 2)
    private BigDecimal workingHoursPerDay;

    @Column(name = "is_available", nullable = false)
    private Boolean isAvailable;

    @Column(name = "reason", columnDefinition = "TEXT")
    private String reason;
}
