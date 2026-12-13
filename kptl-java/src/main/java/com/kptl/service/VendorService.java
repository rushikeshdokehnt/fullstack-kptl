package com.kptl.service;

import java.util.UUID;

import org.springframework.http.ResponseEntity;

import com.kptl.request.dto.AddVendorDto;
import com.kptl.response.dto.ApiResponseDto;

public interface VendorService {

	ResponseEntity<ApiResponseDto> addVendor(AddVendorDto addVendorDto);

	ResponseEntity<ApiResponseDto> getVendors(int page, int size);

	ResponseEntity<ApiResponseDto> getVendorDropdown();

	ResponseEntity<ApiResponseDto> updateVendor(UUID vendorId, AddVendorDto addVendorDto);

	ResponseEntity<ApiResponseDto> deleteVendor(UUID vendorId);
}
