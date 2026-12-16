package com.kptl.response.dto;

import java.util.List;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class TowerStockLookupDto {
    private List<String> towerTypes;
    private List<String> plants;
}
