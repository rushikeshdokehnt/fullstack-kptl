package com.kptl.entity;

import java.math.BigDecimal;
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
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "tower_volume_master")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TowerVolumeMaster extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "volume_id")
    private UUID volumeId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private ProjectMaster projectMaster;

    @Column(name = "activity_code", length = 20)
    private String activityCode;

    @Column(name = "classification", length = 30)
    private String classification;

    @Column(name = "tower_type", nullable = false, length = 50)
    private String towerType;

    @Column(name = "volume", precision = 12, scale = 3)
    private BigDecimal volume;

    @Column(name = "uom", length = 20)
    private String uom;

    @Column(name = "steel_6", precision = 12, scale = 3)
    private BigDecimal steel6;

    @Column(name = "steel_8", precision = 12, scale = 3)
    private BigDecimal steel8;

    @Column(name = "steel_10", precision = 12, scale = 3)
    private BigDecimal steel10;

    @Column(name = "steel_12", precision = 12, scale = 3)
    private BigDecimal steel12;

    @Column(name = "steel_16", precision = 12, scale = 3)
    private BigDecimal steel16;

    @Column(name = "steel_20", precision = 12, scale = 3)
    private BigDecimal steel20;

    @Column(name = "steel_25", precision = 12, scale = 3)
    private BigDecimal steel25;

    @Column(name = "steel_28", precision = 12, scale = 3)
    private BigDecimal steel28;

    @Column(name = "steel_32", precision = 12, scale = 3)
    private BigDecimal steel32;

    @Column(name = "cement", precision = 12, scale = 3)
    private BigDecimal cement;

    @Column(name = "tt_ext", length = 50)
    private String ttExt;
}
