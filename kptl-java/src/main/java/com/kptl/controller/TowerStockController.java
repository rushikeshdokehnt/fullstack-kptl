package com.kptl.controller;

import java.util.UUID;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.kptl.request.dto.TowerStockRequestDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.TowerStockService;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/v1/tower-stock")
@Slf4j
@RequiredArgsConstructor
public class TowerStockController {

    private final TowerStockService towerStockService;

    @GetMapping
    public ResponseEntity<ApiResponseDto> getTowerStocks(
            @RequestParam(required = false) UUID projectId,
            @RequestParam(required = false) String towerType,
            @RequestParam(required = false) String plant,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return towerStockService.getTowerStocks(projectId, towerType, plant, search, page, size);
    }

    @GetMapping("/lookups")
    public ResponseEntity<ApiResponseDto> getLookups() {
        return towerStockService.getLookups();
    }

    @PostMapping
    public ResponseEntity<ApiResponseDto> createTowerStock(
            HttpServletRequest request,
            @RequestBody TowerStockRequestDto dto) {
        return towerStockService.createTowerStock(request, dto);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponseDto> updateTowerStock(
            HttpServletRequest request,
            @PathVariable UUID id,
            @RequestBody TowerStockRequestDto dto) {
        return towerStockService.updateTowerStock(request, id, dto);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponseDto> deleteTowerStock(
            HttpServletRequest request,
            @PathVariable UUID id) {
        return towerStockService.deleteTowerStock(request, id);
    }

    @GetMapping("/template")
    public ResponseEntity<byte[]> downloadTemplate() {
        return towerStockService.downloadTemplate();
    }

    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponseDto> bulkImport(
            HttpServletRequest request,
            @RequestParam UUID projectId,
            @RequestParam("file") MultipartFile file) {
        return towerStockService.bulkImport(request, projectId, file);
    }
}
