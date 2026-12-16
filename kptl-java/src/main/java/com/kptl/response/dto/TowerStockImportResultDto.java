package com.kptl.response.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class TowerStockImportResultDto {
    private long totalRowsProcessed;
    private long insertedRows;
    private long durationMs;
    private String message;
}
