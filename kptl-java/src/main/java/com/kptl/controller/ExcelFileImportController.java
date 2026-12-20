package com.kptl.controller;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.ExcelFileImportService;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/excel-import")
@RequiredArgsConstructor
public class ExcelFileImportController {

    private final ExcelFileImportService excelFileImportService;

    @PostMapping(value = "/baseline", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponseDto> importBaselineData(
            HttpServletRequest request,
            @RequestParam String activityType,
            @RequestParam("file") MultipartFile file) {
        return excelFileImportService.importBaselineData(request, activityType, file);
    }

    @GetMapping("/baseline")
    public ResponseEntity<ApiResponseDto> getBaselineData(
            @RequestParam String activityType) {
        return excelFileImportService.getBaselineData(activityType);
    }

    @GetMapping("/baseline/template")
    public ResponseEntity<byte[]> downloadBaselineTemplate(
            @RequestParam String activityType) {
        return excelFileImportService.downloadBaselineTemplate(activityType);
    }
}
