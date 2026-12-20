package com.kptl.service;

import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;

import com.kptl.response.dto.ApiResponseDto;

import jakarta.servlet.http.HttpServletRequest;

public interface ExcelFileImportService {

    ResponseEntity<ApiResponseDto> importBaselineData(
            HttpServletRequest request, String activityType, MultipartFile file);

    ResponseEntity<ApiResponseDto> getBaselineData(String activityType);

    ResponseEntity<byte[]> downloadBaselineTemplate(String activityType);
}
