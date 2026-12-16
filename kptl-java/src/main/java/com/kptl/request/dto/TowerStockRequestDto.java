package com.kptl.request.dto;

import java.math.BigDecimal;
import java.util.UUID;

import lombok.Data;

@Data
public class TowerStockRequestDto {
    private UUID projectId;
    private String plant;
    private String towerType;
    private String structureCode;
    private String structureDescription;
    private BigDecimal reqQty;
    private BigDecimal planningQty;
    private BigDecimal dispatchQty;
    private BigDecimal foundationQty;
    private BigDecimal erectionQty;
    private BigDecimal erectionWipQty;
    private BigDecimal stockQty;
    private BigDecimal netReqQty;
    private BigDecimal balanceStock;
}
