package com.kptl.response.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class TowerStockResponseDto {
    private UUID towerStockId;
    private UUID projectId;
    private String projectName;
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
    private Instant createdDate;
}
