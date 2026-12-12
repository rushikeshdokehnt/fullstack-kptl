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
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
    name = "gang_skill",
    uniqueConstraints = {
        @UniqueConstraint(
            columnNames = {"gang_id", "activity_type_id"}
        )
    }
)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GangSkill extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "gang_skill_id")
    private Long gangSkillId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "gang_id", nullable = false)
    private GangDetails gangDetails;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "activity_type_id", nullable = false)
    private ActivityTypeMaster activityTypeMaster;

    @Column(name = "proficiency_score")
    private Integer proficiencyScore;

    @Column(name = "experience_months")
    private Integer experienceMonths;

    @Column(name = "standard_productivity",
            precision = 12, scale = 3)
    private BigDecimal standardProductivity;

    @Column(name = "productivity_unit", length = 30)
    private String productivityUnit;

    @Column(name = "minimum_manpower")
    private Integer minimumManpower;

    @Column(name = "is_primary_skill")
    @Builder.Default
    private Boolean isPrimarySkill = false;

    @Column(name = "is_verified", nullable = false)
    @Builder.Default
    private Boolean isVerified = false;

    @Column(name = "certification_valid_until")
    private LocalDate certificationValidUntil;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private Boolean isActive = true;
}
