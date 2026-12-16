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
@Table(name = "tower_stock")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TowerStock extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "tower_stock_id")
    private UUID towerStockId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private ProjectMaster projectMaster;

    @Column(name = "plant", length = 30)
    private String plant;

    @Column(name = "tower_type", length = 50)
    private String towerType;

    @Column(name = "structure_code", length = 100)
    private String structureCode;

    @Column(name = "structure_description", length = 255)
    private String structureDescription;

    @Column(name = "req_qty", precision = 12, scale = 3)
    private BigDecimal reqQty;

    @Column(name = "planning_qty", precision = 12, scale = 3)
    private BigDecimal planningQty;

    @Column(name = "dispatch_qty", precision = 12, scale = 3)
    private BigDecimal dispatchQty;

    @Column(name = "foundation_qty", precision = 12, scale = 3)
    private BigDecimal foundationQty;

    @Column(name = "erection_qty", precision = 12, scale = 3)
    private BigDecimal erectionQty;

    @Column(name = "erection_wip_qty", precision = 12, scale = 3)
    private BigDecimal erectionWipQty;

    @Column(name = "stock_qty", precision = 12, scale = 3)
    private BigDecimal stockQty;

    @Column(name = "net_req_qty", precision = 12, scale = 3)
    private BigDecimal netReqQty;

    @Column(name = "balance_stock", precision = 12, scale = 3)
    private BigDecimal balanceStock;
}
